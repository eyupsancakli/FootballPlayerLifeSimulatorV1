import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import { setup, device, fixtureToken } from "./cloud.mjs";
import { createHash } from "node:crypto";
const files = new URL("../apps/game/public/", import.meta.url);
const db = JSON.parse(fs.readFileSync(new URL("clubs33.json", files)));
const dictionary = JSON.parse(fs.readFileSync(new URL("engineText33.json", files)));
for (const hostname of ["test.footballplayersimulator.com", "localhost"]) {
  const ctx = {
    location: {
      hostname,
    },
    fetch: async (url) => ({
      ok: true,
      json: async () => (url === "/clubs33.json" ? db : url === "/engineText33.json" ? dictionary : {}),
    }),
    AbortSignal,
    setTimeout,
  };
  ctx.window = ctx;
  vm.runInNewContext(
    fs.readFileSync(new URL("identity33.js", files), "utf8"),
    ctx,
  );
  await ctx.identityReady;
  assert.equal(ctx.fpsIdentity.mode, "safe", hostname);
  assert.deepEqual(ctx.fpsIdentity.text["Weekly plan"], dictionary["Weekly plan"]);
  const C = ctx.ClubCrests,
    all = Object.values(ctx.fpsIdentity.index);
  assert.equal(all.length, 787);
  for (const c of all) {
    assert.equal(c.name, c.safe_name);
    for (const svg of [C.svg(c), C.svg(c, { letters: true }), C.shirt(c, "GK")])
      assert(!/NaN|undefined|<script/.test(svg), c.name);
  }
  let count = 0;
  for (const a of all.slice(0, 736))
    for (const b of all.slice(0, 736)) {
      if (a.country !== b.country || a.division !== b.division || a === b)
        continue;
      const k = C.kits(a, b);
      assert.notEqual(k.home.main, k.away.main);
      assert(![k.home.main, k.away.main].includes(k.keeper));
      count++;
    }
  console.log(ctx.fpsIdentity.mode, count);
}
const email = "reviewer@example.com",
  r = setup(createHash("sha256").update(email).digest("base64")),
  a = device(r),
  g = device(r);
const item = {
  id: 1,
  name: "Test Club",
  safe_name: "Test City",
  colors: ["#ffffff", "#123456"],
  pattern: "band",
  shape: 6,
};
await g("editIdentity", 403, JSON.stringify(item));
const { nonce } = await a("session");
await a("google", 200, fixtureToken(nonce, "admin", { email }));
for (const bad of [
  { id: 737 },
  { pattern: "?" },
  { colors: ["#abc", "<svg>"] },
  { name: "<body>" },
])
  await a("editIdentity", 400, JSON.stringify({ ...item, ...bad }));
await a("editIdentity", 200, JSON.stringify(item));
await a("editIdentity", 200, JSON.stringify({ ...item, name: "Second" }));
await a("editIdentity", 200, JSON.stringify({ id: 1, action: "restore" }));
assert.equal((await g("identities")).items[1].name, item.name);
await a("editIdentity", 200, JSON.stringify({ id: 1, action: "reset" }));
assert.equal((await g("identities")).items[1], undefined);
console.log("Verified editor permissions, validation, restore and reset");
