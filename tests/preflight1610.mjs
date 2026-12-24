// Exercise damaged copies only. Never edit the build being reviewed.
import { preflight } from "../apps/game/preflight.mjs";
import {
  readFileSync,
  writeFileSync,
  mkdtempSync,
  cpSync,
  rmSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
const build = process.argv[2] || "apps/game/dist";
preflight(build, true);
const tmp = mkdtempSync(join(tmpdir(), "fps27-check-"));
try {
  cpSync(build, tmp, { recursive: true });
  for (const [name, damage] of [
    [
      "world_start.json",
      (s) => {
        const w = JSON.parse(s);
        w.players = w.players.split("\n").slice(1).join("\n");
        return JSON.stringify(w);
      },
    ],
    [
      "clubs33.json",
      (s) => {
        const c = JSON.parse(s);
        c.clubs[0].name = "";
        return JSON.stringify(c);
      },
    ],
    [
      "stories31.json",
      (s) => {
        const q = JSON.parse(s);
        q[0][0].answers = [];
        return JSON.stringify(q);
      },
    ],
    ["world32.js", () => ""],
    ["play.html", (s) => s.replace("assets/index-", "assets/missing-")],
    ["_headers", (s) => s.replaceAll("noindex", "index")],
  ]) {
    const path = join(tmp, name),
      original = readFileSync(path, "utf8");
    writeFileSync(path, damage(original));
    assert.throws(() => preflight(tmp, true), { name: "AssertionError" }, name);
    writeFileSync(path, original);
  }
  preflight(tmp, true);
  console.log("PASS six damaged packages rejected, repaired copy accepted");
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
