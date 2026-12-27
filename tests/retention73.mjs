import {DatabaseSync} from "node:sqlite"
import assert from "node:assert/strict"
import {advance,period,readProgress,dayMs} from "../apps/game/src/progress73.ts"
import {boardSchema,board} from "../server/board.js"
const db=new DatabaseSync(':memory:')
db.exec("CREATE TABLE players(id TEXT PRIMARY KEY)")
for(const q of boardSchema)db.exec(q)
const sql=(q,...args)=>({first:()=>db.prepare(q).get(...args),all:()=>({results:db.prepare(q).all(...args)}),run:()=>({meta:db.prepare(q).run(...args)})})
const call=(action,owner,extra={})=>board({owner,config:{stage:'test'},sql,now:Date.UTC(2026,11,27),digest:async x=>x,fail:n=>n,reply:x=>x,read:async()=>new TextEncoder().encode(JSON.stringify({action,owner,...extra}))})
let i=0
function season(owner,goals,year=2026,id=++i){
 return call("season",owner,{career:"aaaaaaaa-1111-2222-3333-"+String(id).padStart(12,"0"),season:year,club:1,goals,assists:1,trophies:1,rating:7,matches:25,age:year-2007,caps:0,overall:60,version:"17.3.5"})
}
const ranks=async(metric='goals')=>(await call("ranks",null,{metric})).rows
for(const id of ['one','two']){
 db.prepare('INSERT INTO players VALUES(?)').run(id)
 assert.equal(await call('rankConsent',id,{enabled:true}),400)
 await call("save",id,{nickname:"Legend"+id,visible:false})
 await season(id,7)
}
assert.equal(await call("rankConsent","guest",{enabled:true}),401)
assert.deepEqual(await ranks(),[])
await call("rankConsent","one",{enabled:true})
assert.equal((await call("profile","one")).ranked,1)
assert.equal((await ranks()).length,1)
await call("rankConsent","two",{enabled:true})
assert.deepEqual((await ranks()).map(r=>r.place),[1,1])
await season("one",3,2027,1)
await season("one",4)
const byYear=async season=>(await call("ranks",null,{metric:"goals",season})).rows
assert.deepEqual((await byYear(2026)).map(x=>x.goals),[7,7])
assert.deepEqual((await byYear(2027)).map(x=>x.goals),[3])
assert.deepEqual(await byYear(2028),[])
assert.equal(await call("ranks",null,{metric:"goals",season:2061}),400)
assert.equal(await call("season","one",{career:"aaaaaaaa-1111-2222-3333-000000000001",season:2028,club:1,goals:1,assists:1,trophies:1,rating:7,matches:25,age:30,caps:0,overall:60,version:"17.3.10"}),400)
console.log("PASS season isolation, seasonal ties, empty year, invalid season and inconsistent career age")
assert.equal((await ranks()).length,2)
assert.equal((await ranks())[0].goals,10)
assert.equal((await ranks("matches"))[0].matches,50)
for(const metric of ['assists','trophies'])assert.equal((await ranks(metric))[0][metric],2)
assert.deepEqual(Object.keys((await ranks())[0]).sort(),["assists","goals","matches","nickname","place","seasons","trophies"])
assert.equal(await call('ranks',null,{metric:"unsupported"}),400)
assert.equal(await season("one",3,2027,1),409)
assert.equal(await season("one",251),400)
await season("one",2);await season("one",1);assert.equal(await season("one",4),429)
await call("rankConsent","one",{enabled:false})
assert.equal((await ranks()).length,1)
await call("save","two",{nickname:"",visible:false})
assert.deepEqual(await ranks(),[])
const sun=Date.UTC(2026,11,27)
let p=advance(readProgress("first"),4,5,sun)
assert(p.blue&&!p.gold)
p=advance(p,4,5,sun)
assert.equal(p.total,1)
p=advance(p,5,7,sun)
assert(p.gold&&p.streak===1)
p=advance(p,7,8,sun+dayMs)
assert(p.gold&&p.total===1&&p.streak===2&&period(sun).week!==p.week)
assert.equal(advance(p,8,9,sun+dayMs*3).streak,1)
console.log("PASS leaderboard privacy, ties, aggregation, four categories, replay, limits, opt-out, UTC rollover, streaks and rewards")
for(let n=0;n<55;n++){
 const id="user"+n
 db.prepare("INSERT INTO players VALUES(?)").run(id)
 await call("save",id,{nickname:"Match"+n,visible:false})
 await call("rankConsent",id,{enabled:true})
 await season(id,n+1)
}
const top=await ranks()
assert.equal(top.length,50)
assert.equal(top[0].goals,55)
assert.equal(top.at(-1).goals,6)
db.prepare("DELETE FROM players WHERE id=?").run("user54")
assert.equal((await ranks())[0].goals,54)
console.log("PASS 50-entry cap, order and account deletion")
const saved=new Map()
globalThis.localStorage={getItem:key=>saved.get(key),setItem:(k,v)=>saved.set(k,v)}
const {credit,progressKey}=await import("../apps/game/src/progress73.ts")
const first={career:{},id:'A',seed:42,reports:[]}
const third={...first,reports:[{},{},{}]}
credit('guest',first,third)
assert.equal(readProgress(progressKey('guest',third)).gold,true)
assert.equal(readProgress(progressKey('another',third)).gold,false)
credit('guest',first,third)
assert.equal(readProgress(progressKey('guest',third)).total,3)
console.log("PASS career progress persistence, account isolation and replay prevention")
const {bonus,targets}=await import("../apps/game/src/progress73.ts")
const tasks=new Set()
const star={home:2,away:0,goals:1,assists:1,rating:8,detail:{on:0,off:90}}
for(let i=0;i<28;i++){
 const now=sun+i*dayMs
 targets(now).forEach(k=>tasks.add(k))
 const base=readProgress('new')
 const earned=bonus(base,0,[star],now)
 assert(earned.bonusDay&&earned.bonusWeek&&earned.coral)
 const missed=bonus(base,0,[{...star,detail:{on:0,off:0}}],now)
 assert(!missed.bonusDay&&!missed.bonusWeek&&!missed.coral)
 const again=bonus(earned,0,[star],now+dayMs)
 assert.equal(again.day,earned.day)
 assert.equal(again.total,1)
}
assert.equal(tasks.size,6)
console.log("PASS all six bonus tasks across 28 days, bench exclusion, unlocks and repeated saves")
