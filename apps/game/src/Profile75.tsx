import {type ReactNode,useState,useEffect,useRef,useMemo} from "react"
import {type Slot,type Report,ageOf,awardStandards,capBook,clubFor,condition,countryOf,dates,euroClub,money,roleSkills,seasonOver,trainingOf,marketValue} from "@fpls/simulator"
import {Team35} from "./Shared35.tsx"
import {Crest} from "./Crest.tsx"
import {Avatar} from "./Player.tsx"
import {Flag,usePage} from "./Navigation.tsx"
import {tx,countryName,gameDay} from "./language.ts"
import {profileHonours,book,groups,totals,yearOf,type Match} from "./profileData.ts"
import {points,overall,month,trace} from "./playerLog.ts"
import "./profile75.css"
const routes=["Player details","Profile skills","Career stats","International","Awards","Career review","Medical","Profile contract"]
export const profileIndex=(panel:string)=>routes.indexOf(panel)
const tabs=["Overview","Skills","Stats","National team","Awards","My story","Health","Contract"]
const season=(y:number)=>y+"/"+String(y+1).slice(-2)
const avg=(rows:Match[])=>totals(rows).rating?.toFixed(1)??"–"
const colour=(v?:number)=>v==null?"mut":v>=7.5?"acc":v<6.5?"amb":"tx"
const fact=(name:string,value:ReactNode)=><div className="pfLine" key={name}><span>{tx(name)}</span><strong>{value}</strong></div>
function Box({title,children,link}:{title:string,children:ReactNode,link?:ReactNode}){return <div className="pfBox"><div className="pfHead"><h3>{tx(title)}</h3>{link}</div>{children}</div>}
const nums=(a:Match[])=>{const t=totals(a);return [t.matches,t.minutes?.toLocaleString(),t.goals,t.assists,avg(a)]}
const labels=["Matches","Minutes","Goals","Assists","Rating"]
function Numbers({values,names=labels}:{values:ReactNode[],names?:string[]}){return <div className="pfNums">{values.map((v,i)=><div key={i}><b>{v??"–"}</b><small>{tx(names[i]!)}</small></div>)}</div>}
function Badge({id}:{id:number|string}){return typeof id==="string"?<Flag name={id}/>:<Crest i={id} size={21}/>}
function nameOf(id:number|string){return typeof id==="string"?countryName(id):(id<0?euroClub(id):clubFor(id))?.name??clubFor(id)?.name??"–"}
function score(r:Match){return r.gf+"–"+r.ga+(r.report?.fixture?.pens?" ("+r.report.fixture.pens.join("–")+")":"")}
function rating(r:Match){return <b className="pfRate" style={{color:"var(--"+colour(r.rating)+")"}}>{r.rating?.toFixed(1)??"–"}</b>}
function Chart({rows,show}:{rows:Match[],show:(r:Match)=>void}){
 const [metric,set]=usePage("chart75",0)
 const games=rows.slice(0,10).reverse(),keys=["rating","minutes","goals","assists"] as const
 const data=games.map(r=>r[keys[metric]!] as number|undefined),known=data.filter((n):n is number=>n!=null)
 const mean=known.reduce((a,b)=>a+b,0)/known.length
 const lo=metric===0?4:0,hi=Math.max(metric===0?10:metric===1?90:1,...known)
 const pos=(n:number)=>Math.max(0,100*(n-lo)/(hi-lo))+"%"
 return <Box title="Last 10 matches"><div className="pfTools">{keys.map((k,i)=><button key={k} aria-pressed={metric===i} onClick={()=>set(i)}>{tx(k[0]!.toUpperCase()+k.slice(1))}</button>)}</div>
 <div className="pfPlot">{known.length>0&&<i style={{bottom:pos(mean)}}/>}{games.map((r,i)=><button key={i} title={nameOf(r.rival)+" "+score(r)} onClick={()=>show(r)}><span style={{bottom:pos(data[i]??lo),color:"var(--"+(metric===0?colour(r.rating):"teal")+")"}}>{data[i]==null?"–":metric?data[i]:data[i]!.toFixed(1)}</span><div><Badge id={r.rival}/><small>{score(r)}{r.start===false&&<em>{tx("sub")}</em>}</small></div></button>)}</div>
 <small>┄ {tx("Average")} {Number.isFinite(mean)?mean.toFixed(1):"–"} · {lo}–{hi} · * {tx("Substitute")}</small></Box>
}
function Pitch({s}:{s:Slot}){
 const b=s.career!.bio
 const spots:Record<string,number[]>={GK:[50,91],LB:[12,74],RB:[88,74],CB:[50,76],DM:[50,60],CM:[31,48],AM:[50,34],LW:[13,22],RW:[87,22],ST:[50,10]}
 const scores=Object.keys(spots).filter(k=>k===b.position||k!=="GK"&&b.position!=="GK").map(k=>{
 const keys=roleSkills(k as typeof b.position)
 return {k,v:k===b.position?100:keys.reduce((a,x)=>a+(b.attributes[x]??0),0)/keys.length}
 }).sort((a,b)=>b.v-a.v)
 const colours=["#c0fa39","#74e8d0","#74e8d0","#ffc35a"]
 return <Box title="Where you play"><div className="pfPitch"><svg preserveAspectRatio="none" viewBox="0 0 300 240" width="100%" aria-hidden="true"><path d="M1 1H299V239H1Z M1 120H299 M84 1V36H216V1 M84 239V204H216V239" fill="none" stroke="#90b5a4"/><circle cx="150" cy="120" r="31" stroke="#90b5a4" fill="none"/></svg>{Object.entries(spots).map(([k,[x,y]])=>{const i=scores.findIndex(a=>a.k===k);return <b key={k} style={{left:x+"%",top:y+"%",background:colours[i]}}>{i>=0&&i<4?k:""}</b>})}</div><small className="pfLegend">{[0,1,3].filter(i=>scores[i]).map(i=><span key={i}><i style={{background:colours[i]}}/>{tx(i===0?"Best position":i===1?"Good":"Possible")} · {scores.slice(i,i===1?3:i+1).map(x=>x.k).join(", ")}</span>)}</small></Box>
}
export function Profile75({s,store,role,number,panel,open,review,health,contract,nation,legacy}:{s:Slot,store:string,role:string,number:number,panel:string,open:(p:string)=>void,review:(r:Report)=>void,health:ReactNode,contract:ReactNode,nation:ReactNode,legacy:ReactNode}){
 const tab=profileIndex(panel),go=(i:number)=>open(routes[i]!),c=s.career!,b=c.bio,team=clubFor(c.active.id),country=countryOf(s)
 const {club,national}=useMemo(()=>book(s),[s]),current=club.filter(r=>r.year===s.year)
 const [year,choose]=usePage("year75",s.year),[comp,pick]=usePage("comp75",""),[compare,vs]=usePage("vs75",0),[expanded,toggle]=usePage<string[]>("expanded75",[]),[more,limit]=usePage("more75",5),[filter,kind]=usePage("story75",""),[detail,view]=usePage("moreGame75",0)
 const [card,preview]=useState("")
 const strip=useRef<HTMLDivElement>(null)
 useEffect(()=>{
 trace(store,s)
 function align(){const el=strip.current,btn=el?.querySelector<HTMLElement>('[aria-pressed=true]');if(el&&btn)el.scrollLeft+=btn.getBoundingClientRect().left-el.getBoundingClientRect().left+(btn.offsetWidth-el.clientWidth)/2}
 const observer=new ResizeObserver(align);if(strip.current)for(const el of [strip.current,...Array.from(strip.current.children)])observer.observe(el);align();window.addEventListener("resize",align);return()=>{observer.disconnect();window.removeEventListener("resize",align)}
 },[tab,s,store])
 const data=points(store,s),prev=data.find(p=>month(p.day)===month(s.today-new Date(s.today*86400000).getUTCDate()))
 const peak=Math.max(overall(s),Math.min(99,Math.round(trainingOf(s).peak*5)),...data.map(p=>p.peak))
 const seasons=groups(club,r=>r.year),years=[...new Set([s.year,...seasons.map(a=>a[0]!.year)])]
 const selected=(y:number)=>club.filter(r=>(!y||r.year===y)&&(!comp||r.comp===comp))
 const rows=selected(year),t=totals(rows),best=seasons.filter(a=>totals(a).rating!=null).sort((a,b)=>totals(b).rating!-totals(a).rating!)[0]?.[0]?.year
 const list=groups(club.filter(r=>!comp||r.comp===comp),r=>r.year+"/"+r.club)
 const awards=profileHonours(s),second=s.circuit?.second,possible=second&&second!==country&&capBook(s).allowed&&!s.circuit?.switched&&!s.circuit?.retired
 const status=s.circuit?.retired?"Retired":national[0]?.comp??"Not in the national team yet"
 const empty=<p>{tx("Your first appearance will be shown here.")}</p>
 const link=(i:number,title:string)=><button className="pfLink" onClick={()=>go(i)}>{tx(title)} ›</button>
 function show(r:Match){if(r.report)review(r.report);else view(detail===r.day?0:r.day)}
 const description=(r:Match)=>[r.start==null?"–":tx(r.start?"Started":"Substitute"),(r.minutes??"–")+" "+tx("Minutes"),r.goals&&r.goals+" "+tx(r.goals===1?"Goal":"Goals"),r.assists&&r.assists+" "+tx(r.assists===1?"Assist":"Assists")].filter(Boolean).join(" · ")
 function fixtures(a:Match[]){return a.length?a.map((r,i)=><div key={i} className="pfGame"><button onClick={()=>show(r)}><Badge id={r.rival}/><div><strong>{nameOf(r.rival)}</strong><small>{gameDay(r.day,true)} · {r.report?.fixture?tx(r.report.fixture.travel?"Away":"Home")+" · ":""}{tx(r.comp)}</small><small>{description(r)}</small></div><div>{tx(r.report?.fixture?.pens?(r.report.fixture.pens[0]>r.report.fixture.pens[1]?"Won":"Lost"):r.gf===r.ga?"Draw":r.gf>r.ga?"Won":"Lost")} {score(r)} {rating(r)}</div></button></div>):empty}
 useEffect(()=>{if(detail)document.querySelector(".pf75 [role=status]")?.scrollIntoView({block:"center"})},[detail])
 const focus=[...club,...national].find(r=>r.day===detail)
 const keys=roleSkills(b.position),skills=Object.entries(b.attributes).filter(([k])=>k!=="goalkeeping"||b.position==="GK").sort((a,b)=>b[1]-a[1])
 const bars=(a:typeof skills)=>a.map(([k,v])=>{const key=keys.some(x=>x===k),delta=prev?.skills[k]!=null?Math.round(v*5)-Math.round(prev.skills[k]!*5):0
 return <div key={k} className="pfSkill"><div>{tx(k).replace(/^./,x=>x.toUpperCase())} {key&&<small>{tx("Key")}</small>}<strong>{delta!==0&&<small>{delta>0?"▲":"▼"} {Math.abs(delta)} {tx("This month")}</small>} {Math.round(v*5)}</strong></div><div><i style={{width:Math.min(100,v*5)+"%",background:key?"var(--acc)":"var(--ctl)"}}/></div></div>})
 const events:{day:number,group:string,label:string,id?:number,approx?:boolean}[]=[]
 function event(day:number,group:string,label:string,id?:number,approx=false){events.push({day,group,label,id,approx})}
 const july=(y:number)=>Date.UTC(y,6,1)/86400000
 const moves=s.market?.history??[]
 event(july(2026),"Transfers",tx("First contract"),moves.at(-1)?.from??club.at(-1)?.club??(!s.history.length?c.active.id:undefined),true)
 for(const h of moves)event(july(h.year),"Transfers",tx(h.kind)+(h.price?" · "+money(h.price):""),h.to,true)
 for(const a of awards)event(a.day,"Awards",tx(a.title)+" · "+a.detail)
 for(const a of s.medical??[])if(dates(a).back-a.day>28)event(a.day,"Injuries",tx(a.name)+" · "+(dates(a).back-a.day)+" "+tx("Days"))
 for(const n of [1,50,100,250,500]){const r=club.at(-n);if(r)event(r.day,"Matches",n===1?tx("First appearance"):n+" "+tx("Matches"),r.club)}
 const goal=[...club].reverse().find(r=>r.goals>0)
 if(goal)event(goal.day,"Matches",tx("First goal"),goal.club)
 for(const level of ["Senior","U21"]){const r=[...national].reverse().find(x=>x.comp===level);if(r)event(r.day,"National team",tx("First appearance")+" · "+tx(level)+" · "+nameOf(r.rival))}
 events.sort((a,b)=>b.day-a.day)
 const delta=rows.length>=6?(totals(rows.slice(0,3)).rating??NaN)-(totals(rows.slice(3,6)).rating??NaN):NaN
 const league=current.filter(r=>r.comp==="League"),standards=awardStandards(s,s.today)
 function download(){
 const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=550
 const ctx=canvas.getContext("2d");if(!ctx)return
 ctx.fillStyle="#101e2b";ctx.fillRect(0,0,1080,550)
 function line(text:string,x:number,y:number,size:number,width=960,color="#f2f8fb"){ctx!.fillStyle=color;ctx!.font="bold "+size+"px sans-serif";ctx!.fillText(text,x,y,width)}
 line("FPS 27    /    "+season(s.year),60,85,36,960,"#c0fa39");line(s.playerName,60,195,77)
 line([role,team?.name,countryName(country)].join("  ·  "),60,260,32)
 nums(current).forEach((v,i)=>{line(String(v??"–"),60+i*197,398,50,175,"#c0fa39");line(tx(labels[i]!),60+i*197,450,24,175)})
 const a=document.createElement("a");a.href=canvas.toDataURL("image/png");preview(a.href);a.download="FPS27.png";document.body.appendChild(a);a.click();a.remove()
 }
 function seasonOptions(){return years.map(y=><option key={y} value={y}>{season(y)}</option>)}
 return <div className={"pf75 pfTab"+tab}>
 <div className="pfBox pfHero"><div className="pfTop">
 <div className="pfFace"><Avatar club={c.active.id} look={s.profile!.look} number={number}/></div>
 <div><h1>{s.playerName}</h1><small>{role}, {tx("{age} years old").replace("{age}",String(ageOf(s)))}</small></div>
 <Numbers names={["Overall","Energy","Matches","Goals","Assists","Rating"]} values={[overall(s),Math.round(s.energy)+"%",totals(current).matches,totals(current).goals,totals(current).assists,avg(current)]}/>
 </div>
 <div className="pfInfo">
 <div><small>{tx("Club")}</small><Team35 id={c.active.id}/><small>{team&&countryName(team.country)} · {(team?.division?tx("Division")+" "+(current.find(r=>r.tier)?.tier??team?.division):tx("Academy"))}</small></div>
 <button onClick={()=>go(3)}><small>{tx("Nationality")}</small><strong><Flag name={country}/> {countryName(country)}</strong><small>{tx(status)}</small></button>
 <button onClick={()=>go(3)}><small>{tx("Can play for")}</small><strong><Flag name={country}/> {possible&&<Flag name={second!}/>} {countryName(country)}{possible&&" "+tx("or")+" "+countryName(second!)}</strong><small>{tx(possible?"Possible":s.circuit?.retired?"Retired":"Your team")}</small></button>
 </div></div>
 <div ref={strip} className="pfTabs">{tabs.map((name,i)=><button key={i} aria-pressed={i===tab} onClick={()=>go(i)}>{tx(name)}</button>)}</div>
 {focus&&<div className="pfBox" role="status"><div className="pfHead"><h3>{nameOf(focus.rival)} · {score(focus)}</h3><button onClick={()=>view(0)}>{tx("Close")}</button></div>{gameDay(focus.day,true)} · {tx(focus.comp)} · {description(focus)} {rating(focus)}</div>}
 {tab===0&&<>
 <div className="pfTwo"><Box title="Last matches" link={link(2,"All matches")}>{fixtures(club.slice(0,4))}</Box>
 <div className="pfStack"><Box title="This season" link={link(2,"All seasons")}>{current.length?<>{groups(current,r=>r.comp).map(a=><div key={a[0]!.comp} className="pfSeason"><strong>{tx(a[0]!.comp)}</strong><Numbers values={nums(a)}/></div>)}<strong>{tx("Total")}</strong><Numbers values={nums(current)}/><small>{tx("Starts (substitute appearances)")}</small></>:empty}</Box>
 <Box title="How you are">{[["Body",tx(condition(s))+", "+Math.round(s.energy)+"%"],["Mood",tx(b.morale>=65?"Happy":b.morale<40?"Unhappy":"Normal")],["Training",s.academy?tx(s.academy.sessions[0]!)+", "+tx(s.academy.intensity):tx(trainingOf(s).plan)]].map(([n,v],i)=><button key={i} className="pfRow" onClick={()=>open(["Medical","Personal life","Training"][i]!)}>{tx(n!)} <strong>{v} ›</strong></button>)}</Box></div></div>
 <div className="pfThree">{[["National team",tx(status)+" · "+national.length+" "+tx("Matches")],["Awards and records",awards[0]?tx(awards[0].title):tx("What is close")],["My story",events[0]?.label]].map(([n,v],i)=><button className="pfNews" key={i} onClick={()=>go(i+3)}><b>{i===0?<Flag name={country}/>:i===1?"🏆":"☷"}</b><div><h3>{tx(n!)}</h3><small>{v}</small></div>›</button>)}</div>
 <div className="pfThree"><Box title="Best skills" link={link(1,"Skills")}>{bars(skills.slice(0,3))}<h3>{tx("To improve")}</h3>{bars(skills.filter(([k])=>keys.some(x=>x===k)).slice(-2).filter(x=>!skills.slice(0,3).includes(x)))}</Box><Pitch s={s}/>
 <Box title="About you">{fact("Foot",tx(b.foot))}{fact("Height",b.height+" cm · "+b.weight+" kg")}{fact("Type",tx(b.build))}{fact("Contract",c.signed+c.active.years)}{fact("Peak overall",peak)}{fact("Character",tx(b.character))}<button className="pfDownload" onClick={download}>{tx("Download player card")} ↓</button>{card&&<a href={card} download="FPS27.png"><img alt={tx("Download player card")} src={card} style={{width:"100%"}}/></a>}</Box></div></>}
 {tab===1&&<><div className="pfThree">{["With the ball","Head","Body"].map((k,i)=><Box key={k} title={k}>{bars(skills.filter(([n])=>(["strength","pace","stamina"].includes(n)?2:["positioning","composure","flair"].includes(n)?1:0)===i))}</Box>)}</div><div className="pfTwo"><Box title="Key"><p>{role} · {keys.map(k=>tx(k)).join(", ")}</p>{fact("Peak overall",peak)}<button onClick={()=>open("Training")}>{tx("Training")} ›</button></Box><Pitch s={s}/></div></>}
 {tab===2&&<>
 <div className="pfTools"><select aria-label={tx("Season")} value={year} onChange={e=>{choose(+e.target.value);limit(5);vs(0);view(0)}}><option value="0">{tx("All seasons")}</option>{seasonOptions()}</select><select aria-label={tx("Competition")} value={comp} onChange={e=>{pick(e.target.value);limit(5);view(0)}}><option value="">{tx("All competitions")}</option>{[...new Set(club.map(r=>r.comp))].map(k=><option key={k} value={k}>{tx(k)}</option>)}</select></div>
 <div className="pfBox"><Numbers values={nums(rows)}/>{rows.length>0&&<div className="pfHead"><small>{tx("Starts (substitute appearances)")} · {b.position==="GK"?tx("Saves")+" "+(t.saves??"–")+" · "+tx("Clean sheets")+" "+t.clean:["CB","LB","RB","DM"].includes(b.position)?tx("Tackles")+" "+(t.tackles??"–"):tx("Goals")+" + "+tx("Assists")+" "+(t.goals!+t.assists!)}</small>{Number.isFinite(delta)&&<strong>{tx("Form")} · {tx(delta>.2?"Improving":delta<-.2?"Declining":"Stable")}</strong>}</div>}
 {!!year&&years.length>1&&<><select aria-label={tx("Compare seasons")} value={compare} onChange={e=>vs(+e.target.value)}><option value="0">{tx("Compare seasons")}</option>{years.filter(y=>year!==y).map(y=><option key={y} value={y}>{season(y)}</option>)}</select>{!!compare&&<Numbers values={nums(selected(compare))}/>}</>}</div>
 {!!rows.length&&<Chart rows={rows} show={show}/>}
 <Box title="Season by season">{list.map(a=>{
 const r=a[0]!,k=r.year+"/"+r.club,team=r.club==null?undefined:clubFor(r.club),on=expanded.includes(k)
 return <div className={"pfSeason "+(year===r.year?"pfSelected":"")} key={k}><div className="pfEntry"><button aria-expanded={on} onClick={()=>toggle(on?expanded.filter(x=>x!==k):[...expanded,k])}>{season(r.year)} {on?"▾":"▸"}</button><div>{team?<Team35 id={team.id}/>:"–"} {a.some(x=>x.loan)&&tx("Loan")}<small>{team&&countryName(team.country)} {team&&(team.division?tx("Division")+" "+(a.find(x=>x.tier)?.tier??"–"):tx("Academy"))} {r.year===best&&"★ "+tx("Best season")}</small></div><Numbers values={nums(a)}/></div>
 {on&&groups(a,x=>x.comp).map(g=><div key={g[0]!.comp} className="pfEntry"><span/><strong>{tx(g[0]!.comp)}</strong><Numbers values={nums(g)}/></div>)}</div>
 })}{!list.length?empty:<><strong>{tx(comp||"Career")}</strong><Numbers values={nums(selected(0))}/><small>{tx("Starts (substitute appearances)")} · – {tx("Unknown")}</small></>}</Box>
 <Box title="Your matches">{fixtures(rows.slice(0,more))}{rows.length>more&&<button onClick={()=>limit(more+10)}>{tx("Show more")} ›</button>}</Box></>}
 {tab===3&&<><Box title={countryName(country)}><Flag name={country}/> {tx(status)}</Box><div className="pfTwo"><div className="pfStack"><Box title="National team">{["Senior","U21"].map(k=><div key={k}><strong>{tx(k)}</strong><Numbers values={nums(national.filter(r=>r.comp===k))}/></div>)}<small>{tx("Starts (substitute appearances)")}</small></Box><Box title="Last matches">{fixtures(national.slice(0,5))}</Box></div><div>{nation}</div></div></>}
 {tab===4&&<div className="pfTwo"><div className="pfStack"><Box title="Trophies and awards">{awards.length?awards.map((a,i)=>{
 const r=club.find(r=>r.day<=a.day&&yearOf(a.day)===r.year)
 return <div key={i} className="pfSeason"><strong>🏆 {tx(a.title)}</strong><small>{season(yearOf(a.day))} · {a.detail}</small>{r?.club&&a.detail.includes(clubFor(r.club)?.name??"???")&&<Team35 id={r.club}/>}</div>
 }):<p>{tx("No awards yet")}</p>}</Box>
 <Box title="What is close">{[["Player of the Month",standards.month],["Team of the Season",standards.team],["Player of the Season",standards.player],["World Player of the Year",standards.world]].map(([k,v])=>{
 const monthly=k==="Player of the Month",games=monthly?current.filter(r=>r.report&&month(r.day)===month(s.today)):league
 const count=s.reports.slice(0,s.games).filter(r=>!r.fixture?.cup).length
 const ready=monthly?games.length>=2&&(totals(games).minutes??0)>=120:games.length>0&&games.length>=count*.5&&(totals(games).minutes??0)>=count*36
 const outside=k==="World Player of the Year"&&(league[0]?.tier!==1||b.rating<16||b.fame<60||!national.some(x=>x.year===s.year&&x.comp==="Senior"))
 const gap=Number(v)-(totals(games).rating??0)
 return fact(String(k),tx(outside?"Far away this season":!ready?"More matches needed":gap<.25?"Very close":gap<.8?"Close":"Far away this season"))
 })}<small>{tx("League")} · {tx("Rating")}</small></Box></div>
 <div className="pfStack"><Box title="Records">{fact("Peak overall",peak)}{club.length?<>{fact("Rating",Math.max(...club.map(x=>x.rating??0)).toFixed(1))}{fact("Goals in a season",Math.max(...seasons.map(a=>totals(a).goals!)))}{fact("Assists in a season",Math.max(...seasons.map(a=>totals(a).assists!)))}{best&&fact("Best season",season(best))}{fact("Goals in a match",Math.max(...club.map(r=>r.goals)))}{fact("Matches",[50,100,250,500].filter(n=>n<=club.length).join(" · ")||club.length)}</>:empty}</Box><Box title="Your clubs">{groups(club,x=>x.club??"–").map(a=><div className="pfSeason" key={a[0]!.club??"–"}>{a[0]!.club?<Team35 id={a[0]!.club}/>:"–"}<Numbers values={nums(a)}/></div>)}{!club.length&&empty}</Box></div></div>}
 {tab===5&&<><div className="pfTwo"><Box title="Your career so far"><select value={filter} aria-label={tx("My story")} onChange={e=>kind(e.target.value)}>{["","Transfers","Awards","Injuries","National team","Matches"].map(k=><option key={k} value={k}>{tx(k||"All")}</option>)}</select>
 {events.filter(e=>!filter||e.group===filter).map((e,i)=><div className="pfMoment" key={i}><small>{e.approx?season(yearOf(e.day)):gameDay(e.day,true)}</small><b>{e.label}</b> {e.id!=null&&<Team35 id={e.id}/>}</div>)}{filter&&!events.some(e=>e.group===filter)&&<p>{tx("No events yet")}</p>}</Box>
 <div className="pfStack"><Box title="Reputation">{fact("Peak overall",peak)}{fact("Reputation",Math.round(b.fame))}{fact("Market value",money(marketValue(s)))}</Box><Box title="First and best matches">{fixtures(club.length?[...new Set([club.at(-1)!,[...club].sort((a,b)=>(b.rating??0)-(a.rating??0))[0]!])]:[])}</Box></div></div>
 <details open={s.retired||ageOf(s)>=30&&seasonOver(s)}><summary>{tx("Career review")}</summary>{legacy}</details></>}
 {tab===6&&health}
 {tab===7&&<><details><summary>{tx("Market value")} · {money(marketValue(s))}</summary>{data.length?[...data].reverse().map(p=>fact(month(p.day),money(p.value))):fact(gameDay(s.today),money(marketValue(s)))}</details>{contract}</>}
 </div>
}
