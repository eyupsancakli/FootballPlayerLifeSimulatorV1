import type { Slot } from "./engine.ts";
import {
  clubFor,
  canonical,
  money,
  type Offer,
  type StartInfo,
} from "./start.ts";
import { xi } from "./rules.ts";
import { catalogue, createWorld, type Club } from "./world.ts";
import { ageOf, participation } from "./training.ts";
import { EU, YOUTH_ROUTES } from "./startData.ts";

export const agents = {
  "No agent": {
    fee: 0,
    wage: 1,
    reach: -0.5,
    push: -0.3,
    note: "Represent yourself. No commission, fewer contacts.",
  },
  "Family friend": {
    fee: 0.03,
    wage: 1.03,
    reach: -0.2,
    push: -0.1,
    note: "A morale boost on first appointment. Can miss a deadline.",
  },
  "Hungry young agent": {
    fee: 0.06,
    wage: 1.1,
    reach: 0.3,
    push: 0.4,
    note: "Pushes for more playing time and a move.",
  },
  "Trusted veteran": {
    fee: 0.08,
    wage: 1.15,
    reach: 0.4,
    push: 0.2,
    note: "Protects trust below 30 during negotiations.",
  },
  "Super agent": {
    fee: 0.12,
    wage: 1.3,
    reach: 0.9,
    push: 0.8,
    note: "Wide network. Each approach costs extra manager trust.",
  },
} as const;
export type Agent = keyof typeof agents;
export const goals = [
  "Game time",
  "Popularity",
  "Bigger club",
  "Money",
  "Close to home",
] as const;
export type Goal = (typeof goals)[number];
export const requests = [
  "Loan",
  "Transfer",
  "Renewal",
  "Free transfer",
] as const;
export type RequestType = (typeof requests)[number];
export type Deal = {
  id: number;
  type: RequestType;
  years: number;
  wage: number;
  bonus: number;
  clause: number;
  price: number;
  play: number;
};
type Parent = { active: Offer; signed: number };
export type Market = {
  listed?: boolean;
  agent: Agent;
  friendUsed: boolean;
  goal: Goal;
  clause: number;
  bonus: number;
  parent?: Parent;
  agreed?: Deal;
  offers: Deal[];
  message: string;
  calls: Partial<Record<RequestType, number>>;
  history: {
    year: number;
    from: number;
    to: number;
    kind: string;
    wage: number;
    price: number;
    bonus: number;
  }[];
};
export type MarketCommand =
  | { kind: "market"; action: "agent"; agent: Agent }
  | { kind: "market"; action: "ask"; request: RequestType; goal: Goal }
  | { kind: "market"; action: "agree" | "decline"; id: number };
export const marketOf = (s: Slot): Market =>
  s.market ?? {
    agent: "No agent",
    friendUsed: false,
    goal: "Game time",
    clause: 0,
    bonus: 0,
    offers: [],
    message: "",
    calls: {},
    history: [],
  };
export const employer = (s: Slot) => s.market?.parent ?? s.career!;
export const yearsLeft = (s: Slot) =>
  Math.max(0, employer(s).signed + employer(s).active.years - s.year);
export const mustSign = (s: Slot) =>
  s.legacy?.farewell !== s.year &&
  !!s.career &&
  !s.career.future &&
  !s.market?.agreed &&
  (!!s.market?.listed || yearsLeft(s) <= 1);
