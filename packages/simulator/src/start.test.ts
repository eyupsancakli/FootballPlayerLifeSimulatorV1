import { it, expect } from "vitest";
import {
  signCareer,
  seasonOver,
  prepare,
  pathsByNation,
  leagueOf,
  modeFor,
  trialResult,
  encode,
  decode,
  step,
  clubFor,
  roles,
  type Origin,
  type Slot,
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
it("covers every starting age, nationality and role", () => {
  const counts = new Set<string>();
  for (const nation of Object.keys(pathsByNation))
    for (let age = 16; age <= 35; age++) {
      const o = { ...origin, position: roles[age % 10]! };
      const { offers, bio } = prepare(age, age, nation, o);
      counts.add(bio.mode);
      expect(new Set(offers.map((x) => x.id)).size).toBe(offers.length);
      expect(offers.length).toBeGreaterThanOrEqual(4);
      expect(bio.development.length).toBe(age - 15);
      expect(Object.keys(bio.attributes)).toHaveLength(12);
      const first = offers[0]!;
      const slot = decode(
        encode(
          signCareer("Ada", "test", age, profile(age, nation), o, first.id),
        ),
      );
      expect(slot.weeklyWage).toBe(first.wage * 100);
      expect(leagueOf(slot)[0]).toBe(clubFor(first.id)!.name);
      expect(slot.points.length).toBe(leagueOf(slot).length);
    }
  expect(counts.size).toBe(5);
  expect(() => modeFor(15)).toThrow();
  expect(() => modeFor(36)).toThrow();
});
it("normalises country names and handles independent football bases", () => {
  for (const [a, b] of [
    ["Türkiye", "Turkey"],
    ["United States", "USA"],
  ] as const)
    expect(prepare(9, 16, a, origin)).toEqual(prepare(9, 16, b, origin));
  expect(prepare(4, 17, "Canada", origin).bio.base).toBe("Ireland");
  for (const country of ["Nigeria", "Senegal"])
    expect(
      prepare(0, 16, country, origin).offers.filter((x) => x.id < 0),
    ).toHaveLength(5);
});
function next(s: Slot) {
  return step(s, { kind: "advance", speed: "Season" }, s.revision);
}
function season(s: Slot) {
  while (!seasonOver(s)) {
    s = next(s);
    s = step(s, { kind: "simulate" }, s.revision);
  }
  return decode(encode(next(s)));
}
it("joins a home academy first, then moves at 18 without losing reports", () => {
  for (let seed = 0; seed < 100; seed++) {
    const { offers } = prepare(seed, 16, "Brazil", origin);
    const future = offers.find((o) => o.join === 18);
    if (!future) continue;
    const local = offers[0]!;
    const sign = (home?: number) =>
      signCareer(
        "Ada",
        "one",
        seed,
        profile(16, "Brazil"),
        origin,
        future.id,
        home,
      );
    expect(() => sign()).toThrow();
    const first = season(sign(local.id));
    expect(first.career?.active.id).toBe(local.id);
    const second = season(first);
    expect(second.career?.active.id).toBe(future.id);
    expect(second.weeklyWage).toBe(future.wage * 100);
    expect(second.reports.length).toBeGreaterThan(60);
    expect(second.reports[0]?.clubId).toBe(local.id);
    expect(second.career?.future).toBeUndefined();
    return;
  }
  throw Error("No deferred offer");
});
it("enforces the trial threshold without counting the match twice", () => {
  const outcomes = new Set();
  for (let seed = 0; seed < 30; seed++) {
    const { offers, state } = prepare(seed, 27, "Ireland", origin);
    const id = offers.find((o) => o.kind === "One-week trial")!.id;
    const sign = () =>
      signCareer(
        "Ada",
        "trial",
        seed,
        profile(27, "Ireland"),
        origin,
        id,
        undefined,
        false,
      );
    const rating = trialResult(state, false).rating;
    outcomes.add(rating >= 7);
    if (rating < 7) expect(sign).toThrow();
    else {
      const slot = decode(encode(sign()));
      expect(slot.games).toBe(0);
      expect(slot.career?.trialRating).toBe(rating);
    }
  }
  expect(outcomes.size).toBe(2);
});
