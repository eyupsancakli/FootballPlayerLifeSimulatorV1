import fs from "node:fs";
import assert from "node:assert/strict";
import "../apps/game/public/engine32.js";
const db = JSON.parse(fs.readFileSync(new URL("../apps/game/public/world_start.json", import.meta.url)));
const w = World.create(db, { seed: 2802, year: 2026 });
const clubs = w.clubs.filter(Boolean);
for (let i = 0; i < 4; i++) {
  const opening = new Map(clubs.map(c => [c.id, Math.round(c.cash)]));
  const result = w.endSeason();
  assert.equal(w.endSeason(), result);
  assert.equal(result.up.length, result.down.length);
  for (const id of [...result.up, ...result.down])
    assert(!["USA", "Mexico"].includes(w.clubs[id].c));
  for (const c of clubs) {
    const b = c.books;
    assert.equal(b.cash, Math.round(c.cash));
    assert.equal(b.result, b.cash - opening.get(c.id));
    assert.equal(c.h.at(-1)[4], b.result);
    const net = b.tv + b.tickets + b.sponsors + b.prizes + b.sales + b.owner +
      b.adjustment - b.wages - b.run - b.youth - b.buys - b.build;
    assert(Math.abs(net - b.result) <= 7); // independently rounded euro amounts
    assert(c.tb >= 0);
  }
  w.summer();
  for (const id of result.up) assert.equal(w.clubs[id].d, 1);
  for (const id of result.down) assert.equal(w.clubs[id].d, 2);
  assert(clubs.every(c => c.tb >= 0 && c.wb > 0));
  console.log(w.year, clubs.length, "club accounts and division changes verified");
}
