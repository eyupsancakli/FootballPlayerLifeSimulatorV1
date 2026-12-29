import assert from "node:assert/strict"
import vm from "node:vm"
import fs from "node:fs"
import * as g from "../packages/simulator/src/index.ts"
import {headlines766} from "../apps/game/src/rivalText766.ts"
import {markMail,unread} from "../apps/game/src/mail.ts"
import "../apps/game/public/engine32.js"
const read=name=>fs.readFileSync(new URL("../apps/game/public/"+name,import.meta.url),"utf8")
const world=World.create(JSON.parse(read("world_start.json")),{seed:1,year:2026})
const context=vm.createContext({World,world,importScripts(){}})
const run=code=>vm.runInContext(code,context)
run(read("world32.js"))
run("w=world")
assert.equal(headlines766.length,40)
for(let i=0;i<8;i++){
  const lines=headlines766.map(x=>x[i])
  assert.ok(lines.every(x=>x?.trim()))
  assert.equal(new Set(lines).size,40)
}
g.installPack(JSON.parse(read("stories31.json")))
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
const o={...origin,base:"Ireland",position:"ST"}
const offer=g.prepare(1,19,"Ireland",o).offers.find(x=>x.kind!=="One-week trial"&&x.join<=19)
let slot=g.upgrade(g.signCareer("Ada","test",1,profile(19,"Ireland"),o,offer.id))
slot.stories=g.identity31(slot,undefined,"None",false)
const a=context.a={day:slot.today,year:2026,club:slot.career.active.id,name:"Ada",nation:"Ireland",age:19,pos:"ST",skills:Array(12).fill(10),top:slot.top,level:10,games:[]}
run("addSeason(a)")
const before=world.rs
const p=context.old=run("snapshot766(choose766(a))")
assert.ok(p.id&&p.id!==run("user.id")&&p.pos==="ST"&&Math.abs(p.age-19)<=3)
assert.equal(world.rs,before)
assert.equal(run("choose766({...a,age:110})"),undefined)
assert.equal(run("choose766({...a,club:1},old).p.id"),p.id)
const other=world.clubs.find(c=>c&&c.id!==p.club&&c.c===world.clubs[p.club].c&&c.d===world.clubs[p.club].d)
const opponent=world.p[p.id]
const oldClub=opponent.c
opponent.c=other.id
assert.equal(run("choose766(a,old).p.id"),p.id)
opponent.c=oldClub
const gapClub=world.clubs.find(c=>c&&c.d!==world.clubs[p.club].d&&Math.abs(c.lv-world.clubs[p.club].lv)>=3)
context.gapClub=gapClub
assert.equal(run("choose766({...a,club:gapClub.id},{...old,gap:a.day-364}).p.id"),p.id)
assert.notEqual(run("choose766({...a,club:gapClub.id},{...old,gap:a.day-365})?.p.id"),p.id)
world.p[p.id]=null
run("archive[old.id]={id:old.id}")
assert.notEqual(run("choose766(a,old)?.p.id"),p.id)
world.p[p.id]=opponent
run("delete archive[old.id]")
slot.living={years:[a],people:{},follows:[],clubs:[],seen:[],honours:[],me:run("user.id")}
slot.living.duel=g.updateDuel766(slot,p)
const round=g.decode(g.encode(slot))
assert.equal(round.living.duel.opponent.id,p.id)
if(process.argv[2]){
 const legacy=await import(process.argv[2])
 assert.deepEqual(legacy.decode(legacy.encode(legacy.decode(g.encode(slot)))).living.duel,round.living.duel)
}
assert.throws(()=>g.encode({...slot,living:{...slot.living,duel:{...slot.living.duel,version:2}}}))
// Attribute a league appearance via the same record path as the career worker.
const seasonStart=Date.UTC(2026,6,1)/86400000
const matchDay=seasonStart+50
const away=world.clubs.find(c=>c&&c.id!==p.club&&c.c===world.clubs[p.club].c&&c.d===world.clubs[p.club].d)
context.game={...a,club:p.club,day:matchDay,games:[{day:matchDay,x:1,y:0,list:[{id:p.id,min:90,goals:1,rating:8}]}]}
context.schedule=[[matchDay,p.club,away.id,1,0]]
const actual=run("fixtures=schedule;const tracker=choose766(game,old);run(game,false,tracker);snapshot766(tracker)")
assert.equal(actual.games.length,1)
assert.equal(actual.games[0].day,matchDay)
assert.equal(actual.games[0].goals,1)
assert.equal(actual.games[0].against,away.id)
assert.equal(actual.stats[0],1)
assert.equal(actual.stats[3],8)
const stat={...p,stats:[5,1,2,7.2]}
const full={...slot,today:seasonStart+90,stories:{...slot.stories,box:Array(3).fill({day:seasonStart+90})}}
assert.equal(g.updateDuel766(full,stat).notes.length,0)
assert.equal(g.updateDuel766({...slot,today:seasonStart+90},stat,true).notes.length,0)
const fixture={broadcast:2026,fixture:{cup:false},day:slot.today,goals:2,assists:1,rating:8}
assert.deepEqual(g.league766({...slot,reports:[fixture,{...fixture,fixture:{cup:true}},{...fixture,rating:0},{...fixture,broadcast:2025}]}),[1,2,1,8])
for(let step=0;step<2;step++){
 const year=2026+step
 for(let i=26;i<322;i+=7){
   const today=Date.UTC(year,6,1)/86400000+i
   slot={...slot,today,year,stories:{...slot.stories,box:Array(i%3).fill({day:today})}}
   slot.living.duel=g.updateDuel766(slot,stat)
   assert.ok(g.questionLoad766(slot)<=3)
   assert.equal(g.updateDuel766(slot,stat).notes.length,slot.living.duel.notes.length)
 }
 const sent=slot.living.duel.notes.filter(x=>x.year===year)
 assert.equal(sent.length,4)
 assert.equal(new Set(sent.map(x=>x.id)).size,4)
}
assert.equal(unread(markMail(slot,"all",true)),0)
slot.living.duel.paused=true
assert.equal(g.activeRival(slot),undefined)
assert.equal(g.updateDuel766(slot),slot.living.duel)
console.log("PASS 766 selection, transfer, gap, retirement, save roundtrip, pauses, two seasons, weekly cap, league scope and 40 messages in 8 languages")
