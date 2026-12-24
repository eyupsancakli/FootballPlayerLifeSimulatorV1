// Node 24. Run from the repository root with node tests/careers36.mjs
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";
import { availableParallelism } from "node:os";
import assert from "node:assert/strict";
export function summarize(rows) {
  assert.equal(rows.length, 100);
  assert.equal(new Set(rows.map((c) => c.seed)).size, 100);
  for (const start of [16, 19, 24, 28, 33])
    assert.equal(rows.filter((c) => c.age === start).length, 20);
  for (const c of rows) {
    assert.equal(c.retiredAt, 37);
    assert.equal(c.age + c.ratings.length, 38);
    assert(c.ratings.every((n) => Number.isFinite(n) && n >= 0 && n <= 20));
    assert(c.games > 0 && c.appearances <= c.games && c.finalRank > 0);
    assert(c.minutes >= 0 && c.minutes <= 90 * c.appearances);
  }
  const total = (k) => rows.reduce((n, c) => n + c[k], 0);
  return {
    careers: rows.length,
    seasons: rows.reduce((n, c) => n + c.ratings.length, 0),
    ...Object.fromEntries(
      [
        "games",
        "appearances",
        "minutes",
        "goals",
        "assists",
        "asks",
        "threads",
        "repeats",
        "shortRepeats",
        "repeatedVariants",
      ].map((k) => [k, total(k)]),
    ),
  };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const suite = fileURLToPath(new URL("./long31.mjs", import.meta.url));
  let next = 0;
  const rows = [];
  await Promise.all(
    Array.from({ length: Math.min(6, availableParallelism()) }, async () => {
      while (next < 20) {
        const i = next++;
        const { stdout } = await promisify(execFile)(process.execPath, [
          suite,
          String(i),
          String(i + 1),
        ]);
        rows.push(
          ...stdout
            .trim()
            .split("\n")
            .map((line) => JSON.parse(line)),
        );
      }
    }),
  );
  console.log(summarize(rows));
}
