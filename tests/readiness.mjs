// Offline only. No external load target. Run node tests/career-audit.mjs --stress
import assert from "node:assert/strict";
import { gzipSync } from "node:zlib";
import { encode, fresh } from "../packages/simulator/src/index.ts";
import { setup, device, signin } from "./cloud.mjs";

export async function stress(careers) {
  assert.equal(careers.length, 5);
  let db;
  const api = setup("", (database) => {
    db = database;
  });
  const timings = new Map();
  let inflight = 0,
    peak = 0;
  const users = Array.from({ length: 100 }, (_, id) => {
    const call = device((url, options, cookie) =>
      api(
        url,
        {
          ...options,
          headers: {
            ...options.headers,
            "CF-Connecting-IP": "192.0.2." + (1 + id),
          },
        },
        cookie,
      ),
    );
    return async (op, ...args) => {
      const start = performance.now();
      peak = Math.max(peak, ++inflight);
      try {
        return await call(op, ...args);
      } finally {
        inflight--;
        if (!timings.has(op)) timings.set(op, []);
        timings.get(op).push(performance.now() - start);
      }
    };
  });
  const owners = await Promise.all(
    users.map((u, i) => signin(u, "fixture-" + i)),
  );
  assert.equal(new Set(owners.map((o) => o.owner)).size, users.length);
  const old = users.map((_, i) =>
    encode(fresh("Player " + i, "test-" + i, i + 1)),
  );
  const recent = users.map((_, i) =>
    encode({ ...careers[i % 5], id: "test-" + i }),
  );
  const compressed = recent.map((text) => gzipSync(text));
  const startBytes = bytes();
  function bytes() {
    return db
      .prepare(
        "SELECT page_size*page_count AS bytes FROM pragma_page_size(),pragma_page_count()",
      )
      .get().bytes;
  }
  const wave = async (fn) => Promise.all(users.map(fn));
  await wave((u, i) => u("save", 200, gzipSync(old[i])));
  await wave((u, i) => u("save", 200, compressed[i], 1));
  for (let pass = 0; pass < 6; pass++) {
    await wave(async (u, i) => {
      const listing = await u("list");
      assert.equal(listing.owner, owners[i].owner);
      assert.deepEqual(
        listing.slots.map((s) => s.rev),
        [2],
      );
      const prior = (i + pass) % 3 === 0;
      assert.equal(
        await u(prior ? "previous" : "load", 200, undefined, 2),
        prior ? old[i] : recent[i],
      );
    });
  }
  await wave((u, i) => u("save", 200, compressed[i], 2));
  const fullBytes = bytes() - startBytes;
  const collisions = await Promise.all(
    Array.from({ length: 20 }, () =>
      users[0]("save", [200, 409], compressed[1], 3),
    ),
  );
  assert.equal(collisions.filter((r) => r.rev === 4).length, 1);
  assert.equal(collisions.filter((r) => r.error === 409).length, 19);
  assert.equal(await users[0]("previous", 200, undefined, 4), recent[0]);
  assert.equal(await users[0]("load", 200, undefined, 4), recent[1]);
  await wave((u) => u("logout"));
  await wave((u) => u("list", 401));
  assert.equal(
    db.prepare("PRAGMA integrity_check").get().integrity_check,
    "ok",
  );
  assert.deepEqual(db.prepare("PRAGMA foreign_key_check").all(), []);
  let calls = 0;
  for (const [op, t] of timings) {
    t.sort((a, b) => a - b);
    calls += t.length;
    console.log(
      op,
      t.length,
      "local p95 ms",
      Math.round(t[Math.ceil(t.length * 0.95) - 1]),
    );
  }
  console.log({
    peak,
    calls,
    fullBytes,
    bytesPerSlot: fullBytes / users.length,
    conflicts: 19,
  });
  db.close();
}
