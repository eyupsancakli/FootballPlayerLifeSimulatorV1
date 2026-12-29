import {useEffect,useRef,useState} from "react"
import {type Slot} from "@fpls/simulator"
import {disabled765,touch765,visit765} from "./visits765.ts"
import {tx,localeTag,gameDay} from "./language.ts"
import {ux} from "./ux.ts"
import "./welcome765.css"

export function useVisit765(key:string,active:boolean){
  const [recap,setRecap]=useState<{key:string;days:number}>()
  const [off,update]=useState(()=>disabled765(key))
  useEffect(()=>{
    update(disabled765(key))
    setRecap(undefined)
    if(!active)return
    let disposed=false,visible=false
    const visit=()=>{
      if(disposed||document.hidden||visible)return
      visible=true
      const days=visit765(key)
      setRecap(days?{key,days}:undefined)
    }
    function check(){
      if(document.hidden){
        if(visible)touch765(key)
        visible=false
      }else if(navigator.locks){
        void navigator.locks.request(key,visit).catch(visit)
      }else visit()
    }
    function sync(e:StorageEvent){
      if(e.key!==key+".off")return
      update(disabled765(key))
      if(disabled765(key))setRecap(undefined)
    }
    check()
    const timer=setInterval(()=>{if(visible&&!document.hidden)touch765(key)},60000)
    document.addEventListener("visibilitychange",check)
    window.addEventListener("storage",sync)
    return ()=>{
      disposed=true
      if(visible)touch765(key)
      clearInterval(timer)
      document.removeEventListener("visibilitychange",check)
      window.removeEventListener("storage",sync)
    }
  },[key,active])
  function toggle(value:boolean){
    try{
      if(value)localStorage.setItem(key+".off","1")
      else localStorage.removeItem(key+".off")
      update(value)
    }catch{}
  }
  return {days:active&&recap?.key===key&&!off?recap.days:0,off,toggle,close:()=>setRecap(undefined)}
}

type Props={rows:ReturnType<typeof import("./visits765.ts").events765>;s:Slot;days:number;waiting:string[];resume:()=>void;menu:()=>void;disable:()=>void;motion:boolean}
export function Welcome765({rows,s,days,waiting,resume,menu,disable,motion}:Props){
  const heading=useRef<HTMLHeadingElement>(null)
  const [hide,setHide]=useState(false)
  useEffect(()=>{
    window.scrollTo(0,0)
    heading.current?.focus({preventScroll:true})
  },[])
  function leave(action:()=>void){
    if(hide)disable()
    action()
  }
  return <main className="welcome765" data-motion={motion} aria-labelledby="back765">
    <div>
      <small>{tx("Last visit")} · {new Intl.RelativeTimeFormat(localeTag()).format(-days,"day")}</small>
      <h1 id="back765" ref={heading} tabIndex={-1}>{ux("welcome")}, <bdi>{s.playerName}</bdi></h1>
      {rows.length>0&&<ol>{rows.map((event,i)=><li key={i}>
        <span>{event.year?event.year+"/"+String(event.year+1).slice(-2):gameDay(event.day)}</span>
        <bdi>{event.label}</bdi>
      </li>)}</ol>}
      {waiting.length>0&&<aside><strong>{tx("Waiting for you")}</strong>
        {waiting.map((line,i)=><div key={i}>{line}</div>)}
      </aside>}
      <button className="continue765" onClick={()=>leave(resume)}>{tx("Continue career")} <span>{gameDay(s.today,true)} ›</span></button>
      <div className="controls765"><label><input type="checkbox" checked={hide} onChange={e=>setHide(e.target.checked)}/>{tx("Do not show again")}</label>
      <button onClick={()=>leave(menu)}>{tx("Main menu")}</button></div>
    </div>
  </main>
}
