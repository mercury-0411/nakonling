"use strict";
/* ===== ร่างอัตโนมัติรุ่นใหม่ + หน้าแก้ฉากแบบมีตัวเลือกครบ (โหลดหลัง kit.js) ===== */
const clone=o=>JSON.parse(JSON.stringify(o));
const POS={1:[.5],2:[.3,.72],3:[.2,.5,.8],4:[.14,.38,.62,.86]};
const SHOT_POOL={def:['medium','close','low','two_shot','high','dolly_in','ots','zoom_slow','handheld','eyes','follow','tilt_up','close','orbit','medium','dutch'],
 horror:['close','dutch','handheld','eyes','low','dolly_in','ots','zoom_slow','tilt_up','shake','medium','high'],
 chibi:['medium','close','two_shot','zoom_slow','low','high','medium','dolly_in','eyes'],
 cute:['medium','close','two_shot','zoom_slow','low','high','medium','dolly_in','eyes'],
 bright:['medium','close','two_shot','zoom_slow','dolly_in','medium','eyes','pan'],
 history:['medium','dolly_out','low','close','pan','high','tilt_up','two_shot','zoom_slow','extreme_wide']};
const TR_POOL={def:['cut','cut','fade','zoom','wipe','slide'],horror:['cut','glitch','blink','flash','fade','shake_cut'],chibi:['iris','slide','push_up','spin','cut','zoom'],cute:['iris','slide','push_up','spin','cut','zoom'],bright:['slide','push_up','zoom','cut','iris'],history:['fade','wipe','fade','cut','zoom'],sepia:['fade','wipe','fade','cut'],noir:['fade','cut','blink','wipe'],pixel:['cut','iris','slide','wipe'],neon:['glitch','zoom','slide','flash','cut'],paper:['slide','push_up','wipe','cut']};
const PRON_BOTH=['ทั้งสอง','ทั้งคู่','พวกมัน','พวกเขา','ทั้งทอมและ','ต่างก็'];
const PRON_ONE=['มัน','เขา','เธอ','ตัวเอง'];

function whoFor(text,cast,ids,narr,last){
 const hit=ids.filter(id=>(cast[id].keys||[]).some(k=>text.includes(k)));
 const nonN=hit.filter(id=>id!==narr);
 if(nonN.length)return nonN.slice(0,3);
 if(hit.length)return hit;
 if(PRON_BOTH.some(k=>text.includes(k))&&ids.length>1){if(last.length>1)return last;const u=[...new Set([narr,...last])];return(u.length>1?u:ids).slice(0,3)}
 if(PRON_ONE.some(k=>text.includes(k))&&last.length&&last[0]!==narr)return last.slice(0,1);
 return[narr]}

