import { setup, device, fixtureToken, signin } from "./cloud.mjs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const email = "review@example.com",
  flags = {};
const remote = setup(
  createHash("sha256").update(email).digest("base64"),
  () => {},
  flags,
);
const admin = device(remote),
  user = device(remote);
const now = Date.now,
  base = now(),
  day = 86400000;
const event = {
  consent: true,
  id: crypto.randomUUID(),
  kind: "open",
  guest: true,
  mobile: true,
  seconds: 0,
};
const post = (patch = {}, status = 200) =>
  user("playEvent", status, JSON.stringify({ ...event, ...patch }));
await user("engagement", 403);
for (const patch of [
  { consent: false },
  { id: "bad" },
  { seconds: 1 },
  { kind: "create" },
  { name: "private" },
  { kind: "active", seconds: 100 },
])
  await post(patch, 400);
flags.FPS_TEST_MODE = "read-only";
await post({}, 503);
delete flags.FPS_TEST_MODE;
try {
  for (const n of [31, 30, 24, 1]) {
    Date.now = () => base - n * day;
    await post();
    if (n === 31) {
      await post({
        kind: "create",
        nation: 3,
        mode: "Academy",
        position: "ST",
      });
      await post({ kind: "active", seconds: 60 });
      await post({ id: crypto.randomUUID() });
    }
  }
  Date.now = now;
  await post({ guest: false });
  await post({ kind: "sim", guest: false });
  await post({ kind: "match", guest: false });
  await post({ kind: "setup", guest: false });
  await post({ kind: "cancel", guest: false });
  await post({
    kind: "create",
    nation: 4,
    mode: "Last dance",
    position: "GK",
    guest: false,
  });
  await post({ id: crypto.randomUUID(), mobile: false });
  await signin(user, "player");
  await user("engagement", 403);
  const { nonce } = await admin("session");
  await admin("google", 200, fixtureToken(nonce, "admin", { email }));
  const r = await admin("engagement");
  console.log(r.totals, r.retention);
  assert.equal(r.totals.daily, 2);
  assert.equal(r.totals.monthly, 2);
  assert.equal(r.totals.newcomers, 1);
  assert.equal(r.totals.matches, 2);
  assert.equal(r.totals.created, 1);
  assert.equal(r.choices.length, 3);
  assert.equal(r.stalled.inactive, 1);
  assert.equal(r.totals.simulated, 1);
  assert.equal(r.totals.cancelled, 1);
  const another = crypto.randomUUID();
  await post({ id: another });
  await post({ id: another, guest: false });
  await post({ id: another, guest: false });
  const conversion = (await admin("engagement")).totals;
  assert.equal(conversion.guests, 2);
  assert.equal(conversion.converted, 1);
  assert(!JSON.stringify(r).includes(event.id));
  assert.deepEqual(
    r.retention.map((x) => [x.eligible, x.returned]),
    [
      [2, 1],
      [2, 1],
      [2, 1],
    ],
  );
} finally {
  Date.now = now;
}
