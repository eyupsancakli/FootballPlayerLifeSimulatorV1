import {expire767} from "./choices767.ts"
import {
  academyAction,
  school,
  rehab,
  type Academy,
  type AcademyCommand,
} from "./academy.ts";
import {
  continentalDay,
  summerCircuit,
  type Circuit,
  passportAction,
  type PassportCommand,
} from "./circuit.ts";
import {
  archive,
  canReturn,
  farewell,
  returnOffer,
  summerRole,
  type Legacy,
  type LegacyCommand,
} from "./legacy.ts";
import { publish } from "./media.ts";
import {
  internationalDay,
  seasonAwards,
  type International,
} from "./international.ts";
import {
  type Media,
  type MediaCommand,
  coverMatch,
  answerMedia,
  mediaMarket,
  mediaSummer,
  mediaRetire,
} from "./media.ts";
import {
  personalPayment,
  bonusPayment,
  transact,
  payroll,
  closeBooks,
  type Finance,
  type FinanceCommand,
} from "./finance.ts";
import {
  personalWeek,
  lifeOf,
  decide,
  presets,
  type Life,
  type LifeCommand,
} from "./life.ts";
import {
  canChoose,
  condition,
  dates,
  diagnose,
  medicalAfter,
  protocols,
  trainingIncident,
  type Protocol,
  type Injury,
} from "./medical.ts";
import {
  reviewDeadline,
  negotiate,
  rollover,
  mustSign,
  type Market,
  type MarketCommand,
} from "./market.ts";
import {
  chooseTeam,
  afterGame,
  respond,
  type Sheet,
  type Staff,
} from "./manager.ts";
import {
  develop,
  perform,
  ageOf,
  trainingOf,
  routines,
  disciplines,
  type Training,
  type ReviewData,
  type Session,
  type Routine,
  type Skill,
} from "./training.ts";
import {
  initialTop,
  members,
  schedule,
  seasonEnd,
  nextTop,
  finish,
  tagReport,
  other,
} from "./competitions.ts";
import { match, stream, type Shot, type Report } from "./match.ts";
export type { Report } from "./match.ts";
import {
  divisionOf,
  clubFor,
  prepare,
  signBio,
  type Origin,
  type StartInfo,
} from "./start.ts";
import { createWorld, ireland } from "./world.ts";
import { fixtureDay, seasonLength, targetDay, type Speed } from "./calendar.ts";
import { createCareer } from "./career.ts";
export type PlayerProfile = {
  first: string;
  last: string;
  age: number;
  nation: string;
  traits: string[];
  look: Record<
    | "skin"
    | "body"
    | "hair"
    | "hairColor"
    | "shirt"
    | "shorts"
    | "boot"
    | "color"
    | "accessory",
    number
  >;
};
export const engineVersion = 1,
  databaseVersion = "world-1";
export const clubs = [
  "Dublin Rovers",
  "Kingston FC",
  "Cork Athletic",
  "Galway City",
  "Northport",
  "Liffey United",
];
const irishClubs = ireland.map((c) => c.name);
export function leagueOf(s: {
  top?: number[];
  databaseVersion: string;
  career?: StartInfo;
}) {
  if (s.career && s.top)
    return members(s.career.active.id, s.top).map((c) => c.name);
  if (s.career) return divisionOf(s.career.active.id).map((c) => c.name);
  return s.databaseVersion === "preview-1" ? clubs : irishClubs;
}
export type Season = {
  progress?: ReviewData;
  outcome?: ReturnType<typeof finish>;
  apps?: number;
  year: number;
  games: number;
  goals: number;
  assists: number;
  ratings: number[];
};
export function summary({
  year,
  apps,
  games,
  goals,
  assists,
  ratings,
}: Season) {
  return { year, apps: apps ?? games, games, goals, assists, ratings };
}
function generate(
  random: () => number,
  day: number,
  opponent: number,
  home: number,
  away: number,
  goals: number,
  assists: number,
  rating: number,
  key = false,
) {
  const shots: Shot[] = [];
  const minutes = Array.from({ length: key ? 85 : 89 }, (_, i) => i + 1);
  function add(visitor: boolean, goal: boolean, role = "", late = false) {
    const minute = late
      ? 87
      : minutes.splice(Math.floor(random() * minutes.length), 1)[0]!;
    shots.push({
      minute,
      away: visitor,
      goal,
      target: goal || random() < 0.38,
      role,
    });
  }
  for (let i = 0; i < home; i++)
    add(
      false,
      true,
      i < goals ? "Goal" : i < goals + assists ? "Assist" : "",
      key && i === 0 && home === 2,
    );
  for (let i = 0; i < away; i++) add(true, true);
  if (key && home === 1) add(false, false, "Chance", true);
  for (const visitor of [false, true]) {
    const count = 5 + Math.floor(random() * 8);
    for (let i = 0; i < count; i++)
      add(visitor, false, !visitor && i < 2 ? "Shot" : "");
  }
  return {
    day,
    opponent,
    home,
    away,
    goals,
    assists,
    rating,
    possession: 40 + Math.floor(random() * 21),
    shots: shots.sort((a, b) => a.minute - b.minute),
  };
}
export const nextFixture = (s: Slot) =>
  s.top ? schedule(s).upcoming[0] : undefined;
