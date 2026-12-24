export const engagementSchema = [
  "CREATE TABLE IF NOT EXISTS play_days (visitor TEXT, day INTEGER, first_day INTEGER, guest_start INTEGER, converted INTEGER, mobile INTEGER, wide INTEGER, sessions INTEGER, seconds INTEGER, setups INTEGER, cancelled INTEGER, created INTEGER, matches INTEGER, simulated INTEGER, PRIMARY KEY(visitor,day))",
  "CREATE INDEX IF NOT EXISTS play_window ON play_days(day,visitor)",
  "CREATE TABLE IF NOT EXISTS play_choices(day INTEGER, category TEXT, item TEXT, n INTEGER, PRIMARY KEY(day,category,item))",
];
const modes = [
  "Academy",
  "Breakthrough",
  "Prime time",
  "Late bloomer",
  "Last dance",
];
const positions = "GK RB LB CB DM CM AM RW LW ST".split(" ");
const events = ["open", "active", "setup", "cancel", "create", "match", "sim"];
const dayMs = 86400000;
export async function collect({
  request,
  read,
  sql,
  db,
  fail,
  reply,
  digest,
  now,
}) {
  let e;
  try {
    e = JSON.parse(new TextDecoder().decode(await read(request, 512)));
  } catch {
    return fail(400);
  }
  if (!e || typeof e !== "object") return fail(400);
  const { consent, id, kind, guest, mobile, seconds, mode, nation, position } =
    e;
  const create = kind === "create";
  if (
    consent !== true ||
    typeof id !== "string" ||
    !/^([0-9a-f]{8})-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(
      id,
    ) ||
    typeof guest !== "boolean" ||
    typeof mobile !== "boolean" ||
    !events.includes(kind) ||
    !Number.isInteger(seconds) ||
    seconds < 0 ||
    seconds > 65 ||
    (kind !== "active" && seconds !== 0) ||
    Object.keys(e).length !== (create ? 9 : 6) ||
    (create &&
      (!modes.includes(mode) ||
        !positions.includes(position) ||
        !Number.isInteger(nation) ||
        nation < 0 ||
        nation >= 254))
  )
    return fail(400);
  const bucket = Math.floor(now / 600000),
    day = Math.floor(now / dayMs);
  const key = await digest(
    "play:" +
      bucket +
      ":" +
      (request.headers.get("CF-Connecting-IP") || "local"),
  );
  const rate = await sql(
    "INSERT INTO limits VALUES(?,?,1) ON CONFLICT(id) DO UPDATE SET hits=hits+1 RETURNING hits",
    key,
    bucket,
  ).first();
  if (rate.hits > 1200) return fail(429);
  const visitor = await digest("play-browser:" + id);
  const batch = [
    sql(
      `INSERT INTO play_days
SELECT ?,?,coalesce(prev.first_day,?),coalesce(prev.guest_start,?),max(coalesce(prev.converted,0),coalesce(prev.guest_start,0)*?),?,?,?,?,?,?,?,?,?
FROM (SELECT 1) LEFT JOIN (SELECT first_day,guest_start,converted FROM play_days WHERE visitor=? AND day BETWEEN ? AND ? ORDER BY day DESC LIMIT 1) prev ON 1 WHERE 1
ON CONFLICT(visitor,day) DO UPDATE SET
converted=max(converted,excluded.converted),mobile=max(mobile,excluded.mobile),wide=max(wide,excluded.wide),sessions=sessions+excluded.sessions,seconds=min(86400,seconds+excluded.seconds),setups=setups+excluded.setups,cancelled=cancelled+excluded.cancelled,created=created+excluded.created,matches=matches+excluded.matches,simulated=simulated+excluded.simulated`,
      visitor,
      day,
      day,
      +guest,
      +!guest,
      +mobile,
      +!mobile,
      +(kind === "open"),
      seconds,
      +(kind === "setup"),
      +(kind === "cancel"),
      +create,
      +["match", "sim"].includes(kind),
      +(kind === "sim"),
      visitor,
      day - 60,
      day,
    ),
  ];
  if (create)
    for (const [category, item] of [
      ["mode", mode],
      ["position", position],
      ["nation", String(nation)],
    ])
      batch.push(
        sql(
          "INSERT INTO play_choices VALUES(?,?,?,1) ON CONFLICT(day,category,item) DO UPDATE SET n=n+1",
          day,
          category,
          item,
        ),
      );
  if (rate.hits === 1)
    batch.push(
      sql("DELETE FROM play_days WHERE day<?", day - 60),
      sql("DELETE FROM play_choices WHERE day<?", day - 29),
      sql(
        "DELETE FROM limits WHERE rowid IN (SELECT rowid FROM limits WHERE bucket<? LIMIT 256)",
        bucket - 1,
      ),
    );
  await db.batch(batch);
  return reply({ ok: true });
}
export async function engagement(sql, reply, now) {
  const t = Math.floor(now / dayMs);
  const totals = await sql(
    `SELECT count(*) monthly,coalesce(sum(lastDay>=?-6),0) weekly,coalesce(sum(lastDay=?),0) daily,
sum(firstDay>=?-29) newcomers,sum(phone) mobile,sum(desktop) wide,sum(starts) sessions,sum(duration) seconds,sum(forms) setups,sum(exits) cancelled,sum(careers) created,sum(games) matches,sum(sims) simulated,sum(guests) guests,sum(guests*conversion) converted
FROM (SELECT visitor,max(day) lastDay,min(first_day) firstDay,max(mobile) phone,max(wide) desktop,sum(sessions) starts,sum(seconds) duration,sum(setups) forms,sum(cancelled) exits,sum(created) careers,sum(matches) games,sum(simulated) sims,max(guest_start)*(min(first_day)>=?-29) guests,max(converted) conversion FROM play_days WHERE day BETWEEN ? AND ? GROUP BY visitor)`,
    t,
    t,
    t,
    t,
    t - 29,
    t,
  ).first();
  const retention = (
    await sql(
      `WITH intervals(n) AS (VALUES(1),(7),(30))
SELECT n,count(a.visitor) eligible,count(b.visitor) returned FROM intervals LEFT JOIN play_days a ON a.day=a.first_day AND a.day BETWEEN ?-n-29 AND ?-n LEFT JOIN play_days b ON b.visitor=a.visitor AND b.day=a.day+n GROUP BY n ORDER BY n`,
      t - 1,
      t - 1,
    ).all()
  ).results;
  const trend = (
    await sql(
      "SELECT day,count(*) active,sum(matches) matches,sum(created) created FROM play_days WHERE day BETWEEN ? AND ? GROUP BY day ORDER BY day DESC",
      t - 29,
      t,
    ).all()
  ).results;
  const choices = (
    await sql(
      "SELECT category,item,sum(n) n FROM play_choices WHERE day BETWEEN ? AND ? GROUP BY category,item ORDER BY n DESC,item",
      t - 29,
      t,
    ).all()
  ).results;
  const stalled = await sql(
    `WITH starts AS (SELECT visitor,min(day) d FROM play_days WHERE day BETWEEN ? AND ? AND created>0 GROUP BY visitor)
SELECT count(*) eligible,count(*) FILTER (WHERE NOT EXISTS (SELECT 1 FROM play_days p WHERE p.visitor=starts.visitor AND p.day BETWEEN starts.d AND starts.d+6 AND matches>0)) inactive FROM starts`,
    t - 36,
    t - 7,
  ).first();
  return reply({ totals, retention, trend, choices, stalled, today: t });
}
