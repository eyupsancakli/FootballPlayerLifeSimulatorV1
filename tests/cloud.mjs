import { encode, fresh } from "../packages/simulator/src/index.ts";
import { DatabaseSync } from "node:sqlite";
import assert from "node:assert/strict";
import { onRequest } from "../functions/api/career.js";
import { gzipSync, gunzipSync } from "node:zlib";
import { generateKeyPairSync, sign } from "node:crypto";
const { privateKey, publicKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
});
const client = "test.apps.googleusercontent.com";
const keys = [
  {
    ...publicKey.export({ format: "jwk" }),
    kid: "fixture",
    alg: "RS256",
    use: "sig",
  },
];
export function fixtureToken(nonce, sub, extra = {}) {
  const encode = (v) => Buffer.from(JSON.stringify(v)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const body =
    encode({ alg: "RS256", kid: "fixture" }) +
    "." +
    encode({
      aud: client,
      iss: "https://accounts.google.com",
      email_verified: true,
      iat: now,
      exp: now + 120,
      nonce,
      sub,
      ...extra,
    });
  return (
    body +
    "." +
    sign("RSA-SHA256", Buffer.from(body), privateKey).toString("base64url")
  );
}
export async function signin(dev, sub) {
  const { nonce } = await dev("session");
  return dev("google", 200, fixtureToken(nonce, sub));
}
export function setup(reviewer = "", observe = () => {}, flags = {}, production = false) {
  globalThis.fetch = async (url) => {
    assert.equal(url, "https://www.googleapis.com/oauth2/v3/certs");
    return Response.json({ keys });
  };
  const db = new DatabaseSync(":memory:");
  observe(db);
  const d1 = {
    prepare(q) {
      const stmt = () => db.prepare(q);
      let v = [];
      return {
        bind(...args) {
          v = args.map((x) =>
            x instanceof ArrayBuffer ? new Uint8Array(x) : x,
          );
          return this;
        },
        first() {
          return stmt().get(...v);
        },
        all() {
          return {
            results: stmt().all(...v),
            meta: {
              size_after: db
                .prepare(
                  "SELECT page_size*page_count AS bytes FROM pragma_page_size(),pragma_page_count()",
                )
                .get().bytes,
            },
          };
        },
        run() {
          return { meta: stmt().run(...v) };
        },
      };
    },
    batch(stmts) {
      db.exec("BEGIN");
      try {
        const results = stmts.map((s) => s.run());
        db.exec("COMMIT");
        return results;
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
    },
  };
  const origin = production ? "https://footballplayersimulator.com" : "https://test.footballplayersimulator.com";
  return async (url, opt = {}, cookie = "") =>
    onRequest({
      env: production ? {
        CAREERS_PRODUCTION: d1,
        GOOGLE_CLIENT_ID_PRODUCTION: "123-release.apps.googleusercontent.com",
        FPS_PRODUCTION_ACCESS:"open",
        ...flags,
      } : {
        CAREERS_TEST: d1,
        GOOGLE_CLIENT_ID: client,
        FPS_REVIEWER_HASH: reviewer,
        ...flags,
      },
      request: new Request(origin + url, {
        ...opt,
        headers: { origin, cookie, ...opt.headers },
      }),
    });
}
export function device(fetch) {
  let cookie = "",
    owner = "";
  return async (op, status = 200, body, rev = 0, slot = 1, extra = {}) => {
    const r = await fetch(
      "/api/career?op=" + op + "&slot=" + slot + "&rev=" + rev,
      {
        method: "POST",
        headers: {
          "X-First-XI": "1",
          "X-Player": owner,
          "X-Label": "Test",
          ...extra,
        },
        body,
      },
      cookie,
    );
    if (Array.isArray(status)) assert(status.includes(r.status));
    else assert.equal(r.status, status, op);
    if (r.headers.has("set-cookie")) {
      const c = r.headers.get("set-cookie");
      assert.match(c, /HttpOnly; Secure; SameSite=Strict/);
      cookie = c.split(";")[0];
    }
    if (r.ok && ["load", "previous"].includes(op))
      return gunzipSync(await r.arrayBuffer()).toString();
    const data = await r.json();
    if (data.owner) owner = data.owner;
    return data;
  };
}
export async function test() {
  let db;
  const fetch = setup("", (connection) => {
    db = connection;
  });
  const snapshot = (id) => encode(fresh("Test " + id, id, 19));
  const compressed = (id) => gzipSync(snapshot(id));
  await device(fetch)("session");
  assert.equal(db.prepare("SELECT count(*) n FROM sqlite_master").get().n, 0);

  const a = device(fetch),
    b = device(fetch),
    other = device(fetch);
  await a("save", 401);
  await a("register", 403, undefined, 0, 1, { origin: "https://example.org" });
  await a("register", 401);
  await a("list", 401);
  const { nonce } = await a("session");
  for (const changes of [
    { aud: "other" },
    { iss: "other" },
    { nonce: "wrong" },
    { email_verified: false },
    { exp: 1 },
  ])
    await a("google", 401, fixtureToken(nonce, "a", changes));
  const account = await signin(a, "a");
  assert(account.owner);

  await a("save", 400, "bad");
  await a("save", 413, new Uint8Array(950001));
  await a("save", 400, compressed("v1"), 0, 4);
  await a("save", 200, compressed("v1"));
  await b("login", 401, "0".repeat(48));
  assert.equal((await signin(b, "a")).owner, account.owner);
  assert.equal((await b("list")).slots.length, 1);
  assert.equal(await b("load", 200, undefined, 1), snapshot("v1"));
  await signin(other, "other");
  assert.deepEqual((await other("list")).slots, []);
  await other("load", 409, undefined, 1);
  await other("load", 409, undefined, 1, 1, { "X-Player": account.owner });
  await b("save", 200, compressed("v2"), 1);
  await a("save", 409, compressed("stale"), 1);
  await a("save", 409, compressed("stale"), 0);
  assert.equal(await a("previous", 200, undefined, 2), snapshot("v1"));
  assert.equal(await a("load", 200, undefined, 2), snapshot("v2"));
  const info = (await a("list")).slots[0];
  assert.deepEqual(Object.keys(info).sort(), [
    "label",
    "oldLabel",
    "rev",
    "slot",
    "stamp",
  ]);
  const plan = db
    .prepare(
      "EXPLAIN QUERY PLAN SELECT slot,rev,label,stamp,oldLabel FROM backups INDEXED BY backup_summary WHERE owner=? ORDER BY slot",
    )
    .all(account.owner);
  assert(plan.some((r) => r.detail.includes("COVERING INDEX backup_summary")));
  await a("save", 400, compressed("x"), 2, 1, { "X-Label": "%ZZ" });
  await a("save", 400, compressed("x"), 2, 1, { "X-Label": "bad%0Aname" });
  await a("save", 400, compressed("x"), "2.0");
  await a("save", 400, compressed("x"), "2&rev=1");
  await a("save", 422, compressed("x").subarray(0, -5), 2);
  await a("save", 422, gzipSync(snapshot("x").replace("Test x", "Test y")), 2);
  await a("save", 422, gzipSync("{}"), 2);
  await a("save", 413, gzipSync(" ".repeat(8000001)), 2);
  assert.equal(await a("previous", 200, undefined, 2), snapshot("v1"));
  assert.equal(await a("load", 200, undefined, 2), snapshot("v2"));
  // Two devices have read revision two. Exactly one update may rotate that slot.
  const race = await Promise.all([
    a("save", [200, 409], compressed("alpha"), 2),
    b("save", [200, 409], compressed("beta"), 2),
  ]);
  assert.equal(race.filter((r) => r.rev === 3).length, 1);
  assert.equal(race.filter((r) => r.error === 409).length, 1);
  assert.equal(await a("previous", 200, undefined, 3), snapshot("v2"));
  assert.equal(
    await a("load", 200, undefined, 3),
    snapshot(race[0].rev ? "alpha" : "beta"),
  );
  await b("logout");
  await b("load", 401, undefined, 2);
  await a("save", 200, compressed("third"), 0, 3);
  assert.equal((await a("list")).slots.length, 2);
  for (let i = 0; i < 8; i++) await other("import", 400, "bad");
  await other("import", 429, "bad");
  // Simulate logout after authorization but before the validated payload reaches storage.
  db.exec(
    "CREATE TEMP TRIGGER revoke BEFORE INSERT ON limits BEGIN DELETE FROM sessions; END",
  );
  await a("save", 409, compressed("revoked"), 3);
  assert.equal(
    db
      .prepare("SELECT rev FROM backups WHERE owner=? AND slot=1")
      .get(account.owner).rev,
    3,
  );
  db.exec("DROP TRIGGER revoke");
  await signin(a, "a");
  const now = Date.now();
  db.prepare("UPDATE sessions SET expires=? WHERE owner=?").run(
    now - 1,
    account.owner,
  );
  await a("list", 401);
  await a("save", 401, compressed("expired"), 3);
  assert.equal(
    db
      .prepare("SELECT rev FROM backups WHERE owner=? AND slot=1")
      .get(account.owner).rev,
    3,
  );
  console.log(
    "PASS account isolation, indexed metadata, corrupt and oversized backups, concurrent replacement, recovery, throttling and expiry",
  );
}
if (import.meta.main) await test();
