/* ===== n3d-core.js : แกน 3D / 2.5D แบบ Cel shading (โหลดเมื่อเลือก 2.5D หรือ 3D เท่านั้น) =====
   three.js r170 (lib3d/) + MeshToonMaterial (สีเป็นก้อน 3 ระดับ) + เส้นขอบแบบ inverted hull
   (ความหนาเป็นหน่วยโลก → ใกล้กล้องหนา ไกลบางเอง) + แสงจากหน้าต่าง/โคม + เงาตก
   ตัวละคร: doll = ตุ๊กตา 3D สร้างจากสีของตัวละครเดิม / card = ตัว 2D เดิมเป็นแผ่นกระดาษตั้ง
            robot = RobotExpressive (CC0, Tomás Laulhé) / fox = Fox (CC0 PixelMannen, แอนิเมชัน CC-BY 4.0 @tomkranis)
   วาดทุกอย่างจากเวลา t เท่านั้น (preview กับ export ใช้ฟังก์ชันเดียวกัน) */
import * as THREE from 'three';
import {GLTFLoader} from './lib3d/GLTFLoader.js';
import {clone as skClone} from './lib3d/SkeletonUtils.js';
import {mergeVertices} from './lib3d/BufferGeometryUtils.js';

const cv=document.createElement('canvas');cv.width=540;cv.height=960;
let R=null;
try{R=new THREE.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.outputColorSpace=THREE.SRGBColorSpace}catch(e){console.warn('WebGL ใช้ไม่ได้',e)}
const camera=new THREE.PerspectiveCamera(42,1080/1920,.1,160);
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),lp=(a,b,k)=>a+(b-a)*k,ez=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;

