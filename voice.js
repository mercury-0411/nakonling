"use strict";
/* ===== voice.js: สร้างเสียงพากย์ไทยด้วย Gemini TTS ในแอป (ผู้ใช้ใส่ API key เอง เก็บในเครื่องนี้เท่านั้น) ===== */
(function(){
const KEY='nkl_gkey';
const MODELS=[['gemini-3.1-flash-tts-preview','Gemini 3.1 Flash TTS (ใหม่)'],['gemini-2.5-flash-preview-tts','Gemini 2.5 Flash TTS (สำรอง)'],['gemini-2.5-pro-preview-tts','Gemini 2.5 Pro TTS (เสียงดีกว่า โควตาน้อย)']];
const VOICES=[['Charon','ชาย ทุ้ม เล่าเรื่อง/ข่าว'],['Orus','ชาย หนักแน่น'],['Fenrir','ชาย ตื่นเต้น'],['Puck','ชาย สดใส'],['Algenib','ชาย เสียงแหบ'],['Enceladus','ชาย นุ่ม กระซิบ'],['Iapetus','ชาย ชัดเจน'],['Kore','หญิง หนักแน่น'],['Aoede','หญิง สบาย ๆ'],['Leda','หญิง สาว'],['Zephyr','หญิง สดใส'],['Sulafat','หญิง อบอุ่น']];
const TONES=[['story','เล่าเรื่องน่าติดตาม','Read this Thai script aloud as an engaging storyteller, natural pace'],['dark','ลึกลับ ทุ้ม ช้า','Read this Thai script aloud in a low, dark, mysterious and slightly slow voice'],['tense','ตื่นเต้น เร่งเร้า','Read this Thai script aloud in a tense, urgent and dramatic voice'],['fun','สนุก ตลก','Read this Thai script aloud in a playful, funny and lively voice'],['news','ผู้ประกาศข่าว','Read this Thai script aloud like a clear and serious news anchor'],['sad','เศร้า ซึ้ง','Read this Thai script aloud in a soft, sad and emotional voice'],['plain','อ่านตรง ๆ ไม่ใส่อารมณ์','']];
const SPEED=[['1','ปกติ'],['fast','เร็วขึ้นนิด'],['slow','ช้าลงนิด']];
const lsGet=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
function mkSel(list,val){const s=el('select',{});list.forEach(([v,l])=>s.append(el('option',{value:v,textContent:l})));if(val)s.value=val;return s}
const card=$('#aud').closest('.card');
const box=el('details',{className:'vbox'});box.append(el('summary',{innerHTML:'<b>🎙️ ให้แอปสร้างเสียงพากย์ (Gemini)</b>'}));
const key=el('input',{className:'in',type:'password',placeholder:'วาง Gemini API key (ครั้งเดียว เก็บในเครื่องนี้)',value:lsGet(KEY)});
const keyHelp=el('div',{className:'mu',innerHTML:'ขอ key ฟรีที่ <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> → Create API key → คัดลอกมาวาง'});
const voice=mkSel(VOICES,lsGet('nkl_gvoice')||'Charon'),tone=mkSel(TONES.map(x=>[x[0],x[1]]),lsGet('nkl_gtone')||'story'),speed=mkSel(SPEED,'1'),model=mkSel(MODELS,lsGet('nkl_gmodel')||MODELS[0][0]);
const go=el('button',{className:'b p',type:'button',textContent:'สร้างเสียงจากบท'}),test=el('button',{className:'b',type:'button',textContent:'ฟังตัวอย่างเสียงนี้'});
const st=el('div',{className:'st'}),out=el('div',{className:'row'});
const lab=(t,n)=>{const d=el('label',{className:'vf'});d.append(el('span',{textContent:t}),n);return d};
box.append(lab('API key',key),keyHelp,el('div',{className:'vg'},lab('เสียง',voice),lab('อารมณ์',tone),lab('ความเร็ว',speed),lab('รุ่น',model)),el('div',{className:'row'},go,test),st,out,
 el('div',{className:'mu',textContent:'แอปอ่านบทจากทุกฉากตามลำดับ (บทยาวจะแบ่งส่งเป็นช่วงแล้วต่อกันให้เอง) เสร็จแล้วใช้เป็นเสียงพากย์ทันที ต่อไปกด "เริ่มฟังเสียง" ให้ซับตรง โควตาฟรีมีจำกัดต่อวัน'}));
card.append(box);
[voice,tone,model].forEach((s,i)=>s.onchange=()=>lsSet(['nkl_gvoice','nkl_gtone','nkl_gmodel'][i],s.value));
key.onchange=()=>lsSet(KEY,key.value.trim());

function chunks(text,max){const lines=text.split('\n').map(s=>s.trim()).filter(Boolean),out=[];let cur='';
 for(const l of lines){if(cur&&cur.length+l.length+1>max){out.push(cur);cur=l}else cur=cur?cur+'\n'+l:l}if(cur)out.push(cur);return out}
function b64ToBytes(b){const s=atob(b),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
function wavFromPcm(parts,rate){const gap=new Uint8Array(Math.round(rate*.3)*2);let n=0;parts.forEach((p,i)=>n+=p.length+(i?gap.length:0));
 const buf=new ArrayBuffer(44+n),v=new DataView(buf),u=new Uint8Array(buf);const w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
 w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n,true);
 let o=44;parts.forEach((p,i)=>{if(i){u.set(gap,o);o+=gap.length}u.set(p,o);o+=p.length});return new Blob([buf],{type:'audio/wav'})}
async function tts(text,k,m){
 const tn=TONES.find(x=>x[0]===tone.value)||TONES[0];let ins=tn[2];
 if(speed.value==='fast')ins+=(ins?', ':'Read this Thai script aloud, ')+'a little faster than normal';if(speed.value==='slow')ins+=(ins?', ':'Read this Thai script aloud, ')+'a little slower than normal';
 const prompt=ins?`${ins}. Say only the script, word for word:\n${text}`:text;
 const body={contents:[{parts:[{text:prompt}]}],generationConfig:{responseModalities:['AUDIO'],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:voice.value}}}}};
 let res;try{res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':k},body:JSON.stringify(body)})}
 catch(e){throw new Error('ต่อเน็ตไม่ได้ ลองใหม่อีกครั้ง')}
 const j=await res.json().catch(()=>({}));
 if(!res.ok){const msg=(j.error&&j.error.message)||res.status;
  if(res.status===429)throw new Error('โควตาวันนี้หมดแล้ว (หรือกดถี่เกิน) รอสักพัก หรือเปลี่ยน "รุ่น" แล้วลองใหม่');
  if(res.status===400&&/API key/i.test(msg))throw new Error('API key ไม่ถูกต้อง ตรวจแล้ววางใหม่');
  if(res.status===403)throw new Error('key นี้ใช้ไม่ได้ (ไม่มีสิทธิ์) สร้าง key ใหม่ที่ AI Studio');
  if(res.status===404)throw new Error('ไม่พบรุ่น '+m+' ลองเปลี่ยน "รุ่น"');
  throw new Error('Gemini ตอบว่า: '+msg)}
 const part=(((j.candidates||[])[0]||{}).content||{}).parts||[];const d=part.find(p=>p.inlineData&&p.inlineData.data);
 if(!d)throw new Error('Gemini ไม่ส่งเสียงกลับมา ลองกดใหม่ หรือเปลี่ยนรุ่น');
 const rate=+((d.inlineData.mimeType||'').match(/rate=(\d+)/)||[0,24000])[1];return{pcm:b64ToBytes(d.inlineData.data),rate}}
