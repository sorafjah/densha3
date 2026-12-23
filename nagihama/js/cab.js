// 運転台。計器の針・レバー・ワイパー・お茶が動く。座標は先頭車と同じ(x=左, y=レール面から, z=前)
import*as THREE from'../lib/three.module.min.js';
import{B,col,shade,canv}from'./build.js';
import{patch,U,fin}from'./look.js';
import{clamp,mix}from'./line.js';
const F='"BIZ UDPGothic","Hiragino Sans",sans-serif';
export const EYE=new THREE.Vector3(.62,2.50,-1.62);
const G1='#8fa89a',G2='#74897d',BK='#1b1f21';
const dial=(max,step,unit,red,big)=>canv(512,512,(g)=>{g.fillStyle='#0f1213';g.beginPath();g.arc(256,256,254,0,7);g.fill();g.strokeStyle='#8a9092';g.lineWidth=8;g.stroke();const A=v=>(-225+v/max*270)*Math.PI/180;g.strokeStyle='#f4f1e6';g.fillStyle='#f4f1e6';g.textAlign='center';g.textBaseline='middle';
 for(let v=0;v<=max;v+=step/2){const m=Math.round(v/step*2)%2===0,a=A(v),r=m?186:204;g.lineWidth=m?9:5;g.strokeStyle=red&&v>=red?'#ff5a3c':'#f4f1e6';g.beginPath();g.moveTo(256+Math.cos(a)*r,256+Math.sin(a)*r);g.lineTo(256+Math.cos(a)*228,256+Math.sin(a)*228);g.stroke();if(m){g.font=`700 ${big?50:60}px ${F}`;g.fillText(v,256+Math.cos(a)*146,256+Math.sin(a)*146)}}g.font=`700 34px ${F}`;g.fillStyle='#b9c0bd';g.fillText(unit,256,372)});