/* ---------- วัสดุ cel ---------- */
const GRAD=(()=>{const t=new THREE.DataTexture(new Uint8Array([95,175,255]),3,1,THREE.RedFormat);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
const MC=new Map();
function toon(col,o={}){const k=col+JSON.stringify(o);if(!o.map&&MC.has(k))return MC.get(k);const m=new THREE.MeshToonMaterial({color:col,gradientMap:GRAD,...o});if(!o.map)MC.set(k,m);return m}
const INK=new THREE.MeshBasicMaterial({color:'#1b1622',side:THREE.BackSide});
let INKK=1;const INKS=[];
function setHull(h){const u=h.userData,t=u.t*INKK;h.visible=INKK>0;h.scale.set(1+2*t/u.sx,1+2*t/u.sy,1+2*t/u.sz)}
/* เส้นขอบ: สำเนาด้านหลังสีหมึก ขยายเพิ่มเท่ากันทุกด้าน t หน่วยโลก */
function ink(m,t){const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();const s=new THREE.Vector3();g.boundingBox.getSize(s);
 const h=new THREE.Mesh(g,INK);h.userData={t,sx:Math.max(1e-3,s.x*m.scale.x),sy:Math.max(1e-3,s.y*m.scale.y),sz:Math.max(1e-3,s.z*m.scale.z)};
 setHull(h);m.add(h);INKS.push(h);return h}
const G={box:new THREE.BoxGeometry(1,1,1),sph:new THREE.SphereGeometry(1,22,16),cyl:new THREE.CylinderGeometry(1,1,1,22),cone:new THREE.ConeGeometry(1,1,18),ico:new THREE.IcosahedronGeometry(1,1),plane:new THREE.PlaneGeometry(1,1)};
const CAPS=new Map();const cap=(r,l)=>{const k=r+'_'+l;if(!CAPS.has(k))CAPS.set(k,new THREE.CapsuleGeometry(r,l,6,14));return CAPS.get(k)};
/* สร้างชิ้นส่วน: geo, สี, ตำแหน่ง, สเกล, พ่อ, ตัวเลือก */
function P(geo,col,pos,scl,par,o={}){const mat=col instanceof THREE.Material?col:toon(col,o.mat||{});const m=new THREE.Mesh(typeof geo==='string'?G[geo]:geo,mat);
 m.position.set(...pos);if(scl)typeof scl==='number'?m.scale.setScalar(scl):m.scale.set(...scl);if(o.rot)m.rotation.set(...o.rot);
 m.castShadow=o.cast!==false;m.receiveShadow=o.recv!==false;if(o.ink!==0)ink(m,o.ink||.028);if(par)par.add(m);return m}

/* ---------- พื้นผิวที่วาดจาก canvas (สร้างครั้งเดียว) ---------- */
function ctex(w,h,fn,rep){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t}
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let x=Math.imul(s^s>>>15,1|s);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
const TX={};
const tx=(k,f)=>TX[k]||(TX[k]=f());
const plank=()=>tx('plank',()=>ctex(256,256,(x,w,h)=>{const R=rnd(3);for(let i=0;i<8;i++){x.fillStyle=`hsl(28,${38+R()*10}%,${40+R()*8}%)`;x.fillRect(0,i*32,w,32);x.fillStyle='rgba(40,20,10,.5)';x.fillRect(0,i*32,w,2);x.fillRect(((i*97)%200)+20,i*32,2,32)}},[3,3]));
const tiles=()=>tx('tile',()=>ctex(128,128,(x,w,h)=>{x.fillStyle='#d9d3c4';x.fillRect(0,0,w,h);x.strokeStyle='#b9b1a0';x.lineWidth=3;x.strokeRect(0,0,64,64);x.strokeRect(64,64,64,64);x.strokeRect(64,0,64,64);x.strokeRect(0,64,64,64)},[6,6]));
const grass=()=>tx('grass',()=>ctex(128,128,(x,w,h)=>{const R=rnd(9);x.fillStyle='#6f9a4c';x.fillRect(0,0,w,h);for(let i=0;i<260;i++){x.fillStyle=R()<.5?'#7fae58':'#5e8a40';x.fillRect(R()*w,R()*h,2,5)}},[10,10]));
const asph=()=>tx('asph',()=>ctex(256,64,(x,w,h)=>{x.fillStyle='#3a3d45';x.fillRect(0,0,w,h);x.fillStyle='#e8dca0';for(let i=0;i<w;i+=64)x.fillRect(i,30,34,5)},[4,1]));
const winTex=(seed,lit)=>tx('win'+seed+lit,()=>ctex(128,256,(x,w,h)=>{const R=rnd(seed);x.fillStyle=lit?'#000':'#8d8a99';x.fillRect(0,0,w,h);for(let r=0;r<10;r++)for(let c=0;c<4;c++){const on=R()<(lit?.55:1);x.fillStyle=lit?(on?(R()<.7?'#ffd27a':'#bfe0ff'):'#000'):'#4d5a73';x.fillRect(10+c*30,10+r*24,20,15)}}));
const shaftTex=()=>tx('shaft',()=>ctex(64,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);const g2=x.createLinearGradient(0,0,w,0);g2.addColorStop(0,'rgba(0,0,0,1)');g2.addColorStop(.25,'rgba(0,0,0,0)');g2.addColorStop(.75,'rgba(0,0,0,0)');g2.addColorStop(1,'rgba(0,0,0,1)');x.globalCompositeOperation='destination-out';x.fillStyle=g2;x.fillRect(0,0,w,h)}));
const poolTex=()=>tx('pool',()=>ctex(128,128,(x,w,h)=>{const g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}));
function shaft(par,col,pos,rot,scl,op){const m=new THREE.Mesh(G.plane,new THREE.MeshBasicMaterial({map:shaftTex(),color:col,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.position.set(...pos);m.rotation.set(...rot);m.scale.set(...scl);par.add(m);return m}
function pool(par,col,pos,r,op){const m=new THREE.Mesh(G.plane,new THREE.MeshBasicMaterial({map:poolTex(),color:col,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(...pos);m.scale.set(r*2,r*2,1);par.add(m);return m}

/* ---------- ฉาก 3D ---------- */
const TOD={day:{sky:'#9fd3f0',fog:'#cfe6f2',hemi:['#eaf6ff','#8a7a63',1.15],key:['#fff1d6',2.6],ink:'#2a2230',win:0},
 evening:{sky:'#f0a070',fog:'#e8a888',hemi:['#ffd0b0','#5a4060',.85],key:['#ffb070',2.4],ink:'#2a1c24',win:.6},
 night:{sky:'#1a1f3d',fog:'#1d2240',hemi:['#7080c0','#201830',.55],key:['#9fb4ff',1.1],ink:'#0c0a12',win:1}};
function lights(sc,tod,keyPos,target=[0,0,0]){const T=TOD[tod];sc.background=new THREE.Color(T.sky);sc.fog=new THREE.Fog(T.fog,14,46);
 sc.add(new THREE.HemisphereLight(T.hemi[0],T.hemi[1],T.hemi[2]));
 const d=new THREE.DirectionalLight(T.key[0],T.key[1]);d.position.set(...keyPos);d.target.position.set(...target);sc.add(d,d.target);
 d.castShadow=true;d.shadow.mapSize.set(1024,1024);const s=d.shadow.camera;s.left=-7;s.right=7;s.top=7;s.bottom=-7;s.near=.5;s.far=40;d.shadow.bias=-.0006;d.shadow.normalBias=.02;d.shadow.radius=4;return d}
function lamp(par,pos,col,int,dist){const p=new THREE.PointLight(col,int,dist,1.6);p.position.set(...pos);par.add(p);return p}

const SETS={
room(s,tod){const T=TOD[tod],n=tod!=='day';
 lights(s,tod,[-5,7,-9],[1,0,0]);
 P('box',toon('#a0714a',{map:plank()}),[0,-.05,0],[16,.1,14],s,{ink:0});
 P('box','#e9d9c0',[0,3,-3.2],[16,6.2,.2],s,{ink:0});P('box','#e0cdb0',[-6,3,0],[.2,6.2,14],s,{ink:0});
 P('box','#c9a982',[0,.12,-3.05],[16,.24,.12],s,{ink:.02});
 /* หน้าต่าง + ม่าน */
 const sky=P('box',toon(n?'#26326a':'#bfe6ff',{emissive:n?'#2a3a80':'#bfe6ff',emissiveIntensity:n?.6:.9}),[-2.6,3.1,-3.08],[2.6,2.4,.04],s,{ink:0,cast:false});
 if(n)P('sph',toon('#fff6d8',{emissive:'#fff6d8',emissiveIntensity:1}),[-3.2,3.7,-3.03],.22,s,{ink:0,cast:false});
 for(const [x,w] of [[-2.6,2.8]])for(const y of [1.85,4.35])P('box','#f2efe8',[x,y,-3],[w,.14,.14],s);
 P('box','#f2efe8',[-3.95,3.1,-3],[.14,2.6,.14],s);P('box','#f2efe8',[-1.25,3.1,-3],[.14,2.6,.14],s);P('box','#f2efe8',[-2.6,3.1,-3],[.08,2.4,.1],s);
 P('box','#b4483e',[-4.3,3.2,-2.95],[.55,3.4,.12],s);P('box','#b4483e',[-.9,3.2,-2.95],[.55,3.4,.12],s);
 shaft(s,n?'#7a8cff':'#fff0c8',[-1.4,1.8,-1.4],[-.55,.35,.25],[2.6,4.8,1],n?.18:.32);pool(s,n?'#8090ff':'#fff2c0',[-1,.02,-.2],1.7,n?.22:.38);
 /* โซฟา โต๊ะ โคม ชั้นหนังสือ พรม รูปติดผนัง ต้นไม้ */
 const so=new THREE.Group();so.position.set(2.1,0,-2.3);s.add(so);
 P('box','#5b6c8f',[0,.3,0],[2.6,.45,.95],so);P('box','#56678a',[0,.8,-.38],[2.6,.75,.25],so);P('box','#4f5f80',[-1.35,.55,0],[.25,.7,.95],so);P('box','#4f5f80',[1.35,.55,0],[.25,.7,.95],so);
 P('box','#e2b25c',[-.6,.72,-.15],[.5,.4,.14],so,{rot:[0,0,.2]});
 P('cyl','#7a5134',[.4,.42,-.9],[.75,.06,.75],s);P('cyl','#5a3a26',[.4,.2,-.9],[.08,.4,.08],s);P('cyl','#d1d8e0',[.25,.52,-.85],[.09,.16,.09],s);
 P('cyl','#3a3a44',[3.9,.9,-2.4],[.04,1.8,.04],s);P('cone','#f3d79a',[3.9,1.95,-2.4],[.38,.45,.38],s,{mat:{emissive:'#f5c46a',emissiveIntensity:n?.9:.2}});
 if(n){lamp(s,[3.9,1.7,-2.1],'#ffb85a',9,9);pool(s,'#ffb860',[3.4,.02,-1.8],1.8,.35)}
 const bs=new THREE.Group();bs.position.set(-4.6,0,-2.7);s.add(bs);P('box','#6e4a30',[0,1.3,0],[1.4,2.6,.5],bs);
 const R=rnd(5),bc=['#c0504a','#4a7ab0','#e0b050','#5a9a6a','#8a5aa0','#e08a50'];for(let r=0;r<3;r++)for(let i=0;i<6;i++)P('box',bc[(r*6+i)%6],[-.5+i*.19,.45+r*.8+R()*.05,.12],[.14,.5+R()*.15,.34],bs,{ink:.012,cast:false});
 P('cyl','#c9564a',[0,.015,-.3],[2.4,.03,1.6],s,{ink:0,cast:false});
 const pc=['#e8e0d0','#f0e8d8'];for(let i=0;i<6;i++)P('box',pc[i%2],[.6+(i%3)*.75,3.1+Math.floor(i/3)*.85,-3.08],[.55,.65,.03],s,{ink:.012,cast:false});
 P('cyl','#b86b40',[-1.3,.3,-2.6],[.25,.6,.25],s);P('ico','#4f8a46',[-1.3,1,-2.6],.5,s);P('ico','#5e9a50',[-1.15,1.4,-2.55],.35,s);
},
street(s,tod){const n=tod!=='day';lights(s,tod,[6,10,4],[0,0,-1]);
 P('box',toon('#ffffff',{map:asph()}),[0,-.06,5],[40,.1,6],s,{ink:0});P('box','#9c9aa4',[0,0,-.5],[40,.12,7],s,{ink:0});P('box','#c6c3cc',[0,.04,2],[40,.08,.25],s,{ink:.02});
 const R=rnd(11);let x=-14;let i=0;
 while(x<14){const w=2+R()*2.2,h=3.5+R()*6,c=['#6b5f7a','#7a6a5c','#5f6f84','#8a6b6b','#5c6a5a'][i%5];
  const tex=winTex(20+i,n),m=toon(c,{map:winTex(20+i,false),emissiveMap:n?tex:null,emissive:n?'#ffffff':'#000000',emissiveIntensity:n?.9:0});
  P('box',m,[x+w/2,h/2,-4.6-R()*1.2],[w-.15,h,2.4],s,{ink:.04});x+=w;i++}
 for(let k=0;k<14;k++){const h=6+R()*12;P('box',n?'#151935':'#a8b8cc',[-26+k*4,h/2,-22],[3.6,h,2],s,{ink:0,cast:false})}
 for(const lx of [-3.6,3.6]){P('cyl','#2e3038',[lx,1.7,-2.6],[.06,3.4,.06],s);P('box','#2e3038',[lx+.35,3.4,-2.6],[.8,.08,.12],s);P('sph',toon('#ffe8b0',{emissive:'#ffd27a',emissiveIntensity:n?1:.1}),[lx+.65,3.3,-2.6],.16,s);
  if(n){lamp(s,[lx+.65,3.1,-2.4],'#ffc070',12,10);pool(s,'#ffc070',[lx+.65,.08,-1.9],2,.35)}}
 const car=new THREE.Group();car.position.set(-3.4,0,3.6);car.rotation.y=.12;s.add(car);P('box','#c94a3c',[0,.6,0],[3,.7,1.5],car);P('box','#c94a3c',[-.2,1.15,0],[1.7,.6,1.35],car);P('box',toon('#9fc6e8',{emissive:'#334',emissiveIntensity:n?.4:0}),[-.2,1.15,0],[1.5,.45,1.4],car,{ink:0});
 for(const [a,b] of [[-1,.7],[1,.7],[-1,-.7],[1,-.7]])P('cyl','#1e1f25',[a,.32,b],[.32,.22,.32],car,{rot:[Math.PI/2,0,0]});
 P('cyl','#4c7a5c',[2.8,.45,-2],[.3,.9,.3],s);P('cyl','#c84a3c',[-1.8,.3,-2.3],[.12,.6,.12],s);
 if(n)stars(s,300);
},
classroom(s,tod){const n=tod!=='day';lights(s,tod,[-10,7,1],[1,0,-1]);
 P('box',toon('#ffffff',{map:tiles()}),[0,-.05,0],[18,.1,14],s,{ink:0});P('box','#e6e3cf',[0,3,-3.4],[18,6.2,.2],s,{ink:0});P('box','#d8d4bd',[-6,3,0],[.2,6.2,14],s,{ink:0});
 P('box','#6a8a6a',[0,1.2,-3.28],[18,.04,.04],s,{ink:0,cast:false});
 P('box','#2f4a3e',[1.2,2.7,-3.25],[4.6,2.1,.08],s,{ink:.03});P('box','#a07850',[1.2,1.6,-3.2],[4.8,.12,.2],s);
 P('box','#f2f2ea',[.2,3,-3.2],[1.6,.05,.02],s,{ink:0,cast:false});P('box','#f2f2ea',[1.6,2.5,-3.2],[1.9,.05,.02],s,{ink:0,cast:false});
 P('cyl','#f4f0e6',[-2.4,4.3,-3.25],[.35,.06,.35],s,{rot:[Math.PI/2,0,0]});
 for(const z of [-2.2,.8,3.6]){P('box',toon(n?'#2a3a7a':'#cdeeff',{emissive:n?'#2a3a7a':'#cdeeff',emissiveIntensity:n?.5:.85}),[-5.88,3,z],[.04,2.2,2],s,{ink:0,cast:false});P('box','#f0ede4',[-5.85,1.85,z],[.14,.12,2.2],s)}
 shaft(s,n?'#7a8cff':'#fff0c8',[-3.8,2,-.6],[0,1.15,.55],[3,5.5,1],n?.14:.3);pool(s,n?'#8090ff':'#fff2c0',[-2.4,.02,.2],2.2,n?.18:.34);
 const desk=(x,z)=>{const g=new THREE.Group();g.position.set(x,0,z);s.add(g);P('box','#c89a62',[0,.75,0],[1.1,.06,.65],g);for(const [a,b] of [[-.48,-.26],[.48,-.26],[-.48,.26],[.48,.26]])P('box','#5a5e6a',[a,.37,b],[.05,.74,.05],g,{ink:.015});P('box','#c89a62',[0,.45,.55],[.6,.05,.5],g);P('box','#c89a62',[0,.75,.8],[.6,.6,.05],g)};
 for(const z of [-2.3,-.9])for(const x of [-3.6,-2.2,2.4,3.8])desk(x,z);desk(-4.6,1.6);desk(4.6,1.6);
 P('box','#8a5a36',[3.6,.5,-2.7],[1.6,1,.8],s);
 for(const x of [-3,0,3]){P('box',toon('#fffbe8',{emissive:'#fff4d0',emissiveIntensity:n?1:.3}),[x,6,-.5],[1.4,.05,.5],s,{ink:0,cast:false});if(n&&x===0)lamp(s,[0,5.4,0],'#fff0d0',10,14)}
},
park(s,tod){const n=tod!=='day';lights(s,tod,[7,9,-6],[0,0,0]);
 P('box',toon('#ffffff',{map:grass()}),[0,-.05,-4],[60,.1,40],s,{ink:0});P('box','#c7a979',[0,0,-.2],[60,.04,2.6],s,{ink:0});
 for(const [x,z,r,c] of [[-14,-24,10,'#5f8f5a'],[6,-28,13,'#6a9c60'],[22,-22,9,'#577f52']])P('sph',n?'#2c3f3a':c,[x,-r*.55,z],r,s,{ink:.08,cast:false});
 const R=rnd(17);const tree=(x,z,k)=>{P('cyl','#6a4a30',[x,.8*k,z],[.16*k,1.6*k,.16*k],s);P('ico','#4f8a46',[x,2*k,z],.95*k,s);P('ico','#5e9c52',[x+.35*k,2.6*k,z+.1],.65*k,s);P('ico','#447a3e',[x-.4*k,2.4*k,z-.2],.6*k,s)};
 for(const [x,z,k] of [[-4.3,-3,1.2],[4.6,-3.6,1.35],[-7.5,-6,1.5],[8,-7,1.6],[-1.5,-9,1.3],[2.5,-12,1.7],[-10,-11,1.8]])tree(x,z,k);
 const b=new THREE.Group();b.position.set(2.4,0,-1.9);s.add(b);P('box','#a8703f',[0,.48,0],[1.8,.08,.5],b);P('box','#a8703f',[0,.85,-.24],[1.8,.4,.06],b);for(const a of [-.75,.75])P('box','#3a3c44',[a,.24,0],[.08,.48,.45],b,{ink:.015});
 for(let i=-12;i<=12;i++)P('box','#e8e0cc',[i*1.1,.45,-5.2],[.1,.9,.1],s,{ink:.015});P('box','#e8e0cc',[0,.7,-5.2],[27,.08,.06],s,{ink:.015});
 if(n){stars(s,420);P('sph',toon('#fff6d8',{emissive:'#fff6d8',emissiveIntensity:1}),[-9,13,-30],1.3,s,{ink:0,cast:false});P('cyl','#2e3038',[-2.8,1.6,-2.2],[.06,3.2,.06],s);P('sph',toon('#ffe8b0',{emissive:'#ffd27a',emissiveIntensity:1}),[-2.8,3.25,-2.2],.2,s);lamp(s,[-2.8,3,-1.9],'#ffc070',10,10);pool(s,'#ffc070',[-2.8,.06,-1.6],2,.32)}
 else for(let i=0;i<6;i++){const cx=-16+i*7+R()*3,cy=10+R()*4,g=new THREE.Group();g.position.set(cx,cy,-26);s.add(g);for(let j=0;j<3;j++)P('sph','#ffffff',[j*1.3-1.3,Math.sin(j*1.7)*.3,0],1+R()*.5,g,{ink:0,cast:false,recv:false,mat:{emissive:'#ffffff',emissiveIntensity:.35}})}
}};
function stars(s,nn){const R=rnd(4),p=new Float32Array(nn*3);for(let i=0;i<nn;i++){p[i*3]=(R()-.5)*120;p[i*3+1]=8+R()*40;p[i*3+2]=-30-R()*20}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));s.add(new THREE.Points(g,new THREE.PointsMaterial({color:'#fff8e0',size:.18,fog:false})))}
export const SET_LIST=[['room','ห้องนั่งเล่น (หน้าต่าง โซฟา โคม)'],['street','ถนนในเมือง (ตึก เสาไฟ รถ)'],['classroom','ห้องเรียน/ออฟฟิศ (แสงหน้าต่าง)'],['park','สวน/ชนบท (ต้นไม้ เนิน)']];
const BG2SET={room_night:'room',bedroom:'room',living_room:'room',kitchen:'room',studio:'room',
 city_night:'street',street_night:'street',rain_street:'street',shop:'street',market:'street',railway:'street',railway_night:'street',train_station:'street',bus_night:'street',police:'street',old_city:'street',cyber:'street',abandoned:'street',
 office:'classroom',classroom:'classroom',classroom_dark:'classroom',corridor:'classroom',hospital:'classroom',lab:'classroom',palace:'classroom',throne:'classroom',wedding:'classroom'};
const setOf=(sc,r)=>{const v=sc.set3d||r.set3d;if(v&&v!=='auto'&&SETS[v])return v;return BG2SET[sc.bg]||'park'};
const todOf=(sc,r)=>{const v=sc.light3d||r.light3d;if(v&&v!=='auto'&&TOD[v])return v;const b=sc.bg||'';
 if(/sunset|desert|war_sky/.test(b))return'evening';if(/night|dark|fog|cemetery|cave|space|rain|cyber|abandoned|horror|underwater|battlefield/.test(b))return'night';
 if(/sky_day|park|village|beach|snow|mountain|forest$|temple|classroom$|office|hospital|lab|shop|market|train_station|kitchen|living_room|wedding|palace/.test(b))return'day';return'night'};
const SC=new Map();
function getSet(k,tod){const key=k+'|'+tod;if(!SC.has(key)){const s=new THREE.Scene();SETS[k](s,tod);s.userData.tod=tod;SC.set(key,s)}return SC.get(key)}

/* ---------- ตุ๊กตา 3D จากข้อมูลตัวละครเดิม ---------- */
const SPEC={monkey:'#7a4a2a',cat:'#e0a050',dog:'#c8a070',rabbit:'#f0ece4',bear:'#8a5a3a',pig:'#f0a8b0',mouse:'#a8a8b0',robot:'#9aa8b8',alien:'#8ad070',ghost:'#f0f0f8',human:'#e0ac80'};
function doll(ch){const k=ch.kind||'monkey',hum=k==='human',fur=ch.fur||SPEC[k]||'#7a4a2a',skin=hum?(ch.skin||'#e0ac80'):(ch.face||'#e8c39a'),acc=ch.acc||[];
 let shirt=ch.shirt||'#3a4660';const pants=ch.pants||'#23262f';if(acc.includes('suit'))shirt=ch.shirt||'#15161c';
 const body=hum?skin:fur,T=.026,o={ink:T};
 const root=new THREE.Group(),hip=new THREE.Group();hip.position.y=.62;root.add(hip);
 const torso=new THREE.Group();hip.add(torso);P(cap(.24,.3),shirt,[0,.3,0],null,torso,o);
 if(acc.includes('suit')||acc.includes('tie'))P('box','#b8322c',[0,.3,.21],[.07,.28,.05],torso,{ink:.012});
 if(acc.includes('stripe'))P(cap(.245,.02),'#e8e0d0',[0,.32,0],null,torso,{ink:0});
 const head=new THREE.Group();head.position.y=.62;torso.add(head);
 P('sph',body,[0,.3,0],.31,head,o);
 if(!hum&&k!=='robot'&&k!=='ghost'&&k!=='alien')P('sph',skin,[0,.25,.15],[.24,.2,.18],head,{ink:.012});
 if(hum)P('sph',ch.hair||'#1d1a1a',[0,.36,-.03],[.325,.26,.33],head,{ink:.02});
 const ear=(geo,col,pos,scl,rot)=>{for(const s of [-1,1])P(geo,col,[pos[0]*s,pos[1],pos[2]],scl,head,{ink:.015,rot:rot?[rot[0],rot[1],rot[2]*s]:null})};
 if(k==='monkey'||hum)ear('sph',hum?skin:skin,[.31,.3,0],[.09,.11,.05]);
 if(k==='cat')ear('cone',fur,[.18,.58,0],[.1,.22,.08],[0,0,-.3]);
 if(k==='rabbit')ear(cap(.06,.32),fur,[.12,.72,-.02],null,[0,0,-.15]);
 if(k==='bear'||k==='mouse')ear('sph',fur,[.24,.52,0],k==='mouse'?[.16,.16,.05]:[.1,.1,.06]);
 if(k==='dog')ear(cap(.07,.2),'#7a5030',[.3,.28,0],null,[0,0,.2]);
 if(k==='pig')ear('cone',fur,[.18,.56,0],[.08,.14,.06],[0,0,-.4]);
 if(k==='pig'||k==='dog'||k==='bear')P('sph',k==='pig'?'#e88898':'#2a1e1e',[0,.24,.3],k==='pig'?[.09,.07,.05]:[.05,.04,.04],head,{ink:.01});
 if(k==='monkey')P('sph','#3a2418',[0,.27,.31],[.03,.02,.02],head,{ink:0});
 if(k==='robot')P(cap(.02,.2),'#e04a4a',[0,.66,0],null,head,{ink:.01});
 const eyes=[];for(const s of [-1,1]){const e=P('sph','#1a1418',[.1*s,.33,.27],[.045,.06,.03],head,{ink:0});P('sph',toon('#ffffff',{emissive:'#ffffff',emissiveIntensity:.6}),[.3,.35,.6],.3,e,{ink:0,cast:false});eyes.push(e)}
 const brows=[];for(const s of [-1,1])brows.push(P('box','#2a1a14',[.1*s,.43,.27],[.09,.022,.02],head,{ink:0}));
 const mouth=P('sph','#5a1e22',[0,.17,.285],[.055,.02,.02],head,{ink:0});
 if(acc.includes('glasses'))for(const s of [-1,1])P(new THREE.TorusGeometry(.07,.011,8,20),'#1a1a1a',[.1*s,.33,.3],null,head,{ink:0});
 if(acc.includes('hat'))P('cyl','#2a2a30',[0,.62,0],[.26,.24,.26],head,{ink:.015}),P('cyl','#2a2a30',[0,.51,0],[.42,.03,.42],head,{ink:.015});
 if(acc.includes('cap'))P('sph',ch.capc||'#c0392b',[0,.42,0],[.32,.2,.32],head,{ink:.015}),P('box',ch.capc||'#c0392b',[0,.44,.3],[.3,.03,.22],head,{ink:.012});
 const arm=s=>{const g=new THREE.Group();g.position.set(.29*s,.52,0);torso.add(g);P(cap(.075,.16),shirt,[0,-.12,0],null,g,o);P(cap(.068,.14),hum?skin:body,[0,-.33,0],null,g,o);P('sph',hum?skin:skin,[0,-.47,0],.085,g,o);
  if(s<0&&(acc.includes('watch_red')||acc.includes('watch_gold')))P(new THREE.TorusGeometry(.075,.02,8,16),acc.includes('watch_red')?'#d0302c':'#e0b84a',[0,-.38,0],null,g,{ink:0,rot:[Math.PI/2,0,0]});return g};
 const leg=s=>{const g=new THREE.Group();g.position.set(.12*s,0,0);hip.add(g);P(cap(.095,.34),pants,[0,-.27,0],null,g,o);P('sph','#2a2a30',[0,-.56,.06],[.11,.07,.16],g,o);return g};
 const aL=arm(-1),aR=arm(1),lL=leg(-1),lR=leg(1);
 let tail=null;if(['monkey','cat','dog','mouse'].includes(k)){tail=new THREE.Group();tail.position.set(0,.05,-.2);hip.add(tail);
  const cu=new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0),new THREE.Vector3(0,.1,-.25),new THREE.Vector3(0,.4,-.35),new THREE.Vector3(0,.55,-.2)]);
  P(new THREE.TubeGeometry(cu,16,k==='mouse'?.025:.045,8),fur,[0,0,0],null,tail,{ink:.014})}
 const stool=P('cyl','#8a6040',[0,.21,-.1],[.34,.42,.34],root,{ink:.02});stool.visible=false;
 if(k==='ghost')lL.visible=lR.visible=false;
 return{type:'doll',root,hip,torso,head,aL,aR,lL,lR,eyes,brows,mouth,tail,stool,H:1.82}}
const FMAP={happy:'happy',laugh:'happy',smile:'happy',love:'happy',proud:'happy',sad:'sad',cry:'sad',tired:'sad',angry:'angry',mad:'angry',shock:'shock',scared:'shock',fear:'shock',surprise:'shock',think:'think',confused:'think',sleep:'sleep',smirk:'happy'};
function faceOf(f,pose){f=f||'';for(const k in FMAP)if(f.includes(k))return FMAP[k];if(/sad|cry/.test(pose))return'sad';if(/angry/.test(pose))return'angry';if(/shock|fear/.test(pose))return'shock';if(/cheer|laugh|dance/.test(pose))return'happy';if(pose==='sleep')return'sleep';return'neutral'}
function poseDoll(d,pose,face,t,tk,amp,seed){const A=amp||1;let aLx=0,aLz=.12,aRx=0,aRz=-.12,lLx=0,lRx=0,hipY=.62,lean=0,hx=0,hz=0,hy=0,ry=0,jitter=0;
 const br=Math.sin(t*2.2+seed)*.012;
 switch(pose){
  case'walk':{const w=Math.sin(t*7);lLx=w*.5;lRx=-w*.5;aLx=-w*.45;aRx=w*.45;hipY+=Math.abs(Math.cos(t*7))*.035;break}
  case'run':{const w=Math.sin(t*12);lLx=w*.9;lRx=-w*.9;aLx=-w*.9;aRx=w*.9;lean=.28;hipY+=Math.abs(Math.cos(t*12))*.07;aLz=.3;aRz=-.3;break}
  case'sit':case'sit_sad':case'sleep':{hipY=.62;lLx=-1.45;lRx=-1.45;if(pose!=='sit'){hx=.35;lean=.12;aLx=-.5;aRx=-.5}if(pose==='sleep'){hz=.3}break}
  case'sad':case'cry':{hx=.32;lean=.1;aLz=.05;aRz=-.05;if(pose==='cry'){aLx=-2.3;aRx=-2.3;aLz=-.3;aRz=.3}break}
  case'shock':case'fear':{aLz=1.1;aRz=-1.1;aLx=-.4;aRx=-.4;hx=-.15;jitter=pose==='fear'?.012:0;hipY+=Math.max(0,Math.sin(t*9))*.02;break}
  case'cheer':case'jump':case'dance':case'laugh':{const w=Math.sin(t*8);aLz=2.5+w*.25;aRz=-2.5-w*.25;hipY+=Math.abs(Math.sin(t*(pose==='jump'?5:8)))*(pose==='jump'?.35:.08);if(pose==='dance'){ry=Math.sin(t*4)*.5;lLx=w*.3}if(pose==='laugh'){aLz=.5;aRz=-.5;hx=-.25+Math.sin(t*14)*.06}break}
  case'point':case'give':case'hold':{aRx=-1.45;aRz=-.05;if(pose==='hold')aLx=-1.3;break}
  case'wave':{aRz=-2.5+Math.sin(t*9)*.35;break}
  case'think':case'facepalm':case'phone':{aRx=-2.4;aRz=.35;hz=pose==='think'?.15:0;if(pose==='facepalm'){hx=.25}break}
  case'angry':{aLz=.35;aRz=-.35;aLx=-.3;aRx=-.3;jitter=.01;lean=.08;break}
  case'shrug':{aLz=.7;aRz=-.7;hz=.15;break}
  case'float':{hipY+=.4+Math.sin(t*2)*.12;lLx=.2;lRx=-.1;break}
  case'talk':default:{const g=Math.sin(t*2.6+seed)*(tk>.05?.25:.06);aRx=-.25-g;aRz=-.18;aLx=g*.4}}
 if(pose!=='talk'&&tk>.05){}
 d.hip.position.set(jitter?Math.sin(t*60)*jitter:0,hipY,0);d.torso.rotation.set(lean,ry,0);d.torso.scale.y=1+br;
 d.aL.rotation.set(aLx,0,aLz);d.aR.rotation.set(aRx,0,aRz);d.lL.rotation.x=lLx;d.lR.rotation.x=lRx;
 d.head.rotation.set(hx+Math.sin(t*1.3+seed)*.03,Math.sin(t*.9+seed)*.08,hz);
 if(d.tail)d.tail.rotation.set(Math.sin(t*2+seed)*.15,0,Math.sin(t*1.6+seed)*.3);
 d.stool.visible=/sit|sleep/.test(pose);
 const f=faceOf(face,pose),bl=((t+seed*3.1)%4.2)<.13||f==='sleep';
 for(const e of d.eyes){e.scale.y=bl?.008:(f==='shock'?.085:.06);e.scale.x=f==='shock'?.055:.045}
 const bz={sad:.35,angry:-.4,think:.2,shock:0}[f]||0;d.brows[0].rotation.z=bz;d.brows[1].rotation.z=-bz;d.brows[0].position.y=d.brows[1].position.y=f==='shock'?.47:.43;
 const op=cl(tk,0,1);d.mouth.scale.set(f==='happy'?.075:.055,.015+op*.06+(f==='shock'?.03:0),.02);d.mouth.position.y=f==='sad'?.155:.17}

/* ---------- โมเดล GLB (โหลดครั้งเดียว) ---------- */
const GLB={robot:{url:'models/robot.glb',H:1.6,map:{idle:'Idle',talk:'Idle',walk:'Walking',run:'Running',sit:'Sitting',sit_sad:'Sitting',sleep:'Sitting',jump:'Jump',shock:'Jump',cheer:'Dance',dance:'Dance',laugh:'Yes',wave:'Wave',point:'ThumbsUp',give:'ThumbsUp',angry:'Punch',sad:'Idle',cry:'Idle',think:'Idle',facepalm:'No',shrug:'No',fear:'Idle',float:'Idle'}},
 fox:{url:'models/fox.glb',H:.9,map:{walk:'Walk',run:'Run',_:'Survey'}}};
const LOADED={};let loading=null;
export function ready(){if(loading)return loading;const L=new GLTFLoader();
 loading=Promise.all(Object.entries(GLB).map(([k,v])=>L.loadAsync(v.url).then(g=>{LOADED[k]=g}).catch(e=>console.warn('โหลดโมเดลไม่ได้',k,e))));return loading}
const HG=new Map();
function hullGeo(g){if(HG.has(g))return HG.get(g);const c=g.clone();c.deleteAttribute('normal');c.deleteAttribute('uv');for(const k of Object.keys(c.attributes))if(/^uv\d|color|tangent/.test(k))c.deleteAttribute(k);const m=mergeVertices(c,1e-4);m.computeVertexNormals();HG.set(g,m);return m}
function hullGlb(m,t){const mat=INK.clone(),u={value:t};mat.userData.u=u;mat.userData.t=t;mat.onBeforeCompile=s=>{s.uniforms.uT=u;s.vertexShader=s.vertexShader.replace('void main() {','uniform float uT;\nvoid main() {').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=normalize(normal)*uT;')};
 const geo=hullGeo(m.geometry);let h;
 if(m.isSkinnedMesh){h=new THREE.SkinnedMesh(geo,mat);h.bind(m.skeleton,m.bindMatrix);h.position.copy(m.position);h.quaternion.copy(m.quaternion);h.scale.copy(m.scale);m.parent.add(h)}
 else{h=new THREE.Mesh(geo,mat);m.add(h)}
 h.frustumCulled=false;if(m.morphTargetInfluences&&geo.morphAttributes.position){h.morphTargetInfluences=m.morphTargetInfluences;h.morphTargetDictionary=m.morphTargetDictionary}return h}
function glbChar(k){const g=LOADED[k];if(!g)return null;const sc=skClone(g.scene),root=new THREE.Group(),wrap=new THREE.Group();wrap.add(sc);root.add(wrap);
 sc.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(sc,true),h=bb.max.y-bb.min.y,s=GLB[k].H/h;wrap.scale.setScalar(s);wrap.position.y=-bb.min.y*s;
 const meshes=[];sc.traverse(o=>{if(o.isMesh){if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals();const om=o.material;o.material=toon(om.color?'#'+om.color.getHexString():'#cccccc',{map:om.map||null});o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;meshes.push(o)}});
 const hulls=meshes.map(m=>{const ws=new THREE.Vector3();m.updateWorldMatrix(true,false);m.getWorldScale(ws);return hullGlb(m,.022/(ws.x||s))});
 let headBone=null,faceMesh=null;sc.traverse(o=>{if(o.isBone&&/^head$/i.test(o.name))headBone=o;if(o.morphTargetDictionary&&o.morphTargetDictionary.Sad!==undefined)faceMesh=o});
 const mixer=new THREE.AnimationMixer(sc),acts={};for(const c of g.animations){acts[c.name]=mixer.clipAction(c);acts[c.name].play();acts[c.name].setEffectiveWeight(0)}
 const stool=P('cyl','#8a6040',[0,.21,-.1],[.34,.42,.34],root,{ink:.02});stool.visible=false;
 return{type:'glb',k,root,mixer,acts,headBone,faceMesh,hulls,stool,H:GLB[k].H}}
function poseGlb(d,pose,face,t,tk){const M=GLB[d.k].map,name=M[pose]||M._||'Idle';for(const n in d.acts)d.acts[n].setEffectiveWeight(n===name?1:0);
 d.mixer.setTime(t);if(d.headBone){if(/sad|cry|think/.test(pose))d.headBone.rotation.x+=.35;if(tk>.05)d.headBone.rotation.x+=Math.sin(t*9)*.06*tk}
 if(d.faceMesh){const f=faceOf(face,pose),D=d.faceMesh.morphTargetDictionary,I=d.faceMesh.morphTargetInfluences;I.fill(0);if(f==='sad')I[D.Sad]=1;if(f==='angry')I[D.Angry]=1;if(f==='shock')I[D.Surprised]=1;if(tk>.05&&D.Surprised!==undefined)I[D.Surprised]=Math.max(I[D.Surprised],cl(tk,0,1)*.6)}
 const sit=name==='Sitting';d.stool.visible=sit&&d.k==='robot'}

/* ---------- ตัว 2D เดิมเป็นแผ่นตั้ง (card) ---------- */
function cardChar(){const c=document.createElement('canvas');c.width=420;c.height=600;const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const mat=new THREE.MeshBasicMaterial({map:tex,alphaTest:.5,side:THREE.DoubleSide});const m=new THREE.Mesh(G.plane,mat);const Hh=2.3;m.scale.set(Hh*.7,Hh,1);m.position.y=Hh/2-.11*Hh*.18;
 m.castShadow=true;m.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tex,alphaTest:.5});
 const root=new THREE.Group();root.add(m);return{type:'card',root,m,c,x:c.getContext('2d'),tex,H:1.85}}
