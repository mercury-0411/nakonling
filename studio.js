"use strict";
/* ===== นครลิง Studio: เพลง + เสียงเอฟเฟกต์ + หน้าตัดต่อ (ไทม์ไลน์) + ย้อนกลับ =====
   โหลดหลัง kit.js / ui.js  ข้อมูลที่แก้ในหน้าตัดต่อเก็บอยู่ในสูตรคลิป (r.mix, r.sfx, r.subFx, r.subOffset, scenes[i].nudge) */

/* ---------- รายการตัวเลือก ---------- */
const MOOD_LIST=[['auto','อัตโนมัติตามสไตล์'],['dark','มืด ลึกลับ'],['tense','ตึงเครียด ระทึก'],['mystery','สืบสวน ชวนสงสัย'],['sad','เศร้า ซึ้ง'],['happy','สดใส'],['comedy','ตลก กวน ๆ'],['epic','ยิ่งใหญ่ ประวัติศาสตร์'],['horror','สยองขวัญ'],['chill','ชิล ๆ'],['retro','8-bit เกมเก่า'],['none','ไม่มีเพลง']];
const MOOD_OF_STYLE={horror:'horror',cute:'happy',chibi:'retro',pixel:'retro',history:'epic',noir:'mystery',sepia:'sad',bright:'comedy',neon:'tense',paper:'chill',cinematic:'dark'};
const VOL_LIST=[['low','เพลงเบา'],['mid','เพลงกลาง'],['high','เพลงดัง']];
const VOLV={low:.08,mid:.14,high:.22};
const SFX_LIST=[['whoosh','วูบ'],['swish','ฟิ้ว'],['pop','ป๊อป'],['ding','ติ๊ง'],['bell','ระฆัง'],['boom','ตูม'],['hit','ปัง'],['stamp','ตึ้ง ประทับ'],['riser','เร่งขึ้น'],['glitch','กลิตช์'],['click','คลิก'],['heart','หัวใจเต้น'],['shutter','ชัตเตอร์'],['coin','เหรียญ'],['boing','ดึ๋ง'],['tick','ติ๊กต็อก']];
const SFX_NAME=Object.fromEntries(SFX_LIST);

/* ---------- สังเคราะห์เสียง ---------- */
const mtof=m=>440*Math.pow(2,(m-69)/12);
const NZ=new WeakMap();
function nzBuf(x){if(!NZ.has(x)){const b=x.createBuffer(1,x.sampleRate*2,x.sampleRate),d=b.getChannelData(0),R=rng(7);for(let i=0;i<d.length;i++)d[i]=R()*2-1;NZ.set(x,b)}return NZ.get(x)}
function tone(x,dest,o){const t=o.t,dur=o.dur,a=o.a??.01,r=o.r??.08;const os=x.createOscillator();os.type=o.w||'sine';os.frequency.setValueAtTime(o.f,t);if(o.f2)os.frequency.exponentialRampToValueAtTime(Math.max(20,o.f2),t+(o.glide||dur));if(o.det)os.detune.value=o.det;
 const g=x.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v,t+a);if(o.dec){g.gain.exponentialRampToValueAtTime(.0008,t+a+o.dec)}else{g.gain.setValueAtTime(o.v,t+Math.max(a,dur));g.gain.linearRampToValueAtTime(0,t+Math.max(a,dur)+r)}
 let n=os;if(o.lp){const f=x.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;f.Q.value=o.q||.7;os.connect(f);n=f}n.connect(g);g.connect(dest);os.start(t);os.stop(t+Math.max(a,dur)+(o.dec||r)+.05)}
function noise(x,dest,o){const t=o.t,dur=o.dur,a=o.a??.005;const s=x.createBufferSource();s.buffer=nzBuf(x);s.loop=true;const f=x.createBiquadFilter();f.type=o.ft||'bandpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+(o.glide||dur));f.Q.value=o.q||1;
 const g=x.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(o.v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+a+dur);s.connect(f);f.connect(g);g.connect(dest);s.start(t);s.stop(t+a+dur+.05)}
