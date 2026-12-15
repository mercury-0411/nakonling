"use strict";
/* ===== charlib.js: คลังตัวละครจากรูป =====
   อัปรูป → ตัดพื้นหลัง (แบบเร็ว: พื้นสีเรียบ / แบบ AI: โหลดโมเดลครั้งแรก) → เก็บในคลัง (IndexedDB ในเครื่อง ไฟล์เล็ก)
   → ใส่เป็นตัวละครในคลิป (kind:'photo', img: id ใน r.images) ขยับ หายใจ เด้งตามเสียงพูด เดิน กระโดด ตามท่า */
(function(){
/* ---------- ที่เก็บ ---------- */
const DB='nkl_chars';let dbP=null;
function db(){return dbP||(dbP=new Promise((ok,no)=>{const q=indexedDB.open(DB,1);q.onupgradeneeded=()=>q.result.createObjectStore('c',{keyPath:'id'});q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)}))}
async function all(){const d=await db();return new Promise(ok=>{const q=d.transaction('c').objectStore('c').getAll();q.onsuccess=()=>ok((q.result||[]).sort((a,b)=>b.t-a.t));q.onerror=()=>ok([])})}
async function put(o){const d=await db();return new Promise((ok,no)=>{const tx=d.transaction('c','readwrite');tx.objectStore('c').put(o);tx.oncomplete=ok;tx.onerror=()=>no(tx.error)})}
async function del(id){const d=await db();return new Promise(ok=>{const tx=d.transaction('c','readwrite');tx.objectStore('c').delete(id);tx.oncomplete=ok})}

/* ---------- ตัดพื้นหลัง ---------- */
function loadImg(src){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(new Error('เปิดรูปไม่ได้'));im.src=src})}
function toCanvas(im,max){const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c}
/* แบบเร็ว: ไล่สีจากขอบรูปเข้ามา (flood fill) ใช้กับตัวละครบนพื้นสีเรียบ เช่นรูปจาก AI */
function keyOut(src,tol){const w=src.width,h=src.height,x=src.getContext('2d'),id=x.getImageData(0,0,w,h),d=id.data;
 const edge=[];for(let i=0;i<w;i+=4){edge.push(i,(h-1)*w+i)}for(let j=0;j<h;j+=4){edge.push(j*w,j*w+w-1)}
 const seeds=[];edge.forEach(p=>seeds.push([d[p*4],d[p*4+1],d[p*4+2]]));
 const T=tol*tol,mark=new Uint8Array(w*h),st=[];
 const near=p=>{const r=d[p*4],g=d[p*4+1],b=d[p*4+2];for(let s=0;s<seeds.length;s+=3){const q=seeds[s];const dr=r-q[0],dg=g-q[1],db=b-q[2];if(dr*dr+dg*dg+db*db<T)return true}return false};
 edge.forEach(p=>{if(!mark[p]&&near(p)){mark[p]=1;st.push(p)}});
 while(st.length){const p=st.pop(),px=p%w,py=(p/w)|0;const nb=[px>0?p-1:-1,px<w-1?p+1:-1,py>0?p-w:-1,py<h-1?p+w:-1];
  for(const n of nb){if(n<0||mark[n])continue;const r=d[n*4],g=d[n*4+1],b=d[n*4+2],pr=d[p*4],pg=d[p*4+1],pb=d[p*4+2];const dr=r-pr,dg=g-pg,db=b-pb;if(dr*dr+dg*dg+db*db<T*.35&&near(n)){mark[n]=1;st.push(n)}}}
 for(let p=0;p<w*h;p++)if(mark[p])d[p*4+3]=0;
 /* ขอบนุ่ม: พิกเซลที่ติดพื้นหลังโปร่งครึ่งหนึ่ง */
 for(let p=0;p<w*h;p++){if(mark[p])continue;const px=p%w;if((px>0&&mark[p-1])||(px<w-1&&mark[p+1])||(p>=w&&mark[p-w])||(p<w*h-w&&mark[p+w]))d[p*4+3]=Math.min(d[p*4+3],150)}
 x.putImageData(id,0,0);return src}
let segP=null;
async function aiCut(src,onSt){
 onSt('กำลังโหลดโมเดลตัดพื้นหลัง (~25MB ครั้งแรกครั้งเดียว)...');
 if(!segP)segP=import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3').then(T=>T.pipeline('background-removal','Xenova/modnet',{progress_callback:p=>{if(p.status==='progress'&&p.total)onSt(`กำลังโหลดโมเดล ${Math.round(p.loaded/p.total*100)}%`)}})).catch(e=>{segP=null;throw e});
 const seg=await segP;onSt('กำลังตัดพื้นหลัง...');
 const out=await seg(src.toDataURL('image/png'));const img=Array.isArray(out)?out[0]:out;
 const c=img.toCanvas?img.toCanvas():null;if(!c)throw new Error('โมเดลไม่ส่งผลกลับมา');
 const r=document.createElement('canvas');r.width=src.width;r.height=src.height;r.getContext('2d').drawImage(c,0,0,r.width,r.height);return r}
