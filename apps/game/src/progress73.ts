import type {Slot} from '@fpls/simulator'
export const dayMs=86400000
export function period(now:number){
 const day=Math.floor(now/dayMs)
 return {day,week:day-(day+3)%7}
}
export type Progress={day:number;week:number;total:number;streak:number;gold:boolean;blue:boolean;last:number;high:number}
export function readProgress(key:string):Progress{
 try {const v=JSON.parse(localStorage.getItem(key)||"null");if(v&&Number.isInteger(v.high))return v}catch{}
 return {day:-1,week:-1,total:0,streak:0,gold:false,blue:false,last:0,high:0}
}
export function advance(p:Progress,before:number,after:number,now:number){
 const delta=Math.max(0,after-Math.max(p.high,before))
 if(!delta)return {...p,high:Math.max(p.high,after)}
 const {day,week}=period(now)
 const total=(p.week===week?p.total:0)+delta
 const streak=p.day===day?p.streak:p.day===day-1?p.streak+1:1
 return {...p,day,week,total,streak,gold:p.gold||total>=3,blue:true,high:after}
}
export const progressKey=(owner:string,s:Slot)=>"fps73."+owner+"."+s.id+"."+s.seed
export function credit(owner:string,prev:Slot,next:Slot){
 if(!next.career||next.id==='demo'||prev.id!==next.id||prev.seed!==next.seed)return
 try{
 const key=progressKey(owner,next)
 const p=advance(readProgress(key),prev.reports.length,next.reports.length,Date.now())
 localStorage.setItem(key,JSON.stringify(p))
 }catch{}
}
