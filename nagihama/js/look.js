// 空・光・霧・水・仕上げの絵づくり
import*as THREE from'../lib/three.module.min.js';
import{pt,hdg,T0,T1,trackY}from'./line.js';
const C=h=>new THREE.Color(h),V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const SEAH=hdg(3560);// 海に出た時の向き
const az=(deg,el)=>{const a=SEAH+deg*Math.PI/180,e=el*Math.PI/180;return V(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e))};
export const SKY={
 day:{n:'昼',sun:az(62,47),sc:'#fff1d6',si:4.1,hs:'#b4d2f5',hg:'#a3a688',hi:2.1,zen:'#1f5fb8',mid:'#5ea6e6',hor:'#cfe6f3',glow:'#fff4d8',ga:.35,cl:'#ffffff',cs:'#92abc9',cov:.50,tower:1,fog:'#bcd9ec',fs:'#f4ead2',fd:.00026,mist:.00010,exp:.90,night:0,wet:0,sea:'#0b5f86',sh:'#35c2b8',env:.75,bloom:.18},
 eve:{n:'夕方',sun:az(36,7.5),sc:'#ff9c50',si:3.7,hs:'#a9a0cf',hg:'#a07a70',hi:1.75,zen:'#38508f',mid:'#a582a6',hor:'#ffb877',glow:'#ffcf80',ga:1.05,cl:'#ffc48c',cs:'#7d6a92',cov:.53,tower:.55,fog:'#d69c92',fs:'#ffb566',fd:.00036,mist:.00022,exp:.95,night:.42,wet:0,sea:'#2a4a70',sh:'#6f8f9c',env:.8,bloom:.34},
 rain:{n:'雨',sun:az(50,40),sc:'#c9d6df',si:.8,hs:'#bccbd4',hg:'#7d8a80',hi:2.7,zen:'#6d7f8d',mid:'#8496a2',hor:'#a9b7bd',glow:'#c5d0d4',ga:.12,cl:'#a4b1b9',cs:'#5c6b77',cov:.86,tower:0,fog:'#97a7ae',fs:'#a9b6bb',fd:.0011,mist:.0016,exp:1.15,night:.46,wet:1,sea:'#3b5963',sh:'#6d8d90',env:.8,bloom:.22},
 night:{n:'夜',sun:az(40,28),sc:'#9db8ff',si:.42,hs:'#4a66a0',hg:'#2c3850',hi:1.6,zen:'#060d22',mid:'#0f1f42',hor:'#2c3f66',glow:'#aebfe8',ga:.10,cl:'#3a4a70',cs:'#131d36',cov:.44,tower:.2,fog:'#1d2b49',fs:'#33456c',fd:.00042,mist:.00035,exp:1.18,night:1,wet:0,sea:'#071a30',sh:'#12324a',env:.5,bloom:.55}};
const P0=pt(T0,1.9,0,V(0,0,0)),P1=pt(T1,1.9,0,V(0,0,0)),dv=s=>V(Math.sin(hdg(s)),0,-Math.cos(hdg(s)));
export const U={uSun:{value:V(0,1,0)},uSunC:{value:C(0)},uFogA:{value:C(0)},uFogS:{value:C(0)},uFogD:{value:0},uMist:{value:0},uMistY:{value:30},uNight:{value:0},uWet:{value:0},uTime:{value:0},uSky:{value:null},
 uTa:{value:P0},uTan:{value:dv(T0)},uTb:{value:P1},uTbn:{value:dv(T1).negate()},uHeadP:{value:V(0,0,0)},uHeadD:{value:V(0,0,1)},uHead:{value:0},uSeaC:{value:C(0)},uSeaS:{value:C(0)},uSpeed:{value:0},uIn:{value:0}};
