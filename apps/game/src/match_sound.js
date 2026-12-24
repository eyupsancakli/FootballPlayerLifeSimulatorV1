/* FPS 27 match sound. Everything is made in the browser, so there are no sound files and no licences.
   const snd=new MatchSound({on:true,volume:.6,crowd:true,effects:true});
   snd.start(homeCrowd) stop() hush(true|false) kick(power) shot() post() save() ooh() goal(mine) whistle("start"|"foul"|"half"|"full")
   snd.set({on,volume,crowd,effects}) changes the settings at once. Call start() after a click, because browsers ask for it. */
(function(root){
"use strict";
class MatchSound{
 constructor(o={}){this.o={on:true,volume:.6,crowd:true,effects:true,...o};this.c=null;this.live=false;this.lastKick=-1}
 ctx(c){if(!this.c){const C=root.AudioContext||root.webkitAudioContext;if(!c&&!C)return false;this.c=c||new C();const x=this.c;this.out=x.createGain();this.out.gain.value=this.o.on?this.o.volume:0;const l=x.createDynamicsCompressor();l.threshold.value=-14;l.ratio.value=6;this.out.connect(l);l.connect(x.destination);
   this.fx=x.createGain();this.fx.connect(this.out);this.cr=x.createGain();this.cr.connect(this.out);this.levels();
   const n=x.sampleRate*4,b=x.createBuffer(2,n,x.sampleRate);let s=5;for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let p=0;for(let i=0;i<n;i++){s=(s*16807)%2147483647;const w=s/1073741823.5-1;p=.97*p+.03*w;d[i]=w*.35+p*3}for(let i=0;i<4000;i++){const k=i/4000;d[i]=d[i]*k+d[n-4000+i]*(1-k)}}this.noise=b}return true}
 levels(){this.fx.gain.value=this.o.effects?1:0;this.cr.gain.value=this.o.crowd?1:0}
 set(o){Object.assign(this.o,o);if(this.c){this.levels();this.out.gain.setTargetAtTime(this.o.on&&!this.hushed?this.o.volume:0,this.c.currentTime,.04)}}
 hush(h){this.hushed=h;if(this.c)this.set({})}
 ok(){return this.c&&this.o.on&&!this.hushed}
 src(loop,rate=1){const s=this.c.createBufferSource();s.buffer=this.noise;s.loop=loop;s.playbackRate.value=rate;return s}
 band(f,q,type="bandpass"){const b=this.c.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b}
 start(home=true){if(!this.ctx())return;if(this.c.resume)this.c.resume();this.hushed=false;this.set({});if(this.live)return;this.live=true;const c=this.c,t=c.currentTime;this.home=home;
  this.bed=c.createGain();this.bed.gain.setValueAtTime(0,t);this.bed.gain.linearRampToValueAtTime(home?.2:.15,t+1.5);this.bed.connect(this.cr);this.parts=[];
  for(const[f,q,g,r]of[[320,.7,.9,.9],[750,.9,.6,1.05],[1500,1.1,.22,1]]){const s=this.src(true,r),b=this.band(f,q),a=c.createGain(),l=c.createOscillator(),m=c.createGain();a.gain.value=g;l.frequency.value=.07+f/9000;m.gain.value=g*.35;l.connect(m);m.connect(a.gain);s.connect(b);b.connect(a);a.connect(this.bed);s.start(t,Math.random()*3);l.start(t);this.parts.push(s,l)}}
 stop(){if(!this.live)return;this.live=false;const t=this.c.currentTime,p=this.parts;this.bed.gain.cancelScheduledValues(t);this.bed.gain.setTargetAtTime(0,t,.35);for(const s of p)s.stop(t+2.2)}
 // a short piece of noise with its own loudness curve: used for the crowd
 swell(f0,f1,q,peak,up,hold,down,rate=1){const c=this.c,t=c.currentTime+.01,s=this.src(true,rate),b=this.band(f0,q),g=c.createGain(),T=up+hold+down;b.frequency.setValueAtTime(f0,t);b.frequency.linearRampToValueAtTime(f1,t+T);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+up);g.gain.setValueAtTime(peak,t+up+hold);g.gain.exponentialRampToValueAtTime(.0001,t+T);s.connect(b);b.connect(g);g.connect(this.cr);s.start(t,(f0*7%300)/100);s.stop(t+T+.05)}
 goal(mine){if(!this.ok())return;const k=mine?1:.5;this.swell(500,900,.8,.85*k,.18,1.5,3.2);this.swell(1100,1500,1,.5*k,.25,1.2,2.6,1.1);this.swell(2300,2000,1.4,.16*k,.1,.7,1.6,1.2)}
 ooh(){if(!this.ok())return;this.swell(720,380,1.6,.5,.14,.25,1);this.swell(1250,800,2,.22,.14,.2,.8)}
 save(){if(!this.ok())return;this.thump(120,.5,.09);this.swell(600,480,1.2,.3,.12,.2,.9)}
 thump(f,g,d){const c=this.c,t=c.currentTime,o=c.createOscillator(),a=c.createGain();o.frequency.setValueAtTime(f*1.9,t);o.frequency.exponentialRampToValueAtTime(f,t+.05);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);a.connect(this.fx);o.start(t);o.stop(t+d+.02);
  const s=this.src(false),b=this.band(1800,.8),h=c.createGain();h.gain.setValueAtTime(g*.35,t);h.gain.exponentialRampToValueAtTime(.0001,t+.025);s.connect(b);b.connect(h);h.connect(this.fx);s.start(t,1);s.stop(t+.04)}
 kick(p=.5){if(!this.ok())return;const n=this.c.currentTime;if(n-this.lastKick<.13)return;this.lastKick=n;this.thump(85+p*30,.1+p*.22,.09)}
 shot(){if(!this.ok())return;this.lastKick=this.c.currentTime;this.thump(75,.6,.15)}
 post(){if(!this.ok())return;const c=this.c,t=c.currentTime;for(const[f,g]of[[870,.3],[1390,.18],[2210,.1]]){const o=c.createOscillator(),a=c.createGain();o.type="triangle";o.frequency.value=f;a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0001,t+.55);o.connect(a);a.connect(this.fx);o.start(t);o.stop(t+.6)}this.ooh()}
 blow(t,d){const c=this.c,g=c.createGain(),tr=c.createOscillator(),m=c.createGain(),b=this.band(2700,1.2);tr.frequency.value=34;m.gain.value=.05;tr.connect(m);m.connect(g.gain);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.025);g.gain.setValueAtTime(.12,t+d-.05);g.gain.linearRampToValueAtTime(0,t+d);for(const f of[2480,2790]){const o=c.createOscillator();o.type="triangle";o.frequency.value=f;o.connect(b);o.start(t);o.stop(t+d+.02)}b.connect(g);g.connect(this.fx);tr.start(t);tr.stop(t+d+.02);
  // the pea inside the whistle stops together with the air
  m.gain.setValueAtTime(.05,t+d-.05);m.gain.linearRampToValueAtTime(0,t+d)}
 whistle(k){if(!this.ok())return;const t=this.c.currentTime+.02;for(const[a,d]of({start:[[0,.55]],foul:[[0,.28]],half:[[0,.4],[.55,.75]],full:[[0,.35],[.5,.35],[1,1.1]]})[k]||[[0,.3]])this.blow(t+a,d)}
}
root.MatchSound=MatchSound;
})(typeof window!=="undefined"?window:globalThis);
