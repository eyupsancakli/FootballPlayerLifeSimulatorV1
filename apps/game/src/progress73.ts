import type {Slot} from '@fpls/simulator'
export const dayMs=86400000
export function period(now:number){
 const day=Math.floor(now/dayMs)
 return {day,week:day-(day+3)%7}
}
export type Progress={teal?:boolean;rose?:boolean;bonusDay?:number;bonusWeek?:number;coral?:boolean;day:number;week:number;total:number;streak:number;gold:boolean;blue:boolean;last:number;high:number}
export function readProgress(key:string):Progress{
 try {const v=JSON.parse(localStorage.getItem(key)||"null");if(v&&Number.isInteger(v.high))return {...v,teal:!!v.teal||v.total>=5,rose:!!v.rose||v.total>=10}}catch{}
 return {day:-1,week:-1,total:0,streak:0,gold:false,blue:false,last:0,high:0}
}
export function advance(p:Progress,before:number,after:number,now:number){
 const delta=Math.max(0,after-Math.max(p.high,before))
 if(!delta)return {...p,high:Math.max(p.high,after)}
 const {day,week}=period(now)
 const total=(p.week===week?p.total:0)+delta
 const streak=p.day===day?p.streak:p.day===day-1?p.streak+1:1
 return {...p,teal:!!p.teal||total>=5,rose:!!p.rose||total>=10,day,week,total,streak,gold:p.gold||total>=3,blue:true,high:after}
}
export const progressKey=(owner:string,s:Slot)=>"fps73."+owner+"."+s.id+"."+s.seed
type Result=Pick<Slot["reports"][number],"home"|"away"|"goals"|"assists"|"rating"|"detail">
export const objectives=["playTime","seven","unbeaten","impact","shutout","winGame"] as const
export function targets(now:number){
 const {day,week}=period(now)
 return [objectives[day%3]!,objectives[3+Math.floor(week/7)%3]!] as const
}
export function bonus(p:Progress,before:number,reports:Result[],now:number){
 const added=reports.slice(0,Math.max(0,reports.length-Math.max(before,p.high)))
 const next=advance(p,before,reports.length,now)
 if(!added.length)return next
 const [daily,weekly]=targets(now)
 const met=(target:typeof objectives[number])=>added.some(r=>{
  const minutes=r.detail?r.detail.off-r.detail.on:r.rating>0?90:0
  if(minutes<=0)return false
  switch(target){
   case "playTime":return minutes>=30
   case "seven":return r.rating>=7
   case "unbeaten":return r.home>=r.away
   case "impact":return r.goals+r.assists>0||r.rating>=7.5
   case "shutout":return r.away===0
   case "winGame":return r.home>r.away
  }
 })
 next.bonusDay=(p.day===next.day?p.bonusDay:0)||Number(met(daily))
 next.bonusWeek=(p.week===next.week?p.bonusWeek:0)||Number(met(weekly))
 next.coral=!!(p.coral||next.bonusDay&&next.bonusWeek)
 return next
}
export function credit(owner:string,prev:Slot,next:Slot){
 if(!next.career||next.id==='demo'||prev.id!==next.id||prev.seed!==next.seed)return
 try{
 const key=progressKey(owner,next)
 const p=bonus(readProgress(key),prev.reports.length,next.reports,Date.now())
 localStorage.setItem(key,JSON.stringify(p))
 }catch{}
}
