import {tx} from "./language.ts"

export function timePoints(n:number){
  return tx(n===1?"{n} time point":"{n} time points").replace("{n}",String(n))
}

export function celebration(event:{type:string;team:string;player:string},own:string,live:boolean){
  if (!live || event.type!=="goal") return
  if (event.team!==own) return {title:"Opponent goal",ms:1800,quiet:true}
  return event.player==="you"
    ? {title:"Your goal",ms:2600,quiet:false}
    : {title:"Team goal",ms:1800,quiet:false}
}
