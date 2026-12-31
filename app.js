'use strict';
{
/* ---------- أدوات ---------- */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const still=matchMedia('(prefers-reduced-motion:reduce)');
const narrow=()=>innerWidth<=760;
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};
const count=(n,one,two,few,many)=>n===1?one:n===2?two:n>=3&&n<=10?`${ar(n)} ${few}`:n%100>=3&&n%100<=10?`${ar(n)} ${few}`:`${ar(n)} ${many}`;
const sons=n=>n?count(n,'ابن واحد','ابنان','أبناء','ابنًا'):'لا أبناء مسجّلين';
const descs=n=>count(n,'اسم واحد','اسمان','أسماء','اسمًا');

/* هوية كل جيل: لون التعبئة ولون الإطار */
const GEN=[0,['#fbeecb','#b3261e'],['#fbeecb','#c4551a'],['#fbeecb','#d08317'],['#fbeecb','#9b7a1f'],['#ffffff','#0f7f78'],['#ffffff','#5c8f1f'],
 ['#faa431','#6b2f0a'],['#fccb14','#5f4a08'],['#bddb8a','#2e5a1a'],['#e1d18b','#5f5120'],['#e1b869','#9a5f14'],['#f9f199','#b89200'],
 ['#bfe6e2','#0f8f86'],['#f7cdb9','#dc6430'],['#cfd9f4','#3d72d8'],['#ead2ea','#a64bb0'],['#f9cfd6','#cc2f50'],['#d5ead0','#3d8a3f']];
const shade=h=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*.55).toString(16).padStart(2,'0')).join('');
const gc=g=>GEN[g]||GEN[13+(g%6)];
const BRANCH={b22:'المحمد',b24:'العبدالرحمن',b23:'العبدالله',b21:'الحسين'};
let BIO={};

/* ---------- البيانات ---------- */
let BASE=[],TRUNK=[],OV=new Map(),P=new Map(),ALL=new Map(),ROOT=null;
const norm=s=>String(s||'').replace(/[\u064B-\u0652\u0640\u0670]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/عبد\s+ال/g,'عبدال').replace(/\s+/g,' ').trim();
const up=(p,n)=>{while(n-->0&&p)p=P.get(p.p);return p};
const chain=(p,n=99)=>{const a=[];while(p&&n-->0){a.push(p.n);p=P.get(p.p)}return a.join(' بن ')};
const titled=p=>(p.t?'الشيخ ':'')+p.n;
const bioOf=p=>p.o.bio??BIO[p.s]??'';
const photoOf=p=>/^[\w-]{10,}$/.test(p.o.photo||'')?window.NAIM_PHOTO(p.o.photo):'';

function model(){
 P=new Map();ALL=new Map();
 for(const r of BASE){const id='b'+r.i,o=OV.get(id)||{};
  const p={id,n:o.name||r.n,p:r.p?'b'+r.p:null,t:o.sheikh??!!r.t,doc:r.d,s:r.s,x:r.x,y:r.y,a:r.a,b:r.b,j:r.j&&['b'+r.j[0],r.j[1]],z:r.z,base:1,o,kids:[],dead:!!o.deleted};
  ALL.set(id,p);if(!p.dead)P.set(id,p)}
 const add=[...OV].filter(([id,o])=>id[0]==='x'&&!o.deleted&&o.name).sort((a,b)=>(a[1].made||0)-(b[1].made||0)||(a[0]<b[0]?-1:1));
 for(const[id,o]of add){const p={id,n:String(o.name),p:o.parent,t:!!o.sheikh,o,kids:[]};ALL.set(id,p);P.set(id,p)}
 ROOT=P.get('b1');
 for(const p of P.values()){const f=P.get(p.p);if(f)f.kids.push(p)}
 const q=[ROOT];ROOT.g=1;
 for(let i=0;i<q.length;i++){const p=q[i];p.br=BRANCH[p.id]||P.get(p.p)?.br||'';for(const k of p.kids){k.g=p.g+1;q.push(k)}}
 for(const[id,p]of P)if(!p.g)P.delete(id);
 for(let i=q.length;i--;){q[i].d=1+q[i].kids.reduce((s,k)=>s+k.d,0)}
 for(const p of q){const f=P.get(p.p);p.w=[...norm(p.n).split(' '),...(f?f.w:[])].slice(0,12)}
}
const isLeaf=p=>!p.kids.length&&!p.z&&p.id!=='b3'&&p.a!=null;
const stump=p=>!p.kids.length&&(p.z!=null||(p.base&&p.a==null));
function size(p){if(!p.base)return[8.7,8.7];const g=p.g;
 return g===1?[148,81]:g===2?[96,70]:g===3?(p.x>1100?[50,48]:[67,56]):g===4?[66,56]:g===5?[41.5,41.5]:g===6?[29.5,29.5]:g===7?[24.5,24.5]:g===8?[22,22]:g<=10?[20,20]:p.s?[11,11]:g===11?[9.6,9.6]:[8.8,8.8]}
const FONT=[0,60,50,40,37,30,21,17,15,13.6,12.8,10.2,9.8,9.5,9.2,8.9,8.6,8.3];
const own=p=>{const a=[];for(let i=0;i<(p.b||[]).length;i+=3)a.push([p.b[i]/10,p.b[i+1]/10,p.b[i+2]/10]);return a};
const prefix=p=>{if(!p.j)return[];const s=ALL.get(p.j[0]);return s?prefix(s).concat(own(s).slice(0,p.j[1]+1)):[]};
const line=p=>{const f=P.get(p.p);if(!p.b)return[[f.x,f.y],[p.x,p.y]];return[[f.x,f.y],...prefix(p),...own(p),[p.x,p.y]]};

/* ---------- موضع الأسماء المضافة ---------- */
const LEAF=22.5;
let occ;
const cell=(x,y)=>Math.floor(x/30)+','+Math.floor(y/30);
const mark=(x,y,r,o)=>{const k=cell(x,y);(occ.get(k)||occ.set(k,[]).get(k)).push([x,y,r,o])};
function near(x,y,r,skip){let bad=0;const cx=Math.floor(x/30),cy=Math.floor(y/30);
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of occ.get((cx+i)+','+(cy+j))||[]){if(q[3]===skip)continue;const d=r+q[2]-Math.hypot(q[0]-x,q[1]-y);if(d>0)bad+=d}return bad}
function occupy(p){
 if(isLeaf(p)){const c=Math.cos(p.a*Math.PI/180),s=Math.sin(p.a*Math.PI/180);mark(p.x-c*4,p.y-s*4,6,p.id);mark(p.x+c*5,p.y+s*5,4.5,p.id)}
 else{const[r]=size(p);if(r<30)mark(p.x,p.y,r,p.id);else for(let a=0;a<6.28;a+=.35)mark(p.x+Math.cos(a)*r*.8,p.y+Math.sin(a)*size(p)[1]*.8,14,p.id)}
 const a=own(p);for(let i=1;i<a.length;i++){const[x0,y0,w]=a[i-1],[x1,y1]=a[i],n=Math.max(1,Math.round(Math.hypot(x1-x0,y1-y0)/7));for(let k=0;k<n;k++)mark(x0+(x1-x0)*k/n,y0+(y1-y0)*k/n,Math.min(w,16),'t'+p.p)}
}
function place(p){
 const f=P.get(p.p),starts=[[f.x,f.y,null,0]];
 for(const k of f.kids){if(k===p||!k.b)continue;const a=own(k);let L=0;for(let i=1;i<a.length&&L<150;i++){L+=Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]);if(i<a.length-1||!isLeaf(k))starts.push([a[i][0],a[i][1],[k.id,i],L])}}
 const pref=f.a!=null?f.a:Math.atan2(f.y-1500,f.x-993)*180/Math.PI;
 let best=null;
 for(const z of[1,.72]){if(best&&best.bad<7)break;
 for(const[sx,sy,j,L]of starts)for(let k=0;k<36;k++){const deg=pref+(k%2?1:-1)*Math.ceil(k/2)*10,c=Math.cos(deg*Math.PI/180),s=Math.sin(deg*Math.PI/180);
  for(const d of[7,11,16,22,30,40]){const r0=j?0:size(f)[0]-6,bx=sx+c*(d+r0),by=sy+s*(d+r0);
   let bad=near(bx+c*6*z,by+s*6*z,7*z,'')*3+near(bx+c*14*z,by+s*14*z,6*z,'')*3+near(bx+c*20*z,by+s*20*z,3*z,'')*2;
   for(let q=r0+1;q<=d+r0;q+=4)bad+=near(sx+c*q,sy+s*q,2.4,j?'t'+f.id:f.id)*5;
   const score=bad*4+d*.12+L*.02+Math.ceil(k/2)*.08+(by>1960?50:0);
   if(!best||score<best.score)best={score,bad,z,sx,sy,bx,by,deg,j,c,s}}}}
 const{sx,sy,bx,by,deg,j,c,s}=best,h=(p.id.charCodeAt(2)%2?1:-1)*2.2;
 p.k=best.z;p.a=Math.round(deg);p.x=bx+c*LEAF/2*p.k;p.y=by+s*LEAF/2*p.k;p.j=j;
 p.b=[sx,sy,2.1,(sx+bx)/2-s*h,(sy+by)/2+c*h,1.9,bx,by,1.7].map(v=>Math.round(v*10));
}

