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
 if(/sunset|desert|war_sky|^railway$/.test(b))return'evening';if(/night|dark|fog|cemetery|cave|space|rain|cyber|abandoned|horror|underwater|battlefield/.test(b))return'night';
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
 if(k==='bear')ear('sph',fur,[.24,.52,0],[.1,.1,.06]);
 if(k==='mouse'){ear('sph',fur,[.27,.5,0],[.22,.22,.05]);ear('sph','#f2a8b8',[.27,.5,.035],[.15,.15,.02])}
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
 const tx=focusX+((cam.fx||540)-540)/1080*4.4*(dim==='3d'?.55:1);let ty=cl((1500-(cam.fy||960))/400,.35,3.2);
 if(dim==='2.5d'){const dist=9;if(cam.s3==='crane_up'||cam.s3==='crane_down'){const e=ez(cam.k||0);ty+=cam.s3==='crane_up'?lp(-.5,.7,e):lp(.7,-.3,e)}camera.fov=2*Math.atan(Math.tan(21*Math.PI/180)*(6.6/zz)/dist)*180/Math.PI;camera.position.set(tx,ty+.15,focusZ+dist);camera.lookAt(tx,ty,focusZ)}
 else{let dist=cl(6.6/zz,1.1,12),az=((cam.fx||540)-540)/1080*.35,el=.07;
  if(sh==='low'||sh==='hero_low')el=-.2;if(sh==='high')el=.48;if(sh==='top_down')el=1.25;if(sh==='orbit'||sh==='follow')az+=.75*Math.sign(((cam.fx||540)-540)||1);if(sh==='ots')az+=.55;if(sh==='pan')az+=((cam.fx||540)-540)/1080*.6;
  let fov=42;const s3=cam.s3,k=cam.k||0,e=ez(k),d=cam.d||1;
  if(s3==='crane_up'){el=lp(-.15,.8,e);dist*=lp(.9,1.3,e)}if(s3==='crane_down'){el=lp(.9,.05,e);dist*=lp(1.35,.95,e)}
  if(s3==='orbit_slow')az=d*lp(-.8,.8,e);if(s3==='orbit_full')az=d*lp(-1.55,1.55,e);if(s3==='low_orbit'){el=-.17;az=d*lp(-.6,.6,e)}
  if(s3==='drone'){el=lp(1,.42,e);dist=lp(17,7.5,e)}if(s3==='reveal')az=d*lp(.9,.15,e);
  if(s3==='dolly_zoom'){const D=lp(3.4,10,e);fov=2*Math.atan(Math.tan(21*Math.PI/180)*3.4/D)*180/Math.PI;dist=D}
  camera.fov=fov;camera.position.set(tx+Math.sin(az)*Math.cos(el)*dist,Math.max(.25,ty+Math.sin(el)*dist),focusZ+Math.cos(az)*Math.cos(el)*dist);camera.lookAt(tx,ty,focusZ)}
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
  if(d.type==='doll'){const hk=o.hold&&PR[o.hold]&&/give|hold|point/.test(pose)?o.hold:null;if(d.held&&d.heldK!==hk){d.aR.remove(d.held);d.held=null}
   if(hk&&!d.held){const pg=prop3(hk,'hand'+(o.id||i)),hs=Math.min(1,.32/pg.userData.h);pg.scale.setScalar(hs);pg.position.set(0,-.55,.06);d.aR.add(pg);d.held=pg;d.heldK=hk}}
  placed.push(d);fx+=X;fz+=Z;n++});
 PRP.forEach((g,k2)=>{if(!k2.includes('|hand'))g.visible=false});
 (sc.props||[]).forEach((p,j)=>{if(!PR[p.type]||(p.t0!=null&&t<p.t0))return;const g=prop3(p.type,'s'+j);g.visible=true;if(g.parent!==scene)scene.add(g);
  const kk=p.t0!=null?cl((t-p.t0)/.35,0,1):1,big=BIG.has(p.type),sm=!big&&!p.back;const s0=(p.s||1)*(big?1:1.4)*(kk<1?Math.max(.01,1+2.7*Math.pow(kk-1,3)+1.7*Math.pow(kk-1,2)):1);
  g.scale.setScalar(s0);g.position.set(((p.x??.5)-.5)*4.6,(p.float?1.6+Math.sin(t*2+j)*.12:sm?.75+Math.sin(t*2.2+j)*.05:0),(p.y||0)/150+(p.back?-1.2:-.35));g.rotation.y=(p.flip?Math.PI:0)+(sm||p.float?Math.sin(t*.8+j)*.5:0);
  if(sm&&!p.float){const st=prop3('table','stand'+j);st.visible=true;if(st.parent!==scene)scene.add(st);st.scale.set(.45,1,.45);st.position.set(g.position.x,0,g.position.z);st.rotation.y=0;g.position.y=.78}});
 const focus=sc.focus&&list.findIndex(o=>o.id===sc.focus);
 let FX0=n?fx/n:0,FZ0=n?fz/n:0;if(focus>=0&&placed[focus]){FX0=placed[focus].root.position.x;FZ0=placed[focus].root.position.z}
 const si=Math.max(0,(tl.scenes||[]).indexOf(sc)),setK=setOf(sc,r);let c3=cam;
 if(dim==='3d'&&!cam.s3&&r.cam3d!=='off'&&AUTO3[cam.shot]&&si%3===1){const a=AUTO3[cam.shot];c3={...cam,s3:a[(si/3|0)%a.length]}}
 const others=placed.filter((p,j)=>j!==(focus>=0?focus:0));
 if(dim==='3d'&&cam.shot==='ots'&&n>1&&others.length){const A=placed[focus>=0?focus:0].root.position,B=others[0].root.position,dx=B.x-A.x,dz=B.z-A.z,L=Math.hypot(dx,dz)||1,nx=dx/L,nz=dz/L;
  camera.fov=40;camera.position.set(B.x+nx*2-nz*.75,1.85,B.z+nz*2+nx*.75);camera.lookAt(A.x,1.25,A.z);if(cam.rot)camera.rotateZ(-cam.rot);camera.updateProjectionMatrix();cam.shot='ots3d'}
 else placeCam(c3,dim,FX0*(dim==='2.5d'?.3:.6),FZ0);
 if(camera.parent!==scene)scene.add(camera);placeFg(sc,r,setK,si,c3.s3||cam.shot,cam.k||0,cam.d||1);
 for(const d of placed)if(d.type==='card'){camera.getWorldPosition(V);d.root.rotation.y=Math.atan2(V.x-d.root.position.x,V.z-d.root.position.z)}
 R.render(scene,camera);
 const sx=w/1080;c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(cv,(shx||0)*sx,(shy||0)*sx,w,h);c.restore();return true}