autoRecipe=function(o){
 const R=rng(o.seed*7919+13),texts=splitScenes(o.script);if(!texts.length)throw new Error('ยังไม่มีบท');
 const style=o.style||'cinematic',cast=clone(CASTS[o.cast]||CASTS.m1),ids=Object.keys(cast);
 const narr=ids.find(id=>cast[id].narrator)||ids[0];
 const shots=SHOT_POOL[style]||SHOT_POOL.def,trs=TR_POOL[style]||TR_POOL.def;
 const rot=BG_ROT2[style]||BG_ROT2.cinematic;let rotI=Math.floor(R()*rot.length),bg=rot[rotI],bgAge=0,last=[narr],lastShot='',lastPunch=-5,lastProp='';
 const scenes=texts.map((text,i)=>{
  let nb=null;for(const[b,ks]of BG_KEYS2)if(has(text,ks)){nb=b;break}
  if(!nb)for(const[b,ks]of BG_KEYS)if(has(text,ks)){nb=b;break}
  if((style==='cute'||style==='chibi'||style==='bright')&&['dark_fog','cemetery','abandoned'].includes(nb))nb=null;
  if(nb==='railway'&&/คืน|มืด/.test(text))nb='railway_night';
  let bgChanged=false;if(nb&&nb!==bg){bg=nb;bgAge=0;bgChanged=true}else if(!nb&&bgAge>=3&&R()<.55){rotI=(rotI+1)%rot.length;bg=rot[rotI];bgAge=0;bgChanged=true}
  bgAge++;
  let emo=null;for(const[e,ks]of EMO2)if(hasE(text,ks)){emo=e;break}
  if(!emo)for(const[e,ks]of EMO)if(hasE(text,ks)){emo=e;break}
  const who=whoFor(text,cast,ids,narr,last);if(who.length&&who[0]!==narr)last=who;
  const nOnly=who.length===1&&who[0]===narr;
  let shot;do{shot=shots[Math.floor(R()*shots.length)]}while(shot===lastShot&&shots.length>1);
  if(i===0)shot=R()<.5?'dolly_in':'wide';
  if(bgChanged&&i>0&&R()<.4)shot=R()<.5?'extreme_wide':'dolly_out';
  if(who.length>1&&['eyes','close','ots'].includes(shot))shot='two_shot';
  let punchAt;const pk=has(text,PUNCH);if(pk&&i>0&&i-lastPunch>2){shot='zoom_punch';punchAt=pk;lastPunch=i}
  else if(emo==='think'&&/(ไหม|มั้ย|\?|หรือเปล่า|ยังไง|อย่างไร)\s*$/.test(text))shot='zoom_slow';
  if(emo==='shock'&&R()<.5)shot='crash_zoom';
  lastShot=shot;
  const sc={text,bg,shot};if(punchAt)sc.punchAt=punchAt;
  const pose=emo&&emo!=='talk'?emo:(nOnly?'talk':'idle'),face=FACE_OF[emo]||({cry:'cry',fear:'scared',laugh:'laugh',facepalm:'sad',sleep:'sleepy',eat:'happy'}[emo])||'neutral';
  const sit=/นั่ง/.test(text);
  const P=POS[Math.min(who.length,4)];
  sc.chars=who.map((id,k)=>{const ch={id,x:P[k],pose:k===0?pose:(PRON_BOTH.some(w=>text.includes(w))?pose:'idle'),face:k===0||PRON_BOTH.some(w=>text.includes(w))?face:'neutral',flip:P[k]>.55};if(sit)ch.pose=/เศร้า|นิ่ง|หมดหวัง/.test(text)?'sit_sad':'sit';if(ch.pose==='walk')ch.to=clamp(ch.x+(ch.flip?-.12:.12),.12,.88);return ch});
  sc.focus=who[0];sc.talk=who.includes(narr)?narr:'';
  if(sc.talk&&sc.chars.find(c=>c.id===narr).pose==='idle')sc.chars.find(c=>c.id===narr).pose='talk';
  /* พร็อพ */
  let pr=null;for(const[p,ks]of PROP_KEYS)if(has(text,ks)){pr={type:p,at:has(text,ks)};break}
  if(pr&&pr.type!==lastProp){lastProp=pr.type;const f=sc.chars[0];
   if(['give','hold'].includes(f.pose)&&!['train','car','bus','plane','boat','house_p','bed','table','bench','door','tree_p'].includes(pr.type)){f.hold=pr.type}
   else if(pr.type==='train'){sc.props=[{type:'train',x:.5,y:-430,s:.32,at:pr.at,back:true}];if(/^rail/.test(bg)&&last[0]!==narr){sc.chars=last.map((id,k)=>({id,x:POS[last.length][k],pose:'sit_sad',face:'cry',flip:POS[last.length][k]>.55}));sc.focus=last[0];sc.talk='';sc.shot='two_shot'}}
   else{const fl=['heart_p','broken_heart','question','exclaim','bulb','star_p','plane'].includes(pr.type);const px=f.x>.5?.2:.8;sc.props=[{type:pr.type,x:who.length>2?.5:px,s:fl?.9:.85,at:pr.at,float:fl}]}}
  else if(!pr)lastProp='';
  /* เอฟเฟกต์ */
  for(const[f,ks]of FX_KEYS)if(has(text,ks)){sc.fx=f;break}
  if(['shock','angry','run','fear','jump','dance'].includes(emo))sc.motion='high';
  sc.tr=i===0?'fade':emo==='shock'?'flash':bgChanged?trs[Math.floor(R()*trs.length)]:(R()<.65?'cut':trs[Math.floor(R()*trs.length)]);
  const num=findNumber(text),cs=[];if(i===0&&o.title)cs.push(num?{type:'title',text:o.title,until:num.at}:{type:'title',text:o.title});
  if(num)cs.push({type:'bignumber',value:num.value,label:'',at:num.at});
  if(!num&&bgChanged&&i>0&&nb&&R()<.5){const lab=(BG_LIST.find(b=>b[0]===bg)||[])[1];if(lab)cs.push({type:'location',text:lab})}
  if(/อันตราย|คำเตือน|ห้าม/.test(text)&&!cs.length)cs.push({type:'warning',text:text.length<24?text:'ระวัง!'});
  if(cs.length===1)sc.card=cs[0];else if(cs.length)sc.cards=cs;
  return sc});
 const lastT=texts[texts.length-1],q=/(ไหม|มั้ย|\?|หรือเปล่า|ยังไง|อย่างไร|อะไร)\s*[?？]*$/.test(lastT);
 if(q){const ls=scenes[scenes.length-1];if(!ls.card&&!ls.cards)ls.card={type:'question',text:''}}
 return{v:1,title:o.title||texts[0].slice(0,40),style,character_type:'monkey',motion:'normal',fx:FX_DEF[style]||'none',subs:{on:true,style:'auto'},
  hud:{on:true,text:'นครลิง',sub:o.ep||''},cast,scenes,
  end:{badge:'จบ',headline:q?lastT:(o.title||'คุณคิดยังไง?'),cta:'คอมเมนต์บอกหน่อย 👇',hold:3},auto:{seed:o.seed,cast:o.cast}}};
