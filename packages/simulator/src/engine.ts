import {
  divisionOf,
  prepare,
  signBio,
  type Origin,
  type StartInfo,
} from "./start.ts";
import { ireland } from "./world.ts";
import { fixtureDay, seasonLength, targetDay, type Speed } from "./calendar.ts";
import { createCareer } from "./career.ts";
export type PlayerProfile = {
  first: string;
  last: string;
  age: number;
  nation: string;
  traits: string[];
  look: Record<
    | "skin"
    | "body"
    | "hair"
    | "hairColor"
    | "shirt"
    | "shorts"
    | "boot"
    | "color"
    | "accessory",
    number
  >;
};
export const engineVersion = 1,
  databaseVersion = "world-1";
export const clubs = [
  "Dublin Rovers",
  "Kingston FC",
  "Cork Athletic",
  "Galway City",
  "Northport",
  "Liffey United",
];
const irishClubs = ireland.map((c) => c.name);
export function leagueOf(s: { databaseVersion: string; career?: StartInfo }) {
  if (s.career) return divisionOf(s.career.active.id).map((c) => c.name);
  return s.databaseVersion === "preview-1" ? clubs : irishClubs;
}
export type Season = {
  year: number;
  games: number;
  goals: number;
  assists: number;
  ratings: number[];
};
export function summary({ year, games, goals, assists, ratings }: Season) {
  return { year, games, goals, assists, ratings };
}
type Shot = {
  minute: number;
  away: boolean;
  goal: boolean;
  target: boolean;
  role: string;
};
function generate(
  random: () => number,
  day: number,
  opponent: number,
  home: number,
  away: number,
  goals: number,
  assists: number,
  rating: number,
  key = false,
) {
  const shots: Shot[] = [];
  const minutes = Array.from({ length: key ? 85 : 89 }, (_, i) => i + 1);
  function add(visitor: boolean, goal: boolean, role = "", late = false) {
    const minute = late
      ? 87
      : minutes.splice(Math.floor(random() * minutes.length), 1)[0]!;
    shots.push({
      minute,
      away: visitor,
      goal,
      target: goal || random() < 0.38,
      role,
    });
  }
  for (let i = 0; i < home; i++)
    add(
      false,
      true,
      i < goals ? "Goal" : i < goals + assists ? "Assist" : "",
      key && i === 0 && home === 2,
    );
  for (let i = 0; i < away; i++) add(true, true);
  if (key && home === 1) add(false, false, "Chance", true);
  for (const visitor of [false, true]) {
    const count = 5 + Math.floor(random() * 8);
    for (let i = 0; i < count; i++)
      add(visitor, false, !visitor && i < 2 ? "Shot" : "");
  }
  return {
    day,
    opponent,
    home,
    away,
    goals,
    assists,
    rating,
    possession: 40 + Math.floor(random() * 21),
    shots: shots.sort((a, b) => a.minute - b.minute),
  };
}
export type Report = ReturnType<typeof generate> & { clubId?: number };
export function fresh(
  name: string,
  id: string,
  seed: number,
  profile?: PlayerProfile,
  version: string = databaseVersion,
) {
  return {
    ...createCareer(name),
    id,
    seed: seed >>> 0,
    rng: seed >>> 0,
    engineVersion,
    databaseVersion: version,
    career: undefined as StartInfo | undefined,
    // Contract rates stay zero in the preview until a club supplies them. Amounts in cents.
    balance: 0,
    weeklyWage: 0,
    weeklyCost: 0,
    revision: 0,
    weekEnd: fixtureDay(2026, 0) + 4,
    weeks: 0,
    pending: null as null | "moment",

    profile,
    year: 2026,
    today: fixtureDay(2026, 0) - 3,
    until: 0,
    pace: "Day" as Speed,
    games: 0,
    goals: 0,
    assists: 0,
    energy: 100,
    history: [] as Season[],
    reports: [] as Report[],
    ratings: [] as number[],
    points: leagueOf({ databaseVersion: version }).map(() => 0),
    trained: false,
    skill: 0,
    read: false,
  };
}
export type Slot = ReturnType<typeof fresh>;
export const demo = {
  ...fresh("Eren Kaya", "demo", 20261223, undefined, "preview-1"),
  games: 12,
  weeks: 14,
  weekEnd: fixtureDay(2026, 12) + 4,
  today: fixtureDay(2026, 12) - 3,
  goals: 8,
  assists: 4,
  energy: 92,
  ratings: [7.4, 8.2, 6.8, 7.9, 8.5],
  points: [26, 23, 28, 18, 16, 13],
};

