const account = "TEXT REFERENCES players(id) ON DELETE CASCADE";
export const boardSchema = [
  "CREATE TABLE IF NOT EXISTS board_rank_opt(owner "+account+" PRIMARY KEY)",
  "CREATE TABLE IF NOT EXISTS board_names(owner " +
    account +
    " PRIMARY KEY, nickname TEXT UNIQUE, folded TEXT UNIQUE, visible INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS board_live(k TEXT PRIMARY KEY,owner " +
    account +
    ",until INTEGER NOT NULL,alias TEXT,nation INTEGER,age INTEGER,club INTEGER,season INTEGER,playing INTEGER)",
  "CREATE INDEX IF NOT EXISTS board_expiry ON board_live(until)",
  "CREATE TABLE IF NOT EXISTS board_days(day TEXT PRIMARY KEY,peak INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS board_starts(id TEXT PRIMARY KEY,day TEXT NOT NULL)",
  "CREATE INDEX IF NOT EXISTS board_dates ON board_starts(day)",
  "CREATE TABLE IF NOT EXISTS board_seasons(owner " +
    account +
    ",career TEXT,season INTEGER,stamp INTEGER,goals INTEGER,assists INTEGER,matches INTEGER,rating REAL,trophies INTEGER,caps INTEGER,overall INTEGER,age INTEGER,club INTEGER,version TEXT,PRIMARY KEY(owner,career,season))",
  "CREATE INDEX IF NOT EXISTS board_rate ON board_seasons(owner,stamp)",
];
const calendar = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Dublin",
});
const int = (x, a, b) => Number.isInteger(x) && x >= a && x <= b;
const uuid = (x) =>
  typeof x === "string" &&
  /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(x);
