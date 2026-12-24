import { personalPayment } from "./finance.ts";
import {
  capBook,
  openCircuit,
  continentalDay,
  circuitDays,
} from "./circuit.ts";
import type { Slot } from "./engine.ts";
import { stream } from "./match.ts";
import { ageOf, overall, roleSkills, growthRate } from "./training.ts";
import { positions, skills } from "./rules.ts";
import { type Position } from "./start.ts";
import { condition, type Protocol, type Injury } from "./medical.ts";
import { lifeOf, timeUsed } from "./life.ts";
import {
  SESSIONS,
  TEAM,
  INTENSITY,
  GROUP,
  MIND,
  AREAS,
  BODY_START,
  NEAR,
  SCAR_AREA,
  INJURIES,
  REHAB,
  PROJECTS,
  ENDINGS,
  NQ,
  TQ as trainingQuestions,
  RESULTS,
  PRESETS,
} from "./models.ts";
export const TQ = [...trainingQuestions, ...NQ];
export { SESSIONS, TEAM, INTENSITY, PROJECTS, PRESETS };
const { max, min, exp, round } = Math;
const clip = (x: number, l = 0, h = 100) => min(h, max(l, x));
const vector = (keys: readonly string[], f: (k: string) => number) =>
  Object.fromEntries(keys.map((k) => [k, f(k)]));
const norm = (r: () => number) =>
  Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
const parts = ["muscle", "mobility", "engine"];
const own = (o: object, k: string) =>
  typeof k === "string" && Object.hasOwn(o, k);
