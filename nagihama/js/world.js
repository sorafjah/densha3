// 町・鉄橋・山・トンネル・海・港。240mごとにまとめて組み立てる
import*as THREE from'../lib/three.module.min.js';
import{S0,S1,STA,BR0,BR1,T0,T1,END,D2,CROSS,LIM,RIV,pt,hdg,trackY,grade,kap,ground,shore,noise,fbm,rng,clamp,mix,ss,limAt}from'./line.js';
import{B,col,shade,world,ground_,trackTex,leafTex,cedarTex,grassTex,flowerTex,veg,cards,vegGeo,crossGeo,canv}from'./build.js';
import{patch,U,waterMat,WT}from'./look.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const F='"BIZ UDPGothic","Hiragino Sans",sans-serif';
export const chunks=[];export const lod=(s,k=1)=>{for(const g of chunks){const d=Math.abs(g.userData.m-s)-120;g.visible=d<2300;for(const c of g.children)if(c.userData.r)c.visible=d<c.userData.r*k}};
export const root=new THREE.Group();
const CH=240,LAT=[-900,-640,-450,-320,-230,-165,-118,-84,-60,-43,-31,-22,-15.5,-10.5,-7,-3.4,-1.9,1.9,5.7,7.2,10.5,13,16,20,25,31,39,50,66,90,125,180,260,370,520,700,900];
const W=world(),GM=ground_();
const near=(s,a,b)=>s>a&&s<b,atSta=(s,m=14)=>STA.some(q=>s>q.s-PL-m&&s<q.s+m+8),PL=92,nearX=(s,m=7)=>CROSS.some(c=>Math.abs(s-c)<m);
export const sign={map:null,rect:{}};
// ---- 看板の絵
function signs(){const S=2048;const T=canv(S,S,(g)=>{let x=0,y=0,H=0;const add=(id,w,h,f)=>{if(x+w>S){x=0;y+=H+6;H=0}g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);f(g,w,h);g.restore();sign.rect[id]=[x/S,1-(y+h)/S,(x+w)/S,1-y/S];x+=w+6;H=Math.max(H,h)};
 const t=(s,x,y,z,c='#1b2733',al='center',w='700')=>{g.fillStyle=c;g.font=`${w} ${z}px ${F}`;g.textAlign=al;g.textBaseline='middle';g.fillText(s,x,y)};
 STA.forEach((q,i)=>add('sta'+i,660,290,(g,w,h)=>{g.fillStyle='#fbfaf5';g.fillRect(0,0,w,h);t(q.n,w/2,86,86);t(q.k,w/2,158,30);g.fillStyle='#1c7f86';g.fillRect(0,188,w,42);g.fillStyle=q.c;g.fillRect(w/2-30,188,60,42);t(q.r,w/2,258,25,'#445');const a=STA[i-1],b=STA[i+1];if(a)t('◀ '+a.n,22,210,28,'#fff','left');if(b)t(b.n+' ▶',w-22,210,28,'#fff','right');g.strokeStyle='#9aa4a8';g.lineWidth=6;g.strokeRect(3,3,w-6,h-6)}));
 add('stop',200,200,(g)=>{g.fillStyle='#f4f2ea';g.fillRect(0,0,200,200);g.fillStyle='#d4322a';g.beginPath();g.moveTo(100,8);g.lineTo(192,100);g.lineTo(100,192);g.lineTo(8,100);g.fill();t('4',100,106,108,'#fff')});
 for(const l of[45,55,65,75,80])add('l'+l,150,150,(g)=>{g.fillStyle='#ffd22e';g.fillRect(0,0,150,150);g.strokeStyle='#222';g.lineWidth=6;g.strokeRect(5,5,140,140);t(l,75,80,92,'#161616')});
 add('horn',150,150,(g)=>{g.fillStyle='#f4f2ea';g.fillRect(0,0,150,150);g.fillStyle='#d4322a';g.fillRect(12,12,126,126);t('笛',75,80,92,'#fff')});
 for(const d of[300,200,100,50])add('d'+d,130,150,(g)=>{g.fillStyle='#f4f2ea';g.fillRect(0,0,130,150);t(d,65,62,d>99?58:70,'#1b2733');t('m',65,122,34)});
 add('xing',300,300,(g)=>{g.clearRect(0,0,300,300);g.translate(150,150);for(const a of[-.55,.55]){g.save();g.rotate(a);for(let i=0;i<8;i++){g.fillStyle=i%2?'#1c1c1c':'#ffd22e';g.fillRect(-148+i*37,-21,37,42)}g.restore()}});
 const sh=[['はやし食堂','#b5342a','#fff8e6'],['川村書店','#23508a','#fff'],['スーパー まるよし','#2d8a45','#fff'],['喫茶 灯台','#5a3a26','#ffe9b8'],['山田歯科','#eef4f6','#23608a'],['クリーニング','#e7f1f7','#d14a5a'],['なぎはま水産','#17435e','#ffe25a'],['干物 いそや','#efe3c8','#7a2c1d'],['鯛やき','#7a1f1c','#fff2d6'],['貸間あり','#f7f3e4','#333'],['凪浜温泉','#fff6e8','#c23a50'],['釣具','#ffd22e','#17325e']];
 sh.forEach(([s,b,c],i)=>add('s'+i,400,92,(g,w,h)=>{g.fillStyle=b;g.fillRect(0,0,w,h);t(s,w/2,50,Math.min(62,360/s.length*1.05),c)}));
 add('tun',420,110,(g,w,h)=>{g.fillStyle='#5c564c';g.fillRect(0,0,w,h);t('霧ヶ谷トンネル',w/2,58,50,'#e9e2cf')});
 add('led',420,84,(g,w,h)=>{g.fillStyle='#0a0a0a';g.fillRect(0,0,w,h);t('各停  凪浜',w/2,45,54,'#ffab2e')});
 for(let i=0;i<4;i++)add('p'+i,180,250,(g,w,h)=>{const c=[['#1f8ec2','#ffd34d','海','へ'],['#e8743b','#fff2d6','祭','り'],['#3b8a5a','#f7f0c8','山','歩き'],['#f3ead6','#c23a50','湯','めぐり']][i];g.fillStyle=c[0];g.fillRect(0,0,w,h);g.fillStyle=c[1];g.beginPath();g.arc(w*.62,h*.34,58,0,7);g.fill();t(c[2],62,150,92,i==3?'#c23a50':'#fff');t(c[3],w/2,222,34,i==3?'#333':'#fff')});
 add('vend',200,360,(g,w,h)=>{g.fillStyle='#f3f6f7';g.fillRect(0,0,w,h);g.fillStyle='#cfe8f5';g.fillRect(14,20,172,196);const c=['#d8432f','#2f7fb8','#f0b429','#3a8f55','#fff','#7a4a2a','#e07fa8'];for(let j=0;j<3;j++)for(let i=0;i<6;i++){g.fillStyle=c[(i*3+j*5)%7];g.fillRect(22+i*28,30+j*64,20,44);g.fillStyle='#26323a';g.fillRect(24+i*28,78+j*64,16,6)}g.fillStyle='#26323a';g.fillRect(24,284,150,46);g.fillStyle='#c8322b';g.fillRect(0,230,w,26)});
 add('clock',160,160,(g)=>{g.fillStyle='#fdfdf8';g.beginPath();g.arc(80,80,78,0,7);g.fill();g.strokeStyle='#26323a';g.lineWidth=7;g.stroke();for(let i=0;i<12;i++){const a=i*.5236;g.beginPath();g.moveTo(80+Math.sin(a)*62,80-Math.cos(a)*62);g.lineTo(80+Math.sin(a)*70,80-Math.cos(a)*70);g.stroke()}g.beginPath();g.moveTo(80,80);g.lineTo(80,24);g.moveTo(80,80);g.lineTo(118,96);g.stroke()});
 },{an:8});sign.map=T;return patch(new THREE.MeshLambertMaterial({map:T,alphaTest:.4,emissiveMap:T,emissive:0xffffff,vertexColors:true}),{key:'s',emi:'totalEmissiveRadiance*=uNight*.75*vColor.r;',color:'diffuseColor.rgb=texture2D(map,vMapUv).rgb;'})}
/** 看板の板。lit=夜に光る強さ */
export const plate=(b,id,x,y,z,w,h,lit=.6,yaw=0,two=true)=>{const r=sign.rect[id],c=Math.cos(yaw),n=Math.sin(yaw),P=(i,j,o)=>[x+c*i-n*o,y+j,z+n*i+c*o],uv=[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]],C=[lit,lit,lit];
 b.quad(P(-w/2,0,-.02),P(w/2,0,-.02),P(w/2,h,-.02),P(-w/2,h,-.02),C,0,0,uv);if(two)b.quad(P(w/2,0,.02),P(-w/2,0,.02),P(-w/2,h,.02),P(w/2,h,.02),C,0,0,uv)};
