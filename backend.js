'use strict';
/* يصل الموقع بجدول Google عبر Apps Script (انظر sheet/SETUP.md). بلا رابط في config.js يعمل الموقع للعرض فقط. */
{
const API=/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(window.NAIM_API||'')||window.NAIM_TEST?window.NAIM_API:'';
const ls={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};
window.NAIM_PHOTO=id=>`https://lh3.googleusercontent.com/d/${encodeURIComponent(id)}=w900`;
let pass=ls.get('naim.pass'),uid=ls.get('naim.uid');if(!uid){uid='u'+Math.random().toString(36).slice(2,12);ls.set('naim.uid',uid)}
const MSG={pass:'رمز المشرف غير صحيح.',locked:'محاولات كثيرة. انتظر عشر دقائق ثم أعد المحاولة.',setup:'لم يُكتب رمز المشرف في Code.gs، أو هو أقصر من ٨ خانات.'};
async function post(o){await window.NAIM_DATA;const r=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...o,family:window.NAIM_FAMILY})}),j=await r.json();if(!j.ok)throw{code:j.error==='pass'||j.error==='locked'||j.error==='setup'?'invalid_argument':'unavailable',why:j.error};return j}
const snap=(id,d)=>({id,exists:!!d,data:()=>d?structuredClone(d):undefined,metadata:{fromCache:false}});
let people={},inbox=[];const subs={people:[],suggest:[]};
const docs={people:()=>Object.entries(people).map(([id,d])=>snap(id,d)),suggest:()=>{const m={};for(const s of inbox)(m[s.uid||'u']??={items:[]}).items.push(s);return Object.entries(m).map(([id,d])=>snap(id,d))}};
const fire=(c,cache)=>{for(const f of subs[c])f({docs:docs[c](),metadata:{fromCache:!!cache}})};
async function pull(){const j=await post({op:'read'});people=j.people||{};ls.set('naim.people',JSON.stringify(people));fire('people')}
async function pullInbox(){inbox=(await post({op:'inbox',pass})).items;fire('suggest')}
const db={collection:c=>({onSnapshot(f){subs[c].push(f);if(c==='people'){try{const o=JSON.parse(ls.get('naim.people')||'null');if(o){people=o;f({docs:docs.people(),metadata:{fromCache:true}})}}catch{}pull().catch(()=>{})}else pullInbox().catch(()=>{})}}),
 doc(path){const[c,id]=path.split('/');return{
  async get(){return c==='people'?snap(id,people[id]):docs.suggest().find(d=>d.id===id)||snap(id)},
  async set(d){if(c==='people'){await post({op:'put',pass,id,data:d});people[id]=JSON.parse(JSON.stringify(d));ls.set('naim.people',JSON.stringify(people));fire('people');return}
   if(admin){const keep=new Set(d.items.map(x=>x.id));for(const s of inbox.filter(x=>(x.uid||'u')===id&&!keep.has(x.id)))await post({op:'unsuggest',pass,id:s.id});await pullInbox()}
   else await post({op:'suggest',uid,item:d.items[d.items.length-1]})}}}};
const assets={async upload(blob){const b=await new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result.split(',')[1]);r.onerror=no;r.readAsDataURL(blob)});return{id:(await post({op:'photo',pass,jpeg:b})).id}},delete:id=>post({op:'photo',pass,remove:id})};
const downloads={async save({filename,data}){const a=document.createElement('a'),u=URL.createObjectURL(data instanceof Blob?data:new Blob([data]));a.href=u;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(u),20000)}};
let admin=false;
const ready=(async()=>{if(!API||!pass)return;try{await post({op:'login',pass});admin=true}catch(e){if(e.why==='pass'){ls.set('naim.pass',null);pass=null}}})();
window.claude={use:async n=>{await ready;return{db:API?db:null,user:{canEdit:async()=>admin,can:async()=>!!API,id:async()=>API?uid:null},assets:admin?assets:null,downloads}[n]??null}};
if(API){const go=()=>{if(!document.hidden){pull().catch(()=>{});if(admin)pullInbox().catch(()=>{})}};setInterval(go,120000);document.addEventListener('visibilitychange',go)}
/* دخول المشرف */
addEventListener('DOMContentLoaded',async()=>{if(!API)return;await ready;const b=document.getElementById('login'),d=document.getElementById('dlg');b.hidden=false;b.textContent=admin?'خروج المشرف':'دخول المشرف';
 b.onclick=()=>{if(admin){ls.set('naim.pass',null);location.reload()}else d.showModal()};document.getElementById('dno').onclick=()=>d.close();
 d.querySelector('form').onsubmit=async e=>{e.preventDefault();const p=document.getElementById('pw').value,er=document.getElementById('derr'),y=document.getElementById('dyes');y.disabled=true;er.hidden=true;try{await post({op:'login',pass:p});ls.set('naim.pass',p);location.reload()}catch(x){er.textContent=MSG[x?.why]||'تعذّر الاتصال. أعد المحاولة.';er.hidden=false;y.disabled=false}}});
}
