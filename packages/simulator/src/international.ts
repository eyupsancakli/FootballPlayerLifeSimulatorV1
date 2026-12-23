import type { Slot } from "./engine.ts";
import { fixtureDay } from "./calendar.ts";
import { finish, schedule, seasonEnd } from "./competitions.ts";
import { stream, type Report } from "./match.ts";
import { condition } from "./medical.ts";
import { publish } from "./media.ts";
import { nations } from "./rules.ts";
import { canonical, clubFor } from "./start.ts";
import { ageOf } from "./training.ts";

export const windows = [6, 12, 19, 20, 21, 30];
export const internationalStages = [
  "Qualifier 1",
  "Qualifier 2",
  "Qualifier 3",
  "Quarter-final",
  "Semi-final",
  "Final",
];
const roles = [
  "Starting XI",
  "Substitute",
  "Unused",
  "Not selected",
  "Unavailable",
  "Before update",
] as const;
type Role = (typeof roles)[number];
export type Level = "U21" | "Senior";
type Game = {
  day: number;
  opponent: string;
  for: number;
  against: number;
  pens?: [number, number];
  role: Role;
  minutes: number;
  goals: number;
  assists: number;
  rating: number;
};
type Campaign = { year: number; level: Level; games: Game[] };
export type Honour = { day: number; title: string; detail: string };
export type International = { campaigns: Campaign[]; awards: Honour[] };
export const honours = (s: Slot): International =>
  s.international ?? { campaigns: [], awards: [] };
export const countryOf = (s: Slot) => canonical(s.profile!.nation);
export const tournament = (year: number) =>
  (year + 1) % 4 === 2
    ? "World Cup"
    : (year + 1) % 4 === 0
      ? "Champions Cup"
      : "Nations Shield";
export const windowDay = (year: number, index: number) =>
  fixtureDay(year, 0) + windows[index]! * 7;
const average = (a: number[]) =>
  a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
const clamp = (v: number) => Math.min(100, Math.max(0, v));
function strength(country: string) {
  if (
    [
      "Brazil",
      "France",
      "England",
      "Spain",
      "Argentina",
      "Germany",
      "Italy",
    ].includes(country)
  )
    return 16;
  if (
    ["Portugal", "Belgium", "Netherlands", "Uruguay", "Croatia"].includes(
      country,
    )
  )
    return 15;
  if (["Ireland", "Qatar", "Saudi Arabia"].includes(country)) return 12;
  return 13.5;
}
export function currentCampaign(s: Slot): Campaign {
  const last = honours(s).campaigns[0];
  if (last?.year === s.year) return last;
  const youth =
    ageOf(s) <= 21 &&
    last?.level !== "Senior" &&
    s.career!.bio.rating < strength(countryOf(s));
  return { year: s.year, level: youth ? "U21" : "Senior", games: [] };
}
export function selection(s: Slot, c = currentCampaign(s)) {
  const b = s.career!.bio,
    form = s.ratings.slice(-5);
  const target = strength(countryOf(s)) - (c.level === "U21" ? 3.3 : 0);
  const score =
    b.rating +
    (form.length ? (average(form) - 6.6) * 1.25 : -0.7) +
    Math.min(0.6, form.length * 0.12) +
    (s.energy - 80) * 0.015;
  return {
    target,
    score,
    chance: Math.max(
      0.015,
      Math.min(0.985, 1 / (1 + Math.exp((target - score) * 1.5))),
    ),
  };
}
function score(random: () => number, a: string, b: string, bonus = 0) {
  let n = 0;
  for (let i = 0; i < 7; i++)
    n += Number(random() < 0.18 + (strength(a) - strength(b)) * 0.014 + bonus);
  return n;
}
export const wonGame = (g: Game) =>
  g.pens ? g.pens[0] > g.pens[1] : g.for > g.against;
