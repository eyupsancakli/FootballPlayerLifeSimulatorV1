import {activeRival,clubFor,league766,type LeagueLine,type Report,type Slot} from "@fpls/simulator"
import {Crest} from "./Crest.tsx"
import {gameDay,tx,localeTag} from "./language.ts"
import "./rival766.css"

export function Lines766({mine,his,you,name}:{mine:LeagueLine;his:LeagueLine;you:string;name:string}){
  const value=(line:LeagueLine,i:number)=>i===3?(line[0]?line[3].toLocaleString(localeTag(),{minimumFractionDigits:2,maximumFractionDigits:2}):"—"):line[i]
  return <table className="lines766">
    <caption>{tx("League matches only")}</caption>
    <thead><tr><th scope="col">{you}</th><td/><th scope="col">{name}</th></tr></thead>
    <tbody>{["Matches","Goals","Assists","Rating"].map((key,i)=>{
      const compare=i!==3||!!(mine[0]&&his[0])
      return <tr key={key}>
        <td data-lead={compare&&mine[i]!>his[i]!}>{value(mine,i)}</td>
        <th scope="row">{tx(key)}</th>
        <td data-lead={compare&&his[i]!>mine[i]!}>{value(his,i)}</td>
      </tr>
    })}</tbody>
  </table>
}

export function Rival766({s,open,review}:{s:Slot;open:(key:string)=>void;review:(r:Report)=>void}){
  const p=activeRival(s)
  if(!p||!s.career)return <p>{tx("No data")}</p>
  const mine=s.career.active.id
  const badge=(id:number)=>id?<button onClick={()=>open("Club/"+id)} className="vLink"><Crest i={id} size={28}/>{clubFor(id)?.name}</button>:tx("Free agent")
  const rows:{day:number;name:string;club:number;against:number;goals:number;assists:number;r?:Report}[]=
    p.games.filter(g=>g.day<=s.today).map(g=>({...g,name:p.name}))
  for(const r of s.reports){
    if(r.day>s.today||r.day<s.living!.duel!.since||!r.fixture||r.fixture.cup||!r.clubId||!r.rating)continue
    rows.push({day:r.day,name:s.playerName,club:r.clubId,against:r.fixture.rival,goals:r.goals,assists:r.assists,r})
  }
  const dates=[...new Set(rows.map(x=>x.day))].sort((a,b)=>b-a).slice(0,5)
  return <div className="rival766">
    <div className="clubs766">
      <div><button className="vLink" onClick={()=>open("Player details")}>{s.playerName} ›</button>{badge(mine)}</div>
      <div><button className="vLink" onClick={()=>open("Player/"+p.id)}>{p.name} ›</button>{badge(p.club)}</div>
    </div>
    <p>{tx("Season")} {s.year}/{String(s.year+1).slice(-2)} · {tx(p.pos)} · {tx("{age} years old").replace("{age}",String(p.age))}</p>
    <Lines766 mine={league766(s)} his={p.stats} you={tx("You")} name={p.name}/>
    <h3>{tx("Your rivalry")}</h3>
    {!dates.length&&<p>{tx("League appearances will appear here.")}</p>}
    {dates.map(day=><div className="date766" key={day}>
      <strong>{gameDay(day,true)}</strong>
      {rows.filter(x=>x.day===day).map((x,i)=><div key={i}>
        <bdi>{x.name}</bdi> · {clubFor(x.club)?.name} – {clubFor(x.against)?.name}
        <div className="line766"><span>{tx("Goals")} {x.goals} · {tx("Assists")} {x.assists}</span>
        {x.r&&<button className="vLink" onClick={()=>review(x.r!)}>{tx("Match report")} ›</button>}</div>
      </div>)}
    </div>)}
  </div>
}
