import { it, expect } from "vitest";
import {
  reviewDeadline,
  step,
  prepare,
  signCareer,
  decode,
  encode,
  seasonOver,
  mustSign,
  netPay,
  yearsLeft,
  marketOf,
  schedule,
  negotiate,
  type Slot,
  type Origin,
  type Command,
  type RequestType,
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
const fresh = () =>
  signCareer(
    "Ada",
    "x",
    1,
    profile(19, "Ireland"),
    origin,
    prepare(1, 19, "Ireland", origin).offers[0]!.id,
  );
const go = (s: Slot, c: Command) => step(s, c, s.revision);
const next: Command = { kind: "advance", speed: "Match to match" };
const ask = (s: Slot, request: RequestType) =>
  go(s, { kind: "market", action: "ask", request, goal: "Game time" });
const hire = (s: Slot) =>
  go(s, { kind: "market", action: "agent", agent: "Hungry young agent" });
const sign = (s: Slot) =>
  go(s, { kind: "market", action: "agree", id: s.market!.offers[0]!.id });
function finish(s: Slot) {
  for (let i = 0; i < 80 && !seasonOver(s); i++)
    s = go(go(s, next), { kind: "simulate" });
  expect(seasonOver(s)).toBe(true);
  return decode(encode(s));
}
it("reloads a signed loan, changes the schedule and returns automatically", () => {
  const s = hire(fresh()),
    offers = ask(s, "Loan");
  expect(offers.market!.offers.length).toBe(3);
  expect(offers).toEqual(ask(decode(encode(s)), "Loan"));
  expect(ask(offers, "Loan")).toBe(offers);
  const signed = decode(encode(sign(offers)));
  expect(signed.career!.active).toEqual(s.career!.active);
  const away = go(finish(signed), next);
  expect(schedule(away).club.id).toBe(signed.market!.agreed!.id);
  expect(away.weeklyWage).toBe(s.weeklyWage);
  expect(ask(away, "Loan")).toBe(away);
  const home = decode(encode(go(finish(away), next)));
  expect(home.career!.active).toEqual(s.career!.active);
  expect(yearsLeft(home)).toBe(1);
  expect(home.market!.history.map((h) => h.kind)).toEqual([
    "Loan return",
    "Loan",
  ]);
});
it("credits net bonus once, preserving prior results and resetting the manager", () => {
  const old = finish(hire(fresh())),
    s = sign(ask(old, "Transfer")),
    deal = s.market!.agreed!;
  const t = decode(encode(go(s, next)));
  expect(t.balance - s.balance).toBe(
    (t.weeks - s.weeks) *
      (netPay(s) - Math.round(netPay(s) * 0.6) - s.weeklyCost) +
      deal.bonus * 55,
  );
  expect(t.career!.active.id).toBe(deal.id);
  expect(t.career!.bio.trust).toBe(50);
  expect(t.reports).toEqual(old.reports);
  expect(t.staff).toBeUndefined();
  expect(t.weeklyWage).toBe(deal.wage * 100);
  expect(t.market!.agreed).toBeUndefined();
  expect(step(t, next, s.revision)).toBe(t);
});
it("protects expired careers and offers guaranteed renewal or a free move", () => {
  const s = fresh();
  s.career!.active.years = 1;
  const end = finish(s);
  expect(mustSign(end)).toBe(true);
  expect(go(end, next)).toBe(end);
  expect(ask(end, "Loan")).toBe(end);
  const free = ask(end, "Free transfer");
  expect(free.market!.offers[0]!.price).toBe(0);
  const renewed = go(sign(ask(end, "Renewal")), next);
  expect(renewed.career!.active.id).toBe(end.career!.active.id);
  expect(yearsLeft(renewed)).toBeGreaterThan(1);
  expect(go(sign(free), next).career!.active.kind).toBe("Free transfer");
});
it("supports legacy saves, rejects damaged deals and applies agent limits", () => {
  const s = decode(encode(fresh()));
  expect(marketOf(s).agent).toBe("No agent");
  expect(go(s, { kind: "market", action: "agent", agent: "Super agent" })).toBe(
    s,
  );
  const t = hire(s);
  expect(netPay(t)).toBe(87890);
  const offers = ask(t, "Loan");
  offers.market!.offers[0]!.years = 5;
  expect(() => encode(offers)).toThrow();
});
it("honours the release clause even if the manager refuses", () => {
  const s = hire(fresh());
  s.market!.clause = 1000;
  let i = 0;
  const r = negotiate(
    s,
    { kind: "market", action: "ask", request: "Transfer", goal: "Money" },
    () => (i++ === 0 ? 0.999 : 0.00001),
  )!;
  expect(r.market.offers[0]!.price).toBe(1000);
  expect(r.career.bio.trust).toBe(s.career!.bio.trust - 14);
});
it("protects the last destination when the Breakthrough target is missed", () => {
  const t = go(finish(fresh()), next);
  t.history[0]!.progress!.starts = 14;
  const listed = reviewDeadline(t, () => 0.001);
  expect(listed.market?.listed).toBe(true);
  expect(listed.career!.bio.fame).toBe(Math.max(0, t.career!.bio.fame - 5));
  let current = decode(encode(listed));
  for (const o of listed.market!.offers)
    current = go(current, { kind: "market", action: "decline", id: o.id });
  expect(current.market!.offers).toHaveLength(1);
  expect(mustSign(sign(current))).toBe(false);
  t.history[0]!.progress!.starts = 15;
  expect(reviewDeadline(t, () => 0.001)).toBe(t);
});
it("preserves agent commission through negotiations and the first season", () => {
  const offers = ask(hire(fresh()), "Loan");
  const dismiss: Command = {
    kind: "market",
    action: "agent",
    agent: "No agent",
  };
  expect(go(offers, dismiss)).toBe(offers);
  const signed = sign(offers);
  expect(go(signed, dismiss)).toBe(signed);
  const registered = go(finish(signed), next);
  expect(go(registered, dismiss)).toBe(registered);
  const returned = go(finish(registered), next);
  expect(go(returned, dismiss).market!.agent).toBe("No agent");
});
it("offers senior football on academy expiry and retains a one-year fallback", () => {
  const local: Origin = { ...origin, base: "Nigeria", position: "LW" };
  const offer = prepare(3, 16, "Nigeria", local).offers.find(o => o.id < 0)!;
  let s = signCareer("Ada", "local", 3, profile(16, "Nigeria"), local, offer.id);
  for (let n=0; n<8; n++) {
    s = finish(s);
    if (mustSign(s)) {
      const proposed = ask(s, "Renewal");
      if (s.year >= 2027) {
        const offers = marketOf(proposed).offers;
        expect(offers.at(-1)).toMatchObject({type:"Renewal", years:1});
        expect(offers[0]!.id).toBeGreaterThan(0);
        const senior = go(decode(encode(sign(proposed))), next);
        expect(senior.career!.active.id).toBe(offers[0]!.id);
        return;
      }
      s=sign(proposed);
    }
    s=go(s,next);
  }
  throw Error("No graduation opportunity");
});
