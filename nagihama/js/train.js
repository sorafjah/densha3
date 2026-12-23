// 電車(外観)。4両。1両20m、先頭の鼻先が s
import*as THREE from'../lib/three.module.min.js';
import{pt,hdg,trackY,kap,clamp,mix,ss}from'./line.js';
import{B,col,shade,canv}from'./build.js';
import{patch,U}from'./look.js';
const F='"BIZ UDPGothic","Hiragino Sans",sans-serif';
export const NC=4,CL=20,DZ=[-3.35,-10,-16.65],FL=1.12;
const TEAL='#0d5f63',TEAL2='#0a4a4f',CREAM='#f1ead8',CORAL='#ee7350';
// 断面(半分) [x,y] 下から屋根まん中へ
const SEC=[[1.30,.88],[1.385,1.0],[1.42,1.35],[1.425,1.9],[1.42,2.5],[1.395,2.95],[1.35,3.2],[1.25,3.4],[1.08,3.54],[.8,3.65],[.4,3.72],[0,3.735]];
const Y0=.88,Y1=3.2,TW=2048,TH=1024;// 上半分=側面 下=前面・屋根
function tex(em){return canv(TW,TH,(g)=>{const px=TW/CL,sy=y=>500-(y-Y0)/(Y1-Y0)*500,R=(x,y,w,h,r=0)=>{g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
  const f=(a,b)=>em?(b||'#000'):a;g.fillStyle=f(CREAM);g.fillRect(0,0,TW,TH);
  if(!em){g.fillStyle=TEAL;g.fillRect(0,sy(1.93),TW,TH);g.fillStyle=CORAL;g.fillRect(0,sy(2.02),TW,sy(1.93)-sy(2.02));g.fillStyle=TEAL2;g.fillRect(0,sy(1.0),TW,40);g.fillStyle='rgba(255,255,255,.10)';g.fillRect(0,sy(1.6),TW,3);g.fillStyle='#d8d0bc';g.fillRect(0,0,TW,sy(3.08));
   for(let i=0;i<260;i++){g.fillStyle=`rgba(30,30,25,${Math.random()*.035})`;g.fillRect(Math.random()*TW,sy(1.9),2+Math.random()*7,60+Math.random()*140)}}
  const win=(x,w)=>{const y=sy(2.86),h=sy(2.08)-y;g.fillStyle=f('#3b4448');R(x-5,y-5,w+10,h+10,14);if(em){const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'#fff0cf');q.addColorStop(1,'#d9a765');g.fillStyle=q;R(x,y,w,h,10);g.fillStyle='rgba(60,30,12,.85)';for(let i=0;i<w/46;i++)if(Math.random()<.55){const X=x+18+i*44+Math.random()*10,H=h*(.34+Math.random()*.3);g.beginPath();g.arc(X,y+h-H,10,0,7);g.fill();g.beginPath();g.roundRect(X-15,y+h-H+10,30,H,8);g.fill()}g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+w/2-2,y,4,h)}else{const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,'#27363c');q.addColorStop(1,'#131b20');g.fillStyle=q;R(x,y,w,h,10);g.fillStyle='rgba(190,215,220,.10)';g.beginPath();g.moveTo(x+w*.15,y);g.lineTo(x+w*.4,y);g.lineTo(x+w*.2,y+h);g.lineTo(x,y+h);g.fill();g.fillStyle='#5a6468';g.fillRect(x+w/2-2,y,4,h)}};
  // 戸口(開いた時に見える車内)
  for(const z of DZ){const c=-z*px,w=1.32*px,y=sy(3.0),h=sy(1.12)-y;g.fillStyle=f('#e9ddc4','#c79a5c');g.fillRect(c-w/2,y,w,h);g.fillStyle=f('#b9a37f','#6d4d28');g.fillRect(c-w/2,y+h*.86,w,h*.14);g.fillStyle=f('#7c94a0','#5a4326');g.fillRect(c-w/2+20,y+h*.16,w-40,h*.34);g.strokeStyle=f('#c8b896','#e8c490');g.lineWidth=5;g.strokeRect(c-w/2,y,w,h);g.fillStyle=f('#e3b23a','#806020');g.fillRect(c-w/2,y+h-7,w,7)}
  for(const[a,b]of[[.75,2.25],[4.5,8.85],[11.15,15.5],[17.75,19.3]]){const n=b-a>3?2:1,w=(b-a)/n;for(let i=0;i<n;i++)win((a+i*w)*px+7,w*px-14)}
  if(!em){g.fillStyle=CREAM;g.font=`700 24px ${F}`;g.textAlign='center';g.fillText('なぎはま',6.6*px,sy(1.42));g.fillText('NH-2604',13.4*px,sy(1.42))}
  // 前面 512..1024, 幅 2.85m→512px, 高さ y .88-3.74
  const X=v=>256+v*(512/2.9),Y=y=>1020-(y-.86)/(3.76-.86)*504;g.save();g.beginPath();g.rect(0,512,512,512);g.clip();g.fillStyle=f(CREAM);g.fillRect(0,512,512,512);if(!em){g.fillStyle=TEAL;g.fillRect(0,Y(1.93),512,400);g.fillStyle=CORAL;g.fillRect(0,Y(2.02),512,Y(1.93)-Y(2.02));g.fillStyle=TEAL2;g.fillRect(0,Y(1.06),512,60)}
  g.fillStyle=f('#11171b');g.beginPath();g.roundRect(X(-1.24),Y(3.42),X(1.24)-X(-1.24),Y(2.0)-Y(3.42),42);g.fill();
  const gl=(a,b,c,d,r)=>{const q=g.createLinearGradient(0,Y(c),0,Y(d));q.addColorStop(0,'#33505c');q.addColorStop(1,'#16242b');g.fillStyle=f(q,'#1a1712');g.beginPath();g.roundRect(X(a),Y(c),X(b)-X(a),Y(d)-Y(c),r);g.fill();if(!em){g.fillStyle='rgba(210,235,240,.12)';g.beginPath();g.moveTo(X(a)+20,Y(c));g.lineTo(X(a)+60,Y(c));g.lineTo(X(a)+30,Y(d));g.lineTo(X(a)+4,Y(d));g.fill()}};gl(-1.15,-.36,3.06,2.16,20);gl(-.29,.29,3.06,2.1,12);gl(.36,1.15,3.06,2.16,20);
  g.fillStyle='#050505';g.beginPath();g.roundRect(X(-.62),Y(3.36),X(.62)-X(-.62),Y(3.13)-Y(3.36),6);g.fill();g.fillStyle=f('#ffb03a','#ffa62a');g.font=`700 32px ${F}`;g.textAlign='center';g.textBaseline='middle';g.fillText('各停 凪浜',X(0),Y(3.24));
  for(const e of[-1,1]){g.fillStyle=f('#0c1114');g.beginPath();g.roundRect(X(e*.92)-54,Y(1.78),108,Y(1.5)-Y(1.78),24);g.fill();g.fillStyle=f('#f6fbff');for(const q of[-24,8])if(!em){g.beginPath();g.arc(X(e*.92)+q*e*-1,Y(1.64),17,0,7);g.fill()}g.fillStyle=f('#a3201c');g.beginPath();g.arc(X(e*.92)+36*e,Y(1.64),9,0,7);g.fill()}
  if(!em){g.fillStyle=CREAM;g.font=`700 30px ${F}`;g.fillText('NH26',X(0),Y(1.62));g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=2;g.strokeRect(X(-.34),Y(3.12),X(.34)-X(-.34),Y(1.0)-Y(3.12))}g.restore();
  // 屋根・妻面
  g.fillStyle=f('#aeb1ab');g.fillRect(520,512,1528,512);if(!em){for(let i=0;i<900;i++){g.fillStyle=`rgba(${Math.random()<.5?'40,38,34':'230,230,220'},${Math.random()*.09})`;g.fillRect(520+Math.random()*1528,512+Math.random()*512,20+Math.random()*90,2+Math.random()*5)}g.fillStyle='#2b2f31';g.fillRect(1800,512,248,512)}
 },{an:8})}