function valid(x) {
  return (
    int(x.club, -10, 736) &&
    x.club !== 0 &&
    int(x.season, 2026, 2060) &&
    int(x.age, 16, 50) &&
    int(x.age - x.season + 2026, 16, 35)
  );
}
function clean(name) {
  const key = name
    .normalize("NFKD")
    .replace(/\p{M}|_/gu, "")
    .toLowerCase()
    .replace(
      /[0134578]/g,
      (x) => ({ 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", 8: "b" })[x],
    )
    .replace(/(.)\1+/gu, "$1");
  return (
    /^[\p{L}\p{N}_]{3,16}$/u.test(name) &&
    /\p{L}/u.test(name) &&
    !/(^guest|^admin|^moderator|htp|wdot|dotcom|gmail|fuck|motherfucker|bastard|whore|slut|twat|wanker|cock|arsehole|arse$|anal$|sex$|nazi|fuk|shit|cunt|bitch|dick|pussy|pusy|porn|as(hole|holes)|nig(a|er)|fagot|orospu|siker|amk|puta|mierda|merde|scheise|fotze|vafanculo|caralho|kurwa|хуй)/u.test(
      key,
    ) &&
    !/^www/i.test(name)
  );
}
export async function board({
  request,
  owner,
  sid,
  reviewer,
  read,
  sql,
  reply,
  fail,
  now,
  digest,
  db,
  env,
  config,
}) {
  if (!["production","test"].includes(config.stage)) return fail(404);
  let x;
  try {
    x = JSON.parse(new TextDecoder().decode(await read(request, 1024)));
  } catch {
    return fail(400);
  }
  if (!x || typeof x !== "object") return fail(400);
  const day = calendar.format(now),
    today = Date.parse(day),
    date = (i) => new Date(today - i * 86400000).toISOString().slice(0, 10),
    oldest = date(29);
  const active = "until>?";
  if (x.action === "stats" || x.action === "tools") {
    if (
      !owner ||
      !reviewer ||
      !sid ||
      !(await sql(
        "SELECT 1 FROM reviewers WHERE sid=? AND identity=?",
        sid,
        reviewer,
      ).first())
    )
      return fail(403);
    if(x.action==="tools"){
      const cf="https://dash.cloudflare.com/c408237cb12d9775a193c4f85bb47c8e"
      const project=cf+"/pages/view/footballplayersimulator"
      const git="https://github.com/eyupsancakli/FootballPlayerLifeSimulatorV1"
      return reply({
        "Cloudflare":[["Deployments",project],["TEST settings",project+"/settings/preview"],["Production settings",project+"/settings/production"],["D1 databases",cf+"/workers/d1"]],
        "Google":[["Sign-in credentials","https://console.cloud.google.com/apis/credentials"],["Search Console","https://search.google.com/search-console"]],
        "GitHub":[["TEST branch",git+"/tree/test"],["Production branch",git+"/tree/main"],["Compare changes",git+"/compare/main...test"]]
      })
    }
    const counts = await sql(
      "SELECT count(*) online,count(owner) signed FROM board_live WHERE " +
        active,
      now,
    ).first();
    const rows = (
      await sql("SELECT day,peak FROM board_days WHERE day>=?", oldest).all()
    ).results;
    const starts = (
      await sql(
        "SELECT day,count(*) n FROM board_starts WHERE day>=? GROUP BY day",
        oldest,
      ).all()
    ).results;
    return reply({
      ...counts,
      guests: counts.online - counts.signed,
      days: Array.from({ length: 30 }, (_, i) => ({
        day: date(i),
        peak: Math.max(
          i ? 0 : counts.online,
          rows.find((r) => r.day === date(i))?.peak || 0,
        ),
        starts: starts.find((r) => r.day === date(i))?.n || 0,
      })),
    });
  }
  if (x.action === "leaders") {
    const k=x.metric;
    if(!["goals","matches","assists","trophies"].includes(k))return fail(400);
    const data=await sql(`WITH scores AS (
      SELECT s.season,n.nickname,max(s.${k}) score
      FROM board_rank_opt o JOIN board_names n ON n.owner=o.owner JOIN board_seasons s ON s.owner=o.owner
      WHERE n.nickname IS NOT NULL AND s.matches>0 AND s.season BETWEEN 2026 AND 2060
      GROUP BY s.season,s.owner,n.nickname
    ), ranked AS (
      SELECT *,max(score) OVER(PARTITION BY season) AS best FROM scores WHERE score>0
    ) SELECT season,min(nickname) nickname,score,count(*) ties FROM ranked WHERE score=best
      GROUP BY season,score ORDER BY season DESC LIMIT 35`).all();
    return reply({rows:data.results});
  }
  if (x.action === "ranks") {
    const metrics = ["goals","assists","trophies","matches"];
    if(!metrics.includes(x.metric)|| (x.season!==undefined&&!int(x.season,2026,2060)))return fail(400);
    const year=x.season??0;
    // Aggregate per career, then allow one best entry per consenting account.
    const rows=await sql(`WITH totals AS (
      SELECT s.owner,s.career,n.nickname,sum(s.goals) goals,sum(s.assists) assists,
        sum(s.matches) matches,sum(s.trophies) trophies,count(*) seasons
      FROM board_rank_opt o JOIN board_names n ON o.owner=n.owner
      JOIN board_seasons s ON s.owner=o.owner
      WHERE n.nickname IS NOT NULL AND s.matches>0 AND (?=0 OR s.season=?) GROUP BY s.owner,s.career
    ), best AS (
      SELECT *,row_number() OVER(PARTITION BY owner ORDER BY ${x.metric} DESC,matches DESC,career) pos FROM totals
    ) SELECT nickname,goals,assists,matches,trophies,seasons,
      rank() OVER(ORDER BY ${x.metric} DESC) place
      FROM best WHERE pos=1 AND ${x.metric}>0 ORDER BY place,nickname LIMIT 50`,year,year).all();
    return reply({rows:rows.results});
  }
  if (x.action === "list") {
    const monday = date((new Date(today).getUTCDay() + 6) % 7);
    const min = Number(config.stage==="production" ? env.FPS_PRODUCTION_BOARD_MIN : env.FPS_TEST_BOARD_MIN);
    const totals = await sql(
      "SELECT (SELECT count(*) FROM board_live WHERE until>?) online,count(*) week,count(CASE WHEN day=? THEN 1 END) today FROM board_starts WHERE day>=?",
      now,
      day,
      monday,
    ).first();
    if (totals.online < (int(min, 1, 1000000) ? min : 20))
      return reply({ week: totals.week });
    const rows = await sql(
      "SELECT coalesce(n.nickname,l.alias) nickname,l.nation,l.age,l.club,l.season,l.playing FROM board_live l LEFT JOIN board_names n ON n.owner=l.owner WHERE l.until>? AND (n.visible=1 OR (l.owner IS NULL AND l.alias IS NOT NULL)) ORDER BY l.until DESC LIMIT 50",
      now,
    ).all();
    return reply({ ...totals, players: rows.results });
  }
  if (config.mode === "read-only") return fail(503);
  const guest = x.owner === "guest";
  if (!guest && (!owner || x.owner !== owner)) return fail(401);
  if(x.action==="rankConsent"){
    if(guest)return fail(401);
    if(typeof x.enabled!=="boolean")return fail(400);
    if(x.enabled){
      const result=await sql("INSERT OR REPLACE INTO board_rank_opt SELECT owner FROM board_names WHERE owner=? AND nickname IS NOT NULL",owner).run();
      if(!result.meta.changes)return fail(400);
    }else await sql("DELETE FROM board_rank_opt WHERE owner=?",owner).run();
    return reply({enabled:x.enabled});
  }
  if (x.action === "profile" || x.action === "save") {
    if (guest) return fail(401);
    if (x.action === "save") {
      const name =
        typeof x.nickname === "string"
          ? x.nickname.trim().normalize("NFKC")
          : "";
      if (
        typeof x.visible !== "boolean" ||
        (!name && x.visible) ||
        (name && !clean(name))
      )
        return fail(400);
      const result = await sql(
        "INSERT OR IGNORE INTO board_names VALUES(?,?,?,?) ON CONFLICT(owner) DO UPDATE SET nickname=excluded.nickname,folded=excluded.folded,visible=excluded.visible WHERE NOT EXISTS(SELECT 1 FROM board_names WHERE folded=? AND owner<>?)",
        owner,
        name || null,
        name.toLowerCase() || null,
        +x.visible,
        name.toLowerCase(),
        owner,
      ).run();
      if (!result.meta.changes) return fail(409);
      if(!name)await sql("DELETE FROM board_rank_opt WHERE owner=?",owner).run();
    }
    return reply(
      (await sql(
        "SELECT nickname,visible,EXISTS(SELECT 1 FROM board_rank_opt WHERE owner=board_names.owner) ranked FROM board_names WHERE owner=?",
        owner,
      ).first()) || { visible: 0 },
    );
  }
  if (x.action === "start" || x.action === "season") {
    if (!uuid(x.career)) return fail(400);
    const id = await digest("career:" + x.career);
    if (x.action === "start") {
      await sql(
        "INSERT OR IGNORE INTO board_starts VALUES(?,?)",
        id,
        day,
      ).run();
      return reply({});
    }
    if (guest) return fail(401);
    const {
      season,
      goals,
      assists,
      matches,
      rating,
      trophies,
      caps,
      overall,
      age,
      club,
      version,
    } = x;
    if (
      !valid(x) ||
      !int(matches, 0, 120) ||
      !int(goals, 0, Math.min(250, matches * 10)) ||
      !int(assists, 0, Math.min(200, matches * 10)) ||
      !Number.isFinite(rating) ||
      !(matches ? rating >= 1 && rating <= 10 : rating === 0) ||
      !int(trophies, 0, 10) ||
      !int(caps, 0, 35) ||
      !int(overall, 1, 99) ||
      typeof version !== "string" ||
      !/^\d{1,3}(\.\d{1,3}){2,3}$/.test(version)
    )
      return fail(400);
    // A season can arrive out of order after an offline session. The birth year must still agree.
    if (goals+assists>matches*10 || await sql(
      "SELECT 1 FROM board_seasons WHERE owner=? AND career=? AND season-age<>? LIMIT 1",owner,id,season-age
    ).first()) return fail(400);
    const inserted = await sql(
      "INSERT OR IGNORE INTO board_seasons SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE (SELECT count(*) FROM board_seasons WHERE owner=? AND stamp>?)<5",
      owner,
      id,
      season,
      now,
      goals,
      assists,
      matches,
      rating,
      trophies,
      caps,
      overall,
      age,
      club,
      version,
      owner,
      now - 60000,
    ).run();
    if (!inserted.meta.changes)
      return fail(
        (await sql(
          "SELECT 1 FROM board_seasons WHERE owner=? AND career=? AND season=?",
          owner,
          id,
          season,
        ).first())
          ? 409
          : 429,
      );
    return reply({});
  }
  if (x.action !== "beat") return fail(400);
  if (guest && (!uuid(x.id) || !int(x.expires, now + 1, now + 86460000)))
    return fail(400);
  const key = guest ? await digest("guest:" + x.id) : "account:" + owner;
  const show = guest
    ? x.visible === true
    : !!(
        await sql(
          "SELECT visible FROM board_names WHERE owner=?",
          owner,
        ).first()
      )?.visible;
  const data = show && x.club != null;
  if (
    data &&
    (!valid(x) || !int(x.nation, 0, 254) || typeof x.playing !== "boolean")
  )
    return fail(400);
  const alias =
    guest && show
      ? "Guest " +
        (1000 +
          (new DataView(
            Uint8Array.from(atob(key), (c) => c.charCodeAt(0)).buffer,
          ).getUint32(0) %
            9000))
      : null;
  await db.batch([
    sql("DELETE FROM board_live WHERE until<=?", now),
    sql(
      "INSERT OR REPLACE INTO board_live VALUES(?,?,?,?,?,?,?,?,?)",
      key,
      guest ? null : owner,
      guest ? Math.min(x.expires, now + 120000) : now + 120000,
      alias,
      ...(data
        ? [x.nation, x.age, x.club, x.season, +x.playing]
        : [null, null, null, null, 0]),
    ),
    sql(
      "INSERT INTO board_days SELECT ?,count(*) FROM board_live WHERE until>? ON CONFLICT(day) DO UPDATE SET peak=max(peak,excluded.peak)",
      day,
      now,
    ),
    sql("DELETE FROM board_days WHERE day<?", oldest),
    sql("DELETE FROM board_starts WHERE day<?", oldest),
  ]);
  return reply({});
}
