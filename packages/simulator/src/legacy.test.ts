import { it, expect } from "vitest";
import {
  step,
  prepare,
  signCareer,
  decode,
  encode,
  seasonOver,
  matchDate,
  talk,
  legacyReview,
  schedule,
  lifeOf,
  canReturn,
  blocked,
  trainingOf,
  marketOf,
  ageOf,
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
const next: Command = { kind: "advance", speed: "Season" };
const retire: Command = { kind: "retire" };
const coach: Command = { kind: "legacy", action: "coach" };
const farewell: Command = { kind: "legacy", action: "farewell" };
const comeback: Command = { kind: "legacy", action: "comeback" };
const reload = (s: Slot) => decode(encode(s));
function finish(s: Slot) {
  for (let i = 0; i < 120 && !seasonOver(s); i++)
    s = go(s, matchDate(s) === s.today ? { kind: "simulate" } : next);
  expect(seasonOver(s)).toBe(true);
  return reload(s);
}
it("guards the summer talk, stale decisions and old archives", () => {
  const t = fresh(1, 35);
  for (const s of [t, finish(fresh(1, 29))])
    for (const cmd of [coach, farewell, retire, comeback])
      expect(go(s, cmd)).toBe(s);
  const s = finish(t);
  expect(step(s, coach, s.revision - 1)).toBe(s);
  const old = reload({ ...go(s, retire), legacy: undefined });
  expect(go(old, comeback)).toBe(old);
  expect(() => encode({ ...s, legacy: { returned: s.year + 1 } })).toThrow();
});
it("applies one wage cut, reserves coaching fixtures and grows the badge", () => {
  const s = finish(fresh(1, 35));
  const t = reload(go(s, coach));
  expect(t.weeklyWage).toBe(162000);
  expect(t.career!.active.kind).toBe("Player-coach");
  expect(t.weeklyWage).toBe(t.career!.active.wage * 100);
  const end = finish(t);
  expect(lifeOf(end).coaching).toBeGreaterThan(
    lifeOf(finish(go(s, next))).coaching,
  );
  end.reports
    .slice(0, end.games)
    .reverse()
    .forEach((r, i) => {
      if (i % 3 === 2) expect(r.rating).toBe(0);
    });
  expect(go(end, coach)).toBe(end);
});
it("locks farewell talks and keeps the final appearance distinct from a missed fixture", () => {
  const s = finish(fresh(1, 35));
  const normal = go(s, next),
    t = reload(go(s, farewell));
  expect(t.career!.bio.morale).toBe(
    Math.min(100, normal.career!.bio.morale + 15),
  );
  expect(t.career!.bio.fame).toBe(Math.min(100, normal.career!.bio.fame + 10));
  expect(blocked(t, "Renewal")).toContain("Farewell");
  expect(
    go(t, { kind: "market", action: "ask", request: "Renewal", goal: "Money" }),
  ).toBe(t);
  const end = finish(t);
  expect(go(end, next)).toBe(end);
  expect(end.media!.feed.some((x) => x.channel === "Final match")).toBe(true);
  expect(legacyReview(end).last).toEqual(end.reports.find((r) => r.rating));
  expect(canReturn(reload(go(end, retire)))).toBe(true);
});
it("makes a single comeback within the year, preserves totals and cancels future agreements", () => {
  const s = finish(fresh(1, 35));
  const a = go(s, {
    kind: "market",
    action: "ask",
    request: "Transfer",
    goal: "Money",
  });
  const signed = a.market?.offers.length
    ? go(a, { kind: "market", action: "agree", id: a.market.offers[0]!.id })
    : a;
  const retired = reload(go(signed, retire));
  expect(legacyReview(retired).seasons.at(-1)?.rank).toBe(schedule(s).rank);
  expect(legacyReview(fresh()).seasons.at(-1)?.rank).toBeUndefined();
  expect(marketOf(retired).agreed).toBeUndefined();
  expect(go(retired, next)).toBe(retired);
  const closed = reload(go(retired, { kind: "legacy", action: "close" }));
  expect(go(closed, comeback)).toBe(closed);
  const back = reload(go(retired, comeback));
  expect(back.today - retired.today).toBeLessThanOrEqual(365);
  expect(ageOf(back)).toBe(36);
  expect(back.history[0]!.apps).toBe(s.apps);
  expect(back.reports).toEqual(s.reports);
  expect(back.career!.active.years).toBe(1);
  expect(back.market!.bonus).toBe(0);
  const done = reload(go(finish(back), retire));
  expect(go(done, comeback)).toBe(done);
  expect(legacyReview(done).apps).toBe(s.apps + done.apps);
});
it("uses workbook age weights, all five endings and personal advice without changing a save", () => {
  const s = fresh(1, 35);
  expect(legacyReview(s).weight).toBe(6.38);
  expect(legacyReview(fresh(1, 16)).weight).toBe(1);
  expect(
    legacyReview({ ...s, life: { ...lifeOf(s), coaching: 60 } }).ending[0],
  ).toBe("Coach");
  s.career!.bio.fame = 70;
  expect(legacyReview(s).ending[0]).toBe("TV star");
  s.career!.bio.fame = 10;
  expect(legacyReview({ ...s, balance: 2100000000 }).ending[0]).toBe(
    "Club owner",
  );
  expect(legacyReview(s).ending[0]).toBe("Starting again");
  const home = finish(s);
  home.career!.bio.fame = 0;
  const year = { ...home, year: 2027, history: [] };
  expect(
    legacyReview({ ...home, year: 2028, history: [year, home] }).ending[0],
  ).toBe("Hometown hero");
  s.career!.bio.legs = 15;
  s.career!.bio.morale = 20;
  s.training = { ...trainingOf(s), peak: 20 };
  s.balance = 2100000000;
  const copy = JSON.stringify(s);
  expect(talk(s)).toHaveLength(4);
  legacyReview(s);
  expect(JSON.stringify(s)).toBe(copy);
});