const kick=(x,d,t,v)=>tone(x,d,{w:'sine',f:150,f2:42,glide:.12,t,dur:.02,v,a:.003,dec:.32});
const hat=(x,d,t,v)=>noise(x,d,{ft:'highpass',f:7500,t,dur:.05,v});
const snare=(x,d,t,v)=>{noise(x,d,{ft:'bandpass',f:1900,q:.8,t,dur:.16,v});tone(x,d,{w:'triangle',f:190,f2:140,t,dur:.02,v:v*.5,dec:.1})};
const SFX={
 whoosh:(x,d,t,v)=>noise(x,d,{f:300,f2:3200,glide:.35,q:2.2,t,dur:.5,a:.18,v:v*1.6}),
 swish:(x,d,t,v)=>noise(x,d,{ft:'highpass',f:1500,f2:6000,glide:.2,t,dur:.22,a:.06,v:v*1.2}),
 pop:(x,d,t,v)=>tone(x,d,{w:'sine',f:520,f2:1300,glide:.07,t,dur:.03,v,a:.003,dec:.12}),
 ding:(x,d,t,v)=>{tone(x,d,{f:1318,t,dur:.01,v:v*.7,dec:.9});tone(x,d,{f:2636,t,dur:.01,v:v*.25,dec:.5})},
 bell:(x,d,t,v)=>{[[880,.6],[2210,.25],[3520,.12]].forEach(([f,k])=>tone(x,d,{f,t,dur:.01,v:v*k,dec:1.6}))},
 boom:(x,d,t,v)=>{tone(x,d,{f:110,f2:32,glide:.7,t,dur:.02,v:v*1.4,a:.004,dec:1});noise(x,d,{ft:'lowpass',f:500,f2:80,t,dur:.6,v:v*.9})},
 hit:(x,d,t,v)=>{noise(x,d,{ft:'lowpass',f:2500,f2:300,t,dur:.18,v:v*1.2});tone(x,d,{f:95,f2:50,t,dur:.02,v:v*1.1,dec:.3})},
 stamp:(x,d,t,v)=>{tone(x,d,{f:85,f2:55,t,dur:.02,v:v*1.3,dec:.25});noise(x,d,{ft:'lowpass',f:700,t,dur:.12,v:v*.9})},
 riser:(x,d,t,v)=>{noise(x,d,{f:250,f2:5000,glide:1.1,q:3,t,dur:1.1,a:1,v:v*1.2});tone(x,d,{w:'sawtooth',f:110,f2:880,glide:1.1,t,dur:1.1,a:1,r:.05,v:v*.15,lp:2500})},
 glitch:(x,d,t,v)=>{const R=rng(Math.floor(t*100));for(let i=0;i<6;i++)tone(x,d,{w:'square',f:200+R()*1800,t:t+i*.045,dur:.03,r:.01,v:v*.35,lp:4000})},
 click:(x,d,t,v)=>noise(x,d,{ft:'highpass',f:3000,t,dur:.015,v:v*1.2}),
 heart:(x,d,t,v)=>{kick(x,d,t,v*1.1);kick(x,d,t+.2,v*.8)},
 shutter:(x,d,t,v)=>{noise(x,d,{ft:'highpass',f:2500,t,dur:.03,v});noise(x,d,{ft:'highpass',f:2000,t:t+.08,dur:.05,v:v*.8})},
 coin:(x,d,t,v)=>{tone(x,d,{w:'square',f:988,t,dur:.07,r:.01,v:v*.3});tone(x,d,{w:'square',f:1319,t:t+.07,dur:.01,v:v*.3,dec:.35})},
 boing:(x,d,t,v)=>tone(x,d,{w:'sine',f:180,f2:620,glide:.25,t,dur:.3,r:.15,v:v*.9}),
 tick:(x,d,t,v)=>{for(let i=0;i<4;i++)noise(x,d,{ft:'bandpass',f:i%2?2600:3400,q:6,t:t+i*.5,dur:.03,v:v*1.2})}
};
/* เพลงตามอารมณ์ (วนทุก 4 ห้อง) */
const QUAL={m:[0,3,7],M:[0,4,7],dim:[0,3,6],M7:[0,4,7,11],m7:[0,3,7,10]};
const MOODS={
 dark:{bpm:78,key:45,ch:[[0,'m'],[-4,'M'],[3,'M'],[-2,'M']],pad:'sawtooth',lp:900,bass:'half',drum:'pulse'},
 tense:{bpm:118,key:45,ch:[[0,'m'],[0,'m'],[1,'M'],[-1,'dim']],pad:'sawtooth',lp:1300,bass:'16',drum:'tense'},
 mystery:{bpm:92,key:50,ch:[[0,'m'],[5,'m'],[-2,'M'],[0,'m']],pad:'triangle',lp:1200,bass:'half',arp:{w:'sine',div:2,oct:2,v:.55},drum:'soft'},
 sad:{bpm:68,key:45,ch:[[0,'m'],[-4,'M'],[3,'M'],[-2,'M']],pad:'triangle',lp:1000,bass:'whole',arp:{w:'triangle',div:2,oct:2,v:.6}},
 happy:{bpm:116,key:48,ch:[[0,'M'],[7,'M'],[9,'m'],[5,'M']],pad:'triangle',lp:2500,bass:'beat',arp:{w:'square',div:2,oct:2,v:.3},drum:'pop'},
 comedy:{bpm:132,key:48,ch:[[0,'M'],[5,'M'],[7,'M'],[0,'M']],bass:'oompah',arp:{w:'triangle',div:1,oct:2,v:.65,st:1},drum:'pop'},
 epic:{bpm:90,key:43,ch:[[0,'m'],[-4,'M'],[-2,'M'],[3,'M']],pad:'sawtooth',lp:1700,bass:'beat',arp:{w:'sawtooth',div:2,oct:1,v:.25},drum:'epic'},
 horror:{bpm:58,key:38,ch:[[0,'m'],[1,'m'],[0,'m'],[6,'dim']],pad:'sawtooth',lp:480,bass:'drone',arp:{w:'sine',div:.5,oct:3,v:.3,rnd:1},drum:'heart'},
 chill:{bpm:84,key:53,ch:[[0,'M7'],[9,'m7'],[5,'M7'],[7,'M']],pad:'triangle',lp:1500,bass:'half',arp:{w:'sine',div:2,oct:1,v:.5},drum:'soft'},
 retro:{bpm:128,key:48,ch:[[0,'M'],[9,'m'],[5,'M'],[7,'M']],bass:'8sq',arp:{w:'square',div:4,oct:2,v:.28},drum:'chip'}
};
function renderMusic(x,dest,mood,dur){const M=MOODS[mood];if(!M)return;const spb=60/M.bpm,bar=spb*4,R=rng(mood.length*31);
 for(let b=0;b*bar<dur;b++){const t0=b*bar,[root,q]=M.ch[b%M.ch.length],tones=QUAL[q].map(i=>M.key+12+root+i),bassN=M.key+root;
  if(M.pad)tones.forEach((n,k)=>{tone(x,dest,{w:M.pad,f:mtof(n),det:k%2?7:-7,t:t0,dur:bar,a:.35,r:.5,v:.09/tones.length*3,lp:M.lp})});
  const bs=(t,d,n,v,w)=>{if(t<dur)tone(x,dest,{w:w||'triangle',f:mtof(n??bassN),t,dur:d,a:.01,r:.06,v:v??.32,lp:700})};
  switch(M.bass){case'whole':bs(t0,bar*.95);break;case'half':bs(t0,bar/2*.9);bs(t0+bar/2,bar/2*.9);break;case'beat':for(let i=0;i<4;i++)bs(t0+i*spb,spb*.8);break;
   case'16':for(let i=0;i<16;i++)bs(t0+i*spb/4,spb/4*.6,bassN+(i%8===7?12:0),.24,'sawtooth');break;
   case'oompah':for(let i=0;i<4;i++)bs(t0+i*spb,spb*.35,i%2?bassN+7:bassN,.34);break;
   case'8sq':for(let i=0;i<8;i++)bs(t0+i*spb/2,spb/2*.5,bassN+(i%2?12:0),.16,'square');break;
   case'drone':tone(x,dest,{w:'sawtooth',f:mtof(bassN),t:t0,dur:bar,a:.6,r:.6,v:.16,lp:260});break}
  if(M.arp){const A=M.arp,n=Math.round(4*A.div),st=bar/n;for(let i=0;i<n;i++){const t=t0+i*st;if(t>=dur)break;if(A.rnd&&R()<.55)continue;const nn=tones[A.rnd?Math.floor(R()*tones.length):i%tones.length]+12*(A.oct-1)+(i%(tones.length*2)>=tones.length?12:0);tone(x,dest,{w:A.w,f:mtof(nn),t,dur:A.st?st*.3:st*.7,a:.005,r:.12,v:.07*A.v*2,lp:A.w==='sine'?0:3200})}}
  for(let i=0;i<4;i++){const t=t0+i*spb;if(t>=dur)break;switch(M.drum){
   case'pulse':if(i%2===0)kick(x,dest,t,.35);break;
   case'tense':kick(x,dest,t,.4);hat(x,dest,t+spb/2,.12);hat(x,dest,t,.08);break;
   case'soft':if(i%2===0)kick(x,dest,t,.3);hat(x,dest,t+spb/2,.06);break;
   case'pop':if(i%2===0)kick(x,dest,t,.45);else snare(x,dest,t,.22);hat(x,dest,t+spb/2,.09);break;
   case'epic':if(i!==1)kick(x,dest,t,.55);if(i===3){snare(x,dest,t,.25);kick(x,dest,t+spb/2,.4)}break;
   case'heart':if(i===0)SFX.heart(x,dest,t,.35);break;
   case'chip':if(i%2===0)tone(x,dest,{w:'square',f:120,f2:50,glide:.08,t,dur:.02,v:.25,dec:.1});else noise(x,dest,{ft:'highpass',f:3000,t,dur:.08,v:.16});break}}
 }}

