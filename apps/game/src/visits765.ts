import type {Slot} from "@fpls/simulator"
import {dayMs,progressKey,readProgress} from "./progress73.ts"

export function visitKey(owner:string,s:Slot){
  return progressKey(owner,s)+".welcome765"
}

export function elapsedDays(last:number,now:number){
  return Number.isSafeInteger(last)&&last>0&&Number.isSafeInteger(now)&&now-last>dayMs
    ? Math.floor((now-last)/dayMs) : 0
}

export function disabled765(key:string){
  try{return localStorage.getItem(key+".off")==="1"}catch{return true}
}

function previous(key:string){
  const value=localStorage.getItem(key)
  // Older saves recorded dashboard visits with the challenge counters.
  if(value===null)return readProgress(key.slice(0,-".welcome765".length)).last
  return /^\d+$/.test(value)?Number(value):0
}

export function touch765(key:string,now=Date.now()){
  try{localStorage.setItem(key,String(now))}catch{}
}

export function visit765(key:string,now=Date.now()){
  try{
    const days=elapsedDays(previous(key),now)
    localStorage.setItem(key,String(now))
    return disabled765(key)?0:days
  }catch{return 0}
}

export function moveVisit765(from:string,to:string){
  try{
    const last=previous(from)
    if(last>0&&last<=Date.now())localStorage.setItem(to,String(Math.max(last,previous(to)||0)))
    if(disabled765(from))localStorage.setItem(to+".off","1")
    localStorage.removeItem(from)
    localStorage.removeItem(from+".off")
  }catch{}
}

type Event765={day:number;kind:"match"|"medical"|"move";label:string;year?:number}
export function events765(s:Slot,club:(id:number)=>string|undefined,translate:(key:string)=>string){
  const rows:Event765[]=[]
  const valid=(day:number)=>Number.isInteger(day)&&day>0&&day<=s.today
  const score=(n:number)=>Number.isInteger(n)&&n>=0
  for(const r of s.reports){
    if(!valid(r.day)||!r.clubId||!r.fixture||!score(r.home)||!score(r.away))continue
    const a=club(r.clubId),b=club(r.fixture.rival)
    if(!a||!b||a===b)continue
    const result=r.fixture.travel?b+" "+r.away+"–"+r.home+" "+a:a+" "+r.home+"–"+r.away+" "+b
    rows.push({day:r.day,kind:"match",label:result})
  }
  for(const injury of s.medical??[]){
    if(valid(injury.day)&&injury.name)rows.push({day:injury.day,kind:"medical",label:translate("Medical")+" · "+translate(injury.name)})
  }
  for(const move of s.market?.history??[]){
    // Transfer records only provide a season. Never claim an exact date.
    const day=Date.UTC(move.year,6,1)/dayMs
    if(!valid(day)||move.from===move.to)continue
    const a=club(move.from),b=club(move.to)
    if(a&&b)rows.push({day,year:move.year,kind:"move",label:a+" → "+b})
  }
  const seen=new Set<string>()
  return rows.sort((a,b)=>b.day-a.day).filter(row=>{
    const key=row.day+"."+row.label
    if(seen.has(key))return false
    seen.add(key)
    return true
  }).slice(0,3).reverse()
}