import { coachIndex } from "./manager.ts";
export function teamPlan(s: Slot) {
  return Object.keys(TEAM)[coachIndex(s)]!;
}
function opening(s: Slot): Academy {
  const r = stream(s.seed ^ 314159).random,
    b = s.career!.bio,
    pos = b.position,
    near = Object.keys(NEAR[pos]).filter((k) => NEAR[pos][k] >= 35);
  const hidden =
    near.length && r() < 0.4
      ? (near[Math.floor(r() * near.length)] as Position)
      : undefined;
  const room = b.potential - b.rating;
  const limit = vector(skills, (k) => {
    const v = b.attributes[k]!;
    let x = clip(
      v + (k in positions[pos][1] ? room : room * 0.75 + 0.6) + norm(r) * 0.8,
      v,
      20,
    );
    if (hidden && k in positions[hidden][1])
      x = clip(max(x, b.potential + 0.7 + norm(r) * 0.5), 1, 20);
    return x;
  });
  return {
    version: 2,
    hidden,
    limit,
    work: vector(skills, () => 0),
    breaks: vector(skills, () => 0),
    mind: vector(MIND, () =>
      clip(10 + (ageOf(s) - 16) * 0.12 + norm(r) * 2.6, 3, 18),
    ),
    body: vector(
      parts,
      (k) =>
        BODY_START[b.build][parts.indexOf(k)] +
        norm(r) * (k === "mobility" ? 5 : 4),
    ),
    wear: vector(AREAS, () => r() * 4 + max(0, ageOf(s) - 18) * 0.9),
    armour: vector(AREAS, () => 15),
    fresh: vector(AREAS, () => 0),
    know: vector(Object.keys(positions), (k) =>
      k === pos ? 100 : k === "GK" || pos === "GK" ? 0 : (NEAR[pos][k] ?? 15),
    ),
    target: undefined as Position | undefined,
    learning: 0,
    red: 0,
    base: 70,
    tired: 30,
    foot: [1, 2, 2, 3, 3, 4][Math.floor(r() * 6)]!,
    sessions: PRESETS[pos].Balanced[0].slice() as string[],
    intensity: "Normal",
    result: "",
    minutes: 0,
    perks: [] as string[],
    done: [] as string[],
    project: undefined as
      { name: string; weeks: number; quality: number } | undefined,
    question: -1,
    asked: [] as number[],
    news: [] as string[],
  };
}
type Vec = Record<string, number>;
export type Academy = {
  version: number;
  hidden?: Position;
  limit: Vec;
  work: Vec;
  breaks: Vec;
  mind: Vec;
  body: Vec;
  wear: Vec;
  armour: Vec;
  fresh: Vec;
  know: Vec;
  target?: Position;
  learning: number;
  red: number;
  base: number;
  tired: number;
  foot: number;
  sessions: string[];
  intensity: string;
  result: string;
  minutes: number;
  perks: string[];
  done: string[];
  project?: { name: string; weeks: number; quality: number };
  question: number;
  asked: number[];
  news: string[];
};
export function upgrade(s: Slot): Slot {
  if (!s.career || s.academy) return s;
  const a = opening(s);
  if (a.hidden && !s.games && !s.history.length) {
    const b = s.career.bio,
      attributes = { ...b.attributes };
    for (const k of roleSkills(a.hidden))
      if (!(k in positions[b.position][1]))
        attributes[k]! += max(0, a.limit[k]! - attributes[k]!) * 0.4;
    // Opening attributes include innate strengths, never first-week training gains.
    const training = s.training;
    s = {
      ...s,
      training:
        training &&
        !training.weeks &&
        !training.log.length &&
        !s.weeks &&
        !s.trained
          ? { ...training, baseline: { ...attributes } }
          : training,
      career: { ...s.career, bio: { ...b, attributes } },
    };
  }
  let circuit = openCircuit(s);
  for (const d of circuitDays(s.year))
    if (d <= s.today)
      circuit = continentalDay({ ...s, circuit }, d, true).circuit!;
  return { ...s, academy: a, circuit };
}
export function validAcademy(s: Slot) {
  const a = s.academy!;
  const numbers = (o: Record<string, number>, keys: readonly string[]) =>
    keys.every((k) => Number.isFinite(o[k]));
  return (
    !!s.career &&
    !!s.circuit &&
    a.version === 2 &&
    a.sessions.length === 4 &&
    a.sessions.every((k) => own(SESSIONS, k)) &&
    own(INTENSITY, a.intensity) &&
    [a.limit, a.work, a.breaks].every((o) => numbers(o, skills)) &&
    [a.wear, a.armour, a.fresh].every((o) => numbers(o, AREAS)) &&
    numbers(a.body, parts) &&
    numbers(a.mind, MIND) &&
    numbers(a.know, Object.keys(positions)) &&
    (!a.target || own(positions, a.target)) &&
    (!a.hidden || own(positions, a.hidden)) &&
    [a.learning, a.red, a.tired, a.base, a.foot, a.minutes].every(
      Number.isFinite,
    ) &&
    Number.isInteger(a.question) &&
    a.question >= -1 &&
    a.question < TQ.length &&
    (!a.project ||
      (own(PROJECTS, a.project.name) &&
        Number.isInteger(a.project.weeks) &&
        Number.isFinite(a.project.quality))) &&
    [a.perks, a.done, a.news].every(
      (x) => Array.isArray(x) && x.every((y) => typeof y === "string"),
    ) &&
    Array.isArray(a.asked) &&
    typeof a.result === "string"
  );
}
export type AcademyCommand = { kind: "academy" } & (
  | { action: "enable" | "switch" }
  | { action: "plan"; sessions: string[]; intensity: string }
  | { action: "learn" | "project"; name: string }
  | { action: "answer"; choice: 0 | 1 }
);
function clone(s: Slot): Slot {
  return {
    ...s,
    academy: JSON.parse(JSON.stringify(s.academy)),
    career: {
      ...s.career!,
      bio: { ...s.career!.bio, attributes: { ...s.career!.bio.attributes } },
    },
  };
}
function note(a: Academy, text: string) {
  a.news = [text, ...a.news].slice(0, 5);
}
function fits(s: Slot, conditions: [string, string, number][]) {
  const a = s.academy!,
    v: any = {
      ...s.career!.bio,
      energy: s.energy,
      captain: !!s.circuit?.captain,
      second: s.circuit?.second ?? null,
      caps: capBook(s).senior,
      age: ageOf(s),
      tired: a.tired,
      target: a.target ?? null,
      hurt: condition(s) === "Injured" ? 1 : null,
      confidence_low: a.mind.confidence! < 8,
    };
  return conditions.every(([k, op, n]) =>
    op === ">="
      ? v[k] >= n
      : op === "<="
        ? v[k] <= n
        : op === ">"
          ? v[k] > n
          : op === "<"
            ? v[k] < n
            : op === "!="
              ? v[k] !== n
              : v[k] === n,
  );
}
export function projectsFor(s: Slot) {
  return Object.keys(PROJECTS).filter(
    (k) => !s.academy!.done.includes(k) && fits(s, PROJECTS[k][3]),
  );
}
export function change(s: Slot, e: Record<string, number>) {
  const a = s.academy!,
    b = s.career!.bio;
  for (let [k, v] of Object.entries(e)) {
    if (k === "best")
      k = roleSkills(b.position).sort(
        (x, y) =>
          (positions[b.position][1] as Record<string, number>)[y]! -
          (positions[b.position][1] as Record<string, number>)[x]!,
      )[0]!;
    if (k.includes(":")) {
      const [key, x] = k.split(":") as ["limit" | "wear" | "armour", string];
      const o = a[key];
      o[x] = clip(
        o[x]! + v,
        key === "limit" ? 1 : 0,
        key === "limit" ? 20 : 100,
      );
    } else if (k in a.mind) a.mind[k] = clip(a.mind[k]! + v, 1, 20);
    else if (k in a.body) a.body[k] = clip(a.body[k]! + v, 10, 95);
    else if (k in b.attributes) {
      b.attributes[k] = clip(b.attributes[k]! + v, 1, 20);
      a.limit[k] = max(a.limit[k]!, b.attributes[k]!);
    } else if (k === "stop" && s.circuit)
      s.circuit = { ...s.circuit, retired: true };
    else if (k === "energy") s.energy = clip(s.energy + v);
    else if (k === "foot") a.foot = min(5, a.foot + v);
    else if (k === "tired") a.tired = clip(a.tired + v);
    else if (k === "perk") a.perks.push(String(v));
    else if (k === "know" && a.target)
      a.know[a.target] = clip(a.know[a.target]! + v);
    else if (k === "armour" || k === "wear") {
      for (const x of Object.keys(a[k])) a[k][x] = clip(a[k][x]! + v);
    } else if (k === "wage") s.balance += round(v * s.weeklyWage);
    else if (k === "rush" && s.medical?.[0]?.weeks) {
      const [h, ...old] = s.medical;
      s.medical = [{ ...h, weeks: 1 }, ...old];
      const area = INJURIES[h.name]?.area ?? "Back";
      a.wear[area] = clip(a.wear[area]! + 8);
    } else if (k in b) (b as any)[k] = clip((b as any)[k] + v);
  }
  b.rating =
    overall(b.attributes, b.position, b.legs) -
    (100 - a.know[b.position]!) * 0.035;
}
export function academyAction(s: Slot, c: AcademyCommand) {
  if (!s.career) return;
  if (c.action === "enable") return s.academy ? undefined : upgrade(s);
  if (!s.academy) return;
  const x = clone(s),
    a = x.academy!,
    b = x.career!.bio;
  if (c.action === "plan") {
    if (
      c.sessions.length !== 4 ||
      !c.sessions.every((k) => own(SESSIONS, k)) ||
      !own(INTENSITY, c.intensity)
    )
      return;
    a.sessions = c.sessions.slice();
    a.intensity = c.intensity;
    const focus = skills.find((k) => SESSIONS[a.sessions[0]!].skills[k]);
    if (focus && x.training) x.training = { ...x.training, focus };
  } else if (c.action === "learn") {
    if (
      !own(positions, c.name) ||
      b.position === "GK" ||
      c.name === "GK" ||
      c.name === b.position ||
      c.name === a.target
    )
      return;
    a.target = c.name as Position;
    a.learning = 100;
    a.sessions = PRESETS[b.position]["New position"][0].slice();
  } else if (c.action === "switch") {
    if (!a.target || a.know[a.target]! < 75) return;
    b.position = a.target;
    a.target = undefined;
    a.sessions = PRESETS[b.position].Balanced[0].slice();
    change(x, {});
  } else if (c.action === "project") {
    if (a.project || !projectsFor(x).includes(c.name)) return;
    a.project = { name: c.name, weeks: 0, quality: 0 };
  } else if (c.action === "answer") {
    if (a.question < 0 || ![0, 1].includes(c.choice)) return;
    const q = TQ[a.question];
    if (!fits(x, q[1])) {
      a.question = -1;
      return x;
    }
    if (s.sheet && q[4 + c.choice * 2].rush) return;
    change(x, q[4 + c.choice * 2]);
    note(a, q[3 + c.choice * 2]);
    a.question = -1;
  } else return;
  return personalPayment(s, x, false);
}
export function formBoost(s: Slot, big = false) {
  const a = s.academy;
  return a
    ? round(
        100 *
          ((a.mind.confidence! - 10) * 0.04 -
            max(0, a.tired - 50) * 0.035 +
            max(0, 30 - a.tired) * 0.008 +
            (big ? (a.mind.pressure! - 10) * 0.07 : 0)),
      ) / 100
    : 0;
}
function speed(age: number, g: string, bloom: boolean) {
  const rate = bloom ? 0.32 : growthRate(age);
  return g === "body"
    ? rate * (age <= 18 ? 1.15 : age <= 21 ? 1.05 : age <= 25 ? 0.9 : 0.6)
    : g === "ball"
      ? max(rate * (age <= 20 ? 1.12 : 1), age <= 34 ? 0.015 : 0)
      : max(
          rate * (age <= 20 ? 0.85 : age <= 23 ? 1.05 : 1.3),
          age <= 36 ? 0.05 : 0.02,
        );
}
export const rehabNames = {
  Standard: "Normal plan",
  Cautious: "Full rehab",
  Accelerated: "Rush back",
};
export function rehab(s: Slot, plan: Protocol) {
  const x = clone(s),
    h = x.medical![0]!,
    i = INJURIES[h.name],
    r = REHAB[rehabNames[plan]],
    a = x.academy!;
  if (!i || !h.weeks) return x;
  const rand = stream(s.seed ^ h.day ^ 902).random;
  change(x, {
    trust: r.trust,
    ["wear:" + i.area]:
      i.wear * 0.8 * r.wear * (0.5 + rand()) * (h.recurrence ? 1.35 : 1),
  });
  for (const k of Object.keys(i.scar))
    a.limit[k] = clip(
      a.limit[k]! -
        i.scar[k] *
          r.scar *
          (0.2 + rand() * 1.6) *
          (1 + max(0, ageOf(s) - 25) * 0.04),
      1,
      20,
    );
  a.fresh[i.area] = 1.9 * r.again;
  return personalPayment(s, x, false);
}
export function hazards(
  s: Slot,
  sessions: string[],
  load: number,
  minutes: number,
) {
  const a = s.academy!,
    b = s.career!.bio,
    r = INTENSITY[a.intensity].risk;
  const spike =
    1 +
    1.6 * max(0, load / max(35, a.base) - 1.12) ** 1.2 +
    0.5 * max(0, 0.7 - a.base / 70);
  const physio = s.life?.team["Private physio"];
  const general =
    (physio ? [0.9, 0.83, 0.76][physio.level]! : 1) *
    spike *
    (1 + Math.min(0.25, max(0, 60 - s.energy) / 160)) *
    (1 + max(0, a.tired - 45) * 0.018) *
    (0.75 + b.injury / 80) *
    (1.35 - b.durability * 0.035) *
    b.body.injury *
    (1 + max(0, ageOf(s) - 27) * 0.035) *
    (1.12 - b.care * 0.0024);
  const hours = (minutes / 60) * 0.019 + sessions.length * 1.25 * 0.0028 * r;
  return vector(Object.keys(INJURIES), (name) => {
    const i = INJURIES[name],
      k = i.area;
    let old = 1 + a.wear[k]! * 0.016 + a.fresh[k]!,
      guard = 1 - a.armour[k]! * 0.006,
      stress =
        1 +
        sessions.reduce((x, y) => x + (SESSIONS[y].stress[k] ?? 0), 0) *
          0.16 *
          r;
    if (name === "Kick on the leg") old = guard = stress = 1;
    if (["Hamstring", "Groin", "Thigh"].includes(k))
      old *= 1 + max(0, 50 - a.body.mobility!) * 0.012;
    if (["Knee", "Back"].includes(k))
      old *= 1 + max(0, a.body.muscle! - 72) * 0.02;
    return hours * i.share * stress * general * old * guard;
  });
}
export const totalRisk = (v: Record<string, number>) =>
  Object.values(v).reduce((x, y) => x + y, 0);
