/* FPS 27 match viewer, 2D.
   It plays a match that is already finished. It never decides a goal, a chance or a rating.
   new MatchViewer(canvas, match, {own:"home", you:"player id", onTick, onEvent, onEnd, onSound})
   Methods: play() pause() speed(1|2|4) mode("highlights"|"full") skip() replay(event) destroy()
   The format of "match" is described in the Update 5 document. */
(function(root){
"use strict";
const W=105,H=68,clamp=(v,a,b)=>v<a?a:v>b?b:v,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// places for a 4-3-3, seen by a team that attacks to the right
const SHAPE=[[5,34],[27,58],[20,43],[20,25],[27,10],[37,34],[47,47],[47,21],[65,57],[70,34],[65,11]];
const SHOTS={goal:1,save:1,miss:1,post:1,block:1};
class MatchViewer{
 constructor(cv,match,o={}){
  this.cv=cv;this.g=cv.getContext("2d");this.m=match;this.o=o;this.own=o.own||"home";this.r=rnd(match.seed||7);
  this.ev=match.events.map((e,i)=>({...e,i})).sort((a,b)=>a.half-b.half||a.min-b.min||a.i-b.i);
  this.clock=0;this.half=1;this.k=0;this.score={home:0,away:0};this.sp=1;this.md=o.mode||"highlights";this.running=false;this.over=false;this.time=0;this.flash=null;this.trail=[];
  this.T={};for(const s of["home","away"])this.T[s]={s,dir:s==="home"?1:-1,ps:match[s].lineup.map((id,i)=>this.mk(s,id,i))};
  this.ball={x:52.5,y:34,z:0};this.owner=null;this.cond=null;this.kick(match.kickoff||"home",true);
  this.gen=this.main();this.last=0;this.loop=this.loop.bind(this);
  this.ro=typeof ResizeObserver!=="undefined"?new ResizeObserver(()=>{this.size();this.draw()}):null;this.size();if(this.ro)this.ro.observe(cv.parentNode);this.draw();
 }
 mk(s,id,i){const p=this.m.players[id];return{id,s,i,no:p.no,name:p.short,x:52,y:34,vx:0,vy:0,to:null,ph:i*1.7}}
 P(s,id){return this.T[s].ps.find(p=>p.id===id)}
 opp(s){return s==="home"?"away":"home"}
 // own view of a team: x grows towards the goal it attacks
 fr(t,x,y){return t.dir>0?[x,y]:[W-x,H-y]}
 kick(s,now){for(const t of Object.values(this.T))t.ps.forEach((p,i)=>{let[x,y]=SHAPE[i];x=Math.min(x*.72,48);if(t.s===s&&i===9){x=51.5;y=34}const q=this.fr(t,x,y);if(now){p.x=q[0];p.y=q[1]}else p.to=[...q,26]});this.ks=s;if(now){this.ball={x:52.5,y:34,z:0};this.owner=this.T[s].ps[9]}}
 /* ---------- the director: small steps that wait for each other ---------- */
 wait(t){return dt=>(t-=dt)<=0}
 snd(k,v){if(!this.quiet&&this.o.onSound)this.o.onSound(k,v)}
 *pass(a,b,o={}){this.snd("kick",Math.min(1,dist(a,b)/35));const q=o.at,B=this.ball;this.owner=null;const x0=B.x,y0=B.y,d=Math.hypot((q?q[0]:b.x)-x0,(q?q[1]:b.y)-y0),T=d/(o.v||27)+.14;let t=0;if(q)b.to=[q[0],q[1],19];this.recv=b;this.lane={x0,y0,b,t:0};
  yield dt=>{t+=dt;const k=clamp(t/T,0,1),tx=q?q[0]:b.x,ty=q?q[1]:b.y;B.x=x0+(tx-x0)*k;B.y=y0+(ty-y0)*k;B.z=(o.h||0)*4*k*(1-k);return k>=1};
  this.recv=null;this.owner=b;if(!o.keep)b.to=null}
 *fly(x,y,v,h=0){const B=this.ball,x0=B.x,y0=B.y,T=Math.hypot(x-x0,y-y0)/v+.05;let t=0;this.owner=null;yield dt=>{t+=dt;const k=clamp(t/T,0,1);B.x=x0+(x-x0)*k;B.y=y0+(y-y0)*k;B.z=h*4*k*(1-k);return k>=1}}
 near(t,x,y,not){return t.ps.filter((p,i)=>i&&p!==not).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]}
 *win(t,not){const o=this.owner;if(o&&o.s===t.s&&o!==not)return;if(o&&o.s===t.s){yield*this.pass(o,this.near(t,o.x-t.dir*8,o.y,o));return}
  const b=this.near(t,this.ball.x,this.ball.y,not);if(o)yield*this.pass(o,b,{v:22});else this.owner=b}
 share(){const a=this.m.possession,i=clamp(Math.floor(this.clock/15),0,5);return a?a[i]/100:.5}
 *flow(){const o=this.owner||this.T.home.ps[5],t=this.T[o.s],r=this.r,ax=t.dir>0?o.x:W-o.x;
  o.to=[clamp(o.x+t.dir*(ax>78?-3:6),3,W-3),clamp(o.y+(r()-.5)*8,3,H-3),8];yield this.wait(.18+r()*.4);o.to=null;
  const sh=o.s==="home"?this.share():1-this.share();
  if(o.i&&(r()<.3*(1-sh)||ax>84)){const e=this.near(this.T[this.opp(o.s)],o.x+t.dir*7,o.y);yield*this.pass(o,e,{v:24});return}
  const c=t.ps.filter(p=>p!==o&&(p.i||ax<30)).map(p=>{const d=dist(o,p),f=(p.x-o.x)*t.dir,px=t.dir>0?p.x:W-p.x;return[p,(d<6||d>38?.05:1)*(f>0?1.35:.8)*(px>86?.1:1)*Math.exp(-Math.abs(d-16)/14)*(p.i?1:.25)]});
  let s=c.reduce((a,x)=>a+x[1],0)*r();for(const[p,w]of c)if((s-=w)<=0){yield*this.pass(o,p,{h:dist(o,p)>27?1:0});return}
  yield*this.pass(o,c[0][0])}
 big(e){return e.type==="goal"||e.type==="red"||(SHOTS[e.type]&&(e.xg>=.12||e.type==="post"||e.player===this.o.you))||e.player===this.o.you&&e.type==="yellow"}
 shown(e){return(SHOTS[e.type]||e.type==="yellow"||e.type==="red")&&(this.md==="full"||this.big(e))}
 emit(e){if(e.done)return;e.done=1;if(e.type==="goal")this.score[e.team]++;
  if(e.type==="sub"){const t=this.T[e.team],i=t.ps.findIndex(p=>p.id===e.player);if(i>=0){const o=t.ps[i],n=this.mk(e.team,e.on,i);n.x=o.x;n.y=o.y;t.ps[i]=n;if(this.owner===o)this.owner=n}}
  if(e.type==="red"){const t=this.T[e.team],p=this.P(e.team,e.player);if(p){p.off=1;if(this.owner===p)this.owner=this.near({ps:t.ps.filter(q=>!q.off)},p.x,p.y,p)}}
  if(!this.quiet&&this.o.onEvent)this.o.onEvent(e,this)}
 *shot(e){const t=this.T[e.team],u=this.T[this.opp(e.team)],r=rnd((this.m.seed||1)*31+e.i*977),K=u.ps[0],S=this.P(e.team,e.player);if(!S){this.emit(e);return}
  const sx=e.x??(88+r()*8),sy=e.y??(24+r()*20),wide=sy>34?1:-1;let A=e.assist&&this.P(e.team,e.assist);
  if(!A){const m=t.ps.filter(p=>p.i>4&&p!==S);A=m[Math.floor(r()*m.length)]}
  if(e.kind==="pen"){yield*this.win(t);this.owner=null;this.snd("whistle","foul");this.say("Penalty",e.team);const s=this.fr(t,94,34);this.ball={x:s[0],y:s[1],z:0};S.to=[...this.fr(t,90.5,34),24];for(const p of[...t.ps,...u.ps])if(p!==S&&p!==K&&(t.dir>0?p.x:W-p.x)>86)p.to=[...this.fr(t,84,p.y),24];K.to=[...this.fr(t,104,34),20];yield this.wait(1.5);S.to=[...s,16];yield this.wait(.35)}
  else{yield*this.win(t,S);let o=this.owner;const cross=r()<.45,px=clamp(sx-(cross?r()*6-1:9+r()*8),58,99),py=clamp(cross?34+wide*(20+r()*10):sy+(r()-.5)*20,4,64);
   S.to=[...this.fr(t,sx-9,sy+(r()-.5)*7),15];
   if(o!==A){A.to=[...this.fr(t,px-9,py),17];if(o.i<5&&r()<.7){const m=this.near(t,...this.fr(t,55,34),o);if(m!==A&&m!==S){yield*this.pass(o,m);o=m;yield this.wait(.12)}}yield*this.pass(o,A,{at:this.fr(t,px-8,py)})}
   A.to=[...this.fr(t,px,py),15];t.ps.forEach(p=>{if(p.i>7&&p!==S&&p!==A)p.to=[...this.fr(t,clamp(sx-1-p.i%3*3,70,97),clamp(34-(sy-34)*.6+(p.i-9)*7,16,52)),14]});yield this.wait(.55);S.to=[...this.fr(t,sx,sy),19];yield*this.pass(A,S,{at:this.fr(t,sx,sy),h:cross?1.6:0,v:cross?25:30});yield this.wait(.14)}
  this.snd("shot");const gy=34+(r()<.5?-1:1)*(1+r()*2.2);let q;
  if(e.type==="goal"){K.to=[...this.fr(t,103.6,34+(gy>34?-1:1)*(r()<.6?-1.2:1)),14];q=this.fr(t,106.4,gy);yield*this.fly(q[0],q[1],46,r()<.4?1:0);this.emit(e);this.snd("goal",e.team);if(!this.o.goalBand)this.say("GOAL",e.team,this.m.players[e.player].short);this.net=1;S.to=[...this.fr(t,98,sy>34?63:5),13];t.ps.forEach((p,i)=>{if(p!==S&&i)p.to=[...this.fr(t,95+(i%3)*1.8,(sy>34?61:7)+(i%4-1.5)*1.9),11]});yield this.wait(2.3);if(this.rep){return}this.kick(u.s);this.ball={x:52.5,y:34,z:0};this.owner=null;yield this.wait(1.1);for(const x of[t,u])x.ps.forEach(p=>p.to=null);this.owner=u.ps[9];return}
  if(e.type==="save"){const c=this.fr(t,102.8,clamp(gy,31.3,36.7));K.to=[...c,17];yield*this.fly(c[0],c[1],42);K.x=c[0];K.y=c[1];this.emit(e);this.snd("save");this.say("Saved",u.s);this.owner=K;K.to=null;yield this.wait(.6)}
  else if(e.type==="block"){const d=this.near(u,...this.fr(t,sx+4,sy+(34-sy)*.3)),c=this.fr(t,sx+4,sy+(34-sy)*.35);d.to=[...c,22];yield*this.fly(c[0],c[1],34);this.emit(e);const z=this.fr(t,clamp(sx-6,60,95),clamp(sy+wide*12,4,64));yield*this.fly(z[0],z[1],20,.6);d.to=null;this.owner=this.near(u,this.ball.x,this.ball.y)}
  else{const post=e.type==="post";q=this.fr(t,post?104.8:107.5,post?(gy>34?37.7:30.3):34+(gy>34?1:-1)*(4.8+r()*5));yield*this.fly(q[0],q[1],44,post?0:1.2);this.emit(e);this.snd(post?"post":"ooh");if(post){this.say("Off the post",e.team);const z=this.fr(t,92,34+wide*14);yield*this.fly(z[0],z[1],26);this.owner=this.near(u,this.ball.x,this.ball.y)}else{yield this.wait(.45);this.owner=K;const z=this.fr(t,100,34);K.to=[...z,20];yield this.wait(.4);K.to=null}}
  t.ps.forEach(p=>p.to=null)}
 *card(e){const t=this.T[e.team],u=this.T[this.opp(e.team)],p=this.P(e.team,e.player);if(!p){this.emit(e);return}yield*this.win(u);const v=this.owner;p.to=[v.x,v.y,20];v.to=[v.x,v.y,1];yield this.wait(.7);this.snd("whistle","foul");this.emit(e);p.card=e.type;yield this.wait(1.1);p.card=null;p.to=v.to=null}
 *main(){while(1){
   const e=this.ev[this.k];
   if(!e||e.half!==this.half){if(this.clock>=this.end()-.001){
     if(this.half===1){this.snd("whistle","half");this.say("Half-time",null);if(this.o.onEvent&&!this.quiet)this.o.onEvent({type:"half",half:1,min:this.clock},this);yield this.wait(1.4);this.half=2;this.clock=45;const s=this.opp(this.m.kickoff||"home");this.kick(s);this.owner=null;this.ball={x:52.5,y:34,z:0};yield this.wait(.9);for(const t of Object.values(this.T))t.ps.forEach(p=>p.to=null);this.owner=this.T[s].ps[9];this.snd("whistle","start");continue}
     this.snd("whistle","full");this.say("Full time",null);yield this.wait(1.9);this.finish();return}}
   else if(this.clock>=e.min-.001){this.k++;const show=this.shown(e);
     if(SHOTS[e.type]&&show){this.scene=1;yield*this.shot(e);this.scene=0}else if((e.type==="yellow"||e.type==="red")&&show){this.scene=1;yield*this.card(e);this.scene=0}else this.emit(e);continue}
   yield*this.flow()}}
 end(){return this.half===1?45+(this.m.added?.[0]||0):90+(this.m.added?.[1]||0)}
 finish(){if(this.over)return;this.over=true;this.running=false;if(this.o.onTick)this.o.onTick(this);if(this.o.onEnd)this.o.onEnd(this)}
 say(text,team,sub){if(!this.quiet)this.flash={text,team,sub,t:0}}
 /* ---------- one step of time ---------- */
 step(dt){this.time+=dt;if(!this.rep&&!this.scene&&!this.over){const c=this.clock+dt*(this.md==="full"?1.9:13);let lim=this.end();
   // small events pass by without a stop. The clock only waits for an event that will be shown
   for(let e;(e=this.ev[this.k])&&e.half===this.half&&e.min<=c;){if(this.shown(e)){lim=e.min;break}this.k++;this.emit(e)}
   this.clock=Math.min(c,lim)}
  if(this.gen){let n=0;while(n++<20){if(this.cond&&!this.cond(dt))break;const x=this.gen.next();if(x.done){this.gen=null;this.cond=null;break}this.cond=x.value;dt=0}dt=dt||1/60}
  this.move(1/60);if(this.flash&&(this.flash.t+=1/60)>(this.flash.text==="GOAL"?2.3:1.1))this.flash=null;if(this.net&&(this.net-=1/110)<0)this.net=0;if(this.lane&&(this.lane.t+=1/60)>.7)this.lane=null}
 move(dt){const B=this.ball,own=this.owner,at=own?own.s:this.recv?this.recv.s:null;
  for(const t of Object.values(this.T)){const u=this.T[this.opp(t.s)],bx=t.dir>0?B.x:W-B.x,by=t.dir>0?B.y:H-B.y,has=at===t.s;let pr=null;
   if(!has&&own){pr=t.ps.filter(p=>p.i&&!p.off&&!p.to).sort((a,b)=>dist(a,B)-dist(b,B))[0]}
   for(const p of t.ps){let x,y,v=8;if(p.off){p.x+=(52-p.x)*.03;p.y+=(-6-p.y)*.03;continue}
    if(p.to){x=p.to[0];y=p.to[1];v=p.to[2]}
    else{let[sx,sy]=SHAPE[p.i];if(!p.i){sx=3.5+bx*.09;sy=34+(by-34)*.12}
     else{sx=clamp(sx+(bx-52)*.5+(has?5:-6),9,has?93:80);sy=34+(sy-34)*(has?1:.8)+(by-34)*(has?.18:.3);sx+=Math.sin(this.time*.7+p.ph)*1.6;sy+=Math.cos(this.time*.6+p.ph*2)*1.8;v=Math.abs(sx-(t.dir>0?p.x:W-p.x))>9?12:7}
     [x,y]=this.fr(t,sx,sy);
     if(p===pr){x=B.x-t.dir*1.9;y=B.y+(p.i%2?.8:-.8);v=11}
     else if(!has&&p.i){const m=u.ps.filter(q=>q.i>4&&!q.off).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(m&&dist(m,p)<11){x+=(m.x-t.dir*2-x)*.35;y+=(m.y-y)*.45}}}
    const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy),s=Math.min(v,d*4.5),a=1-Math.pow(.0009,dt),ux=d>.01?dx/d*s:0,uy=d>.01?dy/d*s:0;p.vx+=(ux-p.vx)*a;p.vy+=(uy-p.vy)*a;p.x+=p.vx*dt;p.y+=p.vy*dt}}
  const all=[...this.T.home.ps,...this.T.away.ps];for(let i=0;i<22;i++)for(let j=i+1;j<22;j++){const a=all[i],b=all[j];if(!a||!b)continue;const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d<2.5&&d>.01){const k=(2.5-d)/d*.22;a.x-=dx*k;a.y-=dy*k;b.x+=dx*k;b.y+=dy*k}}
  if(own){const f=this.T[own.s].dir,sp=Math.hypot(own.vx,own.vy),nx=sp>1.5?own.vx/sp:f,ny=sp>1.5?own.vy/sp:0;B.x+=(own.x+nx*1.7-B.x)*.35;B.y+=(own.y+ny*1.7-B.y)*.35;B.z=0}
  this.trail.push([B.x,B.y]);if(this.trail.length>16)this.trail.shift()}
 /* ---------- control ---------- */
 play(){if(this.over&&!this.rep)return;if(!this.running){this.running=true;this.last=0;this.queueFrame()}}
 queueFrame(){if(this.frame==null)this.frame=requestAnimationFrame(this.loop)}
 pause(){this.running=false;if(this.frame!=null&&typeof cancelAnimationFrame==="function"){cancelAnimationFrame(this.frame);this.frame=null}}
 speed(n){this.sp=n}
 mode(m){this.md=m}
 loop(t){this.frame=null;if(!this.running)return;const dt=this.last?Math.min(.1,(t-this.last)/1000):1/60;this.last=t;this.acc=(this.acc||0)+dt*this.sp;while(this.acc>=1/60&&this.running){this.step(1/60);this.acc-=1/60}
  this.draw();if(this.running&&this.o.onTick&&!this.rep)this.o.onTick(this);if(this.running)this.queueFrame()}
 skip(){if(this.over)return;this.quiet=true;for(;this.k<=this.ev.length;this.k++)if(this.ev[this.k])this.emit(this.ev[this.k]);for(const e of this.ev)this.emit(e);this.half=2;this.clock=this.end();this.quiet=false;this.flash=null;this.finish();this.draw()}
 // shows one chance again, for the result board
 replay(i){const e=this.ev.find(x=>x.i===i);if(!e)return;for(const s of["home","away"]){const t=this.T[s];t.ps=this.m[s].lineup.map((id,k)=>this.mk(s,id,k));for(const x of this.ev)if(x.type==="sub"&&x.team===s&&(x.half<e.half||x.half===e.half&&x.min<=e.min)){const k=t.ps.findIndex(p=>p.id===x.player);if(k>=0)t.ps[k]=this.mk(s,x.on,k)}}
  this.kick(e.team,true);const T=this.T[e.team];this.owner=T.ps[6];this.ball={x:this.owner.x,y:this.owner.y,z:0};this.rep=e;this.flash=null;this.lane=null;this.trail=[];this.over=false;this.clock=e.min;this.half=e.half;this.cond=null;const me=this;
  this.gen=(function*(){yield me.wait(.35);yield*me.shot({...e,done:1});yield me.wait(.3);me.running=false;me.over=true;if(me.o.onReplayEnd)me.o.onReplayEnd()})();this.running=false;this.play()}
 destroy(){this.pause();this.gen=null;if(this.ro)this.ro.disconnect()}
 /* ---------- drawing ---------- */
 size(){const w=this.cv.parentNode.clientWidth||600;this.tall=w<560&&(root.innerWidth||0)<761;const h=Math.round(this.tall?Math.min(w*1.36,(root.innerHeight||800)*.56):w*.655),d=Math.min(2,root.devicePixelRatio||1);if(this.cv.width!==w*d||this.cv.height!==h*d){this.cv.width=w*d;this.cv.height=h*d}this.cv.style.width=w+"px";this.cv.style.height=h+"px";this.w=w;this.h=h;this.d=d;
  const L=this.tall?h:w,S=this.tall?w:h;this.k1=Math.min((L-8)/(W+5),(S-8)/(H+3));this.ox=(L-W*this.k1)/2;this.oy=(S-H*this.k1)/2}
 at(x,y){const a=this.ox+x*this.k1,b=this.oy+y*this.k1;return this.tall?[b,this.h-a]:[a,b]}
 draw(){const g=this.g,k=this.k1;g.setTransform(this.d,0,0,this.d,0,0);g.fillStyle="#0e3324";g.fillRect(0,0,this.w,this.h);
  const box=(x,y,w,h,f)=>{const a=this.at(x,y),b=this.at(x+w,y+h);const q=[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])];f?g.fillRect(...q):g.strokeRect(...q)},arc=(x,y,r,f)=>{const a=this.at(x,y);g.beginPath();g.arc(a[0],a[1],r*k,0,7);f?g.fill():g.stroke()};
  for(let i=0;i<10;i++){g.fillStyle=i%2?"#15412f":"#12392a";box(i*10.5,0,10.5,H,1)}
  g.strokeStyle="#7fae98";g.lineWidth=1.5;box(0,0,W,H);const m1=this.at(52.5,0),m2=this.at(52.5,H);g.beginPath();g.moveTo(...m1);g.lineTo(...m2);g.stroke();arc(52.5,34,9.15);box(0,13.8,16.5,40.4);box(W-16.5,13.8,16.5,40.4);box(0,24.8,5.5,18.4);box(W-5.5,24.8,5.5,18.4);g.fillStyle="#7fae98";arc(52.5,34,.4,1);arc(11,34,.35,1);arc(94,34,.35,1);
  g.strokeStyle="#e8f1f6";g.lineWidth=2.5;g.fillStyle="#ffffff22";for(const x of[-2.2,W]){box(x,30.34,2.2,7.32,1);box(x,30.34,2.2,7.32)}
  if(this.lane&&this.recv){const a=this.at(this.lane.x0,this.lane.y0),b=this.at(this.lane.b.x,this.lane.b.y);g.strokeStyle="#ffffff38";g.setLineDash([5,6]);g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.setLineDash([])}
  const R=clamp(k*1.62,8.5,15),fs=Math.round(R*1.12);g.textAlign="center";g.textBaseline="middle";
  const all=[...this.T.away.ps,...this.T.home.ps].filter(p=>!p.off).sort((a,b)=>(a.id===this.o.you)-(b.id===this.o.you));
  for(const p of all){const q=this.at(p.x,p.y),t=this.m[p.s],gk=p.i===0,me=p.id===this.o.you;g.fillStyle="#0006";g.beginPath();g.ellipse(q[0]+1.5,q[1]+R*.55,R*.95,R*.62,0,0,7);g.fill();
   g.fillStyle=gk?t.keeper||"#e8e25a":t.color;g.beginPath();g.arc(q[0],q[1],R,0,7);g.fill();g.lineWidth=me?3.5:1.5;g.strokeStyle="#07111b";g.stroke();if(!gk){g.lineWidth=R*.2;g.strokeStyle=t.ring||"#07111b";g.beginPath();g.arc(q[0],q[1],R*.86,0,7);g.stroke()}
   if(me){g.lineWidth=3;g.strokeStyle="#fff";g.beginPath();g.arc(q[0],q[1],R+2.5,0,7);g.stroke();g.lineWidth=1.5;g.strokeStyle="#ffffff90";g.beginPath();g.arc(q[0],q[1],R+6+Math.sin(this.time*3)*1.2,0,7);g.stroke()}
   g.fillStyle=gk?"#07111b":t.text||"#07111b";g.font=`700 ${fs}px "Barlow Condensed",Arial,sans-serif`;g.fillText(p.no,q[0],q[1]+.8);
   if(p.card){g.fillStyle=p.card==="red"?"#ff5a4e":"#ffd43b";g.fillRect(q[0]+R*.7,q[1]-R*2,R*.8,R*1.15)}}
  const lab=(p,b)=>{const q=this.at(p.x,p.y);g.font=`600 ${b?14:13}px Barlow,Arial,sans-serif`;const t=b?"You":p.name,w=g.measureText(t).width+10,x=clamp(q[0],w/2+2,this.w-w/2-2),y=clamp(q[1]+R+12,10,this.h-10);g.fillStyle=b?"#fff":"#07111bcc";g.fillRect(x-w/2,y-9,w,18);g.fillStyle=b?"#07111b":"#fff";g.fillText(t,x,y+.5)};
  const me=all.find(p=>p.id===this.o.you),w=this.owner||this.recv;if(w&&w!==me)lab(w);if(me)lab(me,1);
  const n=this.trail.length;for(let i=1;i<n;i++){const a=this.at(...this.trail[i-1]),b=this.at(...this.trail[i]);if(Math.hypot(a[0]-b[0],a[1]-b[1])>60)continue;g.strokeStyle=`rgba(255,255,255,${i/n*.35})`;g.lineWidth=3*i/n;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke()}
  const B=this.at(this.ball.x,this.ball.y),z=this.ball.z*9;g.fillStyle="#0007";g.beginPath();g.arc(B[0]+1+z*.5,B[1]+2+z*.5,R*.4,0,7);g.fill();g.fillStyle="#fff";g.strokeStyle="#07111b";g.lineWidth=1.3;g.beginPath();g.arc(B[0],B[1]-z,R*.43+z*.12,0,7);g.fill();g.stroke();
  if(this.flash&&!this.rep){const f=this.flash,G=f.text==="GOAL",c=f.team?this.m[f.team].color:"#f1f6fa",a=clamp((f.t-(G?.45:0))*6,0,1);if(a>0){
   // the goal card stands in the other half, so the ball in the net and the celebration stay visible
   const q=G?this.at(this.T[f.team].dir>0?25:80,34):[this.w/2,this.h*.13],w=Math.min(this.w-16,G?250:210),h=(G?104:42)*a;g.fillStyle=G?c:"#07111be6";g.beginPath();g.roundRect(clamp(q[0]-w/2,8,this.w-w-8),q[1]-h/2,w,h,8);g.fill();
   const x=clamp(q[0],w/2+8,this.w-w/2-8);g.fillStyle=G?(f.team&&this.m[f.team].text)||"#07111b":c;g.globalAlpha=a;g.font=`700 ${G?50:25}px "Barlow Condensed",Arial,sans-serif`;g.fillText(f.text,x,q[1]-(G?15:-1));if(f.sub){g.font='600 20px Barlow,Arial,sans-serif';g.fillText(f.sub,x,q[1]+27)}g.globalAlpha=1}}
 }
}
root.MatchViewer=MatchViewer;
})(typeof window!=="undefined"?window:globalThis);