// ---- 地面
const cc=h=>col(h),lerp=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const GR=cc('#829c58'),GD=cc('#64824a'),DR=cc('#9a9080'),TW=cc('#a8a49a'),SD=cc('#dcc9a0'),RK=cc('#6e675e'),BD=cc('#7d776c'),PD=cc('#8fb24a'),FO=cc('#4d6d3a'),CT=cc('#a29c91');
function gcol(s,d,h,sl){const a=Math.abs(d-1.9),n=fbm(s*.02,d*.02+4,3);let c;
 if(a<7.4)c=DR;else if(s<1460){const m=ss(230,330,Math.abs(d));c=lerp(lerp(TW,GR,ss(.45,.62,n)*.8),FO,m);if(s>1080)c=lerp(c,GR,ss(1080,1300,s)*.7)}
 else if(s<1900){c=lerp(GR,GD,n);if(h<RIV+1.2)c=lerp(BD,cc('#a79c86'),n)}
 else if(s<T1+1){const st=ss(2500,2600,s)*(1-ss(2780,2880,s));c=lerp(FO,GD,n*.7);if(Math.abs(d)<60)c=lerp(c,lerp(GR,PD,ss(.4,.6,n)),st*.9);if(a<13)c=lerp(DR,GR,.7)}
 else{if(d>0){const e=shore(s);c=s>4930?CT:lerp(GR,DR,.3);if(d>e-2.5)c=s>4930?RK:lerp(SD,RK,ss(.42,.6,fbm(s*.012+3,1,2)));if(h<-.5)c=cc('#3f6f6a')}else{c=lerp(FO,GR,ss(.35,.7,n));if(d>-30)c=lerp(GR,DR,.25);if(s>4900&&d>-150)c=lerp(TW,GR,ss(.45,.6,n)*.6)}}
 return lerp(c,RK,ss(.75,1.35,sl)*(s<1900&&s>1460?.4:.8))}
function terrain(a,b){const st=10,nx=LAT.length,ny=Math.round((b-a)/st)+1,p=[],c=[],u=[],ix=[],o=V();
 for(let j=0;j<ny;j++){const s=Math.min(b,a+j*st);for(let i=0;i<nx;i++){const d=LAT[i],q=a>=T1?Math.max(s,T1+.05):b<=T0?Math.min(s,T0-.05):s,h=ground(q,d);pt(s,d,h,o,true);p.push(o.x,o.y,o.z);u.push(s,d);const e=ground(q,d+(d<0?-3:3)),f=ground(q+3<T0||q>T1?q+3:q-3,d);c.push(...gcol(q,d,h,Math.hypot((e-h)/3,(f-h)/3)))}}
 for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const k=j*nx+i;ix.push(k,k+1,k+nx+1,k,k+nx+1,k+nx)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,GM);m.receiveShadow=true;return m}
// ---- 線路
const bedM=patch(new THREE.MeshLambertMaterial({map:trackTex()}),{key:'bed',color:'diffuseColor.rgb*=1.-uWet*.35;'}),railM=patch(new THREE.MeshStandardMaterial({vertexColors:true,metalness:.85,roughness:.24}),{key:'rail',train:true});
function bed(a,b){const L=[[-3.9,-1],[-3.3,-.92],[-1.9,-.27],[1.9,-.27],[5.7,-.27],[7.1,-.92],[7.7,-1]],p=[],u=[],ix=[],o=V(),n=Math.round((b-a)/5)+1,k=L.length;for(let j=0;j<n;j++){const s=a+(b-a)*j/(n-1);for(const[d,h]of L){pt(s,d,h,o);p.push(o.x,o.y,o.z);u.push((d+1.9)/3.8,s/2.4)}}
 for(let j=0;j<n-1;j++)for(let i=0;i<k-1;i++){const q=j*k+i;ix.push(q,q+1,q+k+1,q,q+k+1,q+k)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,bedM);m.receiveShadow=true;return m}
