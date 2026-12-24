import type { Slot } from "./engine.ts";
import { clubFor, canonical } from "./start.ts";
import {
  ageing,
  declineAge,
  ageOf,
  overall,
  trainingOf,
  trainingWeek,
  weakest,
} from "./training.ts";
import { condition } from "./medical.ts";
import {
  experts,
  presets,
  questions,
  wants,
  type Effects,
} from "./lifeData.ts";
export * from "./lifeData.ts";
export const activities = [
  "Rest",
  "Extra training",
  "Family",
  "Partner",
  "Friends",
  "Education",
];
export const preferences = [
  "Only football now",
  "Open to love",
  "Looking for something serious",
];
export const stages = ["Dating", "Living together", "Married"];
type Hire = { level: number; credit: number; weeks: number };
export type Life = {
  week: number;
  time: number[];
  preference: number;
  family: number;
  friends: number;
  closeness: number;
  coaching: number;
  children: number;
  partner?: { kind: string; stage: number; weeks: number };
  team: Record<string, Hire>;
  pending?: number;
  recent: number[];
  news: string[];
};
export type LifeCommand = { kind: "life" } & (
  | { action: "plan"; time: number[] }
  | { action: "preference"; value: number }
  | { action: "hire"; name: string; level: number }
  | { action: "dismiss"; name: string }
  | { action: "answer"; id: number; yes: boolean }
);
export const lifeOf = (s: Slot): Life =>
  s.life ?? {
    week: 0,
    time: [...presets[trainingOf(s).plan]!],
    family: 70,
    friends: 60,
    closeness: 50,
    preference: 1,
    coaching: 0,
    children: 0,
    team: {},
    recent: [],
    news: [],
  };
const cap = (x: number) => Math.max(0, Math.min(100, x));
const range = (x: number, max: number) =>
  Number.isInteger(x) && x >= 0 && x <= max;
const validTime = (t: number[]) =>
  Array.isArray(t) &&
  t.length === 6 &&
  t.every((n) => range(n, 10)) &&
  t.reduce((a, b) => a + b, 0) === 10;
const abroad = (s: Slot) =>
  clubFor(s.career!.active.id)!.country !== canonical(s.profile!.nation);
