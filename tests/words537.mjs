import {readFileSync,readdirSync} from "node:fs"
import {messages,turkish} from "../apps/game/src/messages.ts"
import {corrections75} from "../apps/game/src/corrections75.ts"
import {profileText} from "../apps/game/src/profileText.ts"
import {interfaceText} from "../apps/game/src/interfaceText.ts"
const dir=new URL('../apps/game/src/',import.meta.url)
const labels=new Map()
for(const file of readdirSync(dir).filter(x=>x.endsWith('.tsx'))){
 const source=readFileSync(new URL(file,dir),'utf8')
 for(const [,key] of source.matchAll(/\btx\(\s*["']([^"'\n]+)["']\s*\)/g))labels.set(key,file)
}
for(const [lang,i] of [['tr',7],['de',3],['ar',4]]){
 const missing=[]
 for(const [key,file] of labels){
 const v=(corrections75.get(key)??profileText.get(key)??interfaceText.get(key))?.[i]??(lang==='tr'?turkish[key]:messages[key]?.[i-1])
 if(!v||v===key)missing.push([file,key])
 }
 console.log(lang,labels.size,missing.length,JSON.stringify(missing))
}
