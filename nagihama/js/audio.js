// 音はすべてその場で合成。モーター・レールの継ぎ目・ブレーキ・風・メロディ
import{clamp,mix}from'./line.js';
let ac,out,run,sfx,mus,amb,rev,nb,pk,ready=false;export let on=true;
const N={},R=Math.random,hz=m=>440*2**((m-69)/12);
export const node=()=>[ac,out];export const now=()=>ac?ac.currentTime:0;
const G=(v,d)=>{const g=ac.createGain();g.gain.value=v;g.connect(d);return g},F=(t,f,q,d)=>{const b=ac.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;b.connect(d);return b};
const loop=(b,d,rate=1)=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=rate;s.connect(d);s.start(0,R()*b.duration);return s};
export function start(){if(ac){ac.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();const C=ac.createDynamicsCompressor();C.threshold.value=-14;C.ratio.value=4;C.connect(ac.destination);out=G(on?.9:0,C);
 run=G(1,out);sfx=G(1,out);mus=G(.9,out);amb=G(1,out);
 const L=ac.sampleRate*3;nb=ac.createBuffer(1,L,ac.sampleRate);let d=nb.getChannelData(0);for(let i=0;i<L;i++)d[i]=R()*2-1;pk=ac.createBuffer(1,L,ac.sampleRate);d=pk.getChannelData(0);let l=0;for(let i=0;i<L;i++){l=l*.985+(R()*2-1)*.12;d[i]=l}for(let i=0;i<4000;i++){const t=i/4000;d[i]=d[i]*t+d[L-4000+i]*(1-t)}
 const ir=ac.createBuffer(2,ac.sampleRate*2.4,ac.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);for(let i=0;i<q.length;i++)q[i]=(R()*2-1)*Math.pow(1-i/q.length,2.6)*Math.exp(-i/ac.sampleRate*1.5)}const cv=ac.createConvolver();cv.buffer=ir;cv.connect(G(.5,out));rev=G(1,cv);
 // 走行音
 N.roarF=F('lowpass',300,.5,N.roarG=G(0,run));loop(pk,N.roarF);N.hissF=F('bandpass',1500,.6,N.hissG=G(0,run));loop(nb,N.hissF);N.windF=F('bandpass',500,.5,N.windG=G(0,run));loop(nb,N.windF);
 N.tun=G(0,rev);N.roarG.connect(N.tun);N.hissG.connect(N.tun);N.brg=G(0,run);const bf=F('bandpass',165,2.2,N.brg);loop(pk,bf,.9);const b2=F('bandpass',410,4,N.brg);loop(pk,b2,1.3);
 // モーター
 N.mF=F('lowpass',2200,.7,N.mG=G(0,run));N.mG.connect(G(.25,rev));N.o=[];for(const[t,v]of[['sawtooth',.30],['square',.12],['triangle',.40],['sine',.30]]){const o=ac.createOscillator();o.type=t;o.frequency.value=100;o.connect(G(v,N.mF));o.start();N.o.push(o)}
 N.gr=ac.createOscillator();N.gr.type='triangle';N.gr.connect(N.grG=G(0,run));N.gr.start();
 // ブレーキの鳴き
 N.sqG=G(0,run);const s1=F('bandpass',2350,26,N.sqG),s2=F('bandpass',3120,30,N.sqG),s3=F('bandpass',5200,5,G(.10,N.sqG));loop(nb,s1);loop(nb,s2);loop(nb,s3);N.gg=G(0,run);loop(nb,F('bandpass',900,.8,N.gg));
 N.cmp=G(0,run);for(const f of[59,118,177]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f+R();o.connect(F('lowpass',360,1,G(.12,N.cmp)));o.start()}
 // まわりの音
 N.rain=G(0,amb);loop(nb,F('bandpass',3400,.4,N.rain));loop(pk,F('lowpass',900,.4,G(.6,N.rain)));N.roof=G(0,amb);loop(nb,F('bandpass',780,.9,N.roof));
 N.sea=G(0,amb);N.seaF=F('lowpass',700,.4,N.sea);loop(nb,N.seaF);const lf=ac.createOscillator();lf.frequency.value=.13;const lg=G(260,N.seaF.frequency);lf.connect(lg);lf.start();
 N.riv=G(0,amb);loop(nb,F('bandpass',1100,.5,N.riv));N.crk=G(0,amb);const cr=ac.createOscillator();cr.frequency.value=4350;const cm=G(0,N.crk);cr.connect(cm);const cl=ac.createOscillator();cl.type='square';cl.frequency.value=17;const cl2=G(.5,cm.gain);cl.connect(cl2);cr.start();cl.start();
 N.pass=G(0,run);N.passF=F('bandpass',500,.6,N.pass);loop(pk,N.passF,1.4);ready=true}
