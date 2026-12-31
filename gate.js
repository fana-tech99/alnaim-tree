'use strict';
/* رمز الأسرة: الأسماء مشفّرة في tree.enc (AES-256-GCM)، ومفتاحها مشتق من الرمز بـ PBKDF2. لا يُرسل الرمز إلى أي خادم. */
{
const $=id=>document.getElementById(id),hex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join(''),un=h=>new Uint8Array((h.match(/../g)||[]).map(x=>parseInt(x,16)));
const ls={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}}};
const digits=s=>s.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\D/g,'');
const file=fetch('tree.enc').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Uint8Array(b));file.catch(()=>{});
async function open(raw){const f=await file,k=await crypto.subtle.importKey('raw',raw.slice(0,32),'AES-GCM',false,['decrypt']);const d=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:f.slice(16,28)},k,f.slice(28))));window.NAIM_FAMILY=hex(raw.slice(32));return d}
async function derive(code){const f=await file,k=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:f.slice(0,16),iterations:600000},k,512))}
window.NAIM_DATA=(async()=>{
 const saved=ls.get('naim.family');if(saved)try{return await open(un(saved))}catch(e){await file;ls.set('naim.family',null)}
 $('gate').hidden=false;$('code').focus();
 return new Promise(done=>{$('gform').onsubmit=async e=>{e.preventDefault();const c=digits($('code').value),er=$('gerr'),b=$('gbtn');er.hidden=true;if(c.length!==12){er.textContent='الرمز ١٢ رقمًا.';er.hidden=false;return}
  b.disabled=true;b.textContent='لحظة…';let raw;
  try{raw=await derive(c)}catch{er.textContent='تعذّر تحميل الشجرة. تحقق من الاتصال ثم أعد المحاولة.';er.hidden=false}
  if(raw)try{const d=await open(raw);ls.set('naim.family',hex(raw));$('gate').hidden=true;done(d);return}catch{er.textContent='الرمز غير صحيح.';er.hidden=false}
  b.disabled=false;b.textContent='دخول'}})})();
window.NAIM_DATA.catch(()=>{});
}
