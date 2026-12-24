import { setup, device, signin, fixtureToken } from "./cloud.mjs";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { fresh, encode } from "../packages/simulator/src/index.ts";
import assert from "node:assert/strict";
const email = "review@example.com",
  flags = {};
const remote = setup(
  createHash("sha256").update(email).digest("base64"),
  () => {},
  flags,
);
const admin = device(remote),
  user = device(remote),
  other = device(remote),
  guest = device(remote);
const { nonce } = await admin("session");
const self = (
  await admin("google", 200, fixtureToken(nonce, "admin", { email }))
).owner;
const id = (await signin(user, "member")).owner;
await signin(other, "member");
const json = JSON.stringify;
for (const op of ["directory", "player", "manage", "activity"]) {
  await guest(op, 403, json({ id }));
  await user(op, 403, json({ id }));
}
const save = encode(fresh("Sample", "sample", 19));
await user("save", 200, gzipSync(save));
await user("save", 200, gzipSync(save), 1);
const detail = () => admin("player", 200, json({ id }));
const first = await detail();
assert.equal(first.player.sessions, 2);
assert.equal(first.saves[0].previous, 1);
assert(!/credential|digest|oldLabel|data|email/.test(json(first)));
const list = async (filter, prefix = "") =>
  (await admin("directory", 200, json({ filter, prefix }))).items;
assert.equal((await list("saved"))[0].id, id);
assert.equal((await list("empty"))[0].id, self);
assert.equal((await list("all", id)).length, 1);
const act = (action, version, status = 200, extra = {}) =>
  admin(
    "manage",
    status,
    json({ action, id, reason: "Test check", version, ...extra }),
  );
await act("suspend", 0, 403, { id: self });
await act("suspend", 0, 400, { reason: "" });
await act("restore", 0, 409);
flags.FPS_TEST_MODE = "read-only";
await act("suspend", 0, 503);
delete flags.FPS_TEST_MODE;
await act("revoke", 0);
await user("list", 401);
await other("list", 401);
await signin(user, "member");
await act("suspend", 0, 409);
await act("suspend", 1);
assert.equal((await list("suspended"))[0].id, id);
await user("list", 401);
const challenge = await user("session");
await user("google", 423, fixtureToken(challenge.nonce, "member"));
await act("restore", 2);
await signin(user, "member");
assert.equal(await user("load", 200, undefined, 2), save);
assert.equal(await user("previous", 200, undefined, 2), save);
assert.deepEqual(
  (await admin("activity", 200, "{}")).events.map((e) => e.action),
  ["restore", "suspend", "revoke"],
);
for (let k = 0; k < 11; k++) await signin(device(remote), "test" + k);
const page = await list("sessions");
assert.equal(page.length, 10);
assert.equal(
  (await admin("directory", 200, json({ after: page.at(-1).id }))).items.length,
  3,
);
console.log(
  "PASS access, filtering, pagination, revoke, suspend, restore, conflict, read-only and both backup revisions",
);
