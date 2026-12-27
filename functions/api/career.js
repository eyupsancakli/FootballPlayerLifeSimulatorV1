import {growthSchema} from "../../server/growth.js";
import {board, boardSchema} from "../../server/board.js";
import {
  engagementSchema,
  collect,
  engagement,
} from "../../server/engagement.js";
import { players, playerSchema, addSession } from "../../server/players.js";
import { validateBackup } from "../../server/backup.js";
import { trafficSchema, countView, statistics } from "../../server/traffic.js";
import { feedback, feedbackSchema } from "../../server/feedback.js";
import { googleSubject } from "../../server/google.js";
import { deployment, paused, overview } from "../../server/environment.js";
import { betaSchema, gate, inviteKey, administer } from "../../server/beta.js";
const schema = [
  "CREATE TABLE IF NOT EXISTS club_identity (id INTEGER PRIMARY KEY, payload TEXT NOT NULL, previous TEXT)",
  "CREATE TABLE IF NOT EXISTS redeemed (nonce TEXT PRIMARY KEY, expires INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS players (id TEXT PRIMARY KEY, credential TEXT UNIQUE NOT NULL)",
  "CREATE TABLE IF NOT EXISTS sessions (digest TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE, expires INTEGER NOT NULL)",
  ...feedbackSchema,
  ...playerSchema,
  trafficSchema,
  ...growthSchema,
  ...engagementSchema,
  "CREATE INDEX IF NOT EXISTS expiry ON sessions(expires)",
  "CREATE TABLE IF NOT EXISTS backups (owner TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE, slot INTEGER NOT NULL, rev INTEGER NOT NULL, label TEXT, stamp INTEGER, data BLOB, prior BLOB, oldLabel TEXT, PRIMARY KEY(owner,slot))",
  "CREATE TABLE IF NOT EXISTS limits (id TEXT PRIMARY KEY, bucket INTEGER, hits INTEGER)",
  "CREATE INDEX IF NOT EXISTS limits_bucket ON limits(bucket)",
  "CREATE INDEX IF NOT EXISTS redeemed_expiry ON redeemed(expires)",
  "CREATE INDEX IF NOT EXISTS backup_summary ON backups(owner,slot,rev,label,stamp,oldLabel)",
  "CREATE INDEX IF NOT EXISTS ticket_status ON tickets(status)",
];
const initialized = new WeakMap();
const operations = new Set([
  "board",
  "identities",
  "editIdentity",
  "session",
  "google",
  "logout",
  "playEvent",
  "view",
  "engagement",
  "traffic",
  "directory",
  "player",
  "activity",
  "manage",
  "operations",
  "beta",
  "reviewer",
  "report",
  "reports",
  "ticket",
  "review",
  "import",
  "save",
  "load",
  "list",
  "previous",
  "register",
  "login",
]);
const listSlots =
  "SELECT slot,rev,label,stamp,oldLabel FROM backups INDEXED BY backup_summary WHERE owner=?";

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
export async function onRequest(context) {
  const started = Date.now();
  const action = new URL(context.request.url).searchParams.get("op");
  const op = operations.has(action) ? action : "unknown";
  const result = await handle(context);
  const elapsedMs = Date.now() - started;
  // Deliberately omit URL, request bodies, account identifiers and exception text.
  if (
    result.status >= 500 ||
    elapsedMs >= 1500 ||
    (op === "save" && result.status === 422)
  ) {
    const event = {
      event: "fps27.career",
      op,
      status: result.status,
      elapsedMs,
    };
    if (result.status >= 500) console.error(event);
    else console.warn(event);
  }
  return result;
}
function challenge(clientId) {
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
async function handle({ request, env }) {
  const url = new URL(request.url),
    config = deployment(url, env);
  if (!config) return fail(503);
  const { db, clientId, reviewer } = config;
  if (
    request.method !== "POST" ||
    request.headers.get("Origin") !== url.origin ||
    request.headers.get("X-First-XI") !== "1"
  )
    return fail(403);
  try {
    const op = url.searchParams.get("op"),
      now = Date.now();
    if (!operations.has(op) || url.searchParams.getAll("op").length !== 1)
      return fail(400);
    if (paused(config, op)) {
      return Response.json(
        { error: 503, paused: true },
        { status: 503, headers: { ...headers, "Retry-After": "120" } },
      );
    }
    const cookie =
      op === "playEvent"
        ? undefined
        : request.headers
            .get("Cookie")
            ?.match(/(?:^|;\s*)__Host-xi=([a-f0-9]{48})(?:;|$)/)?.[1];
    const sid = cookie ? await digest("session:" + cookie) : null;
    if (!sid && op === "session") return challenge(clientId);
    if (!sid && op === "logout") return reply({}, 200, "");
    if (!sid && op === "reviewer") return reply({ admin: false });
    if (!sid && ["list", "load", "previous", "import", "save"].includes(op))
      return fail(401);
    if (op === "login" || op === "register") return fail(401);
    const sql = (q, ...args) =>
      args.length ? db.prepare(q).bind(...args) : db.prepare(q);
    if (initialized.get(db) !== config.stage) {
      // Production requires an explicit identity marker. Never claim an existing database there.
      if (config.stage === "test") {
        await db.batch([
          sql(
            "CREATE TABLE IF NOT EXISTS fps_environment (singleton INTEGER PRIMARY KEY CHECK(singleton=1), stage TEXT NOT NULL)",
          ),
          sql("INSERT OR IGNORE INTO fps_environment VALUES (1,'test')"),
        ]);
      }
      const identity = await sql(
        "SELECT stage FROM fps_environment WHERE singleton=1",
      ).first();
      if (identity?.stage !== config.stage) return fail(503);
      await db.batch((config.stage === "test" ? [...schema,...betaSchema,...boardSchema] : [...schema,...boardSchema]).map((q) => sql(q)));
      initialized.set(db, config.stage);
    }
    if (op === "identities") {
      const rows = (await sql("SELECT id,payload FROM club_identity").all())
        .results;
      return reply({
        items: Object.fromEntries(
          rows.map((x) => [x.id, JSON.parse(x.payload)]),
        ),
      });
    }
    if (op === "playEvent")
      return await collect({
        request,
        read,
        sql,
        db,
        fail,
        reply,
        digest,
        now,
      });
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
    if (op === "logout") {
      if (sid) await sql("DELETE FROM sessions WHERE digest=?", sid).run();
      return reply({}, 200, "");
    }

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
      const gated = config.stage === "test" && !isReviewer;
      await sql(
        "INSERT OR IGNORE INTO players(id,credential) SELECT ?,?" +
        (gated ? " WHERE "+gate+"=0 OR EXISTS(SELECT 1 FROM beta_invites WHERE recipient=? AND expires>?)" : ""),
        crypto.randomUUID(),credential,
        ...(gated ? [await inviteKey(email,digest), Date.now()] : []),
      ).run();
      const account = await sql(
        "SELECT id FROM players WHERE credential=?",
        credential,
      ).first();
      if (!account) return fail(403);
      const owner=account.id;
      const secret = token(),
        sessionDigest = await digest("session:" + secret),
        expires = now + 86400000;
      const issued = await db.batch([
        sql(
          "DELETE FROM redeemed WHERE rowid IN (SELECT rowid FROM redeemed WHERE expires<=? LIMIT 256)",
          now,
        ),
        sql(
          "DELETE FROM sessions WHERE rowid IN (SELECT rowid FROM sessions WHERE expires<=? LIMIT 256)",
          now,
        ),
        sql(
          "DELETE FROM limits WHERE rowid IN (SELECT rowid FROM limits WHERE bucket<? LIMIT 256)",
          bucket - 1,
        ),
        ...(sid ? [sql("DELETE FROM sessions WHERE digest=?", sid)] : []),
        sql(addSession, sessionDigest, expires, owner),
        ...(isReviewer
          ? [sql("INSERT INTO reviewers VALUES(?,?)", sessionDigest, reviewer)]
          : []),
      ]);
      if (!issued[issued.length - (isReviewer ? 2 : 1)].meta.changes)
        return fail(423);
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
    if (op === "board") return await board({request,owner,sid,reviewer,read,sql,reply,fail,now,digest,db,env,config});
    if (
      [
        "editIdentity",
        "directory",
        "player",
        "activity",
        "manage",
        "beta",
        "operations",
        "engagement",
        "traffic",
        "reviewer",
        "report",
        "reports",
        "ticket",
        "review",
      ].includes(op)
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
      if (op === "beta") {
        if(config.stage !== "test") return fail(403);
        return await administer({request,read,sql,reply,fail,now,digest,sid,reviewer});
      }
      if (op === "editIdentity") {
        if (config.stage !== "test") return fail(403);
        const { id, name, safe_name, colors, pattern, shape, action } =
          JSON.parse(new TextDecoder().decode(await read(request, 2048)));
        if (!Number.isInteger(id) || id < 1 || id > 736) return fail(400);
        if (action === "reset")
          await sql("DELETE FROM club_identity WHERE id=?", id).run();
        else if (action === "restore")
          await sql(
            "UPDATE club_identity SET payload=previous,previous=payload WHERE id=? AND previous IS NOT NULL",
            id,
          ).run();
        else {
          if (
            ![name, safe_name].every(
              (t) =>
                typeof t === "string" &&
                /^[\p{L}\p{M}\d .&'’()-]{2,50}$/u.test(t) &&
                t.trim() === t,
            ) ||
            !Array.isArray(colors) ||
            colors.length < 2 ||
            colors.length > 3 ||
            !colors.every(
              (x) => typeof x === "string" && /^#[a-f0-9]{6}$/i.test(x),
            ) ||
            !Number.isInteger(shape) ||
            shape < 0 ||
            shape > 6 ||
            !"edge stripes plain band halves hoops sash quarters cross centre diagonal chevron"
              .split(" ")
              .includes(pattern)
          )
            return fail(400);
          await sql(
            "INSERT INTO club_identity (id,payload) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET previous=club_identity.payload,payload=excluded.payload",
            id,
            JSON.stringify({ name, safe_name, colors, pattern, shape }),
          ).run();
        }
        return reply({ ok: true });
      }
      if (["directory", "player", "activity", "manage"].includes(op))
        return await players({
          op,
          sql,
          read,
          reply,
          fail,
          request,
          now,
          owner,
          db,
          sid,
          reviewer,
        });
      if (op === "operations") return await overview(config, sql, reply, now);
      if (op === "engagement") return await engagement(sql, reply, now);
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
      return challenge(clientId);
    }
    if (!owner) return fail(401);
    if (request.headers.get("X-Player") !== owner) return fail(409);
    if (op === "import" || op === "save") {
      const bucket = Math.floor(now / 600000);
      const key = await digest(op + ":" + bucket + ":" + owner);
      const limit = await sql(
        "INSERT INTO limits VALUES(?,?,1) ON CONFLICT(id) DO UPDATE SET hits=hits+1 RETURNING hits",
        key,
        bucket,
      ).first();
      if (limit.hits > (op === "import" ? 8 : 60)) return fail(429);
    }
    // Recheck session validity in each backup read and write.
    const active =
      " EXISTS (SELECT 1 FROM sessions WHERE digest=? AND owner=? AND expires>?)";
    if (op === "import") {
      const key = new TextDecoder().decode(await read(request, 128));
      if (!/^[a-f0-9]{48}$/.test(key)) return fail(400);
      const old = await sql(
        "SELECT id FROM players WHERE credential=?",
        await digest("key:" + key),
      ).first();
      if (!old) return fail(404);
      const result = await sql(
        "INSERT INTO backups(owner,slot,rev,label,stamp,data,prior,oldLabel) SELECT ?,slot,rev,label,stamp,data,prior,oldLabel FROM backups WHERE owner=? AND NOT EXISTS (SELECT 1 FROM backups WHERE owner=?) AND" +
          active,
        owner,
        old.id,
        owner,
        sid,
        owner,
        Date.now(),
      ).run();
      return result.meta.changes
        ? reply({ imported: result.meta.changes })
        : fail(409);
    }
    if (op === "list") {
      const rows = await sql(listSlots + " AND" + active + " ORDER BY slot", owner, sid, owner, Date.now()).all();
      return reply({ owner, expires: session.expires, slots: rows.results });
    }
    const slots = url.searchParams.getAll("slot"),
      revisions = url.searchParams.getAll("rev");
    if (
      slots.length !== 1 ||
      revisions.length !== 1 ||
      !/^[123]$/.test(slots[0]) ||
      !/^(0|[1-9][0-9]{0,15})$/.test(revisions[0])
    )
      return fail(400);
    const slot = Number(slots[0]),
      rev = Number(revisions[0]);
    if (!Number.isSafeInteger(rev) || rev === Number.MAX_SAFE_INTEGER)
      return fail(400);
    if (op === "load" || op === "previous") {
      const row = await sql(
        "SELECT " +
          (op === "load" ? "data" : "prior") +
          " AS payload FROM backups WHERE owner=? AND slot=? AND rev=? AND" + active,
        owner,
        slot,
        rev,
        sid,
        owner,
        Date.now(),
      ).first();
      if (!row?.payload) return fail(409);
      return new Response(new Uint8Array(row.payload), {
        headers: { ...headers, "Content-Type": "application/octet-stream" },
      });
    }
    if (op !== "save") return fail(400);
    let label;
    try {
      label = decodeURIComponent(request.headers.get("X-Label") || "").trim();
    } catch {
      return fail(400);
    }
    if (!label || label.length > 160 || /[\u0000-\u001f\u007f]/.test(label))
      return fail(400);
    const data = await read(request, 950000);
    if (!data) return fail(413);
    const invalid = await validateBackup(data);
    if (invalid) return fail(invalid);
    const result =
      rev === 0
        ? await sql(
            "INSERT OR IGNORE INTO backups(owner,slot,rev,label,stamp,data) SELECT ?,?,1,?,?,? WHERE" +
              active,
            owner,
            slot,
            label,
            now,
            data,
            sid,
            owner,
            Date.now(),
          ).run()
        : await sql(
            "UPDATE backups SET prior=data,oldLabel=label,data=?,label=?,stamp=?,rev=rev+1 WHERE owner=? AND slot=? AND rev=? AND" +
              active,
            data,
            label,
            now,
            owner,
            slot,
            rev,
            sid,
            owner,
            Date.now(),
          ).run();
    return result.meta.changes === 1 ? reply({ rev: rev + 1, stamp: now }) : fail(409);
  } catch {
    return fail(503);
  }
}
