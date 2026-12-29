import {message767} from "./choices767.ts"
import type {Slot} from "./engine.ts"

// This switch only controls display and scheduling. Existing saves retain the record.
export const rivalsEnabled=true
export type LeagueLine=[number,number,number,number]
type Appearance={day:number;club:number;against:number;goals:number;assists:number}
export type Opponent766={
  id:number;name:string;club:number;age:number;pos:string
  stats:LeagueLine;games:Appearance[];gap?:number
}
type Note={day:number;year:number;id:number;name:string;player:number;read:boolean;mine:LeagueLine;his:LeagueLine}
export type Duel766={version:1;paused?:boolean;opponent?:Opponent766;notes:Note[];since:number;year:number}

export function activeRival(s:Slot){
  const d=s.living?.duel
  return rivalsEnabled&&!d?.paused&&d?.year===s.year?d.opponent:undefined
}

export function league766(s:Slot):LeagueLine{
  const games=s.reports.filter(r=>r.broadcast===s.year&&r.fixture&&!r.fixture.cup&&r.day<=s.today&&r.rating>0)
  return [games.length,games.reduce((n,r)=>n+r.goals,0),games.reduce((n,r)=>n+r.assists,0),
    games.length?Number((games.reduce((n,r)=>n+r.rating,0)/games.length).toFixed(2)):0]
}

export function questionLoad766(s:Slot){
  return Number((message767(s)?.day??0)>s.today-7)
    +(s.stories?.box.filter(x=>x.day>s.today-7&&x.day<=s.today&&x.choice!==-1).length??0)
    +Number(!!s.media?.pending)+Number(s.life?.pending!==undefined)+Number((s.academy?.question??-1)>=0)
    +(s.living?.duel?.notes.filter(n=>n.day>s.today-7&&n.day<=s.today).length??0)
}

// Four spaced editorial updates, with the remaining weeks available for deferrals.
// Questions and expiring choices take priority. No simulator random numbers are consumed.
export function updateDuel766(s:Slot,opponent?:Opponent766,beforeKickoff=false):Duel766|undefined{
  const old=s.living?.duel
  if(!rivalsEnabled||old?.paused||s.retired)return old
  if(!old&&!opponent)return
  const notes=old?.notes??[]
  const next:Duel766={version:1,year:s.year,since:old?.since??s.today,notes,opponent}
  if(beforeKickoff||message767(s)?.day===s.today||!opponent||!s.stories||s.pending||s.today<=next.since||questionLoad766(s)>=3||
     s.stories.box.some(x=>x.choice===undefined&&x.due<=s.today+1))return next
  const sent=notes.filter(x=>x.year===s.year)
  const start=Date.UTC(s.year,6,1)/86400000
  if(sent.length>=4||s.today<start+28+sent.length*65||s.today-(notes[0]?.day??0)<28)return next
  const mine=league766(s)
  if(!mine[0]&&!opponent.stats[0])return next
  const id=(s.seed%40+opponent.id+s.year*7+sent.length*13)%40
  let pick=id
  while(sent.some(n=>n.id===pick))pick=(pick+1)%40
  const note:Note={id:pick,day:s.today,year:s.year,player:opponent.id,name:opponent.name,read:false,mine,his:[...opponent.stats]}
  next.notes=[note,...notes].slice(0,20)
  return next
}

export function validDuel766(d:Duel766|undefined){
  if(d===undefined)return true
  const num=(n:number)=>Number.isSafeInteger(n)&&n>=0&&n<=1000000
  const text=(x:string)=>typeof x==="string"&&x.length>0&&x.length<=160
  const line=(a:LeagueLine)=>Array.isArray(a)&&a.length===4&&a.slice(0,3).every(num)&&Number.isFinite(a[3])&&a[3]>=0&&a[3]<=10
  if(!d||d.version!==1||!num(d.year)||!num(d.since)||(d.paused!==undefined&&typeof d.paused!=="boolean"))return false
  const p=d.opponent
  if(p!==undefined&&(!p||!num(p.id)||!p.id||!num(p.club)||!num(p.age)||!text(p.name)||!text(p.pos)||
     !line(p.stats)||(p.gap!==undefined&&!num(p.gap))||!Array.isArray(p.games)||p.games.length>6||
     !p.games.every(g=>g&&[g.day,g.club,g.against,g.goals,g.assists].every(num))))return false
  return Array.isArray(d.notes)&&d.notes.length<=20&&d.notes.every(n=>n&&num(n.day)&&num(n.year)&&num(n.id)&&n.id<40&&
    num(n.player)&&text(n.name)&&typeof n.read==="boolean"&&line(n.mine)&&line(n.his))
}
