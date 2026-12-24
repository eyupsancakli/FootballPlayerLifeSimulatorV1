import { setup, device, fixtureToken, signin } from "./cloud.mjs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const email = "review@example.com",
  flags = {};
let db;
const api = setup(
  createHash("sha256").update(email).digest("base64"),
  (c) => (db = c),
  flags,
);
const admin = device(api),
  player = device(api),
  guest = device(api);
async function login(d, sub, email, status = 200) {
  const { nonce } = await d("session");
  return d("google", status, fixtureToken(nonce, sub, { email }));
}
const change = (action, email, code = 200, d = admin) =>
  d("beta", code, JSON.stringify({ action, email }));
await change("restrict", null, 403, guest);
const old = await signin(player, "old");
await change("invite", email, 403, player);
await login(admin, "admin", email);
await change("restrict");
await player("logout");
assert.equal((await signin(player, "old")).owner, old.owner);
const test = "tester@example.com";
await login(guest, "new", test, 403);
await change("invite", "bad", 400);
await change("invite", test);
assert.equal((await admin("operations")).invited, 1);
await change("revoke", test);
await login(guest, "new", test, 403);
await change("invite", test);
db.exec("UPDATE beta_invites SET expires=1");
await login(guest, "new", test, 403);
assert.equal((await admin("operations")).accounts, 2);
await change("invite", test.toUpperCase());
await login(guest, "new", test);
assert(
  !JSON.stringify(db.prepare("SELECT * FROM beta_invites").all()).includes(
    test,
  ),
);
flags.FPS_TEST_MODE = "read-only";
await change("unrestrict", null, 503);
await admin("editIdentity", 503, "{}");
flags.FPS_TEST_MODE = "normal";
await change("unrestrict");
assert.equal((await admin("operations")).restricted, 0);
db.close();
console.log(
  "PASS TEST beta policy, reviewer isolation, expiry, revocation, invitations, existing users and read-only mode",
);