/* ---------- เหตุการณ์เสียงบนไทม์ไลน์ ---------- */
const mixOf=r=>Object.assign({mood:'auto',vol:'mid',sfx:true},r.mix||{});
function moodOf(r){const m=mixOf(r).mood;return m==='auto'?(MOOD_OF_STYLE[r.style]||'dark'):m}
const TR_SFX={slide:'whoosh',zoom:'whoosh',wipe:'swish',push_up:'whoosh',spin:'whoosh',iris:'swish',flash:'hit',glitch:'glitch',shake_cut:'boom',blink:'click'};
const CARD_SFX={bignumber:'ding',stamp:'stamp',question:'boing',title:'swish',warning:'hit',location:'click',subscribe:'pop',compare:'whoosh',timeline:'tick'};
function sfxEvents(tl){const r=tl.r,mx=mixOf(r),off=new Set(mx.off||[]),out=[];
 if(mx.sfx!==false){
  tl.scenes.forEach((s,i)=>{const tr=s.tr||(i?'cut':'fade');if(i&&TR_SFX[tr])out.push({t:s.start,type:TR_SFX[tr],key:'tr'+i});
   (s.cards||[]).forEach((c,j)=>out.push({t:c.t0,type:CARD_SFX[c.type]||'pop',key:'cd'+i+'_'+j}));
   if(['zoom_punch','crash_zoom'].includes(s.shot))out.push({t:s.punchT,type:'boom',key:'pu'+i})});
  out.push({t:tl.endStart,type:'bell',key:'end'});
 }
 const auto=out.filter(e=>!off.has(e.key)).map(e=>({...e,auto:true}));
 (r.sfx||[]).forEach((e,i)=>{const s=tl.scenes[clamp(e.sc|0,0,tl.scenes.length-1)];auto.push({t:Math.max(0,s.start+(+e.off||0)),type:e.type,ui:i})});
 return auto.filter(e=>e.t<tl.dur);
}

