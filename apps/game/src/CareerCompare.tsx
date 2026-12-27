import {useState} from "react"
import {type Slot,clubFor} from "@fpls/simulator"
import {displayDay} from "./calendar.ts"
import {tx,localeTag} from "./language.ts"
import {ux} from "./ux.ts"
import {stats7315} from "./records7315.ts"
export function Records7315({s,others}:{s:Slot;others:Slot[]}){
 const [left,a]=useState("all"),[right,b]=useState("y"+s.year)
 const all=[s,...others.filter(x=>x.career&&x.id!==s.id&&x.id!=="demo")]
 const choices=all.flatMap((x,i)=>{
   const prefix=i?tx("Slot")+" "+(i+1)+" · "+(clubFor(x.career!.active.id)?.name??tx("Career"))+" · ":""
   return [0,...Array.from({length:Math.max(1,Math.min(35,x.year-2025))},(_,j)=>x.year-j)].map(y=>({slot:x,year:y,id:(i?x.id+":":"")+(y?"y"+y:"all"),label:prefix+(y?y+"/"+String(y+1).slice(-2):ux("allYears"))}))
 })
 const get=(id:string)=>choices.find(c=>c.id===id)??choices[0]!
 const calc=(id:string)=>stats7315(get(id).slot.reports,get(id).year)
 const home=calc("all"),l=calc(left),r=calc(right)
 const format=(n:number|null,i:number)=>n===null?"—":n.toLocaleString(localeTag(),{minimumFractionDigits:i>=3?2:0,maximumFractionDigits:2})
 return <details className="cab7310 rec15"><summary>{ux("records")} · {ux("compare15")}</summary>
 <div className="grid73">{(["goals","assists","rating"] as const).map((k,i)=>{
 const v=home.best[i]
 return <div key={k}><small>{[tx("Goals"),tx("Assists"),tx("Rating")][i]} · {ux("oneGame")}</small><strong>{v?v[k]:home.values[0]&&i<2?0:"—"}</strong>{v&&<small>{displayDay(v.day,true)}</small>}</div>
 })}<div><small>{ux("run15")}</small><strong>{home.longest}</strong></div></div>
 <h3>{ux("compare15")}</h3>
 <div className="pick15">{[left,right].map((v,i)=><label key={i}>{i?"B":"A"} <select value={get(v).id} onChange={e=>(i?b:a)(e.target.value)}>{choices.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select></label>)}</div>
 <table><thead><tr><th>{tx("Career")}</th><th>A</th><th>B</th></tr></thead><tbody>
 {[tx("Matches"),tx("Goals"),tx("Assists"),tx("Rating"),ux("rate15")].map((label,i)=>{
 const x=l.values[i]??null,y=r.values[i]??null
 return <tr key={i}><th scope="row">{label}</th>{[x,y].map((n,j)=><td key={j}>{x!==null&&y!==null&&format(x,i)!==format(y,i)&&n===Math.max(x,y)?"▲ ":""}{format(n,i)}</td>)}</tr>
 })}</tbody></table><small>{ux("local15")}</small></details>
}
