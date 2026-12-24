import * as g from "../packages/simulator/src/index.ts";
import { match } from "../packages/simulator/src/match.ts";
import assert from "node:assert/strict";
const world = g.createWorld(2026, 2026),
  random = g.stream(47).random,
  totals = {},
  slot = g.fresh("QA", "qa", 2026);
const profiles = g.roles.map((position) =>
  g.prepare(47, 24, "Ireland", {
    position,
    foot: "Right",
    base: "Ireland",
    childhood: "Street football",
    character: "Leader",
    height: 180,
    weight: 75,
    build: "Explosive",
  }),
);
for (const country of g.countries) {
  const clubs = g.catalogue.filter((c) => c.country === country);
  let goals = 0;
  for (let i = 0; i < 1000; i++) {
    const c = clubs[Math.floor(random() * clubs.length)],
      p = profiles[i % profiles.length];
    slot.career = {
      bio: p.bio,
      active: { ...p.offers[0], id: c.id },
      signed: 2026,
    };
    slot.rng = Math.floor(random() * 4294967296);
    const r = match(
      slot,
      1 + Math.floor(random() * (g.divisionOf(c.id).length - 1)),
      undefined,
      world,
    ).report;
    const d = r.detail,
      t = (totals[d.position] ??= { minutes: 0, goals: 0, assists: 0 });
    t.minutes += d.off - d.on;
    t.goals += r.goals;
    t.assists += r.assists;
    assert.equal(r.shots.filter((x) => x.goal).length, r.home + r.away);
    assert(r.goals + r.assists <= r.home);
    goals += r.home + r.away;
  }
  console.log(country, goals / 1000);
  assert(goals > 1900 && goals < 3600);
}
for (const role of g.roles) {
  const t = totals[role];
  console.log(
    role,
    t.minutes,
    ((90 * t.goals) / t.minutes).toFixed(3),
    ((90 * t.assists) / t.minutes).toFixed(3),
  );
  assert(t.minutes > 0);
}
assert.equal(totals.GK.goals, 0);
const rate = (position, key = "goals") =>
  totals[position][key] / totals[position].minutes;
for (const wing of ["LW", "RW"]) {
  assert(rate("ST") > rate(wing));
  assert(rate(wing) > rate("CM"));
  assert(rate(wing, "assists") > rate("ST", "assists"));
}
for (const fullback of ["LB", "RB"])
  assert(rate(fullback, "assists") > rate("CB", "assists"));
assert(rate("AM", "assists") > rate("DM", "assists"));
