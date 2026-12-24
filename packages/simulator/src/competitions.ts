import { fixtureDay } from "./calendar.ts";
import type { Slot } from "./engine.ts";
import { stream, type Report } from "./match.ts";
import { academies, clubFor } from "./start.ts";
import { catalogue, countries, type Club } from "./world.ts";

export const initialTop = () =>
  catalogue.filter((c) => c.division === 1).map((c) => c.id);
export const seasonEnd = (year: number) => fixtureDay(year, 0) + 42 * 7;
export const division = (c: Club, top?: number[]) =>
  !top || c.id < 0 ? c.division : top.includes(c.id) ? 1 : 2;
export function members(id: number, top: number[]) {
  const team = clubFor(id)!;
  return [
    team,
    ...(id < 0 ? academies : catalogue).filter(
      (c) =>
        c.country === team.country &&
        c.id !== id &&
        division(c, top) === division(team, top),
    ),
  ];
}
export type Fixture = {
  day: number;
  home: number;
  away: number;
  round: string;
  cup: boolean;
  score?: [number, number];
  pens?: [number, number];
};
export const other = (f: Fixture, id: number) =>
  f.home === id ? f.away : f.home;
export type Standing = {
  id: number;
  played: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  pts: number;
};
export const difference = (r: Standing) => r.gf - r.ga;
export const sortRows = (a: Standing, b: Standing) =>
  b.pts - a.pts || difference(b) - difference(a) || b.gf - a.gf || a.id - b.id;
export const cupWeeks = [3, 8, 14, 22, 28, 34, 40];
const slots = Array.from({ length: 43 }, (_, i) => i).filter(
  (w) => ![6, 12, 19, 20, 21, 30].includes(w),
);
export function domesticDates(year: number, n: number) {
  const base = fixtureDay(year, 0);
  const weekends = slots.map((w) => w * 7);
  const extra = slots
    .filter((w) => !cupWeeks.includes(w) && w < 42)
    .map((w) => w * 7 + 4);
  // Use spare midweeks for the largest divisions, leaving cup dates free.
  const mid = Array.from({ length: 42 }, (_, w) => w * 7 + 4).filter(
    (d) => !cupWeeks.includes((d - 4) / 7),
  );
  const spread = (a: number[], count: number) =>
    Array.from(
      { length: count },
      (_, i) => a[Math.round((i * (a.length - 1)) / Math.max(count - 1, 1))]!,
    );
  const count = n - weekends.length;
  const days =
    count <= 0
      ? spread(weekends, n)
      : [...weekends, ...spread(count <= extra.length ? extra : mid, count)];
  return days.sort((a, b) => a - b).map((d) => base + d);
}
export function leagueDraw(ids: number[], year: number) {
  const ring = ids.slice();
  if (ring.length % 2) ring.push(0);
  const n = ring.length - 1,
    days = domesticDates(year, n * 2),
    fixtures: Fixture[] = [];
  for (let round = 0; round < n * 2; round++) {
    for (let i = 0; i < ring.length / 2; i++) {
      let home = ring[i]!,
        away = ring[n - i]!;
      if (!home || !away) continue;
      if (((i === 0 ? round % n : i) % 2 === 1) !== round >= n)
        [home, away] = [away, home];
      fixtures.push({
        home,
        away,
        day: days[round]!,
        cup: false,
        round: "League · Round " + (round + 1),
      });
    }
    ring.splice(1, 0, ring.pop()!);
  }
  return fixtures;
}
function randomFor(s: Slot, f: Fixture) {
  return stream(
    s.seed ^
      Math.imul(f.day, 0x85ebca6b) ^
      Math.imul(f.home, 0x9e3779b1) ^
      Math.imul(f.away, 0xc2b2ae35),
  ).random;
}
export function shootout(s: Slot, f: Fixture): [number, number] {
  const random = randomFor(s, f);
  let a = 0,
    b = 0;
  for (let k = 0; k < 5; k++) {
    a += +(random() < 0.76);
    if (a > b + 5 - k || b > a + 4 - k) break;
    b += +(random() < 0.76);
    if (Math.abs(a - b) > 4 - k) break;
  }
  while (a === b) {
    a += +(random() < 0.76);
    b += +(random() < 0.76);
  }
  return [a, b];
}
export function tagReport(s: Slot, r: Report, f: Fixture) {
  const id = s.career!.active.id;
  r.fixture = {
    rival: other(f, id),
    travel: f.away === id,
    round: f.round,
    cup: f.cup,
    tier: division(clubFor(id)!, s.top),
  };
  if (f.cup && r.home === r.away) {
    const [a, b] = shootout(s, f);
    r.fixture.pens = f.home === id ? [a, b] : [b, a];
  }
}
// Background fixtures have independent seeds, so opening another country cannot change a result.
function resolve(s: Slot, f: Fixture, reports: Map<number, Report>) {
  if (!f.home || !f.away || f.day > s.today) return;
  const id = s.career?.active.id;
  if (id === f.home || id === f.away) {
    const r = reports.get(f.day);
    if (!r) return;
    f.score = id === f.home ? [r.home, r.away] : [r.away, r.home];
  } else {
    const random = randomFor(s, f);
    const snapshot = s.living?.years.at(-1);
    const levels = snapshot?.year === s.year ? snapshot.levels : undefined;
    const gap =
      ((levels?.[f.home] ?? clubFor(f.home)!.level) -
        (levels?.[f.away] ?? clubFor(f.away)!.level)) *
      0.12;
    const goals = (rate: number) => {
      const limit = Math.exp(-rate);
      let x = random(),
        n = 0;
      while (x > limit) {
        x *= random();
        n++;
      }
      return n;
    };
    f.score = [
      goals(Math.max(0.25, 1.52 + gap)),
      goals(Math.max(0.25, 1.2 - gap)),
    ];
  }
  if (f.cup && f.score[0] === f.score[1]) f.pens = shootout(s, f);
}
export function winner(f: Fixture) {
  const score = f.pens ?? f.score;
  return !score || score[0] === score[1]
    ? 0
    : score[0] > score[1]
      ? f.home
      : f.away;
}
function cupDraw(s: Slot, ids: number[], reports: Map<number, Report>) {
  const random = stream(
    s.seed ^ Math.imul(s.year, 0x9e3779b1) ^ ids[0]!,
  ).random;
  const bag = ids.slice();
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [bag[i], bag[j]] = [bag[j]!, bag[i]!];
  }
  const rounds = Math.ceil(Math.log2(ids.length)),
    games: Fixture[] = [];
  let teams = bag;
  for (let left = rounds; left > 0; left--) {
    const size = 2 ** left,
      byes = size - teams.length,
      next = teams.slice(0, byes);
    for (let i = byes; i < teams.length; i += 2) {
      const f: Fixture = {
        day: fixtureDay(s.year, 0) + cupWeeks[7 - left]! * 7 + 4,
        home: teams[i]!,
        away: teams[i + 1]!,
        round:
          left === 1
            ? "Final"
            : left === 2
              ? "Semi-final"
              : left === 3
                ? "Quarter-final"
                : left === rounds && byes
                  ? "Preliminary"
                  : "Round of " + size,
        cup: true,
      };
      resolve(s, f, reports);
      games.push(f);
      next.push(winner(f));
    }
    teams = next;
  }
  return games;
}
function table(s: Slot, ids: number[], reports: Map<number, Report>) {
  const games = leagueDraw(ids, s.year);
  const rows = ids.map((id) => ({
    id,
    played: 0,
    w: 0,
    d: 0,
    l: 0,
    gf: 0,
    ga: 0,
    pts: 0,
  }));
  const byId = new Map(rows.map((r) => [r.id, r]));
  for (const f of games) {
    resolve(s, f, reports);
    if (!f.score) continue;
    const [a, b] = f.score;
    function add(id: number, gf: number, ga: number) {
      const r = byId.get(id)!;
      r.played++;
      r.gf += gf;
      r.ga += ga;
      r.w += +(gf > ga);
      r.d += +(gf === ga);
      r.l += +(gf < ga);
      r.pts = r.w * 3 + r.d;
    }
    add(f.home, a, b);
    add(f.away, b, a);
  }
  return { rows: rows.sort(sortRows), games };
}
export const playerClub = (s: Slot) => clubFor(s.career!.active.id)!;
export function countrySeason(s: Slot, country: string) {
  const ids = (countries.includes(country) ? catalogue : academies)
    .filter((c) => c.country === country)
    .map((c) => c.id);
  const reports = new Map(s.reports.slice(0, s.games).map((r) => [r.day, r]));
  const top = new Set(s.top);
  return {
    first: table(
      s,
      ids.filter((id) => id < 0 || top.has(id)),
      reports,
    ),
    second: table(
      s,
      ids.filter((id) => id > 0 && !top.has(id)),
      reports,
    ),
    cup: cupDraw(s, ids, reports),
  };
}
const cache = new WeakMap<Slot, ReturnType<typeof buildSchedule>>();
export const movement = (s: Slot, country: string, n: number) =>
  !s.circuit ? 2 : ["Mexico", "USA"].includes(country) ? 0 : n >= 16 ? 3 : 1;