export let bodyM,underM;
function carGeo(front,back){// z: 0(先頭)→-20
 const p=[],u=[],ix=[],prof=[];const n=SEC.length;for(let i=0;i<n;i++)prof.push(SEC[i]);for(let i=n-2;i>=0;i--)prof.push([-SEC[i][0],SEC[i][1]]);const m=prof.length;
 const nose=(x,y)=>{const a=Math.abs(x)/1.42;return -(Math.pow(a,3.2)*.62+Math.max(0,y-1.75)**1.5*.30+Math.max(0,1.15-y)*.35)};
 const zf=i=>front?nose(...prof[i])-.05:-.18,zb=i=>back?-CL-nose(...prof[i])+.05:-CL+.18;
 const ring=(z)=>{const st=p.length/3;for(let i=0;i<m;i++){const[x,y]=prof[i];p.push(x,y,z(i));u.push(0,0)}return st};
 // 側面と屋根。面ごとにUVが違うので頂点を分ける
 const side=(a,b,uv)=>{const k=p.length/3,Z=[0,.25,.5,.75,1];for(const t of Z)for(const i of[a,b]){const[x,y]=prof[i],z=mix(zf(i),zb(i),t);p.push(x,y,z);const q=uv(z,y,x);u.push(q[0],q[1])}for(let j=0;j<4;j++){const q=k+j*2;ix.push(q,q+3,q+1,q,q+2,q+3)}};
 const sU=(z,y,x)=>{let t=clamp(-z/CL);if(x<0)t=1-t;t=1-t;return[x>0?1-t:1-t,1-(500-(clamp((y-Y0)/(Y1-Y0)))*500)/TH]},rU=(z,y,x)=>[(560+(-z/CL)*1200)/TW,1-(1000-(x+1.42)/2.84*470)/TH];
 for(let i=0;i<m-1;i++){const ym=(prof[i][1]+prof[i+1][1])/2;side(i,i+1,ym<Y1?((z,y,x)=>{const t=clamp(-z/CL);return[x>0?t:1-t,1-(500-clamp((y-Y0)/(Y1-Y0))*500)/TH]}):rU)}
 // 前後のふた
 const capP=[...prof,[-.65,.86],[0,.86],[.65,.86],prof[0]],mc=capP.length;const cap=(f,zs,sg)=>{const m=mc,prof=capP,N=9,k=p.length/3,c=[0,2.2];for(let r=0;r<=N;r++){const t=r/N;for(let i=0;i<m;i++){const[x,y]=prof[i],X=x*t,Yy=c[1]+(y-c[1])*t;p.push(X,Yy,f?(sg>0?nose(X,Yy)-.05*t:-CL-nose(X,Yy)+.05*t):zs);u.push(...(f?[(256+X*sg*-1*-1*(512/2.9))/TW*1,1-(1020-(Yy-.86)/2.9*504)/TH]:[1900/TW,.2]))}}
  for(let r=0;r<N;r++)for(let i=0;i<m-1;i++){const a=k+r*m+i,b=a+1,d=a+m,e=d+1;sg>0?ix.push(a,d,e,a,e,b):ix.push(a,e,d,a,b,e)}
  };
 cap(front,-.18,1);cap(back,-CL+.18,-1);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
 // 継ぎ目の法線をならす
 const nn=g.attributes.normal,M=new Map();for(let i=0;i<nn.count;i++){const k=[0,1,2].map(j=>Math.round(p[i*3+j]*200)).join();const q=M.get(k)||[];q.push(i);M.set(k,q)}for(const L of M.values())if(L.length>1){let x=0,y=0,z=0;for(const i of L){x+=nn.getX(i);y+=nn.getY(i);z+=nn.getZ(i)}const l=Math.hypot(x,y,z)||1;for(const i of L)nn.setXYZ(i,x/l,y/l,z/l)}
 return g}