// Four qualifying groups. Rebuild the other fifteen nations' results from the draw.
// The player's own results always come from the saved campaign.
export function draw(s: Slot, c = currentCampaign(s)) {
  const country = countryOf(s);
  const rand = stream(
    s.seed ^ Math.imul(c.year, 71371) ^ (c.level === "U21" ? 439 : 0),
  ).random;
  const others = Object.keys(nations)
    .filter((n) => n !== country)
    .map((name) => ({ name, lot: rand() }))
    .sort((a, b) => a.lot - b.lot)
    .map((x) => x.name);
  const teams = [country, ...others.slice(0, 15)];
  const groups = Array.from({ length: 4 }, (_, i) =>
    teams
      .slice(4 * i, 4 * i + 4)
      .map((name) => ({ name, played: 0, pts: 0, gf: 0, ga: 0 })),
  );
  const n = c.games.length;
  for (let round = 0; round < Math.min(n, 3); round++) {
    for (const group of groups) {
      const rest = [1, 2, 3].filter((i) => i !== round + 1);
      for (const [a, b] of [[0, round + 1], rest] as number[][]) {
        const x = group[a!]!,
          y = group[b!]!;
        const gf =
          x.name === country
            ? c.games[round]!.for
            : score(rand, x.name, y.name);
        const ga =
          x.name === country
            ? c.games[round]!.against
            : score(rand, y.name, x.name);
        x.played++;
        y.played++;
        x.gf += gf;
        x.ga += ga;
        y.gf += ga;
        y.ga += gf;
        x.pts += gf > ga ? 3 : gf === ga ? 1 : 0;
        y.pts += gf < ga ? 3 : gf === ga ? 1 : 0;
      }
    }
  }
  for (const g of groups)
    g.sort((a, b) => b.pts - a.pts || b.gf - b.ga - a.gf + a.ga || b.gf - a.gf);
  const table = groups[0]!;
  if (n < 3) return { table, next: teams[n + 1], status: "Qualifying" };
  let bracket = [0, 1, 2, 3, 1, 0, 3, 2].map((i, j) => groups[i]![j % 2]!.name);
  if (!bracket.includes(country)) return { table, status: "Did not qualify" };
  for (let i = 3; i < n; i++) {
    const winners: string[] = [];
    for (let j = 0; j < bracket.length; j += 2) {
      const a = bracket[j]!,
        b = bracket[j + 1]!;
      if (a === country || b === country) {
        if (!wonGame(c.games[i]!))
          return { table, status: "Out · " + internationalStages[i] };
        winners.push(country);
      } else {
        const d = score(rand, a, b) - score(rand, b, a);
        winners.push(d > 0 || (!d && rand() < 0.5) ? a : b);
      }
    }
    bracket = winners;
  }
  return {
    table,
    next: bracket[bracket.indexOf(country) ^ 1],
    status: n === 6 ? "Champions" : internationalStages[n]!,
  };
}
export function caps(s: Slot, level: Level) {
  const games = honours(s)
    .campaigns.filter((c) => c.level === level)
    .flatMap((c) => c.games)
    .filter((g) => g.minutes > 0);
  return {
    apps: games.length,
    goals: games.reduce((t, g) => t + g.goals, 0),
    assists: games.reduce((t, g) => t + g.assists, 0),
    minutes: games.reduce((t, g) => t + g.minutes, 0),
    average: average(games.map((g) => g.rating)),
  };
}
function award(s: Slot, day: number, title: string, detail: string) {
  const h = honours(s);
  return publish(
    {
      ...s,
      today: day,
      international: { ...h, awards: [{ day, title, detail }, ...h.awards] },
    },
    "Awards",
    title + " · " + detail,
  );
}
function internationalMatch(s: Slot, day: number, legacy: boolean): Slot {
  const c = currentCampaign(s),
    i = c.games.length,
    opponent = draw(s, c).next;
  if (!opponent) return s;
  const rand = stream(s.seed ^ Math.imul(day, 104729)).random;
  const b = s.career!.bio,
    nation = countryOf(s);
  const { chance } = selection(s, c);
  const role: Role = legacy
    ? "Before update"
    : condition(s, day) !== "Fit"
      ? "Unavailable"
      : rand() > chance
        ? "Not selected"
        : rand() < 0.3 + 0.64 * chance
          ? "Starting XI"
          : rand() < 0.68
            ? "Substitute"
            : "Unused";
  const minutes =
    role === "Starting XI"
      ? rand() < 0.7
        ? 90
        : 65
      : role === "Substitute"
        ? 24
        : 0;
  const called = minutes > 0 || role === "Unused",
    first = called && !c.games.some((g) => g.minutes || g.role === "Unused");
  const gf = score(rand, nation, opponent, (minutes / 90) * 0.018),
    ga = score(rand, opponent, nation);
  const pos = b.position;
  const weight =
    pos === "GK"
      ? 0
      : pos === "ST"
        ? 0.32
        : ["LW", "RW", "AM"].includes(pos)
          ? 0.2
          : pos === "CM"
            ? 0.1
            : 0.045;
  let goals = 0,
    assists = 0;
  for (let j = 0; j < gf; j++) {
    const u = rand() * 90;
    if (u < weight * minutes) goals++;
    else if (u < (weight + (pos === "GK" ? 0.01 : 0.14)) * minutes) assists++;
  }
  const rating = minutes
    ? Math.min(
        10,
        Math.round(
          (6.1 +
            rand() +
            goals * 0.9 +
            assists * 0.6 +
            (gf > ga ? 0.3 : 0) +
            (!ga && weight < 0.1 ? 0.6 : 0)) *
            10,
        ) / 10,
      )
    : 0;
  const game: Game = {
    day,
    opponent,
    for: gf,
    against: ga,
    role,
    minutes,
    goals,
    assists,
    rating,
  };
  if (i >= 3 && gf === ga) game.pens = rand() < 0.5 ? [5, 4] : [4, 5];
  const h = honours(s),
    campaign = { ...c, games: [...c.games, game] };
  const campaigns = [campaign, ...h.campaigns.filter((x) => x.year !== c.year)];
  let out: Slot = { ...s, international: { ...h, campaigns } };
  if (legacy) return out;
  out = {
    ...out,
    today: day,
    energy: Math.max(0, s.energy - (called ? 10 : 0)),
    career: first
      ? {
          ...s.career!,
          bio: { ...b, fame: clamp(b.fame + 10), morale: clamp(b.morale + 10) },
        }
      : s.career,
  };
  const title = nation + " " + c.level;
  out = publish(
    out,
    "International",
    (first ? "Call-up · " : "") +
      title +
      " " +
      gf +
      "–" +
      ga +
      " " +
      opponent +
      (game.pens ? " (" + game.pens.join("–") + " pens)" : "") +
      " · " +
      role +
      (minutes ? " · " + minutes + " min" : ""),
  );
  if (i === 5 && wonGame(game) && campaign.games.some((g) => g.minutes))
    out = award(out, day, tournament(s.year), title + " · Champions");
  return out;
}
export function internationalDay(s: Slot, day: number) {
  if (!s.career || !s.top) return s;
  const week = (day - fixtureDay(s.year, 0)) / 7;
  const slot = windows.indexOf(week);
  if (slot >= 0) {
    // Existing saves enter the draw without retroactive personal caps or bonuses.
    for (let i = currentCampaign(s).games.length; i <= slot; i++) {
      const old = s;
      s = internationalMatch(s, windowDay(s.year, i), i < slot);
      if (s === old) break;
    }
  }
  const date = new Date(day * 86400000);
  if (date.getUTCDate() === 1) s = monthAward(s, day - 1);
  return s;
}
// Club match ratings favour attacking actions. Compare roles on a common scale.
export function awardStandards(s: Slot, day: number) {
  const pos = s.career!.bio.position;
  const adjustment =
    pos === "GK"
      ? 0.75
      : ["CB", "LB", "RB", "DM"].includes(pos)
        ? 0.5
        : pos === "ST"
          ? 0
          : 0.22;
  const yearDraw = stream(s.seed ^ Math.imul(s.year, 9301)).random;
  const monthDraw = stream(
    s.seed ^
      Math.imul(new Date(day * 86400000).getUTCMonth() + 12 * s.year, 4099),
  ).random;
  const cut = (v: number) => Math.round((v - adjustment) * 100) / 100;
  return {
    month: cut(8.55 + monthDraw() * 0.8),
    team: cut(7.7 + yearDraw() * 0.25),
    player: cut(8.05 + yearDraw() * 0.35),
    world: cut(8.35 + yearDraw() * 0.3),
  };
}
function monthAward(s: Slot, end: number) {
  const d = new Date(end * 86400000);
  const start = end - d.getUTCDate() + 1;
  const games = s.reports
    .slice(0, s.games)
    .filter((r) => r.day >= start && r.day <= end && r.rating > 0);
  const avg = average(games.map((r) => r.rating));
  if (
    games.length < 2 ||
    games.reduce(
      (sum, r) => sum + (r.detail ? r.detail.off - r.detail.on : 90),
      0,
    ) < 120 ||
    avg < awardStandards(s, end).month
  )
    return s;
  return award(
    s,
    end,
    "Player of the Month",
    clubFor(s.career!.active.id)!.name + " · " + avg.toFixed(2) + " average",
  );
}
export function seasonAwards(s: Slot) {
  if (!s.career || !s.top) return s;
  const board = schedule(s),
    club = board.club.name,
    day = seasonEnd(s.year);
  const reports = s.reports.slice(0, s.games).filter((r) => !r.fixture?.cup);
  const games = reports.filter((r) => r.rating > 0);
  const avg = average(games.map((g) => g.rating));
  const regular =
    games.length > 0 && games.length >= Math.ceil(reports.length * 0.5);
  const bar = awardStandards(s, day);
  const goals = games.reduce((a, g) => a + g.goals, 0);
  let out = monthAward(s, day);
  function give(title: string, note: string) {
    out = award(out, day, title, club + " · " + note);
  }
  if (games.length && board.rank === 1)
    give("League champions", board.tier ? "Division " + board.tier : "Academy");
  if (board.cupWinner === board.club.id && s.apps)
    give("Cup winners", "Domestic cup");
  if (regular && avg >= bar.team)
    give("Team of the Season", s.career.bio.position + " · " + avg.toFixed(2));
  if (regular && avg >= bar.player)
    give("Player of the Season", avg.toFixed(2) + " league average");
  // Allocate opponents' actual league goals to simulated scorers, including the player's teammates.
  let best = 0;
  for (const row of board.league.rows) {
    const count = row.gf - (row.id === board.club.id ? goals : 0);
    const rand = stream(s.seed ^ Math.imul(row.id, 73693) ^ s.year).random;
    const scorers = Array<number>(16).fill(0);
    for (let j = 0; j < count; j++) {
      const index = rand() < 0.28 ? 0 : 1 + Math.floor(rand() * 15);
      best = Math.max(best, ++scorers[index]!);
    }
  }
  if (goals && goals >= best)
    give(
      "Golden Boot",
      goals + " league goals" + (goals === best ? " · shared" : ""),
    );
  const senior = currentCampaign(s);
  if (
    regular &&
    board.tier === 1 &&
    avg >= bar.world &&
    s.career.bio.rating >= 16 &&
    senior.level === "Senior" &&
    senior.games.some((g) => g.minutes) &&
    s.career.bio.fame >= 60
  )
    give(
      "World Player of the Year",
      avg.toFixed(2) + " league average · senior international",
    );
  return out;
}
export function records(s: Slot) {
  const all = [s, ...s.history];
  const best = (stat: (r: (typeof all)[number]) => number) =>
    all.reduce((a, x) => (stat(x) > stat(a) ? x : a));
  const goals = best((x) => x.goals),
    assists = best((x) => x.assists);
  const clubs = new Map<
    number,
    {
      name: string;
      apps: number;
      goals: number;
      assists: number;
      best?: Report;
    }
  >();
  for (const r of s.reports) {
    if (r.clubId === undefined) continue;
    const row = clubs.get(r.clubId) ?? {
      name: clubFor(r.clubId)!.name,
      apps: 0,
      goals: 0,
      assists: 0,
      best: undefined,
    };
    row.apps += Number(r.rating > 0);
    row.goals += r.goals;
    row.assists += r.assists;
    if (
      r.home > r.away &&
      (!row.best || r.home - r.away > row.best.home - row.best.away)
    )
      row.best = r;
    clubs.set(r.clubId, row);
  }
  const past = s.history.flatMap((x) =>
    x.outcome ? [{ year: x.year, ...x.outcome }] : [],
  );
  if (s.top && s.today === seasonEnd(s.year) && !schedule(s).upcoming.length)
    past.unshift({ year: s.year, ...finish(s) });
  return {
    goals,
    assists,
    clubs: [...clubs].map(([id, row]) => {
      const seasons = past.filter((x) => x.club === id);
      return {
        ...row,
        id,
        titles: seasons.filter((x) => x.rank === 1).length,
        cups: seasons.filter((x) => x.cupWinner === id).length,
        points: seasons.sort((a, b) => b.points - a.points)[0],
      };
    }),
  };
}
export function validInternational(s: Slot) {
  const h = s.international!;
  const int = (v: number, max: number) =>
    Number.isInteger(v) && v >= 0 && v <= max;
  return (
    !!s.career &&
    !!h &&
    Array.isArray(h.awards) &&
    h.awards.every(
      (a) =>
        int(a.day, s.today) &&
        typeof a.title === "string" &&
        typeof a.detail === "string",
    ) &&
    Array.isArray(h.campaigns) &&
    h.campaigns.every(
      (c, j) =>
        int(c.year, s.year) &&
        c.year >= 2026 &&
        (!j || h.campaigns[j - 1]!.year > c.year) &&
        (c.level === "Senior" ||
          (c.level === "U21" && s.profile!.age + c.year - 2026 <= 21)) &&
        Array.isArray(c.games) &&
        c.games.length <= 6 &&
        c.games.every(
          (g, i) =>
            g.day === windowDay(c.year, i) &&
            g.day <= s.today &&
            Object.hasOwn(nations, g.opponent) &&
            g.opponent !== countryOf(s) &&
            roles.includes(g.role) &&
            int(g.for, 7) &&
            int(g.against, 7) &&
            int(g.minutes, 90) &&
            int(g.goals, g.for) &&
            int(g.assists, g.for - g.goals) &&
            Number.isFinite(g.rating) &&
            g.rating >= 0 &&
            g.rating <= 10 &&
            (g.role === "Starting XI" || g.role === "Substitute"
              ? g.minutes > 0 && g.rating > 0
              : !g.minutes && !g.goals && !g.assists && !g.rating) &&
            (i >= 3 && g.for === g.against
              ? Array.isArray(g.pens) &&
                g.pens.length === 2 &&
                g.pens.every((x) => int(x, 5)) &&
                g.pens[0] !== g.pens[1]
              : g.pens === undefined),
        ),
    )
  );
}