/* ---------- تجهيز الأغصان ---------- */
let TILES=[],TRUNKP=null,STUMPS=[],HIT=new Map();
function ribbon(path,a,k,add,off){
 const n=a.length;if(n<2)return;const L=[],R=[];
 for(let i=0;i<n;i++){const p=a[Math.max(0,i-1)],q=a[Math.min(n-1,i+1)];let dx=q[0]-p[0],dy=q[1]-p[1];const m=Math.hypot(dx,dy)||1;dx/=m;dy/=m;
  const w=a[i][2]*k+add,ox=-off*a[i][2]*.7,oy=-off*a[i][2];L.push([a[i][0]-dy*w+ox,a[i][1]+dx*w+oy]);R.push([a[i][0]+dy*w+ox,a[i][1]-dx*w+oy])}
 const run=(A)=>{for(let i=1;i<n-1;i++)path.quadraticCurveTo(A[i][0],A[i][1],(A[i][0]+A[i+1][0])/2,(A[i][1]+A[i+1][1])/2);path.lineTo(A[n-1][0],A[n-1][1])};
 path.moveTo(L[0][0],L[0][1]);run(L);R.reverse();
 const e=a[n-1],b=a[n-2],m=Math.hypot(e[0]-b[0],e[1]-b[1])||1,w=(e[2]*k+add)*1.3;
 path.quadraticCurveTo(e[0]+(e[0]-b[0])/m*w-off*e[2]*.7,e[1]+(e[1]-b[1])/m*w-off*e[2],R[0][0],R[0][1]);run(R);path.closePath();
}
function geometry(){
 occ=new Map();STUMPS=[];
 for(const p of P.values())if(p.base)occupy(p);
 for(const p of P.values())if(!p.base){place(p);occupy(p)}
 const T=new Map(),need=new Map();
 for(const p of P.values())if(p.j)need.set(p.j[0],Math.max(need.get(p.j[0])||0,p.j[1]));
 for(let i=0;i<3;i++)for(const[id,k]of[...need]){const p=ALL.get(id);if(p?.dead&&p.j)need.set(p.j[0],Math.max(need.get(p.j[0])||0,p.j[1]))}
 for(const p of ALL.values()){
  if(!p.b)continue;let a=own(p);
  if(p.dead){if(!need.has(p.id))continue;a=a.slice(0,need.get(p.id)+1)}
  else if(!P.has(p.id))continue;
  else if(p.a!=null&&!isLeaf(p))a.push([p.x,p.y,a[a.length-1][2]]);
  const parts=[a];
  if(!p.dead&&isLeaf(p)){const[bx,by,w]=a[a.length-1],t=(p.a+(p.id.charCodeAt(p.id.length-1)%2?48:-48))*Math.PI/180;if(!p.j)parts.push([[bx,by,w*.8],[bx+Math.cos(t)*5,by+Math.sin(t)*5,w*.6],[bx+Math.cos(t)*10.5,by+Math.sin(t)*10.5+.6,.35]])}
  if(!p.dead&&stump(p)&&Array.isArray(p.z)){const w=a[a.length-1][2];parts.push([[p.x,p.y,w],[p.z[0],p.z[1],w*.95]]);STUMPS.push([p.z[0],p.z[1],Math.atan2(p.z[1]-p.y,p.z[0]-p.x),w,p.id])}
  for(const q of parts){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const[x,y,w]of q){x0=Math.min(x0,x-w-3);x1=Math.max(x1,x+w+3);y0=Math.min(y0,y-w-3);y1=Math.max(y1,y+w+3)}
   const k=Math.floor((x0+x1)/520)+','+Math.floor((y0+y1)/520);let t=T.get(k);if(!t)T.set(k,t={x0:1e9,y0:1e9,x1:-1e9,y1:-1e9,A:new Path2D,B:new Path2D,C:new Path2D});
   t.x0=Math.min(t.x0,x0);t.y0=Math.min(t.y0,y0);t.x1=Math.max(t.x1,x1);t.y1=Math.max(t.y1,y1);
   ribbon(t.A,q,1.06,.45,0);ribbon(t.B,q,.8,-.15,.05);ribbon(t.C,q,.2,.05,.38)}
 }
 TILES=[...T.values()];
 if(!TRUNKP){TRUNKP=new Path2D;const a=[];for(let i=0;i<TRUNK.length;i+=2)a.push([TRUNK[i]/10,TRUNK[i+1]/10]);const n=a.length;
  TRUNKP.moveTo((a[n-1][0]+a[0][0])/2,(a[n-1][1]+a[0][1])/2);for(let i=0;i<n;i++){const q=a[(i+1)%n];TRUNKP.quadraticCurveTo(a[i][0],a[i][1],(a[i][0]+q[0])/2,(a[i][1]+q[1])/2)}TRUNKP.closePath()}
 HIT=new Map();for(const p of P.values()){const[rx,ry]=isLeaf(p)?[11,11]:size(p);for(let x=Math.floor((p.x-rx)/60);x<=Math.floor((p.x+rx)/60);x++)for(let y=Math.floor((p.y-ry)/60);y<=Math.floor((p.y+ry)/60);y++){const k=x+','+y;(HIT.get(k)||HIT.set(k,[]).get(k)).push(p)}}
}
function hit(x,y,slack=0){let b=null,bd=1;for(const p of HIT.get(Math.floor(x/60)+','+Math.floor(y/60))||[]){const[rx,ry]=isLeaf(p)?[11,11]:size(p);const d=Math.hypot((x-p.x)/(rx+slack),(y-p.y)/(ry+slack));if(d<=bd){bd=d;b=p}}return b}

/* ---------- الرسم ---------- */
const cv=$('cv'),cx=cv.getContext('2d');
let bark=null;
function makeBark(){const n=256,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
 g.fillStyle='#74492a';g.fillRect(0,0,n,n);
 for(let i=0;i<150;i++){const x=r()*n,w=1+r()*5,a=r()*6.28,m=2+r()*5,k=1+Math.floor(r()*2);g.strokeStyle=['#4b2b14','#5b361b','#8f6038','#a87547','#3a200e'][Math.floor(r()*5)];g.globalAlpha=.16+r()*.36;g.lineWidth=w;
  for(const o of[-n,0,n]){g.beginPath();for(let y=-4;y<=n+4;y+=8)g.lineTo(x+o+Math.sin(y/n*6.2832*k+a)*m,y);g.stroke()}}
 for(let i=0;i<220;i++){g.globalAlpha=.25+r()*.4;g.fillStyle=r()<.5?'#2f190a':'#b98453';g.fillRect(r()*n,r()*n,1+r()*1.6,4+r()*16)}
 const p=cx.createPattern(c,'repeat');p.setTransform(new DOMMatrix().scale(.34));return p}
