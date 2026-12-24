import { condition } from "./medical.ts";
import type { Slot } from "./engine.ts";
import { positions, skills } from "./rules.ts";
import { clubFor, type StartInfo, type Position } from "./start.ts";
import { BODY } from "./startData.ts";
export const disciplines = skills;
export type Skill = (typeof skills)[number];
type Bio = StartInfo["bio"];
type Attributes = Record<string, number>;
// With no partner, the original time planner redirects unused partner time to rest.
export const routines = {
  Balanced: { rest: 5, extra: 2 },
  "Football first": { rest: 3, extra: 6 },
  "Family first": { rest: 5, extra: 0 },
} as const;
export type Routine = keyof typeof routines;
export type Session = "Practice" | "Weakest skill" | "Rest";
type Log = {
  day: number;
  session: Session;
  skill: Skill;
  gain: number;
  energy: number;
};
export type Training = {
  plan: Routine;
  focus: Skill;
  baseline: Attributes;
  points: Attributes;
  balance: number;
  peak: number;
  weeks: number;
  log: Log[];
};
export type ReviewData = {
  before: Attributes;
  after: Attributes;
  startRating: number;
  rating: number;
  starts: number;
  minutes: number;
  weeks: number;
  sessions: number;
  bonus: Attributes;
};
export const roleSkills = (position: Position) =>
  Object.keys(positions[position][1]) as Skill[];
const clamp = (n: number, min = 0, max = 100) =>
  Math.min(max, Math.max(min, n));
export const ageOf = (s: Slot) => s.profile!.age + s.year - 2026;
export function overall(a: Attributes, pos: Position, legs: number) {
  const weights = Object.entries(positions[pos][1]) as [string, number][];
  return (
    weights.reduce((n, [k, w]) => n + w * a[k]!, 0) /
      weights.reduce((n, [, w]) => n + w, 0) -
    Math.max(0, 20 - legs) * 0.08
  );
}
export function trainingOf(s: Slot): Training {
  if (s.training) return s.training;
  const b = s.career!.bio;
  const main = roleSkills(b.position);
  const weights = positions[b.position][1] as Attributes;
  return {
    plan: "Balanced",
    focus: main.reduce((a, k) => (weights[k]! > weights[a]! ? k : a)),
    baseline: { ...b.attributes },
    points: {},
    weeks: 0,
    log: [],
    balance: 65,
    peak: b.rating,
  };
}
export const weakest = (b: Bio) =>
  skills
    .slice(0, -1)
    .reduce((a, k) => (b.attributes[k]! < b.attributes[a]! ? k : a));