export const SETS_OF={setOf,todOf};
export const ok=!!R;

/* ================= แชท 2: ฉากเพิ่ม + พร็อพ 3D + ของฉากหน้าบังกล้อง + มุมกล้อง 3D ================= */
const shell=(s,floorMat,wall,side,W=16,D=14)=>{P('box',floorMat,[0,-.05,0],[W,.1,D],s,{ink:0});P('box',wall,[0,3,-3.2],[W,6.2,.2],s,{ink:0});P('box',side,[-6,3,0],[.2,6.2,D],s,{ink:0})};
const glowM=(c,i=1)=>toon(c,{emissive:c,emissiveIntensity:i});
const carpet=()=>tx('carpet',()=>ctex(64,64,(x,w,h)=>{const R=rnd(21);x.fillStyle='#5d6a80';x.fillRect(0,0,w,h);for(let i=0;i<200;i++){x.fillStyle=R()<.5?'#66748a':'#56627a';x.fillRect(R()*w,R()*h,2,2)}},[8,8]));
const sand=()=>tx('sand',()=>ctex(64,64,(x,w,h)=>{const R=rnd(22);x.fillStyle='#e8d2a0';x.fillRect(0,0,w,h);for(let i=0;i<160;i++){x.fillStyle=R()<.5?'#f0dcae':'#d8c08c';x.fillRect(R()*w,R()*h,2,2)}},[14,14]));
const rice=()=>tx('rice',()=>ctex(128,128,(x,w,h)=>{x.fillStyle='#7cb04a';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=8){x.fillStyle=i%16?'#8cc058':'#6a9c3e';x.fillRect(i,0,4,h)}},[12,6]));
function palm(par,x,z,k=1,lean=.12){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.z=lean;par.add(g);for(let i=0;i<6;i++)P('cyl',i%2?'#8a6a48':'#7a5c3e',[0,.35*k+i*.62*k,0],[.13*k-i*.01*k,.64*k,.13*k-i*.01*k],g,{ink:.015});
 const top=3.8*k;for(let i=0;i<8;i++){const a=i/8*Math.PI*2;P('sph',i%2?'#3f8a40':'#4f9a48',[Math.cos(a)*.8*k,top-.15*k,Math.sin(a)*.8*k],[1*k,.07*k,.26*k],g,{rot:[0,-a,-.35],ink:.02})}P('sph','#6a4a2a',[0,top-.2*k,0],.2*k,g)}
function pine(par,x,z,k=1,c='#3d6e46'){P('cyl','#5a3e28',[x,.5*k,z],[.15*k,1*k,.15*k],par);for(let i=0;i<3;i++)P('cone',i%2?c:'#4a7e50',[x,(1.3+i*.8)*k,z],[1.1*k-i*.28*k,1.4*k,1.1*k-i*.28*k],par)}
const winWall=(s,x,y,z,w,h,n,rotY=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rotY;s.add(g);P('box',n?glowM('#2a3a80',.55):glowM('#cdeeff',.85),[0,0,0],[w,h,.04],g,{ink:0,cast:false});
 for(const yy of [-h/2,h/2])P('box','#f0ede4',[0,yy,.05],[w+.15,.12,.12],g);for(const xx of [-w/2,0,w/2])P('box','#f0ede4',[xx,0,.05],[.1,h,.1],g);return g};
