import * as g from "../packages/simulator/src/index.ts";
import assert from "node:assert/strict";

import fs from "node:fs";
const pack = JSON.parse(
  fs.readFileSync(
    new URL("../apps/game/public/stories31.json", import.meta.url),
  ),
);
g.installPack(pack);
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
import {key74,minutes74,angle74,read74,write74} from "../apps/game/src/debut74.ts"
const r={day:5,detail:{on:68,off:90}},bench={day:1,detail:{on:90,off:90}}
assert.equal(minutes74(r),22)
assert.equal(angle74(bench,[]),"bench74")
assert.equal(angle74(r,[bench,r,{...r,day:6}]),"first74")
assert.equal(angle74(r,[{...r,day:2}]),"played74")
for(const [goals,assists,expected] of [[0,1,"assist74"],[1,0,"goal74"],[2,1,"many74"]])assert.equal(angle74({...r,goals,assists},[]),expected)
write74("blocked","yes");assert.equal(read74("blocked"),"")
const rows=fs.readFileSync(new URL("../apps/game/src/ux.ts",import.meta.url),"utf8").split("\n").filter(x=>/^\w+74:/.test(x))
assert.equal(rows.length,19)
for(const row of rows){const a=row.split('"')[1].split('|');assert.equal(a.length,8);assert.ok(a.every(x=>x.trim()))}
for(const [position,k] of [["ST","Finishing"],["GK","Goalkeeper school"],["CB","Tackling school"],["AM","Passing and vision"]]){
 const o={...origin,base:"Ireland",position}
 let seed=1,offer
 do{offer=g.prepare(seed++,19,"Ireland",o).offers.find(x=>x.kind!=="One-week trial"&&x.join<=19)}while(!offer)
 const s=g.upgrade(g.signCareer("Ada","x",seed-1,profile(19,"Ireland"),o,offer.id))
 assert.notEqual(key74("guest",s),key74("user",s))
 const sessions=[k,...s.academy.sessions.slice(1)],intensity=s.academy.intensity
 const next=g.decode(g.encode(g.step(s,{kind:"academy",action:"plan",sessions,intensity},s.revision)))
 assert.deepEqual(next.academy.sessions,sessions)
 assert.equal(next.academy.intensity,intensity)
}
console.log("PASS reports, isolation, 19 x 8 labels and four training save round trips")