const LP=['M0 0C2.5-7.6 11.5-8.2 22.5 0C13 7.8 3.4 7.4 0 0Z','M0 0C2-8 12.5-7.6 22.5-1C14 7.4 3 7.8 0 0Z','M0 0C3-7.4 10.8-8.1 22.5 1C12.5 8.1 2.6 7.1 0 0Z'].map(d=>new Path2D(d));
const VEIN=new Path2D('M0 0Q11 .4 21 0M4.5 0Q6-3 9.5-5M4.5 0Q6 3 9.5 5M9 0Q11-2.6 14.5-4M9 0Q11 2.6 14.5 4M13.5 0Q15.5-1.6 18-2.2M13.5 0Q15.5 1.6 18 2.2');
let lg=null;const wcache=new Map();
const face=s=>`700 ${s}px "Markazi Text","Traditional Arabic",serif`;
function widthOf(c,t){let w=wcache.get(t);if(w==null){c.font=face(100);w=c.measureText(t).width/100;wcache.set(t,w)}return w}
function scallop(c,x,y,r){c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8,b=a+Math.PI/4,m=a+Math.PI/8,q=r*.87;if(!i)c.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q);c.quadraticCurveTo(x+Math.cos(m)*r*1.17,y+Math.sin(m)*r*1.17,x+Math.cos(b)*q,y+Math.sin(b)*q)}c.closePath()}
function medal(c,p,rx,ry){const[f,k]=gc(p.g),el=(m)=>{c.beginPath();c.ellipse(p.x,p.y,rx*m,ry*m,0,0,7)};
 if(p.g<=6&&p.base){el(1);c.fillStyle='#4a1d12';c.fill();el(.975);c.fillStyle='#f6b733';c.fill();
  c.save();el(.975);c.clip();c.fillStyle=k;for(let i=0;i<12;i++){const a=i*Math.PI/6;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x+Math.cos(a-.09)*rx*1.2,p.y+Math.sin(a-.09)*ry*1.2);c.lineTo(p.x+Math.cos(a+.09)*rx*1.2,p.y+Math.sin(a+.09)*ry*1.2);c.fill()}c.restore();
  el(.86);c.fillStyle=k;c.fill();el(.835);c.fillStyle=f;c.fill();el(.79);c.strokeStyle=k;c.lineWidth=rx*.008;c.globalAlpha=.6;c.stroke();c.globalAlpha=1}
 else if(p.g<=10&&p.base){scallop(c,p.x,p.y,rx);c.fillStyle=f;c.fill();c.strokeStyle='#241c17';c.lineWidth=1.3;c.stroke();scallop(c,p.x,p.y,rx*.88);c.strokeStyle=k;c.lineWidth=.5;c.stroke()}
 else{el(1);c.fillStyle=f;c.fill();c.strokeStyle=p.s?'#a5760f':k;c.lineWidth=p.s?1.4:.9;c.stroke()}
}
const inkOf='#1b140e';
function label(c,p,rx,ry){const base=FONT[p.g]||8,big=p.base&&p.g<=10;let L=[p.n];
 if(!big&&/^عبدال(?!له$)/.test(p.n))L=['عبد',p.n.slice(3)];else if(p.n==='محمد حسن')L=['محمد','حسن'];
 const room=rx*(big?1.52:1.62),fs=Math.min(...L.map(t=>Math.min(base*(L.length>1?.9:1.12),room/widthOf(c,t))));
 const extra=p.t||p.s;let y=p.y+(extra?fs*.26:0)+(big&&p.doc?-fs*.12:0);
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=inkOf;c.font=face(fs);
 if(L.length>1){c.fillText(L[0],p.x,y-fs*.33);c.fillText(L[1],p.x,y+fs*.37)}else c.fillText(L[0],p.x,y+fs*.04);
 if(p.t){c.fillStyle='#b3261e';c.font=face(fs*(big?.52:.5));c.fillText('الشيخ',p.x,y-fs*(L.length>1?.86:.66))}
 if(p.doc&&big){c.fillStyle='#b3261e';const s=Math.min(fs*.36,rx*1.35/widthOf(c,'من وثيقة عام ١١٦٥هـ'));c.font=face(s);c.fillText(`من وثيقة عام ${ar(p.doc)}هـ`,p.x,y+fs*.78)}
}
function drawPerson(c,p,s,text){
 if(isLeaf(p)){const a=p.a*Math.PI/180,C=Math.cos(a),S=Math.sin(a);c.save();c.translate(p.x-C*LEAF/2*(p.k||1),p.y-S*LEAF/2*(p.k||1));c.rotate(a);if(p.k&&p.k<1)c.scale(p.k,p.k);
  const v=LP[(p.id.charCodeAt(p.id.length-1))%3];c.fillStyle=s<.8?'#3d8a29':lg;c.fill(v);
  c.strokeStyle=gc(p.g)[1];c.lineWidth=s<.8?.9:1.5;c.lineJoin='round';c.stroke(v);
  if(s>1.1){c.strokeStyle='#a9d67d';c.globalAlpha=.42;c.lineWidth=.35;c.stroke(VEIN);c.globalAlpha=1}
  if(text){const fs=Math.min((FONT[p.g]||8.2)*1.02,15.6/widthOf(c,p.n));c.translate(10.2,0);if(C<-.02)c.rotate(Math.PI);c.font=face(fs);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText(p.n,0,fs*.05);if(C<-.02)c.rotate(-Math.PI);c.translate(-10.2,0)}
  c.restore()}
 else{const[rx,ry]=size(p);if(rx*s<3){c.beginPath();c.arc(p.x,p.y,rx,0,7);c.fillStyle=gc(p.g)[0];c.fill()}else medal(c,p,rx,ry);if(text)label(c,p,rx,ry)}
 if(photoOf(p)){const[rx]=isLeaf(p)?[9]:size(p),r=Math.max(4.5,rx*.42),x=p.x+rx*.72,y=p.y-rx*.72,im=photo(photoOf(p));c.save();c.beginPath();c.arc(x,y,r,0,7);c.fillStyle='#e6b64c';c.fill();
  if(im){c.beginPath();c.arc(x,y,r*.86,0,7);c.clip();const m=Math.min(im.width,im.height);c.drawImage(im,(im.width-m)/2,(im.height-m)/2,m,m,x-r,y-r,2*r,2*r)}c.restore()}
}
const photos=new Map();
function photo(u){let e=photos.get(u);if(!e){e={im:new Image,ok:false};photos.set(u,e);e.im.onload=()=>{e.ok=true;clearTimeout(photo.t);photo.t=setTimeout(()=>{ov=null;stale()},200)};e.im.crossOrigin='anonymous';e.im.src=u}return e.ok?e.im:null}
/* يرسم الشجرة كلها أو الجزء الظاهر منها */
function paint(c,s,tx,ty,w,h){
 c.setTransform(s,0,0,s,tx,ty);const x0=-tx/s,y0=-ty/s,x1=x0+w/s,y1=y0+h/s,vis=TILES.filter(t=>t.x1>x0&&t.x0<x1&&t.y1>y0&&t.y0<y1);
 if(!lg){lg=cx.createLinearGradient(0,-7,0,7);lg.addColorStop(0,'#4c9a30');lg.addColorStop(.5,'#33801f');lg.addColorStop(1,'#1f5c16')}
 if(y1>2640){let g=c.createLinearGradient(0,2660,0,2745);g.addColorStop(0,'#6fa544');g.addColorStop(1,'#3f7429');c.fillStyle=g;c.beginPath();c.ellipse(993,2712,700,34,0,0,7);c.fill();
  c.lineWidth=2.2;for(let i=0;i<330;i++){const x=315+i*4.1+Math.sin(i*7.3)*3,k=Math.sqrt(Math.max(0,1-((x-993)/700)**2)),y=2712-30*k;c.strokeStyle=i%3?'#5f9a3a':'#86bb55';c.beginPath();c.moveTo(x,y+7);c.quadraticCurveTo(x+Math.sin(i)*3,y-6,x+Math.sin(i*2.1)*8,y-14-6*Math.sin(i*1.7));c.stroke()}}
 const tr=y1>1780&&x1>480&&x0<1500;
 if(tr){c.fillStyle='#20110a';c.fill(TRUNKP);c.strokeStyle='#20110a';c.lineWidth=3;c.stroke(TRUNKP)}
 c.fillStyle='#24130a';for(const t of vis)c.fill(t.A);
 c.fillStyle=bark;
 if(tr){c.save();c.clip(TRUNKP);c.fillRect(480,1790,1020,920);const g=c.createLinearGradient(860,0,1126,0);g.addColorStop(0,'#0d050278');g.addColorStop(.2,'#0d050238');g.addColorStop(.42,'#f0b87830');g.addColorStop(.72,'#0d050230');g.addColorStop(1,'#0d050278');c.fillStyle=g;c.fillRect(480,1790,1020,920);c.strokeStyle='#0d0502';c.globalAlpha=.2;for(const w of[22,13,6]){c.lineWidth=w;c.stroke(TRUNKP)}c.restore();c.fillStyle=bark}
 for(const t of vis)c.fill(t.B);
 c.fillStyle='#e2ab70';c.globalAlpha=.34;for(const t of vis)c.fill(t.C);c.globalAlpha=1;
 for(const[x,y,a,w]of STUMPS){if(x<x0-9||x>x1+9||y<y0-9||y>y1+9)continue;c.beginPath();c.ellipse(x,y,w*.55,w*1.05,a,0,7);c.fillStyle='#e6b27a';c.fill();c.strokeStyle='#7a4a24';c.lineWidth=.5;c.stroke()}
 const text=s>.42;
 for(const p of P.values()){const r=isLeaf(p)?13:size(p)[0]+8;if(p.x+r<x0||p.x-r>x1||p.y+r<y0||p.y-r>y1)continue;drawPerson(c,p,s,text||p.g<11)}
 if(s>.2)for(const[t,x,y,a,f]of[['المحمد',545,1654,-.33,24],['العبدالرحمن',616,1168,1.17,25],['العبدالله',787,1253,-.72,24],['الحسين',1218,1542,-1.12,20]]){if(x+80<x0||x-80>x1||y+80<y0||y-80>y1)continue;c.save();c.translate(x,y);c.rotate(a);c.font=face(f);c.textAlign='center';c.textBaseline='middle';c.lineWidth=2.5;c.strokeStyle='#1b0d06';c.strokeText(t,0,0);c.fillStyle='#ffe9a3';c.fillText(t,0,0);c.restore()}
}
const BOX={x0:128,y0:292,x1:1858,y1:2748};
let V={x:993,y:1500,s:.3},W=0,H=0,D=1,ov=null,sharp=null,HL=null,sel=null,tab='tree',raf=0,idle=0,anim=0;
function overview(){const k=narrow()?.85:1.15;ov=document.createElement('canvas');ov.width=Math.round((BOX.x1-BOX.x0)*k);ov.height=Math.round((BOX.y1-BOX.y0)*k);ov.k=k;paint(ov.getContext('2d'),k,-BOX.x0*k,-BOX.y0*k,ov.width,ov.height)}
const T=()=>[V.s*D,(W/2-V.x*V.s)*D,(H/2-V.y*V.s)*D];
function crisp(){if(!P.size||!W)return;const[s,tx,ty]=T();if(!sharp||sharp.width!==cv.width||sharp.height!==cv.height){sharp=document.createElement('canvas');sharp.width=cv.width;sharp.height=cv.height}
 const c=sharp.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,sharp.width,sharp.height);paint(c,s,tx,ty,sharp.width,sharp.height);sharp.v=[s,tx,ty];redraw()}
function redraw(){if(!raf)raf=requestAnimationFrame(frame)}
function moved(){redraw();clearTimeout(idle);idle=setTimeout(crisp,110)}
function stale(){sharp=null;clearTimeout(idle);idle=setTimeout(()=>{overview();crisp()},20)}
function frame(){raf=0;if(!P.size||!W)return;const[s,tx,ty]=T();cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);
 if(sharp?.v&&sharp.v[0]===s&&sharp.v[1]===tx&&sharp.v[2]===ty)cx.drawImage(sharp,0,0);
 else{if(!ov)overview();let k=0,X,Y,w,h;if(sharp?.v){k=s/sharp.v[0];X=tx-sharp.v[1]*k;Y=ty-sharp.v[2]*k;w=sharp.width*k;h=sharp.height*k}
  cx.save();if(k){cx.beginPath();cx.rect(0,0,cv.width,cv.height);cx.rect(X,Y,w,h);cx.clip('evenodd')}cx.drawImage(ov,BOX.x0*s+tx,BOX.y0*s+ty,ov.width/ov.k*s,ov.height/ov.k*s);cx.restore();if(k)cx.drawImage(sharp,X,Y,w,h)}
 cx.setTransform(s,0,0,s,tx,ty);
 if(HL){const x0=-tx/s,y0=-ty/s;cx.globalAlpha=.74;cx.fillStyle=getComputedStyle($('stage')).getPropertyValue('--veil')||'#f4f1df';cx.fillRect(x0,y0,cv.width/s,cv.height/s);cx.globalAlpha=1;cx.lineJoin=cx.lineCap='round';
  for(const[pts,col]of HL.paths){for(const[w,co]of[[Math.max(9,7/V.s),'#fffdf0'],[Math.max(5.5,4/V.s),col]]){cx.strokeStyle=co;cx.lineWidth=w;cx.beginPath();for(const q of pts)cx.lineTo(q[0],q[1]);cx.stroke()}}
  for(const id of HL.ids){const p=P.get(id);if(p){if(HL.big&&V.s*D<1.6&&p.g>6){cx.save();const m=HL.gen?1.25:p.g<=10?Math.min(1.5,1.6/(V.s*D)):Math.min(3.2,1.6/(V.s*D));cx.translate(p.x*(1-m),p.y*(1-m));cx.scale(m,m);drawPerson(cx,p,s*m,true);cx.restore()}else drawPerson(cx,p,s,s>.42||p.g<11)}}}
 const p=sel&&P.get(sel);if(p){const[rx,ry]=isLeaf(p)?[13,13]:size(p);cx.beginPath();cx.ellipse(p.x,p.y,rx+3,ry+3,0,0,7);cx.strokeStyle='#fffdf0';cx.lineWidth=Math.max(4,5/V.s);cx.stroke();cx.strokeStyle='#d8372a';cx.lineWidth=Math.max(2,2.6/V.s);cx.stroke()}
}
const inset=()=>$('sheet').hidden?[0,0]:narrow()?[0,H*.62]:[410,0]; // اللوحة على اليسار أو الأسفل
function fly(x,y,s,now){const[l,b]=inset();s=Math.min(9,Math.max(.12,s));const to={x:x-l/2/s,y:y+b/2/s,s},from={...V};cancelAnimationFrame(anim);
 if(now||still.matches||!W){V=to;moved();return}const t0=performance.now(),z=Math.log(to.s/from.s);
 const step=t=>{const k=Math.min(1,(t-t0)/620),e=k<.5?4*k*k*k:1-(-2*k+2)**3/2,ss=from.s*Math.exp(z*e),u=Math.abs(z)<.02?e:(1/ss-1/from.s)/(1/to.s-1/from.s);V={s:ss,x:from.x+(to.x-from.x)*u,y:from.y+(to.y-from.y)*u};moved();if(k<1)anim=requestAnimationFrame(step)};anim=requestAnimationFrame(step)}
