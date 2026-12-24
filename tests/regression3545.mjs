// Run with Node 24. Optional argument points to an unpacked directory of local test saves.
import assert from "node:assert/strict";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import * as g from "../packages/simulator/src/index.ts";
import "../apps/game/src/match_viewer.js";

// Exercise the real frame scheduler without simulating a score or touching the canvas.
const frames = new Map();
let seq = 0;
globalThis.requestAnimationFrame = (fn) => {
  frames.set(++seq, fn);
  return seq;
};
globalThis.cancelAnimationFrame = (id) => frames.delete(id);
const viewer = Object.assign(Object.create(globalThis.MatchViewer.prototype), {
  o: {},
  draw() {},
  step() {},
  sp: 1,
});
viewer.play();
for (let i = 0; i < 50; i++) {
  viewer.pause();
  assert.equal(frames.size, 0);
  viewer.play();
  viewer.play();
  assert.equal(frames.size, 1);
  const [[id, callback]] = [...frames];
  frames.delete(id);
  callback.call(viewer, i * 16);
  assert.equal(frames.size, 1);
}
viewer.destroy();
assert.equal(frames.size, 0);
console.log("PASS single animation loop and cleanup");
if (process.argv[2]) {
  const dir = process.argv[2],
    files = fs.readdirSync(dir);
  let awards = 0,
    max = 0;
  for (const f of files) {
    const raw = fs.readFileSync(join(dir, f), "utf8"),
      s = g.decode(raw);
    const encoded = g.encode(s),
      copy = g.decode(encoded);
    assert.deepEqual(copy.international?.awards, s.international?.awards);
    if (s.career && s.international?.awards.length) {
      assert.deepEqual(g.legacyReview(copy).awards, s.international.awards);
      awards += s.international.awards.length;
    }
    max = Math.max(max, Buffer.byteLength(encoded));
  }
  assert(awards > 0 && max < 8000000);
  console.log({ saves: files.length, awards, max });
}
function simulate(script, ...args) {
  const t = spawnSync(
    process.execPath,
    [fileURLToPath(new URL(script, import.meta.url)), ...args],
    { encoding: "utf8", maxBuffer: 8000000 },
  );
  assert.equal(t.status, 0, t.stderr);
  return t.stdout
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line));
}
const years = simulate("world32.mjs", "2802", "30");
assert.equal(years.length, 30);
for (const [i, y] of years.entries()) {
  assert.equal(y.year, 2027 + i);
  assert(
    y.min >= 11 && y.retired > 0 && y.youth > 0 && y.paid > 0 && y.highest > 0,
  );
  assert(Object.values(y).every(Number.isFinite));
}
console.log("PASS 30 consecutive seasons", years[0].year, years.at(-1).year);
const careers = simulate("long31.mjs", "0", "1");
assert.equal(careers.length, 5);
assert(
  careers.every((c) => c.retiredAt >= c.age && c.finalRank > 0 && c.games > 0),
);
console.log(
  "PASS five careers to retirement",
  careers.reduce((sum, c) => sum + c.games, 0),
);
