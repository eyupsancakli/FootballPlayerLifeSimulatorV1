import {letterText,pending31,type Slot} from "@fpls/simulator"
import {gameDay,storyText,tx} from "./language.ts"
import type {ReactNode} from "react"
import {useStoryLanguage} from "./StoryLanguage.tsx"
import {ux} from "./ux.ts"

// Home only shows messages. Reading or answering happens in the Inbox itself.
let wanted=""
export const openLetter77=(id:string)=>{wanted=id}
export const takeLetter77=()=>{const id=wanted;wanted="";return id}

type Line={id:string;from:string;text:string;when:string;due?:boolean}
const room=5
export function lines77(s:Slot,local:(text?:string)=>string,others:string[]):Line[]{
  const rows:Line[]=[...pending31(s)].sort((a,b)=>a.due-b.due).flatMap(x=>{
    const l=letterText(s,x)
    return l?[{id:x.day+"-"+x.id+"-",from:local(l.sender),text:local(l.text),due:true,
      when:x.due<=s.today?tx("Answer today"):tx("Answer by")+" "+gameDay(x.due)}]:[]
  })
  if(s.stories?.setup)rows.push({id:"traits",from:"FPS27",text:tx("Personality"),when:"",due:true})
  for(const title of others)rows.push({id:"",from:tx("Inbox"),text:tx(title),when:"",due:true})
  const feed=s.media?.feed??[]
  for(let i=feed.length-1;i>=0&&rows.length<room;i--){
    const v=feed[i]!
    if(!v.read&&!v.channel.includes("match")&&v.channel!=="Match report")
      rows.push({id:String(i),from:tx(v.channel),text:tx(storyText(v.text,v.channel)),when:gameDay(v.day)})
  }
  return rows
}
export function Home77({s,ready,needs,others,open,letter,next,week}:{
  s:Slot;ready:boolean;needs:number;others:string[];open:(panel:string)=>void;letter:(id:string)=>void;
  next?:ReactNode;week:{label:string;value:string;panel:string}[]
}){
  const {local}=useStoryLanguage(ready?pending31(s).flatMap(x=>{const l=letterText(s,x);return l?[l.text,l.sender]:[]}):[])
  const rows=ready?lines77(s,x=>local(x)??x??"",others):[]
  return <div className="home77">
    <section className="mail77" aria-labelledby="mail77">
      <div className="top77"><h3 id="mail77">{tx("Inbox")}</h3>{needs>0&&<b>{ux(needs===1?"one77":"many77").replace("{n}",String(needs))}</b>}</div>
      {rows.length?<ul>{rows.slice(0,room).map((x,i)=><li key={x.id+i}><button onClick={()=>letter(x.id)}>
        <b>{x.from}</b><span>{x.text}</span>{x.when&&<small className={x.due?"due77":undefined}>{x.when}</small>}<i aria-hidden="true">›</i>
      </button></li>)}</ul>:<p role={ready?undefined:"status"}>{ready?ux("none77"):tx("Loading…")}</p>}
      <button className="vLink" onClick={()=>letter("")}>{ux("open77")} ›</button>
    </section>
    <div className="side77">
      {next&&<section className="next77">{next}</section>}
      <section className="week77"><h3>{ux("now77")}</h3>{week.map(x=><button key={x.label} onClick={()=>open(x.panel)}>
        <span>{x.label}</span><b>{x.value}</b><i aria-hidden="true">›</i></button>)}</section>
    </div>
  </div>
}