export const mute=v=>{on=!v;if(out)out.gain.setTargetAtTime(on?.9:0,ac.currentTime,.05)};
export const suspend=v=>{if(ac)v?ac.suspend():ac.resume()};
const T=(p,v,k=.06)=>p.setTargetAtTime(v,ac.currentTime,k);
/** 毎フレーム。o:{v,tr,bc,tun,br,in(車内),rain,sea,riv,night,eveval,hold,wind} */
export function tick(o,dt){if(!ready)return;const v=o.v,k=v*3.6,I=o.in,f=clamp(v/22);T(run.gain,o.quiet?0:1,.2);
 T(N.roarG.gain,(.05+.9*f)*f*(I?.30:.46)*(1+o.tun*.35));T(N.roarF.frequency,90+k*(I?4.2:9)+o.tun*260);T(N.hissG.gain,f*f*(I?.020:.10));T(N.hissF.frequency,900+k*18);T(N.windG.gain,f*f*(I?.05:.03));T(N.windF.frequency,260+k*8);T(N.tun.gain,o.tun*.30,.15);T(N.brg.gain,o.br*f*1.5,.08);
 // 力行・電気ブレーキのうなり
 const reg=o.bc>.08&&k>7?Math.min(.8,o.bc+.2):0,p=Math.max(o.tr*(k>70?.45:1),reg);let c,h,amp=.115;const fe=k*1.55*(1+o.spin*.35);
 if(k<9){const st=[196,220,261.6,293.7,349.2,392,440][Math.min(6,Math.floor(k/9*7))];c=st;h=2}else if(k<20){c=440+(k-9)*3;h=1.5}else if(k<33){c=fe*15;h=2}else if(k<49){c=fe*9;h=3}else{c=fe*5;h=3;amp=.085}
 T(N.o[0].frequency,c,.012);T(N.o[1].frequency,c*h,.012);T(N.o[2].frequency,c*.5+fe*.5,.012);T(N.o[3].frequency,Math.max(30,fe*6),.02);T(N.mG.gain,k>.2||o.tr>.05?p*amp*(I?1:1.25):0,.05);T(N.mF.frequency,(I?900:1900)+k*12);
 T(N.gr.frequency,40+k*11.5,.03);T(N.grG.gain,clamp(k/60)*(I?.022:.034)*(.35+p));
 const sq=o.bc>.1&&v>.05?clamp(1-v/3.4)*clamp(o.bc*1.7)*clamp(v*2.2):0;T(N.sqG.gain,sq*(I?.55:1.0)*(o.rain?.5:1),.05);T(N.gg.gain,o.bc>.1?clamp(v/8)*o.bc*(I?.03:.06):0);T(N.cmp.gain,v<.3&&!o.quiet?(I?.10:.16):0,.5);
 T(N.rain.gain,o.rain*(1-o.tun)*(I?.012:.045),.2);T(N.roof.gain,o.rain*(1-o.tun)*(I?.03:0),.2);T(N.sea.gain,o.sea*(1-o.tun)*(I?.035:.09)*(1-f*.5),.4);T(N.riv.gain,o.riv*(1-o.tun)*(I?.01:.03),.4);T(N.crk.gain,o.night*(1-o.tun)*(1-f)*(I?.003:.010),.5);
 if(R()<dt*.16*(1-f*.7)&&o.bird&&!o.tun)bird(I);if(o.kana&&R()<dt*.22&&!o.tun)kana(I);if(o.sea>.5&&R()<dt*.10&&!o.night&&!o.rain)gull(I)}
