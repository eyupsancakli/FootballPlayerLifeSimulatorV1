import {
  capBook,
  eventName,
  nationList,
  internationalLevels,
  regionOf,
} from "./circuit.ts";
import { MILESTONES, WEIGHT } from "./models.ts";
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
type Campaign = {
  country?: string;
  title?: string;
  year: number;
  level: Level;
  games: Game[];
};
export type Honour = { day: number; title: string; detail: string };
export type International = { campaigns: Campaign[]; awards: Honour[] };
export const honours = (s: Slot): International =>
  s.international ?? { campaigns: [], awards: [] };
export const countryOf = (s: Slot) =>
  s.circuit?.country ?? canonical(s.profile!.nation);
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
    s.career!.bio.rating <
      ((s.circuit && internationalLevels[countryOf(s)]) ||
        strength(countryOf(s)));
  return {
    ...(s.circuit
      ? { country: countryOf(s), title: eventName(countryOf(s), s.year) }
      : {}),
    year: s.year,
    level: youth ? "U21" : "Senior",
    games: [],
  };
}
export function selection(s: Slot, c = currentCampaign(s)) {
  const b = s.career!.bio,
    form = s.ratings.slice(-5);
  if (c.title) {
    const target =
      (internationalLevels[countryOf(s)] ?? strength(countryOf(s))) -
      (c.level === "U21" ? 3.3 : 0);
    const r = stream(
      s.seed ^
        Math.imul(Math.floor(s.year / 2), 733) ^
        b.position.charCodeAt(0),
    ).random;
    const depth =
      Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()) * 0.5;
    const recent = s.reports.slice(0, 5);
    const minutes = recent.reduce(
      (n, r) => n + (r.detail ? r.detail.off - r.detail.on : r.rating ? 90 : 0),
      0,
    );
    const rhythm =
      recent.length < 3
        ? 0
        : Math.max(-0.4, Math.min(0.22, (minutes / recent.length - 45) / 130));
    const score =
      b.rating +
      rhythm +
      (b.morale - 60) * 0.012 +
      (clubFor(s.career!.active.id)!.level * 5 - 70) * 0.015 +
      Math.min(60, capBook(s).senior) * 0.006 +
      (form.length
        ? Math.max(-0.55, Math.min(0.55, (average(form) - 6.95) * 0.55))
        : 0) -
      (s.games >= 5 && form.length < 3 ? 0.55 : 0) -
      Math.max(0, 60 - s.energy) * 0.02 -
      Math.max(0, 40 - b.legs) * 0.025 -
      depth;
    return {
      target,
      score,
      chance: s.circuit?.retired
        ? 0
        : 1 / (1 + Math.exp(-(score - target + 0.7) * 2)),
    };
  }
  const target = strength(countryOf(s)) - (c.level === "U21" ? 3.3 : 0);
  const score =
    b.rating +
    (form.length ? (average(form) - 6.6) * 1.25 : -0.7) +
    Math.min(0.6, form.length * 0.12) +
    (s.energy - 80) * 0.015;
  return {
    target,
    score,
    chance: s.circuit?.retired
      ? 0
      : Math.max(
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
// The first two dates decide qualification. Other nations' rankings are reconstructed
// from this draw's seed, never from the cursor used for a player's decisions.
export function campaignDay(c: Campaign, i: number) {
  return c.title
    ? fixtureDay(c.year, 0) + [42, 45, 84, 87, 133, 136, 143, 147, 210, 213][i]!
    : windowDay(c.year, i);
}
export function eventSize(title: string, year: number) {
  return (
    (
      {
        "World Nations Tournament": 48,
        "European Nations Cup": 24,
        "European Nations League": 16,
        "African Nations Cup": year === 2026 ? 24 : 28,
        "Oceania Nations Cup": 8,
        "Asian Nations Cup": 24,
      } as Record<string, number>
    )[title] ?? 16
  );
}
export function stageLabel(c: Campaign, i: number) {
  if (!c.title) return internationalStages[i]!;
  if (c.title === "Friendly") return "Friendly";
  if (i < 2) return "Qualifier " + (i + 1);
  if (i < 5) return "Group " + (i - 1);
  const size = eventSize(c.title, c.year),
    n = (size === 48 ? 32 : size > 16 ? 16 : size === 8 ? 4 : 8) / 2 ** (i - 5);
  return n === 2
    ? "Final"
    : n === 4
      ? "Semi-final"
      : n === 8
        ? "Quarter-final"
        : "Last " + n;
}
function finals(s: Slot, c: Campaign) {
  const country = c.country!,
    title = c.title!,
    n = c.games.length,
    region = regionOf(country),
    world = title === "World Nations Tournament";
  const r = stream(
    s.seed ^ Math.imul(c.year, 71371) ^ (c.level === "U21" ? 439 : 0),
  ).random;
  const power = (name: string) => internationalLevels[name] ?? 13.5;
  const shuffle = (a: string[]) =>
    a
      .map((name) => ({ name, lot: r() }))
      .sort((a, b) => a.lot - b.lot)
      .map((q) => q.name);
  const pool = shuffle(
    nationList.filter((t) => regionOf(t) === region && t !== country),
  );
  const table: {
    name: string;
    pts: number;
    gf: number;
    ga: number;
    played: number;
  }[] = [];
  if (title === "Friendly")
    return {
      table,
      next: n < 10 ? pool[n % pool.length] : undefined,
      status: title,
    };
  if (n < 2) return { table, next: pool[n], status: "Qualifying" };
  const size = eventSize(title, c.year);
  const teams: string[] = [];
  const quotas: Record<string, number> = world
    ? {
        Europe: 16,
        Africa: 9,
        Asia: 8,
        "South America": 6,
        "North America": 6,
        Oceania: 1,
      }
    : region === "South America"
      ? { "South America": 10, "North America": 6 }
      : { [region]: size };
  const spare: string[] = [];
  for (const k in quotas) {
    const list = [...new Set([...nationList, country])].filter(
      (t) => regionOf(t) === k,
    );
    const ranked = list
      .map((name) => {
        let pts = 0,
          diff = 0;
        for (let i = 0; i < 2; i++) {
          const opp = pool[i]!;
          const gap = power(name) - power(opp);
          const a =
            name === country
              ? c.games[i]!.for
              : score(r, name, opp, gap * 0.014);
          const b =
            name === country
              ? c.games[i]!.against
              : score(r, opp, name, -gap * 0.014);
          pts += a === b ? 1 : a > b ? 3 : 0;
          diff += a - b;
        }
        const host =
          world &&
          c.year === 2029 &&
          [
            "Spain",
            "Portugal",
            "Morocco",
            "Argentina",
            "Uruguay",
            "Paraguay",
          ].includes(name);
        return {
          name,
          value: host
            ? 100
            : pts + diff * 0.1 + power(name) * 0.15 + r() * 0.05,
        };
      })
      .sort((a, b) => b.value - a.value)
      .map((x) => x.name);
    teams.push(...ranked.slice(0, quotas[k]));
    spare.push(...ranked.slice(quotas[k], quotas[k]! + 1));
  }
  if (world) teams.push(...shuffle(spare).slice(0, 2));
  if (!teams.includes(country)) return { table, status: "Did not qualify" };
  const order = [country, ...shuffle(teams.filter((t) => t !== country))];
  const groups = Array.from({ length: size / 4 }, (_, i) =>
    order
      .slice(i * 4, i * 4 + 4)
      .map((name) => ({ name, played: 0, gf: 0, ga: 0, pts: 0 })),
  );
  const sort = (a: (typeof table)[number], b: (typeof table)[number]) =>
    b.pts - a.pts || b.gf - b.ga - a.gf + a.ga || b.gf - a.gf;
  for (let round = 0; round < Math.min(3, n - 2); round++) {
    for (const group of groups) {
      const rest = [1, 2, 3].filter((i) => i !== round + 1);
      for (const [a, b] of [[0, round + 1], rest]) {
        const x = group[a!]!,
          y = group[b!]!,
          saved = x.name === country ? c.games[round + 2] : undefined;
        const gf = saved?.for ?? score(r, x.name, y.name),
          ga = saved?.against ?? score(r, y.name, x.name);
        x.played++;
        y.played++;
        x.gf += gf;
        y.gf += ga;
        x.ga += ga;
        y.ga += gf;
        x.pts += gf === ga ? 1 : gf > ga ? 3 : 0;
        y.pts += gf === ga ? 1 : ga > gf ? 3 : 0;
      }
    }
  }
  groups.forEach((g) => g.sort(sort));
  table.push(...groups[0]!);
  if (n < 5) return { table, next: order[n - 1], status: "Group" };
  const count = size === 48 ? 32 : size > 16 ? 16 : size === 8 ? 4 : 8;
  let bracket = shuffle(
    [
      ...groups.flatMap((g) => g.slice(0, 2)),
      ...groups
        .map((g) => g[2]!)
        .sort(sort)
        .slice(0, count - size / 2),
    ].map((v) => v.name),
  );
  if (!bracket.includes(country)) return { table, status: "Out · Group" };
  for (let i = 5; i < n; i++) {
    const winners: string[] = [];
    for (let j = 0; j < bracket.length; j += 2) {
      const a = bracket[j]!,
        b = bracket[j + 1]!;
      if (a === country || b === country) {
        if (!wonGame(c.games[i]!))
          return { table, status: "Out · " + stageLabel(c, i) };
        winners.push(country);
      } else {
        const d = score(r, a, b) - score(r, b, a);
        winners.push(d > 0 || (!d && r() < 0.5) ? a : b);
      }
    }
    bracket = winners;
  }
  return {
    table,
    next: bracket[bracket.indexOf(country) ^ 1],
    status: bracket.length === 1 ? "Champions" : stageLabel(c, n),
  };
}
export function draw(s: Slot, c = currentCampaign(s)) {
  if (c.title) return finals(s, c);
  const country = c.country ?? countryOf(s);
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
  const { chance, score: standing, target } = selection(s, c);
  const role: Role = legacy
    ? "Before update"
    : s.circuit?.retired || condition(s, day) !== "Fit"
      ? "Unavailable"
      : (c.title && (s.energy < 35 || rand() < 0.12)) || rand() > chance
        ? "Not selected"
        : rand() <
            (c.title
              ? 1 / (1 + Math.exp(-(standing - target - 0.5) * 1.5))
              : 0.3 + 0.64 * chance)
          ? "Starting XI"
          : rand() < (b.position === "GK" ? 0.035 : 0.68)
            ? "Substitute"
            : "Unused";
  const minutes =
    role === "Starting XI"
      ? rand() < (b.position === "GK" ? 0.98 : 0.7)
        ? 90
        : 65
      : role === "Substitute"
        ? 24
        : 0;
  const called = minutes > 0 || role === "Unused",
    first = called && !c.games.some((g) => g.minutes || g.role === "Unused");
  const delta = c.title
    ? ((internationalLevels[nation] ?? 13.5) -
        (internationalLevels[opponent] ?? 13.5) -
        strength(nation) +
        strength(opponent)) *
      0.014
    : 0;
  const gf = score(rand, nation, opponent, (minutes / 90) * 0.018 + delta),
    ga = score(rand, opponent, nation, -delta);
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
  if (c.title !== "Friendly" && i >= (c.title ? 5 : 3) && gf === ga)
    game.pens = rand() < 0.5 ? [5, 4] : [4, 5];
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
  if (c.title && minutes && c.level === "Senior") {
    const count = capBook(out).senior,
      w = WEIGHT[c.title] ?? 1,
      bb = out.career!.bio;
    out = {
      ...out,
      career: {
        ...out.career!,
        bio: {
          ...bb,
          fame: clamp(
            b.fame +
              w * (0.25 + goals * 0.7 + assists * 0.3) * (1 - b.fame / 110) +
              (MILESTONES[count] ? 2 : 0),
          ),
          morale: clamp(b.morale + (MILESTONES[count] ? 8 : 0)),
          legs: ageOf(s) >= 30 ? clamp(b.legs - (0.3 * minutes) / 90) : b.legs,
        },
      },
    };
    if (MILESTONES[count])
      out = publish(out, "International", MILESTONES[count]);
    if (
      count >= 40 &&
      ageOf(s) >= 26 &&
      standing - target > 1.24 &&
      rand() < 0.25
    )
      out = { ...out, circuit: { ...out.circuit!, captain: true } };
  }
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
  if (
    stageLabel(c, i) === "Final" &&
    wonGame(game) &&
    campaign.games.some((g) => g.minutes)
  )
    out = award(
      out,
      day,
      c.title ?? tournament(s.year),
      title + " · Champions",
    );
  return out;
}
export function internationalDay(s: Slot, day: number) {
  if (!s.career || !s.top) return s;
  const week = (day - fixtureDay(s.year, 0)) / 7;
  const current = currentCampaign(s);
  const slot = current.title
    ? Array.from({ length: 10 }, (_, i) => campaignDay(current, i)).indexOf(day)
    : windows.indexOf(week);
  if (slot >= 0) {
    // Existing saves enter the draw without retroactive personal caps or bonuses.
    for (let i = currentCampaign(s).games.length; i <= slot; i++) {
      const old = s;
      s = internationalMatch(s, campaignDay(current, i), i < slot);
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
      ? 0.38
      : ["CB", "LB", "RB", "DM"].includes(pos)
        ? 0.34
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
  const minutes = games.reduce(
    (n, r) => n + (r.detail ? r.detail.off - r.detail.on : 90),
    0,
  );
  const regular =
    games.length > 0 &&
    games.length >= Math.ceil(reports.length * 0.5) &&
    minutes >= reports.length * 36;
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
  if (regular && ageOf(s) <= 21 && avg >= bar.team && games.length >= 8)
    give("Young Player of the Season", avg.toFixed(2) + " league average");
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
        c.games.length <= (c.title ? 10 : 6) &&
        (!c.title ||
          (typeof c.country === "string" &&
            c.title === eventName(c.country, c.year))) &&
        c.games.every(
          (g, i) =>
            g.day === campaignDay(c, i) &&
            g.day <= s.today &&
            (Object.hasOwn(nations, g.opponent) ||
              nationList.includes(g.opponent)) &&
            g.opponent !== (c.country ?? countryOf(s)) &&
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
            (c.title !== "Friendly" &&
            i >= (c.title ? 5 : 3) &&
            g.for === g.against
              ? Array.isArray(g.pens) &&
                g.pens.length === 2 &&
                g.pens.every((x) => int(x, 5)) &&
                g.pens[0] !== g.pens[1]
              : g.pens === undefined),
        ),
    )
  );
}
