import { setup, device, fixtureToken } from "./cloud.mjs";
import { encode, fresh } from "../packages/simulator/src/index.ts";
import assert from "node:assert/strict";
import { gzipSync } from "node:zlib";
const run = (stage, flags = {}) =>
  setup(
    "",
    (db) =>
      db.exec(
        "CREATE TABLE fps_environment(singleton INTEGER PRIMARY KEY,stage TEXT);INSERT INTO fps_environment VALUES(1,'" +
          stage +
          "')",
      ),
    flags,
    true,
  );
await device(run("test"))("identities", 503);
import { createHash } from "node:crypto";
const flags = {
    FPS_REVIEWER_HASH_PRODUCTION: createHash("sha256")
      .update("review@example.com")
      .digest("base64"),
  },
  api = run("production", flags),
  first = device(api),
  second = device(api);
await first("identities");
async function login(d, sub) {
  const { nonce, clientId } = await d("session");
  assert.equal(clientId, "123-release.apps.googleusercontent.com");
  await d(
    "google",
    200,
    fixtureToken(nonce, sub, { aud: clientId, email: sub + "@example.com" }),
  );
}
await login(first, "one");
await login(second, "two");
const before = encode(fresh("Release", "one", 17)),
  after = encode(fresh("Browser", "two", 18));
await first("save", 200, gzipSync(before));
await first("save", 200, gzipSync(after), 1);
assert.equal(await first("previous", 200, undefined, 2), before);
assert.equal(await first("load", 200, undefined, 2), after);
assert.equal((await second("list")).slots.length, 0);
await second("beta", 403, "{}");
await second("operations", 403, "{}");
const admin = device(api);
await login(admin, "review");
assert.equal((await admin("reviewer")).admin, true);
assert.equal((await second("reviewer")).admin, false);
await admin("beta", 403, "{}");
await admin("editIdentity", 403, "{}");
await second(
  "report",
  200,
  JSON.stringify({ kind: "bug", subject: "Fixture", description: "Offline" }),
);
const snapshot = await admin("operations");
assert.equal(snapshot.stage, "production");
assert.equal(snapshot.suspectSlots, 0);
assert.equal(snapshot.openBugs, 1);
assert(snapshot.oldestNew > 0 && snapshot.lastUpload > 0);
assert.equal(snapshot.invited, undefined);
await admin("logout");
await admin("operations", 403, "{}");
flags.FPS_PRODUCTION_MODE = "read-only";
await first("save", 503, gzipSync(before), 2);
assert.equal(await first("load", 200, undefined, 2), after);
flags.FPS_PRODUCTION_ACCESS = "closed";
await first("list", 503);
console.log(
  "PASS isolated production login, two revisions, permissions, read-only and shutdown",
);
