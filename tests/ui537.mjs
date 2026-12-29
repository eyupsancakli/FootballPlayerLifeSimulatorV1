// Run after building from apps/game with node ../../tests/mobile75.mjs dist. Isolated runner uses puppeteer-core@24.12.1 and @sparticuz/chromium@137.0.1.
import {createServer} from 'node:http'
import {resolve,sep,extname} from 'node:path'
import {readFile} from 'node:fs/promises'
import chromium from '@sparticuz/chromium'
import puppeteer from 'puppeteer-core'
const {buildNumber}=await import(resolve('src/release.ts'))
const root=resolve(process.argv[2]||'dist')
let disconnected=false
const faults=new Set(['/identity33.js','/engineText33.json','/clubs33.json'])
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname
 if(disconnected)return req.socket.destroy()
 if(faults.delete(path))return path==='/clubs33.json'?res.writeHead(200).end('{}'):res.writeHead(503).end('test fault')
 res.setHeader('Content-Security-Policy',"default-src 'self' blob: data:; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; connect-src 'self'; worker-src 'self' blob:")
 if(path==='/api/career'&&req.url.includes('op=board')){
   res.setHeader('Content-Type','application/json')
   return res.end(JSON.stringify({week:1,rows:[{season:2026,score:120,ties:2,place:1,nickname:'LongNickname1234',goals:120,matches:440,seasons:12}]}))
 }
 const file=resolve(root,'.'+(path==='/play'?'/play.html':path.endsWith('/')?path+'index.html':path))
 if(!file.startsWith(root+sep)||path.startsWith('/api/'))return res.writeHead(404).end()
 try{const b=await readFile(file);res.setHeader("Content-Type",({'.svg':'image/svg+xml','.js':'text/javascript','.css':'text/css','.html':'text/html','.json':'application/json','.wasm':'application/wasm'})[extname(file)]||'application/octet-stream');res.end(b)}catch{res.writeHead(404).end()}
})
await new Promise(r=>server.listen(0,"127.0.0.1",r))
const host="http://localhost:"+server.address().port
const browser=await puppeteer.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:true})
let failures=0, checks=0
try{
 const page=await browser.newPage()
 page.setDefaultTimeout(4800)
 page.on('pageerror',e=>{failures++;console.log('QA JS',e.message.slice(0,120))})
 for (const lang of ['es','fr','de','ar','it','pt','tr','en']){
 try{
 const inspect=async name=>{
 await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})
 const data=await page.evaluate(([lang,name])=>{
 const d=document.documentElement
 const issues=[]
 if(d.scrollWidth>innerWidth+1)issues.push("overflow "+d.scrollWidth)
 if(d.lang!==lang||d.dir!==(lang==='ar'?'rtl':'ltr'))issues.push('locale '+d.lang+d.dir)
 for(const el of document.querySelectorAll('.routes72 button,.menu button,.pitchTop .pitchPlay,.guestChoice button,.creatorTop button')){
 if(!el.offsetWidth)continue
 if(el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2||el.offsetHeight<44)issues.push(el.innerText.slice(0,20)+' '+el.offsetWidth+'x'+el.offsetHeight)
 }
 return issues},[lang,name])
 checks++
 if(data.length){console.log('QA layout',lang,name,data.join(';'));failures++}
 }
 // Check the actual rendered label and its nearest opaque surface.
 const contrast76=async (name,selector)=>{
  const result=await page.evaluate(selector=>{
    const d=document.documentElement
    const saved=[d.dataset.theme,d.dataset.contrast,d.classList.contains('highContrast'),d.dataset.large]
    const rows=[]
    const lum=c=>c.match(/[\d.]+/g).slice(0,3).reduce((a,v,i)=>{
      const x=Number(v)/255
      return a+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
    },0)
    const elements=[...document.querySelectorAll(selector)].filter(el=>el.offsetWidth && el.innerText.trim())
    for(const theme of ['dark','light'])for(const contrast of ['normal','high']){
      Object.assign(d.dataset,{theme,contrast})
      d.classList.toggle('highContrast',contrast==='high')
      const scores=[]
      for(const el of elements){
        let bg
        for(let n=el;n;n=n.parentElement){
          const style=getComputedStyle(n)
          if(style.backgroundColor.startsWith('rgb(')){bg=style.backgroundColor;break}
        }
        if(!bg)continue
        const color=getComputedStyle(el).color
        const r=(lum(color)+.05)/(lum(bg)+.05)
        scores.push([Math.max(r,1/r),el.innerText.trim().slice(0,22),color,bg])
      }
      scores.sort((a,b)=>a[0]-b[0])
      rows.push([theme,contrast,scores.length,scores[0],scores.filter(x=>x[0]<4.5).slice(0,6)])
    }
    const nodes=[...document.querySelectorAll('button,h1,h2,h3,b,span,p,small,label,summary,strong,li')].filter(el=>el.offsetWidth && el.innerText.trim())
    const sizes=()=>nodes.map(el=>parseFloat(getComputedStyle(el).fontSize))
    d.dataset.large='false'
    const normal=sizes()
    d.dataset.large='true'
    const reduced=sizes().flatMap((v,i)=>v<normal[i]?[nodes[i].innerText.slice(0,20)]:[])
    d.dataset.theme=saved[0];d.dataset.contrast=saved[1];d.classList.toggle('highContrast',saved[2]);d.dataset.large=saved[3]
    return {rows,reduced,count:nodes.length}
  },selector)
  console.log('QA76 contrast',name,JSON.stringify(result))
  if(result.rows.some(r=>!r[2]||r[4].length)||result.reduced.length)throw Error('Readability '+name)
 }
 const size=width=>page.setViewport({width,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1})
 await size(390)
 await page.goto(host+(lang==='en'?'/':'/'+lang+'/'))
 await page.waitForSelector('.pitchReplay');await page.waitForFunction(l=>localStorage.getItem('xi.language')===l,{},lang)
 await inspect('home')
 if(lang==='ar'||lang==='en'){
   for(const [width,height] of [[360,740],[390,844],[500,800],[760,400],[761,400],[1280,720],[1920,1080]]){
     await page.setViewport({width,height,isMobile:width<1000,hasTouch:width<1000})
     for(const theme of ['dark','light'])for(const contrast of ['normal','high'])for(const large of ['true','false']){
       await page.evaluate(opts=>{
         const d=document.documentElement
         Object.assign(d.dataset,opts)
         d.classList.toggle('highContrast',opts.contrast==='high')
       },{theme,contrast,large})
       await inspect(['home',width,theme,contrast,large].join('-'))
     }
   }
   await page.evaluate(()=>{const d=document.documentElement;Object.assign(d.dataset,{theme:'dark',contrast:'normal',large:'false'});d.classList.remove('highContrast')})
   console.log('QA768 home matrix',lang,56)
 }
 await size(320);await inspect('smallHome');await size(390)
 await page.goto(host+'/play')
 await page.waitForSelector('.guestChoice button')
 await inspect('guest')
 await page.$eval('.guestChoice button:enabled',el=>el.click())
 await page.waitForSelector('#start .menu button')
 await page.waitForFunction(build=>document.querySelector('#start footer')?.textContent.includes(build),{},buildNumber)
 console.log('QA768 version',lang,buildNumber)
 if(faults.size)throw Error('not exercised '+[...faults])
 if(lang==='es')console.log('QA recovered script, dictionary and invalid clubs')
 await inspect('menu')
 await page.click('#start .menu button:nth-last-child(2)')
 await page.waitForSelector('.rank73 li')
 await inspect('ranks')
 await page.select('.rank73 select','2026')
 await page.waitForSelector('.rank73 li')
 await inspect('seasonRanks')
 await page.click('.archive15')
 await page.waitForSelector('.rank73 li button')
 await inspect('leaders')
 await page.click('.rank73 li button')
 await page.waitForSelector('.rank73 select')
 if(await page.$eval('.rank73 select',s=>s.value)!=='2026')throw Error('wrong season')
 await page.click('.fpsBoard header button')
 await page.waitForSelector('#start .menu button')
 await page.click('#start .menu button')
 await page.waitForSelector('.welcome74 .begin74')
 for(const w of [390,320,430,768,1280]){await size(w);await inspect('welcome'+w)}
 await size(390);await page.click('.welcome74 footer button:last-child')
 await page.waitForSelector('.routes72 button')
 await inspect('custom');await page.waitForFunction(()=>!document.querySelector('.creator').inert)
 await page.click('.routes72 button');await page.waitForSelector('.routes72 button[aria-pressed=true]:first-child')
 for(const w of [390,320,430,768]){await size(w);await inspect('quick'+w)}
 if(lang==='en'){
  await size(390)
  await page.click('.nationality34 button')
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('.nationality34 button')).some(b=>b.innerText.trim()==='Ireland'))
  const flags=await page.evaluate(async()=>{
    const img=[...document.querySelectorAll(".nationality34 section button img.vFlag")]
    const broken=[]
    await Promise.all(img.map(async el=>{el.loading="eager";try{await el.decode()}catch{broken.push(el.src.split("/").pop())}}))
    return [img.length,broken]
  })
  console.log("QA 47 decoded flags",JSON.stringify(flags))
  if(flags[0]<246||flags[1].length)throw Error('flag coverage '+JSON.stringify(flags))
  await page.evaluate(()=>Array.from(document.querySelectorAll('.nationality34 button')).find(b=>b.innerText.trim()==='Ireland').click())
  await page.click('.creatorTop button:last-child')
  await page.waitForSelector('.leave47')
  for(const w of [360,500,1280,1920]){
   await size(w);await inspect('exit'+w)
   const ok=await page.$eval('.leave47',el=>{
     const r=el.getBoundingClientRect()
     return Math.abs(r.y+r.height/2-innerHeight/2)<4&&Math.abs(r.x+r.width/2-innerWidth/2)<4&&[...el.querySelectorAll('button')].every(b=>b.offsetHeight>=44)
   })
   if(!ok)throw Error('exit warning geometry '+w)
  }
  await page.click('.leave47 button')
  await size(390)
  console.log("QA 47 exit centered and cancel passed")
  await page.click('.creator button[type=submit]')
  await page.waitForSelector('.offerGrid button[aria-pressed]')
  if(!await page.$('.offerGrid button[aria-pressed=true]'))await page.click('.offerGrid button[aria-pressed]')
  await page.click('.offerGrid button[aria-pressed=true]')
  await page.waitForSelector('.signature .primary')
  const started=Date.now()
  await page.click('.signature .primary')
  await page.waitForSelector('.season73 summary',{timeout:45000})
  console.log('QA career ready ms',Date.now()-started)
  await page.waitForSelector('.matches47 .fixture35 .club35')
  const visible763=async match=>{
    await size(390)
    const snapshot=await page.evaluate(async match=>{
      window.scrollTo({top:0,behavior:"instant"})
      await document.fonts.ready
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      const selectors=['.vTeams strong:last-child','.go31',...(match?['.actions763 button:first-child','.actions763 button:last-child']:['.debut763'])]
      return selectors.map(sel=>{
        const el=document.querySelector(sel)
        if(!el)return [sel,-1,-1]
        const rect=el.getBoundingClientRect()
        return [sel,Math.round(rect.top),Math.round(rect.bottom)]
      })
    },match)
    console.log("QA763 fold",JSON.stringify(snapshot))
    if(snapshot.some(([sel,top,bottom])=>top<0||bottom<=top||(sel!=='.debut763'&&bottom>844)))throw Error('390 fold '+JSON.stringify(snapshot))
  }
  await visible763(false)
  for(const w of [390,1280,1920]){
    await size(w)
    await page.evaluate(async()=>{
      await document.fonts.ready
      const root=document.documentElement
      const els=[...document.querySelectorAll('#hero3 h1 button,.club35,.passport35 small')]
      const sizes=()=>els.map(e=>parseFloat(getComputedStyle(e).fontSize))
      root.dataset.large='false'
      const normal=sizes()
      root.dataset.large='true'
      if(sizes().some((v,i)=>v<normal[i]))throw Error("Large reduced a name")
      root.dataset.large='false'
    })
  }
  for(const w of [360,390,500,760,761,1280,1920])for(const theme of ['dark','light']){
   await size(w)
   await page.evaluate(t=>{document.documentElement.dataset.theme=t},theme)
   await inspect('match rows '+w+theme)
   const result=await page.evaluate(()=>{
    const box=document.querySelector('.matches47'),grid=box.parentElement
    const names=[...box.querySelectorAll('.fixture35 .club35')]
    return [box.clientWidth,grid.clientWidth,Math.min(...names.map(n=>n.parentElement.clientWidth)),names.some(n=>n.offsetHeight>110||n.scrollWidth>n.clientWidth+3)]
   })
   console.log("QA 47 matches",w,theme,...result)
   if(result[2]<100||result[3]||(w>=1280&&result[0]<result[1]*.55))throw Error('club wrapping '+w+' '+result)
  }
  await page.evaluate(()=>{document.documentElement.dataset.theme='dark'})
  await size(390)
  await page.waitForSelector('.guide74')
  await contrast76('Career','#hero3 h1 button,#hero3 .metrics small,#hero3 .passport35 small')
 // Two real browser contexts sharing the same guest device store.
 const sibling=await browser.newPage()
 const resume48=async()=>{
   await sibling.waitForSelector('.guestChoice button:enabled,#start .lobby72:not([inert]) .save72 .play72',{timeout:14000})
   if(await sibling.$('.guestChoice button'))await sibling.$eval('.guestChoice button:enabled',el=>el.click())
   await sibling.waitForSelector('#start .lobby72:not([inert]) .save72 .play72',{visible:true,timeout:14000})
   await sibling.$eval('#start .save72 .play72',el=>el.click())
   await sibling.waitForSelector('.guide74 .focus74 button[aria-pressed=false]:enabled',{timeout:12000})
 }
 await sibling.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1})
 await sibling.goto(host+'/play')
 await resume48()
 const before48=await sibling.$eval('.guide74 .focus74 button[aria-pressed=true]',e=>e.textContent).catch(()=>null)
  await sibling.$eval('.guide74 .focus74 button[aria-pressed=false]',el=>el.click())
  await sibling.waitForFunction(old=>{const el=document.querySelector('.guide74 .focus74 button[aria-pressed=true]');return el&&!el.disabled&&el.textContent!==old},{timeout:10000},before48)
  const expected48=await sibling.$eval('.guide74 .focus74 button[aria-pressed=true]',e=>e.textContent)
  await page.bringToFront()
  await page.$eval('.guide74 .focus74 button[aria-pressed=false]',el=>el.click())
  await page.waitForFunction(()=>document.body.innerText.includes('Load the newest'),{timeout:10000})
  await sibling.close()
  await Promise.all([page.waitForNavigation(),page.evaluate(()=>Array.from(document.querySelectorAll('button')).find(b=>b.textContent.includes('Load the newest')).click())])
  await page.waitForSelector('.guestChoice button:enabled,#start .lobby72:not([inert]) .save72 .play72',{timeout:14000})
  if(await page.$('.guestChoice button'))await page.$eval('.guestChoice button:enabled',el=>el.click())
  await page.waitForSelector('#start .lobby72:not([inert]) .save72 .play72',{visible:true,timeout:14000})
  await page.$eval('#start .save72 .play72',el=>el.click())
  await page.waitForSelector('.guide74 .focus74 button[aria-pressed=true]:enabled',{timeout:35000})
  if(await page.$eval('.guide74 .focus74 button[aria-pressed=true]',e=>e.textContent)!==expected48)throw Error('wrong guest version')
  await page.$eval('.guide74 .focus74 button[aria-pressed=false]',el=>el.click())
  await page.waitForFunction(()=>document.querySelector('.guide74 h3')?.textContent.includes('2/3'),{timeout:15000})
  console.log('QA two tabs recovered')
  disconnected=true
  await page.evaluate(()=>{
    Object.defineProperty(navigator,'onLine',{configurable:true,value:false})
    dispatchEvent(new Event('offline'))
  })
  if(await page.evaluate(()=>fetch('/clubs33.json',{cache:'no-store'}).then(()=>true,()=>false)))throw Error('offline request succeeded')
  await page.waitForSelector('.saveNotice',{timeout:4000})
  await page.waitForFunction(()=>document.body.innerText.includes('Offline'),{timeout:4000})
  disconnected=false
  await page.evaluate(()=>{delete navigator.onLine;dispatchEvent(new Event('online'))})
  if(!await page.evaluate(()=>fetch('/clubs33.json',{cache:'no-store'}).then(r=>r.ok)))throw Error('reconnect failed')
  await page.waitForFunction(()=>!document.body.innerText.includes('Offline · Cloud backup unavailable'),{timeout:4000})
  console.log('QA offline online recovered')
  for(const w of [390,320,430,768,1280]){await size(w);await inspect('guide'+w)}
  await size(390)
  for(let i=1;i<=4;i++){
   const selector='.journal75 .jnav button:nth-child('+i+')'
   await page.$eval(selector,b=>b.scrollIntoView({block:'center',behavior:'instant'}))
   await inspect("before journal "+i)
   if(await page.$eval(selector,b=>b.getAttribute("aria-expanded")!=="true"))await page.click(selector)
   await page.waitForSelector(selector+'[aria-expanded=true]')
   await page.waitForSelector('.journal75 .jbody')
   for(const w of [320,390,430,768,1280]){await size(w);await inspect('journal'+i+'-'+w)}
   await size(390)
  }
  await page.waitForSelector('.earned75')
  console.log('QA first week badge, four panels')
  await page.click('.season73 summary')
  await page.waitForSelector('.card73 canvas')
  await page.evaluate(()=>{
    const bars=[...document.querySelectorAll('.season73 .grid73 progress')]
    if(bars.length!==5||new Set(bars.map(b=>b.getAttribute("aria-label"))).size!==5||
      bars.some(b=>b.parentElement.textContent.includes("✓")!==(b.value>=b.max)))throw Error("challenge state")
  })
  await page.click('.rec15 summary')
  await page.waitForSelector('.rec15[open] select')
  await page.click('.cab7310:not(.rec15) summary')
  await page.waitForSelector('.cab7310:not(.rec15)[open]')
  for(const w of [390,320,430,768]){await size(w);await inspect('rewards'+w)}
  await size(390)
  await page.$eval('.guide74 .begin74',el=>el.click())
  await page.waitForSelector('.venue72[open] figure img',{timeout:15000})
  await page.waitForFunction(()=>document.querySelector('.venue72 figure img')?.naturalWidth>0)
  await visible763(true)
  await inspect('matchday390')
  if(!await page.$eval('.venue72 figure',e=>getComputedStyle(e).position==='absolute' && getComputedStyle(e).pointerEvents==='none'))throw Error('stadium in flow')

  console.log('QA matchday',await page.$eval('.stadium75',el=>el.innerText))
  await page.reload()
  await page.waitForSelector('.guestChoice button:enabled,#start .lobby72:not([inert]) .save72 .play72',{timeout:12000})
  if(await page.$('.guestChoice button'))await page.$eval('.guestChoice button:enabled',el=>el.click())
  await page.waitForSelector('#start .play72',{timeout:12000})
  await page.waitForSelector('#start .lobby72:not([inert]) .save72 .play72',{visible:true})
  await inspect('reload')
  await page.waitForFunction(build=>document.querySelector('#start footer')?.textContent.includes(build),{},buildNumber)
  console.log('QA768 release after reload',lang)
  await size(1920)
  const offset76=await page.evaluate(()=>Math.abs(document.querySelector('#start .brand').getBoundingClientRect().left-document.querySelector('#start .menu').getBoundingClientRect().left))
  if(offset76>2)throw Error('menu alignment '+offset76)
  await size(390)
  await contrast76('Menu','.save72 .stats72 small,.save72 .stats72 b,.save72>small,.next72 b')
  await page.$eval('#start .menu button:last-child',b=>b.click())
  await page.waitForSelector('dialog .settings35')
  await contrast76('Settings dialog','.settings35 + button.primary,.settings35 h3,.settings35 nav button')
  await page.click('#close')
  await page.waitForSelector('dialog .settings35',{hidden:true})
  // Only the disposable localhost guest is used here.
  const checkDialog76=async()=>{
    await page.waitForSelector('dialog.confirm76[open]')
    for(const w of [390,1280,1920]){
      await size(w)
      await page.waitForFunction(()=>{
        const e=document.querySelector('dialog.confirm76'), r=e.getBoundingClientRect()
        return document.activeElement===e.querySelector('button') &&
          Math.abs(r.x+r.width/2-innerWidth/2)<4 && Math.abs(r.y+r.height/2-innerHeight/2)<4
      })
    }
    await page.keyboard.press('Escape')
    await page.waitForSelector('dialog.confirm76',{hidden:true})
    await size(390)
  }
  await page.$eval('#start .menu button',b=>{b.focus();b.click()})
  await checkDialog76()
  await page.waitForFunction(()=>document.activeElement===document.querySelector('#start .menu button'))
  console.log('QA76 guest replacement centred, Cancel and Escape')

  await page.focus('#start .save72 .play72')
  await page.keyboard.press('Enter')
  await page.waitForSelector('.earned75',{timeout:12000})
  console.log('QA badge after reload')
  for(const selector of ['.vSettings',...Array.from({length:4},(_,i)=>'.vBar nav button:nth-child('+(i+3)+')')]){
   await page.evaluate(sel=>document.querySelector(sel).click(),selector)
   await page.waitForSelector('main.vPage')
   if(selector.includes('nth-child(3)')){
     await page.waitForSelector('.trainingPanel')
     if(!await page.$('.trainingPanel > .trainingTabs:first-child'))throw Error('training tabs')
   }
   if(selector.includes('nth-child(3)')){
     await page.evaluate(()=>document.querySelector('.vBar nav button').click())
     await page.waitForSelector('.home77 .mail77')
     await contrast76('Home','.home77 h3,.home77 li b,.home77 li span,.home77 li small,.home77 .week77 b,.home77 .week77 span,.home77 p')
     for(const w of [320,390,760,761,1280]){
       await size(w);await inspect('home77-'+w)
       const rows=await page.evaluate(()=>new Set([...document.querySelectorAll('.vBar nav button')].map(b=>Math.round(b.getBoundingClientRect().top))).size)
       if(rows!==1)throw Error('menu wraps '+w)
     }
     await size(390)
     await page.evaluate(sel=>document.querySelector(sel).click(),selector)
     await page.waitForSelector('.trainingPanel')
     console.log('QA77 Home page, readability and one menu row')
   }
   if(selector.includes('nth-child(5)'))await contrast76('Life','main.vPage h2,main.vPage h3,main.vPage .life label,main.vPage .life small')
   if(selector==='.vSettings'){
     await contrast76('Settings','.settings35 h3,.settings35 nav button,.settings35 + button.primary')
     const sound=await page.evaluate(()=>{
       const controls=document.querySelectorAll('.audio31 input')
       if(controls.length!==4)return false
       const first=controls[0].checked
       controls[0].click()
       const toggled=controls[0].checked!==first&&controls[1].disabled===first
       controls[0].click()
       return toggled&&controls[0].checked===first&&localStorage.getItem('fps31.sound')===String(+first)
     })
     if(!sound)throw Error('sound toggle')
     console.log('QA sound toggle persisted')
     const levels=await page.evaluate(async()=>{
       const results=[]
       for(const mode of ['shot','whistle','goal','muted','disabled']){
         const ctx=new OfflineAudioContext(2,44100,44100),snd=new window.MatchSound({on:mode!=='muted',effects:mode!=='disabled'})
         snd.ctx(ctx)
         if(mode==='goal')snd.goal(true);else if(mode==='shot')snd.shot();else snd.whistle('start')
         const b=await ctx.startRendering(),d=b.getChannelData(0)
         const peak=d.reduce((a,x)=>Math.max(a,Math.abs(x)),0)
         if(!Number.isFinite(peak)||((mode==='muted'||mode==='disabled')?peak>0:peak<=0))throw Error('audio '+mode+' '+peak)
         results.push([mode,peak])
       }
       return results
     })
     console.log('QA sound peaks',JSON.stringify(levels))
   }
   for(const width of [360,390,500,760,761,1280,1920])for(const theme of ['dark','light']){
     await page.setViewport({width,height:width>600?720:800,isMobile:true,hasTouch:true,deviceScaleFactor:1})
     await page.evaluate(theme=>{document.documentElement.dataset.theme=theme;window.scrollTo(0,0)},theme)
     await inspect(selector+width+theme)
     const issue=await page.evaluate(()=>{
       const rect=e=>e.getBoundingClientRect()
       const top=rect(document.querySelector('main.vPage')).top
       const btns=[...document.querySelectorAll('.settings35>nav button')]
       if(top>innerHeight/2)return 'blank '+top
       if(btns.length&&(btns.length!==5||btns.some(b=>rect(b).height<44||rect(b).height>110)))return 'settings '+btns.map(b=>rect(b).height)
     })
     if(issue){failures++;console.log('QA layout',selector,width,theme,issue)}
     if(selector==='.vSettings'&&width===390){
       const snap=()=>page.screenshot({clip:{x:0,y:0,width:390,height:560}})
       const first=await snap(),second=await snap()
       if(!first.equals(second)){failures++;console.log('QA unstable settings screenshot',theme)}
     }
   }
   await page.evaluate(()=>document.querySelector('.vBar nav button:nth-child(2)').click())
   await page.waitForSelector('.vHome')
  }
  await size(390)
  await page.click('#hero3 h1 button')
  await page.waitForSelector('.pfTabs')
  const session=await page.createCDPSession()
  await session.send('Page.setDownloadBehavior',{behavior:'allow',downloadPath:process.env.TMPDIR})
  await page.click('.pfDownload')
  await page.waitForFunction(()=>document.querySelector('.pf75 a[download] img')?.naturalWidth===1080)
  let png;for(let i=0;i<40&&!png;i++){try{png=await readFile(resolve(process.env.TMPDIR,"FPS27.png"))}catch{await new Promise(r=>setTimeout(r,100))}}
  if(png.toString('ascii',1,4)!=='PNG'||png.readUInt32BE(16)!==1080||png.readUInt32BE(20)!==550)throw Error('PNG export')
  console.log('QA profile PNG',png.length)
  for(let i=0;i<8;i++){
   await page.evaluate(j=>document.querySelectorAll('.pfTabs button')[j].click(),i)
   await page.waitForSelector('.pfTab'+i,{timeout:5000})
   for(const [width,height] of [[360,600],[390,664],[568,320],[667,331],[844,340],[1280,860]]){
    await page.setViewport({width,height,isMobile:true,hasTouch:true,deviceScaleFactor:1})
    for(const theme of ['dark','light'])for(const large of ['false','true']){
     await page.evaluate(([theme,large])=>Object.assign(document.documentElement.dataset,{theme,large})&&null,[theme,large])
     await inspect('profile'+i+' '+width+theme+large)
     if(i===1 && theme==="light" && width===390){
       const bar=await page.$eval('.pfSkill i',el=>[getComputedStyle(el.parentElement).backgroundColor,getComputedStyle(el).backgroundColor])
       if(bar.join('/')!=='rgb(213, 220, 227)/rgb(46, 125, 50)')throw Error('Light skill bar '+bar)
       console.log('QA76 bright bars',large,bar.join('/'))
     }
     if(i<2){
      const error=await page.evaluate(()=>{
       const rect=e=>e.getBoundingClientRect(),pitch=document.querySelector('.pfPitch'),field=rect(pitch),svg=rect(pitch.querySelector('svg'))
       if(svg.height<240||svg.width<field.width-16)return 'collapsed pitch'
       const dots=[...pitch.querySelectorAll('b')].map(rect)
       for(const [j,d] of dots.entries()){
        if(d.top<field.top||d.bottom>field.bottom||d.left<field.left||d.right>field.right)return 'outside'
        if(dots.slice(j+1).some(q=>Math.hypot(d.x+d.width/2-q.x-q.width/2,d.y+d.height/2-q.y-q.height/2)<(d.width+q.width)/2))return 'collision'
       }
       if(innerWidth>920)for(const button of document.querySelectorAll('.pfInfo>button')){
        const [label,value,description]=Array.from(button.children).map(rect)
        if(label.bottom>value.top+1||value.bottom>description.top+1)return 'header'
       }
       if(parseFloat(getComputedStyle(document.querySelector('.pfTabs button')).paddingLeft)<10)return 'tab padding'
      })
      if(error){failures++;console.log('QA profile geometry',error,i,width,theme,large)}
     }
     const issue=await page.evaluate(()=>{
       const e=document.querySelector('.pfTabs button[aria-pressed=true]'),p=e.parentElement.getBoundingClientRect(),r=e.getBoundingClientRect()
       return r.left<p.left-1||r.right>p.right+1||r.height<44
     })
     if(issue){failures++;console.log('QA tab clipping',i,width,theme,large)}
    }
   }
   console.log('QA profile',i,checks,failures)
  }
  await page.goBack()
  await page.waitForSelector('.vHome',{timeout:5000})
  console.log('QA profile back')
  await size(390)
  // Disposable localhost-only guest. Use the actual simulator serializer.
  const g=await import(resolve('../../packages/simulator/src/index.ts'))
  g.installPack(JSON.parse(await readFile(resolve(root,'stories31.json'),'utf8')))
  const db48=async serialized=>{
    const dbs=await indexedDB.databases()
    const name=dbs.find(d=>d.name.startsWith("fps27-"))?.name
    if(!name)throw Error('Missing local guest')
    return new Promise((ok,fail)=>{
      const req=indexedDB.open(name)
      req.onsuccess=()=>{
        const db=req.result,tx=db.transaction("slots","readwrite"),store=tx.objectStore("slots"),query=store.getAll()
        let current
        query.onsuccess=()=>{
          const row=query.result[0]
          current=row?.current
          if(serialized&&row)store.put({...row,current:serialized})
        }
        tx.oncomplete=()=>{db.close();ok(current)}
        tx.onabort=()=>fail(tx.error)
      }
    })
  }
  const guest48=await page.evaluate(db48)
  console.log('QA guest read',guest48?.length)
  const sample=g.decode(guest48)
  sample.stories??=g.identity31(sample)
  sample.stories.box=[{id:1,day:sample.today,due:sample.today,v:0,rival:"Rival"}]
  sample.medical=[{day:sample.today,source:'Training',name:'Calf strain',recurrence:false,missed:0}]
  delete sample.sheet // recalculate selection after the training injury
  await page.evaluate(db48,g.encode(sample))
  await page.evaluate(()=>sessionStorage.clear())
  const enter48=async(recap=false)=>{
    await page.reload()
    await page.waitForSelector('.guestChoice button:enabled,#start .lobby72:not([inert]) .save72 .play72',{timeout:14000})
    if(await page.$('.guestChoice button'))await page.$eval('.guestChoice button:enabled',el=>el.click())
    await page.waitForSelector('#start .lobby72:not([inert]) .save72 .play72',{visible:true,timeout:14000})
    const key='fps73.guest.'+sample.id+'.'+sample.seed+'.welcome765'
    if(recap)await page.evaluate(k=>localStorage.setItem(k,String(Date.now()-3*86400000)),key)
    await page.$eval('#start .save72 .play72',el=>el.click())
    if(recap){
      await page.waitForSelector('.welcome765 .continue765',{visible:true,timeout:35000})
      const before=await page.evaluate(db48)
      await page.evaluate(()=>{
        const card=document.querySelector('.welcome765')
        if(!card.innerText.includes('Calf strain')||!card.querySelector('aside')||card.querySelectorAll('li').length>3||
          document.documentElement.scrollWidth>innerWidth+1)throw Error('Welcome recap content or width')
        card.querySelector('input').click()
      })
      await page.click('.continue765')
      await page.waitForSelector('.vHome')
      if(before!==await page.evaluate(db48)||!await page.evaluate(k=>localStorage.getItem(k+'.off')==='1',key))throw Error('Welcome save or preference')
      console.log('QA765 guest recap, opt-out, mobile width and unmodified save passed')
    }
    await page.waitForSelector('.vHome',{timeout:35000})
  }
  await enter48(true)
  const rival766=g.activeRival(sample)
  if(!rival766||rival766.id===sample.living.me||rival766.pos!==sample.career.bio.position||
     Math.abs(rival766.age-g.ageOf(sample))>3)throw Error('Invalid personal rival')
  const after766=await page.evaluate(db48)
  if(g.activeRival(g.decode(after766))?.id!==rival766.id)throw Error('Rival changed on reload')
  await page.$eval('.rivalLink766',b=>b.click())
  await page.waitForSelector('.rival766 .lines766',{visible:true})
  for(const w of [360,390,760,1280]){
    await size(w)
    await page.evaluate(name=>{
      const table=document.querySelector('.rival766 .lines766')
      if(!table.textContent.includes(name)||table.querySelectorAll('tbody tr').length!==4||
        table.getBoundingClientRect().width>innerWidth+1)throw Error('Rival comparison layout')
    },rival766.name)
  }
  await size(390)
  await page.$eval('#close',b=>b.click())
  await page.waitForSelector('.rehab31')
  if(after766!==await page.evaluate(db48))throw Error('Rival view changed the save')
  console.log('QA766 same-position rival, age, stable ID, four comparison widths and unchanged save passed')
  console.log('QA recovery bar')
  await page.evaluate(()=>{
    const next=document.querySelector('button.go31')
    const [watch,result]=document.querySelectorAll('.actions763 button')
    if(!next?.textContent.includes('Watch the match') || !watch?.textContent.includes('Watch the match') ||
       !result?.textContent.includes('Only show the result'))throw Error('injured match actions disagree')
    result.click()
  })
  await page.waitForSelector('.deadline75')
  console.log('QA warning',await page.$eval('.deadline75',e=>[e.textContent,e.getBoundingClientRect().top,document.activeElement===e]))
  await page.waitForFunction(()=>{const e=document.querySelector('.deadline75'),r=e.getBoundingClientRect();return e.textContent.includes('1 question will')&&r.top>0&&r.bottom<innerHeight&&document.activeElement===e})
  console.log('QA injury visible and single question focused')
  const injured763=await page.evaluate(db48)
  await page.evaluate(()=>sessionStorage.clear())
  await enter48()
  await page.$eval('.actions763 button',b=>b.click())
  await page.waitForSelector('.deadline75')
  if(injured763!==await page.evaluate(db48))throw Error('injury warning advanced the save')
  await page.$eval('.deadline75 button:last-child',b=>b.click())
  await page.waitForSelector('.live74 button',{timeout:15000})
  const playing763=await page.evaluate(db48)
  await page.$eval('.live74 button',b=>b.click())
  await page.waitForSelector('.results763')
  if(playing763!==await page.evaluate(db48)||playing763===injured763)throw Error('watch and skip save mismatch')
  await page.evaluate(db48,injured763)
  console.log('QA763 injured watch, skip, two warnings and single commit')
  await page.evaluate(()=>sessionStorage.clear())
  await enter48()
  await page.$eval('.vBar nav button:nth-child(6)',b=>b.click())
  await page.waitForSelector('.folders764')
  await page.$eval('.folders764 button:last-child',b=>b.click())
  await page.waitForSelector('.folders764 input[type=search]',{visible:true})
  await page.$eval('.folders764 button:first-child',b=>b.click())
  await page.waitForSelector('.answers764 button:enabled',{visible:true,timeout:10000})
  await page.evaluate(()=>{
    const answers=[...document.querySelectorAll('.answers764 button')]
    if(document.querySelector('.folders764 input')||answers.length!==2)throw Error('Question layout')
    const [a,b]=answers.map(el=>el.getBoundingClientRect())
    if(a.height<44||Math.abs(a.height-b.height)>1||Math.abs(a.width-b.width)>1)throw Error('Unequal answer sizes')
    answers[0].click()
  })
  await page.waitForSelector('.mail764 .reaction31',{visible:true,timeout:10000})
  const expected764=(sample.today+1+sample.seed)%2?1:0
  const verify764=async()=>{
    const slot=g.decode(await page.evaluate(db48))
    if(slot.stories.box.find(x=>x.id===1)?.choice!==expected764)throw Error('Wrong saved answer')
  }
  await verify764()
  await page.evaluate(()=>sessionStorage.clear())
  await enter48()
  await verify764()
  console.log('QA764 search isolation, equal answers, choice ID and reload passed')
  const follow=g.decode(guest48)
  follow.stories??=g.identity31(follow)
  follow.stories.training767={version:1,id:1060,choice:0,sent:follow.today-84,answered:follow.today-84,
    due:follow.today,expires:follow.today+42,status:"resolved",day:follow.today,read:false,club:follow.career.active.id}
  await page.evaluate(db48,g.encode(follow))
  await page.evaluate(()=>sessionStorage.clear())
  await enter48()
  await page.$eval('.vBar nav button:nth-child(6)',b=>b.click())
  await page.waitForSelector('.folders764')
  await page.$eval('.folders764 button:last-child',b=>b.click())
  await page.waitForSelector('.folders764 input[type=search]',{visible:true})
  await page.type('.folders764 input[type=search]','Those extra minutes')
  await page.waitForSelector('.letter31',{visible:true})
  await page.$eval('.letter31',b=>b.click())
  await page.waitForSelector('.story767',{visible:true})
  if(!await page.$eval('.story767',el=>el.innerText.includes('earned my trust')))throw Error('Missing coach response')
  await new Promise(resolve=>setTimeout(resolve,500))
  await page.evaluate(()=>sessionStorage.clear())
  await enter48()
  if(!g.decode(await page.evaluate(db48)).stories.training767?.read)throw Error('Missing follow-up read flag')
  console.log('QA767 coach follow-up, inbox search and read status after reload passed')
  await page.evaluate(db48,injured763)
  for(const [language,word] of [['tr','çoraplarını'],['de','Glückssocken'],['ar','جوارب']]){
    await page.evaluate(l=>{sessionStorage.clear();localStorage.setItem('xi.language',l)},language)
    await enter48()
    await page.evaluate(()=>document.querySelector('.vBar nav button:nth-child(6)').click())
    try{await page.waitForFunction(w=>document.body.innerText.includes(w),{timeout:8000},word)}catch{failures++;console.log('QA missing inbox',language,await page.evaluate(()=>document.body.innerText.slice(0,420)));continue}
    console.log('QA inbox visible',language)
  }