function poseCard(d,ch,o,t,tk,amp,seed,S,tint){const x=d.x;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,420,600);
 try{drawChar(x,ch,{x:210,y:585,s:.62,pose:o.pose,face:o.face,flip:o.flip,t,amp,talk:tk,seed,emote:o.emote,hold:o.hold,turn:o.turn},S)}catch(e){}
 d.tex.needsUpdate=true;d.m.material.color.setScalar(tint)}

/* ---------- ตัวละครในฉาก ---------- */
const POOL=new Map();
export const MODEL_LIST=[['auto','อัตโนมัติ'],['doll','ตุ๊กตา 3D (สีตามตัวละคร)'],['card','ตัว 2D เดิม (แผ่นกระดาษตั้ง)'],['robot','หุ่นยนต์ 3D (มีท่าเยอะ)'],['fox','จิ้งจอก 3D']];
const modelOf=(o,ch)=>{const m=o.model||ch.model3d;if(m&&m!=='auto')return m;if(ch.kind==='photo'||ch.img)return'card';if(['alien','ghost'].includes(ch.kind))return'card';if(ch.kind==='robot')return'robot';return'doll'};
function getChar(id,k,ch,model){const key=id+'|'+k+'|'+model+'|'+JSON.stringify([ch.kind,ch.fur,ch.face,ch.skin,ch.hair,ch.shirt,ch.pants,ch.acc,ch.s]);
 if(POOL.has(key))return POOL.get(key);let d=null;if(model==='robot'||model==='fox')d=glbChar(model);if(!d&&model==='card')d=cardChar();if(!d)d=doll(ch);POOL.set(key,d);return d}