function rails(a,b){const p=[],nn=[],c=[],ix=[],o=V(),n=Math.max(2,Math.round((b-a)/6)+1),SH=[[-.034,-.16,-1,0,1],[-.034,-.012,-1,0,1],[-.034,0,0,1,0],[.034,0,0,1,0],[.034,-.012,1,0,1],[.034,-.16,1,0,1]],top=[.92,.93,.95],rs=col('#5b3a27');let k=0;
 for(const D of[0,D2])for(const e of[-.5335,.5335]){const st=k;for(let j=0;j<n;j++){const s=a+(b-a)*j/(n-1),H=hdg(s);for(const[x,y,nx,ny,r]of SH){pt(s,D+e+x,y,o);p.push(o.x,o.y,o.z);nn.push(Math.cos(H)*nx,ny,Math.sin(H)*nx);c.push(...(r?rs:top));k++}}for(let j=0;j<n-1;j++)for(const i of[0,2,4]){const q=st+j*6+i;ix.push(q,q+1,q+7,q,q+7,q+6)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix.reverse());return new THREE.Mesh(g,railM)}
// ---- 建物
const WALL=['#d9d2c4','#c9b9a2','#b9c0c4','#e4ddd0','#a89a8c','#c7a68c','#9fb0b4','#d8c8a8','#b7836a','#ddd9d2','#8e9aa0','#cdb8b0'],ROOF=['#4a4f58','#6b3f34','#3d5566','#5a5148','#7a4a38','#444a4a','#35506b'];
function house(b,r,w,l,fl=2){const h=fl*2.8,c=WALL[r()*WALL.length|0],q=ROOF[r()*ROOF.length|0],sd=r();b.box(0,-.5,0,w,h+.5,l,c,3,sd);b.gable(0,h,0,w,l,1.5+r()*.9,.5,q,c,3,sd,r()<.5?1:0);if(r()<.55){b.box((r()<.5?-1:1)*(w/2+1),0,(r()-.5)*l*.4,2,2.5,l*.5,c,3,sd+.3,q)}if(r()<.3)b.box(w*.2,h+.8,l*.2,.8,1.7,.8,'#8a8078',6,sd)}
function block(b,r,w,l,fl,k){const z=k===2?3.6:2.9,h=fl*z,c=WALL[r()*WALL.length|0],sd=r();b.box(0,-.6,0,w,h+.6,l,c,k,sd,'#8d8a84',6);b.box(0,h,0,w,.8,.25,shade(c,.8));for(const e of[-1,1]){b.box(e*(w/2-.12),h,0,.25,.8,l,shade(c,.85));b.box(0,h,e*(l/2-.12),w,.8,.25,shade(c,.85))}
 b.box((r()-.5)*w*.4,h,(r()-.5)*l*.4,3,2.4,3.4,shade(c,.9),6,sd);if(r()<.5)b.cyl((r()-.5)*w*.5,h+.8,(r()-.5)*l*.5,1.1,1.1,1.7,10,'#c9ced0');if(r()<.4)for(let i=0;i<3;i++)b.box(-w*.3+i*1.4,h,l*.3,1,1,1,'#b9bdbd')}
function shop(b,P,r,w,l,i,face){const c=WALL[r()*WALL.length|0],fl=1+(r()*2.4|0),h=3+fl*2.8,sd=r();b.box(0,3,0,w,h-3,l,c,3,sd,'#7c7a75',6);b.box(0,-.4,0,w,3.4,l,shade(c,.9),5,sd);const z=face*(w/2+.02);b.box(face*(w/2+.45),2.65,0,1,.14,l*.94,['#b5342a','#2d6a8a','#d9a441','#3f7a4a'][r()*4|0]);P.O=b.O;P.R=b.R;P.F=b.F;P.U=b.U;plate(P,'s'+i%12,face*(w/2+.12),3.05,0,Math.min(l*.85,4.6),1.05,1,-face*Math.PI/2,false);if(r()<.5){plate(P,'s'+(i+5)%12,face*(w/2+.6),4.6,l*.42,2.6,.6,1,0)}}
// ---- 駅
export const DOORS=[-3.35,-10,-16.65];
const tY=.0;
function station(i,b,P){const q=STA[i],s0=q.s-PL,s1=q.s+7,L=s1-s0,R=rng(40+i),wood=i===2,sea=i===3;
 const deck=(e,o,w)=>{for(let s=s0;s<s1-.01;s+=5){const t=Math.min(s1,s+5),u0=s-q.s,u1=t-q.s,H=1.1,A=(d,h,z)=>{const r=pt(z,d,h);return[r.x,r.y,r.z]};const a=e*o,c=e*(o+w)+(e>0?0:0);b.frame();const C='#a8a39a',X=(z)=>e<0?-a+0:a;const uv=[[0,u0],[0,u1],[w,u1],[w,u0]];
   const f=(p0,p1,p2,p3,k,cl,uvv,sd)=>{b.O=[0,0,0];b.R=[1,0,0];b.U=[0,1,0];b.F=[0,0,1];b.quad(p0,p1,p2,p3,cl,k,sd,uvv)};const Da=e<0?-o:D2+o,Db=e<0?-o-w:D2+o+w;
   const p=[A(Da,H,s),A(Da,H,t),A(Db,H,t),A(Db,H,s)];e<0?f(p[0],p[1],p[2],p[3],13,wood?'#8f8678':C,uv,1):f(p[3],p[2],p[1],p[0],13,wood?'#8f8678':C,[uv[3],uv[2],uv[1],uv[0]],1);
   const g=[A(Da,-1,s),A(Da,-1,t),A(Da,H,t),A(Da,H,s)];const gu=[[u0,0],[u1,0],[u1,2.1],[u0,2.1]];e<0?f(g[1],g[0],g[3],g[2],6,'#8d877d',[gu[1],gu[0],gu[3],gu[2]],0):f(g[0],g[1],g[2],g[3],6,'#8d877d',gu,0);
   const h=[A(Db,-1.6,s),A(Db,-1.6,t),A(Db,H,t),A(Db,H,s)];e<0?f(h[0],h[1],h[2],h[3],6,'#8d877d',gu,0):f(h[1],h[0],h[3],h[2],6,'#8d877d',[gu[1],gu[0],gu[3],gu[2]],0)}
  b.at(s1,e<0?-o-w/2:D2+o+w/2,-1.4);b.box(0,0,0,w,2.5,.1,'#8d877d',6);b.at(s0,e<0?-o-w/2:D2+o+w/2,-1.4);b.box(0,0,0,w,2.5,.1,'#8d877d',6)};
 const w1=sea?4.2:4.8,w2=sea?3:3.9;deck(-1,1.62,w1);deck(1,1.62,w2);
 const D=(s,d,h=1.1,y=0)=>{b.at(s,d,h,y);P.at(s,d,h,y)};
 const post=wood?'#5a4030':sea?'#e9ece8':i===4?'#33566b':'#5f7f78';
 const roof=(a,z,d,w,side)=>{for(let s=a;s<z-.1;s+=10){const m=s+5;b.at(m,d,1.1);if(wood){b.box(0,2.95,0,w+.6,.16,10.05,'#4b3a30',7,.2);b.gable(0,3.1,0,w+.4,10.05,1.05,.2,'#4d4742','#6b5342',7,.3,0)}else{const c=i===4?'#d9e2e2':'#dcdcd4';b.quad([-w/2-.3,3.42,-5.02],[w/2+.3,3.42,-5.02],[w/2+.3,3.42,5.02],[-w/2-.3,3.42,5.02],i===4?'#4f7f96':'#7f8a86',0);b.box(0,3.2,0,w+.6,.05,10.04,c,12,1.05,undefined,0,false);b.box(-w/2-.3,3.16,0,.09,.34,10.04,i===4?'#2f6f8f':'#47706a');b.box(w/2+.3,3.16,0,.09,.34,10.04,i===4?'#2f6f8f':'#47706a')}
   for(const e of[-2.6,2.6]){b.at(m+e,d,1.1);b.box(-side*.5,0,0,.17,3.2,.17,post,wood?7:0);b.beam([-side*.5,2.2,0],[side*(w/2-.3),3.15,0],.1,.12,post);b.beam([-side*.5,2.4,0],[-side*(w/2-.2),3.15,0],.1,.12,post)}
   b.at(m,d+side*.6,1.1);b.box(0,3.0,0,.16,.09,2.4,'#fff6e2',9,3.2,undefined,0,false)}};
 const spans=[[[-90,0],[-78,-8]],[[-72,-22],[-60,-30]],[[-52,-32],null],[[-46,-36],null],[[-88,2],[-70,-10]]][i];
 roof(q.s+spans[0][0],q.s+spans[0][1],-1.62-w1*.56,w1*.78,1);if(spans[1])roof(q.s+spans[1][0],q.s+spans[1][1],D2+1.62+w2*.58,w2*.72,-1);
 const board=(s,d,side)=>{D(s,d);b.box(0,.4,-1.35,.09,2.3,.09,post);b.box(0,.4,1.35,.09,2.3,.09,post);plate(P,'sta'+i,0,1.42,0,2.7,1.18,.95,Math.PI/2);b.box(0,2.62,0,.12,.07,2.8,'#dfe4e4');b.box(0,1.35,0,.12,.07,2.8,'#dfe4e4')};
 for(const s of[-14,-44,-76])board(q.s+s,-1.62-w1+.35);for(const s of[-26,-62])board(q.s+s,D2+1.62+w2-.3);
 const bench=(s,d,y)=>{D(s,d,1.1,y);const c=['#d9583b','#2f7fb8','#5a4030','#1a9aa0','#e08a2c'][i];for(let k=0;k<4;k++){b.box(-.75+k*.5,.38,0,.44,.06,.42,c,wood?7:0);b.box(-.75+k*.5,.46,.2,.44,.42,.06,c,wood?7:0)}b.box(0,.05,.05,1.9,.33,.08,'#555')};
 for(const s of[-20,-34,-52,-68])bench(q.s+s,-1.62-w1+.7,-Math.PI/2);for(const s of[-36,-54])bench(q.s+s,D2+1.62+w2-.6,Math.PI/2);
 const vend=(s,d,y)=>{D(s,d,1.1,y);b.box(0,0,.0,1,1.85,.72,'#d3dadd');plate(P,'vend',0,.02,-.38,.98,1.8,1.5,0,false)};if(i!==2)vend(q.s-27,-1.62-w1+.5,-Math.PI/2);if(i===0||i===4)vend(q.s-28.2,-1.62-w1+.5,-Math.PI/2);
 for(let k=0;k<4;k++){D(q.s-39-k*1.1,-1.62-w1+.12);plate(P,'p'+(k+i)%4,0,.95,0,.72,1,.6,-Math.PI/2)}
 D(q.s-24,-1.62-w1*.45);plate(P,'clock',0,2.5,0,.66,.66,1);b.box(0,3.1,0,.05,.4,.05,post);
 // 柵と街灯
 for(let s=s0+2;s<s1-1;s+=3){b.at(s+1.5,-1.62-w1+.06,1.1);b.box(0,0,1.5,.07,1.15,.07,post);b.box(0,1.1,0,.07,.07,3,post);b.box(0,.55,0,.05,.05,3,post);if(!sea||s%6<3){b.at(s+1.5,D2+1.62+w2-.06,1.1);b.box(0,0,1.5,.07,1.05,.07,post);b.box(0,1,0,.06,.06,3,post)}}
 for(let s=q.s-84;s<q.s+5;s+=15)for(const e of[-1,1]){const d=e<0?-1.62-w1+.25:D2+1.62+w2-.2;b.at(s,d,1.1);b.cyl(0,0,0,.05,.04,3.9,6,post);b.box(-e*.35,3.86,0,.75,.07,.16,post);b.box(-e*.55,3.79,0,.42,.07,.2,'#fff2d2',9,4.2,undefined,0,false)}
 // 停止位置
 b.at(q.s+1.6,-2.25,1.1);P.at(q.s+1.6,-2.25,1.1);b.cyl(0,0,0,.035,.035,1.75,6,'#dfe4e4');plate(P,'stop',0,1.2,0,.62,.62,1);
 b.at(q.s,-1.86,1.105);b.box(0,0,0,.5,.012,.16,'#e8442e',12,1.4);b.at(q.s,0,-.25);b.box(0,0,0,.95,.05,.18,'#fff6df',12,1.2);
 // 駅舎
 if(i===0){b.at(q.s-40,-17);b.box(0,-1,0,13,9,44,'#d6cdbd',2,.31,'#8d8a84',6);b.box(0,8,0,14,.7,45.5,'#b4553c');b.at(q.s-40,-10.2,1.1);b.box(0,3.3,0,3.2,.25,9,'#dcdcd4',12,1);b.box(0,-2,0,3,2,9,'#8d877d',6)}
 if(i===1){b.at(q.s-42,-13,0);house(b,rng(8),7,15,1)}
 if(i===2){b.at(q.s-44,-11.4,.2);b.box(0,-1.6,0,8,5.2,16,'#6f523c',7,.4);b.gable(0,3.5,0,8,16,2.6,.9,'#4a4a50','#7a5c44',7,.4,0);for(const z of[-5,-1.6,1.6,5])b.box(4.03,.7,z,.08,1.5,1.8,'#ffd99a',9,1.6);b.at(q.s-44,-6.6,1);b.box(0,-2.4,0,1.6,2.4,6,'#8d877d',6)}
 if(i===3){b.at(q.s-41,-7.6,1.1);b.box(0,-2.6,0,3.4,5.8,11,'#eef0ea',6,.3);b.box(0,3.2,0,4.4,.22,12.4,'#2f7f86');b.box(1.72,.8,0,.05,1.5,7,'#bfe3e6',9,1)}
 if(i===4){b.at(END+13,.5,-.6);b.box(0,0,0,34,1.7,14,'#a8a39a',13,1,'#a8a39a',13);b.at(END+25,.5,1.1);b.box(0,0,0,38,4.4,12,'#eee7d8',5,.21,'#6b7f86',6);b.box(0,4.2,0,40,.6,14,'#2f6f8f');b.gable(0,4.8,0,14,14,4.2,.6,'#2f6f8f','#f4eee0',0,.2,0);P.at(END+25,.5,1.1);plate(P,'sta4',0,4.9,-7.1,5.2,2.3,1.2,0,false);plate(P,'clock',0,7.4,-7.08,1,1,1.2,0,false);for(const d of[0,D2]){b.at(END+1,d,-.3);for(const e of[-.8,.8]){b.beam([e,0,2.2],[e,1.25,0],.2,.22,'#d2a21c');b.beam([e,0,0],[e,1.25,0],.2,.2,'#d2a21c')}b.box(0,.95,-.12,2.1,.42,.24,'#d4322a');b.box(0,.5,.1,1.8,.14,.14,'#d2a21c')}}}
// ---- 鉄橋
function bridge(b){const c='#a4412f',D='#7c3226',n=3,L=(BR1-BR0)/n,dl=-2.75,dr=D2+2.75,H=7.4;
 for(let k=0;k<n;k++){const a=BR0+k*L,m=9,st=L/m;const p=(s,d,h)=>{const o=pt(s,d,h);return[o.x,o.y,o.z]};b.frame();b.F=[0,0,1];const be=(s,d,h,t,e,g,w,q,cl=c)=>b.beam(p(s,d,h),p(t,e,g),w,q,cl,14);
  for(const d of[dl,dr]){be(a+.6,d,-.75,a+L-.6,d,-.75,.42,.62);be(a+st,d,H,a+L-st,d,H,.42,.5);for(let i=0;i<m;i++){const s=a+i*st,t=s+st;if(i>0)be(s,d,-.75,s,d,H,.26,.3);if(i===0)be(s+.6,d,-.75,t,d,H,.42,.46);else if(i===m-1)be(s,d,H,t-.6,d,-.75,.42,.46);else i%2?be(s,d,H,t,d,-.75,.24,.32):be(s,d,-.75,t,d,H,.24,.32)}}
  for(let i=1;i<m;i++){const s=a+i*st;be(s,dl,H,s,dr,H,.26,.36);if(i<m-1){be(s,dl,H,s+st,dr,H,.12,.14,D);be(s,dr,H,s+st,dl,H,.12,.14,D)}be(s,dl,-1.15,s,dr,-1.15,.36,.62,D);be(s,dl,H-1.3,s,dl+1.4,H,.14,.16,D);be(s,dr,H-1.3,s,dr-1.4,H,.14,.16,D)}
  be(a+.6,dl,-1.15,a+.6,dr,-1.15,.36,.62,D);be(a+L-.6,dl,-1.15,a+L-.6,dr,-1.15,.36,.62,D);for(const d of[-.75,.75,D2-.75,D2+.75])be(a+.5,d,-.62,a+L-.5,d,-.62,.22,.6,D)}
 for(let s=BR0;s<BR1;s+=.75)for(const d of[0,D2]){b.at(s,d,-.31);b.box(0,0,0,2.3,.16,.24,'#5d4b3d',7,.3)}
 for(let s=BR0;s<BR1;s+=6){b.at(s+3,1.9,-.32);b.box(0,0,0,1,.05,6,'#77736c',6,.4);b.at(s+3,-2.1,-.32);b.box(0,0,0,.7,.05,6,'#77736c',6,.4)}
 for(let k=0;k<=n;k++){const y=trackY(BR0+k*L);b.at(BR0+k*L,1.9,-y-1);const e=k===0||k===n;b.box(0,0,0,e?11:9.4,y-.35,e?4:2.6,'#a59d90',15,.6);b.box(0,y-.6,0,e?11.4:10,.5,e?4.4:3.2,'#b4ac9f',6)}}
// ---- トンネル
const tubeM=patch(new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide}),{key:'tube',vp:'varying vec2 vM;',vm:'vM=uv;',fp:'varying vec2 vM;float wn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}',
 color:`{vec3 C=vec3(.46,.42,.37)*(.62+.5*wn(vM*vec2(.35,1.3))-.24*wn(vec2(vM.x*2.2,vM.y*.3)));C*=1.-.35*smoothstep(.46,.5,abs(fract(vM.x/6.)-.5));float z=abs(fract(vM.x/24.)-.5)*24.;float l=0.;for(float i=0.;i<2.;i++){float dx=mix(12.-z,12.+z,i);float dy=vM.y-3.2;l+=1./(1.6+dx*dx*.34+dy*dy*.55);}
 float e=min(vM.x,480.-vM.x);vec3 L=vec3(1.,.72,.40)*l*.85+mix(uFogA,vec3(.9),.3)*exp(-e/9.)*.8*(1.-uNight*.7)+.012;diffuseColor.rgb=C*L+C*headL(vWP)*.75;}`});
