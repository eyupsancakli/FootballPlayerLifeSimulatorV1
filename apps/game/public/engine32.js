/* FPS 27 world engine. One file, no other library, works in the browser and in Node.
   Money of clubs, transfers, retirement, new players, statistics and awards for all clubs and players.
   Use:  const W = World.create(startData, {seed: 1, year: 2026});
         W.advance("2027-01-31");      // plays all matches until this day, opens the winter window
         const report = W.endSeason(); // finishes the season: awards, promotion, money, contracts, retirement
         W.summer();                   // birthdays, new players, transfers, budgets, next season
   Money is in euro. Skills are 1-20. Values marked DESIGN are my choice and easy to change. */
(function(root){
"use strict";
const SK=["pace","finishing","passing","dribbling","tackling","positioning","strength","stamina","heading","composure","flair","goalkeeping"];
const PO=["GK","RB","LB","CB","DM","CM","AM","RW","LW","ST"],PLACES=[3,2,2,4,2,3,2,2,2,3];
const WT={GK:{goalkeeping:6,positioning:2,composure:1},RB:{pace:2,tackling:2,stamina:2,positioning:1,passing:1},LB:{pace:2,tackling:2,stamina:2,positioning:1,passing:1},CB:{tackling:3,positioning:3,heading:2,strength:2},DM:{tackling:3,positioning:2,passing:2,stamina:2},CM:{passing:3,stamina:2,composure:1,tackling:1,dribbling:1},AM:{passing:2,flair:2,dribbling:2,composure:1},RW:{pace:2,dribbling:3,flair:1,passing:1},LW:{pace:2,dribbling:3,flair:1,passing:1},ST:{finishing:4,positioning:1,composure:1,heading:1,strength:1}};
const WL=PO.map(p=>{const w=WT[p],t=Object.values(w).reduce((a,b)=>a+b);return SK.map(s=>(w[s]||0)/t)});
const AGEING=[1.7,.6,.25,1.1,.8,-.1,.9,1.4,.6,-.3,.8,.35];
const SLOTS=[0,1,2,3,3,4,5,6,7,8,9],NEAR=[[],[2,3],[1,3],[4,1,2],[5,3],[4,6],[5,7,8],[8,6],[7,6],[6,7,8]];
const W_SHOT=[0,.7,.7,1,1.1,2.4,4.6,5.4,5.4,8.6],W_AST=[.1,2.4,2.4,.6,2,4,6,5.6,5.6,4.4];
const HEIGHT=[189,178,178,187,182,180,177,175,175,183];
const NATION_SKILLS={Brazil:{dribbling:2,flair:1,tackling:-1,positioning:-1},Turkey:{stamina:2,tackling:1,heading:-1,composure:-1},Argentina:{composure:2,dribbling:1,heading:-1,pace:-1},Uruguay:{tackling:2,heading:1,flair:-1,passing:-1},Portugal:{flair:2,passing:1,heading:-1,strength:-1},Spain:{passing:2,composure:1,strength:-1,heading:-1},France:{pace:2,passing:1,composure:-1,heading:-1},Italy:{positioning:2,tackling:1,pace:-1,flair:-1},Germany:{passing:2,stamina:1,flair:-1,dribbling:-1},Netherlands:{passing:2,positioning:1,tackling:-1,stamina:-1},England:{strength:2,pace:1,flair:-1,composure:-1},Ireland:{heading:2,stamina:1,flair:-1,dribbling:-1},Croatia:{composure:2,passing:1,pace:-1,strength:-1},Nigeria:{finishing:2,dribbling:1,heading:-1,tackling:-1},Senegal:{positioning:2,tackling:1,heading:-1,finishing:-1},Japan:{positioning:2,passing:1,heading:-1,strength:-1},Belgium:{dribbling:2,passing:1,heading:-1,stamina:-1},Scotland:{tackling:2,stamina:1,flair:-1,dribbling:-1},"Saudi Arabia":{dribbling:2,pace:1,heading:-1,strength:-1},Qatar:{passing:2,flair:1,heading:-1,strength:-1},USA:{stamina:2,strength:1,flair:-1,passing:-1},Mexico:{flair:2,finishing:1,heading:-1,strength:-1}};
const ROUTES={Brazil:"Portugal Italy Spain",Argentina:"Spain Italy Uruguay",Uruguay:"Argentina Spain Italy",Turkey:"Germany Netherlands Belgium",Portugal:"Spain England France",Spain:"Portugal France Italy",France:"Belgium Germany Italy",Italy:"France Germany Spain",Germany:"Netherlands Belgium France",Netherlands:"Belgium Germany",Belgium:"Netherlands France Germany",England:"Scotland Ireland Germany",Scotland:"England Ireland",Ireland:"England Scotland",Croatia:"Italy Germany Netherlands",Nigeria:"Belgium Portugal England",Senegal:"France Belgium",Japan:"Germany Belgium","Saudi Arabia":"Qatar",Qatar:"Saudi_Arabia",USA:"Germany England Mexico",Mexico:"USA Spain Netherlands"};

for(const k in ROUTES)ROUTES[k]=ROUTES[k].split(" ").map(x=>x.replace("_"," "));
/* DESIGN: a normal club of each league. [income in million euro, visitors, home players share] for division 1 and 2. Rounded, close to real life in size, not real accounts */
const MONEY={England:[[330,40000,.40],[38,20000,.45]],Spain:[[175,30000,.62],[12,10000,.66]],Italy:[[150,31000,.42],[14,8000,.55]],Germany:[[205,42000,.50],[42,28000,.58]],France:[[110,28000,.48],[15,8000,.55]],Portugal:[[35,14000,.42],[3,2500,.5]],Netherlands:[[42,19000,.58],[5,5000,.66]],Belgium:[[32,12000,.45],[4.5,4000,.5]],Turkey:[[45,14000,.5],[5,4000,.62]],Scotland:[[18,16000,.5],[2.5,3500,.62]],Croatia:[[6,5000,.65],[.6,1200,.8]],Ireland:[[1.8,4000,.72],[.4,1000,.85]],"Saudi Arabia":[[60,10000,.65],[6,2000,.75]],Qatar:[[25,6000,.58],[3,1000,.62]],Japan:[[28,20000,.82],[9,7000,.86]],USA:[[45,23000,.52],[3,5000,.6]],Mexico:[[40,22000,.65],[3,5000,.78]],Argentina:[[22,22000,.86],[3,8000,.92]],Brazil:[[75,25000,.86],[12,9000,.92]],Uruguay:[[4,5000,.88],[.4,1200,.94]]};
const CONT={England:"Europe",Spain:"Europe",Italy:"Europe",Germany:"Europe",France:"Europe",Portugal:"Europe",Netherlands:"Europe",Belgium:"Europe",Turkey:"Europe",Scotland:"Europe",Croatia:"Europe",Ireland:"Europe","Saudi Arabia":"Asia",Qatar:"Asia",Japan:"Asia",USA:"North America",Mexico:"North America",Argentina:"South America",Brazil:"South America",Uruguay:"South America"};
/* continental cups: name, places per country in table order, guest clubs [name, country, level], matches in the league phase, clubs in the knockout, prize money for a normal run in million */
const G=(t)=>t.split(",").map(x=>{const a=x.trim().split("/");return{n:a[0],c:a[1],l:+a[2]}});
const CUPS=[
 {k:"EU1",cont:"Europe",name:"Champions Tournament",m:8,ko:16,prize:[18,3.2,9],take:{England:4,Italy:4,Spain:4,Germany:4,France:3,Netherlands:3,Portugal:3,Belgium:2,Turkey:1,Scotland:1,Croatia:1},guests:G("Slawia Praha/Czechia/14.4,Bodo Glint/Norway/14.2,Olimpiakos Piraeus/Greece/14.4,Salsburg Bulls/Austria/13.8,Leh Poznan/Poland/13.6,Kopenhagen/Denmark/13.9")},
 {k:"EU2",cont:"Europe",name:"European Tournament",m:8,ko:16,prize:[5,.7,2.4],take:{England:2,Italy:2,Spain:2,Germany:2,France:2,Netherlands:2,Portugal:2,Belgium:2,Turkey:2,Scotland:2,Croatia:1,Ireland:1},guests:G("Sparta Prahha/Czechia/13.7,Brannn Bergen/Norway/13.5,Panathinaiko/Greece/13.7,Sturm Gratz/Austria/13.1,Legja Warszawa/Poland/12.9,Midtyland/Denmark/13.2,Bazel/Switzerland/13.6,Makabi Tel Aviv/Israel/12.8,Malmo Bla/Sweden/12.9,Crvena Zvesda/Serbia/13.4,Dinama Kyiv/Ukraine/13.3,Ferencwaros/Hungary/12.8,Steaua Bucurest/Romania/12.7,Karabakh Baku/Azerbaijan/12.5")},
 {k:"SA1",cont:"South America",name:"South American Champions Cup",m:6,ko:16,prize:[3,.4,1.8],take:{Brazil:8,Argentina:7,Uruguay:4},guests:G("Milonarios Bogota/Colombia/13.6,Atletico Nasional/Colombia/13.1,Liga Kito/Ecuador/13.7,Barselona Guayaquil/Ecuador/13.2,Colo Collo/Chile/13,Santiago Wanderrers/Chile/12.5,Olimpya Asuncion/Paraguay/13.3,Libertat Asuncion/Paraguay/12.8,Alianca Lima/Peru/12.5,Cienciana Cusco/Peru/12,Bolivarr La Paz/Bolivia/12,Caracaz/Venezuela/11.8,Merida Estudiante/Venezuela/11.4")},
 {k:"NA1",cont:"North America",name:"North American Champions Cup",m:4,ko:8,prize:[1.2,.25,.8],take:{USA:7,Mexico:7},guests:G("Forge Hamiltan/Canada/12.6,Cavalri Calgary/Canada/12.1,Sapryssa/Costa Rica/12.2,Olimpya Tegucigalpa/Honduras/11.6,Independente Chorrera/Panama/11.4,Mount Plezant/Jamaica/10.6")},
 {k:"AS1",cont:"Asia",name:"Asian Champions Tournament",m:6,ko:16,prize:[2.5,.4,1.6],take:{"Saudi Arabia":6,Qatar:4,Japan:6},guests:G("Shabab Dubay/UAE/14.2,Persepolish/Iran/13.4,Pahtakor/Uzbekistan/12.2,Al-Shorta Bagdad/Iraq/11.6,Seul City/South Korea/13.6,Ulsan Hyundae/South Korea/13.1,Buriram Unitid/Thailand/12,Shanghai Portt/China/12.4,Melborne City/Australia/12.4,Johor Tazim/Malaysia/12.2,Hanoy/Vietnam/10.8,Persiya Jakarta/Indonesia/10.8")}];

/* DESIGN: eight ways to run a club. com/tick = income, wage = share of income for wages, buy = share of income for transfers, back = share of sales that is spent again,
   age = favourite age of new players, sell = how easily they sell (1 = fair price), youth = extra academy players, owner = money from the owner as share of income */
const MODELS={
 "World brand":     {com:1.14,tick:1.05,wage:.62,buy:.20,back:.95,age:[22,28],sell:1.35,youth:0,owner:0,text:"Fans on every continent. The club buys ready stars and sells only when it wants to."},
 "Rich owner":      {com:1.00,tick:1.00,wage:.74,buy:.26,back:1.0,age:[21,28],sell:1.30,youth:0,owner:.28,text:"The owner pays when money is missing. If he leaves, the club has a problem."},
 "Talent factory":  {com:.95,tick:1.00,wage:.52,buy:.07,back:.45,age:[16,21],sell:.95,youth:2,owner:0,text:"Own academy first. Young players play early and leave for a lot of money."},
 "Smart trader":    {com:.98,tick:1.00,wage:.56,buy:.12,back:.85,age:[18,23],sell:.90,youth:0,owner:0,text:"Finds players before others do, and sells them one year too early, never too late."},
 "Members' club":   {com:.97,tick:1.10,wage:.57,buy:.11,back:.80,age:[19,27],sell:1.10,youth:1,owner:0,text:"The club belongs to its members. No debt, cheap tickets, full stands."},
 "Steady club":     {com:1.00,tick:1.00,wage:.60,buy:.12,back:.80,age:[20,28],sell:1.00,youth:0,owner:0,text:"Spends what it earns. No big risk, no big jump."},
 "Big risk":        {com:1.02,tick:1.00,wage:.80,buy:.18,back:1.0,age:[21,30],sell:1.00,youth:0,owner:0,text:"Spends tomorrow's money today. It ends with a cup or with debt."},
 "Rebuild":         {com:.90,tick:.92,wage:.46,buy:.02,back:.25,age:[17,24],sell:.82,youth:2,owner:0,text:"The debt comes first. The best players must go, and the academy fills the gaps."}};
const TRAITS=[["finishing","Shoots early"],["pace","Runs behind the defence"],["passing","Plays the ball between the lines"],["dribbling","Goes past his man"],["tackling","Wins the ball cleanly"],["positioning","Is there before the ball"],["strength","Holds off his man"],["stamina","Runs until the last minute"],["heading","Dangerous at corners"],["composure","Stays calm in front of goal"],["flair","Tries things nobody expects"]];
const CHAR=["Professional","Showman","Leader","Quiet","Joker","Hot-headed","Homebody","Curious"];
const AFTER=["becomes a coach in the academy of his last club","opens a small football school","becomes a scout","works for television","goes home to his family","studies to become a head coach","becomes an agent","opens a bakery"];

const DAY=864e5,cl=(v,a,b)=>v<a?a:v>b?b:v,sig=x=>1/(1+Math.exp(-x)),D=(y,m,d)=>Date.UTC(y,m-1,d),iso=t=>new Date(t).toISOString().slice(0,10),b36=(s,i)=>parseInt(s.substr(i,2),36);
const hash=(a,b)=>{let t=Math.imul(a^0x9E3779B9,b*2+1|1);t^=t>>>15;t=Math.imul(t,0x85EBCA6B);t^=t>>>13;t=Math.imul(t,0xC2B2AE35);return((t^t>>>16)>>>0)/4294967296};
const overall=(s,p)=>{let a=0;const w=WL[p];for(let i=0;i<12;i++)a+=s[i]*w[i];return a};
/* season numbers of one player: 0 matches, 1 minutes, 2 goals, 3 assists, 4 sum of ratings, 5 matches without a goal against, 6 yellow, 7 red */
const zero=()=>[0,0,0,0,0,0,0,0];

class World{
 /* ---------- start ---------- */
 static create(S,o={}){const w=new World();w.v=1;w.dynamicBudgets=true;w.rs=(o.seed||1)*7919|0;w.year=o.year||2026;w.names=S.names;w.nations=S.nations;w.clubs=[null];w.p=[null];w.free=[];w.deals=[];w.gone=[];w.fresh=[];w.awards=[];w.champs=[];w.legends=[];w.news=[];w.base={};w.adj={};w.pay={};w.win="";w.now=D(w.year,7,1);
  for(const[id,n,c,d,rep,ac,city]of S.clubs)w.clubs[id]={id,n,c,d,rep,ac,city,sq:[],h:[],tro:[]};
  for(const l of S.players.split("\n")){const a=l.split("|"),s=[];for(let i=0;i<24;i+=2)s.push(b36(a[6],i)/10);const p={id:w.p.length,n:a[0],nat:S.nations[parseInt(a[1],36)],pos:+a[2],a:parseInt(a[3],36),pot:parseInt(a[4],36)/10,s,c:+a[5]};p.c0=p.c;w.dress(p);w.p.push(p);w.clubs[p.c].sq.push(p)}
  for(const c of w.clubs)if(c)w.level(c);w.found();w.caps0();w.open();return w}
 r(){this.rs=this.rs+0x6D2B79F5|0;let t=Math.imul(this.rs^this.rs>>>15,1|this.rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
 g(m=0,s=1){return m+s*Math.sqrt(-2*Math.log(1-this.r()))*Math.cos(6.283185*this.r())}
 pick(a){return a[Math.floor(this.r()*a.length)]}
 mix(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(this.r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 dress(p){p.r=+overall(p.s,p.pos).toFixed(2);p.y=0;p.w=0;p.st=zero();p.ct=zero();p.h=[];p.aw=[];p.caps=0;p.cg=0;p.free=0}
 level(c){for(const p of c.sq)p.r=p.r;const by=c.by=PO.map(()=>[]);for(const p of c.sq)by[p.pos].push(p);for(const b of by)b.sort((x,y)=>y.r-x.r);const xi=this.eleven(c);c.lv=xi.reduce((a,p)=>a+p.r,0)/11;c.xi=xi;return c.lv}
 eleven(c){const u=new Set(),x=[];for(const s of SLOTS){let b=c.by[s].find(p=>!u.has(p));if(!b||b.r<c.rep/5-5)for(const n of NEAR[s]){const q=c.by[n].find(p=>!u.has(p));if(q&&(!b||q.r-1>b.r))b=q}if(!b)b=c.sq.find(p=>!u.has(p)&&(s>0)===(p.pos>0));if(b){u.add(b);x.push(b)}}while(x.length<11)x.push(x[x.length-1]);return x}
 league(c,d){return this.clubs.filter(x=>x&&x.c===c&&x.d===d)}
 leagues(){const o=[];for(const c of Object.keys(MONEY))for(const d of[1,2])o.push([c,d]);return o}
 /* club money at the start: stadium, business model, wages, budget */
 found(){for(const[c,d]of this.leagues()){const L=this.league(c,d),m=L.reduce((a,x)=>a+x.rep,0)/L.length,[inc,crowd]=MONEY[c][d-1],key=c+d;this.base[key]={rep:m,lv:L.reduce((a,x)=>a+x.lv,0)/L.length,w:L.reduce((a,x)=>a+Math.exp((x.rep-m)/9),0)/L.length};this.adj[key]=0;
   for(const x of L){const f=crowd*Math.exp((x.rep-m)/15)*(.85+hash(x.id,3)*.3),fill=cl(.62+hash(x.id,4)*.4,.62,.98);x.cap=Math.max(600,Math.round(Math.min(f/fill,90000)/100)*100);x.fan=Math.round(Math.min(f,82000));x.built=1905+Math.floor(hash(x.id,5)*118);x.std=this.ground(x);x.train=cl(Math.round(x.rep/20+this.g(0,.6)),1,5);x.model=this.start(x);x.boss=this.boss(x);x.year=1880+Math.floor(hash(x.id,8)*100);x.price=1;x.debt=0;x.wait=0}
  }
  // wages are fitted once to each league, so that a normal club pays about 60% of its income
  for(const[c,d]of this.leagues()){const L=this.league(c,d);let raw=0,inc=0;for(const x of L){inc+=this.income(x,.5,0).sum;for(const p of x.sq)raw+=this.raw(p.r,p.a)*52}this.pay[c+d]=inc*.6/raw}
  for(const x of this.clubs)if(x){const I=this.income(x,.5,0).sum;for(const p of x.sq){p.w=this.wage(p,x);p.y=this.year+1+Math.floor(this.r()*3.8)+(p.a<20?1:0)}x.cash=I*(x.model==="Big risk"?-.35:x.model==="Rebuild"?-.45:x.model==="World brand"?.12:.05)+I*this.g(0,.03);x.tb=0;x.spent=x.earned=0;this.budget(x,I)}}
 start(c){const h=hash(c.id,11);if(c.rep>=85)return h<.68?"World brand":"Rich owner";const T=[["Talent factory",c.ac>c.rep+7?5:c.ac>c.rep?1:.2],["Smart trader",1.1],["Members' club",["Germany","Spain","Argentina","Uruguay","Brazil"].includes(c.c)?2.6:.7],["Steady club",2.6],["Big risk",.7],["Rebuild",.45],["Rich owner",["Saudi Arabia","Qatar","England","USA"].includes(c.c)?1.2:.35]];let s=T.reduce((a,x)=>a+x[1],0)*h;for(const[k,v]of T)if((s-=v)<=0)return k;return"Steady club"}
 ground(c){const city=c.city||c.n,A=["Old Mill","Tramline","Saltworks","Lantern","North Gate","Orchard","Brickyard","Lighthouse","Railway","Chestnut","Riverbend","Copper","Windmill","Harbour","Hillside","Clocktower","Glassworks","Meadow","Quarry","Bell","Silver Bridge","Station","Foundry","Linden"],B=c.cap>38000?["Arena","Stadium","Dome"]:c.cap>12000?["Stadium","Park","Arena"]:["Park","Ground","Field"];const h=Math.floor(hash(c.id,6)*A.length),e=B[Math.floor(hash(c.id,7)*B.length)];return hash(c.id,9)<.22?city+" "+e:A[h]+" "+e}
 person(nat){const N=this.names[nat],f=this.pick(N[0]),l=this.pick(N[1]).replace("-Simone"," Simone");return f+" "+l}
 boss(c){const nat=this.r()<.7?c.c:this.pick(ROUTES[c.c]);return{n:this.person(nat),nat,a:38+Math.floor(this.r()*26),since:this.year,st:this.pick(["High pressing","Ball possession","Fast counter-attacks","Strong defence","Wing play","Direct football"])}}
 caps0(){for(const n of this.nations){const L=this.p.filter(p=>p&&p.nat===n).sort((a,b)=>b.r-a.r).slice(0,48);L.forEach((p,i)=>{const y=Math.max(0,p.a-20);p.caps=Math.round(y*(i<16?7:i<26?3.5:i<40?1:.2)*(.5+hash(p.id,2)*.8));p.cg=Math.round(p.caps*W_SHOT[p.pos]*.042*(.4+hash(p.id,1)))})}}
 /* ---------- value, wage, income ---------- */
 raw(r,a){return 120*Math.exp(.42*r)*(a<19?.45:a<21?.75:a>33?.8:1)}
 wage(p,c,k=1){return Math.max(60,+(this.raw(p.r,p.a)*this.pay[c.c+c.d]*k*({"Rich owner":1.15,"World brand":1.05,"Big risk":1.12,"Rebuild":.85,"Talent factory":.92}[c.model]||1)).toPrecision(2))}
 value(p){const a=p.a,y=cl(p.y-this.year,0,4),age=a<=21?1.25:a<=25?1.1:a<=28?1:Math.max(.08,1-(a-28)*.16),hope=a<24?Math.exp(cl(p.pot-p.r,0,6)*.16*(24-a)/7):1;let v=4e5*Math.exp((p.r-10)*.7)*age*hope*(.35+.2*y);if(v>4e7)v=4e7*Math.pow(v/4e7,.5);return+v.toPrecision(2)}
 income(c,place,prize){const[inc]=MONEY[c.c][c.d-1],M=MODELS[c.model],b=this.base[c.c+c.d],w=Math.exp((c.rep-b.rep)/9)/b.w,E=inc*1e6;
  const home=this.rounds(c.c,c.d)/2,crowd=this.crowd(c),price=E*.18/(MONEY[c.c][c.d-1][1]*home)*(c.model==="Members' club"?.88:1);
  const o={tv:E*.40*(.8+.4*place),tickets:crowd*price*home*M.tick,sponsors:E*.42*w*M.com,prizes:prize,owner:0};o.price=price*M.tick;o.crowd=crowd;o.owner=M.owner*(o.tv+o.tickets+o.sponsors);o.sum=o.tv+o.tickets+o.sponsors+o.prizes+o.owner;return o}
 crowd(c){return Math.round(Math.min(c.cap*.99,c.fan))}
 wages(c){let s=0;for(const p of c.sq)s+=p.w;return s*52}
 budget(c,I){const M=MODELS[c.model];c.last=I;c.tb=Math.max(0,I*M.buy+(c.cash>0?c.cash*.5:c.cash*.35));if(c.model==="Rebuild"||c.cash<-.5*I)c.tb=Math.min(c.tb,I*.02);c.wb=I*M.wage;c.back=0}
 /* ---------- a season ---------- */
 rounds(c,d){const n=this.size[c+d];return n<=10?4*(n-1+n%2):n<=12?3*(n-1+n%2):n>=25?n-1+n%2:2*(n-1+n%2)}
 get size(){return this._n||(this._n=Object.fromEntries(this.leagues().map(([c,d])=>[c+d,this.clubs.filter(x=>x&&x.c===c&&x.d===d).length])))}
 open(){this._n=null;this.lg={};this.seasonEnd=0;for(const[c,d]of this.leagues()){const ids=this.mix(this.league(c,d).map(x=>x.id));if(ids.length%2)ids.push(0);this.lg[c+d]={c,d,ids,at:0,n:this.rounds(c,d),t:Object.fromEntries(ids.filter(x=>x).map(i=>[i,[0,0,0,0,0,0]]))}}
  this.cup=CUPS.map(k=>this.draw(k));this.jan=0;this.told=0}
 fixtures(L,r){const a=L.ids,n=a.length,k=n-1,q=r%k,rot=[a[0],...a.slice(1).map((_,i)=>a[1+(i+q)%k])],o=[];for(let i=0;i<n/2;i++){let x=rot[i],y=rot[n-1-i];if(!x||!y)continue;const f=(i?i%2:q%2)^(Math.floor(r/k)%2);o.push(f?[y,x]:[x,y])}return o}
 table(c,d){const L=this.lg[c+d];return Object.entries(L.t).map(([i,t])=>({id:+i,p:t[0],w:t[1],d:t[2],l:t[3],f:t[4],a:t[5],pts:3*t[1]+t[2]})).sort((x,y)=>y.pts-x.pts||(y.f-y.a)-(x.f-x.a)||y.f-x.f||x.id-y.id)}
 day(r,n){const a=D(this.year,8,15),b=D(this.year+1,5,8);return a+(b-a)*r/Math.max(1,n-1)}
 advance(to,skip=""){const t=typeof to==="number"?to:Date.parse(to);
  const lim=Math.min(t,D(this.year+1,5,31));
  if(this.now<D(this.year+1,1,2)&&lim>=D(this.year+1,1,2)){this.leaguesTo(D(this.year+1,1,1),skip);this.now=D(this.year+1,1,2)}
  if(!this.jan&&lim>=D(this.year+1,1,31)){this.jan=1;this.market("winter")}
  this.leaguesTo(lim,skip);
  if(!this.told&&lim>=D(this.year+1,2,15)){this.told=1;this.farewell()}
  this.now=Math.max(this.now,lim)}
 leaguesTo(t,skip){for(const k in this.lg){const L=this.lg[k];if(k===skip)continue;while(L.at<L.n&&this.day(L.at,L.n)<=t){for(const[h,a]of this.fixtures(L,L.at))this.play(h,a,k);L.at++}}for(const c of this.cup)this.cupTo(c,t)}
 goals(a,b,h=.12){const o=[];for(const g of[(a-b)*.075+h/2,(b-a)*.075-h/2]){const s=sig(g),lim=Math.exp(-50*s*s*sig(-2.16+g));let n=0,x=this.r();while(x>lim){n++;x*=this.r()}o.push(n)}return o}
 /* one match in numbers only. key: league, or "" for a continental match */
 play(h,a,key){const H=this.clubs[h],A=this.clubs[a],s=this.goals(H.lv,A.lv);if(key)this.note(key,h,a,s[0],s[1]);this.side(H,A.lv,s[0],s[1],!key);this.side(A,H.lv,s[1],s[0],!key);return s}
 note(key,h,a,x,y){const T=this.lg[key].t,add=(t,f,g)=>{t[0]++;t[f>g?1:f===g?2:3]++;t[4]+=f;t[5]+=g};add(T[h],x,y);add(T[a],y,x)}
 side(c,opp,f,g,cont,credited=0,provided=0){const on=[],used=new Set();for(const s of SLOTS){let b=null;for(const p of c.by[s])if(!used.has(p)&&!p.me&&(p.out||0)<=this.now&&(this.r()>.13||p.pos===0&&this.r()>.3)){b=p;break}if(!b)for(const n of NEAR[s]){const q=c.by[n].find(p=>!used.has(p)&&!p.me&&(p.out||0)<=this.now);if(q){b=q;break}}if(!b)b=c.sq.find(p=>!used.has(p)&&!p.me&&(s>0)===(p.pos>0));if(b){used.add(b);on.push(b)}}
  const n=3+Math.floor(this.r()*3),subs=[];for(let i=0;i<n*3&&subs.length<n;i++){const p=c.sq[Math.floor(this.r()*c.sq.length)];if(p.pos&&!p.me&&!used.has(p)&&(p.r>c.lv-3.2||this.r()<.25)&&(p.out||0)<=this.now){used.add(p);subs.push(p)}}
  const all=on.concat(subs),k=cont?"ct":"st",ex=new Map(),w=all.map((p,i)=>W_SHOT[p.pos]*Math.pow(p.s[1]/12,1.6)*(i<11?1:.32)),v=all.map((p,i)=>W_AST[p.pos]*Math.pow((p.s[2]+p.s[10])/24,1.2)*(i<11?1:.32)),ch=(a,not)=>{let t=0;for(let i=0;i<a.length;i++)if(i!==not)t+=a[i];t*=this.r();for(let i=0;i<a.length;i++)if(i!==not&&(t-=a[i])<=0)return i;return 10};
  const bon=all.map(()=>0);for(let i=0;i<f-credited;i++){const x=ch(w,-1);all[x][k][2]++;bon[x]+=.72;if(i>=provided&&this.r()<.76){const y=ch(v,x);all[y][k][3]++;bon[y]+=.5}}
  const res=f>g?.22:f<g?-.22:0;all.forEach((p,i)=>{const z=p[k],st=i<11,d=p.pos<=4;z[0]++;z[1]+=st?(i<n?66:90):24;if(!g&&st&&p.pos<=3){z[5]++;bon[i]+=.35}z[4]+=cl(6.5+(p.r-opp)*.07+res+bon[i]-(d?g*.12:0)+(p.pos===9?-.03:p.pos>=6?.03:.1)+this.g(0,.42),4,10);if(this.r()<.11)z[6]++;if(this.r()<.004)z[7]++;if(this.r()<.0055)p.out=this.now+(10+Math.floor(Math.pow(this.r(),3)*170))*DAY})}
 /* a match from your own match engine: list = [{id, min, goals, assists, rating, yellow, red, cs}] */
 record(key,h,a,x,y,list){if(key)this.note(key,h,a,x,y);const k=key?"st":"ct";for(const q of list){if(!q.min)continue;const z=this.p[q.id][k];z[0]++;z[1]+=q.min;z[2]+=q.goals||0;z[3]+=q.assists||0;z[4]+=q.rating;z[5]+=q.cs?1:0;z[6]+=q.yellow||0;z[7]+=q.red||0}}
 /* gives a table that already exists its goals and matches (for a career in the middle of a season) */
 seed(key,rows){const L=this.lg[key];for(const[id,p,w,d,l,f,a]of rows){L.t[id]=[p,w,d,l,f,a];const c=this.clubs[id],split=(n,k)=>{const o=Array(k).fill(0);for(let i=0;i<n;i++)o[Math.floor(this.r()*k)]++;return o},F=split(f,p),A=split(a,p);for(let i=0;i<p;i++)this.side(c,c.lv,F[i],A[i],false);L.at=Math.max(L.at,p)}for(const p of this.p)if(p)p.out=0}
 /* ---------- continental cups ---------- */
 draw(K){const T=[];for(const c in K.take){const o=this.order&&this.order[c]||this.league(c,1).sort((a,b)=>b.rep-a.rep).map(x=>x.id),from=K.k==="EU2"?(CUPS[0].take[c]||0):0;for(const i of o.slice(from,from+K.take[c]))T.push(i)}
  const n=T.length,g=K.guests.map((x,i)=>-(i+1)),all=T.concat(g).slice(0,36);if(all.length%2)all.pop();return{k:K.k,ids:all,t:Object.fromEntries(all.map(i=>[i,[0,0,0,0,0,0]])),at:0,ko:[],win:0,fin:0,reach:Object.fromEntries(all.map(i=>[i,0]))}}
 who(c,i){return i>0?this.clubs[i]:(g=>({id:0,n:g.n,c:g.c,lv:g.l,guest:1}))(CUPS.find(x=>x.k===c.k).guests[-i-1])}
 meet(c,h,a,neutral){const H=this.who(c,h),A=this.who(c,a),s=this.goals(H.lv,A.lv,neutral?0:.12);if(h>0)this.side(H,A.lv,s[0],s[1],true);if(a>0)this.side(A,H.lv,s[1],s[0],true);return s}
 cupTo(c,t){const K=CUPS.find(x=>x.k===c.k),d=[];for(let i=0;i<K.m;i++)d.push(D(this.year,9,16)+i*(K.m>6?19:24)*DAY);let kd=[D(this.year+1,2,24),D(this.year+1,3,17),D(this.year+1,4,14),D(this.year+1,5,29)];if(K.ko===8)kd=kd.slice(1);
  while(c.at<K.m&&d[c.at]<=t){if(!c.pair)c.pair=this.mix([...c.ids]);const o=c.pair,n=o.length;
    // circle method, only the first rounds
    const k=n-1,rot=[o[0],...o.slice(1).map((_,i)=>o[1+(i+c.at*3)%k])];for(let i=0;i<n/2;i++){let x=rot[i],y=rot[n-1-i];if((i+c.at)%2)[x,y]=[y,x];const s=this.meet(c,x,y),add=(t,f,g)=>{t[0]++;t[f>g?1:f===g?2:3]++;t[4]+=f;t[5]+=g};add(c.t[x],s[0],s[1]);add(c.t[y],s[1],s[0])}
    c.at++}
  if(c.at>=K.m){let step=c.ko.length;while(step<kd.length&&kd[step]<=t){let T=step?c.next:this.cupTable(c).slice(0,K.ko).map(x=>x.id);const names=K.ko===16?["Last 16","Quarter-final","Semi-final","Final"]:["Quarter-final","Semi-final","Final"],last=step===kd.length-1,o=[],W=[];for(const i of T)c.reach[i]=step+1;
     for(let i=0;i<T.length/2;i++){const a=T[i],b=T[T.length-1-i];let x=0,y=0;if(last){[x,y]=this.meet(c,a,b,1)}else{let s=this.meet(c,b,a);y+=s[0];x+=s[1];s=this.meet(c,a,b);x+=s[0];y+=s[1]}const pen=x===y,win=pen?(this.r()<.5+(this.who(c,a).lv-this.who(c,b).lv)*.02?a:b):x>y?a:b;W.push(win);o.push([a,b,x,y,pen?1:0,win])}
     c.ko.push([names[step],o]);c.next=W;step++;if(last){c.win=W[0];c.fin=o[0][0]===W[0]?o[0][1]:o[0][0]}}}}
 cupTable(c){return Object.entries(c.t).map(([i,t])=>({id:+i,p:t[0],w:t[1],d:t[2],l:t[3],f:t[4],a:t[5],pts:3*t[1]+t[2]})).sort((x,y)=>y.pts-x.pts||(y.f-y.a)-(x.f-x.a)||y.f-x.f||x.id-y.id)}
 /* the money of this season as it looks today */
 forecast(c){const T=this.table(c.c,c.d),i=T.findIndex(t=>t.id===c.id),I=this.income(c,1-i/(T.length-1),this.prize(c.id)),f=Math.round,w=this.wages(c);return{tv:f(I.tv),tickets:f(I.tickets),sponsors:f(I.sponsors),prizes:f(I.prizes),owner:f(I.owner),sales:f(c.earned),wages:f(w),run:f(I.sum*.27+c.cap*18),youth:f(c.ac*c.ac*[0,900,260][c.d]*Math.min(1.6,MONEY[c.c][c.d-1][0]/40)),buys:f(c.spent),build:0,cash:f(c.cash),crowd:I.crowd,price:+I.price.toFixed(1)}}
 /* your own player: he lives in the world, but the world never sells, retires or trains him */
 addMe(o){if(!this.nations.includes(o.nation))this.nations=[...this.nations,o.nation];const p={id:this.p.length,n:o.name,nat:o.nation,pos:PO.indexOf(o.position),a:o.age,pot:o.potential||16,s:o.skills,c:o.club,c0:o.club,born:this.year,me:1};this.dress(p);p.y=o.until;p.w=o.wage;this.p.push(p);this.clubs[o.club].sq.push(p);this.level(this.clubs[o.club]);return p}
 prize(id){let m=0;for(const c of this.cup)if(id in c.t){const K=CUPS.find(x=>x.k===c.k),t=c.t[id];if(this.cup.length===6&&c.k.startsWith("EU")){const q=K.prize;m+=(q[0]+t[1]*q[1]+t[2]*({EU1:1.1,EU2:.25,EU3:.15}[c.k])+(c.reach[id]||0)*q[2]+(c.win===id?q[2]*2:0))*(this.clubs[id].c==="Ireland"?.6:1);continue}m+=K.prize[0]*(this.clubs[id].c==="Ireland"?.6:1)+t[1]*K.prize[1]+t[2]*K.prize[1]/3+(c.reach[id]||0)*K.prize[2]+(c.win===id?K.prize[2]*2:0)}return m*1e6}
 /* ---------- lists for best players ---------- */
 rank(kind,scope={},n=20){const q=scope,min=kind==="rating"||kind==="value"?1:0,need=c=>{const t=this.lg[c.c+c.d];const x=Object.values(t.t);return Math.max(3,x.reduce((a,b)=>a+b[0],0)/x.length*.5)},out=[];
  for(const p of this.p){if(!p||!p.c)continue;const c=this.clubs[p.c];if(q.country&&c.c!==q.country||q.division&&c.d!==q.division||q.continent&&CONT[c.c]!==q.continent||q.u21&&p.a>21||q.club&&p.c!==q.club||q.pos!=null&&p.pos!==q.pos||q.nation&&p.nat!==q.nation)continue;const s=q.cup?p.ct:q.all?p.st.map((v,i)=>v+p.ct[i]):p.st;let v;
   if(kind==="goals")v=s[2]+s[3]*.001-s[1]*1e-7;else if(kind==="assists")v=s[3]+s[2]*.001-s[1]*1e-7;else if(kind==="clean"){if(p.pos)continue;v=s[5]+p.r*.001}else if(kind==="rating"){if(!s[0]||!q.cup&&s[0]<need(c)||q.cup&&s[0]<4)continue;v=s[4]/s[0]+(q.strength?p.r*.17:0)}else if(kind==="value")v=this.value(p);else if(kind==="points")v=(s[2]*this.factor(c)*1.0);else v=p.r;if(v>0)out.push([v,p])}
  void min;return out.sort((a,b)=>b[0]-a[0]).slice(0,n).map(x=>({v:x[0],p:x[1]}))}
 factor(c){if(c.d===2)return .5;const l=this.base[c.c+1].lv;return l>15?2:l>12.6?1.5:1}
 /* ---------- end of the season ---------- */
 endSeason(){if(this.seasonEnd)return this.report;this.advance(D(this.year+1,5,31));const Y=this.year+1,A=[],R={year:Y,awards:A,champions:[],up:[],down:[],retired:[],free:0};this.order={};
  const give=(scope,area,name,x,val)=>{if(!x)return;const p=x.p||x,c=this.clubs[p.c],a={y:Y,scope,area,name,id:p.id,p:p.n,nat:p.nat,cid:c.id,c:c.n,v:val};A.push(a);p.aw.push([Y,name,area,val])};
  const avg=s=>+(s[4]/Math.max(1,s[0])).toFixed(2);
  for(const[c,d]of this.leagues()){const T=this.table(c,d),q={country:c,division:d},g=this.rank("goals",q,1)[0],s=this.rank("assists",q,1)[0],k=this.rank("clean",q,1)[0],b=this.rank("rating",q,1)[0],y=this.rank("rating",{...q,u21:1},1)[0],ar=c+(d===2?", Division 2":"");
   give("League",ar,"Golden Boot",g,g&&g.p.st[2]+" goals");give("League",ar,"Best Passer",s,s&&s.p.st[3]+" assists");give("League",ar,"Golden Glove",k,k&&k.p.st[5]+" clean sheets");give("League",ar,"Player of the Season",b,b&&"rating "+avg(b.p.st));give("League",ar,"Young Player of the Season",y,y&&"rating "+avg(y.p.st));
   const w=this.clubs[T[0].id];w.tro.push([Y,c+", Division "+d]);R.champions.push([c,d,w.id]);this.champs.push([Y,c+d,w.id,w.n]);if(d===1){this.order[c]=T.map(x=>x.id);const nc=this.nationalCup(c);nc.tro.push([Y,"National Cup, "+c]);R.champions.push([c,0,nc.id]);this.champs.push([Y,c+"0",nc.id,nc.n]);
     if(!this.order[c].slice(0,4).includes(nc.id)&&(CUPS[0].take[c]||0)<4){const o=this.order[c].filter(i=>i!==nc.id);o.splice(CUPS[0].take[c]||0,0,nc.id);this.order[c]=o.filter(i=>this.clubs[i].d===1||i===nc.id)}}}
  for(const ct of["Europe","South America","North America","Asia"]){const q={continent:ct},f=this.rank("points",q,1)[0],a=this.rank("assists",{...q,division:1},400).sort((x,y)=>y.p.st[3]*this.factor(this.clubs[y.p.c])-x.p.st[3]*this.factor(this.clubs[x.p.c]))[0],all=this.best(q,5),yg=this.best({...q,u21:1},1)[0],gk=this.best({...q,pos:0},1)[0];
   give("Continent",ct,"Continental Golden Boot",f,f&&f.p.st[2]+" league goals");give("Continent",ct,"Continental Best Passer",a,a&&a.p.st[3]+" league assists");give("Continent",ct,"Continental Player of the Year",all[0],all[0]&&this.line(all[0].p));give("Continent",ct,"Continental Young Player",yg,yg&&this.line(yg.p));give("Continent",ct,"Continental Goalkeeper",gk,gk&&(gk.p.st[5]+gk.p.ct[5])+" clean sheets");}
  for(const c of this.cup){const K=CUPS.find(x=>x.k===c.k),ids=new Set(c.ids),L=this.p.filter(p=>p&&ids.has(p.c)),g=[...L].sort((a,b)=>b.ct[2]-a.ct[2]||b.ct[3]-a.ct[3]||a.ct[1]-b.ct[1])[0],s=[...L].sort((a,b)=>b.ct[3]-a.ct[3]||b.ct[2]-a.ct[2]||a.ct[1]-b.ct[1])[0];give("Cup",K.name,"Top Scorer",g,g.ct[2]+" goals");give("Cup",K.name,"Best Passer",s,s.ct[3]+" assists");const w=this.who(c,c.win);if(this.clubs[c.win])this.clubs[c.win].tro.push([Y,K.name]);this.champs.push([Y,c.k,this.clubs[c.win]?c.win:0,w.n]);R.champions.push([K.name,-1,this.clubs[c.win]?c.win:0,w.n])}
  {const w=this.best({},1)[0],y=this.best({u21:1},1)[0],k=this.best({pos:0},1)[0],tot=p=>p.st[2]+p.ct[2],g=this.rank("goals",{all:1},300).sort((a,b)=>tot(b.p)*this.factor(this.clubs[b.p.c])-tot(a.p)*this.factor(this.clubs[a.p.c]))[0];give("World","World","World Player of the Year",w,w&&this.line(w.p));give("World","World","World Young Player",y,y&&this.line(y.p));give("World","World","World Goalkeeper",k,k&&(k.p.st[5]+k.p.ct[5])+" clean sheets");give("World","World","World Top Scorer",g,g&&tot(g.p)+" goals in all competitions")}
  this.awards.push(...A);
  // national teams: 23 players of each country, eight to twelve matches a year
  for(const n of this.nations){const L=this.p.filter(p=>p&&!p.me&&p.nat===n&&(p.out||0)<=this.now).sort((a,b)=>b.r-a.r+(b.st[0]>10)-(a.st[0]>10)).slice(0,60),used=PO.map(()=>0),sq=L.filter(p=>used[p.pos]++<[3,2,2,4,2,3,2,2,2,3][p.pos]).slice(0,25);sq.forEach((p,i)=>{const m=i<11?7+Math.floor(this.r()*4):i<18?3+Math.floor(this.r()*4):Math.floor(this.r()*3);p.caps+=m;for(let k=0;k<m;k++)if(this.r()<W_SHOT[p.pos]*.045)p.cg++})}
  // money of the season
  for(const c of this.clubs)if(c)this.books(c);
  // everybody writes his season into his history
  for(const p of this.p)if(p&&p.c&&(p.st[0]||p.ct[0]||p.a<20)){const s=p.st,t=p.ct;p.h.push([Y,p.c,s[0]+t[0],s[2]+t[2],s[3]+t[3],s[0]+t[0]?+((s[4]+t[4])/(s[0]+t[0])).toFixed(2):0])}
  // promotion and relegation
  for(const c of Object.keys(MONEY)){const T1=this.table(c,1),T2=this.table(c,2),k=T1.length>=16?3:1;T1.forEach((t,i)=>this.clubs[t.id].h[this.clubs[t.id].h.length-1][2]=i+1);T2.forEach((t,i)=>this.clubs[t.id].h[this.clubs[t.id].h.length-1][2]=i+1);
   if(c==="USA"||c==="Mexico")continue;
   for(const t of T1.slice(-k)){this.clubs[t.id].nx=2;R.down.push(t.id)}for(const t of T2.slice(0,k)){this.clubs[t.id].nx=1;R.up.push(t.id)}}
  // retirement
  for(const p of this.p)if(p&&!p.me&&p.last)this.retire(p,R);
  // contracts end
  for(const p of this.p)if(p&&p.c&&!p.me&&p.y<=Y){const c=this.clubs[p.c],want=p.r>=c.lv-(p.a<22?4.5:1.9)&&p.a<35||p.a<21,stay=want&&this.r()<(p.r>c.lv+1.1?.72:.86)&&(c.model!=="Rebuild"||this.r()<.8);if(stay){p.y=Y+(p.a>31?1:2+Math.floor(this.r()*3));p.w=this.wage(p,c)}else{this.leave(p);p.free=Y;R.free++}}
  this.seasonEnd=1;this.report=R;return R}
 line(p){const s=p.st,t=p.ct;return p.pos===0?(s[5]+t[5])+" clean sheets":`${s[2]+t[2]} goals, ${s[3]+t[3]} assists`}
 best(q,n){const T={};for(const x of this.leagues()){const t=this.table(x[0],x[1]);t.forEach((r,i)=>T[r.id]=1-i/(t.length-1))}const bon={};for(const c of this.cup)for(const i in c.reach)if(+i>0)bon[i]=(bon[i]||0)+(c.k==="EU2"?.4:1)*(c.reach[i]+(c.win===+i?1.5:0))*.09;
  let top=0;for(const p of this.p)if(p&&p.st[0]>top)top=p.st[0];return this.rank("rating",{...q,all:1},1e5).filter(x=>x.p.st[0]>=Math.min(15,top*.5)).map(x=>{const c=this.clubs[x.p.c];return{p:x.p,v:x.v+(x.p.pos===9?0:x.p.pos>=6?.1:.2)+x.p.r*.17+T[c.id]*.25+(this.base[c.c+c.d].lv-14)*.07+(bon[c.id]||0)+(x.p.st[2]+x.p.st[3])*.006*this.factor(c)}}).sort((a,b)=>b.v-a.v).slice(0,n)}
 nationalCup(c){let T=this.mix(this.clubs.filter(x=>x&&x.c===c)).sort((a,b)=>b.lv-a.lv);let k=1;while(k*2<=T.length)k*=2;T=T.slice(0,k);while(T.length>1){this.mix(T);T=T.filter((_,i)=>i%2===0).map((a,i)=>{const b=T[2*i+1],s=this.goals(a.lv,b.lv,0);return s[0]>s[1]||s[0]===s[1]&&this.r()<.5?a:b})}return T[0]}
 /* income, costs, cash, stadium and business model of one club */
 books(c){const opening=c.cash;let stadium=0;const T=this.table(c.c,c.d),i=T.findIndex(t=>t.id===c.id),I=this.income(c,1-i/(T.length-1),this.prize(c.id)),w=this.wages(c),run=I.sum*.27+c.cap*18,youth=c.ac*c.ac*[0,900,260][c.d]*Math.min(1.6,MONEY[c.c][c.d-1][0]/40),over=c.cash+I.sum+c.earned-w-run-youth-c.spent-I.sum*.3,build=over>0?over*.7:0,res=I.sum+c.earned-w-run-youth-c.spent-build;c.cash+=res;
  const f=v=>Math.round(v);c.books={tv:f(I.tv),tickets:f(I.tickets),sponsors:f(I.sponsors),prizes:f(I.prizes),owner:f(I.owner),sales:f(c.earned),wages:f(w),run:f(run),youth:f(youth),buys:f(c.spent),build:f(build),result:f(res),cash:f(c.cash),crowd:I.crowd,price:+I.price.toFixed(1)};c.h.push([this.year+1,c.d,i+1,f(I.sum),f(res),c.model]);if(c.h.length>30)c.h.shift();
  // reputation follows the players, the table and the continental cups
  let e=0;for(const k of this.cup)if(c.id in k.t)e+=(k.k==="EU2"?.8:1.6)+(k.reach[c.id]||0)*(k.k==="EU2"?.5:1);const target=cl(c.lv*4.6+(c.d===1?4:-3)+e+(1-i/(T.length-1))*5,5,99);c.rep=+(c.rep+(target-c.rep)*.16).toFixed(1);
  c.fan=Math.round(c.fan*(1+cl((.5-i/(T.length-1))*.05+(c.rep-this.base[c.c+c.d].rep)*.0006,-.05,.05)));const top=Math.min(84000,MONEY[c.c][c.d-1][1]*3.1);if(c.fan>top)c.fan=Math.round(top);
  // stadium: full for three years and money in the bank = more seats
  if(c.work){c.work.left--;if(!c.work.left){c.cap+=c.work.seats;c.news="new stand";c.std2=c.work.seats;c.work=null}}else if(c.fan>c.cap*.95){c.wait++;const seats=Math.round(cl(c.cap*.18,400,14000)/100)*100,cost=seats*Math.max(700,Math.min(5200,MONEY[c.c][c.d-1][0]*34));if(c.wait>=3&&c.cash>cost*.55){c.work={seats,cost,left:2};c.cash-=cost;stadium=cost;c.wait=0}}else c.wait=0;
  c.ac=cl(+(c.ac+({"Talent factory":.7,"Members' club":.2,"Rebuild":-.2,"Big risk":-.7,"World brand":.2}[c.model]||0)+this.g(0,.8)+(60-c.ac)*.01).toFixed(1),10,99);
  const beforeChange=c.cash;
  this.change(c,I.sum);
  // Separate owner exits and debt relief from football operating income.
  const b=c.books;
  b.build+=stadium;
  b.adjustment=f(c.cash-beforeChange);
  b.cash=f(c.cash);
  b.result=b.cash-f(opening);
  c.h.at(-1)[4]=b.result;
 }
 change(c,I){const o=c.model,x=this.r();let n=o;if(c.cash<-.75*I&&o!=="Rich owner")n="Rebuild";else if(o==="Rebuild"&&c.cash>-.1*I)n=c.ac>c.rep+4?"Talent factory":"Steady club";else if(o==="Rich owner"&&x<.075){n=c.cash<0?"Rebuild":"Steady club";c.cash*=.6}else if(c.rep>=88&&!["World brand","Rich owner"].includes(o)&&x<.4)n="World brand";else if(o==="World brand"&&c.rep<80)n="Steady club";else if(o==="Big risk"&&c.cash>0&&x<.15)n="Steady club";else if(o==="Steady club"&&x<.055)n=x<.011?"Rich owner":x<.032?"Big risk":x<.04?"Smart trader":"Talent factory";else if(["Smart trader","Talent factory"].includes(o)&&x<.03)n="Steady club";
  if(n!==o){c.model=n;c.old=o;this.news.push({t:this.now,k:"model",cid:c.id,a:o,b:n})}
  if(c.cash<-1.6*I)c.cash=-1.6*I;
  if(this.r()<.16){c.boss=this.boss(c);c.boss.since=this.year+1}else c.boss.a++}
 /* ---------- players leave football ---------- */
 farewell(){for(const p of this.p)if(p&&!p.me&&p.a>=31){const gk=p.pos===0?2.5:0,a=p.a-gk,c=p.c?this.clubs[p.c]:null;let q=a<32?.015:a<33?.06:.10+(a-33)*.115;if(c&&p.r>c.lv+.3)q*=.55;if(p.st[0]<6)q+=.12;if(!c)q+=.35;if(p.a>=42)q=1;if(this.r()<q){p.last=this.year+1;this.news.push({t:this.now,k:"last",pid:p.id})}}}
 retire(p,R){const c=p.c?this.clubs[p.c]:null,tot=p.h.reduce((a,x)=>[a[0]+x[2],a[1]+x[3],a[2]+x[4]],[0,0,0]),past=this.past(p);for(const x of past){tot[0]+=x[2];tot[1]+=x[3];tot[2]+=x[4]}
  const g={id:p.id,n:p.n,nat:p.nat,pos:p.pos,a:p.a,y:this.year+1,cid:c?c.id:0,c:c?c.n:"No club",ap:tot[0],g:tot[1],as:tot[2],caps:p.caps,cg:p.cg,aw:p.aw.length,best:+(p.top||p.r).toFixed(1),left:p.a<30?1:0,after:p.a<30?"finds a job outside football":AFTER[Math.floor(hash(p.id,31)*AFTER.length)]};this.gone.push(g);if(R&&!g.left)R.retired.push(g);if((p.top||p.r)>17.2||p.aw.length>2||p.caps>80)this.legends.push({...g,aws:p.aw.slice(-12)});if(c)c.sq=c.sq.filter(x=>x!==p);else this.free=this.free.filter(x=>x!==p);this.p[p.id]=null}
 leave(p){const c=this.clubs[p.c];c.sq=c.sq.filter(x=>x!==p);p.was=c.id;p.c=0;this.free.push(p)}
 /* seasons before the game starts: invented once from the player's id, always the same */
 past(p){const o=[],L=this._pool||(this._pool={}),c0=this.clubs[p.c0];if(!c0||p.born)return o;const start=2026-(p.a0||(p.a0=p.a)),k=p.a0-18;let c=c0,moves=0;for(let i=0;i<k;i++){const age=p.a0-1-i,y=2026-i;if(i&&moves<5&&hash(p.id,40+i)<.27){const key=c0.c;L[key]=L[key]||this.clubs.filter(x=>x&&x.c===key);const T=L[key].concat(hash(p.id,60+i)<.3?this.clubs.filter(x=>x&&x.c===p.nat):[]);c=T[Math.floor(hash(p.id,80+i)*T.length)];moves++}const q=cl((age-16)/6,.15,1),ap=Math.round((8+hash(p.id,100+i)*28)*q),f=Math.pow(cl(p.s[1]-(age<23?(23-age)*.6:0),3,20)/12,2.2);o.push([y,c.id,ap,Math.round(ap*W_SHOT[p.pos]*.031*f*(.5+hash(p.id,120+i))),Math.round(ap*W_AST[p.pos]*.022*(.4+hash(p.id,140+i)*1.2)),+(6.35+hash(p.id,160+i)*.7).toFixed(2)])}void start;return o.reverse()}
 /* ---------- summer ---------- */
 summer(){this.year++;this.now=D(this.year,7,1);this.fresh=this.fresh.filter(x=>x.y>=this.year-1);this.deals=this.deals.filter(x=>x.t>=D(this.year-2,6,1));this.gone=this.gone.filter(x=>x.y>=this.year-3);
  for(const p of this.p)if(p){this.birthday(p);p.st=zero();p.ct=zero();p.out=0}
  for(const c of this.clubs)if(c){if(c.nx){c.d=c.nx;c.nx=0}}this._n=null;for(const c of this.clubs)if(c)this.level(c);this.steer();for(const c of this.clubs)if(c)this.level(c);
  for(const c of this.clubs)if(c)this.youth(c);for(const c of this.clubs)if(c){this.level(c);this.budget(c,this.dynamicBudgets ? .5*c.last+.5*this.income(c,.5,0).sum : c.last);c.spent=c.earned=0}
  // Reprice new offers gradually using recurring income, excluding sales and prizes.
  if(this.dynamicBudgets)for(const [country,division] of this.leagues()){
   const clubs=this.league(country,division),key=country+division;
   const payroll=clubs.reduce((n,c)=>n+this.wages(c),0);
   const revenue=clubs.reduce((n,c)=>n+c.last,0);
   if(payroll>0)this.pay[key]*=cl(1+.25*(.48*revenue/payroll-1),.97,1.03);
  }
  this.market("summer");for(const p of[...this.free])if(!p.me&&(p.a>33||p.free<=this.year-1||p.a>24&&this.r()<.35||p.r<6.5&&p.a>20))this.retire(p);
  this.open();this.now=D(this.year,8,1)}
 birthday(p){const s=.55+.45*Math.min(1,(p.st[0]+p.ct[0])/30),a=p.a;if(p.me){p.a++;return}const rate=a<=20?.20:a<=23?.17:a<=26?.11:a<=29?.04:0,grow=Math.max(0,p.pot-p.r)*rate*s*(.8+this.r()*.4),start=31+(hash(p.id,21)-.5)*6+(p.pos===0?2.5:0),late=Math.max(0,a-start);for(let i=0;i<12;i++)p.s[i]=+cl(p.s[i]+grow-late*.13*AGEING[i],1,20).toFixed(2);p.r=+overall(p.s,p.pos).toFixed(2);p.top=Math.max(p.top||0,p.r);p.a++}
 /* keeps the level of every league over many years: a league that gets weaker gets a little more talent */
 steer(){for(const[c,d]of this.leagues()){const L=this.league(c,d),b=this.base[c+d],m=L.reduce((a,x)=>a+x.lv,0)/L.length;const dv=b.lv-m;this.adj[c+d]=cl(this.adj[c+d]*.7+dv*.5,-2,2.5);const sh=cl(dv*.4,-.22,.28);for(const x of L)for(const p of x.sq)if(p.a>20&&p.a<33&&!p.me){for(let i=0;i<(p.pos?11:12);i++)p.s[i]=+cl(p.s[i]+sh,1,19.7).toFixed(2);p.r=+overall(p.s,p.pos).toFixed(2)}for(const x of L)for(const p of x.sq)if(p.a<25&&!p.me)p.pot=+cl(p.pot+dv*.2,p.r,19.8).toFixed(2);const r=L.reduce((a,x)=>a+x.rep,0)/L.length;b.rep=r;b.w=L.reduce((a,x)=>a+Math.exp((x.rep-r)/9),0)/L.length}}
 youth(c){const M=MODELS[c.model],n=1+(this.r()<.35+c.ac/200?1:0)+(this.r()<.15?1:0)+(M.youth&&this.r()<M.youth*.5?1:0),need=PO.map((_,i)=>PLACES[i]+1.2-c.sq.filter(p=>p.pos===i).length);for(let i=0;i<n;i++){const k=need.map(x=>Math.max(.25,x)),t=k.reduce((a,b)=>a+b)*this.r();let u=t,pos=0;for(let j=0;j<10;j++)if((u-=k[j])<=0){pos=j;break}need[pos]--;this.boy(c,pos)}}
 boy(c,pos,age){const nat=this.r()<Math.max(.5,MONEY[c.c][c.d-1][2]+.12)?c.c:this.r()<.35?this.pick(["Nigeria","Senegal","Brazil","Argentina","France"]):this.pick(ROUTES[c.c]),a=age||16+(this.r()<.45?1:0),b=this.base[c.c+c.d],mid=b.lv*.82+(c.lv-b.lv)*.45+(c.ac-55)*.03+this.adj[c.c+c.d],pot=cl(this.g(mid+.55,1.75)+(this.r()<.012?this.r()*3:0),5,19.8),r=cl(pot-(a<18?5.6:a<20?4:2.2)+this.g(0,.7),3.5,pot);
  const w=WL[pos],s=SK.map((k,i)=>r*(w[i]?1:pos===0?.45:.72)+this.g(0,1.3)+((NATION_SKILLS[nat]||{})[k]||0));s[11]=pos?1+this.r()*3:r+this.g(0,.8);const sh=r-overall(s,pos);for(let i=0;i<12;i++){if(w[i])s[i]+=sh;s[i]=+cl(s[i],1,20).toFixed(2)}
  let n=this.person(nat);if(this.r()<.3&&["Spain","Mexico","Argentina","Uruguay","Brazil","Portugal"].includes(nat)){const l=this.pick(this.names[nat][1]);if(!n.includes(l))n+=" "+l}
  const p={id:this.p.length,n,nat,pos,a,pot:+pot.toFixed(1),s,c:c.id,c0:c.id,born:this.year};this.dress(p);p.y=this.year+3;p.w=this.wage(p,c,.5);this.p.push(p);c.sq.push(p);this.fresh.push({id:p.id,y:this.year,c:c.id});return p}
 /* ---------- transfers ---------- */
 market(when){const win=this.year+when,sum=when==="summer",from=sum?D(this.year,7,1):D(this.year+1,1,2),days=sum?41:29,by=PO.map(()=>[]);this.win=win;for(const p of this.p)if(p&&!p.me)by[p.pos].push(p);for(const b of by)b.sort((x,y)=>x.r-y.r);
  const find=(a,v)=>{let l=0,h=a.length;while(l<h){const m=l+h>>1;a[m].r<v?l=m+1:h=m}return l},busy=new Set();const order=this.clubs.filter(c=>c).map(c=>[c,this.r()*1.6-c.rep/99]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
  for(let turn=0;turn<(sum?4:1);turn++)for(const c of order){const M=MODELS[c.model];if(!sum&&this.r()<.5)continue;if(turn&&this.r()<(c.sq.length>25?.5:.15))continue;
   const cnt=c.by.map(x=>x.length),want=[];for(let i=0;i<10;i++){const lack=PLACES[i]-cnt[i],k=i===3?2:1,st=c.by[i][k-1],weak=st?c.lv-st.r:6;want.push([lack*2.2+Math.max(-1,weak)*1.3+this.r()*1.4-(cnt[i]>PLACES[i]+1?3:0),i,lack>0&&weak<.7])}
   want.sort((a,b)=>b[0]-a[0]);const[sc,pos,depth]=want[0];if(sc<(sum?.9:1.7)||c.sq.length>=30)continue;const k=pos===3?2:1,cur=c.by[pos][k-1],cr=cur?cur.r:c.lv-2,lo=depth?c.lv-2.4:Math.max(cr+.15,c.lv-1.3),hi=depth?c.lv+.4:c.lv+2.2,a=by[pos],i0=find(a,lo),i1=find(a,hi);if(i1<=i0)continue;
   const room=c.wb*1.08-this.wages(c),homeShare=c.sq.filter(p=>p.nat===c.c).length/Math.max(1,c.sq.length),target=MONEY[c.c][c.d-1][2];let best=null;
   for(let t=0;t<46;t++){const p=a[i0+Math.floor(this.r()*(i1-i0))];if(!p||p.c===c.id||busy.has(p.id)||p.last||p.a>34)continue;const s=p.c?this.clubs[p.c]:null;if(s&&s.sq.length<20)continue;if(s&&s.by[p.pos].length<=(p.pos===3?2:1)+(p.pos===0?1:0))continue;
    // Protect recent signings through the next window and avoid immediate buybacks.
    const lastMove=p.mv?.at(-1);
    if(lastMove && (from-lastMove[0]<210*DAY || (lastMove[1]===c.id && from-lastMove[0]<365*DAY)))continue;
    let fee=0;if(s){const key=s.xi.includes(p)&&p.r>s.lv,m=MODELS[s.model];fee=this.value(p)*m.sell*(key?1.22:.95)*(p.y<=this.year+(sum?1:1)?.72:1)*(s.rep>c.rep+4&&key?1.4:1)*(s.c===c.c&&s.d===c.d?1.12:1)*(.9+this.r()*.25);if(fee>c.tb||!sum&&key&&this.r()<.6)continue}
    const nw=this.wage(p,c);if(nw*52>Math.max(room,c.tb*.12)+(cur&&cur.y<=this.year+1?cur.w*26:0))continue;
    const home=p.nat===c.c?1:(ROUTES[p.nat]||[]).includes(c.c)?.45:0,love=(s?(c.rep-s.rep)/7:1.4)+Math.min(1.6,(nw/Math.max(60,p.w)-1)*.7)+home*.8+(p.r>c.lv-.3?.7:-.2)-(CONT[c.c]!==CONT[s?s.c:p.nat]?.5:0)+this.g(0,.8);if(love<.45)continue;
    // Reserve room for still-vacant starting positions. Teams in debt favour cheaper cover.
    const vacancies=cnt.reduce((n,count,i)=>n+(i!==pos&&count<(i===3?2:1)?1:0),0);
    if(fee>0 && fee>c.tb/(1+vacancies*.35))continue;
    const burden=nw*52/Math.max(1,c.wb), cost=burden*(c.cash<0?6:3);
    const age=p.a<M.age[0]?-(M.age[0]-p.a)*.25:p.a>M.age[1]?-(p.a-M.age[1])*.32:.3,score=(p.r-cr)*1.5-cost+(p.a<24?(p.pot-p.r)*.22*(M.age[0]<20?1.6:1):0)+age+(p.nat===c.c&&homeShare<target?1.7:p.nat===c.c?.3:homeShare<target-.08?-1.2:0)+home*.3-fee/Math.max(1,c.tb)*.9-(s?0:-.5)+this.r()*.8;if(!best||score>best[0])best=[score,p,fee,nw]}
   if(best&&best[0]>-.6)busy.add(best[1].id)&&this.deal(best[1],c,best[2],best[3],from+Math.floor(this.r()*days)*DAY)}
  // full squads get smaller, empty squads get free players or boys
  for(const c of this.clubs)if(c){for(let g=0;c.sq.length>(sum?27:29)&&g<12;g++){const x=c.sq.filter(p=>!p.me&&!busy.has(p.id)&&!p.last&&(!p.mv?.length||from-p.mv.at(-1)[0]>=210*DAY)&&c.by[p.pos].filter(q=>c.sq.includes(q)).length>PLACES[p.pos]-1).sort((a,b)=>(a.r+(a.a<21?(a.pot-a.r)*.75:0))-(b.r+(b.a<21?(b.pot-b.r)*.75:0)))[0];if(!x)break;busy.add(x.id);const L=order,to=L.slice(0,0);void to;let done=0;for(let t=0;t<14&&!done;t++){const d=this.clubs[1+Math.floor(this.r()*(this.clubs.length-1))];if(d&&d!==c&&d.lv<x.r+2.4&&d.lv>x.r-2.5&&d.sq.length<25&&(d.c===c.c||d.c===x.nat||(ROUTES[x.nat]||[]).includes(d.c))&&d.by[x.pos].length<=PLACES[x.pos]){const fee=this.value(x)*.6,wage=this.wage(x,d);
     if(fee>d.tb||this.wages(d)+52*wage>d.wb*1.08)continue;
     this.deal(x,d,fee,wage,from+Math.floor(this.r()*days)*DAY);done=1}}if(!done){this.leave(x);x.free=this.year;this.level(c)}}
   }
  if(sum)for(const c of this.mix(this.clubs.filter(c=>c)))for(let i=0;i<10;i++){let n=c.sq.filter(p=>p.pos===i).length;const min=i===0?2:i===3?4:i===5?2:1;while(n<min||(i===9&&c.sq.length<22)){const f=this.free.filter(p=>p.pos===i&&!p.last&&p.was!==c.id&&this.wage(p,c)*52+this.wages(c)<=c.wb*1.08&&p.r>c.lv-3.4&&p.r<c.lv+1).sort((a,b)=>b.r+(b.nat===c.c?1:0)-a.r-(a.nat===c.c?1:0))[0];if(f)this.deal(f,c,0,this.wage(f,c),from+(20+Math.floor(this.r()*20))*DAY);else this.boy(c,i,18+Math.floor(this.r()*2));n++;if(i===9&&n>12)break}}
  for(const c of this.clubs)if(c)this.level(c)}
 deal(p,c,fee,w,t){fee=fee?+fee.toPrecision(2):0;if(this.dynamicBudgets)fee=Math.min(fee,Math.max(0,Math.floor(c.tb)));const s=p.c?this.clubs[p.c]:null;if(s){s.sq=s.sq.filter(x=>x!==p);s.earned+=fee;s.tb+=fee*MODELS[s.model].back;this.level(s)}else this.free=this.free.filter(x=>x!==p);p.w=w;p.c=c.id;p.y=this.year+(p.a>31?1+Math.floor(this.r()*2):3+Math.floor(this.r()*3));c.sq.push(p);c.spent+=fee;c.tb-=fee;p.mv=(p.mv||[]).concat([[t,s?s.id:0,c.id,fee]]).slice(-8);this.deals.push({t,p:p.id,n:p.n,f:s?s.id:0,to:c.id,fee});this.level(c)}
 /* ---------- small helpers for the screens ---------- */
 stars(p,c){const l=c?c.lv:this.base["Belgium1"].lv;return cl(Math.round((3+(p.r-l)*.55)*2)/2,.5,5)}
 traits(p){if(!p.pos)return[["Fast off his line",0],["Calm with the ball at his feet",9],["Strong in the air",8],["Organises the defence",5]].map(x=>[x[0],p.s[x[1]]]).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);const m=p.s.slice(0,11).reduce((a,b)=>a+b)/11;return TRAITS.map((t,i)=>[t[1],p.s[SK.indexOf(t[0])]-m]).sort((a,b)=>b[1]-a[1]).filter(x=>x[1]>.6).slice(0,3).map(x=>x[0])}
 char(p){return CHAR[Math.floor(hash(p.id,51)*8)]}
 body(p){return{h:Math.round(HEIGHT[p.pos]+(hash(p.id,52)-.5)*16),foot:hash(p.id,53)<(p.pos===2||p.pos===8?.8:.18)?"Left":hash(p.id,54)<.12?"Both":"Right"}}
 /* how well he knows other positions, 0-100 (same start values as training.py) */
 knows(p){const N={RB:{LB:60,CB:50,RW:50,DM:40},LB:{RB:60,CB:50,LW:50,DM:40},CB:{DM:50,RB:45,LB:45},DM:{CM:70,CB:50,RB:35,LB:35},CM:{DM:65,AM:60},AM:{CM:60,RW:50,LW:50,ST:45},RW:{LW:75,AM:50,ST:50,RB:35},LW:{RW:75,AM:50,ST:50,LB:35},ST:{AM:45,RW:45,LW:45},GK:{}}[PO[p.pos]],o={[PO[p.pos]]:100};for(const k in N)o[k]=Math.round(cl(N[k]+(hash(p.id,70+PO.indexOf(k))-.5)*36+Math.max(0,p.a-22)*1.5,10,95));return o}
 search(t,n=12){const f=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),q=f(t.trim());if(q.length<2)return{clubs:[],players:[]};return{clubs:this.clubs.filter(c=>c&&f(c.n).includes(q)).sort((a,b)=>b.rep-a.rep).slice(0,6),players:this.p.filter(p=>p&&f(p.n).includes(q)).sort((a,b)=>b.r-a.r).slice(0,n)}}
 /* ---------- save and load ---------- */
 pack(){const P=this.p.map(p=>p?[p.n,this.nations.indexOf(p.nat),p.pos,p.a,p.pot,p.s.map(x=>Math.round(x*10)).join(),p.c,p.c0,p.w,p.y,p.st.map(x=>Math.round(x*10)).join(),p.ct[0]?p.ct.map(x=>Math.round(x*10)).join():0,p.h.length?p.h.map(x=>x.join()).join(";"):0,p.aw.length?p.aw:0,p.caps,p.cg,p.free,p.born||0,p.a0||0,p.me?1:0,p.last||0,p.mv||0,p.out>this.now?p.out:0,p.was||0,p.top||0]:0),C=this.clubs.map(c=>{if(!c)return 0;const{sq,by,xi,...o}=c;return o}),{p,clubs,names,free,_pool,_n,...o}=this;return JSON.stringify({o,C,P})}
 static load(s,names){const x=typeof s==="string"?JSON.parse(s):s,w=Object.assign(new World(),x.o);w.names=names;w.free=[];w.clubs=x.C.map(c=>c?{...c,sq:[]}:null);const n=s=>s.split(",").map(v=>v/10);w.p=x.P.map((a,id)=>{if(!a)return null;const p={id,n:a[0],nat:w.nations[a[1]],pos:a[2],a:a[3],pot:a[4],s:n(a[5]),c:a[6],c0:a[7],w:a[8],y:a[9],st:n(a[10]),ct:a[11]?n(a[11]):zero(),h:a[12]?a[12].split(";").map(h=>h.split(",").map(Number)):[],aw:a[13]||[],caps:a[14],cg:a[15],free:a[16]};if(a[17])p.born=a[17];if(a[18])p.a0=a[18];if(a[19])p.me=1;if(a[20])p.last=a[20];if(a[21])p.mv=a[21];if(a[22])p.out=a[22];if(a[23])p.was=a[23];if(a[24])p.top=a[24];p.r=+overall(p.s,p.pos).toFixed(2);if(p.c)w.clubs[p.c].sq.push(p);else w.free.push(p);return p});for(const c of w.clubs)if(c)w.level(c);return w}
}
Object.assign(World,{SK,PO,WT,MODELS,CUPS,CONT,MONEY,NEAR,PLACES,iso});
root.World=World;if(typeof module!=="undefined")module.exports=World;
})(typeof window!=="undefined"?window:globalThis);