const osc=(f,t,d,ty,v,dst,o={})=>{const s=ac.createOscillator(),g=ac.createGain();s.type=ty;s.frequency.setValueAtTime(f,t);if(o.sl)s.frequency.exponentialRampToValueAtTime(o.sl,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+(o.at||.004));if(o.rel){g.gain.setValueAtTime(v,t+d);g.gain.linearRampToValueAtTime(0,t+d+o.rel)}else g.gain.exponentialRampToValueAtTime(.0002,t+d);s.connect(g).connect(dst);s.start(t);s.stop(t+d+(o.rel||0)+.05)};
const nz=(t,d,ty,f0,f1,q,v,dst,at=.004)=>{const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;s.loop=true;b.type=ty;b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0003,t+d);s.connect(b).connect(g).connect(dst);s.start(t,R()*2);s.stop(t+d+.03)};
const bird=I=>{let t=ac.currentTime,f=3200+R()*1600;const n=2+R()*4|0;for(let i=0;i<n;i++)osc(f*(1+R()*.1),t+i*.13,.09,'sine',I?.006:.018,amb,{sl:f*(.72+R()*.5)})};
const kana=I=>{const t=ac.currentTime,v=I?.006:.017;for(let i=0;i<15;i++)osc(4500-i*28,t+i*(.085+i*.0045),.07,'sine',v*Math.sin(Math.PI*(i+1)/16),amb,{at:.012})};
const gull=I=>{const t=ac.currentTime,v=I?.006:.018;for(let i=0;i<3;i++)osc(1150-i*60,t+i*.34,.26,'sawtooth',v*.6,F('bandpass',1700,3,amb),{sl:760,at:.05})};
/** 車輪が継ぎ目を踏む */
export function joint(vol,far,br,I){if(!ready||vol<.01)return;const t=ac.currentTime+R()*.004,v=vol*(I?.8:1);osc(br?88:70,t,.13,'sine',.5*v,run,{sl:36});nz(t,.055,'bandpass',far?700:1250,420,1.1,.46*v,run);if(!far)nz(t,.018,'highpass',2600,2400,.7,.09*v,run);if(br){nz(t,.22,'bandpass',300,240,3.5,.6*v,run);osc(196,t,.30,'triangle',.06*v,run)}}
export function notch(b){if(!ready)return;const t=ac.currentTime;nz(t,.022,'bandpass',b?1900:2600,1500,2,.30,sfx);osc(b?190:240,t,.035,'square',.05,sfx)}
export function air(k){if(!ready)return;const t=ac.currentTime;if(k==='rel')nz(t,.75,'highpass',2600,1500,.4,.085,run,.03);else if(k==='app')nz(t,.28,'bandpass',1500,900,.6,.10,run,.02);else nz(t,1.3,'highpass',1700,900,.4,.17,run,.03)}
export function clunk(v){if(!ready)return;const t=ac.currentTime;osc(62,t,.34,'sine',.5*v,run,{sl:30});nz(t,.2,'lowpass',420,120,.8,.5*v,run);nz(t+.05,.5,'bandpass',900,500,1,.05*v,run)}
export function doors(open){if(!ready)return;const t=ac.currentTime;if(open){nz(t,.35,'highpass',2400,1400,.4,.10,sfx,.02);nz(t+.12,.75,'bandpass',420,650,.9,.16,sfx,.12);osc(88,t+.85,.12,'sine',.22,sfx)}else{for(let i=0;i<3;i++){osc(1318,t+i*.42,.34,'sine',.07,sfx);osc(1046,t+.2+i*.42,.34,'sine',.07,sfx)}nz(t+1.2,.8,'bandpass',640,420,.9,.16,sfx,.1);nz(t+1.25,.4,'highpass',2400,1200,.4,.08,sfx,.02);osc(82,t+2.0,.16,'sine',.42,sfx);nz(t+2.0,.08,'lowpass',900,300,1,.4,sfx)}}
export function bell2(){if(!ready)return;const t=ac.currentTime;for(const q of[0,.24])for(const[f,v]of[[2093,.13],[4400,.05],[6200,.025]])osc(f,t+q,.5,'sine',v,sfx)}
let hG;export function horn(d){if(!ready)return;const t=ac.currentTime;if(d){if(hG)return;hG=ac.createGain();hG.gain.setValueAtTime(0,t);hG.gain.linearRampToValueAtTime(.17,t+.07);const f=F('lowpass',1900,.8,hG);hG.connect(sfx);hG.connect(G(.8,rev));hG.s=[311,370,466,312.6].map(q=>{const o=ac.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(q*.93,t);o.frequency.linearRampToValueAtTime(q,t+.09);const g=G(.32,f);o.connect(g);o.start();return o})}else if(hG){const g=hG;hG=null;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t+.05,.05);g.s.forEach(o=>o.stop(t+.5))}}
let xt=0,xk=0;export function kankan(v,dop){if(!ready||v<.01)return;const t=ac.currentTime;if(t<xt)return;xt=t+.235;xk^=1;const f=(xk?742:698)*dop;osc(f,t,.30,'triangle',.14*v,sfx);osc(f*2.76,t,.16,'sine',.05*v,sfx);osc(f*5.4,t,.06,'sine',.025*v,sfx)}
export const passing=(v,f)=>{if(ready){T(N.pass.gain,v*.85,.04);T(N.passF.frequency,f,.05)}};
export function boom(v){if(!ready)return;const t=ac.currentTime;osc(58,t,.5,'sine',.55*v,run,{sl:26});nz(t,.45,'lowpass',500,90,.6,.75*v,run)}
// ---- 発車メロディ [拍,音,長さ]
const S=(a,l=.5)=>a.map((m,i)=>m&&[i*l,m,l]).filter(Boolean);
export const MEL=[
 {b:138,t:0,m:S([79,83,86,91,90,86,83,86,84,88,91,96,95,91,86,0,84,83,81,79,81,86,90,93,91,0,86,0,91]),c:[[0,[55,62,67]],[4,[60,64,67]],[8,[57,60,66]],[12,[55,62,71]]]},
 {b:112,t:1,m:S([74,78,81,86,85,81,83,86,90,88,85,81,79,83,86,88,86,83,81,86,90,93,0,0,93]),c:[[0,[50,57,66]],[3,[55,62,67]],[6,[52,59,67]],[9,[57,61,64]],[11,[50,57,66]]]},
 {b:92,t:2,m:[[0,76,1],[1,81,.5],[1.5,83,.5],[2,86,1.5],[3.5,83,.5],[4,81,1],[5,78,.5],[5.5,76,.5],[6,74,1.5],[7.5,76,.5],[8,78,1],[9,81,1],[10,76,2.5]],c:[[0,[45,57,64]],[2,[50,57,66]],[4,[42,54,61]],[6,[47,59,62]],[8,[50,57,66]],[10,[45,57,61]]]},
 {b:126,t:0,m:S([82,0,79,82,87,0,86,82,84,0,80,84,89,0,87,84,86,89,94,0,91,89,87,86,87,0,0,91,94]),c:[[0,[51,58,67]],[4,[56,60,63]],[8,[58,62,65]],[12,[51,58,67]]]},
 {b:96,t:1,m:[[0,72,.5],[.5,77,.5],[1,81,1],[2,79,.5],[2.5,77,.5],[3,76,1],[4,74,.5],[4.5,77,.5],[5,84,1],[6,82,.5],[6.5,81,.5],[7,79,1],[8,77,.5],[8.5,81,.5],[9,84,.75],[9.75,86,.25],[10,84,.5],[10.5,81,.5],[11,79,.5],[11.5,76,.5],[12,77,2.5]],c:[[0,[53,60,69]],[2,[48,60,67]],[4,[50,57,65]],[6,[46,58,65]],[8,[53,60,69]],[10,[48,58,64]],[12,[41,53,60]]]}];
