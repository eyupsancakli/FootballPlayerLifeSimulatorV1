import {book,totals,groups} from "../apps/game/src/profileData.ts"
import {memories} from "../apps/game/src/journey.ts"
import * as g from "../packages/simulator/src/index.ts";
import assert from "node:assert/strict";

import fs from "node:fs";
const pack = JSON.parse(
  fs.readFileSync(
    new URL("../apps/game/public/stories31.json", import.meta.url),
  ),
);
g.installPack(pack);

function checkRotation(s) {
  // A deliberately tiny eligible pool forces the fallback path.
  for (const [how_often, cooldown] of [
    ["often", 183],
    ["year", 350],
    ["rare", 2920],
  ]) {
    const first = {
      ...pack[0][0],
      id: 1,
      how_often,
      when: "",
      variants: ["Alternative"],
    };
    const draw = (elapsed) =>
      g.pending31(
        g.storiesAfter({
          ...s,
          stories: { ...s.stories, asked: { 1: [s.today - elapsed, 0] } },
        }),
      );
    g.installPack([[first], pack[1]]);
    assert.equal(draw(cooldown - 1).length, 0);
    assert.equal(draw(cooldown)[0].v, 1);
    g.installPack([[first, { ...first, id: 2 }], pack[1]]);
    assert.equal(draw(cooldown)[0].id, 2);
  }
  g.installPack(pack);
  assert.deepEqual(
    g.pending31(g.storiesAfter(s)),
    g.pending31(g.storiesAfter(g.decode(g.encode(s)))),
  );
  assert.deepEqual(s.stories.asked, {});
}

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
    checkRotation(s);
    let threads = 0,
      asks = 0,
      repeats = 0,
      start = s.today,
      seen = new Set(),
      shown = new Set(),
      last = new Map(),
      ratings = [],
      shortRepeats = 0,
      snap = {},
      games = 0;
    function go(cmd) {
      const a = g.step(s, cmd, s.revision);
      assert(a !== s, JSON.stringify(cmd));
      s = g.storiesAfter(a);
      for (const x of g.pending31(s)) {
        if (x.previous) {
          const prior = s.stories.box.find(
            (a) => a.id === x.previous && a.choice >= 0,
          );
          assert(
            prior &&
              !prior.auto &&
              x.day - prior.day >= 21 &&
              x.day - prior.day <= 120,
          );
          const origin = pack[0][prior.id - 1],
            next = pack[0][x.id - 1];
          assert.equal(origin.sender, next.sender);
          assert.equal(origin.group, next.group);
          assert.equal(origin.category, next.category);
          assert(!seen.has(x.id));
          threads++;
        }
        asks++;
        if (seen.has(x.id)) repeats++;
        seen.add(x.id);
        shown.add(x.id + "/" + x.v);
        if (last.has(x.id)) assert(s.today - last.get(x.id) >= 183, x.id);
        if (s.today - last.get(x.id) < 365) shortRepeats++;
        last.set(x.id, s.today);
        s = g.storiesAfter(s, { ...x, choice: (seed + asks) % 2 });
      }
    }
    for (let i = 0; i < 3000 && !s.retired; i++) {
      if (g.seasonOver(s)) {
        s = g.decode(g.encode(s));
        ratings.push(+s.career.bio.rating.toFixed(2));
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
    for (const yr of [...restored.history, g.summary(restored)]) {
      const highlights = memories(restored.reports, yr.year);
      assert.equal(Boolean(highlights.length), Boolean(yr.apps));
      assert.ok(highlights.length <= 4);
    }
    assert.equal(
      g.step(restored, { kind: "advance", speed: "Weekly" }, restored.revision),
      restored,
    );
    const review = g.legacyReview(restored);
    const ledger=book(restored), domestic=ledger.club.filter(r=>r.report), t=totals(domestic);
    assert.deepEqual(book(s).records,ledger.records);assert.equal(domestic.length,review.apps);assert.equal(t.goals,review.goals);assert.equal(t.assists,review.assists);assert.equal(t.minutes,s.reports.reduce((n,r)=>n+r.detail.off-r.detail.on,0));
    const seasons=groups(ledger.club,r=>r.year); for(const k of ["minutes","goals","assists"])assert.equal(seasons.reduce((a,b)=>a+totals(b)[k],0),totals(ledger.club)[k]);
    if(process.env.FPS_PROFILE_TABLE)console.error("TABLE",seasons.map(a=>[a[0].year,totals(a).matches,totals(a).minutes,totals(a).goals,totals(a).assists,totals(a).rating?.toFixed(2)].join("/")).join(" "),JSON.stringify(totals(ledger.club)));
    assert.equal(review.seasons.at(-1).rank, g.schedule(restored).rank);
    assert.equal(
      review.apps,
      s.reports.filter((r) => r.detail.off > r.detail.on).length,
    );
    assert.equal(
      review.goals,
      s.reports.reduce((n, r) => n + r.goals, 0),
    );
    assert.equal(
      review.assists,
      s.reports.reduce((n, r) => n + r.assists, 0),
    );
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
        threads,
        repeats,
        shortRepeats,
        repeatedVariants: asks - shown.size,
        goals: review.goals,
        assists: review.assists,
        minutes: s.reports.reduce((n, r) => n + r.detail.off - r.detail.on, 0),
        ratings,
        weeks: (s.today - start) / 7,
        snap,
      }),
    );
  }
