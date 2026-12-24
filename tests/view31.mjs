import { playback } from "./viewer-fixture.mjs";
import * as g from "../packages/simulator/src/index.ts";
import assert from "node:assert/strict";
let goals = 0,
  personal = 0,
  pts = 0;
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
        if (!process.argv.includes("auto") && j % 2 && before.prompt) {
          go({ kind: "moment" });
          go({ kind: "play", pass: !!(i % 2) });
          manual++;
        } else go({ kind: "simulate" });
        let r = s.reports[0],
          d = r.detail;
        if (n < 1000) {
          goals += r.home + r.away;
          personal += r.goals;
          pts += r.rating;
        }
        n++;
        if (n === 1000) console.log({ goals, personal, pts, n, benches });
        const m = g.broadcast(s, r);
        assert(m);
        if (s.games === 1) {
          const copy = g.decode(g.encode(s));
          assert.deepEqual(g.broadcast(copy, copy.reports[0]), m);
        }
        for (const [id, p] of Object.entries(m.players)) {
          const a = m.metrics[id];
          assert(a.completed <= a.passes && a.onTarget <= p.shots);
          assert(a.yellow <= 1, "second booking");
          if (!p.off || p.on === p.off)
            assert.equal(p.shots || a.tackles || a.fouls || a.offsides || 0, 0);
          assert(
            p.on === p.off
              ? !a.rating && !a.passes
              : a.rating > 0 && a.rating <= 10,
            "rating " + id + " " + a.rating,
          );
          if (id === "you")
            for (const key of [
              "passes",
              "completed",
              "saves",
              "chances",
              "tackles",
              "rating",
            ])
              assert.equal(a[key], key === "rating" ? r.rating : d[key]);
        }
        for (const side of g.sides) {
          const t = m.totals[side];
          assert.equal(
            t.onTarget,
            m.score[side] + m.totals[side === "home" ? "away" : "home"].saves,
            "shots on target",
          );
          assert(t.passes > 0 && t.completed <= t.passes);
        }
        if (s.games === 1)
          playback(
            m,
            [320, 390, 770, 844, 1280][i % 5],
            i % 3 ? "highlights" : "full",
          );
        for (let side of g.sides) {
          let ps = Object.values(m.players).filter((p) => p.team === side);
          assert.equal(
            ps.reduce((n, p) => n + p.shots, 0),
            m.events.filter((e) => e.team === side && e.xg != null).length,
          );
          assert.equal(
            ps.reduce((n, p) => n + p.goals, 0),
            side === m.own ? r.home : r.away,
          );
        }
        for (const e of m.events)
          if (e.xg != null)
            for (const id of [e.player, e.assist]) {
              const p = m.players[id];
              assert(p.on < e.min && e.min <= p.off, "timing");
            }
        assert.equal(m.players.you?.goals ?? 0, r.goals);
        assert.equal(m.players.you?.assists ?? 0, r.assists);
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
