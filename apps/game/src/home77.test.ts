import {expect,test} from "vitest"
import {lines77,openLetter77,takeLetter77} from "./Home77.tsx"
const same=(x?:string)=>x??""
test("home shows unread news, newest first, and leaves the save unchanged",()=>{
  const s={today:10,media:{feed:[
    {day:1,channel:"Awards",text:"old",read:false},{day:2,channel:"Awards",text:"seen",read:true},
    {day:3,channel:"Match report",text:"report",read:false},{day:4,channel:"Prizes",text:"new",read:false}]}} as any
  const before=JSON.stringify(s)
  expect(lines77(s,same,[]).map(x=>x.id)).toEqual(["3","0"])
  expect(lines77(s,same,["The manager wants a word"])[0]!.due).toBe(true)
  expect(JSON.stringify(s)).toBe(before)
})
test("a chosen message is opened once",()=>{
  openLetter77("5-9-")
  expect(takeLetter77()).toBe("5-9-")
  expect(takeLetter77()).toBe("")
})