function tunnel(b,P){const n=18,p=[],c=[],u=[],ix=[],cx=1.9,o=V();const sec=[];for(let i=0;i<=n;i++){const a=Math.PI*(i/n);sec.push([cx-Math.cos(a)*5.05,1.5+Math.sin(a)*4.9])}sec.unshift([cx-5.05,-1]);sec.push([cx+5.05,-1]);const k=sec.length,m=81;
 for(let j=0;j<m;j++){const s=T0+(T1-T0)*j/(m-1);let v=0;sec.forEach(([d,h],i)=>{if(i)v+=Math.hypot(d-sec[i-1][0],h-sec[i-1][1]);pt(s,d,h,o);p.push(o.x,o.y,o.z);c.push(1,1,1);u.push(s-T0,v)})}
 for(let j=0;j<m-1;j++)for(let i=0;i<k-1;i++){const q=j*k+i;ix.push(q,q+1,q+k+1,q,q+k+1,q+k)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const t=new THREE.Mesh(g,tubeM);t.material.side=THREE.DoubleSide;root.add(t);
 for(let s=T0+12;s<T1;s+=24){b.at(s,-2.75,3.05);b.box(0,0,0,.12,.16,1.1,'#ffdca4',9,6,undefined,0,false)}
 // 坑門
 for(const[s,e]of[[T0,-1],[T1,1]]){const y=trackY(s),W2=17,Ht=11.5;b.at(s,cx,0);const f=e<0?-.02:.02;const q=(a,b_)=>b.quad(...(e<0?[[a[0],a[1],f],[b_[0],b_[1],f],[b_[2],b_[3],f],[a[2],a[3],f]]:[[b_[0],b_[1],f],[a[0],a[1],f],[a[2],a[3],f],[b_[2],b_[3],f]]),'#8d8375',15,.4,(e<0?[[a[0],a[1]],[b_[0],b_[1]],[b_[2],b_[3]],[a[2],a[3]]]:[[b_[0],b_[1]],[a[0],a[1]],[a[2],a[3]],[b_[2],b_[3]]]));
  for(let i=1;i<k-2;i++){const A=[sec[i][0]-cx,sec[i][1]],B2=[sec[i+1][0]-cx,sec[i+1][1]];q([A[0],A[1],A[0]/5.05*5.05,Ht],[B2[0],B2[1],B2[0],Ht])}q([-W2,-3,-W2,Ht],[-5.05,-3,-5.05,Ht]);q([5.05,-3,5.05,Ht],[W2,-3,W2,Ht]);
  for(let i=1;i<k-2;i++){const A=[sec[i][0]-cx,sec[i][1]],B2=[sec[i+1][0]-cx,sec[i+1][1]];const z=e*.35;b.beam([A[0]*1.06,A[1]+.0,z],[B2[0]*1.06,B2[1]+.0,z],.7,.62,'#a89e8e',6)}
  b.box(0,Ht,0,W2*2+.6,.7,1.5,'#a89e8e',6,.3);b.box(0,Ht-1.3,0,W2*2,.3,.6,'#a89e8e',6,.3);P.at(s,cx,0);plate(P,'tun',0,8,e*.2,4.2,1.1,.5,0);
  // 上の斜面のふた
  const G=(d)=>ground(e<0?T0+1:T1-1,d)-y;b.at(s+(-e)*.0,0,0);for(let d=-80;d<84;d+=6){const g0=G(d),g1=G(d+6),out=d<cx-W2-2||d>cx+W2-3,lo=out?-14:Ht-.4,t0=out?g0:Math.max(Ht,g0),t1=out?g1:Math.max(Ht,g1);if(t0<=lo&&t1<=lo)continue;const q=e<0?[[d,lo,0],[d+6,lo,0],[d+6,Math.max(lo,t1),.6],[d,Math.max(lo,t0),.6]]:[[d+6,lo,0],[d,lo,0],[d,Math.max(lo,t0),-.6],[d+6,Math.max(lo,t1),-.6]];b.quad(...q,'#5f8444',16)}}}
// ---- 道・踏切・電柱
const roadL=(b,s0,s1,d,w,h=.06)=>{for(let s=s0;s<s1-.1;s+=6){const t=Math.min(s1,s+6),A=(z,q)=>{const o=pt(z,q,0);return[o.x,Math.max(o.y-.95,ground(z,q))+h,o.z]};b.frame();b.F=[0,0,1];b.quad(A(s,d+w/2),A(t,d+w/2),A(t,d-w/2),A(s,d-w/2),'#5c5d5f',10,w,[[w,s],[w,t],[0,t],[0,s]])}};
const roadX=(b,s,d0,d1,w)=>{for(let d=d0;d<d1-.1;d+=6){const e=Math.min(d1,d+6),onT=q=>q>-3.4&&q<7.2,A=(z,q)=>{const o=pt(z,q,0);return[o.x,o.y+(onT(q)?-.03:mix(-.89,-.03,ss(-9,-3.4,q)*(1-ss(7.2,12.5,q)))),o.z]};b.frame();b.F=[0,0,1];b.quad(A(s-w/2,e),A(s+w/2,e),A(s+w/2,d),A(s-w/2,d),'#5c5d5f',10,w,[[0,e],[w,e],[w,d],[0,d]])}};
export const lamps=[],arms=[];
function crossing(b,P,s){roadX(b,s,-90,-60,7);roadX(b,s,-60,-3.4,7);roadX(b,s,-3.4,7.2,7);roadX(b,s,7.2,64,7);for(const[d,z,f]of[[-4.6,-5,1],[8.4,5,-1]]){b.at(s+z,d,-.8);for(let i=0;i<8;i++)b.cyl(0,i*.42,0,.075,.075,.42,7,i%2?'#1c1c1c':'#ffd22e',false);P.at(s+z,d,-.8);plate(P,'xing',0,2.9,0,1.15,1.15,.7,Math.PI/2);b.box(0,2.25,0,.14,.38,1.35,'#1a1a1a');for(const e of[-.44,.44]){const o=b.w(f*-.1,2.44,e);lamps.push({s,p:o,k:e>0})}arms.push({s,o:b.w(0,1.0,-f*.35*0),h:hdg(s),f:z>0?-1:1,d})
 b.at(s-z*.0+z*1.35,d,-.8);b.box(0,0,0,.5,1.2,.4,'#d8d8d0')}}
const polesG=()=>{};
function pole(b,s,d,side,br){const c=br?'#7c3226':'#b9b6ae';if(br)return;b.at(s,d,-1);b.cyl(0,0,0,.17,.12,8.4,8,c,false);b.beam([0,6.95,0],[side*2.9,7.05,0],.07,.07,'#8b9295');b.beam([0,5.9,0],[side*2.4,7.0,0],.05,.05,'#8b9295');b.beam([side*.3,6.0,0],[side*2.75,6.05,0],.045,.045,'#8b9295');b.box(0,7.5,0,1.5,.09,.09,'#8b9295');for(const e of[-.6,.6])b.cyl(e,7.58,0,.06,.05,.18,6,'#e6e2d8')}
function wires(a,b){const p=[],o=V(),A=(s,d,h)=>{pt(s,d,h,o);p.push(o.x,o.y,o.z)};const sp=40;for(let s=a;s<b;s+=sp){for(const D of[0,D2]){const n=8;for(let i=0;i<n;i++){const u=s+sp*i/n,v=s+sp*(i+1)/n,m=t=>6.05-.62*Math.sin(Math.PI*((t-s)/sp))*(s>=T0-30&&s<T1?.35:1);const k=s>=T0-10&&s<T1?-.35:0;A(u,D,5.02);A(v,D,5.02);A(u,D,m(u)+k*.6);A(v,D,m(v)+k*.6);if(i%2===0){A(u,D,5.02);A(u,D,m(u)+k*.6)}}}
  if(!(s>=T0-60&&s<T1)&&!(s>BR0-30&&s<BR1))for(const d of[-3.8,-2.6,6.4,7.6])for(let i=0;i<4;i++){const f=t=>6.6-.5*Math.sin(Math.PI*t);A(s+sp*i/4,d,f(i/4));A(s+sp*(i+1)/4,d,f((i+1)/4))}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));return new THREE.LineSegments(g,wireM)}
