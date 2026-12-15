"use strict";
/* ===== video.js: แทรกคลิปวิดีโอ =====
   1) คลิปในฉาก: แทนฉากหลังของฉากนั้น เล่นยาวเท่าฉาก (sc.vid, sc.vidFrom, sc.vidVol, sc.vidFit)
   2) คลิปปิดท้าย: เล่นหลังเสียงพากย์จบ ก่อนการ์ดจบ ยาวตามที่ตั้ง (r.tail={vid,from,len,vol})
   ไฟล์วิดีโอไม่เก็บใน recipe (จะหนัก) เก็บใน VID ระหว่างใช้งาน และแนบไปในไฟล์ "บันทึกคลิปไป Drive" */
(function(){
const VID={};window.NKL_VID=VID;let exporting=false;
let actx=null;const AC=()=>actx||(actx=new (window.AudioContext||window.webkitAudioContext)());
async function addVideo(blob,name,id){
 id=id||'v'+Date.now().toString(36);const url=URL.createObjectURL(blob);const el=document.createElement('video');
 el.muted=true;el.playsInline=true;el.preload='auto';el.src=url;
 el.style.cssText='position:fixed;left:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1';document.body.append(el);
 await new Promise((ok,no)=>{el.onloadeddata=ok;el.onerror=()=>no(new Error('เปิดไฟล์วิดีโอนี้ไม่ได้ (ลองไฟล์ MP4)'));setTimeout(ok,15000)});
 let audio=null;try{audio=await AC().decodeAudioData(await blob.arrayBuffer())}catch(e){audio=null}
 VID[id]={id,name:name||'คลิป',blob,url,el,dur:el.duration||0,audio,w:el.videoWidth,h:el.videoHeight};
 el.onseeked=()=>{if(!playing&&!exporting)try{draw()}catch(_){}};
 return VID[id]}

/* ---------- เวลา: ต่อคลิปปิดท้ายหลังพากย์ ---------- */
const _build=buildTL;
buildTL=function(r,times,audioDur){const tl=_build(r,times,audioDur);const T=r.tail;
 if(T&&VID[T.vid]){const len=Math.max(.5,Math.min(T.len||VID[T.vid].dur-(T.from||0),VID[T.vid].dur-(T.from||0)));tl.tailStart=tl.endStart;tl.tailLen=len;tl.endStart+=len;tl.dur+=len}
 return tl};
window.buildTL=buildTL;

/* ---------- หาว่าเวลา t ต้องโชว์คลิปไหน ตรงวินาทีไหน ---------- */
function activeAt(tl,t){if(!tl)return null;
 if(tl.tailStart!=null&&t>=tl.tailStart&&t<tl.tailStart+tl.tailLen){const T=tl.r.tail;return{v:VID[T.vid],at:(T.from||0)+(t-tl.tailStart),fit:T.fit||'contain',tail:true}}
 if(t>=tl.endStart)return null;let sc=null;for(const s of tl.scenes)if(t>=s.start)sc=s;
 if(sc&&sc.vid&&VID[sc.vid]){const v=VID[sc.vid];return{v,at:Math.min(v.dur-.04,(sc.vidFrom||0)+(t-sc.start)),fit:sc.vidFit||(v.w>v.h?'contain':'cover'),sc}}return null}
function syncEl(a){const el=a.v.el,tgt=Math.max(0,Math.min(a.at,a.v.dur-.04));
 if(exporting)return;
 if(playing){if(el.paused)el.play().catch(()=>{});if(Math.abs(el.currentTime-tgt)>.3)el.currentTime=tgt}
 else{if(!el.paused)el.pause();if(Math.abs(el.currentTime-tgt)>.04)el.currentTime=tgt}}
function pauseOthers(keep){Object.values(VID).forEach(v=>{if(v!==keep&&!v.el.paused)v.el.pause()})}
function drawVid(c,a,lt){const el=a.v.el;if(el.readyState<2)return false;const vw=el.videoWidth,vh=el.videoHeight;if(!vw)return false;
 const cover=a.fit==='cover',k=cover?Math.max(W/vw,H/vh):Math.min(W/vw,H/vh);const z=cover?1+.05*clamp(lt/6,0,1):1;const w=vw*k*z,h=vh*k*z;
 if(!cover){/* พื้นหลังเบลอจากคลิปเดียวกัน แบบคลิปแนวตั้งทั่วไป */const kb=Math.max(W/vw,H/vh)*1.1;c.save();c.filter='blur(28px) brightness(.55)';c.drawImage(el,(W-vw*kb)/2,(H-vh*kb)/2,vw*kb,vh*kb);c.restore()}
 c.drawImage(el,(W-w)/2,(H-h)/2,w,h);return true}

/* ---------- วาด ---------- */
const _render=renderAtTime;
renderAtTime=function(c,t,scale){const tl=App.tl;const a=activeAt(tl,t);pauseOthers(a&&a.v);
 if(!a)return _render(c,t,scale);syncEl(a);
 if(a.tail){c.setTransform(scale,0,0,scale,0,0);c.fillStyle='#000';c.fillRect(0,0,W,H);drawVid(c,a,t-tl.tailStart);
  const k=clamp((t-tl.tailStart)/.4,0,1);if(k<1){c.fillStyle=`rgba(0,0,0,${1-k})`;c.fillRect(0,0,W,H)}
  try{drawHUD(c,tl.r,t,tl.S)}catch(_){}return}
 /* คลิปในฉาก: ให้แอปวาดทุกอย่างตามปกติ (ซับ การ์ด HUD) แต่แทนฉากหลังด้วยวิดีโอ */
 const sc=a.sc;const bak={img:sc.img,chars:sc.chars,props:sc.props,fg:sc.fg,shot:sc.shot};
 vcA=a;sc.img='__vid';sc.fg=false;sc.shot='wide';if(sc.vidHide!==false){sc.chars=[];sc.props=[]}
 try{_render(c,t,scale)}finally{Object.assign(sc,bak);if(bak.img===undefined)delete sc.img;if(bak.fg===undefined)delete sc.fg}};
window.renderAtTime=renderAtTime;
/* แอปวาด "รูปฉาก" ผ่าน imgFor → ส่งผืนผ้าใบที่มีเฟรมวิดีโอปัจจุบันให้แทน */
const vc=document.createElement('canvas');let vcA=null;
const _imgFor=imgFor;
imgFor=function(id){if(id!=='__vid')return _imgFor(id);const a=vcA;if(!a)return null;const el=a.v.el;if(el.readyState<2||!el.videoWidth)return null;
 if(a.fit==='contain'){vc.width=540;vc.height=960;const x=vc.getContext('2d');x.setTransform(.5,0,0,.5,0,0);x.fillStyle='#000';x.fillRect(0,0,W,H);drawVid(x,a,0)}
 else{const k=Math.min(1,1280/Math.max(el.videoWidth,el.videoHeight));vc.width=Math.round(el.videoWidth*k);vc.height=Math.round(el.videoHeight*k);vc.getContext('2d').drawImage(el,0,0,vc.width,vc.height)}
 vc.complete=true;vc.naturalWidth=vc.width;vc.naturalHeight=vc.height;return vc};
window.imgFor=imgFor;

/* ---------- export: รอให้วิดีโอเลื่อนไปเฟรมที่ต้องการก่อนวาดแต่ละเฟรม ---------- */
window.prepFrame=async function(t){const a=activeAt(App.tl,t);if(!a)return;const el=a.v.el,tgt=Math.max(0,Math.min(a.at,a.v.dur-.04));
 if(!el.paused)el.pause();if(Math.abs(el.currentTime-tgt)<.001&&el.readyState>=2)return;
 await new Promise(ok=>{let done=false;const fin=()=>{if(!done){done=true;el.removeEventListener('seeked',fin);ok()}};el.addEventListener('seeked',fin);el.currentTime=tgt;setTimeout(fin,1500)})};
const _exp=exportMp4;exportMp4=async function(){exporting=true;try{return await _exp()}finally{exporting=false}};window.exportMp4=exportMp4;$('#exp').onclick=exportMp4;

/* ---------- เสียงของคลิป ---------- */
function vidAudioEvents(tl){const ev=[];if(!tl)return ev;
 tl.scenes.forEach(s=>{if(s.vid&&VID[s.vid]&&VID[s.vid].audio&&(s.vidVol??.6)>0)ev.push({buf:VID[s.vid].audio,at:s.start,from:s.vidFrom||0,len:Math.max(0,Math.min(s.end,tl.endStart)-s.start),vol:s.vidVol??.6})});
 const T=tl.r.tail;if(tl.tailStart!=null&&VID[T.vid]&&VID[T.vid].audio&&(T.vol??1)>0)ev.push({buf:VID[T.vid].audio,at:tl.tailStart,from:T.from||0,len:tl.tailLen,vol:T.vol??1});
 return ev.filter(e=>e.len>.05)}
const _mix=finalMix;
finalMix=async function(){const base=await _mix();const ev=vidAudioEvents(App.tl);if(!ev.length)return base;
 const SRt=base?base.sampleRate:48000,dur=App.tl.dur;const x=new OfflineAudioContext(2,Math.ceil(dur*SRt),SRt);
 const comp=x.createDynamicsCompressor();comp.threshold.value=-3;comp.ratio.value=20;comp.attack.value=.003;comp.release.value=.15;comp.connect(x.destination);
 if(base){const s=x.createBufferSource();s.buffer=base;s.connect(comp);s.start(0)}
 ev.forEach(e=>{const s=x.createBufferSource(),g=x.createGain();s.buffer=e.buf;g.gain.value=e.vol;s.connect(g);g.connect(comp);s.start(e.at,e.from,e.len)});
 return await x.startRendering()};
window.finalMix=finalMix;
let vSrc=[];
const _play=play;play=async function(){await _play();if(!playing||!ac)return;const ev=vidAudioEvents(App.tl);const tn=now();
 ev.forEach(e=>{const end=e.at+e.len;if(tn>=end)return;const off=Math.max(0,tn-e.at);const s=ac.createBufferSource(),g=ac.createGain();s.buffer=e.buf;g.gain.value=e.vol;s.connect(g);g.connect(ac.destination);
  s.start(ac.currentTime+Math.max(0,e.at-tn),e.from+off,e.len-off);vSrc.push(s)})};
const _stop=stop;stop=function(){vSrc.forEach(s=>{try{s.stop()}catch(_){}});vSrc=[];Object.values(VID).forEach(v=>v.el.pause());return _stop.apply(this,arguments)};

/* ---------- บันทึก/เปิดคลิปผ่าน Drive: แนบวิดีโอไปด้วย ---------- */
const _b64=buf=>{const u=new Uint8Array(buf);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
function usedIds(){const r=App.r||{},ids=new Set();(r.scenes||[]).forEach(s=>{if(s.vid)ids.add(s.vid)});if(r.tail&&r.tail.vid)ids.add(r.tail.vid);return[...ids].filter(i=>VID[i])}
const _sv=saveLib;saveLib=async function(){const ids=usedIds();if(!ids.length)return _sv();
 /* ห่อ JSON.stringify ชั่วคราว เพื่อเติมวิดีโอเข้าไปในไฟล์ที่บันทึก */
 const vids={};for(const id of ids){vids[id]={name:VID[id].name,type:VID[id].blob.type||'video/mp4',data:_b64(await VID[id].blob.arrayBuffer())}}
 const js=JSON.stringify;JSON.stringify=function(o,...a){if(o&&o.app==='nakonling'&&o.recipe){o={...o,videos:vids}}return js.call(JSON,o,...a)};
 try{return await _sv()}finally{JSON.stringify=js}};
window.saveLib=saveLib;$('#save').onclick=saveLib;
const _op=openPack;openPack=async function(txt){const o=JSON.parse(txt);
 if(o.videos){for(const[id,v]of Object.entries(o.videos)){const bin=atob(v.data),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);try{await addVideo(new Blob([u],{type:v.type}),v.name,id)}catch(e){}}}
 return _op(txt)};window.openPack=openPack;

/* ---------- หน้าตา: การ์ดคลิปวิดีโอ ---------- */
const card=el('div',{className:'card',id:'vidCard'});card.innerHTML='<h3>🎞️ แทรกคลิปวิดีโอ</h3><div class="mu">ใส่คลิปเป็นฉากปิดท้าย (เล่นหลังพากย์จบ ก่อนการ์ดจบ) หรือแทนภาพในฉากใดก็ได้ ตัดช่วงที่ต้องการได้ ไฟล์คลิปไม่เก็บในเครื่อง</div>';
const fi=el('input',{type:'file',accept:'video/*'});fi.style.display='none';const pick=el('label',{className:'b p'},'เลือกไฟล์วิดีโอ',fi);
const st=el('div',{className:'st'}),body=el('div',{});card.append(pick,st,body);
const lib=document.getElementById('libCard');(lib||$('#aud').closest('.card')).after(card);
const fmt=s=>{s=Math.max(0,s);return Math.floor(s/60)+':'+(s%60).toFixed(1).padStart(4,'0')};
function numIn(val,min,max,step,on){const i=el('input',{type:'number',className:'in',value:String(val),min,max,step});i.style.width='90px';i.onchange=()=>{let v=+i.value;if(isNaN(v))v=min;v=clamp(v,min,max);i.value=String(v);on(v)};return i}
function fieldV(t,n){const d=el('label',{className:'vf'});d.append(el('span',{textContent:t}),n);return d}
function changed(){if(!App.r)return;$('#rcp').value=JSON.stringify(App.r,null,1);retime();renderUI()}
function renderUI(){body.innerHTML='';const r=App.r;const vs=Object.values(VID);
 if(!vs.length){return}
 vs.forEach(v=>{const box=el('div',{className:'vrow'});
  const th=el('video',{src:v.url,muted:true,playsInline:true,controls:true,preload:'metadata'});th.className='vth';
  box.append(el('div',{className:'vn',textContent:`${v.name} · ${fmt(v.dur)}${v.audio?'':' · ไม่มีเสียง'}`}),th);
  if(!r){box.append(el('div',{className:'mu',textContent:'สร้างร่างคลิปก่อน แล้วค่อยเลือกว่าจะใส่ตรงไหน'}));body.append(box);return}
  /* ใช้เป็นคลิปปิดท้าย */
  const isTail=r.tail&&r.tail.vid===v.id;
  const tb=el('button',{className:'b'+(isTail?' p':''),type:'button',textContent:isTail?'✓ เป็นคลิปปิดท้ายแล้ว (กดเพื่อเอาออก)':'ใช้เป็นคลิปปิดท้าย'});
  tb.onclick=()=>{if(isTail)delete r.tail;else r.tail={vid:v.id,from:0,len:Math.min(v.dur,20),vol:1,fit:'contain'};changed();if(!isTail)seekTail()};
  box.append(tb);
  if(isTail){const T=r.tail;const g=el('div',{className:'vg'});
   g.append(fieldV('เริ่มที่วินาทีของคลิป',numIn(T.from||0,0,Math.max(0,v.dur-.5),.1,x=>{T.from=x;T.len=Math.min(T.len,v.dur-x);changed()})));
   g.append(fieldV('ยาวกี่วินาที',numIn(+(T.len||0).toFixed(1),.5,Math.max(.5,v.dur-(T.from||0)),.1,x=>{T.len=x;changed()})));
   const vol=el('select',{});[['0','ปิดเสียงคลิป'],['.5','เสียงคลิปเบา'],['1','เสียงคลิปเต็ม']].forEach(([a,b])=>vol.append(el('option',{value:a,textContent:b})));vol.value=String(T.vol??1);vol.onchange=()=>{T.vol=+vol.value;changed()};g.append(fieldV('เสียง',vol));
   const fit=el('select',{});[['contain','เห็นเต็มภาพ (ขอบเบลอ)'],['cover','เต็มจอ (ตัดข้าง)']].forEach(([a,b])=>fit.append(el('option',{value:a,textContent:b})));fit.value=T.fit||'contain';fit.onchange=()=>{T.fit=fit.value;changed()};g.append(fieldV('ขนาดภาพ',fit));
   const cut=el('button',{className:'b',type:'button',textContent:'ใช้จุดที่หยุดดูในคลิปเป็นจุดเริ่ม'});cut.onclick=()=>{T.from=+th.currentTime.toFixed(1);T.len=Math.min(T.len,v.dur-T.from);changed()};
   box.append(g,cut,btnS('▶ ดูช่วงปิดท้าย',seekTail))}
  /* ใส่ในฉาก */
  const s=el('select',{});s.append(el('option',{value:'',textContent:'แทนภาพในฉาก...'}));(r.scenes||[]).forEach((sc,i)=>s.append(el('option',{value:i,textContent:`ฉาก ${i+1}${sc.vid===v.id?' ✓':''} ${String(sc.text||'').slice(0,24)}`})));
  s.onchange=()=>{if(s.value==='')return;const sc=r.scenes[+s.value];if(sc.vid===v.id){delete sc.vid;delete sc.vidFrom;delete sc.vidVol;delete sc.vidFit}else{sc.vid=v.id;sc.vidFrom=0;sc.vidVol=.6;sc.vidFit=v.w>v.h?'contain':'cover'}changed();if(sc.vid)seekScene(+s.value,true)};
  box.append(fieldV('ใส่ในฉาก (ภาพคลิปแทนฉากหลัง ซับยังขึ้น เสียงคลิปเบาลงใต้เสียงพากย์)',s));
  (r.scenes||[]).forEach((sc,i)=>{if(sc.vid!==v.id)return;const g=el('div',{className:'vg'});g.append(el('div',{className:'full',innerHTML:`<b>ฉาก ${i+1}</b>`}));
   g.append(fieldV('เริ่มที่วินาทีของคลิป',numIn(sc.vidFrom||0,0,Math.max(0,v.dur-.5),.1,x=>{sc.vidFrom=x;changed()})));
   const vol=el('select',{});[['0','ปิด'],['.3','เบามาก'],['.6','เบา'],['1','เต็ม']].forEach(([a,b])=>vol.append(el('option',{value:a,textContent:b})));vol.value=String(sc.vidVol??.6);vol.onchange=()=>{sc.vidVol=+vol.value;changed()};g.append(fieldV('เสียงคลิป',vol));
   const fit=el('select',{});[['cover','เต็มจอ (ตัดข้าง)'],['contain','เห็นเต็มภาพ (ขอบเบลอ)']].forEach(([a,b])=>fit.append(el('option',{value:a,textContent:b})));fit.value=sc.vidFit||(v.w>v.h?'contain':'cover');fit.onchange=()=>{sc.vidFit=fit.value;changed()};g.append(fieldV('ขนาดภาพ',fit));
   const hide=el('select',{});[['1','ซ่อนตัวละครการ์ตูน'],['0','ให้ตัวละครยืนหน้าคลิป']].forEach(([a,b])=>hide.append(el('option',{value:a,textContent:b})));hide.value=sc.vidHide===false?'0':'1';hide.onchange=()=>{if(hide.value==='0')sc.vidHide=false;else delete sc.vidHide;changed()};g.append(fieldV('ตัวละคร',hide));
   box.append(g)});
  const rm=el('button',{className:'b',type:'button',textContent:'เอาคลิปนี้ออก'});rm.onclick=()=>{if(r.tail&&r.tail.vid===v.id)delete r.tail;(r.scenes||[]).forEach(sc=>{if(sc.vid===v.id){delete sc.vid;delete sc.vidFrom;delete sc.vidVol;delete sc.vidFit}});URL.revokeObjectURL(v.url);v.el.remove();delete VID[v.id];changed()};
  box.append(rm);body.append(box)})}
function btnS(t,f){const b=el('button',{className:'b',type:'button',textContent:t});b.onclick=e=>{e.preventDefault();f()};return b}
function seekTail(){const tl=App.tl;if(!tl||tl.tailStart==null)return;stop();tOff=tl.tailStart;$('#seek').value=Math.round(tOff*100);draw()}
fi.onchange=async()=>{const f=fi.files[0];fi.value='';if(!f)return;st.textContent='กำลังเปิดคลิป...';
 try{if(f.size>300e6)throw new Error('ไฟล์ใหญ่เกิน 300MB ตัดให้สั้นลงก่อน');const v=await addVideo(f,f.name.replace(/\.[^.]+$/,'').slice(0,30));
  st.innerHTML=`<span class="ok">✓ เปิดคลิปแล้ว ${fmt(v.dur)}${v.audio?'':' (ไม่มีเสียงหรืออ่านเสียงไม่ได้)'}</span>`;
  if(App.r&&!App.r.tail){App.r.tail={vid:v.id,from:0,len:Math.min(v.dur,20),vol:1,fit:'contain'};st.innerHTML+=' <span class="mu">ตั้งเป็นคลิปปิดท้ายให้แล้ว เปลี่ยนได้ด้านล่าง</span>';$('#rcp').value=JSON.stringify(App.r,null,1);retime();seekTail()}
  renderUI()}catch(e){st.innerHTML=`<span class="bad">${e.message}</span>`}};
const _be=buildEditor;buildEditor=function(){_be.apply(this,arguments);renderUI()};window.buildEditor=buildEditor;
const css=document.createElement('style');css.textContent='.vrow{margin-top:10px;padding:10px;border:1px solid #2a2d38;border-radius:12px;background:#0d0e12}.vth{width:100%;max-height:220px;border-radius:8px;background:#000;margin:6px 0}.vn{font-weight:700}.vrow .b{margin:4px 4px 4px 0}';document.head.append(css);
window.NKL_VIDEO={addVideo,activeAt,renderUI};
})();
