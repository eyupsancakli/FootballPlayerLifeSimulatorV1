import { it, expect } from "vitest";
import {
  assessment,
  clubFor,
  clubStanding,
  createWorld,
  decode,
  develop,
  encode,
  hazards,
  legacyReview,
  matchDate,
  negotiate,
  passportAction,
  prepare,
  seasonOver,
  selection,
  signCareer,
  step,
  teamPlan,
  totalRisk,
  upgrade,
  type Command,
  type Origin,
  type Slot,
  type Speed,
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
function finish(s: Slot, speed: Speed = "Season") {
  for (let j = 0; j < 600 && !seasonOver(s); j++)
    s = go(
      s,
      matchDate(s) === s.today
        ? { kind: "simulate" }
        : { kind: "advance", speed },
    );
  expect(seasonOver(s)).toBe(true);
  return decode(encode(s));
}
it("ties youth development to minutes without editing the prior save", () => {
  const s = finish(upgrade(fresh()));
  s.career!.bio.care = 80;
  const b = s.career!.bio;
  b.potential = Math.max(15, b.rating);
  const before = encode(s);
  const active = develop(s, 0.5).career.bio;
  expect(active.potential).toBeGreaterThan(b.potential);
  expect(
    develop({ ...s, games: 0, reports: [] }, 0.5).career.bio.potential,
  ).toBe(b.potential);
  expect(encode(s)).toBe(before);
});
it("reduces selection and increases injury risk under heavy workload", () => {
  const s = upgrade(fresh()),
    world = createWorld(s.seed, s.year, s.pools);
  const risk = (energy: number) =>
    totalRisk(hazards({ ...s, energy }, [], 90, 90));
  expect(risk(30)).toBeGreaterThan(risk(90));
  const chance = (x: Slot) => assessment(x, world, x.today).chance;
  const congested = decode(encode(s));
  congested.circuit!.games = [
    { day: s.today - 2, minutes: 90 } as NonNullable<
      Slot["circuit"]
    >["games"][number],
  ];
  expect(chance(congested)).toBeLessThan(chance(s));
});
it("preserves international retirement across reloads and campaign formats", () => {
  const s = upgrade(fresh());
  const retired = decode(
    encode(passportAction(s, { kind: "passport", action: "retire" })!),
  );
  expect(selection(retired).chance).toBe(0);
  expect(
    selection(retired, { year: s.year, level: "Senior", games: [] }).chance,
  ).toBe(0);
  expect(selection(s).chance).toBeGreaterThan(0);
});
it("renegotiates the exit price and signing bonus together", () => {
  const s = fresh();
  const offer = (goal: "Money" | "Bigger club") =>
    negotiate(
      s,
      { kind: "market", action: "ask", request: "Renewal", goal },
      () => 0,
    )!.market.offers[0]!;
  expect(offer("Money").bonus).toBeGreaterThan(offer("Bigger club").bonus);
  expect(offer("Money").clause).toBeGreaterThan(offer("Bigger club").clause);
});
it("changes tactics after a poor season and rewards trophies", () => {
  const s = finish(fresh());
  const next = go(s, { kind: "advance", speed: "Weekly" });
  const result = next.history[0]!.outcome!;
  const club = clubFor(result.club)!;
  result.rank = 9;
  result.cupWinner = -123;
  result.champion = -123;
  expect(teamPlan(next)).not.toBe(teamPlan(s));
  const base = clubStanding(next, club);
  result.champion = club.id;
  expect(clubStanding(next, club)).toBeGreaterThan(base);
});
it("links milestone appearances to the correct report, ignoring unused subs", () => {
  const s = finish(fresh());
  const app = s.reports.find((r) => r.rating)!;
  const reports = Array.from({ length: 105 }, (_, i) => ({
    ...app,
    day: 105 - i,
    rating: i % 25 === 0 ? 0 : 7,
  }));
  const r = legacyReview({ ...s, reports });
  expect(r.milestones.map((m) => [m.count, m.report.day])).toEqual([
    [50, 52],
    [100, 104],
  ]);
});