Object.assign(SETS,{
bedroom(s,tod){const n=tod!=='day';lights(s,tod,[6,7,-8],[-1,0,0]);shell(s,toon('#a0714a',{map:plank()}),'#cfd8e8','#c4cde0');
 winWall(s,2.4,3.1,-3.06,2.4,2.2,n);P('box','#7a5aa0',[.9,3.2,-2.95],[.5,3.4,.12],s);P('box','#7a5aa0',[3.9,3.2,-2.95],[.5,3.4,.12],s);
 shaft(s,n?'#7a8cff':'#fff0c8',[1.6,1.8,-1.3],[-.55,-.35,-.25],[2.4,4.6,1],n?.18:.3);pool(s,n?'#8090ff':'#fff2c0',[1.2,.02,-.1],1.6,n?.2:.34);
 const b=new THREE.Group();b.position.set(-2.6,0,-1.9);s.add(b);P('box','#8a6040',[0,.25,0],[2,.5,2.6],b);P('box','#f4f0e8',[0,.6,0],[1.9,.22,2.5],b);P('box','#6a8ad0',[0,.74,.35],[1.95,.1,1.8],b);P('box','#8a6040',[0,.85,-1.28],[2.05,1.3,.12],b);P(cap(.18,.7),'#fbf8f0',[0,.85,-.9],null,b,{rot:[0,0,Math.PI/2]});
 P('box','#8a6040',[-.9,.35,-2.7],[.6,.7,.5],s);P('cyl','#e8d6a8',[-.9,.95,-2.7],[.14,.5,.14],s,{mat:{emissive:'#f5c46a',emissiveIntensity:n?.9:.1}});if(n){lamp(s,[-.9,1.2,-2.4],'#ffb85a',8,8);pool(s,'#ffb860',[-.9,.02,-2],1.4,.3)}
 P('box','#9a7050',[-5.4,1.6,1],[.8,3.2,2],s);P('box','#e8c070',[-5,1.6,1.4],[.04,.4,.04],s,{ink:0});
 P('cyl','#e0a0b0',[0,.015,0],[1.8,.03,1.8],s,{ink:0,cast:false});for(let i=0;i<3;i++)P('box',['#e6c26a','#6ab0a0','#d06a5a'][i],[-3.2+i*.7,3.4,-3.08],[.5,.65,.03],s,{ink:.012,cast:false})},
kitchen(s,tod){const n=tod!=='day';lights(s,tod,[-6,8,6],[0,0,-1]);shell(s,toon('#ffffff',{map:tiles()}),'#f0e6cc','#e6dcc0');
 P('box','#d8e8e8',[0,1.6,-3.08],[16,1,.04],s,{ink:0,cast:false});
 for(let i=0;i<7;i++){const x=-4.5+i*1.05;P('box','#5c8a8a',[x,.45,-2.7],[1,.9,.6],s,{ink:.02});P('box','#e8e0d0',[x,.93,-2.7],[1.05,.06,.66],s,{ink:.015});P('box','#5c8a8a',[x,2.6,-2.85],[1,.9,.4],s,{ink:.02});P('box','#d0c8a0',[x+.3,.6,-2.39],[.04,.2,.02],s,{ink:0})}
 P('box','#e8eef2',[3.6,1.1,-2.6],[1.1,2.2,.8],s);P('box','#c0c8d0',[3.25,1.4,-2.19],[.04,.5,.04],s,{ink:0});
 P('cyl','#3a3a44',[-1.3,1.1,-2.6],[.3,.3,.3],s);P('cyl','#c0c0c8',[-.3,1.03,-2.6],[.25,.14,.25],s);
 winWall(s,-1.2,2.6,-3.06,1.8,1,n);shaft(s,n?'#7a8cff':'#fff0c8',[-1,1.6,-1.6],[-.6,.1,.1],[1.8,3.6,1],n?.12:.26);
 const tb=new THREE.Group();tb.position.set(2.6,0,-.6);s.add(tb);P('cyl','#b08050',[0,.75,0],[.9,.06,.9],tb);P('cyl','#6a4a30',[0,.37,0],[.08,.74,.08],tb);P('cyl','#e05a4a',[.2,.85,.1],[.15,.12,.15],tb);
 P('cyl','#3a3a44',[2.6,5.2,-.6],[.02,1.6,.02],s,{ink:0});P('cone','#e8a040',[2.6,4.3,-.6],[.45,.4,.45],s,{mat:{emissive:'#f5c46a',emissiveIntensity:n?.8:.15}});if(n){lamp(s,[2.6,3.9,-.6],'#ffc070',12,10);pool(s,'#ffc070',[2.6,.02,-.6],2,.3)}},
office(s,tod){const n=tod!=='day';lights(s,tod,[-4,8,-10],[0,0,0]);P('box',toon('#ffffff',{map:carpet()}),[0,-.05,0],[18,.1,14],s,{ink:0});P('box','#dfe3e8',[-6,3,0],[.2,6.2,14],s,{ink:0});
 P('box',n?glowM('#1a2448',.5):glowM('#bfe0f8',.8),[0,3,-3.3],[18,6.2,.1],s,{ink:0,cast:false});const R=rnd(31);for(let i=0;i<12;i++){const h=2+R()*4;P('box',n?toon('#20283c',{map:winTex(40+i,false),emissiveMap:winTex(40+i,true),emissive:'#fff',emissiveIntensity:.8}):'#9aaec4',[-8+i*1.5,h/2+.3,-3.6-R()],[1.2,h,.6],s,{ink:0,cast:false})}
 for(let i=-8;i<=8;i+=2)P('box','#3a3e48',[i,3,-3.2],[.12,6.2,.12],s,{ink:0});
 const desk=(x,z)=>{const g=new THREE.Group();g.position.set(x,0,z);s.add(g);P('box','#e8e4dc',[0,.75,0],[1.6,.06,.8],g);P('box','#9aa0aa',[-.75,.37,0],[.05,.74,.75],g,{ink:.012});P('box','#9aa0aa',[.75,.37,0],[.05,.74,.75],g,{ink:.012});
  P('box','#2a2c34',[0,1.12,-.25],[.7,.45,.04],g);P('box',glowM(n?'#80b0ff':'#a8d0ff',n?.9:.5),[0,1.12,-.22],[.62,.38,.01],g,{ink:0});P('box','#2a2c34',[0,.86,-.25],[.08,.2,.08],g,{ink:0});
  P('box','#2e3a5a',[0,.5,.6],[.55,.08,.5],g);P('box','#2e3a5a',[0,.85,.85],[.55,.6,.08],g);P('cyl','#30323a',[0,.25,.6],[.04,.5,.04],g,{ink:0})};
 for(const [x,z] of [[-3.4,-1.8],[-1.2,-1.8],[2.2,-1.8],[4.4,-1.8],[-3.4,1.4],[4.4,1.4]])desk(x,z);
 P('cyl','#c8c0b0',[5.4,.35,-2.6],[.3,.7,.3],s);P('ico','#4f8a46',[5.4,1.1,-2.6],.5,s);P('cyl','#d8e8f0',[-5.3,.6,-1],[.22,1.2,.22],s);P('cyl',glowM('#a8d8f8',.3),[-5.3,1.4,-1],[.2,.5,.2],s);
 for(const x of [-3,0,3])P('box',glowM('#fffbe8',n?1:.4),[x,6,0],[2,.05,.4],s,{ink:0,cast:false});if(n)lamp(s,[0,5.4,0],'#f0f4ff',10,14)},
shop(s,tod){const n=tod!=='day';lights(s,tod,[3,9,6],[0,0,-1]);shell(s,toon('#ffffff',{map:tiles()}),'#f4f4f0','#e8e8e4');
 const R=rnd(41),cs=['#e05a4a','#4a8ae0','#f0c040','#5ab06a','#e08ad0','#f08a40','#ffffff'];
 const shelf=(x,z,ry)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;s.add(g);P('box','#d8d8dc',[0,1,0],[1.8,2,.5],g);
  for(let r=0;r<4;r++){P('box','#b8b8c0',[0,.25+r*.5,.05],[1.82,.04,.5],g,{ink:.01});for(let i=0;i<6;i++){const h=.18+R()*.2;P('box',cs[Math.floor(R()*7)],[-.72+i*.29,.27+r*.5+h/2,.15],[.24,h,.2],g,{ink:.01,cast:false})}}};
 shelf(-3.2,-1.6,0);shelf(-1.2,-1.6,0);shelf(-4.8,.8,Math.PI/2);
 for(let i=0;i<4;i++){const x=1.2+i*1.1;P('box','#c8ccd4',[x,1.2,-2.85],[1.05,2.4,.6],s);P('box',glowM('#e8f4ff',.55),[x,1.25,-2.53],[.9,2,.03],s,{ink:0,cast:false});for(let r=0;r<4;r++)for(let j=0;j<4;j++)P('cyl',cs[(i+r+j)%7],[x-.3+j*.2,.42+r*.5,-2.62],[.06,.3,.06],s,{ink:0,cast:false})}
 P('box','#e0e0e4',[3.2,.5,.6],[2.4,1,.7],s);P('box','#3a6ad0',[3.2,.75,.96],[2.4,.3,.02],s,{ink:0});P('box','#2a2c34',[2.6,1.2,.5],[.4,.3,.3],s);
 P('box',glowM('#ff6a3a',.8),[0,4.6,-3.05],[3.4,.6,.06],s);for(const z of [-1,1.5])P('box',glowM('#ffffff',1),[0,6,z],[8,.05,.25],s,{ink:0,cast:false});lamp(s,[0,5,0],'#ffffff',n?8:3,14)},
village(s,tod){const n=tod!=='day';lights(s,tod,[8,9,-4],[0,0,0]);if(n)s.fog.near=10;
 P('box',toon('#ffffff',{map:grass()}),[0,-.05,0],[60,.1,40],s,{ink:0});P('box','#c8a070',[0,0,.4],[60,.04,2.4],s,{ink:0});
 P('box',toon('#ffffff',{map:rice()}),[0,.02,-14],[60,.06,14],s,{ink:0,cast:false});for(let i=-6;i<=6;i++)P('box','#8a7a4a',[i*4,.06,-14],[.2,.1,14],s,{ink:0,cast:false});
 for(const [x,z,r] of [[-18,-34,9],[2,-38,12],[20,-33,8]])P('sph',n?'#22304a':'#7a9ab0',[x,-r*.5,z],r,s,{ink:.06,cast:false});
 const h=new THREE.Group();h.position.set(-3.6,0,-3.2);s.add(h);for(const [a,b] of [[-1.5,-1],[1.5,-1],[-1.5,1],[1.5,1],[0,-1],[0,1]])P('box','#5a3e2a',[a,.9,b],[.16,1.8,.16],h,{ink:.015});
 P('box','#8a6040',[0,1.8,0],[3.4,.12,2.4],h);P('box','#a8784a',[0,2.6,-.6],[3.2,1.5,1.1],h);P('box','#7a5232',[0,2.6,-.04],[3.2,1.5,.04],h,{ink:.015});P('box','#5a3e2a',[-.4,2.45,0],[.6,1.2,.06],h,{ink:0});P('box',n?glowM('#ffc060',.9):'#3a2a1a',[.9,2.7,0],[.5,.45,.06],h,{ink:0});
 for(const sgn of [-1,1])P('box','#6a3a2a',[0,3.75+0*sgn,-.6+sgn*.7],[3.6,.1,1.8],h,{rot:[sgn*.62,0,0]});P('box','#8a6040',[1.9,.9,.9],[.8,.06,1.6],h,{rot:[0,0,.6]});
 palm(s,2.6,-3.4,1.1,-.1);palm(s,5.6,-6,1.3,.15);palm(s,-8,-6,1.25,.1);palm(s,9,-9,1.4,-.12);
 P('sph','#8a5a3a',[1.4,.4,-1.8],[.4,.45,.4],s);P('cyl','#6a4028',[1.4,.85,-1.8],[.22,.1,.22],s);
 if(n){stars(s,400);P('sph',glowM('#fff6d8'),[10,14,-32],1.4,s,{ink:0,cast:false});lamp(s,[-2.7,2.8,-2.6],'#ffb060',10,10);pool(s,'#ffb060',[-2.7,.04,-1.6],2.4,.3);for(let i=0;i<30;i++){const R=rnd(60+i);P('sph',glowM('#e8ff80'),[(R()-.5)*16,.4+R()*1.6,-1-R()*8],.035,s,{ink:0,cast:false,recv:false})}}},
forest(s,tod){const n=tod!=='day';lights(s,tod,[5,10,-3],[0,0,0]);s.fog.near=7;s.fog.far=34;
 P('box',toon('#ffffff',{map:grass()}),[0,-.05,-6],[60,.1,40],s,{ink:0});P('box','#a88a5a',[0,0,.2],[2.4,.04,40],s,{ink:0,rot:[0,.25,0]});
 const R=rnd(51);for(let i=0;i<34;i++){const x=(R()-.5)*30,z=-3-R()*22;if(Math.abs(x)<2.2&&z>-6)continue;R()<.6?pine(s,x,z,.9+R()*.9,R()<.5?'#2f5e3a':'#3d6e46'):(P('cyl','#5a3e28',[x,1,z],[.18,2,.18],s),P('ico',R()<.5?'#4a7e3e':'#5e9050',[x,2.4,z],1+R()*.4,s))}
 for(let i=0;i<10;i++){const x=(R()-.5)*12,z=-.5-R()*6;R()<.5?P('ico','#8a8a90',[x,.15,z],.25+R()*.3,s):(P('cyl','#f0e8d8',[x,.12,z],[.05,.24,.05],s,{ink:.01}),P('sph','#d04a3a',[x,.26,z],[.14,.08,.14],s,{ink:.01}))}
 if(n){stars(s,200);for(let i=0;i<50;i++)P('sph',glowM('#e8ff80'),[(R()-.5)*14,.3+R()*2.4,-R()*10],.035,s,{ink:0,cast:false,recv:false});lamp(s,[0,2,0],'#9fb4ff',6,10)}
 else shaft(s,'#fff0c8',[1,3,-3],[0,0,.35],[2.4,7,1],.25)},
beach(s,tod){const n=tod!=='day';lights(s,tod,[-8,9,-10],[0,0,0]);
 P('box',toon('#ffffff',{map:sand()}),[0,-.05,2],[70,.1,22],s,{ink:0});P('box',n?toon('#1c3a6a',{emissive:'#1c3a6a',emissiveIntensity:.3}):toon('#3a9ad0',{emissive:'#2a7ab0',emissiveIntensity:.25}),[0,-.08,-24],[90,.05,30],s,{ink:0,cast:false});
 for(let i=0;i<3;i++)P('box','#f4faff',[0,-.02,-9.2-i*2.5],[90,.04,.12],s,{ink:0,cast:false});
 P('sph',n?'#1a2a3a':'#4a8a5a',[-22,-3,-40],8,s,{ink:.05,cast:false});P('sph',glowM(n?'#fff6d8':tod==='evening'?'#ff9a50':'#fff4c0'),[14,n?16:tod==='evening'?3:20,-60],n?1.6:3,s,{ink:0,cast:false});
 palm(s,-3.4,-2.6,1.2,.25);palm(s,4.2,-4,1.4,-.2);palm(s,-8,-6,1.1,.15);
 const u=new THREE.Group();u.position.set(2.4,0,-1.2);s.add(u);P('cyl','#e8e0d0',[0,1.1,0],[.04,2.2,.04],u,{ink:.01});for(let i=0;i<8;i++)P('cone',i%2?'#e05a4a':'#ffffff',[0,2.25,0],[1.5,.5,1.5],u,{rot:[0,i*Math.PI/4,0],ink:i?0:.03});
 P('box','#4a8ad0',[1.6,.2,-.4],[.7,.05,1.6],s,{rot:[.15,0,0]});if(n){stars(s,400);lamp(s,[0,3,0],'#ffc070',6,10)}},
hospital(s,tod){const n=tod!=='day';lights(s,tod,[-8,8,2],[1,0,-1]);shell(s,toon('#ffffff',{map:tiles()}),'#d8ece4','#cce2da');
 P('box','#b8d8d0',[0,.5,-3.08],[16,1,.04],s,{ink:0,cast:false});winWall(s,-5.86,3,-.6,2.6,2.2,n,Math.PI/2);shaft(s,n?'#7a8cff':'#fff0c8',[-3.6,2,-.6],[0,1.15,.55],[3,5.5,1],n?.12:.28);
 const b=new THREE.Group();b.position.set(-1.4,0,-1.6);s.add(b);P('box','#c0c8d0',[0,.45,0],[1.1,.1,2.2],b);P('box','#f4f6f8',[0,.6,0],[1,.2,2.1],b);P('box','#8ab0d8',[0,.72,.3],[1.05,.06,1.3],b);P(cap(.14,.5),'#fbfbf8',[0,.8,-.8],null,b,{rot:[0,0,Math.PI/2]});
 for(const x of [-.58,.58])P('box','#a0a8b0',[x,.85,.2],[.04,.4,1.2],b,{ink:.01});P('box','#a0a8b0',[0,1.1,-1.08],[1.1,1.1,.06],b);
 P('cyl','#a0a8b0',[.2,1,-2.6],[.025,2,.025],s,{ink:.01});P('box',toon('#d8f0ff',{transparent:true,opacity:.8}),[.2,1.85,-2.6],[.2,.3,.08],s,{ink:.01});
 P('box','#2a2c34',[-2.6,1.5,-2.9],[.6,.45,.3],s);P('box',glowM('#40e080',.9),[-2.6,1.5,-2.74],[.5,.35,.01],s,{ink:0});
 for(let i=0;i<5;i++)P('cyl','#9ab8e0',[1.8+i*.3,1.6,-1.5+Math.sin(i)*.08],[.12,3,.12],s,{ink:.012});P('cyl','#c0c8d0',[2.4,3.15,-1.5],[.02,1.8,.02],s,{ink:0,rot:[0,0,Math.PI/2]});
 for(const x of [3.6,4.4])P('box','#4a7ab0',[x,.45,-2.4],[.6,.08,.6],s),P('box','#4a7ab0',[x,.8,-2.68],[.6,.6,.06],s);
 for(const x of [-3,0,3])P('box',glowM('#ffffff',n?1:.4),[x,6,0],[1.4,.05,.6],s,{ink:0,cast:false});if(n)lamp(s,[0,5.4,0],'#e8fff4',9,14)}
});
SET_LIST.push(['bedroom','ห้องนอน (เตียง หน้าต่าง โคมหัวเตียง)'],['kitchen','ห้องครัว (เคาน์เตอร์ ตู้เย็น โคมแขวน)'],['office','ออฟฟิศ (โต๊ะคอม กระจกวิวเมือง)'],['shop','ร้านสะดวกซื้อ (ชั้นสินค้า ตู้แช่)'],['village','หมู่บ้านไทย (บ้านไม้ใต้ถุนสูง มะพร้าว นาข้าว)'],['forest','ป่า (สน ทางเดิน เห็ด หิ่งห้อย)'],['beach','ทะเล (ชายหาด มะพร้าว ร่ม)'],['hospital','โรงพยาบาล (เตียงคนไข้ ม่านกั้น)']);
Object.assign(BG2SET,{bedroom:'bedroom',room_night:'bedroom',kitchen:'kitchen',office:'office',shop:'shop',market:'shop',hospital:'hospital',lab:'hospital',village:'village',rural_night:'village',temple:'village',forest:'forest',forest_night:'forest',mountain:'forest',cave:'forest',cemetery:'forest',dark_fog:'forest',beach:'beach',sunset:'beach',desert:'beach',snow:'park',sky_day:'park'});