function draw(s: Slot, l: Life, salt: number) {
  let x =
    Math.imul(s.seed + salt, 0x45d9f3b) ^ Math.imul(l.week + salt, 0x27d4eb2d);
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  return ((x ^ (x >>> 15)) >>> 0) / 4294967296;
}
export function timeUsed(l: Life) {
  const t = [...l.time];
  let cost = Object.keys(l.team).reduce((sum, k) => sum + experts[k]!.time, 0);
  if (cost < 0) t[0] = t[0]! - cost;
  for (const i of [1, 4, 3, 2, 5, 0]) {
    const n = Math.min(Math.max(cost, 0), t[i]!);
    t[i] = t[i]! - n;
    cost -= n;
  }
  if (!l.partner) {
    t[0] = t[0]! + t[3]!;
    t[3] = 0;
  }
  return t;
}
function note(l: Life, msg: string) {
  l.news = ["Week " + l.week + " · " + msg, ...l.news].slice(0, 12);
}
function meet(s: Slot, l: Life) {
  l.partner = {
    kind: Object.keys(wants)[Math.floor(draw(s, l, 8) * 4)]!,
    stage: 0,
    weeks: 0,
  };
  l.closeness = 55;
  note(l, "You met someone special.");
}
function eligible(s: Slot, l: Life, id: number) {
  const q = questions[id]!,
    p = l.partner;
  if (id >= 29 && ageOf(s) < 18) return false;
  if (id >= 26 && id <= 28)
    return !!p && p.stage === id - 26 && (id !== 28 || l.children < 3);
  if (
    q[0] === "Experts" &&
    !l.team[
      ["Sports nutritionist", "Football coach", "Personal trainer"][id - 23]!
    ]
  )
    return false;
  const fields: Record<string, unknown> = {
    ...l,
    balance: trainingOf(s).balance,
    age: ageOf(s),
    love: p ?? null,
    looking: preferences[l.preference],
    abroad: abroad(s),
    cash: s.balance / 100,
    wage: s.weeklyWage / 100,
    fame: s.career!.bio.fame,
  };
  return q[1].every(([k, op, v]) => {
    const x = fields[k];
    return op === "="
      ? x === v
      : op === "!="
        ? x !== v
        : op === ">"
          ? Number(x) > Number(v)
          : op === "<"
            ? Number(x) < Number(v)
            : Number(x) >= Number(v);
  });
}
function ask(s: Slot, l: Life) {
  const p = l.partner;
  if (p && p.stage === 0 && p.weeks >= 26 && l.closeness >= 65) return 26;
  if (
    p &&
    p.stage === 1 &&
    p.weeks >= 78 &&
    l.closeness >= 75 &&
    ageOf(s) >= 20
  )
    return 27;
  if (
    p &&
    p.stage === 2 &&
    l.children < 3 &&
    l.closeness >= 70 &&
    draw(s, l, 6) < 0.02
  )
    return 28;
  const financial = l.week % 12 === 0 && ageOf(s) >= 18;
  const pool = questions
    .map((_, i) => i)
    .filter((i) => (financial ? i >= 29 : i < 26) && eligible(s, l, i));
  const fresh = pool.filter(
    (i) => !l.recent.slice(0, Math.floor(pool.length / 2)).includes(i),
  );
  return fresh[Math.floor(draw(s, l, 13) * fresh.length)]!;
}
export function copyLife(s: Slot) {
  const l = lifeOf(s),
    b = s.career!.bio;
  return {
    ...s,
    life: { ...l, team: { ...l.team }, partner: l.partner && { ...l.partner } },
    career: { ...s.career!, bio: { ...b, attributes: { ...b.attributes } } },
    training: { ...trainingOf(s) },
  };
}
type Working = ReturnType<typeof copyLife>;
function boost(s: Working, k: string, n: number) {
  const b = s.career.bio;
  const key = k as
    "morale" | "trust" | "teammates" | "focus" | "care" | "injury" | "fame";
  b[key] = cap(b[key] + n);
}
function improve(s: Working, k: string, n: number) {
  const b = s.career.bio;
  b.attributes[k] = Math.min(20, b.attributes[k]! + n);
  b.rating = overall(b.attributes, b.position, b.legs);
  s.training.peak = Math.max(s.training.peak, b.rating);
}
export function applyLife(s: Working, e: Effects) {
  const l = s.life;
  for (const [k, v] of Object.entries(e)) {
    if (k === "stage" && l.partner) {
      l.partner.stage = v;
      l.partner.weeks = 0;
    } else if (k === "child") {
      l.children++;
      l.family = cap(l.family + 10);
    } else if (k === "meet") {
      if (!l.partner && ageOf(s) >= 18 && l.preference && draw(s, l, 5) < 0.5)
        meet(s, l);
    } else if (k === "skill") {
      if (condition(s) === "Fit") improve(s, weakest(s.career.bio), v);
    } else if (k === "balance")
      s.training.balance = cap(s.training.balance + v);
    else if (k === "wage")
      s.balance = Math.max(
        s.balance + Math.round(v * s.weeklyWage * 0.55),
        Math.min(s.balance, -20 * s.weeklyWage),
      );
    else if (k === "energy") s.energy = cap(s.energy + v);
    else if (
      k === "family" ||
      k === "friends" ||
      k === "closeness" ||
      k === "coaching"
    )
      l[k] = cap(l[k] + v);
    else boost(s, k, k === "care" ? v * 0.45 : v);
  }
}
export function hireBlock(s: Slot, name: string, level: number) {
  if (!Object.hasOwn(experts, name) || !range(level, 2)) return "Unavailable";
  if (lifeOf(s).team[name]) return "Already hired";
  if (name === "Language teacher" && !abroad(s)) return "Available abroad";
  if (level === 2 && s.career!.bio.fame < 40) return "Requires 40 fame";
  if (s.balance < experts[name]!.cost[level]! * 300)
    return "Insufficient funds";
  return "";
}
export function decide(slot: Slot, c: LifeCommand) {
  if (!slot.career) return;
  const s = copyLife(slot),
    l = s.life;
  if (c.action === "plan") {
    if (!validTime(c.time) || (!l.partner && c.time[3])) return;
    l.time = [...c.time];
  } else if (c.action === "preference") {
    if (l.partner || ageOf(s) < 18 || !range(c.value, 2)) return;
    l.preference = c.value;
  } else if (c.action === "hire") {
    if (hireBlock(s, c.name, c.level)) return;
    s.balance -= experts[c.name]!.cost[c.level]! * 300;
    l.team[c.name] = { level: c.level, credit: 3, weeks: 0 };
    note(l, c.name + " hired. First three weeks prepaid.");
  } else if (c.action === "dismiss") {
    if (!Object.hasOwn(l.team, c.name)) return;
    delete l.team[c.name];
    note(l, c.name + " released.");
  } else if (c.action === "answer") {
    if (
      l.pending !== c.id ||
      !range(c.id, questions.length - 1) ||
      typeof c.yes !== "boolean"
    )
      return;
    const q = questions[c.id]!,
      effect = q[c.yes ? 4 : 6];
    if ((effect.skill && condition(s) !== "Fit") || overLimit(s, effect))
      return;
    applyLife(s, effect);
    note(l, q[2] + " — " + q[c.yes ? 3 : 5]);
    l.pending = undefined;
  } else return;
  if (l.pending !== undefined && !eligible(s, l, l.pending))
    l.pending = undefined;
  return s;
}
export function personalWeek(
  slot: Slot,
  day: number,
  onFee?: (amount: number) => void,
) {
  if (!slot.career) return slot;
  const s = copyLife(slot),
    l = s.life,
    b = s.career.bio,
    fit = condition(s, day) === "Fit";
  l.week++;
  for (const [name, h] of Object.entries(l.team)) {
    const e = experts[name]!,
      cost = e.cost[h.level]! * 100,
      power = [1, 1.6, 2.2][h.level]!;
    if (
      (!h.credit && s.balance < cost) ||
      (name === "Language teacher" && !abroad(s))
    ) {
      delete l.team[name];
      note(l, name + " contract ended.");
      continue;
    }
    if (h.credit)
      s.life.team[name] = { ...h, credit: h.credit - 1, weeks: h.weeks + 1 };
    else {
      s.balance -= cost;
      onFee?.(cost);
      l.team[name] = { ...h, weeks: h.weeks + 1 };
    }
    for (const [k, v] of Object.entries(e.week)) {
      const current = k === "energy" ? s.energy : b[k as "care"];
      const change = v * power * (v > 0 && current >= 80 ? 0.3 : 1);
      if (k === "energy") s.energy = cap(s.energy + change);
      else boost(s, k, change);
    }
    for (const [k, v] of Object.entries(e.season)) {
      if (k === "legs") {
        if (ageOf(s) >= 30) {
          b.legs = cap(b.legs + (v * power) / 42);
          b.rating = overall(b.attributes, b.position, b.legs);
          s.training.peak = Math.max(s.training.peak, b.rating);
        }
        continue;
      }
      const key = k === "chosen" ? s.training.focus : k;
      const age = ageOf(s) + 1,
        young = age <= 21 ? 1.25 : age <= 27 ? 1 : age <= 31 ? 0.7 : 0.45;
      const back =
        name === "Personal trainer"
          ? Math.max(0, age - 1 - declineAge(b)) *
            0.13 *
            ageing[k as keyof typeof ageing] *
            0.16
          : 0;
      if (fit)
        improve(
          s,
          key,
          ((v * young * (0.7 + s.training.balance / 200) + back) *
            power *
            (b.attributes[key]! >= 15 ? 0.5 : 1)) /
            42,
        );
    }
    if (name === "Language teacher" && h.weeks >= 41) {
      delete l.team[name];
      note(l, "Language course complete.");
    }
  }
  const t = timeUsed(l),
    goal = (i: number) => Math.min(95, 20 + t[i]! * 25);
  l.family += (goal(2) - l.family) * 0.04;
  l.friends += (goal(4) - l.friends) * 0.04;
  l.coaching = cap(
    l.coaching +
      t[5]! * 0.25 +
      (s.career.active.kind.toLowerCase().includes("player-coach") ? 0.5 : 0),
  );
  if (l.partner) {
    const p = l.partner;
    p.weeks++;
    const bonus =
      p.kind === "Homebody"
        ? t[3]! >= 2
          ? 10
          : -15
        : p.kind === "Ambitious"
          ? t[3]! <= 2
            ? 8
            : -5
          : p.kind === "Private"
            ? b.fame < 45
              ? 12
              : -18
            : s.balance > s.weeklyWage * 10
              ? 10
              : -10;
    l.closeness += (cap(goal(3) + 8 + bonus) - l.closeness) * 0.04;
    if (l.closeness < 28 && draw(s, l, 1) < 0.03) {
      if (p.stage === 2) s.balance -= Math.round(Math.max(s.balance, 0) * 0.25);
      l.partner = undefined;
      l.closeness = 50;
      boost(s, "morale", -22);
      boost(s, "focus", -15);
      note(l, "Your relationship ended.");
    }
  } else if (ageOf(s) >= 18 && draw(s, l, 2) < [0, 0.015, 0.03][l.preference]!)
    meet(s, l);
  // Reward a stable support network and reflect cash pressure without
  // charging living costs twice or permanently compounding morale.
  const support = Math.min(l.family, l.friends, l.partner ? l.closeness : 100);
  const targetMorale = 60 + (support - 50) * 0.3 - (s.balance < 0 ? 10 : 0);
  b.morale = cap(b.morale + (targetMorale - b.morale) * 0.025);
  const penalty = [l.family, l.friends, l.partner ? l.closeness : 50].reduce(
    (n, x) => n + Math.max(0, 48 - x) * 1.1,
    0,
  );
  const out = trainingWeek(s, {
    rest: t[0]! + (fit ? 0 : t[1]!),
    extra: fit ? t[1]! : 0,
    penalty,
    fit,
  });
  if (out.training!.balance < 32 && fit && draw(s, l, 3) < 0.04) {
    out.medical = [
      {
        day,
        name: "Burnout",
        missed: 0,
        source: "Training",
        recurrence: false,
        plan: "Standard",
      },
      ...(s.medical ?? []),
    ];
    out.training!.balance = 45;
    out.energy = 90;
    out.career!.bio.morale = cap(out.career!.bio.morale - 10);
    note(l, "Burnout · Four weeks away from football.");
  }
  if (l.pending !== undefined && !eligible(out, l, l.pending))
    l.pending = undefined;
  if (l.week % 3 === 0 && l.pending === undefined) {
    l.pending = ask(out, l);
    l.recent = [l.pending, ...l.recent].slice(0, 15);
    out.read = false;
  }
  return out;
}
export function lifeScore(s: Slot) {
  const l = lifeOf(s);
  return Math.round(
    0.3 * l.family +
      0.2 * l.friends +
      0.2 * (l.partner ? l.closeness : 45) +
      0.3 * trainingOf(s).balance,
  );
}
export function validLife(s: Slot) {
  const l = s.life!;
  return (
    !!s.career &&
    !!l &&
    validTime(l.time) &&
    range(l.preference, 2) &&
    range(l.week, s.weeks) &&
    range(l.children, 3) &&
    [l.family, l.friends, l.closeness, l.coaching].every(
      (n) => Number.isFinite(n) && n >= 0 && n <= 100,
    ) &&
    (!l.partner ||
      (ageOf(s) >= 18 &&
        Object.hasOwn(wants, l.partner.kind) &&
        range(l.partner.stage, 2) &&
        range(l.partner.weeks, l.week))) &&
    !!l.team &&
    typeof l.team === "object" &&
    !Array.isArray(l.team) &&
    Object.entries(l.team).every(
      ([k, h]) =>
        Object.hasOwn(experts, k) &&
        h &&
        range(h.level, 2) &&
        range(h.credit, 3) &&
        range(h.weeks, l.week),
    ) &&
    Array.isArray(l.news) &&
    l.news.length <= 12 &&
    l.news.every((x) => typeof x === "string") &&
    Array.isArray(l.recent) &&
    l.recent.length <= 15 &&
    l.recent.every((x) => range(x, questions.length - 1)) &&
    (l.pending === undefined ||
      (range(l.pending, questions.length - 1) &&
        (ageOf(s) >= 18 ||
          (questions[l.pending]![0] !== "Love" && l.pending < 26))))
  );
}
export function normalizePlan(time: number[], partner: boolean) {
  const t = time.slice();
  if (!partner) {
    t[0] = t[0]! + t[3]!;
    t[3] = 0;
  }
  return t;
}
export function planName(s: Slot) {
  const l = lifeOf(s);
  return (
    Object.keys(presets).find(
      (k) =>
        normalizePlan(presets[k]!, !!l.partner).join() ===
        normalizePlan(l.time, !!l.partner).join(),
    ) ?? "Custom"
  );
}

export function overLimit(s: Slot, e: Effects) {
  return !!(
    e.wage &&
    e.wage < 0 &&
    (!s.weeklyWage ||
      s.balance + Math.round(e.wage * s.weeklyWage * 0.55) < -20 * s.weeklyWage)
  );
}
