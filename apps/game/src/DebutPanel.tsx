import {Avatar} from "./Player.tsx"
import {useState} from "react"
import {condition,seasonOver,clubFor,type Slot} from "@fpls/simulator"
import {tx} from "./language.ts"
import {ux} from "./ux.ts"
import {displayDay} from "./calendar.ts"
import {key74,read74,write74,angle74,minutes74} from "./debut74.ts"
import "./debut74.css"

export function Welcome74({next,cancel}:{next:(quick:boolean,skip:boolean)=>void;cancel:()=>void}){
 const phrase=ux("start74"),split=phrase.lastIndexOf(" ")
 return <main className="welcome74"><header><button className="logo" onClick={cancel}>FPS <em>27</em></button>
 <button className="skip74" onClick={()=>next(true,true)}>{ux("skip74")} ›</button></header>
 <section className="hero74"><div><strong>{tx("Career")}　/　2026–27</strong>
 <h1>{phrase.slice(0,split)} <em>{phrase.slice(split+1)}</em></h1>
 <p>{ux("intro74")}</p><button className="begin74" onClick={()=>next(true,false)}>{ux("begin74")}　›</button></div></section>
 <div className="path74">{[[tx("Your player"),ux("quickHint")],[tx("Your club"),ux("contract74")],[tx("Match day"),ux("debut74")]].map(([title,hint],i)=><div key={i}><b>{i+1}</b><div><h2>{title}</h2><small>{hint}</small></div></div>)}</div>
 <footer><button onClick={cancel}>‹ {tx("Main menu")}</button><button className="skip74" onClick={()=>next(false,false)}>{ux("custom")} ›</button></footer></main>
}
type Props={s:Slot;owner:string;focus:(x:string)=>void;busy:boolean}
function Focus74({s,owner,focus,busy}:Props){
 const current=s.academy!.sessions[0]!,pos=s.career!.bio.position
 const choices:string[]=pos==="GK"?["Goalkeeper school","Position play","Passing and vision"]:["RB","LB","CB","DM"].includes(pos)?["Tackling school","Position play","Sprint training"]:["CM","AM"].includes(pos)?["Passing and vision","Ball control and dribbling","Interval running"]:["Finishing","Sprint training","Passing and vision"]
 const [confirmed,mark]=useState(false)
 const key=key74(owner,s)+".focus"
 return <div className="focus74"><div>{choices.map(k=><button key={k} disabled={busy} aria-pressed={current===k} onClick={()=>{
 if(k===current){write74(key,"yes");mark(true);focus(k)}else{mark(false);focus(k)}
 }}>{tx(k)}</button>)}</div>
 <small role="status">{tx("Training focus")} · {tx(current)} {(confirmed||read74(key))?"✓":""}</small></div>
}
export function Guide74(props:Props&{hide:()=>void;play:()=>void;ready:boolean}){
 const {s,owner,hide,play,ready}=props,key=key74(owner,s)
 const [picked,pick]=useState(false)
 const done=[true,picked||!!read74(key+".focus"),s.reports.some(r=>minutes74(r)>0)]
 const count=done.filter(Boolean).length
 return <section className="guide74"><div className="line74"><h3>{ux("objectives74")} · {count}/3</h3><button onClick={hide}>{tx("Done")} ×</button></div>
 <progress aria-label={ux("objectives74")} value={count} max={3}/>
 <div className="tasks74">{[ux("contract74"),ux("focus74"),ux("debut74")].map((x,i)=><div key={i}><b>{done[i]?"✓":i+1}</b> {x}</div>)}</div>
 <div className="line74"><Focus74 {...props} focus={k=>{if(k===s.academy!.sessions[0])pick(true);props.focus(k)}}/>
 {!done[2]&&<button className="begin74" disabled={props.busy} onClick={play}>{tx(ready?condition(s)==="Injured"?"See the result":"Watch the match":"Continue")} ›</button>}</div>
 {!done[2]&&s.reports.length>0&&<small>{ux("waiting74")}</small>}</section>
}
export function Story74(props:Props&{number:number;r:Slot["reports"][number]}){
 const {s,r}=props,angle=angle74(r,s.reports)
 const headline=angle==="report"?tx("Match report"):ux(angle).replace("{n}",String(r.goals||minutes74(r))).replace("{p}",()=>s.playerName)
 const club=r.clubId?clubFor(r.clubId)?.name:"",rival=r.fixture?clubFor(r.fixture.rival)?.name:""
 return <section className="story74"><div>{s.profile&&<div className="face75"><Avatar look={s.profile.look} club={r.clubId} number={props.number}/></div>}<small>{ux("press74")} · {displayDay(r.day,true)}</small>
 <h2>{headline}</h2><p>{r.fixture?.travel?rival:club} <bdi>{r.fixture?.travel?r.away:r.home} – {r.fixture?.travel?r.home:r.away}</bdi> {r.fixture?.travel?club:rival}</p>
 {!!minutes74(r)&&<small>{tx("Goals")} {r.goals}　{tx("Assists")} {r.assists}　{tx("Rating")} {r.rating?r.rating.toFixed(1):"—"}</small>}</div>
 {!s.retired&&s.academy&&!seasonOver(s)&&<div><strong>{tx("What do you want to work on next?")}</strong><p>{ux("coach74")}</p><Focus74 {...props}/></div>}</section>
}
