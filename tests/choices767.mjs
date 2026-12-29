import assert from "node:assert/strict"
import fs from "node:fs"
import * as g from "../packages/simulator/src/index.ts"
import {markMail} from "../apps/game/src/mail.ts"
const read=name=>fs.readFileSync(new URL("../apps/game/public/"+name,import.meta.url),"utf8")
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
const old=process.argv[2]&&await import(process.argv[2])
old?.installPack(JSON.parse(read("stories31.json")))
const reload=s=>g.decode(g.encode(s))
const day=slot.today
const question={id:1060,day,due:day+5,v:0,rival:""}
slot.stories.day=day
slot.stories.box=[question]
const answer=choice=>g.storiesAfter(slot,{...question,choice})
assert.equal(reload(slot).stories.training767,undefined)
assert.equal(g.storiesAfter({...slot,today:day+6}).stories.training767,undefined)
for(const choice of [0,1]){
  const waiting=answer(choice)
  const story=waiting.stories.training767
  assert.equal(story.choice,choice)
  assert.equal(story.due,day+84)
  assert.equal(story.expires,day+126)
  assert.equal(g.storiesAfter(reload(waiting)).stories.training767.status,"waiting")
  // Roll the date of the decision back to keep the fixture calendar valid.
  const due=structuredClone(waiting)
  due.stories.box=[]
  for(const key of ["sent","answered","due","expires"])due.stories.training767[key]-=84
  const before=reload(due)
  const pause=s=>({...s,stories:{...s.stories,pause767:true}})
  assert.equal(g.storiesAfter(pause(before)).stories.training767.status,"waiting")
  const blocked=box=>g.storiesAfter({...before,stories:{...before.stories,box}}).stories.training767.status
  assert.equal(blocked([{...question,id:1,due:day+1}]),"waiting")
  assert.equal(blocked([1,2,3].map(id=>({...question,id}))),"waiting")
  const repeat=g.storiesAfter({...before,stories:{...before.stories,box:[question]}},{...question,choice:1-choice})
  assert.deepEqual(repeat.stories.training767,before.stories.training767)
  const hurt={...before,medical:[{day,source:"Training",name:"Calf strain",recurrence:false,missed:0}]}
  assert.equal(g.storiesAfter(hurt).stories.training767.status,"waiting")
  for(const change of [{today:day+43},{retired:true},{career:{...before.career,active:{...before.career.active,id:999}}}]){
    assert.equal(g.storiesAfter({...before,...change}).stories.training767.status,"expired")
  }
  assert.equal(g.expire767({...before,today:day+42}).stories.training767.status,"waiting")
  const result=g.storiesAfter(before)
  assert.equal(result.stories.training767.status,"resolved")
  assert.equal(g.questionLoad766(result),g.questionLoad766(before)+1)
  const key=choice?"care":"trust"
  assert.ok(result.career.bio[key]>before.career.bio[key])
  const after=reload(result)
  assert.equal(g.encode(g.storiesAfter(after))===g.encode(after),true)
  assert.equal(g.unread31(after),g.unread31(before)+1)
  assert.equal(g.message767(pause(after)),undefined)
  assert.equal(g.message767(reload(markMail(after,"all",true))).read,true)
  assert.equal(g.validTraining767({...after,stories:{...after.stories,training767:{...after.stories.training767,choice:4}}}),false)
  if(old)for(const state of [before,after,pause(after)]){
    const restored=g.decode(old.encode(old.decode(g.encode(state))))
    assert.deepEqual(restored.stories.training767,state.stories.training767)
    assert.equal(restored.stories.pause767,state.stories.pause767)
  }
}
console.log("PASS 767 manual answers, deadlines, weekly cap, injury, transfer, retirement, expiry, pause, reload, mail and single resolution",old?"with prior codec":"")
