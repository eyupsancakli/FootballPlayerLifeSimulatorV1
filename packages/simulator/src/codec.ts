import { validStart, clubFor, divisionOf } from "./start.ts";
import {
  leagueOf,
  databaseVersion,
  engineVersion,
  fresh,
  type Slot,
  type Season,
  type Report,
} from "./engine.ts";
import { fixtureDay, seasonLength, speeds } from "./calendar.ts";

// Detect damaged files. This is not an authenticity check.
function checksum(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++)
    h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}
function int(n: number, max = Number.MAX_SAFE_INTEGER, min = 0) {
  return Number.isSafeInteger(n) && n >= min && n <= max;
}
function list<T>(xs: T[], ok: (x: T) => boolean) {
  return Array.isArray(xs) && xs.every((x) => ok(x));
}
function season(s: Season) {
  return (
    int(s.year, 9998, 2026) &&
    int(s.games, seasonLength) &&
    (s.apps === undefined || int(s.apps, s.games)) &&
    int(s.goals) &&
    int(s.assists) &&
    list(s.ratings, (x) => Number.isFinite(x) && x >= 0 && x <= 10)
  );
}
function validDetail(d: NonNullable<Report["detail"]>) {
  return (
    !!d &&
    int(d.on, 90) &&
    int(d.off, 90, d.on) &&
    typeof d.reason === "string" &&
    typeof d.position === "string" &&
    typeof d.ball === "string" &&
    /^[01]{100}$/.test(d.ball) &&
    (d.decision === undefined || typeof d.decision === "string") &&
    [d.injury, d.red].every((x) => typeof x === "boolean") &&
    [d.passes, d.completed, d.tackles, d.saves, d.chances, d.attempts].every(
      (x) => int(x, 100),
    ) &&
    d.completed <= d.passes &&
    list(
      d.events,
      (x) =>
        int(x.minute, 90, 1) &&
        typeof x.label === "string" &&
        typeof x.away === "boolean",
    )
  );
}
function report(r: Report, size: number) {
  return (
    (r.detail === undefined || validDetail(r.detail)) &&
    int(r.day) &&
    int(r.opponent, size - 1, 1) &&
    int(r.home) &&
    int(r.away) &&
    int(r.goals) &&
    int(r.assists) &&
    r.goals + r.assists <= r.home &&
    Number.isFinite(r.rating) &&
    r.rating >= 0 &&
    r.rating <= 10 &&
    int(r.possession, 100) &&
    list(
      r.shots,
      (x) =>
        int(x.minute, 90, 1) &&
        typeof x.role === "string" &&
        [x.away, x.goal, x.target].every((v) => typeof v === "boolean") &&
        (!x.goal || x.target),
    ) &&
    r.shots.filter((x) => x.goal && !x.away).length === r.home &&
    r.shots.filter((x) => x.goal && x.away).length === r.away &&
    r.shots.filter((x) => x.role === "Goal").length === r.goals &&
    r.shots.filter((x) => x.role === "Assist").length === r.assists
  );
}
function validate(s: Slot) {
  const p = s.profile;
  const counts = {
    skin: 6,
    body: 3,
    hair: 6,
    hairColor: 6,
    shirt: 3,
    shorts: 3,
    boot: 3,
    color: 6,
    accessory: 4,
  };
  if (
    p !== undefined &&
    (!p ||
      ![p.first, p.last, p.nation].every((x) => typeof x === "string") ||
      !int(p.age, 40, 15) ||
      !list(p.traits, (x) => typeof x === "string") ||
      !Object.entries(counts).every(([k, n]) =>
        int(p.look[k as keyof typeof counts], n - 1),
      ))
  )
    throw Error("Invalid player");
  if (
    s.version !== 1 ||
    (s.career !== undefined &&
      (!s.profile ||
        !validStart(s.career, s.profile.age, s.year) ||
        s.weeklyWage !== s.career.active.wage * 100)) ||
    s.engineVersion !== engineVersion ||
    !["preview-1", databaseVersion].includes(s.databaseVersion) ||
    typeof s.id !== "string" ||
    !s.id ||
    typeof s.playerName !== "string" ||
    !s.playerName.trim() ||
    !season(s) ||
    !list(s.history, season) ||
    !list(s.reports, (r) =>
      r.clubId === undefined
        ? report(r, leagueOf(s).length)
        : !!clubFor(r.clubId) && report(r, divisionOf(r.clubId).length),
    ) ||
    !int(s.rng, 4294967295) ||
    !int(s.seed, 4294967295) ||
    !int(s.revision) ||
    !int(s.energy, 100) ||
    !int(s.skill) ||
    !int(s.weeks) ||
    !Number.isSafeInteger(s.balance) ||
    !int(s.weeklyWage) ||
    !int(s.weeklyCost) ||
    s.weekEnd !== fixtureDay(2026, 0) + 4 + s.weeks * 7 ||
    !int(s.today, fixtureDay(s.year, s.games), fixtureDay(s.year, 0) - 3) ||
    !int(s.weekEnd, s.today + 7, s.today + 1) ||
    !int(s.until, fixtureDay(s.year, seasonLength) + 40) ||
    !speeds.includes(s.pace) ||
    !list(s.points, (x) => int(x)) ||
    s.points.length !== leagueOf(s).length ||
    typeof s.read !== "boolean" ||
    typeof s.trained !== "boolean" ||
    !(
      s.pending === null ||
      (s.pending === "moment" &&
        s.games < seasonLength &&
        s.today === fixtureDay(s.year, s.games))
    )
  )
    throw Error("Invalid career");
  return s;
}
export function encode(s: Slot) {
  const state = validate(s);
  return JSON.stringify({
    format: "firstxi",
    schema: 2,
    checksum: checksum(JSON.stringify(state)),
    state,
  });
}
export function decode(text: string): Slot {
  const data = JSON.parse(text);
  if (
    data.format !== "firstxi" ||
    data.schema !== 2 ||
    data.checksum !== checksum(JSON.stringify(data.state))
  )
    throw Error("Incompatible or damaged save");
  return validate(data.state);
}
export function migrate(x: Slot) {
  const seed = checksum(x.id);
  const base = fresh(x.playerName, x.id, seed, undefined, "preview-1");
  const year = x.year ?? 2026 + Math.floor(x.games / seasonLength);
  const games = x.today == null ? x.games % seasonLength : x.games;
  const today = x.today ?? fixtureDay(year, games) - 3;
  const weeks = Math.floor((today - base.today) / 7);
  return validate({
    ...base,
    ...x,
    year,
    games,
    apps: games,
    today,
    weeks,
    weekEnd: base.weekEnd + 7 * weeks,
  });
}
