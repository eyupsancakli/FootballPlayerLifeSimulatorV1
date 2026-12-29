import {useEffect,useState,type ReactNode} from "react"
import {tx} from "./language.ts"

export function Final763({motion,children}:{motion:boolean;children:ReactNode}){
  const [intro,setIntro]=useState(()=>motion && typeof window!=="undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  useEffect(()=>{
    if(!intro)return
    const id=window.setTimeout(()=>setIntro(false),900)
    return ()=>window.clearTimeout(id)
  },[intro])
  return <div className="final763" data-intro={motion&&intro} data-motion={motion}
    onFocusCapture={()=>setIntro(false)} onClickCapture={()=>setIntro(false)}>
    {intro&&motion&&<button className="skip763" onClick={()=>setIntro(false)}>{tx("Skip")} ›</button>}
    {children}
  </div>
}
