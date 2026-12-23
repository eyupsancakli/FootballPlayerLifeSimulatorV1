import { it, expect } from "vitest";
import {
  step,
  prepare,
  signCareer,
  decode,
  encode,
  condition,
  dates,
  risk,
  diagnose,
  previewMatch,
  canChoose,
  matchDate,
  type Slot,
  type Origin,
  type Command,
} from "./index.ts";
const origin: Origin = {
  position: "ST",
  foot: "Right",
  base: "",
  childhood: "Street football",
  character: "Professional",
  height: 178,
  weight: 72,
  build: "Explosive",
};
const profile = (age: number, nation: string) => ({
  first: "Ada",
  last: "",
  nation,
  age,
  traits: ["Driven"],
  look: {
    skin: 1,
    hair: 1,
    body: 1,
    hairColor: 1,
    shirt: 0,
    shorts: 1,
    boot: 1,
    color: 2,
    accessory: 2,
  },
});
const fresh = (seed = 30) =>
  signCareer(
    "Ada",
    "x",
    seed,
    profile(19, "Ireland"),
    origin,
    prepare(seed, 19, "Ireland", origin).offers[0]!.id,
  );
const go = (s: Slot, c: Command) => step(s, c, s.revision);
const next: Command = { kind: "advance", speed: "Match to match" };
const play = (s: Slot) => go(s, { kind: "simulate" });
const injury = () => play(go(fresh(), next));
it("records the same match injury after reload and respects a single recovery decision", () => {
  const day = go(fresh(), next);
  const s = play(day);
  expect(play(decode(encode(day)))).toEqual(s);
  expect(s.medical![0]!.name).toBe("Ankle sprain");
  expect(s.reports[0]!.detail!.injury).toBe(true);
  const choice = go(s, { kind: "rehab", plan: "Cautious" });
  expect(go(choice, { kind: "rehab", plan: "Accelerated" })).toBe(choice);
  expect(dates(choice.medical![0]!)).toEqual({
    back: s.today + 25,
    full: s.today + 30,
  });
  expect(decode(encode(choice)).medical).toEqual(choice.medical);
});
it("blocks football training and selection then allows bench minutes and a full return", () => {
  const s = go(injury(), { kind: "rehab", plan: "Cautious" });
  expect(go(s, { kind: "session", session: "Practice", focus: "pace" })).toBe(
    s,
  );
  expect(
    go(s, { kind: "session", session: "Rest", focus: "pace" }).energy,
  ).toBeGreaterThan(s.energy);
  const away = go(s, next);
  expect(away.sheet!.status).toBe("Injured");
  expect(previewMatch(away).prompt).toBeUndefined();
  expect(away.training!.points).toEqual(s.training!.points);
  const out = decode(encode(play(away)));
  expect(out.apps).toBe(s.apps);
  expect(out.medical![0]!.missed).toBe(1);
  const bench = go(out, next);
  expect(condition(bench)).toBe("Limited");
  expect(bench.sheet!.status).toBe("Bench");
  const fit = go(play(bench), next);
  expect(condition(fit)).toBe("Fit");
  expect(fit.sheet!.status).toBe("Starting XI");
  expect(fit.training!.weeks).toBeGreaterThan(bench.training!.weeks);
});
it("stops fast-forward at training injuries on the same day as daily advancement", () => {
  const s = go(play(go(fresh(48), next)), {
    kind: "plan",
    plan: "Football first",
    focus: "pace",
  });
  const fast = go(s, { kind: "advance", speed: "Season" });
  expect(fast.medical![0]!.source).toBe("Training");
  expect(fast.today).toBeLessThan(matchDate(fast));
  expect(canChoose(fast)).toBe(true);
  let slow = s;
  for (let i = 0; i < 30 && slow.today < fast.today; i++)
    slow = go(slow, { kind: "advance", speed: "Day" });
  expect(slow.medical).toEqual(fast.medical);
  expect(slow.balance).toBe(fast.balance);
  expect(slow.energy).toBe(fast.energy);
  expect(slow.rng).toBe(fast.rng);
});
it("adds recurrence time and reflects workload and leg wear", () => {
  const s = injury();
  const quick = go(s, { kind: "rehab", plan: "Accelerated" });
  const safe = go(s, { kind: "rehab", plan: "Cautious" });
  const day = s.today + 26;
  expect(risk(quick, day)).toBeGreaterThan(risk(safe, day));
  const repeat = diagnose(quick, day, "Match")[0]!;
  expect(repeat.recurrence).toBe(true);
  expect(dates(repeat).back - day).toBe(26);
  const fit = fresh(),
    baseline = risk(fit);
  fit.career!.bio.legs = 39;
  expect(risk(fit)).toBeCloseTo(baseline * 2);
  fit.career!.bio.legs = 20;
  expect(risk(fit)).toBeCloseTo(baseline * 3);
  fit.energy = 25;
  expect(risk(fit)).toBeGreaterThan(baseline * 3);
});
it("loads pre-medical saves and rejects invalid records", () => {
  expect(condition(decode(encode(fresh())))).toBe("Fit");
  const s = injury();
  s.medical![0]!.day++;
  expect(() => encode(s)).toThrow();
});
