import { formBoost } from "./academy.ts";
import { risk } from "./medical.ts";
import { chooseTeam, type Sheet } from "./manager.ts";
import { lines as units } from "./rules.ts";
import { overall } from "./training.ts";
import type { Slot } from "./engine.ts";
import { divisionOf } from "./start.ts";
import { createWorld, ireland, strength, type Club } from "./world.ts";

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
const cap = (x: number) => Math.max(-0.6, Math.min(0.6, x));
export function actionChance(
  base: number,
  skill: number,
  opponent: number,
  state = 0,
  bias = 0,
) {
  return sigmoid(
    Math.log(base / (1 - base)) +
      (skill - opponent) * 0.07 +
      cap(state) +
      cap(bias),
  );
}
export function stream(seed: number) {
  let rng = seed;
  return {
    get state() {
      return rng;
    },
    random() {
      rng = (rng + 0x6d2b79f5) >>> 0;
      let t = Math.imul(rng ^ (rng >>> 15), 1 | rng);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
  };
}
export type Shot = {
  xg?: number;
  minute: number;
  away: boolean;
  goal: boolean;
  target: boolean;
  role: string;
};
export type Incident = { minute: number; away: boolean; label: string };
export type Detail = {
  sheet?: Sheet;
  position: string;
  on: number;
  off: number;
  passes: number;
  completed: number;
  tackles: number;
  saves: number;
  chances: number;
  attempts: number;
  injury: boolean;
  red: boolean;
  reason: string;
  events: Incident[];
  ball: string;
  touches?: number[];
  form?: number;
  decision?: string;
};
export type Report = {
  cast?: import("./living.ts").MatchPool;
  model?: number;
  broadcast?: number;
  fixture?: {
    rival: number;
    travel: boolean;
    round: string;
    cup: boolean;
    tier: number;
    pens?: [number, number];
  };
  day: number;
  opponent: number;
  home: number;
  away: number;
  goals: number;
  assists: number;
  rating: number;
  possession: number;
  shots: Shot[];
  clubId?: number;
  detail?: Detail;
};

// Each preview uses a private copy of the saved stream. Only step commits its final state.
// Shares of ordinary team chances while on the field. The third value is
// the conversion baseline for the separate interactive pass.
const chanceShare: Record<string, [number, number, number]> = {
  GK: [0, 0, 0],
  CB: [0.036, 0.016, 0],
  LB: [0.03, 0.066, 0],
  RB: [0.03, 0.066, 0],
  DM: [0.046, 0.045, 0],
  CM: [0.068, 0.095, 0.13],
  AM: [0.124, 0.122, 0.15],
  LW: [0.15, 0.113, 0.145],
  RW: [0.15, 0.113, 0.145],
  ST: [0.213, 0.07, 0.12],
};

export function match(
  s: Slot,
  opponent: number,
  pass?: boolean,
  world = createWorld(s.seed, s.year, s.pools),
  fixture?: { rival: Club; travel: boolean; cup?: boolean },
) {
  const roll = stream(s.rng),
    random = roll.random;
  const clubs = s.career ? divisionOf(s.career.active.id) : ireland;
  function lines(c: Club) {
    if (c.id < 0 || s.databaseVersion === "preview-1") {
      const power = c.id < 0 ? c.level * 5 : 60;
      return { power, attack: power, defence: power, midfield: power };
    }
    return strength(world.roster(c));
  }
  const a = lines(clubs[0]!),
    b = lines(fixture?.rival ?? clubs[opponent]!);
  const day = (random() - 0.5) * 0.4;
  const draw = random();
  const sheet = s.career
    ? (s.sheet ?? chooseTeam(s, world, draw, fixture?.cup))
    : undefined;
  const bio = s.career?.bio,
    position = sheet?.position ?? bio?.position ?? "ST",
    gk = position === "GK",
    back = ["LB", "CB", "RB", "DM"].includes(position);
  const mid = position === "CM" || position === "AM";
  const [shotShare, creationShare, passBase] =
    chanceShare[position] ?? chanceShare.ST!;
  const trained = Math.floor(s.skill / 3) / 5;
  const level = a.power / 5,
    opp = b.power / 5,
    ability = Math.min(
      20,
      (bio && position !== bio.position
        ? overall(bio.attributes, position, bio.legs)
        : (bio?.rating ?? level)) +
        trained +
        formBoost(s, fixture?.cup) -
        (bio && bio.position !== position
          ? (100 - (s.academy?.know[position] ?? 100)) * 0.035
          : 0),
    );
  const start = sheet
    ? sheet.status === "Starting XI"
    : draw < sigmoid(0.9 + (ability - level) * 0.55);
  const ready = sheet?.readiness ?? 0;
  const subChance = gk
    ? 0.06
    : Math.min(
        0.94,
        Math.max(0.25, 0.74 + ready * 0.15 + ((bio?.trust ?? 50) - 50) * 0.003),
      );
  const on = start
    ? 0
    : sheet && sheet.status !== "Bench"
      ? 90
      : random() < subChance
        ? Math.min(
            85,
            Math.max(
              46,
              55 + Math.floor(random() * 26) - Math.round(ready * 6),
            ),
          )
        : 90;
  const injury = on < 90 && random() < (risk(s) * (90 - on)) / 90;
  const booked =
    on < 90 && random() < ((gk ? 0.025 : back ? 0.22 : 0.095) * (90 - on)) / 90;
  const red = booked && random() < 0.065;
  const off =
    injury || red
      ? on + 1 + Math.floor(random() * (89 - on))
      : start && !gk && random() < Math.max(0.12, 0.38 - ready * 0.18)
        ? Math.max(
            46,
            Math.min(
              88,
              60 + Math.floor(random() * 26) + Math.round(ready * 6),
            ),
          )
        : 90;
  const mins = off - on;
  const events: Incident[] = [];
  const event = (minute: number, label: string, away = false) =>
    events.push({ minute, label, away });
  let activeLines = a;
  const players = sheet ? world.roster(clubs[0]!) : [];
  const teammate = (ids: number[]) =>
    players[ids.find((i) => players[i]?.position === position) ?? -1];
  const replaced = sheet ? teammate(sheet.eleven) : undefined;
  const replacement = sheet ? teammate(sheet.bench) : undefined;
  if (on && mins)
    event(on, replaced ? "You replaced " + replaced.name : "You came on");
  if (sheet) {
    const line = (group: readonly string[], active: boolean) => {
      const ids = sheet.eleven.slice();
      if (active && !start && replaced) ids[ids.indexOf(replaced.index)] = -1;
      if (!active && start && replacement)
        ids[ids.indexOf(-1)] = replacement.index;
      const values = ids
        .filter((i) =>
          group.includes(i === -1 ? position : players[i]!.position),
        )
        .map((i) => (i === -1 ? ability : players[i]!.rating));
      return Math.round(
        (5 * values.reduce((sum, n) => sum + n, 0)) / values.length,
      );
    };
    for (const key of ["attack", "midfield", "defence"] as const)
      a[key] = line(units[key], false);
    if (mins) {
      const playing = { ...a };
      for (const key of ["attack", "midfield", "defence"] as const)
        playing[key] = line(units[key], true);
      activeLines = playing;
    }
  }
  if (booked && !red)
    event(on + 1 + Math.floor(random() * mins), "Yellow card · You");
  if (off < 90)
    event(
      off,
      red
        ? "Red card · You"
        : injury
          ? "Knock · You came off"
          : replacement
            ? replacement.name + " replaced you"
            : "You were substituted",
    );
  for (const visitor of [false, true]) {
    for (let i = 0; i < 3; i++)
      if (random() < 0.55)
        event(1 + Math.floor(random() * 89), "Yellow card", visitor);
    event(58 + Math.floor(random() * 25), "Substitution", visitor);
  }
  const detail: Detail = {
    sheet,
    position,
    on,
    off,
    passes: 0,
    completed: 0,
    tackles: 0,
    saves: 0,
    chances: 0,
    attempts: 0,
    injury: injury && !red,
    red,
    reason: "",
    events,
    ball: "",
    touches: [],
    form: day,
  };
  const shots: Shot[] = [];
  let home = 0,
    away = 0,
    goals = 0,
    assists = 0,
    owned = 0,
    teamChange = 0,
    conceded = 0;
  const support = ((bio?.teammates ?? 50) - 50) * 0.004;
  const involvement = Math.max(
    0.6,
    Math.min(1.32, 1 + support + Math.tanh((ability - level) / 5) * 0.2),
  );
  // Keep the interactive moment, but scale its quality to time played and role.
  const exposure = Math.min(1, 0.08 + mins / 92);
  const key = on + 1 + Math.floor(random() * Math.max(1, mins));
  let prompt:
    | undefined
    | {
        minute: number;
        score: string;
        text: string;
        options: string[];
        odds: number[];
      };
  // One hundred possessions. The home edge applies to ball recovery and chance creation.
  for (let i = 1; i <= 100; i++) {
    const minute = Math.ceil(i * 0.9),
      active = minute > on && minute <= off;
    const state =
      ((bio?.morale ?? 60) - 60) * 0.004 +
      ((bio?.focus ?? 60) - 60) * 0.004 +
      Math.min(
        0,
        (s.energy - (12 * Math.max(0, minute - on)) / 90 - 65) * 0.01,
      ) +
      day;
    const action = (base: number, k: string) =>
      actionChance(
        base,
        Math.min(20, (bio?.attributes[k] ?? level) + trained),
        opp,
        state,
        bio && position !== bio.position ? -0.1 : 0,
      );
    const own = active ? activeLines : a;
    const moment = active && minute === key && !prompt;
    const visitor = moment
      ? back || gk
      : random() >
        actionChance(
          fixture?.travel ? 0.476 : 0.524,
          own.midfield / 5,
          b.midfield / 5,
          red && minute > off ? -0.28 : 0,
        );
    detail.ball += visitor ? "0" : "1";
    if (!visitor) owned++;
    const attack = visitor ? b : own,
      defence = visitor ? own : b;
    let expected: number | undefined;
    let mine = false,
      assist = false,
      prob = actionChance(0.095, attack.attack / 5, defence.defence / 5);
    if (moment) {
      const odds = gk
        ? [action(0.65, "goalkeeping"), action(0.77, "positioning")]
        : back
          ? [action(0.55, "tackling"), action(0.73, "positioning")]
          : [
              action((position === "CM" ? 0.09 : 0.14) * exposure, "finishing"),
              action(passBase * exposure, "passing"),
            ];
      const options = gk
        ? ["Rush out", "Hold your line"]
        : back
          ? ["Slide in", "Stay on your feet"]
          : ["Shoot", "Square it for a tap-in"];
      prompt = {
        minute,
        score: home + " – " + away,
        text: gk
          ? "A striker breaks clear. Rush out to smother the ball or stay back and face the shot?"
          : back
            ? "The winger cuts inside. Win it now to launch a counter or hold him up and force him wide?"
            : "You are through on goal. A teammate is free at the far post.",
        options,
        odds,
      };
      const automatic = random() < 0.5;
      const safe = pass ?? automatic;
      expected = gk
        ? 1 - odds[Number(safe)]!
        : back
          ? undefined
          : odds[Number(safe)]!;
      const success = random() < odds[Number(safe)]!;
      detail.decision = options[Number(safe)]!;
      event(
        minute,
        (pass === undefined ? "Auto · " : "Your choice · ") + detail.decision,
      );
      if (gk || back) {
        if (success) {
          if (gk && safe) {
            detail.saves++;
            shots.push({
              minute,
              away: true,
              xg: expected,
              goal: false,
              target: true,
              role: "Save",
            });
          } else {
            if (back) detail.tackles++;
            event(
              minute,
              gk
                ? "You smothered the ball"
                : safe
                  ? "You blocked the cross"
                  : "You won the tackle",
            );
          }
          if (!safe && !gk) {
            detail.chances++;
            const goal = random() < 0.09;
            shots.push({
              minute,
              away: false,
              xg: 0.09,
              goal,
              target: goal || random() < 0.32,
              role: goal ? "Assist" : "Created",
            });
            home += +goal;
            assists += +goal;
          }
          continue;
        }
        event(
          minute,
          gk ? "The striker beat you" : "The winger got past you",
          true,
        );
        prob = gk ? 1 : safe ? 0.13 : 0.31;
      } else {
        mine = !safe;
        assist = safe;
        prob = success ? 1 : 0;
        teamChange = safe ? 4 : success ? 0 : -3;
      }
    } else {
      if (
        active &&
        !visitor &&
        random() < (gk ? 0.13 : mid ? 0.73 : 0.45) * involvement
      ) {
        detail.passes++;
        if (random() < action(0.83, "passing")) {
          detail.completed++;
          detail.touches!.push(minute);
        } else {
          detail.touches!.push(-minute);
          continue;
        }
      }
      if (
        active &&
        visitor &&
        !gk &&
        random() < (back ? 0.13 : mid ? 0.07 : 0.025) &&
        random() < action(0.62, "tackling")
      ) {
        detail.tackles++;
        detail.touches!.push(100 + minute);
        continue;
      }
      if (
        random() >
        actionChance(
          visitor !== !!fixture?.travel ? 0.265 : 0.29,
          attack.attack / 5,
          defence.defence / 5,
        )
      )
        continue;
      if (active && !visitor && !gk) {
        const touch = random() / involvement;
        mine = touch < shotShare;
        assist = !mine && touch < shotShare + creationShare;
        if (mine) prob = action(0.095, "finishing");
        if (assist) prob = action(0.095, "passing");
      }
      if (active && visitor && gk) prob = 1 - action(0.905, "goalkeeping");
    }
    const goal = random() < prob,
      target = goal || random() < 0.3;
    if (visitor) {
      away += +goal;
      if (active) conceded += +goal;
    } else home += +goal;
    if (mine) {
      detail.attempts++;
      goals += +goal;
    }
    if (assist) {
      detail.chances++;
      assists += +goal;
    }
    const save = active && visitor && gk && target && !goal;
    if (save) detail.saves++;
    shots.push({
      minute,
      away: visitor,
      xg: expected ?? prob,
      goal,
      target,
      role: mine
        ? goal
          ? "Goal"
          : "Shot"
        : assist
          ? goal
            ? "Assist"
            : "Created"
          : save
            ? "Save"
            : "",
    });
  }
  const clean = (back || gk) && mins >= 60 && !conceded;
  const rating = mins
    ? Math.max(
        3,
        Math.min(
          10,
          6.35 +
            day +
            goals * 1.1 +
            assists * 0.72 +
            Math.min(1.5, detail.saves * (gk ? 0.18 : 0.14)) +
            Math.min(1.2, detail.tackles * (back ? 0.125 : 0.095)) +
            detail.chances *
              (["CM", "AM", "LW", "RW"].includes(position) ? 0.1 : 0.065) -
            (position === "ST"
              ? Math.min(
                  0.4,
                  shots
                    .filter((x) => x.role === "Shot" && !x.target)
                    .reduce((n, x) => n + (x.xg ?? 0), 0) * 0.45,
                )
              : 0) +
            (detail.completed - 0.78 * detail.passes) * 0.045 +
            (clean ? 0.48 : 0) +
            (home > away ? 0.26 : home < away ? -0.16 : 0) -
            (red ? 1.8 : booked ? 0.2 : 0) -
            (gk || back ? conceded * 0.16 : 0),
        ),
      )
    : 0;
  detail.reason = !mins
    ? sheet && sheet.status !== "Bench"
      ? sheet.reason
      : "Unused substitute. The manager kept you on the bench."
    : red
      ? "The dismissal left your side a player short."
      : detail.injury
        ? "A knock cut your match short."
        : goals
          ? "You finished well when the opening came."
          : assists
            ? "Your final pass opened up the defence."
            : clean
              ? "You kept the opposition out during your spell."
              : gk
                ? "You made " +
                  detail.saves +
                  " saves and conceded " +
                  conceded +
                  "."
                : back
                  ? "You won " + detail.tackles + " tackles during your spell."
                  : detail.attempts
                    ? "You found space but missed your chances."
                    : detail.chances
                      ? "You created chances but the finish was missing."
                      : "You completed " +
                        detail.completed +
                        " of " +
                        detail.passes +
                        " passes. Look for space between the lines.";
  events.sort((x, y) => x.minute - y.minute);
  const report: Report = {
    cast:
      s.pools && fixture && s.pools[fixture.rival.id] && s.pools[clubs[0]!.id]
        ? Object.fromEntries(
            [clubs[0]!.id, fixture.rival.id].map((i) => [
              i,
              s.pools![i]!.map((p) => [
                +p.id,
                p.position,
                p.rating,
                p.attributes["passing"]!,
              ]),
            ]),
          )
        : undefined,
    model: 2,
    broadcast: s.year,
    day: s.today,
    opponent,
    home,
    away,
    goals,
    assists,
    rating: Number(rating.toFixed(1)),
    shots,
    possession: owned,
    detail,
    clubId: s.career?.active.id,
  };
  return { report, prompt, rng: roll.state, teamChange };
}
