"use strict";
/* ===== n3d.js : ปุ่มเลือกมิติ 2D / 2.5D / 3D + ตั้งค่า 3D (โหลดหลัง video.js) =====
   แกน 3D (n3d-core.js + three.js ในโฟลเดอร์ lib3d) โหลดเฉพาะตอนเลือก 2.5D/3D ครั้งแรก → โหมด 2D เดิมไม่ช้าลง
   recipe: r.dim ('2d'|'2.5d'|'3d'), r.set3d, r.light3d, r.line3d, sc.set3d, sc.light3d, cast[id].model3d, chars[].model */
(function(){
const N3D=window.N3D={core:null,loading:null,err:null};
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const dimOf=r=>(r&&r.dim)||lsGet('nkl_dim')||'2d';
N3D.dim=dimOf;
N3D.load=()=>N3D.loading||(N3D.loading=import('./n3d-core.js').then(m=>{N3D.core=m;return m.ready()}).then(()=>{N3D.st('');try{draw()}catch(e){}}).catch(e=>{console.warn('3D โหลดไม่ได้',e);N3D.err=e;N3D.st('โหลดระบบ 3D ไม่ได้ ใช้ภาพ 2D แทน')}));
N3D.on=(r,sc)=>{if(dimOf(r)==='2d'||sc.img||sc.vid)return false;if(!N3D.core){N3D.st('กำลังโหลดระบบ 3D ครั้งแรก...');N3D.load();return false}return N3D.core.ok};
N3D.draw=(c,a)=>N3D.core.draw(c,{...a,dim:dimOf(a.tl.r)});
N3D.ready=()=>dimOf(App.r)==='2d'?Promise.resolve():N3D.load();
const p0=window.prepFrame;window.prepFrame=async function(t){await N3D.ready();if(p0)return p0(t)};
N3D.st=m=>{const s=document.getElementById('n3dSt');if(s)s.textContent=m};

const DIMS=[['2d','2D'],['2.5d','2.5D'],['3d','3D']];
const SETS=[['auto','อัตโนมัติ (ตามฉากหลัง 2D)'],['room','ห้องนั่งเล่น'],['street','ถนนในเมือง'],['classroom','ห้องเรียน/ออฟฟิศ'],['park','สวน/ชนบท']];
const LIGHT=[['auto','อัตโนมัติ'],['day','กลางวัน แดดส่อง'],['evening','เย็น แสงส้ม'],['night','กลางคืน โคมไฟ']];
const LINE=[['normal','ปกติ'],['thick','หนา'],['thin','บาง'],['none','ไม่มีเส้น']];
const MODELS=[['auto','อัตโนมัติ'],['doll','ตุ๊กตา 3D (สีตามตัวละคร)'],['card','ตัว 2D เดิม (แผ่นตั้ง)'],['robot','หุ่นยนต์ 3D'],['fox','จิ้งจอก 3D']];
function changed(){if(App.r&&typeof rerender==='function')rerender();else try{draw()}catch(e){}}
function setDim(d){lsSet('nkl_dim',d);if(App.r)App.r.dim=d;if(d!=='2d')N3D.load();paint();box();changed()}
function paint(){document.querySelectorAll('#dimSeg button').forEach(b=>b.classList.toggle('on',b.dataset.d===dimOf(App.r)))}
function box(){const g=document.getElementById('n3dBox');if(!g)return;g.innerHTML='';const r=App.r;
 if(!r){g.append(el('div',{className:'full mu',textContent:'สร้างร่างหรือเปิดคลิปก่อน แล้วค่อยตั้งค่า 3D'}));return}
 g.append(fld('ฉาก 3D ทั้งคลิป',sel(SETS,r.set3d||'auto',v=>{r.set3d=v;changed();box()})));
 g.append(fld('แสง',sel(LIGHT,r.light3d||'auto',v=>{r.light3d=v;changed()})));
 g.append(fld('เส้นขอบ',sel(LINE,r.line3d||'normal',v=>{r.line3d=v;changed()})));
 Object.keys(r.cast||{}).forEach(id=>{const ch=r.cast[id];g.append(fld('โมเดล 3D: '+(ch.name||id),sel(MODELS,ch.model3d||'auto',v=>{ch.model3d=v;changed()})))});
 (r.scenes||[]).forEach((sc,i)=>g.append(fld(`ฉาก ${i+1}: ${String(sc.text||'').slice(0,22)}`,sel(SETS,sc.set3d||'auto',v=>{if(v==='auto')delete sc.set3d;else sc.set3d=v;changed();if(typeof seekScene==='function')try{seekScene(i,true)}catch(e){}}),1)))}
function ui(){const pv=document.getElementById('pv');if(!pv||document.getElementById('dimSeg'))return;const card=pv.closest('.card');
 const row=el('div',{className:'row'});row.append(el('span',{className:'mu',textContent:'มิติภาพ'}));
 const seg=el('div',{className:'seg',id:'dimSeg'});seg.style.cssText='flex:1;margin:0';DIMS.forEach(([d,l])=>{const b=el('button',{type:'button',textContent:l});b.dataset.d=d;b.onclick=e=>{e.preventDefault();setDim(d)};seg.append(b)});row.append(seg);
 const det=el('details',{className:'sc'});det.append(el('summary',{},el('b',{textContent:'ตั้งค่า 3D'}),el('span',{textContent:'ฉาก แสง เส้นขอบ โมเดลตัวละคร'})),el('div',{className:'eg',id:'n3dBox'}));det.ontoggle=()=>{if(det.open)box()};
 card.append(row,el('div',{className:'st',id:'n3dSt'}),det);paint();if(dimOf(App.r)!=='2d')N3D.load()}
ui();
/* recipe ที่ไม่มี dim ใช้ค่าที่เลือกล่าสุด; ปุ่มสว่างตาม recipe ที่เปิดอยู่ */
setInterval(paint,800);
})();