/* ---------- พร็อพ 3D (ชื่อเดียวกับ PROP_LIST เดิม) ---------- */
let HEART=null;const heartGeo=()=>HEART||(HEART=(()=>{const s=new THREE.Shape();s.moveTo(0,-.5);s.bezierCurveTo(-.6,-.1,-.55,.45,-.25,.45);s.bezierCurveTo(-.08,.45,0,.3,0,.2);s.bezierCurveTo(0,.3,.08,.45,.25,.45);s.bezierCurveTo(.55,.45,.6,-.1,0,-.5);const g=new THREE.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSize:.04,bevelThickness:.04,bevelSegments:2});g.center();return g})());
const PR={
 box:g=>{P('box','#c8955a',[0,.3,0],[.6,.6,.6],g);P('box','#e8c07a',[0,.6,0],[.62,.02,.12],g,{ink:0})},
 gift:g=>{P('box','#d04a5a',[0,.24,0],[.48,.48,.48],g);P('box','#f0d060',[0,.24,0],[.5,.5,.09],g,{ink:0});P('box','#f0d060',[0,.24,0],[.09,.5,.5],g,{ink:0});P('sph','#f0d060',[0,.52,0],[.12,.07,.12],g)},
 money_bag:g=>{P('sph','#c8a060',[0,.32,0],[.32,.32,.3],g);P('cyl','#a88040',[0,.66,0],[.1,.12,.1],g);P('box','#2a7a3a',[0,.34,.31],[.14,.2,.02],g,{ink:0})},
 cash:g=>{for(let i=0;i<4;i++)P('box','#7ab878',[0,.03+i*.05,0],[.5,.04,.26],g,{rot:[0,i*.2,0],ink:.008})},
 coins:g=>{for(let i=0;i<6;i++)P('cyl','#f0c040',[(i%2)*.04,.03+i*.05,0],[.16,.045,.16],g,{ink:.008})},
 heart_p:g=>{P(heartGeo(),'#e84a6a',[0,.3,0],.6,g)},broken_heart:g=>{P(heartGeo(),'#8a2a3a',[0,.3,0],.6,g,{rot:[0,0,.15]})},
 ring:g=>{P(new THREE.TorusGeometry(.1,.025,10,24),'#f0c040',[0,.13,0],null,g);P('ico',toon('#c8f0ff',{emissive:'#a0e0ff',emissiveIntensity:.5}),[0,.25,0],.04,g,{ink:0})},
 flower_p:g=>{P('cyl','#c86a40',[0,.15,0],[.14,.3,.14],g);P('cyl','#4a8a3a',[0,.5,0],[.015,.5,.015],g,{ink:0});for(let i=0;i<6;i++){const a=i/6*Math.PI*2;P('sph','#f07ab0',[Math.cos(a)*.08,.78,Math.sin(a)*.08],.06,g,{ink:.006})}P('sph','#f0d040',[0,.78,0],.045,g,{ink:0})},
 cake:g=>{P('cyl','#f0d8b0',[0,.12,0],[.35,.24,.35],g);P('cyl','#f4a0b8',[0,.26,0],[.36,.06,.36],g);P('cyl','#f8f0e0',[0,.38,0],[.04,.18,.04],g,{ink:0});P('sph',glowM('#ffb030'),[0,.5,0],[.03,.06,.03],g,{ink:0})},
 phone:g=>{P('box','#1e2028',[0,.17,0],[.16,.32,.02],g,{ink:.006});P('box',glowM('#6ab0ff',.8),[0,.17,.011],[.14,.28,.002],g,{ink:0})},
 laptop:g=>{P('box','#b0b4bc',[0,.015,0],[.5,.03,.34],g);P('box','#b0b4bc',[0,.18,-.17],[.5,.33,.02],g,{rot:[-.2,0,0]});P('box',glowM('#80b8ff',.7),[0,.18,-.155],[.45,.28,.002],g,{ink:0,rot:[-.2,0,0]})},
 tv:g=>{P('box','#1e2028',[0,.75,0],[1.3,.78,.08],g);P('box',glowM('#5aa0e0',.7),[0,.75,.045],[1.2,.68,.01],g,{ink:0});P('box','#2a2c34',[0,.18,0],[.5,.36,.3],g)},
 camera:g=>{P('box','#2a2c34',[0,.14,0],[.34,.22,.14],g);P('cyl','#3a3c44',[0,.14,.1],[.08,.1,.08],g,{rot:[Math.PI/2,0,0]})},
 book:g=>{P('box','#c0504a',[0,.04,0],[.34,.08,.46],g);P('box','#f4f0e4',[.01,.04,0],[.32,.065,.44],g,{ink:0})},
 letter:g=>{P('box','#f4f0e4',[0,.01,0],[.4,.02,.26],g);P('cone','#e0d8c0',[0,.021,-.06],[.2,.002,.14],g,{ink:0,rot:[0,Math.PI/4,0]});P('sph','#c0302c',[0,.03,0],[.04,.01,.04],g,{ink:0})},
 map_p:g=>{P('box','#e8d8a8',[0,.01,0],[.6,.015,.42],g);P('box','#c04a3a',[.1,.02,.05],[.04,.004,.04],g,{ink:0})},
 key:g=>{P(new THREE.TorusGeometry(.06,.02,8,18),'#e0b84a',[0,.08,0],null,g);P('box','#e0b84a',[0,.08,.16],[.025,.025,.2],g);P('box','#e0b84a',[.025,.08,.22],[.03,.02,.03],g,{ink:0})},
 clock:g=>{P('cyl','#e0b84a',[0,.4,0],[.36,.06,.36],g,{rot:[Math.PI/2,0,0]});P('cyl','#fbf8f0',[0,.4,.032],[.31,.01,.31],g,{ink:0,rot:[Math.PI/2,0,0]});P('box','#2a2a30',[0,.47,.04],[.02,.14,.01],g,{ink:0});P('box','#2a2a30',[.06,.4,.04],[.12,.02,.01],g,{ink:0});P('box','#8a6040',[0,.02,0],[.3,.04,.12],g)},
 hourglass:g=>{P('cyl','#8a6040',[0,.02,0],[.2,.04,.2],g);P('cyl','#8a6040',[0,.58,0],[.2,.04,.2],g);P('cone',toon('#f0d890',{transparent:true,opacity:.85}),[0,.18,0],[.15,.28,.15],g,{rot:[Math.PI,0,0]});P('cone',toon('#d0e8f0',{transparent:true,opacity:.6}),[0,.43,0],[.15,.28,.15],g)},
 bulb:g=>{P('sph',glowM('#ffe890',.9),[0,.32,0],.16,g);P('cyl','#a0a0a8',[0,.13,0],[.07,.12,.07],g)},
 candle:g=>{P('cyl','#f4ecd8',[0,.15,0],[.06,.3,.06],g);P('sph',glowM('#ffb030'),[0,.36,0],[.035,.07,.035],g,{ink:0})},
 lamp:g=>{P('cyl','#3a3a44',[0,.03,0],[.25,.06,.25],g);P('cyl','#3a3a44',[0,.9,0],[.03,1.8,.03],g);P('cone',glowM('#f3d79a',.6),[0,1.85,0],[.32,.38,.32],g)},
 skull:g=>{P('sph','#f0ecdc',[0,.18,0],[.18,.17,.2],g);for(const s of [-1,1])P('sph','#1a1418',[.06*s,.2,.16],.04,g,{ink:0})},
 cross_grave:g=>{P('box','#9a9aa4',[0,.5,0],[.14,1,.12],g);P('box','#9a9aa4',[0,.72,0],[.5,.12,.12],g);P('box','#7a7a84',[0,.04,0],[.5,.08,.3],g)},
 sword:g=>{P('box','#d0d8e0',[0,.6,0],[.06,.9,.015],g);P('box','#c0a040',[0,.15,0],[.28,.04,.06],g);P('cyl','#6a3a2a',[0,.06,0],[.025,.14,.025],g)},
 flag:g=>{P('cyl','#c0c0c8',[0,.9,0],[.025,1.8,.025],g);P('box','#d04a3a',[.3,1.55,0],[.6,.38,.015],g)},
 crown_p:g=>{P('cyl','#f0c040',[0,.08,0],[.18,.16,.18],g);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;P('cone','#f0c040',[Math.cos(a)*.16,.22,Math.sin(a)*.16],[.05,.12,.05],g,{ink:.006})}P('sph','#d03050',[0,.1,.18],.035,g,{ink:0})},
 bottle:g=>{P('cyl',toon('#7ac0f0',{transparent:true,opacity:.85}),[0,.18,0],[.08,.36,.08],g);P('cyl','#2a6ad0',[0,.4,0],[.035,.06,.035],g)},
 umbrella:g=>{P('cyl','#3a3a44',[0,.5,0],[.02,1,.02],g);P('cone','#4a7ad0',[0,1.05,0],[.55,.25,.55],g)},
 ball:g=>{P('sph','#e84a3a',[0,.2,0],.2,g);P(new THREE.TorusGeometry(.2,.012,6,24),'#ffffff',[0,.2,0],null,g,{ink:0})},
 guitar:g=>{P('sph','#c87a3a',[0,.25,0],[.22,.26,.07],g);P('sph','#c87a3a',[0,.5,0],[.16,.18,.07],g);P('box','#5a3a20',[0,.85,0],[.05,.6,.03],g);P('cyl','#2a1a10',[0,.32,.06],[.06,.01,.06],g,{ink:0,rot:[Math.PI/2,0,0]})},
 chair:g=>{P('box','#a8703f',[0,.45,0],[.5,.06,.5],g);P('box','#a8703f',[0,.8,-.22],[.5,.6,.06],g);for(const [a,b] of [[-.2,-.2],[.2,-.2],[-.2,.2],[.2,.2]])P('box','#7a5030',[a,.22,b],[.05,.44,.05],g,{ink:.012})},
 table:g=>{P('box','#b08050',[0,.75,0],[1.2,.06,.7],g);for(const [a,b] of [[-.5,-.28],[.5,-.28],[-.5,.28],[.5,.28]])P('box','#7a5030',[a,.37,b],[.06,.74,.06],g,{ink:.012})},
 bench:g=>{P('box','#a8703f',[0,.45,0],[1.6,.08,.45],g);P('box','#a8703f',[0,.8,-.2],[1.6,.35,.06],g);for(const a of [-.65,.65])P('box','#3a3c44',[a,.22,0],[.07,.45,.4],g,{ink:.012})},
 bed:g=>{P('box','#8a6040',[0,.22,0],[1.2,.44,2],g);P('box','#f4f0e8',[0,.5,0],[1.15,.18,1.95],g);P('box','#6a8ad0',[0,.62,.3],[1.18,.08,1.3],g);P('box','#8a6040',[0,.6,-.98],[1.25,1.2,.08],g)},
 door:g=>{P('box','#7a5232',[0,1.05,0],[1,2.1,.08],g);P('sph','#e0b84a',[.38,1,.06],.04,g,{ink:0});P('box','#5a3e2a',[0,2.15,0],[1.15,.1,.12],g)},
 sign_p:g=>{P('box','#7a5232',[0,.6,0],[.08,1.2,.08],g);P('box','#f4e8c0',[0,1.2,.04],[.9,.5,.05],g)},
 tree_p:g=>{P('cyl','#6a4a30',[0,.8,0],[.16,1.6,.16],g);P('ico','#4f8a46',[0,2,0],.9,g);P('ico','#5e9c52',[.3,2.5,.1],.6,g)},
 house_p:g=>{P('box','#e8d8b8',[0,.8,0],[2.2,1.6,1.8],g);for(const s of [-1,1])P('box','#b84a3a',[0,1.95,s*.5],[2.4,.1,1.2],g,{rot:[s*.6,0,0]});P('box','#7a5232',[0,.5,.91],[.5,1,.04],g);P('box',glowM('#bfe0ff',.4),[.7,.9,.91],[.4,.4,.03],g,{ink:0})},
 car:g=>{P('box','#3a7ac9',[0,.55,0],[2.6,.6,1.3],g);P('box','#3a7ac9',[-.2,1.02,0],[1.5,.5,1.2],g);P('box','#9fc6e8',[-.2,1.02,0],[1.35,.38,1.24],g,{ink:0});for(const [a,b] of [[-.85,.62],[.85,.62],[-.85,-.62],[.85,-.62]])P('cyl','#1e1f25',[a,.3,b],[.3,.2,.3],g,{rot:[Math.PI/2,0,0]})},
 bus:g=>{P('box','#f0b030',[0,1.2,0],[4,1.9,1.5],g);for(let i=0;i<5;i++)P('box','#9fc6e8',[-1.5+i*.75,1.5,.76],[.6,.6,.02],g,{ink:0});for(const [a,b] of [[-1.3,.7],[1.3,.7],[-1.3,-.7],[1.3,-.7]])P('cyl','#1e1f25',[a,.3,b],[.32,.22,.32],g,{rot:[Math.PI/2,0,0]})},
 boat:g=>{P('box','#a8703f',[0,.3,0],[2,.4,.8],g);P('box','#8a5a30',[1.05,.4,0],[.3,.5,.6],g,{rot:[0,0,.5]});P('cyl','#e8e0d0',[0,1.2,0],[.03,1.6,.03],g);P('cone','#f4f0e8',[.3,1.2,0],[.5,1.3,.02],g)},
 banana:g=>{P(cap(.06,.3),'#f4d040',[0,.08,0],null,g,{rot:[0,0,1.2]})},
 banana_bunch:g=>{for(let i=0;i<5;i++)P(cap(.06,.3),'#f4d040',[-.12+i*.06,.12+Math.abs(i-2)*.02,0],null,g,{rot:[0,i*.15-.3,1.2]})},
 leaf:g=>{P('sph','#4f9a48',[0,.02,0],[.25,.02,.12],g)},
 schoolbag:g=>{P('box','#3a5ab0',[0,.25,0],[.42,.5,.22],g);P('box','#2a4a90',[0,.18,.13],[.32,.2,.06],g)},
 briefcase:g=>{P('box','#5a3a22',[0,.2,0],[.5,.36,.12],g);P(new THREE.TorusGeometry(.07,.015,6,12,Math.PI),'#3a2a1a',[0,.38,0],null,g,{ink:0})}};