function fitBox(b,now,pad=30){const[l,bt]=inset(),w=W-l-pad*2,r=0,h=H-bt-pad*2-r,k=Math.min(w/(b.x1-b.x0),h/(b.y1-b.y0),3.2);fly((b.x0+b.x1)/2,(b.y0+b.y1)/2+r/2/k,k,now)}
const fit=now=>fitBox({x0:150,y0:300,x1:1840,y1:2745},now,8);
function resize(){const r=$('stage').getBoundingClientRect();if(!r.width)return;const first=!W;W=r.width;H=r.height;D=Math.min(devicePixelRatio||1,2.5);cv.width=Math.round(W*D);cv.height=Math.round(H*D);if(first)fit(true);sharp=null;moved()}
const seen=new ResizeObserver(resize);seen.observe($('stage'));
const veil=()=>{const d=document.documentElement.dataset.theme,dark=d?d==='dark':matchMedia('(prefers-color-scheme:dark)').matches;$('stage').style.setProperty('--veil',dark?'#10221a':'#f4f3e2');redraw()};
new MutationObserver(veil).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',veil);veil();

/* ---------- التحريك والتكبير ---------- */
const pts=new Map();let start=null,trav=0;
const world=(x,y)=>[V.x+(x-W/2)/V.s,V.y+(y-H/2)/V.s];
function zoomAt(k,x=W/2,y=H/2){cancelAnimationFrame(anim);const s=Math.min(9,Math.max(.12,V.s*k)),[wx,wy]=world(x,y);V={s,x:wx-(x-W/2)/s,y:wy-(y-H/2)/s};moved()}
const loc=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
cv.addEventListener('pointerdown',e=>{cancelAnimationFrame(anim);try{cv.setPointerCapture(e.pointerId)}catch{}pts.set(e.pointerId,loc(e));if(pts.size===1)trav=0;start=null;$('tip').hidden=true});
cv.addEventListener('pointermove',e=>{const q=loc(e),o=pts.get(e.pointerId);
 if(!o){if(e.pointerType==='mouse'){const[wx,wy]=world(...q),p=hit(wx,wy);cv.classList.toggle('hit',!!p);tip(p,q)}return}
 if(pts.size===1){V.x-=(q[0]-o[0])/V.s;V.y-=(q[1]-o[1])/V.s;trav+=Math.hypot(q[0]-o[0],q[1]-o[1]);pts.set(e.pointerId,q);if(trav>6)cv.classList.add('drag');moved()}
 else{const[a,b]=[...pts.values()],d0=Math.hypot(a[0]-b[0],a[1]-b[1]),m0=[(a[0]+b[0])/2,(a[1]+b[1])/2];pts.set(e.pointerId,q);const[c,d]=[...pts.values()],d1=Math.hypot(c[0]-d[0],c[1]-d[1]),m1=[(c[0]+d[0])/2,(c[1]+d[1])/2];trav=99;V.x-=(m1[0]-m0[0])/V.s;V.y-=(m1[1]-m0[1])/V.s;if(d0>4)zoomAt(d1/d0,...m1)}});
const lift=e=>{const had=pts.delete(e.pointerId);cv.classList.remove('drag');if(had&&e.type==='pointerup'&&trav<=6&&!pts.size){const[wx,wy]=world(...loc(e)),p=hit(wx,wy,e.pointerType==='mouse'?0:Math.min(14,9/V.s));if(p)pickOnTree(p);else if(V.s<.9)fly(wx,wy,Math.max(1.5,V.s*2.6))}};
cv.addEventListener('pointerup',lift);cv.addEventListener('pointercancel',lift);cv.addEventListener('pointerleave',()=>$('tip').hidden=true);
cv.addEventListener('wheel',e=>{e.preventDefault();zoomAt(Math.exp(-e.deltaY*(e.ctrlKey?.011:e.deltaMode?.05:.0016)),...loc(e))},{passive:false});
cv.addEventListener('keydown',e=>{const k=e.key,m=90/V.s;if(k==='+'||k==='=')zoomAt(1.4);else if(k==='-')zoomAt(1/1.4);else if(k==='0')fit();else if(k==='ArrowLeft')V.x-=m;else if(k==='ArrowRight')V.x+=m;else if(k==='ArrowUp')V.y-=m;else if(k==='ArrowDown')V.y+=m;else return;e.preventDefault();moved()});
$('zin').onclick=()=>zoomAt(1.6);$('zout').onclick=()=>zoomAt(1/1.6);$('zfit').onclick=()=>fit();
function tip(p,q){const t=$('tip');if(!p){t.hidden=true;return}t.textContent=(p.t?'الشيخ ':'')+chain(p,4)+(p.s?' — '+bioOf(p).slice(0,90):'');t.hidden=false;const w=t.offsetWidth;t.style.left=Math.max(6,Math.min(W-w-6,q[0]-w/2))+'px';t.style.top=(q[1]>90?q[1]-t.offsetHeight-16:q[1]+22)+'px'}
function pickOnTree(p){if(tab==='kin'){if(KIN.a&&KIN.b){KIN.a=KIN.b='';KIN.next='a'}KIN[KIN.next]=p.id;KIN.next=KIN.next==='a'?'b':'a';go(`kin-${KIN.a}-${KIN.b}`)}else go('person-'+p.id)}

/* ---------- صلة القرابة ---------- */
const ORD=['','الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر','الثالث عشر','الرابع عشر','الخامس عشر','السادس عشر','السابع عشر','الثامن عشر'];
const anc=n=>n===1?'والد':n===2?'جدّ':n===3?'والد جدّ':n===4?'جدّ جدّ':`الجد ${ORD[n-1]||ar(n-1)} ل`;
const ancSelf=n=>n===1?'والده':n===2?'جدّه':`جدّه ${ORD[n-1]||ar(n-1)}`;
const li=t=>t.startsWith('ال')?'لل'+t.slice(2):'ل'+t;
const of=(n,name)=>n>4?`الجد ${ORD[n-1]||ar(n-1)} ${li(name)}`:`${anc(n)} ${name}`;
const ofYou=n=>n===1?'والدك':n===2?'جدّك':n===3?'والد جدّك':n===4?'جدّ جدّك':`جدّك ${ORD[n-1]||ar(n-1)}`;
/* صلة شخص بآخر: m خطوات من الأول إلى الجد المشترك، وn من الثاني إليه. t اسم الثاني، أو لا شيء للمخاطب */
function rel(m,n,t){const up=k=>t?of(k,t):ofYou(k),son=k=>'ابن '.repeat(k);
 if(!m)return up(n);
 if(!n)return m>5?`من ذرية ${t||'ك'}`.replace('ذرية ك','ذريتك')+`، في الجيل ${ORD[m]||ar(m)} بعد${t?'ه':'ك'}`:m===1?(t?'ابن '+t:'ابنك'):son(m-1)+(t?'ابن '+t:'ابنك');
 const s=m-1,u=n===1?(t?(s?'أخي ':'أخو ')+t:s?'أخيك':'أخوك'):n===2?(t?'عمّ '+t:'عمّك'):'عمّ '+up(n-2);
 return s>5?`من ذرية ${u} (الجيل ${ORD[s]||ar(s)} بعد ${n===1?'الأخ':'العمّ'})`:son(s)+u}
function relName(a,b){const[m,n]=a<b?[a,b]:[b,a];
 if(!m)return n===1?'أب وابنه':n===2?'جدّ وحفيده':'جدّ وأحد أحفاده';
 if(m===1)return n===1?'أخوان':n===2?'عمّ وابن أخيه':n===3?'عمّ الوالد':n===4?'عمّ الجدّ':'عمّ أحد الأجداد';
 if(m===n)return m===2?'ابنا عمّ':m===3?'أبناء عمومة: والداهما ابنا عمّ':m===4?'أبناء عمومة: جدّاهما ابنا عمّ':'أبناء عمومة في طبقة واحدة';
 return m===2?(n===3?'ابن عمّ الوالد':n===4?'ابن عمّ الجدّ':'ابن عمّ أحد الأجداد'):'أبناء عمومة'}
function pair(A,B){let k=2,a,b;do{a=chain(A,k);b=chain(B,k);k++}while(a===b&&k<18);return[a,b]}
function kinship(A,B){
 const la=[],lb=[];for(let p=A;p;p=P.get(p.p))la.push(p);for(let p=B;p;p=P.get(p.p))lb.push(p);
 const sa=new Map(la.map((p,i)=>[p.id,i]));let b=0;while(!sa.has(lb[b].id))b++;const a=sa.get(lb[b].id),C=lb[b];
 const[nA,nB]=pair(A,B),head=A===B?'الاسمان لشخص واحد':relName(a,b);
 const notes=[];
 if(a>=2&&b>=2){const x=la[a-1],y=lb[b-1];notes.push(`${titled(x)} (${of(a-1,nA)}) و${titled(y)} (${of(b-1,nB)}) أخوان، وهما ابنا ${titled(C)}.`)}
 if(a!==b&&Math.min(a,b)>2)notes.push(a<b?`${nA} في طبقة ${of(b-a,nB)}.`:`${nB} في طبقة ${of(a-b,nA)}.`);
 return{a,b,C,head,notes,la:la.slice(0,a),lb:lb.slice(0,b),nA,nB}}
