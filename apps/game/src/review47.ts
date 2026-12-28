import {countrySeason,clubFor,cupDay,europeView,marketValue,type Slot} from "@fpls/simulator"
import {book,totals,profileHonours,yearOf} from "./profileData.ts"

export function nextStop47(s:Slot,limit:number){
 const e=europeView(s)
 if(!e)return limit
 for(const m of e.matches({club:e.mine})){
  const day=cupDay(m.date)
  if(m.hg==null&&day>s.today&&day<limit)limit=day
 }
 return limit
}
export function clubStanding47(s:Slot,id:number){
 const club=clubFor(id)
 if(!club||!s.top)return
 const nation=countrySeason(s,club.country)
 for(const [i,t] of [nation.first,nation.second].entries()){
  const idx=t.rows.findIndex(r=>r.id===id)
  if(idx>=0)return {rank:idx+1,points:t.rows[idx]!.pts,tier:i+1}
 }
}
export const playerValue47=(s:Slot,p:{me?:boolean,value:number})=>p.me&&s.career?marketValue(s):p.value
export function finish47(s:Slot){
 const games=book(s).club.filter(g=>g.year===s.year)
 const all=totals(games)
 const awards=profileHonours(s).filter(a=>yearOf(a.day)===s.year)
 return {...all,apps:games.length,awards}
}
