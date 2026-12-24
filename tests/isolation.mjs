import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { backup, DatabaseSync } from "node:sqlite";
import { gunzipSync, gzipSync } from "node:zlib";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { setup, device, fixtureToken, signin } from "./cloud.mjs";
import { settings, deployment } from "../server/environment.js";
import { onRequest } from "../functions/api/career.js";
import { googleClientId } from "../server/client.js";
import { encode, fresh } from "../packages/simulator/src/index.ts";

const test = "https://test.footballplayersimulator.com";
const prod = "https://footballplayersimulator.com";
const production = {
  CAREERS_PRODUCTION: {},
  GOOGLE_CLIENT_ID_PRODUCTION: "123-production.apps.googleusercontent.com",
  FPS_PRODUCTION_ACCESS: "open",
};
assert.equal(
  settings("production", production).clientId,
  production.GOOGLE_CLIENT_ID_PRODUCTION,
);
for (const id of [undefined, googleClientId, "bad"])
  assert.equal(
    settings("production", { ...production, GOOGLE_CLIENT_ID_PRODUCTION: id }),
    null,
  );
for (const stage of ["test", "production"])
  assert.equal(settings(stage, { ...production, CAREERS_TEST: {} }), null);
for (const origin of [
  "http://footballplayersimulator.com",
  "https://www.footballplayersimulator.com",
  "https://footballplayersimulator.pages.dev",
  "http://test.footballplayersimulator.com",
  test + ":8443",
]) {
  const r = await onRequest({
    request: new Request(origin + "/api/career?op=session", {
      method: "POST",
      headers: { origin, "X-First-XI": "1" },
    }),
    env: production,
  });
  assert.equal(r.status, 503);
  assert(!r.headers.has("Set-Cookie"));
}
assert.equal(deployment(new URL(prod),production).stage,"production");
for (const value of ["closed", undefined, "guest"])
  assert.equal(deployment(new URL(prod),{...production,FPS_PRODUCTION_ACCESS:value}),null);
assert.equal(deployment(new URL(test), production), null);
assert.equal(
  deployment(new URL(test), { CAREERS_TEST: {}, FPS_TEST_MODE: "typo" }),
  null,
);
let db;
const flags = {};
const email = "ops@example.com";
const api = setup(
  createHash("sha256").update(email).digest("base64"),
  (c) => {
    db = c;
  },
  flags,
);
const admin = device(api),
  player = device(api),
  anonymous = device(api);
await anonymous("operations", 403);
await signin(player, "player");
await player("operations", 403);
const { nonce } = await admin("session");
await admin("google", 200, fixtureToken(nonce, "reviewer", { email }));
const old = encode(fresh("Prior", "p", 1)),
  latest = encode(fresh("Current", "p", 2));
await player("save", 200, gzipSync(old));
await player("save", 200, gzipSync(latest), 1);
const result = await admin("operations");
assert.equal(result.stage, "test");
assert.equal(result.slots, 1);
assert.equal(result.accounts, 2);
assert(result.bytes > 0 && result.bytes < result.capacity);
assert.equal(JSON.stringify(result).includes(email), false);
flags.FPS_TEST_MODE = "read-only";
await player("save", 503, gzipSync(old), 2);
assert.equal(await player("load", 200, undefined, 2), latest);
assert.equal(await player("previous", 200, undefined, 2), old);
assert.equal((await admin("operations")).uploads, false);
flags.FPS_TEST_MODE = "maintenance";
await player("list", 503);
await anonymous("session", 503);
await player("logout");
flags.FPS_TEST_MODE = "normal";
await player("list", 401);
await signin(player, "player");
flags.FPS_TEST_UPLOADS = "off";
await player("save", 503, gzipSync(old), 2);
flags.FPS_TEST_REPORTS = "off";
await anonymous("report", 503, "{}");
assert.equal((await admin("operations")).reports, false);
assert.equal((await player("list")).slots[0].rev, 2);
const wrong = device(
  setup("", (other) =>
    other.exec(
      "CREATE TABLE fps_environment(singleton INTEGER PRIMARY KEY,stage TEXT);INSERT INTO fps_environment VALUES(1,'production')",
    ),
  ),
);
await wrong("report", 503, "{}");

// Offline snapshot and recovery drill. Never connect to a real database.
const dir = await mkdtemp(join(tmpdir(), "fps27-"));
try {
  const name = join(dir, "snapshot.db");
  await backup(db, name);
  db.exec("DELETE FROM backups");
  assert.equal((await player("list")).slots.length, 0);
  const restored = new DatabaseSync(name, { readOnly: true });
  try {
    assert.equal(
      restored.prepare("PRAGMA integrity_check").get().integrity_check,
      "ok",
    );
    assert.deepEqual(restored.prepare("PRAGMA foreign_key_check").all(), []);
    assert.equal(
      restored.prepare("SELECT stage FROM fps_environment").get().stage,
      "test",
    );
    const row = restored.prepare("SELECT data,prior,rev FROM backups").get();
    assert.equal(row.rev, 2);
    assert.equal(gunzipSync(row.data).toString(), latest);
    assert.equal(gunzipSync(row.prior).toString(), old);
  } finally {
    restored.close();
  }
} finally {
  db.close();
  await rm(dir, { recursive: true, force: true });
}
console.log(
  "PASS gated production, fail-closed routing, reviewer-only metrics, independent switches, maintenance and offline recovery",
);
