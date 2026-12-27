import { EuropeanCups as E } from "./european_cups.ts";
import {
  advanceEurope,
  startEurope,
  syncEurope,
  euroGuests,
  europeView,
  promoteWinner,
  type EuropeState,
} from "./europe.ts";
import { personalPayment } from "./finance.ts";
import type { Slot } from "./engine.ts";
import { fixtureDay } from "./calendar.ts";
import { countrySeason, winner, seasonEnd } from "./competitions.ts";
import { catalogue } from "./world.ts";
import { canonical, clubFor, academies } from "./start.ts";
import { ageOf } from "./training.ts";
import { stream } from "./match.ts";
import { condition } from "./medical.ts";
import { publish } from "./media.ts";
import { formBoost } from "./academy.ts";
import {
  NATIONS,
  GUESTS,
  RANK_POINTS,
  RANK_START,
  ASIAN_PLACES,
  FIXED_PLACES,
  CONTINENT,
  PRESTIGE,
  SHARE,
} from "./models.ts";
type Team = { id: number; name: string; country: string; level: number };
const clubs = new Map<number, Team>(
  [...catalogue, ...academies].map((c) => [c.id, c]),
);
const guest: Record<string, number[]> = {};
for (const region in GUESTS)
  for (const land in GUESTS[region]) {
    const [level, cities] = GUESTS[region][land],
      names: string[] = cities.split(" ");
    guest[land] = Array.from(
      {
        length:
          region === "Africa"
            ? 3
            : region === "Oceania"
              ? names.length
              : region === "North America"
                ? Math.min(names.length, 2)
                : 8,
      },
      (_, i) => {
        const id = 1000 + clubs.size;
        clubs.set(id, {
          id,
          name:
            names[i % names.length]!.replaceAll("-", " ") +
            " " +
            ["Meteor", "Arrow", "Harbour", "Summit"][
              (i + Math.floor(i / names.length)) % 4
            ],
          country: land,
          level: level - i * (region === "South America" ? 0.45 : 0.7),
        });
        return id;
      },
    );
  }
for (const t of euroGuests) clubs.set(t.id, t);
const team = (id: number) => clubs.get(id)!;
export const cupGuests = () =>
  Object.fromEntries(
    [...Object.values(guest).flat(), ...euroGuests.map((t) => t.id)].map(
      (i) => [i, team(i)],
    ),
  );
export const cupTeam = (id: number) => team(id)?.name;
export const internationalLevels: Record<string, number> = Object.assign(
  {},
  ...Object.values(NATIONS),
);
export const nationList = Object.keys(internationalLevels).sort();
export const regionOf = (country: string) =>
  Object.keys(NATIONS).find((k) => Object.hasOwn(NATIONS[k], country)) ??
  "Europe";