const clamp = (v: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, v));
const sigmoid = (v: number) => 1 / (1 + Math.exp(-v));
const rounded = (v: number, unit: number) => Math.round(v / unit) * unit;
export function valueOfPlayer(rating: number, age: number, years: number) {
  const factor =
    age <= 21
      ? 1.25
      : age <= 25
        ? 1.1
        : age <= 28
          ? 1
          : Math.max(0.08, 1 - (age - 28) * 0.16);
  return rounded(
    4e5 *
      Math.exp((rating - 10) * 0.7) *
      factor *
      (0.35 + 0.2 * clamp(years, 0, 4)),
    10000,
  );
}
function performance(s: Slot) {
  const form = s.ratings.slice(-10);
  if (!form.length) return 0;
  return clamp(form.reduce((n, r) => n + r - 7, 0) / 10, -0.8, 0.8);
}
export const marketValue = (s: Slot) => {
  const b = s.career!.bio;
  const upside =
    ageOf(s) <= 23 ? clamp(b.potential - b.rating, 0, 5) * 0.045 : 0;
  return Math.max(
    10000,
    rounded(
      valueOfPlayer(b.rating, ageOf(s), yearsLeft(s)) *
        (1 + upside + performance(s) * 0.16),
      10000,
    ),
  );
};
export function agentLocked(s: Slot) {
  const m = marketOf(s);
  return (
    !!m.agreed ||
    !!m.offers.length ||
    m.history.some(
      (h) =>
        h.year === s.year &&
        ["Free transfer", "Transfer", "Renewal", "Loan"].includes(h.kind),
    )
  );
}
export function netPay(s: Slot) {
  return s.career
    ? Math.round(s.weeklyWage * (1 - agents[marketOf(s).agent].fee) * 0.55)
    : s.weeklyWage;
}
export function permission(s: Slot, type: "Loan" | "Transfer") {
  const a = agents[marketOf(s).agent];
  return type === "Loan"
    ? sigmoid(
        -0.4 +
          (1 - Math.min(participation(s).starts, 30) / 30) * 2.4 +
          (22 - ageOf(s)) * 0.1 +
          a.push,
      )
    : sigmoid(
        -0.9 +
          (4 - yearsLeft(s)) * 0.55 +
          (50 - s.career!.bio.trust) * 0.02 +
          a.push,
      );
}
export function blocked(s: Slot, type: RequestType) {
  if (s.legacy?.farewell === s.year)
    return "Farewell season · Contract talks are closed.";
  const m = marketOf(s);
  if (s.career?.future) return "Your move at 18 is already signed.";
  if (m.agreed) return "Next season’s agreement is signed.";
  if (m.listed) return "Choose a destination under Offers.";
  // A new club wants a regular signing to settle. Allow exits for limited
  // minutes, expiring deals, or a release clause that a buyer can meet.
  if (
    (type === "Transfer" || type === "Loan") &&
    yearsLeft(s) > 1 &&
    m.history.some(
      (h) =>
        h.year === s.year &&
        (h.kind === "Transfer" || h.kind === "Free transfer"),
    ) &&
    (s.games < 6 || participation(s).minutes >= s.games * 45) &&
    !(type === "Transfer" && m.clause > 0 && m.clause <= marketValue(s))
  )
    return "Your new club wants you to settle in this season.";
  if (m.parent && type === "Loan") return "Already on loan.";
  if (type === "Loan" && yearsLeft(s) <= 1)
    return "A loan needs a contract covering next season.";
  if (m.calls[type] === s.weeks && m.offers.some((x) => x.type === type))
    return "Review your existing offers first.";
  if (type === "Transfer" && yearsLeft(s) <= 1)
    return "Use Free transfer in your final season.";
  if (type === "Free transfer" && yearsLeft(s) > 1)
    return "Available in your final season.";
  if (m.calls[type] === s.weeks && !(type === "Renewal" && yearsLeft(s) <= 1))
    return "Already requested this week.";
  return "";
}
type Random = () => number;
export function clubStanding(s: Slot, c: Club) {
  if (c.id < 0) return c.reputation;
  const division = s.top ? (s.top.includes(c.id) ? 1 : 2) : c.division;
  let change = (c.division - division) * 4;
  for (const [i, h] of s.history.slice(0, 3).entries()) {
    const o = h.outcome;
    if (!o) continue;
    const success =
      (o.champion === c.id ? 3 : 0) + (o.cupWinner === c.id ? 2 : 0);
    change += success / (1 + i);
  }
  return clamp(c.reputation + change, 1, 100);
}
function terms(
  s: Slot,
  c: Club,
  type: RequestType,
  price: number,
  random: Random,
  goal: Goal,
): Deal {
  const pick = (xs: number[]) => xs[Math.floor(random() * xs.length)]!;
  const age = ageOf(s),
    a = agents[marketOf(s).agent],
    gap = s.career!.bio.rating - c.level;
  const play = Math.round(100 * sigmoid(gap * 0.55 + 0.9));
  const wage = rounded(
    (clubStanding(s, c) ** 2.6 / 9) *
      a.wage *
      clamp(
        1 + gap * 0.06 + performance(s) * 0.1 - Math.max(0, age - 31) * 0.038,
        0.58,
        1.27,
      ),
    100,
  );
  const years = pick(age >= 32 ? [1, 1, 2] : age >= 29 ? [2, 3] : [2, 3, 4, 5]);
  // Agents trade up-front money for a cheaper exit when chasing a move.
  const bonus =
    wage *
    (pick([4, 8, 12]) +
      (goal === "Money" ? 2 : goal === "Bigger club" ? -2 : 0));
  const clause = rounded(
    marketValue(s) *
      (goal === "Money" ? 1.85 : goal === "Bigger club" ? 1.25 : 1.6),
    100000,
  );
  if (type === "Loan")
    return {
      id: c.id,
      type,
      play,
      price: 0,
      years: 1,
      wage: employer(s).active.wage,
      bonus: 0,
      clause: 0,
    };
  return {
    id: c.id,
    type,
    play,
    price,
    wage,
    years,
    bonus: type === "Free transfer" ? bonus + 4 * wage : bonus,
    clause,
  };
}
function search(
  s: Slot,
  goal: Goal,
  type: RequestType,
  price: number,
  random: Random,
) {
  const age = ageOf(s),
    b = s.career!.bio,
    nation = canonical(s.profile!.nation),
    current = clubFor(s.career!.active.id)!;
  const a = agents[marketOf(s).agent];
  const world = createWorld(s.seed, s.year, s.pools);
  const found: { score: number; deal: Deal }[] = [];
  const eu = (country: string) => (EU as readonly string[]).includes(country);
  const routes = YOUTH_ROUTES[b.base as keyof typeof YOUTH_ROUTES];
  const demand = price > marketValue(s) ? 0.45 : 1;
  const firstAbroad =
    current.country === b.base &&
    !marketOf(s).history.some((x) => clubFor(x.to)!.country !== b.base);
  for (const c of catalogue) {
    if (c.id === current.id || c.id === employer(s).active.id) continue;
    if (
      age + 1 < 18 &&
      c.country !== current.country &&
      !(eu(current.country) && eu(c.country))
    )
      continue;
    const gap = b.rating - c.level;
    const chance =
      0.5 *
      sigmoid(
        gap * 1.6 +
          1.2 +
          (b.fame - 30) * 0.012 -
          Math.max(0, age - 30) * 0.32 +
          a.reach,
      ) *
      (gap < 2.5 ? 1 : 0.15);
    // Clubs have finite fee budgets. Expiring contracts and loans stay accessible.
    const standing = clubStanding(s, c);
    const budget = 120000 * Math.exp((c.level - 8) * 0.7) + standing ** 2 * 110;
    if (
      price > budget ||
      random() >
        chance *
          (1 + (s.stories?.interest ?? 0) / 100) *
          demand *
          clamp(1.15 - (price / budget) * 0.55, 0.15, 1)
    )
      continue;
    const deal = terms(s, c, type, price, random, goal);
    // Estimate minutes against the last starter in this role, not just club prestige.
    const rivals = world
      .roster(c)
      .filter((p) => p.position === b.position)
      .sort((a, b) => b.rating - a.rating);
    const starter = rivals[xi[b.position] - 1]?.rating ?? c.level - 1;
    const edge = clamp(b.rating - starter, -4, 4);
    const play = sigmoid(gap * 0.25 + edge * 0.42 + 0.9);
    deal.play = Math.round(play * 100);
    if (type === "Loan" && deal.play < 35) continue;
    const depth = rivals.filter((p) => p.rating > b.rating + 0.5).length;
    if (depth >= xi[b.position] + 1 && deal.play < 25) continue;
    const need = depth < xi[b.position] ? 4 : -2;
    const score = {
      "Game time": play * 100 + c.level * 6,
      Popularity: standing,
      "Bigger club": c.level * 5 + play * 20,
      Money: deal.wage / 300,
      "Close to home":
        (c.country === nation ? 60 : 0) + c.level * 2 + play * 20,
    }[goal];
    const route =
      firstAbroad && routes
        ? ((routes as Record<string, number>)[c.country] ?? 0)
        : 0;
    const noise =
      Math.sqrt(-2 * Math.log(1 - random())) *
      Math.cos(2 * Math.PI * random()) *
      4;
    found.push({
      deal,
      score: score + need + noise + route + edge * (type === "Loan" ? 3 : 1.5),
    });
  }
  return found
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.deal);
}
// Honour signed agreements. Otherwise the original club can sell a
// Breakthrough player who missed the two-season starts target.
export function reviewDeadline(s: Slot, random: Random): Slot {
  const m = marketOf(s);
  if (
    s.year !== 2027 ||
    s.career?.bio.mode !== "Breakthrough" ||
    m.agreed ||
    m.listed ||
    m.history.some(
      (h) => h.kind === "Transfer" || h.kind === "Free transfer",
    ) ||
    !s.history[0]?.progress
  )
    return s;
  if (participation(s).starts + s.history[0].progress.starts >= 15) return s;
  const free = yearsLeft(s) <= 1;
  const offers = search(
    s,
    m.goal,
    free ? "Free transfer" : "Transfer",
    free ? 0 : Math.min(m.clause || Infinity, marketValue(s)),
    random,
  );
  if (!offers.length) return s;
  return {
    ...s,
    career: {
      ...s.career,
      bio: { ...s.career.bio, fame: clamp(s.career.bio.fame - 5) },
    },
    market: {
      ...m,
      listed: true,
      offers,
      message:
        "Fewer than 15 starts across two seasons. Your club is moving you on. Choose a destination under Offers.",
    },
  };
}
export function negotiate(s: Slot, cmd: MarketCommand, random: Random) {
  if (s.legacy?.farewell === s.year) return;
  if (!s.career) return;
  const m = marketOf(s),
    bio = { ...s.career.bio };
  const market = { ...m };
  const output = () => ({ market, career: { ...s.career!, bio } });
  if (cmd.action === "agent") {
    if (
      agentLocked(s) ||
      !Object.hasOwn(agents, cmd.agent) ||
      cmd.agent === m.agent ||
      (cmd.agent === "Super agent" && bio.fame < 50)
    )
      return;
    if (cmd.agent === "Family friend" && !m.friendUsed) {
      bio.morale = clamp(bio.morale + 5);
      market.friendUsed = true;
    }
    market.agent = cmd.agent;
    market.message =
      cmd.agent === "No agent"
        ? "You now represent yourself."
        : cmd.agent + " appointed. Commission starts with the next wage.";
    return output();
  }
  if (m.agreed || s.career.future) return;
  if (cmd.action !== "ask") {
    const deal = m.offers.find((x) => x.id === cmd.id);
    if (!deal) return;
    if (cmd.action === "decline") {
      if (m.listed && m.offers.length === 1) return;
      market.offers = m.offers.filter((x) => x.id !== deal.id);
      market.message = "Offer declined · " + clubFor(deal.id)!.name;
    } else {
      market.listed = false;
      market.agreed = deal;
      market.offers = [];
      market.message =
        "Signed for next season. Finish your current fixtures first.";
    }
    return output();
  }
  const { request, goal } = cmd;
  if (
    !requests.includes(request) ||
    !goals.includes(goal) ||
    blocked(s, request)
  )
    return;

  market.calls = { ...m.calls, [request]: s.weeks };
  market.goal = goal;
  let cost = m.agent === "Super agent" ? 5 : 0;
  const value = marketValue(s);
  let offers: Deal[] = [];
  let message = "";
  if (request === "Renewal") {
    bio.focus = clamp(bio.focus - 2);
    const ratings = s.ratings.slice(-5);
    const form = ratings.length
      ? ratings.reduce((a, n) => a + n, 0) / ratings.length
      : 6.5;
    if (
      yearsLeft(s) <= 1 ||
      random() < sigmoid(2 - yearsLeft(s) + form - 6.5 + agents[m.agent].push)
    ) {
      const deal = terms(
        s,
        clubFor(employer(s).active.id)!,
        request,
        0,
        random,
        goal,
      );
      const floor = ageOf(s) >= 32 && yearsLeft(s) <= 1 ? 0.85 : 1;
      deal.wage = Math.max(
        deal.wage,
        Math.round(employer(s).active.wage * floor),
      );
      deal.years = Math.min(5, Math.max(deal.years, yearsLeft(s)));
      offers = [deal];
      // At graduation, show senior options before a short local fallback.
      if (deal.id < 0 && ageOf(s) >= 17 && yearsLeft(s) <= 1) {
        deal.years = 1;
        if (
          !m.offers.some((o) => o.type === "Free transfer") &&
          m.calls["Free transfer"] !== s.weeks
        ) {
          offers.unshift(...search(s, goal, "Free transfer", 0, random));
          market.calls["Free transfer"] = s.weeks;
        }
      }
      message = "Your club offered new terms. Negotiations cost 2 focus.";
    } else message = "The club wants to wait. Negotiations cost 2 focus.";
  } else {
    let price = 0,
      canSearch = true;
    if (request === "Loan" || request === "Transfer") {
      const yes = random() < permission(s, request);
      if (request === "Loan") {
        cost += yes ? 2 : 5;
        canSearch = yes;
        message = yes
          ? "Loan approved. Your parent club keeps paying your wage."
          : "Loan refused. The manager wants you to stay.";
      } else {
        cost += yes ? 6 : 14;
        price = yes ? value : Math.floor(value * 1.6);
        const clause = m.clause > 0 && m.clause <= price;
        if (clause) price = m.clause;
        message =
          (yes ? "Transfer approved. " : "Request refused. ") +
          (clause
            ? "A buyer can trigger your release clause at "
            : "The club will accept ") +
          money(price) +
          ".";
      }
    } else message = "You can move without a fee when your contract ends.";
    if (canSearch) {
      const missed =
        m.agent === "Family friend" &&
        request !== "Free transfer" &&
        random() < 0.1;
      offers = missed ? [] : search(s, goal, request, price, random);
      if (!offers.length)
        message += missed
          ? " Your friend missed the deadline."
          : " No suitable clubs responded.";
    }
  }
  bio.trust = clamp(
    bio.trust - cost,
    m.agent === "Trusted veteran" ? Math.min(bio.trust, 30) : 0,
  );
  market.message = message;
  market.offers = [
    ...m.offers.filter(
      (o) => o.type !== request && !offers.some((x) => x.id === o.id),
    ),
    ...offers,
  ];
  return output();
}
export function rollover(s: Slot, career: StartInfo) {
  const old = marketOf(s),
    deal = old.agreed,
    year = s.year + 1;
  const market: Market = {
    ...old,
    calls: {},
    offers: [],
    message: "",
    agreed: undefined,
    parent: undefined,
  };
  const from = s.career!.active.id;
  let moved = career;
  if (deal) {
    const loan = deal.type === "Loan";
    const active: Offer = {
      id: deal.id,
      years: deal.years,
      wage: deal.wage,
      kind:
        deal.type === "Renewal" && employer(s).active.kind === "Player-coach"
          ? "Player-coach"
          : deal.type,
      join: ageOf(s) + 1,
      note: "Signed for " + year,
      chance: deal.play,
      morale: 0,
      fame: 0,
    };
    if (loan) market.parent = { active: career.active, signed: career.signed };
    else {
      market.bonus = deal.bonus;
      market.clause = deal.clause;
    }
    moved = { active, signed: year, bio: career.bio };
  } else if (old.parent) moved = { ...old.parent, bio: career.bio };
  if (from !== moved.active.id)
    moved = { ...moved, bio: { ...moved.bio, trust: 50, teammates: 45 } };
  if (deal || from !== moved.active.id) {
    const kind = deal?.type ?? (old.parent ? "Loan return" : "Academy move");
    market.history = [
      {
        year,
        from,
        to: moved.active.id,
        kind,
        wage: moved.active.wage,
        price: deal?.price ?? 0,
        bonus: deal?.bonus ?? 0,
      },
      ...old.history,
    ];
    market.message = kind + " · " + clubFor(moved.active.id)!.name;
  }
  return { market, career: moved, credit: (deal?.bonus ?? 0) * 55 };
}
