import { setup, device, fixtureToken } from "./cloud.mjs";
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
  guest = device(api);
async function login(d, sub, email, status = 200) {
  const { nonce } = await d("session");
  return d("google", status, fixtureToken(nonce, sub, { email }));
}
const change = (action, email, code = 200, d = admin) =>
  d("beta", code, JSON.stringify({ action, email }));
import { encode, fresh } from "../packages/simulator/src/index.ts";
import { gzipSync } from "node:zlib";
await login(admin, "admin", email);
await change("restrict");
await login(guest, "blocked", "outsider@example.com", 403);
const members = [];
for (let i = 0; i < 8; i++) {
  const address = "pilot" + i + "@example.com",
    d = device(api);
  await change("invite", address);
  await login(d, "pilot" + i, address);
  const before = encode(fresh("Pilot " + i, "p" + i, 16 + i));
  const after = encode(fresh("Updated " + i, "q" + i, 16 + i));
  await d("save", 200, gzipSync(before));
  await d("save", 200, gzipSync(after), 1);
  members.push({ d, before, after });
  const { id } = await d(
    "report",
    200,
    JSON.stringify({
      kind: "bug",
      subject: "[Beta 16.15.5 Android Chrome · Rotate] Fixture " + i,
      description: "Synthetic test",
    }),
  );
  await d("ticket", 403, JSON.stringify({ id }));
  await admin(
    "review",
    200,
    JSON.stringify({
      id,
      revision: 1,
      status: i % 2 ? "Testing" : "Resolved",
      note: "Fixture",
    }),
  );
}
const state = await admin("operations");
assert.equal(state.pilotReports, 8);
assert.equal(state.openBugs, 4);
assert.equal(state.recoverable, 8);
assert.equal(state.suspectSlots, 0);
assert.equal(
  (await admin("reports", 200, JSON.stringify({ query: "[Beta 16.15.5" })))
    .items.length,
  8,
);
for (const { d, before, after } of members) {
  assert.equal(await d("previous", 200, undefined, 2), before);
  assert.equal(await d("load", 200, undefined, 2), after);
}
db.exec(
  "UPDATE backups SET prior=NULL WHERE rowid=(SELECT min(rowid) FROM backups)",
);
assert.equal((await admin("operations")).suspectSlots, 1);
db.close();
console.log(
  "PASS eight synthetic pilot accounts, 16 revisions, feedback triage, missing prior copy detected",
);
