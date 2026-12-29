import manual from "../manual48.json"
type Dictionary = Record<string,string>
const packs=new Map<string,(text:string)=>string|undefined>()
const jobs=new Map<string,Promise<void>>()
export const bundled48=(language:string)=>language==="tr"
// German and Arabic use the hand-written lines, then the browser's own translator
// or English, like Spanish and French. The generated sentences were too often wrong.
const hand=(index:number)=>compile48(Object.fromEntries(Object.entries(manual as Record<string,string[]>).map(([k,row])=>[k,row[index]!])))
const written:Record<string,(text:string)=>string|undefined>={de:hand(1),ar:hand(2)}
// "Paint it it it": a word three times in a row is a failed translation.
export const broken48=(text:string)=>/(?:^|[^\p{L}])(\p{L}{2,})(?:[\s,]+\1){2}(?!\p{L})/iu.test(text)
export function lookup48(lang:string,text:string){
  const value=(written[lang]??packs.get(lang))?.(text)
  return value&&(!broken48(value)||broken48(text))?value:undefined
}
export function compile48(data:Dictionary){
  const templates=Object.entries(data).filter(([k])=>k.includes("{")).map(([k,value])=>{
    const pieces=k.split(/\{\w+\}/)
    const source=pieces.map(p=>p.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("(.{1,100}?)")
    return {match:new RegExp("^"+source+"$","u"),value}
  })
  return (key:string)=>{
    if(Object.hasOwn(data,key))return data[key]
    for(const entry of templates){
      const parts=entry.match.exec(key)
      if(parts){
        let n=1
        return entry.value.replace(/\{\w+\}/g,()=>parts[n++]??"")
      }
    }
    return undefined
  }
}
export function load48(lang:string){
  if(!bundled48(lang)||packs.has(lang))return Promise.resolve()
  const old=jobs.get(lang)
  if(old)return old
  const job=(async()=>{
    for(let i=0;;i++){
      try{
        const r=await fetch("/inbox48-"+lang+".json",{signal:AbortSignal.timeout?.(9000),cache:i?"reload":"default"})
        if(!r.ok)throw Error("Missing pack")
        const data=await r.json()
        if(!data||Object.keys(data).length<5000||Object.values(data).some(v=>typeof v!=="string"))throw Error("Invalid pack")
        packs.set(lang,compile48(data))
        return
      }catch(e){if(i)throw e}
    }
  })().finally(()=>jobs.delete(lang))
  jobs.set(lang,job)
  return job
}