/* ---------- กล้อง ---------- */
const V=new THREE.Vector3();
function placeCam(cam,dim,focusX,focusZ){const zz=Math.max(.4,cam.z||1),sh=cam.shot||'wide';
 const tx=focusX+((cam.fx||540)-540)/1080*4.4*(dim==='3d'?.55:1),ty=cl((1500-(cam.fy||960))/400,.35,3.2);
 if(dim==='2.5d'){const dist=9;camera.fov=2*Math.atan(Math.tan(21*Math.PI/180)*(6.6/zz)/dist)*180/Math.PI;camera.position.set(tx,ty+.15,focusZ+dist);camera.lookAt(tx,ty,focusZ)}
 else{const dist=cl(6.6/zz,1.1,12);let az=((cam.fx||540)-540)/1080*.35,el=.07;
  if(sh==='low'||sh==='hero_low')el=-.2;if(sh==='high')el=.48;if(sh==='top_down')el=1.25;if(sh==='orbit'||sh==='follow')az+=.75*Math.sign(((cam.fx||540)-540)||1);if(sh==='ots')az+=.55;if(sh==='pan')az+=((cam.fx||540)-540)/1080*.6;
  camera.fov=42;camera.position.set(tx+Math.sin(az)*Math.cos(el)*dist,Math.max(.25,ty+Math.sin(el)*dist),focusZ+Math.cos(az)*Math.cos(el)*dist);camera.lookAt(tx,ty,focusZ)}
 if(cam.rot)camera.rotateZ(-cam.rot);camera.updateProjectionMatrix()}

