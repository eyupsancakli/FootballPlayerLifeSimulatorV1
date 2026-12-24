import { rows } from "./catalog.ts";
import { skills, positions, xi, lines, home, nations } from "./rules.ts";
export const catalogue = rows.map(
  ([id, name, country, division, level, reputation, academy]) => ({
    id,
    name,
    country,
    division,
    level,
    reputation,
    academy,
    localShare: home[country]!,
    wageBase: Math.round(reputation ** 2.6 / 900) * 100,
  }),
);
export const ireland = catalogue.filter(
  (c) => c.country === "Ireland" && c.division === 1,
);
export const countries = [...new Set(catalogue.map((c) => c.country))].sort();
export type Club = (typeof catalogue)[number];
type Position = keyof typeof positions;
export const roles = Object.keys(positions) as Position[];
const round = (x: number) => Math.round(x * 10) / 10;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(x, b));
const pools = new Map(
  countries.map((country) => [
    country,
    Object.keys(nations)
      .filter((n) => n !== country)
      .flatMap((n) =>
        Array<string>(
          nations[n]!.routes.includes(country)
            ? 6
            : ["Brazil", "Argentina", "France"].includes(n)
              ? 4
              : 1,
        ).fill(n),
      ),
  ]),
);
// Stateless per-club streams keep browsing order independent of the career event stream.
function stream(seed: number, id: number, year: number) {
  let state =
    (seed ^ Math.imul(id, 0x9e3779b1) ^ Math.imul(year, 0x85ebca6b)) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function recruitment(c: Club, seed: number, year: number, used: Set<string>) {
  const random = stream(seed, c.id, year);
  const pick = (xs: string[]) => xs[Math.floor(random() * xs.length)]!;
  const gaussian = (mean: number, sigma: number) =>
    mean +
    sigma *
      Math.sqrt(-2 * Math.log(1 - random())) *
      Math.cos(2 * Math.PI * random());
  return (position: Position, index: number, starter: boolean) => {
    const weights = Object.entries(positions[position][1]) as [
      string,
      number,
    ][];
    const target = clamp(
      c.level + (starter ? gaussian(0, 0.9) : gaussian(-1.6, 0.7)),
      3,
      19.5,
    );
    const nation =
      random() < c.localShare ? c.country : pick(pools.get(c.country)!);
    const pool = nations[nation]!;
    const age =
      year > 2026
        ? 17
        : Math.trunc(
            starter
              ? clamp(gaussian(26.5, 3.8), 20, 36)
              : clamp(gaussian(24, 4.8), 17, 37),
          );
    const attributes: Record<string, number> = {};
    for (const skill of skills) {
      const scale =
        skill in positions[position][1] ? 1 : position === "GK" ? 0.45 : 0.72;
      const value =
        skill === "goalkeeping"
          ? position === "GK"
            ? gaussian(target, 1)
            : 1 + 3 * random()
          : gaussian(target * scale, 1.4);
      attributes[skill] = value + (pool.bonus[skill] ?? 0);
    }
    const overall = () =>
      weights.reduce((sum, [k, w]) => sum + attributes[k]! * w, 0) /
      weights.reduce((sum, [, w]) => sum + w, 0);
    const shift = target - overall();
    for (const [k] of weights) attributes[k] = attributes[k]! + shift;
    for (const k of skills) attributes[k] = round(clamp(attributes[k]!, 1, 20));
    const rating = round(overall()),
      potential = round(
        Math.min(
          20,
          rating + Math.max(0, (27 - age) * (0.05 + 0.5 * random())),
        ),
      );
    let name = "";
    do {
      name = pick(pool.first) + " " + pick(pool.last);
    } while (used.has(name));
    used.add(name);
    return {
      id: [c.id, index, year].join("-"),
      clubId: c.id,
      index,
      name,
      nation,
      position,
      age,
      rating,
      potential,
      attributes,
      joined: year,
    };
  };
}
export type Footballer = ReturnType<ReturnType<typeof recruitment>>;
export function squad(c: Club, seed: number, year: number) {
  const used = new Set<string>(),
    players: Footballer[] = [];
  const recruit = recruitment(c, seed, 2026, used);
  for (const role of roles)
    for (let i = 0; i < positions[role][0]; i++)
      players.push(recruit(role, players.length, i < xi[role]));
  // Only AI squad places turn over. Retire beyond the source age range and refill in position.
  for (let season = 2027; season <= year; season++) {
    let intake: ReturnType<typeof recruitment> | undefined;
    for (const p of players) {
      if (++p.age <= 37) continue;
      intake ??= recruitment(c, seed, season, used);
      const replacement = intake(p.position, p.index, false);
      used.delete(p.name);
      players[p.index] = replacement;
    }
  }
  return players;
}
export function strength(players: Footballer[]) {
  const sorted = players
    .slice()
    .sort((a, b) => b.rating - a.rating || a.index - b.index);
  const eleven = roles.flatMap((role) =>
    sorted.filter((p) => p.position === role).slice(0, xi[role]),
  );
  const bench = sorted.filter((p) => !eleven.includes(p)).slice(0, 11);
  const mean = (list: Footballer[]) =>
    list.reduce((sum, p) => sum + p.rating, 0) / list.length;
  const line = (list: readonly string[]) =>
    Math.round(5 * mean(eleven.filter((p) => list.includes(p.position))));
  const quality = 0.75 * mean(eleven) + 0.25 * mean(bench);
  return {
    power: Math.round(mean(eleven) * 5),
    quality: Math.round(quality * 5),
    stars: Math.round(2 * clamp((quality - 5) / 2.4, 0.5, 5)) / 2,
    averageAge: round(players.reduce((n, p) => n + p.age, 0) / players.length),
    attack: line(lines.attack),
    midfield: line(lines.midfield),
    defence: line(lines.defence),
  };
}
export function createWorld(
  seed: number,
  year: number,
  pools?: import("./living.ts").Registry,
) {
  const cache = new Map<number, Footballer[]>();
  function roster(club: Club) {
    if (pools?.[club.id]?.length) return pools[club.id]!;
    if (!cache.has(club.id)) cache.set(club.id, squad(club, seed, year));
    return cache.get(club.id)!;
  }
  return { seed, year, roster };
}
export type World = ReturnType<typeof createWorld>;

// Compare first-choice depth against the club's own target, without adding transfer weights.
export function recruitmentProfile(club: Club, players: Footballer[]) {
  const depth = roles
    .map((position) => {
      const available = players
        .filter((p) => p.position === position)
        .sort((a, b) => b.rating - a.rating);
      const required = xi[position];
      const rating = available[required - 1]!.rating;
      return {
        position,
        rating,
        cover: available.length - required,
        gap: club.level - rating,
      };
    })
    .sort((a, b) => b.gap - a.gap);
  const routes = Object.keys(nations).filter((n) =>
    nations[n]!.routes.includes(club.country),
  );
  return { depth, routes };
}
