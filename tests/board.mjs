import { setup, device, fixtureToken } from "./cloud.mjs";
import { createHash, randomUUID } from "node:crypto";
import assert from "node:assert/strict";
for (const production of [false, true]) {
  let db;
  const email = "review@example.com",
    flags = production
      ? {
          FPS_REVIEWER_HASH_PRODUCTION: createHash("sha256")
            .update(email)
            .digest("base64"),
        }
      : {};
  const minimum = production
    ? "FPS_PRODUCTION_BOARD_MIN"
    : "FPS_TEST_BOARD_MIN";
  const service = setup(
    createHash("sha256").update(email).digest("base64"),
    (c) => {
      db = c;
      if (production)
        c.exec(
          "CREATE TABLE fps_environment(singleton INTEGER PRIMARY KEY,stage TEXT);INSERT INTO fps_environment VALUES(1,'production')",
        );
    },
    flags,
    production,
  );
  const a = device(service),
    b = device(service),
    g = device(service);
  async function login(d, sub, email) {
    const { nonce, clientId } = await d("session");
    return (
      await d("google", 200, fixtureToken(nonce, sub, { email, aud: clientId }))
    ).owner;
  }
  const owner = await login(a, "admin", email),
    other = await login(b, "other", "user@example.com");
  const call = (d, action, data = {}, status = 200) =>
    d("board", status, JSON.stringify({ action, ...data }));
  const clock = Date.now;
  let now = clock();
  Date.now = () => now;
  try {
    await call(g, "stats", {}, 403);
    await call(g, "tools", {}, 403);
    await call(b, "tools", {}, 403);
    assert((await call(a, "tools")).Cloudflare.length > 0);
    await call(b, "stats", { owner }, 403);
    await call(g, "profile", { owner }, 401);
    assert.equal((await call(a, "profile", { owner })).visible, 0);
    const details = {
      age: 18,
      season: 2027,
      club: 3,
      nation: 12,
      playing: true,
    };
    const guest = () => ({
      owner: "guest",
      id: randomUUID(),
      expires: now + 86400000,
      ...details,
      visible: true,
    });
    const one = guest();
    await call(g, "beat", one);
    await call(g, "beat", one);
    assert.equal((await call(a, "stats")).online, 1);
    for (const nickname of [
      "1",
      "12345678901234567",
      "a@b.com",
      "http://x",
      "wwwSite",
      "F_u_c_k",
      "Guest4821",
      "sH1t",
    ])
      await call(a, "save", { owner, nickname, visible: true }, 400);
    await call(a, "save", { owner, nickname: "Sky12", visible: true });
    await call(
      b,
      "save",
      { owner: other, nickname: "sky12", visible: true },
      409,
    );
    await call(a, "beat", { owner, ...details });
    await call(b, "beat", { owner: other, ...details, visible: true });
    const career = randomUUID();
    for (let i = 0; i < 2; i++)
      await call(g, "start", { owner: "guest", career });
    for (let i = 0; i < 16; i++) await call(g, "beat", guest());
    assert.deepEqual(await call(g, "list"), { week: 1 });
    await call(g, "beat", guest());
    const snap = await call(g, "list");
    assert.equal(snap.online, 20);
    assert.equal(snap.today, 1);
    assert.equal(snap.players.length, 19);
    assert(snap.players.some((p) => p.nickname === "Sky12"));
    assert(snap.players.some((p) => /^Guest \d{4}$/.test(p.nickname)));
    for (const p of snap.players)
      assert.deepEqual(Object.keys(p).sort(), [
        "age",
        "club",
        "nation",
        "nickname",
        "playing",
        "season",
      ]);
    await call(a, "save", { owner, nickname: "Sky12", visible: false });
    assert.equal((await call(g, "list")).players.length, 18);
    flags[minimum] = "21";
    assert.deepEqual(await call(g, "list"), { week: 1 });
    delete flags[minimum];
    await Promise.all(
      Array.from({ length: 180 }, () => call(g, "beat", guest())),
    );
    const stats = await call(a, "stats");
    assert.equal(stats.online, 200);
    assert.equal(stats.guests, 198);
    assert.equal(stats.signed, 2);
    assert.equal(stats.days.length, 30);
    assert.equal(stats.days[0].peak, 200);
    assert.equal((await call(g, "list")).players.length, 50);
    const season = {
      owner,
      career,
      ...details,
      goals: 4,
      matches: 15,
      assists: 2,
      rating: 6.7,
      caps: 3,
      trophies: 1,
      overall: 62,
      version: "16.16.3",
    };
    await call(g, "season", { ...season, owner: "guest" }, 401);
    for (const x of [
      { rating: 11 },
      { age: 9 },
      { goals: 333 },
      { matches: -1 },
      { club: 10000 },
      { assists: 1.5 },
    ])
      await call(a, "season", { ...season, ...x }, 400);
    await call(a, "season", season);
    await call(a, "season", season, 409);
    for (let i = 0; i < 5; i++)
      await call(
        a,
        "season",
        { ...season, career: randomUUID() },
        i === 4 ? 429 : 200,
      );
    assert.equal(db.prepare("select count(*) n from board_seasons").get().n, 5);
    now += 119999;
    assert.equal((await call(a, "stats")).online, 200);
    now++;
    assert.equal((await call(a, "stats")).online, 0);
    assert.deepEqual(await call(g, "list"), { week: 1 });
    now = one.expires;
    await call(g, "beat", one, 400);
    await call(g, "beat", guest());
    assert.equal(db.prepare("select count(*) n from board_live").get().n, 1);
    console.log(
      "PASS owner isolation, Google fixture, guest, two tabs, threshold, privacy, 200 simulated players, peak, expiry, summaries and rate limits",
    );
  } finally {
    Date.now = clock;
  }
  await call(a, "tools");
  if (production) {
    delete flags.FPS_REVIEWER_HASH_PRODUCTION;
    await call(a, "stats", {}, 403);
    await call(a, "tools", {}, 403);
    await a("reports", 403, "{}");
  }
}

// External navigation can omit the strict cookie. Never trust a return URL.
import { onRequest as statsPage } from "../functions/admin/stats.js";
const redirect = await statsPage({
  request: new Request(
    "https://test.footballplayersimulator.com/admin/stats?next=https://example.com",
  ),
  env: { CAREERS_TEST: {} },
  next() {
    throw Error("No dashboard without owner verification");
  },
});
assert.equal(redirect.status, 303);
assert.equal(redirect.headers.get("location"), "/play?admin=stats");
assert.match(redirect.headers.get("cache-control"), /no-store/);
import { onRequest as hubPage } from "../functions/admin/index.js";
const hub = await hubPage({
  request: new Request("https://test.footballplayersimulator.com/admin/"),
  env: { CAREERS_TEST: {} },
  next() {
    throw Error("Owner required");
  },
});
assert.equal(hub.headers.get("location"), "/play?admin=hub");

assert.equal(
  (
    await hubPage({
      request: new Request("https://footballplayersimulator.com/admin/"),
      env: {},
    })
  ).status,
  404,
);
