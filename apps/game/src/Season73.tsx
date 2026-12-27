import {useEffect,useState,useRef} from 'react'
import {type Slot,clubFor} from '@fpls/simulator'
import {period,progressKey,readProgress} from './progress73.ts'
import {tx,localeTag} from './language.ts'
import {displayDay} from './calendar.ts'
import {ux} from './ux.ts'
import './season73.css'

function Card({s,apps,goals,assists,unlocks}:{s:Slot;apps:number;goals:number;assists:number;unlocks:boolean[]}){
 const ref=useRef<HTMLCanvasElement>(null)
 const [match,pick]=useState(false),[style,paint]=useState(0),[message,say]=useState("")
 const r=match?s.reports[0]:undefined
 const accent=['#bafa3f','#69d9ff','#ffcd59','#e2a1ff'][style]!
 const lines=r?[displayDay(r.day,true),r.home+' – '+r.away,tx('Goals')+'  '+r.goals+'     '+tx('Assists')+'  '+r.assists+'     '+tx('Rating')+'  '+(r.rating?r.rating.toFixed(1):'—')]:
 [tx('Career')+'   /   '+s.year,tx("Matches")+" · "+apps,tx('Goals')+'  '+goals+'     '+tx('Assists')+'  '+assists]
 const opponent=r?.fixture?clubFor(r.fixture.rival)?.name:undefined
 const team=r?.clubId?clubFor(r.clubId)?.name:undefined
 const title=r?(opponent?(team||tx('Your club'))+' vs '+opponent:tx('Match report')):clubFor(s.career!.active.id)?.name||tx('Career')
 const caption=['FPS 27',title,...lines,'footballplayersimulator.com'].join(' · ')
 useEffect(()=>{
 const ctx=ref.current?.getContext('2d');if(!ctx)return
 const g=ctx.createLinearGradient(0,0,1080,540);g.addColorStop(0,'#091622');g.addColorStop(1,'#174057')
 ctx.fillStyle=g;ctx.fillRect(0,0,1080,540)
 ctx.strokeStyle='#ffffff21';ctx.lineWidth=6;ctx.strokeRect(730,65,430,410)
 ctx.beginPath();ctx.arc(944,270,99,0,Math.PI*2);ctx.stroke();ctx.fillStyle=accent;ctx.fillRect(0,0,12,540)
 function line(text:string,y:number,size:number,color='#fff'){ctx!.fillStyle=color;ctx!.font='bold '+size+'px sans-serif';ctx!.fillText(text,58,y,958)}
 line('FPS 27    /    '+lines[0],76,32,accent);line(title,160,52);line(lines[1]!,298,110,accent);line(lines[2]!,385,38)
 line('footballplayersimulator.com',485,29,'#c9dce6')
 },[caption,accent])
 async function send(native:boolean){
 try{
 const blob=await new Promise<Blob|null>(resolve=>ref.current!.toBlob(resolve,'image/png'))
 if(!blob)throw Error()
 const file=new File([blob],r?'FPS27-match.png':'FPS27-career.png',{type:'image/png'})
 if(native&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});say('');return}
 if(native){await navigator.clipboard.writeText(caption);say(ux("copied"));return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }catch(e){if((e as Error).name!=='AbortError')say(ux('retryShare'))}
 }
 return <div className="card73">
 <div className="bar73"><button aria-pressed={!match} onClick={()=>{pick(false);say("")}}>{tx("Career")}</button>
 <button disabled={!s.reports.length} aria-pressed={match} onClick={()=>{pick(true);say("")}}>{tx("Last match")}</button></div>
 <canvas dir="ltr" width="1080" height="540" ref={ref} role="img" aria-label={caption}/>
 <div className="bar73">{['Lime','Ice','Gold','Violet'].map((x,i)=><button key={x} disabled={!unlocks[i]} aria-pressed={style===i} onClick={()=>paint(i)}>{!unlocks[i]?'🔒 ':''}{x}</button>)}</div>
 <p>{ux('safeShare')}</p>
 <div className="bar73"><button onClick={()=>void send(false)}>{ux("png")}</button><button onClick={()=>void send(true)}>{ux("share")}</button><span role="status">{message}</span></div>
 </div>
}
export function Season73({s,owner,needs,open}:{s:Slot;owner:string;needs:number;open:(x:string)=>void}){
 const key=progressKey(owner,s)
 const [now,tick]=useState(Date.now),[welcome,dismiss]=useState(()=>{const last=readProgress(key).last;return !!last&&Date.now()-last>=1800000})
 const [expanded,expand]=useState(false)
 useEffect(()=>{
 function visit(){try{localStorage.setItem(key,JSON.stringify({...readProgress(key),last:Date.now()}))}catch{}}
 visit()
 const timer=setInterval(()=>{tick(Date.now());if(!document.hidden)visit()},60000)
 function visible(){
   if(document.hidden){visit();return}
   const last=readProgress(key).last
   if(last&&Date.now()-last>=1800000)dismiss(true)
   tick(Date.now());visit()
 }
 document.addEventListener('visibilitychange',visible)
 return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',visible);visit()}
 },[key])
 const p=readProgress(key),periodNow=period(now),daily=p.day===periodNow.day,weekly=p.week===periodNow.week?p.total:0
 const apps=s.reports.filter(r=>r.detail?r.detail.off>r.detail.on:r.rating>0).length
 const goals=s.reports.reduce((n,r)=>n+r.goals,0),assists=s.reports.reduce((n,r)=>n+r.assists,0)
 const streak=daily||p.day===periodNow.day-1?p.streak:0
 const unlocks=[true,p.blue,p.gold,apps>=25]
 const r=s.reports[0]
 return <section className="season73">
 {welcome&&<div className="bar73"><b>{ux("welcome")}</b>{r&&<span>{tx('Last match')} · {displayDay(r.day)} · {r.home}–{r.away}</span>}
 <button onClick={()=>open(needs?'Inbox':'Fixtures')}>{needs?tx('Inbox')+' · '+needs:tx('Fixtures')} ›</button><button onClick={()=>dismiss(false)}>{tx('Done')}</button></div>}
 <details onToggle={e=>expand(e.currentTarget.open)}><summary>{ux("quests")} · {Number(daily)+Number(weekly>=3)}/2　 {ux("cards")} ›</summary>
 {expanded&&<>
 <div className="grid73">
 {([[ux('day'),Number(daily),1,'Ice'],[ux('weekly'),weekly,3,'Gold'],[tx('Matches'),apps,25,'Violet']] as const).map(([label,n,max,color])=><div key={color}><b>{label}</b><progress aria-label={label} value={Math.min(n,max)} max={max}/>{Math.min(n,max)} / {max} · {color} {n>=max?'✓':''}</div>)}
 </div>
 <p>{ux("reset")} · {ux("streak")} {streak}</p>
 <div className="bar73">{[1,10,25,50,100,250,500].map(n=><span className="badge73" key={n} data-earned={n<=apps}>{n<=apps?'✓ ':''}{tx("Matches")} · {n}</span>)}</div>
 <p>{tx("Goals")} · {goals.toLocaleString(localeTag())}　{tx("Assists")} · {assists}　{tx("Matches")} · {apps}</p>
 <Card s={s} apps={apps} goals={goals} assists={assists} unlocks={unlocks}/>
 <button onClick={()=>open("Player board")}>{ux('rank')} ›</button>
 </>}
 </details></section>
}