export const matchDate = (s: Slot) =>
  s.top
    ? (nextFixture(s)?.day ?? seasonEnd(s.year))
    : fixtureDay(s.year, s.games);
export const seasonOver = (s: Slot) =>
  s.top
    ? !nextFixture(s) && s.today >= seasonEnd(s.year)
    : s.games >= seasonLength;
function venue(s: Slot) {
  const f = nextFixture(s);
  if (!f) return undefined;
  const id = s.career!.active.id;
  return { cup: f.cup, travel: f.away === id, rival: clubFor(other(f, id))! };
}
export function previewMatch(s: Slot) {
  const { report, prompt } = match(
    s,
    opponentOf(s),
    undefined,
    undefined,
    venue(s),
  );
  return {
    sheet: report.detail!.sheet,
    prompt,
    starting: report.detail!.on === 0,
  };
}
export function fresh(
  name: string,
  id: string,
  seed: number,
  profile?: PlayerProfile,
  version: string = databaseVersion,
) {
  return {
    ...createCareer(name),
    stories: undefined as import("./stories.ts").Stories | undefined,
    living: undefined as import("./living.ts").Living | undefined,
    pools: undefined as import("./living.ts").Registry | undefined,
    top: undefined as number[] | undefined,
    id,
    seed: seed >>> 0,
    rng: seed >>> 0,
    engineVersion,
    databaseVersion: version,
    sheet: undefined as Sheet | undefined,
    staff: undefined as Staff | undefined,
    career: undefined as StartInfo | undefined,
    // Contract rates stay zero in the preview until a club supplies them. Amounts in cents.
    balance: 0,
    market: undefined as Market | undefined,
    academy: undefined as Academy | undefined,
    circuit: undefined as Circuit | undefined,
    medical: undefined as Injury[] | undefined,
    legacy: undefined as Legacy | undefined,
    international: undefined as International | undefined,
    media: undefined as Media | undefined,
    finance: undefined as Finance | undefined,
    retired: false,
    life: undefined as Life | undefined,
    weeklyWage: 0,
    weeklyCost: 0,
    revision: 0,
    weekEnd: fixtureDay(2026, 0) + 4,
    weeks: 0,
    pending: null as null | "moment",

    profile,
    year: 2026,
    today: fixtureDay(2026, 0) - 3,
    until: 0,
    pace: "Day" as Speed,
    games: 0,
    apps: 0,
    goals: 0,
    assists: 0,
    energy: 100,
    history: [] as Season[],
    reports: [] as Report[],
    ratings: [] as number[],
    points: leagueOf({ databaseVersion: version }).map(() => 0),
    training: undefined as Training | undefined,
    trained: false,
    skill: 0,
    read: false,
  };
}
export type Slot = ReturnType<typeof fresh>;
export const demo = {
  ...fresh("Eren Kaya", "demo", 20261223, undefined, "preview-1"),
  games: 12,
  apps: 12,
  weeks: 14,
  weekEnd: fixtureDay(2026, 12) + 4,
  today: fixtureDay(2026, 12) - 3,
  goals: 8,
  assists: 4,
  energy: 92,
  ratings: [7.4, 8.2, 6.8, 7.9, 8.5],
  points: [26, 23, 28, 18, 16, 13],
};

