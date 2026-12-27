import assert from "node:assert/strict"
import {book,totals,groups} from "../apps/game/src/profileData.ts"
import {profileText} from "../apps/game/src/profileText.ts"
const day=Date.UTC(2027,0,9)/86400000
const r={day,fixture:{cup:false,rival:2},rating:8,goals:1,assists:1,clubId:3,detail:{on:0,off:90,saves:4,tackles:1},home:1,away:0}
const s={year:2026,history:[],reports:[],market:{history:[{year:2026,to:3,kind:"Loan"}]}}
assert.equal(book(s).records.length,0)
s.reports=[r]
assert.equal(book(s).records[0].matches,"1")
s.reports.push(r,{...r,day:day-10,clubId:8,detail:{on:69,off:90,saves:2,tackles:2},rating:6},{...r,day:day-20,detail:{on:0,off:0}},{...r,day:day+3,rating:7})
s.international={campaigns:["U21","Senior"].map(level=>({year:2026,level,games:[{day,minutes:41,role:"Substitute",rating:6,opponent:"France",for:0,against:0,goals:0,assists:0}]}))}
const a=book(s),t=totals(a.club)
assert.equal(a.national.length,2)
assert.equal(a.club.length,3)
assert.equal(groups(a.club,r=>r.club).length,2)
assert.equal(a.records[0].loan,true)
assert.deepEqual([t.matches,t.minutes,t.saves,t.clean,t.tackles,t.rating],["2 (1)",201,10,3,4,7])
assert.deepEqual(a,book(JSON.parse(JSON.stringify(s))))
s.reports=[{...r,detail:undefined,clubId:undefined}]
const old=book(s).records[0]
assert.equal(old.club,undefined)
assert.equal(old.minutes,undefined)
assert.equal(old.starts,undefined)
for(const row of profileText.values())assert.ok(row.length===8&&row.every(x=>x.trim()))
console.log("PASS empty, first, two clubs, loan, duplicate, unused, weighted rating, saves, international split, old data, reload,",profileText.size,"translated rows")
