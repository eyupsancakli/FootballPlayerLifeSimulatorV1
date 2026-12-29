import {validDuel766} from "./rival766.ts";
import { validStories } from "./stories.ts";
import { validAcademy } from "./academy.ts";
import { validCircuit } from "./circuit.ts";
import { validLegacy } from "./legacy.ts";
import { validInternational } from "./international.ts";
import { validMedia } from "./media.ts";
import { validFinance } from "./finance.ts";
import { validLife } from "./life.ts";
import { ageOf } from "./training.ts";
import { condition, validMedical } from "./medical.ts";
import { agents, goals, requests, type Deal } from "./market.ts";
import { validSheet } from "./manager.ts";
import { roles } from "./world.ts";
import { validTraining, validAttributes } from "./training.ts";
import { validStart, clubFor, divisionOf } from "./start.ts";
import {
  leagueOf,
  matchDate,
  seasonOver,
  databaseVersion,
  engineVersion,
  fresh,
  type Slot,
  type Season,
  type Report,
} from "./engine.ts";
import { initialTop, seasonEnd, schedule } from "./competitions.ts";
import { catalogue, countries } from "./world.ts";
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
    (s.progress === undefined ||
      (!!s.progress &&
        validAttributes(s.progress.before) &&
        validAttributes(s.progress.after) &&
        validAttributes(s.progress.bonus, 0, 1) &&
        Number.isFinite(s.progress.rating) &&
        Number.isFinite(s.progress.startRating) &&
        int(s.progress.starts, s.games) &&
        int(s.progress.minutes, s.games * 90) &&
        int(s.progress.weeks, 54) &&
        int(s.progress.sessions, 55))) &&
    (!s.outcome ||
      (!!clubFor(s.outcome.club) &&
        !!clubFor(s.outcome.champion) &&
        !!clubFor(s.outcome.cupWinner) &&
        int(s.outcome.tier, 2) &&
        int(s.outcome.rank, 36, 1) &&
        int(s.outcome.points) &&
        typeof s.outcome.status === "string")) &&
    int(s.year, 9998, 2026) &&
    int(s.games, 77) &&
    (s.apps === undefined || int(s.apps, s.games)) &&
    int(s.goals) &&
    int(s.assists) &&
    list(s.ratings, (x) => Number.isFinite(x) && x >= 0 && x <= 10)
  );
}
function validDetail(d: NonNullable<Report["detail"]>) {
  return (
    !!d &&
    (d.sheet === undefined ||
      (validSheet(d.sheet) &&
        d.sheet.position === d.position &&
        (d.sheet.status === "Starting XI") === (d.on === 0) &&
        (d.sheet.status === "Bench" ||
          d.sheet.status === "Starting XI" ||
          d.on === 90))) &&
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
    (r.cast === undefined ||
      (!!r.fixture &&
        !!r.clubId &&
        [r.clubId, r.fixture.rival].every((id) => {
          const rows = r.cast?.[id];
          return (
            Array.isArray(rows) &&
            rows.length >= 20 &&
            rows.length <= 25 &&
            rows.every(
              (row) =>
                Array.isArray(row) &&
                int(row[0], 1000000, 1) &&
                roles.some((pos) => pos === row[1]) &&
                Number.isFinite(row[2]) &&
                Number.isFinite(row[3]),
            )
          );
        }))) &&
    (r.broadcast === undefined || int(r.broadcast, 2200, 2026)) &&
    (r.detail?.touches === undefined ||
      list(
        r.detail.touches,
        (x) => Number.isInteger(x) && x >= -90 && x <= 190,
      )) &&
    (r.detail === undefined || validDetail(r.detail)) &&
    (!r.fixture ||
      (!!r.clubId &&
        !!clubFor(r.fixture.rival) &&
        typeof r.fixture.cup === "boolean" &&
        typeof r.fixture.travel === "boolean" &&
        typeof r.fixture.round === "string" &&
        int(r.fixture.tier, 2) &&
        (!r.fixture.pens ||
          (Array.isArray(r.fixture.pens) &&
            r.fixture.pens.length === 2 &&
            r.fixture.pens.every((n) => int(n)) &&
            r.fixture.pens[0] !== r.fixture.pens[1] &&
            r.fixture.cup &&
            r.home === r.away)))) &&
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
        (x.xg === undefined ||
          (Number.isFinite(x.xg) && x.xg >= 0 && x.xg <= 1)) &&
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
function validMarket(s: Slot) {
  const m = s.market!;
  if (
    !s.career ||
    !s.profile ||
    !m ||
    !Object.hasOwn(agents, m.agent) ||
    !goals.includes(m.goal) ||
    typeof m.friendUsed !== "boolean" ||
    typeof m.message !== "string"
  )
    return false;
  const amount = (x: number) => Number.isSafeInteger(x) && x >= 0;
  const club = (id: number) => Number.isInteger(id) && !!clubFor(id);
  const deal = (o: Deal) =>
    o &&
    club(o.id) &&
    requests.includes(o.type) &&
    [o.price, o.wage, o.bonus, o.clause, o.play, o.years].every(amount) &&
    o.play <= 100 &&
    o.years > 0 &&
    o.years <= 5 &&
    (o.type !== "Loan" || (!m.parent && o.years === 1 && !o.bonus && !o.price));
  return (
    (m.listed === undefined ||
      m.listed === false ||
      (m.listed === true && !m.agreed && m.offers.length > 0)) &&
    amount(m.bonus) &&
    amount(m.clause) &&
    !!m.calls &&
    Object.values(m.calls).every(amount) &&
    Array.isArray(m.offers) &&
    m.offers.every(deal) &&
    (!m.agreed || (!m.offers.length && !s.career.future && deal(m.agreed))) &&
    (!m.parent ||
      (s.career.active.kind === "Loan" &&
        validStart(
          { ...m.parent, bio: s.career.bio },
          s.profile.age,
          s.year,
        ))) &&
    Array.isArray(m.history) &&
    m.history.every(
      (h) =>
        h &&
        club(h.from) &&
        club(h.to) &&
        typeof h.kind === "string" &&
        [h.year, h.wage, h.price, h.bonus].every(amount),
    )
  );
}
function validate(s: Slot) {
  const p = s.profile;
  if (s.living) {
    const x = s.living;
    if (
      !s.career ||
      !validDuel766(x.duel) ||
      !Array.isArray(x.years) ||
      !x.years.length ||
      x.years.length > 80 ||
      !x.people ||
      ![x.follows, x.clubs].every(
        (a) => Array.isArray(a) && a.every((i) => int(i, 1000000, 1)),
      ) ||
      !Array.isArray(x.seen) ||
      !Array.isArray(x.honours) ||
      !x.years.every(
        (y, i) =>
          (!y.levels ||
            (Array.isArray(y.levels) &&
              y.levels.length === catalogue.length + 1 &&
              y.levels.every(Number.isFinite))) &&
          y.year === x.years[0]!.year + i &&
          y.year <= s.year &&
          clubFor(y.club) &&
          Array.isArray(y.top) &&
          y.top.length === initialTop().length &&
          Array.isArray(y.skills) &&
          y.skills.length === 12 &&
          y.skills.every(Number.isFinite),
      )
    )
      throw Error("Invalid world journal");
  }
  if (
    s.pools &&
    !Object.values(s.pools).every(
      (ps) =>
        Array.isArray(ps) &&
        ps.length >= 20 &&
        ps.length <= 25 &&
        ps.every(
          (p, i) =>
            p.index === i &&
            roles.includes(p.position) &&
            p.attributes &&
            Number.isFinite(p.rating) &&
            typeof p.name === "string",
        ),
    )
  )
    throw Error("Invalid match squads");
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
    (s.top !== undefined &&
      (!s.career ||
        !list(s.top, (id) => int(id, catalogue.length, 1)) ||
        new Set(s.top).size !== initialTop().length ||
        s.top.length !== initialTop().length ||
        countries.some(
          (country) =>
            s.top!.filter((id) => clubFor(id)?.country === country).length !==
            catalogue.filter((c) => c.country === country && c.division === 1)
              .length,
        ))) ||
    (!s.top && s.games > seasonLength) ||
    (s.academy !== undefined && !validAcademy(s)) ||
    (s.circuit !== undefined && !validCircuit(s)) ||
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
        : !!clubFor(r.clubId) &&
          report(r, r.fixture ? 78 : divisionOf(r.clubId).length),
    ) ||
    !int(s.rng, 4294967295) ||
    !int(s.seed, 4294967295) ||
    !int(s.revision) ||
    (s.retired !== undefined &&
      (typeof s.retired !== "boolean" ||
        (s.retired && (!s.career || ageOf(s) < 30 || !seasonOver(s))))) ||
    (s.legacy !== undefined && !validLegacy(s)) ||
    (s.international !== undefined && !validInternational(s)) ||
    (s.media !== undefined && !validMedia(s)) ||
    (s.finance !== undefined && !validFinance(s)) ||
    (s.life !== undefined && !validLife(s)) ||
    (s.medical !== undefined && !validMedical(s)) ||
    (s.sheet &&
      ((condition(s) === "Injured") !== (s.sheet.status === "Injured") ||
        (condition(s) === "Limited" && s.sheet.status === "Starting XI"))) ||
    (s.market !== undefined && !validMarket(s)) ||
    (s.training !== undefined && (!s.career || !validTraining(s.training))) ||
    !validStories(s) ||
    !Number.isFinite(s.energy) ||
    s.energy < 0 ||
    s.energy > 100 ||
    (s.sheet !== undefined &&
      (!s.career ||
        !validSheet(s.sheet) ||
        seasonOver(s) ||
        s.today !== matchDate(s))) ||
    (s.staff !== undefined &&
      (!s.staff ||
        !s.career ||
        !int(s.staff.streak) ||
        typeof s.staff.asked !== "boolean" ||
        !int(s.staff.remaining, 5) ||
        (s.staff.remaining > 0
          ? !s.staff.cover || !roles.includes(s.staff.cover)
          : s.staff.cover !== undefined) ||
        (s.staff.note !== undefined && typeof s.staff.note !== "string"))) ||
    !int(s.skill) ||
    !int(s.weeks) ||
    !Number.isSafeInteger(s.balance) ||
    !int(s.weeklyWage) ||
    !int(s.weeklyCost) ||
    s.weekEnd !== fixtureDay(2026, 0) + 4 + s.weeks * 7 ||
    !int(
      s.today,
      s.top ? seasonEnd(s.year) : fixtureDay(s.year, s.games),
      fixtureDay(s.year, 0) - 3,
    ) ||
    !int(s.weekEnd, s.today + 7, s.today + 1) ||
    !int(s.until, seasonEnd(s.year) + 40) ||
    !speeds.includes(s.pace) ||
    !list(s.points, (x) => int(x)) ||
    s.points.length !== leagueOf(s).length ||
    typeof s.read !== "boolean" ||
    typeof s.trained !== "boolean" ||
    !(
      s.pending === null ||
      (s.pending === "moment" && !seasonOver(s) && s.today === matchDate(s))
    )
  )
    throw Error("Invalid career");
  if (s.top) {
    const board = schedule(s),
      played = board.fixtures.filter((f) => f.score).reverse();
    if (
      s.today > matchDate(s) ||
      played.length !== s.games ||
      played.some((f, i) => {
        const r = s.reports[i];
        return (
          !r?.fixture ||
          r.clubId !== board.club.id ||
          r.day !== f.day ||
          r.fixture.rival !== (f.home === board.club.id ? f.away : f.home) ||
          r.fixture.cup !== f.cup ||
          r.fixture.travel !== (f.away === board.club.id)
        );
      })
    )
      throw Error("Invalid season schedule");
  }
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
  return decodeChecked(text);
}
// Let storage check for future file versions before validating the same parsed object.
export function decodeChecked(
  text: string,
  check?: (data: {
    format?: unknown;
    schema?: unknown;
    portable?: unknown;
  }) => void,
): Slot {
  const data = JSON.parse(text);
  check?.(data);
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
