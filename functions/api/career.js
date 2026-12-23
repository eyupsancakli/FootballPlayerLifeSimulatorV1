// Test only. D1 is attached to Pages previews, never fall back to another database.
const allowed = new Set([
  "test.footballplayersimulator.com",
  "test.footballplayersimulator.pages.dev",
]);
const schema = [
  "CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, credential TEXT UNIQUE NOT NULL)",
  "CREATE TABLE IF NOT EXISTS sessions (digest TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE, expires INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS expiry ON sessions(expires)",
  "CREATE TABLE IF NOT EXISTS backups (owner TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE, slot INTEGER NOT NULL, rev INTEGER NOT NULL, label TEXT, stamp INTEGER, data BLOB, prior BLOB, oldLabel TEXT, PRIMARY KEY(owner,slot))",
  "CREATE TABLE IF NOT EXISTS limits (id TEXT PRIMARY KEY, bucket INTEGER, hits INTEGER)",
];
const initialized = new WeakSet();
const token = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(24)), (v) =>
    v.toString(16).padStart(2, "0"),
  ).join("");
async function digest(v) {
  const bytes = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(v),
  );
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}
const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
  "Cross-Origin-Resource-Policy": "same-origin",
};
const reply = (body, status = 200, cookie) =>
  Response.json(body, {
    status,
    headers: cookie
      ? {
          ...headers,
          "Set-Cookie":
            "__Host-xi=" +
            cookie +
            "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" +
            (cookie ? 86400 : 0),
        }
      : headers,
  });
const fail = (status) => reply({ error: status }, status);
async function read(request, max) {
  if (Number(request.headers.get("Content-Length")) > max) return;
  const stream = request.body?.getReader();
  if (!stream) return;
  const chunks = [];
  let n = 0;
  while (true) {
    const { done, value } = await stream.read();
    if (done) break;
    n += value.length;
    if (n > max) {
      await stream.cancel();
      return;
    }
    chunks.push(value);
  }
  return new Blob(chunks).arrayBuffer();
}
export async function onRequest({ request, env }) {
  const url = new URL(request.url),
    db = env.CAREERS_TEST;
  if (!allowed.has(url.hostname) || url.protocol !== "https:" || !db)
    return fail(503);
  if (
    request.method !== "POST" ||
    request.headers.get("Origin") !== url.origin ||
    request.headers.get("X-First-XI") !== "1"
  )
    return fail(403);
  try {
    const op = url.searchParams.get("op"),
      now = Date.now();
    const sql = (q, ...args) =>
      args.length ? db.prepare(q).bind(...args) : db.prepare(q);
    if (!initialized.has(db)) {
      await db.batch(schema.map((q) => sql(q)));
      initialized.add(db);
    }
    const cookie = request.headers
      .get("Cookie")
      ?.match(/(?:^|;\s*)__Host-xi=([a-f0-9]{48})(?:;|$)/)?.[1];
    const sid = cookie ? await digest("session:" + cookie) : null;
    if (op === "logout") {
      if (sid) await sql("DELETE FROM sessions WHERE digest=?", sid).run();
      return reply({}, 200, "");
    }
    if (op === "register" || op === "login") {
      const bucket = Math.floor(now / 600000);
      const id = await digest(
        bucket + ":" + (request.headers.get("CF-Connecting-IP") || "local"),
      );
      const limit = await sql(
        "INSERT INTO limits VALUES(?,?,1) ON CONFLICT(id) DO UPDATE SET hits=hits+1 RETURNING hits",
        id,
        bucket,
      ).first();
      if (limit.hits > 30) return fail(429);
      const key =
        op === "register"
          ? token()
          : new TextDecoder().decode(await read(request, 128));
      if (!/^[a-f0-9]{48}$/.test(key)) return fail(401);
      const credential = await digest("key:" + key);
      const owner =
        op === "register"
          ? crypto.randomUUID()
          : (
              await sql(
                "SELECT id FROM players WHERE credential=?",
                credential,
              ).first()
            )?.id;
      if (!owner) return fail(401);
      const secret = token();
      await db.batch([
        ...(op === "register"
          ? [sql("INSERT INTO players VALUES(?,?)", owner, credential)]
          : []),
        sql("DELETE FROM sessions WHERE expires<=?", now),
        sql("DELETE FROM limits WHERE bucket<?", bucket - 1),
        sql(
          "INSERT INTO sessions VALUES(?,?,?)",
          await digest("session:" + secret),
          owner,
          now + 86400000,
        ),
      ]);
      return reply(
        { owner, key: op === "register" ? key : undefined },
        200,
        secret,
      );
    }
    const owner =
      sid &&
      (
        await sql(
          "SELECT owner FROM sessions WHERE digest=? AND expires>?",
          sid,
          now,
        ).first()
      )?.owner;
    if (op === "list") {
      if (!owner) return reply({});
      const rows = await sql(
        "SELECT slot,rev,label,stamp,oldLabel FROM backups WHERE owner=? ORDER BY slot",
        owner,
      ).all();
      return reply({ owner, slots: rows.results });
    }
    if (!owner) return fail(401);
    if (request.headers.get("X-Player") !== owner) return fail(409);
    const slot = Number(url.searchParams.get("slot")),
      rev = Number(url.searchParams.get("rev"));
    if (![1, 2, 3].includes(slot) || !Number.isSafeInteger(rev) || rev < 0)
      return fail(400);
    if (op === "load" || op === "previous") {
      const row = await sql(
        "SELECT " +
          (op === "load" ? "data" : "prior") +
          " AS payload FROM backups WHERE owner=? AND slot=? AND rev=?",
        owner,
        slot,
        rev,
      ).first();
      if (!row?.payload) return fail(409);
      return new Response(new Uint8Array(row.payload), {
        headers: { ...headers, "Content-Type": "application/octet-stream" },
      });
    }
    if (op !== "save") return fail(400);
    const label = decodeURIComponent(request.headers.get("X-Label") || "");
    if (!label || label.length > 160) return fail(400);
    const data = await read(request, 950000);
    if (!data) return fail(413);
    const magic = new Uint8Array(data);
    if (
      magic[0] !== 31 ||
      magic[1] !== 139 ||
      magic[2] !== 8 ||
      magic.length < 20
    )
      return fail(400);
    const result =
      rev === 0
        ? await sql(
            "INSERT OR IGNORE INTO backups(owner,slot,rev,label,stamp,data) VALUES(?,?,1,?,?,?)",
            owner,
            slot,
            label,
            now,
            data,
          ).run()
        : await sql(
            "UPDATE backups SET prior=data,oldLabel=label,data=?,label=?,stamp=?,rev=rev+1 WHERE owner=? AND slot=? AND rev=?",
            data,
            label,
            now,
            owner,
            slot,
            rev,
          ).run();
    return result.meta.changes === 1 ? reply({ rev: rev + 1 }) : fail(409);
  } catch {
    return fail(503);
  }
}