export const GL=`
uniform vec3 uSun,uSunC,uFogA,uFogS,uTa,uTan,uTb,uTbn,uHeadP,uHeadD;uniform float uFogD,uMist,uMistY,uNight,uWet,uTime,uHead,uIn;uniform sampler2D uSky;varying vec3 vWP;
float h1(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*13.7);}
vec3 skyL(vec3 d,float l){return textureLod(uSky,vec2(atan(d.z,d.x)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.14159265+.5),l).rgb;}
vec3 fogIt(vec3 c,vec3 w){vec3 v=w-cameraPosition;float d=length(v);float m=uMist*clamp((uMistY-w.y)*.06,0.,1.);float f=1.-exp(-d*uFogD-max(0.,d-30.)*m);f*=1.-uIn;
 float s=pow(max(dot(v/max(d,.01),uSun),0.),5.);return mix(c,mix(uFogA,uFogS,s),f);}
float tunL(vec3 w){float a=dot(w-uTa,uTan),b=dot(w-uTb,uTbn),y=step(w.y,mix(uTa.y,uTb.y,clamp(a/(a+b+.001),0.,1.))+9.);float q=min(a,b);return mix(1.,exp(-max(q,0.)/8.),step(0.,q)*y);}
vec3 headL(vec3 w){vec3 l=w-uHeadP;float z=dot(l,uHeadD);if(z<.5||uHead<.01)return vec3(0.);float r=length(l-uHeadD*z)/(1.6+z*.17);return vec3(1.,.93,.78)*uHead*exp(-r*r*1.5)*22./(9.+z*.55+z*z*.012);}
`;
const vs=s=>s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWP=(modelMatrix*wq).xyz;}');
/** 共通の霧・前照灯・雨ぬれをどの材質にも足す。o.train=トンネルで暗くなる, o.cab=運転台(雨つぶの対象外) */
export function patch(m,o={}){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.u||{});vs(s);if(o.vp)s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+o.vp);if(o.vm)s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+o.vm);
  let f=s.fragmentShader.replace('#include <common>','#include <common>\n'+GL+(o.fp||''));if(o.color)f=f.replace('#include <color_fragment>','#include <color_fragment>\n'+o.color);if(o.emi)f=f.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+o.emi);
  if(o.rough)f=f.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+o.rough);
  if(o.nf)f=f.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);');
  const lit=m.isMeshBasicMaterial||m.isLineBasicMaterial?'':`vec3 eR=totalEmissiveRadiance;outgoingLight-=eR;${o.train?'float tl=tunL(vWP);outgoingLight*=mix(.13,1.,tl);':''}${o.cab?'':'outgoingLight+=diffuseColor.rgb*headL(vWP);'}outgoingLight+=eR;`;
  f=f.replace('#include <opaque_fragment>',lit+(o.pre||'')+'\n#include <opaque_fragment>'+(o.cab?'\ngl_FragColor.a=0.;':'')).replace('#include <fog_fragment>',o.cab?'':'gl_FragColor.rgb=fogIt(gl_FragColor.rgb,vWP);');s.fragmentShader=f};
 m.customProgramCacheKey=()=>(o.key||'')+(o.train?'t':'')+(o.cab?'c':'');if(o.cab){m.blending=THREE.NoBlending}return m}

