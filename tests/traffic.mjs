import { setup, device, fixtureToken, signin } from "./cloud.mjs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const email = "reviewer@example.com";
const remote = setup(createHash("sha256").update(email).digest("base64"));
const a = device(remote),
  b = device(remote),
  guest = device(remote);
const view = {
  page: "home",
  lang: "tr",
  mobile: true,
  first: true,
  ms: 410,
  consent: true,
};
const send = (patch, status = 400) =>
  guest("view", status, JSON.stringify({ ...view, ...patch }));
await guest("traffic", 403);
await signin(b, "player");
await b("traffic", 403);
for (const patch of [
  { consent: false },
  { page: "admin-reports" },
  { page: "play" },
  { page: "report" },
  { lang: "invalid" },
  { email },
  { ms: -1 },
  { first: 1 },
])
  await send(patch);
await send({}, 200);
await send({ first: false, ms: 620 }, 200);
const { nonce } = await a("session");
await a("google", 200, fixtureToken(nonce, "admin", { email }));
const { today, rows } = await a("traffic");
assert.deepEqual(rows, [
  {
    day: today,
    page: "home",
    lang: "tr",
    mobile: 1,
    views: 2,
    firsts: 1,
    samples: 2,
    load_ms: 1030,
  },
]);
await a("logout");
await a("traffic", 403);
console.log(
  "PASS traffic opt-in, validation, restricted access, counts and timings",
);
