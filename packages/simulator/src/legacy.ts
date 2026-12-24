import type { Slot } from "./engine.ts";
import { ageOf, participation, trainingOf } from "./training.ts";
import { lifeOf, lifeScore } from "./life.ts";
import { financeOf, payslip, wealth, shop } from "./finance.ts";
import { caps, honours } from "./international.ts";
import { clubFor } from "./start.ts";
import { marketOf, employer } from "./market.ts";
import { publish } from "./media.ts";
import { fixtureDay } from "./calendar.ts";
import { seasonEnd, finish } from "./competitions.ts";

// Starting age sheet, ages 16 through 35 in order.
const weights = [
  1, 1.07, 1.05, 1.11, 1.15, 1.22, 1.29, 1.38, 1.47, 1.59, 1.56, 1.71, 1.89,
  2.12, 2.87, 3.12, 3.47, 4.16, 4.96, 6.38,
];
export type Legacy = {
  farewell?: number;
  returned?: number;
  retirement?: number;
  closed?: boolean;
  coaching?: number;
};
export type LegacyCommand = {
  kind: "legacy";
  action: "farewell" | "coach" | "comeback" | "close";
};
export const farewell = (s: Slot) => s.legacy?.farewell === s.year;
export const canReturn = (s: Slot) =>
  !!s.retired &&
  s.legacy?.retirement === s.year &&
  !s.legacy.closed &&
  !s.legacy.returned &&
  fixtureDay(s.year + 1, 0) - 3 <= s.today + 365;
