import * as g from "../packages/simulator/src/index.ts";
import fs from "node:fs";
import assert from "node:assert/strict";
const [questions, culture] = JSON.parse(
  fs.readFileSync(
    new URL("../apps/game/public/stories31.json", import.meta.url),
  ),
);
const original = questions[0];
g.installPack([
  [original, { ...original, id: 2, text: "Sunday dinner again?" }],
  culture,
]);
const o = {
  position: "ST",
  foot: "Right",
  base: "Ireland",
  childhood: "Street football",
  character: "Leader",
  height: 180,
  weight: 75,
  build: "Explosive",
};
const s = g.upgrade(
  g.signCareer(
    "Kai",
    "thread",
    1,
    {
      first: "Kai",
      last: "",
      nation: "Ireland",
      age: 19,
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
    },
    o,
    g.prepare(1, 19, "Ireland", o).offers[0].id,
  ),
);
const letter = { id: 2, day: s.today, due: s.today + 7, v: 0, rival: "" };
const prior = {
  ...letter,
  id: 1,
  choice: 0,
  day: s.today - 35,
  due: s.today - 28,
};
s.stories = {
  ...g.identity31(s),
  box: [{ ...letter, previous: 1 }, prior],
  asked: { 1: [prior.day, 0], 2: [s.today, 0] },
};
const saved = g.encode(s);
const answer = { id: 2, day: s.today, choice: 0 };
const linked = g.storiesAfter(g.decode(saved), answer);
const other = g.decode(saved);
delete other.stories.box[0].previous;
const separate = g.storiesAfter(other, answer);
assert(linked.life.family > separate.life.family);
assert(linked.life.family - separate.life.family <= 1.00001);
assert.equal(g.storiesAfter(linked, answer), linked);
assert.equal(g.decode(g.encode(linked)).stories.box[0].previous, 1);
assert.equal(g.encode(s), saved);
console.log(
  "Linked answer persisted, awarded once and left source save unchanged",
);