let busy=false;
async function run(text,isTest){
 if(busy)return;const k=key.value.trim();if(!k){st.innerHTML='<span class="bad">วาง API key ก่อน</span>';key.focus();return}lsSet(KEY,k);
 busy=true;go.disabled=test.disabled=true;out.innerHTML='';
 try{const parts=chunks(text,isTest?400:1400),pcm=[];let rate=24000;
  for(let i=0;i<parts.length;i++){st.textContent=`กำลังสร้างเสียง ${parts.length>1?`ช่วง ${i+1}/${parts.length} `:''}(ประมาณ 10–40 วินาที)...`;
   let r,err;for(const m of[model.value,...MODELS.map(x=>x[0]).filter(x=>x!==model.value)]){try{r=await tts(parts[i],k,m);break}catch(e){err=e;if(!/ไม่พบรุ่น/.test(e.message))break}}
   if(!r)throw err;pcm.push(r.pcm);rate=r.rate}
  const blob=wavFromPcm(pcm,rate);
  if(isTest){const a=el('audio',{controls:true,src:URL.createObjectURL(blob)});a.style.width='100%';out.append(a);a.play().catch(()=>{});st.innerHTML='<span class="ok">✓ ตัวอย่างเสียง (ยังไม่ได้ใส่ในคลิป)</span>';return}
  const name=((App.r&&App.r.title)||'เสียงพากย์').replace(/[^\p{L}\p{M}\p{N} _.-]/gu,'').slice(0,40)+'.wav';
  if(typeof stop==='function')stop();await loadAudio(blob,name+' (Gemini)');
  st.innerHTML='<span class="ok">✓ ใส่เสียงพากย์แล้ว ต่อไปกด "เริ่มฟังเสียง" ให้ซับตรงเสียง</span>';
  const f=new File([blob],name,{type:'audio/wav'});const sv=el('button',{className:'b',type:'button',textContent:'เก็บไฟล์เสียง (.wav)'});
  sv.onclick=async()=>{try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return}}catch(e){if(e.name==='AbortError')return}const a=el('a',{href:URL.createObjectURL(blob),download:name});document.body.append(a);a.click();a.remove()};
  out.append(sv)}
 catch(e){st.innerHTML=`<span class="bad">${e.message}</span>`}
 finally{busy=false;go.disabled=test.disabled=false}}
go.onclick=()=>{if(!App.r||!App.r.scenes||!App.r.scenes.length){st.innerHTML='<span class="bad">สร้างร่างคลิปจากบทก่อน (ขั้นที่ 1)</span>';return}
 run(App.r.scenes.map(s=>(s.text||'').trim()).filter(Boolean).join('\n'),false)};
test.onclick=()=>{const s=App.r&&App.r.scenes&&App.r.scenes[0]&&App.r.scenes[0].text;run(s||'สวัสดีครับ ยินดีต้อนรับสู่ช่องนครลิง',true)};
const css=document.createElement('style');css.textContent='.vbox{margin-top:12px;border:1px solid #3a1418;border-radius:12px;padding:8px 12px;background:#0d0a0c}.vbox summary{cursor:pointer;padding:4px 0}.vbox .in{width:100%;margin:6px 0}.vg{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}.vf{display:flex;flex-direction:column;gap:4px;font-size:13px;color:#aab}.vf select{width:100%}.vbox a{color:#ff6b72}';document.head.append(css);
window.NKL_TTS={chunks,wavFromPcm};
})();