export function participation(s: Slot) {
  let starts = 0,
    minutes = 0;
  for (const r of s.reports.slice(0, s.games)) {
    if (!r.detail) {
      starts++;
      minutes += 90;
      continue;
    }
    if (!r.detail.on) starts++;
    minutes += r.detail.off - r.detail.on;
  }
  return { starts, minutes };
}
export function sessionEffect(s: Slot, session: Session, focus: Skill) {
  const b = s.career!.bio;
  const skill = session === "Weakest skill" ? weakest(b) : focus;
  const energy = session === "Rest" ? 12 : session === "Practice" ? -6 : -10;
  const gain = Math.min(
    20 - b.attributes[skill]!,
    session === "Rest"
      ? 0
      : (session === "Practice" ? 0.05 : 0.2) *
          (ageOf(s) < 30 ? 1 : Math.max(0.1, b.legs / 100)),
  );
  return { day: s.today, session, skill, energy, gain };
}
export function perform(s: Slot, session: Session, focus: Skill) {
  if (
    (session !== "Rest" && condition(s) !== "Fit") ||
    !s.career ||
    s.trained ||
    !skills.includes(focus)
  )
    return;
  const t = trainingOf(s),
    b = s.career.bio;
  const effect = sessionEffect(s, session, focus);
  if (
    s.energy + effect.energy < 0 ||
    (session !== "Rest" && !effect.gain) ||
    (session === "Rest" && s.energy >= 100)
  )
    return;
  const attributes = {
    ...b.attributes,
    [effect.skill]: b.attributes[effect.skill]! + effect.gain,
  };
  const rating = overall(attributes, b.position, b.legs);
  const energy = clamp(s.energy + effect.energy);
  const training: Training = {
    ...t,
    focus,
    peak: Math.max(t.peak, rating),
    log: [{ ...effect, energy: energy - s.energy }, ...t.log],
  };
  return {
    trained: true,
    energy,
    training,
    career: {
      ...s.career,
      bio: {
        ...b,
        attributes,
        rating,
        focus: clamp(b.focus - (session === "Rest" ? 3 : 0)),
      },
    },
  };
}
// Apply the training and rest portion of personal_week once per payroll boundary.
// Keep the points already earned on each skill when a player changes focus.
export function trainingWeek(
  s: Slot,
  custom?: { rest: number; extra: number; penalty: number; fit: boolean },
) {
  if (!s.career) return s;
  const t = trainingOf(s),
    b = s.career.bio,
    { rest, extra } = custom ?? routines[t.plan];
  const load = Math.max(0, extra - 2);
  const target = clamp(
    90 - 14 * Math.max(0, 3 - rest) - 9 * load - (custom?.penalty ?? 0),
  );
  const balance = t.balance + (target - t.balance) * 0.08;
  const energy = Math.round(clamp(s.energy + rest - 3 - load * 1.2) * 10) / 10;
  const points = !extra
    ? t.points
    : { ...t.points, [t.focus]: (t.points[t.focus] ?? 0) + extra };
  const bio = {
    ...b,
    injury: clamp(b.injury + Math.max(0, extra - 3) * 0.6),
    morale: clamp(b.morale + (balance - 62) * 0.05),
  };
  return {
    ...s,
    energy,
    trained: false,
    training: {
      ...t,
      balance,
      points,
      weeks: t.weeks + Number(custom?.fit ?? true),
    },
    career: { ...s.career, bio },
  };
}
export const ageing: Record<Skill, number> = {
  pace: 1.7,
  stamina: 1.4,
  dribbling: 1.1,
  strength: 0.9,
  tackling: 0.8,
  flair: 0.8,
  finishing: 0.6,
  heading: 0.6,
  goalkeeping: 0.35,
  passing: 0.25,
  positioning: -0.1,
  composure: -0.3,
};
export const growthRate = (age: number) =>
  age <= 20 ? 0.2 : age <= 23 ? 0.17 : age <= 26 ? 0.11 : age <= 29 ? 0.04 : 0;