const KIN={a:'',b:'',next:'a'};
const CA='#c2410c',CB='#1f63b0';

/* ---------- البحث ---------- */
const STOP=new Set(['بن','ابن','ال','النعيم','الشيخ','شيخ']);
function find(q,max=40){const w=norm(q).split(' ').filter(x=>x&&!STOP.has(x));if(!w.length)return[[],0];const r=[];
 for(const p of P.values()){let ok=true,ex=0;for(let i=0;i<w.length;i++){const t=p.w[i];if(!t||!t.startsWith(w[i])){ok=false;break}if(t===w[i])ex++}if(ok)r.push([ex,p])}
 r.sort((a,b)=>b[0]-a[0]||(!!b[1].s-!!a[1].s)||a[1].g-b[1].g);return[r.slice(0,max).map(x=>x[1]),r.length]}
function searchBox(inp,drop,pick){let list=[],on=-1;
 const close=()=>{drop.hidden=true;on=-1};
 const show=()=>{const v=inp.value;if(!norm(v)){close();return}let n;[list,n]=find(v);on=-1;
  drop.innerHTML=(list.length?'':'<p>لا يوجد اسم مطابق. اكتب الاسم ثم اسم الأب ثم الجد، مثل: محمد عبدالله أحمد.</p>')+list.map((p,i)=>`<button type="button" data-i="${i}"><b>${esc(titled(p))}</b> <small>بن ${esc(chain(up(p,1),4)||'حسين')}</small><small>الجيل ${ORD[p.g]||ar(p.g)}${p.br?' · فرع '+p.br:''}</small></button>`).join('')+(n>list.length?`<p>يظهر ${ar(list.length)} من ${ar(n)}. أضف اسم الأب أو الجد لتضييق النتائج.</p>`:'');drop.hidden=false;drop.scrollTop=0};
 inp.addEventListener('input',show);inp.addEventListener('focus',()=>{if(inp.value&&!inp.dataset.set)show()});
 inp.addEventListener('blur',()=>setTimeout(()=>{if(!drop.contains(document.activeElement))close()},150));
 inp.addEventListener('keydown',e=>{if(e.key==='Escape'){close();return}if(drop.hidden)return;const b=drop.querySelectorAll('button');if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();on=(on+(e.key==='ArrowDown'?1:-1)+b.length)%b.length;b.forEach((x,i)=>x.classList.toggle('on',i===on));b[on]?.scrollIntoView({block:'nearest'})}else if(e.key==='Enter'&&list.length){e.preventDefault();const p=list[Math.max(0,on)];close();pick(p)}});
 drop.addEventListener('click',e=>{const b=e.target.closest('button');if(b){close();pick(list[+b.dataset.i])}})}
searchBox($('q'),$('qdrop'),p=>{$('q').value='';$('q').blur();if(tab!=='branch'&&tab!=='tree')setTab('tree');go('person-'+p.id);if(tab==='branch')colsTo(p)});

/* ---------- اللوحة الجانبية ---------- */
const sheet=$('sheet');let mode='',ME=store.get('naim.me');
function openSheet(m,html){const was=sheet.hidden;mode=m;sheet.innerHTML=`<button class="x" data-do="close" aria-label="إغلاق">×</button>`+html;sheet.hidden=false;sheet.scrollTop=0;return was}
function closeSheet(){sheet.hidden=true;mode='';sel=null;if(!HL?.gen)HL=null;redraw()}
const btnP=p=>`<button data-go="${p.id}">${p.t?'<em class="sh">الشيخ</em> ':''}${esc(p.n)}</button>`;
const dot=g=>`<i class="gd" style="background:${gc(g)[0]};border-color:${gc(g)[1]}"></i>`;
const KINDS={uncles:['أعمامه',n=>count(n,'عمّ واحد','عمّان','أعمام','عمًّا')],bros:['إخوته',n=>count(n,'أخ واحد','أخوان','إخوة','أخًا')],sons:['أبناؤه',sons]};
function group(p,k){const f=P.get(p.p),g=f&&P.get(f.p);return k==='uncles'?(g?g.kids.filter(x=>x!==f):[]):k==='bros'?(f?f.kids.filter(x=>x!==p):[]):p.kids}
function section(p,k){const l=group(p,k),on=HL?.group===k;return l.length?`<div class="sec"><h3>${KINDS[k][0]} <small>${KINDS[k][1](l.length)}</small></h3><button class="btn mark" data-mark="${k}" aria-pressed="${on}">${on?'إلغاء التحديد':'حدّدهم على الشجرة'}</button></div><div class="chips">${l.map(btnP).join('')}</div>`:''}
/* يبرز الأعمام أو الإخوة أو الأبناء على الشجرة، مع الأصل الذي يجمعهم */
function markGroup(p,k){const off=HL?.group===k;if(tab!=='tree')setTab('tree');if(off)HL=null;else{const l=group(p,k),f=P.get(p.p),me=k==='uncles'?[f,p]:k==='bros'?[p]:[],top=k==='sons'?p:k==='bros'?f:P.get(f.p);
  HL={group:k,big:true,ids:[...l,...me,top].map(x=>x.id),paths:[...l.map(x=>[line(x),CB]),...me.map(x=>[line(x),CA])]};fitHL()}
 for(const b of sheet.querySelectorAll('[data-mark]')){const on=HL?.group===b.dataset.mark;b.setAttribute('aria-pressed',String(on));b.textContent=on?'إلغاء التحديد':'حدّدهم على الشجرة'}pressed();redraw()}
