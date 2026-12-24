import { it, expect } from "vitest";
import {
  assessment,
  chooseTeam,
  validSheet,
  roles,
  createWorld,
  staffOf,
  conversation,
  previewMatch,
  step,
  prepare,
  signCareer,
  decode,
  encode,
  type Slot,
  type Origin,
  type Command,
} from "./index.ts";
import { xi } from "./rules.ts";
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
const next: Command = { kind: "advance", speed: "Match to match" };
const sim: Command = { kind: "simulate" };
const world = createWorld(91, 2026);
it("selects one keeper, ten outfield players and nine unique substitutes in every role", () => {
  for (const position of roles) {
    const s = create();
    s.career!.bio.position = position;
    const { players } = assessment(s, world, s.today);
    const states = new Set();
    for (const n of [0, 0.2, 0.4, 0.55, 0.7, 0.8, 0.9, 0.99, 0.999999]) {
      const sheet = chooseTeam(s, world, n);
      states.add(sheet.status);
      expect(validSheet(sheet)).toBe(true);
      for (const role of roles)
        expect(
          sheet.eleven.filter(
            (i) => (players[i]?.position ?? position) === role,
          ),
        ).toHaveLength(xi[role]);
    }
    expect(states.has("Starting XI")).toBe(true);
    expect(states.has("Not selected")).toBe(true);
  }
});
it("uses form, energy and trust in selection", () => {
  const s = create();
  const chance = (x: Slot) => assessment(x, world, x.today).chance;
  expect(chance({ ...s, ratings: [8, 8, 7] })).toBeGreaterThan(
    chance({ ...s, ratings: [5, 6] }),
  );
  expect(chance({ ...s, energy: 40 })).toBeLessThan(chance(s));
  const prior = chance(s);
  s.career!.bio.trust = 80;
  expect(chance(s)).toBeGreaterThan(prior);
});
it("keeps the announcement fixed after training, reload and simulation", () => {
  const old = decode(
    encode({ ...create(), sheet: undefined, staff: undefined }),
  );
  const day = go(old, next);
  const after = go(day, {
    kind: "session",
    session: "Practice",
    focus: "passing",
  });
  expect(day.sheet).toBeDefined();
  const resumed = decode(encode(after));
  expect(previewMatch(resumed).sheet).toEqual(day.sheet);
  expect(go(resumed, sim).reports[0]!.detail!.sheet).toEqual(day.sheet);
  expect(() =>
    encode({
      ...day,
      sheet: { ...day.sheet!, bench: day.sheet!.eleven.slice(0, 9) },
    }),
  ).toThrow();
});
it("does not count missing a match as an appearance or an unused substitute", () => {
  const played = go(go(create(), next), sim);
  played.reports[0]!.detail!.red = true;
  const day = go(played, next);
  expect(day.sheet!.status).toBe("Suspended");
  expect(previewMatch(day).prompt).toBeUndefined();
  const rested = go(day, sim);
  expect(rested.apps).toBe(played.apps);
  expect(rested.staff!.streak).toBe(0);
  expect(rested.reports[0]!.detail!.on).toBe(90);
  expect(go(rested, next).sheet!.status).not.toBe("Suspended");
});
it("allows one talk or one extra session for three straight bench selections", () => {
  let s = create();
  for (let n = 0; n < 3; n++) {
    const day = go(s, next);
    day.sheet = chooseTeam(
      day,
      world,
      assessment(day, world, day.today).chance + 0.001,
    );
    expect(day.sheet.status).toBe("Bench");
    s = go(day, sim);
  }
  expect(conversation(s)).toBe("minutes");
  const effort = go(s, { kind: "respond", yes: false });
  expect(effort.energy).toBe(s.energy - 8);
  expect(effort.career!.bio.trust).toBe(s.career!.bio.trust + 5);
  const talk = go(s, { kind: "respond", yes: true });
  expect(Math.abs(talk.career!.bio.trust - s.career!.bio.trust)).toBeCloseTo(8);
  expect(go(talk, { kind: "respond", yes: true })).toBe(talk);
  expect(go(decode(encode(s)), { kind: "respond", yes: true })).toEqual(talk);
});
it("keeps a temporary assignment for five eligible fixtures without changing the primary role", () => {
  let s = create();
  for (let n = 0; n < 5; n++) s = go(go(s, next), sim);
  s = { ...s, staff: { ...staffOf(s), streak: 0 } };
  expect(conversation(s)).toBe("cover");
  const refusal = go(s, { kind: "respond", yes: false });
  expect(refusal.career!.bio.trust).toBeCloseTo(s.career!.bio.trust - 12);
  expect(refusal.staff!.cover).toBeUndefined();
  s = go(s, { kind: "respond", yes: true });
  for (let n = 0; n < 7 && s.staff!.remaining; n++) {
    const day = go(decode(encode(s)), next);
    expect(day.sheet!.position).toBe("RW");
    s = go(day, sim);
    expect(s.career!.bio.position).toBe("LW");
  }
  expect(go(s, next).sheet!.position).toBe("LW");
});

it("fills the bench after transfers leave several positions without cover", () => {
  const s = create(19);
  const squad = assessment(s, world, s.today).players;
  const seen = new Set<string>();
  const players = squad.map((p) => {
    if (["ST", "LB", "AM"].includes(p.position) && seen.has(p.position))
      return { ...p, position: "CM" as const };
    seen.add(p.position);
    return p;
  });
  const sheet = chooseTeam(s, { ...world, roster: () => players }, 0.999999);
  expect(sheet.status).toBe("Not selected");
  expect(validSheet(sheet)).toBe(true);
});
