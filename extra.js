/* extra.js — ธีมดำ/แดง + ปุ่มอัปเดต + แจ้งปัญหา + วิธีใช้ (โหลดหลังสุด) */
(function(){
"use strict";
const Q=s=>document.querySelector(s);
const mk=(tag,props,...kids)=>{const e=document.createElement(tag);Object.assign(e,props||{});kids.forEach(k=>k!=null&&e.append(k));return e};

/* ---------- ฟอนต์หัวข้อแบบไฮเทค (Chakra Petch รองรับภาษาไทย) ---------- */
document.head.append(mk('link',{rel:'stylesheet',href:'https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;700&display=swap'}));
const tc=Q('meta[name=theme-color]');if(tc)tc.content='#050506';

/* ---------- ธีม ---------- */
document.head.append(mk('style',{textContent:`
:root{--bg:#050506;--pn:#0d0d10;--ln:#2b1a1d;--tx:#f4f4f6;--mu:#a6a6b0;--ac:#ff2340;--ac2:#ff5a6e;--ok:#35e08a;--hd:'Chakra Petch',Kanit,system-ui,sans-serif}
body{background:#050506;font-size:16px}
body::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;
 background:radial-gradient(ellipse 90% 45% at 50% -8%,rgba(255,35,64,.22),transparent 70%),
 linear-gradient(rgba(255,35,64,.05) 1px,transparent 1px) 0 0/100% 32px,
 linear-gradient(90deg,rgba(255,35,64,.05) 1px,transparent 1px) 0 0/32px 100%,#050506}
header{background:rgba(5,5,6,.92);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border-bottom:1px solid var(--ac);box-shadow:0 1px 18px rgba(255,35,64,.35);flex-wrap:wrap;row-gap:8px}
header b{font-family:var(--hd);font-weight:700;letter-spacing:.5px;font-size:19px}
header b::first-letter{color:var(--ac)}
header img{box-shadow:0 0 12px rgba(255,35,64,.6)}
.tabs{order:3;width:100%;display:flex;gap:6px}
.tabs button{flex:1;font-family:var(--hd);font-weight:500;border-radius:8px;border-color:#33222a;color:var(--mu);background:#0b0b0e;padding:8px}
.tabs button.on{background:linear-gradient(180deg,#ff2340,#b30f24);border-color:#ff2340;box-shadow:0 0 14px rgba(255,35,64,.45)}
.tools{display:flex;gap:6px}
.tools button{position:relative;width:40px;height:40px;border-radius:10px;border:1px solid #3a2228;background:#0e0e12;color:#fff;font-size:18px;line-height:1;padding:0}
.tools button:active{background:#2a1016}
.tools .dot{position:absolute;top:5px;right:5px;width:9px;height:9px;border-radius:50%;background:var(--ac);box-shadow:0 0 8px var(--ac)}
.card{background:linear-gradient(180deg,#111115,#0b0b0e);border:1px solid #24161a;border-radius:12px;position:relative;overflow:visible}
.card::before{content:"";position:absolute;left:-1px;top:14px;width:3px;height:26px;background:var(--ac);border-radius:0 3px 3px 0;box-shadow:0 0 10px var(--ac)}
.card h3{font-family:var(--hd);font-weight:700;font-size:17px;letter-spacing:.3px}
.card h3 span{border-radius:6px;background:transparent;border:1.5px solid var(--ac);color:var(--ac);box-shadow:0 0 8px rgba(255,35,64,.5);width:26px;height:26px;line-height:23px;font-size:14px}
button.b,label.b{background:#17171c;border:1px solid #2e2e36;font-family:var(--hd);font-weight:500;padding:10px 14px;border-radius:9px}
button.b:active,label.b:active{border-color:var(--ac)}
button.b.p,label.b.p{background:linear-gradient(180deg,#ff2340,#c0102a);border-color:#ff4a60;color:#fff;font-weight:700;box-shadow:0 0 16px rgba(255,35,64,.35)}
textarea,select,.in{background:#08080a!important;border-color:#2e2e36!important;color:var(--tx)}
textarea:focus,select:focus,.in:focus{outline:none;border-color:var(--ac)!important;box-shadow:0 0 0 2px rgba(255,35,64,.25)}
.mu{color:var(--mu);font-size:14px}
.bar{background:#1a1a1f}.bar i{background:linear-gradient(90deg,#ff2340,#ff6a7c);box-shadow:0 0 10px var(--ac)}
canvas#pv{border:1px solid #3a1a20;box-shadow:0 0 24px rgba(255,35,64,.18)}
.seg button{font-family:var(--hd);border-radius:8px;background:#08080a}
.seg button.on{background:#1d0d11;border-color:var(--ac);color:#fff}
details.sc summary b{color:var(--ac)}
.tlg{background:#08080a!important}.tll{background:#0d0d10!important}.blk.sc{background:#2a2a33!important;border-color:#55555f!important}
.chip{background:#121216!important;border-color:#33333b!important}.chip.on{background:var(--ac)!important;border-color:var(--ac)!important}
/* หน้าต่างลอย */
.mdl{position:fixed;inset:0;z-index:50;background:rgba(0,0,0,.72);display:flex;align-items:flex-end;justify-content:center}
.mdl>div{background:#0c0c0f;border:1px solid var(--ac);border-bottom:0;border-radius:16px 16px 0 0;box-shadow:0 -6px 30px rgba(255,35,64,.3);width:100%;max-width:560px;max-height:88vh;overflow:auto;padding:16px 16px calc(16px + env(safe-area-inset-bottom))}
@media(min-width:700px){.mdl{align-items:center}.mdl>div{border-radius:16px;border-bottom:1px solid var(--ac)}}
.mdl h2{font-family:var(--hd);margin:0 0 10px;font-size:20px;display:flex;align-items:center;gap:8px}
.mdl h2 i{flex:1}.mdl h2 button{font-size:22px;width:38px;height:38px;border-radius:9px;background:#17171c;border:1px solid #2e2e36;color:#fff}
.mdl textarea{height:120px;font:16px/1.5 Kanit,system-ui,sans-serif}
.stp{display:flex;gap:12px;padding:10px 0;border-bottom:1px dashed #2a2a30}
.stp>b{flex:none;width:34px;height:34px;border-radius:8px;border:1.5px solid var(--ac);color:var(--ac);font:700 17px/31px var(--hd);text-align:center;box-shadow:0 0 8px rgba(255,35,64,.4)}
.stp div{flex:1;font-size:15px}.stp div strong{display:block;font-family:var(--hd);font-size:16px;color:#fff}
.tip{background:#170a0d;border:1px solid #4a1a22;border-radius:10px;padding:10px;margin-top:10px;font-size:14px}
.rep{border:1px solid #2a2a30;border-radius:10px;padding:8px 10px;margin-top:8px;font-size:14px}
.rep small{color:var(--mu);display:block}.rep .row{margin-top:4px}
.ver{font:500 12px var(--hd);color:var(--mu)}
`}));

/* ---------- ปุ่มบนหัว ---------- */
const hdr=Q('header');
const tools=mk('div',{className:'tools'});
const bUpd=mk('button',{title:'อัปเดตแอป',textContent:'🔄'}),bRep=mk('button',{title:'แจ้งปัญหา',textContent:'🐞'}),bHelp=mk('button',{title:'วิธีใช้',textContent:'❓'});
tools.append(bHelp,bRep,bUpd);hdr.insertBefore(tools,Q('.tabs'));

function modal(title,body){const box=mk('div'),x=mk('button',{textContent:'×'}),m=mk('div',{className:'mdl'},box);
 box.append(mk('h2',{},mk('i',{textContent:title}),x),body);const close=()=>m.remove();x.onclick=close;m.onclick=e=>{if(e.target===m)close()};document.body.append(m);return close}

/* ---------- รุ่นแอป ---------- */
async function curVer(){try{const k=(await caches.keys()).find(n=>n.startsWith('nakonling-'));return k?k.replace('nakonling-',''):'?'}catch(e){return'?'}}
async function newVer(){try{const t=await (await fetch('sw.js?'+Date.now(),{cache:'no-store'})).text();const m=t.match(/nakonling-(v\d+)/);return m?m[1]:null}catch(e){return null}}
async function checkUpd(){const[c,n]=await Promise.all([curVer(),newVer()]);if(n&&c!=='?'&&n!==c&&!bUpd.querySelector('.dot'))bUpd.append(mk('i',{className:'dot'}));return{c,n}}
setTimeout(checkUpd,4000);

bUpd.onclick=async()=>{const st=mk('div',{className:'st',textContent:'กำลังตรวจรุ่นใหม่...'}),go=mk('button',{className:'b p',textContent:'อัปเดตเลย'});
 const body=mk('div',{},st,go,mk('div',{className:'mu',textContent:'กดอัปเดตแล้วแอปจะโหลดใหม่ งานที่ยังไม่ได้บันทึกไป Drive จะหายนะ'}));
 modal('🔄 อัปเดตแอป',body);
 const{c,n}=await checkUpd();
 if(!n)st.innerHTML='<span class="bad">ต่อเน็ตไม่ได้ ลองใหม่ตอนมีเน็ต</span>';
 else if(c==='?')st.innerHTML=`รุ่นล่าสุดบนเน็ต <b style="color:var(--ac)">${n}</b>`;
 else if(n===c)st.innerHTML=`<span class="ok">✓ ใช้รุ่นล่าสุดอยู่แล้ว (${c})</span><br><span class="mu">ถ้ายังเห็นของเก่า กดอัปเดตเลยเพื่อล้างของเก่าได้</span>`;
 else st.innerHTML=`มีรุ่นใหม่ <b style="color:var(--ac)">${n}</b> (ตอนนี้ใช้ ${c})`;
 go.onclick=async()=>{go.disabled=true;st.textContent='กำลังอัปเดต...';
  try{const rs=await navigator.serviceWorker.getRegistrations();for(const r of rs)await r.update().catch(()=>{})}catch(e){}
  try{for(const k of await caches.keys())await caches.delete(k)}catch(e){}
  location.reload()}};

/* ---------- เก็บ error อัตโนมัติ (แนบไปกับรายงาน) ---------- */
const ERR=[];const pushErr=s=>{ERR.push(new Date().toLocaleTimeString('th-TH')+' '+String(s).slice(0,200));if(ERR.length>8)ERR.shift()};
addEventListener('error',e=>pushErr(e.message+(e.filename?' @'+e.filename.split('/').pop()+':'+e.lineno:'')));
addEventListener('unhandledrejection',e=>pushErr('Promise: '+(e.reason&&e.reason.message||e.reason)));

/* ---------- แจ้งปัญหา ---------- */
const RK='nkl_reports';
const loadR=()=>{try{return JSON.parse(localStorage.getItem(RK)||'[]')}catch(e){return[]}};
const saveR=a=>{try{localStorage.setItem(RK,JSON.stringify(a))}catch(e){}};
function state(){const A=window.App||{};const s=[];
 s.push(A.r?'มีบทแล้ว '+((A.r.scenes||[]).length)+' ฉาก':'ยังไม่มีบท');
 s.push(A.audio?'มีเสียง '+A.audio.duration.toFixed(1)+'s':'ยังไม่มีเสียง');
 if(A.align)s.push('ซับตรง '+A.align.pct+'%');
 const exp=Q('#expSt');if(exp&&exp.textContent.trim())s.push('export: '+exp.textContent.trim().slice(0,60));
 return s.join(' · ')}
function devInfo(){const u=navigator.userAgent,m=u.match(/Android [\d.]+; ([^;)]+)/),ch=u.match(/Chrome\/(\d+)/);
 return(m?'Android '+m[1].trim():/iPhone/.test(u)?'iPhone':'คอม')+(ch?' · Chrome '+ch[1]:'')+' · จอ '+innerWidth+'px'+(navigator.deviceMemory?' · แรม '+navigator.deviceMemory+'GB':'')}
function repText(a){return 'รายงานปัญหาแอปนครลิง ('+a.length+' ข้อ)\n\n'+a.map((r,i)=>`${i+1}) ${r.txt}\n   [${r.when} · ${r.ver} · ${r.dev}]\n   สถานะ: ${r.st}`+(r.err&&r.err.length?'\n   error: '+r.err.join(' | '):'')).join('\n\n')}

bRep.onclick=async()=>{const ver=await curVer();
 const ta=mk('textarea',{placeholder:'เจออะไรพิมพ์เลย เช่น "กด Export แล้วค้างที่ 40%" หรือ "อยากได้ปุ่ม..."'});
 const ok=mk('button',{className:'b p',textContent:'บันทึกไว้'}),list=mk('div'),msg=mk('div',{className:'st'});
 const send=mk('button',{className:'b',textContent:'📤 ส่งให้ Claude ทั้งหมด'}),copy=mk('button',{className:'b',textContent:'📋 คัดลอก'}),clr=mk('button',{className:'b',textContent:'ลบทั้งหมด'});
 const auto=mk('div',{className:'mu',textContent:'แนบให้อัตโนมัติ: รุ่น '+ver+' · '+devInfo()+' · '+state()+(ERR.length?' · error ล่าสุด '+ERR.length+' รายการ':'')});
 const draw=()=>{const a=loadR();list.innerHTML='';
  if(!a.length){list.append(mk('div',{className:'mu',textContent:'ยังไม่มีรายการ'}));send.disabled=copy.disabled=clr.disabled=true;return}
  send.disabled=copy.disabled=clr.disabled=false;
  a.forEach((r,i)=>{const del=mk('button',{className:'b',textContent:'ลบ'});del.onclick=()=>{const b=loadR();b.splice(i,1);saveR(b);draw()};
   list.append(mk('div',{className:'rep'},mk('div',{textContent:(i+1)+') '+r.txt}),mk('small',{textContent:r.when+' · '+r.st}),mk('div',{className:'row'},del)))})};
 ok.onclick=()=>{const t=ta.value.trim();if(!t){ta.focus();return}const a=loadR();
  a.push({txt:t,when:new Date().toLocaleString('th-TH',{dateStyle:'short',timeStyle:'short'}),ver,dev:devInfo(),st:state(),err:ERR.slice()});
  saveR(a);ta.value='';msg.innerHTML='<span class="ok">✓ บันทึกแล้ว เจออีกก็พิมพ์ต่อได้เลย</span>';draw()};
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(repText(loadR()));msg.innerHTML='<span class="ok">✓ คัดลอกแล้ว ไปวางในแชท Claude ได้เลย</span>'}catch(e){msg.innerHTML='<span class="bad">คัดลอกไม่ได้ ลองปุ่มส่ง</span>'}};
 send.onclick=async()=>{const t=repText(loadR());if(navigator.share){try{await navigator.share({title:'รายงานปัญหานครลิง',text:t});msg.innerHTML='<span class="ok">✓ ส่งแล้ว ถ้าแก้เสร็จค่อยกด "ลบทั้งหมด"</span>'}catch(e){}}else copy.onclick()};
 clr.onclick=()=>{if(confirm('ลบรายงานทั้งหมด?')){saveR([]);draw()}};
 const body=mk('div',{},ta,auto,mk('div',{className:'row'},ok),msg,mk('h3',{textContent:'รายการที่จดไว้',style:'font-family:var(--hd);margin:14px 0 0'}),list,
  mk('div',{className:'row'},send,copy,clr),
  mk('div',{className:'tip',textContent:'จดไว้ในเครื่องนี้ ไม่หายแม้ปิดแอป · พอจะให้ Claude แก้ กด "ส่งให้ Claude" แล้วเลือกแอป Claude (หรือคัดลอกไปวางในแชท)'}));
 draw();modal('🐞 แจ้งปัญหา / ขอฟีเจอร์',body);setTimeout(()=>ta.focus(),100)};