export function validLegacy(s: Slot) {
  const l = s.legacy!;
  const year = (v?: number) =>
    v === undefined ||
    (Number.isInteger(v) &&
      v <= s.year &&
      v >= 2026 &&
      s.profile!.age + v - 2026 >= 30);
  return (
    !!s.career &&
    !!l &&
    typeof l === "object" &&
    !Array.isArray(l) &&
    ageOf(s) >= 30 &&
    [l.farewell, l.coaching, l.returned, l.retirement].every(year) &&
    (s.retired ? l.retirement === s.year : l.retirement === undefined) &&
    (l.closed === undefined || (!!s.retired && l.closed === true)) &&
    (!l.returned || l.returned > 2026) &&
    (!farewell(s) || !s.market?.agreed)
  );
}
export function archive(s: Slot): Slot {
  const market = {
    ...marketOf(s),
    agreed: undefined,
    offers: [],
    listed: false,
    message: "Playing career ended.",
  };
  return {
    ...s,
    retired: true,
    market,
    legacy: { ...s.legacy, retirement: s.year },
    life: s.life ? { ...s.life, pending: undefined } : undefined,
  };
}
// A comeback replaces any old agreement with a single bonus-free season at the employing club.
export function returnOffer(s: Slot): Slot {
  const { active } = employer(s);
  const deal = {
    id: active.id,
    wage: active.wage,
    type: "Renewal" as const,
    play: active.chance,
    price: 0,
    years: 1,
    bonus: 0,
    clause: 0,
  };
  return {
    ...s,
    retired: false,
    legacy: { ...s.legacy, retirement: undefined, returned: s.year + 1 },
    market: { ...marketOf(s), agreed: deal, offers: [], listed: false },
  };
}
export function summerRole(s: Slot, action: LegacyCommand["action"]): Slot {
  const career = s.career!,
    active = career.active;
  const name = clubFor(active.id)!.name;
  if (action === "comeback")
    return publish(
      s,
      "Comeback",
      s.playerName + " returns to " + name + " on a one-year deal.",
    );
  if (action === "farewell") {
    const bio = {
      ...career.bio,
      fame: Math.min(100, career.bio.fame + 10),
      morale: Math.min(100, career.bio.morale + 15),
    };
    return publish(
      {
        ...s,
        legacy: { ...s.legacy, farewell: s.year },
        career: { ...career, bio },
      },
      "Farewell",
      s.playerName +
        " announces a final season with " +
        name +
        ". All home fixtures sell out.",
    );
  }
  const wage = Math.round(active.wage * 0.6);
  const market = marketOf(s);
  const history = market.history.map((h) =>
    h.year === s.year ? { ...h, wage } : h,
  );
  return publish(
    {
      ...s,
      market: { ...market, history },
      legacy: { ...s.legacy, coaching: s.year },
      weeklyWage: wage * 100,
      career: {
        ...career,
        active: {
          ...active,
          kind: "Player-coach",
          wage,
          note: "Shared playing and coaching duties.",
        },
      },
    },
    "Club news",
    s.playerName +
      " joins the coaching staff at " +
      name +
      " while continuing to play.",
  );
}
export function talk(s: Slot) {
  const b = s.career!.bio,
    lines: string[] = [];
  if (b.legs <= 20)
    lines.push(
      "Doctor · Your legs are exhausted. Injury risk is higher and you need more rest between starts.",
    );
  else if (b.legs <= 45)
    lines.push(
      "Physio · You could have another good year or two if you rest between matches.",
    );
  const { minutes } = participation(s);
  if (s.games >= 10 && minutes < s.games * 30)
    lines.push(
      "Coach · You average under 30 minutes per fixture. A smaller club or a coaching role could offer more time on the pitch.",
    );
  if (ageOf(s) >= 33 && b.legs > 50 && minutes >= s.games * 60 && s.games >= 10)
    lines.push(
      "Coach · You are still a regular starter. Another season looks realistic with a managed workload.",
    );
  if (b.rating < trainingOf(s).peak - 1.5)
    lines.push(
      "Coach · You still read the game well, but you arrive a step late.",
    );
  if (b.morale < 40)
    lines.push("Family · We miss seeing you smile after a match.");
  if (wealth(s) > 150 * s.weeklyWage)
    lines.push(
      "Accountant · You’ve built a cushion worth more than 150 weeks of pay.",
    );
  return lines.length
    ? lines
    : ["Coach · You still have plenty to give this team."];
}
export function legacyReview(s: Slot) {
  const b = s.career!.bio,
    life = lifeOf(s),
    training = trainingOf(s);
  const weight = weights[s.profile!.age - 16] ?? 1;
  const history = [...s.history].reverse();
  const seasons = [
    ...history,
    {
      ...s,
      outcome: s.retired && s.top ? finish(s) : undefined,
      progress: undefined,
    },
  ].map((x) => {
    const games = s.reports.filter(
      (r) => r.day >= fixtureDay(x.year, 0) && r.day <= seasonEnd(x.year),
    );
    const id = x.outcome?.club ?? games[0]?.clubId ?? s.career!.active.id;
    const starts =
      x.progress?.starts ??
      (x.year === s.year
        ? participation(s).starts
        : games.filter((g) => g.rating && g.detail?.on === 0).length);
    const ability = x.progress?.startRating ?? b.rating;
    return {
      year: x.year,
      club: clubFor(id)!.name,
      id,
      starts,
      ability,
      apps: x.apps ?? x.games,
      goals: x.goals,
      assists: x.assists,
      rank: x.outcome?.rank,
      average:
        x.ratings.reduce((a, n) => a + n, 0) / Math.max(1, x.ratings.length),
      awards: honours(s).awards.filter(
        (a) => a.day >= fixtureDay(x.year, 0) && a.day <= seasonEnd(x.year),
      ),
    };
  });
  const first = seasons[0]!,
    home = seasons.filter((x) => x.id === first.id && x.apps > 0).length;
  const apps = seasons.reduce((a, x) => a + x.apps, 0);
  const senior = caps(s, "Senior"),
    youth = caps(s, "U21"),
    awards = honours(s).awards;
  const points =
    seasons.reduce((a, x) => a + x.starts * (x.ability / 12) ** 2, 0) * weight;
  const football = Math.round(
    Math.min(
      100,
      Math.min(55, points / 12) +
        Math.min(20, training.peak) +
        Math.min(15, awards.length * 0.6) +
        Math.min(10, senior.apps * 0.25 + youth.apps * 0.1),
    ),
  );
  const last = s.reports.find((r) => r.rating > 0),
    debut = [...s.reports].reverse().find((r) => r.rating > 0);
  const best = s.reports.reduce<typeof last>(
    (a, r) => (r.rating > (a?.rating ?? 0) ? r : a),
    undefined,
  );
  const ending =
    life.coaching >= 60
      ? [
          "Coach",
          "Your coaching badge opens the door to a dugout of your own. The first job is to pick your staff.",
        ]
      : b.fame >= 70
        ? [
            "TV star",
            "A studio offers you a seat on its weekend panel. Your next big match starts in front of a camera.",
          ]
        : wealth(s) > 2e9
          ? [
              "Club owner",
              "Your savings put a stake in a club within reach. This time you can shape the academy that finds the next generation.",
            ]
          : home >= 3
            ? [
                "Hometown hero",
                "After " +
                  home +
                  " seasons on the pitch for " +
                  first.club +
                  ", the club invites you back as an ambassador.",
              ]
            : [
                "Starting again",
                "The wage stops. A local coaching course gives you a first step towards a different working life.",
              ];
  const assets = financeOf(s).assets;
  const income = assets.reduce(
    (n, a) => n + Math.round(a.value * shop[a.item].income),
    0,
  );
  const cost = (payslip(s).living + s.weeklyCost) * 52;
  return {
    seasons,
    first,
    milestones: [...s.reports]
      .reverse()
      .filter((r) => r.rating > 0)
      .flatMap((report, i) =>
        [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000].includes(i + 1)
          ? [{ count: i + 1, report }]
          : [],
      ),
    apps,
    goals: seasons.reduce((a, x) => a + x.goals, 0),
    assists: seasons.reduce((a, x) => a + x.assists, 0),
    senior,
    youth,
    football,
    weight,
    life: lifeScore(s),
    last,
    debut,
    best,
    ending,
    awards,
    wealth: wealth(s),
    cost,
    income,
  };
}
