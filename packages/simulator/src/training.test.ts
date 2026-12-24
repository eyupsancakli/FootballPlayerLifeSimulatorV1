import { it, expect } from "vitest";
import {
  develop,
  overall,
  trainingWeek,
  trainingOf,
  step,
  prepare,
  signCareer,
  decode,
  encode,
  seasonOver,
  matchDate,
  type Slot,
  type Origin,
  type Command,
  type Speed,
} from "./index.ts";
const origin: Origin = {
  position: "LW",
  foot: "Left",
  base: "Ireland",
  childhood: "Street football",
  character: "Leader",
  height: 177,
  weight: 75,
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
function create(age = 16) {
  const p = profile(age, "Ireland");
  const offer = prepare(91, age, "Ireland", origin).offers.find(
    (o) => o.kind !== "One-week trial" && o.join <= age,
  )!;
  return signCareer("Ada", "x", 91, p, origin, offer.id);
}
const go = (s: Slot, c: Command) => step(s, c, s.revision);
const press: Command = {
  kind: "session",
  session: "Practice",
  focus: "dribbling",
};
const plan: Command = {
  kind: "plan",
  plan: "Football first",
  focus: "dribbling",
};
it("trains a chosen skill immediately and limits sessions by week rather than fixture", () => {
  const s = create(),
    b = s.career!.bio;
  const a = go(s, press);
  expect(a.career!.bio.attributes.dribbling).toBeCloseTo(
    b.attributes.dribbling! + 0.05,
  );
  expect(a.energy).toBe(s.energy - 6);
  expect(a.career!.bio.rating).toBeGreaterThan(b.rating);
  expect(go(a, press)).toBe(a);
  const r = go(go(a, { kind: "advance", speed: "Season" }), {
    kind: "simulate",
  });
  expect(r.trained).toBe(true);
  expect(go(r, press)).toBe(r);
  const n = go(decode(encode(r)), { kind: "advance", speed: "Season" });
  expect(n.trained).toBe(false);
  expect(n.training!.weeks).toBe(n.weeks);
  expect(go(n, press).training!.log.length).toBe(2);
  expect(
    go(s, { kind: "session", session: "Rest", focus: "passing" }).energy,
  ).toBe(92);
  expect(go({ ...s, energy: 5 }, press).trained).toBe(false);
});
it("keeps focus points, raises load, and caps total seasonal extra gains", () => {
  const s = create(),
    a = trainingWeek(go(s, plan));
  expect(a.energy).toBeCloseTo(75.2);
  expect(a.career!.bio.injury).toBeCloseTo(21.8);
  const b = trainingWeek(
    go(a, { kind: "plan", focus: "passing", plan: "Balanced" }),
  );
  expect(b.training!.points).toEqual({ dribbling: 6, passing: 2 });
  const t = { ...b.training!, points: { passing: 240, dribbling: 120 } };
  const result = develop({ ...b, training: t }, 0.5);
  expect(result.review.bonus.passing!).toBeCloseTo(
    2 * result.review.bonus.dribbling!,
  );
  expect(
    Object.values(result.review.bonus).reduce((a, v) => a + v, 0),
  ).toBeLessThan(0.23);
  expect(result.training.points).toEqual({});
});
it("uses actual starts for the late bloomer threshold and preserves its remaining seasons", () => {
  const s = create(27);
  const first = go(go(s, { kind: "advance", speed: "Season" }), {
    kind: "simulate",
  }).reports[0]!;
  const reports = Array.from({ length: 15 }, () => ({
    ...first,
    detail: { ...first.detail!, on: 0, off: 90 },
  }));
  const partial = develop({ ...s, reports, games: 14 }, 0.5);
  const full = develop({ ...s, reports, games: 15 }, 0.5);
  expect(partial.career.bio.bloom).toBe(3);
  expect(full.career.bio.bloom).toBe(2);
  expect(full.review.minutes).toBe(1350);
  expect(full.review.rating).toBeGreaterThan(partial.review.rating);
});
it("applies different ageing rates, leg wear and position weights", () => {
  const s = create(35),
    b = s.career!.bio;
  const r = develop(s, 0.5).career.bio;
  expect(r.legs).toBeLessThan(b.legs);
  expect(r.attributes.pace! - b.attributes.pace!).toBeLessThan(
    r.attributes.passing! - b.attributes.passing!,
  );
  expect(r.attributes.composure!).toBeGreaterThan(b.attributes.composure!);
  expect(r.rating).toBe(overall(r.attributes, r.position, r.legs));
});
it("upgrades old saves and archives the same growth after reload at every speed", () => {
  const initial = decode(
    encode({ ...create(), training: undefined, skill: 6 }),
  );
  expect(trainingOf(initial).weeks).toBe(0);
  function play(speed: Speed) {
    let s = go(initial, plan);
    for (let n = 0; n < 400 && !seasonOver(s); n++) {
      s = go(s, { kind: "advance", speed });
      if (matchDate(s) === s.today) s = go(s, { kind: "simulate" });
    }
    expect(seasonOver(s)).toBe(true);
    const final = go(decode(encode(s)), { kind: "advance", speed });
    expect(final.history[0]!.progress!.starts).toBe(
      s.reports.filter((r) => r.detail?.on === 0).length,
    );
    expect(final.training!.weeks).toBe(0);
    expect(final.skill).toBe(6);
    expect(final.training!.baseline).toEqual(final.career!.bio.attributes);
    return decode(encode(final)).history[0]!.progress;
  }
  expect(play("Day")).toEqual(play("Season"));
});
it("rejects invalid training data and protects players from training while a decision is pending", () => {
  const s = create();
  const pending = go(go(s, { kind: "advance", speed: "Season" }), {
    kind: "moment",
  });
  expect(go(pending, press)).toBe(pending);
  expect(() =>
    encode({ ...s, training: { ...s.training!, points: { finishing: -1 } } }),
  ).toThrow();
});
