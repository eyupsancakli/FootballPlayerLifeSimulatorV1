import { it, expect } from "vitest";
import {
  step,
  prepare,
  signCareer,
  decode,
  encode,
  seasonOver,
  matchDate,
  internationalDay,
  windowDay,
  draw,
  caps,
  honours,
  records,
  awardStandards,
  seasonAwards,
  currentCampaign,
  tournament,
  type Speed,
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
it("has identical campaigns, honours and club reports across all game speeds", () => {
  const s = finish(fresh());
  for (const speed of ["Day", "Weekly", "Monthly", "Match to match"] as const) {
    const other = finish(fresh(), speed);
    expect(other.international).toEqual(s.international);
    expect(other.reports).toEqual(s.reports);
    expect(other.balance).toBe(s.balance);
  }
  expect(currentCampaign(s).games[0]).toMatchObject({
    opponent: "Netherlands",
    minutes: 65,
    for: 2,
    against: 2,
  });
  expect(draw(s).table.every((row) => row.played === 3)).toBe(true);
  expect(draw(s).next).toBeUndefined();
  expect(s.reports).toHaveLength(s.games);
  expect(records(s).clubs[0]!.apps).toBe(s.apps);
});
it("credits first call bonus and travel, separates youth caps, excludes injuries", () => {
  const s = fresh(),
    day = windowDay(s.year, 0);
  const strong = {
    ...s,
    career: { ...s.career!, bio: { ...s.career!.bio, rating: 18 } },
  };
  const called = internationalDay(strong, day);
  expect(called.energy).toBe(strong.energy - 10);
  expect(called.career!.bio.fame).toBe(strong.career.bio.fame + 10);
  expect(called.career!.bio.morale).toBe(
    Math.min(100, strong.career.bio.morale + 10),
  );
  expect(internationalDay(called, day)).toBe(called);
  const injured = internationalDay(
    {
      ...strong,
      medical: [
        {
          name: "Ankle sprain",
          source: "Training",
          day: day - 1,
          missed: 0,
          recurrence: false,
        },
      ],
    },
    day,
  );
  expect(currentCampaign(injured).games[0]!.role).toBe("Unavailable");
  expect(caps(injured, "Senior").apps).toBe(0);
  expect(injured.energy).toBe(strong.energy);
  const youth = finish(fresh(1, 16));
  expect(currentCampaign(youth).level).toBe("U21");
  expect(caps(youth, "Senior").apps).toBe(0);
});
it("reconstructs skipped legacy windows without inventing caps or travel", () => {
  const s = fresh();
  const mid = internationalDay(s, windowDay(s.year, 2));
  expect(
    currentCampaign(mid)
      .games.slice(0, 2)
      .map((g) => g.role),
  ).toEqual(["Before update", "Before update"]);
  expect(caps(mid, "Senior").apps).toBeLessThanOrEqual(1);
  expect(mid.rng).toBe(s.rng);
  expect(tournament(2029)).toBe("World Cup");
});
it("rejects broken campaign data and replays a saved qualifying campaign", () => {
  let s = fresh();
  for (let i = 0; i < 30 && !s.international?.campaigns.length; i++)
    s = go(
      s,
      matchDate(s) === s.today
        ? { kind: "simulate" }
        : { kind: "advance", speed: "Weekly" },
    );
  const a = decode(encode(s));
  expect(finish(a)).toEqual(finish(s));
  currentCampaign(a).games[0]!.minutes = 101;
  expect(() => encode(a)).toThrow();
});
it("excludes cup goals from Golden Boot and checks positional benchmarks", () => {
  const s = finish(fresh());
  const h = honours(s);
  const edited = {
    ...s,
    international: { ...h, awards: [] },
    reports: s.reports.map((r) => ({ ...r, goals: r.fixture?.cup ? 100 : 0 })),
  };
  expect(
    honours(seasonAwards(edited)).awards.some((a) => a.title === "Golden Boot"),
  ).toBe(false);
  const bar = awardStandards(s, s.today);
  s.career!.bio.position = "GK";
  expect(awardStandards(s, s.today).team).toBeLessThan(bar.team);
});