// ---- 空を焼く
const FS=`varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qs=new THREE.Scene(),qc=new THREE.Camera();quad.frustumCulled=false;qs.add(quad);
export const pass=(r,m,t)=>{quad.material=m;r.setRenderTarget(t);r.render(qs,qc)};
const skyM=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:FS,uniforms:{sun:{value:V(0,1,0)},zen:{value:C(0)},mid:{value:C(0)},hor:{value:C(0)},glow:{value:C(0)},cl:{value:C(0)},cs:{value:C(0)},ga:{value:0},cov:{value:0},tower:{value:0},night:{value:0},wet:{value:0}},fragmentShader:`varying vec2 vU;uniform vec3 sun,zen,mid,hor,glow,cl,cs;uniform float ga,cov,tower,night,wet;
float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*13.7);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,r=0.;for(int i=0;i<8;i++){r+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return r;}
float bil(vec2 p){float a=.5,r=0.;for(int i=0;i<7;i++){r+=a*(1.-abs(n(p)*2.-1.));p=mat2(1.7,1.1,-1.1,1.7)*p+3.1;a*=.5;}return r;}
float flat_(vec2 p){vec2 w=vec2(fb(p*.6+3.),fb(p*.6+11.))*1.3;return fb(p+w);}
float tw(vec2 p){float b=bil(p*vec2(1.,1.35))*.62+fb(p*.42)*.75;return b;}
void main(){float a=(vU.x-.5)*6.2831853,e=(vU.y-.5)*3.14159265;vec3 d=vec3(cos(a)*cos(e),sin(e),sin(a)*cos(e));float y=max(d.y,0.);
 vec3 c=mix(mid,zen,smoothstep(.12,.85,y));c=mix(c,hor,exp(-y*(night>.9?7.:5.2)));float sd=max(dot(d,sun),0.);vec3 dh=normalize(vec3(d.x,.02,d.z)),sh=normalize(vec3(sun.x,.02,sun.z));float hz=max(dot(dh,sh),0.);
 c+=glow*ga*(pow(sd,8.)*.35+pow(sd,60.)*.6+pow(hz,5.)*exp(-y*7.)*.42);
 if(night>.9){vec2 g=vec2(a*70.,sin(e)*70.);vec2 i=floor(g);float q=h(i);vec2 o=vec2(h(i+3.),h(i+7.))*.7+.15;float st=smoothstep(.10,.0,length(fract(g)-o))*step(.93,q);c+=vec3(.8,.9,1.)*st*(q-.93)*22.*smoothstep(0.,.25,y);}
 // 高い雲
 if(d.y>.0){vec2 p=d.xz/(d.y+.10)*.75;float q=flat_(p),q2=flat_(p+sun.xz*.10);float m=smoothstep(1.-cov,1.-cov+.26,q)*smoothstep(.015,.16,d.y);float li=clamp(.5+(q-q2)*3.6,0.,1.);vec3 cc=mix(cs,cl,li);cc+=glow*ga*pow(sd,5.)*.55*(1.-m*.6);c=mix(c,cc,m*(wet>.5?.96:.80));
  if(wet<.5){float ci=smoothstep(.52,.9,fb(vec2(p.x*.45+p.y*.2,p.y*2.1)+20.))*.42*smoothstep(.1,.4,d.y);c=mix(c,mix(cl,c,.25)+glow*ga*pow(sd,4.)*.3,ci);}}
 // 入道雲
 if(tower>0.){vec2 p=vec2(a*2.6,e*5.2);vec2 cs2=vec2(.0);float base=fb(vec2(a*1.7+4.,2.))*1.25-.42;float lim=max(0.,base)*.42*tower;float den=tw(p*1.7+5.);float ed=smoothstep(lim+.05,lim-.07,e-den*.16+.06)*step(0.01,lim)*smoothstep(-.02,.035,e);
  vec2 so=normalize(vec2(sin(atan(sun.z,sun.x)-a),.75))*.16;float li=clamp(.52+(den-tw((p+so)*1.7+5.))*1.9+(e-lim*.4)*1.3,0.,1.);vec3 cc=mix(mix(cs,hor,.35),cl*1.02,smoothstep(.1,.9,li));cc=mix(cc,hor,exp(-max(e,0.)*13.)*.72);cc+=glow*ga*pow(sd,6.)*.5;c=mix(c,cc,clamp(ed,0.,1.)*.94);}
 if(d.y<0.)c=mix(hor*.92,hor*.55,min(1.,-d.y*3.));gl_FragColor=vec4(max(c,0.),1.);}`});
let skyT,pm,envT;
export const dome=new THREE.Mesh(new THREE.SphereGeometry(5000,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{...U,uDisc:{value:0},uMoon:{value:0}},vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,fragmentShader:GL+`varying vec3 vD;uniform float uDisc,uMoon;void main(){vec3 d=normalize(vD);vec3 c=skyL(d,0.);float s=dot(d,uSun);c+=uSunC*uDisc*(smoothstep(.99955,.99985,s)*9.+pow(max(s,0.),900.)*1.6);c+=vec3(.9,.95,1.)*uMoon*smoothstep(.99965,.9998,s)*2.2;
 float f=1.-exp(-uFogD*4200.);c=mix(c,mix(uFogA,uFogS,pow(max(s,0.),5.)),f*exp(-max(d.y,0.)*16.)*.55);gl_FragColor=vec4(c*(1.-uIn*.0),1.);}`}));dome.frustumCulled=false;dome.renderOrder=-5;
export const sun=new THREE.DirectionalLight(0xffffff,1),hemi=new THREE.HemisphereLight(0xffffff,0,1);
sun.shadow.camera.near=1;sun.shadow.camera.far=420;sun.shadow.bias=-.0006;sun.shadow.normalBias=.09;
export let cur=SKY.day;
export function setSky(r,scene,k){const p=cur=SKY[k],u=skyM.uniforms;for(const q of['zen','mid','hor','glow','cl','cs'])u[q].value.set(p[q]);u.sun.value.copy(p.sun);u.ga.value=p.ga;u.cov.value=p.cov;u.tower.value=p.tower;u.night.value=p.night;u.wet.value=p.wet;
 if(!skyT){skyT=new THREE.WebGLRenderTarget(2048,1024,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,wrapS:THREE.RepeatWrapping,depthBuffer:false});skyT.texture.mapping=THREE.EquirectangularReflectionMapping;pm=new THREE.PMREMGenerator(r)}
 pass(r,skyM,skyT);r.setRenderTarget(null);if(envT)envT.dispose();envT=pm.fromEquirectangular(skyT.texture);scene.environment=envT.texture;scene.environmentIntensity=p.env;U.uSky.value=skyT.texture;
 U.uSun.value.copy(p.sun);U.uSunC.value.set(p.sc);U.uFogA.value.set(p.fog);U.uFogS.value.set(p.fs);U.uFogD.value=p.fd;U.uNight.value=p.night;U.uWet.value=p.wet;U.uSeaC.value.set(p.sea);U.uSeaS.value.set(p.sh);
 dome.material.uniforms.uDisc.value=k==='rain'?0:k==='night'?0:1;dome.material.uniforms.uMoon.value=k==='night'?1:0;
 sun.color.set(p.sc);sun.intensity=p.si;hemi.color.set(p.hs);hemi.groundColor.set(p.hg);hemi.intensity=p.hi;sun.castShadow=k==='day'||k==='eve'}
export function sunAt(p){const q=sun.shadow.camera,tx=(q.right-q.left)/sun.shadow.mapSize.x;const f=V(Math.round(p.x/tx)*tx,p.y,Math.round(p.z/tx)*tx);sun.target.position.copy(f);sun.position.copy(f).addScaledVector(cur.sun,200);sun.target.updateMatrixWorld()}

// ---- 水
function waveTex(){const n=256,c=new Uint8Array(n*n*4),w=[];const R=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();for(let i=0;i<46;i++){const k=1+Math.floor(R()*R()*22),a=R()*6.283,x=Math.round(Math.cos(a)*k),y=Math.round(Math.sin(a)*k);if(x||y)w.push([x,y,R()*6.283,1/Math.pow(Math.hypot(x,y),1.05)])}
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){let dx=0,dy=0,h=0;for(const[x,y,p,a]of w){const t=6.2831853*(x*i+y*j)/n+p;dx+=Math.cos(t)*x*a;dy+=Math.cos(t)*y*a;h+=Math.sin(t)*a}const q=(j*n+i)*4;c[q]=128+dx*7.5;c[q+1]=128+dy*7.5;c[q+2]=128+h*26;c[q+3]=255}
 const t=new THREE.DataTexture(c,n,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
export const WT=waveTex();
export const waterMat=(o={})=>new THREE.ShaderMaterial({transparent:!!o.edge,depthWrite:!o.edge,polygonOffset:!!o.edge,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{...U,uW:{value:WT},uAmp:{value:o.amp??1},uFlow:{value:o.flow??0}},vertexShader:`varying vec3 vWP;varying vec2 vE;${o.edge?'attribute vec2 aE;':''}void main(){vec4 w=modelMatrix*vec4(position,1.);vWP=w.xyz;vE=${o.edge?'aE':'vec2(1.,0.)'};gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:GL+`varying vec2 vE;uniform vec3 uSeaC,uSeaS;uniform sampler2D uW;uniform float uAmp,uFlow;
 void main(){vec3 v=vWP-cameraPosition;float D=length(v);v/=D;vec2 p=vWP.xz;float t=uTime;vec3 a=texture2D(uW,p*.011+vec2(t*.0065,t*.004+uFlow*t*.02)).xyz-.5,b=texture2D(uW,p*.031+vec2(-t*.012,t*.010+uFlow*t*.05)).xyz-.5,c=texture2D(uW,p*.13+vec2(t*.03,-t*.024)).xyz-.5;
 float fa=1./(1.+D*.0032);vec2 n=(a.xy*.55+b.xy*.42*mix(.45,1.,fa)+c.xy*.34*fa)*uAmp*(1.+uWet*.5);vec3 N=normalize(vec3(-n.x*.62,1.,-n.y*.62));
 float F=.02+.98*pow(1.-max(dot(-v,N),0.),5.);F=min(F,.92);vec3 r=reflect(v,N);r.y=abs(r.y)+.015;vec3 R=skyL(normalize(r),2.6);
 float cr=smoothstep(.02,.5,a.z*.6+b.z*.5);vec3 dp=mix(uSeaC,uSeaS,clamp(cr*.24+.05,0.,1.));dp*=mix(1.,.86,uNight);vec3 col=mix(dp,R,F);
 vec3 H=normalize(uSun-v);float sp=pow(max(dot(N,H),0.),420.)*7.+pow(max(dot(N,H),0.),90.)*.55;col+=uSunC*sp*(1.-uWet*.95)*mix(1.,.22,step(.95,uNight));
 float al=1.;${o.edge?`float x=vE.x,sh=1.-smoothstep(0.,26.,x);col=mix(col,mix(uSeaS,R,F),sh*.55);float w1=sin(x*.42-t*.75+a.z*7.+b.z*3.);float ph=fract(x*.052-(-t*.085)+a.z*.5);
  float br=smoothstep(.80,.97,ph)*smoothstep(1.,.985,ph)*smoothstep(22.,3.,x)*smoothstep(.15,.5,b.z+c.z+.45);float wash=smoothstep(2.6+sin(t*.55+vE.y*.09+a.z*5.)*2.1,-.6,x-b.z*3.)*(.55+.45*smoothstep(-.1,.25,c.z+b.z));
  vec3 fm=(uSunC*.55*(1.-uNight*.55)+uFogA*.75);col=mix(col,fm,clamp(br*.8+wash*.85,0.,.95));al=smoothstep(34.,22.,x)*smoothstep(-3.6,-1.5,x+b.z*2.);`:`float cap=smoothstep(.30,.42,b.z*.8+c.z*.45)*fa*.0;col+=cap;`}
 gl_FragColor=vec4(fogIt(col,vWP),al);}`});

