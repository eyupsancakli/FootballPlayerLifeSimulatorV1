export const playerSchema = [
  "CREATE INDEX IF NOT EXISTS session_owner ON sessions(owner,expires)",
  "CREATE TABLE IF NOT EXISTS player_actions (seq INTEGER PRIMARY KEY, ref TEXT UNIQUE NOT NULL, target TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE, actor TEXT NOT NULL, action TEXT NOT NULL, reason TEXT NOT NULL, stamp INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS player_history ON player_actions(target,seq DESC)",
];
// A suspension ends all sessions. Only a restore may follow a suspension.
const latest =
  "COALESCE((SELECT action FROM player_actions WHERE target=p.id ORDER BY seq DESC LIMIT 1),'')";
export const addSession =
  "INSERT INTO sessions(digest,owner,expires) SELECT ?,p.id,? FROM players p WHERE p.id=? AND " +
  latest +
  "!='suspend'";
const summary =
  "p.id, " +
  latest +
  "='suspend' AS suspended, (SELECT count(*) FROM sessions WHERE owner=p.id AND expires>?) AS sessions,(SELECT count(*) FROM backups INDEXED BY backup_summary WHERE owner=p.id) AS slots, (SELECT max(stamp) FROM backups INDEXED BY backup_summary WHERE owner=p.id) AS lastSave";
const log = "SELECT seq,target,actor,action,reason,stamp FROM player_actions ";
export async function players({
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
}) {
  let data;
  try {
    data = JSON.parse(new TextDecoder().decode(await read(request, 1024)));
  } catch {
    return fail(400);
  }
  if (!data || typeof data !== "object" || Array.isArray(data))
    return fail(400);
  const {
    id,
    filter = "all",
    prefix = "",
    after = "",
    action,
    reason,
    version,
  } = data;
  if (op === "directory") {
    if (
      typeof prefix !== "string" ||
      !/^[a-f0-9-]{0,36}$/.test(prefix) ||
      typeof after !== "string" ||
      !/^[a-f0-9-]{0,36}$/.test(after)
    )
      return fail(400);
    const where = new Map([
      ["all", "1"],
      ["sessions", "sessions>0"],
      ["saved", "slots>0"],
      ["empty", "slots=0"],
      ["suspended", "suspended=1"],
    ]).get(filter);
    if (!where) return fail(400);
    const rows = (
      await sql(
        "SELECT " +
          summary +
          " FROM players p WHERE p.id>? AND p.id>=? AND p.id<? AND " +
          where +
          " ORDER BY p.id LIMIT 11",
        now,
        after,
        prefix,
        prefix + "~",
      ).all()
    ).results;
    return reply({
      items: rows.slice(0, 10),
      more: rows.length > 10,
      self: owner,
    });
  }
  if (op === "activity")
    return reply({
      events: (await sql(log + "ORDER BY seq DESC LIMIT 50").all()).results,
    });
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id)) return fail(400);
  if (op === "manage") {
    if (id === owner) return fail(403);
    if (
      !["suspend", "restore", "revoke"].includes(action) ||
      ![
        "Player request",
        "Account protection",
        "Policy review",
        "Test check",
      ].includes(reason) ||
      !Number.isSafeInteger(version) ||
      version < 0
    )
      return fail(400);
    const ref = crypto.randomUUID();
    const result = await db.batch([
      sql(
        "INSERT INTO player_actions(ref,target,actor,action,reason,stamp) SELECT ?,p.id,?,?,?,? FROM players p WHERE p.id=? AND COALESCE((SELECT max(seq) FROM player_actions WHERE target=p.id),0)=? AND (" +
          latest +
          "='suspend')=? AND EXISTS(SELECT 1 FROM sessions s JOIN reviewers r ON r.sid=s.digest WHERE s.digest=? AND s.owner=? AND s.expires>? AND r.identity=?)",
        ref,
        owner,
        action,
        reason,
        now,
        id,
        version,
        action === "restore" ? 1 : 0,
        sid,
        owner,
        Date.now(),
        reviewer,
      ),
      sql(
        "DELETE FROM sessions WHERE owner=? AND EXISTS(SELECT 1 FROM player_actions WHERE ref=? AND action IN ('revoke','suspend'))",
        id,
        ref,
      ),
    ]);
    if (!result[0].meta.changes) return fail(409);
    return reply({ ok: true });
  }
  const player = await sql(
    "SELECT " + summary + " FROM players p WHERE p.id=?",
    now,
    id,
  ).first();
  if (!player) return fail(404);
  const saves = (
    await sql(
      "SELECT slot,rev,stamp,oldLabel IS NOT NULL AS previous FROM backups INDEXED BY backup_summary WHERE owner=? ORDER BY slot",
      id,
    ).all()
  ).results;
  const events = (
    await sql(log + "WHERE target=? ORDER BY seq DESC LIMIT 20", id).all()
  ).results;
  return reply({ player, saves, events, self: owner });
}