const wireM=patch(new THREE.LineBasicMaterial({color:0x2b3034,transparent:true,opacity:.75}),{key:'wire'});
// ---- 組み立て
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),VY=V(0,1,0);
const TY={};
export function buildVeg(lo){const lf=leafTex(),lm=veg(lf,{at:.45}),cm=veg(cedarTex(),{at:.4}),gm=veg(grassTex(),{at:.4,sway:1}),fm=veg(flowerTex(),{at:.4,sway:1});
 TY.tree=[vegGeo(cards(lo?16:24,2.7,{cy:3.7,seed:4}),[2.9,.2,'#4a3b2c']),lm,1];TY.far=[vegGeo(cards(7,3.1,{cy:3.6,seed:9})),lm,0];TY.bush=[vegGeo(cards(7,.95,{cy:.6,seed:6,hy:.6})),lm,1];TY.pine=[vegGeo(cards(18,2.5,{cy:6.6,seed:12,hy:.42,wx:1.25}),[6.6,.2,'#5a4634']),lm,1];TY.cedar=[crossGeo(3,4.6,11),cm,1];TY.cfar=[crossGeo(2,5.4,11),cm,0];TY.grass=[crossGeo(3,1.0,.66),gm,0];TY.flower=[crossGeo(2,1.5,.85),fm,0]}
