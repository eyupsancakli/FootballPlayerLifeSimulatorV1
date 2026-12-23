import { it, expect } from "vitest";
import {
  step,
  prepare,
  signCareer,
  decode,
  encode,
  seasonOver,
  matchDate,
  financeOf,
  wealth,
  statements,
  payslip,
  closeBooks,
  overLimit,
  shop,
  flowKeys,
  type Slot,
  type Origin,
  type Command,
  type Item,
} from "./index.ts";
const origin: Origin = {
  position: "ST",
  foot: "Right",
  base: "",
  childhood: "Street football",
  character: "Professional",
  height: 178,
  weight: 72,
  build: "Explosive",
};
const profile = (age: number, nation: string) => ({
  first: "Ada",
  last: "",
  nation,
  age,
  traits: ["Driven"],
  look: {
    skin: 1,
    hair: 1,
    body: 1,
    hairColor: 1,
    shirt: 0,
    shorts: 1,
    boot: 1,
    color: 2,
    accessory: 2,
  },
});
const fresh = (seed = 1, age = 19) =>
  signCareer(
    "Ada",
    "x",
    seed,
    profile(age, "Ireland"),
    origin,
    prepare(seed, age, "Ireland", origin).offers[0]!.id,
  );
const go = (s: Slot, c: Command) => step(s, c, s.revision);
const next: Command = { kind: "advance", speed: "Match to match" };
const advance = (s: Slot) =>
  go(
    s,
    !seasonOver(s) && matchDate(s) === s.today ? { kind: "simulate" } : next,
  );
const buy = (s: Slot, item: Item) =>
  go(s, { kind: "finance", action: "buy", item });
function finish(s: Slot) {
  for (let i = 0; i < 120 && !seasonOver(s); i++) s = advance(s);
  expect(seasonOver(s)).toBe(true);
  return decode(encode(s));
}
it("charges each week once and matches all three first-season controls", () => {
  for (const [lifestyle, expected] of [
    ["Modest", 2603601],
    ["Comfortable", 1602216],
    ["Star life", 320443],
  ] as const) {
    const start = go(fresh(), {
      kind: "finance",
      action: "lifestyle",
      lifestyle,
    });
    const s = finish(start);
    expect(s.weeks).toBe(42);
    expect(s.balance).toBe(expected);
    expect(closeBooks(s)).toBe(s);
    const rows = statements(financeOf(s), true);
    expect(rows[0]!.change).toBe(expected);
    expect(rows[0]!.gross).toBe(170000 * 42);
  }
});
it("protects legacy cash and checks monthly cash flows against the stored balance", () => {
  const old = decode(encode({ ...fresh(), balance: 98435 }));
  const s = advance(advance(advance(old)));
  expect(s.finance!.opening).toBe(98435);
  expect(s.balance).toBe(98435 + s.weeks * payslip(old).saved);
  const t = decode(encode(s));
  t.finance!.months[0]!.living++;
  expect(() => encode(t)).toThrow();
});
it("prevents a purchase by an underage player and checks cash, price, sale and repeated clicks", () => {
  const child = { ...fresh(91, 16), balance: 4e6 };
  expect(buy(child, "Family car")).toBe(child);
  const adult = fresh();
  expect(buy(adult, "Family car")).toBe(adult);
  const bought = buy({ ...adult, balance: 3e6 }, "Family car");
  expect(bought.balance).toBe(0);
  expect(wealth(bought)).toBe(3e6);
  const sell: Command = { kind: "finance", action: "sell", id: 1 };
  const sold = go(decode(encode(bought)), sell);
  expect(sold.balance).toBe(2850000);
  expect(go(sold, sell)).toBe(sold);
});
it("replays all ten asset types without consuming match randomness", () => {
  let s = { ...fresh(), balance: 500000000 };
  for (const item of Object.keys(shop) as Item[]) s = buy(s, item);
  expect(wealth(s)).toBe(5e8);
  const a = closeBooks({ ...s, today: s.today + 365 });
  const b = closeBooks({ ...decode(encode(s)), today: s.today + 365 });
  expect(a.finance).toEqual(b.finance);
  expect(a.rng).toBe(s.rng);
  expect(a.finance!.months[0]!.income).toBeGreaterThan(0);
});
it("enforces the credit ceiling and sells the newest asset at 85 percent on a deficit", () => {
  const s = buy({ ...fresh(), balance: 3e6 }, "Family car");
  const debt = {
    ...s,
    balance: -s.weeklyWage * 20 + Math.round(0.55 * s.weeklyWage),
  };
  expect(overLimit(debt, { wage: -1 })).toBe(false);
  expect(overLimit({ ...debt, balance: debt.balance - 1 }, { wage: -1 })).toBe(
    true,
  );
  const closed = closeBooks(debt);
  expect(closed.finance!.assets).toHaveLength(0);
  expect(closed.finance!.months[0]!.forced).toBe(2550000);
  expect(closed.career!.bio.morale).toBe(debt.career!.bio.morale - 10);
});
it("combines summer and season-end entries in the same calendar month", () => {
  const t = go(finish(fresh()), next);
  const months = statements(financeOf(t), false),
    seasons = statements(financeOf(t), true);
  expect(new Set(months.map((m) => m.year * 12 + m.month)).size).toBe(
    months.length,
  );
  expect(seasons).toHaveLength(2);
  for (const k of flowKeys)
    expect(months.reduce((n, x) => n + x[k], 0)).toBe(
      seasons.reduce((n, x) => n + x[k], 0),
    );
});
it("classifies the final language course payment after the teacher leaves", () => {
  const o = prepare(1, 19, "Ireland", origin).offers.find(
    (x) => x.kind === "Foreign club",
  )!;
  let s = signCareer("Ada", "x", 1, profile(19, "Ireland"), origin, o.id);
  while (s.weeks < 2) s = advance(s);
  s = go(s, {
    kind: "life",
    action: "hire",
    name: "Language teacher",
    level: 0,
  });
  for (let i = 0; i < 210 && s.life?.team["Language teacher"]; i++)
    s = advance(s);
  const f = financeOf(s);
  expect(f.months.reduce((n, x) => n + x.experts, 0)).toBe(-336000);
  expect(f.months.reduce((n, x) => n + x.personal, 0)).toBe(0);
});
