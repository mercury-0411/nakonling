"use strict";
/* ===== subfx.js : ซับสไตล์เล่าเรื่อง (โหลดหลังสุด) =====
   ฟอนต์กันเอง (Mitr / Itim) + กรอบ ไม่ทางการ — ตอนเล่าเรื่องใช้กรอบ, จังหวะตื่นเต้นยังเด้งแบบเดิม
   ค่า: subs.style = 'auto' (ใช้กรอบดำมน) หรือ 'st_<look>' ; look: box cream outline hand pastel bubble */
(function(){
const lk=document.createElement('link');lk.rel='stylesheet';lk.href='https://fonts.googleapis.com/css2?family=Mitr:wght@500;600&family=Itim&display=swap';document.head.append(lk);
const LOOK={
 box:{f:'600 66px Mitr',bg:'rgba(14,14,20,.74)',fg:'#ffffff',r:28},
 cream:{f:'600 64px Mitr',bg:'#fff4dc',fg:'#2a1a10',r:18,bd:'#2a1a10',rot:-.025,sh:1},
 outline:{f:'600 72px Mitr',fg:'#ffffff',st:'#2b1640',sw:16,sh:1},
 hand:{f:'400 78px Itim',fg:'#ffe14d',st:'#111111',sw:14},
 pastel:{f:'600 64px Mitr',bg:'#ffd6e0',fg:'#5a1a2a',r:44},
 bubble:{f:'600 62px Mitr',bg:'#ffffff',fg:'#1a1a1a',r:40,bd:'#1a1a1a',tail:1}};
const NAMES=[['st_box','เล่าเรื่อง: กรอบดำมน (แนะนำ)'],['st_cream','เล่าเรื่อง: กล่องครีมแบบคอมิก'],['st_outline','เล่าเรื่อง: ขอบม่วงเข้ม ไม่มีกล่อง'],['st_hand','เล่าเรื่อง: ลายมือเหลือง'],['st_pastel','เล่าเรื่อง: กล่องชมพูน่ารัก'],['st_bubble','เล่าเรื่อง: กล่องคำพูด']];
if(typeof SUB_LIST!=='undefined'){const i=SUB_LIST.findIndex(x=>x[0]==='auto');if(i>=0)SUB_LIST[i]=['auto','อัตโนมัติ: กรอบเล่าเรื่อง + เด้งตอนตื่นเต้น'];NAMES.forEach(n=>{if(!SUB_LIST.some(x=>x[0]===n[0]))SUB_LIST.splice(i+1,0,n)})}
function story(c,ph,t,L){const txt=ph.txt!=null?ph.txt:ph.ws.map(w=>w.w).join('');if(!txt.trim())return;
 const a=clamp((t-ph.s)/.2,0,1)*clamp((ph.e-t)/.15,0,1),k=eob(clamp((t-ph.s)/.28,0,1));
 c.save();c.globalAlpha=a;c.font=L.f;c.textBaseline='middle';c.textAlign='center';c.lineJoin='round';
 const lines=wrapLines(c,txt,L.bg?860:920).slice(0,2),lh=parseInt(L.f.split(' ')[1])*1.32,w=Math.max(...lines.map(l=>c.measureText(l).width)),H=lines.length*lh;
 c.translate(540,1330+(1-k)*18);if(L.rot)c.rotate(L.rot);const s=lerp(.9,1,k);c.scale(s,s);
 if(L.bg){const bw=w+76,bh=H+34;if(L.sh){c.fillStyle='rgba(0,0,0,.35)';rr(c,-bw/2+9,-bh/2+10,bw,bh,L.r);c.fill()}
  rr(c,-bw/2,-bh/2,bw,bh,L.r);c.fillStyle=L.bg;c.fill();if(L.bd){c.lineWidth=5;c.strokeStyle=L.bd;c.stroke()}
  if(L.tail){c.beginPath();c.moveTo(-bw/2+70,-bh/2+2);c.lineTo(-bw/2+50,-bh/2-40);c.lineTo(-bw/2+120,-bh/2+2);c.closePath();c.fillStyle=L.bg;c.fill();c.stroke();c.fillRect(-bw/2+68,-bh/2+1,56,7)}}
 lines.forEach((l,i)=>{const y=-H/2+lh/2+i*lh;if(L.sh&&!L.bg){c.fillStyle='rgba(0,0,0,.45)';c.fillText(l,5,y+6)}if(L.st){c.lineWidth=L.sw;c.strokeStyle=L.st;c.strokeText(l,0,y)}c.fillStyle=L.fg;c.fillText(l,0,y)});
 c.restore()}
function hotOf(tl,t,ph){if(ph.hot===true)return true;if(ph.hot===false)return false;const sc=tl.scenes.find(x=>t>=x.start&&t<x.end)||{};
 return sc.motion==='high'||['zoom_punch','crash_zoom','shake'].includes(sc.shot)||sc.tr==='flash'||/[!！]/.test(ph.ws.map(w=>w.w).join(''))}
const _ds=drawSubs;
drawSubs=function(c,tl,t,style){let look=null;if(style==='auto')look='box';else if(style&&style.startsWith('st_'))look=style.slice(3);
 if(!look||!LOOK[look])return _ds(c,tl,t,style);
 const ph=tl.phrases.find(p=>t>=p.s&&t<p.e);if(!ph)return;
 if(hotOf(tl,t,ph))return _ds(c,tl,t,'auto');
 story(c,ph,t,LOOK[look])};
window.drawSubs=drawSubs;
/* export: รอฟอนต์โหลดก่อน */
let fp=null;const _pf=window.prepFrame;window.prepFrame=async function(t){if(!fp)fp=Promise.all(['600 66px Mitr','400 78px Itim'].map(f=>document.fonts.load(f,'ทดสอบ').catch(()=>{})));await fp;if(_pf)return _pf(t)};
window.NKL_SUBFX={LOOK,story};
})();