const TC={tree:['#7fa845','#6c9440','#8fb24c','#5f8a3e'],far:['#5d8238','#4f7434','#6b8f40','#476a33'],bush:['#6f9440','#7ea048','#5f8638'],pine:['#4f7440','#47693c'],cedar:['#5f8a55','#4f7848','#6b9460'],cfar:['#5a8250','#4c7346','#668c58'],grass:['#94a35c','#86995a','#a3a56c','#8f9c58'],flower:['#ffffff']};
export async function build(lo,prog){
 const SM=signs();buildVeg(lo);const total=Math.ceil((S1-S0)/CH);let bc=[];
 const cuts=[];for(let s=S0;s<S1-1;s+=CH)cuts.push([s,Math.min(S1-1,s+CH)]);
 for(let ci=0;ci<cuts.length;ci++){const[a,z]=cuts[ci],b=new B(),P=new B(),r=rng(ci*77+5),grp=new THREE.Group(),veg_={};
  const plant=(t,s,d,k=1,h)=>{const y=h??ground(s,d);const o=pt(s,d,y,V(),true);E.set((r()-.5)*.08,r()*6.283,(r()-.5)*.08);M4.compose(o,Q.setFromEuler(E),V(k*(.85+r()*.3),k*(.85+r()*.35),k*(.85+r()*.3)));(veg_[t]||=[]).push([M4.clone(),TC[t][r()*TC[t].length|0]])};
  // 地面・線路
  const sp=[a,z];if(a<T0&&z>T0)sp.push(T0);if(a<T1&&z>T1)sp.push(T1);sp.sort((x,y)=>x-y);for(let i=0;i<sp.length-1;i++)grp.add(terrainSafe(sp[i],sp[i+1]));
  const e1=Math.min(z,END+2);const bs=[[Math.max(a,S0),Math.min(e1,BR0)],[Math.max(a,BR1),e1]];for(const[x,y]of bs)if(y-x>1)grp.add(bed(x,y));if(e1>a){grp.add(rails(a,e1));const w=wires(a,Math.min(z,END-20));w.userData.r=560;grp.add(w)};
  if(ci===Math.floor((BR0+20-S0)/CH)){const bb=new B();bridge(bb);root.add(bb.mesh(W))}
  if(ci===Math.floor((T0+1-S0)/CH))tunnel(b,P);
  STA.forEach((q,i)=>{if(q.s-40>=a&&q.s-40<z)station(i,b,P)});for(const c of CROSS)if(c>=a&&c<z)crossing(b,P,c);
  for(let s=Math.ceil(a/40)*40;s<z&&s<END;s+=40){if(s>T0-6&&s<T1+6)continue;const st=atSta(s,0);if(nearX(s,5))continue;const br=s>BR0&&s<BR1;pole(b,s,st?-6.75:-3.35,1,br);pole(b,s,st?D2+6.2:D2+3.35,-1,br);if(st){b.at(s,0,-1);b.beam([-6.75,7.05,0],[D2+6.2,7.05,0],.12,.16,'#8b9295');b.beam([-6.75,7.6,0],[D2+6.2,7.6,0],.1,.12,'#8b9295')}}
  // 標識
  LIM.forEach(([x,,l],i)=>{const s=x-20;if(i&&s>=a&&s<z&&l<LIM[i-1][2]||i&&s>=a&&s<z){b.at(s,-2.65,-1);b.cyl(0,0,0,.04,.04,3,6,'#cfd3d3');P.at(s,-2.65,-1);plate(P,'l'+l,0,2.3,0,.72,.72,.6)}});
  for(const q of STA.slice(1))for(const d of[300,200,100,50]){const s=q.s-d;if(s>=a&&s<z&&!(s>T0&&s<T1)){const y=d<100?1.1:-1;b.at(s,d<100?-2.2:-2.6,y);b.cyl(0,0,0,.035,.035,d<100?1.4:2.7,6,'#cfd3d3');P.at(s,d<100?-2.2:-2.6,y);plate(P,'d'+d,0,d<100?1:1.9,0,.62,.72,.8)}}
  for(const c of[...CROSS,T0]){const s=c-170;if(s>=a&&s<z){b.at(s,-2.65,-1);b.cyl(0,0,0,.04,.04,2.6,6,'#cfd3d3');P.at(s,-2.65,-1);plate(P,'horn',0,1.9,0,.62,.62,.5)}}
  // 沿線
  if(a<1500)town(b,P,r,a,Math.min(z,1470),plant);
  if(z>1480&&a<1900)river(b,r,Math.max(a,1480),Math.min(z,1890),plant);
  if(z>1890&&a<T0)hills(b,r,Math.max(a,1890),Math.min(z,T0-4),plant);
  if(z>T0&&a<T1){for(let i=0;i<150;i++)plant(r()<.7?'cfar':'far',Math.max(a,T0+2)+r()*(Math.min(z,T1-2)-Math.max(a,T0+2)),(r()-.5)*300,.9+r()*.5);for(const[x,e]of[[T0,-1],[T1,1]])if(x>=a-5&&x<z+5)for(let i=0;i<46;i++){const d=(r()-.5)*110;if(Math.abs(d-1.9)>19||1)plant(r()<.5?'cedar':'tree',x-e*(3+r()*9),d,.8+r()*.5)}}
  if(z>T1&&a<4940)sea(b,P,r,Math.max(a,T1+4),Math.min(z,4930),plant);
  if(z>4930)harbor(b,P,r,Math.max(a,4930),z,plant);
  // 線路ぎわの草
  for(let i=0;i<(lo?500:1100);i++){const s=a+r()*(z-a),e=r()<.5?-1:1,d=e<0?-3.9-r()*r()*7:D2+3.9+r()*r()*7;if(s>END||s>T0-3&&s<T1+3||s>BR0-8&&s<BR1+8||nearX(s,5)||atSta(s,2))continue;if(s>T1&&s<4930&&d>0&&d>shore(s)-4)continue;plant('grass',s,d,.4+r()*.45);if(r()<.05&&(s>1000&&s<1500||s>2500&&s<2900||s>3850))for(let j=0;j<6;j++)plant('flower',s+r()*3,d+(r()-.5)*1.4,.7+r()*.4)}
  grp.add(b.mesh(W));const pm=P.mesh(SM,false);pm.userData.r=420;grp.add(pm);grp.userData.m=(a+z)/2;chunks.push(grp);
  for(const t in veg_){const L=veg_[t],[g,m,sh]=TY[t],im=new THREE.InstancedMesh(g,m,L.length),c=new THREE.Color();L.forEach(([mt,cl],i)=>{im.setMatrixAt(i,mt);im.setColorAt(i,c.set(cl).multiplyScalar(t==='grass'?1.75:1.9))});im.castShadow=!!sh;im.receiveShadow=t!=='grass';im.computeBoundingSphere();im.userData.r=t==='grass'||t==='flower'?300:t==='far'||t==='cfar'?1700:900;grp.add(im)}
  root.add(grp);prog&&prog((ci+1)/cuts.length*.9);if(ci%2)await new Promise(q=>setTimeout(q))}
 far();waters();root.traverse(o=>{if(o.isMesh||o.isLineSegments){o.updateMatrixWorld(true);o.matrixAutoUpdate=false}});prog&&prog(.95)}
const terrainSafe=terrain;
function town(b,P,r,a,z,plant){let si=r()*12|0;const N=Math.max;for(const e of[-1,1]){
  roadL(b,N(a,-300),z,e<0?-20.5:25.5,e<0?7:6);
  for(let row=0;row<9;row++){const d0=e<0?[30,45,62,80,100,124,150,182,218][row]:[13.4,34.5,50,68,88,112,140,172,210][row];let s=N(a,-300)+r()*4;while(s<z-6){const dens=clamp(1.05-Math.abs(s-190)/1150),big=r()<dens*(row===0&&e>0?.22:.62);let l=big?14+r()*12:8+r()*4,w=big?12+r()*6:8+r()*3;if(e>0&&row===0){w=big?8:6.5;}
   const m=s+l/2;s+=l+(big?2.5:1.6)+r()*2.5;if(s>z)break;if(CROSS.some(c=>Math.abs(m-c)<l/2+5)||Math.abs((m+4000)%160-80)<l/2+3.2&&row>0)continue;if(m>1330&&row>5)continue;
   if(m>1150&&r()<ss(1150,1460,m)*.75){for(let i=0;i<3;i++)plant('tree',m+r()*6,e*(d0+r()*8),.7+r()*.6);continue}
   const d=e*d0;if(atSta(m,l/2)&&d0<(e<0?28:13.2)&&d0<27)continue;b.at(m,d+(r()-.5)*1.5,ground(m,d)-trackY(m),(r()-.5)*.05);
   if(row===0&&e<0&&r()<.72){shop(b,P,r,10,Math.min(l,11),si++,1)}else if(row===1&&e>0&&r()<.5){shop(b,P,r,10,Math.min(l,11),si++,-1)}else if(big){const f=3+(r()*r()*10*dens*(e<0&&row>1||row>2?1.25:.7)|0);block(b,r,w,l,Math.max(3,f),r()<.42?2:1)}else house(b,r,w,l,r()<.8?2:1)}}
  // 並木・電柱・街灯
  for(let s=N(a,-300);s<z;s+=17){if(CROSS.some(c=>Math.abs(s-c)<7)||atSta(s,4)&&e<0)continue;const d=e<0?-15.6:21.4;plant(r()<.7?'tree':'bush',s,d,.62+r()*.25);b.at(s+8,e<0?-24.8:29.2,-.95);b.cyl(0,0,0,.13,.1,8.6,6,'#9a968e',false);b.box(0,7.6,0,.1,.1,1.9,'#77736c');b.box(e<0?.7:-.7,5.6,0,1.3,.07,.1,'#77736c');b.box(e<0?1.2:-1.2,5.5,0,.5,.09,.2,'#fff0cc',9,5,undefined,0,false)}
  if(e>0)for(let s=N(a,-300);s<z;s+=3){if(CROSS.some(c=>Math.abs(s-c)<5.4)||atSta(s,3))continue;b.at(s+1.5,9.1,-1);b.box(0,0,0,.1,1.3,3.02,'#9c968b',6,.3)}else for(let s=N(a,-300);s<z;s+=2.4){if(CROSS.some(c=>Math.abs(s-c)<5.4)||atSta(s,3))continue;b.at(s+1.2,-8.6,-.95);b.box(0,0,1.2,.05,1.1,.05,'#7f9a8c');b.box(0,1.02,0,.04,.05,2.4,'#7f9a8c');b.box(0,.5,0,.03,.04,2.4,'#7f9a8c')}}
 for(let i=0;i<34;i++){const s=a+r()*(z-a),e=r()<.5?-1:1;plant('far',s,e*(260+r()*330),1.7+r()*1.2)}
 for(let i=0;i<9;i++){const s=a+r()*(z-a),d=(r()<.5?-1:1)*(250+r()*90);if(s<900){b.at(s,d,ground(s,d)-trackY(s),r());block(b,r,16+r()*8,18+r()*10,8+r()*11|0,r()<.5?2:1)}}}
