import * as g from "../packages/simulator/src/index.ts";
import assert from "node:assert/strict";
import { gzipSync } from "node:zlib";
import { device, setup, signin } from "./cloud.mjs";
const retiredFixtures = [];
const issues = {},
  modes = {},
  seeds = [3, 1, 89, 2802, 36];
let n = 0,
  cups = 0,
  benches = 0,
  count = 0,
  manual = 0;
for (let idx = 0; idx < 5; idx++)
  for (const [i, position] of g.roles.entries()) {
    const age = [16, 19, 24, 28, 33][idx],
      nation = ["Nigeria", "Ireland", "Turkey", "Ireland", "England"][idx],
      seed = seeds[idx] + i;
    const o = {
      position,
      foot: "Right",
      childhood: "Street football",
      character: "Professional",
      build: "Explosive",
      height: 178,
      weight: 72,
      base: nation,
    };
    let s;
    try {
      let offer = g
        .prepare(seed, age, nation, o)
        .offers.find((x) => x.kind !== "One-week trial" && x.join <= age);
      if (!offer) {
        console.log("no offer", age, position);
        continue;
      }
      s = g.signCareer(
        "Testing",
        "seed" + seed,
        seed,
        {
          age,
          nation,
          first: "Testing",
          last: "",
          traits: ["Driven"],
          look: {
            hair: 0,
            hairColor: 0,
            shirt: 0,
            shorts: 0,
            boot: 1,
            color: 2,
            accessory: 0,
            body: 0,
            skin: 1,
          },
        },
        o,
        offer.id,
      );
      const go = (cmd) => {
        let old = s;
        s = g.step(s, cmd, s.revision);
        assert.notEqual(s === old, true, "stalled " + cmd.kind);
      };
      for (let j = 0; j < 800 && !g.seasonOver(s); j++) {
        if (s.today !== g.matchDate(s)) {
          go({ kind: "advance", speed: g.speeds[(i + j) % 5] });
          continue;
        }
        const before = g.previewMatch(s);
        if (j % 2 && before.prompt) {
          go({ kind: "moment" });
          go({ kind: "play", pass: !!(i % 2) });
          manual++;
        } else go({ kind: "simulate" });
        let r = s.reports[0],
          d = r.detail;
        n++;
        cups += +r.fixture.cup;
        if (!r.rating) benches++;
        assert.equal(
          r.home,
          r.shots.filter((x) => x.goal && !x.away).length,
          "score",
        );
        assert.equal(
          r.away,
          r.shots.filter((x) => x.goal && x.away).length,
          "away",
        );
        assert.equal(
          r.goals,
          r.shots.filter((x) => x.role === "Goal").length,
          "goals",
        );
        assert.equal(
          r.assists,
          r.shots.filter((x) => x.role === "Assist").length,
          "assists",
        );
        assert.equal(!!r.rating, d.off > d.on, "minutes");
        assert.equal(
          new Set(s.reports.map((r) => r.day)).size,
          s.games,
          "duplicate date",
        );
        if (d.on === 90)
          assert(!r.goals && !r.assists && !d.red && !d.injury, "bench");
        if (j % 4 === 0) s = g.decode(g.encode(s));
      }
      assert(g.seasonOver(s), "stalled");
      s = g.decode(g.encode(s));
      let board = g.schedule(s);
      assert.equal(
        board.league.rows.find((x) => x.id === board.club.id).pts,
        s.points[0],
        "points",
      );
      assert.equal(s.apps, s.reports.filter((r) => r.rating).length, "apps");
      assert.equal(s.games, board.fixtures.length, "fixtures");
      count++;
      modes[s.career.bio.mode] = (modes[s.career.bio.mode] || 0) + 1;
    } catch (e) {
      issues[e.message] = (issues[e.message] || 0) + 1;
      if (issues[e.message] === 1)
        console.log(
          e.stack.slice(0, 200),
          age,
          position,
          seed,
          s?.games,
          s?.today,
        );
    }
  }
