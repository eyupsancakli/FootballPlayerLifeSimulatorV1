import type {Slot} from '@fpls/simulator'
import {minutes74} from './debut74.ts'
type Game=Slot["reports"][number]
export function memories(reports:Game[],year:number){
 const rows=reports.filter(r=>r.day>=Date.UTC(year,6,1)/86400000&&r.day<Date.UTC(year+1,6,1)/86400000&&minutes74(r)>0).sort((a,b)=>a.day-b.day)
 const best=rows.filter(r=>r.rating>0).sort((a,b)=>b.rating-a.rating)[0]
 const picks=[rows[0],rows.find(r=>r.goals),rows.find(r=>r.assists),best]
 return Array.from(new Set(picks.filter((r):r is Game=>!!r))).sort((a,b)=>a.day-b.day).map(r=>({r,tags:picks.flatMap((p,i)=>p===r?[i]:[])}))
}
export function weekState(today:number,start:number,flags:string){
 const active=today>=start&&today<start+7
 const checks=[0,1,2].map(n=>flags.includes(String(n)))
 return {active,checks,total:checks.filter(Boolean).length}
}
export function roundUp<T extends {day:number;home:number;away:number;score?:number[]}>(games:T[],day:number,club:number){
 return games.filter(f=>f.score&&f.day<=day&&f.home!==club&&f.away!==club).sort((a,b)=>b.day-a.day||((b.score![0]!+b.score![1]!)-(a.score![0]!+a.score![1]!))).slice(0,5)
}