const BIG=new Set(['tv','lamp','cross_grave','flag','umbrella','chair','table','bench','bed','door','sign_p','tree_p','house_p','car','bus','boat','guitar','box','sword']);
export const has3=t=>!!PR[t];
const PRP=new Map();
function prop3(type,key){const k=type+'|'+key;if(PRP.has(k))return PRP.get(k);const g=new THREE.Group(),inner=new THREE.Group();g.add(inner);PR[type](inner);
 const bb=new THREE.Box3().setFromObject(inner);g.userData.h=bb.max.y-bb.min.y||.3;PRP.set(k,g);return g}

/* ---------- ของฉากหน้าบังกล้อง (หน่วย = ครึ่งความสูงเฟรม) ---------- */
const FGB={
 plant:(g,s)=>{for(let i=0;i<9;i++){const a=-.3+i*.22;P('sph',i%2?'#2f5a30':'#3c6e3a',[s*(.52+Math.cos(a)*.28),-.82+Math.sin(a+.6)*.35,-i*.02],[.34,.06,.12],g,{rot:[0,0,s*(a+.4)],ink:.05})}P('cyl','#6a3a28',[s*.55,-1.05,0],[.26,.4,.26],g,{ink:.05})},
 curtain:(g,s)=>{for(let j=0;j<4;j++)P('cyl',j%2?'#7a2a2a':'#8e3430',[s*(.42+j*.06),0,-j*.04],[.07,2.4,.07],g,{ink:.04});P('cyl','#c0a060',[s*.4,1.02,0],[.02,.8,.02],g,{rot:[0,0,Math.PI/2],ink:.03})},
 frame:(g,s)=>{P('box','#5a3e2a',[s*.5,0,0],[.14,2.6,.12],g,{ink:.05});P('box','#5a3e2a',[s*.2,1.02,0],[.7,.12,.12],g,{ink:.05})},
 tree:(g,s)=>{P('cyl','#4a3424',[s*.52,0,0],[.14,2.6,.14],g,{ink:.05});for(let i=0;i<4;i++)P('ico',i%2?'#355e34':'#2c5030',[s*(.25+i*.12),.88+(i%2)*.12,-i*.05],.22,g,{ink:.05})},
 shelf:(g,s)=>{P('box','#6a4a30',[s*.6,0,0],[.06,2.6,.36],g,{ink:.04});const cs=['#c0504a','#4a7ab0','#e0b050','#5a9a6a'];for(let r=0;r<4;r++){P('box','#6a4a30',[s*.48,-.8+r*.55,0],[.26,.03,.34],g,{ink:.03});for(let i=0;i<2;i++)P('cyl',cs[(r+i)%4],[s*(.42+i*.07),-.69+r*.55,-.05*i],[.03,.2,.03],g,{ink:.025})}},
 post:(g,s)=>{P('cyl','#2e3038',[s*.42,0,0],[.04,2.6,.04],g,{ink:.04});P('box','#2a6ad0',[s*.42,.55,.03],[.24,.32,.02],g,{ink:.03})},
 grass:(g,s)=>{const R=rnd(77);for(let i=0;i<22;i++)P('cone',R()<.5?'#3c6e3a':'#4f8a46',[-.6+i*.055,-.95,-R()*.1],[.04,.28+R()*.25,.03],g,{rot:[0,0,(R()-.5)*.6],ink:.03})},
 window:(g,s)=>{P('box','#e8e4dc',[s*.5,0,0],[.12,2.6,.1],g,{ink:.05});P('box','#e8e4dc',[0,.92,0],[1.2,.1,.1],g,{ink:.05});P('box',toon('#bfe6ff',{transparent:true,opacity:.18}),[s*.3,0,-.02],[.4,2,.01],g,{ink:0})}};