export type Command =
  | AcademyCommand
  | PassportCommand
  | LegacyCommand
  | MediaCommand
  | FinanceCommand
  | LifeCommand
  | { kind: "retire" }
  | { kind: "rehab"; plan: Protocol }
  | MarketCommand
  | { kind: "respond"; yes: boolean }
  | { kind: "advance"; speed: Speed }
  | { kind: "plan"; plan: Routine; focus: Skill }
  | { kind: "session"; session: Session; focus: Skill }
  | { kind: "train"; recovery: boolean }
  | { kind: "simulate" | "moment" | "inbox" | "cancel" }
  | { kind: "play"; pass: boolean };
export function deadline(s: Slot, speed: Speed) {
  const fixture = matchDate(s);
  if (s.top && speed === "Season") return seasonEnd(s.year);
  return speed !== "Weekly" && s.pace === speed && s.until > s.today
    ? s.until
    : targetDay(s.today, fixture, s.year, speed);
}
export function chance(s: Slot, pass: boolean) {
  return Math.min(
    95,
    Math.round((pass ? 81 : 60) + (s.energy - 90) * 0.45 + s.skill * 1.5),
  );
}
export function opponentOf(s: Slot, offset = 0) {
  if (s.top) {
    const f = schedule(s).upcoming[offset];
    if (!f) return 1;
    const rival = other(f, s.career!.active.id);
    const index = members(s.career!.active.id, s.top).findIndex(
      (c) => c.id === rival,
    );
    return index > 0 ? index : leagueOf(s).length;
  }
  return 1 + ((s.games + offset + 3) % (leagueOf(s).length - 1));
}
// A monotonically increasing deadline prevents repeat payouts when changing speed.
// Add weekly systems here as their balance rules are implemented.
function calendarTo(s: Slot, today: number, active = true) {
  if (active && s.academy && s.medical?.[0]?.weeks && !s.medical[0].plan) {
    const [h, ...old] = s.medical;
    s = {
      ...rehab(s, "Standard"),
      medical: [{ ...h, plan: "Standard" }, ...old],
    };
  }
  let { weeks, weekEnd } = s;
  for (let day = s.today + 1; day <= today; day++) {
    if (active) s = { ...s, energy: Math.min(100, s.energy + 2) };
    if (day === weekEnd) {
      const before = s;
      let fees = 0;
      if (active) {
        s = personalWeek(s, day, (cost) => {
          fees += cost;
        });
        if (s.academy) s = school(s, day);
        if (s.medical?.[0]?.day === day) today = day;
        if (condition(s, day) !== "Fit") s = { ...s, trained: false };
        else {
          if (!s.academy && trainingIncident(s, day)) {
            s = { ...s, medical: diagnose(s, day, "Training"), read: false };
            today = day; // Stop fast-forward so the player can choose a recovery plan.
          }
        }
      }
      s = payroll(before, s, day, active, fees);
      weeks++;
      weekEnd += 7;
    }
    if (active) {
      s = internationalDay(s, day);
      if (s.circuit) s = continentalDay(s, day);
      if (s.circuit?.games[0]?.day === day) today = day;
    }
  }
  return { ...s, today, weeks, weekEnd };
}
export function step(s: Slot, cmd: Command, expectedRevision: number): Slot {
  const next=stepCareer(s,cmd,expectedRevision)
  return next===s?s:expire767(next)
}
function stepCareer(s: Slot, cmd: Command, expectedRevision: number): Slot {
  if (expectedRevision !== s.revision) return s;
  if (s.retired) {
    if (cmd.kind !== "legacy" || !canReturn(s)) return s;
    if (cmd.action === "close")
      return {
        ...s,
        legacy: { ...s.legacy, closed: true },
        revision: s.revision + 1,
      };
    if (cmd.action !== "comeback") return s;
    const prepared = returnOffer(s);
    const back = step(prepared, { kind: "advance", speed: s.pace }, s.revision);
    return back === prepared ? s : summerRole(back, "comeback");
  }
  const fixture = matchDate(s),
    ended = seasonOver(s),
    matchday = !ended && fixture === s.today;
  const opponent = opponentOf(s);
  let rng = s.rng;
  function commit(patch: Partial<Slot>): Slot {
    return { ...s, ...patch, rng, revision: s.revision + 1 };
  }
  if (cmd.kind === "inbox") return s.read ? s : commit({ read: true });
  if (cmd.kind === "cancel") return s.pending ? commit({ pending: null }) : s;
  if (s.pending && cmd.kind !== "play") return s;
  if (cmd.kind === "academy" || cmd.kind === "passport") {
    if (ended || (s.sheet && cmd.kind === "academy" && cmd.action === "switch"))
      return s;
    const result =
      cmd.kind === "academy" ? academyAction(s, cmd) : passportAction(s, cmd);
    return result ? commit(result) : s;
  }
  if (cmd.kind === "media") {
    const a = answerMedia(s, cmd);
    return a ? commit(a) : s;
  }
  if (cmd.kind === "rehab") {
    if (!canChoose(s) || !Object.hasOwn(protocols, cmd.plan)) return s;
    const [record, ...history] = s.medical!;
    return commit({
      ...(s.academy && record!.weeks ? rehab(s, cmd.plan) : {}),
      medical: [{ ...record!, plan: cmd.plan }, ...history],
    });
  }
  if (cmd.kind === "legacy") {
    if (
      !ended ||
      !s.career ||
      ageOf(s) < 30 ||
      farewell(s) ||
      mustSign(s) ||
      !["farewell", "coach"].includes(cmd.action)
    )
      return s;
    const next = step(s, { kind: "advance", speed: s.pace }, s.revision);
    if (
      next === s ||
      (cmd.action === "coach" &&
        ["Player-coach", "Loan"].includes(next.career!.active.kind))
    )
      return s;
    return summerRole(next, cmd.action);
  }
  if (cmd.kind === "retire")
    return ended && s.career && ageOf(s) >= 30
      ? mediaRetire(archive(commit({})))
      : s;
  if (cmd.kind === "finance") {
    const result = transact(s, cmd);
    return result ? commit(result) : s;
  }
  if (cmd.kind === "life") {
    const changed = decide(s, cmd);
    return changed
      ? commit(personalPayment(s, changed, cmd.action === "hire"))
      : s;
  }
  if (cmd.kind === "market") {
    const dice = stream(rng);
    const result = negotiate(s, cmd, dice.random);
    if (!result) return s;
    rng = dice.state;
    return mediaMarket(s, commit(result), cmd);
  }
  if (cmd.kind === "respond") {
    if (matchday || ended) return s;
    const dice = stream(rng);
    const result = respond(s, cmd.yes, dice.random);
    if (!result) return s;
    rng = dice.state;
    return commit(result);
  }
  if (cmd.kind === "plan") {
    if (
      !s.career ||
      ended ||
      !Object.hasOwn(routines, cmd.plan) ||
      !disciplines.includes(cmd.focus)
    )
      return s;
    const t = trainingOf(s);
    const l = lifeOf(s);
    const reset = t.plan !== cmd.plan || t.focus === cmd.focus;
    if (
      reset &&
      t.plan === cmd.plan &&
      l.time.every((v, i) => v === presets[cmd.plan]![i])
    )
      return s;
    return commit({
      life: reset ? { ...l, time: [...presets[cmd.plan]!] } : l,
      training: { ...t, plan: cmd.plan, focus: cmd.focus },
    });
  }
  if (cmd.kind === "session") {
    if (s.academy) return s;
    if (
      !s.career ||
      ended ||
      !["Practice", "Weakest skill", "Rest"].includes(cmd.session)
    )
      return s;
    const result = perform(s, cmd.session, cmd.focus);
    return result ? commit(result) : s;
  }
  if (cmd.kind === "train") {
    if (s.career) return s;
    if (s.trained || (!cmd.recovery && s.energy < 10)) return s;
    return commit({
      trained: true,
      skill: s.skill + Number(!cmd.recovery),
      energy: Math.min(100, s.energy + (cmd.recovery ? 20 : -10)),
    });
  }
  if (cmd.kind === "advance") {
    const speed = cmd.speed,
      until = deadline(s, speed);
    if (matchday) return s;
    if (ended) {
      if (mustSign(s) || (farewell(s) && s.legacy?.returned !== s.year + 1))
        return s;
      const year = s.year + 1;
      const dice = stream(rng);
      const annual = s.career ? develop(s, dice.random()) : undefined;
      rng = dice.state;
      let career = annual?.career;
      if (
        career?.future &&
        s.profile &&
        s.profile.age + year - 2026 >= career.future.join
      ) {
        career = {
          active: career.future,
          signed: year,
          bio: signBio(career.bio, career.future),
        };
      }
      const registration = career ? rollover(s, career) : undefined;
      career = registration?.career;
      const summer = bonusPayment(
        calendarTo(s, fixtureDay(year, 0) - 3, false),
        registration?.credit ?? 0,
      );
      const top = s.top ? nextTop(s) : career ? initialTop() : undefined;
      return mediaSummer(
        s,
        commit({
          ...summer,
          circuit:
            s.circuit && career
              ? summerCircuit(s, career.active.id)
              : undefined,
          academy: s.academy
            ? { ...s.academy, tired: 15, base: s.academy.base * 0.82 }
            : undefined,
          market: registration?.market,

          training: annual?.training,
          sheet: undefined,
          staff:
            s.staff && career?.active.id === s.career?.active.id
              ? { ...s.staff, asked: !!s.staff.remaining, note: undefined }
              : undefined,
          top,
          career,
          weeklyWage: career ? career.active.wage * 100 : s.weeklyWage,
          history: [
            {
              ...summary(s),
              progress: annual?.review,
              outcome: s.top ? finish(s) : undefined,
            },
            ...s.history,
          ],
          year,
          today: fixtureDay(year, 0) - 3,
          until: 0,
          games: 0,
          apps: 0,
          ratings: [],
          points: leagueOf({ ...s, career, top }).map(() => 0),
          goals: 0,
          assists: 0,
          energy: 100,
          trained: false,
          read: false,
        }),
      );
    }
    const today = Math.min(fixture, until);
    const advanced = syncTable(
      commit({
        ...calendarTo(s, today),
        pace: speed,
        until,
      }),
    );
    if (
      advanced.career &&
      advanced.today === fixture &&
      !seasonOver(advanced)
    ) {
      const dice = stream(advanced.rng);
      dice.random(); // match day form
      return {
        ...advanced,
        read: false,
        sheet: chooseTeam(
          advanced,
          createWorld(s.seed, s.year, s.pools),
          dice.random(),
          nextFixture(advanced)?.cup,
        ),
      };
    }
    if (advanced.career && seasonOver(advanced)) {
      const dice = stream(advanced.rng);
      const reviewed = reviewDeadline(advanced, dice.random);
      return mediaMarket(
        advanced,
        seasonAwards(closeBooks({ ...reviewed, rng: dice.state })),
      );
    }
    return advanced;
  }

  if (!matchday) return s;
  if (cmd.kind === "moment") return commit({ pending: "moment" });

  if (cmd.kind === "play" && !s.pending) return s;
  const result = match(
    s,
    opponent,
    cmd.kind === "play" ? cmd.pass : undefined,
    undefined,
    venue(s),
  );
  rng = result.rng;
  const { report, teamChange } = result;
  const f = nextFixture(s);
  if (f) tagReport(s, report, f);
  const { home, away, goals, assists, rating } = report;
  const d = report.detail!,
    duration = d.off - d.on;
  const pts = home === away ? 1 : home > away ? 3 : 0;
  const pens = report.fixture?.pens;
  const won = pens ? pens[0] > pens[1] : pts === 3,
    lost = pens ? pens[0] < pens[1] : pts === 0;
  let career = s.career;
  if (career) {
    const bio = career.bio;
    const bound = (v: number) => Math.max(0, Math.min(100, v));
    const normal = (v: number, target: number) => bound(v) * 0.9 + target * 0.1;
    const form = duration ? (rating >= 7 ? 2 : rating < 6.2 ? -2 : 0) : 0;
    const prime =
      bio.mode === "Prime time" &&
      s.year === 2026 &&
      duration > 0 &&
      (s.apps ?? s.ratings.length) === 9 &&
      [...s.ratings, rating].filter(Boolean).reduce((a, v) => a + v, 0) <
        6.5 * (s.ratings.length + Number(!!duration));
    career = {
      ...career,
      bio: {
        ...bio,
        morale: normal(
          bio.morale + (won ? 3 : lost ? -3 : 0) + form - (prime ? 8 : 0),
          60,
        ),
        trust: normal(
          bio.trust + form - (d.red ? 5 : 0) - (prime ? 10 : 0),
          50,
        ),
        focus: normal(bio.focus, 60),
        teammates: normal(bio.teammates + teamChange, 50),
        fame: bound(bio.fame + Number(rating >= 8) - Number(d.red)),
        injury: normal(bio.injury, 20),
      },
    };
  }
  const after = Math.max(0, s.energy - Math.round((12 * duration) / 90));
  const medical = medicalAfter(s, d.injury);
  if (s.academy && career && medical?.[0]?.weeks && d.injury) {
    const weeks = medical[0].weeks;
    career.bio.morale = Math.max(
      0,
      career.bio.morale - Math.min(20, 2 + weeks),
    );
    s = {
      ...s,
      academy: {
        ...s.academy,
        mind: {
          ...s.academy.mind,
          confidence: Math.max(
            1,
            s.academy.mind.confidence! - Math.min(2, weeks * 0.08),
          ),
        },
      },
    };
  }
  if (d.injury && medical) {
    const r = medical[0]!;
    d.reason =
      r.name +
      " · Initial estimate " +
      (dates(r).back - r.day) +
      " days out. Open Medical for recovery options.";
  }
  const played = commit({
    medical,
    sheet: undefined,
    staff: d.sheet ? afterGame(s, d.sheet) : undefined,
    career,
    pending: null,
    reports: [report, ...s.reports],
    games: s.games + 1,
    apps: (s.apps ?? s.games) + Number(duration > 0),
    goals: s.goals + goals,
    assists: s.assists + assists,
    ratings: duration ? [...s.ratings, rating] : s.ratings,
    energy: Math.round(after * 0.9 + 8),
    trained: s.career ? s.trained : false,
    read: false,
    points: s.top
      ? s.points
      : s.points.map(
          (p, i) =>
            p +
            (i === 0 ? pts : i === opponent ? (pts === 1 ? 1 : 3 - pts) : 1),
        ),
  });
  let synced = coverMatch(syncTable(played));
  if (farewell(s) && !nextFixture(synced))
    synced = publish(
      synced,
      "Final match",
      s.playerName +
        " receives a standing ovation at the end of the farewell season.",
    );
  if (synced.career && seasonOver(synced)) {
    const dice = stream(synced.rng);
    const reviewed = reviewDeadline(synced, dice.random);
    return mediaMarket(
      synced,
      seasonAwards(closeBooks({ ...reviewed, rng: dice.state })),
    );
  }
  return synced;
}
function syncTable(s: Slot) {
  if (!s.top) return s;
  const rows = schedule(s).league.rows;
  return {
    ...s,
    points: members(s.career!.active.id, s.top).map(
      (c) => rows.find((r) => r.id === c.id)!.pts,
    ),
  };
}
export function signCareer(
  name: string,
  id: string,
  seed: number,
  profile: PlayerProfile,
  origin: Origin,
  offerId: number,
  interimId?: number,
  trialPass?: boolean,
): Slot {
  const { bio, offers, state } = prepare(
    seed,
    profile.age,
    profile.nation,
    origin,
  );
  const selected = offers.find((o) => o.id === offerId);
  if (!selected) throw Error("Unknown offer");
  const future = selected.join > profile.age ? selected : undefined;
  const active = future
    ? offers.find((o) => o.id === interimId && o.kind !== "Foreign club")
    : selected;
  if (!active) throw Error("Choose a home academy");
  const career: StartInfo = {
    bio: signBio(bio, active),
    active: future ? { ...active, years: future.join - profile.age } : active,
    future,
    signed: 2026,
  };
  const slot: Slot = {
    ...fresh(name, id, seed, profile),
    career,
    energy: 80,
    rng: state,
    weeklyWage: active.wage * 100,
    points: divisionOf(active.id).map(() => 0),
  };
  if (active.kind === "One-week trial") {
    if (trialPass === undefined) throw Error("Complete the trial first");
    const trial = trialGame(slot, trialPass);
    if (trial.reports[0]!.rating < 7) throw Error("Trial unsuccessful");
    career.trialRating = trial.reports[0]!.rating;
    slot.rng = trial.rng;
  }
  slot.top = initialTop();
  slot.training = trainingOf(slot);
  return slot;
}
// Use the same preview match decision without adding the trial to league totals.
function trialGame(slot: Slot, pass: boolean) {
  const roll = stream(slot.rng);
  const win = roll.random() * 100 < chance(slot, pass);
  const report = generate(
    roll.random,
    fixtureDay(2026, 0),
    opponentOf(slot),
    win ? 2 : 1,
    1,
    Number(win && !pass),
    Number(win && pass),
    win ? (pass ? 8.3 : 8.9) : 6.7,
    true,
  );
  return { reports: [report], rng: roll.state };
}
export function trialResult(state: number, pass: boolean) {
  return trialGame(
    { ...fresh("Trial", "trial", 0), rng: state, energy: 80 },
    pass,
  ).reports[0]!;
}