/* ---------- เรนเดอร์ "ชั้นเพลง+เอฟเฟกต์" ครั้งเดียว เก็บไว้ใช้ทั้งตอนเล่นและ export ---------- */
const SR=44100;let BED={key:'',buf:null,job:null},bedTimer=null;
function bedKey(){const tl=App.tl;if(!tl)return'';const ev=sfxEvents(tl).map(e=>e.type+(e.t).toFixed(2)).join(',');return[moodOf(tl.r),mixOf(tl.r).vol,tl.dur.toFixed(2),ev,App.env?App.env.length:0].join('|')}
async function renderBed(){const tl=App.tl,r=tl.r,mood=moodOf(r),ev=sfxEvents(tl),dur=tl.dur;if(mood==='none'&&!ev.length)return null;
 const x=new OfflineAudioContext(2,Math.ceil(dur*SR),SR);const comp=x.createDynamicsCompressor();comp.threshold.value=-10;comp.ratio.value=8;comp.connect(x.destination);
 if(mood!=='none'&&MOODS[mood]){const base=VOLV[mixOf(r).vol]||.14,mg=x.createGain(),duck=x.createGain(),pre=x.createGain();pre.gain.value=2;
  renderMusic(x,pre,mood,dur);pre.connect(duck);duck.connect(mg);mg.connect(comp);
  const N=Math.max(2,Math.ceil(dur*20)),cv=new Float32Array(N);let lv=base;
  for(let i=0;i<N;i++){const t=i/20;let talk=false;if(App.env){for(let k=-3;k<=3;k++){const e=App.env[Math.floor((t+k*.05)*50)];if(e>.12){talk=true;break}}}else talk=tl.words.some(w=>t>=w.s-.1&&t<w.e+.1);
   let tgt=talk?base*.5:base;if(t<1)tgt*=t;if(t>dur-2)tgt*=Math.max(0,(dur-t)/2);lv+=(tgt-lv)*(tgt<lv?.5:.18);cv[i]=lv}
  mg.gain.value=1;duck.gain.setValueCurveAtTime(cv,0,dur)}
 if(ev.length){const sg=x.createGain();sg.gain.value=.4;sg.connect(comp);ev.forEach(e=>{const f=SFX[e.type];if(f)f(x,sg,Math.max(0,e.t),1)})}
 return await x.startRendering();
}
async function ensureBed(){if(!App.tl)return null;const k=bedKey();if(BED.key===k&&!BED.job)return BED.buf;if(BED.job&&BED.jobKey===k)return BED.job;
 const job=renderBed().then(b=>{if(BED.jobKey===k){BED.buf=b;BED.key=k;BED.job=null}return b}).catch(e=>{console.warn(e);BED.job=null;return null});BED.job=job;BED.jobKey=k;return job}
function bedDirty(){clearTimeout(bedTimer);bedTimer=setTimeout(()=>{if(!playing)ensureBed()},900)}
/* เสียงสุดท้ายสำหรับ export: พากย์ + เพลง + เอฟเฟกต์ */
async function finalMix(){const bed=await ensureBed(),v=App.audio;if(!bed)return v;const dur=App.tl.dur;
 const x=new OfflineAudioContext(2,Math.ceil(dur*SR),SR);const comp=x.createDynamicsCompressor();comp.threshold.value=-3;comp.ratio.value=20;comp.attack.value=.003;comp.release.value=.15;comp.connect(x.destination);
 if(v){const s=x.createBufferSource();s.buffer=v;s.connect(comp);s.start(0)}const b=x.createBufferSource();b.buffer=bed;b.connect(comp);b.start(0);return await x.startRendering()}
window.finalMix=finalMix;

/* ---------- เล่นตัวอย่างพร้อมเพลง ---------- */
let bedN=null,starting=false;
play=async function(){if(!App.tl||playing||starting)return;starting=true;
 try{ac=ac||new AudioContext();ac.resume();$('#play').textContent='…';let bed=null;try{bed=await ensureBed()}catch(_){}
  if(playing)return;playing=true;$('#play').textContent='❚❚';const st=ac.currentTime+.05;
  if(App.audio&&tOff<App.audio.duration){srcN=ac.createBufferSource();srcN.buffer=App.audio;srcN.connect(ac.destination);srcN.start(st,tOff)}
  if(bed&&tOff<bed.duration){bedN=ac.createBufferSource();bedN.buffer=bed;bedN.connect(ac.destination);bedN.start(st,tOff)}
  t0=st-tOff;loop()}finally{starting=false}};
const _stop0=stop;
stop=function(){if(bedN){try{bedN.stop()}catch(_){}bedN=null}_stop0()};
function previewSfx(type){ac=ac||new AudioContext();ac.resume();const f=SFX[type];if(f){const g=ac.createGain();g.gain.value=.5;g.connect(ac.destination);f(ac,g,ac.currentTime+.03,1)}}

/* ---------- แก้เวลาในหน้าตัดต่อ → ใส่ลงไทม์ไลน์ ---------- */
const r2=v=>Math.round(v*100)/100;
function applyEdits(tl,r){const sc=tl.scenes,n=sc.length,orig=sc.map(s=>s.start);
 for(let i=1;i<n;i++){const nd=+((r.scenes[i]||{}).nudge)||0;if(nd){const lo=sc[i-1].start+.3,hi=(i+1<n?orig[i+1]:tl.endStart)-.3;sc[i].start=clamp(orig[i]+nd,lo,Math.max(lo,hi))}}
 for(let i=0;i<n;i++){const s=sc[i];s.end=i<n-1?sc[i+1].start:tl.endStart;(s.cards||[]).forEach(c=>{if(c.t0<s.start)c.t0=s.start+.1;if(!c.until)c.t1=s.end});if(s.punchT<s.start)s.punchT=s.start+.2}
 const idx=new Map(tl.words.map((w,i)=>[w,i])),fx=r.subFx||{},off=+r.subOffset||0;
 tl.phrases.forEach(p=>{p.k=idx.get(p.ws[0]);const f=fx[p.k]||{},d=off+(+f.dt||0);if(d){p.s=Math.max(0,p.s+d);p.e+=d;p.ws=p.ws.map(w=>({...w,s:w.s+d,e:w.e+d}))}if(f.de)p.e=Math.max(p.s+.3,p.e+(+f.de));if(f.txt!=null)p.txt=f.txt;if(f.hot!=null)p.hot=f.hot});
 return tl}