export function injuryRecord(
  s: Slot,
  day: number,
  source: Injury["source"],
  risks: Record<string, number>,
): Injury {
  const r = stream(s.seed ^ day ^ 401).random;
  let v = r() * totalRisk(risks);
  const name =
      Object.keys(risks).find((k) => (v -= risks[k]!) <= 0) ?? "Back pain",
    i = INJURIES[name],
    recurrence = s.academy!.fresh[i.area]! > 0.4;
  const weeks = max(
    1,
    round(
      (i.days *
        (i.days < 100 ? exp(-0.1 + 0.45 * norm(r)) : 0.88 + r() * 0.37) *
        (recurrence ? 1.2 : 1)) /
        7,
    ),
  );
  return { name, weeks, recurrence, day, source, missed: 0 };
}
export function school(s: Slot, day: number) {
  const x = clone(s),
    a = x.academy!,
    b = x.career!.bio,
    r = stream(s.seed ^ Math.imul(day, 12973)).random;
  const age = ageOf(x),
    m = a.mind,
    body = a.body,
    pos = b.position,
    weight = positions[pos][1] as Record<string, number>;
  const hurt = condition(x, day) !== "Fit";
  if (a.question >= 0 && !fits({ ...x, today: day }, TQ[a.question][1]))
    a.question = -1;
  if ((x.weeks + 1) % 3 === 0 && a.question < 0) {
    const pool = Object.keys(TQ)
      .map(Number)
      .filter(
        (i) =>
          fits({ ...x, today: day }, TQ[i][1]) &&
          (!hurt || TQ[i][0] === "Injury") &&
          (TQ[i][0] !== "Continental" ||
            x.circuit?.games.some((g) => day - g.day < 7)) &&
          (TQ[i][0] !== "National team" ||
            (!x.circuit?.retired &&
              x.international?.campaigns[0]?.games.some(
                (g) => day - g.day < 7,
              ))),
      );
    const fresh = pool.filter(
        (i) => !a.asked.slice(-Math.floor(pool.length / 2)).includes(i),
      ),
      list = fresh.length ? fresh : pool;
    if (list.length) {
      a.question = list[Math.floor(r() * list.length)]!;
      a.asked = [...a.asked.slice(-19), a.question];
    }
  }
  if (hurt) {
    a.result = "Rehab";
    a.base += (30 - a.base) * 0.1;
    a.tired += (15 - a.tired) * 0.4;
    const h = x.medical![0]!,
      k = INJURIES[h.name]?.area ?? "Back";
    a.armour[k] = clip(
      a.armour[k]! +
        { Standard: 3, Cautious: 6, Accelerated: 1 }[h.plan ?? "Standard"],
    );
    change(x, {
      pace: -0.012,
      stamina: -0.02,
      strength: -0.008,
      resilience: 0.02,
    });
    return personalPayment(s, x, false);
  }
  const recent = (d: number) => d > day - 7 && d <= day;
  const minutes = (a.minutes =
    x.reports
      .filter((t) => recent(t.day))
      .reduce((n, t) => n + (t.detail ? t.detail.off - t.detail.on : 0), 0) +
    (x.international?.campaigns
      .flatMap((c) => c.games)
      .filter((g) => recent(g.day))
      .reduce((n, g) => n + g.minutes, 0) ?? 0) +
    (x.circuit?.games
      .filter((g) => recent(g.day))
      .reduce((n, g) => n + g.minutes, 0) ?? 0));
  const mine = a.sessions.slice(0, minutes > 100 ? 2 : 4);
  if (a.project) mine.pop();
  const week: string[] = [...mine, ...TEAM[teamPlan(s)]],
    how = INTENSITY[a.intensity];
  const load = max(
    10,
    week.reduce(
      (n, k, i) =>
        n +
        SESSIONS[k].load *
          (i < mine.length && SESSIONS[k].load > 0 ? how.load : 1),
      0,
    ) +
      (a.project ? 6 : 0) +
      (minutes / 90) * 28 +
      max(0, timeUsed(lifeOf(x))[1]! - 2) * 4,
  );
  const risks = hazards(x, week, load, 0);
  const recover =
    0.72 +
    Math.min(0.08, max(0, timeUsed(lifeOf(x))[0]! - 3) * 0.02) +
    b.care / 420 +
    x.energy / 700 +
    b.attributes.stamina! / 190 -
    max(0, age - 29) * 0.012;
  a.tired = clip(a.tired * 0.6 + (0.4 * 38 * (load / 88) ** 1.55) / recover);
  a.base += (load - a.base) * 0.14;
  x.energy = clip(x.energy - max(0, a.tired - 45) * 0.12);
  const roll =
    (m.professional! - 10) * 0.1 +
    (b.focus - 60) * 0.015 +
    (x.energy - 70) * 0.012 +
    (b.morale - 60) * 0.008 -
    max(0, a.tired - 52) * 0.045 +
    norm(r) * 0.8;
  const [result, gain] =
    RESULTS[
      roll > 1.35 ? 0 : roll > 0.55 ? 1 : roll > -0.55 ? 2 : roll > -1.4 ? 3 : 4
    ];
  a.result = result;
  const { muscle: u = 0, mobility: v = 0, engine: w = 0 } = body;
  const adjust: Record<string, number> = {
    pace: -max(0, u - 72) * 0.045 - max(0, 35 - v) * 0.03,
    strength: (u - 58) * 0.045,
    stamina: (w - 54) * 0.045 - max(0, u - 75) * 0.04,
    dribbling: (v - 50) * 0.012 - max(0, u - 75) * 0.04,
    heading: (b.height - 181) * 0.04,
  };
  for (const k of skills) {
    const dose =
      (k === "goalkeeping" && pos !== "GK" ? 0 : 0.1) +
      (weight[k] ? (minutes / 90) * (0.2 + 0.05 * weight[k]!) : 0) +
      week.reduce(
        (n, t, i) =>
          n +
          (SESSIONS[t].skills[k] ?? 0) *
            (i < mine.length ? how.learn : 1) *
            0.75,
        0,
      );
    const loss = (SCAR_AREA[k] ?? []).reduce(
      (n: number, t: string) => n + max(0, a.wear[t]! - 45) * 0.018,
      0,
    );
    const room =
      clip(a.limit[k]! + (adjust[k] ?? 0) - loss, 1, 20) - b.attributes[k]!;
    // A late development window needs game time. Taper gains near potential.
    const developing = b.bloom > 0 && age <= 33 && minutes >= 30;
    const ceiling = clip(0.69 + (b.potential - b.rating) * 0.09, 0.52, 1.12);
    // Keep training productive between fixtures. Cap the bonus at one full match.
    const experience = 0.94 + 0.12 * clip(minutes / 90, 0, 1);
    let rate = speed(age, GROUP[k], developing) * ceiling * experience;
    if (a.learning > 0 && room > 0.6 && k in positions[a.target ?? pos][1])
      rate = max(rate, 0.13) * 1.9;
    b.attributes[k] = clip(
      b.attributes[k]! +
        (room < 0
          ? room * 0.02
          : ((room * rate) / 40) *
            1.6 *
            (1 - exp(-0.95 * dose)) *
            gain *
            (0.85 + b.care / 333)),
      1,
      20,
    );
    if (dose > 0.8) a.work[k]! += dose * gain;
    if (
      a.work[k]! > 22 &&
      a.breaks[k]! < 3 &&
      (k !== "goalkeeping" || pos === "GK") &&
      r() <
        (room < 1 ? 0.022 : 0.01) *
          (1 + (m.professional! - 10) * 0.06) *
          (age <= 24 ? 1 : age <= 29 ? 0.6 : GROUP[k] !== "body" ? 0.3 : 0)
    ) {
      a.limit[k] = clip(a.limit[k]! + 0.25 + r() * 0.5, 1, 20);
      a.breaks[k]!++;
      a.work[k] = 0;
      m.confidence = clip(m.confidence! + 1, 1, 20);
      note(a, "Breakthrough · " + k);
    }
  }
  week.forEach((key, i) => {
    const t = SESSIONS[key];
    for (const k in t.body)
      body[k] = clip(
        body[k]! + t.body[k] * (i < mine.length ? how.load : 1) * 0.55,
        10,
        95,
      );
    for (const k in t.mind)
      m[k] = clip(m[k]! + t.mind[k] * gain * (m[k]! < 14 ? 0.7 : 0.3), 1, 20);
    for (const k of AREAS) {
      a.armour[k] = clip(a.armour[k]! + (t.armour ?? 0) * 0.55);
      a.wear[k] = max(0, a.wear[k]! - (t.heal ?? 0));
    }
  });
  parts.forEach(
    (k, i) => (body[k]! += (BODY_START[b.build][i] - body[k]!) * 0.012),
  );
  for (const k in m) m[k]! += (10.5 - m[k]!) * 0.003;
  m.confidence! +=
    (10.5 - m.confidence!) * 0.012 +
    (result === "Everything clicks"
      ? 0.12
      : result === "Good week"
        ? 0.04
        : result === "Bad week"
          ? -0.12
          : 0) *
      (m.confidence! < 15 ? 1 : 0.4);
  const count = (k: string) => week.filter((v) => v === k).length;
  for (const k of AREAS) {
    a.armour[k]! *= 0.94;
    a.fresh[k]! *= 0.88;
  }
  a.wear.Knee! +=
    (0.02 * minutes) / 90 + (a.intensity === "Extreme" ? 0.05 : 0);
  a.wear.Back! += 0.03 * count("Heavy gym") * how.risk;
  a.wear.Hamstring! += 0.02 * count("Sprint training") * how.risk;
  a.learning = max(0, a.learning - 1);
  if (a.target) {
    const k = a.target;
    const played = x.reports
      .filter((t) => recent(t.day) && t.detail?.position === k)
      .reduce((n, t) => n + t.detail!.off - t.detail!.on, 0);
    const inc =
      (0.75 * count("New position school") * gain + (0.9 * played) / 90) *
      (age <= 20 ? 1.25 : age <= 26 ? 1 : 0.8) *
      (0.6 + b.attributes.positioning! / 25) *
      (0.55 + (NEAR[pos][k] ?? 15) / 90);
    a.know[k] = clip(a.know[k]! + inc * (a.know[k]! < 80 ? 1 : 0.6));
  }
  if (a.project) {
    const j = a.project,
      [length, trait, base, , ...ends] = PROJECTS[j.name];
    j.weeks++;
    j.quality +=
      (m[trait]! - 10) * 0.1 +
      (b.focus - 60) * 0.015 -
      max(0, a.tired - 50) * 0.03 +
      norm(r) * 0.5;
    if (j.weeks >= length) {
      const score = base + j.quality / j.weeks + norm(r) * 0.85,
        n = score > 1.25 ? 0 : score > 0.05 ? 1 : score > -1 ? 2 : 3;
      a.done.push(j.name);
      a.project = undefined;
      change(x, ends[n]);
      note(a, j.name + " · " + ENDINGS[n]);
    }
  }
  a.red = a.tired > 72 ? a.red + 1 : max(0, a.red - 2);
  if (a.red >= 5 && r() < 0.13) {
    a.red = 0;
    x.medical = [
      {
        name: "Overtraining",
        weeks: 3 + Math.floor(r() * 6),
        plan: "Cautious",
        day,
        source: "Training",
        missed: 0,
        recurrence: false,
      },
      ...(x.medical ?? []),
    ];
    change(x, { confidence: -1.5, morale: -12 });
  } else if (r() < totalRisk(risks)) {
    const h = injuryRecord(x, day, "Training", risks);
    x.medical = [h, ...(x.medical ?? [])];
    change(x, {
      confidence: -min(2, h.weeks! * 0.08),
      morale: -min(20, 2 + h.weeks!),
    });
  }
  b.weight =
    round((b.height / 100) ** 2 * (20.6 + body.muscle! * 0.05) * 10) / 10;
  if (a.know[pos]! < 100)
    a.know[pos] = clip(a.know[pos]! + (0.9 * minutes) / 90);
  b.rating = overall(b.attributes, pos, b.legs) - (100 - a.know[pos]!) * 0.035;
  if (x.training)
    x.training = { ...x.training, peak: max(x.training.peak, b.rating) };
  if (a.question >= 0 && !fits({ ...x, today: day }, TQ[a.question][1]))
    a.question = -1;
  return personalPayment(s, x, false);
}
export function positionHint(s: Slot) {
  const a = s.academy!,
    p = s.career!.bio.position,
    r = stream(s.seed ^ Math.imul(s.year, 13007)).random;
  const near = Object.keys(NEAR[p]).filter((k) => NEAR[p][k] >= 35);
  if (a.hidden && a.hidden !== p && r() < 0.7) return a.hidden;
  return r() < 0.3 ? near[Math.floor(r() * near.length)] : undefined;
}
