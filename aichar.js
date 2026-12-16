"use strict";
/* ===== aichar.js : ห้องสร้างตัวละคร (โหลดหลัง n3d.js) =====
   1) AI พิมพ์สั่ง: Gemini สร้างรูป (key เดียวกับเสียงพากย์ nkl_gkey) → ตัดพื้นสีเขียว/ม่วงเอง → เก็บเข้าคลังตัวละคร (charlib)
   2) ประกอบเอง: ตัวละครวาดด้วยโค้ด เลือกชนิด/ชุด/ผม/สี/ของประกอบ ดูตัวอย่างขยับจริง เก็บเป็น "ตัวละครของฉัน"
   3) ท่า/สีหน้าเพิ่ม: ให้ AI วาดตัวเดิมหลายท่า (ปากอ้า กะพริบตา เศร้า โกรธ เดิน นั่ง ...) → คลิปสลับรูปตามท่าเอง
   recipe: r.images[img+'@'+ท่า] = รูปท่านั้น, cast[id].ph = {ท่า: สัดส่วนความสูง} — ใช้ได้ทั้ง 2D / 2.5D / 3D (3D = แผ่นตั้ง) */
(function(){
const KEY='nkl_gkey',lsGet=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const MODELS=[['gemini-3.1-flash-image','Nano Banana 2 (แนะนำ)'],['gemini-3.1-flash-lite-image','Nano Banana 2 Lite (เร็ว ถูกสุด)'],['gemini-2.5-flash-image','Nano Banana รุ่นแรก (สำรอง)'],['gemini-3-pro-image-preview','Nano Banana Pro (สวยสุด ช้า โควตาน้อย)']];
const STY=[
['cel','Cel shading การ์ตูนลงสีเป็นก้อน (แนะนำ)','cel-shaded toon style: flat color blocks with 2-3 hard-edged shading tones, soft warm rim light, clean hand-drawn dark outlines (thicker on the silhouette), polished animated-short look'],
['toon3d','การ์ตูน 3D นุ่ม ๆ แบบหนังแอนิเมชัน','stylized 3D cartoon render, rounded appealing shapes, soft studio lighting, feature-animation look'],
['chibi','ชิบิ หัวโต น่ารัก','chibi style, big head about 40% of total height, small body, cute, thick clean outlines, flat colors with soft shading'],
['chibi_pixel','ชิบิพิกเซล 8 บิท','chibi 8-bit pixel art sprite, big head, crisp square pixels, limited palette, no anti-aliasing'],
['pixel16','พิกเซล 16 บิท ละเอียด','detailed 16-bit pixel art sprite, crisp pixels'],
['flat','เวกเตอร์แบน เรียบ (แบบ Real Lens)','flat vector illustration, clean geometric shapes, minimal shading, thin dark outline'],
['anime','อนิเมะ','anime style, cel shading, clean lineart'],
['thai_comic','การ์ตูนไทยแบบขายหัวเราะ','Thai humor comic magazine style, bold ink lines, exaggerated expressive cartoon'],
['kawaii','คาวาอี้ สีพาสเทล','kawaii style, pastel colors, very rounded soft shapes'],
['watercolor','สีน้ำนิทาน','storybook watercolor illustration with fine ink outlines'],
['clay','ดินน้ำมัน เคลย์','claymation plasticine look, subtle fingerprint texture, soft light'],
['papercut','กระดาษตัดแปะ','paper cut-out collage style, layered paper pieces with subtle shadows'],
['doodle','ลายเส้นปากกาเมจิก','simple doodle drawing, thick marker lines, minimal flat color'],
['rubberhose','การ์ตูนยุค 1930 ขาวดำ','1930s rubber hose cartoon style, black and white, pie-cut eyes, bendy limbs, original character'],
['comic','คอมิกฝรั่ง หมึกหนา','western comic book style, bold inks, halftone shading'],
['noir','ฟิล์มนัวร์ ขาวดำ+สีเดียว','film noir graphic novel style, high contrast black and white with one red accent color'],
['horror','การ์ตูนหลอน (ไม่สยอง)','creepy cartoon horror style, desaturated muted colors, dark outlines, unsettling but not gory'],
['lowpoly','โลว์โพลี 3D เหลี่ยม','low-poly 3D style, faceted flat-shaded polygons'],
['semi','กึ่งเหมือนจริง','semi-realistic digital painting, clean edges, natural proportions']];
const SPC=[['auto','ตามที่พิมพ์'],['man','ผู้ชาย','a man'],['woman','ผู้หญิง','a woman'],['boy','เด็กผู้ชาย','a young boy'],['girl','เด็กผู้หญิง','a young girl'],['old_man','คุณตา','an elderly man'],['old_woman','คุณยาย','an elderly woman'],['monkey','ลิง','an anthropomorphic monkey'],['cat','แมว','an anthropomorphic cat'],['dog','หมา','an anthropomorphic dog'],['rabbit','กระต่าย','an anthropomorphic rabbit'],['bear','หมี','an anthropomorphic bear'],['pig','หมู','an anthropomorphic pig'],['mouse','หนู','an anthropomorphic mouse'],['elephant','ช้าง','an anthropomorphic elephant'],['tiger','เสือ','an anthropomorphic tiger'],['fox','จิ้งจอก','an anthropomorphic fox'],['buffalo','ควาย','an anthropomorphic water buffalo'],['chicken','ไก่','an anthropomorphic chicken'],['duck','เป็ด','an anthropomorphic duck'],['frog','กบ','an anthropomorphic frog'],['bird','นก','an anthropomorphic bird'],['crocodile','จระเข้','an anthropomorphic crocodile'],['dragon','มังกร/พญานาค','a friendly dragon'],['robot','หุ่นยนต์','a robot'],['alien','เอเลี่ยน','an alien'],['ghost','ผี (น่ารัก/หลอน)','a ghost'],['monster','สัตว์ประหลาด','a monster creature'],['fruit','ผลไม้มีหน้า','a fruit with face, arms and legs'],['object','ของใช้มีชีวิต','an everyday object with face, arms and legs'],['virus','เชื้อโรค/ไวรัส','a germ / virus creature'],['mosquito','ยุง/แมลง','an insect character']];
const OUT=[['auto','ตามที่พิมพ์'],['casual','ลำลอง','casual t-shirt and jeans'],['hoodie','ฮู้ด','hoodie and sneakers'],['suit','สูทนักธุรกิจ','business suit and tie'],['tycoon','เศรษฐีหรูหรา','luxury tycoon outfit with gold watch'],['student_th','ชุดนักเรียนไทย','Thai school uniform (white shirt, navy shorts or skirt)'],['uni_th','ชุดนักศึกษาไทย','Thai university uniform'],['office','พนักงานออฟฟิศ','office worker shirt with ID lanyard'],['worker','ชุดช่าง/คนงาน','worker overalls and safety helmet'],['farmer','ชาวนา ม่อฮ่อม','Thai farmer indigo mor hom shirt and straw hat'],['thai_trad','ชุดไทยโบราณ','traditional Thai costume'],['king','กษัตริย์/เจ้า','royal king costume with crown'],['soldier','ทหาร','soldier uniform'],['police','ตำรวจ','police uniform'],['doctor','หมอ','doctor white coat with stethoscope'],['nurse','พยาบาล','nurse uniform'],['chef','เชฟ','chef uniform and hat'],['scientist','นักวิทยาศาสตร์','lab coat and goggles'],['astronaut','นักบินอวกาศ','astronaut suit'],['ninja','นินจา','ninja outfit'],['hero','ซูเปอร์ฮีโร่','original superhero suit with cape'],['pajama','ชุดนอน','pajamas'],['sport','ชุดกีฬา','sportswear'],['rider','ไรเดอร์ส่งของ','delivery rider jacket and helmet'],['gamer','เกมเมอร์','gamer headset and hoodie'],['wizard','พ่อมด','wizard robe and hat'],['pirate','โจรสลัด','pirate outfit'],['cyber','ไซเบอร์พังก์','cyberpunk jacket with neon details'],['red_bandana','ผ้าพันคอแดง','red bandana scarf']];
const EXP=[['neutral','ปกติ','calm neutral expression'],['happy','ยิ้ม','happy smile'],['laugh','หัวเราะ','laughing'],['sad','เศร้า','sad'],['angry','โกรธ','angry'],['shock','ตกใจ','shocked'],['smug','ยิ้มเยาะ','smug grin'],['scared','กลัว','scared'],['serious','จริงจัง','serious determined'],['sleepy','ง่วง','sleepy tired']];
const VIEW=[['front','หน้าตรง เต็มตัว','full body, standing, facing the viewer'],['three4','หันเฉียง 3/4','full body, standing, three-quarter view'],['side','ด้านข้าง','full body, standing, side profile view'],['sit','นั่ง','full body, sitting'],['bust','ครึ่งตัว','upper body portrait']];
const BGK=[['auto','อัตโนมัติ'],['green','เขียว'],['magenta','ม่วงชมพู'],['blue','น้ำเงิน'],['white','ขาว']];
const BGC={green:['#00ff00','pure bright green (#00FF00)'],magenta:['#ff00ff','pure magenta (#FF00FF)'],blue:['#0040ff','pure blue (#0040FF)'],white:['#ffffff','pure white (#FFFFFF)']};
const POSES=[['talk','ปากอ้า (พูด)','mouth wide open as if talking, otherwise identical pose and expression'],['blink','หลับตา (กะพริบ)','eyes closed (blinking), otherwise identical pose and expression'],['happy','ดีใจ','happy, big smile'],['sad','เศร้า','sad, shoulders down'],['cry','ร้องไห้','crying with tears'],['angry','โกรธ','angry, fists clenched'],['shock','ตกใจ','shocked, jumping back slightly, hands up'],['think','คิด','thinking, hand on chin'],['point','ชี้','pointing to the side with one arm'],['wave','โบกมือ','waving one hand'],['cheer','เฮ/ชูมือ','cheering with both arms up'],['walk','เดิน','walking, mid-stride, side-facing'],['run','วิ่ง','running fast, dynamic pose'],['sit','นั่ง','sitting on an invisible chair, full body'],['fear','กลัว','scared, trembling, hugging self'],['sleep','หลับ','sleeping standing up, eyes closed, zzz pose'],['back','หันหลัง','seen from behind'],['side','ด้านข้าง','side profile view']];
/* ท่าในคลิป → รูปท่าที่ใช้แทน (เรียงลำดับ) */
const ALIAS={idle:[],talk:[],walk:['walk'],run:['run','walk'],point:['point'],wave:['wave','point'],shock:['shock','fear'],fear:['fear','shock'],scared:['fear','shock'],cheer:['cheer','happy'],jump:['cheer','happy'],dance:['cheer','happy'],sad:['sad','cry'],sit_sad:['sad','sit'],cry:['cry','sad'],angry:['angry'],think:['think'],sit:['sit'],sleep:['sleep','blink'],laugh:['happy','cheer']};
const FACEA={happy:['happy'],laugh:['happy'],sad:['sad','cry'],cry:['cry','sad'],angry:['angry'],shock:['shock'],think:['think'],scared:['fear'],fear:['fear']};

/* ---------- เรียก Gemini สร้าง/แก้รูป ---------- */
const dataOf=u=>({inlineData:{mimeType:u.slice(5,u.indexOf(';')),data:u.slice(u.indexOf(',')+1)}});
async function gem(parts,model,onSt){
 const k=lsGet(KEY).trim();if(!k)throw new Error('ยังไม่ได้ใส่ Gemini API key');
 const order=[model,...MODELS.map(m=>m[0]).filter(m=>m!==model)];let last='';
 for(const m of order){for(const withCfg of [true,false]){
  const body={contents:[{parts}],generationConfig:{responseModalities:['TEXT','IMAGE']}};if(withCfg)body.generationConfig.imageConfig={aspectRatio:'3:4'};
  let res;try{res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':k},body:JSON.stringify(body)})}catch(e){throw new Error('ต่อเน็ตไม่ได้ ลองใหม่อีกครั้ง')}
  const j=await res.json().catch(()=>({}));const msg=(j.error&&j.error.message)||'';
  if(res.ok){const ps=(((j.candidates||[])[0]||{}).content||{}).parts||[];const im=ps.find(p=>p.inlineData||p.inline_data);
   if(im){const d=im.inlineData||im.inline_data;return`data:${d.mimeType||d.mime_type||'image/png'};base64,${d.data}`}
   last='AI ไม่ส่งรูปกลับ (อาจติดกฎเนื้อหา) ลองเปลี่ยนคำสั่ง';break}
  if(res.status===400&&withCfg&&/imageConfig|aspect/i.test(msg))continue;
  if(res.status===404||/not found|not supported|does not support/i.test(msg)){last=msg;onSt&&onSt('รุ่น '+m+' ใช้ไม่ได้ ลองรุ่นถัดไป...');break}
  if(res.status===429||/quota|billing|free tier|RESOURCE_EXHAUSTED/i.test(msg))throw Object.assign(new Error('QUOTA'),{raw:msg});
  if(res.status===400&&/API key/i.test(msg))throw new Error('API key ไม่ถูกต้อง');
  throw new Error(msg||('ผิดพลาด '+res.status))}}
 throw new Error(last||'ไม่มีรุ่นที่ใช้ได้')}
const QUOTA_MSG='key นี้สร้างรูปผ่าน API ไม่ได้ตอนนี้ (โควตาสร้างรูปฟรีอาจเป็น 0 หรือหมดวันนี้) — ทางฟรี: กด "คัดลอกคำสั่ง" ไปวางในแอป Gemini หรือ AI Studio ให้สร้างรูป แล้วกด "อัปรูปที่สร้างเอง" แอปจะตัดพื้นและเก็บให้เหมือนเดิม';

/* ---------- ตัดพื้นสี (chroma key) ---------- */
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const loadImg=src=>new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(new Error('เปิดรูปไม่ได้'));im.src=src});
async function toCanvas(src,max){const im=await loadImg(src),k=Math.min(1,max/Math.max(im.width,im.height)),c=mkC(Math.round(im.width*k),Math.round(im.height*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c}
function chroma(c,str){const w=c.width,h=c.height,x=c.getContext('2d'),id=x.getImageData(0,0,w,h),d=id.data;
 const s=[];for(let i=0;i<w;i+=3){s.push(i,(h-1)*w+i)}for(let j=0;j<h;j+=3){s.push(j*w,j*w+w-1)}
 const med=o=>{const a=s.map(p=>d[p*4+o]).sort((p,q)=>p-q);return a[a.length>>1]};const kr=med(0),kg=med(1),kb=med(2);
 if(kr>200&&kg>200&&kb>200){NKL_CUT.keyOut(c,30+str*.6);return c}/* พื้นขาว: ไล่จากขอบ กันตาขาวหาย */
 const lo=20+str*.5,hi=lo+55,gk=kg>kr&&kg>kb,mk=kr>kg&&kb>kg,bk=kb>kr&&kb>kg;
 for(let p=0;p<w*h;p++){const i=p*4,r=d[i],g=d[i+1],b=d[i+2];const dr=r-kr,dg=g-kg,db=b-kb,dist=Math.sqrt(dr*dr+dg*dg+db*db);
  let a=dist<=lo?0:dist>=hi?1:(dist-lo)/(hi-lo);
  if(dist<170){if(gk&&g>Math.max(r,b))d[i+1]=Math.max(r,b);if(mk&&Math.min(r,b)>g){const m=(Math.min(r,b)+g)/2;d[i]=Math.min(r,m+40);d[i+2]=Math.min(b,m+40)}if(bk&&b>Math.max(r,g))d[i+2]=Math.max(r,g)}
  d[i+3]=Math.round(d[i+3]*a)}
 x.putImageData(id,0,0);return c}
function shrink(c,max){if(Math.max(c.width,c.height)<=max)return c;const k=max/Math.max(c.width,c.height),o=mkC(Math.round(c.width*k),Math.round(c.height*k));o.getContext('2d').drawImage(c,0,0,o.width,o.height);return o}
/* รูปจาก AI → ตัวละครพื้นใส {src, frac=สัดส่วนความสูงตัวในภาพ ใช้เทียบขนาดท่าต่าง ๆ} */
async function cutOut(src,str){const c=await toCanvas(src,1000),H=c.height;chroma(c,str);const t=NKL_CUT.trim(c);return{src:shrink(t,700).toDataURL('image/png'),frac:t.height/H}}
/* รูปพื้นใส → วางบนพื้นสีเพื่อส่งให้ AI เป็นแบบ */
async function onBg(src,col){const c=await toCanvas(src,900),o=mkC(Math.round(c.width*1.25),Math.round(c.height*1.2)),x=o.getContext('2d');x.fillStyle=col;x.fillRect(0,0,o.width,o.height);x.drawImage(c,(o.width-c.width)/2,o.height-c.height-o.height*.06);return o.toDataURL('image/jpeg',.9)}

/* ---------- วาดท่าจากรูป (ทุกโหมดมิติ) ---------- */
function pick(ch,o){const r=App.r||{},I=r.images||{},b=ch.img;if(!b||!I[b+'@talk']&&!Object.keys(ch.ph||{}).length&&!I[b+'@blink'])return null;
 const has=k=>I[b+'@'+k]?k:null,pose=o.pose||'idle';
 for(const k of (ALIAS[pose]||[pose]))if(has(k))return k;
 if(o.face&&o.face!=='neutral')for(const k of (FACEA[o.face]||[]))if(has(k))return k;
 if((o.talk||0)>.28&&has('talk'))return'talk';
 const t=o.t||0,sd=o.seed||0;if(has('blink')&&((t+sd*1.7)%3.7)<.13)return'blink';return null}
const _dc=drawChar;
drawChar=function(c,ch,o,S){if(ch&&ch.kind==='photo'){const k=pick(ch,o);if(k){const hk=Math.max(.45,Math.min(1.25,(ch.ph||{})[k]||1));ch={...ch,img:ch.img+'@'+k,h:(ch.h||820)*hk}}}return _dc(c,ch,o,S)};
window.drawChar=drawChar;
/* export: รอรูปท่าโหลดเสร็จก่อนวาดเฟรม */
const _pf=window.prepFrame;window.prepFrame=async function(t){const I=(App.r&&App.r.images)||{};const w=[];for(const k in I)if(k.includes('@')){const im=imgFor(k);if(im&&!im.complete)w.push(new Promise(ok=>{im.addEventListener('load',ok,{once:true});im.addEventListener('error',ok,{once:true})}))}if(w.length)await Promise.all(w);if(_pf)return _pf(t)};
/* ใส่ท่าจากคลังเข้าคลิปให้อัตโนมัติ */
async function sync(){const r=App.r;if(!r||!r.cast||!window.NKL_LIB)return;let L=null,ch=false;
 for(const c of Object.values(r.cast)){if(c.kind!=='photo'||!c.img||!c.img.startsWith('lib_'))continue;L=L||await NKL_LIB.all().catch(()=>[]);const it=L.find(x=>'lib_'+x.id===c.img);if(!it||!it.poses)continue;
  r.images=r.images||{};for(const k in it.poses)if(r.images[c.img+'@'+k]!==it.poses[k]){r.images[c.img+'@'+k]=it.poses[k];ch=true}
  const ph=it.poseH||{};if(JSON.stringify(c.ph||{})!==JSON.stringify(ph)){c.ph=ph;ch=true}}
 if(ch){$('#rcp').value=JSON.stringify(r,null,1);try{retime()}catch(e){}}}
const _be=buildEditor;buildEditor=function(){_be.apply(this,arguments);sync()};window.buildEditor=buildEditor;

/* ---------- หน้าจอ ---------- */
const sel=(list,v)=>{const s=el('select',{className:'in'});list.forEach(x=>s.append(el('option',{value:x[0],textContent:x[1]})));if(v)s.value=v;return s};
const fl=(t,n,full)=>{const d=el('label',{className:'vf'+(full?' full':'')});d.append(el('span',{textContent:t}),n);return d};
const css=document.createElement('style');css.textContent=`#acOv{position:fixed;inset:0;z-index:999;background:var(--bg,#0b0c10);overflow:auto;padding:12px 12px 60px}#acOv .tabs{display:flex;gap:6px;position:sticky;top:-12px;background:inherit;padding:8px 0;z-index:2}#acOv .tabs button{flex:1}#acOv .tabs .on{background:var(--ac);color:#fff}.acg{display:grid;grid-template-columns:1fr 1fr;gap:6px}.acg .full{grid-column:1/-1}.acg .vf{display:flex;flex-direction:column;font-size:13px}.acr{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:8px}.acr div{position:relative;border:2px solid #2a2d38;border-radius:10px;background:repeating-conic-gradient(#222 0 25%,#2c2c2c 0 50%) 0 0/16px 16px;text-align:center;font-size:12px}.acr div.on{border-color:var(--ac)}.acr img{width:100%;height:190px;object-fit:contain;display:block}.acr .x{position:absolute;top:2px;right:2px;border:0;background:#000a;color:#fff;border-radius:50%;width:24px;height:24px}.acpv{width:100%;max-height:360px;object-fit:contain;background:repeating-conic-gradient(#222 0 25%,#2c2c2c 0 50%) 0 0/16px 16px;border-radius:10px}.acc{display:flex;flex-wrap:wrap;gap:4px}#acOv textarea{min-height:70px}`;document.head.append(css);
const anchor=document.getElementById('libCard')||$('#aud').closest('.card');
const entry=el('div',{className:'card'});entry.innerHTML='<h3>🧩 ห้องสร้างตัวละคร</h3><div class="mu">พิมพ์สั่งให้ AI วาดตัวละครใหม่ / ประกอบตัวละครเอง / ให้ AI วาดท่าและสีหน้าเพิ่ม (ปากขยับ กะพริบตา) — ใช้ได้ทั้ง 2D, 2.5D, 3D</div>';
const openB=el('button',{className:'b p',type:'button',textContent:'เปิดห้องสร้างตัวละคร'});entry.append(openB);anchor.after(entry);
const ov=el('div',{id:'acOv',className:'hide'});document.body.append(ov);
const tabs=el('div',{className:'tabs'}),pAI=el('div'),pMk=el('div',{className:'hide'}),pPose=el('div',{className:'hide'});
const TB=[['✨ AI พิมพ์สั่ง',pAI],['🧩 ประกอบเอง',pMk],['🎭 ท่า/สีหน้า',pPose]].map(([t,p])=>{const b=el('button',{className:'b',type:'button',textContent:t});b.onclick=()=>tab(p);tabs.append(b);return[b,p]});
function tab(p){TB.forEach(([b,q])=>{b.classList.toggle('on',q===p);q.classList.toggle('hide',q!==p)});if(p===pPose)poseList();if(p===pMk)loop()}
const close=el('button',{className:'b',type:'button',textContent:'✕ ปิด'});close.onclick=()=>{ov.classList.add('hide');document.body.style.overflow=''};
ov.append(el('div',{className:'row'},el('b',{textContent:'🧩 ห้องสร้างตัวละคร'}),close),tabs,pAI,pMk,pPose);
openB.onclick=()=>{ov.classList.remove('hide');document.body.style.overflow='hidden';keyIn.value=lsGet(KEY);tab(pAI)};
const keyIn=el('input',{className:'in',type:'password',placeholder:'Gemini API key (ตัวเดียวกับเสียงพากย์)'});keyIn.onchange=()=>lsSet(KEY,keyIn.value.trim());
const model=sel(MODELS,lsGet('nkl_imodel')||MODELS[0][0]);model.onchange=()=>lsSet('nkl_imodel',model.value);
const str=el('input',{type:'range',min:0,max:100,value:40});

/* ----- แท็บ AI ----- */
const prm=el('textarea',{className:'in',placeholder:'พิมพ์ว่าอยากได้ตัวละครแบบไหน เช่น ลิงหนุ่มขี้เล่น ผ้าพันคอแดง ใส่เสื้อกล้าม ถือกล้วย'});
const sSty=sel(STY,lsGet('nkl_isty')||'cel'),sSp=sel(SPC,'auto'),sOut=sel(OUT,'auto'),sExp=sel(EXP,'neutral'),sView=sel(VIEW,'front'),sBg=sel(BGK,'auto'),sN=sel([['1','1 แบบ'],['2','2 แบบ'],['3','3 แบบ'],['4','4 แบบ']],'2');
sSty.onchange=()=>lsSet('nkl_isty',sSty.value);
const col=el('input',{type:'color',value:'#c0392b'}),useCol=el('input',{type:'checkbox'});
let ref=null;const refF=el('input',{type:'file',accept:'image/*'});refF.style.display='none';const refL=el('label',{className:'b'},'แนบรูปอ้างอิง (ไม่บังคับ)',refF),refSt=el('span',{className:'mu'});
refF.onchange=async()=>{const f=refF.files[0];refF.value='';if(!f)return;ref=(await toCanvas(URL.createObjectURL(f),900)).toDataURL('image/jpeg',.9);refSt.textContent=' ✓ แนบแล้ว (กดอีกครั้งเพื่อเปลี่ยน)'};
const go=el('button',{className:'b p',type:'button',textContent:'✨ สร้างตัวละคร'}),cp=el('button',{className:'b',type:'button',textContent:'คัดลอกคำสั่งไปใช้ในแอป Gemini'});
const upF=el('input',{type:'file',accept:'image/*',multiple:true});upF.style.display='none';const upL=el('label',{className:'b'},'อัปรูปที่สร้างเอง',upF);
const aSt=el('div',{className:'st'}),res=el('div',{className:'acr'});
const pv=el('img',{className:'acpv hide'}),nm=el('input',{className:'in',placeholder:'ชื่อตัวละคร'}),edIn=el('input',{className:'in',placeholder:'สั่งแก้รูปที่เลือก เช่น เปลี่ยนเสื้อเป็นสีน้ำเงิน ใส่แว่น'});
const bEd=el('button',{className:'b',type:'button',textContent:'แก้รูปนี้'}),bSv=el('button',{className:'b p',type:'button',textContent:'เก็บเข้าคลัง'}),bUse=el('button',{className:'b p',type:'button',textContent:'เก็บ + ใส่ในคลิป'});
const selBox=el('div',{className:'hide'});selBox.append(pv,fl('ความแรงตัดพื้น (พื้นยังเหลือ = เลื่อนขวา)',str,1),nm,el('div',{className:'row'},bSv,bUse),edIn,bEd);
pAI.append(el('div',{className:'acg'},fl('อยากได้ตัวละครแบบไหน',prm,1),fl('สไตล์ภาพ',sSty,1),fl('เป็นอะไร',sSp),fl('ชุด',sOut),fl('สีหน้า',sExp),fl('มุม/ท่า',sView),fl('สีพื้นสำหรับตัด',sBg),fl('จำนวน',sN),fl('ใช้สีหลัก',el('div',{className:'row'},useCol,col)),fl('รุ่น AI',model),fl('API key',keyIn,1)),
 el('div',{className:'row'},refL,refSt),el('div',{className:'row'},go,cp,upL),aSt,res,selBox,
 el('div',{className:'mu',innerHTML:'ขอ key ฟรีที่ <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> · แอปส่งคำสั่งเป็นภาษาอังกฤษให้เอง ตัวละครออกแบบใหม่ ห้ามขอตัวละครที่มีลิขสิทธิ์'}));
const L3=(a,v)=>{const x=a.find(y=>y[0]===v);return x&&x[2]};
function bgOf(){let b=sBg.value;if(b==='auto')b=/เขียว|green|ต้นไม้|กบ|frog|ใบไม้/i.test(prm.value+sSp.value)?'magenta':'green';return b}
function buildPrompt(){const b=BGC[bgOf()],sp=L3(SPC,sSp.value),ou=L3(OUT,sOut.value);
 return[`Create ONE original cartoon character for an animated short video.`,`Description (Thai, follow it closely): ${prm.value.trim()||'a friendly character'}`,sp&&`Character: ${sp}.`,ou&&`Outfit: ${ou}.`,useCol.checked&&`Main color: ${col.value}.`,
  `Expression: ${L3(EXP,sExp.value)}.`,`Pose: ${L3(VIEW,sView.value)}, whole character visible with margin around it, centered.`,`Art style: ${L3(STY,sSty.value)}.`,
  ref&&'Use the attached image as the design reference for the character (keep its identity, shapes and colors) but render it in the art style above.',
  `Background: a perfectly flat, solid ${b[1]} background filling the whole image — no gradient, no floor, no shadow on the background, no text, no border. Do not use that background color anywhere on the character.`].filter(Boolean).join('\n')}
let picks=[],cur=null;
function addRes(src){const d=el('div'),im=el('img',{src}),x=el('button',{className:'x',type:'button',textContent:'✕'});d.append(im,x);const o={src,d};picks.push(o);
 im.onclick=()=>choose(o);x.onclick=e=>{e.stopPropagation();d.remove();picks=picks.filter(p=>p!==o);if(cur===o){cur=null;selBox.classList.add('hide')}};res.append(d);if(!cur)choose(o)}
async function choose(o){cur=o;picks.forEach(p=>p.d.classList.toggle('on',p===o));selBox.classList.remove('hide');try{o.cut=await cutOut(o.src,+str.value);pv.src=o.cut.src;pv.classList.remove('hide');if(!nm.value)nm.value=(prm.value.trim()||'ตัวละคร AI').slice(0,24)}catch(e){aSt.innerHTML=`<span class="bad">${e.message}</span>`}}
str.onchange=()=>{if(cur)choose(cur)};
const err=e=>aSt.innerHTML=`<span class="bad">${e.message==='QUOTA'?QUOTA_MSG:e.message}</span>`;
go.onclick=async()=>{if(!keyIn.value.trim()){aSt.innerHTML='<span class="bad">ใส่ API key ก่อน (หรือใช้ปุ่มคัดลอกคำสั่ง)</span>';return}lsSet(KEY,keyIn.value.trim());go.disabled=true;const n=+sN.value,p=buildPrompt();
 try{for(let i=0;i<n;i++){aSt.textContent=`กำลังวาดแบบที่ ${i+1}/${n} ... (ประมาณ 10–30 วินาที)`;const parts=[{text:p+(i?`\nVariation ${i+1}: make this design noticeably different.`:'')}];if(ref)parts.push(dataOf(ref));addRes(await gem(parts,model.value,m=>aSt.textContent=m))}
  aSt.innerHTML='<span class="ok">✓ เสร็จ แตะรูปเพื่อเลือก</span>'}catch(e){err(e)}finally{go.disabled=false}};
cp.onclick=async()=>{const t=buildPrompt();try{await navigator.clipboard.writeText(t);aSt.innerHTML='<span class="ok">✓ คัดลอกแล้ว ไปวางในแอป Gemini (หรือ AI Studio) แล้วเอารูปกลับมากด "อัปรูปที่สร้างเอง"</span>'}catch(e){prompt('คัดลอกข้อความนี้',t)}};
upF.onchange=async()=>{for(const f of [...upF.files])addRes((await toCanvas(URL.createObjectURL(f),1200)).toDataURL('image/png'));upF.value=''};
bEd.onclick=async()=>{if(!cur||!edIn.value.trim())return;bEd.disabled=true;aSt.textContent='กำลังแก้รูป...';const b=BGC[bgOf()];
 try{addRes(await gem([{text:`Edit this character: ${edIn.value.trim()}. Keep everything else exactly the same (design, art style, pose). Keep the perfectly flat solid ${b[1]} background, no shadow, no text.`},dataOf(cur.src)],model.value));choose(picks[picks.length-1]);aSt.innerHTML='<span class="ok">✓ แก้แล้ว</span>'}catch(e){err(e)}finally{bEd.disabled=false}};
async function save(use){if(!cur||!cur.cut)return;const it={id:'ch'+Date.now().toString(36),name:nm.value.trim()||'ตัวละคร AI',src:cur.cut.src,frac:cur.cut.frac,t:Date.now(),ai:{p:prm.value,sty:sSty.value,bg:bgOf()},poses:{},poseH:{}};
 try{await NKL_LIB.put(it);await NKL_LIB.render();if(use)NKL_LIB.useIn(it,'new');aSt.innerHTML=`<span class="ok">✓ เก็บ "${it.name}" แล้ว${use?' และใส่ในคลิปแล้ว':''} — ไปแท็บ 🎭 ให้ AI วาดท่าเพิ่มได้</span>`;posePick=it.id}catch(e){err(e)}}
bSv.onclick=()=>save(false);bUse.onclick=()=>save(true);

/* ----- แท็บประกอบเอง ----- */
const MY='nkl_mychars';const myAll=()=>{try{return JSON.parse(lsGet(MY)||'[]')}catch(e){return[]}};
let mk={name:'ตัวละครใหม่',kind:'monkey',outfit:'casual',shirt:'#3a6ea5',pants:'#2b2f3a',acc:[]};
const cv=el('canvas',{className:'acpv'});cv.width=420;cv.height=540;const mf=el('div',{className:'acg'}),myL=el('div',{className:'acr'}),mSt=el('div',{className:'st'});
const pPoseS=sel(POSE_LIST,'talk'),pFace=sel(FACE_LIST,'neutral');
function mkForm(){mf.innerHTML='';const c=mk;const ni=el('input',{className:'in',value:c.name||''});ni.oninput=()=>c.name=ni.value;mf.append(fl('ชื่อ',ni,1));
 const sp=sel(SPECIES_LIST.filter(x=>x[0]!=='photo'),c.kind);sp.onchange=()=>{c.kind=sp.value;mkForm()};mf.append(fl('เป็นอะไร',sp));
 const ou=sel(OUTFIT_LIST,c.outfit||'casual');ou.onchange=()=>{applyOutfit(c,ou.value);mkForm()};mf.append(fl('ชุด',ou));
 const ci=(t,k,d)=>{const i=el('input',{type:'color',value:c[k]||d});i.oninput=()=>c[k]=i.value;mf.append(fl(t,i))};
 if(c.kind==='human'){const h=sel(HAIR_LIST,c.hairStyle||'short');h.onchange=()=>c.hairStyle=h.value;mf.append(fl('ทรงผม',h));ci('สีผม','hair','#1d1a1a');ci('สีผิว','skin','#e0ac80')}else ci('สีขน/ตัว','fur',(SPECIES[c.kind]||{}).fur||'#7a4a2a');
 ci('สีหน้า (สัตว์)','face','#e8c39a');ci('สีเสื้อ','shirt','#3a4660');ci('สีกางเกง','pants','#23262f');
 const sz=sel([['.7','เล็ก (เด็ก)'],['.85','เล็กลงนิด'],['1','ปกติ'],['1.15','ใหญ่']],String(c.s||1));sz.onchange=()=>c.s=+sz.value;mf.append(fl('ขนาด',sz));
 const ab=el('div',{className:'acc full'});ACC_LIST.forEach(([a,l])=>{const b=el('button',{type:'button',className:'chip'+((c.acc||[]).includes(a)?' on':''),textContent:l});b.onclick=()=>{c.acc=c.acc||[];const i=c.acc.indexOf(a);i>=0?c.acc.splice(i,1):c.acc.push(a);b.classList.toggle('on')};ab.append(b)});mf.append(fl('ของประกอบตัว',ab,1))}
const rnd=a=>a[Math.floor(Math.random()*a.length)],rc=()=>'#'+[0,0,0].map(()=>Math.floor(40+Math.random()*190).toString(16).padStart(2,'0')).join('');
const bRnd=el('button',{className:'b',type:'button',textContent:'🎲 สุ่ม'});bRnd.onclick=()=>{const k=rnd(SPECIES_LIST.filter(x=>x[0]!=='photo'))[0];mk={name:mk.name,kind:k,acc:ACC_LIST.filter(()=>Math.random()<.12).map(x=>x[0]).slice(0,3),hairStyle:rnd(HAIR_LIST)[0],hair:rc(),skin:rnd(['#f1c9a5','#e0ac80','#c98e62','#8d5a3b']),fur:rc()};applyOutfit(mk,rnd(OUTFIT_LIST)[0]);if(Math.random()<.5){mk.shirt=rc();mk.pants=rc()}mkForm()};
const bMySv=el('button',{className:'b p',type:'button',textContent:'เก็บเป็นตัวละครของฉัน'}),cid=el('select',{className:'in'}),bMyUse=el('button',{className:'b p',type:'button',textContent:'ใส่ในคลิป'}),bToAI=el('button',{className:'b',type:'button',textContent:'✨ ให้ AI วาดใหม่ตามแบบนี้'});
function cidOpts(){cid.innerHTML='';cid.append(el('option',{value:'new',textContent:'+ ตัวละครใหม่'}));Object.entries((App.r&&App.r.cast)||{}).forEach(([id,c])=>cid.append(el('option',{value:id,textContent:'แทน '+(c.name||id)})))}
bMySv.onclick=()=>{const L=myAll().filter(x=>x.name!==mk.name);L.unshift(JSON.parse(JSON.stringify(mk)));lsSet(MY,JSON.stringify(L.slice(0,60)));myRender();mSt.innerHTML='<span class="ok">✓ เก็บแล้ว</span>'};
function useMk(c,id){const r=App.r;if(!r){mSt.innerHTML='<span class="bad">สร้างร่างคลิปก่อน แล้วค่อยใส่ตัวละคร</span>';return}r.cast=r.cast||{};
 if(id==='new'){let n=1;while(r.cast['C'+n])n++;id='C'+n;r.cast[id]={...JSON.parse(JSON.stringify(c)),keys:[c.name]};const s0=r.scenes[0];if(s0){s0.chars=s0.chars||[];s0.chars.push({id,x:.72,pose:'idle',face:'neutral',flip:true})}}
 else{const o=r.cast[id]||{};const n=JSON.parse(JSON.stringify(c));delete o.img;r.cast[id]={...o,...n,kind:n.kind,keys:o.keys||[n.name],narrator:o.narrator}}
 $('#rcp').value=JSON.stringify(r,null,1);bgCache.clear();retime();buildEditor();cidOpts();mSt.innerHTML=`<span class="ok">✓ ใส่ ${c.name} เป็น ${id} แล้ว</span>`}
bMyUse.onclick=()=>useMk(mk,cid.value);
bToAI.onclick=async()=>{const o=mkC(600,800),x=o.getContext('2d');x.fillStyle='#00ff00';x.fillRect(0,0,600,800);x.save();x.scale(600/2160,600/2160);try{_dc(x,{...mk,narrator:0},{x:1080,y:2700,s:2,pose:'idle',face:'neutral',t:0,amp:1,talk:0,seed:1},STY0())}catch(e){}x.restore();ref=o.toDataURL('image/jpeg',.9);refSt.textContent=' ✓ ใช้ตัวที่ประกอบเป็นแบบ';sBg.value='magenta';if(!prm.value)prm.value=mk.name;tab(pAI)};
function myRender(){myL.innerHTML='';const L=myAll();if(!L.length){myL.append(el('div',{className:'mu',textContent:'ยังไม่มี'}));return}
 L.forEach((c,i)=>{const d=el('div'),im=mkC(160,200),x=im.getContext('2d');x.scale(160/1100,160/1100);try{_dc(x,c,{x:550,y:1300,s:1,pose:'idle',face:'neutral',t:0,amp:1,talk:0,seed:1},STY0())}catch(e){}
  const b=el('button',{className:'x',type:'button',textContent:'✕'});b.onclick=e=>{e.stopPropagation();const A=myAll();A.splice(i,1);lsSet(MY,JSON.stringify(A));myRender()};
  im.style.cssText='width:100%;height:150px;object-fit:contain;display:block';d.append(im,el('div',{textContent:c.name}),b);d.onclick=()=>{mk=JSON.parse(JSON.stringify(c));mkForm()};myL.append(d)})}
const STY0=()=>(typeof STYLES!=='undefined'&&(STYLES[(App.r&&App.r.style)||'cute']||STYLES.cute||STYLES[Object.keys(STYLES)[0]]))||{line:5,ink:'#222'};
let raf=0;function loop(){cancelAnimationFrame(raf);const f=ts=>{if(ov.classList.contains('hide')||pMk.classList.contains('hide'))return;const x=cv.getContext('2d'),t=ts/1000;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);
 const k=cv.height/1250;x.setTransform(k,0,0,k,0,0);const tk=pPoseS.value==='talk'?Math.abs(Math.sin(t*9))*.8:0;try{_dc(x,mk,{x:cv.width/k/2,y:1170,s:mk.s||1,pose:pPoseS.value,face:pFace.value,t,amp:1,talk:tk,seed:1},STY0())}catch(e){}raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
pMk.append(cv,el('div',{className:'acg'},fl('ลองท่า',pPoseS),fl('ลองสีหน้า',pFace)),mf,el('div',{className:'row'},bRnd,bMySv,bToAI),el('div',{className:'row'},cid,bMyUse),mSt,el('h4',{textContent:'ตัวละครของฉัน (แตะเพื่อแก้)'}),myL);
mkForm();myRender();cidOpts();
const _be2=buildEditor;buildEditor=function(){_be2.apply(this,arguments);try{cidOpts()}catch(e){}};window.buildEditor=buildEditor;

/* ----- แท็บท่า/สีหน้า ----- */
let posePick='';const pSel=el('select',{className:'in'}),chips=el('div',{className:'acc'}),pGo=el('button',{className:'b p',type:'button',textContent:'🎭 ให้ AI วาดท่าที่เลือก'}),pSt=el('div',{className:'st'}),pRes=el('div',{className:'acr'}),pBase=el('img',{className:'acpv'});
const want=new Set(['talk','blink','sad','angry','shock','happy']);
POSES.forEach(([k,l])=>{const b=el('button',{type:'button',className:'chip'+(want.has(k)?' on':''),textContent:l});b.onclick=()=>{want.has(k)?want.delete(k):want.add(k);b.classList.toggle('on')};chips.append(b)});
let LIB=[];async function poseList(){LIB=await NKL_LIB.all().catch(()=>[]);pSel.innerHTML='';if(!LIB.length){pSel.append(el('option',{value:'',textContent:'คลังยังว่าง — สร้างในแท็บ AI หรืออัปรูปในคลังก่อน'}));pRes.innerHTML='';pBase.removeAttribute('src');return}
 LIB.forEach(it=>pSel.append(el('option',{value:it.id,textContent:it.name+(it.poses&&Object.keys(it.poses).length?` (มี ${Object.keys(it.poses).length} ท่า)`:'')})));if(posePick&&LIB.some(x=>x.id===posePick))pSel.value=posePick;showPoses()}
pSel.onchange=()=>{posePick=pSel.value;showPoses()};
const curIt=()=>LIB.find(x=>x.id===pSel.value);
function showPoses(){const it=curIt();pRes.innerHTML='';if(!it)return;pBase.src=it.src;const P=it.poses||{};
 Object.keys(P).forEach(k=>{const d=el('div'),x=el('button',{className:'x',type:'button',textContent:'✕'});x.onclick=async()=>{delete it.poses[k];if(it.poseH)delete it.poseH[k];await NKL_LIB.put(it);showPoses();delSync(it,k)};
  d.append(el('img',{src:P[k]}),el('div',{textContent:(POSES.find(p=>p[0]===k)||[k,k])[1]}),x);pRes.append(d)})}
function delSync(it,k){const r=App.r;if(r&&r.images){delete r.images['lib_'+it.id+'@'+k];Object.values(r.cast||{}).forEach(c=>{if(c.img==='lib_'+it.id&&c.ph)delete c.ph[k]})}sync()}
pGo.onclick=async()=>{const it=curIt();if(!it||!want.size)return;if(!lsGet(KEY)){pSt.innerHTML='<span class="bad">ใส่ API key ในแท็บ AI ก่อน</span>';return}pGo.disabled=true;
 const bg=(it.ai&&it.ai.bg)||'green',b=BGC[bg]||BGC.green,refI=await onBg(it.src,b[0]),styT=it.ai&&L3(STY,it.ai.sty),base=it.frac||.86;
 it.poses=it.poses||{};it.poseH=it.poseH||{};const L=[...want];let ok=0;
 try{for(let i=0;i<L.length;i++){const k=L[i],pd=POSES.find(p=>p[0]===k);pSt.textContent=`กำลังวาดท่า "${pd[1]}" (${i+1}/${L.length}) ...`;
   const p=`The attached image is a character reference. Draw the EXACT same character — same design, face, colors, outfit, proportions and art style${styT?` (${styT})`:''} — now ${pd[2]}. Whole body visible, same size and framing as the reference, centered. Perfectly flat solid ${b[1]} background, no shadow, no floor, no text.`;
   const src=await gem([{text:p},dataOf(refI)],model.value,m=>pSt.textContent=m);const c=await cutOut(src,+str.value);
   it.poses[k]=c.src;it.poseH[k]=(k==='talk'||k==='blink')?1:+(c.frac/base).toFixed(3);await NKL_LIB.put(it);ok++;showPoses()}
  pSt.innerHTML=`<span class="ok">✓ ได้ ${ok} ท่า — ตัวละครนี้ในคลิปจะสลับท่าเองตามฉาก (ปากอ้าตอนพูด กะพริบตาเอง)</span>`}catch(e){pSt.innerHTML=`<span class="bad">${e.message==='QUOTA'?QUOTA_MSG:e.message} (ได้ ${ok} ท่าก่อนหยุด)</span>`}
 finally{pGo.disabled=false;sync();NKL_LIB.render()}};
/* อัปรูปท่าเอง (เช่นสร้างในแอป Gemini) */
const pUpK=sel(POSES,'talk'),pUpF=el('input',{type:'file',accept:'image/*'});pUpF.style.display='none';const pUpL=el('label',{className:'b'},'อัปรูปท่านี้เอง',pUpF);
pUpF.onchange=async()=>{const it=curIt(),f=pUpF.files[0];pUpF.value='';if(!it||!f)return;try{const c=await cutOut((await toCanvas(URL.createObjectURL(f),1200)).toDataURL('image/png'),+str.value);it.poses=it.poses||{};it.poseH=it.poseH||{};it.poses[pUpK.value]=c.src;it.poseH[pUpK.value]=['talk','blink'].includes(pUpK.value)?1:+(c.frac/(it.frac||.86)).toFixed(3);await NKL_LIB.put(it);showPoses();sync();pSt.innerHTML='<span class="ok">✓ เพิ่มท่าแล้ว</span>'}catch(e){pSt.innerHTML=`<span class="bad">${e.message}</span>`}};
pPose.append(fl('ตัวละครในคลัง',pSel,1),pBase,el('div',{className:'mu',textContent:'เลือกท่า/สีหน้าที่อยากได้ (ท่าละ 1 ครั้งเรียก AI) — "ปากอ้า" ทำให้ปากขยับตามเสียงพากย์จริง, "หลับตา" ทำให้กะพริบตาเอง'}),chips,el('div',{className:'row'},pGo),pSt,pRes,
 el('div',{className:'row'},pUpK,pUpL));
window.NKL_AICHAR={gem,cutOut,chroma,sync,buildPrompt,open:()=>openB.click()};
})();