const _buildTL0=buildTL;
buildTL=function(r,times,ad){return applyEdits(_buildTL0(r,times,ad),r)};
/* ซับ: ข้อความที่แก้เอง / บังคับปกติ / บังคับเด้ง */
function plainSub(c,ph,t,pop){const a=clamp((t-ph.s)/.18,0,1)*clamp((ph.e-t)/.15,0,1);const txt=ph.txt!=null?ph.txt:ph.ws.map(w=>w.w).join('');if(!txt.trim())return;
 c.save();c.globalAlpha=a;c.textBaseline='middle';c.textAlign='center';c.lineJoin='round';const sz=pop?88:72;c.font=`${pop?800:700} ${sz}px ${FONT}`;const L=wrapLines(c,txt,920).slice(0,2),y0=1330-(L.length-1)*sz*.62,s=pop?lerp(.6,1,eob(clamp((t-ph.s)/.25,0,1))):1;
 L.forEach((l,i)=>{c.save();c.translate(540,y0+i*sz*1.25+(pop?0:(1-a)*12));c.scale(s,s);c.lineWidth=pop?16:12;c.strokeStyle='rgba(0,0,0,.85)';c.strokeText(l,0,0);c.fillStyle=pop?'#ffd400':'#fff';c.fillText(l,0,0);c.restore()});c.restore()}
const _drawSubs0=drawSubs;
drawSubs=function(c,tl,t,style){const ph=tl.phrases.find(p=>t>=p.s&&t<p.e);if(!ph)return;
 if(ph.txt!=null)return plainSub(c,ph,t,ph.hot===true);
 if(ph.hot===false&&style!=='single')return plainSub(c,ph,t,false);
 if(ph.hot===true&&(style==='auto'||style==='white'))return _drawSubs0(c,tl,t,'red_pill');
 return _drawSubs0(c,tl,t,style)};

/* ---------- ย้อนกลับ / ทำซ้ำ (จับทุกการแก้ ไม่ว่าแก้จากหน้าไหน) ---------- */
let undoS=[],redoS=[],lastSnap=null,lastPush=0,undoing=false;
const _retime0=retime;
retime=function(){if(App.r&&!undoing){const s=JSON.stringify(App.r);if(lastSnap!==null&&s!==lastSnap){const tn=Date.now();if(tn-lastPush>400){undoS.push(lastSnap);if(undoS.length>80)undoS.shift();redoS=[]}lastPush=tn}lastSnap=s}
 _retime0();tlRender();bedDirty()};
const _loadRecipe0=loadRecipe;
loadRecipe=function(txt,silent){undoS=[];redoS=[];lastSnap=null;TL.sel=null;return _loadRecipe0(txt,silent)};
window.loadRecipe=loadRecipe;
function restore(s){undoing=true;try{App.r=JSON.parse(s);lastSnap=s;const sb=App.r.subs||{};App.opt.subOn=sb.on!==false;App.opt.subStyle=sb.style||App.opt.subStyle;$('#subOn').checked=App.opt.subOn;$('#subStyle').value=App.opt.subStyle;
 $('#rcp').value=JSON.stringify(App.r,null,1);bgCache.clear();retime();buildEditor()}finally{undoing=false}}
function undo(){if(!undoS.length||!App.r)return;stop();redoS.push(JSON.stringify(App.r));restore(undoS.pop())}
function redo(){if(!redoS.length||!App.r)return;stop();undoS.push(JSON.stringify(App.r));restore(redoS.pop())}

