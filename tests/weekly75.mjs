import assert from "node:assert/strict";
import {DatabaseSync} from "node:sqlite";
import {growthSchema} from "../server/growth.js";
import {trafficSchema,countView,statistics} from "../server/traffic.js";
import {engagementSchema} from "../server/engagement.js";
const conn=new DatabaseSync(":memory:");
for(const q of [...growthSchema,trafficSchema,...engagementSchema,"CREATE TABLE limits(id TEXT PRIMARY KEY,bucket INTEGER,hits INTEGER)"])conn.exec(q);
const sql=(q,...args)=>({first:()=>conn.prepare(q).get(...args),all:()=>({results:conn.prepare(q).all(...args)}),run:()=>conn.prepare(q).run(...args)});
const db={batch:list=>list.map(x=>x.run())};
const day=86400000,t=21000*day,token=crypto.randomUUID();
const hit=(event,now=t)=>countView({request:new Request("https://example.org"),now,sql,db,read:()=>new TextEncoder().encode(JSON.stringify(event)),fail:x=>x,reply:()=>200,digest:s=>"test"+s});
const entry={action:"arrival",token,consent:true,gameStats:true};
for(const e of [{consent:false},{gameStats:false},{token:"invalid"},{action:"bad"},{extra:"x"}])assert.equal(await hit({...entry,...e}),400);
const view={page:"energyGuide",lang:"tr",consent:true,mobile:true,first:true,ms:350};
assert.equal(await hit(view),200);
assert.equal(await hit({...view,page:"saveGuide"}),200);
const start={...entry,action:"start"};
await hit(start);
await hit(entry);await hit(entry);await hit(start,t+1800000);await hit(start,t+1800000);
const b={...entry,token:crypto.randomUUID()};
await hit(b,t+2000000);await hit({...b,action:"start"},t+3800001);
assert.equal(conn.prepare("select count(*) n from search_visits").get().n,0);
const c={...entry,token:crypto.randomUUID()};
await hit(c,t+day-1000);await hit({...c,action:"start"},t+day+1000);
for(const d of [20993,20994,21000,21001])conn.prepare("insert into play_days(visitor,day,first_day,created,matches) values('A',?,20993,1,2)").run(d);
const {weeks:[w,prev],rows}=await statistics(sql,x=>x,t+day);
assert.equal(rows.length,2);
assert.deepEqual([w.arrivals,w.starts,w.active,w.careers,w.matches,prev.careers],[3,2,1,2,4,1]);
assert.deepEqual(w.retention.map(x=>x.returned),[1,1,0]);
assert.equal(JSON.stringify(w).includes(token),false);
assert.equal(JSON.stringify(w).includes("visitor"),false);
console.log("PASS consent, validation, both guides, duplicate suppression, 30 min boundary, expiry, midnight conversion, weekly periods, D1/D7 and privacy");
import {readFileSync} from "node:fs";
import {stripTypeScriptTypes} from "node:module";
import vm from "node:vm";
const code=readFileSync("apps/game/src/Weekly.tsx","utf8").split("  return <section")[0].replaceAll("export ","")+" return download(); }";
let blob,filename;
const ctx=vm.createContext({Blob,URL:{createObjectURL(b){blob=b;return "blob:test"}},document:{createElement(){return {click(){filename=this.download}}}},setTimeout(){}});
vm.runInContext(stripTypeScriptTypes(code),ctx);
ctx.Weekly({weeks:[w,prev],views:rows});
const csv=await blob.text();
console.log(filename,csv);
assert.equal(csv.split("\r\n").length,26);
assert(csv.split("\r\n").every(x=>x.split(",").length===3));
assert.match(csv,/2 \/ 3 \(66.7%\)/);
assert.match(csv,/350 ms/);
assert.match(csv,/Page views,2,0/);
assert(!csv.includes(token));
assert.equal(filename,"FPS27-week-"+new Date(t).toISOString().slice(0,10)+".csv");
for(const d of [20970,21000])conn.prepare("insert into play_days(visitor,day,first_day,created,matches) values('B',?,20970,0,0)").run(d);
const stats=await statistics(sql,x=>x,t+day);
assert.equal(stats.weeks[0].retention[2].returned,1);
assert.equal(stats.weeks[0].retention[2].eligible,1);
ctx.Weekly({weeks:stats.weeks,views:[]});
assert.match(await blob.text(),/Day 30 return,1 \/ 1 \(100.0%\)/);
console.log("Passed D30 cohort and CSV checks");
assert.match(csv,/Phone load samples,2,0/);
assert.match(csv,/Page views on phones,2,0/);
assert.match(csv,/Day 7 return,1 \/ 1 \(100.0%\),Awaiting data/);
ctx.Weekly({weeks:[{...w,retention:[{n:7,eligible:3,returned:0}]}],views:[]});
assert.match(await blob.text(),/Day 7 return,0 \/ 3 \(0.0%\)/);
console.log("PASS sample counts, unmeasured returns and measured zero returns");
assert.match(csv,/Returning from earlier weeks,1 \/ 1 \(100.0%\),0 \/ 1 \(0.0%\)/)
assert.match(csv,/Browsers completing a match,1 \/ 1 \(100.0%\)/)
assert.match(csv,/Matches per active browser,4.00,2.00/)
conn.prepare("update play_days set sessions=2,seconds=120,setups=3,cancelled=1 where day=21000 and visitor='A'").run()
const updated=await statistics(sql,x=>x,t+day)
ctx.Weekly({weeks:updated.weeks,views:rows})
const actual=await blob.text()
for(const x of ['Game sessions,2,','Active minutes,2.0,','Career setups opened,3,','Setups cancelled,1,'])assert(actual.includes(x))
console.log("PASS seven new weekly measures, previous comparison and CSV export")
const add=(id,d,first,setup,create,matches)=>conn.prepare('INSERT INTO play_days(visitor,day,first_day,setups,created,matches) VALUES(?,?,?,?,?,?)').run(id,d,first,setup,create,matches)
add('abandoned',20994,20994,1,0,0)
add('paused',20994,20994,1,1,0)
add('player',20994,20994,1,0,0)
add('player',21000,20994,0,1,1)
add('late',20995,20995,1,0,0)
add('abandoned',21001,20994,0,1,2)
const cohort=(await statistics(sql,x=>x,t+day)).weeks[0]
assert.deepEqual([cohort.newcomers,cohort.began,cohort.leftSetup,cohort.starters,cohort.noMatch,cohort.participants,cohort.oneOnly,cohort.noReturn],[4,3,1,3,1,2,1,2])
ctx.Weekly({weeks:[cohort,prev],views:[]})
const export15=await blob.text()
assert(export15.includes('Setup opened without creation,1 / 3 (33.3%)'))
assert(!export15.includes('abandoned'))
console.log('PASS seven-day cutoffs, delayed conversion, setup drop-off, one-match and no-return groups, aggregate export')
ctx.Weekly({weeks:[{...cohort,newcomers:undefined},prev],views:[]})
assert((await blob.text()).includes("New browsers observed for seven days,Awaiting data,"))
console.log("PASS missing cohort distinguished from zero")