function under(i,last){const b=new B();b.F=[0,0,1];b.R=[-1,0,0];const d='#33383b',w='#6b6460';
 for(const z of[-3.1,-16.9]){for(const e of[-1,1]){b.box(e*.99,.36,z,.16,.3,3.1,'#4a5054');b.box(e*1.02,.62,z,.2,.26,.5,'#59615f');for(const a of[-1.05,1.05]){const n=14;for(let k=0;k<n;k++){const A=k/n*6.283,C=(k+1)/n*6.283,x0=e*.47,x1=e*.60;const P=(x,t)=>[x,.43+Math.sin(t)*.43,z+a+Math.cos(t)*.43];const q=[P(x0,A),P(x0,C),P(x1,C),P(x1,A)];e>0?b.quad(q[0],q[1],q[2],q[3],'#9a9c9c'):b.quad(q[3],q[2],q[1],q[0],'#9a9c9c');e>0?b.tri(b.w(x1,.43,z+a),b.w(...P(x1,A)),b.w(...P(x1,C)),col(w),0,0,[0,0],[0,0],[0,0]):b.tri(b.w(x1,.43,z+a),b.w(...P(x1,C)),b.w(...P(x1,A)),col(w),0,0,[0,0],[0,0],[0,0])}b.box(e*1.05,.32,z+a,.2,.24,.34,'#626a68')}}b.box(0,.5,z,1.9,.3,.6,d)}
 const eq=[[-5.6,1.1],[-7.2,1.7],[-9.6,2.2],[-12.1,1.5],[-13.9,1.1]];for(const[z,l]of eq)for(const e of[-1,1]){const h=.42+((z*7|0)&3)*.05;b.box(e*.92,.88-h,z,.78,h,l,(z*3|0)%2?'#565d5e':'#474d4f')}b.box(0,.7,-10,1.2,.2,17,d);
 for(const z of i===1?[-6,-14]:[-10]){b.box(0,3.68,z,1.9,.32,3.4,'#c3c6c0',0,0,'#b4b7b1');for(const e of[-.5,.5])b.cyl(e,4.0,z,.42,.42,.02,14,'#7d8280')}
 if(i===1||i===2&&0){const z=-3.4;for(const e of[-.62,.62]){b.box(e,3.72,z,.1,.18,1.7,'#6a7073');b.beam([e,3.86,z+.7],[e*.75,4.42,z-.75],.05,.05,'#5a6063');b.beam([e*.75,4.42,z-.75],[e*.5,4.98,z+.25],.04,.04,'#5a6063')}b.box(0,4.96,z+.25,1.9,.05,.28,'#3b4043')}
 if(i===0||last){const s=i===0?1:-1,z=i===0?-.2:-CL+.2;b.box(0,.22,z-.12*s,2.3,.62,.14,'#3f4648');b.box(0,.56,z+.12*s,.34,.3,.5,'#50585a');b.box(0,.62,z+.34*s,.24,.2,.16,'#2a2f31')}
 if(!last){b.box(0,1.0,-CL,1.5,2.35,.5,'#26292b');b.box(0,.52,-CL,.2,.2,1.1,'#3c4244')}
 return b.geo()}