function river(b,r,a,z,plant){for(let i=0;i<120;i++){const s=a+r()*(z-a),e=r()<.5?-1:1,d=e*(16+r()*240),h=ground(s,d);if(h>RIV+.5)plant(h<RIV+3?'bush':r()<.3?'tree':'grass',s,d,h<RIV+3?.7+r():.7+r()*.5,h)}
 for(let i=0;i<340;i++){const s=(r()<.5?1500+r()*40:1822+r()*50),d=(r()<.5?-1:1)*(9+r()*70);if(s<a||s>z)continue;plant(r()<.35?'flower':'grass',s,d,.9+r()*.7)}
 // 土手の桜並木と、となりの道路橋
 for(const s of[1496,1505])if(s>=a&&s<z)for(let d=22;d<190;d+=13)for(const e of[-1,1])plant('tree',s,e*d,.95+r()*.3);
 if(a<1600&&z>1500){for(let s=1500;s<1880;s+=19){b.at(s+9.5,-104,0);b.box(0,-2,0,10,1.4,19.2,'#b9c0bf',6,.3,'#4e4f51',10);b.box(-4.9,-.6,0,.15,1,19.2,'#8fa0a4');b.box(4.9,-.6,0,.15,1,19.2,'#8fa0a4');b.box(0,-15,0,7,13,1.6,'#a59d90',6,.5)}}}
function hills(b,r,a,z,plant){const n=(z-a)*3.0;for(let i=0;i<n;i++){const s=a+r()*(z-a),e=r()<.5?-1:1,u=r(),d=e*(e<0?12+u*u*330:15+u*u*330),st=s>2525&&s<2850;if(e>0&&d<46&&d>17)continue;if(st&&d>-46&&d<64)continue;if(Math.abs(d)<17&&r()<.6)continue;const f=Math.abs(d)>95,c=noise(s*.012,d*.012)>.42;plant(f?(c?'cfar':'far'):(c?'cedar':r()<.75?'tree':'pine'),s,d,f?1.15+r()*.7:.8+r()*.55)}
 for(let i=0;i<(z-a)*.5;i++){const s=a+r()*(z-a),d=r()<.5?-9-r()*5:11+r()*5;if(!atSta(s,8))plant('bush',s,d,.7+r()*.9)}
 // 沢の石
 for(let i=0;i<(z-a)*.5;i++){const s=a+r()*(z-a),d=22+r()*22;b.at(s,d,ground(s,d)-trackY(s)-.4,r()*3);const k=.5+r()*1.3;b.cyl(0,0,0,k,k*.55,k*.9,6,['#8b867c','#77736a','#9a948a'][r()*3|0],true,6)}
 // 里
 if(a<2850&&z>2520){for(let k=0;k<7;k++){const s=2530+k*46+r()*14,d=k%2?-26-r()*12:-20-r()*14;if(s<a||s>z||atSta(s,2)&&d>-24)continue;b.at(s,d-6,ground(s,d-6)-trackY(s),r()*.6-.3);house(b,r,8,11,r()<.4?2:1)}
  for(let s=Math.max(a,2540);s<Math.min(z,2850);s+=8)for(let k=0;k<4;k++){const d=16+k*9,h=ground(s,d)+.12,A=(q,w)=>{const o=pt(q,w,0);return[o.x,Math.max(h-.1,ground(q,w)+.1),o.z]};}
  for(let i=0;i<900;i++){const s=2545+r()*300,k=r()*4|0,d=17+k*10+((r()*9|0)*.95);if(s<a||s>z)continue;plant('grass',Math.round(s/1.1)*1.1,d,.75)}}}
function sea(b,P,r,a,z,plant){for(let s=a;s<z;s+=6){const m=Math.min(z,s+6),d=shore(s+3)-3.4;if(atSta(s+3,2)&&d<9)continue;const p=pt(s,shore(s)-3.4,0),q=pt(m,shore(m)-3.4,0),y=trackY(s)-.95,y2=trackY(m)-.95;b.frame();b.F=[0,0,1];const w=.45;b.beam([p.x,y+.42,p.z],[q.x,y2+.42,q.z],w,.95,'#c9c3b6',6);b.beam([p.x,y-2.4,p.z],[q.x,y2-2.4,q.z],w*.8,5,'#aaa497',6)}
 // 波消しブロックと岩
 for(let s=a;s<z;s+=2.6){const rk=fbm(s*.012+3,1,2)>.5,e=shore(s);if(!rk&&r()<.85)continue;for(let k=0;k<(rk?3:1);k++){const d=e+.5+k*2.2+r()*1.4,h=Math.max(-.6,ground(s,d))-trackY(s);b.at(s+r()*2,d,h,r()*6);if(s>4120&&s<4200||s>3860&&s<4060&&k<2){const g='#a8a59d',t=.85+r()*.3;for(const v of[[0,1.5,0],[1.15,-.2,0],[-.6,-.2,1],[-.6,-.2,-1]])b.beam([0,.5,0],[v[0]*t,.5+v[1]*t,v[2]*t],.62*t,.62*t,g,6)}else{const t=.8+r()*1.7;b.cyl(0,-.6,0,t,t*(.4+r()*.25),t*(.8+r()*.8),7,['#5d574f','#6b645a','#4f4a44'][r()*3|0],true,6)}}}
 roadL(b,a,z,-17.5,6.4);for(let s=a;s<z;s+=4){b.at(s+2,-13.9,-.9);b.box(0,0,2,.12,.75,.12,'#e8e6de');b.box(0,.42,0,.07,.3,4.02,'#e8e6de')}
 for(let s=a+10;s<z;s+=34){b.at(s,-21.6,-.95);b.cyl(0,0,0,.1,.07,7,6,'#9aa3a4',false);b.box(1,6.9,0,2,.08,.12,'#9aa3a4');b.box(1.8,6.82,0,.6,.09,.24,'#fff0cc',9,5,undefined,0,false)}
 for(let i=0;i<(z-a)*1.7;i++){const s=a+r()*(z-a),u=r(),d=-24-u*u*330,f=d<-100,p=noise(s*.012,d*.014);if(d>-60&&noise(s*.02+5,7)>.62)continue;plant(f?(p>.5?'cfar':'far'):p>.55?'pine':r()<.7?'tree':'bush',s,d,f?1.1+r()*.7:.7+r()*.5)}
 for(let i=0;i<(z-a)/13;i++){const s=a+r()*(z-a),d=-29-r()*40;if(noise(s*.02+5,7)<.58)continue;b.at(s,d,ground(s,d)-trackY(s)+.3,(r()-.5)*.5);house(b,r,8+r()*3,9+r()*3,r()<.7?2:1)}
 for(let s=a;s<z;s+=46)if(r()<.7&&!atSta(s,6)&&shore(s)>16)plant('pine',s,shore(s)-5.6,.62+r()*.2);
 const once=(s,f)=>{if(s>=a&&s<z)f()};
 once(4362,()=>{const s=4362,d=shore(s)-13;b.at(s,d,ground(s,d)-trackY(s));b.cyl(0,0,0,3.4,3.4,1,16,'#d9d6cc',true,6);b.cyl(0,1,0,2.1,1.45,13,18,'#f6f4ee');b.cyl(0,8.4,0,1.74,1.62,2,18,'#d4322a');b.cyl(0,14,0,2.1,2.1,.25,18,'#d9d6cc');b.cyl(0,14.25,0,1.15,1.15,1.9,14,'#ffe9b4',true,9);b.cyl(0,16.15,0,1.5,.1,1.4,14,'#b8302a');b.at(s-9,d-2,ground(s-9,d)-trackY(s));b.box(0,0,0,5,3.2,7,'#f6f4ee',3,.4,'#c9463a')});
 once(3700,()=>{const s=3700,d=shore(s)+46,y=trackY(s);b.at(s,d,-y,-.5);b.cyl(0,-3,0,7,4.4,3.6,9,'#5d574f',true,6);b.cyl(3,-3,2,5,2.6,4.6,7,'#6b645a',true,6);const c='#d0392c';for(const e of[-2,2]){b.beam([e,.2,-1],[e*.92,5.8,-1],.42,.42,c);}b.box(0,5.7,-1,6.4,.42,.55,c);b.box(0,6.1,-1,7,.22,.75,'#2b2b2e');b.box(0,4.5,-1,4.6,.32,.34,c)})}
function boat(b,s,d,yaw,h,k=1,c='#f2f4f2'){b.at(s,d,h-trackY(s),yaw);const w=1.5*k,l=5.2*k,H=1.3*k;const S=(z,q)=>[[-w*q,H,z],[-w*.7*q,-.4,z],[w*.7*q,-.4,z],[w*q,H,z]];const R_=[S(-l,.8),S(-l*.3,1),S(l*.45,.92),[[0,H*1.35,l],[0,-.1,l*.9],[0,-.1,l*.9],[0,H*1.35,l]]];for(let i=0;i<3;i++)for(let j=0;j<3;j++)b.quad(R_[i][j+1],R_[i][j],R_[i+1][j],R_[i+1][j+1],j===1?'#a33a2c':c);b.quad(R_[0][0],R_[0][1],R_[0][2],R_[0][3],c);for(let i=0;i<3;i++)b.quad(R_[i][0].map((v,q)=>q===1?v-.25:v),R_[i][3].map((v,q)=>q===1?v-.25:v),R_[i+1][3].map((v,q)=>q===1?v-.25:v),R_[i+1][0].map((v,q)=>q===1?v-.25:v),'#8fb0a8');
 b.box(0,H-.2,-l*.25,w*1.3,1.9*k,l*.45,'#fbfbf6',0,0,'#3f7f9a');b.box(0,H+.7*k,-l*.02+.02,w*1.15,.6*k,.05,'#1c2c36');b.cyl(0,H+1.6*k,-l*.3,.05,.04,2.6*k,5,'#d8d8d0');b.box(0,H+2*k,l*.4,.12,.12,.12,'#fff3cc',9,6)}
