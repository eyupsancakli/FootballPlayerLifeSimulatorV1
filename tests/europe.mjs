import * as g from "../packages/simulator/src/index.ts";
import assert from "node:assert/strict";
const nation = "Ireland",
  age = 19;
const base = {
  position: "ST",
  foot: "Right",
  base: nation,
  childhood: "Street football",
  character: "Leader",
  height: 177,
  weight: 75,
  build: "Explosive",
};
const playerBase = {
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
};
const go = (s, cmd) => g.step(s, cmd, s.revision);
const reload = (s) => g.decode(g.encode(s));
const seasons = new Set(),
  routes = new Set();
let played = 0,
  ko = 0,
  clashes = 0;
for (let seed = 1; seed < 150 && routes.size < 4; seed++) {
  const nation = seed < 21 ? "Ireland" : "England",
    age = seed < 21 ? 19 : 25,
    origin = { ...base, base: nation },
    player = { ...playerBase, age, nation };
  const offer = g
    .prepare(seed, age, nation, origin)
    .offers.find(
      (o) => o.kind !== "One-week trial" && o.join <= age && o.id > 0,
    );
  if (!offer) continue;
  let s = g.upgrade(
    g.signCareer("Ada", "test", seed, player, origin, offer.id),
  );
  const e = g.europeView(s);
  const route = Object.keys(e.L).find((k) => e.L[k].includes(e.mine));
  if (!route || routes.has(route)) continue;
  routes.add(route);
  console.log("route", route, seed, e.mine);
  const start = g.encode(s);
  let count = 0;
  while (!g.seasonOver(s) && count++ < 200) {
    const day = g.matchDate(s),
      cmd =
        day === s.today
          ? { kind: "simulate" }
          : { kind: "advance", speed: "Season" };
    const next = go(s, cmd);
    if (
      next.today > s.today &&
      next.circuit.europe.report?.day === next.today
    ) {
      played++;
      if (day === next.today) {
        clashes++;
        console.log("collision", next.today);
      }
      const cup = g.europeView(next);
      const fixture = cup
        .matches({ club: cup.mine })
        .find((m) => g.cupDay(m.date) === next.today);
      assert(fixture);
      if (fixture.leg === 1) ko++;
      const game = next.circuit.games[0];
      assert.equal(game.gf, fixture.h === cup.mine ? fixture.hg : fixture.ag);
      assert.equal(
        game.goals,
        fixture.goals.filter((x) => x.id === "me").length,
      );
      assert.equal(
        game.assists,
        fixture.goals.filter((x) => x.aid === "me").length,
      );
      assert.equal(g.encode(reload(next)), g.encode(next));
      assert.deepEqual(reload(go(reload(s), cmd)), reload(next));
    }
    s = next;
  }
  assert(g.seasonOver(s));
  const final = g.europeView(reload(s));
  assert.equal(final.m.length, 545);
  for (const k of g.euKeys) {
    assert(final.winner(k));
    assert.equal(final.table(k).length, 36);
    for (const m of final.matches({ cup: k })) {
      assert(g.euroClub(m.h) && g.euroClub(m.a));
      assert.equal(m.goals.length, m.hg + m.ag);
      assert(m.goals.every((x) => x.name));
    }
  }
  assert.equal(g.encode(g.decode(start)), start);
  seasons.add(seed);
}
console.log({ played, ko, clashes, routes });
assert.equal(routes.size, 4);
assert(!clashes);
let holders;
for (let n = 0; n < 50; n++) {
  const year = 2026 + n;
  const yearStart = g.startEurope({ seed: 177 + n }, year, 0, {}, holders);
  const e = g.EuropeanCups.load(yearStart.data);
  if (holders) {
    assert(e.L.EU1.includes(holders.EU1) && e.L.EU1.includes(holders.EU2));
    assert(["EU1", "EU2", "PO"].some((k) => e.L[k].includes(holders.EU3)));
  }
  const blocked = new Set(g.windows.map((w) => g.fixtureDay(year, 0) + w * 7));
  e.advance(year + "-12-31");
  const mid = JSON.stringify(e.save());
  const copy = g.EuropeanCups.load(JSON.parse(mid));
  const newClub = copy.k.EU1.ids.find((i) => i > 0);
  copy.setMine(newClub);
  const end = g.seasonEnd(year) * 86400000;
  const x = copy.advance(end);
  assert(x.stop && [x.stop.a, x.stop.h].includes(newClub));
  copy.setMine(0);
  copy.advance(end);
  e.advance(end);
  assert.equal(e.m.length, 545);
  assert.equal(new Set(g.euKeys.flatMap((k) => e.k[k].ids)).size, 108);
  for (const k of g.euKeys) {
    assert(e.winner(k) && copy.winner(k));
    assert.equal(e.table(k).length, 36);
    assert.equal(e.bracket(k).length, 5);
    const days = g.EuropeanCups.CUPS[k].days;
    for (const id of e.k[k].ids) {
      const matches = e
        .matches({ club: id, cup: k })
        .filter((m) => typeof m.round === "number");
      assert.equal(matches.length, days);
      assert.equal(matches.filter((m) => m.h === id).length, days / 2);
      assert.equal(
        new Set(matches.map((m) => (m.h === id ? m.a : m.h))).size,
        days,
      );
      for (const m of matches)
        assert.notEqual(e.club(m.h).country, e.club(m.a).country);
    }
  }
  for (const m of e.m) assert(m.hg != null && !blocked.has(g.cupDay(m.date)));
  holders = e.holders();
}
console.log(
  "PASS 50 seasons, transfers, holders, dates, balanced draws and finals",
);