function updRepDot(){const n=loadR().length,d=bRep.querySelector('.dot');if(n&&!d)bRep.append(mk('i',{className:'dot'}));if(!n&&d)d.remove()}
setInterval(updRepDot,1500);updRepDot();

/* ---------- วิธีใช้ ---------- */
const STEPS=[
 ['วางบท','แท็บ "วางบท (แอปจัดให้)" → ใส่ชื่อคลิป → เลือก <b>เทมเพลต</b> ตามแนวคลิป → วางบทพากย์ (วางทั้งไฟล์จาก GPT ได้) → กด <b>สร้างร่างอัตโนมัติ</b>'],
 ['แก้ฉาก','ไม่ชอบตรงไหน เปิด "✏️ แก้ทีละฉาก" แตะฉากแล้วเปลี่ยน ฉากหลัง มุมกล้อง ท่าทาง ได้เลย หรือกด <b>ขอแบบอื่น</b> ให้สุ่มใหม่ทั้งคลิป'],
 ['ใส่เสียงพากย์','การ์ด 2 → เลือกไฟล์เสียง (WAV/MP3) หรือเปิด <b>🎙️ ให้แอปสร้างเสียงพากย์</b> (ใส่ Gemini API key ครั้งเดียว)'],
 ['ตัวละครจากรูป','"🧑‍🎨 คลังตัวละคร" → เลือกรูป → ตัดพื้นหลัง → เก็บเข้าคลัง → "ใส่ในคลิปเป็น..." (หลังสร้างร่าง กด "ขอแบบอื่น" ตัวละครจากรูปยังอยู่)'],
 ['แทรกคลิปวิดีโอ','"🎞️ แทรกคลิปวิดีโอ" → เลือกไฟล์ → ตั้งเป็นคลิปปิดท้าย (เล่นหลังพากย์จบ) หรือใส่แทนภาพในฉาก ตั้งจุดเริ่ม ความยาว เสียงได้'],
 ['ให้ซับตรงเสียง','การ์ด 3 → กด <b>เริ่มฟังเสียง</b> ครั้งแรกโหลดนานหน่อย (ต่อ Wi-Fi) รอจนขึ้น % ความตรง'],
 ['ตัดต่อ','"🎬 หน้าตัดต่อ" ใต้ภาพตัวอย่าง: แตะแถบเพื่อเลือก แตะซ้ำแล้วลากเพื่อเลื่อนเวลา ปรับเพลง/ซาวด์ได้ ผิดกด ↶ ย้อน'],
 ['Export','การ์ด 4 → กด <b>Export MP4</b> ระหว่างนั้น<u>อย่าปิดจอหรือสลับแอป</u> เสร็จแล้วแชร์ไป CapCut/TikTok ได้'],
 ['เก็บงาน','กด <b>บันทึกคลิปไป Drive</b> ไว้แก้ทีหลัง เปิดคืนที่แท็บ "เปิดคลิปเก่า"']];
function help(){const b=mk('div');
 STEPS.forEach((s,i)=>{const d=mk('div');d.innerHTML='<strong>'+s[0]+'</strong>'+s[1];b.append(mk('div',{className:'stp'},mk('b',{textContent:i+1}),d))});
 const tip=mk('div',{className:'tip'});tip.innerHTML='<b>ปุ่มด้านบน</b><br>❓ เปิดหน้านี้ · 🐞 เจอปัญหาจดไว้ทันที · 🔄 อัปเดตแอป (จุดแดง = มีของใหม่)';
 b.append(tip);curVer().then(v=>b.append(mk('div',{className:'ver',textContent:'นครลิง Studio รุ่น '+v,style:'margin-top:10px;text-align:center'})));
 modal('❓ วิธีใช้ทีละขั้น',b)}
bHelp.onclick=help;
try{if(!localStorage.getItem('nkl_seenHelp')){localStorage.setItem('nkl_seenHelp','1');setTimeout(help,600)}}catch(e){}
})();