export type Command =
  | { kind: "advance"; speed: Speed }
  | { kind: "train"; recovery: boolean }
  | { kind: "simulate" | "moment" | "inbox" | "cancel" }
  | { kind: "play"; pass: boolean };
export function deadline(s: Slot, speed: Speed) {
  const fixture = fixtureDay(s.year, s.games);
  return speed !== "Weekly" && s.pace === speed && s.until > s.today
    ? s.until
    : targetDay(s.today, fixture, s.year, speed);
}
export function chance(s: Slot, pass: boolean) {
  return Math.min(
    95,
    Math.round((pass ? 81 : 60) + (s.energy - 90) * 0.45 + s.skill * 1.5),
  );
}
export function opponentOf(s: Slot, offset = 0) {
  return 1 + ((s.games + offset + 3) % (leagueOf(s).length - 1));
}
// A monotonically increasing deadline prevents repeat payouts when changing speed.
// Add weekly systems here as their balance rules are implemented.
function calendarTo(s: Slot, today: number) {
  let { weeks, weekEnd, balance } = s;
  for (let day = s.today + 1; day <= today; day++) {
    if (day === weekEnd) {
      balance += s.weeklyWage - s.weeklyCost;
      weeks++;
      weekEnd += 7;
    }
  }
  return { ...s, today, weeks, weekEnd, balance };
}
export function step(s: Slot, cmd: Command, expectedRevision: number): Slot {
  if (expectedRevision !== s.revision) return s;
  const fixture = fixtureDay(s.year, s.games),
    ended = s.games >= seasonLength,
    matchday = !ended && fixture === s.today;
  const opponent = opponentOf(s);
  let rng = s.rng;
  // Mulberry32. Keep all entropy in the save, never in the rendering loop.
  function random() {
    rng = (rng + 0x6d2b79f5) >>> 0;
    let t = Math.imul(rng ^ (rng >>> 15), 1 | rng);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function commit(patch: Partial<Slot>): Slot {
    return { ...s, ...patch, rng, revision: s.revision + 1 };
  }
  if (cmd.kind === "inbox") return s.read ? s : commit({ read: true });
  if (cmd.kind === "cancel") return s.pending ? commit({ pending: null }) : s;
  if (s.pending && cmd.kind !== "play") return s;
  if (cmd.kind === "train") {
    if (s.trained || (!cmd.recovery && s.energy < 10)) return s;
    return commit({
      trained: true,
      skill: s.skill + Number(!cmd.recovery),
      energy: Math.min(100, s.energy + (cmd.recovery ? 20 : -10)),
    });
  }
  if (cmd.kind === "advance") {
    const speed = cmd.speed,
      until = deadline(s, speed);
    if (matchday) return s;
    if (ended) {
      const year = s.year + 1;
      let career = s.career;
      if (
        career?.future &&
        s.profile &&
        s.profile.age + year - 2026 >= career.future.join
      ) {
        career = {
          active: career.future,
          signed: year,
          bio: signBio(career.bio, career.future),
        };
      }
      return commit({
        ...calendarTo(s, fixtureDay(year, 0) - 3),
        career,
        weeklyWage: career ? career.active.wage * 100 : s.weeklyWage,
        history: [summary(s), ...s.history],
        year,
        today: fixtureDay(year, 0) - 3,
        until: 0,
        games: 0,
        ratings: [],
        points: leagueOf({ ...s, career }).map(() => 0),
        goals: 0,
        assists: 0,
        energy: 100,
        trained: false,
        read: false,
      });
    }
    const today = Math.min(fixture, until);
    return commit({
      ...calendarTo(s, today),
      today,
      pace: speed,
      until,
      energy: Math.min(100, s.energy + 2 * (today - s.today)),
    });
  }

  if (!matchday) return s;
  if (cmd.kind === "moment") return commit({ pending: "moment" });
  if (cmd.kind === "play") {
    if (s.pending !== "moment") return s;
    const pass = cmd.pass;
    const win = random() * 100 < chance(s, pass);
    const rating = win ? (pass ? 8.3 : 8.9) : 6.7;
    return record(
      win ? 2 : 1,
      1,
      Number(win && !pass),
      Number(win && pass),
      rating,
      true,
    );
  }
  const score = () => Math.floor(random() * 3) + (random() < 0.18 ? 1 : 0);
  const home = score(),
    away = score();
  let goals = 0,
    assists = 0;
  for (let i = 0; i < home; i++) {
    const r = random();
    const finish = Math.min(0.55, 0.18 + s.energy * 0.0015 + s.skill * 0.01);
    if (r < finish) goals++;
    else if (r < finish + 0.2) assists++;
  }
  const rating = Number(
    Math.min(
      10,
      6 + goals * 1.25 + assists * 0.8 + (home > away ? 0.6 : 0) + random(),
    ).toFixed(1),
  );
  return record(home, away, goals, assists, rating);
  function record(
    home: number,
    away: number,
    goals: number,
    assists: number,
    rating: number,
    keyMoment = false,
  ) {
    const report = generate(
      random,
      s.today,
      opponent,
      home,
      away,
      goals,
      assists,
      rating,
      keyMoment,
    );
    const pts = home === away ? 1 : home > away ? 3 : 0;
    return commit({
      pending: null,
      reports: [
        s.career ? { ...report, clubId: s.career.active.id } : report,
        ...s.reports,
      ],
      games: s.games + 1,
      goals: s.goals + goals,
      assists: s.assists + assists,
      ratings: [...s.ratings, rating],
      energy: Math.max(0, s.energy - 12),
      trained: false,
      read: false,
      points: s.points.map(
        (p, i) =>
          p + (i === 0 ? pts : i === opponent ? (pts === 1 ? 1 : 3 - pts) : 1),
      ),
    });
  }
}

export function signCareer(
  name: string,
  id: string,
  seed: number,
  profile: PlayerProfile,
  origin: Origin,
  offerId: number,
  interimId?: number,
  trialPass?: boolean,
): Slot {
  const { bio, offers, state } = prepare(
    seed,
    profile.age,
    profile.nation,
    origin,
  );
  const selected = offers.find((o) => o.id === offerId);
  if (!selected) throw Error("Unknown offer");
  const future = selected.join > profile.age ? selected : undefined;
  const active = future
    ? offers.find((o) => o.id === interimId && o.kind !== "Foreign club")
    : selected;
  if (!active) throw Error("Choose a home academy");
  const career: StartInfo = {
    bio: signBio(bio, active),
    active: future ? { ...active, years: future.join - profile.age } : active,
    future,
    signed: 2026,
  };
  const slot: Slot = {
    ...fresh(name, id, seed, profile),
    career,
    energy: 80,
    rng: state,
    weeklyWage: active.wage * 100,
    points: divisionOf(active.id).map(() => 0),
  };
  if (active.kind === "One-week trial") {
    if (trialPass === undefined) throw Error("Complete the trial first");
    const trial = trialGame(slot, trialPass);
    if (trial.reports[0]!.rating < 7) throw Error("Trial unsuccessful");
    career.trialRating = trial.reports[0]!.rating;
    slot.rng = trial.rng;
  }
  return slot;
}
// Use the same preview match decision without adding the trial to league totals.
function trialGame(slot: Slot, pass: boolean) {
  return step(
    { ...slot, today: fixtureDay(2026, 0), pending: "moment" },
    { kind: "play", pass },
    0,
  );
}
export function trialResult(state: number, pass: boolean) {
  return trialGame(
    { ...fresh("Trial", "trial", 0), rng: state, energy: 80 },
    pass,
  ).reports[0]!;
}
