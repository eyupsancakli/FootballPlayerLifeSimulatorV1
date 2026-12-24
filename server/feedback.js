const statuses = [
  "New",
  "Investigating",
  "In progress",
  "Testing",
  "Resolved",
  "Closed",
];
export const feedbackSchema = [
  "CREATE TABLE IF NOT EXISTS reviewers (sid TEXT PRIMARY KEY REFERENCES sessions(digest) ON DELETE CASCADE, identity TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS tickets (id TEXT PRIMARY KEY, created INTEGER, kind TEXT, subject TEXT, description TEXT, email TEXT, diagnostics TEXT, image TEXT, member INTEGER, status TEXT, note TEXT, revision INTEGER)",
  "CREATE INDEX IF NOT EXISTS ticket_date ON tickets(created DESC)",
];
const summary =
  "id,created,kind,subject,member,status,revision,image!='' AS attached";
export async function feedback({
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
}) {
  const raw = await read(request, op === "report" ? 740000 : 12000);
  if (!raw) return fail(413);
  let data;
  try {
    data = JSON.parse(new TextDecoder().decode(raw));
  } catch {
    return fail(400);
  }
  if (!data || typeof data !== "object") return fail(400);
  const str = (s, max) => typeof s === "string" && s.length <= max;
  if (op === "report") {
    const {
      kind,
      subject,
      description,
      email = "",
      image = "",
      diagnostics = "",
    } = data;
    if (
      !["bug", "idea", "feedback", "general", "account", "rights"].includes(
        kind,
      ) ||
      (["general", "account", "rights"].includes(kind) &&
        (!email || image || diagnostics)) ||
      !str(subject, 120) ||
      !subject.trim() ||
      !str(description, 3000) ||
      !description.trim() ||
      !str(email, 254) ||
      (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) ||
      !str(diagnostics, 900) ||
      !str(image, 700000) ||
      (image &&
        (!image.startsWith("data:image/jpeg;base64,/9j/") ||
          !/^[A-Za-z0-9+/]+={0,2}$/.test(image.slice(23))))
    )
      return fail(400);
    const bucket = Math.floor(now / 600000);
    const key = await digest(
      "reports:" +
        bucket +
        ":" +
        (request.headers.get("CF-Connecting-IP") || "local"),
    );
    const rate = await sql(
      "INSERT INTO limits VALUES(?,?,1) ON CONFLICT(id) DO UPDATE SET hits=hits+1 RETURNING hits",
      key,
      bucket,
    ).first();
    if (rate.hits > 10) return fail(429);
    if (rate.hits === 1)
      await sql(
        "DELETE FROM limits WHERE rowid IN (SELECT rowid FROM limits WHERE bucket<? LIMIT 256)",
        bucket - 1,
      ).run();
    const id = crypto
      .randomUUID()
      .replaceAll("-", "")
      .slice(0, 12)
      .toUpperCase();
    await sql(
      "INSERT INTO tickets VALUES(?,?,?,?,?,?,?,?,?,'New','',1)",
      id,
      now,
      kind,
      subject.trim(),
      description.trim(),
      email,
      diagnostics,
      image,
      owner ? 1 : 0,
    ).run();
    return reply({ id });
  }
  if (!admin) return fail(403);
  if (op === "reports") {
    const { status = "", kind = "", query = "", offset = 0 } = data;
    if (
      !str(status, 24) ||
      !str(kind, 16) ||
      !str(query, 120) ||
      !Number.isSafeInteger(offset) ||
      offset < 0
    )
      return fail(400);
    const where =
      " WHERE (?='' OR status=?) AND (?='' OR kind=?) AND instr(lower(id||' '||subject||' '||description),lower(?))>0";
    const args = [status, status, kind, kind, query.trim()];
    const { results } = await sql(
      "SELECT " +
        summary +
        " FROM tickets" +
        where +
        " ORDER BY created DESC,id LIMIT 21 OFFSET ?",
      ...args,
      offset,
    ).all();
    const counts = (
      await sql(
        "SELECT status,count(*) AS total FROM tickets GROUP BY status",
      ).all()
    ).results;
    return reply({
      items: results.slice(0, 20),
      more: results.length > 20,
      counts,
    });
  }
  const { id, status, note, revision } = data;
  if (!str(id, 12)) return fail(400);
  if (op === "review") {
    if (
      !statuses.includes(status) ||
      !str(note, 2000) ||
      !Number.isSafeInteger(revision)
    )
      return fail(400);
    const changed = await sql(
      "UPDATE tickets SET status=?,note=?,revision=revision+1 WHERE id=? AND revision=?",
      status,
      note,
      id,
      revision,
    ).run();
    if (!changed.meta.changes) return fail(409);
  }
  const ticket = await sql("SELECT * FROM tickets WHERE id=?", id).first();
  return ticket ? reply(ticket) : fail(404);
}
