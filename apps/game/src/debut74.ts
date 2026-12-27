import type {Slot} from '@fpls/simulator'
type Game=Slot["reports"][number]
export const minutes74=(r:Game)=>r.detail?Math.max(0,r.detail.off-r.detail.on):r.rating>0?1:0
export function angle74(r:Game,history:Game[]){
 if(!minutes74(r))return "bench74"
 if(r.goals>1)return "many74"
 if(r.goals)return "goal74"
 if(r.assists)return "assist74"
 if(!history.some(p=>p.day<r.day&&minutes74(p)))return "first74"
 return r.detail?"played74":"report"
}
export function key74(owner:string,s:Slot){return "fps74."+owner+"."+s.id+"."+s.seed}
export function read74(key:string){
 try{return localStorage.getItem(key)??""}catch{return ""}
}
export function write74(key:string,value:string){
 try{localStorage.setItem(key,value)}catch{}
}
