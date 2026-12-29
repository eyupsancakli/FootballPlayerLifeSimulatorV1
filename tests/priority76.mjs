import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {recoveryForArea,dates} from "../packages/simulator/src/index.ts"
import {secondCountry,youthTeam,challengeComplete} from "../apps/game/src/status76.ts"
import {siteText} from "../apps/game/src/siteCopy.ts"
import {languages,setLanguage,tx} from "../apps/game/src/language.ts"

for(const plan of ["Standard","Cautious","Accelerated"]){
 const injury={day:100,name:"Hamstring strain",weeks:5,source:"Training",plan}
 const {back,full}=dates(injury)
 const on=(today,area="Hamstring")=>recoveryForArea({today,medical:[injury]},area)
 assert.deepEqual(on(100),{state:"Injured",until:back})
 assert.equal(on(100,"Knee"),undefined)
 assert.deepEqual(on(back),{state:"Limited",until:full})
 assert.equal(on(full),undefined)
}
assert.equal(recoveryForArea({today:1},"Hamstring"),undefined)
for(const n of [1,3,5,10,25]){
 for(const i of [0,n-1,n,n+1])assert.equal(challengeComplete(i,n),i>=n)
}
for(const [country,second] of [["Ireland","France"],["France","Ireland"],["Ireland",undefined],["Ireland","Ireland"]]){
 assert.equal(secondCountry({country,second}),country===second?undefined:second)
}
const youth={country:"Ireland",level:"U21",games:[{minutes:32}]}
const bench={country:"Ireland",level:"Senior",games:[{minutes:0}]}
assert.equal(youthTeam([bench,youth],"Ireland"),"Ireland")
assert.equal(youthTeam([bench],"Ireland"),undefined)
assert.equal(youthTeam([{...bench,games:[{minutes:10}]},youth],"Ireland"),undefined)
assert.equal(youthTeam([],"France"),undefined)
const labels=JSON.parse(readFileSync(new URL("../apps/game/public/engineText33.json",import.meta.url),"utf8")).Continue
for(const [i,lang] of Object.keys(languages).entries()){
 setLanguage(lang)
 assert.equal(tx("Continue"),labels[i],lang+" static versus in-game Continue")
 const help=siteText("match")
 for(const key of ["Continue","Watch the match","Only show the result"])assert.ok(help.includes(tx(key)),lang+" "+key)
 assert.doesNotMatch(help,/Press Next|Simulate match|key moment|\{\w+\}/i)
 assert.ok(tx("Injured, back on {date}").includes("{date}"))
}
const read=file=>readFileSync(new URL("../apps/game/src/"+file,import.meta.url),"utf8")
const app=read("App.tsx")
assert.equal((app.match(/<Confirm76 /g)||[]).length,4)
assert.match(app,/onClick=\{\(\) => copy\(slot\)\}/)
assert.match(app,/if \(guest && !emptyGuest\) \{\s+askImport\(slot\)/)
assert.match(read("Confirm76.tsx"),/showModal\(\)/)
assert.match(read("Season73.tsx"),/challengeComplete\(n,max\)/)
assert.match(read("Advanced.tsx"),/recoveryForArea\(s,k\)/)
assert.match(read("Shared35.tsx"),/youthTeam\(s.international/)
console.log("PASS 17.6.1 injury phases, challenge thresholds, countries, youth promotion, 8 help locales, confirmation wiring")

import { recentMinutes } from "../apps/game/src/minutes76.ts"
import { money } from "../packages/simulator/src/index.ts"
const minutesSlot={today:20,reports:[{day:14,detail:{on:58,off:90}},{day:18},{day:13,detail:{on:0,off:90}}],
 international:{campaigns:[{games:[{day:19,minutes:3},{day:21,minutes:40}]}]},circuit:{games:[{day:20,minutes:2}]}}
assert.equal(recentMinutes(minutesSlot),37)
assert.equal(recentMinutes({...minutesSlot,today:19}),125)
assert.equal(recentMinutes({today:19,reports:[]}),0)
assert.equal(money(38255.31),"€38,255")
assert.equal(money(44382.2),"€44,382")
assert.equal(money(66332.20),"€66,332")
for(const [i,lang] of Object.keys(languages).entries()){
 setLanguage(lang)
 assert.equal(tx("Account"),["Account","Cuenta","Compte","Konto","الحساب","Account","Conta","Hesap"][i])
 for(const key of ["release71","release72","release73","release74","release75","release76"])assert.ok(siteText(key))
 assert.ok(tx("You chose {plan}.").includes("{plan}"))
 if(lang!=="en")for(const key of ["Last training week","Last 7 days","Match reports","Recovery plan","No season data","The coach is watching you."])assert.notEqual(tx(key),key)
}
assert.doesNotMatch(read("International.tsx"),/selection\(s\).chance/)
assert.doesNotMatch(read("Advanced.tsx"),/presets\[k\]\[1\] === a.intensity/)
assert.doesNotMatch(read("Living.tsx"),/<td>\{p.caps/)
console.log("PASS 17.6.2 minutes, whole euros, locales, release notes, selection and season scope")

import {eventTime,matchScale,lanes} from "../apps/game/src/match763.ts"
assert.equal(eventTime(90.01),"90′")
assert.equal(eventTime(94),"90+4′")
assert.equal(eventTime(117,true),"117′")
assert.equal(eventTime(123,true),"120+3′")
assert.equal(matchScale([]),90)
assert.equal(matchScale([22,94]),94)
assert.equal(matchScale([105],true),120)
assert.equal(matchScale([122],true),122)
const markers=lanes([0,1,44,44,90,90,94],94)
for(const [i,m] of markers.entries()){
 assert.ok(m.left>=0 && m.left<=82)
 for(const other of markers.slice(i+1))if(m.lane===other.lane)assert.ok(other.left-m.left>=18)
}
for(const lang of Object.keys(languages)){
 setLanguage(lang)
 assert.ok(siteText("dashboardRelease"))
 if(lang!=="en")for(const key of ["Needs you","Your season","You start today.","You are on the bench.","No replay was recorded.","What do you want to work on next?"])assert.notEqual(tx(key),key)
}
console.log("PASS 17.6.3 timeline bounds, overlapping minutes, stoppage and extra time, eight locales")

import {celebration,timePoints} from "../apps/game/src/phase764.ts"
for (const own of ["home","away"]){
 const goal={type:"goal",team:own,player:"you"}
 assert.deepEqual(celebration(goal,own,true),{title:"Your goal",ms:2600,quiet:false})
 assert.deepEqual(celebration({...goal,player:"wing"},own,true),{title:"Team goal",ms:1800,quiet:false})
 assert.deepEqual(celebration({...goal,team:own==="home"?"away":"home"},own,true),{title:"Opponent goal",ms:1800,quiet:true})
 assert.equal(celebration(goal,own,false),undefined)
 assert.equal(celebration({...goal,type:"save"},own,true),undefined)
}
for(const lang of Object.keys(languages)){
 setLanguage(lang)
 assert.ok(siteText("phase764Release"))
 for(const n of [0,1,2]){
   assert.ok(timePoints(n).includes(String(n)))
   if(lang!=="en")assert.doesNotMatch(timePoints(n),/time point/)
 }
}
setLanguage("en")
assert.equal(timePoints(1),"1 time point")
assert.equal(timePoints(2),"2 time points")
console.log("PASS 17.6.4 home and away celebrations, replay filtering, time points in eight languages")

import {elapsedDays,events765,visitKey,visit765,moveVisit765,disabled765} from "../apps/game/src/visits765.ts"
const day765=86400000,now765=Date.UTC(2026,11,29)
for(const last of [0,null,undefined,NaN,Infinity,-1,now765+1,now765-day765])assert.equal(elapsedDays(last,now765),0)
assert.equal(elapsedDays(now765-day765-1,now765),1)
const store765=new Map()
Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{
 getItem:k=>store765.get(k)??null,setItem:(k,v)=>store765.set(k,v),removeItem:k=>store765.delete(k)
}})
const slot765={id:"A",seed:811},a765=visitKey("guest",slot765),b765=visitKey("guest",{...slot765,id:"B"})
assert.equal(visit765(a765,now765-3*day765),0)
assert.equal(visit765(b765,now765),0)
assert.equal(visit765(a765,now765),3)
assert.equal(visit765(a765,now765+1),0)
store765.set(a765+".off","1")
assert.equal(visit765(a765,now765+2*day765),0)
assert.equal(disabled765(b765),false)
const account765=visitKey("account",slot765)
store765.set(a765,String(Date.now()-3*day765))
moveVisit765(a765,account765)
assert.ok(disabled765(account765))
assert.ok(!store765.has(a765))
store765.delete(account765+".off")
assert.equal(visit765(account765),3)
store765.set("fps73.guest.old.811",JSON.stringify({high:3,last:now765-2*day765}))
assert.equal(visit765(visitKey("guest",{...slot765,id:"old"}),now765),2)
const fixture765={day:20010,clubId:1,fixture:{rival:2,travel:true},home:3,away:1}
const saved765={today:20011,reports:[fixture765,fixture765,{...fixture765,day:20012},{...fixture765,clubId:3}],medical:[{day:20011,name:"Calf strain"},{day:20001,name:"Sprain"},{day:19999,name:"Older"}]}
const rows765=events765(saved765,id=>["","Alpha","Bravo"][id],k=>k)
assert.deepEqual(rows765.map(x=>x.label),["Medical · Sprain","Bravo 1–3 Alpha","Medical · Calf strain"])
assert.deepEqual(events765({today:1,reports:[]},()=>"",k=>k),[])
for(const lang of Object.keys(languages)){
 setLanguage(lang)
 assert.ok(siteText("phase765Release"))
 if(lang!=="en")for(const key of ["Last visit","Waiting for you","Do not show again","Show welcome back for this career"])assert.notEqual(tx(key),key)
}
console.log("PASS 17.6.5 24h boundary, repeat visits, legacy, guest move, slots, event order and translations")
for(const lang of Object.keys(languages)){
  setLanguage(lang)
  assert.ok(siteText("phase767Release"))
  if(lang!=="en")for(const key of ["Head coach","Choices that come back","Those extra minutes","Knowing when to rest",
    "You stayed for extra training.","You chose to rest.","You stayed after training when everyone else went home. That earned my trust.",
    "You told me your legs needed a break. Knowing when to stop is part of looking after yourself."]){
    assert.ok(tx(key).trim())
    assert.notEqual(tx(key),key)
  }
}
console.log("PASS 17.6.7 coach, settings and both follow-ups in eight languages")
