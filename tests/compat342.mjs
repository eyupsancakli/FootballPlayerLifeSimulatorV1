import fs from "node:fs";
import assert from "node:assert/strict";
import * as g from "../packages/simulator/src/index.ts";
import "../apps/game/public/engine32.js";
const root = new URL("../apps/game/public/", import.meta.url);
const read = (name) => JSON.parse(fs.readFileSync(new URL(name, root)));
g.installPack(read("stories31.json"));
const db = read("world_start.json");
const [dir, file] = process.argv.slice(2);
if (dir) {
  let count = 0;
  for (const f of fs.readdirSync(dir)) {
    const raw = fs.readFileSync(dir + "/" + f, "utf8");
    const s = g.decode(raw);
    const copy = g.decode(g.encode(s));
    assert.deepEqual(copy, s);
    const invalid = JSON.parse(raw);
    invalid.state.playerName += " altered";
    assert.throws(() => g.decode(JSON.stringify(invalid)));
    const cmd =
      g.seasonOver(s) && g.mustSign(s)
        ? s.market?.offers.length
          ? { kind: "market", action: "agree", id: s.market.offers[0].id }
          : {
              kind: "market",
              action: "ask",
              request: "Renewal",
              goal: "Game time",
            }
        : g.matchDate(s) === s.today && !g.seasonOver(s)
          ? { kind: "simulate" }
          : { kind: "advance", speed: "Weekly" };
    const next = g.storiesAfter(g.step(copy, cmd, copy.revision));
    assert(next.revision > copy.revision, f);
    assert.deepEqual(
      g.decode(g.encode(next)),
      JSON.parse(JSON.stringify(next)),
    );
    count++;
  }
  assert(count > 0);
  console.log(
    count,
    "old career saves restored, advanced, saved and restored again",
  );
}
const w = file
  ? World.load(fs.readFileSync(file, "utf8"), db.names)
  : World.create(db, { seed: 2802, year: 2026 });
let total = 0;
const original = w.deal;
w.deal = function (p, c, fee, wage, time) {
  assert(!p.me);
  assert(p.c !== c.id);
  if (p.c) assert(fee > 0);
  assert(fee >= 0 && fee <= c.tb);
  if (p.mv?.length) assert(time > p.mv.at(-1)[0]);
  original.call(this, p, c, fee, wage, time);
  assert(c.tb >= 0 && c.sq.includes(p));
  total++;
};
for (let i = 0; i < 5; i++) {
  w.endSeason();
  w.summer();
  const restored = World.load(w.pack(), db.names);
  assert.deepEqual(restored.deals, w.deals);
  for (const c of w.clubs.filter(Boolean)) {
    const other = restored.clubs[c.id];
    assert.deepEqual(
      other.sq.map((p) => p.id).sort(),
      c.sq.map((p) => p.id).sort(),
    );
    assert.equal(other.tb, c.tb);
  }
}
assert(total > 0);
console.log(total, "moves checked over five seasons");