// ---- 仕上げ
const half=(w,h,s=0,d=false)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:s,depthBuffer:d});
const sm=(u,f)=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,vertexShader:FS,fragmentShader:'varying vec2 vU;'+f});
const dn=sm({t:{value:null},px:{value:new THREE.Vector2()},th:{value:0}},`uniform sampler2D t;uniform vec2 px;uniform float th;vec3 g(vec2 o){vec3 c=min(texture2D(t,vU+o*px).rgb,vec3(14.));float l=max(c.r,max(c.g,c.b));return th>0.?c*smoothstep(th,th*2.6,l):c;}void main(){gl_FragColor=vec4((g(vec2(-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.))+g(vec2(0.))*2.)/6.,1.);}`);
const up=sm({t:{value:null},b:{value:null},px:{value:new THREE.Vector2()}},`uniform sampler2D t,b;uniform vec2 px;vec3 g(float x,float y){return texture2D(t,vU+vec2(x,y)*px).rgb;}void main(){vec3 c=(g(-1.,-1.)+g(1.,-1.)+g(-1.,1.)+g(1.,1.)+2.*(g(0.,1.)+g(0.,-1.)+g(1.,0.)+g(-1.,0.))+4.*g(0.,0.))/16.;gl_FragColor=vec4(c*.85+texture2D(b,vU).rgb,1.);}`);
export const fin=sm({t:{value:null},b:{value:null},ex:{value:1},bl:{value:.3},asp:{value:1},rain:{value:0},piv:{value:new THREE.Vector2(.5,0)},ph:{value:0},time:{value:0},spd:{value:0},wl:{value:.8},flash:{value:0}},`uniform sampler2D t,b;uniform float ex,bl,asp,rain,ph,time,spd,wl,flash;uniform vec2 piv;
vec3 h3(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
vec3 aces(vec3 x){x*=.82;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 drops(vec2 u,float sc,float age){vec2 g=u*sc,i=floor(g),f=fract(g)-.5;vec3 q=h3(i+sc);float born=q.z*2.6;float a=smoothstep(born,born+.12,age);vec2 o=(q.xy-.5)*.55;vec2 d=f-o;d.y*=.88;float r=.10+.24*q.x*q.y+.05*a;float l=length(d);float m=smoothstep(r,r*.78,l)*a;return vec3(d/r*m,m);}
void main(){vec2 uv=vU;vec4 s=texture2D(t,uv);float wet=0.;if(rain>.01&&s.a>.5){vec2 p=vec2(uv.x*asp,uv.y),w=p-vec2(piv.x*asp,piv.y);float an=atan(w.x,w.y),R=length(w)/wl;float A=.98,al=(an+A)/(2.*A);float T=2.1,S=.62,sin_=9.;
  if(al>0.&&al<1.&&R>.2&&R<1.02){float to=al*S,tb=2.*S-to;sin_=ph>=tb?ph-tb:ph>=to?ph-to:ph+T-tb;}else sin_=3.4;
  vec3 a=drops(p+vec2(0.,-time*.0),17.,sin_),b2=drops(p+.37,31.,sin_*1.15),c=drops(p+.71,54.,sin_*1.3);vec2 o=a.xy*.050+b2.xy*.028+c.xy*.014;wet=max(a.z,max(b2.z,c.z*.7));vec2 q=uv-vec2(o.x/asp,o.y)*rain*1.6;vec4 z=texture2D(t,q);if(z.a>.5)s=z;s.rgb*=1.-wet*.10*rain;s.rgb+=wet*rain*.035*max(0.,(a.x+a.y+b2.x+b2.y));}
 vec3 c=s.rgb*ex+texture2D(b,uv).rgb*bl*ex;c=aces(c);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.05);c=mix(c,c*c*(3.-2.*c),.18);vec2 k=(vU-.5)*vec2(min(asp,1.2),1.);c*=1.-dot(k,k)*.34;c+=(h3(vU*917.+fract(time)*61.).x-.5)/200.;c=mix(c,vec3(1.,.985,.95),flash);gl_FragColor=vec4(c,1.);}`);