function buildSchedule(s: Slot) {
  const club = playerClub(s),
    tier = division(club, s.top);
  const national = countrySeason(s, club.country);
  const league = tier === 2 ? national.second : national.first;
  const fixtures = [...league.games, ...national.cup]
    .filter((f) => f.home === club.id || f.away === club.id)
    .sort((a, b) => a.day - b.day);
  const upcoming = fixtures.filter((f) => !f.score);
  const rank = league.rows.findIndex((r) => r.id === club.id) + 1;
  const count = movement(s, club.country, national.first.rows.length);
  const status =
    tier === 1 && rank > league.rows.length - count
      ? "Relegated"
      : tier === 2 && rank <= count
        ? "Promoted"
        : rank === 1
          ? "Champions"
          : "Finished";
  const cupWinner = winner(national.cup[national.cup.length - 1]!);
  return {
    club,
    tier,
    national,
    league,
    fixtures,
    upcoming,
    rank,
    status,
    cupWinner,
  };
}
export function schedule(s: Slot) {
  let result = cache.get(s);
  if (!result) {
    result = buildSchedule(s);
    cache.set(s, result);
  }
  return result;
}
export function nextTop(s: Slot) {
  const top = new Set(s.top);
  for (const country of countries) {
    const { first, second } = countrySeason(s, country);
    const count = movement(s, country, first.rows.length);
    if (!count) continue;
    for (const r of first.rows.slice(-count)) top.delete(r.id);
    for (const r of second.rows.slice(0, count)) top.add(r.id);
  }
  return [...top].sort((a, b) => a - b);
}
export function finish(s: Slot) {
  const { club, tier, rank, status, cupWinner, league } = schedule(s);
  return {
    club: club.id,
    tier,
    rank,
    status,
    cupWinner,
    champion: league.rows[0]!.id,
    points: league.rows[rank - 1]!.pts,
  };
}
