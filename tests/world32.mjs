import fs from "node:fs";
import assert from "node:assert/strict";
import "../apps/game/public/engine32.js";
const S = JSON.parse(
  fs.readFileSync(
    new URL("../apps/game/public/world_start.json", import.meta.url),
  ),
);
const w = World.create(S, { seed: +process.argv[2] || 1, year: 2026 });
const sum = (a) => a.reduce((n, v) => n + v, 0),
  avg = (a) => sum(a) / a.length;
const countries = Object.keys(World.MONEY);
for (let i = 0; i < Number(process.argv[3] || 30); i++) {
  const r = w.endSeason(),
    clubs = w.clubs.filter(Boolean),
    levels = Object.fromEntries(
      countries.map((c) => [c, avg(w.league(c, 1).map((x) => x.lv)) * 5]),
    );
  const top = avg(
    r.awards
      .filter(
        (a) =>
          a.scope === "League" &&
          !a.area.includes("Division 2") &&
          a.name === "Golden Boot",
      )
      .map((a) => parseInt(a.v)),
  );
  const ratio =
    sum(clubs.map((c) => c.books.wages)) / sum(clubs.map((c) => c.h.at(-1)[3]));
  const debt = clubs.filter((c) => c.cash < -0.5 * c.h.at(-1)[3]).length;
  w.summer();
  const people = w.p.filter(Boolean),
    sizes = clubs.map((c) => c.sq.length),
    paid = w.deals.filter((x) => x.fee && x.t >= Date.UTC(w.year, 5, 1));
  assert.equal(
    new Set(clubs.flatMap((c) => c.sq.map((p) => p.id))).size,
    people.filter((p) => p.c).length,
  );
  assert(
    clubs.every(
      (c) => c.sq.every((p) => p.c === c.id) && Number.isFinite(c.cash),
    ),
  );
  console.log(
    JSON.stringify({
      year: w.year,
      players: people.length,
      age: avg(people.map((p) => p.a)),
      retired: r.retired.length,
      retireAge: avg(r.retired.map((p) => p.a)),
      youth: w.fresh.filter((x) => x.y === w.year).length,
      paid: paid.length,
      highest: Math.max(...paid.map((x) => x.fee)),
      debt,
      ratio,
      top,
      min: Math.min(...sizes),
      max: Math.max(...sizes),
      ...levels,
    }),
  );
}
