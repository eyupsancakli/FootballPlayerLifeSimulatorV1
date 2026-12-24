import { it, expect } from "vitest";
import {
  assessment,
  createWorld,
  risk,
  condition,
  prepare,
  signCareer,
  decode,
  encode,
  step,
  seasonOver,
  matchDate,
  upgrade,
  validAcademy,
  dates,
  projectsFor,
  nationList,
  roles,
  titles,
  SESSIONS,
  PROJECTS,
  capBook,
  ageOf,
  mustSign,
  type Slot,
  type Origin,
  type Command,
} from "./index.ts";
const origin: Origin = {
  position: "LW",
  foot: "Left",
  base: "Ireland",
  childhood: "Street football",
  character: "Leader",
  height: 177,
  weight: 75,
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
function create(age = 16) {
  const p = profile(age, "Ireland");
  const offer = prepare(91, age, "Ireland", origin).offers.find(
    (o) => o.kind !== "One-week trial" && o.join <= age,
  )!;
  return signCareer("Ada", "x", 91, p, origin, offer.id);
}
const go = (s: Slot, c: Command) => step(s, c, s.revision);
const next: Command = { kind: "advance", speed: "Season" };
function finish(s: Slot) {
  for (let i = 0; i < 200 && !seasonOver(s); i++)
    s = go(s, matchDate(s) === s.today ? { kind: "simulate" } : next);
  expect(seasonOver(s)).toBe(true);
  return decode(encode(s));
}
it("keeps the previous save intact and rejects damaged training plans", () => {
  const old = go(create(), next),
    text = encode(old);
  const s = go(old, { kind: "academy", action: "enable" });
  expect(encode(old)).toBe(text);
  expect(decode(encode(s))).toEqual(s);
  expect(s.balance).toBe(old.balance);
  expect(validAcademy(s)).toBe(true);
  expect(Object.keys(SESSIONS)).toHaveLength(23);
  expect(Object.keys(PROJECTS)).toHaveLength(14);
  expect(nationList).toHaveLength(199);
  expect(titles).toHaveLength(14);
  expect(roles).toHaveLength(10);
  expect(
    go(s, { kind: "academy", action: "plan", sessions: [], intensity: "Hard" }),
  ).toBe(s);
  s.academy!.sessions[0] = "Bogus";
  expect(() => encode(s)).toThrow();
});
it("replays a weekly plan and project through save, reload and a season boundary", () => {
  let s = upgrade(create());
  expect(projectsFor(s)).toContain("Weak foot");
  s = go(s, { kind: "academy", action: "project", name: "Penalty taker" });
  s = go(s, { kind: "academy", action: "learn", name: "AM" });
  const a = finish(s),
    b = finish(decode(encode(s)));
  expect(a).toEqual(b);
  expect(a.academy!.done).toContain("Penalty taker");
  expect(a.circuit!.cups[0]!.ids).toHaveLength(1);
  expect(a.academy!.know.AM).toBeGreaterThan(s.academy!.know.AM!);
  expect(a.career!.bio.attributes).not.toEqual(s.career!.bio.attributes);
  const t = go(a, next);
  expect(t.year).toBe(a.year + 1);
  expect(t.career!.bio.attributes).toEqual(a.career!.bio.attributes);
  expect(t.circuit!.chart.England).not.toEqual(a.circuit!.chart.England);
});
it("makes early return cost more wear, with no second recovery choice", () => {
  const s = upgrade(create());
  s.medical = [
    {
      name: "Hamstring strain",
      weeks: 6,
      source: "Match",
      missed: 0,
      recurrence: false,
      day: s.today,
    },
  ];
  const fast = go(s, { kind: "rehab", plan: "Accelerated" }),
    slow = go(s, { kind: "rehab", plan: "Cautious" });
  expect(dates(fast.medical![0]!).back).toBeLessThan(
    dates(slow.medical![0]!).back,
  );
  expect(fast.academy!.wear.Hamstring).toBeGreaterThan(
    slow.academy!.wear.Hamstring!,
  );
  expect(go(slow, { kind: "rehab", plan: "Standard" })).toBe(slow);
  expect(decode(encode(fast))).toEqual(fast);
});
it("locks a second change and retains the original citizenship", () => {
  const a = go(upgrade(create()), {
    kind: "passport",
    action: "declare",
    country: "Turkey",
  });
  const b = go(a, { kind: "passport", action: "switch" });
  expect(b.circuit!.country).toBe("Turkey");
  expect(b.profile!.nation).toBe("Ireland");
  expect(go(b, { kind: "passport", action: "switch" })).toBe(b);
  expect(capBook(b).senior).toBe(0);
});
it("can retire after playing through contracts and multiple tournament cycles", () => {
  let s = upgrade(create(28));
  while (true) {
    s = finish(s);
    if (ageOf(s) >= 36) break;
    if (mustSign(s)) {
      if (!s.market?.offers.length)
        s = go(s, {
          kind: "market",
          action: "ask",
          request: "Renewal",
          goal: "Money",
        });
      s = go(s, {
        kind: "market",
        action: "agree",
        id: s.market!.offers[0]!.id,
      });
    }
    const n = go(s, next);
    expect(n.year).toBe(s.year + 1);
    s = n;
  }
  expect(decode(encode(go(s, { kind: "retire" }))).retired).toBe(true);
}, 30000);
it("counts innate skills in the initial baseline, never as earned gains", () => {
  for (let seed = 1; seed <= 30; seed++) {
    const p = profile(16, "Ireland");
    const offer = prepare(seed, 16, "Ireland", origin).offers.find(
      (o) => o.join <= 16 && o.kind !== "One-week trial",
    )!;
    const s = upgrade(signCareer("Ada", "test", seed, p, origin, offer.id));
    expect(s.training!.baseline).toEqual(s.career!.bio.attributes);
  }
});
it("phases in long-injury returns and reduces starts for exhausted veterans", () => {
  const s = upgrade(create());
  const b = s.career!.bio,
    world = createWorld(s.seed, s.year);
  const chance = assessment(s, world, s.today).chance;
  const healthy = risk(s);
  b.legs = 0;
  expect(assessment(s, world, s.today).chance).toBeLessThan(chance);
  expect(risk(s)).toBeGreaterThan(healthy);
  s.medical = [
    {
      name: "Hamstring strain",
      weeks: 6,
      source: "Match",
      day: s.today,
      missed: 0,
      recurrence: false,
      plan: "Accelerated",
    },
  ];
  const { back, full } = dates(s.medical[0]!);
  expect(condition(s, back)).toBe("Limited");
  expect(condition(s, full)).toBe("Fit");
  expect(risk(s, back)).toBeGreaterThan(risk(s, full));
});
