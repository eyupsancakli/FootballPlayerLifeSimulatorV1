import { hazards, totalRisk, injuryRecord, rehabNames } from "./academy.ts";
import { INJURIES, REHAB } from "./models.ts";
import { timeUsed, lifeOf } from "./life.ts";
import type { Slot } from "./engine.ts";
export const protocols = {
  Standard: { delay: 0, limited: 7, risk: 1.6 },
  Cautious: { delay: 4, limited: 5, risk: 1.1 },
  Accelerated: { delay: -3, limited: 10, risk: 2.5 },
} as const;
export type Protocol = keyof typeof protocols;
const injuries = {
  Burnout: 28,
  "Thigh bruise": 5,
  "Calf strain": 12,
  "Ankle sprain": 21,
  "Hamstring tear": 35,
  "Knee ligament injury": 98,
};
export type Injury = {
  day: number;
  name: string;
  weeks?: number;
  source: "Match" | "Training";
  plan?: Protocol;
  missed: number;
  recurrence: boolean;
};
export function dates(record: Injury, plan = record.plan ?? "Standard") {
  const p = protocols[plan];
  if (record.weeks) {
    const factor =
      record.name === "Overtraining" ? 1 : REHAB[rehabNames[plan]].time;
    const back =
      record.day +
      7 *
        Math.max(
          1,
          Math.round(
            record.weeks *
              (record.weeks < 15 ? factor : 1 + (factor - 1) * 0.6),
          ),
        );
    // A longer injury requires a phased return, even if the pain has gone.
    return { back, full: back + (record.weeks >= 3 ? p.limited : 0) };
  }
  const back =
    record.day +
    Math.max(
      3,
      injuries[record.name as keyof typeof injuries] +
        p.delay +
        (record.recurrence ? 5 : 0),
    );
  return { back, full: back + p.limited };
}
export function condition(s: Slot, day = s.today) {
  const record = s.medical?.[0];
  if (!record) return "Fit";
  const { back, full } = dates(record);
  return day < back ? "Injured" : day < full ? "Limited" : "Fit";
}
// Match the current record to the same body area used by academy wear.
export function recoveryForArea(s: Slot, area: string) {
  const injury=s.medical?.[0]
  if (!injury || s.today<injury.day) return
  const body=INJURIES[injury.name]?.area ?? (injury.name==="Hamstring tear" ? "Hamstring" : undefined)
  if(body!==area) return
  const state=condition(s)
  if(state==="Fit") return
  const {back,full}=dates(injury)
  return {state,until:state==="Injured"?back:full}
}
export function risk(s: Slot, day = s.today) {
  const b = s.career?.bio;
  if (s.academy && b) {
    const returning =
      condition(s, day) === "Limited"
        ? protocols[s.medical![0]!.plan ?? "Standard"].risk
        : 1;
    const fatigue =
      1 + Math.max(0, 55 - s.energy) * 0.012 + Math.max(0, 40 - b.legs) * 0.014;
    return Math.min(
      0.35,
      totalRisk(hazards(s, [], s.academy.base, 90)) * returning * fatigue,
    );
  }
  const base = 0.022 + Math.max(0, 60 - s.energy) * 0.001;
  if (!b) return base;
  const legs = b.legs <= 20 ? 3 : b.legs < 40 ? 2 : 1;
  const recent = s.reports
    .filter((r) => r.day < day && r.day >= day - 7)
    .reduce((n, r) => n + (r.detail ? r.detail.off - r.detail.on : 90), 0);
  const load = recent >= 150 ? 1.5 : recent >= 90 ? 1.15 : 1;
  const multiplier =
    condition(s, day) === "Limited"
      ? protocols[s.medical![0]!.plan ?? "Standard"].risk
      : 1;
  return Math.min(
    0.85,
    ((base * b.injury) / 20) * b.body.injury * legs * multiplier * load,
  );
}
// A date-keyed stream keeps training injuries identical at every calendar speed.
function roll(s: Slot, day: number, salt: number) {
  let x = Math.imul(s.seed ^ salt, 0x45d9f3b) ^ Math.imul(day, 0x27d4eb2d);
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
export function diagnose(
  s: Slot,
  day: number,
  source: Injury["source"],
): Injury[] {
  if (s.academy)
    return [
      injuryRecord(s, day, source, hazards(s, [], s.academy.base, 90)),
      ...(s.medical ?? []),
    ];
  const n = roll(s, day, source === "Match" ? 70 : 90);
  const recurrence = condition(s, day) === "Limited";
  const name = recurrence
    ? s.medical![0]!.name
    : n < 0.32
      ? "Thigh bruise"
      : n < 0.61
        ? "Calf strain"
        : n < 0.83
          ? "Ankle sprain"
          : n < 0.96
            ? "Hamstring tear"
            : "Knee ligament injury";
  return [{ day, name, source, recurrence, missed: 0 }, ...(s.medical ?? [])];
}
export function trainingIncident(s: Slot, day: number) {
  return (
    s.career &&
    timeUsed(lifeOf(s))[1]! > 3 &&
    condition(s, day) === "Fit" &&
    roll(s, day, 42) < risk(s, day) * 0.18
  );
}
export function canChoose(s: Slot) {
  const r = s.medical?.[0];
  return !!r && !r.plan && s.today < dates(r, "Accelerated").back;
}
export function medicalAfter(s: Slot, injury: boolean) {
  if (!s.career) return;
  if (injury) return diagnose(s, s.today, "Match");
  if (condition(s) !== "Injured") return s.medical;
  const [r, ...older] = s.medical!;
  return [{ ...r!, missed: r!.missed + 1 }, ...older];
}
export function validMedical(s: Slot) {
  const records = s.medical;
  return (
    !!s.career &&
    Array.isArray(records) &&
    records.every(
      (r, i) =>
        r &&
        Number.isInteger(r.day) &&
        r.day > 0 &&
        r.day <= s.today &&
        typeof r.name === "string" &&
        (r.weeks === undefined
          ? Object.hasOwn(injuries, r.name)
          : !!s.academy &&
            Number.isInteger(r.weeks) &&
            r.weeks >= 1 &&
            (Object.hasOwn(INJURIES, r.name) || r.name === "Overtraining")) &&
        (r.plan === undefined ||
          (typeof r.plan === "string" && Object.hasOwn(protocols, r.plan))) &&
        ["Training", "Match"].includes(r.source) &&
        typeof r.recurrence === "boolean" &&
        Number.isInteger(r.missed) &&
        r.missed >= 0 &&
        r.missed <= s.today - r.day + 1 &&
        (!i || dates(r).back <= records[i - 1]!.day),
    )
  );
}