const doorTex=()=>canv(128,384,(g,w,h)=>{const sy=y=>h-(y-1.08)/(3.02-1.08)*h;g.fillStyle=CREAM;g.fillRect(0,0,w,h);g.fillStyle=TEAL;g.fillRect(0,sy(1.93),w,h);g.fillStyle=CORAL;g.fillRect(0,sy(2.02),w,sy(1.93)-sy(2.02));g.fillStyle='#39434700';g.fillStyle='#3a4448';g.beginPath();g.roundRect(18,sy(2.88),w-36,sy(2.0)-sy(2.88),14);g.fill();const q=g.createLinearGradient(0,sy(2.86),0,sy(2.0));q.addColorStop(0,'#2a3a41');q.addColorStop(1,'#141c21');g.fillStyle=q;g.beginPath();g.roundRect(23,sy(2.86),w-46,sy(2.02)-sy(2.86),11);g.fill();g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=5;g.strokeRect(0,0,w,h)});
const doorEm=()=>canv(128,384,(g,w,h)=>{const sy=y=>h-(y-1.08)/(3.02-1.08)*h;g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#e6bb7a';g.beginPath();g.roundRect(23,sy(2.86),w-46,sy(2.02)-sy(2.86),11);g.fill()});
export class Train{
 constructor(){this.g=new THREE.Group();this.cars=[];if(!bodyM){const map=tex(false),em=tex(true);const lit='totalEmissiveRadiance*=mix(.25,1.25,max(uNight,1.-tunL(vWP)));';
   bodyM=patch(new THREE.MeshStandardMaterial({map,emissiveMap:em,emissive:0xffffff,roughness:.36,metalness:.12}),{key:'body',train:1,emi:lit,rough:'roughnessFactor=mix(.10,.42,smoothstep(.02,.18,dot(diffuseColor.rgb,vec3(.33))));',color:'if(uWet>.5)diffuseColor.rgb*=.9;'});underM=patch(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),{key:'under',train:1});
   Train.dm=patch(new THREE.MeshStandardMaterial({map:doorTex(),emissiveMap:doorEm(),emissive:0xffffff,roughness:.36,metalness:.12}),{key:'door',train:1,emi:lit,rough:'roughnessFactor=mix(.10,.42,smoothstep(.02,.18,dot(diffuseColor.rgb,vec3(.33))));'});
   Train.bg=[carGeo(1,0),carGeo(0,0),carGeo(0,0),carGeo(0,1)];Train.ug=[0,1,2,3].map(i=>under(i,i===3));const s=[],u=[],ix=[],n=[];const P=[[1.385,1.08],[1.42,1.35],[1.428,1.9],[1.424,2.5],[1.39,3.02]];P.forEach(([x,y],i)=>{for(const z of[-.33,.33]){s.push(x+.012,y,z);u.push((z+.33)/.66,(y-1.08)/1.94);n.push(1,(y-2)*.12,0)}if(i<4)ix.push(i*2,i*2+3,i*2+1,i*2,i*2+2,i*2+3)});const g=Train.dg=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(s,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(ix)}
  for(let i=0;i<NC;i++){const c=new THREE.Group();for(const[g,m]of[[Train.bg[i],bodyM],[Train.ug[i],underM]]){const q=new THREE.Mesh(g,m);q.castShadow=q.receiveShadow=true;c.add(q)}c.matrixAutoUpdate=false;this.g.add(c);this.cars.push(c)}
  this.doors=new THREE.InstancedMesh(Train.dg,Train.dm,NC*12);this.doors.frustumCulled=false;this.g.add(this.doors);this.open=0;this.side=1;
  const gm=new THREE.SpriteMaterial({map:glowTex(),color:'#fff2d0',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.8});this.lamps=[-1,1].map(e=>{const s=new THREE.Sprite(gm.clone());s.scale.setScalar(1.5);this.g.add(s);return s});
  this.tail=[-1,1].map(e=>{const s=new THREE.Sprite(gm.clone());s.material.color.set('#ff2a1c');s.scale.setScalar(.8);this.g.add(s);return s});this.roll=0}
 /** s=鼻先, d=線路の位置, dir=-1で対向 */
 place(s,d=0,dir=1,o={}){const a=V1,b=V2,f=V3,r=V4,u=V5;this.s=s;for(let i=0;i<NC;i++){const c=this.cars[i],q=s-dir*i*CL,z1=q-dir*3.1,z2=q-dir*16.9;pt(z1,d,0,a);pt(z2,d,0,b);f.subVectors(a,b);const L=f.length();f.divideScalar(L);const k=-dir*kap(q-dir*10)*(o.v||0)**2*.012+(o.sway?Math.sin(q*.11+i*1.7)*.0045*o.sway+Math.sin(q*.37+i)*.0018*o.sway:0);
   r.crossVectors(f,UP).normalize();u.crossVectors(r,f);r.applyAxisAngle(f,k);u.applyAxisAngle(f,k);const pit=(o.pitch||0);f.applyAxisAngle(r,pit);u.applyAxisAngle(r,pit);
   // ローカル: x=左, y=上, z=前
   c.matrix.set(-r.x,u.x,f.x,0,-r.y,u.y,f.y,0,-r.z,u.z,f.z,0,0,0,0,1);const cx=a.x+f.x*3.1,cy=a.y+f.y*3.1+(o.bob||0),cz=a.z+f.z*3.1;c.matrix.setPosition(cx,cy,cz);c.matrixWorldNeedsUpdate=true}
  this.g.updateMatrixWorld(true);this.setDoors();const c0=this.cars[0].matrixWorld,c3=this.cars[NC-1].matrixWorld,n=Math.max(.35,o.dark??1);this.lamps.forEach((l,i)=>{l.position.set((i?1:-1)*.9,1.64,.12).applyMatrix4(c0);l.material.opacity=.75*n;l.scale.setScalar(1.1+n*1.3)});this.tail.forEach((l,i)=>{l.position.set((i?1:-1)*1.1,1.64,-CL-.05).applyMatrix4(c3);l.material.opacity=.7*n})}
 setDoors(){let k=0;for(let i=0;i<NC;i++)for(const z of DZ)for(const e of[-1,1])for(const h of[-1,1]){const o=e===this.side?this.open*.62:0;D4.identity();D4.makeRotationY(e>0?0:Math.PI);D4.setPosition(0,0,z+h*(.33+o));this.doors.setMatrixAt(k++,D5.multiplyMatrices(this.cars[i].matrix,D4))}this.doors.instanceMatrix.needsUpdate=true}
}
const N3=()=>new THREE.Vector3(),V1=N3(),V2=N3(),V3=N3(),V4=N3(),V5=N3(),NG=N3(),UP=new THREE.Vector3(0,1,0),MM=new THREE.Matrix4(),D4=new THREE.Matrix4(),D5=new THREE.Matrix4(),FLIP=new THREE.Vector3(1,1,1);
export function glowTex(){return canv(128,128,(g)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.12,'rgba(255,255,255,.75)');q.addColorStop(.35,'rgba(255,255,255,.18)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)})}