/* ตัดขอบว่างรอบตัวละคร ให้เท้าอยู่ขอบล่างพอดี */
function trim(c){const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1<0)throw new Error('ตัดแล้วไม่เหลือตัวละคร ลองแบบอื่น');const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,-x0,-y0);return o}
function shrink(c,max){if(Math.max(c.width,c.height)<=max)return c;const k=max/Math.max(c.width,c.height),o=document.createElement('canvas');o.width=Math.round(c.width*k);o.height=Math.round(c.height*k);o.getContext('2d').drawImage(c,0,0,o.width,o.height);return o}
window.NKL_CUT={keyOut,trim};

/* ---------- วาดตัวละครจากรูป ---------- */
const _dc=drawChar;
drawChar=function(c,ch,o,S){
 if(ch.kind!=='photo')return _dc(c,ch,o,S);
 const im=imgFor(ch.img);c.save();c.translate(o.x,o.y);const s=o.s||1,t=o.t||0,amp=o.amp||1,pose=o.pose||'idle',sd=o.seed||0;
 c.fillStyle='rgba(0,0,0,.32)';ell(c,0,0,170*s,30*s);c.fill();
 if(!im||!im.complete||!im.naturalWidth){c.restore();return}
 const Hh=(ch.h||820)*s,Ww=Hh*im.naturalWidth/im.naturalHeight;
 let dy=0,sx=1,sy=1,rot=0,dx=0;const br=Math.sin(t*2.2+sd)*.012*amp;sy+=br;sx-=br*.5;
 if(o.talk){const k=o.talk*.06;sy+=k;sx-=k*.4;dy-=o.talk*10}
 if(pose==='walk'||pose==='run'){const f=pose==='run'?11:7;dy-=Math.abs(Math.sin(t*f))*(pose==='run'?34:20);rot=Math.sin(t*f)*.04}
 if(pose==='jump'||pose==='cheer'||pose==='dance'){const p=(t*1.6+sd)%1;dy-=Math.max(0,Math.sin(p*Math.PI))*120*amp;if(p<.12){sy*=.9;sx*=1.08}rot=pose==='dance'?Math.sin(t*5)*.08:0}
 if(pose==='shock'||pose==='fear'||pose==='scared'){dx=Math.sin(t*40)*4;sy*=1.04}
 if(pose==='sad'||pose==='sit_sad'||pose==='cry'){sy*=.96;rot=.04}
 if(pose==='angry'){dx=Math.sin(t*28)*3;sx*=1.03}
 if(pose==='think'){rot=Math.sin(t*.8)*.03-.03}
 if(pose==='point'||pose==='talk'){rot+=Math.sin(t*3+sd)*.012}
 if(pose==='sit'||pose==='sit_sad'){sy*=.86}
 if(pose==='sleep'){rot=-.08;sy*=.95}
 c.translate(dx,dy);c.rotate(rot);c.scale((o.flip?-1:1)*sx,sy);
 c.drawImage(im,-Ww/2,-Hh,Ww,Hh);
 if(pose==='sad'||pose==='cry'||pose==='sit_sad'){c.globalCompositeOperation='source-atop';c.fillStyle='rgba(20,40,90,.18)';c.fillRect(-Ww/2,-Hh,Ww,Hh)}
 c.restore();
 if(o.emote&&typeof emote==='function')try{emote(c,o.emote,o.x+(o.flip?-1:1)*Ww*.35,o.y-Hh-30,t,S)}catch(e){}
};
window.drawChar=drawChar;
if(typeof SPECIES!=='undefined'&&!SPECIES.photo){SPECIES.photo={name:'รูปจากคลัง',fur:'#888888'};SPECIES_LIST.push(['photo','รูปจากคลัง (เลือกด้านล่าง)'])}