/* ---------- หน้าตัดต่อ (ไทม์ไลน์หลายแถบ แบบ CapCut) ---------- */
const TL={pps:/Android|iPhone/i.test(navigator.userAgent)?40:60,sel:null,drag:null};
const ZOOMS=[12,20,30,40,60,90,140];
const ROWS={ruler:[0,18],scene:[20,34],sub:[57,34],voice:[94,28],music:[125,22],sfx:[150,28]},TLH=181,LAB=[['scene','ฉาก'],['sub','ซับ'],['voice','พากย์'],['music','เพลง'],['sfx','ซาวด์']];
function tlInit(){
 const st=document.createElement('style');st.textContent=`
.grid>div{min-width:0}#tlCard{max-width:100%}.tlg{max-width:100%}#tlCard .tlbar{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}#tlCard .tlbar .b{padding:7px 10px;margin:0}
.tlg{display:flex;border:1px solid var(--ln);border-radius:10px;overflow:hidden;background:#0d1019}
.tll{flex:none;width:50px;position:relative;height:${TLH}px;border-right:1px solid var(--ln);background:#111522}.tll div{position:absolute;left:5px;font-size:11px;color:var(--mu)}
.tlw{flex:1;overflow-x:auto;overflow-y:hidden;position:relative;touch-action:pan-x;-webkit-overflow-scrolling:touch}
.tli{position:relative;height:${TLH}px}
.blk{position:absolute;border-radius:7px;font-size:11px;line-height:1.25;padding:3px 5px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:#fff;cursor:pointer;user-select:none;-webkit-user-select:none}
.blk.sc{background:#2d3f6b;border:1px solid #4b63a0}.blk.su{background:#5a2730;border:1px solid #a33a48}.blk.su.ed{z-index:2;background:#6b4a17;border-color:#d39a2c}.blk.su.hot{box-shadow:inset 0 -3px 0 #ffd400}
.blk.mz{background:#1f4d3a;border:1px solid #2f8a62}.blk.fx{background:#4a2f6b;border:1px solid #a070e6;padding:3px 0;text-align:center;width:26px}.blk.fx.au{opacity:.6;border-style:dashed}
.blk.sel{outline:3px solid #fff;z-index:3;touch-action:none}
.tlhd{position:absolute;top:0;width:2px;height:${TLH}px;background:#ffd400;z-index:4;pointer-events:none}
.tlrl{position:absolute;top:0;height:16px;font-size:10px;color:var(--mu);border-left:1px solid #39405a;padding-left:2px}
#tlPanel{margin-top:8px;font-size:13px}#tlPanel .row{margin-top:4px}#tlPanel .b{margin:0}#tlPanel .in{margin:4px 0}
#tlPanel b.t{color:var(--ac)}`;document.head.append(st);
 const card=el('div',{className:'card hide',id:'tlCard'});
 card.innerHTML=`<h3>🎬 หน้าตัดต่อ</h3><div class="tlbar"><button class="b" id="tlUndo">↶ ย้อน</button><button class="b" id="tlRedo">↷ ทำซ้ำ</button><button class="b" id="tlZo">🔍−</button><button class="b" id="tlZi">🔍+</button><button class="b" id="tlAdd">+ เสียงเอฟเฟกต์</button></div>
<div class="tlg"><div class="tll">${LAB.map(([k,l])=>`<div style="top:${ROWS[k][0]+ROWS[k][1]/2-8}px">${l}</div>`).join('')}</div><div class="tlw" id="tlW"><div class="tli" id="tlI"></div></div></div>
<div class="row" id="tlMix"></div><div id="tlPanel"></div>`;
 const pvCard=$('#pv').closest('.card');pvCard.after(card);
 $('#tlUndo').onclick=undo;$('#tlRedo').onclick=redo;
 $('#tlZo').onclick=()=>tlZoom(-1);$('#tlZi').onclick=()=>tlZoom(1);
 $('#tlAdd').onclick=()=>{if(!App.tl)return;const t=now();const i=sceneAt(t);App.r.sfx=App.r.sfx||[];App.r.sfx.push({sc:i,off:r2(t-App.tl.scenes[i].start),type:'pop'});TL.sel={k:'sfx',i:App.r.sfx.length-1};retime()};
 const I=$('#tlI');I.addEventListener('pointerdown',tlDown);I.addEventListener('pointermove',tlMove);I.addEventListener('pointerup',tlUp);I.addEventListener('pointercancel',()=>{TL.pick=null;TL.tap=null;if(TL.drag){TL.drag=null;tlRender()}});
 const _draw0=draw;draw=function(){_draw0();tlHead()};
}
function tlZoom(d){const w=$('#tlW'),tc=(w.scrollLeft+w.clientWidth/2)/TL.pps;let k=ZOOMS.indexOf(TL.pps);if(k<0)k=3;TL.pps=ZOOMS[clamp(k+d,0,ZOOMS.length-1)];tlRender();w.scrollLeft=tc*TL.pps-w.clientWidth/2}
const sceneAt=t=>{const s=App.tl.scenes;let i=0;for(let k=0;k<s.length;k++)if(t>=s[k].start)i=k;return i};
function tlHead(){const h=$('#tlHd');if(!h||!App.tl)return;const t=now(),x=t*TL.pps;h.style.left=x+'px';if(playing){const w=$('#tlW');if(x>w.scrollLeft+w.clientWidth-30||x<w.scrollLeft)w.scrollLeft=x-30}}
function bk(cls,row,t0,t1,txt,data,minW){const[y,h]=ROWS[row];const d=el('div',{className:'blk '+cls,textContent:txt});d.style.cssText=`left:${t0*TL.pps}px;top:${y}px;height:${h}px;width:${Math.max(minW||8,(t1-t0)*TL.pps-2)}px`;Object.assign(d.dataset,data);if(TL.sel&&Object.keys(TL.sel).every(k=>String(TL.sel[k])===d.dataset[k]))d.classList.add('sel');return d}
function tlRender(){const card=$('#tlCard');if(!card)return;const tl=App.tl;if(!tl||!App.r){card.classList.add('hide');return}card.classList.remove('hide');
 const I=$('#tlI'),pps=TL.pps,W_=tl.dur*pps+60;I.innerHTML='';I.style.width=W_+'px';
 const step=pps>=60?1:pps>=30?2:pps>=20?5:10;for(let s=0;s<tl.dur;s+=step){const d=el('div',{className:'tlrl',textContent:s%(step*(pps<30?1:5))===0||step>=5?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:''});d.style.left=s*pps+'px';I.append(d)}
 tl.scenes.forEach((s,i)=>I.append(bk('sc','scene',s.start,s.end,`${i+1} ${s.text||''}`,{k:'scene',i})));
 I.append(bk('sc','scene',tl.endStart,tl.dur,'การ์ดจบ',{k:'end'}));
 tl.phrases.forEach(p=>{const ed=p.txt!=null||((App.r.subFx||{})[p.k]||{}).dt;I.append(bk('su'+(ed?' ed':'')+(p.hot===true?' hot':''),'sub',p.s,p.e,p.txt!=null?p.txt:p.ws.map(w=>w.w).join(''),{k:'sub',key:p.k}))});
 if(App.env){const[y,h]=ROWS.voice,cw=Math.min(8000,Math.ceil(tl.dur*pps)),cv=el('canvas');cv.width=cw;cv.height=h*2;cv.style.cssText=`position:absolute;left:0;top:${y}px;width:${tl.dur*pps}px;height:${h}px;pointer-events:none`;const x=cv.getContext('2d');x.fillStyle='#3fb0d9';const n=App.env.length;for(let px=0;px<cw;px++){const t=px/cw*tl.dur;const e=Math.min(1.2,App.env[Math.min(n-1,Math.floor(t*50))]||0);const hh=Math.max(1,e*h*.85);x.fillRect(px,h-hh,1,hh*2)}I.append(cv)}
 else{const d=bk('mz','voice',0,tl.endStart,'ยังไม่ได้ใส่เสียงพากย์',{k:'none'});d.style.background='#222838';d.style.borderColor='#333';I.append(d)}
 const mood=moodOf(App.r);I.append(bk('mz','music',0,tl.dur,mood==='none'?'ไม่มีเพลง':'♪ '+((MOOD_LIST.find(m=>m[0]===mood)||[])[1]||mood),{k:'music'}));
 sfxEvents(tl).forEach(e=>{const d=bk('fx'+(e.auto?' au':''),'sfx',e.t-.0,e.t,'♪',e.auto?{k:'asfx',key:e.key}:{k:'sfx',i:e.ui},26);d.style.width='26px';d.style.left=(e.t*pps-13)+'px';d.title=SFX_NAME[e.type]||e.type;I.append(d)});
 I.append(el('div',{className:'tlhd',id:'tlHd'}));tlHead();
 $('#tlUndo').disabled=!undoS.length;$('#tlRedo').disabled=!redoS.length;tlMix();tlPanel()}