function harbor(b,P,r,a,z,plant){const N=Math.max;let si=6;
 for(let row=0;row<7;row++){const d0=-[14,30,45,62,82,104,130][row];let s=a+r()*4;while(s<z-8){const l=9+r()*5,m=s+l/2;s+=l+1.8+r()*4;if(atSta(m,l/2+4)&&d0>-24||nearX(m,l/2+5)||r()<.12)continue;b.at(m,d0,ground(m,d0)-trackY(m),(r()-.5)*.08);if(row===0&&r()<.8)shop(b,P,r,8,Math.min(l,10),si++,1);else if(r()<.12&&row>1)block(b,r,12,14,3+r()*4|0,1);else house(b,r,8+r()*2,l*.85,r()<.75?2:1)}}
 roadL(b,a,z,-22,5.6);roadL(b,a,Math.min(z,5700),22,8);
 for(let s=a;s<z;s+=6){const e=shore(s+3);b.at(s+3,e-.6,2.3-trackY(s+3));b.box(0,-7,0,1.6,7.3,6.05,'#b3ada0',6,.2);if((s/6|0)%3===0)b.cyl(0,.3,0,.24,.3,.5,8,'#3a3a3a')}
 for(let s=N(a,4990);s<z-6;s+=26){if(r()<.75){const w=11,l=16;b.at(s+10,34,2.3-trackY(s));b.box(0,-.5,0,w,5.6,l,['#9fb4b8','#c9b48c','#8fa38f','#b98f7a'][r()*4|0],14,r(),'#6f7c80');b.gable(0,5.1,0,w,l,1.7,.4,'#6f8a94','#a9b8ba',0,.1,0);b.box(w/2+.04,0,0,.06,3.4,6,'#5e6a6e',14,.4)}}
 for(let i=0;i<(z-a)/16;i++){const s=a+r()*(z-a),d=shore(s)+3.2+r()*1.2;boat(b,s,d,r()<.5?0:Math.PI,.2,.8+r()*.4,['#f2f4f2','#dfe9ee','#f4e9d8'][r()*3|0])}
 for(let i=0;i<14;i++){const s=a+r()*(z-a);b.at(s,shore(s)-3-r()*5,2.3-trackY(s),r());for(let k=0;k<3;k++)b.box(k*1.1,0,0,1,.6+k%2*.6,.8,['#2f7fb8','#e08a2c','#d8d8d0'][k],7)}
 for(let s=a+6;s<z;s+=24){plant('pine',s,-9.6-r()*2,.5);b.at(s,17.4,ground(s,17.4)-trackY(s));b.cyl(0,0,0,.09,.07,5.4,6,'#8b9295',false);b.box(0,5.3,0,.5,.3,.5,'#fff0cc',9,4.5,undefined,0,false)}
 for(let i=0;i<170;i++){const s=a+r()*(z-a),d=-160-r()*300;plant(r()<.5?'cfar':'far',s,d,1.2+r()*.7)}
 // 防波堤と赤い灯台
 if(a<5300&&z>5290){for(let k=0;k<20;k++){b.at(5300-k*9,120+k*.5,-trackY(5300));b.box(0,-6,0,7,8.4,9.1,'#b3ada0',6,k*.1)}b.at(5122,130,2.4-trackY(5122));b.cyl(0,0,0,1.3,.9,7,12,'#d0392c');b.cyl(0,7,0,.8,.8,1.2,10,'#ffd9a0',true,9);b.cyl(0,8.2,0,1,.1,.8,10,'#a82a22')}}
function far(){// 遠い山なみ
 const mk=(side,off,hh,cl,s0,s1,sd)=>{const p=[],n=[],c=[],ix=[],C=col(cl);const N=120;for(let i=0;i<=N;i++){const s=mix(s0,s1,i/N);let a=0;const q=V();for(let k=-7;k<=7;k++){const z=s+k*170,c=clamp(z,S0,S1),h0=hdg(c),w=pt(c,0,0,V());a+=h0/15;q.x+=(w.x+Math.sin(h0)*(z-c))/15;q.z+=(w.z-Math.cos(h0)*(z-c))/15}const e=0;const x=q.x+Math.cos(a)*side*off+Math.sin(a)*e,z=q.z+Math.sin(a)*side*off-Math.cos(a)*e;const h=hh*(.25+1.15*Math.pow(fbm(s*.0011+sd,sd,5),1.35))*ss(0,.1,i/N)*(1-ss(side>0?.45:.9,side>0?.92:1,i/N));p.push(x,-20,z,x,h,z);n.push(0,.8,-side*.6,0,.8,-side*.6);c.push(...C,...C);if(i<N){const k=i*2;ix.push(k,k+1,k+3,k,k+3,k+2)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);const m=new THREE.Mesh(g,farM);root.add(m)};
 const farM=patch(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}),{key:'far'});
 mk(-1,1500,300,'#4f6f4a',-2600,8600,2.2);mk(-1,2500,620,'#4a6358',-4200,9800,7.7);mk(1,1450,330,'#4f6f4a',-2600,3300,4.1);mk(1,2500,600,'#4a6358',-4200,2900,9.3);
 // 島
 const b=new B();for(const[s,d,w,h]of[[4700,2300,420,120],[5400,3100,700,190],[3900,3400,520,90],[4450,900,60,26]]){const o=pt(clamp(s,S0,S1),0,0,V()),a=hdg(4400),x=o.x+Math.cos(a)*d,z=o.z+Math.sin(a)*d;b.O=[x,-4,z];const n=14;for(let i=0;i<n;i++)for(let j=0;j<5;j++){const f=(i,j)=>{const t=j/5,an=i/n*6.283,q=1-t*t*.9-t*.1;return[Math.cos(an)*w*q*(1+.2*Math.sin(an*3+s)),h*t*(.75+.4*noise(i%n*.9+s,j*.7)),Math.sin(an)*w*.55*q]};b.quad(f(i+1,j),f(i,j),f(i,j+1),f(i+1,j+1),j<1?'#6b645a':'#456b3c')}}root.add(b.mesh(W,false))}
export let seaMesh;
function waters(){const m=waterMat({});const rg=[],ix=[];const NR=30,NA=48;for(let i=0;i<=NR;i++){const r=i===0?0:12*Math.pow(1.24,i);for(let j=0;j<NA;j++){const a=j/NA*6.2832;rg.push(Math.cos(a)*r,0,Math.sin(a)*r)}}for(let i=0;i<NR;i++)for(let j=0;j<NA;j++){const a=i*NA+j,b=i*NA+(j+1)%NA;ix.push(a,b,b+NA,a,b+NA,a+NA)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(rg,3));g.setIndex(ix);seaMesh=new THREE.Mesh(g,m);seaMesh.frustumCulled=false;seaMesh.material.side=THREE.DoubleSide;root.add(seaMesh);
 const strip=(s0,s1,st,ds,y,mat,edge)=>{const p=[],e=[],ix=[],o=V(),k=ds.length,n=Math.round((s1-s0)/st)+1;for(let j=0;j<n;j++){const s=s0+(s1-s0)*j/(n-1);for(const q of ds){const d=edge?edge(s)+q:q;pt(s,d,typeof y==='function'?y(s):y,o,true);p.push(o.x,o.y,o.z);e.push(q,s)}}for(let j=0;j<n-1;j++)for(let i=0;i<k-1;i++){const q=j*k+i;ix.push(q,q+1,q+k+1,q,q+k+1,q+k)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aE',new THREE.Float32BufferAttribute(e,2));g.setIndex(ix);const w=new THREE.Mesh(g,mat);w.material.side=THREE.DoubleSide;root.add(w);return w};
 strip(1525,1860,12,[-900,-600,-400,-260,-160,-90,-40,0,40,90,160,260,400,600,900],RIV,waterMat({amp:.62,flow:1}));
 const sf=strip(T1+4,4950,5,[-7,-4,-1,2,6,12,20,34],.06,waterMat({edge:1}),s=>shore(s)+9.2);sf.renderOrder=2;
 strip(1900,T0-6,8,[25,29,33,38,43],s=>Math.min(ground(s,33),ground(s,30))+.55,waterMat({amp:1.5,flow:3}))}
export function xingState(){}