/* ---------- หน้าคลัง ---------- */
const anchor=$('#aud').closest('.card');
const card=el('div',{className:'card',id:'libCard'});card.innerHTML='<h3>🧑‍🎨 คลังตัวละครจากรูป</h3><div class="mu">อัปรูปตัวละคร (เช่นรูปจาก AI พื้นหลังสีเรียบ) แอปตัดพื้นหลังแล้วเก็บไว้ ใช้ซ้ำได้ทุกคลิป</div>';
const fi=el('input',{type:'file',accept:'image/*'});fi.style.display='none';
const up=el('label',{className:'b p'},'เลือกรูปตัวละคร',fi);
const work=el('div',{className:'lw hide'});
const pv=el('canvas',{className:'lpv'});const nm=el('input',{className:'in',placeholder:'ชื่อตัวละคร เช่น ลิงคาดผ้าแดง'});
const tol=el('input',{type:'range',min:10,max:120,value:45});
const bQuick=el('button',{className:'b',type:'button',textContent:'ตัดพื้นหลังแบบเร็ว'}),bAI=el('button',{className:'b',type:'button',textContent:'ตัดแบบ AI'}),bNone=el('button',{className:'b',type:'button',textContent:'ไม่ตัด (รูปมีพื้นใสแล้ว)'}),bSave=el('button',{className:'b p',type:'button',textContent:'เก็บเข้าคลัง'});
const st=el('div',{className:'st'}),grid=el('div',{className:'lgrid'});
const tolL=el('label',{className:'vf'});tolL.append(el('span',{textContent:'ความแรงตัดแบบเร็ว (พื้นหลังยังเหลือ = เลื่อนขวา, ตัวละครแหว่ง = เลื่อนซ้าย)'}),tol);
work.append(pv,nm,el('div',{className:'row'},bQuick,bAI,bNone),tolL,el('div',{className:'row'},bSave));
card.append(up,work,st,grid);anchor.after(card);
let orig=null,cut=null;
function show(c){const x=pv.getContext('2d');pv.width=c.width;pv.height=c.height;x.clearRect(0,0,pv.width,pv.height);x.drawImage(c,0,0)}
fi.onchange=async()=>{const f=fi.files[0];fi.value='';if(!f)return;try{const im=await loadImg(URL.createObjectURL(f));orig=toCanvas(im,900);cut=null;show(orig);work.classList.remove('hide');nm.value=f.name.replace(/\.[^.]+$/,'').slice(0,30);st.textContent='เลือกวิธีตัดพื้นหลัง';}catch(e){st.innerHTML=`<span class="bad">${e.message}</span>`}};
const dup=c=>{const o=document.createElement('canvas');o.width=c.width;o.height=c.height;o.getContext('2d').drawImage(c,0,0);return o};
function quick(){if(!orig)return;try{cut=trim(keyOut(dup(orig),+tol.value));show(cut);st.innerHTML='<span class="ok">✓ ตัดแล้ว ดูขอบ ถ้าไม่สวยเลื่อนแถบแล้วกดใหม่ หรือลองแบบ AI</span>'}catch(e){st.innerHTML=`<span class="bad">${e.message}</span>`}}
bQuick.onclick=quick;tol.onchange=()=>{if(cut)quick()};
bNone.onclick=()=>{if(!orig)return;try{cut=trim(dup(orig))}catch(e){cut=dup(orig)}show(cut);st.textContent='ใช้รูปเดิม'};
bAI.onclick=async()=>{if(!orig)return;bAI.disabled=true;try{cut=trim(await aiCut(orig,m=>st.textContent=m));show(cut);st.innerHTML='<span class="ok">✓ ตัดแบบ AI แล้ว</span>'}catch(e){st.innerHTML='<span class="bad">ตัดแบบ AI ไม่สำเร็จ ('+(e.message||e)+') ใช้แบบเร็วแทน</span>'}finally{bAI.disabled=false}};
bSave.onclick=async()=>{const c=cut||orig;if(!c)return;const sm=shrink(c,700);const o={id:'ch'+Date.now().toString(36),name:nm.value.trim()||'ตัวละคร',src:sm.toDataURL('image/png'),t:Date.now()};
 try{await put(o);work.classList.add('hide');orig=cut=null;st.innerHTML='<span class="ok">✓ เก็บเข้าคลังแล้ว</span>';render()}catch(e){st.innerHTML='<span class="bad">เก็บไม่ได้: '+e.message+'</span>'}};
/* ใส่ตัวละครจากคลังเข้าคลิป */
function useIn(item,cid){const r=App.r;if(!r){st.innerHTML='<span class="bad">สร้างร่างคลิปก่อน แล้วค่อยใส่ตัวละคร</span>';return}
 r.images=r.images||{};const iid='lib_'+item.id;r.images[iid]=item.src;r.cast=r.cast||{};
 let id=cid;if(id==='new'){let n=1;while(r.cast['C'+n])n++;id='C'+n}
 const old=r.cast[id]||{};r.cast[id]={...old,name:item.name,kind:'photo',img:iid};
 if(cid==='new'){r.cast[id].keys=[item.name];const s0=r.scenes[0];if(s0){s0.chars=s0.chars||[];s0.chars.push({id,x:.75,pose:'idle',face:'neutral',flip:true})}}
 $('#rcp').value=JSON.stringify(r,null,1);bgCache.clear();retime();buildEditor();st.innerHTML=`<span class="ok">✓ ${item.name} เป็นตัวละคร ${id} แล้ว</span>`}