/* ---------- วาดหนึ่งเฟรม ---------- */
let lastInk=-1;
export function draw(c,a){if(!R)return false;const{sc,cam,lt,dur,t,tl,tk,amp,S,shx,shy}=a,r=tl.r,dim=a.dim;
 const w=c.canvas.width,h=c.canvas.height;if(cv.width!==w||cv.height!==h)R.setSize(w,h,false);
 const k=+({thick:1.6,normal:1,thin:.55,none:0}[r.line3d||'normal']??1);if(k!==lastInk){INKK=k;lastInk=k;INKS.forEach(setHull)}
 const scene=getSet(setOf(sc,r),todOf(sc,r)),tod=scene.userData.tod;INK.color.set(TOD[tod].ink);
 POOL.forEach(d=>{d.root.visible=false});
 const cast=r.cast||{},list=sc.chars||[];let fx=0,fz=0,n=0;const placed=[];
 list.forEach((o,i)=>{const ch0=cast[o.id]||{},ch={...ch0,kind:ch0.kind||r.character_type||'monkey'};let x=o.x??(.3+.4*i);const moving=o.to!==undefined&&Math.abs(o.to-x)>.01;
  const k2=cl(lt/Math.max(.5,dur),0,1);const x0=x;if(o.to!==undefined)x=lp(x,o.to,ez(k2));
  const talking=o.pose==='talk'||(sc.talk&&sc.talk===o.id);const pose=o.pose||(talking?'talk':'idle'),T=talking?tk:0,seed=(o.id||'x').charCodeAt(0)*.37+i;
  const model=modelOf(o,ch0),d=getChar(o.id||'c',i,ch,model);d.root.visible=true;if(d.root.parent!==scene)scene.add(d.root);
  const X=(x-.5)*4.6,Z=(o.y||0)/150+(list.length>1?(i%2?-.35:.25):0),s=(o.s||1)*(ch.s||1);
  d.root.position.set(X,0,Z);d.root.scale.setScalar(s);
  let ry=0;if(moving||/walk|run/.test(pose))ry=(o.to>x0?1:-1)*1.25;else if(list.length>1)ry=X<0?.55:-.55;else ry=o.flip?-.25:.25;
  if(o.turn===false&&!moving)ry*=.4;if(/sit|sleep/.test(pose)&&!moving)ry*=.5;d.root.rotation.y=ry;
  if(d.type==='doll')poseDoll(d,pose,o.face,t*(amp>1?1.15:1),T,amp,seed);
  else if(d.type==='glb'){poseGlb(d,pose,o.face,t,T);for(const h of d.hulls){h.visible=INKK>0;h.material.userData.u.value=h.material.userData.t*INKK;h.material.color.copy(INK.color)}}
  else poseCard(d,ch,{...o,pose},t,T,amp,seed,S,tod==='night'?.8:tod==='evening'?.92:1);
  placed.push(d);fx+=X;fz+=Z;n++});
 const focus=sc.focus&&list.findIndex(o=>o.id===sc.focus);
 let FX0=n?fx/n:0,FZ0=n?fz/n:0;if(focus>=0&&placed[focus]){FX0=placed[focus].root.position.x;FZ0=placed[focus].root.position.z}
 placeCam(cam,dim,FX0*(dim==='2.5d'?.3:.6),FZ0);
 for(const d of placed)if(d.type==='card'){camera.getWorldPosition(V);d.root.rotation.y=Math.atan2(V.x-d.root.position.x,V.z-d.root.position.z)}
 R.render(scene,camera);
 const sx=w/1080;c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(cv,(shx||0)*sx,(shy||0)*sx,w,h);c.restore();return true}
export const SETS_OF={setOf,todOf};
export const ok=!!R;