window.autoRecipe=autoRecipe;

/* ===== ช่องเลือกตอนสร้างร่าง ===== */
function fillSel(s,list,val){s.innerHTML='';list.forEach(([v,l])=>s.append(el('option',{value:v,textContent:l})));if(val)s.value=val}
fillSel($('#gStyle'),STYLE_LIST,'cinematic');fillSel($('#gCast'),CAST_LIST,'m1');fillSel($('#subStyle'),SUB_LIST,'red_pill');
$('#gStyle').onchange=()=>{const v=$('#gStyle').value,m={chibi:'chibi_m',horror:'horror',history:'history',sepia:'history'}[v];if(m&&$('#gCast').dataset.touched!=='1')$('#gCast').value=m};
$('#gCast').onchange=()=>{$('#gCast').dataset.touched='1'};

genDraft=function(newSeed){
 let raw=$('#gScript').value.trim();if(!raw)return $('#rcpSt').innerHTML='<span class="bad">วางบทก่อน</span>';
 const ex=extractScript(raw),script=ex.script.trim();if(!script)return $('#rcpSt').innerHTML='<span class="bad">หาบทพากย์ในข้อความไม่เจอ</span>';
 if(!$('#gTitle').value.trim()&&ex.title)$('#gTitle').value=ex.title;
 const prev=App.r&&App.r.auto;const seed=newSeed?((prev&&prev.seed)||1)+1:1;
 try{const r=autoRecipe({script,title:$('#gTitle').value.trim(),ep:$('#gEp').value.trim(),cast:$('#gCast').value,style:$('#gStyle').value,seed});
  const keep=App.align;App.id=null;loadRecipe(r);if(keep){App.align=keep;retime()}
  $('#rcpSt').innerHTML=`<span class="ok">✓ สร้างร่างแล้ว ${r.scenes.length} ฉาก${newSeed?' (แบบที่ '+seed+')':''}</span>`+(ex.cut?' <span class="mu">ใช้เฉพาะส่วน "บทพากย์" ('+script.split('\n').length+' บรรทัด)</span>':'')+' <span class="mu">ต่อไปใส่เสียงพากย์</span>'}
 catch(e){$('#rcpSt').innerHTML=`<span class="bad">${e.message}</span>`}};
$('#gen').onclick=()=>genDraft(false);$('#regen').onclick=()=>genDraft(true);