const VO=[(m,t,l,v,d)=>{const f=hz(m);osc(f,t,1.1,'sine',.15*v,d);osc(f*2,t,.55,'sine',.05*v,d);osc(f*4.02,t,.16,'sine',.03*v,d);osc(f,t,.8,'triangle',.05*v,d)},(m,t,l,v,d)=>{const f=hz(m);osc(f,t,1.9,'sine',.15*v,d);osc(f*2.99,t,.4,'sine',.035*v,d);osc(f*2,t,1.2,'sine',.045*v,d)},(m,t,l,v,d)=>{const f=hz(m);osc(f,t,l*.9+.2,'triangle',.13*v,d,{at:.05,rel:.25});osc(f*2,t,l*.8,'sine',.03*v,d,{at:.06,rel:.2});nz(t,.14,'bandpass',f*2,f*2,5,.05*v,d,.02)}];
let mg;export function melody(i,vol=1){if(!ready)return 6;stopMel();const M=MEL[i],e=60/M.b,t0=ac.currentTime+.08;mg=G(1.35*vol,mus);mg.connect(G(.8,rev));let end=0;for(const[b,m,l]of M.m){VO[M.t](m,t0+b*e,l*e,1,mg);end=Math.max(end,(b+l)*e)}for(const[b,ch]of M.c)ch.forEach((m,j)=>VO[1](m,t0+b*e+j*.02,2*e,.42,mg));return end+.5}
export const melLen=i=>{const M=MEL[i],l=M.m[M.m.length-1];return(l[0]+l[2])*60/M.b+.4};
export function stopMel(q=.08){if(mg){mg.gain.setTargetAtTime(0,ac.currentTime,q);mg=null}}
/** 海に出たときの曲(終点のメロディをゆっくり) */
let sg;export function song(k=1,vol=1){if(!ready)return;stopSong();const M=MEL[4],e=60/66,t0=ac.currentTime+.15;sg=G(.0,mus);sg.gain.setTargetAtTime(1.25*vol,t0,.8);sg.connect(G(.9,rev));const lp=F('lowpass',1500,.4,sg);for(let r=0;r<k;r++){const o=t0+r*16*e;for(const[b,ch]of[...M.c,[14,[48,58,64]]]){ch.forEach((m,j)=>{for(const q of[-5,5]){const s=ac.createOscillator(),g=ac.createGain();s.type='sawtooth';s.frequency.value=hz(m+(j?0:0));s.detune.value=q;const t=o+b*e;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.034,t+.7);g.gain.linearRampToValueAtTime(.026,t+1.7*e);g.gain.linearRampToValueAtTime(0,t+2.5*e);s.connect(g).connect(lp);s.start(t);s.stop(t+2.6*e)}osc(hz(m+12),o+(b+j*.5+.5)*e,1.5,'sine',.045,sg);osc(hz(m+24),o+(b+j*.5+1.25)*e,1.2,'sine',.022,sg)})}for(const[b,m,l]of M.m){VO[1](m,o+b*e,l*e,.85,sg);if(r)VO[2](m-12,o+b*e,l*e,.5,sg)}}}
export function stopSong(q=1){if(sg){sg.gain.cancelScheduledValues(ac.currentTime);sg.gain.setTargetAtTime(0,ac.currentTime,q);sg=null}}
export function good(k){if(!ready)return;const t=ac.currentTime+.02,L=k>=3?[79,83,86,91,95,98]:k===2?[79,84,88,91]:k===1?[79,84]:[67,65];L.forEach((m,i)=>{VO[k?0:1](m,t+i*(k>=3?.075:.1),.3,k>=3?1.1:.8,sfx);if(k>=2)osc(hz(m+12),t+i*.08,1.6,'sine',.03,rev)});if(k>=3)for(let i=0;i<14;i++)osc(hz(98+[0,4,7,12,16][R()*5|0]),t+.4+i*.055,.5,'sine',.022,rev)}
export function tap(){if(ready)osc(880,ac.currentTime,.07,'triangle',.1,sfx)}
export function warn(){if(!ready)return;const t=ac.currentTime;for(let i=0;i<2;i++)osc(990,t+i*.16,.11,'square',.045,sfx)}
