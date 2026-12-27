import {validSearch,searchVisit,weekly} from "./growth.js";
// Fixed dimensions only. No raw URLs, query strings, referrers, IPs or account IDs in the counters.
const pages = new Set([
  "home",
  "guides",
  "news",
  "firstSeason",
  "goPro",
  "skillsGuide",
  "minutesGuide",
  "movesGuide",
  "awardsGuide",
  "capsGuide",
  "energyGuide", "saveGuide",
  "how",
  "features",
  "about",
  "faq",
  "policy",
  "terms",
  "contact",
]);
const languages = new Set(["en", "es", "fr", "de", "ar", "it", "pt", "tr"]);
export const trafficSchema =
  "CREATE TABLE IF NOT EXISTS traffic (day INTEGER, page TEXT, lang TEXT, mobile INTEGER, views INTEGER, firsts INTEGER, samples INTEGER, load_ms INTEGER, PRIMARY KEY(day,page,lang,mobile))";
export async function countView({
  request,
  read,
  fail,
  reply,
  sql,
  digest,
  now,
  db,
}) {
  const raw = await read(request, 256);
  if (!raw) return fail(400);
  let event;
  try {
    event = JSON.parse(new TextDecoder().decode(raw));
  } catch {
    return fail(400);
  }
  if (!event || typeof event !== "object") return fail(400);
  const search = validSearch(event);
  if (!search && Object.keys(event).length !== 6)
    return fail(400);
  const { page, lang, mobile, first, ms, consent } = event;
  if (!search && (
    consent !== true ||
    !pages.has(page) ||
    !languages.has(lang) ||
    typeof mobile !== "boolean" ||
    typeof first !== "boolean" ||
    !Number.isInteger(ms) ||
    ms < 0 ||
    ms > 60000
  ))
    return fail(400);
  const bucket = Math.floor(now / 600000),
    day = Math.floor(now / 86400000);
  const key = await digest(
    "traffic:" +
      bucket +
      ":" +
      (request.headers.get("CF-Connecting-IP") || "local"),
  );
  const rate = await sql(
    "INSERT INTO limits VALUES(?,?,1) ON CONFLICT(id) DO UPDATE SET hits=hits+1 RETURNING hits",
    key,
    bucket,
  ).first();
  if (rate.hits > 240) return fail(429);
  if (search) return searchVisit(event,{db,sql,now,digest,reply});
  await db.batch([
    sql(
      "INSERT INTO traffic VALUES(?,?,?,?,1,?,?,?) ON CONFLICT(day,page,lang,mobile) DO UPDATE SET views=views+1,firsts=firsts+excluded.firsts,samples=samples+excluded.samples,load_ms=load_ms+excluded.load_ms",
      day,
      page,
      lang,
      +mobile,
      +first,
      +(ms > 0),
      ms,
    ),
    ...(rate.hits === 1
      ? [
          sql("DELETE FROM traffic WHERE day<?", day - 29),
          sql(
            "DELETE FROM limits WHERE rowid IN (SELECT rowid FROM limits WHERE bucket<? LIMIT 256)",
            bucket - 1,
          ),
        ]
      : []),
  ]);
  return reply({ ok: true });
}
export async function statistics(sql, reply, now) {
  const today = Math.floor(now / 86400000);
  const { results } = await sql(
    "SELECT * FROM traffic WHERE day BETWEEN ? AND ? ORDER BY day DESC",
    today - 29,
    today,
  ).all();
  return reply({ today, rows: results, weeks: await weekly(sql,today) });
}