export class Cab{
 constructor(){const g=this.g=new THREE.Group();g.matrixAutoUpdate=false;const M=this.M=patch(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.04}),{key:'cab',cab:1,train:1});
  const b=new B();b.F=[0,0,1];b.R=[-1,0,0];const bx=(x,y,z,w,h,l,c)=>b.box(-x,y,z,w,h,l,c,0,0,undefined,0,false);
  // 窓まわり
  bx(0,3.16,-.30,2.7,.5,.12,G2);bx(1.12,2.05,-.42,.10,1.2,.18,G1);bx(.10,2.05,-.24,.06,1.2,.10,G1);bx(-.44,2.05,-.24,.06,1.2,.10,G1);bx(-1.2,2.05,-.42,.12,1.2,.18,G1);bx(1.36,1,-1.35,.06,1.05,2,G1);bx(1.36,3.1,-1.35,.06,.5,2,G1);bx(1.36,2.05,-.78,.06,1.1,.12,G1);bx(1.36,2.05,-1.9,.06,1.1,.12,G1);bx(-1.36,1,-1.35,.06,2.6,2,G2);
  bx(.62,3.02,-.52,.78,.17,.02,'#26332d');bx(0,3.52,-1.3,2.7,.06,2.2,'#c9cfc6');
  // 運転台
  bx(0,1.1,-.42,2.7,1.02,.34,G2);bx(0,2.08,-.40,2.7,.035,.36,'#59685f');
  const P=(x,y,z)=>[x,y,z];// 斜めの計器盤
  const x0=.22,x1=1.05,yT=2.265,zT=-.60,yB=1.96,zB=-.80;const q=(a,b_,c,d,cl)=>{const k=v=>[-v[0],v[1],v[2]];b.quad(k(a),k(b_),k(c),k(d),cl)};
  q([x1,yB,zB],[x0,yB,zB],[x0,yT,zT],[x1,yT,zT],BK);q([x1,yT,zT],[x0,yT,zT],[x0,yT,-.36],[x1,yT,-.36],'#2c3331');q([x0,yB,zB],[x0,yB,-.36],[x0,yT,-.36],[x0,yT,zT],G2);q([x1,yB,-.36],[x1,yB,zB],[x1,yT,zT],[x1,yT,-.36],G2);
  q([1.2,1.9,-1.12],[-.2,1.9,-1.12],[-.2,1.96,-.78],[1.2,1.96,-.78],'#5d6d64');q([1.2,1.2,-1.12],[-.2,1.2,-1.12],[-.2,1.9,-1.12],[1.2,1.9,-1.12],G2);
  const m=b.mesh(M,false);g.add(m);
  // 計器盤の座標系
  const N=new THREE.Vector3(0,zB-zT,-(yT-yB)).normalize();N.set(0,.548,-.836).normalize();const up=new THREE.Vector3(0,.836,.548);const pl=this.pl=new THREE.Group();pl.position.set(0,(yT+yB)/2,(zT+zB)/2);pl.matrixAutoUpdate=true;pl.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(-1,0,0),up,N));g.add(pl);
  const em=t=>patch(new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.22,roughness:.5}),{key:'dial',cab:1,train:1,emi:'totalEmissiveRadiance*=(.7+uNight*2.6);'});
  const disc=(x,y,r,t)=>{const c=new THREE.Mesh(new THREE.CircleGeometry(r,40),em(t));c.position.set(x,y,.004);pl.add(c);const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.006,8,40),new THREE.MeshStandardMaterial({color:'#a9afb0',metalness:.8,roughness:.3}));patch(ring.material,{key:'ring',cab:1,train:1});ring.position.copy(c.position);pl.add(ring);return c};
  const nd=(x,y,r,c='#ff6a2a')=>{const p=new THREE.Group();p.position.set(x,y,.010);const q=new THREE.Mesh(new THREE.PlaneGeometry(.0075,r),patch(new THREE.MeshBasicMaterial({color:c}),{key:'nd',cab:1}));q.position.y=r*.42;p.add(q);const h=new THREE.Mesh(new THREE.CircleGeometry(.014,16),patch(new THREE.MeshBasicMaterial({color:'#2a2d2f'}),{key:'nd',cab:1}));h.position.z=.001;p.add(h);pl.add(p);return p};
  const X=-.62;disc(X-.012,.042,.097,dial(100,20,'km/h',0,1));this.sp=nd(X-.012,.042,.088);disc(X+.165,.056,.066,dial(5,1,'ブレーキ',0));this.br=nd(X+.165,.056,.060,'#ffd9b0');
  this.lcdC=document.createElement('canvas');this.lcdC.width=384;this.lcdC.height=288;this.lcdT=new THREE.CanvasTexture(this.lcdC);this.lcdT.colorSpace=THREE.SRGBColorSpace;this.lcdT.generateMipmaps=false;this.lcdT.minFilter=THREE.LinearFilter;const L=new THREE.Mesh(new THREE.PlaneGeometry(.148,.111),patch(new THREE.MeshBasicMaterial({map:this.lcdT}),{key:'lcd',cab:1}));L.position.set(X-.195,.058,.006);pl.add(L);const Lf=new THREE.Mesh(new THREE.PlaneGeometry(.162,.125),M.clone());patch(Lf.material,{key:'lf',cab:1,train:1});Lf.material.vertexColors=false;Lf.material.color.set('#3a4243');Lf.position.set(X-.195,.058,.003);pl.add(Lf);
  this.lampM=[['#ffcf5a'],['#ff5038'],['#6ad0ff']].map(([c],i)=>{const m=patch(new THREE.MeshBasicMaterial({color:c}),{key:'nd',cab:1});const q=new THREE.Mesh(new THREE.PlaneGeometry(.034,.017),m);q.position.set(X+.123+i*.042,-.034,.006);pl.add(q);m.userData.c=new THREE.Color(c);return m});
  // レバー
  this.lev=new THREE.Group();this.lev.position.set(.40,1.90,-.96);const hb=new B();hb.F=[0,0,1];hb.R=[-1,0,0];hb.cyl(0,0,0,.018,.016,.17,10,'#b9bfc0');hb.box(0,.16,0,.20,.042,.046,'#1a1c1d',0,0,'#2b2e30',0,false);const hm=hb.mesh(M,false);hm.matrixAutoUpdate=true;this.lev.add(hm);g.add(this.lev);
  // ワイパー
  this.wp=new THREE.Group();this.wp.position.set(.62,2.13,-.16);const wb=new B();wb.F=[0,0,1];wb.R=[-1,0,0];wb.box(0,0,0,.022,.62,.012,'#16191a',0,0,undefined,0,false);wb.box(.0,.22,.012,.012,.56,.02,'#0c0d0e',0,0,undefined,0,false);const wm=wb.mesh(M,false);wm.matrixAutoUpdate=true;this.wp.add(wm);g.add(this.wp);this.wph=0;
  // お茶
  this.cup=new THREE.Group();this.cup.position.set(.90,2.268,-.485);g.add(this.cup);const R=this.R=.036,H=.098,n=22;const lp=[],ix=[];for(let j=0;j<2;j++)for(let i=0;i<=n;i++){const a=i/n*6.2832;lp.push(Math.cos(a)*R*.93,j?H*.62:.006,Math.sin(a)*R*.93)}for(let i=0;i<n;i++)ix.push(i,i+n+1,i+n+2,i,i+n+2,i+1);const c0=lp.length/3;lp.push(0,H*.62,0);for(let i=0;i<=n;i++){const a=i/n*6.2832;lp.push(Math.cos(a)*R*.93,H*.62,Math.sin(a)*R*.93)}for(let i=0;i<n;i++)ix.push(c0,c0+2+i,c0+1+i);
  const lg=this.lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));lg.setIndex(ix);lg.computeVertexNormals();this.c0=c0;this.n=n;this.H=H*.62;const tea=new THREE.Mesh(lg,patch(new THREE.MeshStandardMaterial({color:'#a8b83a',roughness:.12,emissive:'#5a6a10',emissiveIntensity:.35,side:THREE.DoubleSide}),{key:'tea',cab:1,train:1}));this.cup.add(tea);
  const gl=new THREE.Mesh(new THREE.CylinderGeometry(R,R*.93,H,24,1,true),new THREE.MeshStandardMaterial({color:'#eaf6f6',roughness:.05,metalness:.1,transparent:true,opacity:.24,side:THREE.DoubleSide,depthWrite:false}));gl.position.y=H/2;this.cup.add(gl);const rim=new THREE.Mesh(new THREE.TorusGeometry(R,.0016,6,28),patch(new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.1}),{key:'ring',cab:1,train:1}));rim.rotation.x=Math.PI/2;rim.position.y=H;this.cup.add(rim);const cs=new THREE.Mesh(new THREE.CylinderGeometry(.052,.05,.006,24),patch(new THREE.MeshStandardMaterial({color:'#6b4a2f',roughness:.8}),{key:'cst',cab:1,train:1}));cs.position.y=.002;this.cup.add(cs);
  this.tx=this.tz=this.vx=this.vz=0;this.lt='';this.g.traverse(o=>{o.frustumCulled=false})}
 slosh(ax,al,dt){// 前後・左右の加速度→水面のかたむき
  const W=88,D=2.1;const f=(t,v,a)=>{v+=(-W*(t+a/9.8*2.3)-D*v)*dt;return[t+v*dt,v]};[this.tz,this.vz]=f(this.tz,this.vz,ax);[this.tx,this.vx]=f(this.tx,this.vx,al);this.tz=clamp(this.tz,-.72,.72);this.tx=clamp(this.tx,-.72,.72)}
 update(o,dt){this.sp.rotation.z=-(-135+Math.min(100,o.kmh)/100*270)*Math.PI/180;this.br.rotation.z=-(-135+clamp(o.bc,0,1.28)*3.8/5*270)*Math.PI/180;this.lev.rotation.x=mix(this.lev.rotation.x,o.lev*.62,1-Math.exp(-dt*22));
  const p=this.lg.attributes.position,R=this.R*.93,t=o.time;for(let i=0;i<=this.n;i++){const a=i/this.n*6.2832,x=Math.cos(a)*R,z=Math.sin(a)*R,y=this.H+x*this.tx+z*this.tz+Math.sin(a*2+t*9)*.0006*Math.abs(this.vz);p.setY(this.n+1+i,y);p.setY(this.c0+1+i,y)}p.needsUpdate=true;
  const on=(m,v)=>m.color.copy(m.userData.c).multiplyScalar(v?1.7:.10);on(this.lampM[0],o.door);on(this.lampM[1],o.warn);on(this.lampM[2],o.slip);
  if(o.rain){this.wph=(this.wph+dt)%2.1;const s=.62,q=this.wph<s?this.wph/s:this.wph<2*s?2-this.wph/s:0;const e=q;this.wp.rotation.z=-.98+1.96*e}else{this.wp.rotation.z=-1.44}
  const k=o.lcd.join('|');if(k!==this.lt){this.lt=k;const g=this.lcdC.getContext('2d');g.fillStyle='#06211f';g.fillRect(0,0,384,288);g.fillStyle='#8feedd';g.textAlign='left';g.textBaseline='middle';g.font=`700 30px ${F}`;g.fillText(o.lcd[0],18,38);g.fillStyle='#fff';g.font=`700 66px ${F}`;g.fillText(o.lcd[1],16,102);g.fillStyle='#8feedd';g.font=`700 30px ${F}`;g.fillText(o.lcd[2],18,172);g.fillStyle='#ffd27a';g.font=`700 58px ${F}`;g.fillText(o.lcd[3],16,234);this.lcdT.needsUpdate=true}}
}
