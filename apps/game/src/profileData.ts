import type {Report,Slot} from "@fpls/simulator"
export const yearOf=(day:number)=>{const d=new Date(day*86400000);return d.getUTCFullYear()-Number(d.getUTCMonth()<6)}
export type Match={day:number,year:number,club?:number,tier?:number,comp:string,loan?:boolean,start?:boolean,minutes?:number,rating?:number,goals:number,assists:number,saves?:number,tackles?:number,gf:number,ga:number,rival:number|string,report?:Report}
export function groups(rows:Match[],key:(r:Match)=>string|number){
 const map=new Map<string|number,Match[]>()
 for(const r of rows){const k=key(r);if(!map.has(k))map.set(k,[]);map.get(k)!.push(r)}
 return Array.from(map.values())
}
export function totals(rows:Match[]){
 const sum=(k:"goals"|"assists"|"minutes"|"saves"|"tackles"|"rating")=>rows.some(r=>r[k]==null)?undefined:rows.reduce((n,r)=>n+r[k]!,0)
 const starts=rows.some(r=>r.start==null)?undefined:rows.filter(r=>r.start).length
 const subs=starts==null?undefined:rows.length-starts
 const rating=sum("rating")
 return {matches:starts==null?rows.length+" (–)":starts+(subs?" ("+subs+")":""),starts,subs,minutes:sum("minutes"),goals:sum("goals"),assists:sum("assists"),rating:rating==null||!rows.length?undefined:rating/rows.length,saves:sum("saves"),tackles:sum("tackles"),clean:rows.filter(r=>r.ga===0).length}
}
export function book(s:Slot){
 const club:Match[]=[],national:Match[]=[],seen=new Set<string>()
 const add=(m:Match[],r:Match)=>{
 const id=[r.day,r.comp,r.rival].join("/")
 if(seen.has(id))return
 seen.add(id)
 if(m===club&&r.club!=null)r.loan=s.market?.history.some(h=>h.year===r.year&&h.to===r.club&&h.kind==="Loan")||s.year===r.year&&s.career?.active.id===r.club&&s.career.active.kind==="Loan"
 m.push(r)
 }
 for(const r of s.reports){
 const d=r.detail,minutes=d?d.off-d.on:undefined
 if(minutes==null?!(r.rating>0):minutes<=0)continue
 add(club,{day:r.day,year:yearOf(r.day),club:r.clubId,comp:r.fixture?(r.fixture.cup?"National cup":"League"):"–",tier:r.fixture?.tier,start:d?d.on===0:undefined,minutes,rating:r.rating||undefined,goals:r.goals,assists:r.assists,saves:d?.saves,tackles:d?.tackles,gf:r.home,ga:r.away,rival:r.fixture?.rival??r.opponent,report:r})
 }
 for(const g of s.circuit?.games??[]){
 if(!g.minutes)continue
 const year=yearOf(g.day),ids=new Set(club.filter(x=>x.year===year&&x.club!=null).map(x=>x.club))
 const known=year===s.year?s.career?.active.id:s.history.find(h=>h.year===year)?.outcome?.club
 if(known!=null)ids.add(known)
 add(club,{...g,club:g.clubId??(ids.size===1?[...ids][0]:undefined),year,comp:[
  "Champions Tournament",
  "European Tournament",
  "Confederation League",
  "Asian Champions Tournament",
  "Asian Second Cup",
  "South American Champions Cup",
  "South American Second Cup",
  "North American Champions Cup",
  "North League Cup",
  "African Champions Tournament",
  "African Second Cup",
  "Oceania Champions Cup",
  "Champions of the World Cup",
  "World Club Tournament",
][g.cup]??"Europe",rating:g.rating||undefined,rival:g.opponent})
 }
 for(const c of s.international?.campaigns??[])for(const g of c.games)if(g.minutes>0&&["Starting XI","Substitute"].includes(g.role))add(national,{...g,year:c.year,comp:c.level,start:g.role==="Starting XI",rating:g.rating||undefined,rival:g.opponent,gf:g.for,ga:g.against})
 for(const a of [club,national])a.sort((x,y)=>y.day-x.day)
 return {club,national,records:groups([...club,...national],x=>[x.year,x.club,x.comp].join("/")).map(rows=>{const {year,club,comp,loan}=rows[0]!;return {year,club,comp,loan,...totals(rows)}})}
}

// World awards use the closing year. Match by season without changing a saved career.
export function profileHonours(s:Slot){
 const items=(s.international?.awards??[]).map(({title,day,detail})=>({title,day,detail,approx:false}))
 const seen=new Set<string>()
 for(const [year,title,area] of s.living?.honours??[]){
   const key=JSON.stringify([year,title,area])
   if(!Number.isInteger(year)||seen.has(key))continue
   seen.add(key)
   if(s.international?.awards.some(a=>a.title===title&&yearOf(a.day)===year-1))continue
   items.push({title,day:Date.UTC(year,5,30)/86400000,detail:area,approx:true})
 }
 return items.sort((a,b)=>b.day-a.day)
}
