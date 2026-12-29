import { build } from "vite";
import { readFile, rm } from "node:fs/promises";
import { closedBuild } from "./closed.mjs";
// Only main with explicit production access and a dedicated OAuth client may publish.
const { CF_PAGES, CF_PAGES_BRANCH, FPS_PRODUCTION_ACCESS, GOOGLE_CLIENT_ID_PRODUCTION } = process.env;
const publish = CF_PAGES === "1" && CF_PAGES_BRANCH === "main" &&
  FPS_PRODUCTION_ACCESS === "open" && /^\d+-[a-z0-9-]+\.apps\.googleusercontent\.com$/.test(GOOGLE_CLIENT_ID_PRODUCTION || "");
process.env.FPS_SITE_RELEASE = publish ? "public" : "private";
if (!publish && (CF_PAGES_BRANCH === "main" ||
  (CF_PAGES === "1" && CF_PAGES_BRANCH !== "test"))) {
  if (process.env.SITE_OUTPUT && process.env.SITE_OUTPUT !== "dist")
    throw Error("Closed builds require dist");
  await closedBuild();
} else {
  // Check the bytes that will actually ship, including the last player.
  const output = process.env.SITE_OUTPUT || "dist";
  // Ship real flags even on platforms without regional emoji support.
  const {execFileSync:installFlags}=await import("node:child_process")
  const {mkdtemp:tempFlags,mkdir:mkdirFlags,copyFile:copyFlag}=await import("node:fs/promises")
  const flagDir=await tempFlags("/tmp/fps-flags-")
  try {
    installFlags(process.execPath,[process.env.npm_execpath,"install","--ignore-scripts","--no-audit","--no-fund","flag-icons@7.2.3"],{cwd:flagDir,env:{PATH:process.env.PATH,HOME:flagDir},timeout:90000})
    const dest=output+"/flags/extra"
    await mkdirFlags(dest,{recursive:true})
    const src=flagDir+"/node_modules/flag-icons"
    const list=JSON.parse((await readFile("src/flags47.ts","utf8")).split("=")[1])
    for(const code of new Set(Object.values(list)))await copyFlag(src+"/flags/4x3/"+code+".svg",dest+"/"+code+".svg")
    await copyFlag(src+"/LICENSE",dest+"/LICENSE.txt")
    console.log("QA extra flag files",Object.keys(list).length)
  }finally{await rm(flagDir,{recursive:true,force:true})}
  const world = JSON.parse(await readFile(output + "/world_start.json", "utf8"));
  const players = world.players.split("\n");
  const clubs = new Set(world.clubs.map(([id]) => id));
  if (
    clubs.size !== 736 ||
    players.length !== 18400 ||
    players.some((row) => {
      const fields = row.split("|");
      return fields.length !== 7 || !clubs.has(Number(fields[5])) ||
        !/^[0-9a-z]{24}$/.test(fields[6]);
    })
  ) throw Error("Incomplete career database. Check the world export before deployment.");
  const temp = ".fps-static";
  try {
    await build({
      configFile: false,
      publicDir: false,
      ssr: { noExternal: ["@fpls/simulator"] },
      build: {
        ssr: "prerender.tsx",
        outDir: temp,
        rolldownOptions: { output: { entryFileNames: "render.mjs" } },
      },
    });
    if(publish || CF_PAGES_BRANCH==="test"){
      const {execFileSync:generate48}=await import("node:child_process")
      generate48("python3",["packs48.py"],{env:{PATH:process.env.PATH,HOME:process.env.HOME,ASDF_DATA_DIR:process.env.ASDF_DATA_DIR,ASDF_DIR:process.env.ASDF_DIR,PYTHONNOUSERSITE:"1"},stdio:"inherit",timeout:720000});
      const {rehearse,verifyPacks}=await import("./rehearse768.mjs")
      if(publish)await verifyPacks(output)
      else await rehearse(output,temp)
    }
    await import("./" + temp + "/render.mjs");
    const { preflight } = await import("./preflight.mjs");
    preflight(output, process.env.CF_PAGES_BRANCH === "test");
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}
if (CF_PAGES_BRANCH==="test") {
 const {execFileSync:generate48}=await import("node:child_process");
 generate48(process.execPath,["../../tests/priority76.mjs"],{stdio:"inherit",timeout:30000});
 for(const suite of ["choices767","results537","install1612"])
   generate48(process.execPath,["../../tests/"+suite+".mjs",...(suite==="install1612"?["dist"]:[])],{stdio:"inherit",timeout:60000});
 const {execFileSync}=await import("node:child_process");
 const {mkdtemp,copyFile}=await import("node:fs/promises");
 const dir=await mkdtemp("/tmp/fps-check-");
 try{
 const env={PATH:process.env.PATH,HOME:dir,TMPDIR:dir};
 execFileSync(process.execPath,[process.env.npm_execpath,"install","--ignore-scripts","--no-audit","--no-fund","--fetch-retries=1","puppeteer-core@24.12.1","@sparticuz/chromium@137.0.1"],{cwd:dir,env,stdio:"inherit",timeout:90000});
 await copyFile("../../tests/ui537.mjs",dir+"/check.mjs");
 execFileSync(process.execPath,[dir+"/check.mjs","dist"],{env,stdio:"inherit",timeout:240000});
 }finally{await rm(dir,{recursive:true,force:true})}
}