export const FG_LIST=[['auto','อัตโนมัติ (บางฉาก)'],['none','ไม่มี'],['plant','ต้นไม้ใบหน้ากล้อง'],['curtain','ม่าน'],['frame','กรอบประตู'],['window','กรอบหน้าต่างกระจก'],['tree','ลำต้น+กิ่งไม้'],['shelf','ชั้นวางของ'],['post','เสาป้าย'],['grass','หญ้าขอบล่าง']];
const FGA={room:['plant','curtain'],bedroom:['curtain','plant'],kitchen:['shelf','frame'],classroom:['window','frame'],office:['plant','window'],shop:['shelf','post'],hospital:['frame','curtain'],street:['post','plant'],park:['tree','grass'],village:['tree','grass'],forest:['tree','grass'],beach:['plant','grass']};
const FGP=new Map();
function fgObj(k,s){const key=k+s;if(!FGP.has(key)){const g=new THREE.Group();FGB[k](g,s);g.traverse(o=>{if(o.isMesh)o.castShadow=false});FGP.set(key,g)}return FGP.get(key)}
let FGON=null;
function placeFg(sc,r,setK,si,sh,k,d){if(FGON){FGON.visible=false;FGON=null}
 let v=sc.fg3d||r.fg3d||'auto';if(v==='none')return;
 if(v==='auto'){if(['eyes','close','crash_zoom','zoom_punch','top_down','drone','pov','ots'].includes(sh))return;if(si%2&&sh!=='reveal'&&sh!=='ots')return;const a=FGA[setK]||['plant'];v=a[(si>>1)%a.length]}
 if(!FGB[v])return;const s=d>0?-1:1,g=fgObj(v,s);camera.add(g);g.visible=true;FGON=g;
 const dist=1.5,hh=dist*Math.tan(camera.fov*Math.PI/360),hw=hh*camera.aspect;g.scale.setScalar(hh);
 const off=sh==='reveal'?lp(-.5,.15,ez(k)):lp(.03,-.03,k);g.position.set(s*off*hh,0,-dist)}