function showPerson(id){const p=P.get(id);if(!p)return;const f=P.get(p.p),o=p.o,ph=photoOf(p),bio=bioOf(p);
 let me='';const M=ME&&P.get(ME);
 if(M&&M!==p){const k=kinship(p,M);me=`<p class="me">صلته بك: ${esc(rel(k.a,k.b))}.${k.a&&k.b?` يلتقي نسبكما عند ${esc(titled(k.C))}.`:''} <button class="link" style="color:inherit" data-do="kinme">التفاصيل</button></p>`}
 const facts=[['الولادة',o.birth],['الوفاة',o.death],['المدينة',o.city],['العمل أو التخصص',o.work],['ورد في',p.doc?`وثيقة عام ${ar(p.doc)}هـ`:'']].filter(x=>x[1]);
 openSheet('person',`<div class="face" style="background:${gc(p.g)[0]};border-color:${gc(p.g)[1]}">${ph?`<img src="${ph}" alt="صورة ${esc(p.n)}">`:esc(p.n.replace(/^عبدال/,'').slice(0,1))}</div>
 <h2>${p.t?'<em class="sh">الشيخ</em> ':''}${esc(p.n)}</h2><p class="lin">${f?'بن '+esc(chain(f)):'بن حسين'} النعيم</p>
 <p class="chips" style="margin:12px 0 0"><span class="tag">${dot(p.g)}الجيل ${ORD[p.g]||ar(p.g)}</span>${p.br?`<span class="tag">فرع ${p.br}</span>`:''}${p.d>1?`<span class="tag">ذريته ${descs(p.d-1)}</span>`:stump(p)?'<span class="tag">غصن منتهٍ في المشجرة</span>':''}</p>
 ${bio?`<p class="bio">${esc(bio)}</p>`:''}${me}
 ${facts.length?`<dl class="facts">${facts.map(([a,b])=>`<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`:''}
 ${!ph&&!facts.length&&!bio?`<p class="note">لم تُضف صورة أو بيانات لهذا الاسم بعد.</p>`:''}
 <div class="acts"><button class="btn" data-do="kin">صلته بشخص آخر</button><button class="btn" data-do="seekids">فرعه</button>${tab==='tree'?'':'<button class="btn" data-do="locate">موضعه في الشجرة</button>'}<button class="btn" data-do="copy">نسخ النسب</button><button class="btn" data-do="me">${ME===p.id?'إلغاء «هذا أنا»':'هذا أنا'}</button></div>
 ${f?`<h3>الأب</h3><div class="chips">${btnP(f)}</div>`:''}
 ${section(p,'uncles')}${section(p,'bros')}${section(p,'sons')||'<h3>أبناؤه</h3><p class="note" style="margin:0">لا أبناء مسجّلين.</p>'}
 <h3>${canEdit?'تحرير':'مشاركة'}</h3><div class="acts" style="margin-top:0">${canEdit?`<button class="btn go" data-do="add">إضافة أبناء</button><button class="btn" data-do="edit">الصورة والبيانات</button>${p.kids.length||p===ROOT?'':'<button class="btn warn" data-do="del">حذف</button>'}`:`<button class="btn go" data-do="suggest">اقتراح إضافة أو تصحيح</button>`}</div>`)}

function ladder(k){const a=k.la.slice().reverse(),b=k.lb.slice().reverse(),cell=(p,c,end)=>p?btnP(p).replace('<button',`<button class="${end?'end':''}" style="--c:${c}"`):'<span></span>';let h='';
 for(let i=0;i<Math.max(a.length,b.length);i++)h+=cell(a[i],CA,i===a.length-1)+`<small>${a[i]&&b[i]?['أخوان','ابنا عمّ'][i]||'':''}</small>`+cell(b[i],CB,i===b.length-1);return h}
function fitHL(){const b={x0:1e9,y0:1e9,x1:-1e9,y1:-1e9};for(const id of HL.ids){const p=P.get(id);b.x0=Math.min(b.x0,p.x-40);b.x1=Math.max(b.x1,p.x+40);b.y0=Math.min(b.y0,p.y-40);b.y1=Math.max(b.y1,p.y+40)}for(const[a]of HL.paths)for(const q of a){b.x0=Math.min(b.x0,q[0]-20);b.x1=Math.max(b.x1,q[0]+20);b.y0=Math.min(b.y0,q[1]-20);b.y1=Math.max(b.y1,q[1]+20)}fitBox(b)}
function showKin(){const A=P.get(KIN.a),B=P.get(KIN.b);HL=null;
 let h=`<h2>صلة القرابة</h2><p class="note" style="margin:6px 0 0">اكتب اسمين، أو اضغط عليهما في الشجرة.</p>
 <div class="pick" style="--pc:${CA}"><input id="ka" aria-label="الشخص الأول" placeholder="الشخص الأول" autocomplete="off" value="${A?esc(chain(A,4)):''}"><div class="drop" id="kad" hidden></div></div>
 <div class="pick" style="--pc:${CB}"><input id="kb" aria-label="الشخص الثاني" placeholder="الشخص الثاني" autocomplete="off" value="${B?esc(chain(B,4)):''}"><div class="drop" id="kbd" hidden></div></div>${A||B?'<div class="acts" style="margin-top:12px"><button class="btn" data-do="kinreset">بحث جديد</button></div>':''}`;
 let k;if(A&&B){k=kinship(A,B);
  h+=`<p class="ans">${esc(k.head)}</p>${A===B?'':[[k.nA,k.nB,k.a,k.b,CA],[k.nB,k.nA,k.b,k.a,CB]].map(([x,y,m,n,c])=>`<p class="is" style="--c:${c}"><span>${esc(x)}</span> هو <b>${esc(rel(m,n,y))}</b></p>`).join('')}${k.notes.map(x=>`<p style="margin:4px 0">${esc(x)}</p>`).join('')}`;
  if(A!==B){h+=`<button class="meet" data-go="${k.C.id}"><small>${k.a&&k.b?'يلتقيان عند':'الأصل'}</small><b>${esc((k.C.t?'الشيخ ':'')+chain(k.C,3))}</b><small>${k.a?`${ancSelf(k.a)} للأول`.replace('ه للأول',' الأول').replace(/جدّه (.+) للأول/,'الجد $1 للأول'):'هو الأول نفسه'} · ${k.b?`${ancSelf(k.b)} للثاني`.replace('ه للثاني',' الثاني').replace(/جدّه (.+) للثاني/,'الجد $1 للثاني'):'هو الثاني نفسه'}</small></button>
   <div class="ladder">${ladder(k)}</div>
   <p class="note">درجة القرابة: ${ar(k.a+k.b)}، بعدّ الخطوات صعودًا إلى الجد المشترك ثم نزولًا.</p>`;
   HL={big:true,ids:[...k.la,...k.lb,k.C].map(p=>p.id),paths:[...k.la.map(p=>[line(p),CA]),...k.lb.map(p=>[line(p),CB])]}}}
 openSheet('kin',h);
 searchBox($('ka'),$('kad'),p=>go(`kin-${p.id}-${KIN.b}`));searchBox($('kb'),$('kbd'),p=>go(`kin-${KIN.a}-${p.id}`));for(const i of['ka','kb'])$(i).addEventListener('focus',e=>e.target.select());
 if(HL)fitHL();else if(!A&&!B)fit();else redraw()}

/* ---------- النماذج ---------- */
let canEdit=false,canWrite=null,uid=null,db=null,assets=null,dl=null,SUG=[];
function showAdd(p){openSheet('form',`<h2>أبناء ${esc(p.n)}</h2><p class="lin">بن ${esc(chain(up(p,1),4)||'حسين النعيم')}</p>
 <form id="fadd" data-id="${p.id}"><label>أسماء الأبناء<textarea id="f-names" placeholder="محمد&#10;عبدالله" required></textarea><small>اسم في كل سطر، أو افصل بينها بفاصلة. الاسم الأول فقط، والنسب يُستكمل من موضعه.</small></label>
 <p class="err" id="ferr" hidden></p><div class="acts"><button class="btn go">إضافة إلى الشجرة</button><button type="button" class="btn" data-go="${p.id}">إلغاء</button></div></form>`);$('f-names').focus()}
function showEdit(p){const o=p.o,v=k=>esc(o[k]||'');openSheet('form',`<h2>بيانات ${esc(p.n)}</h2>
 <form id="fedit" data-id="${p.id}"><label>الصورة<input id="f-photo" type="file" accept="image/*" ${assets?'':'disabled'} style="display:block;margin-top:6px;max-width:100%">${assets?'':'<small>رفع الصور غير متاح لحسابك هنا.</small>'}</label>${o.photo?'<label><input type="checkbox" id="f-rm"> إزالة الصورة الحالية</label>':''}
 <label>الاسم<input id="f-name" value="${esc(p.n)}" required maxlength="60"></label><label><input type="checkbox" id="f-sheikh" ${p.t?'checked':''}> يُسبق اسمه بلقب «الشيخ»</label>
 <div class="pair"><label>الولادة<input id="f-birth" value="${v('birth')}" placeholder="١٣٩٠هـ" maxlength="40"></label><label>الوفاة<input id="f-death" value="${v('death')}" maxlength="40"></label></div>
 <div class="pair"><label>المدينة<input id="f-city" value="${v('city')}" maxlength="80"></label><label>العمل أو التخصص<input id="f-work" value="${v('work')}" maxlength="120"></label></div>
 <label>نبذة<textarea id="f-bio" maxlength="3000">${esc(bioOf(p))}</textarea></label><p class="note">يراها كل من تصله الشجرة، فلا تكتب أرقام هويات أو جوالات.</p>
 <p class="err" id="ferr" hidden></p><div class="acts"><button class="btn go">حفظ</button><button type="button" class="btn" data-go="${p.id}">إلغاء</button></div></form>`)}
function showSuggest(p){openSheet('form',`<h2>اقتراح على ${esc(p.n)}</h2><p class="lin">بن ${esc(chain(up(p,1),4)||'حسين النعيم')}</p>
 <form id="fsug" data-id="${p.id}"><label>أبناء تنقص أسماؤهم<textarea id="f-names" placeholder="اسم في كل سطر"></textarea></label><label>تصحيح أو معلومة<textarea id="f-note" maxlength="2000"></textarea></label><label>اسمك<input id="f-from" required maxlength="120"></label>
 <p class="err" id="ferr" hidden></p><div class="acts"><button class="btn go">${db&&uid&&canWrite?'إرسال للمشرف':'تجهيز الرسالة'}</button><button type="button" class="btn" data-go="${p.id}">إلغاء</button></div></form>`)}
const names=s=>s.split(/[\n,،؛;]+/).map(x=>x.replace(/\s+/g,' ').trim().slice(0,60)).filter(Boolean);
const fail=t=>{const e=$('ferr');if(e){e.textContent=t;e.hidden=false}else toast(t)};
const why=e=>e?.code==='quota_exceeded'?'امتلأت المساحة المتاحة للحفظ.':e?.code==='invalid_argument'?'حسابك لا يملك صلاحية الحفظ على هذه الشجرة.':'تعذّر الحفظ. تحقق من الاتصال ثم أعد المحاولة.';
const newId=()=>'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
async function put(id,data){const was=OV.get(id),full={...(was||{}),...data,at:Date.now()};for(const k in full)if(full[k]===undefined||full[k]==='')delete full[k];OV.set(id,full);rebuild();try{await db.doc('people/'+id).set(full)}catch(e){was?OV.set(id,was):OV.delete(id);rebuild();throw e}}
async function addSons(pid,list){const ids=[];let t=Date.now();for(const n of list){const id=newId();await put(id,{name:n,parent:pid,made:t++});ids.push(id)}return ids}
async function removePerson(p){const was=OV.get(p.id);await put(p.id,{deleted:true});go('person-'+p.p);toast(`حُذف ${p.n}.`,'تراجع',async()=>{await put(p.id,{...(was||{}),deleted:false});go('person-'+p.id)})}
function shrink(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),i=new Image;i.onload=()=>{const m=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*m);c.height=Math.round(i.height*m);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):no(),'image/jpeg',.86)};i.onerror=()=>{URL.revokeObjectURL(u);no({photo:1})};i.src=u})}
sheet.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,p=P.get(f.dataset.id),go1=f.querySelector('.btn.go');if(!p||go1.disabled)return;
 const v=id=>$(id).value.trim();go1.disabled=true;
 try{
  if(f.id==='fadd'){const l=names(v('f-names'));if(!l.length){fail('اكتب اسمًا واحدًا على الأقل.');return}
   const ids=await addSons(p.id,l);if(tab!=='tree'&&tab!=='branch')setTab('tree');go('person-'+p.id);if(tab==='branch')colsTo(p);toast(l.length===1?`أُضيف ${l[0]} إلى أبناء ${p.n}.`:`أُضيف ${count(l.length,'','اسمان','أسماء','اسمًا')} إلى أبناء ${p.n}.`,'تراجع',async()=>{for(const id of ids)await put(id,{deleted:true});showPerson(p.id)})}
  else if(f.id==='fedit'){const o0=p.o,d={birth:v('f-birth'),death:v('f-death'),city:v('f-city'),work:v('f-work'),sheikh:$('f-sheikh').checked};
   d.name=v('f-name');if(!d.name){fail('الاسم مطلوب.');return}
   const b=v('f-bio');d.bio=b===(BIO[p.s]||'')?undefined:b;if(!b&&BIO[p.s])d.bio=' ';
   if($('f-rm')?.checked)d.photo=undefined;const file=$('f-photo').files[0];if(file){go1.textContent='تُرفع الصورة…';const blob=await shrink(file);const a=await assets.upload(blob);d.photo=a.id}
   const old=o0.photo;await put(p.id,d);if(old&&'photo'in d&&old!==d.photo)assets?.delete?.(old).catch(()=>{});showPerson(p.id);toast('حُفظت البيانات.')}
  else{const l=names(v('f-names')),note=v('f-note'),from=v('f-from');if(!l.length&&!note){fail('اكتب اسمًا أو ملاحظة.');return}
   const msg=`اقتراح على شجرة أسرة آل نعيم\nالشخص: ${chain(p,5)}\n${l.length?'أبناء يُضافون: '+l.join('، ')+'\n':''}${note?'ملاحظة: '+note+'\n':''}من: ${from}`;
   let sent=false;if(db&&uid&&canWrite)try{const r=db.doc('suggest/'+uid),s=await r.get();const items=s.exists?[...(s.data().items||[])]:[];items.push({id:newId(),target:p.id,names:l,note,from,at:Date.now()});await r.set({items});sent=true}catch{}
   if(sent){showPerson(p.id);toast('وصل اقتراحك إلى مشرف الشجرة.')}
   else{openSheet('form',`<h2>أرسلها لمشرف الشجرة</h2><p class="bio" style="white-space:pre-line">${esc(msg)}</p><div class="acts"><button class="btn go" id="cpy">نسخ الرسالة</button><button class="btn" data-go="${p.id}">رجوع</button></div>`);$('cpy').onclick=()=>copy(msg)}}
 }catch(err){fail(err?.photo?'تعذّرت قراءة الصورة. جرّب صورة JPG أو PNG.':why(err))}finally{if(go1.isConnected){go1.disabled=false;if(f.id==='fedit')go1.textContent='حفظ'}}});
async function copy(t){try{await navigator.clipboard.writeText(t);toast('نُسخ النص.')}catch{toast('تعذّر النسخ. حدّد النص وانسخه يدويًا.')}}
let tt=0;function toast(t,act,fn){const b=$('toast');b.textContent=t;if(act){const x=document.createElement('button');x.textContent=act;x.onclick=async()=>{b.hidden=true;try{await fn()}catch(e){toast(why(e))}};b.append(x)}b.hidden=false;clearTimeout(tt);tt=setTimeout(()=>b.hidden=true,act?9000:3800)}
function showInbox(){openSheet('inbox',`<h2>المقترحات</h2>${SUG.map((s,i)=>{const p=P.get(s.target);return`<div class="sug"><p><b>${esc(p?chain(p,4):'اسم محذوف')}</b></p>${s.names?.length?`<p>أبناء يُضافون: ${esc(s.names.join('، '))}</p>`:''}${s.note?`<p>${esc(s.note)}</p>`:''}<p class="note">من ${esc(s.from)}</p><div class="acts" style="margin-top:8px">${p&&s.names?.length?`<button class="btn go" data-do="accept" data-i="${i}">إضافة الأسماء</button>`:''}${p?`<button class="btn" data-go="${p.id}">فتح البطاقة</button>`:''}<button class="btn" data-do="done" data-i="${i}">إزالة</button></div></div>`}).join('')||'<p>لا مقترحات جديدة.</p>'}`)}
async function dropSug(s){const r=db.doc('suggest/'+s.uid),d=await r.get();if(d.exists)await r.set({items:(d.data().items||[]).filter(x=>x.id!==s.id)})}

sheet.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.go){go('person-'+b.dataset.go);return}const p=sel&&P.get(sel);if(b.dataset.mark){markGroup(p,b.dataset.mark);return}
 switch(b.dataset.do){
 case'close':if(tab==='kin')setTab('tree');closeSheet();go(tab);break;
 case'kin':KIN.a=p.id;KIN.b='';KIN.next='b';go(`kin-${p.id}-`);$('kb')?.focus();break;
 case'kinreset':KIN.a=KIN.b='';KIN.next='a';go('kin');if(!narrow())$('ka').focus();break;
 case'kinme':go(`kin-${p.id}-${ME}`);break;
 case'seekids':setTab('branch');colsTo(p);if(narrow())closeSheet();break;
 case'locate':setTab('tree');flyTo(p);showPerson(p.id);break;
 case'copy':copy(titled(p)+(p.p?' بن '+chain(up(p,1)):' بن حسين')+' النعيم');break;
 case'me':ME=ME===p.id?null:p.id;store.set('naim.me',ME);showPerson(p.id);break;
 case'add':showAdd(p);break;case'edit':showEdit(p);break;case'suggest':showSuggest(p);break;
 case'del':if(b.dataset.sure){b.disabled=true;try{await removePerson(p)}catch(x){toast(why(x));b.disabled=false}}else{b.dataset.sure=1;b.textContent=`تأكيد حذف ${p.n}`}break;
 case'accept':{const s=SUG[+b.dataset.i];b.disabled=true;try{await addSons(s.target,s.names);await dropSug(s);go('person-'+s.target);toast('أُضيفت الأسماء.')}catch(x){toast(why(x));b.disabled=false}break}
 case'done':b.disabled=true;try{await dropSug(SUG[+b.dataset.i])}catch(x){toast(why(x));b.disabled=false}break}});
$('inbox').onclick=showInbox;

/* ---------- الفروع ---------- */
let COL=[];
function colsTo(p){const a=[];for(let q=p;q;q=P.get(q.p))a.unshift(q.id);COL=a;cols(true)}
function cols(jump){const el=$('cols');COL=COL.filter(id=>P.has(id));if(!COL.length)COL=['b1'];
 const lists=[[null,[ROOT]]];for(const id of COL){const p=P.get(id);if(p.kids.length||canEdit)lists.push([p,p.kids])}
 el.innerHTML=lists.map(([f,k],i)=>`<div class="col"><p>${f?`أبناء ${esc(chain(f,2))} · ${dot(f.g+1)} الجيل ${ORD[f.g+1]||ar(f.g+1)}`:'رأس الشجرة'}</p>${k.map(p=>`<div class="row${COL[i]===p.id?' on':''}"><button class="nm" data-col="${p.id}">${`<i style="background:${gc(p.g)[0]};border-color:${gc(p.g)[1]}"></i>`}<span>${p.t?'<em class="sh">الشيخ</em> ':''}${esc(p.n)}</span>${p.d>1?`<small>ذريته ${ar(p.d-1)}</small>`:''}</button><button class="inf" data-go="${p.id}" aria-label="بطاقة ${esc(p.n)}">بطاقة</button></div>`).join('')}${f&&canEdit?`<div style="padding:12px 14px"><button class="btn" data-add="${f.id}">إضافة ابن</button></div>`:''}</div>`).join('');
 $('quick').innerHTML=Object.entries(BRANCH).filter(([id])=>P.has(id)).map(([id,n])=>`<button class="btn${COL.includes(id)?' go':''}" data-q="${id}">فرع ${n} <small>(${ar(P.get(id).d)})</small></button>`).join('')+(COL.length>1?'<button class="btn" data-reset>البداية من جديد</button>':'');
 if(jump){const cs=el.querySelectorAll('.col');cs[cs.length-1]?.scrollIntoView({inline:'end',block:'nearest',behavior:still.matches?'auto':'smooth'});for(const r of el.querySelectorAll('.row.on')){const c=r.parentElement;c.scrollTop=Math.max(0,r.offsetTop-c.clientHeight/2)}}}
$('cols').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.go)go('person-'+b.dataset.go);else if(b.dataset.add){sel=b.dataset.add;showAdd(P.get(sel))}else colsTo(P.get(b.dataset.col))});
$('quick').onclick=e=>{const b=e.target.closest('button');if(!b)return;if('reset'in b.dataset){COL=['b1'];if(!sheet.hidden){closeSheet();go('branch')}cols(true);$('cols').scrollLeft=0}else colsTo(P.get(b.dataset.q))};

/* ---------- الأعلام والأرقام ---------- */
function notable(){$('people').innerHTML=[...P.values()].filter(p=>p.s).sort((a,b)=>a.s-b.s).map(p=>{const u=photoOf(p);return`<button data-go="${p.id}"><span class="no" style="background:${gc(p.g)[0]};border-color:${gc(p.g)[1]}">${u?`<img src="${u}" alt="">`:ar(p.s)}</span><b>${esc(titled(p))} بن ${esc(chain(up(p,1),3))}</b><small>الجيل ${ORD[p.g]}${p.br?' · فرع '+p.br:''}</small><span class="bio" style="background:none;padding:0;margin:0">${esc(bioOf(p))}</span></button>`}).join('')}
$('people').onclick=e=>{const b=e.target.closest('button');if(b)go('person-'+b.dataset.go)};
function stats(){const a=[...P.values()],by=new Map,nm=new Map;for(const p of a){by.set(p.g,(by.get(p.g)||0)+1);nm.set(p.n,(nm.get(p.n)||0)+1)}const G=Math.max(...by.keys());
 $('figs').innerHTML=[[a.length,'اسمًا في الشجرة'],[G,'جيلًا من الشيخ قاسم'],[nm.size,'اسمًا مختلفًا']].map(([n,t])=>`<div><b>${ar(n)}</b>${esc(t)}</div>`).join('');
 const bar=(attr,l,n,m,c)=>`<button ${attr} style="--c:${c}"><span style="display:block">${esc(l)}</span><span><u style="width:${Math.max(1,n/m*82)}%"></u>${ar(n)}</span></button>`;
 const mg=Math.max(...by.values());$('bgen').innerHTML=[...by].sort((x,y)=>x[0]-y[0]).map(([g,n])=>bar(`data-g="${g}"`,ORD[g]||ar(g),n,mg,gc(g)[1])).join('');
 const tn=[...nm].sort((x,y)=>y[1]-x[1]).slice(0,17);$('bname').innerHTML=tn.map(([t,n])=>bar(`data-n="${esc(t)}"`,t,n,tn[0][1],'var(--leaf)')).join('');
 const br=Object.entries(BRANCH).filter(([id])=>P.has(id)).map(([id,n])=>[id,n,P.get(id).d]).sort((x,y)=>y[2]-x[2]);$('bbr').innerHTML=br.map(([id,n,d])=>bar(`data-b="${id}"`,n,d,br[0][2],'var(--gold)')).join('');
 const l=[...OV].filter(([id])=>P.has(id)).sort((x,y)=>(y[1].at||0)-(x[1].at||0)).slice(0,12);
 $('log').innerHTML=l.map(([id,o])=>{const p=P.get(id);return`<li><button class="link" data-go="${id}">${esc(chain(p,3))}</button> <span class="note">${id[0]==='x'?'أُضيف':'حُدّثت بياناته'} ${esc(new Date(o.at||0).toLocaleDateString('ar-SA',{day:'numeric',month:'long',year:'numeric'}))}</span></li>`}).join('')||'<li class="note">لا تحديثات بعد. أول إضافة أو تعديل يظهر هنا.</li>'}
$('stats').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.go)go('person-'+d.go);else if(d.g){setTab('tree');genLight(+d.g);go('tree')}else if(d.b){setTab('branch');colsTo(P.get(d.b));go('branch')}else if(d.n){$('q').value=d.n;$('q').focus();$('q').dispatchEvent(new Event('input'))}};

/* ---------- الأجيال ---------- */
let GN=new Map;
function gens(){GN=new Map;for(const p of P.values())GN.set(p.g,(GN.get(p.g)||0)+1);
 $('ggrid').innerHTML=[...GN.keys()].sort((a,b)=>a-b).map(g=>`<button data-g="${g}" style="background:${gc(g)[0]};border-color:${gc(g)[1]}" aria-label="الجيل ${ORD[g]||ar(g)}، ${descs(GN.get(g))}" title="الجيل ${ORD[g]||ar(g)}: ${descs(GN.get(g))}"><b>${ar(g)}</b><span style="background:${shade(gc(g)[1])}">${ar(GN.get(g))}</span></button>`).join('')+'<button id="goff" data-off disabled></button>';pressed()}
function pressed(){const g=HL?.gen;for(const b of $('ggrid').querySelectorAll('[data-g]'))b.setAttribute('aria-pressed',String(g===+b.dataset.g));$('goff').disabled=!g;$('goff').textContent=g?'إلغاء الإبراز':'تحت رقم الجيل عدد أسمائه';$('gname').textContent=g?`الجيل ${ORD[g]||ar(g)}: ${descs(GN.get(g))}`:'الأجيال'}
function gopen(o){$('ggrid').hidden=!o;$('gtog').setAttribute('aria-expanded',String(o))}
function genLight(g){HL=!g||HL?.gen===g?null:{gen:g,big:true,paths:[],ids:[...P.values()].filter(p=>p.g===g).map(p=>p.id)};pressed();if(HL&&tab==='tree'){if(!sheet.hidden){closeSheet();go('tree')}fit()}if(innerWidth<900)gopen(false);redraw()}
$('ggrid').onclick=e=>{const b=e.target.closest('button');if(b)genLight('off'in b.dataset?0:+b.dataset.g)};
$('gtog').onclick=()=>gopen($('ggrid').hidden);gopen(innerWidth>=900&&innerHeight>=640);

/* ---------- التنقل ---------- */
const PAGES={branch:'branch',notable:'notable',stats:'stats'};
function setTab(t){const old=tab;tab=t;for(const b of document.querySelectorAll('nav button'))t===b.dataset.tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');
 for(const k in PAGES)$(k).hidden=k!==t;$('gens').hidden=t!=='tree';if(t!=='tree'||old==='kin'){HL=null;if(P.size)pressed()}
 if(t==='branch'&&old!==t)cols(false);if(t==='notable')notable();if(t==='stats')stats();redraw()}
function flyTo(p){fly(p.x,p.y,p.g<=2?.75:p.g<=4?1.05:p.g<=6?1.6:p.g<=10?2:Math.max(2.4,Math.min(3.4,V.s)))}
let lock='';
function go(h){lock=h;route(h);try{if(location.hash.slice(1)!==h)location.hash=h}catch{}}
function route(h){const m=h.match(/^person-(\w+)$/),k=h.match(/^kin-(\w*)-(\w*)$/);
 if(m&&P.has(m[1])){if(tab==='kin'){setTab('tree')}sel=m[1];const p=P.get(sel);if(HL&&!HL.gen)HL=null;showPerson(sel);if(tab==='tree')flyTo(p);else redraw();return}
 if(k||h==='kin'){if(tab!=='kin')setTab('kin');sel=null;if(k){KIN.a=k[1];KIN.b=k[2];KIN.next=KIN.a&&!KIN.b?'b':'a'}else{KIN.a=KIN.b='';KIN.next='a'}showKin();return}
 const t=['tree','branch','notable','stats'].includes(h)?h:'tree';if(t!==tab)setTab(t);if(!sheet.hidden)closeSheet()}
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(h===lock)return;lock=h;route(h||'tree')});
document.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.tab;go(t==='kin'&&(KIN.a||KIN.b)?`kin-${KIN.a}-${KIN.b}`:t)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.hidden&&mode!=='form'&&!e.defaultPrevented&&!/INPUT|TEXTAREA/.test(document.activeElement?.tagName)){if(tab==='kin')setTab('tree');closeSheet();go(tab)}});

/* ---------- التنزيل ---------- */
async function save(filename,data){try{await dl.save({filename,data})}catch(e){if(e?.code!=='declined')toast('تعذّر تنزيل الملف هنا.')}}
$('csv').onclick=()=>{const q=s=>`"${String(s??'').replace(/"/g,'""')}"`,r=[['المعرّف','الاسم','اللقب','النسب الكامل','معرّف الأب','الجيل','الفرع','عدد الأبناء','الولادة','الوفاة','المدينة','العمل','النبذة'].map(q).join(',')];for(const p of P.values())r.push([p.id,p.n,p.t?'الشيخ':'',chain(p)+' النعيم',p.p||'',p.g,p.br,p.kids.length,p.o.birth,p.o.death,p.o.city,p.o.work,bioOf(p).trim()].map(q).join(','));save('أسماء أسرة آل نعيم.csv','\ufeff'+r.join('\r\n'))};
$('json').onclick=()=>save('نسخة احتياطية من شجرة آل نعيم.json',JSON.stringify([...P.values()].map(p=>({id:p.id,name:p.n,father:p.p,sheikh:p.t,generation:p.g,branch:p.br,...p.o,bio:bioOf(p).trim()||undefined})),null,1));
$('zpng').onclick=()=>{const k=narrow()?1.6:2.6,c=document.createElement('canvas');c.width=(BOX.x1-BOX.x0+40)*k;c.height=(BOX.y1-BOX.y0+40)*k;const g=c.getContext('2d');g.fillStyle='#fbf6e4';g.fillRect(0,0,c.width,c.height);paint(g,k,(20-BOX.x0)*k,(20-BOX.y0)*k,c.width,c.height);c.toBlob(b=>b?save('شجرة أسرة آل نعيم.png',b):toast('تعذّر تجهيز الصورة على هذا الجهاز.'),'image/png')};

/* ---------- التشغيل ---------- */
function rebuild(){model();geometry();ov=null;gens();if(tab==='stats')stats();if(tab==='branch')cols(false);if(tab==='notable')notable();stale()}
async function connect(){if(!window.claude?.use)return;const C=window.claude;
 const user=await C.use('user').catch(()=>null);
 if(user){[canEdit,canWrite,uid]=await Promise.all([user.canEdit(),user.can('data.write'),user.id()])}
 C.use('downloads').then(d=>{dl=d;$('zpng').hidden=$('exp').hidden=!d}).catch(()=>{});
 db=await C.use('db').catch(()=>null);if(!db)canEdit=false;
 if(canEdit)assets=await C.use('assets').catch(()=>null);
 if(mode==='person'&&sel)showPerson(sel);if(tab==='branch')cols(false);
 if(!db)return;
 const late=setTimeout(()=>toast('تتأخر آخر الإضافات في الوصول. تظهر النسخة الأساسية من الشجرة.'),10000);
 db.collection('people').onSnapshot(s=>{if(!s.metadata.fromCache)clearTimeout(late);const n=new Map(s.docs.map(d=>[d.id,{...d.data()}]));const sig=m=>JSON.stringify([...m].sort((a,b)=>a[0]<b[0]?-1:1));if(sig(n)===sig(OV))return;OV=n;rebuild();if(mode==='person'&&sel){if(P.has(sel))showPerson(sel);else closeSheet()}else if(lock.startsWith('person-')&&sheet.hidden&&P.has(lock.slice(7)))route(lock)},()=>{clearTimeout(late);toast('انقطع الاتصال بآخر الإضافات. أعد فتح الصفحة لاحقًا.')});
 if(canEdit)db.collection('suggest').onSnapshot(s=>{SUG=s.docs.flatMap(d=>(d.data().items||[]).map(x=>({...x,uid:d.id}))).sort((a,b)=>b.at-a.at);$('inbox').hidden=!SUG.length;$('inboxn').textContent=ar(SUG.length);if(mode==='inbox')showInbox()},()=>{});
}
async function boot(keep){
 try{const[d,t]=await Promise.all([window.NAIM_DATA,fetch('trunk.json').then(r=>r.json())]);BASE=d.people;BIO=d.bio;TRUNK=t}catch{$('wait').textContent='تعذّر تحميل الأسماء. تحقق من الاتصال ثم أعد فتح الصفحة.';return}
 bark=makeBark();rebuild();$('wait').hidden=true;if(!W)resize();
 try{await Promise.race([document.fonts.load('700 40px "Markazi Text"','محمد'),new Promise(r=>setTimeout(r,4000))]);wcache.clear();stale()}catch{}
 const h=keep?.h||location.hash.slice(1);if(h&&h!=='tree'){lock=h;route(h)}
 if(keep?.V){cancelAnimationFrame(anim);V=keep.V;moved()}
 if(keep?.f&&sel&&P.has(sel)){await connect();({fadd:showAdd,fedit:showEdit,fsug:showSuggest})[keep.f.id]?.(P.get(sel));for(const[i,v]of keep.f.v){const e=$(i);if(e)e.type==='checkbox'?e.checked=v:e.value=v}}else connect();
 document.body.dataset.ready=1}
const hot=window.claude?.hot;
hot?.snapshot?.(()=>{const f=sheet.querySelector('form');return{h:lock,V,f:f&&{id:f.id,v:[...f.querySelectorAll('input:not([type=file]),textarea')].map(e=>[e.id,e.type==='checkbox'?e.checked:e.value])}}});
hot?.ready?hot.ready(boot):boot(hot?.data);
}
