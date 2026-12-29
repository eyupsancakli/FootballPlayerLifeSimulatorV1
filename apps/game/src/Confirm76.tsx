import {useLayoutEffect,useRef,type ReactNode} from "react"
import {tx} from "./language.ts"

// Use the browser top layer even inside the scrollable Save centre.
export function Confirm76({message,action,children,cancel,accept,busy}:{
  message:string; action:string; children?:ReactNode
  cancel:()=>void; accept:()=>void; busy:boolean
}){
  const ref=useRef<HTMLDialogElement>(null)
  const submitted=useRef(false)
  useLayoutEffect(()=>{
    const dialog=ref.current!
    const trigger=document.activeElement
    dialog.showModal()
    dialog.querySelector("button")?.focus({preventScroll:true})
    return ()=>{
      dialog.close()
      if(trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({preventScroll:true})
    }
  },[])
  return <dialog className="confirm76" aria-label={tx(message)} ref={ref}
    onCancel={e=>{e.preventDefault();cancel()}}>
    <p>{tx(message)}</p>{children}
    <button type="button" onClick={cancel}>{tx("Cancel")}</button>
    <button type="button" disabled={busy} onClick={()=>{
      if(submitted.current||busy)return
      submitted.current=true
      accept()
    }}>{tx(action)}</button>
  </dialog>
}
