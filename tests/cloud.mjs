import { DatabaseSync } from "node:sqlite";
import assert from "node:assert/strict";
import { onRequest } from "../functions/api/career.js";
import { gzipSync, gunzipSync } from "node:zlib";
export function setup() {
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
      env: { CAREERS_TEST: d1 },
      request: new Request(origin + url, {
        ...opt,
        headers: { origin, cookie, ...opt.headers },
      }),
    });
}
export async function test() {
  const fetch = setup();
  function device() {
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
  const a = device(),
    b = device(),
    other = device();
  await a("save", 401);
  await a("register", 403, undefined, 0, 1, { origin: "https://example.org" });
  const account = await a("register");
  assert.equal(account.key.length, 48);
  await a("save", 400, "bad");
  await a("save", 413, new Uint8Array(950001));
  await a("save", 400, gzipSync("v1"), 0, 4);
  await a("save", 200, gzipSync("v1"));
  await b("login", 401, "0".repeat(48));
  assert.equal((await b("login", 200, account.key)).owner, account.owner);
  assert.equal((await b("list")).slots.length, 1);
  assert.equal(await b("load", 200, undefined, 1), "v1");
  await other("register");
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
await test();