export const titles = [
  "Champions Tournament",
  "European Tournament",
  "Confederation League",
  "Asian Champions Tournament",
  "Asian Second Cup",
  "South American Champions Cup",
  "South American Second Cup",
  "North American Champions Cup",
  "North League Cup",
  "African Champions Tournament",
  "African Second Cup",
  "Oceania Champions Cup",
  "Champions of the World Cup",
  "World Club Tournament",
];
type Cup = {
  id: number;
  ids: number[];
  round: number;
  rounds: number;
  table: Record<number, number>;
  playoff?: number[];
};
type Game = {
  clubId?: number; start?: boolean; saves?: number; tackles?: number;
  day: number;
  cup: number;
  opponent: number;
  stage: string;
  gf: number;
  ga: number;
  minutes: number;
  rating: number;
  goals: number;
  assists: number;
  won: boolean;
};
type Chart = Record<string, number[]>;
export type Circuit = {
  europe?: EuropeState;
  finals?: any[];
  chart: Chart;
  bonus: string[];
  ledger?: string;
  scores: Record<string, number>;
  entries: Record<string, number>;
  cups: Cup[];
  games: Game[];
  history: { year: number; winners: number[] }[];
  country: string;
  second?: string;
  switched?: boolean;
  retired?: boolean;
  captain?: boolean;
  residence: Record<string, number>;
  declared?: boolean;
  startYear: number;
};
const sum = (a: number[]) => a.reduce((n, x) => n + x, 0);
export function ranks(c: Circuit, region: string): string[] {
  return [...(RANK_START[region] ?? [])].sort(
    (a, b) => sum(c.chart[b]!) - sum(c.chart[a]!),
  );
}
export function places(c: Circuit, land: string) {
  if (c.europe && E.PLACES[land])
    return E.PLACES[land].map((n: number, i: number) => [
      [0, -1, 1, 2][i],
      n,
    ]) as [number, number][];
  const region =
    CONTINENT[land] ?? Object.keys(GUESTS).find((k) => GUESTS[k][land]);
  const i = ranks(c, region).indexOf(land) + 1;
  if (region === "Europe") {
    const d = i <= 4 ? 4 : i === 5 ? 3 : i === 6 ? 2 : i <= 10 ? 1 : 0;
    return [
      [0, d + Number(d > 0 && c.bonus.includes(land))],
      [-1, (i <= 5 ? 4 : i === 6 ? 3 : i <= 15 ? 2 : 1) - d],
      [1, i <= 12 ? 2 : 1],
      [2, i <= 12 ? 1 : 2],
    ] as [number, number][];
  }
  if (region?.startsWith("Asia"))
    return [
      [3, ASIAN_PLACES[i - 1][0]],
      [4, ASIAN_PLACES[i - 1][1]],
    ] as [number, number][];
  if (region === "South America") {
    const [a, b, d] = FIXED_PLACES[land] ?? [2, 2, 4];
    return [
      [5, a + b],
      [6, d],
    ] as [number, number][];
  }
  return (
    region === "North America"
      ? [
          [7, 6],
          [8, 12],
        ]
      : region === "Oceania"
        ? [[11, 2]]
        : [
            [9, 2],
            [10, 1],
          ]
  ) as [number, number][];
}
export function line(c: Circuit, land: string, rank: number) {
  for (const [id, n] of places(c, land)) {
    rank -= n;
    if (rank <= 0) return id;
  }
  return undefined;
}
function randomOrder(ids: number[], r: () => number) {
  return ids
    .map((id) => ({ id, n: r() }))
    .sort((a, b) => a.n - b.n)
    .map((v) => v.id);
}
function setup(
  s: Slot,
  c: Circuit,
  first: boolean,
  mine = s.career!.active.id,
) {
  const orderEU: Record<string, number[]> = {};
  const r = stream(s.seed ^ Math.imul(s.year, 21871)).random;
  const cups: Cup[] = titles.map((_, id) => ({
    id,
    ids: [],
    round: 0,
    rounds: [8, 8, 6, 6, 6, 6, 6, 0, 3, 6, 6, 3, 0, 3][id]!,
    table: {},
  }));
  for (const land of new Set([
    ...Object.keys(CONTINENT),
    ...Object.keys(guest),
  ])) {
    const data = guest[land]
      ? undefined
      : countrySeason(
          first
            ? {
                ...s,
                career: undefined,
                today: seasonEnd(s.year - 1),
                year: s.year - 1,
                games: 0,
              }
            : s,
          land,
        );
    const order = data
        ? data.first.rows.map((v) => v.id)
        : guest[land]!.slice(),
      cup = data ? winner(data.cup.at(-1)!) : 0;
    if (E.PLACES[land]) {
      promoteWinner(order, land, cup);
      orderEU[land] = order;
      c.entries[land] = E.PLACES[land].reduce(
        (a: number, b: number) => a + b,
        0,
      );
      continue;
    }
    let j = 0;
    for (const [id, n] of places(c, land)) {
      if (
        n &&
        cup &&
        [1, 4, 6, 7].includes(id) &&
        !order.slice(0, j + n).includes(cup)
      ) {
        const index = order.indexOf(cup);
        if (index >= 0) order.splice(index, 1);
        order.splice(j, 0, cup);
      }
      const ids = order.slice(j, j + n);
      j += n;
      if (id === -1) (cups[0]!.playoff ??= []).push(...ids);
      else cups[id]!.ids.push(...ids);
      for (const _ of ids) c.entries[land] = (c.entries[land] ?? 0) + 1;
    }
  }
  for (const cup of cups) cup.ids = randomOrder(cup.ids, r);
  c.cups = cups;
  c.ledger = "";
  const last = europeView(s);
  c.europe = startEurope(
    s,
    s.year + Number(!first),
    mine,
    orderEU,
    last?.holders(),
  );
  if (!first && last)
    c.finals = [
      ...last.m.filter((m: any) => m.round === "K4"),
      ...(c.finals || []),
    ];
  syncEurope(c, E.load(c.europe.data));
  return c;
}
export function openCircuit(s: Slot): Circuit {
  const chart: Chart = {};
  for (const region in RANK_START)
    RANK_START[region].forEach(
      (land: string, i: number) =>
        (chart[land] = Array(5).fill(RANK_POINTS[region][i])),
    );
  const country = canonical(s.profile!.nation),
    r = stream(s.seed ^ 10101).random;
  const pool =
    "England Germany France Netherlands Turkey Ireland Scotland Italy Spain Argentina USA Nigeria Senegal Japan Belgium Croatia"
      .split(" ")
      .filter((k) => k !== country);
  return setup(
    s,
    {
      country,
      second: r() < 0.2 ? pool[Math.floor(r() * pool.length)] : undefined,
      chart,
      bonus: ["England", "Spain"],
      entries: {},
      scores: {},
      cups: [],
      games: [],
      history: [],
      residence: {},
      startYear: s.year,
    },
    true,
  );
}
export function summerCircuit(s: Slot, _id: number): Circuit {
  const c = s.circuit!,
    chart: Chart = {},
    last: Record<string, number> = {};
  for (const land in c.chart) {
    last[land] =
      Math.round(
        (100 * (c.scores[land] ?? 0)) / Math.max(1, c.entries[land] ?? 0),
      ) / 100;
    chart[land] = [...c.chart[land]!.slice(1), last[land]!];
  }
  const land = clubFor(s.career!.active.id)!.country,
    residence = { ...c.residence };
  if (ageOf(s) >= 18) residence[land] = (residence[land] ?? 0) + 1;
  const bonus = ranks(c, "Europe")
    .sort((a, b) => last[b]! - last[a]!)
    .slice(0, 2);
  const winners = c.cups.map((k) => (k.ids.length === 1 ? k.ids[0]! : 0));
  const eligible = Object.keys(residence).find(
    (k) => residence[k]! >= 5 && k !== c.country,
  );
  const second =
    c.second ?? (!c.switched && !capBook(s).competitive ? eligible : undefined);
  return setup(
    s,
    {
      ...c,
      second,
      residence,
      chart,
      bonus,
      history: [{ year: s.year, winners }, ...c.history],
      scores: {},
      entries: {},
      games: c.games.slice(0, 600),
    },
    false,
    _id,
  );
}
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
function goals(gap: number, r: () => number) {
  const limit = Math.exp(-50 * sigmoid(gap) ** 2 * sigmoid(-2.16 + gap));
  let n = 0,
    x = r();
  while (x > limit) {
    n++;
    x *= r();
  }
  return n;
}
const weeks = [
  0, 2, 4, 5, 7, 9, 10, 11, 13, 15, 17, 23, 25, 27, 29, 31, 32, 33, 35, 36, 37,
  38, 39, 40, 41,
];
export function circuitDays(year: number) {
  return weeks.map((w) => fixtureDay(year, 0) + w * 7 + 3);
}
const regions = [0, 5, 3, 9, 7, 11];
function stageOf(size: number) {
  return size === 2
    ? "Final"
    : size === 4
      ? "Semi-final"
      : size === 8
        ? "Quarter-final"
        : "Last " + size;
}
export function continentalDay(s: Slot, day: number, background = false): Slot {
  s = advanceEurope(s, day, background);
  const index = weeks.indexOf((day - fixtureDay(s.year, 0) - 3) / 7);
  if (index < 0) return s;
  const c: Circuit = {
    ...s.circuit!,
    scores: { ...s.circuit!.scores },
    cups: s.circuit!.cups.map((k) => ({
      ...k,
      ids: k.ids.slice(),
      table: { ...k.table },
    })),
  };
  // The world competitions start before the European final. Use the reigning
  // champion instead of taking the first club in an unfinished league phase.
  const continentalWinner = (j: number) =>
    j === 0 && c.europe && c.cups[j]!.ids.length > 1
      ? c.history[0]?.winners[0] ||
        catalogue
          .filter((t) => E.PLACES[t.country])
          .sort((a, b) => b.level - a.level)[0]!.id
      : c.cups[j]!.ids[0];
  const id = s.career!.active.id,
    b = { ...s.career!.bio },
    r = stream(s.seed ^ Math.imul(day, 6121)).random;
  let out = {
    ...s,
    circuit: c,
    today: day,
    career: { ...s.career!, bio: b },
  } as Slot;
  function points(i: number, v: number) {
    const k = team(i).country;
    c.scores[k] = (c.scores[k] ?? 0) + v;
  }
  for (const cup of c.cups) {
    const k = cup.id;
    if (k < 3 && c.europe) continue;
    if (k === 12 && index === 16)
      cup.ids = regions
        .flatMap((j) => (continentalWinner(j) ? [continentalWinner(j)!] : []))
        .reverse();
    if (k === 13 && index === 18 && (s.year + 1) % 4 === 1) {
      const ids = regions.flatMap((j, i) =>
        [
          ...new Set([
            continentalWinner(j),
            ...c.history.slice(0, 3).map((h) => h.winners[j]),
            ...s
              .circuit!.games.filter((g) => g.cup === j)
              .map((g) => g.opponent),
          ]),
        ]
          .filter((n): n is number => !!n)
          .slice(0, [12, 6, 4, 4, 4, 1][i]),
      );
      cup.ids = randomOrder(
        [
          ...new Set([
            ...ids,
            ...catalogue
              .slice()
              .sort((x, y) => y.level - x.level)
              .map((t) => t.id),
          ]),
        ].slice(0, 32),
        r,
      );
    }
    function play(home: number, away: number, stage: string, ko: boolean) {
      const a = team(home),
        z = team(away),
        gap = (a.level - z.level) * 0.075 + (stage === "Final" ? 0 : 0.06);
      const x = goals(gap, r),
        y = goals(-gap, r),
        win =
          x > y || (x === y && ko && r() < sigmoid((a.level - z.level) * 0.06));
      if (k < 12 && stage !== "Qualifying play-off") {
        points(home, x > y ? 2 : x === y ? 1 : 0);
        points(away, y > x ? 2 : x === y ? 1 : 0);
      }
      if (!background && (home === id || away === id)) {
        const at = home === id,
          opp = at ? z : a,
          own = at ? a : z,
          gf = at ? x : y,
          ga = at ? y : x,
          won = at ? win : !win && (ko || x !== y);
        const rr = stream(s.seed ^ day ^ k).random,
          power = b.rating + formBoost(out, true),
          chance =
            condition(out, day) === "Limited"
              ? 0
              : sigmoid(
                  (power - own.level) * 0.55 +
                    0.9 -
                    Math.max(0, 70 - out.energy) * 0.03,
                ) *
                (1 - (0.42 * Math.max(0, 45 - b.legs)) / 45),
          pick = rr();
        const minutes =
          condition(out, day) === "Injured" || out.energy < 35
            ? 0
            : pick < chance
              ? b.position === "GK"
                ? 90
                : [90, 90, 90, 78, 66][Math.floor(rr() * 5)]!
              : pick <
                  chance + (1 - chance) * (b.position === "GK" ? 0.025 : 0.55)
                ? [12, 20, 31][Math.floor(rr() * 3)]!
                : 0;
        const [g, h] = SHARE[b.position],
          boost =
            (Math.min(1.45, Math.exp((power - own.level) * 0.1)) * minutes) /
            90;
        let goals = 0,
          assists = 0;
        for (let i = 0; i < gf; i++) {
          const value = rr();
          if (value < g * boost) goals++;
          else if (value < (g + h) * boost) assists++;
        }
        const noise =
          Math.sqrt(-2 * Math.log(1 - rr())) *
          Math.cos(2 * Math.PI * rr()) *
          0.5;
        const rating = minutes
          ? Math.round(
              10 *
                Math.max(
                  3.5,
                  Math.min(
                    10,
                    6.3 +
                      goals * 0.9 +
                      assists * 0.6 +
                      Math.sign(gf - ga) * 0.35 +
                      (power - opp.level) * 0.05 +
                      noise +
                      (!ga && ["GK", "CB", "RB", "LB"].includes(b.position)
                        ? 0.4
                        : 0),
                  ),
                ),
            ) / 10
          : 0;
        const title = titles[k]!,
          w = PRESTIGE[title] ?? 0.8;
        if (minutes) {
          b.fame = Math.min(
            100,
            b.fame +
              w * (0.12 + goals * 0.5 + assists * 0.25) * (1 - b.fame / 110),
          );
          out = personalPayment(
            out,
            {
              ...out,
              balance: out.balance + Math.round((w * 150000 * minutes) / 90),
            },
            false,
          );
          out.energy = Math.max(
            0,
            out.energy - Math.round((12 * minutes) / 90),
          );
          if (ageOf(s) >= 30)
            b.legs = Math.max(0, b.legs - (0.3 * minutes) / 90);
        }
        if (stage === "Final" && won) {
          const h = out.international ?? { campaigns: [], awards: [] };
          if (
            minutes ||
            c.games.some(
              (g) => g.cup === k && g.minutes && g.day >= fixtureDay(s.year, 0),
            )
          )
            out.international = {
              ...h,
              awards: [
                { title, day, detail: own.name + " · Champions" },
                ...h.awards,
              ],
            };
          b.fame = Math.min(100, b.fame + 5 * w * (1 - b.fame / 120));
          b.morale = Math.min(100, b.morale + 15);
        }
        c.games = [
          {
            day,
            clubId: s.career?.active.id, start: pick < chance,
            cup: k,
            opponent: opp.id,
            stage,
            gf,
            ga,
            won,
            goals,
            assists,
            minutes,
            rating,
          },
          ...c.games,
        ];
        out = publish(
          out,
          "International",
          title +
            " · " +
            stage +
            " · " +
            own.name +
            " " +
            gf +
            "–" +
            ga +
            " " +
            opp.name +
            " · " +
            minutes +
            "′",
        );
      }
      const ix = [0, 1, 5, 7, 3].indexOf(k);
      if (ix >= 0 && c.ledger != null && stage !== "Qualifying play-off") {
        const g = c.games[0];
        const row = [
          day,
          ix,
          home,
          away,
          x,
          y,
          ko ? 1 : 0,
          stage === "Final" ? (win ? home : away) : 0,
        ];
        if (
          !background &&
          g?.day === day &&
          g.cup === k &&
          (home === id || away === id)
        )
          row.push(g.minutes, g.goals, g.assists, Math.round(g.rating * 10));
        c.ledger += row.map((n) => n.toString(36)).join(".") + ";";
      }
      return { winner: win ? home : away, x, y };
    }
    if (index === 0 && k === 0 && cup.playoff) {
      const pool = cup.playoff
          .slice()
          .sort((a, b) => team(b).level - team(a).level),
        need = Math.max(0, 36 - cup.ids.length);
      const other = c.cups[1]!,
        third = c.cups[2]!;
      other.ids.push(...pool.splice(need * 2));
      while (pool.length > 1) {
        const a = pool.shift()!,
          b = pool.pop()!,
          win = play(a, b, "Qualifying play-off", true).winner;
        cup.ids.push(win);
        other.ids.push(win === a ? b : a);
      }
      const sort = (a: number, b: number) => team(b).level - team(a).level;
      third.ids.push(...other.ids.sort(sort).splice(36));
      third.ids = randomOrder(third.ids.sort(sort).slice(0, 36), r);
      other.ids = randomOrder(other.ids, r);
      cup.ids = randomOrder(cup.ids, r);
      cup.playoff = undefined;
      continue;
    }
    if (!index || cup.ids.length < 2) continue;
    const n = cup.ids.length;
    if (cup.round < cup.rounds) {
      const order = cup.ids.slice();
      if (n % 2) order.push(0);
      for (let j = 0; j < cup.round; j++) order.splice(1, 0, order.pop()!);
      for (let i = 0; i < order.length / 2; i++) {
        const a = order[i]!,
          z = order[order.length - i - 1]!;
        if (!a || !z) continue;
        const [home, away] = cup.round % 2 ? [a, z] : [z, a];
        const { x, y } = play(home!, away!, "League " + (cup.round + 1), false);
        for (const t of [home!, away!]) {
          const diff = t === home ? x - y : y - x;
          cup.table[t] =
            (cup.table[t] ?? 0) +
            (diff > 0 ? 30000 : diff === 0 ? 10000 : 0) +
            diff * 100 +
            (t === home ? x : y);
          if (!cup.round && k < 5) points(t, [6, 3, 1.5, 5, 1.5][k]!);
        }
      }
      cup.round++;
      if (cup.round === cup.rounds) {
        const sorted = cup.ids
          .slice()
          .sort((a, b) => (cup.table[b] ?? 0) - (cup.table[a] ?? 0));
        cup.ids = sorted.slice(
          0,
          k < 3 ? 24 : Math.min(16, 2 ** Math.floor(Math.log2(n))),
        );
      }
    } else {
      const byes = 2 ** Math.ceil(Math.log2(n)) - n,
        next = cup.ids.slice(0, byes);
      for (let i = byes; i < n; i += 2) {
        const z = cup.ids[n - 1 - (i - byes) / 2]!;
        const home = cup.ids[byes + (i - byes) / 2]!;
        if (k < 5 && n <= 16) {
          points(home, [1.5, 1, 0.5, 1.5, 0.5][k]!);
          points(z, [1.5, 1, 0.5, 1.5, 0.5][k]!);
        }
        next.push(play(home, z, stageOf(n), true).winner);
      }
      cup.ids = next;
      cup.round++;
    }
  }
  return out;
}
export type PassportCommand = {
  kind: "passport";
  action: "declare" | "switch" | "retire";
  country?: string;
};
export function eventName(country: string, year: number) {
  const region = regionOf(country),
    y = year + 1;
  if (y % 4 === 2) return "World Nations Tournament";
  if (region === "Europe" && y % 2) return "European Nations League";
  if (region === "North America")
    return y % 2 ? "North American Nations Cup" : "Friendly";
  if (y % 4 === 0 || (region === "Africa" && y === 2027))
    return (
      (
        {
          Europe: "European",
          Asia: "Asian",
          Africa: "African",
          Oceania: "Oceania",
          "South America": "South American",
        } as Record<string, string>
      )[region] + " Nations Cup"
    );
  return "Friendly";
}
export function capBook(s: Slot) {
  const games = (s.international?.campaigns ?? [])
    .flatMap((c) =>
      c.games.map((g, i) => ({
        year: c.year,
        level: c.level,
        i,
        g,
        title: c.title,
      })),
    )
    .filter((v) => v.g.minutes > 0);
  const senior = games.filter((v) => v.level === "Senior"),
    competitive = senior.filter((v) => v.title !== "Friendly"),
    finals = competitive.filter(
      (v) => v.i >= (v.title ? 2 : 3) && v.title !== "European Nations League",
    );
  const allowed =
    !competitive.length ||
    (competitive.length <= 3 &&
      !finals.length &&
      competitive.every((v) => v.year - 2026 + s.profile!.age < 21) &&
      s.year - senior[0]!.year >= 3);
  return {
    senior: senior.length,
    youth: games.length - senior.length,
    competitive: competitive.length,
    finals: finals.length,
    allowed,
  };
}
export function passportAction(s: Slot, cmd: PassportCommand) {
  const c = s.circuit;
  if (!c || !s.career || c.retired) return;
  if (cmd.action === "retire" && ageOf(s) >= 18)
    return { ...s, circuit: { ...c, retired: true } };
  if (c.switched) return;
  const b = capBook(s);
  if (cmd.action === "declare") {
    if (
      !cmd.country ||
      cmd.country === c.country ||
      !nationList.includes(cmd.country) ||
      c.declared ||
      s.year !== 2026 ||
      s.international?.campaigns.length
    )
      return;
    return { ...s, circuit: { ...c, second: cmd.country, declared: true } };
  }
  if (
    cmd.action !== "switch" ||
    !b.allowed ||
    !c.second ||
    s.international?.campaigns[0]?.year === s.year
  )
    return;
  const bio = s.career.bio;
  return {
    ...s,
    career: {
      ...s.career,
      bio: {
        ...bio,
        fame: Math.min(100, bio.fame + 3),
        morale: Math.max(0, bio.morale - 4),
      },
    },
    circuit: {
      ...c,
      country: c.second,
      second: undefined,
      switched: true,
      captain: false,
    },
  };
}
export function validCircuit(s: Slot) {
  const c = s.circuit!;
  return (
    (!c.europe ||
      (c.europe.data.year === s.year &&
        c.europe.data.v === 1 &&
        Array.isArray(c.europe.data.m) &&
        c.europe.data.m.length <= 560 &&
        c.europe.data.m.every(
          (m: any) =>
            clubs.has(m.h) &&
            clubs.has(m.a) &&
            Array.isArray(m.goals) &&
            ["EU1", "EU2", "EU3"].includes(m.cup),
        ))) &&
    !!s.academy &&
    typeof c.country === "string" &&
    (nationList.includes(c.country) ||
      c.country === canonical(s.profile!.nation)) &&
    (!c.second || nationList.includes(c.second)) &&
    Array.isArray(c.bonus) &&
    Array.isArray(c.history) &&
    c.history.every((h) => h.winners.every((id) => !id || clubs.has(id))) &&
    c.cups.length === titles.length &&
    c.cups.every(
      (k, i) =>
        k.id === i &&
        Number.isInteger(k.round) &&
        k.ids.every((id) => clubs.has(id)) &&
        (!k.playoff || k.playoff.every((id) => clubs.has(id))) &&
        !!k.table,
    ) &&
    Object.values(RANK_START)
      .flat()
      .every(
        (k) =>
          typeof k === "string" &&
          c.chart[k]?.length === 5 &&
          c.chart[k]!.every(Number.isFinite),
      ) &&
    !!c.entries &&
    !!c.scores &&
    !!c.residence &&
    c.games.every(
      (g) =>
        g.day <= s.today &&
        clubs.has(g.opponent) &&
        !!titles[g.cup] &&
        typeof g.stage === "string" &&
        [g.gf, g.ga, g.minutes, g.goals, g.assists, g.rating].every(
          Number.isFinite,
        ),
    )
  );
}
