import { it, expect } from "vitest";
import {
  step,
  prepare,
  signCareer,
  decode,
  encode,
  lifeOf,
  personalWeek,
  timeUsed,
  seasonOver,
  blocked,
  overall,
  lifeScore,
  dates,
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
const fresh = (seed = 1, age = 19) =>
  signCareer(
    "Ada",
    "x",
    seed,
    profile(age, "Ireland"),
    origin,
    prepare(seed, age, "Ireland", origin).offers[0]!.id,
  );
const go = (s: Slot, c: Command) => step(s, c, s.revision);
const next: Command = { kind: "advance", speed: "Match to match" };
const play = (s: Slot) => go(go(s, next), { kind: "simulate" });
it("preserves a custom plan and redirects unused partner time without double counting training", () => {
  const s = fresh();
  expect(timeUsed(lifeOf(s))).toEqual([5, 2, 2, 0, 1, 0]);
  expect(
    go(s, { kind: "life", action: "plan", time: [3, 3, 3, 0, 0, 0] }),
  ).toBe(s);
  const plan = go(s, {
    kind: "life",
    action: "plan",
    time: [3, 3, 1, 0, 1, 2],
  });
  const t = go(play(plan), next);
  expect(t.life!.coaching).toBe(1);
  expect(t.training!.points[t.training!.focus]).toBe(6);
  expect(decode(encode(t)).life).toEqual(t.life);
});
it("delivers reproducible decisions that cannot be answered twice", () => {
  const s = go(play(play(fresh())), next);
  expect(s.life!.pending).toBe(0);
  const c: Command = { kind: "life", action: "answer", id: 0, yes: true };
  const t = go(decode(encode(s)), c);
  expect(t.life!.family).toBeGreaterThan(s.life!.family);
  expect(go(t, c)).toBe(t);
  expect(t.rng).toBe(s.rng);
});
it("locks romantic choices until adulthood and validates life data", () => {
  const s = fresh(91, 16);
  expect(go(s, { kind: "life", action: "preference", value: 2 })).toBe(s);
  expect(() =>
    encode({
      ...s,
      life: { ...lifeOf(s), partner: { kind: "Private", stage: 0, weeks: 0 } },
    }),
  ).toThrow();
  expect(() => encode({ ...s, life: { ...lifeOf(s), time: [1] } })).toThrow();
});
it("charges three weeks in advance, then stops work when funds run out", () => {
  const s = { ...fresh(), balance: 45000 };
  const hire: Command = {
    kind: "life",
    action: "hire",
    name: "Dietitian",
    level: 0,
  };
  let t = go(s, hire);
  expect(t.balance).toBe(0);
  expect(go(t, hire)).toBe(t);
  for (let i = 0; i < 3; i++) t = personalWeek(t, t.today + 7);
  expect(t.life!.team.Dietitian!.credit).toBe(0);
  expect(t.career!.bio.care).toBeGreaterThan(s.career!.bio.care);
  expect(personalWeek(t, t.today + 7).life!.team.Dietitian).toBeUndefined();
});
it("updates overall after physio and restores coaching on renewal", () => {
  const s = fresh(3303, 33);
  s.career!.bio.legs = 12;
  s.career!.active.kind = "Player-coach";
  s.career!.active.years = 1;
  s.balance = 80000;
  const h = go(s, {
    kind: "life",
    action: "hire",
    name: "Private physio",
    level: 0,
  });
  const b = personalWeek(h, h.today + 7).career!.bio;
  expect(b.rating).toBeCloseTo(overall(b.attributes, b.position, b.legs));
  expect(blocked(s, "Transfer")).toContain("Free transfer");
  let t = go(s, {
    kind: "market",
    action: "ask",
    request: "Renewal",
    goal: "Money",
  });
  t = go(t, { kind: "market", action: "agree", id: t.market!.offers[0]!.id });
  for (let i = 0; i < 75 && !seasonOver(t); i++) t = play(t);
  expect(go(t, next).career!.active.kind).toBe("Player-coach");
});
it("archives only on an explicit end-of-season retirement and reloads read-only", () => {
  let s = fresh(3, 34);
  expect(go(s, { kind: "retire" })).toBe(s);
  for (let i = 0; i < 75 && !seasonOver(s); i++) s = play(s);
  const archive = decode(encode(go(s, { kind: "retire" })));
  expect(archive.retired).toBe(true);
  expect(go(archive, next)).toBe(archive);
  expect(lifeScore(archive)).toBeGreaterThan(0);
});
it("records four weeks away if sustained low balance triggers burnout", () => {
  const s = fresh();
  s.training!.balance = 1;
  for (let seed = 0; seed < 500; seed++) {
    const t = personalWeek({ ...s, seed }, s.today + 7);
    if (t.medical?.[0]?.name === "Burnout") {
      expect(dates(t.medical[0]).back).toBe(s.today + 35);
      return;
    }
  }
  throw Error("Expected burnout");
});
