import { catalogue, roles, type Club } from "./world.ts";
import { nations, positions, skills } from "./rules.ts";
import { MODES, EU, LOCAL_ACADEMIES, YOUTH_ROUTES, BODY } from "./startData.ts";
export const modeFor = (age: number) => {
  const mode = (Object.keys(MODES) as (keyof typeof MODES)[]).find(
    (k) => age >= MODES[k].ages[0] && age <= MODES[k].ages[1],
  );
  if (!mode || !Number.isInteger(age))
    throw Error("Starting age must be 16–35");
  return mode;
};
export const positionNames = {
  GK: "Goalkeeper",
  RB: "Right-back",
  LB: "Left-back",
  CB: "Centre-back",
  DM: "Defensive midfielder",
  CM: "Central midfielder",
  AM: "Attacking midfielder",
  RW: "Right winger",
  LW: "Left winger",
  ST: "Striker",
};
export type Position = keyof typeof positions;
export const shirts = {
  GK: 1,
  RB: 2,
  LB: 3,
  CB: 4,
  DM: 6,
  CM: 8,
  AM: 10,
  RW: 7,
  LW: 11,
  ST: 9,
};
export const childhoods = [
  "Street football",
  "Big club academy",
  "Late starter",
] as const;
export const characters = [
  "Professional",
  "Showman",
  "Leader",
  "Quiet",
] as const;
export const builds = Object.keys(BODY) as (keyof typeof BODY)[];
export const feet = ["Right", "Left", "Both"] as const;
export type Origin = {
  position: Position;
  foot: (typeof feet)[number];
  childhood: (typeof childhoods)[number];
  character: (typeof characters)[number];
  build: keyof typeof BODY;
  height: number;
  weight: number;
  base: string;
};
export const pathsByNation: Record<string, string> = {
  Brazil: "RW LW AM",
  Turkey: "LB RB LW RW DM",
  Argentina: "ST AM",
  Uruguay: "CB ST",
  Portugal: "RW LW AM",
  Spain: "CM LB RB",
  France: "CB LW RW",
  Italy: "CB DM",
  Germany: "CM CB",
  Netherlands: "CB LW RW",
  England: "ST LB RB",
  Ireland: "CB ST",
  Croatia: "CM DM",
  Nigeria: "ST LW RW",
  Senegal: "DM LW RW",
  Japan: "AM LB RB",
  Belgium: "LW RW CM",
  Scotland: "LB RB CM",
  "Saudi Arabia": "RW LW ST",
  Qatar: "CM LW RW",
  USA: "LB RB CM",
  Mexico: "AM LW RW",
};
export const canonical = (n: string) =>
  n === "Türkiye" ? "Turkey" : n === "United States" ? "USA" : n;
// Use the same name pools as generated squads. This does not consume any match RNG.
export function identityFor(nationality: string, draw = Math.random) {
  const pool = nations[canonical(nationality)];
  if (!pool) return;
  const pick = (items: string[]) => items[Math.floor(draw() * items.length)]!;
  return {
    first: pick(pool.first),
    last: pick(pool.last),
    nation: nationality,
  };
}
export const academies: Club[] = Object.entries(LOCAL_ACADEMIES).flatMap(
  ([country, cities], j) =>
    cities.map((city, i) => ({
      name: city + " Academy",
      id: -(1 + j * 5 + i),
      country,
      division: 0,
      level: 6 + (i % 3),
      reputation: 25 + 4 * i,
      academy: 45 + i * 5,
      localShare: 1,
      wageBase: 0,
    })),
);
export const clubFor = (id: number) =>
  id < 0 ? academies[-id - 1] : catalogue[id - 1];
