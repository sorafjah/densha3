// 電車の重さ。力行もブレーキも遅れて効き、止まりぎわは強さがそのまま揺れになる
import{grade,kap,limAt,clamp}from'./line.js';
export const LV={n:{p:3,b:5},h:{p:5,b:7}};// レバーの段数
export const EB=99;
export class Phys{
 constructor(s=0){this.s=s;this.reset(s);this.wet=0;this.cap=1e9}
 reset(s){this.s=s;this.v=0;this.a=0;this.tr=0;this.bc=0;this.cmdT=0;this.cmdB=0;this.eb=false;this.slip=0;this.spin=0;this.odo=0;this.jerk=0;this.af=0;this.hold=true;this.stopA=0;this.dead=0}
 /** t: 力行0..1, b: ブレーキ0..1, eb: 非常 */
 cmd(t,b,eb=false){this.cmdT=eb?0:t;this.cmdB=eb?1.28:b;this.eb=eb}
 static tract(v,n){const k=v*3.6,base=.92*n*Math.min(1,.45+n*.62);return base*Math.min(1,38/Math.max(k,1))*(k>62?Math.max(.25,1-(k-62)/70):1)}
 static res(v){const k=v*3.6;return .018+.00016*k+.0000042*k*k}
 static brk(b,v){return 1.12*b*(1+.13*Math.max(0,1-v/3.2))}
 step(dt){// dt<=1/60
  const o=this;
  let t=o.cmdB>.01?0:o.cmdT;if(o.v*3.6>o.cap)t=0;
  o.tr+=clamp(t-o.tr,-2.2*dt,.75*dt);
  const db=o.cmdB-o.bc;if(o.cmdB>.02&&o.bc<.02){o.dead+=dt;if(o.dead>.16)o.bc=.03}else o.dead=0;
  if(o.bc>=.02||o.cmdB<.02)o.bc=Math.max(0,o.bc+(db>0?Math.min(db*2.6,.95):Math.max(db*2.3,-1.15))*dt);
  if(o.cmdB<.02&&o.bc<.004)o.bc=0;
  let f=Phys.tract(o.v,o.tr),b=Phys.brk(o.bc,o.v);
  if(o.wet){const mu=.80-.05*Math.sin(o.s*.031)-.05*Math.sin(o.s*.0113);
   if(b>mu&&o.v>2.2)o.slip=Math.min(1,o.slip+dt*2.4);else o.slip=Math.max(0,o.slip-dt*(b<mu*.8?2.2:.35));b*=1-.42*o.slip;
   const mt=.62;if(f>mt&&o.v<11)o.spin=Math.min(1,o.spin+dt*3);else o.spin=Math.max(0,o.spin-dt*2.4);f*=1-.6*o.spin}else o.slip=o.spin=0;
  let g=-9.8*grade(o.s-40),r=Phys.res(o.v)+Math.abs(kap(o.s-40))*2.4,a;
  if(o.v<=0){// 止まっている
   if(f+g>r+b){a=f+g-r-b;}else if(-g>r+b&&f<.02&&o.cmdT>0){a=0}else a=0;o.hold=a===0}else a=f+g-r-b;
  const pv=o.v;o.v=Math.max(0,o.v+a*dt);if(pv>0&&o.v===0){o.stopA=-a;a=0}
  const ds=(pv+o.v)/2*dt;o.s+=ds;o.odo+=ds;o.a=(o.v-pv)/dt;
  const na=o.af+(o.a-o.af)*(1-Math.exp(-dt*7));o.jerk=(na-o.af)/dt;o.af=na}
 /** いまの操作のまま進んだら止まる位置 */
 predict(max=900){if(this.v<.05)return this.s;let v=this.v,b=this.bc,s=this.s,c=this.cmdB,sl=this.slip;const h=.1;for(let i=0;i<700;i++){const d=c-b;b=Math.max(0,b+(d>0?Math.min(d*2.6,.95):Math.max(d*2.3,-1.15))*h);const a=Phys.brk(b,v)*(1-.42*sl)+Phys.res(v)+9.8*grade(s-40);const nv=v-a*h;if(nv<=0)return s+v*v/2/Math.max(a,.02);s+=(v+nv)/2*h;v=nv;if(s-this.s>max)return s}return s}
}
/** 自動運転(試運転・タイトル・時刻表づくり用)。skill:停止直前の抜き */
export function auto(p,target,o={}){const left=target-p.s,v=p.v,k=v*3.6;let lim=limAt(p.s);for(let q=20;q<420;q+=20){const l=limAt(p.s+q);if(l<lim&&k>l&&(v*v-(l/3.6)**2)/2/q>.5)lim=Math.min(lim,l)}
 lim-=o.margin??2;const dec=o.dec??.72,need=left>0.02?v*v/2/left:2;
 if(p._b||need>dec*.97){p._b=true;if(v<.02)p._b=false;let b=(need-Phys.res(v)-9.8*grade(p.s-40))/1.12;if(v<1.6&&left<1.4)b=Math.min(b,.32);p.cmd(0,clamp(b,0,1));if(need<dec*.35&&left>30)p._b=false;return}
 if(k>lim+1.5)p.cmd(0,.28);else if(k<lim-2&&left>25+v*3)p.cmd(1,0);else if(left>8&&v<2.2)p.cmd(.4,0);else p.cmd(0,0)}