console.log({ n, cups, benches, count, manual, modes, issues });
assert.equal(count, 50);
const origin = {
  position: "ST",
  foot: "Right",
  base: "",
  childhood: "Street football",
  character: "Professional",
  height: 178,
  weight: 72,
  build: "Explosive",
};
const profile = (age, nation) => ({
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
for (const [age, nation, position, seed] of [
  [16, "Nigeria", "LW", 3],
  [19, "Ireland", "ST", 1],
  [24, "Turkey", "RW", 89],
  [28, "Ireland", "ST", 2802],
  [33, "England", "GK", 36],
]) {
  const o = { ...origin, base: nation, position };
  const offers = g.prepare(seed, age, nation, o).offers;
  const offer = offers.find(
    (x) => x.kind !== "One-week trial" && x.join <= age,
  );
  let s = g.signCareer("Ada", "x", seed, profile(age, nation), o, offer.id);
  const go = (cmd) => {
    const a = g.step(s, cmd, s.revision);
    assert(a !== s, JSON.stringify([cmd, s.year, s.games, s.today]));
    s = a;
  };
  let reloads = 0;
  const reload = () => {
    s = g.decode(g.encode(s));
    reloads++;
  };
  const next = { kind: "advance", speed: "Season" };
  // Allow full calendars and interruptions but fail if an individual season stalls.
  let season = s.year,
    actions = 0;
  for (let i = 0; i < 5000 && !s.retired; i++) {
    if (season !== s.year) {
      season = s.year;
      actions = 0;
    }
    assert(++actions <= 500, JSON.stringify([age, s.year, s.games, s.today]));
    if (g.seasonOver(s)) {
      const c = g.currentCampaign(s);
      assert(c.games.length >= 3 && !g.draw(s).next);
      if (s.year === 2026)
        console.log(
          nation,
          offer.id,
          g.clubFor(offer.id).name,
          c.level,
          c.games.map((x) => [g.displayDay(x.day), x.role, x.opponent]),
          g.draw(s).status,
        );
      reload();
      if (g.ageOf(s) >= 37) {
        const old = g.legacyReview(s);
        go({ kind: "retire" });
        reload();
        assert.equal(g.legacyReview(s).football, old.football);
        if (g.ageOf(s) === 37) {
          assert(g.canReturn(s));
          go({ kind: "legacy", action: "comeback" });
          reload();
          assert(!s.retired && g.ageOf(s) === 38);
        } else assert(!g.canReturn(s));
      } else {
        if (g.mustSign(s) && !s.market?.offers.length)
          go({
            kind: "market",
            action: "ask",
            request: "Renewal",
            goal: "Game time",
          });
        if (g.mustSign(s))
          go({ kind: "market", action: "agree", id: s.market.offers[0].id });
        if (g.ageOf(s) === 34) {
          const base = s.market?.agreed?.wage ?? g.employer(s).active.wage;
          go({ kind: "legacy", action: "coach" });
          assert(s.weeklyWage === Math.round(base * 0.6) * 100);
          reload();
        } else if (g.ageOf(s) === 36) {
          go({ kind: "legacy", action: "farewell" });
          assert(g.farewell(s));
          reload();
        } else go(next);
      }
    } else if (g.matchDate(s) === s.today) {
      go({ kind: "simulate" });
      if (s.games % 10 === 0) reload();
    } else go(next);
  }
  reload();
  assert(s.retired);
  const h = g.honours(s);
  assert.equal(
    new Set(h.awards.map((x) => x.title + x.day)).size,
    h.awards.length,
  );
  assert.equal(h.campaigns.length, s.history.length + 1);
  assert.equal(
    g.records(s).clubs.reduce((t, x) => t + x.apps, 0),
    s.history.reduce((t, x) => t + x.apps, s.apps),
  );

  if (process.argv.includes("--stress")) retiredFixtures.push(s);
  const compressed = gzipSync(g.encode(s));
  const fetch = setup(),
    one = device(fetch),
    two = device(fetch);
  await signin(one, "player");
  await one("save", 200, compressed);
  await signin(two, "player");
  const downloaded = await two("load", 200, undefined, 1);
  assert.equal(downloaded, g.encode(s));
  assert.deepEqual(g.legacyReview(g.decode(downloaded)), g.legacyReview(s));
  console.log(
    "Restored",
    age,
    s.reports.length,
    "fixtures",
    reloads,
    "reloads",
    compressed.byteLength,
    "bytes",
  );
}
if (process.argv.includes("--stress"))
  await (await import("./readiness.mjs")).stress(retiredFixtures);