export function declineAge(b: Bio) {
  const body = BODY[b.build];
  return clamp(
    31 +
      (b.position === "GK" ? 1.5 : 0) +
      ((b.care - 50) / 50) * 3 +
      body.decline +
      ((b.durability - 10) / 10) * 1.2 +
      (b.mode === "Late bloomer" ? 2 : 0),
    27,
    37,
  );
}
export function develop(s: Slot, roll: number) {
  const career = s.career!,
    b = career.bio,
    t = trainingOf(s),
    age = ageOf(s),
    body = BODY[b.build];
  const { starts, minutes } = participation(s);
  const share = 0.55 + 0.45 * Math.min(1, starts / 30);
  const surge = b.bloom > 0 && starts >= 15;
  const rate = surge ? 0.32 : growthRate(age);
  const academy =
    age <= 21 ? 0.7 + clubFor(career.active.id)!.academy / 200 : 1;
  const grow = s.academy
    ? 0
    : Math.max(0, b.potential - b.rating) *
      rate *
      share *
      (0.85 + b.care / 333) *
      (0.8 + 0.4 * roll) *
      academy;
  const threshold = declineAge(b);
  const late = Math.max(0, age - threshold);
  const wear = s.academy
    ? Object.values(s.academy.wear).reduce(
        (n, v) => n + Math.max(0, v - 35) * 0.035,
        0,
      )
    : 0;
  const legs =
    age < 30
      ? b.legs
      : Math.max(
          0,
          b.legs -
            wear -
            (4 + Math.min(12, minutes / 250) + Math.max(0, age - 33) * 0.75) *
              (1.35 - b.care / 140) *
              body.legs *
              (b.position === "GK" ? 0.72 : 1),
        );
  const nextAge = age + 1,
    young =
      nextAge <= 21 ? 1.25 : nextAge <= 27 ? 1 : nextAge <= 31 ? 0.7 : 0.45;
  const total = Object.values(t.points).reduce((a, n) => a + n, 0);
  const pool = s.academy
    ? 0
    : Math.min(3, total / 40) * 0.05 * (0.7 + t.balance / 200) * young;
  const attributes: Attributes = {},
    bonus: Attributes = {};
  for (const k of skills) {
    const value = clamp(
      b.attributes[k]! + grow - late * 0.13 * ageing[k],
      1,
      20,
    );
    const extra =
      ((pool * (t.points[k] ?? 0)) / Math.max(1, total)) *
      (value < 15 ? 1 : 0.5);
    attributes[k] = clamp(value + extra, 1, 20);
    bonus[k] = attributes[k]! - value;
  }
  const m = s.academy?.body;
  const build =
    m && m.muscle! > 76 && m.muscle! > m.engine! + 12
      ? b.height >= 184
        ? "Tall and strong"
        : "Explosive"
      : m && m.engine! > 74 && m.engine! > m.muscle! + 14
        ? "Endless engine"
        : b.build;
  const rating =
    overall(attributes, b.position, legs) -
    (100 - (s.academy?.know[b.position] ?? 100)) * 0.035;
  const bio: Bio = {
    ...b,
    // Reassess young players at season boundaries. Injury absences alone
    // never lower a ceiling. Keep the saved rating as the floor.
    potential:
      age <= 24
        ? Math.max(
            rating,
            b.rating,
            Math.min(
              20,
              b.potential +
                (minutes >= 900 && b.care >= 55 ? 0.12 : 0) +
                (surge ? 0.16 : 0) -
                (b.care < 35 && t.weeks >= 20 ? 0.08 : 0),
            ),
          )
        : b.potential,
    build,
    body: BODY[build],
    attributes,
    rating,
    legs,
    bloom: b.bloom - Number(surge),
  };
  const review: ReviewData = {
    before: t.baseline,
    after: attributes,
    startRating: overall(t.baseline, b.position, b.legs),
    rating,
    starts,
    minutes,
    weeks: t.weeks,
    sessions: t.log.length,
    bonus,
  };
  const training: Training = {
    ...t,
    baseline: { ...attributes },
    peak: Math.max(t.peak, rating),
    weeks: 0,
    log: [],
    points: {},
  };
  return { career: { ...career, bio }, training, review };
}
export function validAttributes(a: Attributes, min = 1, max = 20) {
  return (
    !!a &&
    skills.every((k) => Number.isFinite(a[k]) && a[k]! >= min && a[k]! <= max)
  );
}
export function validTraining(t: Training) {
  return (
    !!t &&
    Object.hasOwn(routines, t.plan) &&
    skills.includes(t.focus) &&
    validAttributes(t.baseline) &&
    Number.isFinite(t.peak) &&
    Number.isFinite(t.balance) &&
    t.balance >= 0 &&
    t.balance <= 100 &&
    Number.isInteger(t.weeks) &&
    t.weeks >= 0 &&
    t.weeks <= 54 &&
    !!t.points &&
    Object.entries(t.points).every(
      ([k, n]) =>
        skills.includes(k as Skill) &&
        Number.isInteger(n) &&
        n >= 0 &&
        n <= 540,
    ) &&
    Array.isArray(t.log) &&
    t.log.length <= 55 &&
    t.log.every(
      (x) =>
        Number.isInteger(x.day) &&
        skills.includes(x.skill) &&
        ["Practice", "Weakest skill", "Rest"].includes(x.session) &&
        Number.isFinite(x.energy) &&
        Number.isFinite(x.gain),
    )
  );
}
