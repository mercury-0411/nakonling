const C='nakonling-v19';
const SHELL=['./','index.html','kit.js','ui.js','studio.js','extra.js','depth.js','templates.js','voice.js','charlib.js','video.js','n3d.js','aichar.js','subfx.js','manifest.json','icon8-192.png','icon8-512.png','icon8-mask-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
/* ไฟล์ของแอป: ลองเน็ตก่อน แต่ถ้าเน็ตช้าเกิน 3 วินาที ใช้ของที่เก็บไว้ทันที (กันค้างหน้าโลโก้) */
function netFirst(req){return new Promise(res=>{let done=false;const fin=r=>{if(!done&&r){done=true;res(r)}};
 const t=setTimeout(()=>caches.match(req,{ignoreSearch:true}).then(fin),3000);
 fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp))}clearTimeout(t);fin(r)})
  .catch(()=>caches.match(req,{ignoreSearch:true}).then(m=>{clearTimeout(t);if(!done){done=true;res(m||Response.error())}}))})}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
 if(u.origin===location.origin){e.respondWith(netFirst(e.request));return}
 if(/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/.test(u.host)){e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r})))}});
