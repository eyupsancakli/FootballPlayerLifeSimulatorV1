import * as g from "../packages/simulator/src/index.ts";
import assert from "node:assert/strict";

import fs from "node:fs";
g.installPack(
  JSON.parse(
    fs.readFileSync(
      new URL("../apps/game/public/stories31.json", import.meta.url),
    ),
  ),
);
const origin = {
  position: "ST",
  foot: "Right",
  base: "",
  childhood: "Street football",
  character: "Professional",
  height: 178,
  weight: 72,
  build: "Explosive",
};
const profile = (age, nation) => ({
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
for (
  let j = Number(process.argv[2] ?? 0);
  j < Number(process.argv[3] ?? 40);
  j++
)
  for (const [age, nation, position, seed0] of [
    [16, "Nigeria", "LW", 3],
    [19, "Ireland", "ST", 1],
    [24, "Turkey", "RW", 89],
    [28, "Ireland", "ST", 2802],
    [33, "England", "GK", 36],
  ]) {
    let seed = seed0 + 137 * j;
    const o = { ...origin, base: nation, position };
    let offers = g.prepare(seed, age, nation, o).offers;
    let offer = offers.find(
      (x) => x.kind !== "One-week trial" && x.join <= age,
    );
    while (!offer)
      offer = g
        .prepare(++seed, age, nation, o)
        .offers.find((x) => x.kind !== "One-week trial" && x.join <= age);
    let s = g.signCareer("Ada", "x", seed, profile(age, nation), o, offer.id);

    s = g.upgrade(s);
    s.stories = g.identity31(
      s,
      ["Professional", g.traits31[1 + (j % 7)]],
      g.festivals[j % 4],
      false,
    );
    let asks = 0,
      repeats = 0,
      start = s.today,
      seen = new Set(),
      snap = {},
      games = 0;
    function go(cmd) {
      const a = g.step(s, cmd, s.revision);
      assert(a !== s, JSON.stringify(cmd));
      s = g.storiesAfter(a);
      for (const x of g.pending31(s)) {
        asks++;
        if (seen.has(x.id)) repeats++;
        seen.add(x.id);
        s = g.storiesAfter(s, { ...x, choice: (seed + asks) % 2 });
      }
    }
    for (let i = 0; i < 3000 && !s.retired; i++) {
      if (g.seasonOver(s)) {
        s = g.decode(g.encode(s));
        let age = g.ageOf(s),
          { trust, teammates, fame, focus, morale, injury, care } =
            s.career.bio,
          { friends, family, closeness } = s.life;
        if ([18, 24, 30].includes(age))
          snap[age] = {
            trust,
            teammates,
            fame,
            focus,
            morale,
            injury,
            care,
            friends,
            family,
            closeness,
            balance: s.training.balance,
            energy: s.energy,
          };
        if (age >= 37) {
          go({ kind: "retire" });
          break;
        }
        if (g.mustSign(s) && !s.market?.offers.length)
          go({
            kind: "market",
            action: "ask",
            request: "Renewal",
            goal: "Game time",
          });
        if (g.mustSign(s))
          go({ kind: "market", action: "agree", id: s.market.offers[0].id });
      }
      if (!g.seasonOver(s) && g.matchDate(s) === s.today) {
        go({ kind: "simulate" });
        games++;
      } else go({ kind: "advance", speed: "Weekly" });
    }
    assert(s.retired);
    const restored = g.decode(g.encode(s));
    assert(restored.retired);
    assert.equal(g.step(restored, { kind: "advance", speed: "Weekly" }, restored.revision), restored);
    const review = g.legacyReview(restored);
    assert.equal(review.seasons.at(-1).rank, g.schedule(restored).rank);
    assert.equal(review.apps, s.reports.filter(r => r.detail.off > r.detail.on).length);
    assert.equal(review.goals, s.reports.reduce((n, r) => n + r.goals, 0));
    assert.equal(review.assists, s.reports.reduce((n, r) => n + r.assists, 0));
    console.log(
      JSON.stringify({
        seed,
        age,
        mode: s.career.bio.mode,
        retiredAt: g.ageOf(restored),
        appearances: review.apps,
        finalRank: review.seasons.at(-1).rank,
        games,
        asks,
        repeats,
        weeks: (s.today - start) / 7,
        snap,
      }),
    );
  }
