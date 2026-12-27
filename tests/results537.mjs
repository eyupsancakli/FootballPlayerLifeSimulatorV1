import assert from 'node:assert/strict'
import {outcome75} from '../apps/game/src/outcome75.ts'
import {profileHonours,yearOf} from '../apps/game/src/profileData.ts'
import {corrections75} from '../apps/game/src/corrections75.ts'
for(const [a,b,p,result] of [[2,1,null,'Won'],[0,2,null,'Lost'],[1,1,null,'Draw'],[0,0,[4,3],'Won'],[1,1,[3,5],'Lost']])assert.equal(outcome75(a,b,p),result)
const best='Player of the Season',young='Young Player of the Season'
const slot={living:{honours:[[2027,best,'Ireland'],[2027,young,'Ireland'],[2027,young,'Ireland'],[2028,best,'Ireland']]},international:{awards:[{title:best,day:Date.UTC(2027,4,30)/86400000,detail:'Ireland'}]}}
const copy=JSON.stringify(slot)
const list=profileHonours(slot)
assert.equal(list.length,3)
assert.deepEqual(list.filter(x=>yearOf(x.day)===2026).map(x=>x.title).sort(),[best,young])
assert.deepEqual(profileHonours(JSON.parse(copy)),list)
assert.equal(JSON.stringify(slot),copy)
assert.deepEqual(profileHonours({}),[])
for(const row of corrections75.values())assert.ok(row.length===8&&row.every(x=>x.trim()))
console.log('PASS 5 outcomes, seasonal awards, repeated seasons, reload, legacy save, translations',corrections75.size)
import {countries} from '../apps/game/src/countries.ts'
import flags from '../apps/game/src/flagMap.ts'
import {countryCode} from '../apps/game/src/language.ts'
assert.deepEqual(countries.filter(name=>!flags[name]&&!countryCode(name)),[])
console.log("PASS flag source or Unicode code",countries.length)