async function render(){const L=await all().catch(()=>[]);grid.innerHTML='';if(!L.length){grid.append(el('div',{className:'mu',textContent:'ยังไม่มีตัวละครในคลัง'}));return}
 L.forEach(it=>{const b=el('div',{className:'li'});const im=el('img',{src:it.src,alt:it.name});
  const s=el('select',{});const ids=Object.keys((App.r&&App.r.cast)||{});s.append(el('option',{value:'',textContent:'ใส่ในคลิปเป็น...'}));ids.forEach(id=>s.append(el('option',{value:id,textContent:'แทน '+(((App.r.cast[id]||{}).name)||id)})));s.append(el('option',{value:'new',textContent:'+ ตัวละครใหม่'}));
  s.onchange=()=>{if(s.value)useIn(it,s.value);s.value=''};
  const x=el('button',{className:'lx',type:'button',textContent:'✕'});x.onclick=async()=>{if(confirm('ลบ '+it.name+' ออกจากคลัง?')){await del(it.id);render()}};
  b.append(im,el('div',{className:'ln',textContent:it.name}),s,x);grid.append(b)})}
/* ปุ่มสำรองคลังไป Drive / เปิดคืน */
const bk=el('button',{className:'b',type:'button',textContent:'สำรองคลังไป Drive'}),rf=el('input',{type:'file',accept:'.txt,.json,text/plain,application/json'});rf.style.display='none';const rl=el('label',{className:'b'},'เปิดคลังที่สำรองไว้',rf);
bk.onclick=async()=>{const L=await all();if(!L.length)return st.textContent='คลังว่าง';const f=new File([JSON.stringify({nklChars:1,items:L})],'คลังตัวละคร-นครลิง.txt',{type:'text/plain'});
 try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:f.name});return}}catch(e){if(e.name==='AbortError')return}const a=el('a',{href:URL.createObjectURL(f),download:f.name});document.body.append(a);a.click();a.remove()};
rf.onchange=async()=>{const f=rf.files[0];rf.value='';if(!f)return;try{const j=JSON.parse(await f.text());if(!j.items)throw 0;for(const it of j.items)await put(it);render();st.innerHTML=`<span class="ok">✓ เปิดคืน ${j.items.length} ตัว</span>`}catch(e){st.innerHTML='<span class="bad">ไฟล์นี้ไม่ใช่คลังตัวละคร</span>'}};
card.append(el('div',{className:'row'},bk,rl));
/* อัปเดตรายการ "ใส่เป็น" เมื่อคลิปเปลี่ยน */
const _be=buildEditor;buildEditor=function(){_be.apply(this,arguments);render()};window.buildEditor=buildEditor;
/* ในแผงตัวละคร: เมื่อเป็น "รูปจากคลัง" ให้มีปุ่มปรับความสูง */
const css=document.createElement('style');css.textContent='.lw{margin-top:10px}.lpv{width:100%;max-height:320px;object-fit:contain;background:repeating-conic-gradient(#222 0 25%,#333 0 50%) 0 0/20px 20px;border-radius:10px}.lgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}.li{position:relative;background:#111318;border:1px solid #2a2d38;border-radius:10px;padding:6px;text-align:center}.li img{width:100%;height:90px;object-fit:contain}.ln{font-size:12px;margin:2px 0 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.li select{width:100%;font-size:12px}.lx{position:absolute;top:2px;right:2px;border:0;background:#0009;color:#fff;border-radius:50%;width:24px;height:24px}.hide{display:none}';document.head.append(css);
/* กด "ขอแบบอื่น"/สร้างร่างใหม่: ตัวละครจากรูปที่ใส่ไว้ยังอยู่ */
const _ar=autoRecipe;autoRecipe=function(o){const r=_ar(o),p=App.r;if(p&&p.cast){Object.entries(p.cast).forEach(([id,c])=>{if(c.kind==='photo'&&p.images&&p.images[c.img]){r.images=r.images||{};r.images[c.img]=p.images[c.img];if(r.cast[id])r.cast[id]={...r.cast[id],name:c.name,kind:'photo',img:c.img,keys:c.keys||r.cast[id].keys}}})}return r};window.autoRecipe=autoRecipe;
render();
window.NKL_LIB={all,put,del,render,useIn};
})();
