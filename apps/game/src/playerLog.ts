import {type Slot,marketValue,trainingOf} from "@fpls/simulator"
import {read74,write74} from "./debut74.ts"
export const overall=(s:Slot)=>Math.min(99,Math.round(s.career!.bio.rating*5)+Math.floor(s.skill/3))
type Point={day:number,value:number,peak:number,skills:Record<string,number>}
export const month=(day:number)=>new Date(day*86400000).toISOString().slice(0,7)
export function points(key:string,s:Slot):Point[]{
 try{return JSON.parse(read74(key+".75")).filter((p:Point)=>p.day<=s.today&&Number.isFinite(p.value)&&Number.isFinite(p.peak)&&p.skills)}catch{return []}
}
export function trace(key:string,s:Slot){
 if(!s.career||!s.profile)return
 try{
 const list=points(key,s),last=list.at(-1),value=marketValue(s)
 if(last&&month(last.day)===month(s.today))list.pop()
 list.push({day:s.today,value,peak:Math.max(last?.peak??0,overall(s),Math.min(99,Math.round(trainingOf(s).peak*5))),skills:s.career.bio.attributes})
 write74(key+".75",JSON.stringify(list.slice(-480)))
 }catch{}
}
