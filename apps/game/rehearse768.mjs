import {cp,mkdtemp,readFile,rm} from "node:fs/promises"
import {execFileSync} from "node:child_process"
import {createHash} from "node:crypto"
import assert from "node:assert/strict"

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
    for(const lang of ["tr","de","ar"]){
      const path="/inbox48-"+lang+".json"
      const data=await readFile(output+path)
      const dict=JSON.parse(data)
      assert.equal(Object.keys(dict).length,5614)
      assert.ok(Object.values(dict).every(v=>typeof v==="string"&&v.trim()))
      assert.ok(data.equals(await readFile(dir+path)))
      const digest=createHash("sha256").update(data).digest("hex")
      console.log("QA768 dictionary",lang,digest)
    }
    console.log("QA768 isolated public rehearsal and flag files passed")
  }finally{await rm(dir,{recursive:true,force:true})}
}
