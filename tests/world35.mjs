import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const read = (f) =>
  readFileSync(new URL("../apps/game/public/" + f, import.meta.url), "utf8");
const ctx = vm.createContext({
  console,
  importScripts() {},
  db: JSON.parse(read("world_start.json")),
});
vm.runInContext(
  read("engine32.js") +
    "\n" +
    read("world32.js") +
    "\nw=World.create(db,{seed:2802,year:2026})",
  ctx,
);
const clubs = vm.runInContext("w.clubs", ctx);
const all = vm.runInContext("w.p", ctx).filter((p) => p?.c && p.y === 2027);
assert(all.length > 60);
for (const country of new Set(clubs.filter(Boolean).map((c) => c.c)))
  for (const tier of [1, 2]) {
    const players = ctx.view({
      mode: "Transfers and news",
      group: "Expiring",
      country,
      tier,
    }).players;
    const expected = all.filter(
      (p) => clubs[p.c].c === country && clubs[p.c].d === tier,
    );
    assert.deepEqual(
      [...players].map((p) => p.id).sort(),
      [...expected].map((p) => p.id).sort(),
    );
  }
assert.equal(
  ctx.view({ mode: "Transfers and news", group: "Expiring", global35: true })
    .players.length,
  all.length,
);
console.log(
  "PASS",
  all.length,
  "contracts,",
  new Set(clubs.filter(Boolean).map((c) => c.c)).size,
  "countries",
);