/* ---------- มุมกล้อง 3D ใหม่ ---------- */
export const SHOT3_LIST=[['crane_up','เครนยกกล้องขึ้น (3D)','tilt_up'],['crane_down','เครนลดกล้องลง (3D)','tilt_down'],['orbit_slow','โคจรรอบตัวช้า ๆ (3D)','orbit'],['orbit_full','โคจรครึ่งวงรอบตัว (3D)','orbit'],['low_orbit','มุมต่ำโคจร (3D)','low'],['drone','โดรนบินเข้าหา (3D)','extreme_wide'],['reveal','เลื่อนผ่านของบัง เผยตัว (3D)','truck'],['dolly_zoom','ดอลลี่ซูม เวอร์ติโก (3D)','dolly_in']];
const AUTO3={wide:['orbit_slow','crane_down','reveal','drone'],extreme_wide:['drone','crane_down'],medium:['orbit_slow','low_orbit','reveal'],two_shot:['orbit_slow','reveal'],dolly_in:['dolly_zoom'],tilt_up:['crane_up'],tilt_down:['crane_down']};

/* ฉากรางรถไฟ 3D (เพิ่มแชท Blue Cat Blues): รางทอดยาวสุดขอบฟ้า หมอนไม้ เสาไฟ เนินเขา ไฟหน้ารถไฟไกล ๆ */
SETS.railway=function(s,tod){const n=tod==='night',ev=tod==='evening';lights(s,tod,[-8,9,-10],[0,0,0]);
 P('box',n?'#2a2630':ev?'#6a5048':'#7a8a5a',[0,-.05,-18],[90,.1,70],s,{ink:0});P('box',n?'#3a3640':'#8a7a6e',[0,0,-18],[3.4,.12,70],s,{ink:0});
 for(let z=5;z>-50;z-=.9)P('box','#5a3e2a',[0,.1,z],[2.6,.09,.28],s,{ink:.01});
 for(const x of [-.72,.72])P('box','#a8aeb6',[x,.2,-20],[.09,.13,70],s,{ink:.012});
 for(let i=0;i<9;i++){const z=3-i*6;P('cyl','#4a3a2e',[-3.4,1.9,z],[.07,3.8,.07],s,{ink:.01});P('box','#4a3a2e',[-3.4,3.5,z],[1,.07,.07],s,{ink:.01})}
 P('sph',n?'#141428':'#5a3a5e',[-22,-6,-52],15,s,{ink:.04,cast:false});P('sph',n?'#1a1a30':'#6a4060',[20,-7,-58],16,s,{ink:.04,cast:false});
 P('sph',glowM(n?'#f3ead2':ev?'#ffb070':'#fff4c0'),[7,n?14:4,-62],n?1.6:3.4,s,{ink:0,cast:false});
 P('sph',glowM('#fff3c0'),[0,.75,-46],.4,s,{ink:0,cast:false});
 for(let i=0;i<14;i++){const x=(i%2?1:-1)*(2+((i*37)%7)*.5),z=2-i*3.1;P('cone',n?'#24302a':'#4a6a3a',[x,.18,z],[.25,.36,.25],s,{ink:.008,cast:false})}
 if(n){stars(s,300);lamp(s,[0,1,-40],'#fff0c0',4,20)}};
SET_LIST.push(['railway','รางรถไฟ (ทอดยาว หมอนไม้ เสาไฟ)']);Object.assign(BG2SET,{railway:'railway',railway_night:'railway'});if(typeof FGA!=='undefined')FGA.railway=['post','grass'];
