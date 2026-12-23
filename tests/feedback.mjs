import { setup, device, fixtureToken, signin } from "./cloud.mjs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const email = "reviewer@example.com";
const remote = setup(createHash("sha256").update(email).digest("base64"));
const a = device(remote),
  b = device(remote),
  guest = device(remote);
const body = {
  kind: "bug",
  subject: "Substitution",
  description: "A <b>test</b> in extra time",
};
const json = JSON.stringify;
const { id } = await guest("report", 200, json(body));
assert.match(id, /^[0-9A-F]{12}$/);
for (const op of ["ticket", "review", "reports"])
  await guest(op, 403, json({ id, email }));
await signin(b, "player");
await b("reports", 403, "{}");
await b(
  "report",
  200,
  json({ ...body, kind: "idea", email, diagnostics: "Test 27" }),
);
const { nonce } = await a("session");
await a("google", 200, fixtureToken(nonce, "admin", { email }));
assert.equal((await a("reviewer")).admin, true);
assert.equal((await b("reviewer")).admin, false);
assert.equal((await guest("reviewer")).admin, false);
const list = await a("reports", 200, "{}");
assert.equal(list.items.length, 2);
assert.equal(list.items[0].description, undefined);
const ticket = await a("ticket", 200, json({ id }));
assert.equal(ticket.diagnostics, "");
assert.equal(ticket.member, 0);
assert.equal(ticket.description, body.description);
const update = { id, revision: 1, status: "Testing", note: "Reproduced" };
await a("review", 400, json({ ...update, status: "invalid" }));
await a("review", 200, json(update));
await a("review", 409, json(update));
assert.equal(
  (await a("reports", 200, json({ query: id, status: "Testing" }))).items
    .length,
  1,
);
assert.equal((await a("ticket", 200, json({ id }))).note, "Reproduced");
for (const kind of ["general", "account", "rights"]) {
  const data = { ...body, kind, email: "tester@example.com" };
  await guest("report", 400, json({ ...data, email: "" }));
  await guest("report", 400, json({ ...data, diagnostics: "hidden" }));
  const sent = await guest("report", 200, json(data));
  const records = await a("reports", 200, json({ kind }));
  assert.equal(records.items.length, 1);
  assert.equal(records.items[0].id, sent.id);
  assert.equal(
    (await a("ticket", 200, json({ id: sent.id }))).email,
    data.email,
  );
  await b("ticket", 403, json({ id: sent.id }));
}
await a("logout");
await a("reports", 403, "{}");
for (const extra of [
  { subject: " " },
  { description: "a".repeat(3001) },
  { image: "data:text/html;..." },
  { email: "invalid" },
])
  await guest("report", 400, json({ ...body, ...extra }));
for (let i = 0; i < 5; i++) await guest("report", 200, json(body));
await guest("report", 429, json(body));
console.log(
  "PASS report permissions, consent, validation, search, revisions and throttling",
);
