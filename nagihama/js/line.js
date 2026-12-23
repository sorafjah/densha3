// なぎはま線の線形・勾配・地形。s=線路にそった距離(m)、d=線路から右へ(m)。海は右がわ
export const S0=-320,S1=5720,N=S1-S0+1;
export const STA=[
 {n:'朝日町',k:'あさひちょう',r:'Asahicho',s:200,c:'#d9583b'},
 {n:'川岸',k:'かわぎし',r:'Kawagishi',s:1250,c:'#2f7fb8'},
 {n:'霧ヶ谷',k:'きりがたに',r:'Kirigatani',s:2650,c:'#3f8a4f'},
 {n:'潮見',k:'しおみ',r:'Shiomi',s:4000,c:'#1a9aa0'},
 {n:'凪浜',k:'なぎはま',r:'Nagihama',s:5250,c:'#e08a2c'}];
export const PLAT=100,BR0=1560,BR1=1812,T0=2950,T1=3430,END=5262,D2=3.8,CROSS=[640,985,4790];
export const LIM=[[-400,470,65],[470,780,65],[780,1900,80],[1900,2540,65],[2540,4170,80],[4170,4500,55],[4500,4980,75],[4980,5800,45]];
export const limAt=s=>{for(const l of LIM)if(s<l[1])return l[2];return 45};
export const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const CV=[[480,760,500],[900,1120,-600],[1900,2200,-450],[2280,2520,400],[3050,3350,700],[3520,3810,500],[4200,4480,-350],[4560,4850,450]];
const EL=[[-320,12],[1300,12],[1500,15],[1560,16],[1880,16],[2500,28],[2800,29],[2960,29],[3430,17.5],[3800,10],[4100,9],[4300,11],[4560,8],[5000,5.2],[5720,5.2]];
const blur=(a,w)=>{const o=new Float64Array(N);let q=0;const g=i=>a[clamp(i,0,N-1)];for(let i=-w;i<=w;i++)q+=g(i);for(let i=0;i<N;i++){o[i]=q/(2*w+1);q+=g(i+w+1)-g(i-w)}return o};
let K=new Float64Array(N),Y=new Float64Array(N);const H=new Float64Array(N),X=new Float64Array(N),Z=new Float64Array(N),G=new Float64Array(N),LL=new Float64Array(N),LR=new Float64Array(N);
for(let i=0;i<N;i++){const s=S0+i;for(const[a,b,r]of CV)if(s>=a&&s<b)K[i]=1/r;let j=0;while(j<EL.length-2&&s>EL[j+1][0])j++;const[p,q]=[EL[j],EL[j+1]];Y[i]=mix(p[1],q[1],clamp((s-p[0])/(q[0]-p[0])))}
K=blur(blur(K,28),22);Y=blur(blur(Y,50),30);
for(let i=1;i<N;i++){H[i]=H[i-1]+(K[i]+K[i-1])/2;const h=(H[i]+H[i-1])/2;X[i]=X[i-1]+Math.sin(h);Z[i]=Z[i-1]-Math.cos(h)}
for(let i=0;i<N;i++)G[i]=(Y[Math.min(N-1,i+1)]-Y[Math.max(0,i-1)])/2;
{const l=new Float64Array(N),r=new Float64Array(N);for(let i=0;i<N;i++){let a=0,b=0;for(let j=-260;j<=260;j+=10){const k=K[clamp(i+j,0,N-1)];a=Math.max(a,-k);b=Math.max(b,k)}l[i]=Math.min(2200,.62/Math.max(a,1e-5));r[i]=Math.min(2200,.62/Math.max(b,1e-5))}
 const p=blur(blur(l,120),80),q=blur(blur(r,120),80);for(let i=0;i<N;i++){LL[i]=p[i];LR[i]=q[i]}}