function tlMix(){const m=$('#tlMix');m.innerHTML='';const mx=mixOf(App.r);const set=(k,v)=>{App.r.mix={...mixOf(App.r),[k]:v};retime()};
 const ck=el('input',{type:'checkbox',checked:mx.sfx!==false});ck.onchange=()=>set('sfx',ck.checked);
 m.append(sel(MOOD_LIST,mx.mood,v=>set('mood',v)),sel(VOL_LIST,mx.vol,v=>set('vol',v)),el('label',{},ck,' เสียงเอฟเฟกต์อัตโนมัติ'))}
/* แตะ = เลือก, แตะค้างที่แถบที่เลือกแล้วลาก = เลื่อนเวลา */
function tlDown(e){const b=e.target.closest('.blk'),I=$('#tlI');
 if(!b){const x=e.clientX-I.getBoundingClientRect().left;TL.tap={x:e.clientX,t:x/TL.pps};return}
 const ds=b.dataset,canDrag=b.classList.contains('sel')&&(ds.k==='sub'||ds.k==='sfx'||(ds.k==='scene'&&+ds.i>0));
 if(canDrag){TL.drag={b,x0:e.clientX,left:parseFloat(b.style.left),moved:false};b.setPointerCapture(e.pointerId);e.preventDefault();return}
 TL.pick={ds:{...ds},x:e.clientX}}
function tlMove(e){const d=TL.drag;if(!d)return;const dx=e.clientX-d.x0;if(Math.abs(dx)>3)d.moved=true;d.b.style.left=(d.left+dx)+'px'}
function tlUp(e){
 if(TL.drag){const d=TL.drag;TL.drag=null;const dt=r2((e.clientX-d.x0)/TL.pps);if(!d.moved||!dt){tlRender();return}const ds=d.b.dataset,r=App.r;
  if(ds.k==='scene'){const sc=r.scenes[+ds.i];sc.nudge=r2((+sc.nudge||0)+dt)}
  else if(ds.k==='sub'){r.subFx=r.subFx||{};const f=r.subFx[ds.key]=r.subFx[ds.key]||{};f.dt=r2((+f.dt||0)+dt)}
  else if(ds.k==='sfx'){moveSfx(+ds.i,dt)}
  stop();retime();return}
 if(TL.pick){const p=TL.pick;TL.pick=null;if(Math.abs(e.clientX-p.x)>8)return;const ds=p.ds;if(ds.k==='none')return;
  TL.sel=ds.k==='scene'?{k:'scene',i:ds.i}:ds.k==='sub'?{k:'sub',key:ds.key}:ds.k==='sfx'?{k:'sfx',i:ds.i}:ds.k==='asfx'?{k:'asfx',key:ds.key}:{k:ds.k};
  const tl=App.tl;let t=null;if(ds.k==='scene')t=tl.scenes[+ds.i].start+.05;else if(ds.k==='sub'){const ph=tl.phrases.find(p=>String(p.k)===ds.key);if(ph)t=ph.s+.05}else if(ds.k==='end')t=tl.endStart+.5;
  if(t!=null){stop();tOff=t;draw()}tlRender();return}
 if(TL.tap){const p=TL.tap;TL.tap=null;if(Math.abs(e.clientX-p.x)>8)return;stop();tOff=clamp(p.t,0,App.tl.dur-.01);draw()}}
