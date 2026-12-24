import { it, expect } from "vitest";
import {
  catalogue,
  countries,
  createWorld,
  squad,
  strength,
  ireland,
  leagueOf,
  opponentOf,
  encode,
  decode,
  fresh,
  demo,
  step,
} from "./index.ts";
import { positions } from "./rules.ts";
it("covers the complete supplied database with unique, balanced squad places", () => {
  expect(new Set(catalogue.map((c) => c.name)).size).toBe(736);
  expect(countries).toHaveLength(20);
  expect(new Set(catalogue.map((c) => c.country + c.division)).size).toBe(40);
  const ids = new Set<string>(),
    nationalities = new Set<string>();
  for (const c of catalogue) {
    const roster = squad(c, 2026, 2026);
    expect(new Set(roster.map((p) => p.name)).size).toBe(25);
    for (const [role, [count]] of Object.entries(positions))
      if (roster.filter((p) => p.position === role).length !== count)
        throw Error(c.name);
    for (const p of roster) {
      ids.add(p.id);
      nationalities.add(p.nation);
      if (
        p.age < 17 ||
        p.age > 37 ||
        p.potential < p.rating ||
        p.potential > 20 ||
        Object.keys(p.attributes).length !== 12 ||
        Object.values(p.attributes).some((v) => v < 1 || v > 20)
      )
        throw Error(p.id);
    }
    const r = strength(roster);
    if (!(r.power > 0 && r.power <= 100 && r.quality > 0 && r.stars <= 5))
      throw Error(c.name);
  }
  expect(ids.size).toBe(18400);
  expect(nationalities.size).toBe(22);
});
it("reconstructs squads independently of exploration and saves", () => {
  const s = fresh("Alex", "slot", 0),
    loaded = decode(encode(s)),
    club = ireland[0]!;
  const world = createWorld(s.seed, s.year);
  world.roster(catalogue[2]!);
  expect(world.roster(club)).toEqual(
    createWorld(loaded.seed, loaded.year).roster(club),
  );
  expect(world.roster(club)).not.toEqual(squad(club, 1, 2026));
  expect(s.rng).toBe(0);
});
it("ages AI players, replacing retired players with new stable IDs", () => {
  const club = ireland[0]!,
    a = squad(club, 27, 2026),
    b = squad(club, 27, 2027),
    c = squad(club, 27, 2050);
  expect(
    b.every((p, i) =>
      p.age === 17
        ? p.id !== a[i]!.id
        : p.age === a[i]!.age + 1 && p.id === a[i]!.id,
    ),
  ).toBe(true);
  expect(c.every((p) => p.joined > 2026 && p.age <= 37)).toBe(true);
  expect(new Set(c.map((p) => p.name)).size).toBe(25);
});
it("keeps historical fixture indices and uses all nine Irish opponents for new careers", () => {
  const legacy = decode(encode(demo)),
    s = fresh("Alex", "new", 2);
  expect(leagueOf(legacy)[0]).toBe("Dublin Rovers");
  expect(leagueOf(s)[0]).toBe("Dublin Herons");
  expect(
    new Set(Array.from({ length: 9 }, (_, i) => opponentOf(s, i))).size,
  ).toBe(9);
  let t = s;
  for (let i = 0; i < 9; i++) {
    t = step(t, { kind: "advance", speed: "Season" }, t.revision);
    t = decode(encode(step(t, { kind: "simulate" }, t.revision)));
  }
  expect(t.points.length).toBe(10);
});
