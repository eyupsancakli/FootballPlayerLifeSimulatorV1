import {useState} from "react"
import {type Slot,type Report,summary,clubFor,fixtureDay,matchDate,conversation,seasonOver,coachIndex,trustLabel,teamPlan,condition,schedule,other} from "@fpls/simulator"
import {Talk} from "./Manager.tsx"
import {displayDay} from "./calendar.ts"
import {tx} from "./language.ts"
import {ux} from "./ux.ts"
import {minutes74,key74,read74,write74} from "./debut74.ts"
import {memories,roundUp,weekState} from "./journey.ts"
import "./journal.css"

const name=(id:number)=>clubFor(id)?.name??tx("Club")
type Props={s:Slot;owner:string;review:(r:Report)=>void;send:(yes:boolean)=>void;busy:boolean;open:(x:string)=>void}
export function Journal({s,owner,review,send,busy,open}:Props){
 const key=key74(owner,s)+".week"
 const [flags,mark]=useState(()=>read74(key))
 const start=fixtureDay(2026,0)-3
 const {active,checks,total}=weekState(s.today,start,flags)
 const [tab,pick]=useState(-1)
 const [year,select]=useState(s.year)
 const b=s.career!.bio,board=s.top?schedule(s):undefined,club=s.career!.active.id
 const next=board?.upcoming[0],leader=board?.league.rows[0]
 const games=s.reports.filter(r=>r.day<=s.today)
 const recent=games.filter(r=>r.clubId===club&&minutes74(r)&&r.rating>0).slice(0,5)
 const mean=(rows:Report[])=>rows.length?(rows.reduce((n,r)=>n+r.rating,0)/rows.length).toFixed(1):"—"
 const ended=seasonOver(s)||s.retired
 const talk=matchDate(s)!==s.today&&!ended&&!s.sheet&&conversation(s)
 const labels=[tx("Manager"),ux("match75"),ux("news75"),ux("time75")]
 const seasons=[summary(s),...s.history]
 const season=seasons.find(x=>x.year===year)??seasons[0]!
 const skills=b.position==="GK"?[tx("Goalkeeper school")]:[["Stamina","Pace"],["Passing","Composure"],["Pace","Dribbling"],["Tackling","Positioning"]][coachIndex(s)]!.map(x=>tx(x))
 function choose(i:number){
  pick(tab===i?-1:i)
  if(active&&i<3&&!checks[i]){const value=flags+i;mark(value);write74(key,value)}
 }
 return <section className="journal75">
 <div className="jline"><h3>{ux("desk75")}</h3>
 {total===3?<strong className="earned75">★ {ux("badge75")}</strong>:active?<b>{ux("week75")} · {total}/3</b>:<small>{tx("Trust")} · {Math.round(b.trust)}/100</small>}</div>
 {active&&total<3&&<small>{ux("check75").replace("{date}",displayDay(start+7))}</small>}
 <div className="jnav">{labels.map((l,i)=><button key={i} aria-expanded={tab===i} onClick={()=>choose(i)}>{active&&checks[i]?"✓ ":""}{l}{i===0&&talk?" •":""}</button>)}</div>
 {tab===0&&<div className="jbody">
 <div className="jline"><b>{tx("Trust")} · {tx(trustLabel(b.trust))}</b><b>{Math.round(b.trust)}/100</b></div>
 <progress value={b.trust} max={100} aria-label={tx("Trust")}/>
 <p>{tx("Manager")} · {tx(teamPlan(s))}　 {ux("form75")} · {mean(recent)}</p>
 {s.staff?.note&&<p>{tx(s.staff.note)}</p>}
 {!ended&&<>{condition(s)!=="Fit"||s.energy<65?<p>{ux("rest75")}</p>:<p>{ux("work75")} <b>{skills.join(" · ")}</b></p>}
 {talk&&<Talk s={s} busy={busy} send={send}/>}
 <button onClick={()=>open("Training")}>{tx("Training")} ›</button></>}
 </div>}
 {tab===1&&<div className="jbody">
 {next&&board&&!ended?<><b>{displayDay(next.day,true)} · {tx(next.home===board.club.id?"Home":"Away")}</b>
 <h3>{name(next.home)} vs {name(next.away)}</h3>
 {[board.club.id,other(next,board.club.id)].map(id=>{
 const form=board.league.games.filter(f=>f.score&&f.day<=s.today&&(f.home===id||f.away===id)).sort((a,b)=>b.day-a.day).slice(0,5).reverse()
 return <div key={id} className="jline"><span>{name(id)}</span><b>{form.map(f=>{const [a,c]=f.score!;return a===c?"D":(a>c)===(id===f.home)?"W":"L"}).join(" ")||"—"}</b></div>})}
 <button onClick={()=>open("Fixtures")}>{tx("Fixtures")} ›</button></>:<p>{tx("No results")}</p>}
 </div>}
 {tab===2&&<div className="jbody">
 {leader&&leader.played>0&&<p>{ux("leaders75")} · <b>{name(leader.id)}</b> · {leader.pts} {tx("Pts")}</p>}
 {!!s.market?.offers.length&&<button onClick={()=>open("Transfers")}>{tx("Review offers")} · {s.market.offers.length} ›</button>}
 {games.slice(0,3).map((r,i)=><button className="jrow" key={i} onClick={()=>review(r)}>{displayDay(r.day)} · {r.clubId?name(r.clubId):tx("Your club")} {r.home} – {r.away} {r.fixture?name(r.fixture.rival):""} ›</button>)}
 {board&&roundUp(board.league.games,s.today,board.club.id).map(f=><div key={f.day+"."+f.home} className="jrow"><small>{displayDay(f.day)} · {ux(f.score![0]+f.score![1]>=5?"fest75":f.score![0]===f.score![1]?"draw75":f.score![0]>f.score![1]?"home75":"away75")}</small><br/> {name(f.home)} <b>{f.score!.join(" – ")}</b> {name(f.away)}</div>)}
 {!games.length&&!leader?.played&&next&&<p>{tx("Next match")} · {displayDay(next.day)} · {name(next.home)} vs {name(next.away)}</p>}
 <button onClick={()=>open("League")}>{tx("Full table")} ›</button>
 </div>}
 {tab===3&&<div className="jbody"><div className="jline"><b>{s.playerName}</b>
 <select aria-label={tx("Season")} value={season.year} onChange={e=>select(Number(e.target.value))}>{seasons.map(x=><option key={x.year} value={x.year}>{x.year}/{x.year+1}</option>)}</select></div>
 <p>{tx("Matches")} {season.apps??season.games} · {tx("Goals")} {season.goals} · {tx("Assists")} {season.assists}</p>
 {s.history.filter(x=>x.year===season.year&&x.outcome).map(x=><b key={x.year}>{name(x.outcome!.club)} · #{x.outcome!.rank} · {tx(x.outcome!.status)}</b>)}
 {s.market?.history.filter(x=>x.year===season.year).map((x,i)=><p key={i}>{tx(x.kind)} · {name(x.from)} → {name(x.to)}</p>)}
 {memories(games,season.year).map(({r,tags})=><button key={r.day} className="jrow" onClick={()=>review(r)}><small>{displayDay(r.day,true)} · {r.fixture?name(r.fixture.rival):tx("Match report")}</small><br/>{tags.map(i=>[ux("first75"),ux("goal75"),ux("assist75"),ux("best75")][i]).join(" · ")} {r.rating?r.rating.toFixed(1):""} ›</button>)}
 {s.international?.awards.filter(a=>a.day>=Date.UTC(season.year,6,1)/86400000&&a.day<Date.UTC(season.year+1,6,1)/86400000).map((a,i)=><p key={i}>★ {displayDay(a.day)} · {tx(a.title)}</p>)}
 {!season.apps&&<small>{ux("noneYet")}</small>}
 </div>}
 </section>
}
