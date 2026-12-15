"use strict";
/* ===== templates.js: เทมเพลตคลิปสำเร็จรูป (ตามแนวคลิปเก่าของช่อง) =====
   เลือกเทมเพลต → ตั้งสไตล์/ตัวละครให้ → ตอนกด "สร้างร่างอัตโนมัติ" ใส่เพลง ซับ เอฟเฟกต์ ป้าย การ์ดจบ ตามแนวนั้น */
(function(){
const T=[
 {id:'',name:'ไม่ใช้เทมเพลต (ตั้งเอง)'},
 {id:'satire',name:'🏛️ เสียดสีสังคม/การเมือง',desc:'แบบ "ถ้าประเทศไทยมีนายกเป็น AI" มืดแบบหนัง ลิงเล่า + คนใส่สูท',style:'cinematic',cast:'mh',mood:'tense',fx:'dust',sub:'auto',hud:'นครลิง',cta:'คุณคิดว่าจะเกิดขึ้นจริงไหม คอมเมนต์บอกหน่อย 👇',badge:'จบ',shots:['low','hero_low','side','truck','close','ots']},
 {id:'scifi',name:'🌌 ดาร์กไซไฟ อนาคต',desc:'แบบ "5 ปีสุดท้าย โลกที่คนรวยไม่มีวันตาย" นีออน มืด ลึกลับ',style:'neon',cast:'mh',mood:'dark',fx:'glitch',sub:'auto',hud:'นครลิง',cta:'ถ้าเป็นคุณ จะเลือกอะไร? 👇',badge:'ตอนต่อไป',shots:['truck','dolly_in','side','dutch','push_in','extreme_wide']},
 {id:'history',name:'📜 ประวัติศาสตร์',desc:'แบบคลิป จอมพล ป. แสงอุ่น ไทม์ไลน์ ลิงเล่า + บุคคลในอดีต',style:'history',cast:'history',mood:'epic',fx:'dust',sub:'auto',hud:'นครลิง | ประวัติศาสตร์',cta:'อยากรู้เรื่องไหนต่อ คอมเมนต์บอกได้ 👇',badge:'จบ',shots:['dolly_out','truck','hero_low','pan','side','medium']},
 {id:'pixel_history',name:'👾 ประวัติศาสตร์ 8-bit',desc:'เรื่องเก่าเล่าแบบพิกเซลเกม',style:'pixel',cast:'history',mood:'retro',fx:'none',sub:'auto',hud:'นครลิง',cta:'ชอบแบบนี้กดติดตามไว้ 👇',badge:'จบ',shots:['wide','truck','medium','side']},
 {id:'ifborn',name:'🦟 ถ้าคุณเกิดเป็น...',desc:'แบบช่อง Real Lens สว่าง สนุก ความรู้ วิทยาศาสตร์',style:'bright',cast:'m1',mood:'comedy',fx:'none',sub:'auto',hud:'ถ้าคุณเกิดเป็น...',cta:'อยากให้ทำตัวอะไรต่อ? 👇',badge:'จบ',shots:['medium','close','push_in','hero_low','truck']},
 {id:'chibi',name:'🎒 ชิบิพิกเซล นักเรียน',desc:'ลิงน้อยหัวโต คาดผ้าแดง เรื่องโรงเรียน ชีวิตวัยรุ่น',style:'chibi',cast:'chibi_m',mood:'happy',fx:'sparkle',sub:'auto',hud:'นครลิง',cta:'ใครเคยเป็นแบบนี้บ้าง 👇',badge:'จบ',shots:['medium','two_shot','close','arc','hero_low']},
 {id:'horror',name:'👻 เรื่องหลอน',desc:'สยองขวัญ ไฟกะพริบ มุมเอียง',style:'horror',cast:'horror',mood:'horror',fx:'flicker',sub:'auto',hud:'นครลิง | เรื่องหลอน',cta:'เคยเจอแบบนี้ไหม เล่าให้ฟังหน่อย 👇',badge:'จบ',shots:['dutch','push_in','close','eyes','truck','handheld']},
 {id:'cartoon',name:'🐱 เล่าเรื่องการ์ตูน/หนัง',desc:'เล่าเรื่องการ์ตูนดัง ตัวละครสัตว์ อารมณ์ซึ้ง',style:'cute',cast:'catmouse',mood:'sad',fx:'none',sub:'auto',hud:'นครลิง',cta:'ดูแล้วรู้สึกยังไง คอมเมนต์บอกหน่อย 👇',badge:'จบ',shots:['medium','side','two_shot','push_in','arc']},
 {id:'mystery',name:'🔍 คดีปริศนา/ข้อเท็จจริง',desc:'ฟิล์มนัวร์ ขาวดำ สืบสวน',style:'noir',cast:'m1',mood:'mystery',fx:'fog',sub:'auto',hud:'นครลิง | ปริศนา',cta:'คุณคิดว่าความจริงคืออะไร? 👇',badge:'ตอนต่อไป',shots:['truck','push_in','low','side','ots','dolly_out']},
 {id:'chill',name:'☕ เล่าเรื่องสบาย ๆ',desc:'กระดาษวาดมือ อบอุ่น ฟังเพลิน',style:'paper',cast:'m1',mood:'chill',fx:'none',sub:'white',hud:'นครลิง',cta:'ชอบเรื่องแบบนี้ไหม 👇',badge:'จบ',shots:['medium','truck','side','wide']}
];
const ok=(list,v)=>list.some(x=>x[0]===v);
const box=$('#autoBox');
const row=el('div',{className:'tplRow'});const s=el('select',{id:'gTpl'});T.forEach(t=>s.append(el('option',{value:t.id,textContent:t.name})));
const info=el('div',{className:'mu tplInfo'});
row.append(el('span',{className:'tplLab',textContent:'เทมเพลต'}),s);box.prepend(row,info);
let cur=null;try{const v=localStorage.getItem('nkl_tpl');if(v!==null&&T.some(t=>t.id===v)){s.value=v}}catch(e){}
function apply(){cur=T.find(t=>t.id===s.value)||null;try{localStorage.setItem('nkl_tpl',s.value)}catch(e){}
 if(!cur||!cur.id){cur=null;info.textContent='';return}
 info.textContent=cur.desc+' — เพลง ซับ เอฟเฟกต์ การ์ดจบ ตั้งให้ตอนสร้างร่าง แก้ทีหลังได้';
 if(ok(STYLE_LIST,cur.style))$('#gStyle').value=cur.style;
 if(ok(CAST_LIST,cur.cast)){$('#gCast').value=cur.cast;$('#gCast').dataset.touched='1'}}
s.onchange=apply;apply();
const _auto=autoRecipe;
autoRecipe=function(o){const r=_auto(o);if(!cur)return r;
 r.mix={...(r.mix||{}),mood:cur.mood||'auto'};
 if(cur.fx&&ok(FX_LIST,cur.fx))r.fx=cur.fx;
 if(cur.sub&&ok(SUB_LIST,cur.sub))r.subs={on:true,style:cur.sub};
 r.hud={on:true,text:cur.hud||'นครลิง',sub:o.ep||''};
 r.end={...(r.end||{}),badge:cur.badge||'จบ',cta:cur.cta||r.end.cta};
 r.template=cur.id;
 /* แทรกมุมกล้องประจำแนว (ไม่แตะฉากแรก ฉากซูมกระแทก และฉากที่มีหลายตัวกับมุมใกล้) */
 if(cur.shots&&cur.shots.length){const R=rng((o.seed||1)*523+cur.id.length);
  r.scenes.forEach((sc,i)=>{if(i===0||['zoom_punch','crash_zoom','zoom_slow'].includes(sc.shot))return;if(R()<.4){let sh=cur.shots[Math.floor(R()*cur.shots.length)];const n=(sc.chars||[]).length;if(n>1&&['eyes','close'].includes(sh))sh='two_shot';if(n<2&&sh==='two_shot')sh='medium';const prev=r.scenes[i-1].shot;if(sh!==prev){sc.shot=sh;if(['side','truck','arc'].includes(sh))(sc.chars||[]).forEach(c=>c.turn=true)}}})}
 return r};
window.autoRecipe=autoRecipe;
const css=document.createElement('style');css.textContent='.tplRow{display:flex;gap:8px;align-items:center;margin-bottom:6px}.tplRow select{flex:1}.tplLab{font-weight:700;color:#ff6b72}.tplInfo{margin-bottom:8px}';document.head.append(css);
window.NKL_TEMPLATES=T;
})();
