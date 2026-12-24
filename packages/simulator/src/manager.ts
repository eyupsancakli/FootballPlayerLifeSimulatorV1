import { condition } from "./medical.ts";
import type { Slot } from "./engine.ts";
import { clubFor, type Position } from "./start.ts";
import { roles, strength, type World } from "./world.ts";
import { xi } from "./rules.ts";
import { overall } from "./training.ts";

export type Selection =
  "Starting XI" | "Bench" | "Not selected" | "Suspended" | "Injured";
export type Sheet = {
  status: Selection;
  position: Position;
  reason: string;
  eleven: number[];
  bench: number[];
  readiness: number;
};
export type Staff = {
  streak: number;
  asked: boolean;
  cover?: Position;
  remaining: number;
  note?: string;
};
export const staffOf = (s: Slot): Staff =>
  s.staff ?? { streak: 0, asked: false, remaining: 0 };
export const assignment = (s: Slot) => s.staff?.cover ?? s.career!.bio.position;
export const trustLabel = (n: number) =>
  n >= 65 ? "Strong" : n >= 50 ? "Positive" : n >= 40 ? "Building" : "Low";
const limit = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(v, hi));
// A change of manager follows an unsuccessful campaign, or a full
// three-season tenure. Derive it from settled results for old saves.
export function coachIndex(s: Slot) {
  const id = s.career!.active.id;
  let index = Math.abs(id) % 4,
    tenure = 0;
  for (const season of [...s.history].reverse()) {
    const o = season.outcome;
    if (!o || o.club !== id) {
      tenure = 0;
      continue;
    }
    if (++tenure >= 3 || (o.rank >= 8 && o.cupWinner !== id)) {
      index = (index + 1 + (((s.seed ^ season.year) >>> 0) % 3)) % 4;
      tenure = 0;
    }
  }
  return index;
}
export function tacticalFit(s: Slot) {
  const b = s.career!.bio;
  const keys = [
    ["stamina", "pace"],
    ["passing", "composure"],
    ["pace", "dribbling"],
    ["tackling", "positioning"],
  ][coachIndex(s)]!;
  return b.position === "GK"
    ? 0
    : limit(
        (keys.reduce((n, k) => n + (b.attributes[k] ?? b.rating), 0) / 2 -
          b.rating) *
          0.065,
        -0.26,
        0.26,
      );
}
export function assessment(s: Slot, world: World, day: number) {
  const { active, bio } = s.career!,
    pos = assignment(s);
  const club = clubFor(active.id)!,
    players = world.roster(club);
  const level = club.id < 0 ? club.level : strength(players).power / 5;
  const ability =
    (pos === bio.position
      ? bio.rating
      : overall(bio.attributes, pos, bio.legs)) +
    Math.floor(s.skill / 3) / 5;
  const rivals = players
    .filter((x) => x.position === pos)
    .sort((a, b) => b.rating - a.rating || a.index - b.index);
  const rank = 1 + rivals.filter((p) => p.rating > ability).length;
  const recent = s.ratings.slice(-5);
  const average = recent.length
    ? recent.reduce((a, b) => a + b, 0) / recent.length
    : 6.7;
  const last = s.reports[0],
    short = !!last && day - last.day <= 4;
  const minutes = last?.detail ? last.detail.off - last.detail.on : 0;
  const tired = short && minutes >= 70;
  const wear = Math.max(0, 45 - bio.legs) / 45;
  const otherMinutes = [
    ...(s.circuit?.games ?? []),
    ...(s.international?.campaigns[0]?.games ?? []),
  ].reduce((n, g) => n + (g.day < day && day - g.day <= 4 ? g.minutes : 0), 0);
  const form = limit((average - 6.7) * 0.4, -0.45, 0.45);
  const fatigue =
    Math.max(0, 75 - s.energy) * 0.025 +
    (tired ? 0.75 : 0) +
    wear * 0.8 +
    Math.min(1.5, otherMinutes / 90) * 0.85;
  const competition = limit(
    (level - rivals[xi[pos] - 1]!.rating) * 0.4,
    -0.6,
    0.6,
  );
  const readiness = limit(
    form - fatigue + competition + tacticalFit(s),
    -1.8,
    0.95,
  );
  const gap = ability - level + readiness;
  const chance =
    (1 - 0.42 * wear - (tired ? 0.08 : 0)) /
    (1 +
      Math.exp(
        -(
          0.9 +
          gap * 0.55 +
          (bio.trust - 50) * 0.016 +
          (bio.natural && pos === bio.position ? 0.15 : 0)
        ),
      ));
  return {
    players,
    pos,
    ability,
    rank,
    rivals,
    short: short || otherMinutes >= 60,
    tired,
    form,
    average,
    readiness,
    chance,
  };
}
// Squad numbers are stable roster indices. -1 is the user, never an AI player.
export function chooseTeam(
  s: Slot,
  world: World,
  roll: number,
  cup = false,
): Sheet {
  const { players, pos, rank, rivals, short, tired, form, readiness, chance } =
    assessment(s, world, s.today);
  const b = s.career!.bio;
  const last = s.reports[0];
  const suspended = !!last?.detail?.red;
  const health = condition(s);
  const coaching =
    s.career!.active.kind === "Player-coach" && s.games % 3 === 2;
  const rest = coaching || s.energy < 35 || health === "Injured";
  const starts = !suspended && !rest && health === "Fit" && roll < chance;
  const reserve = limit(
    0.65 + (b.trust - 50) * 0.004 + readiness * 0.12 - (rank - 1) * 0.08,
    0.18,
    0.93,
  );
  const benchPlayer =
    !suspended && !rest && !starts && roll < chance + (1 - chance) * reserve;
  const status =
    health === "Injured"
      ? "Injured"
      : suspended
        ? "Suspended"
        : starts
          ? "Starting XI"
          : benchPlayer
            ? "Bench"
            : "Not selected";
  const prev = last?.detail?.sheet?.eleven ?? [];
  const rating = (index: number) =>
    players[index]!.rating -
    (prev.includes(index) ? (short ? 1.5 : 0) + (cup ? 0.65 : 0) : 0);
  const sorted = players
    .slice()
    .sort((a, b) => rating(b.index) - rating(a.index) || a.index - b.index);
  const eleven: number[] = [];
  for (const role of roles) {
    const mine = role === pos && starts;
    if (mine) eleven.push(-1);
    eleven.push(
      ...sorted
        .filter((p) => p.position === role)
        .slice(0, xi[role] - Number(mine))
        .map((p) => p.index),
    );
  }
  const bench: number[] = benchPlayer ? [-1] : [];
  // Cover the user's position first, then carry a goalkeeper and outfield depth.
  const available = sorted.filter((p) => !eleven.includes(p.index));
  for (const role of new Set([pos, ...roles])) {
    if (bench.length === 9) break;
    if (benchPlayer && role === pos) continue;
    const next = available.find((p) => p.position === role);
    if (next) bench.push(next.index);
  }
  // A transferred or retired specialist may leave two roles without a reserve.
  for (const p of available) {
    if (bench.length === 9) break;
    if (!bench.includes(p.index)) bench.push(p.index);
  }
  const rival =
    rivals.find((p) => eleven.includes(p.index))?.name ?? rivals[0]!.name;
  const reason =
    health === "Injured"
      ? s.medical![0]!.name + " · Medical staff have ruled you out."
      : health === "Limited" && !suspended
        ? benchPlayer
          ? "Cleared for substitute minutes only."
          : "We’re easing you back after injury."
        : suspended
          ? "Your red card rules you out for this fixture."
          : rest
            ? coaching
              ? "You’re on coaching duty for this match."
              : "You need to recover. I’m resting you for this match."
            : starts
              ? s.staff?.cover
                ? "I need you to cover " + pos + " today."
                : form > 0.15
                  ? "Your recent performances earned you a start."
                  : rank <= xi[pos]
                    ? "You’re among our strongest options at " + pos + "."
                    : "You have a chance to prove yourself ahead of " +
                      rivals[0]!.name +
                      "."
              : tired
                ? "You played most of the last match and the turnaround is short. " +
                  rival +
                  " starts."
                : s.energy < 65
                  ? "Your energy is low. " + rival + " is starting today."
                  : form < -0.1
                    ? "Your recent form has dipped. " +
                      rival +
                      " gets the start."
                    : rank > xi[pos]
                      ? rival +
                        " is ahead of you at " +
                        pos +
                        ". Work on your key skills."
                      : b.trust < 45
                        ? "I want to see more consistency before giving you regular starts."
                        : "I’m rotating the side. " +
                          rival +
                          " starts at " +
                          pos +
                          ".";
  return { status, position: pos, eleven, bench, reason, readiness };
}
export const alternative: Partial<Record<Position, Position>> = {
  RB: "LB",
  LB: "RB",
  CB: "DM",
  DM: "CB",
  CM: "DM",
  AM: "CM",
  LW: "RW",
  RW: "LW",
  ST: "AM",
};
export function conversation(s: Slot) {
  if (condition(s) !== "Fit" || !s.career || s.sheet || s.pending) return;
  const staff = staffOf(s);
  if (staff.streak >= 3) return "minutes";
  if (!staff.asked && s.games >= 5 && alternative[s.career.bio.position])
    return "cover";
}
export function respond(s: Slot, yes: boolean, random: () => number) {
  const question = conversation(s);
  if (!question || !s.career) return;
  const staff = { ...staffOf(s) },
    bio = { ...s.career.bio };
  let energy = s.energy;
  if (question === "minutes") {
    if (!yes && energy < 8) return;
    const heard = yes && random() < 0.5;
    bio.trust += yes ? (heard ? 8 : -8) : 5;
    if (!yes) energy -= 8;
    staff.note = yes
      ? heard
        ? "The manager appreciated your honesty. Trust improved."
        : "The manager disliked the challenge. Trust fell."
      : "Your extra work impressed the manager. You used 8 energy.";
    staff.streak = 0;
  } else {
    staff.asked = true;
    bio.trust += yes ? 10 : -12;
    if (yes) {
      staff.cover = alternative[bio.position];
      staff.remaining = 5;
      staff.note =
        "You agreed to cover " +
        staff.cover +
        ". The manager appreciates your flexibility.";
    } else {
      bio.focus = limit(bio.focus + 3, 0, 100);
      staff.note =
        "You kept your usual position. Your focus improved, but the manager lost trust.";
    }
  }
  bio.trust = limit(bio.trust, 0, 100);
  return { staff, energy, career: { ...s.career, bio }, read: true };
}
export function afterGame(s: Slot, sheet: Sheet) {
  const st = { ...staffOf(s) };
  if (condition(s) !== "Fit") return st;
  st.streak = sheet.status === "Bench" ? st.streak + 1 : 0;
  if (st.remaining && sheet.status !== "Suspended") st.remaining--;
  if (st.cover && st.remaining === 0) {
    st.cover = undefined;
    st.note =
      "Your temporary assignment is complete. You are back in your usual position.";
  } else st.note = undefined;
  return st;
}
export function validSheet(sheet: Sheet) {
  if (
    !sheet ||
    !roles.includes(sheet.position) ||
    typeof sheet.reason !== "string" ||
    !Number.isFinite(sheet.readiness) ||
    !["Starting XI", "Bench", "Not selected", "Suspended", "Injured"].includes(
      sheet.status,
    )
  )
    return false;
  if (
    !Array.isArray(sheet.eleven) ||
    sheet.eleven.length !== 11 ||
    !Array.isArray(sheet.bench) ||
    sheet.bench.length !== 9
  )
    return false;
  const ids = [...sheet.eleven, ...sheet.bench];
  return (
    new Set(ids).size === 20 &&
    ids.every((i) => Number.isInteger(i) && i >= -1 && i < 25) &&
    sheet.eleven.includes(-1) === (sheet.status === "Starting XI") &&
    sheet.bench.includes(-1) === (sheet.status === "Bench")
  );
}