function moveSfx(i,dt){const r=App.r,e=r.sfx[i];if(!e)return;const tl=App.tl;const t=Math.max(0,tl.scenes[clamp(e.sc|0,0,tl.scenes.length-1)].start+(+e.off||0)+dt);const k=sceneAt(t);e.sc=k;e.off=r2(t-tl.scenes[k].start)}
/* แผงแก้ของที่เลือก */
function tlPanel(){const P=$('#tlPanel');P.innerHTML='';const s=TL.sel,r=App.r,tl=App.tl;
 const row=(...k)=>el('div',{className:'row'},...k),info=h=>{const d=el('div');d.innerHTML=h;return d};
 if(!s){P.append(info('<span class="mu">แตะแถบเพื่อเลือก · แตะแถบที่เลือกแล้วค้างไว้แล้วลากเพื่อเลื่อนเวลา · แตะที่ว่างเพื่อกระโดดไปเวลานั้น</span>'),row(btn('ซับทั้งคลิปเร็วขึ้น 0.1 วิ',()=>{r.subOffset=r2((+r.subOffset||0)-.1);retime()}),btn('ช้าลง 0.1 วิ',()=>{r.subOffset=r2((+r.subOffset||0)+.1);retime()})),info(`<span class="mu">ซับทั้งคลิปเลื่อนอยู่ ${(+r.subOffset||0).toFixed(1)} วินาที</span>`));return}
 const close=btn('✕ ปิด',()=>{TL.sel=null;tlRender()});
 if(s.k==='scene'){const i=+s.i,sc=r.scenes[i],t=tl.scenes[i];if(!sc){TL.sel=null;return tlPanel()}
  P.append(info(`<b class="t">ฉาก ${i+1}</b> <span class="mu">${t.start.toFixed(1)}–${t.end.toFixed(1)} วิ</span><div class="mu">${(sc.text||'').slice(0,80)}</div>`));
  const nd=v=>{sc.nudge=r2((+sc.nudge||0)+v);if(!sc.nudge)delete sc.nudge;retime()};
  if(i>0)P.append(row(btn('◀ เริ่มเร็วขึ้น 0.1',()=>nd(-.1)),btn('เริ่มช้าลง 0.1 ▶',()=>nd(.1)),btn('คืนเวลาเดิม',()=>{delete sc.nudge;retime()})));
  else P.append(info('<span class="mu">ฉากแรกเริ่มที่ 0 วินาทีเสมอ</span>'));
  const trSel=sel(typeof TR_LIST!=='undefined'?TR_LIST:[['cut','ตัด'],['fade','จาง']],sc.tr||(i?'cut':'fade'),v=>{sc.tr=v;retime()});
  P.append(row(el('span',{className:'mu',textContent:'เปลี่ยนเข้าฉาก'}),trSel),row(btn('✏️ แก้ภาพ/กล้อง/ท่าของฉากนี้',()=>{buildEditorKeep(i);$('#edCard').scrollIntoView({behavior:'smooth',block:'start'})}),close));return}
 if(s.k==='sub'){const ph=tl.phrases.find(p=>String(p.k)===String(s.key));if(!ph){TL.sel=null;return tlPanel()}r.subFx=r.subFx||{};const key=s.key,f=()=>r.subFx[key]=r.subFx[key]||{},clean=()=>{const o=r.subFx[key];if(o&&!Object.keys(o).length)delete r.subFx[key]};
  const orig=ph.ws.map(w=>w.w).join(''),inp=el('input',{className:'in',value:ph.txt!=null?ph.txt:orig});
  inp.onchange=()=>{const v=inp.value;if(v===orig)delete f().txt;else f().txt=v;clean();retime()};
  const mv=(k,v)=>{const o=f();o[k]=r2((+o[k]||0)+v);if(!o[k])delete o[k];clean();retime()};
  const hot=ph.hot===true?'pop':ph.hot===false?'plain':'auto';
  P.append(info(`<b class="t">ซับ</b> <span class="mu">${ph.s.toFixed(1)}–${ph.e.toFixed(1)} วิ</span>`),inp,
   row(btn('◀ 0.1',()=>mv('dt',-.1)),btn('0.1 ▶',()=>mv('dt',.1)),btn('สั้นลง',()=>mv('de',-.2)),btn('ยาวขึ้น',()=>mv('de',.2))),
   row(el('span',{className:'mu',textContent:'แบบซับ'}),sel([['auto','ตามสไตล์คลิป'],['plain','ปกติ'],['pop','เด้ง ตื่นเต้น']],hot,v=>{if(v==='auto')delete f().hot;else f().hot=v==='pop';clean();retime()}),btn('คืนค่าเดิม',()=>{delete r.subFx[key];retime()}),close));return}
 if(s.k==='sfx'){const e=(r.sfx||[])[+s.i];if(!e){TL.sel=null;return tlPanel()}
  P.append(info('<b class="t">เสียงเอฟเฟกต์</b>'),row(sel(SFX_LIST,e.type,v=>{e.type=v;previewSfx(v);retime()}),btn('▶ ฟัง',()=>previewSfx(e.type))),
   row(btn('◀ 0.1',()=>{moveSfx(+s.i,-.1);retime()}),btn('0.1 ▶',()=>{moveSfx(+s.i,.1);retime()}),btn('🗑 ลบ',()=>{r.sfx.splice(+s.i,1);TL.sel=null;retime()}),close));return}
 if(s.k==='asfx'){const e=sfxEvents(tl).find(x=>x.key===s.key);if(!e){TL.sel=null;return tlPanel()}const offL=()=>{const m=mixOf(r);m.off=[...new Set([...(m.off||[]),s.key])];r.mix=m};
  P.append(info(`<b class="t">เสียงอัตโนมัติ:</b> ${SFX_NAME[e.type]||e.type} <span class="mu">${e.t.toFixed(1)} วิ</span>`),
   row(btn('▶ ฟัง',()=>previewSfx(e.type)),btn('ปิดเสียงนี้',()=>{offL();TL.sel=null;retime()}),btn('ย้าย/เปลี่ยนเอง',()=>{offL();const k=sceneAt(e.t);r.sfx=r.sfx||[];r.sfx.push({sc:k,off:r2(e.t-tl.scenes[k].start),type:e.type});TL.sel={k:'sfx',i:r.sfx.length-1};retime()}),close));return}
 if(s.k==='music'){P.append(info('<b class="t">เพลงประกอบ</b> <span class="mu">เพลงสร้างในเครื่อง ลดเสียงให้เองตอนมีคนพูด</span>'),row(btn('▶ ฟังจากตรงนี้',()=>{stop();play()}),close));return}
 if(s.k==='end'){const en=r.end=r.end||{};const hd=el('input',{className:'in',value:en.headline||'',placeholder:'ข้อความใหญ่การ์ดจบ'}),ct=el('input',{className:'in',value:en.cta||'',placeholder:'ข้อความชวนคอมเมนต์'});hd.onchange=()=>{en.headline=hd.value;retime()};ct.onchange=()=>{en.cta=ct.value;retime()};
  P.append(info('<b class="t">การ์ดจบ</b>'),hd,ct,row(btn('สั้นลง',()=>{en.hold=Math.max(2.5,r2((+en.hold||3)-.5));retime()}),btn('ยาวขึ้น',()=>{en.hold=r2((+en.hold||3)+.5);retime()}),el('span',{className:'mu',textContent:`ค้าง ${(+en.hold||3).toFixed(1)} วิ`}),close));return}
 TL.sel=null}

tlInit();if(App.r)retime();
window.TLStudio={undo,redo,ensureBed,finalMix,sfxEvents,TL};
