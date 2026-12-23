import { it, expect } from "vitest";
import {
  matchDate,
  countries,
  catalogue,
  countrySeason,
  seasonEnd,
  signCareer,
  initialTop,
  step,
  encode,
  decode,
  seasonOver,
  nextFixture,
  schedule,
  prepare,
  fresh,
  winner,
  division,
  clubFor,
  type Slot,
  type Origin,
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
function create(nation = "Ireland", seed = 7) {
  const p = profile(18, nation);
  const o = prepare(seed, 18, nation, origin).offers[0]!;
  return signCareer("Ada", "test", seed, p, origin, o.id);
}
function advance(s: Slot, speed: Speed = "Season") {
  return step(s, { kind: "advance", speed }, s.revision);
}
function complete(s: Slot, speed: Speed = "Season") {
  let guard = 400;
  while (!seasonOver(s) && guard-- > 0) {
    s = advance(s, speed);
    const f = nextFixture(s);
    if (matchDate(s) === s.today) {
      const prev = s.points[0];
      s = step(s, { kind: "simulate" }, s.revision);
      if (f?.cup) expect(s.points[0]).toBe(prev);
    }
  }
  expect(guard).toBeGreaterThan(0);
  return decode(encode(s));
}
it("plays every club home and away with no double bookings in all 40 divisions", () => {
  const s = {
    ...fresh("P", "x", 66),
    top: initialTop(),
    today: seasonEnd(2026),
  };
  let count = 0;
  for (const country of countries) {
    const { first, second, cup } = countrySeason(s, country);
    for (const league of [first, second]) {
      const n = league.rows.length;
      count += n;
      expect(league.games.length).toBe(n * (n - 1));
      expect(new Set(league.games.map((f) => f.home + ":" + f.away)).size).toBe(
        n * (n - 1),
      );
      expect(
        league.rows.every(
          (r) =>
            r.played === 2 * (n - 1) &&
            r.pts === 3 * r.w + r.d &&
            r.played === r.w + r.d + r.l,
        ),
      ).toBe(true);
      expect(league.rows.reduce((a, r) => a + r.gf - r.ga, 0)).toBe(0);
    }
    const all = [...first.games, ...second.games, ...cup];
    expect(
      new Set(all.flatMap((f) => [f.day + ":" + f.home, f.day + ":" + f.away]))
        .size,
    ).toBe(2 * all.length);
    expect(cup.length).toBe(first.rows.length + second.rows.length - 1);
    expect(cup.every((f) => !!winner(f) && !!f.home && !!f.away)).toBe(true);
  }
  expect(count).toBe(736);
});
it("replays a saved season across speeds and swaps two clubs per country", () => {
  const s = create();
  const end = complete(s),
    daily = complete(decode(encode(s)), "Day");
  expect(end.reports).toEqual(daily.reports);
  const b = schedule(end),
    next = advance(end);
  expect(next.history[0]?.outcome?.rank).toEqual(b.rank);
  expect(next.year).toBe(2027);
  expect(next.points.every((x) => x === 0)).toBe(true);
  for (const country of countries) {
    const { first, second } = countrySeason(end, country);
    for (const r of first.rows.slice(-2))
      expect(division(clubFor(r.id)!, next.top)).toBe(2);
    for (const r of second.rows.slice(0, 2))
      expect(division(clubFor(r.id)!, next.top)).toBe(1);
  }
  expect(
    catalogue.filter((c) => division(c, next.top) !== c.division),
  ).toHaveLength(80);
  const end2 = complete(next);
  expect(end2.history).toEqual(next.history);
});
it("supports odd divisions, academies, and the 70-game league", () => {
  for (const id of [
    catalogue.find((c) => c.country === "Belgium" && c.division === 2)!.id,
    catalogue.find((c) => c.country === "Argentina" && c.division === 2)!.id,
    -1,
  ]) {
    const s = create();
    s.career!.active.id = id;
    s.points = Array(
      id < 0
        ? 5
        : id ===
            catalogue.find((c) => c.country === "Belgium" && c.division === 2)!
              .id
          ? 15
          : 36,
    ).fill(0);
    const end = complete(s);
    expect(end.reports.filter((r) => !r.fixture?.cup)).toHaveLength(
      (s.points.length - 1) * 2,
    );
    expect(schedule(end).cupWinner).toBeTruthy();
  }
});
it("preserves a preview season and upgrades at rollover", () => {
  const old = { ...create(), top: undefined };
  const end = complete(old);
  expect(end.games).toBe(30);
  const next = advance(end);
  expect(next.top).toEqual(initialTop());
  expect(next.reports).toEqual(end.reports);
});
it("saves drawn cup ties with a winner and counts league points only", () => {
  let seen = false;
  for (let seed = 1; seed <= 20 && !seen; seed++) {
    const end = complete(create("Ireland", seed));
    const b = schedule(end);
    let points = 0;
    for (const r of end.reports) {
      if (!r.fixture!.cup) {
        points += r.home === r.away ? 1 : r.home > r.away ? 3 : 0;
        continue;
      }
      if (r.home !== r.away) continue;
      const f = b.fixtures.find((x) => x.day === r.day)!;
      const pens = r.fixture!.pens!;
      expect(pens[0] !== pens[1]).toBe(true);
      expect(pens[0] > pens[1]).toBe(winner(f) === b.club.id);
      seen = true;
    }
    expect(end.points[0]).toBe(points);
  }
  expect(seen).toBe(true);
});
