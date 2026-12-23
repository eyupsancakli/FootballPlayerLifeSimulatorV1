import { trafficSchema, countView, statistics } from "../../server/traffic.js";
import { feedback, feedbackSchema } from "../../server/feedback.js";
import { googleSubject } from "../../server/google.js";
import { googleClientId } from "../../server/client.js";
// Test only. D1 is attached to Pages previews, never fall back to another database.
const allowed = new Set([
  "test.footballplayersimulator.com",
  "test.footballplayersimulator.pages.dev",
]);
const schema = [
  "CREATE TABLE IF NOT EXISTS redeemed (nonce TEXT PRIMARY KEY, expires INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, credential TEXT UNIQUE NOT NULL)",
  "CREATE TABLE IF NOT EXISTS sessions (digest TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE, expires INTEGER NOT NULL)",
  ...feedbackSchema,
  trafficSchema,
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
  "X-Robots-Tag": "noindex, nofollow",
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
    if (op === "view")
      return await countView({
        request,
        read,
        fail,
        reply,
        sql,
        digest,
        now,
        db,
      });
    const cookie = request.headers
      .get("Cookie")
      ?.match(/(?:^|;\s*)__Host-xi=([a-f0-9]{48})(?:;|$)/)?.[1];
    const sid = cookie ? await digest("session:" + cookie) : null;
    if (op === "logout") {
      if (sid) await sql("DELETE FROM sessions WHERE digest=?", sid).run();
      return reply({}, 200, "");
    }
    const reviewer = env.FPS_REVIEWER_HASH || "";
    const clientId = env.GOOGLE_CLIENT_ID || googleClientId;
    if (op === "login" || op === "register") return fail(401);
    if (op === "google") {
      if (!clientId) return fail(503);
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
      const nonce = request.headers
        .get("Cookie")
        ?.match(/(?:^|;\s*)__Host-fps-nonce=([a-f0-9]{48})(?:;|$)/)?.[1];
      const raw = await read(request, 8192);
      const profile =
        raw &&
        (await googleSubject(new TextDecoder().decode(raw), clientId, nonce));
      if (!profile) return fail(401);
      const { sub, email } = profile;
      const isReviewer = !!email && (await digest(email)) === reviewer;
      const used = await sql(
        "INSERT OR IGNORE INTO redeemed VALUES (?,?)",
        nonce,
        now + 900000,
      ).run();
      if (!used.meta.changes) return fail(401);
      const credential = "google:" + (await digest(sub));
      await sql(
        "INSERT OR IGNORE INTO players(id,credential) VALUES(?,?)",
        crypto.randomUUID(),
        credential,
      ).run();
      const { id: owner } = await sql(
        "SELECT id FROM players WHERE credential=?",
        credential,
      ).first();
      const secret = token(),
        expires = now + 86400000;
      await db.batch([
        sql("DELETE FROM redeemed WHERE expires<=?", now),
        sql("DELETE FROM sessions WHERE expires<=?", now),
        sql("DELETE FROM limits WHERE bucket<?", bucket - 1),
        ...(sid ? [sql("DELETE FROM sessions WHERE digest=?", sid)] : []),
        sql(
          "INSERT INTO sessions VALUES(?,?,?)",
          await digest("session:" + secret),
          owner,
          expires,
        ),
        ...(isReviewer
          ? [
              sql(
                "INSERT INTO reviewers VALUES(?,?)",
                await digest("session:" + secret),
                reviewer,
              ),
            ]
          : []),
      ]);
      return reply({ owner, expires }, 200, secret);
    }
    const session = sid
      ? await sql(
          "SELECT owner,expires FROM sessions JOIN players ON players.id=sessions.owner WHERE digest=? AND expires>? AND credential LIKE 'google:%'",
          sid,
          now,
        ).first()
      : null;
    const owner = session?.owner;
    if (
      ["traffic", "reviewer", "report", "reports", "ticket", "review"].includes(
        op,
      )
    ) {
      const admin =
        op !== "report" &&
        owner &&
        reviewer &&
        (await sql(
          "SELECT 1 FROM reviewers WHERE sid=? AND identity=?",
          sid,
          reviewer,
        ).first());
      if (op === "reviewer") return reply({ admin: !!admin });
      if (op !== "report" && !admin) return fail(403);
      if (op === "traffic") return await statistics(sql, reply, now);
      return await feedback({
        op,
        sql,
        read,
        reply,
        fail,
        request,
        now,
        digest,
        admin,
        owner,
      });
    }
    if (op === "session") {
      if (owner) return reply({ owner, expires: session.expires });
      if (!clientId) return reply({ configured: false });
      const nonce = token();
      return Response.json(
        { clientId, nonce },
        {
          headers: {
            ...headers,
            "Set-Cookie":
              "__Host-fps-nonce=" +
              nonce +
              "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=600",
          },
        },
      );
    }
    if (!owner) return fail(401);
    if (request.headers.get("X-Player") !== owner) return fail(409);
    if (op === "import") {
      const key = new TextDecoder().decode(await read(request, 128));
      if (!/^[a-f0-9]{48}$/.test(key)) return fail(400);
      const old = await sql(
        "SELECT id FROM players WHERE credential=?",
        await digest("key:" + key),
      ).first();
      if (!old) return fail(404);
      const result = await sql(
        "INSERT INTO backups(owner,slot,rev,label,stamp,data,prior,oldLabel) SELECT ?,slot,rev,label,stamp,data,prior,oldLabel FROM backups WHERE owner=? AND NOT EXISTS (SELECT 1 FROM backups WHERE owner=?)",
        owner,
        old.id,
        owner,
      ).run();
      return result.meta.changes
        ? reply({ imported: result.meta.changes })
        : fail(409);
    }
    if (op === "list") {
      const rows = await sql(
        "SELECT slot,rev,label,stamp,oldLabel FROM backups WHERE owner=? ORDER BY slot",
        owner,
      ).all();
      return reply({ owner, slots: rows.results });
    }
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
