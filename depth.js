"use strict";
/* ===== depth.js: ภาพมีมิติ + มุมกล้องหลากหลาย (โหลดหลัง extra.js) =====
   - กล้องมีชีวิต: ทุกช็อตที่นิ่งจะเลื่อน/ดันเข้าเบา ๆ (ทิศสุ่มตามฉาก) ให้เห็น parallax
   - มุมใหม่: side (มุมข้าง), truck (กล้องเลื่อนข้าง), hero_low (มุมเงยต่ำ), arc (โค้งรอบ), push_in (ดันเข้าช้า)
   - ร่างอัตโนมัติ: จัดลำดับระยะช็อต (ไกล/กลาง/ใกล้ ไม่ซ้ำติดกัน), แทรกมุมเอียง/มุมข้างทุก 2–3 ฉาก,
     วางตัวละครตามกฎสามส่วน หันเข้ากลางจอ, สองตัวยืนคนละระยะลึก */
(function(){
Object.assign(SHOTS,{side:[1.55,-430],truck:[1.35,-420],hero_low:[1.4,-250],arc:[1.45,-430],push_in:[1.15,-450]});
const NEW_SHOTS=[['side','มุมข้าง (เห็นด้านข้าง)'],['truck','กล้องเลื่อนข้าง (มีมิติ)'],['hero_low','มุมเงยต่ำมาก (ดูยิ่งใหญ่)'],['arc','กล้องโค้งรอบตัว'],['push_in','ดันกล้องเข้าช้า ๆ']];
NEW_SHOTS.forEach(s=>{if(!SHOT_LIST.some(x=>x[0]===s[0]))SHOT_LIST.push(s)});
const STILL=['wide','extreme_wide','medium','close','eyes','low','high','two_shot','ots','top_down','dutch','pov'];
const dirOf=sc=>(((sc.i||0)*7+3)%4<2)?1:-1;
const _cam0=camFor;
camFor=function(sc,lt,dur,tl,t){
 const k=clamp(lt/Math.max(.5,dur),0,1),e=eio(k),d=dirOf(sc),ns=sc.shot;
 let cam;
 if(ns==='side'||ns==='truck'||ns==='hero_low'||ns==='arc'||ns==='push_in'){
  const base=_cam0({...sc,shot:'medium'},lt,dur,tl,t);cam={...base};
  if(ns==='side'){cam.z=1.55;cam.fx=base.fx+d*lerp(150,60,e);cam.shot='follow'}
  if(ns==='truck'){cam.z=1.35;cam.fx=base.fx+d*lerp(-240,240,e);cam.shot='pan'}
  if(ns==='hero_low'){const b2=_cam0({...sc,shot:'low'},lt,dur,tl,t);cam={...b2,z:lerp(1.3,1.5,e),fy:b2.fy+120,shot:'low'}}
  if(ns==='arc'){cam.z=lerp(1.35,1.6,e);cam.fx=base.fx+Math.cos(k*Math.PI)*d*200;cam.rot=Math.sin(k*Math.PI)*.035*d;cam.shot='orbit'}
  if(ns==='push_in'){cam.z=lerp(1.15,1.55,e);cam.fx=base.fx+d*30*e;cam.shot='dolly_in'}
 }else{
  cam=_cam0(sc,lt,dur,tl,t);
  if(STILL.includes(cam.shot)&&!(tl.r.motion==='calm'&&sc.motion!=='high')){
   const amp=cam.shot==='eyes'?14:cam.shot==='close'?28:45;cam.fx+=d*lerp(-amp,amp,e)/Math.max(1,cam.z*.7);
   cam.fy+=Math.sin(t*.6+(sc.i||0))*6;if(!['close','medium','eyes'].includes(cam.shot))cam.z*=1+.045*e}}
 cam.fx=clamp(cam.fx,-BGX+540/cam.z,W+BGX-540/cam.z);cam.fy=clamp(cam.fy,-BGY+960/cam.z,H+BGY-960/cam.z);
 return cam};
window.camFor=camFor;

/* ===== จัดฉากใหม่หลังร่างอัตโนมัติ ===== */
const CAT={extreme_wide:'W',wide:'W',dolly_out:'W',pan:'W',tilt_up:'W',top_down:'W',
 medium:'M',two_shot:'M',low:'M',high:'M',side:'M',truck:'M',hero_low:'M',arc:'M',follow:'M',orbit:'M',handheld:'M',whip:'M',tilt_down:'M',shake:'M',
 close:'C',eyes:'C',ots:'C',dolly_in:'C',push_in:'C',dutch:'C',zoom_slow:'C'};
const ANGLE=new Set(['side','truck','hero_low','arc','low','high','ots','dutch','orbit','top_down']);
const POOLS={W:['wide','dolly_out','extreme_wide','truck'],M:['medium','side','truck','low','high','arc','hero_low','two_shot'],C:['close','push_in','ots','eyes','dolly_in','dutch']};
const FIXED=new Set(['zoom_punch','crash_zoom','zoom_slow','extreme_wide','dolly_out']);
const CALM=new Set(['cute','chibi','bright','paper']);
function restage(r,seed){
 const R=rng((seed||1)*104729+11),sc=r.scenes;let lastCat='',sinceAngle=0,side=R()<.5?1:-1;const recent=[];
 sc.forEach((s,i)=>{
  /* ตัดการ์ดตัวเลขที่ไม่มีความหมาย เช่น "ทั้งสองตัว" → 2 ตัว */
  const junk=c=>c&&c.type==='bignumber'&&/^\s*[1-3]\s*(ตัว|คน|อย่าง|ครั้ง)\s*$/.test(String(c.value||''));
  if(junk(s.card))delete s.card;if(s.cards){s.cards=s.cards.filter(c=>!junk(c));if(!s.cards.length)delete s.cards;else if(s.cards.length===1){s.card=s.cards[0];delete s.cards}}
  const n=(s.chars||[]).length;
  if(i>0&&!FIXED.has(s.shot)){
   const want=[...'WMC'].filter(c=>c!==lastCat);let cat=want[Math.floor(R()*want.length)];
   if(n>1&&cat==='C'&&R()<.5)cat='M';
   let pool=POOLS[cat].filter(x=>!recent.includes(x));
   if(CALM.has(r.style))pool=pool.filter(x=>x!=='dutch');
   if(n>1)pool=pool.filter(x=>!['eyes','close'].includes(x));
   if(sinceAngle>=2){const ap=pool.filter(x=>ANGLE.has(x));if(ap.length)pool=ap}
   if(!pool.length)pool=POOLS[cat];
   s.shot=pool[Math.floor(R()*pool.length)]}
  if(s.shot==='two_shot'&&n<2)s.shot='medium';
  lastCat=CAT[s.shot]||'M';sinceAngle=ANGLE.has(s.shot)?0:sinceAngle+1;recent.push(s.shot);if(recent.length>3)recent.shift();
  /* ตำแหน่งตัวละคร */
  const ch=s.chars||[];
  if(n===1){const c=ch[0];side=-side;c.x=side>0?.62:.38;c.flip=c.x>.5;if(c.to!==undefined)c.to=clamp(c.x+(c.flip?-.14:.14),.12,.88)}
  if(n===2&&!['ots'].includes(s.shot)&&R()<.6){const f=R()<.5?0:1,b=1-f;ch[f].y=40;ch[f].s=1.06;ch[b].y=-70;ch[b].s=.9;ch[b].x=clamp(ch[b].x+(ch[b].x<.5?.08:-.08),.15,.85)}
  if(['side','truck','arc'].includes(s.shot))ch.forEach(c=>c.turn=true);
 });
 return r}
window.restage=restage;
const _auto=autoRecipe;
autoRecipe=function(o){return restage(_auto(o),o.seed)};
window.autoRecipe=autoRecipe;
})();
