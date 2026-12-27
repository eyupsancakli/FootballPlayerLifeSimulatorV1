import assert from "node:assert/strict"
import fs from "node:fs"
import {weekState,roundUp,memories} from "../apps/game/src/journey.ts"
import {fixtureDay,conversation,respond} from "../packages/simulator/src/index.ts"
const start=fixtureDay(2026,0)-3
for(const d of [-1,0,6,7,365]){
 const state=weekState(start+d,start,"002")
 assert.equal(state.active,d>=0&&d<=6)
 assert.equal(state.total,2)
}
assert.equal(weekState(start+40,start,"201").total,3)
const match=(day,goals,assists,rating)=>({day,goals,assists,rating})
const first=match(start+3,1,1,8),best=match(start+10,0,1,9)
const rows=[match(fixtureDay(2027,0),1,0,10),best,first,{...match(start,0,0,8),detail:{on:0,off:0}}]
assert.deepEqual(memories(rows,2026),[{r:first,tags:[0,1,2]},{r:best,tags:[3]}])
assert.equal(memories(rows,2025).length,0)
const fixture={day:12,home:1,away:2,score:[2,1]}
assert.deepEqual(roundUp([fixture,{...fixture,day:13},{...fixture,home:4},{...fixture,away:4},{...fixture,score:undefined}],12,4),[fixture])
assert.equal(roundUp(Array(12).fill(fixture),12,3).length,5)
const s={career:{bio:{position:"ST",trust:50}},energy:88,staff:{streak:3}}
assert.equal(conversation(s),"minutes")
assert.equal(respond(s,true,()=>0.1).career.bio.trust,58)
assert.equal(respond(s,true,()=>0.8).career.bio.trust,42)
assert.equal(respond(s,false,()=>0).energy,80)
assert.equal(conversation({...s,pending:true}),undefined)
const labels=fs.readFileSync(new URL("../apps/game/src/ux.ts",import.meta.url),"utf8").split("\n").filter(l=>/^\w+75:/.test(l))
assert.equal(labels.length,19)
for(const l of labels){const vals=l.split('"')[1].split("|");assert.equal(vals.length,8);assert.ok(vals.every(x=>x.trim()))}
console.log("PASS week boundaries, badge, news, trust, bench exclusion, season isolation, merged milestones and 19 × 8 labels")
