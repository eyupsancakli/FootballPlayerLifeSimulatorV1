import type { Slot } from "./engine.ts";
import { ageOf } from "./training.ts";
import { agents, marketOf, netPay } from "./market.ts";
import { money } from "./start.ts";
import { experts } from "./lifeData.ts";
import { displayDay } from "./calendar.ts";

// All amounts are integer cents. The market rates are game parameters from career_life.py.
export const lifestyles = {
  Modest: { rate: 35, care: 4, morale: -3, fame: 0, family: -1 },
  Comfortable: { rate: 60, care: 0, morale: 0, fame: 0, family: 0 },
  "Star life": { rate: 92, care: -6, morale: 5, fame: 4, family: 1 },
};
export type Lifestyle = keyof typeof lifestyles;
type Impacts = Partial<Record<"morale" | "trust" | "fame" | "family", number>>;
function listing(
  group: string,
  euros: number,
  growth: number,
  spread: number,
  income: number,
  failure: number,
  effects: Impacts = {},
) {
  return {
    group,
    price: euros * 100,
    growth,
    spread,
    income,
    failure,
    effects,
  };
}
export const shop = {
  "Small flat to rent out": listing("Property", 180000, 0.03, 0.05, 0.045, 0),
  "Family house": listing("Property", 600000, 0.03, 0.05, 0, 0, {
    morale: 8,
    family: 4,
  }),
  "Holiday villa": listing("Property", 1200000, 0.03, 0.08, 0.03, 0, {
    morale: 6,
    fame: 2,
  }),
  "World share fund": listing("Investments", 50000, 0.055, 0.15, 0, 0),
  "Football school": listing("Investments", 400000, 0.01, 0.04, 0.06, 0.04, {
    fame: 5,
  }),
  "Restaurant with your name": listing(
    "Investments",
    250000,
    0,
    0.08,
    0.11,
    0.16,
    { fame: 4 },
  ),
  "Cousin's start-up": listing("Investments", 100000, 0.45, 0.6, 0, 0.35, {
    morale: 3,
  }),
  "Family car": listing("Cars", 30000, -0.15, 0.02, 0, 0, {
    morale: 2,
    family: 2,
  }),
  "Sports car": listing("Cars", 120000, -0.2, 0.03, 0, 0, {
    morale: 7,
    fame: 3,
    trust: -2,
  }),
  "Classic car": listing("Cars", 200000, 0.04, 0.1, 0, 0, { morale: 5 }),
};
export type Item = keyof typeof shop;
export type Holding = {
  id: number;
  item: Item;
  value: number;
  day: number;
  income: number;
};
export const categories = {
  gross: "Gross wages",
  agent: "Agent fees",
  tax: "Wage tax",
  living: "Lifestyle",
  experts: "Experts",
  personal: "Personal decisions",
  bonus: "Net signing bonus",
  interest: "Savings interest",
  income: "Asset income",
  purchases: "Purchases",
  sales: "Sales",
  forced: "Forced sale",
  other: "Other costs",
};
type Flow = Record<keyof typeof categories, number>;
export type Statement = Flow & {
  year: number;
  month: number;
  season: number;
  change: number;
};
export type Finance = {
  lifestyle: Lifestyle;
  assets: Holding[];
  opening: number;
  months: Statement[];
  news: string[];
  closed: number;
  nextId: number;
  owned: Item[];
  weeks: Record<Lifestyle, number>;
};
export type FinanceCommand = { kind: "finance" } & (
  | { action: "lifestyle"; lifestyle: Lifestyle }
  | { action: "buy"; item: Item }
  | { action: "sell"; id: number }
);
export const financeOf = (s: Slot): Finance =>
  s.finance ?? {
    lifestyle: "Comfortable",
    assets: [],
    opening: s.balance,
    months: [],
    news: [],
    closed: 0,
    nextId: 1,
    owned: [],
    weeks: { Modest: 0, Comfortable: 0, "Star life": 0 },
  };
export const wealth = (s: Slot) =>
  financeOf(s).assets.reduce((v, a) => v + a.value, s.balance);