const origin = {
  position: "ST",
  foot: "Right",
  base: "",
  childhood: "Street football",
  character: "Professional",
  height: 178,
  weight: 72,
  build: "Explosive",
};
const profile = (age, nation) => ({
  first: "Ada",
  last: "",
  nation,
  age,
  traits: ["Driven"],
  look: {
    skin: 1,
    hair: 1,
    body: 1,
    hairColor: 1,
    shirt: 0,
    shorts: 1,
    boot: 1,
    color: 2,
    accessory: 2,
  },
});

function pen48(g,slotId){
for(let seed=13;seed<=13;seed++){
 const o={...origin,base:"Ireland"}
 const offer=g.prepare(seed,19,"Ireland",o).offers.find(x=>x.kind!=="One-week trial"&&x.join<=19)
 if(!offer)continue
 let s=g.upgrade(g.signCareer("Ada",slotId,seed,profile(19,"Ireland"),o,offer.id))
 s.stories=g.identity31(s,["Professional"],"None",false)
 for(let i=0;i<130&&!g.seasonOver(s);i++){
   const play=g.matchDate(s)===s.today
   s=g.step(s,play?{kind:"simulate"}:{kind:"advance",speed:"Weekly"},s.revision)
   const r=s.reports[0]
   if(play&&r?.fixture?.pens&&r.fixture.pens[0]>r.fixture.pens[1]&&r.broadcast)return s
 }
}
throw Error("Shootout example not found")
}
  await page.evaluate(()=>{sessionStorage.clear();localStorage.setItem('xi.language','en')})
  const shoot48=pen48(g,sample.id)
  await page.evaluate(db48,g.encode(shoot48))
  await enter48()
  console.log('QA penalty sample opened')
  await page.waitForSelector('.matches47 .result35 .win35')
  await page.evaluate(()=>{
    const win=Array.from(document.querySelectorAll('.matches47 .result35 .win35')).find(e=>e.textContent.includes('6–5'))
    if(!win)throw Error('Missing shootout win')
    win.closest('button').click()
  })
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('p.cup75')).some(p=>p.textContent.includes('6–5')&&p.textContent.includes('on penalties')))
  console.log('QA shootout win and report 6-5')
  await page.waitForSelector('.point763 button',{timeout:5000})
  const saved763=await page.evaluate(db48)
  for(const w of [320,390,768,1280,1920]){
    await size(w)
    await inspect('report763-'+w)
    const display=await page.$eval('.point763 .list763',e=>getComputedStyle(e).display)
    if(display==='none')throw Error('timeline view '+w)
  }
  await size(390)
  await page.$eval('.point763 button',b=>b.click())
  await page.waitForSelector('.replay34 canvas',{visible:true,timeout:5000})
  await page.$eval('.replay34 button',b=>b.click())
  for(const index of [1,2,3,0]){
    await page.$$eval('.results763 > .tabs31 button',(buttons,index)=>buttons[index].click(),index)
    await page.waitForSelector('.results763 > .tabs31 button:nth-child('+(index+1)+')[aria-pressed=true]')
    await inspect('report763-tab'+index)
  }
  if(saved763!==await page.evaluate(db48))throw Error('replay changed guest save')
  console.log('QA763 replay and tabs preserved save')
  await page.evaluate(db48,guest48)
  await enter48()
  // Capture the Web Share payload locally without sending anything.
  await page.$eval('.season73 summary',el=>{if(!el.parentElement.open)el.click()})
  await page.waitForSelector('.card73 canvas')
  await page.evaluate(()=>{
    Object.defineProperties(navigator,{
      canShare:{configurable:true,value:()=>true},
      share:{configurable:true,value:async({files})=>{
        const file=files[0],image=await createImageBitmap(file)
        document.body.dataset.share768=[files.length,file.type,image.width,image.height].join('/')
        image.close()
      }}
    })
    document.querySelector('.card73 .bar73:last-child button:last-of-type').click()
  })
  await page.waitForFunction(()=>document.body.dataset.share768==='1/image/png/1080/540')
  await page.evaluate(()=>{delete navigator.share;delete navigator.canShare})
  if(guest48!==await page.evaluate(db48))throw Error('Sharing changed the career')
  console.log('QA768 Web Share file captured locally, PNG 1080x540')
  await page.$eval('.vSettings',b=>b.click())
  await page.waitForSelector('#set35Career')
  await page.evaluate(()=>[...document.querySelectorAll('#set35Career button')].find(b=>b.textContent.includes('Save centre')).click())
  await page.waitForSelector('.saveInfo')
  await page.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Save checkpoint').click())
  await page.waitForFunction(()=>[...document.querySelectorAll('button.option:enabled')].some(b=>b.textContent.trim().startsWith('Checkpoint')))
  const before76=await page.evaluate(db48)
  await page.evaluate(()=>[...document.querySelectorAll('button.option')].find(b=>b.textContent.trim().startsWith('Checkpoint')).click())
  await checkDialog76()
  if(before76!==await page.evaluate(db48))throw Error('Checkpoint cancel changed the save')
  console.log('QA76 checkpoint restore centred, cancelled, unchanged')
  await page.evaluate(()=>[...document.querySelectorAll('button.option')].find(b=>b.textContent.includes('Account & cloud saves')).click())
  await page.waitForSelector('.guestCard .saveImport input')
  await page.evaluate(()=>[...document.querySelectorAll('.guestCard button')].find(b=>b.textContent.includes('Export career')).click())
  const original=g.decode(before76)
  const file768=resolve(process.env.TMPDIR,'FPS27-'+original.year+'-'+original.games+'-'+original.seed+'.json')
  const runtime=await import(resolve('src/careerRuntime.ts'))
  let backup
  for(let i=0;i<60&&!backup;i++){
    try{backup=await readFile(file768,'utf8')}catch{await new Promise(r=>setTimeout(r,100))}
  }
  if(!backup||g.encode(runtime.restoreSave(backup))!==g.encode(original))throw Error('Export did not match guest')
  const upload768=async()=>{
    await (await page.$('.guestCard .saveImport input')).uploadFile(file768)
    await page.waitForSelector('dialog.confirm76[open]')
  }
  await upload768()
  await checkDialog76()
  if(before76!==await page.evaluate(db48))throw Error('Import cancelled but save changed')
  await upload768()
  await page.click('dialog.confirm76 button:last-of-type')
  await page.waitForSelector('.saveInfo',{visible:true})
  const restored=g.decode(await page.evaluate(db48))
  if(restored.seed!==original.seed||restored.today!==original.today||restored.id!==original.id)throw Error('Guest restore mismatch')
  console.log('QA768 guest export, file contents, cancellation and confirmed import passed')

 }
 console.log('QA completed',lang,checks,failures)
 }catch(e){failures++;console.log('QA incomplete',lang,e.stack.split('\n').filter(l=>!l.includes('node_modules')).join(' ').slice(0,520),await page.evaluate(()=>[location.pathname,document.body.innerText.slice(0,340),document.body.innerText.slice(-95)]))}
 }
 console.log('QA TOTAL',checks,failures)
 if(failures)process.exitCode=1
}finally{await browser.close();server.close()}
