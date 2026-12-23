import { it, expect } from "vitest";
import { actionChance, match, stream } from "./match.ts";
import {
  fresh,
  createWorld,
  catalogue,
  roles,
  prepare,
  divisionOf,
  decode,
  encode,
  step,
  fixtureDay,
  type Origin,
} from "./index.ts";
const origin: Origin = {
  position: "ST",
  foot: "Left",
  base: "Ireland",
  childhood: "Street football",
  character: "Leader",
  height: 180,
  weight: 75,
  build: "Explosive",
};
it("matches the design example and caps state and bias independently", () => {
  expect(actionChance(0.4, 15, 12)).toBeCloseTo(0.451, 3);
  expect(actionChance(0.4, 15, 12, 2, -3)).toEqual(actionChance(0.4, 15, 12));
});
it("keeps 10,000 seeded league fixtures inside all four design ranges", () => {
  const world = createWorld(2026, 2026),
    random = stream(87).random;
  let goals = 0,
    shots = 0,
    wins = 0,
    draws = 0;
  const slot = fresh("Player", "test", 2026);
  const profiles = roles.map((position) =>
    prepare(2026, 21, "Ireland", { ...origin, position }),
  );
  for (let i = 0; i < 10000; i++) {
    const c = catalogue[Math.floor(random() * catalogue.length)]!;
    const p = profiles[i % profiles.length]!;
    slot.career = {
      bio: p.bio,
      active: { ...p.offers[0]!, id: c.id },
      signed: 2026,
    };
    slot.rng = Math.floor(random() * 4294967296);
    const r = match(
      slot,
      1 + Math.floor(random() * (divisionOf(c.id).length - 1)),
      undefined,
      world,
    ).report;
    goals += r.home + r.away;
    shots += r.shots.length;
    wins += +(r.home > r.away);
    draws += +(r.home === r.away);
    if (r.detail!.position === "GK" && r.goals) throw Error("Keeper scored");
    if (r.shots.filter((x) => x.goal).length !== r.home + r.away)
      throw Error("Score mismatch");
  }
  const result = [goals / 10000, goals / shots, wins / 10000, draws / 10000];
  result.forEach((v, i) => {
    expect(v).toBeGreaterThanOrEqual([2.4, 0.08, 0.4, 0.2][i]!);
    expect(v).toBeLessThanOrEqual([3, 0.12, 0.48, 0.28][i]!);
  });
}, 30000);
it("keeps unused substitutes out of averages and saves match decisions", () => {
  let unused = 0,
    plays = 0;
  for (let seed = 0; seed < 100; seed++) {
    const s = { ...fresh("P", "match", seed), today: fixtureDay(2026, 0) };
    const pending = step(s, { kind: "moment" }, 0);
    const r = step(decode(encode(pending)), { kind: "play", pass: true }, 1);
    const d = r.reports[0]!.detail!;
    if (!r.apps) {
      unused++;
      expect(r.ratings).toEqual([]);
      expect(d.off).toBe(d.on);
    } else {
      plays++;
      expect(d.decision).toBe("Square it for a tap-in");
    }
    expect(decode(encode(r))).toEqual(r);
  }
  expect(unused * plays).toBeGreaterThan(0);
});
it("offers a playable decision for every position and preserves the score up to it", () => {
  for (const position of roles) {
    const p = prepare(91, 21, "Ireland", { ...origin, position });
    const s = fresh("A", "slot", 91);
    s.career = { bio: p.bio, active: p.offers[0]!, signed: 2026 };
    const world = createWorld(s.seed, s.year);
    let found = false;
    for (let seed = 0; seed < 100; seed++) {
      s.rng = seed;
      const auto = match(s, 1, undefined, world);
      if (!auto.prompt) continue;
      found = true;
      const { minute, options } = auto.prompt;
      expect(options[0]).toBe(
        position === "GK"
          ? "Rush out"
          : ["LB", "RB", "CB", "DM"].includes(position)
            ? "Slide in"
            : "Shoot",
      );
      for (const pass of [false, true]) {
        const played = match(s, 1, pass, world);
        expect(played.prompt).toEqual(auto.prompt);
        expect(played.report.shots.filter((x) => x.minute < minute)).toEqual(
          auto.report.shots.filter((x) => x.minute < minute),
        );
        if (played.report.detail!.decision === auto.report.detail!.decision)
          expect(played.report.shots).toEqual(auto.report.shots);
      }
      break;
    }
    expect(found).toBe(true);
  }
});