export class Post{constructor(r){this.r=r;this.s=4}
 size(w,h){const o=this;if(o.w===w&&o.h===h&&o.ms===o.s)return;o.w=w;o.h=h;o.ms=o.s;for(const t of[o.a,...(o.m||[]),...(o.n||[])])t&&t.dispose();o.a=half(w,h,o.s,true);o.m=[];o.n=[];let x=w,y=h;for(let i=0;i<5;i++){x=Math.max(2,x>>1);y=Math.max(2,y>>1);o.m.push(half(x,y));o.n.push(half(x,y))}fin.uniforms.asp.value=w/h}
 render(scene,cam){const o=this,r=o.r;r.setRenderTarget(o.a);r.render(scene,cam);let p=o.a;for(let i=0;i<5;i++){dn.uniforms.t.value=p.texture;dn.uniforms.px.value.set(1/p.width,1/p.height);dn.uniforms.th.value=i?0:.95/Math.max(.5,fin.uniforms.ex.value);pass(r,dn,o.m[i]);p=o.m[i]}
  for(let i=3;i>=0;i--){up.uniforms.t.value=p.texture;up.uniforms.b.value=o.m[i].texture;up.uniforms.px.value.set(1/p.width,1/p.height);pass(r,up,o.n[i]);p=o.n[i]}
  fin.uniforms.t.value=o.a.texture;fin.uniforms.b.value=p.texture;pass(r,fin,null)}}
