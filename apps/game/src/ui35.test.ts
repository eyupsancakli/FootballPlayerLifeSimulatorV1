import { it, expect } from "vitest";
import * as g from "@fpls/simulator";
import { buckets35 } from "./buckets35.ts";
import pack from "../public/stories31.json";
it("keeps choices and offers over a single season rollover and reload", async () => {
  g.installPack(pack as unknown as Parameters<typeof g.installPack>[0]);
  const age = 16,
    nation = "Nigeria",
    seed = 3,
    position = g.roles[0]!;
  const o: g.Origin = {
    position,
    foot: "Right",
    childhood: "Street football",
    character: "Professional",
    build: "Explosive",
    height: 178,
    weight: 72,
    base: nation,
  };
  let s;

  const offer = g
    .prepare(seed, age, nation, o)
    .offers.find((x) => x.kind !== "One-week trial" && x.join <= age);
  if (!offer) {
    throw Error();
  }
  s = g.signCareer(
    "Testing",
    "seed" + seed,
    seed,
    {
      age,
      nation,
      first: "Testing",
      last: "",
      traits: ["Driven"],
      look: {
        hair: 0,
        hairColor: 0,
        shirt: 0,
        shorts: 0,
        boot: 1,
        color: 2,
        accessory: 0,
        body: 0,
        skin: 1,
      },
    },
    o,
    offer.id,
  );

  s = g.storiesAfter(s);

  const old = JSON.parse(JSON.stringify(s)) as g.Slot;
  const offer35 = {
    id: 1,
    type: "Loan" as const,
    years: 1,
    wage: 300,
    bonus: 0,
    clause: 0,
    price: 0,
    play: 60,
  };
  old.market = { ...g.marketOf(old), offers: [offer35] };
  expect(old.stories?.box.some((x) => x.choice === undefined)).toBe(true);
  const next = g.mediaSummer(old, old);
  expect(next.stories?.asked).toEqual(old.stories?.asked);
  expect(next.market?.offers).toEqual([offer35]);
  expect(
    g.storiesAfter({
      ...next,
      stories: { ...next.stories!, day: next.today - 8 },
    }).stories?.box,
  ).toEqual(next.stories?.box);
  expect(next.media?.feed.map((x) => x.text)).toEqual([
    "Welcome to the new season",
  ]);
  expect(next.stories?.box.filter((x) => x.choice === undefined)).toEqual(
    old.stories?.box.filter((x) => x.choice === undefined),
  );
  expect(next.market).toEqual(old.market);
  const reload = JSON.parse(JSON.stringify(next));
  expect(g.mediaSummer(old, reload)).toBe(reload);
});
it.each([45, 200])("retains each of %i inbox rows exactly once", (n) => {
  const rows = Array.from({ length: n }, (_, i) => ({ day: 500 - i }));
  const groups = buckets35(rows, 500);
  expect(groups.map((a) => a.length)).toEqual([7, 23, n - 30]);
  expect(groups.flat()).toEqual(rows);
});