export const proceeds = (a: Holding) => Math.round(a.value * 0.95);
export const flowKeys = Object.keys(categories) as (keyof Flow)[];
export function cashFlow(row: Partial<Flow>) {
  return flowKeys.reduce((n, k) => n + (row[k] ?? 0), 0);
}
export function payslip(s: Slot, style = financeOf(s).lifestyle) {
  const gross = s.weeklyWage,
    agent = Math.round(gross * agents[marketOf(s).agent].fee),
    net = netPay(s),
    living = Math.round((net * lifestyles[style].rate) / 100);
  const fees = Object.entries(s.life?.team ?? {}).reduce(
    (n, [k, h]) => n + experts[k]!.cost[h.level]! * 100,
    0,
  );
  return {
    gross,
    agent,
    tax: gross - agent - net,
    net,
    living,
    fees,
    saved: net - living - s.weeklyCost,
  };
}
function record(
  f: Finance,
  day: number,
  season: number,
  flow: Partial<Flow>,
): Finance {
  const d = new Date(day * 86400000),
    year = d.getUTCFullYear(),
    month = d.getUTCMonth() + 1;
  const prev = f.months[0],
    same =
      prev?.year === year && prev.month === month && prev.season === season;
  const row = { year, month, season, change: 0 } as Statement;
  for (const k of flowKeys) row[k] = (same ? prev[k] : 0) + (flow[k] ?? 0);
  row.change = cashFlow(row);
  return { ...f, months: [row, ...(same ? f.months.slice(1) : f.months)] };
}
function news(f: Finance, day: number, text: string) {
  return {
    ...f,
    news: [displayDay(day, true) + " · " + text, ...f.news].slice(0, 40),
  };
}
function post(
  s: Slot,
  f: Finance,
  flow: Partial<Flow>,
  day = s.today,
  season = s.year,
): Slot {
  return {
    ...s,
    finance: record(f, day, season, flow),
    balance: s.balance + cashFlow(flow),
  };
}
export function personalPayment(before: Slot, after: Slot, hire: boolean) {
  const diff = after.balance - before.balance;
  if (!diff) return after;
  return {
    ...after,
    finance: record(
      financeOf(before),
      before.today,
      before.year,
      hire ? { experts: diff } : { personal: diff },
    ),
  };
}
export function payroll(
  before: Slot,
  after: Slot,
  day: number,
  active: boolean,
  fees: number,
) {
  if (!before.career)
    return {
      ...after,
      balance: after.balance + before.weeklyWage - before.weeklyCost,
    };
  const f = financeOf(before),
    p = payslip(before),
    style = f.lifestyle;
  const flow = {
    gross: p.gross,
    agent: -p.agent,
    tax: -p.tax,
    living: -p.living,
    other: -before.weeklyCost,
    experts: -fees,
    personal: after.balance - before.balance + fees,
  };
  return post(
    { ...after, balance: before.balance },
    { ...f, weeks: { ...f.weeks, [style]: f.weeks[style] + 1 } },
    flow,
    day,
    before.year + Number(!active),
  );
}
export function bonusPayment(s: Slot, credit: number) {
  return credit
    ? post(s, financeOf(s), { bonus: credit }, s.today, s.year + 1)
    : s;
}
const cap = (x: number) => Math.max(0, Math.min(100, x));
function impact(s: Slot, e: Impacts, care = 0) {
  const career = s.career!,
    b = career.bio;
  return {
    ...s,
    life: s.life && { ...s.life, family: cap(s.life.family + (e.family ?? 0)) },
    career: {
      ...career,
      bio: {
        ...b,
        care: cap(b.care + care),
        morale: cap(b.morale + (e.morale ?? 0)),
        trust: cap(b.trust + (e.trust ?? 0)),
        fame: cap(b.fame + (e.fame ?? 0)),
      },
    },
  };
}
export function buyBlock(s: Slot, item: Item) {
  if (!s.career || ageOf(s) < 18) return "Available from age 18";
  if (!Object.hasOwn(shop, item)) return "Unavailable";
  if (s.balance < shop[item].price) return "Insufficient cash";
  return "";
}
export function transact(s: Slot, c: FinanceCommand) {
  if (!s.career || s.retired) return;
  const f = financeOf(s);
  if (c.action === "lifestyle") {
    if (!Object.hasOwn(lifestyles, c.lifestyle) || c.lifestyle === f.lifestyle)
      return;
    return {
      ...s,
      finance: news(
        { ...f, lifestyle: c.lifestyle },
        s.today,
        c.lifestyle + " from next payday.",
      ),
    };
  }
  if (c.action === "buy") {
    const item = c.item;
    if (buyBlock(s, item)) return;
    const value = shop[item].price,
      id = f.nextId;
    const held = f.owned.includes(item);
    const updated = news(
      {
        ...f,
        nextId: id + 1,
        owned: held ? f.owned : [...f.owned, item],
        assets: [...f.assets, { item, id, day: s.today, value, income: 0 }],
      },
      s.today,
      "Bought " + item + " · " + money(value / 100),
    );
    return post(held ? s : impact(s, shop[item].effects), updated, {
      purchases: -value,
    });
  }
  if (c.action !== "sell") return;
  const a = f.assets.find((x) => x.id === c.id);
  if (!a) return;
  const sales = proceeds(a);
  return post(
    s,
    news(
      { ...f, assets: f.assets.filter((x) => x.id !== a.id) },
      s.today,
      "Sold " + a.item + " · " + money(sales / 100),
    ),
    { sales },
  );
}
// Separate annual draws keep portfolio changes from consuming match randomness.
function draw(s: Slot, key: number, salt: number) {
  let x =
    Math.imul(s.seed ^ salt, 0x45d9f3b) ^
    Math.imul(s.year, 0x27d4eb2d) ^
    Math.imul(key, 0x165667b1);
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}
export function closeBooks(s: Slot): Slot {
  if (!s.career || s.finance?.closed === s.year) return s;
  let f = financeOf(s);
  const weeks = Object.values(f.weeks).reduce((a, b) => a + b, 0);
  const effect = (key: "morale" | "care" | "fame" | "family") =>
    (Object.keys(lifestyles) as Lifestyle[]).reduce(
      (n, k) => n + lifestyles[k][key] * f.weeks[k],
      0,
    ) / Math.max(weeks, 1);
  const interest = Math.round(Math.max(s.balance, 0) * 0.02);
  let income = 0,
    forced = 0,
    change = 0;
  const assets: Holding[] = [];
  for (const a of f.assets) {
    const spec = shop[a.item],
      fraction = Math.min(1, (s.today - a.day) / 365);
    const key = a.item === "World share fund" ? 0 : a.id;
    if (draw(s, key, 31) < 1 - (1 - spec.failure) ** fraction) {
      f = news(f, s.today, a.item + " closed · Lost " + money(a.value / 100));
      change -= a.value;
      continue;
    }
    const normal =
      Math.sqrt(-2 * Math.log(1 - draw(s, key, 47))) *
      Math.cos(2 * Math.PI * draw(s, key, 73));
    const earned = Math.round(a.value * spec.income * fraction);
    const value = Math.max(
      1,
      Math.round(
        a.value *
          Math.max(
            0.2,
            1 +
              spec.growth * fraction +
              normal * spec.spread * Math.sqrt(fraction),
          ),
      ),
    );
    income += earned;
    change += value - a.value;
    assets.push({ ...a, value, income: a.income + earned });
  }
  if (s.balance + interest + income < 0 && assets.length) {
    const a = assets.pop()!;
    forced = Math.round(a.value * 0.85);
    f = news(
      f,
      s.today,
      "Forced sale · " +
        a.item +
        " for " +
        money(forced / 100) +
        " · Morale −10",
    );
  }
  f = news(
    {
      ...f,
      assets,
      closed: s.year,
      weeks: { Modest: 0, Comfortable: 0, "Star life": 0 },
    },
    s.today,
    "Year end · Interest " +
      money(interest / 100) +
      " · Income " +
      money(income / 100) +
      " · Value change " +
      money(change / 100),
  );
  if (s.balance + interest + income + forced < 0)
    f = news(
      f,
      s.today,
      "In debt · Review your spending and sell assets to recover.",
    );
  const updated = impact(
    s,
    {
      morale: effect("morale") - (forced ? 10 : 0),
      family: effect("family"),
      fame: effect("fame"),
    },
    effect("care") + (50 - s.career.bio.care) * 0.25,
  );
  return post(updated, f, { interest, income, forced });
}
export function validFinance(s: Slot) {
  const f = s.finance!;
  const int = (x: number) => Number.isSafeInteger(x) && x >= 0;
  if (
    !s.career ||
    !f ||
    !Number.isSafeInteger(f.opening) ||
    !int(f.nextId) ||
    f.nextId < 1 ||
    !int(f.closed) ||
    f.closed > s.year ||
    !Object.hasOwn(lifestyles, f.lifestyle) ||
    !f.weeks ||
    !Object.keys(lifestyles).every(
      (k) => int(f.weeks[k as Lifestyle]) && f.weeks[k as Lifestyle] <= 54,
    )
  )
    return false;
  if (
    !Array.isArray(f.news) ||
    f.news.length > 40 ||
    !f.news.every((x) => typeof x === "string") ||
    !Array.isArray(f.owned) ||
    !f.owned.every((x) => Object.hasOwn(shop, x))
  )
    return false;
  if (
    !Array.isArray(f.assets) ||
    !f.assets.every(
      (a) =>
        a &&
        int(a.id) &&
        a.id > 0 &&
        a.id < f.nextId &&
        f.owned.includes(a.item) &&
        int(a.day) &&
        a.day <= s.today &&
        int(a.value) &&
        a.value > 0 &&
        int(a.income),
    ) ||
    new Set(f.assets.map((a) => a.id)).size !== f.assets.length
  )
    return false;
  return (
    Array.isArray(f.months) &&
    f.months.every(
      (m) =>
        m &&
        int(m.year) &&
        m.year >= 2026 &&
        m.year <= s.year + 1 &&
        int(m.month) &&
        m.month >= 1 &&
        m.month <= 12 &&
        int(m.season) &&
        m.season >= 2026 &&
        m.season <= s.year &&
        flowKeys.every((k) => Number.isSafeInteger(m[k])) &&
        m.change === cashFlow(m),
    ) &&
    f.months.reduce((x, m) => x + m.change, f.opening) === s.balance
  );
}
export function statements(f: Finance, annual: boolean) {
  const rows = new Map<number, Statement>();
  for (const m of f.months) {
    const id = annual ? m.season : m.year * 12 + m.month;
    const row = rows.get(id);
    if (!row) rows.set(id, { ...m });
    else {
      for (const k of flowKeys) row[k] += m[k];
      row.change += m.change;
    }
  }
  return [...rows.values()];
}
