import {cp,mkdtemp,readFile,rm} from "node:fs/promises"
import {execFileSync} from "node:child_process"
import {createHash} from "node:crypto"
import assert from "node:assert/strict"

// Exact UTF-8 output of the first 17.6.8 TEST rehearsal, commit 393ba9a.
// A wording or generator change requires reviewing and updating these fixtures.
const pins={
  tr:"bfd83d5cfe03cc711ea5cfd0280d8311401202994ff436e66fee645697f23e87",
  de:"38811f882d937fdc4fa3aa6efcb869b0c517bb8ad473c39fdeca26a6e6102c62",
  ar:"4a06c627c4d1f9f0e8538dc394caf7987cb4f62a6f429d87b6208fc90d8caa12"
}

export async function verifyPacks(output,copy){
  const manual=JSON.parse(await readFile("manual48.json","utf8"))
  for(const [index,lang] of ["tr","de","ar"].entries()){
    const path="/inbox48-"+lang+".json"
    const data=await readFile(output+path)
    const dict=JSON.parse(data)
    assert.equal(Object.keys(dict).length,5614)
    assert.ok(Object.values(dict).every(v=>typeof v==="string"&&v.trim()))
    for(const [key,row] of Object.entries(manual))assert.equal(dict[key],row[index],lang+" override "+key)
    if(copy)assert.ok(data.equals(await readFile(copy+path)))
    const digest=createHash("sha256").update(data).digest("hex")
    console.log("QA768 dictionary",lang,digest)
    assert.equal(digest,pins[lang],lang+" dictionary changed")
  }
}

// Run the public prerender on a separate copy. No OAuth, account or deploy credentials.
export async function rehearse(output,temp){
  const dir=await mkdtemp("/tmp/fps-public-check-")
  try{
    await cp(output,dir,{recursive:true})
    const env={SITE_OUTPUT:dir,CF_PAGES_BRANCH:"local-rehearsal",FPS_PUBLIC_INDEXING:"enabled",PATH:process.env.PATH}
    const run=args=>execFileSync(process.execPath,args,{env,stdio:"inherit",timeout:60000})
    run([temp+"/render.mjs"])
    run(["--input-type=module","-e",'import {preflight} from "./preflight.mjs";preflight(process.env.SITE_OUTPUT,false)'])
    for(const code of ["fk","hk","mo"])assert.match(await readFile(dir+"/flags/extra/"+code+".svg","utf8"),/<svg/)
    await verifyPacks(output,dir)
    console.log("QA768 isolated public rehearsal and flag files passed")
  }finally{await rm(dir,{recursive:true,force:true})}
}
