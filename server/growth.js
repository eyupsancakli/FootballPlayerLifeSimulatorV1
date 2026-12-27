// An unlinked search session is valid for 30 minutes. Never join to account or play IDs.
export const growthSchema = [
  "CREATE TABLE IF NOT EXISTS search_visits (token TEXT PRIMARY KEY, stamp INTEGER NOT NULL, day INTEGER NOT NULL, started INTEGER DEFAULT 0)",
  "CREATE INDEX IF NOT EXISTS search_expiry ON search_visits(stamp)",
  "CREATE TABLE IF NOT EXISTS search_days(day INTEGER PRIMARY KEY, arrivals INTEGER DEFAULT 0, starts INTEGER DEFAULT 0)"
];
export function validSearch(e) {
  return Object.keys(e).length===4 && e.consent===true && e.gameStats===true &&
    (e.action==="arrival" || e.action==="start") && typeof e.token==="string" &&
    /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(e.token);
}
export async function searchVisit(e,{db,sql,now,digest,reply}) {
  const id=await digest("search:"+e.token), day=Math.floor(now/86400000);
  const cutoff=now-1800000;
  // D1 batch is transactional. Guard counters with the corresponding session state.
  await db.batch([
    sql("DELETE FROM search_visits WHERE stamp<?",cutoff),
    sql("DELETE FROM search_days WHERE day<?",day-29),
    ...(e.action==="arrival" ? [
      sql("INSERT INTO search_days(day,arrivals) SELECT ?,1 WHERE NOT EXISTS(SELECT 1 FROM search_visits WHERE token=?) ON CONFLICT(day) DO UPDATE SET arrivals=arrivals+1",day,id),
      sql("INSERT OR IGNORE INTO search_visits(token,stamp,day) VALUES(?,?,?)",id,now,day)
    ] : [
      sql("UPDATE search_days SET starts=starts+1 WHERE day=(SELECT day FROM search_visits WHERE token=? AND started=0 AND stamp BETWEEN ? AND ?)",id,cutoff,now),
      sql("UPDATE search_visits SET started=1 WHERE token=? AND started=0 AND stamp BETWEEN ? AND ?",id,cutoff,now)
    ])
  ]);
  return reply({ok:true});
}
export async function weekly(sql,today) {
  const periods=[];
  for(const end of [today-1,today-8]){
    const from=end-6;
    const search=await sql("SELECT coalesce(sum(arrivals),0) arrivals,coalesce(sum(starts),0) starts FROM search_days WHERE day BETWEEN ? AND ?",from,end).first();
    const game=await sql(`SELECT count(DISTINCT visitor) active,count(DISTINCT CASE WHEN first_day< ? THEN visitor END) returningBrowsers,
      count(DISTINCT CASE WHEN matches>0 THEN visitor END) played,
      coalesce(sum(sessions),0) sessions,coalesce(sum(seconds),0) seconds,coalesce(sum(setups),0) setups,coalesce(sum(cancelled),0) cancelled,
      coalesce(sum(created),0) careers,coalesce(sum(matches),0) matches FROM play_days WHERE day BETWEEN ? AND ?`,from,from,end).first();
    const retention=(await sql(`WITH intervals(n) AS (VALUES(1),(7),(30))
      SELECT n,count(a.visitor) eligible,count(b.visitor) returned FROM intervals
      LEFT JOIN play_days a ON a.day=a.first_day AND a.day BETWEEN ?-n AND ?-n
      LEFT JOIN play_days b ON b.visitor=a.visitor AND b.day=a.day+n GROUP BY n ORDER BY n`,from,end).all()).results;
    // Give each new browser seven complete UTC days, including its first.
    const funnel=await sql(`WITH cohort AS (
      SELECT visitor,day d FROM play_days WHERE first_day=day AND day BETWEEN ? AND ?
    ), activity AS (
      SELECT c.visitor, min(CASE WHEN p.setups>0 THEN p.day END) opened,
        max(CASE WHEN p.created>0 THEN p.day END) createdDay,
        max(CASE WHEN p.matches>0 THEN p.day END) matchDay,
        min(CASE WHEN p.created>0 THEN p.day END) firstCreate,
        sum(p.matches) games, count(*) days
      FROM cohort c JOIN play_days p ON p.visitor=c.visitor AND p.day BETWEEN c.d AND c.d+6
      GROUP BY c.visitor
    ) SELECT count(*) newcomers,count(opened) began,
      count(*) FILTER(WHERE opened IS NOT NULL AND (createdDay IS NULL OR createdDay<opened)) leftSetup,
      count(firstCreate) starters,
      count(*) FILTER(WHERE firstCreate IS NOT NULL AND (matchDay IS NULL OR matchDay<firstCreate)) noMatch,
      count(*) FILTER(WHERE games>0) participants,
      count(*) FILTER(WHERE games=1) oneOnly,
      count(*) FILTER(WHERE days=1) noReturn FROM activity`,from-6,end-6).first();
    periods.push({from,end,...search,...game,retention,...funnel});
  }
  return periods;
}
