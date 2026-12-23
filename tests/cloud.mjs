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
export function setup(reviewer = "") {
  globalThis.fetch = async (url) => {
    assert.equal(url, "https://www.googleapis.com/oauth2/v3/certs");
    return Response.json({ keys });
  };
  const db = new DatabaseSync(":memory:");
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
          return { results: stmt().all(...v) };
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
  const origin = "https://test.footballplayersimulator.com";
  return async (url, opt = {}, cookie = "") =>
    onRequest({
      env: {
        CAREERS_TEST: d1,
        GOOGLE_CLIENT_ID: client,
        FPS_REVIEWER_HASH: reviewer,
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
    assert.equal(r.status, status, op);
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
  const fetch = setup();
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
  await a("save", 400, gzipSync("v1"), 0, 4);
  await a("save", 200, gzipSync("v1"));
  await b("login", 401, "0".repeat(48));
  assert.equal((await signin(b, "a")).owner, account.owner);
  assert.equal((await b("list")).slots.length, 1);
  assert.equal(await b("load", 200, undefined, 1), "v1");
  await signin(other, "other");
  assert.deepEqual((await other("list")).slots, []);
  await other("load", 409, undefined, 1);
  await other("load", 409, undefined, 1, 1, { "X-Player": account.owner });
  await b("save", 200, gzipSync("v2"), 1);
  await a("save", 409, gzipSync("stale"), 1);
  await a("save", 409, gzipSync("stale"), 0);
  assert.equal(await a("previous", 200, undefined, 2), "v1");
  assert.equal(await a("load", 200, undefined, 2), "v2");
  await b("logout");
  await b("load", 401, undefined, 2);
  await a("save", 200, gzipSync("third"), 0, 3);
  assert.equal((await a("list")).slots.length, 2);
  console.log("PASS account and backup checks");
}
if (import.meta.main) await test();