/* ===== หน้าแก้ฉาก ===== */
function shrinkImg(f){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const k=Math.min(1,1280/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(im.src);ok(c.toDataURL('image/jpeg',.85))};im.onerror=no;im.src=URL.createObjectURL(f)})}
const nameOf=(r,id)=>(r.cast&&r.cast[id]&&r.cast[id].name)||id;
function colorIn(val,on){const i=el('input',{type:'color',value:/^#[0-9a-f]{6}$/i.test(val||'')?val:'#888888',className:'clr'});i.oninput=()=>on(i.value);return i}
function btn(txt,fn){const b=el('button',{className:'b',type:'button',textContent:txt});b.onclick=e=>{e.preventDefault();fn()};return b}
function rerender(){$('#rcp').value=JSON.stringify(App.r,null,1);bgCache.clear();retime()}

function castPanel(r){
 const box=el('details',{className:'sc',open:false});box.append(el('summary',{},el('b',{textContent:'ภาพรวมคลิป'}),el('span',{textContent:'สไตล์ เอฟเฟกต์ ตัวละคร'})));
 const g=el('div',{className:'eg'});
 g.append(fld('สไตล์ภาพทั้งคลิป',sel(STYLE_LIST,r.style||'cinematic',v=>{r.style=v;rerender()})));
 g.append(fld('เอฟเฟกต์ทั้งคลิป',sel(FX_LIST,r.fx||'none',v=>{r.fx=v;rerender()})));
 g.append(fld('การขยับทั้งคลิป',sel([['calm','นิ่ง สุขุม'],['normal','ปกติ'],['high','ขยับเยอะ']],r.motion||'normal',v=>{r.motion=v;rerender()})));
 const hud=r.hud||(r.hud={on:true,text:'นครลิง'});const hi=el('input',{className:'in',value:hud.text||'',placeholder:'ข้อความมุมบน'});hi.onchange=()=>{hud.text=hi.value;rerender()};
 g.append(fld('ป้ายมุมบน (HUD)',hi));const hs=el('input',{className:'in',value:hud.sub||'',placeholder:'EP.1'});hs.onchange=()=>{hud.sub=hs.value;rerender()};g.append(fld('ป้ายมุมขวา',hs));
 const e=r.end||(r.end={});const eh=el('input',{className:'in',value:e.headline||'',placeholder:'หัวข้อตอนจบ'});eh.onchange=()=>{e.headline=eh.value;rerender()};g.append(fld('หัวข้อตอนจบ',eh,1));
 const ec=el('input',{className:'in',value:e.cta||'',placeholder:'คอมเมนต์บอกหน่อย 👇'});ec.onchange=()=>{e.cta=ec.value;rerender()};g.append(fld('ข้อความชวนคอมเมนต์',ec,1));
 box.append(g);
 /* ตัวละคร */
 const cast=r.cast||(r.cast={});
 Object.keys(cast).forEach(id=>{const ch=cast[id];const cg=el('div',{className:'eg'});
  cg.append(el('div',{className:'full',innerHTML:`<b>ตัวละคร ${id}</b>`}));
  const ni=el('input',{className:'in',value:ch.name||id});ni.onchange=()=>{ch.name=ni.value;rerender();buildEditor()};cg.append(fld('ชื่อ',ni));
  cg.append(fld('เป็นอะไร',sel(SPECIES_LIST,ch.kind||'monkey',v=>{ch.kind=v;if(v!=='human'&&v!=='ghost'&&!ch.outfit)ch.outfit='casual';rerender();buildEditorKeep(-1)})));
  cg.append(fld('ชุด',sel(OUTFIT_LIST,ch.outfit||'casual',v=>{applyOutfit(ch,v);rerender()})));
  if(ch.kind==='human'){cg.append(fld('ทรงผม',sel(HAIR_LIST,ch.hairStyle||'short',v=>{ch.hairStyle=v;rerender()})));cg.append(fld('สีผม',colorIn(ch.hair||'#1d1a1a',v=>{ch.hair=v;rerender()})));cg.append(fld('สีผิว',colorIn(ch.skin||'#e0ac80',v=>{ch.skin=v;rerender()})))}
  else cg.append(fld('สีขน/ตัว',colorIn(ch.fur||(SPECIES[ch.kind]||SPECIES.monkey).fur,v=>{ch.fur=v;rerender()})));
  cg.append(fld('สีเสื้อ',colorIn(ch.shirt||'#3a4660',v=>{ch.shirt=v;rerender()})));
  cg.append(fld('สีกางเกง/กระโปรง',colorIn(ch.pants||'#23262f',v=>{ch.pants=v;rerender()})));
  cg.append(fld('ขนาด',sel([['.7','เล็ก (เด็ก)'],['.85','เล็กลงนิด'],['1','ปกติ'],['1.15','ใหญ่']],String(ch.s||1),v=>{ch.s=+v;rerender()})));
  cg.append(fld('ผู้เล่าเรื่อง',sel([['0','ไม่ใช่'],['1','ใช่ (ปากขยับตามเสียง)']],ch.narrator?'1':'0',v=>{Object.values(cast).forEach(x=>delete x.narrator);if(v==='1')ch.narrator=true;rerender()})));
  const accBox=el('div',{className:'full accs'});ACC_LIST.forEach(([a,l])=>{const on=(ch.acc||[]).includes(a);const b=el('button',{type:'button',className:'chip'+(on?' on':''),textContent:l});b.onclick=e=>{e.preventDefault();ch.acc=ch.acc||[];const i=ch.acc.indexOf(a);if(i>=0)ch.acc.splice(i,1);else ch.acc.push(a);b.classList.toggle('on');rerender()};accBox.append(b)});
  cg.append(fld('ของประกอบตัว (กดเลือกได้หลายอย่าง)',accBox,1));
  const ki=el('input',{className:'in',value:(ch.keys||[]).join(','),placeholder:'เช่น ทอม,แมว'});ki.onchange=()=>{ch.keys=ki.value.split(',').map(s=>s.trim()).filter(Boolean)};cg.append(fld('คำในบทที่หมายถึงตัวนี้ (ใช้ตอนกด "ขอแบบอื่น")',ki,1));
  if(Object.keys(cast).length>1)cg.append(btn('ลบตัวละครนี้',()=>{delete cast[id];r.scenes.forEach(s=>{s.chars=(s.chars||[]).filter(c=>c.id!==id)});rerender();buildEditorKeep(-1)}));
  box.append(cg)});
 box.append(btn('+ เพิ่มตัวละคร',()=>{let n=1;while(cast['C'+n])n++;cast['C'+n]={name:'ตัวละคร '+n,kind:'monkey',outfit:'casual',shirt:'#3a6ea5',pants:'#2b2f3a'};rerender();buildEditorKeep(-1)}));
 return box}

buildEditor=function(){
 const box=$('#edList');box.innerHTML='';const r=App.r;if(!r){$('#edCard').classList.add('hide');return}
 $('#edCard').classList.remove('hide');const ids=Object.keys(r.cast||{C1:{}});
 box.append(castPanel(r));
 r.scenes.forEach((sc,i)=>{
  const chars=sc.chars||(sc.chars=[]);const fid=sc.focus||(chars[0]&&chars[0].id)||ids[0];const fc=chars.find(c=>c.id===fid)||chars[0]||{};
  const d=el('details',{className:'sc'});const sum=el('summary',{},el('b',{textContent:'ฉาก '+(i+1)}),el('span',{textContent:sc.text||''}));
  sum.append(btn('▶ ดู',()=>seekScene(i,true)));d.append(sum);
  const g=el('div',{className:'eg'});const ch=fn=>v=>{fn(v);edited(i)};
  const ta=el('textarea',{value:sc.text||''});ta.onchange=()=>{sc.text=ta.value.trim();sum.children[1].textContent=sc.text;edited(i)};
  g.append(fld('บทพากย์ (ต้องตรงเสียง)',ta,1));
  g.append(fld('ฉากหลัง',sel(BG_LIST,sc.bg||'plain',ch(v=>sc.bg=v))));
  g.append(fld('มุมกล้อง',sel(SHOT_LIST,sc.shot||'wide',ch(v=>sc.shot=v))));
  const fi=el('input',{type:'file',accept:'image/*'});fi.onchange=async()=>{const f=fi.files[0];if(!f)return;const src=await shrinkImg(f);r.images=r.images||{};const id='img'+Date.now().toString(36);r.images[id]=src;sc.img=id;edited(i);buildEditorKeep(i)};
  const ib=el('label',{className:'b'},sc.img?'เปลี่ยนรูป':'ใส่รูปของคุณเป็นฉากนี้',fi);fi.style.display='none';
  g.append(fld('รูปภาพ (แทนฉากหลัง ซูมช้าอัตโนมัติ)',ib));
  if(sc.img)g.append(btn('เอารูปออก',()=>{delete sc.img;edited(i);buildEditorKeep(i)}));
  g.append(fld('ฉากหน้าเบลอ (เพิ่มมิติ)',sel([['','อัตโนมัติ'],['off','ปิด']],sc.fg===false?'off':'',ch(v=>{if(v==='off')sc.fg=false;else delete sc.fg}))));
  /* ตัวละครในฉาก */
  const cb=el('div',{className:'full accs'});ids.forEach(id=>{const on=chars.some(c=>c.id===id);const b=el('button',{type:'button',className:'chip'+(on?' on':''),textContent:nameOf(r,id)});b.onclick=e=>{e.preventDefault();const k=chars.findIndex(c=>c.id===id);if(k>=0)chars.splice(k,1);else chars.push({id,pose:'idle',face:'neutral'});const P=POS[Math.min(chars.length,4)]||[.5];chars.forEach((c,j)=>{c.x=P[j];c.flip=P[j]>.55;delete c.to});if(!chars.some(c=>c.id===sc.focus))sc.focus=chars[0]&&chars[0].id;edited(i);buildEditorKeep(i)};cb.append(b)});
  g.append(fld('ใครอยู่ในฉาก (กดเลือกได้หลายตัว)',cb,1));
  if(chars.length){
   g.append(fld('ตัวหลักของฉาก',sel(chars.map(c=>[c.id,nameOf(r,c.id)]),fid,ch(v=>{sc.focus=v;buildEditorKeep(i)}))));
   g.append(fld('ใครขยับปากตามเสียง',sel([['','ไม่มี (คนเล่าอยู่นอกจอ)'],...chars.map(c=>[c.id,nameOf(r,c.id)])],sc.talk||'',ch(v=>sc.talk=v))));
   chars.forEach(c=>{const nm=nameOf(r,c.id);
    g.append(fld('ท่า: '+nm,sel(POSE_LIST,c.pose||'idle',ch(v=>{c.pose=v;if(v==='walk'||v==='run'){if(c.to===undefined)c.to=clamp((c.x??.5)+(c.flip?-.15:.15),.1,.9)}else delete c.to}))));
    g.append(fld('สีหน้า: '+nm,sel(FACE_LIST,c.face||'neutral',ch(v=>c.face=v))));
    g.append(fld('ไอคอนอารมณ์: '+nm,sel(EMOTE_LIST,c.emote||'none',ch(v=>{if(v==='none')delete c.emote;else c.emote=v}))));
    g.append(fld('ตำแหน่ง: '+nm,sel([['.15','ซ้ายสุด'],['.3','ซ้าย'],['.5','กลาง'],['.7','ขวา'],['.85','ขวาสุด']],String(c.x??.5),ch(v=>{c.x=+v;c.flip=+v>.55;delete c.to}))));
    g.append(fld('หันหน้า: '+nm,sel([['0','หันขวา'],['1','หันซ้าย']],c.flip?'1':'0',ch(v=>c.flip=v==='1'))));
    if(['give','hold'].includes(c.pose))g.append(fld('ของในมือ: '+nm,sel([['','ไม่มี'],...PROP_LIST],c.hold||'',ch(v=>{if(v)c.hold=v;else delete c.hold}))))})}
  /* พร็อพ */
  const pr=(sc.props&&sc.props[0])||null;
  g.append(fld('สิ่งของในฉาก',sel([['none','ไม่มี'],...PROP_LIST],pr?pr.type:'none',ch(v=>{if(v==='none')delete sc.props;else{const p=pr||{x:.8,s:.85};p.type=v;delete p.at;sc.props=[p]}buildEditorKeep(i)}))));
  if(pr)g.append(fld('ตำแหน่งสิ่งของ',sel([['.2|0','ซ้าย พื้น'],['.5|0','กลาง พื้น'],['.8|0','ขวา พื้น'],['.5|f','ลอยกลาง'],['.8|f','ลอยขวา'],['.5|b','ด้านหลังตัวละคร']],`${pr.x??.5}|${pr.float?'f':pr.back?'b':'0'}`,ch(v=>{const[x,m]=v.split('|');pr.x=+x;pr.float=m==='f';pr.back=m==='b'}))));
  if(pr)g.append(fld('ขนาดสิ่งของ',sel([['.5','เล็ก'],['.85','กลาง'],['1.2','ใหญ่'],['1.7','ใหญ่มาก']],String(pr.s||.85),ch(v=>pr.s=+v))));
  g.append(fld('เอฟเฟกต์',sel(FX_LIST,sc.fx||'none',ch(v=>{if(v==='none')delete sc.fx;else sc.fx=v}))));
  g.append(fld('การขยับ',sel([['','ตามทั้งคลิป'],['calm','นิ่ง'],['high','ขยับเยอะ']],sc.motion||'',ch(v=>{if(v)sc.motion=v;else delete sc.motion}))));
  g.append(fld('เปลี่ยนเข้าฉากแบบ',sel(TR_LIST,sc.tr||(i?'cut':'fade'),ch(v=>sc.tr=v))));
  /* การ์ด */
  const cd=sceneCard(sc);const ctype=cd?(cd.type||'text'):'none';
  const cval=c=>!c?'':c.type==='bignumber'?String(c.value??''):c.type==='list'||c.type==='timeline'?(c.items||[]).map(x=>typeof x==='object'?(x.when?x.when+' ':'')+(x.text||''):x).join(' | '):c.type==='compare'?[c.left&&c.left.title,c.right&&c.right.title,c.left&&c.left.value,c.right&&c.right.value].map(x=>x||'').join(' | '):(c.text||c.title||'');
  const cin=el('input',{className:'in',value:cval(cd),placeholder:'ข้อความบนการ์ด'});
  const setText=(c,v)=>{if(c.type==='bignumber')c.value=v;else if(c.type==='list')c.items=v.split('|').map(s=>s.trim()).filter(Boolean);else if(c.type==='timeline')c.items=v.split('|').map(s=>{s=s.trim();const m=s.match(/^(\S+)\s+(.*)$/);return m?{when:m[1],text:m[2]}:{text:s}}).filter(x=>x.text);else if(c.type==='compare'){const p=v.split('|').map(s=>s.trim());c.left={title:p[0]||'',value:p[2]||''};c.right={title:p[1]||'',value:p[3]||''}}else c.text=v};
  cin.onchange=()=>{const c=sceneCard(sc);if(!c)return;setText(c,cin.value);edited(i)};
  g.append(fld('การ์ด',sel(CARD_LIST,ctype,ch(v=>{const old=sceneCard(sc);if(v==='none')return setSceneCard(sc,null);const c={type:v};if(old&&old.at)c.at=old.at;setText(c,cin.value||'');setSceneCard(sc,c);buildEditorKeep(i)}))));
  const hint={list:'คั่นแต่ละข้อด้วย |',timeline:'เช่น 2499 ออกฉาย | 2500 ดังทั่วโลก',compare:'ซ้าย | ขวา | ค่าซ้าย | ค่าขวา',stamp:'เช่น จริง / เท็จ / ปิดคดี',location:'เช่น กรุงเทพฯ 2499'}[ctype];
  g.append(fld('ข้อความการ์ด'+(hint?' ('+hint+')':''),cin,1));
  d.append(g);box.append(d)});
};
buildEditorKeep=function(i){buildEditor();if(i<0){const d=$('#edList').children[0];if(d)d.open=true;return}const d=$('#edList').children[i+1];if(d)d.open=true};
/* seekScene/edited ยังใช้ index ฉากเดิม แต่ลำดับใน DOM เลื่อนไป 1 (มีแผงภาพรวมอยู่บนสุด) */
(function(){const st=document.createElement('style');st.textContent='.accs{display:flex;flex-wrap:wrap;gap:6px}.chip{border:1px solid #3a3f55;background:#1a1d2a;color:#cfd3e6;border-radius:16px;padding:6px 12px;font:inherit;font-size:14px}.chip.on{background:#e3262f;border-color:#e3262f;color:#fff}.clr{width:100%;height:40px;border:0;background:none;padding:0}';document.head.append(st)})();
window.extractScript=extractScript;
if(App.r)buildEditor();
