import { it, expect } from "vitest";
import * as g from "@fpls/simulator";
import { jump34, stop34 } from "./advance34.ts";
import pack from "../public/stories31.json";
it("replays one season identically with event stops, daily stepping and reloads", async () => {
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
  let manual = s,
    presses = 0,
    days = 0;
  while (!g.seasonOver(s) && presses < 600) {
    if (s.today === g.matchDate(s)) {
      s = g.storiesAfter(g.step(s, { kind: "simulate" }, s.revision));
      manual = g.storiesAfter(
        g.step(manual, { kind: "simulate" }, manual.revision),
      );
    } else {
      s = await jump34(s, () => false);
      while (manual.today < s.today) {
        const prev = manual;
        manual = g.storiesAfter(
          g.step(manual, { kind: "advance", speed: "Day" }, manual.revision),
        );
        if (manual.today < s.today) expect(stop34(prev, manual)).toBeFalsy();
        days++;
      }
      presses++;
    }
    expect(JSON.parse(JSON.stringify(s))).toEqual(
      JSON.parse(JSON.stringify(manual)),
    );
    s = g.decode(g.encode(s));
  }
  expect(g.seasonOver(s)).toBe(true);
  expect(presses).toBeLessThan(days);
  console.log("Calendar", days, presses, s.games);
}, 30000);
it("leaves a cancelled advance untouched", async () => {
  const s = g.fresh("Ana", "a", 20);
  expect(await jump34(s, () => true)).toBe(s);
});