const at=(A,s)=>{const f=clamp(s-S0,0,N-1.001),i=f|0;return A[i]+(A[i+1]-A[i])*(f-i)};
export const kap=s=>at(K,s),hdg=s=>at(H,s),trackY=s=>at(Y,s),grade=s=>at(G,s);
const sq=(d,s)=>{const L=d<0?at(LL,s):at(LR,s),a=Math.abs(d),h=L*.45;if(a<h)return d;return Math.sign(d)*(h+(L-h)*Math.tanh((a-h)/(L-h)))};
/** (s,d,h)→ワールド座標。hはレール面からの高さ(absなら海抜) */
export function pt(s,d=0,h=0,o={},abs=false){const e=s<S0?s-S0:s>S1-1?s-S1+1:0,a=at(H,s),q=sq(d,s),c=Math.cos(a),n=Math.sin(a);o.x=at(X,s)+c*q+n*e;o.z=at(Z,s)+n*q-c*e;o.y=abs?h:at(Y,s)+h;return o}
// ---- ノイズ
const hs=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263);h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};
export const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(hs(i,j),hs(i+1,j),u),mix(hs(i,j+1),hs(i+1,j+1),u),v)};
export const fbm=(x,y,o=4)=>{let a=.5,r=0;for(;o--;){r+=a*noise(x,y);x=x*2.03+17.1;y=y*2.03+9.7;a*=.5}return r};
export const rng=q=>()=>{q|=0;q=q+0x6D2B79F5|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// ---- 地形(海抜)
export const zone=s=>s<1480?0:s<1890?1:s<T0?2:s<T1?3:s<4930?4:5;
export const RIV=4.4;// 川の水面
export const shore=s=>{// 海沿いで陸が終わる d
 const a=17+13*Math.sin(s*.0067+1.2)+7*Math.sin(s*.021)+ss(4170,4320,s)*(1-ss(4400,4560,s))*26;return mix(Math.max(12.5,a),44,ss(4900,4990,s))};
const town=(s,d,y)=>{const a=Math.abs(d);return y-.95+ss(230,900,a)*(60+70*fbm(s*.003+3,d*.003+5))+ss(60,260,a)*2*(noise(s*.01,d*.01)-.5)};
const valley=(s,d,y)=>{const n=fbm(s*.006+9,d*.006+2),st=ss(2540,2620,s)*(1-ss(2760,2850,s)),off=d<0?mix(9,30,st):mix(46,62,st),a=Math.abs(d)-off;
 let h=y-.95;if(d>9)h-=ss(10,24,d)*mix(8,1.6,st)*(1-ss(40,56,d));if(a>0)h+=Math.min(a*.62,38+a*.085)*(.55+n*.8)*mix(1,ss(1850,2250,s),ss(120,420,Math.abs(d)))+(noise(s*.03,d*.03)-.5)*Math.min(a*.2,6);return h};

const coast=(s,d,y)=>{const n=fbm(s*.007+1,d*.007+8);if(d<0){const o=mix(13,24,ss(3880,3920,s)*(1-ss(4090,4140,s))),a=-d-o-9;return y-.95+(a>0?Math.min(a*.55,34+a*.12)*(.45+n*1.05):0)}
 const e=shore(s),t=ss(e-3.2,e+1.2,d);return mix(y-.95,1.1-(d-e)*.105,t)+(d>e+1&&d<e+26?(noise(s*.16,d*.16)-.42)*1.3:0)};
const mount=(s,d,y)=>{const t=ss(T0+60,T1-40,s),a=Math.abs(d-1.9),dome=y+20+9*fbm(s*.012+4,d*.012)+Math.min(a,40)*.12-ss(30,150,a)*60,e=mix(valley(s,d,y),coast(s,d,y),d>0?ss(T0+200,T1,s):t);return Math.max(dome,e)};
const port=(s,d,y)=>{const n=fbm(s*.006+1,d*.006+8);if(d<0){const a=-d-150;return y-.95+(a>0?Math.min(a*.4,30+a*.15)*(.4+n):0)}const e=shore(s);return d<e?mix(y-.95,2.3,ss(12,22,d)):-5};
export function ground(s,rd){const y=trackY(s),d=sq(rd,s);if(s>=T0&&s<=T1){const h=mount(s,d,y);return mix(h,-6,ss(rd>0?mix(600,240,ss(2700,3150,s)):600,rd>0?mix(885,520,ss(2700,3150,s)):885,Math.abs(rd)))}
 let h;if(s<1420)h=town(s,d,y);else if(s<1990){const wob=Math.sin(d*.008)*22+Math.sin(d*.021+1)*8,u=s+wob*ss(14,60,Math.abs(d));const w=ss(1512,1558,u)*(1-ss(1816,1862,u)),bed=1.6-1.6*Math.sin(clamp((u-1558)/258)*Math.PI)+(noise(s*.04,d*.04)-.5)*1.5;
  const b=s<1690?town(s,d,y):mix(town(s,d,y),valley(s,d,y),ss(1790,1885,s));const base=mix(b,Math.min(b,12.2),ss(12,40,Math.abs(d))*(1-ss(200,700,Math.abs(d))));h=mix(base,bed,w)}
 else if(s<T0)h=valley(s,d,y);else if(s<4860)h=coast(s,d,y);else h=mix(coast(s,d,y),port(s,d,y),ss(4860,4980,s));
 if(s>5400&&d<-20)h=mix(h,-3,ss(5440,5710,s)*ss(20,90,-d));if(d<0||s<3500)h=mix(h,-6,ss(rd>0?mix(600,240,ss(2700,3150,s)):600,rd>0?mix(885,520,ss(2700,3150,s)):885,Math.abs(rd)));return h}
export const inBridge=s=>s>BR0&&s<BR1;
