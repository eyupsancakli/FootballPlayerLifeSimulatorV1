// Additional TEST admission for new cloud accounts behind Cloudflare Access.
// Existing accounts, reviewer access and account suspension remain independent.
export const betaSchema = [
  "CREATE TABLE IF NOT EXISTS beta_invites (recipient TEXT PRIMARY KEY, expires INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS beta_expiry ON beta_invites(expires)",
  "CREATE TABLE IF NOT EXISTS beta_policy (id INTEGER PRIMARY KEY CHECK(id=1), restricted INTEGER NOT NULL CHECK(restricted IN(0,1)))",
];
export const gate =
  "COALESCE((SELECT restricted FROM beta_policy WHERE id=1),0)";
export const inviteKey = (email, digest) =>
  digest("beta:" + email.trim().toLowerCase());

export async function administer({
  request,
  read,
  sql,
  reply,
  fail,
  now,
  digest,
  sid,
  reviewer,
}) {
  const raw = await read(request, 512);
  if (!raw) return fail(400);
  let data;
  try {
    data = JSON.parse(new TextDecoder().decode(raw));
  } catch {
    return fail(400);
  }
  const action = data?.action;
  const valid =
    " EXISTS(SELECT 1 FROM sessions s JOIN reviewers r ON r.sid=s.digest WHERE s.digest=? AND r.identity=? AND s.expires>?)";
  if (action === "restrict" || action === "unrestrict") {
    const result = await sql(
      "INSERT INTO beta_policy(id,restricted) SELECT 1,? WHERE" +
        valid +
        " ON CONFLICT(id) DO UPDATE SET restricted=excluded.restricted",
      Number(action === "restrict"),
      sid,
      reviewer,
      Date.now(),
    ).run();
    return result.meta.changes ? reply({ ok: true }) : fail(403);
  }
  if (
    !["invite", "revoke"].includes(action) ||
    typeof data.email !== "string" ||
    data.email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())
  )
    return fail(400);
  const key = await inviteKey(data.email, digest);
  if (action === "revoke") {
    await sql(
      "DELETE FROM beta_invites WHERE recipient=? AND" + valid,
      key,
      sid,
      reviewer,
      Date.now(),
    ).run();
    return reply({ ok: true });
  }
  const until = now + 7 * 86400000;
  await sql("DELETE FROM beta_invites WHERE expires<=?", now).run();
  const result = await sql(
    "INSERT INTO beta_invites(recipient,expires) SELECT ?,? WHERE" +
      valid +
      " ON CONFLICT(recipient) DO UPDATE SET expires=excluded.expires",
    key,
    until,
    sid,
    reviewer,
    Date.now(),
  ).run();
  return result.meta.changes ? reply({ ok: true, until }) : fail(403);
}
