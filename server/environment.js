import { gate } from "./beta.js";
import { googleClientId } from "./client.js";
const testHosts = new Set([
  "test.footballplayersimulator.com",
  "test.footballplayersimulator.pages.dev",
]);

// A production release requires a reviewed code change as well as environment configuration.
// No request parameter or dashboard variable alone can unlock this release.
export const productionReleased = true;
export function deployment(url, env) {
  if (url.protocol !== "https:" || url.port) return null;
  const test = testHosts.has(url.hostname);
  if (
    !test &&
    (url.hostname !== "footballplayersimulator.com" ||
      !productionReleased ||
      env.FPS_PRODUCTION_ACCESS !== "open")
  )
    return null;
  return settings(test ? "test" : "production", env);
}

export function settings(stage, env) {
  if (stage !== "test" && stage !== "production") return null;
  const prod = stage === "production";
  if (prod ? env.CAREERS_TEST : env.CAREERS_PRODUCTION) return null;
  const db = prod ? env.CAREERS_PRODUCTION : env.CAREERS_TEST;
  if (!db) return null;
  const clientId = prod
    ? env.GOOGLE_CLIENT_ID_PRODUCTION
    : env.GOOGLE_CLIENT_ID || googleClientId;
  if (
    prod &&
    (!clientId ||
      clientId === googleClientId ||
      clientId === env.GOOGLE_CLIENT_ID ||
      !/^\d+-[a-z0-9-]+\.apps\.googleusercontent\.com$/.test(clientId))
  )
    return null;
  const reviewer = prod
    ? env.FPS_REVIEWER_HASH_PRODUCTION
    : env.FPS_REVIEWER_HASH;
  const prefix = prod ? "PRODUCTION" : "TEST";
  const mode = env["FPS_" + prefix + "_MODE"] ?? "normal";
  if (!["normal", "read-only", "maintenance"].includes(mode)) return null;
  return {
    stage,
    db,
    clientId,
    reviewer: reviewer || "",
    mode,
    backups: env["FPS_" + prefix + "_UPLOADS"] !== "off",
    feedback: env["FPS_" + prefix + "_REPORTS"] !== "off",
    capacity:
      env["FPS_" + prefix + "_PLAN"] === "paid" ? 10000000000 : 500000000,
  };
}

export function paused(config, op) {
  if (op === "logout") return false;
  if (config.mode === "maintenance") return true;
  if (["save", "import"].includes(op))
    return config.mode === "read-only" || !config.backups;
  if (op === "report" && !config.feedback) return true;
  return (
    config.mode === "read-only" &&
    [
      "beta",
      "editIdentity",
      "manage",
      "review",
      "report",
      "playEvent",
      "view",
      "google",
    ].includes(op)
  );
}

export async function overview(config, sql, reply, now) {
  const summary = await sql(
    "SELECT (SELECT count(*) FROM players) AS accounts,(SELECT count(*) FROM backups INDEXED BY backup_summary) AS slots,(SELECT count(*) FROM sessions WHERE expires>?) AS sessions,(SELECT count(*) FROM tickets WHERE status='New') AS newReports, (SELECT count(*) FROM tickets WHERE kind='bug' AND status NOT IN ('Closed','Resolved')) AS openBugs, (SELECT count(*) FROM backups INDEXED BY backup_summary WHERE oldLabel IS NOT NULL) AS recoverable, (SELECT count(*) FROM backups WHERE rev<1 OR data IS NULL OR length(data)<20 OR (rev>1 AND (prior IS NULL OR length(prior)<20))) AS suspectSlots, (SELECT max(stamp) FROM backups) AS lastUpload, (SELECT min(created) FROM tickets WHERE status='New') AS oldestNew" +
      (config.stage === "test"
        ? ", " +
          gate +
          " AS restricted, (SELECT count(*) FROM beta_invites WHERE expires>?) AS invited, (SELECT count(*) FROM tickets WHERE subject LIKE '[Beta 16.15.5 %') AS pilotReports"
        : ""),
    now,
    ...(config.stage === "test" ? [now] : []),
  ).all();
  const bytes = summary.meta?.size_after;
  return reply({
    ...summary.results[0],
    stage: config.stage,
    mode: config.mode,
    capacity: config.capacity,
    bytes: Number.isFinite(bytes) ? bytes : null,
    checked: now,
    uploads: !paused(config, "save"),
    reports: !paused(config, "report"),
  });
}