export function divisionOf(id: number) {
  const c = clubFor(id)!;
  return [
    c,
    ...(c.division ? catalogue : academies).filter(
      (t) =>
        t.country === c.country && t.division === c.division && t.id !== id,
    ),
  ];
}
export function leagueLabel(id?: number) {
  const c = id && clubFor(id);
  return c
    ? c.country + (c.division ? " · Division " + c.division : " · Academies")
    : "Premier Division";
}
export type Offer = {
  id: number;
  kind: string;
  wage: number;
  chance: number;
  join: number;
  years: number;
  note: string;
  morale: number;
  fame: number;
};
export const money = (x: number) => "€" + x.toLocaleString("en-IE", { maximumFractionDigits: 0 });
const clip = (x: number, a: number, b: number) => Math.max(a, Math.min(x, b));
const sigmoid = (x: number) => Math.round(100 / (1 + Math.exp(-x)));
export function prepare(
  seed: number,
  age: number,
  nationality: string,
  origin: Origin,
) {
  const nation = canonical(nationality);
  const country = nations[nation] ? nation : origin.base;
  const mode = modeFor(age),
    m = MODES[mode];
  const { position, build } = origin;
  if (!roles.includes(position) || !builds.includes(build) || !nations[country])
    throw Error("Missing football background");
  let state = seed >>> 0;
  function rand() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const gauss = (sd: number) =>
    sd * Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
  const pick = <T>(a: T[]) => a[Math.floor(rand() * a.length)]!;
  const talent = pick([1, 2, 2, 3, 3, 3, 4, 4, 5]);
  let target = 6.5 + talent + gauss(0.4);
  const potential = 10 + 1.7 * talent + gauss(0.8) + (m.bloom ? 0.6 : 0);
  const development: number[] = [target];
  for (let y = 16; y < age; y++) {
    const growth =
      y <= 20 ? 0.2 : y <= 23 ? 0.17 : y <= 26 ? 0.11 : y <= 29 ? 0.04 : 0;
    target += (potential - target) * growth * m.past * (0.8 + 0.4 * rand());
    target -= Math.max(0, y - m.peak_end) * 0.13;
    development.push(target);
  }
  const durability = clip(10 + gauss(3), 2, 20);
  const weights = Object.entries(positions[position][1]) as [string, number][];
  const attributes: Record<string, number> = {};
  for (const k of skills) {
    const spare = position === "GK" ? 0.45 : 0.72;
    attributes[k] =
      target * (k in positions[position][1] ? 1 : spare) + gauss(1.4);
  }
  attributes.goalkeeping =
    position === "GK" ? target + gauss(1) : 1 + 3 * rand();
  for (const [k, v] of Object.entries(nations[nation]?.bonus ?? {}))
    attributes[k] = attributes[k]! + v;
  const overall = () =>
    weights.reduce((sum, [k, w]) => sum + attributes[k]! * w, 0) /
    weights.reduce((sum, [, w]) => sum + w, 0);
  const shift = target - overall();
  for (const [k] of weights) attributes[k] = attributes[k]! + shift;
  for (const k of skills)
    attributes[k] = Math.round(clip(attributes[k]!, 1, 20) * 10) / 10;
  const rating = overall();
  const bio = {
    ...origin,
    base: country,
    mode,
    talent,
    rating,
    potential: Math.max(potential, target, rating),
    attributes,
    development,
    durability,
    care: 50,
    teammates: 50,
    injury: 20,
    body: BODY[build],
    natural: pathsByNation[nation]?.split(" ").includes(position) ?? false,
    legs: m.legs - 7 * Math.max(0, age - 30),
    bloom: Number(m.bloom),
    peakEnd: m.peak_end,
    fame: Number(m.fame),
    trust: Number(m.trust),
    focus: Number(m.focus),
    morale: Number(m.morale),
  };
  const offers: Offer[] = [];
  const routes = Object.entries(
    YOUTH_ROUTES[country as keyof typeof YOUTH_ROUTES],
  ) as [string, number][];
  const abroad = catalogue.filter((c) => routes.some(([n]) => n === c.country));
  const domestic = catalogue.filter((c) => c.country === country);
  const home = domestic.length ? domestic : abroad;
  const tier = (d: number) => home.filter((c) => c.division === d);
  const first = tier(1),
    second = tier(2);
  const free = (c: Club) => !offers.some((o) => o.id === c.id);
  function youth(c: Club, kind: string) {
    const away = c.country !== country,
      eu = (n: string) => (EU as readonly string[]).includes(n);
    const delayed = away && !(eu(country) && eu(c.country));
    offers.push({
      id: c.id,
      kind,
      wage:
        10 *
        Math.round(((60 + c.reputation ** 2 / 12) * (0.8 + 0.1 * talent)) / 10),
      chance: sigmoid((6.5 + talent - c.level) * 0.45),
      years: 3,
      join: delayed ? 18 : age,
      morale: away ? -8 : 5,
      fame: 0,
      note: delayed
        ? "Stay at a home club until 18."
        : away
          ? "Move abroad now."
          : "Stay close to home.",
    });
  }
  function add(
    kind: string,
    pool: Club[],
    goal: number,
    multiplier: number,
    note: string,
  ) {
    const near = pool
      .filter(free)
      .sort((a, b) => Math.abs(a.level - goal) - Math.abs(b.level - goal))
      .slice(0, 4);
    if (!near.length) return;
    const c = pick(near);
    offers.push({
      id: c.id,
      kind,
      wage: Math.round((c.reputation ** 2.6 / 900) * multiplier) * 100,
      chance: sigmoid((rating - c.level) * 0.55 + 0.9),
      years: 0,
      join: age,
      note,
      morale: kind === "Hometown club" ? 10 : 0,
      fame: kind === "Money league" ? -10 : 0,
    });
  }
  if (mode === "Academy") {
    if (!domestic.length)
      academies
        .filter((c) => c.country === country)
        .forEach((c) => youth(c, "Local academy"));
    else {
      first.sort((a, b) => b.reputation - a.reputation);
      const q = Math.max(2, Math.floor(first.length / 4));
      const big = rand() < [0.05, 0.15, 0.35, 0.65, 0.9][talent - 1]!;
      if (big) youth(pick(first.slice(0, q)), "Big club");
      for (let i = 0; i < 2; i++)
        youth(pick(first.slice(q).filter(free)), "First division");
      const count = big ? pick([2, 3]) : 3;
      for (let i = 0; i < count; i++)
        youth(pick(second.filter(free)), "Second division");
    }
    const foreign =
      Number(rand() < 0.1 + 0.14 * talent) + Number(rand() < 0.03 * talent);
    for (let i = 0; i < foreign; i++) {
      let n = rand() * routes.reduce((a, [, w]) => a + w, 0);
      const dest = routes.find(([, w]) => (n -= w) < 0)![0];
      const pool = abroad.filter(
        (c) => c.country === dest && free(c) && c.level < 10.5 + 1.6 * talent,
      );
      if (pool.length) youth(pick(pool), "Foreign club");
    }
  } else if (mode === "Breakthrough") {
    add(
      "Big club squad",
      first,
      rating + 3,
      0.5,
      "Limited minutes. A loan may help.",
    );
    add("First team chance", first, rating + 1, 0.45, "Compete for a place.");
    add("Regular starter", home, rating - 1, 0.5, "Prioritise playing time.");
    add(
      "Regular starter",
      second,
      rating - 1.5,
      0.5,
      "Build experience in Division 2.",
    );
    add("Foreign club", abroad, rating + 0.5, 0.55, "Adapt to a new league.");
  } else if (mode === "Prime time") {
    add(
      "Step up",
      catalogue,
      rating + 1.5,
      1,
      "High expectations after a big move.",
    );
    add("Step up abroad", abroad, rating + 1, 1, "Prove yourself overseas.");
    add(
      "Star of the team",
      home,
      rating - 1,
      1.1,
      "The squad is built around you.",
    );
    add("Safe choice", home, rating, 1, "A familiar level of competition.");
  } else if (mode === "Late bloomer") {
    add(
      "Part-time contract",
      second,
      Math.min(...second.map((c) => c.level)),
      0.5,
      "Keep your day job.",
    );
    add(
      "Second division",
      second,
      rating - 0.5,
      0.6,
      "Build match experience.",
    );
    add(
      "Second division",
      second,
      rating + 0.5,
      0.6,
      "Compete for a starting spot.",
    );
    add(
      "One-week trial",
      first,
      rating + 2,
      0.7,
      "Earn a 7.0 match rating to win the contract.",
    );
  } else {
    add(
      "Hometown club",
      home,
      rating - 2,
      0.8,
      "Strong support from the fans.",
    );
    add(
      "Bench at a big club",
      catalogue,
      rating + 2,
      1.1,
      "Chase a trophy with fewer minutes.",
    );
    add(
      "Money league",
      catalogue.filter((c) =>
        ["Saudi Arabia", "Qatar", "USA"].includes(c.country),
      ),
      rating - 2,
      2.5,
      "Higher wages, less exposure.",
    );
    add(
      "Player-coach",
      second,
      rating - 3,
      0.7,
      "Begin your coaching journey.",
    );
  }
  // Use career_life.py contract lengths. Roll after choosing clubs to keep the pools independent.
  if (mode !== "Academy")
    for (const o of offers)
      o.years = pick(age >= 32 ? [1, 1, 2] : age >= 29 ? [2, 3] : [2, 3, 4, 5]);
  const history: string[] = [];
  if (mode === "Prime time") {
    const past = home
      .filter((c) => free(c))
      .sort((a, b) => Math.abs(a.level - rating) - Math.abs(b.level - rating));
    const youth = past.at(-1)!,
      senior = past[0]!;
    const best = development.slice(2, -1);
    history.push(
      "Age 16 · Joined " + youth.name + " as a youth player.",
      "Age 18 · Stepped into senior football with " + senior.name + ".",
      "Age " +
        (19 + (seed % (age - 19))) +
        " · Returned from " +
        pick(["an ankle sprain", "a hamstring injury", "a knee injury"]) +
        ".",
      "Best season · " +
        (2026 - age + 18 + best.indexOf(Math.max(...best))) +
        " with " +
        senior.name +
        ".",
    );
  }
  return { bio: { ...bio, history }, offers, state };
}
export type StartInfo = {
  bio: ReturnType<typeof prepare>["bio"];
  active: Offer;
  future?: Offer;
  trialRating?: number;
  signed: number;
};
export function signBio(bio: StartInfo["bio"], offer: Offer) {
  return {
    ...bio,
    morale: clip(bio.morale + offer.morale, 0, 100),
    fame: clip(bio.fame + offer.fame, 0, 100),
  } as StartInfo["bio"];
}
export function validStart(c: StartInfo, age: number, year: number) {
  const b = c.bio;
  const valid = (o: Offer) =>
    !!o &&
    Number.isInteger(o.id) &&
    !!clubFor(o.id) &&
    typeof o.kind === "string" &&
    typeof o.note === "string" &&
    Number.isSafeInteger(o.wage) &&
    o.wage >= 0 &&
    Number.isFinite(o.morale) &&
    Number.isFinite(o.fame) &&
    Number.isFinite(o.chance) &&
    Number.isInteger(o.years) &&
    o.years > 0 &&
    o.years <= 5 &&
    Number.isInteger(o.join);
  return (
    valid(c.active) &&
    c.active.join <= age + year - 2026 &&
    (!c.future ||
      (valid(c.future) && c.future.join === 18 && age + year - 2026 < 18)) &&
    Number.isInteger(c.signed) &&
    c.signed >= 2026 &&
    c.signed <= year &&
    b.mode === modeFor(age) &&
    roles.includes(b.position) &&
    characters.includes(b.character) &&
    childhoods.includes(b.childhood) &&
    feet.includes(b.foot) &&
    builds.includes(b.build) &&
    Number.isFinite(b.height) &&
    Number.isFinite(b.weight) &&
    Number.isFinite(b.rating) &&
    [
      b.durability,
      b.potential,
      b.legs,
      b.care,
      b.bloom,
      b.injury,
      b.morale,
      b.focus,
      b.trust,
      b.teammates,
      b.fame,
    ].every(Number.isFinite) &&
    Array.isArray(b.development) &&
    b.development.length === age - 15 &&
    b.development.every(Number.isFinite) &&
    Array.isArray(b.history) &&
    b.history.every((x) => typeof x === "string") &&
    skills.every(
      (k) =>
        Number.isFinite(b.attributes[k]) &&
        b.attributes[k]! >= 1 &&
        b.attributes[k]! <= 20,
    )
  );
}
