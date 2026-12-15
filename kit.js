"use strict";
/* ===== คลังของนครลิง Studio: สไตล์ ฉากหลัง ตัวละคร ท่าทาง พร็อพ เอฟเฟกต์ การ์ด =====
   โหลดหลังสคริปต์หลักใน index.html ใช้ตัวช่วย rr/ell/glow/vgrad/floor/stars/skyline/shade จากสคริปต์หลัก */

/* ---------- สไตล์ภาพ ---------- */
Object.assign(STYLES,{
 horror:{ink:'#07090c',line:2.5,accent:'#c4121b',gold:'#d8c27a',glow:'#7fa6b8',cool:'#5ad1c0',card:'#e9e4da',cardInk:'#111',vig:1,grain:.12,night:1,tint:'rgba(10,60,55,.20)'},
 history:{ink:'#2a1608',line:3,accent:'#b3261e',gold:'#e0a83a',glow:'#ffb35c',cool:'#7fb3d5',card:'#f3e6c8',cardInk:'#2a1608',vig:.75,grain:.07,night:.6,tint:'rgba(140,80,20,.14)'},
 pixel:{ink:'#1a1426',line:5,accent:'#ff3b3b',gold:'#ffd23f',glow:'#ffb15c',cool:'#5ce1ff',card:'#fff5d6',cardInk:'#1a1426',vig:.25,grain:0,night:.5,pixel:7},
 noir:{ink:'#050505',line:3,accent:'#e8e8e8',gold:'#f2f2f2',glow:'#fff7e6',cool:'#cfd8e0',card:'#f2f2f2',cardInk:'#111',vig:1,grain:.14,night:1,gray:1},
 bright:{ink:'#1d2433',line:4,accent:'#ff4757',gold:'#ffc312',glow:'#fff3b0',cool:'#7bed9f',card:'#ffffff',cardInk:'#1d2433',vig:.12,grain:.015,night:.3},
 neon:{ink:'#05010f',line:3,accent:'#ff2bd6',gold:'#ffe94a',glow:'#b14bff',cool:'#00f0ff',card:'#120a2a',cardInk:'#f6eaff',vig:.7,grain:.05,night:1,tint:'rgba(120,0,200,.10)'},
 paper:{ink:'#2b2420',line:5,accent:'#d6452f',gold:'#e8b04a',glow:'#fff1c9',cool:'#6fa8c9',card:'#fffaf0',cardInk:'#2b2420',vig:.25,grain:.04,night:.3,paper:1},
 sepia:{ink:'#2a1d12',line:3,accent:'#9c2b1f',gold:'#d9a54a',glow:'#ffcc88',cool:'#9db4c0',card:'#efe2c4',cardInk:'#2a1d12',vig:.85,grain:.1,night:.6,sepia:1}
});
const STYLE_LIST=[['cinematic','มืด แบบหนัง'],['cute','สดใส น่ารัก'],['horror','สยองขวัญ'],['history','ประวัติศาสตร์ แสงอุ่น'],['sepia','ภาพเก่า ซีเปีย'],['pixel','8-bit พิกเซล'],['noir','ขาวดำ ฟิล์มนัวร์'],['bright','สว่าง แบบ Real Lens'],['neon','นีออน ไซเบอร์'],['paper','กระดาษ วาดมือ']];

/* ---------- ตัวช่วยวาด ---------- */
function poly(c,pts,col){c.fillStyle=col;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill()}
function skyG(c,stops,y1){c.fillStyle=vgrad(c,-BGY,y1||FLOOR,stops);c.fillRect(-BGX,-BGY,BW,BH)}
function hills(c,R,y,amp,col,n){c.fillStyle=col;c.beginPath();c.moveTo(-BGX,H+BGY);c.lineTo(-BGX,y);const st=BW/n;for(let i=1;i<=n;i++){const x=-BGX+i*st;c.quadraticCurveTo(x-st/2,y-amp*(.5+R()*.7),x,y-amp*R()*.25)}c.lineTo(W+BGX,H+BGY);c.closePath();c.fill()}
function treeR(c,x,y,h,col,trunk){c.fillStyle=trunk;c.fillRect(x-h*.05,y-h*.5,h*.1,h*.5);c.fillStyle=col;ell(c,x,y-h*.68,h*.3,h*.3);c.fill();ell(c,x-h*.2,y-h*.52,h*.22,h*.2);c.fill();ell(c,x+h*.2,y-h*.54,h*.22,h*.2);c.fill();c.fillStyle=shade(col,.15);ell(c,x-h*.08,y-h*.78,h*.12,h*.1);c.fill()}
function pine(c,x,y,h,col){c.fillStyle=shade(col,-.3);c.fillRect(x-h*.04,y-h*.22,h*.08,h*.22);for(let k=0;k<3;k++)poly(c,[[x,y-h+k*h*.2],[x-h*.3,y-h*.42+k*h*.2],[x+h*.3,y-h*.42+k*h*.2]],col)}
function moonAt(c,x,y,r,col){glow(c,x,y,r*4,col,.28);ell(c,x,y,r,r);c.fillStyle=col;c.fill()}
function winR(c,x,y,w,h,cols,frame){c.fillStyle=vgrad(c,y,y+h,cols);c.fillRect(x,y,w,h);c.strokeStyle=frame;c.lineWidth=16;c.strokeRect(x,y,w,h);c.lineWidth=9;c.beginPath();c.moveTo(x+w/2,y);c.lineTo(x+w/2,y+h);c.moveTo(x,y+h/2);c.lineTo(x+w,y+h/2);c.stroke()}
function wall(c,top,bot,f1,f2,base){skyG(c,[top,bot]);c.fillStyle=base||shade(bot,-.3);c.fillRect(-BGX,FLOOR-46,BW,46);floor(c,FLOOR,f1,f2)}
function persp(c,hz,cols){/* พื้นทางเดินแบบเปอร์สเปกทีฟ */c.fillStyle=vgrad(c,hz,H+BGY,cols);c.beginPath();c.moveTo(440,hz);c.lineTo(640,hz);c.lineTo(W+BGX,H+BGY);c.lineTo(-BGX,H+BGY);c.fill()}
function tower(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y-h,w,h);for(let i=0;i<w;i+=w/4)c.fillRect(x+i,y-h-24,w/8,24)}
function thaiRoof(c,x,y,w,h,col,gold){for(let t=0;t<3;t++){const ww=w*(1-t*.2),yy=y-t*h*.28,ph=h*.42;poly(c,[[x-ww/2,yy],[x-ww*.16,yy-ph],[x+ww*.16,yy-ph],[x+ww/2,yy]],t%2?shade(col,-.18):col);c.strokeStyle=gold;c.lineWidth=7;c.beginPath();c.moveTo(x-ww/2,yy);c.lineTo(x-ww*.16,yy-ph);c.moveTo(x+ww/2,yy);c.lineTo(x+ww*.16,yy-ph);c.stroke();c.fillStyle=gold;for(const s of[-1,1]){c.beginPath();c.moveTo(x+s*ww/2,yy);c.quadraticCurveTo(x+s*(ww/2+34),yy-6,x+s*(ww/2+22),yy-56);c.lineTo(x+s*(ww/2-8),yy-6);c.fill()}poly(c,[[x-ww*.16,yy-ph],[x,yy-ph-h*.22],[x+ww*.16,yy-ph]],shade(col,-.3))}c.fillStyle=gold;c.beginPath();c.moveTo(x,y-h*1.25);c.quadraticCurveTo(x+40,y-h*1.25,x+30,y-h*1.35);c.lineTo(x,y-h*1.15);c.fill()}
function house(c,x,y,w,h,wallC,roofC,win){c.fillStyle=wallC;c.fillRect(x,y-h,w,h);poly(c,[[x-20,y-h],[x+w/2,y-h-w*.45],[x+w+20,y-h]],roofC);if(win){c.fillStyle=win;c.fillRect(x+w*.2,y-h*.7,w*.22,h*.3);c.fillRect(x+w*.58,y-h*.7,w*.22,h*.3)}}
function desks(c,y,n,col,top){for(let i=0;i<n;i++){const x=-60+i*(W+120)/(n-1);c.fillStyle=col;c.fillRect(x-80,y,160,18);c.fillStyle=shade(col,-.3);c.fillRect(x-70,y+18,14,90);c.fillRect(x+56,y+18,14,90);if(top){c.fillStyle=top;c.fillRect(x-40,y-10,60,10)}}}

/* ---------- ฉากหลังเพิ่ม ---------- */
Object.assign(BGS,{
 railway(c,S,R){skyG(c,['#191838','#6a3a5e','#f08a4b'],1080);glow(c,540,1060,760,'#ffb070',.55);ell(c,540,1050,90,90);c.fillStyle='#ffd9a0';c.fill();hills(c,R,1090,140,'#3a2440',7);hills(c,R,1100,70,'#24182c',11);
  c.fillStyle=vgrad(c,1080,H+BGY,['#3a2c22','#120c08']);c.fillRect(-BGX,1080,BW,H+BGY-1080);poly(c,[[470,1080],[610,1080],[W+BGX+120,H+BGY],[-BGX-120,H+BGY]],'#4d4642');
  for(let i=0;i<26;i++){const k=Math.pow(i/26,2.1),y=1082+k*(H+BGY-1082),hw=lerp(60,980,k);c.fillStyle='#3b2618';c.fillRect(540-hw,y,hw*2,lerp(3,46,k))}
  for(const s of[-1,1]){c.fillStyle='#d8d0c8';c.beginPath();c.moveTo(540+s*28,1080);c.lineTo(540+s*34,1080);c.lineTo(540+s*700,H+BGY);c.lineTo(540+s*660,H+BGY);c.fill()}
  for(let i=0;i<6;i++){const k=Math.pow((i+1)/7,1.7),y=1080+k*560,x=540-lerp(130,980,k),h=lerp(50,820,k),w=lerp(3,18,k);c.fillStyle='#1b1220';c.fillRect(x,y-h,w,h);c.fillRect(x-lerp(8,80,k),y-h+lerp(4,30,k),lerp(16,160,k),lerp(2,10,k))}},
 railway_night(c,S,R){skyG(c,['#02030a','#0c1430','#1c2447'],1080);stars(c,R,140,1000);moonAt(c,820,300,70,'#f3ead2');hills(c,R,1090,120,'#0a0e1c',8);BGS._rails(c,'#151210','#2c2826','#8f8a86')},
 _rails(c,g,b,r){c.fillStyle=g;c.fillRect(-BGX,1080,BW,H+BGY-1080);poly(c,[[470,1080],[610,1080],[W+BGX+120,H+BGY],[-BGX-120,H+BGY]],b);for(let i=0;i<26;i++){const k=Math.pow(i/26,2.1),y=1082+k*(H+BGY-1082),hw=lerp(60,980,k);c.fillStyle='#1d140d';c.fillRect(540-hw,y,hw*2,lerp(3,46,k))}for(const s of[-1,1]){c.fillStyle=r;c.beginPath();c.moveTo(540+s*28,1080);c.lineTo(540+s*34,1080);c.lineTo(540+s*700,H+BGY);c.lineTo(540+s*660,H+BGY);c.fill()}},
 train_station(c,S,R){wall(c,'#c9cfd6','#9aa4ae','#8b8f96','#4c5058');c.fillStyle='#2f3a48';c.fillRect(-BGX,120,BW,90);for(let i=0;i<6;i++){c.fillStyle='#39434f';c.fillRect(-80+i*240,210,26,FLOOR-210)}c.fillStyle='#16324a';rr(c,300,300,480,120,12);c.fill();c.fillStyle='#ffd23f';c.font='700 60px Kanit';c.textAlign='center';c.fillText('สถานี',540,380);c.fillStyle='#fff';c.fillRect(-BGX,FLOOR-10,BW,14);c.fillStyle='#e6c35a';c.fillRect(-BGX,FLOOR+20,BW,16)},
 classroom(c,S,R){wall(c,'#f3e7c9','#e2cf9f','#b98b5a','#7a5532','#8a6a44');c.fillStyle='#2f5a3e';rr(c,160,300,760,420,14);c.fill();c.strokeStyle='#8a6a44';c.lineWidth=22;c.stroke();c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=5;c.beginPath();c.moveTo(240,420);c.lineTo(520,420);c.moveTo(240,500);c.lineTo(660,500);c.moveTo(240,580);c.lineTo(450,580);c.stroke();winR(c,-120,330,200,320,['#9fd8ff','#e8f7ff'],'#fff');winR(c,1000,330,200,320,['#9fd8ff','#e8f7ff'],'#fff');ell(c,540,200,60,60);c.fillStyle='#fff';c.fill();c.strokeStyle='#333';c.lineWidth=6;c.stroke();c.beginPath();c.moveTo(540,200);c.lineTo(540,160);c.moveTo(540,200);c.lineTo(570,210);c.stroke();desks(c,1560,5,'#c8955a','#ffffff')},
 classroom_dark(c,S,R){wall(c,'#1a1f1c','#0d100f','#2a2018','#0a0806','#1c140c');c.fillStyle='#132018';rr(c,160,300,760,420,14);c.fill();c.strokeStyle='#2c2418';c.lineWidth=22;c.stroke();c.fillStyle='rgba(196,18,27,.75)';c.font='800 90px Kanit';c.textAlign='center';c.fillText('อย่าหันหลัง',540,540);winR(c,-120,330,200,320,['#05070c','#111827'],'#2a2a2a');winR(c,1000,330,200,320,['#05070c','#111827'],'#2a2a2a');glow(c,540,250,500,'#7fa6b8',.12);desks(c,1560,5,'#3a2a1a')},
 corridor(c,S,R){skyG(c,['#0d1114','#1d2428']);c.fillStyle='#243036';poly(c,[[-BGX,-BGY],[400,700],[680,700],[W+BGX,-BGY]],'#151b1f');persp(c,1180,['#2a3236','#0b0e10']);c.fillStyle='#10161a';c.fillRect(400,700,280,480);for(let i=0;i<5;i++){const k=i/5,x1=lerp(-BGX,400,k),x2=lerp(W+BGX,680,k),y=lerp(-BGY,700,k),h=lerp(1500,400,k)*.55;c.fillStyle='#3a2a22';c.fillRect(x1+10,y+lerp(300,120,k),lerp(110,20,k),h);c.fillRect(x2-10-lerp(110,20,k),y+lerp(300,120,k),lerp(110,20,k),h)}for(let i=0;i<4;i++){const k=i/4;glow(c,540,lerp(40,690,k),lerp(260,60,k),'#cfe8ff',.35)}c.fillStyle='rgba(0,0,0,.35)';c.fillRect(400,700,280,480)},
 hospital(c,S,R){wall(c,'#e8f1f2','#cfe0e2','#b9c6c8','#7f8f92','#9fb3b6');c.fillStyle='#8fc9c4';c.fillRect(-BGX,820,BW,40);winR(c,620,300,360,380,['#b8e4ff','#eaf7ff'],'#fff');c.fillStyle='#9ecad0';for(let i=0;i<7;i++)c.fillRect(60+i*40,230,30,620);c.fillStyle='#fff';rr(c,80,1240,560,120,20);c.fill();c.fillStyle='#cfd9db';c.fillRect(110,1360,20,140);c.fillRect(590,1360,20,140);c.fillStyle='#7fb7d6';rr(c,90,1210,180,70,30);c.fill();c.fillStyle='#bfc8ca';c.fillRect(840,700,10,800);ell(c,845,720,40,60);c.fillStyle='rgba(180,230,255,.7)';c.fill();c.fillStyle='#e23b3b';c.fillRect(470,180,140,46);c.fillRect(517,133,46,140)},
 bedroom(c,S,R){wall(c,'#2c2a4a','#3a3560','#5a3d2b','#2a1a10');winR(c,120,320,360,420,['#0c1636','#1f2f6a'],'#d8c9a8');c.save();c.beginPath();c.rect(120,320,360,420);c.clip();stars(c,R,30,800);moonAt(c,380,420,40,'#f6efd8');c.restore();c.fillStyle='#7a3d4f';c.fillRect(80,300,70,470);c.fillRect(450,300,70,470);c.fillStyle='#6b4a32';rr(c,560,1080,520,300,20);c.fill();c.fillStyle='#e8e2f2';rr(c,580,1130,480,140,30);c.fill();c.fillStyle='#8aa0e0';rr(c,560,1220,520,170,24);c.fill();c.fillStyle='#fff';rr(c,600,1110,150,80,30);c.fill();glow(c,960,880,360,'#ffcf7a',.5);c.fillStyle='#d9a441';poly(c,[[920,860],[1000,860],[980,800],[940,800]],'#f2c46b');c.fillStyle='#4a3528';c.fillRect(950,860,20,200)},
 living_room(c,S,R){wall(c,'#f4dfc4','#e8c9a2','#a8754a','#6a4628','#8a5d3a');winR(c,600,300,380,420,['#8fd3ff','#dff4ff'],'#fff');for(let i=0;i<3;i++){c.save();c.translate(160+i*150,420);c.rotate((R()-.5)*.1);c.fillStyle='#fff';c.fillRect(-55,-65,110,130);c.fillStyle=['#e8a87c','#85c1a5','#7fa6d6'][i];c.fillRect(-45,-55,90,90);c.restore()}c.fillStyle='#4e6e8e';rr(c,40,1150,620,260,40);c.fill();c.fillStyle='#5f83a6';rr(c,70,1110,560,140,40);c.fill();rr(c,20,1180,90,230,30);c.fill();rr(c,590,1180,90,230,30);c.fill();c.fillStyle='#ffb84d';rr(c,140,1140,120,90,24);c.fill();c.fillStyle='#2a2a2a';rr(c,760,980,300,190,10);c.fill();c.fillStyle='#4a8fd6';c.fillRect(775,995,270,160);c.fillStyle='#6b4a32';c.fillRect(740,1170,340,60);ell(c,540,FLOOR+170,560,110);c.fillStyle='#c46a5a';c.fill()},
 kitchen(c,S,R){wall(c,'#fbf4e4','#eadcc0','#d8d2c8','#a29a8c','#cfc6b4');for(let y=360;y<900;y+=60)for(let x=-BGX;x<W+BGX;x+=60){c.strokeStyle='rgba(0,0,0,.06)';c.lineWidth=2;c.strokeRect(x,y,60,60)}c.fillStyle='#7aa6a1';rr(c,-60,200,520,200,12);c.fill();rr(c,620,200,520,200,12);c.fill();c.fillStyle='#e9e2d4';c.fillRect(-BGX,900,BW,40);c.fillStyle='#6f9a95';c.fillRect(-BGX,940,BW,320);c.fillStyle='#d9d4cc';rr(c,380,800,200,110,10);c.fill();c.fillStyle='#444';ell(c,470,790,60,16);c.fill()},
 shop(c,S,R){wall(c,'#f5f5f0','#dde3e6','#cfd5d8','#8f979b');const cols=['#e94b4b','#3fa7f5','#ffc93c','#3ecf8e','#b07cff','#ff8f3c'];for(let s=0;s<2;s++){const x0=s?600:-120;c.fillStyle='#b9c2c7';c.fillRect(x0,260,560,1120);for(let r=0;r<5;r++){const y=360+r*220;c.fillStyle='#8a959b';c.fillRect(x0,y+150,560,18);for(let k=0;k<7;k++){const col=cols[Math.floor(R()*cols.length)];c.fillStyle=col;rr(c,x0+16+k*78,y+30+R()*20,62,120-R()*20,8);c.fill();c.fillStyle='rgba(255,255,255,.6)';c.fillRect(x0+24+k*78,y+70,46,16)}}}c.fillStyle='#e94b4b';c.fillRect(-BGX,140,BW,90);c.fillStyle='#fff';c.font='800 64px Kanit';c.textAlign='center';c.fillText('ร้านค้า',540,208)},
 market(c,S,R){skyG(c,['#ffb067','#ffd9a0']);skyline(c,R,1100,200,500,'#c98a5a','#ffe3a8',.2);const um=['#e94b4b','#3fa7f5','#ffc93c','#3ecf8e'];for(let i=0;i<5;i++){const x=-80+i*280,col=um[i%4];c.fillStyle='#5a3d2b';c.fillRect(x+120,820,14,560);poly(c,[[x-20,860],[x+127,720],[x+274,860]],col);for(let k=0;k<4;k++){c.fillStyle=k%2?'#fff':col;c.beginPath();c.arc(x+16+k*74,860,37,0,Math.PI);c.fill()}c.fillStyle='#a87b4f';c.fillRect(x,1160,254,40);for(let k=0;k<5;k++){ell(c,x+30+k*48,1150,22,18);c.fillStyle=['#ff6b3d','#ffd23f','#7ed957','#e94b4b'][Math.floor(R()*4)];c.fill()}}floor(c,FLOOR,'#a99a86','#6d6052')},
 temple(c,S,R){skyG(c,['#ff9a5a','#ffd38a','#fff0c8']);glow(c,540,900,800,'#ffd27a',.4);c.fillStyle='#f2e6d0';c.fillRect(120,980,840,520);for(let i=0;i<6;i++){c.fillStyle='#e8d9bc';c.fillRect(170+i*140,1020,46,480)}thaiRoof(c,540,1000,1000,560,'#b3261e','#e0a83a');c.fillStyle='#e0a83a';c.fillRect(-BGX,FLOOR-40,BW,16);floor(c,FLOOR,'#d9c9a8','#a99470')},
 village(c,S,R){skyG(c,['#7fc8ff','#d9f1ff']);glow(c,850,260,380,'#fff6c8',.7);hills(c,R,1100,200,'#7fb36a',6);for(let i=0;i<3;i++){const x=-60+i*420;c.fillStyle='#5a3d2b';for(let k=0;k<4;k++)c.fillRect(x+20+k*90,1150,16,250);house(c,x,1160,320,200,'#a8754a','#6b3f22','#3a2414')}for(let i=0;i<4;i++){const x=R()*W;c.fillStyle='#5a3d2b';c.fillRect(x,800,12,600);for(let k=0;k<8;k++){c.save();c.translate(x+6,800);c.rotate(k*.8);c.fillStyle='#3f8f3a';ell(c,60,0,75,14);c.fill();c.restore()}}floor(c,FLOOR,'#8cc26a','#4f8a3a')},
 old_city(c,S,R){skyG(c,['#3b1d2e','#a8452e','#f2a65a']);glow(c,700,900,600,'#ffcf7a',.45);ell(c,700,880,110,110);c.fillStyle='#ffe2a8';c.fill();for(let i=0;i<4;i++){const x=-100+i*320;c.fillStyle='#2a1420';c.beginPath();c.moveTo(x,1150);c.lineTo(x+80,700-R()*120);c.lineTo(x+160,1150);c.fill()}c.fillStyle='#6b3a2a';c.fillRect(-BGX,1100,BW,300);for(let x=-BGX;x<W+BGX;x+=80)c.fillRect(x,1070,44,32);tower(c,120,1400,160,420,'#5a2f22');tower(c,800,1400,160,420,'#5a2f22');c.fillStyle='#2a1408';rr(c,460,1180,160,220,80);c.fill();floor(c,FLOOR,'#8a6a4a','#3a2a1a')},
 battlefield(c,S,R){skyG(c,['#2a0e0a','#7a2a14','#d0602a']);for(let i=0;i<9;i++)glow(c,R()*W,700+R()*600,300+R()*260,'#3a3030',.35);hills(c,R,1250,120,'#2a1810',6);for(let i=0;i<4;i++){const x=80+i*300;c.fillStyle='#1a0e08';c.fillRect(x,900,10,360);poly(c,[[x+10,900],[x+170,950],[x+10,1000]],i%2?'#b3261e':'#e0a83a')}floor(c,FLOOR,'#4a2e1a','#140a05')},
 war_sky(c,S,R){skyG(c,['#40556a','#9ab0bf','#d9dfe0']);for(let i=0;i<8;i++){c.fillStyle='rgba(255,255,255,.8)';const x=R()*W,y=300+R()*900;for(let k=0;k<4;k++){ell(c,x+k*60,y+(k%2)*-24,90,50);c.fill()}}for(let i=0;i<3;i++){const x=150+i*330,y=360+i*180;c.fillStyle='#2b3138';rr(c,x-110,y-16,220,32,16);c.fill();rr(c,x-30,y-80,40,160,10);c.fill();poly(c,[[x+90,y],[x+130,y-60],[x+110,y]],'#2b3138')}floor(c,FLOOR,'#6d7a5a','#3a4430')},
 forest(c,S,R){skyG(c,['#9fe0ff','#e6f7ff']);for(let i=0;i<9;i++)treeR(c,-100+i*160+R()*40,1300,500+R()*200,'#3f8f3a','#5a3d2b');for(let i=0;i<7;i++)treeR(c,-50+i*200+R()*60,1460,700+R()*200,'#2f7a35','#4a2f1e');floor(c,FLOOR,'#5aa84a','#2f6a2a')},
 forest_night(c,S,R){skyG(c,['#02040a','#0a1626','#132a2a']);stars(c,R,80,700);moonAt(c,780,320,66,'#e8f0d8');for(let i=0;i<10;i++)pine(c,-120+i*150+R()*40,1300,600+R()*300,'#0a1a16');for(let i=0;i<7;i++)pine(c,-60+i*200+R()*60,1480,900+R()*200,'#04100c');for(let i=0;i<5;i++)glow(c,R()*W,1200+R()*300,320,'#9fb8b0',.12);floor(c,FLOOR,'#0c1a14','#020604')},
 mountain(c,S,R){skyG(c,['#6fb7ff','#d6efff']);c.fillStyle='#7c8fb0';c.beginPath();c.moveTo(-BGX,1200);c.lineTo(200,520);c.lineTo(420,1200);c.lineTo(620,420);c.lineTo(900,1200);c.lineTo(1100,600);c.lineTo(W+BGX,1200);c.fill();poly(c,[[200,520],[150,640],[260,640]],'#fff');poly(c,[[620,420],[560,560],[690,560]],'#fff');hills(c,R,1260,160,'#4f8a3a',5);floor(c,FLOOR,'#5aa84a','#2f6a2a')},
 beach(c,S,R){skyG(c,['#4fb6ff','#c9ecff'],1000);glow(c,840,300,380,'#fff4c0',.8);c.fillStyle=vgrad(c,1000,1300,['#2a8fd6','#6fd0e8']);c.fillRect(-BGX,1000,BW,300);c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=6;for(let i=0;i<6;i++){c.beginPath();c.moveTo(-BGX,1040+i*45);for(let x=-BGX;x<W+BGX;x+=60)c.quadraticCurveTo(x+15,1030+i*45,x+30,1040+i*45);c.stroke()}floor(c,1300,'#f3dca0','#d8b878');c.fillStyle='#5a3d2b';c.save();c.translate(940,1500);c.rotate(-.15);c.fillRect(-10,-700,20,700);for(let k=0;k<7;k++){c.save();c.translate(0,-700);c.rotate(k*.9);c.fillStyle='#3f9f3a';ell(c,80,0,95,18);c.fill();c.restore()}c.restore()},
 sunset(c,S,R){skyG(c,['#2b1b4a','#c4456a','#ff9a4a','#ffd27a'],1200);ell(c,540,1150,170,170);c.fillStyle='#ffe2a0';c.fill();glow(c,540,1150,700,'#ffb070',.5);c.fillStyle='#24102a';c.fillRect(-BGX,1200,BW,H);skyline(c,R,1210,80,320,'#24102a');floor(c,FLOOR,'#2c1530','#0e0610')},
 rain_street(c,S,R){BGS.city_night(c,S,R);c.fillStyle='rgba(30,40,70,.35)';c.fillRect(-BGX,-BGY,BW,BH);for(let i=0;i<14;i++){const x=R()*W;c.fillStyle=`rgba(255,${150+R()*80|0},80,.35)`;c.fillRect(x,FLOOR+20,8+R()*20,200+R()*200)}},
 space(c,S,R){c.fillStyle='#02010a';c.fillRect(-BGX,-BGY,BW,BH);stars(c,R,400,H);glow(c,300,500,600,'#6b3dff',.25);glow(c,800,1200,700,'#ff3d9a',.18);ell(c,820,520,200,200);c.fillStyle=vgrad(c,320,720,['#ffb36b','#c4456a']);c.fill();c.strokeStyle='rgba(255,220,180,.7)';c.lineWidth=12;c.beginPath();c.ellipse(820,520,330,70,-.3,0,Math.PI*2);c.stroke();ell(c,540,H+700,1200,1000);c.fillStyle='#8a8f9e';c.fill();for(let i=0;i<8;i++){ell(c,R()*W,FLOOR+40+R()*300,30+R()*60,10+R()*20);c.fillStyle='#6d7180';c.fill()}},
 cave(c,S,R){c.fillStyle='#0b0a0c';c.fillRect(-BGX,-BGY,BW,BH);glow(c,540,1000,700,'#ff9a3d',.3);c.fillStyle='#1c1820';c.beginPath();c.moveTo(-BGX,-BGY);for(let x=-BGX;x<=W+BGX;x+=90)c.lineTo(x,200+R()*260);c.lineTo(W+BGX,-BGY);c.fill();for(let i=0;i<9;i++){const x=R()*W;poly(c,[[x-30,180],[x,420+R()*200],[x+30,180]],'#252028')}floor(c,FLOOR,'#2a2420','#0a0806')},
 cemetery(c,S,R){skyG(c,['#05060c','#141a2a','#26304a']);stars(c,R,60,700);moonAt(c,760,330,90,'#e8ecf2');pine(c,60,1250,700,'#05070a');pine(c,1040,1250,800,'#05070a');for(let i=0;i<6;i++){const x=40+i*190,h=150+R()*70;c.fillStyle='#4a4e58';rr(c,x,1260-h,110,h,50);c.fill();c.fillStyle='#363a42';c.fillRect(x+48,1260-h+30,14,60);c.fillRect(x+30,1260-h+50,50,14)}for(let i=0;i<6;i++)glow(c,R()*W,1250+R()*200,360,'#9aa5b8',.14);floor(c,1260,'#1a1f1a','#050605')},
 abandoned(c,S,R){wall(c,'#2a2622','#1a1714','#3a2c22','#0e0a08');for(let i=0;i<14;i++){c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=3;c.beginPath();const x=R()*W,y=R()*1200;c.moveTo(x,y);c.lineTo(x+R()*80-40,y+R()*160);c.stroke()}winR(c,380,300,320,380,['#0a0d14','#1c2230'],'#3a3028');c.strokeStyle='#3a3028';c.lineWidth=18;c.beginPath();c.moveTo(380,300);c.lineTo(700,680);c.stroke();c.fillStyle='rgba(220,220,230,.06)';poly(c,[[380,300],[700,300],[900,1500],[180,1500]],'rgba(200,210,230,.06)');c.strokeStyle='rgba(200,200,200,.25)';c.lineWidth=2;for(let i=0;i<5;i++){c.beginPath();c.moveTo(0,0+i*14);c.quadraticCurveTo(100,60,200-i*10,i*20);c.stroke()}},
 wedding(c,S,R){skyG(c,['#ffe6ee','#fff6f0']);glow(c,540,800,800,'#fff',.6);c.strokeStyle='#f2c6d2';c.lineWidth=40;c.beginPath();c.arc(540,1100,380,Math.PI,0);c.stroke();for(let i=0;i<22;i++){const a=Math.PI+i/21*Math.PI;ell(c,540+Math.cos(a)*380,1100+Math.sin(a)*380,26,26);c.fillStyle=i%2?'#ff8fb1':'#fff';c.fill()}c.fillStyle='#f2c6d2';c.fillRect(150,1100,40,400);c.fillRect(890,1100,40,400);floor(c,FLOOR,'#f6e8e0','#e6cfc4');c.fillStyle='#e94b6b';c.fillRect(420,FLOOR,240,H)},
 park(c,S,R){skyG(c,['#8fd3ff','#e6f7ff']);glow(c,880,260,360,'#fff6c8',.7);hills(c,R,1200,160,'#86c66a',5);for(let i=0;i<5;i++)treeR(c,-60+i*300,1320,520+R()*160,'#4fa84a','#6a4a2a');c.fillStyle='#8a5a32';rr(c,640,1300,340,26,10);c.fill();rr(c,640,1240,340,22,10);c.fill();c.fillRect(660,1326,18,90);c.fillRect(942,1326,18,90);floor(c,FLOOR,'#7cc260','#4a8a3a')},
 bus_night(c,S,R){c.fillStyle='#14161c';c.fillRect(-BGX,-BGY,BW,BH);for(let i=0;i<4;i++){const x=-120+i*340;c.fillStyle='#0a0e1e';rr(c,x,380,300,420,20);c.fill();c.save();rr(c,x,380,300,420,20);c.clip();skyline(c,R,800,100,300,'#121a34','#ffb15c',.3);c.restore();c.strokeStyle='#3a3e48';c.lineWidth=14;rr(c,x,380,300,420,20);c.stroke()}c.fillStyle='#2a2e38';c.fillRect(-BGX,820,BW,40);c.fillStyle='#c0c4cc';c.fillRect(-BGX,240,BW,14);for(let i=0;i<5;i++){c.fillStyle='#c0c4cc';c.fillRect(i*260,254,6,60);ell(c,i*260+3,330,22,22);c.strokeStyle='#c0c4cc';c.lineWidth=6;c.stroke()}for(let i=0;i<3;i++){c.fillStyle='#3a4a7a';rr(c,-40+i*420,1100,300,300,30);c.fill()}glow(c,540,200,600,'#d8e6ff',.2);floor(c,FLOOR,'#2a2e38','#101218')},
 cyber(c,S,R){c.fillStyle=vgrad(c,-BGY,H+BGY,['#05010f','#1a0533','#05010f']);c.fillRect(-BGX,-BGY,BW,BH);skyline(c,R,1150,300,800,'#0d0620','#ff2bd6',.25);c.strokeStyle='rgba(0,240,255,.55)';c.lineWidth=3;for(let i=0;i<14;i++){const y=1150+Math.pow(i/14,2)*900;c.beginPath();c.moveTo(-BGX,y);c.lineTo(W+BGX,y);c.stroke()}for(let i=-12;i<=12;i++){c.beginPath();c.moveTo(540+i*20,1150);c.lineTo(540+i*260,H+BGY);c.stroke()}glow(c,540,1150,700,'#ff2bd6',.3)},
 desert(c,S,R){skyG(c,['#ffb25a','#ffe2a8']);ell(c,820,380,110,110);c.fillStyle='#fff3c8';c.fill();hills(c,R,1200,200,'#e0a060',4);hills(c,R,1320,140,'#d08a4a',5);for(let i=0;i<2;i++){const x=200+i*600;c.fillStyle='#3f8f3a';rr(c,x,950,60,380,30);c.fill();rr(c,x-60,1050,40,140,20);c.fill();rr(c,x+80,1000,40,140,20);c.fill()}floor(c,FLOOR,'#e8b878','#c08a4a')},
 snow(c,S,R){skyG(c,['#9ab8d8','#e6f0fa']);hills(c,R,1150,220,'#f2f6fa',5);for(let i=0;i<7;i++){pine(c,-60+i*190+R()*40,1350,500+R()*200,'#2f5a4a');c.fillStyle='#fff';ell(c,-60+i*190,1000,40,12);c.fill()}floor(c,FLOOR,'#ffffff','#d8e4ee')},
 underwater(c,S,R){skyG(c,['#0a6fa8','#063a6a','#021a33'],H);for(let i=0;i<6;i++){c.fillStyle='rgba(180,240,255,.08)';poly(c,[[R()*W,-BGY],[R()*W+80,-BGY],[R()*W+300,1600],[R()*W-100,1600]],'rgba(180,240,255,.07)')}for(let i=0;i<8;i++){const x=R()*W;c.strokeStyle='#2f8a5a';c.lineWidth=16;c.beginPath();c.moveTo(x,1520);c.quadraticCurveTo(x+40,1300,x-10,1100+R()*150);c.stroke()}floor(c,FLOOR,'#c9b48a','#8a7a5a')},
 throne(c,S,R){BGS.palace(c,S,R);c.fillStyle='#b3261e';rr(c,400,860,280,640,40);c.fill();c.fillStyle='#e0a83a';rr(c,380,840,320,60,30);c.fill();c.fillRect(470,780,140,70)},
 paper_bg(c,S,R){c.fillStyle='#f6efe0';c.fillRect(-BGX,-BGY,BW,BH);c.strokeStyle='rgba(120,160,200,.25)';c.lineWidth=3;for(let y=-BGY;y<H+BGY;y+=70){c.beginPath();c.moveTo(-BGX,y);c.lineTo(W+BGX,y);c.stroke()}c.strokeStyle='rgba(220,80,80,.35)';c.beginPath();c.moveTo(120,-BGY);c.lineTo(120,H+BGY);c.stroke()},
 studio(c,S,R){c.fillStyle=vgrad(c,-BGY,H+BGY,[shade(S.accent,-.55),shade(S.accent,-.75)]);c.fillRect(-BGX,-BGY,BW,BH);glow(c,540,1100,900,S.glow,.35);ell(c,540,FLOOR+40,520,90);c.fillStyle='rgba(0,0,0,.25)';c.fill()},
 police(c,S,R){BGS.street_night(c,S,R);glow(c,200,1300,500,'#ff2b2b',.35);glow(c,880,1300,500,'#2b6bff',.35);c.fillStyle='#e8e8e8';rr(c,-60,1260,520,200,40);c.fill();c.fillStyle='#1a1a2a';rr(c,40,1200,300,90,30);c.fill();c.fillStyle='#ff2b2b';c.fillRect(120,1180,60,24);c.fillStyle='#2b6bff';c.fillRect(200,1180,60,24)}
});
const BG_LIST=[['city_night','เมืองกลางคืน'],['street_night','ถนนกลางคืน'],['rain_street','ถนนฝนตก'],['room_night','ห้องกลางคืน'],['bedroom','ห้องนอน'],['living_room','ห้องนั่งเล่น'],['kitchen','ห้องครัว'],['office','ออฟฟิศ'],['classroom','ห้องเรียน'],['classroom_dark','ห้องเรียนร้าง (สยอง)'],['corridor','ทางเดินมืด'],['abandoned','บ้านร้าง'],['hospital','โรงพยาบาล'],['shop','ร้านค้า'],['market','ตลาด'],['lab','ห้องแล็บ'],['railway','รางรถไฟ ยามเย็น'],['railway_night','รางรถไฟ กลางคืน'],['train_station','สถานีรถไฟ'],['bus_night','ในรถบัส กลางคืน'],['police','รถตำรวจ'],['sky_day','ท้องฟ้ากลางวัน'],['park','สวนสาธารณะ'],['village','หมู่บ้าน'],['rural_night','ชนบทกลางคืน'],['forest','ป่า กลางวัน'],['forest_night','ป่า กลางคืน'],['mountain','ภูเขา'],['beach','ทะเล'],['sunset','พระอาทิตย์ตก'],['desert','ทะเลทราย'],['snow','หิมะ'],['underwater','ใต้น้ำ'],['cave','ถ้ำ'],['cemetery','สุสาน'],['dark_fog','หมอกมืด'],['temple','วัด'],['palace','วัง'],['throne','ท้องพระโรง'],['old_city','เมืองโบราณ'],['battlefield','สนามรบ'],['war_sky','ท้องฟ้าสงคราม'],['wedding','งานแต่งงาน'],['space','อวกาศ'],['cyber','ไซเบอร์ นีออน'],['studio','ฉากสีเรียบ'],['paper_bg','กระดาษสมุด'],['plain','พื้นเรียบ']];

/* ---------- ตัวละคร: ชนิด ชุด ทรงผม ---------- */
const SPECIES={monkey:{fur:'#6b4226',face:'#e8c39a',name:'ลิง'},human:{fur:'#1d1a1a',face:'#e0ac80',name:'คน'},cat:{fur:'#7a8a9e',face:'#e8eef4',name:'แมว'},mouse:{fur:'#b08a5a',face:'#f2d9b8',name:'หนู'},dog:{fur:'#c98a4a',face:'#f6e0c0',name:'หมา'},rabbit:{fur:'#f2f2f2',face:'#ffffff',name:'กระต่าย'},bear:{fur:'#7a4a26',face:'#d9a877',name:'หมี'},pig:{fur:'#f4a7b9',face:'#ffc6d3',name:'หมู'},robot:{fur:'#9aa6b2',face:'#c9d3dc',name:'หุ่นยนต์'},alien:{fur:'#6fd36a',face:'#a8f0a0',name:'เอเลี่ยน'},ghost:{fur:'#f4f4f8',face:'#ffffff',name:'ผี'}};
const SPECIES_LIST=Object.entries(SPECIES).map(([k,v])=>[k,v.name]);
const OUTFITS={casual:{name:'ลำลอง',shirt:'#3a6ea5',pants:'#2b2f3a',acc:[]},tee_red:{name:'เสื้อยืดแดง',shirt:'#c0392b',pants:'#23262f',acc:[]},worker:{name:'กรรมกร',shirt:'#3b3f4a',pants:'#23262f',acc:['watch_red','stripe']},suit:{name:'สูท',shirt:'#15161c',pants:'#15161c',acc:['suit']},boss:{name:'เศรษฐี',shirt:'#15161c',pants:'#15161c',acc:['suit','glasses','watch_gold']},school_boy:{name:'นักเรียนชาย',shirt:'#f4f6f8',pants:'#1f2a4a',acc:['collar']},school_girl:{name:'นักเรียนหญิง',shirt:'#f4f6f8',pants:'#1f2a4a',acc:['collar','bow_tie','dress']},teacher:{name:'ครู',shirt:'#8a5a9e',pants:'#2b2f3a',acc:['glasses']},soldier:{name:'ทหาร',shirt:'#4b5a32',pants:'#3d4a28',acc:['helmet','belt']},officer:{name:'นายทหาร',shirt:'#3d4a28',pants:'#2e3820',acc:['officer_cap','belt','medal']},king:{name:'กษัตริย์',shirt:'#8a1e2a',pants:'#e0a83a',acc:['crown','cape','sash']},queen:{name:'ราชินี/เจ้าหญิง',shirt:'#c2185b',pants:'#e0a83a',acc:['tiara','dress','necklace']},doctor:{name:'หมอ',shirt:'#f4f6f8',pants:'#5a7a9a',acc:['coat','stethoscope']},police:{name:'ตำรวจ',shirt:'#5a4632',pants:'#3a2c20',acc:['police_cap','belt']},farmer:{name:'ชาวนา',shirt:'#3a4a7a',pants:'#2a2a2a',acc:['straw_hat','scarf']},chef:{name:'เชฟ',shirt:'#ffffff',pants:'#2b2b2b',acc:['chef_hat']},pajama:{name:'ชุดนอน',shirt:'#8fb3e8',pants:'#8fb3e8',acc:['nightcap']},dress:{name:'ชุดกระโปรง',shirt:'#e86b8a',pants:'#e86b8a',acc:['dress']},hoodie:{name:'ฮู้ด',shirt:'#4a4a52',pants:'#22232a',acc:['hood']},astronaut:{name:'นักบินอวกาศ',shirt:'#e8ecf0',pants:'#d8dce0',acc:['space_helmet']},none:{name:'ไม่ใส่เสื้อ (ขนสัตว์)',shirt:null,pants:null,acc:[]}};
const OUTFIT_LIST=Object.entries(OUTFITS).map(([k,v])=>[k,v.name]);
const HAIR_LIST=[['short','สั้น'],['long','ยาว'],['bun','มวย'],['ponytail','หางม้า'],['spiky','ตั้ง'],['bob','บ๊อบ'],['bald','หัวล้าน']];
const ACC_LIST=[['glasses','แว่น'],['sunglasses','แว่นดำ'],['hat','หมวกทรงสูง'],['cap','หมวกแก๊ป'],['crown','มงกุฎ'],['helmet','หมวกทหาร'],['bow','โบว์'],['flower','ดอกไม้ที่ผม'],['headphones','หูฟัง'],['mustache','หนวด'],['beard','เครา'],['scarf','ผ้าพันคอ'],['cape','ผ้าคลุม'],['backpack','กระเป๋าเป้'],['necklace','สร้อย'],['eyepatch','ที่ปิดตา'],['bandage','พลาสเตอร์'],['tie','เนกไท'],['watch_red','นาฬิกาแดง'],['watch_gold','นาฬิกาทอง']];
function applyOutfit(ch,k){const o=OUTFITS[k];if(!o)return;ch.outfit=k;if(o.shirt){ch.shirt=o.shirt;ch.pants=o.pants}else{delete ch.shirt;delete ch.pants}const keep=(ch.acc||[]).filter(a=>ACC_LIST.some(x=>x[0]===a)&&!['crown','helmet','cape','tie'].includes(a));ch.acc=[...new Set([...keep,...o.acc])]}

const POSE_LIST=[['talk','พูด'],['idle','ยืนเฉย'],['walk','เดิน'],['run','วิ่ง'],['point','ชี้'],['wave','โบกมือ'],['shock','ตกใจ'],['fear','กลัว ตัวสั่น'],['cheer','ดีใจชูมือ'],['laugh','หัวเราะ'],['dance','เต้น'],['jump','กระโดด'],['sad','เศร้า'],['cry','ร้องไห้'],['facepalm','กุมหน้า'],['angry','โกรธ'],['think','คิด'],['shrug','ยักไหล่'],['phone','คุยโทรศัพท์'],['give','ยื่นของ'],['hold','ถือของ'],['sit','นั่ง'],['sit_sad','นั่งกุมหน้าเศร้า'],['sleep','หลับ'],['float','ลอย']];
const FACE_LIST=[['neutral','ปกติ'],['happy','ยิ้ม'],['laugh','หัวเราะ'],['sad','เศร้า'],['cry','ร้องไห้'],['angry','โกรธ'],['shock','ตกใจ'],['scared','กลัว'],['think','สงสัย'],['smug','ยิ้มเยาะ'],['evil','ร้าย'],['love','ตาหัวใจ'],['sleepy','ง่วง'],['blank','เหม่อ']];

function drawGhost(c,ch,o,S){const t=o.t,col=ch.fur||'#f4f4f8';c.save();c.translate(o.x,o.y);c.scale(o.s,o.s);c.fillStyle='rgba(0,0,0,.25)';ell(c,0,0,110,20);c.fill();if(o.flip)c.scale(-1,1);c.translate(0,-120+Math.sin(t*2)*22);c.globalAlpha=.92;
 const g=c.createRadialGradient(-40,-520,20,0,-380,360);g.addColorStop(0,'#ffffff');g.addColorStop(1,shade(col,-.12));c.fillStyle=g;c.beginPath();c.moveTo(-150,0);c.lineTo(-150,-420);c.arc(0,-420,150,Math.PI,0);c.lineTo(150,0);for(let k=0;k<5;k++){const x=150-k*60;c.quadraticCurveTo(x-15,-40-Math.sin(t*6+k)*12,x-30,0);c.quadraticCurveTo(x-45,30+Math.sin(t*6+k)*10,x-60,0)}c.closePath();c.fill();c.lineWidth=S.line;c.strokeStyle=S.ink;c.stroke();
 c.globalAlpha=1;const f=o.face||'neutral';c.fillStyle='#111';const blink=((t+o.seed)%4)<.12;for(const s of[-1,1]){if(blink){c.fillRect(s*50-20,-460,40,6)}else{ell(c,s*50,-460,f==='shock'||f==='scared'?26:20,f==='angry'||f==='evil'?18:32);c.fill()}}
 if(o.talk>.04){ell(c,0,-370,22,8+o.talk*30);c.fill()}else if(f==='happy'||f==='evil'||f==='laugh'){c.strokeStyle='#111';c.lineWidth=8;c.beginPath();c.arc(0,-390,40,.15*Math.PI,.85*Math.PI);c.stroke()}else{ell(c,0,-370,22,30);c.fill()}
 for(const s of[-1,1]){c.fillStyle=col;ell(c,s*150,-260+Math.sin(t*3+s)*12,40,60);c.fill()}c.restore()}

function drawTail(c,sp,fur,fc,ink,lw,hip,t){c.lineCap='round';const st=(w,col)=>{if(lw){c.strokeStyle=ink;c.lineWidth=w+lw*2;c.stroke()}c.strokeStyle=col;c.lineWidth=w;c.stroke()};
 if(sp==='monkey'){c.beginPath();c.moveTo(60,hip+10);c.bezierCurveTo(220,hip+40,230,hip-220,150+Math.sin(t*2)*20,hip-260);st(26,fur)}
 else if(sp==='cat'){c.beginPath();c.moveTo(60,hip+20);c.bezierCurveTo(240,hip+60,260,hip-160,200+Math.sin(t*2.5)*30,hip-300);st(24,fur)}
 else if(sp==='mouse'){c.beginPath();c.moveTo(60,hip+30);c.bezierCurveTo(260,hip+80,300,hip-40,240+Math.sin(t*3)*30,hip-180);st(10,'#e8a0a8')}
 else if(sp==='dog'){c.save();c.translate(80,hip);c.rotate(-.9+Math.sin(t*12)*.35);c.beginPath();c.moveTo(0,0);c.lineTo(0,-90);st(24,fur);c.restore()}
 else if(sp==='rabbit'||sp==='bear'){ell(c,95,hip+10,34,34);c.fillStyle=sp==='rabbit'?'#fff':fur;c.fill();if(lw){c.lineWidth=lw;c.strokeStyle=ink;c.stroke()}}
 else if(sp==='pig'){c.beginPath();c.moveTo(80,hip);for(let k=0;k<20;k++){const a=k*.6;c.lineTo(100+Math.cos(a)*(8+k),hip-10-Math.sin(a)*(8+k))}st(8,fur)}}

function drawHead(c,sp,ch,D,fur,fc,skin,ink,lw,S,t){const hy=D.hy,hr=D.hr;const ol=()=>{if(lw){c.lineWidth=lw;c.strokeStyle=ink;c.stroke()}};
 const ear=(x,y,rx,ry,rot,col,inner)=>{c.save();c.translate(x,y);c.rotate(rot||0);ell(c,0,0,rx,ry);c.fillStyle=col;c.fill();ol();if(inner){ell(c,0,ry*.12,rx*.55,ry*.6);c.fillStyle=inner;c.fill()}c.restore()};
 if(sp==='human'){const hs=ch.hairStyle||'short',hc=ch.hair||'#1d1a1a';if(hs==='long'||hs==='bob'){c.fillStyle=hc;rr(c,-hr*1.12,hy-hr*.6,hr*2.24,hs==='long'?hr*2.4:hr*1.5,hr*.6);c.fill()}if(hs==='bun'){ell(c,0,hy-hr*1.05,hr*.45,hr*.4);c.fillStyle=hc;c.fill();ol()}if(hs==='ponytail'){c.fillStyle=hc;c.save();c.translate(hr*.7,hy-hr*.5);c.rotate(.5+Math.sin(t*3)*.12);ell(c,30,60,36,90);c.fill();c.restore()}
  for(const s of[-1,1]){ell(c,s*hr*.95,hy+8,20,26);c.fillStyle=skin;c.fill();ol()}}
 else if(sp==='monkey'){for(const s of[-1,1]){ell(c,s*hr*.95,hy+10,46,46);c.fillStyle=fur;c.fill();ol();ell(c,s*hr*.95,hy+10,26,26);c.fillStyle=fc;c.fill()}}
 else if(sp==='cat'){for(const s of[-1,1]){c.beginPath();c.moveTo(s*hr*.95,hy-hr*.2);c.lineTo(s*hr*.75,hy-hr*1.35);c.lineTo(s*hr*.2,hy-hr*.85);c.closePath();c.fillStyle=fur;c.fill();ol();c.beginPath();c.moveTo(s*hr*.8,hy-hr*.4);c.lineTo(s*hr*.72,hy-hr*1.1);c.lineTo(s*hr*.38,hy-hr*.8);c.closePath();c.fillStyle='#f4b6c2';c.fill()}}
 else if(sp==='mouse'){for(const s of[-1,1])ear(s*hr*.95,hy-hr*.7,hr*.62,hr*.62,0,fur,'#f4b6c2')}
 else if(sp==='bear'){for(const s of[-1,1])ear(s*hr*.78,hy-hr*.78,hr*.34,hr*.34,0,fur,fc)}
 else if(sp==='pig'){for(const s of[-1,1]){c.beginPath();c.moveTo(s*hr*.9,hy-hr*.45);c.lineTo(s*hr*.85,hy-hr*1.15);c.lineTo(s*hr*.3,hy-hr*.85);c.closePath();c.fillStyle=shade(fur,-.08);c.fill();ol()}}
 else if(sp==='rabbit'){for(const s of[-1,1])ear(s*hr*.42,hy-hr*1.55,hr*.26,hr*.85,s*.15+Math.sin(t*2+s)*.05,fur,'#f4b6c2')}
 else if(sp==='alien'){c.strokeStyle=ink;c.lineWidth=8;for(const s of[-1,1]){c.beginPath();c.moveTo(s*hr*.3,hy-hr*.9);c.quadraticCurveTo(s*hr*.5,hy-hr*1.6,s*hr*.7+Math.sin(t*3)*8,hy-hr*1.75);c.stroke();ell(c,s*hr*.7+Math.sin(t*3)*8,hy-hr*1.75,16,16);c.fillStyle=S.gold;c.fill()}}
 else if(sp==='robot'){c.strokeStyle=ink;c.lineWidth=8;c.beginPath();c.moveTo(0,hy-hr);c.lineTo(0,hy-hr*1.5);c.stroke();ell(c,0,hy-hr*1.55,16,16);c.fillStyle=Math.sin(t*6)>0?S.accent:shade(S.accent,-.4);c.fill();for(const s of[-1,1]){c.fillStyle=shade(fur,-.2);rr(c,s*hr*1.02-18,hy-30,36,70,10);c.fill()}}
 /* หัว */
 const hc=sp==='human'?skin:fur;const hg=c.createRadialGradient(-hr*.35,hy-hr*.4,hr*.1,0,hy,hr*1.1);hg.addColorStop(0,shade(hc,.18));hg.addColorStop(.7,hc);hg.addColorStop(1,shade(hc,-.28));
 if(sp==='robot'){rr(c,-hr,hy-hr,hr*2,hr*1.9,hr*.35);c.fillStyle=hg;c.fill();ol();c.fillStyle='#1a2230';rr(c,-hr*.78,hy-hr*.55,hr*1.56,hr*.8,20);c.fill()}
 else if(sp==='alien'){c.beginPath();c.ellipse(0,hy-hr*.1,hr*1.08,hr*1.12,0,0,Math.PI*2);c.fillStyle=hg;c.fill();ol()}
 else{ell(c,0,hy,hr*(sp==='mouse'?.92:1),hr*(sp==='human'?1.06:1));c.fillStyle=hg;c.fill();ol()}
 /* หน้า/จมูก */
 c.translate(ch._tx||0,0);
 if(sp==='monkey'){c.fillStyle=fc;ell(c,-40,hy-14,54,52);c.fill();ell(c,40,hy-14,54,52);c.fill();ell(c,0,hy+48,74,54);c.fill();c.fillStyle=shade(fc,-.35);ell(c,-11,hy+26,6,5);c.fill();ell(c,11,hy+26,6,5);c.fill()}
 else if(sp==='cat'||sp==='mouse'||sp==='dog'||sp==='bear'||sp==='rabbit'){const mw=sp==='dog'?70:sp==='bear'?62:52,mh=sp==='dog'?50:42;ell(c,0,hy+40,mw,mh);c.fillStyle=fc;c.fill();c.fillStyle=sp==='cat'||sp==='rabbit'||sp==='mouse'?'#e86a8a':'#1a1410';ell(c,0,hy+18,sp==='dog'||sp==='bear'?20:12,sp==='dog'||sp==='bear'?14:9);c.fill();
  if(sp!=='bear'&&sp!=='dog'){c.strokeStyle=shade(ink,.3);c.lineWidth=3;for(const s of[-1,1])for(let k=-1;k<=1;k++){c.beginPath();c.moveTo(s*40,hy+36+k*10);c.lineTo(s*(hr*1.15),hy+30+k*22);c.stroke()}}
  if(sp==='dog'){for(const s of[-1,1]){c.save();c.translate(s*hr*.85,hy-hr*.55);c.rotate(s*.35+Math.sin(t*3)*.05);ell(c,s*10,60,38,90);c.fillStyle=shade(fur,-.25);c.fill();ol();c.restore()}}}
 else if(sp==='pig'){ell(c,0,hy+30,40,30);c.fillStyle=shade(fur,-.12);c.fill();ol();c.fillStyle=shade(fur,-.45);ell(c,-12,hy+30,7,10);c.fill();ell(c,12,hy+30,7,10);c.fill()}
 else if(sp==='human'){const hs=ch.hairStyle||'short',hcl=ch.hair||'#1d1a1a';c.fillStyle=hcl;if(hs!=='bald'){c.beginPath();c.ellipse(0,hy-22,hr*1.04,hr*.92,0,Math.PI*1.02,Math.PI*1.98);c.quadraticCurveTo(hr*.4,hy-hr*.55,-hr*.2,hy-hr*.62);c.quadraticCurveTo(-hr*.7,hy-hr*.45,-hr*1.02,hy-22);c.fill()}
  if(hs==='spiky'){for(let k=-3;k<=3;k++)poly(c,[[k*30-22,hy-hr*.75],[k*30+(k*6),hy-hr*1.35],[k*30+22,hy-hr*.75]],hcl)}
  if(hs==='bob'||hs==='long'){c.fillRect(-hr*1.05,hy-hr*.4,hr*.32,hr*(hs==='long'?1.6:1));c.fillRect(hr*.73,hy-hr*.4,hr*.32,hr*(hs==='long'?1.6:1))}
  c.strokeStyle=shade(skin,-.35);c.lineWidth=4;c.beginPath();c.moveTo(-4,hy+10);c.quadraticCurveTo(8,hy+26,-4,hy+30);c.stroke()}}

function drawEyes(c,sp,face,o,D,ink,t){const hum=sp==='human',hy=D.hy;let ey=hum?hy-6:sp==='robot'?hy-D.hr*.15:sp==='alien'?hy-10:hy-16,ex=hum?34:sp==='alien'?46:40;
 const per=3.2+(o.seed%7)*.25,blink=((t+o.seed)%per)<.13;let er=hum?17:22,pr=hum?9:12;const look=o.pose==='point'?6:0;
 if(sp==='robot'){c.fillStyle='#5ce1ff';for(const s of[-1,1]){if(blink||face==='sleepy'){c.fillRect(s*ex-22,ey,44,6);continue}if(face==='love'){heart(c,s*ex,ey,22,'#ff4d8a');continue}rr(c,s*ex-20,ey-(face==='shock'?26:18),40,face==='shock'?52:36,8);c.fill()}return{ey,er}}
 if(sp==='alien'){for(const s of[-1,1]){c.save();c.translate(s*ex,ey);c.rotate(s*-.35);ell(c,0,0,34,blink?4:48);c.fillStyle='#0c0c14';c.fill();if(!blink){ell(c,-8,-14,8,10);c.fillStyle='#fff';c.fill()}c.restore()}return{ey,er:30}}
 for(const s of[-1,1]){const x=s*ex;
  if(blink||face==='sleepy'||face==='laugh'||o.pose==='sleep'){c.strokeStyle=ink;c.lineWidth=6;c.beginPath();if(face==='laugh')c.arc(x,ey+6,er*.8,1.15*Math.PI,1.85*Math.PI);else if(face==='sleepy'||o.pose==='sleep')c.arc(x,ey-4,er*.8,.15*Math.PI,.85*Math.PI);else{c.moveTo(x-er,ey);c.lineTo(x+er,ey)}c.stroke();continue}
  if(face==='love'){heart(c,x,ey,er*1.2,'#ff3b6b');continue}
  if(face==='dizzy'){c.strokeStyle=ink;c.lineWidth=4;c.beginPath();for(let k=0;k<22;k++){const a=k*.6+t*5,r=k*er/22;c.lineTo(x+Math.cos(a)*r,ey+Math.sin(a)*r)}c.stroke();continue}
  if(face==='wink'&&s>0){c.strokeStyle=ink;c.lineWidth=6;c.beginPath();c.arc(x,ey+6,er*.8,1.15*Math.PI,1.85*Math.PI);c.stroke();continue}
  if(face==='blank'){ell(c,x,ey,er,er);c.fillStyle='#fff';c.fill();c.lineWidth=3;c.strokeStyle=ink;c.stroke();ell(c,x,ey,pr*.45,pr*.45);c.fillStyle='#1a1410';c.fill();continue}
  const sy=face==='shock'||face==='scared'?1.3:face==='angry'||face==='evil'?.75:face==='smug'?.55:1;const pp=face==='scared'?pr*.55:pr;
  ell(c,x,ey,er,er*sy);c.fillStyle='#fff';c.fill();c.lineWidth=3;c.strokeStyle=ink;c.stroke();const lx=face==='smug'?s*4+6:look;ell(c,x+lx,ey+2,pp,pp);c.fillStyle=face==='evil'?'#7a0a12':'#1a1410';c.fill();ell(c,x+lx-pp*.35,ey-pp*.35,pp*.32,pp*.32);c.fillStyle='#fff';c.fill();
  if(face==='smug'){c.fillStyle=shade(ink,.15);c.fillRect(x-er-2,ey-er*sy-4,er*2+4,er*.55)}}
 if(face==='cry'||o.pose==='cry'){c.fillStyle='rgba(120,200,255,.85)';for(const s of[-1,1])for(let k=0;k<2;k++){const p=((t*1.3+k*.5+(s>0?.25:0))%1);ell(c,s*(ex+4),ey+er+10+p*120,8,12+p*4);c.fill()}}
 if(face==='scared'||o.pose==='fear'){c.fillStyle='rgba(140,210,255,.8)';const p=(t*.8)%1;ell(c,ex+er+20,ey-30+p*60,9,14);c.fill()}
 return{ey,er}}
function heart(c,x,y,r,col){c.save();c.translate(x,y);c.fillStyle=col;c.beginPath();c.moveTo(0,r*.6);c.bezierCurveTo(-r*1.4,-r*.2,-r*.6,-r*1.2,0,-r*.45);c.bezierCurveTo(r*.6,-r*1.2,r*1.4,-r*.2,0,r*.6);c.fill();c.restore()}

/* ฟังก์ชันวาดตัวละครหลัก (แทนของเดิม) */
drawChar=function(c,ch,o,S){
 const sp=ch.kind||'monkey';if(sp==='ghost')return drawGhost(c,ch,o,S);
 const hum=sp==='human',lw=S.line,ink=S.ink,A=o.amp;let t=o.t;const SP=SPECIES[sp]||SPECIES.monkey;
 const fur=ch.fur||SP.fur,fc=ch.face||SP.face,skin=hum?(ch.skin||'#e0ac80'):fc,bare=ch.outfit==='none'||(!ch.shirt&&!hum&&ch.outfit);
 const shirt=bare?fur:(ch.shirt||'#3a4660'),pants=bare?fur:(ch.pants||'#23262f'),acc=ch.acc||[];
 const D=hum?{hr:100,hy:-660,sy:-490,hip:-215,leg:215,bw:180,arm:215,lim:42}:{hr:128,hy:-610,sy:-440,hip:-200,leg:200,bw:190,arm:200,lim:46};
 if(sp==='robot'){D.bw=210}
 let aL=.15+Math.sin(t*1.7)*.05,aR=-.15-Math.sin(t*1.9)*.05,lL=0,lR=0,bob=Math.sin(t*2.2)*4,face=o.face||'neutral',legLen=D.leg,sit=0,jx=0,tilt=0,sq=1;
 const df=f=>{if(face==='neutral')face=f};
 switch(o.pose){
  case'walk':{const w=Math.sin(t*7);lL=w*.45;lR=-w*.45;aL=.15-w*.45;aR=-.15+w*.45;bob=-Math.abs(Math.cos(t*7))*16;break}
  case'run':{const w=Math.sin(t*12);lL=w*.8;lR=-w*.8;aL=.3-w*.9;aR=-.3+w*.9;bob=-Math.abs(Math.cos(t*12))*28;tilt=.08;break}
  case'talk':aL=.25+Math.sin(t*3.1)*.18*A;aR=-.55-Math.sin(t*2.3+1)*.55*A;bob=Math.sin(t*4)*5*A;break;
  case'point':aR=-1.65+Math.sin(t*3)*.05;aL=.2;break;
  case'wave':aR=-2.7+Math.sin(t*9)*.35;aL=.15;df('happy');break;
  case'shock':aL=2.5+Math.sin(t*22)*.06;aR=-2.5-Math.sin(t*22)*.06;bob=-10;df('shock');break;
  case'fear':aL=1.9+Math.sin(t*30)*.07;aR=-1.9-Math.sin(t*31)*.07;jx=Math.sin(t*38)*5;bob=6;df('scared');break;
  case'cheer':aL=2.6+Math.sin(t*8)*.25;aR=-2.6-Math.sin(t*8)*.25;bob=-Math.abs(Math.sin(t*6))*26;df('happy');break;
  case'laugh':aL=.5+Math.sin(t*10)*.12;aR=-.5-Math.sin(t*10)*.12;bob=-Math.abs(Math.sin(t*10))*12;tilt=Math.sin(t*5)*.04;df('laugh');break;
  case'dance':{const w=Math.sin(t*6);aL=1.6+w*.9;aR=-1.6+w*.9;lL=w*.3;lR=w*.3;bob=-Math.abs(Math.sin(t*6))*22;tilt=w*.08;df('happy');break}
  case'jump':{const ph=(t*1.2)%1,air=Math.max(0,Math.sin(ph*Math.PI*2));bob=-air*170;sq=air>0?1.06:1-.08*Math.max(0,-Math.sin(ph*Math.PI*2));aL=2.2*air+.2;aR=-2.2*air-.2;lL=-.4*air;lR=.4*air;df('happy');break}
  case'sad':aL=.04;aR=-.04;bob=8;tilt=.05;df('sad');break;
  case'cry':aL=-2.95+Math.sin(t*6)*.04;aR=2.95-Math.sin(t*6)*.04;bob=Math.sin(t*6)*6+6;df('cry');break;
  case'facepalm':aR=2.95;aL=.12;bob=6;df('sad');break;
  case'angry':aL=.55+Math.sin(t*14)*.08*A;aR=-.55-Math.sin(t*14)*.08*A;df('angry');break;
  case'think':aR=-2.75;aL=.25;df('think');break;
  case'shrug':aL=1.25+Math.sin(t*2)*.05;aR=-1.25-Math.sin(t*2)*.05;df('smug');break;
  case'phone':aR=-2.9;aL=.2+Math.sin(t*2)*.05;break;
  case'give':aL=.95;aR=-.95;break;
  case'hold':aL=.7;aR=-.7;break;
  case'sit':sit=1;legLen=D.leg*.5;lL=.6;lR=-.6;aL=.35;aR=-.35;bob=Math.sin(t*2)*3;break;
  case'sit_sad':sit=1;legLen=D.leg*.5;lL=.6;lR=-.6;aL=-2.95;aR=2.95;bob=Math.sin(t*5)*4;tilt=.06;df('cry');break;
  case'sleep':aL=.04;aR=-.04;tilt=.12;bob=Math.sin(t*1.5)*6;df('sleepy');break;
  case'float':bob=-60+Math.sin(t*2)*25;aL=.6;aR=-.6;lL=.2;lR=-.2;break;
 }
 c.save();c.translate(o.x+jx,o.y);c.scale(o.s,o.s);
 c.fillStyle='rgba(0,0,0,.38)';ell(c,0,0,150*(o.pose==='jump'?Math.max(.5,1+bob/400):1),26);c.fill();
 if(o.flip)c.scale(-1,1);
 c.translate(0,bob+sit*D.leg*.55);c.rotate(tilt);c.scale(1/sq,sq);const br=1+Math.sin(t*2.2)*.012;
 if(acc.includes('cape')){c.fillStyle=ch.capeC||'#b3261e';c.beginPath();c.moveTo(-D.bw/2,D.sy-20);c.quadraticCurveTo(-D.bw*.9,D.hip+60,-D.bw*.7+Math.sin(t*2)*10,D.hip+120);c.lineTo(D.bw*.7+Math.sin(t*2)*10,D.hip+120);c.quadraticCurveTo(D.bw*.9,D.hip+60,D.bw/2,D.sy-20);c.fill()}
 if(acc.includes('backpack')){c.fillStyle='#c0392b';rr(c,-D.bw*.45,D.sy-10,D.bw*.9,D.hip-D.sy,30);c.fill()}
 if(SP&&sp!=='human'&&sp!=='robot'&&sp!=='alien')drawTail(c,sp,fur,fc,ink,lw,D.hip,t);
 if(sit){for(const s of[-1,1]){const l=limb(c,s*50,D.hip,s<0?.95:-.95,legLen,D.lim+6,pants,ink,lw);limb(c,l[0],l[1],0,legLen*.9,D.lim+6,pants,ink,lw,'shoe','#1c1c22',30)}}
 else{limb(c,-50,D.hip,lL,legLen,D.lim+6,pants,ink,lw,'shoe','#1c1c22',30);limb(c,50,D.hip,lR,legLen,D.lim+6,pants,ink,lw,'shoe','#1c1c22',30)}
 const bx=-D.bw/2,by=D.sy-30,bh=D.hip-D.sy+60;const g=c.createLinearGradient(bx,0,bx+D.bw,0);g.addColorStop(0,shade(shirt,.12));g.addColorStop(.55,shirt);g.addColorStop(1,shade(shirt,-.3));
 c.save();c.scale(1,br);if(acc.includes('dress')){c.fillStyle=pants!==shirt?pants:shade(shirt,-.05);c.beginPath();c.moveTo(bx+20,D.hip-40);c.lineTo(bx-40,D.hip+90);c.lineTo(-bx+40,D.hip+90);c.lineTo(-bx-20,D.hip-40);c.fill();if(lw){c.lineWidth=lw;c.strokeStyle=ink;c.stroke()}}
 if(sp==='robot'){rr(c,bx,by,D.bw,bh,24)}else rr(c,bx,by,D.bw,bh,70);c.fillStyle=g;c.fill();if(lw){c.lineWidth=lw;c.strokeStyle=ink;c.stroke()}
 if(bare&&sp!=='robot'){ell(c,0,by+bh*.58,D.bw*.3,bh*.33);c.fillStyle=fc;c.fill()}
 if(sp==='robot'){c.fillStyle='#1a2230';rr(c,-50,by+60,100,70,12);c.fill();c.fillStyle=S.cool;for(let k=0;k<3;k++){ell(c,-25+k*25,by+95,8,8);c.globalAlpha=.4+.6*((Math.sin(t*5+k)+1)/2);c.fill();c.globalAlpha=1}}
 if(acc.includes('suit')||acc.includes('coat')){c.fillStyle='#f2f2f2';c.beginPath();c.moveTo(-34,by+6);c.lineTo(0,by+110);c.lineTo(34,by+6);c.fill();if(acc.includes('coat')){c.strokeStyle=shade(shirt,-.25);c.lineWidth=5;c.beginPath();c.moveTo(0,by+110);c.lineTo(0,by+bh);c.stroke()}}
 if(acc.includes('collar')){c.fillStyle='#fff';poly(c,[[-50,by+4],[0,by+40],[-10,by+60]],'#ffffff');poly(c,[[50,by+4],[0,by+40],[10,by+60]],'#ffffff')}
 if(acc.includes('tie')||acc.includes('suit')||acc.includes('collar')&&!acc.includes('bow_tie')){c.fillStyle=ch.tie||(acc.includes('collar')?'#1f2a4a':S.accent);c.beginPath();c.moveTo(-12,by+30);c.lineTo(12,by+30);c.lineTo(18,by+120);c.lineTo(0,by+142);c.lineTo(-18,by+120);c.fill()}
 if(acc.includes('bow_tie')){c.fillStyle=ch.tie||'#1f2a4a';poly(c,[[0,by+40],[-40,by+20],[-40,by+66]],c.fillStyle);poly(c,[[0,by+40],[40,by+20],[40,by+66]],c.fillStyle)}
 if(acc.includes('stripe')){c.fillStyle=S.accent;c.fillRect(bx+10,by+bh*.45,D.bw-20,14)}
 if(acc.includes('belt')){c.fillStyle='#2a1a10';c.fillRect(bx+4,D.hip-24,D.bw-8,22);c.fillStyle=S.gold;c.fillRect(-14,D.hip-26,28,26)}
 if(acc.includes('sash')){c.strokeStyle=S.gold;c.lineWidth=22;c.beginPath();c.moveTo(bx+20,by+20);c.lineTo(-bx-20,D.hip-30);c.stroke()}
 if(acc.includes('medal')){ell(c,-40,by+80,16,16);c.fillStyle=S.gold;c.fill();ell(c,-4,by+80,16,16);c.fill()}
 if(acc.includes('necklace')){c.strokeStyle=S.gold;c.lineWidth=6;c.beginPath();c.arc(0,by+10,50,.15*Math.PI,.85*Math.PI);c.stroke();ell(c,0,by+62,10,10);c.fillStyle='#e94b6b';c.fill()}
 if(acc.includes('stethoscope')){c.strokeStyle='#333';c.lineWidth=7;c.beginPath();c.moveTo(-40,by+8);c.quadraticCurveTo(-50,by+110,0,by+120);c.quadraticCurveTo(50,by+110,40,by+8);c.stroke();ell(c,0,by+126,14,14);c.fillStyle='#999';c.fill()}
 c.restore();
 if(acc.includes('scarf')){c.fillStyle=ch.scarfC||S.accent;rr(c,-D.bw*.42,D.sy-46,D.bw*.84,40,20);c.fill();rr(c,D.bw*.15,D.sy-20,36,110,16);c.fill()}
 if(acc.includes('hood')){c.fillStyle=shade(shirt,-.1);ell(c,0,D.hy+10,D.hr*1.25,D.hr*1.22);c.fill()}
 if(acc.includes('bandana')){const col=ch.scarfC||'#e03a2f';poly(c,[[-D.bw*.5,D.sy-40],[D.bw*.5,D.sy-40],[0,D.sy+90]],col);ell(c,0,D.sy-34,D.bw*.5,22);c.fillStyle=shade(col,-.15);c.fill()}
 const tx=o.turn&&sp!=='robot'?D.hr*.26:0;ch=Object.assign({},ch,{_tx:tx});
 drawHead(c,sp,ch,D,fur,fc,skin,ink,lw,S,t);
 const E=drawEyes(c,sp,face,o,D,ink,t);const ey=E.ey,ex=hum?34:40,er=E.er;
 /* คิ้ว */
 if(sp!=='robot'&&sp!=='alien'){c.strokeStyle=hum?(ch.hair||'#1d1a1a'):shade(fur,-.45);c.lineWidth=8;c.lineCap='round';const bY=ey-er-12;const ang={angry:14,evil:16,sad:-10,cry:-12,scared:-12,shock:-6,think:8,happy:-4,laugh:-4,smug:4}[face]||0,dy={angry:-10,evil:-10,sad:8,cry:8,scared:-8,shock:-14}[face]||0;
  for(const s of[-1,1]){const lift=(face==='think'&&s>0)?-12:0;c.beginPath();c.moveTo(s*(ex-er),bY+ang*.5+dy*.3+lift);c.lineTo(s*(ex+er*.6),bY-ang*.5+dy+lift);c.stroke()}}
 if(acc.includes('glasses')||acc.includes('sunglasses')){c.strokeStyle='#111';c.lineWidth=6;for(const s of[-1,1]){rr(c,s*ex-er-8,ey-er-4,(er+8)*2,(er+4)*2,10);if(acc.includes('sunglasses')){c.fillStyle='#0c0c10';c.fill()}c.stroke()}c.beginPath();c.moveTo(-ex+er+8,ey);c.lineTo(ex-er-8,ey);c.stroke()}
 if(acc.includes('eyepatch')){ell(c,ex,ey,er+6,er+4);c.fillStyle='#111';c.fill();c.strokeStyle='#111';c.lineWidth=5;c.beginPath();c.moveTo(-D.hr,ey-40);c.lineTo(D.hr,ey+10);c.stroke()}
 /* ปาก */
 const my=hum?D.hy+50:sp==='robot'?D.hy+D.hr*.55:sp==='alien'?D.hy+60:D.hy+58,op=o.talk;c.fillStyle='#3a0f12';c.strokeStyle=ink;c.lineWidth=4;
 if(sp==='robot'){c.fillStyle='#5ce1ff';const n=7;for(let k=0;k<n;k++){const h=op>.04?6+op*30*Math.abs(Math.sin(k*1.7+t*20)):6;c.fillRect(-60+k*18,my-h/2,10,h)}}
 else if(op>.04){ell(c,0,my,18+op*8,4+op*26);c.fill();c.stroke()}
 else if(face==='happy'||face==='love'||face==='wink'){c.beginPath();c.arc(0,my-14,24,.15*Math.PI,.85*Math.PI);c.lineWidth=6;c.stroke()}
 else if(face==='laugh'){c.beginPath();c.arc(0,my-10,32,0,Math.PI);c.closePath();c.fill();c.stroke();c.fillStyle='#e86a7a';ell(c,0,my+12,14,8);c.fill()}
 else if(face==='evil'){c.beginPath();c.moveTo(-32,my-10);c.quadraticCurveTo(0,my+26,32,my-14);c.lineWidth=6;c.stroke();c.fillStyle='#fff';poly(c,[[-14,my],[-8,my+12],[-2,my+4]],'#fff')}
 else if(face==='smug'){c.beginPath();c.moveTo(-18,my+4);c.quadraticCurveTo(10,my+8,26,my-10);c.lineWidth=6;c.stroke()}
 else if(face==='sad'||face==='cry'){c.beginPath();c.arc(0,my+18,20,1.15*Math.PI,1.85*Math.PI);c.lineWidth=6;c.stroke()}
 else if(face==='shock'){ell(c,0,my,14,20);c.fill();c.stroke()}
 else if(face==='scared'){c.beginPath();c.moveTo(-24,my);for(let k=0;k<6;k++)c.lineTo(-24+k*10+5,my+(k%2?6:-6));c.lineWidth=5;c.stroke()}
 else if(face==='sleepy'||face==='blank'||face==='dizzy'){ell(c,0,my,10,8);c.fill()}
 else{c.beginPath();c.moveTo(-16,my);c.lineTo(16,my+(face==='angry'?4:0));c.lineWidth=6;c.stroke()}
 if(acc.includes('blush')||S.chibi){c.fillStyle='rgba(255,110,120,.45)';for(const q of[-1,1]){ell(c,q*(ex+18),ey+er+20,22,13);c.fill()}}
 if(acc.includes('mustache')){c.fillStyle=ch.hair||'#2a1a10';c.beginPath();c.ellipse(-20,my-18,26,10,.2,0,Math.PI*2);c.ellipse(20,my-18,26,10,-.2,0,Math.PI*2);c.fill()}
 if(acc.includes('beard')){c.fillStyle=ch.hair||'#2a1a10';c.beginPath();c.moveTo(-D.hr*.8,D.hy+10);c.quadraticCurveTo(-D.hr*.6,D.hy+D.hr*1.3,0,D.hy+D.hr*1.35);c.quadraticCurveTo(D.hr*.6,D.hy+D.hr*1.3,D.hr*.8,D.hy+10);c.quadraticCurveTo(0,D.hy+D.hr*.9,-D.hr*.8,D.hy+10);c.fill()}
 if(acc.includes('bandage')){c.save();c.translate(-ex,ey+er+30);c.rotate(-.5);c.fillStyle='#f2d0a8';rr(c,-26,-10,52,20,8);c.fill();c.restore()}
 if(face==='love'||o.pose==='sleep'){c.fillStyle=face==='love'?'#ff4d8a':'#fff';c.font=`800 54px ${FONT}`;c.textAlign='center';const p=(t*.7)%1;c.globalAlpha=1-p;if(face==='love')heart(c,D.hr*.9,D.hy-D.hr-p*80,22,'#ff4d8a');else{c.fillStyle=ink;c.fillText('Z',D.hr*.9+p*30,D.hy-D.hr-p*90);c.font=`800 36px ${FONT}`;c.fillText('z',D.hr*.6+p*20,D.hy-D.hr*.7-p*60)}c.globalAlpha=1}
 if(face==='angry'&&(o.pose==='angry')){c.strokeStyle='#e3262f';c.lineWidth=7;const x=D.hr*.75,y=D.hy-D.hr*.85;for(const[a,b]of[[[-14,-4],[-4,-14]],[[14,-4],[4,-14]],[[-14,4],[-4,14]],[[14,4],[4,14]]]){c.beginPath();c.moveTo(x+a[0],y+a[1]);c.quadraticCurveTo(x,y,x+b[0],y+b[1]);c.stroke()}}
 c.translate(-tx,0);
 /* หมวก/ของบนหัว */
 const hy=D.hy,hr=D.hr,topY=sp==='robot'?hy-hr:hy-hr;
 if(acc.includes('hat')){c.fillStyle=ch.hat||'#111';rr(c,-hr*.75,topY-90,hr*1.5,100,10);c.fill();rr(c,-hr*1.15,topY+2,hr*2.3,20,10);c.fill()}
 if(acc.includes('cap')){c.fillStyle=ch.hat||S.accent;c.beginPath();c.ellipse(0,hy-hr*.55,hr*.95,hr*.55,0,Math.PI,0);c.fill();rr(c,0,hy-hr*.6,hr*1.2,22,10);c.fill()}
 if(acc.includes('crown')||acc.includes('tiara')){const big=acc.includes('crown');c.fillStyle=S.gold;c.beginPath();c.moveTo(-hr*.6,topY+10);for(let k=0;k<=4;k++){c.lineTo(-hr*.6+k*hr*.3,topY-(big?80:44)*(k%2?.55:1));if(k<4)c.lineTo(-hr*.6+k*hr*.3+hr*.15,topY-(big?20:10))}c.lineTo(hr*.6,topY+10);c.closePath();c.fill();c.strokeStyle=shade(S.gold,-.4);c.lineWidth=3;c.stroke();ell(c,0,topY-8,10,10);c.fillStyle=S.accent;c.fill()}
 if(acc.includes('helmet')){c.fillStyle=shade(shirt,-.08);c.beginPath();c.ellipse(0,hy-hr*.3,hr*1.12,hr*.95,0,Math.PI,0);c.fill();rr(c,-hr*1.25,hy-hr*.35,hr*2.5,24,12);c.fill()}
 if(acc.includes('officer_cap')||acc.includes('police_cap')){c.fillStyle=shade(shirt,-.15);rr(c,-hr*.95,hy-hr*1.15,hr*1.9,hr*.55,20);c.fill();c.fillStyle='#111';rr(c,-hr*.8,hy-hr*.65,hr*1.7,18,9);c.fill();ell(c,0,hy-hr*.9,16,16);c.fillStyle=S.gold;c.fill()}
 if(acc.includes('straw_hat')){c.fillStyle='#d9b45a';c.beginPath();c.ellipse(0,hy-hr*.6,hr*1.6,hr*.3,0,0,Math.PI*2);c.fill();c.beginPath();c.moveTo(-hr*.7,hy-hr*.65);c.lineTo(0,hy-hr*1.4);c.lineTo(hr*.7,hy-hr*.65);c.fill()}
 if(acc.includes('chef_hat')){c.fillStyle='#fff';rr(c,-hr*.6,hy-hr*1.3,hr*1.2,hr*.6,10);c.fill();for(const s of[-1,0,1]){ell(c,s*hr*.45,hy-hr*1.4,hr*.38,hr*.34);c.fill()}}
 if(acc.includes('nightcap')){c.fillStyle='#8fb3e8';c.beginPath();c.moveTo(-hr,hy-hr*.55);c.quadraticCurveTo(0,hy-hr*1.8,hr*1.4,hy-hr*1.1);c.lineTo(hr,hy-hr*.55);c.fill();ell(c,hr*1.4,hy-hr*1.1,18,18);c.fillStyle='#fff';c.fill()}
 if(acc.includes('bow')){c.fillStyle=ch.bowC||'#ff4d8a';const x=hr*.55,y=hy-hr*.85;poly(c,[[x,y],[x-40,y-26],[x-40,y+26]],c.fillStyle);poly(c,[[x,y],[x+40,y-26],[x+40,y+26]],c.fillStyle);ell(c,x,y,12,12);c.fill()}
 if(acc.includes('flower')){const x=-hr*.65,y=hy-hr*.7;for(let k=0;k<5;k++){const a=k*1.256;ell(c,x+Math.cos(a)*18,y+Math.sin(a)*18,14,14);c.fillStyle='#ff8fb1';c.fill()}ell(c,x,y,10,10);c.fillStyle=S.gold;c.fill()}
 if(acc.includes('headphones')){c.strokeStyle='#222';c.lineWidth=14;c.beginPath();c.arc(0,hy,hr*1.05,Math.PI*1.08,Math.PI*1.92);c.stroke();for(const s of[-1,1]){c.fillStyle='#222';rr(c,s*hr*1.02-22,hy-30,44,70,16);c.fill()}}
 if(acc.includes('space_helmet')){ell(c,0,hy,hr*1.35,hr*1.35);c.fillStyle='rgba(180,220,255,.18)';c.fill();c.strokeStyle='#e8ecf0';c.lineWidth=14;c.stroke();ell(c,-hr*.5,hy-hr*.6,hr*.25,hr*.15);c.fillStyle='rgba(255,255,255,.6)';c.fill()}
 /* แขน + ของในมือ */
 const handC=hum?skin:fc;
 const pL=limb(c,-D.bw/2+20,D.sy,aL,D.arm,D.lim,shirt,ink,lw,'hand',handC,D.lim*.62);
 const pR=limb(c,D.bw/2-20,D.sy,aR,D.arm,D.lim,shirt,ink,lw,'hand',handC,D.lim*.62);
 for(const w of acc)if(w.startsWith('watch')){c.fillStyle=w==='watch_gold'?S.gold:S.accent;c.save();c.translate(lerp(-D.bw/2+20,pL[0],.82),lerp(D.sy,pL[1],.82));c.rotate(aL);rr(c,-26,-10,52,20,6);c.fill();c.restore()}
 if(o.pose==='phone'){c.save();c.translate(pR[0],pR[1]);c.rotate(-.2);c.fillStyle='#1a1a22';rr(c,-22,-60,44,90,10);c.fill();c.fillStyle='#5ce1ff';rr(c,-16,-52,32,70,6);c.fill();c.restore()}
 if((o.pose==='give'||o.pose==='hold')&&o.hold){const hx=(pL[0]+pR[0])/2,hy2=(pL[1]+pR[1])/2-20;c.save();c.translate(hx,hy2+70);c.scale(.55,.55);drawProp(c,o.hold,t,S);c.restore()}
 c.restore();
};

/* ---------- พร็อพ (สิ่งของในฉาก) วาดที่จุดฐาน (0,0) สูงประมาณ 200 ---------- */
const PROPS={
 gift(c,t,S){c.fillStyle=S.accent;rr(c,-90,-170,180,170,14);c.fill();c.fillStyle=shade(S.accent,-.2);rr(c,-100,-200,200,50,12);c.fill();c.fillStyle=S.gold;c.fillRect(-14,-200,28,200);heart(c,0,-215,0,S.gold);c.beginPath();c.ellipse(-30,-215,30,18,-.4,0,Math.PI*2);c.ellipse(30,-215,30,18,.4,0,Math.PI*2);c.fill()},
 money_bag(c,t,S){c.fillStyle='#c8a165';c.beginPath();c.moveTo(-40,-200);c.quadraticCurveTo(-120,-140,-100,-40);c.quadraticCurveTo(-90,0,0,0);c.quadraticCurveTo(90,0,100,-40);c.quadraticCurveTo(120,-140,40,-200);c.fill();c.fillStyle='#8a6a3a';c.fillRect(-46,-215,92,22);c.fillStyle='#2f7a35';c.font='800 110px Kanit';c.textAlign='center';c.fillText('฿',0,-50)},
 coins(c,t,S){for(let k=0;k<6;k++){ell(c,-60+(k%3)*60,-20-Math.floor(k/3)*30,44,16);c.fillStyle=S.gold;c.fill();c.strokeStyle=shade(S.gold,-.35);c.lineWidth=4;c.stroke()}},
 cash(c,t,S){for(let k=0;k<4;k++){c.save();c.translate(0,-30-k*24);c.rotate((k-1.5)*.06);c.fillStyle='#4fae5a';rr(c,-110,-24,220,48,6);c.fill();c.strokeStyle='#2f7a35';c.lineWidth=4;c.strokeRect(-100,-16,200,32);c.restore()}},
 heart_p(c,t,S){heart(c,0,-110-Math.sin(t*3)*10,90*(1+.06*Math.sin(t*6)),'#ff3b6b')},
 broken_heart(c,t,S){const g=Math.min(1,(t%3)/1)*18;c.save();c.translate(-g,0);c.beginPath();c.rect(-200,-300,200,300);c.clip();heart(c,0,-110,90,'#c4122e');c.restore();c.save();c.translate(g,0);c.beginPath();c.rect(0,-300,200,300);c.clip();heart(c,0,-110,90,'#c4122e');c.restore();c.strokeStyle='#2a0a0e';c.lineWidth=8;c.beginPath();c.moveTo(0,-170);c.lineTo(-20,-130);c.lineTo(14,-100);c.lineTo(-8,-60);c.stroke()},
 phone(c,t,S){c.fillStyle='#1a1a22';rr(c,-60,-240,120,240,20);c.fill();c.fillStyle='#5ce1ff';rr(c,-48,-222,96,196,12);c.fill();c.fillStyle='#fff';c.fillRect(-30,-180,60,10);c.fillRect(-30,-150,40,10)},
 laptop(c,t,S){c.fillStyle='#2a2e38';rr(c,-140,-200,280,170,12);c.fill();c.fillStyle='#4aa8ff';rr(c,-124,-186,248,140,6);c.fill();c.fillStyle='#9aa4b0';rr(c,-170,-30,340,30,10);c.fill()},
 tv(c,t,S){c.fillStyle='#1a1a1a';rr(c,-160,-260,320,220,16);c.fill();c.fillStyle=`hsl(${(t*40)%360},40%,45%)`;rr(c,-140,-240,280,180,8);c.fill();c.fillStyle='#333';c.fillRect(-60,-40,120,40)},
 book(c,t,S){c.fillStyle='#7a3d2a';rr(c,-110,-140,220,140,10);c.fill();c.fillStyle='#f6efe0';c.fillRect(-100,-130,96,120);c.fillRect(4,-130,96,120);c.strokeStyle='#bbb';c.lineWidth=3;for(let k=0;k<5;k++){c.beginPath();c.moveTo(-90,-110+k*20);c.lineTo(-16,-110+k*20);c.moveTo(16,-110+k*20);c.lineTo(90,-110+k*20);c.stroke()}},
 letter(c,t,S){c.fillStyle='#f6efe0';rr(c,-120,-160,240,160,8);c.fill();c.strokeStyle='#c9b89a';c.lineWidth=4;c.beginPath();c.moveTo(-120,-160);c.lineTo(0,-70);c.lineTo(120,-160);c.stroke();ell(c,0,-80,22,22);c.fillStyle=S.accent;c.fill()},
 clock(c,t,S){ell(c,0,-140,110,110);c.fillStyle='#fff';c.fill();c.strokeStyle='#222';c.lineWidth=12;c.stroke();c.lineWidth=8;c.beginPath();c.moveTo(0,-140);c.lineTo(Math.sin(t)*70,-140-Math.cos(t)*70);c.stroke();c.lineWidth=12;c.beginPath();c.moveTo(0,-140);c.lineTo(Math.sin(t/12)*45,-140-Math.cos(t/12)*45);c.stroke()},
 hourglass(c,t,S){c.fillStyle='#8a5a32';c.fillRect(-90,-260,180,20);c.fillRect(-90,-20,180,20);c.fillStyle='rgba(200,230,255,.5)';poly(c,[[-70,-240],[70,-240],[8,-130],[70,-20],[-70,-20],[-8,-130]],'rgba(200,230,255,.5)');const k=(t*.2)%1;c.fillStyle=S.gold;poly(c,[[-70+k*60,-240+k*100],[70-k*60,-240+k*100],[0,-135]],S.gold);poly(c,[[-60*k,-20-k*80],[60*k,-20-k*80],[70,-20],[-70,-20]],S.gold)},
 candle(c,t,S){c.fillStyle='#f2ead8';rr(c,-30,-200,60,200,8);c.fill();glow(c,0,-240,140,'#ffb04a',.6+.2*Math.sin(t*20));c.fillStyle='#ffcf5a';c.beginPath();c.moveTo(0,-280-Math.sin(t*15)*6);c.quadraticCurveTo(24,-230,0,-205);c.quadraticCurveTo(-24,-230,0,-280-Math.sin(t*15)*6);c.fill()},
 lamp(c,t,S){glow(c,0,-380,260,S.glow,.5);c.fillStyle='#2a2a2a';c.fillRect(-8,-360,16,360);ell(c,0,0,70,16);c.fill();poly(c,[[-80,-330],[80,-330],[50,-430],[-50,-430]],'#f2c46b')},
 skull(c,t,S){ell(c,0,-130,90,84);c.fillStyle='#ece6d6';c.fill();rr(c,-50,-80,100,70,16);c.fill();c.fillStyle='#1a1a1a';ell(c,-34,-130,24,28);c.fill();ell(c,34,-130,24,28);c.fill();poly(c,[[0,-100],[-12,-80],[12,-80]],'#1a1a1a');for(let k=-2;k<=2;k++)c.fillRect(k*18-4,-50,8,30)},
 knife_free:null,
 sword(c,t,S){c.save();c.rotate(-.4);c.fillStyle='#d8dde2';poly(c,[[-14,-320],[14,-320],[14,-60],[0,-30],[-14,-60]],'#d8dde2');c.fillStyle=S.gold;c.fillRect(-60,-60,120,18);c.fillStyle='#5a3a22';c.fillRect(-12,-42,24,60);c.restore()},
 flag(c,t,S){c.fillStyle='#5a3a22';c.fillRect(-6,-420,12,420);c.save();c.translate(6,-410);for(let k=0;k<5;k++){c.fillStyle=k%2?'#fff':S.accent;c.beginPath();c.moveTo(0,k*34);for(let x=0;x<=220;x+=20)c.lineTo(x,k*34+Math.sin(t*5+x*.04)*10);for(let x=220;x>=0;x-=20)c.lineTo(x,(k+1)*34+Math.sin(t*5+x*.04)*10);c.fill()}c.restore()},
 crown_p(c,t,S){c.fillStyle=S.gold;c.beginPath();c.moveTo(-110,0);c.lineTo(-110,-120);c.lineTo(-55,-60);c.lineTo(0,-150);c.lineTo(55,-60);c.lineTo(110,-120);c.lineTo(110,0);c.fill();for(const x of[-60,0,60]){ell(c,x,-30,12,12);c.fillStyle=S.accent;c.fill()}},
 ring(c,t,S){c.strokeStyle=S.gold;c.lineWidth=16;ell(c,0,-90,70,70);c.stroke();poly(c,[[0,-200],[-30,-170],[0,-150],[30,-170]],'#bfefff');glow(c,0,-175,120,'#ffffff',.6*(.5+.5*Math.sin(t*5)))},
 cake(c,t,S){c.fillStyle='#f6d6e0';rr(c,-120,-140,240,140,20);c.fill();c.fillStyle='#fff';rr(c,-120,-150,240,40,20);c.fill();for(const x of[-60,0,60]){c.fillStyle='#8fd3ff';c.fillRect(x-6,-210,12,60);glow(c,x,-220,40,'#ffb04a',.8)}},
 flower_p(c,t,S){c.strokeStyle='#3f8f3a';c.lineWidth=10;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(10,-100,0,-200);c.stroke();for(let k=0;k<6;k++){const a=k*1.047+Math.sin(t)*.1;ell(c,Math.cos(a)*36,-200+Math.sin(a)*36,26,26);c.fillStyle='#ff8fb1';c.fill()}ell(c,0,-200,20,20);c.fillStyle=S.gold;c.fill()},
 bottle(c,t,S){c.fillStyle='rgba(120,200,255,.7)';rr(c,-40,-220,80,220,20);c.fill();c.fillStyle='#3a7bd5';c.fillRect(-26,-270,52,50);c.fillStyle='#fff';c.fillRect(-40,-140,80,50)},
 chair(c,t,S){c.fillStyle='#8a5a32';c.fillRect(-90,-170,180,24);c.fillRect(-90,-170,18,170);c.fillRect(72,-170,18,170);c.fillRect(-90,-400,18,240)},
 table(c,t,S){c.fillStyle='#8a5a32';rr(c,-220,-260,440,36,10);c.fill();c.fillRect(-190,-230,24,230);c.fillRect(166,-230,24,230)},
 bench(c,t,S){c.fillStyle='#8a5a32';rr(c,-260,-140,520,30,10);c.fill();rr(c,-260,-230,520,26,10);c.fill();c.fillStyle='#333';c.fillRect(-230,-110,20,110);c.fillRect(210,-110,20,110)},
 bed(c,t,S){c.fillStyle='#6b4a32';rr(c,-300,-200,600,200,20);c.fill();c.fillStyle='#e8e2f2';rr(c,-290,-250,580,90,30);c.fill();c.fillStyle='#8aa0e0';rr(c,-160,-250,450,120,30);c.fill();c.fillStyle='#fff';rr(c,-280,-280,130,70,30);c.fill()},
 door(c,t,S){c.fillStyle='#5a3a22';rr(c,-130,-560,260,560,8);c.fill();c.strokeStyle='#3a2414';c.lineWidth=8;c.strokeRect(-100,-520,200,220);c.strokeRect(-100,-270,200,220);ell(c,90,-280,14,14);c.fillStyle=S.gold;c.fill()},
 tree_p(c,t,S){treeR(c,0,0,560,'#3f8f3a','#5a3d2b')},
 car(c,t,S){c.fillStyle=S.accent;rr(c,-260,-170,520,120,40);c.fill();rr(c,-150,-260,290,110,40);c.fill();c.fillStyle='#bfe6ff';rr(c,-120,-240,110,80,16);c.fill();rr(c,10,-240,110,80,16);c.fill();for(const x of[-150,150]){ell(c,x,-50,56,56);c.fillStyle='#1a1a1a';c.fill();ell(c,x,-50,24,24);c.fillStyle='#aaa';c.fill()}},
 train(c,t,S){const k=Math.min(1,(t%6)/6);c.save();c.scale(.6+k*1.6,.6+k*1.6);glow(c,0,-200,300,'#fff6c8',.7);c.fillStyle='#2a2e38';rr(c,-200,-420,400,420,30);c.fill();c.fillStyle='#b3261e';c.fillRect(-200,-160,400,40);c.fillStyle='#bfe6ff';rr(c,-150,-380,300,140,16);c.fill();ell(c,-110,-80,34,34);c.fillStyle='#fff6c8';c.fill();ell(c,110,-80,34,34);c.fill();c.restore()},
 bus(c,t,S){c.fillStyle='#ffc312';rr(c,-320,-300,640,260,30);c.fill();c.fillStyle='#bfe6ff';for(let k=0;k<5;k++){rr(c,-290+k*120,-270,100,90,10);c.fill()}for(const x of[-200,200]){ell(c,x,-40,50,50);c.fillStyle='#1a1a1a';c.fill()}},
 plane(c,t,S){c.save();c.translate(0,-200+Math.sin(t*2)*20);c.fillStyle='#d8dde2';rr(c,-260,-40,520,80,40);c.fill();poly(c,[[-40,0],[60,0],[-120,160],[-180,160]],'#b8c0c8');poly(c,[[-40,0],[60,0],[-120,-160],[-180,-160]],'#b8c0c8');poly(c,[[-230,0],[-190,0],[-260,-110],[-290,-110]],'#b8c0c8');c.fillStyle='#4a90d9';for(let k=0;k<6;k++){ell(c,-120+k*50,-8,10,12);c.fill()}c.restore()},
 boat(c,t,S){c.save();c.rotate(Math.sin(t*1.5)*.04);c.fillStyle='#8a5a32';c.beginPath();c.moveTo(-260,-120);c.lineTo(260,-120);c.lineTo(190,0);c.lineTo(-190,0);c.fill();c.fillStyle='#5a3a22';c.fillRect(-8,-460,16,340);poly(c,[[8,-440],[200,-160],[8,-160]],'#f6efe0');c.restore()},
 house_p(c,t,S){house(c,-200,0,400,300,'#e8d9bc','#b3261e','#5a8ab5');c.fillStyle='#5a3a22';c.fillRect(-40,-150,80,150)},
 box(c,t,S){c.fillStyle='#c8955a';rr(c,-110,-200,220,200,8);c.fill();c.strokeStyle='#8a5a32';c.lineWidth=6;c.beginPath();c.moveTo(-110,-150);c.lineTo(110,-150);c.moveTo(0,-200);c.lineTo(0,-150);c.stroke()},
 key(c,t,S){c.save();c.translate(0,-120);c.rotate(Math.sin(t*2)*.2);c.strokeStyle=S.gold;c.lineWidth=18;ell(c,-70,0,40,40);c.stroke();c.fillStyle=S.gold;c.fillRect(-30,-9,150,18);c.fillRect(80,0,18,40);c.fillRect(110,0,18,30);c.restore()},
 umbrella(c,t,S){c.strokeStyle='#333';c.lineWidth=10;c.beginPath();c.moveTo(0,-360);c.lineTo(0,-40);c.arc(-20,-40,20,0,Math.PI);c.stroke();c.fillStyle=S.accent;c.beginPath();c.arc(0,-360,200,Math.PI,0);c.fill()},
 ball(c,t,S){const b=Math.abs(Math.sin(t*4))*160;ell(c,0,-70-b,70,70);c.fillStyle='#ff7a3d';c.fill();c.strokeStyle='#1a1a1a';c.lineWidth=5;c.stroke()},
 guitar(c,t,S){c.save();c.rotate(-.3);c.fillStyle='#b5651d';ell(c,0,-120,90,110);c.fill();ell(c,0,-250,70,80);c.fill();ell(c,0,-140,26,26);c.fillStyle='#1a1a1a';c.fill();c.fillStyle='#5a3a22';c.fillRect(-12,-520,24,280);c.restore()},
 bulb(c,t,S){glow(c,0,-200,220,'#fff3a0',.6+.3*Math.sin(t*6));ell(c,0,-220,80,80);c.fillStyle='#fff3a0';c.fill();c.fillStyle='#9aa4b0';rr(c,-40,-150,80,60,10);c.fill()},
 question(c,t,S){c.font='900 260px Kanit';c.textAlign='center';c.lineWidth=16;c.strokeStyle=S.ink;const y=-40-Math.abs(Math.sin(t*3))*30;c.strokeText('?',0,y);c.fillStyle=S.gold;c.fillText('?',0,y)},
 exclaim(c,t,S){c.font='900 260px Kanit';c.textAlign='center';c.lineWidth=16;c.strokeStyle=S.ink;c.save();c.translate(0,-40);c.rotate(Math.sin(t*20)*.08);c.strokeText('!',0,0);c.fillStyle=S.accent;c.fillText('!',0,0);c.restore()},
 star_p(c,t,S){c.save();c.translate(0,-140);c.rotate(t*.8);c.fillStyle=S.gold;c.beginPath();for(let k=0;k<10;k++){const r=k%2?50:120,a=k*Math.PI/5-Math.PI/2;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.fill();c.restore()},
 fire(c,t,S){for(let k=0;k<3;k++){const h=200+Math.sin(t*12+k)*30;c.fillStyle=['#ff3d00','#ff9a00','#ffe14a'][k];c.beginPath();c.moveTo(-90+k*30,0);c.quadraticCurveTo(-90+k*30,-h*.6,0,-h+k*40);c.quadraticCurveTo(90-k*30,-h*.6,90-k*30,0);c.fill()}glow(c,0,-100,300,'#ff7a00',.4)},
 cross_grave(c,t,S){c.fillStyle='#4a4e58';rr(c,-70,-220,140,220,60);c.fill();c.fillStyle='#363a42';c.fillRect(-10,-190,20,90);c.fillRect(-40,-160,80,20)},
 camera(c,t,S){c.fillStyle='#2a2a2a';rr(c,-140,-200,280,180,20);c.fill();ell(c,0,-110,60,60);c.fillStyle='#4a6a8a';c.fill();c.fillStyle='#2a2a2a';c.fillRect(-100,-230,80,30);if((t%2)<.1)glow(c,0,-110,400,'#fff',.9)},
 map_p(c,t,S){c.fillStyle='#f3e2b8';poly(c,[[-200,-260],[-60,-230],[60,-260],[200,-230],[200,0],[60,-30],[-60,0],[-200,-30]],'#f3e2b8');c.strokeStyle=S.accent;c.lineWidth=8;c.setLineDash([16,14]);c.beginPath();c.moveTo(-150,-60);c.quadraticCurveTo(-20,-240,120,-150);c.stroke();c.setLineDash([]);c.font='800 70px Kanit';c.fillStyle=S.accent;c.textAlign='center';c.fillText('✕',130,-130)},
 sign_p(c,t,S){c.fillStyle='#5a3a22';c.fillRect(-10,-320,20,320);c.fillStyle='#f6efe0';rr(c,-160,-420,320,140,12);c.fill();c.strokeStyle='#5a3a22';c.lineWidth=8;c.stroke()}
};
delete PROPS.knife_free;
const PROP_LIST=[['gift','ของขวัญ'],['money_bag','ถุงเงิน'],['cash','ธนบัตร'],['coins','เหรียญ'],['heart_p','หัวใจ'],['broken_heart','หัวใจแตก'],['ring','แหวน'],['flower_p','ดอกไม้'],['cake','เค้ก'],['phone','มือถือ'],['laptop','โน้ตบุ๊ก'],['tv','ทีวี'],['camera','กล้อง'],['book','หนังสือ'],['letter','จดหมาย'],['map_p','แผนที่'],['key','กุญแจ'],['clock','นาฬิกา'],['hourglass','นาฬิกาทราย'],['bulb','หลอดไฟ ไอเดีย'],['question','เครื่องหมาย ?'],['exclaim','เครื่องหมาย !'],['star_p','ดาว'],['candle','เทียน'],['lamp','โคมไฟ'],['skull','หัวกะโหลก'],['cross_grave','ป้ายหลุมศพ'],['fire','ไฟ'],['sword','ดาบ'],['flag','ธง'],['crown_p','มงกุฎ'],['bottle','ขวดน้ำ'],['box','กล่อง'],['umbrella','ร่ม'],['ball','ลูกบอล'],['guitar','กีตาร์'],['chair','เก้าอี้'],['table','โต๊ะ'],['bench','ม้านั่ง'],['bed','เตียง'],['door','ประตู'],['sign_p','ป้าย'],['tree_p','ต้นไม้'],['house_p','บ้าน'],['car','รถยนต์'],['bus','รถบัส'],['train','รถไฟพุ่งเข้ามา'],['plane','เครื่องบิน'],['boat','เรือ']];
function drawProp(c,type,t,S){const f=PROPS[type];if(f)f(c,t,S)}
/* วาดพร็อพในฉาก (พิกัดโลก) */
function drawScenePropsAt(c,sc,t,S){for(const p of(sc.props||[])){if(p.t0!=null&&t<p.t0)continue;const k=p.t0!=null?clamp((t-p.t0)/.35,0,1):1;const x=(p.x??.5)*W,y=FLOOR+(p.y||0),s=(p.s||1)*(k<1?eob(k):1);c.save();c.translate(x,y);if(!p.float){c.fillStyle='rgba(0,0,0,.3)';ell(c,0,0,140*s,22*s);c.fill()}c.scale(s,s);if(p.flip)c.scale(-1,1);if(p.float)c.translate(0,-500+Math.sin(t*2+x)*20);c.globalAlpha=k;drawProp(c,p.type,t,S);c.restore()}}

/* ---------- เอฟเฟกต์บรรยากาศ (พิกัดจอ) ---------- */
const FX={
 rain(c,t){c.strokeStyle='rgba(190,210,255,.45)';c.lineWidth=3;const R=rng(5);c.beginPath();for(let i=0;i<160;i++){const x=R()*1300-100,sp=1400+R()*600,y=((R()*H+t*sp)%(H+200))-100;c.moveTo(x,y);c.lineTo(x-14,y+46)}c.stroke()},
 storm(c,t){FX.rain(c,t);const f=(t%5);if(f<.12||(f>.25&&f<.32)){c.fillStyle='rgba(230,240,255,.55)';c.fillRect(0,0,W,H)}},
 snow(c,t){c.fillStyle='rgba(255,255,255,.85)';const R=rng(6);for(let i=0;i<120;i++){const x=(R()*W+Math.sin(t+i)*40),y=((R()*H+t*(80+R()*80))%(H+40))-20,r=2+R()*6;ell(c,x,y,r,r);c.fill()}},
 fog(c,t){for(let i=0;i<6;i++){const x=((i*260+t*40)%(W+800))-400;glow(c,x,1250+Math.sin(i)*200,520,'#b8c4d0',.16)}},
 dust(c,t){c.fillStyle='rgba(255,240,200,.6)';const R=rng(7);for(let i=0;i<70;i++){const x=(R()*W+t*(10+R()*20))%W,y=(R()*H-t*(5+R()*15)+H)%H,r=1+R()*3;c.globalAlpha=.3+.5*Math.abs(Math.sin(t+i));ell(c,x,y,r,r);c.fill()}c.globalAlpha=1},
 sparkle(c,t){const R=rng(8);for(let i=0;i<40;i++){const x=R()*W,y=R()*H*.8,a=Math.max(0,Math.sin(t*3+i*1.7));if(a<.2)continue;c.globalAlpha=a;c.fillStyle='#fff6c8';c.save();c.translate(x,y);c.rotate(t);c.fillRect(-2,-14*a,4,28*a);c.fillRect(-14*a,-2,28*a,4);c.restore()}c.globalAlpha=1},
 hearts(c,t){const R=rng(9);for(let i=0;i<18;i++){const x=R()*W,sp=80+R()*80,y=H-((t*sp+R()*H)%(H+200));heart(c,x+Math.sin(t*2+i)*30,y,18+R()*20,'rgba(255,80,130,.75)')}},
 leaves(c,t){const R=rng(10);for(let i=0;i<30;i++){const x=(R()*W+t*60+Math.sin(t+i)*60)%W,y=((R()*H+t*(120+R()*60))%(H+60))-30;c.save();c.translate(x,y);c.rotate(t*2+i);c.fillStyle=['#e8902a','#c9542a','#e8c02a'][i%3];ell(c,0,0,18,8);c.fill();c.restore()}},
 embers(c,t){const R=rng(11);for(let i=0;i<60;i++){const x=(R()*W+Math.sin(t*1.5+i)*40),y=H-((t*(100+R()*120)+R()*H)%(H+40)),r=2+R()*4;c.globalAlpha=.4+.6*R();c.fillStyle=i%2?'#ff7a00':'#ffcf3a';ell(c,x,y,r,r);c.fill()}c.globalAlpha=1},
 confetti(c,t){const R=rng(12),cols=['#ff4757','#ffc312','#2ed573','#1e90ff','#a55eea'];for(let i=0;i<80;i++){const x=(R()*W+Math.sin(t*2+i)*50),y=((R()*H+t*(200+R()*200))%(H+40))-20;c.save();c.translate(x,y);c.rotate(t*4+i);c.fillStyle=cols[i%5];c.fillRect(-8,-4,16,8);c.restore()}},
 bubbles(c,t){c.strokeStyle='rgba(200,240,255,.7)';c.lineWidth=3;const R=rng(13);for(let i=0;i<40;i++){const x=R()*W+Math.sin(t*2+i)*20,y=H-((t*(60+R()*80)+R()*H)%(H+40)),r=6+R()*16;ell(c,x,y,r,r);c.stroke()}},
 speed(c,t){c.strokeStyle='rgba(255,255,255,.55)';const R=rng(14);for(let i=0;i<40;i++){const a=R()*Math.PI*2,r0=380+R()*200+((t*900+i*50)%300);c.lineWidth=2+R()*5;c.beginPath();c.moveTo(540+Math.cos(a)*r0,960+Math.sin(a)*r0);c.lineTo(540+Math.cos(a)*(r0+260),960+Math.sin(a)*(r0+260));c.stroke()}},
 flicker(c,t){const v=Math.sin(t*37)*Math.sin(t*13)>.55?.5:Math.sin(t*3)>.95?.7:0;if(v){c.fillStyle=`rgba(0,0,0,${v})`;c.fillRect(0,0,W,H)}},
 glitch(c,t){if((t%2.3)>.25)return;const R=rng(Math.floor(t*30));for(let i=0;i<6;i++){const y=R()*H,h=20+R()*80;c.drawImage(c.canvas,0,y*c.canvas.height/H,c.canvas.width,h*c.canvas.height/H,(R()-.5)*80,y,W,h)}c.fillStyle='rgba(255,0,80,.08)';c.fillRect(0,0,W,H)},
 red_alert(c,t){c.fillStyle=`rgba(220,20,30,${.12+.12*Math.sin(t*6)})`;c.fillRect(0,0,W,H)},
 spotlight(c,t){const g=c.createRadialGradient(540,1000,120,540,1000,700);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.82)');c.fillStyle=g;c.fillRect(0,0,W,H)},
 sunrays(c,t){c.save();c.globalCompositeOperation='lighter';c.translate(900,150);c.rotate(t*.05);for(let i=0;i<10;i++){c.rotate(Math.PI/5);c.fillStyle='rgba(255,240,180,.06)';c.beginPath();c.moveTo(0,0);c.lineTo(1800,-140);c.lineTo(1800,140);c.fill()}c.restore()},
 vhs(c,t){c.fillStyle='rgba(255,255,255,.04)';for(let y=(t*120)%8;y<H;y+=8)c.fillRect(0,y,W,2);c.fillStyle='#fff';c.font='600 46px monospace';c.textAlign='left';c.fillText('▶ PLAY',60,1840);const s=Math.floor(t);c.fillText(`00:${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`,760,1840)},
 heartbeat(c,t){const p=(t*1.2)%1,a=p<.1?p/.1:p<.3?1-(p-.1)/.2:0;c.fillStyle=`rgba(160,0,20,${a*.25})`;c.fillRect(0,0,W,H)}
};
const FX_LIST=[['none','ไม่มี'],['rain','ฝนตก'],['storm','พายุ ฟ้าแลบ'],['snow','หิมะ'],['fog','หมอก'],['dust','ฝุ่นลอย'],['sparkle','ประกาย'],['hearts','หัวใจลอย'],['leaves','ใบไม้ร่วง'],['embers','ประกายไฟ'],['confetti','กระดาษสี'],['bubbles','ฟองอากาศ'],['speed','เส้นความเร็ว'],['flicker','ไฟกะพริบ (สยอง)'],['glitch','ภาพกระตุก'],['red_alert','แดงเตือนภัย'],['heartbeat','หัวใจเต้น'],['spotlight','สปอตไลต์'],['sunrays','แสงแดดส่อง'],['vhs','กล้องวงจรปิด VHS']];

/* ---------- การ์ดเพิ่ม ---------- */
const _drawCard=drawCard;
drawCard=function(c,cd,t,S){const ty=cd.type||'text';const X=XCARDS[ty];if(!X)return _drawCard(c,cd,t,S);const a=clamp((t-cd.t0)/.4,0,1),b=clamp((cd.t1-t)/.25,0,1);if(a<=0||b<=0)return;c.save();c.globalAlpha=Math.min(a*1.5,b,1);X(c,cd,t,S,a,b);c.restore()};
function cardBox(c,x,y,w,h,S,col){rr(c,x,y,w,h,28);c.fillStyle=S.card;c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=40;c.shadowOffsetY=12;c.fill();c.shadowBlur=0;c.shadowOffsetY=0;c.fillStyle=col||S.accent;rr(c,x,y,16,h,8);c.fill()}
const XCARDS={
 quote(c,cd,t,S,a){c.translate(0,(1-eob(a))*60);c.font=`600 54px ${FONT}`;const L=wrapLines(c,cd.text||'',780);const h=120+L.length*74+(cd.by?60:0);cardBox(c,90,300,900,h,S);c.fillStyle=S.accent;c.font=`900 160px Georgia,serif`;c.fillText('“',120,440);c.fillStyle=S.cardInk;c.font=`600 54px ${FONT}`;L.forEach((l,i)=>c.fillText(l,190,400+i*74));if(cd.by){c.font=`600 36px ${FONT}`;c.fillStyle=shade(S.cardInk,.35);c.fillText('— '+cd.by,190,400+L.length*74+20)}},
 compare(c,cd,t,S,a){c.translate(0,(1-eob(a))*60);const L=cd.left||{},R=cd.right||{};cardBox(c,60,300,960,420,S,'transparent');c.fillStyle=S.cool;rr(c,60,300,480,420,28);c.globalAlpha*=.18;c.fill();c.globalAlpha=1;c.fillStyle=S.accent;c.globalAlpha=.18;rr(c,540,300,480,420,28);c.fill();c.globalAlpha=1;c.textAlign='center';c.fillStyle=S.cardInk;c.font=`800 52px ${FONT}`;c.fillText(L.title||cd.a||'ก่อน',300,390,420);c.fillText(R.title||cd.b||'หลัง',780,390,420);c.font=`800 96px ${FONT}`;c.fillStyle=shade(S.cool,-.3);c.fillText(L.value||'',300,540,420);c.fillStyle=S.accent;c.fillText(R.value||'',780,540,420);c.font=`500 36px ${FONT}`;c.fillStyle=shade(S.cardInk,.3);c.fillText(L.label||'',300,620,420);c.fillText(R.label||'',780,620,420);c.fillStyle=S.cardInk;ell(c,540,510,50,50);c.fill();c.fillStyle=S.card;c.font=`800 40px ${FONT}`;c.fillText('VS',540,524)},
 stamp(c,cd,t,S,a){const k=eob(clamp((t-cd.t0)/.25,0,1));c.translate(540,760);c.rotate(-.18);c.scale(2.4-1.4*k,2.4-1.4*k);c.globalAlpha*=.88;c.strokeStyle=cd.color||S.accent;c.lineWidth=12;c.font=`900 110px ${FONT}`;const tw=c.measureText(cd.text||'จริง').width;rr(c,-tw/2-40,-90,tw+80,170,16);c.stroke();c.fillStyle=cd.color||S.accent;c.textAlign='center';c.fillText(cd.text||'จริง',0,40)},
 location(c,cd,t,S,a){c.translate((1-eo(a))*-500,0);c.font=`700 44px ${FONT}`;const tx=cd.text||'',tw=c.measureText(tx).width;rr(c,50,280,tw+130,96,48);c.fillStyle='rgba(10,12,20,.78)';c.fill();c.fillStyle=S.accent;c.beginPath();c.arc(110,318,20,Math.PI,0);c.lineTo(110,352);c.closePath();c.fill();ell(c,110,318,8,8);c.fillStyle='#fff';c.fill();c.fillStyle='#fff';c.textBaseline='middle';c.fillText(tx,150,330);if(cd.sub){c.font=`500 34px ${FONT}`;c.fillStyle=S.gold;c.fillText(cd.sub,70,420)}},
 question(c,cd,t,S,a){const k=eob(a);c.translate(540,600);c.scale(k,k);ell(c,0,0,170,170);c.fillStyle=S.gold;c.fill();c.lineWidth=12;c.strokeStyle=S.ink;c.stroke();c.fillStyle=S.ink;c.font=`900 220px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText('?',0,10);if(cd.text){c.font=`800 64px ${FONT}`;c.lineWidth=14;c.strokeStyle='#000';c.fillStyle='#fff';wrapLines(c,cd.text,900).slice(0,2).forEach((l,i)=>{c.strokeText(l,0,260+i*80);c.fillText(l,0,260+i*80)})}},
 warning(c,cd,t,S,a){c.translate(0,(1-eob(a))*-200);c.fillStyle='#ffc312';c.fillRect(0,250,W,150);c.save();c.beginPath();c.rect(0,250,W,150);c.clip();c.fillStyle='#111';for(let x=-200+(t*80)%120;x<W+200;x+=120){c.beginPath();c.moveTo(x,250);c.lineTo(x+60,250);c.lineTo(x-40,400);c.lineTo(x-100,400);c.fill()}c.restore();rr(c,90,272,900,106,14);c.fillStyle='#111';c.fill();c.fillStyle='#ffc312';c.font=`800 60px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText('⚠ '+(cd.text||'คำเตือน'),540,328,860)},
 timeline(c,cd,t,S,a){c.translate(0,(1-eob(a))*60);const it=cd.items||[];cardBox(c,90,280,900,120+it.length*110,S);c.strokeStyle=S.accent;c.lineWidth=8;c.beginPath();c.moveTo(170,360);c.lineTo(170,360+(it.length-1)*110*eo(a));c.stroke();it.forEach((x,i)=>{const ia=clamp((t-cd.t0-.3-i*.5)/.3,0,1);if(ia<=0)return;c.globalAlpha=ia;const y=360+i*110;ell(c,170,y,18,18);c.fillStyle=S.accent;c.fill();c.fillStyle=S.cardInk;c.font=`800 44px ${FONT}`;c.fillText(typeof x==='object'?x.when||'':'',210,y+14);c.font=`500 40px ${FONT}`;c.fillText(typeof x==='object'?x.text||'':String(x),210+(typeof x==='object'&&x.when?c.measureText(x.when).width+30:0),y+14,700)})},
 subscribe(c,cd,t,S,a){const k=eob(a);c.translate(540,1650);c.scale(k,k);c.font=`800 52px ${FONT}`;const tx=cd.text||'กดติดตามนครลิง',tw=c.measureText(tx).width;rr(c,-tw/2-90,-60,tw+180,120,60);c.fillStyle=S.accent;c.fill();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(tx,30,4);c.beginPath();c.moveTo(-tw/2-50,-24);c.lineTo(-tw/2-50,24);c.lineTo(-tw/2-14,0);c.fill()},
 image(c,cd,t,S,a){const img=IMG_CACHE.get(cd.src);if(!img||!img.complete)return;c.translate(0,(1-eob(a))*60);const w=cd.w||800,h=w*img.height/img.width;const x=540-w/2,y=cd.y||300;rr(c,x-14,y-14,w+28,h+28,24);c.fillStyle='#fff';c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=40;c.fill();c.shadowBlur=0;c.save();rr(c,x,y,w,h,14);c.clip();c.drawImage(img,x,y,w,h);c.restore();if(cd.text){c.font=`600 40px ${FONT}`;c.fillStyle='#fff';c.textAlign='center';c.fillText(cd.text,540,y+h+70,900)}}
};
const IMG_CACHE=new Map();
const CARD_LIST=[['none','ไม่มีการ์ด'],['title','หัวข้อมุมบน'],['text','ข้อความ'],['bignumber','ตัวเลขใหญ่'],['list','รายการ ✓'],['quote','คำพูด'],['compare','เปรียบเทียบ ซ้าย/ขวา'],['stamp','ตราประทับ'],['location','สถานที่ / เวลา'],['question','คำถามใหญ่ ?'],['warning','แถบคำเตือน'],['timeline','ไทม์ไลน์'],['subscribe','ปุ่มกดติดตาม']];

/* ---------- มุมกล้อง + เปลี่ยนฉาก ---------- */
Object.assign(SHOTS,{extreme_wide:[.86,0],two_shot:[1.25,-380],dutch:[1.6,-450],handheld:[1.5,-430],dolly_in:[1,-450],dolly_out:[1,-450],tilt_up:[1.5,-400],tilt_down:[1.5,-400],whip:[1.4,-420],crash_zoom:[1,-560],orbit:[1.4,-420],top_down:[1.2,-500],follow:[1.5,-420],shake:[1.6,-450]});
const SHOT_LIST=[['wide','ไกล เห็นทั้งตัว'],['extreme_wide','ไกลมาก เห็นฉาก'],['medium','ระยะกลาง'],['two_shot','สองคนในเฟรม'],['close','ใกล้หน้า'],['eyes','ใกล้มากที่ตา'],['low','มุมเงย'],['high','มุมก้ม'],['top_down','มุมสูงมาก'],['ots','ข้ามไหล่'],['pov','มุมคนดู'],['dutch','กล้องเอียง (กดดัน)'],['handheld','กล้องมือถือสั่น'],['shake','สั่นแรง'],['pan','แพนซ้ายไปขวา'],['whip','สะบัดกล้อง'],['follow','ตามตัวละคร'],['tilt_up','เงยกล้องขึ้น'],['tilt_down','ก้มกล้องลง'],['orbit','วนรอบ'],['zoom_slow','ซูมช้า'],['dolly_in','เลื่อนเข้า'],['dolly_out','ถอยออก เผยฉาก'],['zoom_punch','ซูมกระแทก'],['crash_zoom','ซูมพุ่งที่ตา']];
const TR_LIST=[['cut','ตัดทันที'],['fade','จางดำ'],['flash','แฟลชขาว'],['zoom','ซูมเข้า'],['slide','เลื่อนข้าง'],['push_up','ดันขึ้น'],['wipe','ปาดจอ'],['iris','วงกลมเปิด'],['spin','หมุน'],['glitch','กระตุก'],['blink','กะพริบตา'],['shake_cut','ตัดพร้อมสั่น']];
const SUB_LIST=[['red_pill','ขาว + ป้ายแดง'],['yellow','ขาว + เหลือง'],['white','ขาวล้วน'],['single','ทีละคำกลางจอ'],['karaoke','คาราโอเกะ ไล่สี'],['box','กล่องดำ'],['neon','นีออนเรือง'],['comic','การ์ตูน ตัวเอียง']];

/* ---------- ฟิลเตอร์สไตล์ (ทำหลังวาดโลก ก่อนการ์ด/ซับ) ---------- */
let pixC=null,paperC=null;
function styleFilter(c,S){
 if(S.tint){c.fillStyle=S.tint;c.fillRect(0,0,W,H)}
 if(S.gray||S.sepia){c.save();c.globalCompositeOperation='saturation';c.fillStyle='#808080';c.fillRect(0,0,W,H);c.restore();if(S.sepia){c.save();c.globalCompositeOperation='multiply';c.fillStyle='#e0b882';c.fillRect(0,0,W,H);c.restore()}}
 if(S.paper){if(!paperC){paperC=document.createElement('canvas');paperC.width=540;paperC.height=960;const x=paperC.getContext('2d'),R=rng(31);x.fillStyle='#fff';x.fillRect(0,0,540,960);for(let i=0;i<9000;i++){x.fillStyle=`rgba(120,100,70,${R()*.08})`;x.fillRect(R()*540,R()*960,1+R()*2,1+R()*2)}}c.save();c.globalCompositeOperation='multiply';c.drawImage(paperC,0,0,W,H);c.restore()}
 if(S.pixel){const cv=c.canvas,pw=Math.round(W/S.pixel),ph=Math.round(H/S.pixel);if(!pixC){pixC=document.createElement('canvas')}if(pixC.width!==pw){pixC.width=pw;pixC.height=ph}const px=pixC.getContext('2d');px.imageSmoothingEnabled=true;px.drawImage(cv,0,0,cv.width,cv.height,0,0,pw,ph);c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;c.drawImage(pixC,0,0,pw,ph,0,0,cv.width,cv.height);c.restore();c.imageSmoothingEnabled=true}
}

/* ---------- ดึงเฉพาะ "บทพากย์" จากไฟล์ที่ GPT ส่งมาทั้งชุด ---------- */
function extractScript(txt){
 const L=txt.replace(/\r/g,'').split('\n');const isRule=s=>/^\s*[=\-_*#~]{4,}\s*$/.test(s);
 const hdr=i=>L[i]&&L[i].trim().length<40&&!isRule(L[i]);
 let start=-1;for(let i=0;i<L.length;i++){if(/บทพากย์|บทพูด|สคริปต์พากย์|narration|voice ?over/i.test(L[i])&&L[i].trim().length<40){start=i;break}}
 const title=(()=>{for(let i=0;i<L.length;i++)if(/^\s*หัวข้อคลิป\s*$/.test(L[i])){for(let j=i+1;j<L.length;j++){const s=L[j].trim();if(s&&!isRule(s))return s}}return''})();
 if(start<0){const out=L.filter(s=>s.trim()&&!isRule(s)&&!/^\s*#/.test(s));return{script:out.join('\n'),title,cut:out.length!==L.filter(s=>s.trim()).length}}
 const out=[];let i=start+1;while(i<L.length&&(isRule(L[i])||!L[i].trim()))i++;
 for(;i<L.length;i++){const s=L[i];if(isRule(s)){if(out.length)break;else continue}
  /* หัวข้อใหม่ที่ไม่มีเส้นคั่น เช่น "ฮุกสำรอง:" */
  if(out.length&&/^(ฮุก|คำสั่ง|แคปชั่น|hashtag|แฮชแท็ก|ข้อมูลอ้างอิง|แนวทาง|เป้าหมาย|หมายเหตุ)/i.test(s.trim()))break;
  if(s.trim())out.push(s.trim())}
 return{script:out.join('\n'),title,cut:true}}

/* ---------- ชุดตัวละครสำเร็จรูป ---------- */
const MK=(name,kind,extra)=>Object.assign({name,kind},extra||{});
Object.assign(CASTS,{
 m1:{C1:MK('ลิง','monkey',{outfit:'worker',shirt:'#3b3f4a',pants:'#23262f',acc:['watch_red','stripe'],narrator:true})},
 h1:{C1:MK('ผู้เล่า','human',{outfit:'casual',shirt:'#3a6ea5',pants:'#2b2f3a',hair:'#1d1a1a',hairStyle:'short',narrator:true})},
 h2:{C1:MK('ชาย','human',{outfit:'casual',shirt:'#3a6ea5',pants:'#2b2f3a',hairStyle:'short',keys:['ผู้ชาย','เขา','พ่อ','ชาย'],narrator:true}),C2:MK('หญิง','human',{outfit:'dress',shirt:'#e86b8a',pants:'#e86b8a',acc:['dress'],skin:'#f0c9a0',hair:'#3a2418',hairStyle:'long',keys:['ผู้หญิง','เธอ','แม่','หญิง','สาว']})},
 catmouse:{C1:MK('ลิงผู้เล่า','monkey',{outfit:'worker',shirt:'#3b3f4a',pants:'#23262f',acc:['watch_red','stripe'],narrator:true}),C2:MK('แมว','cat',{outfit:'none',fur:'#7a8a9e',keys:['ทอม','แมว','บุทช์']}),C3:MK('หนู','mouse',{outfit:'none',fur:'#b08a5a',s:.75,keys:['เจอร์รี่','หนู']})},
 family:{C1:MK('ลูก','monkey',{outfit:'tee_red',shirt:'#c0392b',pants:'#23262f',s:.8,keys:['ลูก','เด็ก','ผม','ฉัน','หนู'],narrator:true}),C2:MK('พ่อ','monkey',{outfit:'casual',fur:'#5a3a20',shirt:'#3a6ea5',acc:['mustache'],keys:['พ่อ']}),C3:MK('แม่','monkey',{outfit:'dress',fur:'#8a5a32',shirt:'#e86b8a',pants:'#e86b8a',acc:['dress','flower'],keys:['แม่']})},
 school:{C1:MK('นักเรียน','monkey',{outfit:'school_boy',shirt:'#f4f6f8',pants:'#1f2a4a',acc:['collar','backpack'],narrator:true,keys:['นักเรียน','เด็ก','ผม','ฉัน']}),C2:MK('ครู','human',{outfit:'teacher',shirt:'#8a5a9e',pants:'#2b2f3a',acc:['glasses'],hair:'#2a1a10',hairStyle:'bun',skin:'#e8b890',keys:['ครู','อาจารย์']})},
 horror:{C1:MK('เด็กลิง','monkey',{outfit:'hoodie',shirt:'#4a4a52',pants:'#22232a',acc:['hood'],narrator:true}),C2:MK('ผี','ghost',{keys:['ผี','วิญญาณ','เงา','ร่าง','สิ่งนั้น','มัน']})},
 history:{C1:MK('ลิงผู้เล่า','monkey',{outfit:'worker',narrator:true}),C2:MK('กษัตริย์','human',{outfit:'king',shirt:'#8a1e2a',pants:'#e0a83a',acc:['crown','cape','sash'],hair:'#1d1a1a',skin:'#d8a070',keys:['พระเจ้า','กษัตริย์','พระองค์','พระราชา','ในหลวง']}),C3:MK('ทหาร','human',{outfit:'soldier',shirt:'#4b5a32',pants:'#3d4a28',acc:['helmet','belt'],skin:'#c98e62',keys:['ทหาร','จอมพล','นายพล','กองทัพ','สงคราม']})},
 animals:{C1:MK('หมา','dog',{outfit:'none',narrator:true,keys:['หมา','สุนัข']}),C2:MK('แมว','cat',{outfit:'none',fur:'#e8a050',keys:['แมว']})},
 robot:{C1:MK('คน','human',{outfit:'casual',narrator:true,keys:['คน','มนุษย์']}),C2:MK('หุ่นยนต์','robot',{keys:['หุ่นยนต์','AI','เอไอ','เครื่องจักร']})},
 alien:{C1:MK('ลิง','monkey',{outfit:'worker',narrator:true}),C2:MK('เอเลี่ยน','alien',{outfit:'none',keys:['เอเลี่ยน','มนุษย์ต่างดาว','ต่างดาว','UFO']})},
 king_m:{C1:MK('ลิงชาวบ้าน','monkey',{outfit:'farmer',shirt:'#3a4a7a',acc:['straw_hat','scarf'],narrator:true,keys:['ชาวบ้าน','ประชาชน']}),C2:MK('ลิงกษัตริย์','monkey',{outfit:'king',fur:'#4a2e18',shirt:'#8a1e2a',pants:'#e0a83a',acc:['crown','cape','sash'],keys:['กษัตริย์','พระเจ้า','พระองค์','ราชา']})}
});
CASTS.mh.C1.narrator=true;CASTS.mh.C2.keys=WHO_KEYS.mh.C2;CASTS.mh.C1.keys=WHO_KEYS.mh.C1;CASTS.m2.C1.narrator=true;
const CAST_LIST=[['m1','ลิง 1 ตัว'],['mh','ลิง + คนใส่สูท'],['m2','ลิง 2 ตัว'],['catmouse','ลิงเล่า + แมว + หนู'],['family','ครอบครัวลิง (ลูก พ่อ แม่)'],['school','นักเรียน + ครู'],['horror','เด็ก + ผี'],['history','ลิงเล่า + กษัตริย์ + ทหาร'],['king_m','ลิงชาวบ้าน + ลิงกษัตริย์'],['animals','หมา + แมว'],['robot','คน + หุ่นยนต์'],['alien','ลิง + เอเลี่ยน'],['h1','คน 1 คน'],['h2','ชาย + หญิง']];

/* ---------- คำในบท → ฉาก/พร็อพ/เอฟเฟกต์/ท่า ---------- */
const BG_KEYS2=[['railway',['รางรถไฟ','ทางรถไฟ','หวูด','รถไฟ']],['train_station',['สถานี','ชานชาลา']],['classroom_dark',['ห้องเรียนร้าง','โรงเรียนร้าง']],['classroom',['ห้องเรียน','โรงเรียน','ครู','นักเรียน','สอบ','การบ้าน']],['corridor',['ทางเดิน','โถง','ระเบียง']],['hospital',['โรงพยาบาล','หมอ','ป่วย','คนไข้','ผ่าตัด']],['bedroom',['ห้องนอน','เตียง','นอนไม่หลับ','ฝันร้าย']],['living_room',['ห้องนั่งเล่น','ดูทีวี','โซฟา']],['kitchen',['ครัว','ทำอาหาร','กินข้าว']],['shop',['ร้านค้า','ซื้อของ','ซูเปอร์','ร้านสะดวกซื้อ','ห้าง','ของขวัญ']],['market',['ตลาด','แม่ค้า','พ่อค้า']],['temple',['วัด','พระ','โบสถ์','ทำบุญ']],['throne',['ท้องพระโรง','บัลลังก์','ราชสำนัก']],['old_city',['อยุธยา','กรุงเก่า','โบราณ','อาณาจักร','กำแพงเมือง','สมัยก่อน']],['battlefield',['สงคราม','รบ','ศึก','กองทัพ','ทหาร']],['war_sky',['เครื่องบิน','ระเบิด','ทิ้งระเบิด']],['wedding',['แต่งงาน','งานแต่ง','เจ้าสาว','เจ้าบ่าว']],['cemetery',['สุสาน','หลุมศพ','ป่าช้า','ศพ']],['abandoned',['บ้านร้าง','ร้าง']],['forest_night',['ป่าลึก','ป่ากลางคืน']],['forest',['ป่า','ต้นไม้']],['mountain',['ภูเขา','ดอย','ยอดเขา']],['beach',['ทะเล','ชายหาด','เกาะ']],['underwater',['ใต้น้ำ','ใต้ทะเล','จมน้ำ']],['space',['อวกาศ','ดาวเคราะห์','จักรวาล','ดวงจันทร์']],['cave',['ถ้ำ','อุโมงค์']],['desert',['ทะเลทราย']],['snow',['หิมะ','หนาวจัด']],['village',['หมู่บ้าน','ชนบท','บ้านไม้']],['park',['สวนสาธารณะ','สวน']],['bus_night',['รถบัส','รถเมล์','รถทัวร์']],['police',['ตำรวจ','จับกุม','คดี']],['rain_street',['ฝนตก','พายุ']],['sunset',['พระอาทิตย์ตก','ยามเย็น','สิ้นสุด']],['cyber',['ไซเบอร์','โลกเสมือน','เกม','แฮก']]];
const PROP_KEYS=[['gift',['ของขวัญ']],['money_bag',['ร่ำรวย','รวยกว่า','เศรษฐี','ถุงเงิน']],['cash',['เงิน','ทุ่มเงิน','จ่าย','ราคา']],['ring',['แต่งงาน','แหวน','ขอแต่ง']],['broken_heart',['อกหัก','เลิก','ทิ้ง','เสียใจอย่างหนัก']],['heart_p',['ตกหลุมรัก','รัก','หัวใจ']],['train',['หวูดรถไฟ','รถไฟพุ่ง','รถไฟกำลังมา']],['phone',['โทรศัพท์','มือถือ','ข้อความ','แชท','โทรหา']],['laptop',['คอมพิวเตอร์','อินเทอร์เน็ต']],['tv',['ทีวี','โทรทัศน์']],['book',['หนังสือ','บันทึก','ประวัติศาสตร์','พงศาวดาร']],['letter',['จดหมาย']],['clock',['เวลา','นาฬิกา','เที่ยงคืน']],['hourglass',['เหลือเวลา','หมดเวลา']],['candle',['เทียน','มืดสนิท']],['skull',['ความตาย','ตายแล้ว']],['sword',['ดาบ','ฟัน','ประหาร']],['flag',['ธง','ชาติ','ประเทศ']],['crown_p',['บัลลังก์','ราชบัลลังก์','ขึ้นครองราชย์']],['bulb',['ไอเดีย','ความคิด','รู้แล้ว']],['question',['ทำไม','สงสัย','ปริศนา','ลึกลับ']],['exclaim',['ทันใดนั้น','แต่แล้ว']],['door',['ประตู','เคาะ']],['fire',['ไฟไหม้','เผา','เปลวไฟ']],['car',['รถยนต์','ขับรถ']],['bus',['รถบัส','รถเมล์']],['plane',['เครื่องบิน']],['boat',['เรือ']],['key',['กุญแจ','ความลับ']],['camera',['กล้อง','ถ่ายรูป','กล้องวงจรปิด']],['map_p',['แผนที่','ขุมทรัพย์']],['cake',['วันเกิด']],['bench',['ม้านั่ง']]];
const FX_KEYS=[['rain',['ฝน']],['storm',['พายุ','ฟ้าผ่า','ฟ้าร้อง']],['snow',['หิมะ']],['fog',['หมอก','ลึกลับ','เงียบสงัด']],['hearts',['ตกหลุมรัก','แต่งงาน','รักกัน']],['embers',['ไฟไหม้','สงคราม','เผา']],['confetti',['ฉลอง','ยินดีด้วย','สำเร็จ']],['flicker',['ไฟดับ','ผี','หลอน','น่ากลัว']],['glitch',['ผิดปกติ','แปลกๆ','ระบบล่ม']],['red_alert',['อันตราย','เตือน','ฉุกเฉิน']],['heartbeat',['ใจเต้น','ระทึก']],['speed',['พุ่ง','เร็วมาก','วิ่งสุด']],['vhs',['กล้องวงจรปิด','CCTV','บันทึกไว้']],['sparkle',['เวทมนตร์','มหัศจรรย์','ร่ำรวย']],['leaves',['ฤดูใบไม้ร่วง','กาลเวลา']],['dust',['เก่าแก่','ร้าง','โบราณ']]];
const EMO2=[['cry',['ร้องไห้','น้ำตา']],['fear',['กลัว','สยอง','ขนลุก','ตัวสั่น']],['laugh',['หัวเราะ','ขำ','ตลก']],['facepalm',['ปวดหัว','เซ็ง','หมดหวัง']],['wave',['สวัสดี','ทักทาย','ลาก่อน']],['give',['ยื่นให้','มอบให้','ซื้อของขวัญ','ของขวัญให้']],['phone',['โทรศัพท์','โทรหา']],['sit',['นั่งอยู่','นั่งลง','นั่งนิ่ง']],['sleep',['หลับ','นอนหลับ']],['dance',['เต้น']],['jump',['กระโดด']],['shrug',['ช่างมัน','ไม่รู้สิ','แล้วไง']]];
const BG_ROT2={cinematic:['city_night','street_night','room_night','office','dark_fog','rain_street'],cute:['sky_day','park','living_room','classroom','studio','village'],horror:['corridor','classroom_dark','abandoned','forest_night','cemetery','dark_fog'],history:['old_city','palace','temple','throne','battlefield','village'],sepia:['old_city','village','temple','street_night','room_night'],pixel:['sky_day','city_night','forest','village','cave','space'],noir:['street_night','rain_street','office','room_night','corridor'],bright:['studio','sky_day','park','living_room','classroom','shop'],neon:['cyber','city_night','street_night','space','lab'],paper:['paper_bg','studio','sky_day','park','classroom']};
const FX_DEF={horror:'fog',noir:'rain',sepia:'dust',history:'dust',neon:'none'};

/* ---------- แนวชิบิพิกเซล (หัวโต แก้มแดง ผ้าพันคอ) ---------- */
STYLES.chibi={ink:'#3a2214',line:6,accent:'#e03a2f',gold:'#f5c518',glow:'#fff1c9',cool:'#7cc4f0',card:'#fffaf0',cardInk:'#3a2214',vig:.15,grain:0,night:.3,pixel:4,chibi:1};
STYLE_LIST.splice(1,0,['chibi','ชิบิ พิกเซล น่ารัก']);
BG_ROT2.chibi=['studio','sky_day','park','classroom','village','living_room'];
ACC_LIST.push(['bandana','ผ้าพันคอสามเหลี่ยม'],['blush','แก้มแดง']);
OUTFITS.bandana={name:'ผ้าพันคอแดง (ชิบิ)',shirt:null,pants:null,acc:['bandana','blush']};
OUTFITS.student_chibi_b={name:'นักเรียนชาย ชิบิ',shirt:'#f4f6f8',pants:'#1f2a4a',acc:['collar','blush']};
OUTFITS.student_chibi_g={name:'นักเรียนหญิง ชิบิ',shirt:'#f4f6f8',pants:'#1f2a4a',acc:['collar','bow_tie','dress','bow','blush']};
OUTFIT_LIST.length=0;Object.entries(OUTFITS).forEach(([k,v])=>OUTFIT_LIST.push([k,v.name]));
FACE_LIST.push(['dizzy','ตาลาย @@'],['wink','ขยิบตา'],['grumpy','งอน หึ']);
POSE_LIST.push(['eat','กินกล้วย'],['crouch','หมอบ'],['fist','กำหมัดสู้'],['cover','ปิดปากเขิน'],['arms_cross','กอดอก'],['thumbs','ยกนิ้วโป้ง']);
PROPS.banana=(c,t,S)=>{c.save();c.translate(0,-90);c.rotate(-.5);c.fillStyle='#f5c518';c.beginPath();c.arc(0,0,90,.15*Math.PI,.85*Math.PI);c.arc(0,-30,80,.8*Math.PI,.2*Math.PI,true);c.fill();c.fillStyle='#6b4a1a';c.fillRect(70,20,16,22);c.restore()};
PROPS.banana_bunch=(c,t,S)=>{for(let k=0;k<4;k++){c.save();c.translate(-50+k*34,0);c.rotate(-.3+k*.2);PROPS.banana(c,t,S);c.restore()}};
PROPS.leaf=(c,t,S)=>{c.fillStyle='#5aa03a';c.beginPath();c.ellipse(0,-120,50,110,.3,0,Math.PI*2);c.fill();c.strokeStyle='#3a7a2a';c.lineWidth=6;c.beginPath();c.moveTo(-30,-30);c.lineTo(30,-210);c.stroke()};
PROPS.schoolbag=(c,t,S)=>{c.fillStyle='#2a3350';rr(c,-100,-200,200,200,26);c.fill();c.fillStyle='#3a4568';rr(c,-70,-110,140,80,16);c.fill();c.strokeStyle='#2a3350';c.lineWidth=14;c.beginPath();c.arc(0,-200,50,Math.PI,0);c.stroke()};
PROPS.briefcase=(c,t,S)=>{c.fillStyle='#6b4226';rr(c,-120,-170,240,170,16);c.fill();c.strokeStyle='#4a2c18';c.lineWidth=12;c.strokeRect(-40,-200,80,34);c.fillStyle=S.gold;c.fillRect(-14,-110,28,20)};
PROP_LIST.unshift(['banana','กล้วย'],['banana_bunch','กล้วยทั้งหวี'],['leaf','ใบไม้'],['schoolbag','กระเป๋านักเรียน'],['briefcase','กระเป๋าหนัง']);
/* ไอคอนอารมณ์ลอยเหนือหัว */
const EMOTE={anger(c,t){c.strokeStyle='#e03a2f';c.lineWidth=10;c.lineCap='round';for(const[a,b]of[[[-22,-6],[-6,-22]],[[22,-6],[6,-22]],[[-22,6],[-6,22]],[[22,6],[6,22]]]){c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo(0,0,b[0],b[1]);c.stroke()}},
 sweat(c,t){c.fillStyle='#7cc4f0';c.beginPath();c.moveTo(0,-30);c.quadraticCurveTo(26,10,0,22);c.quadraticCurveTo(-26,10,0,-30);c.fill()},
 shine(c,t){c.strokeStyle='#f5c518';c.lineWidth=10;c.lineCap='round';for(let k=0;k<3;k++){const a=-1.9+k*.45;c.beginPath();c.moveTo(Math.cos(a)*20,Math.sin(a)*20);c.lineTo(Math.cos(a)*54,Math.sin(a)*54);c.stroke()}},
 heart(c,t){heart(c,0,0,30,'#ff5a7a')},exclaim(c,t){c.fillStyle='#e03a2f';rr(c,-9,-50,18,56,8);c.fill();ell(c,0,22,10,10);c.fill()},question(c,t){c.font='900 80px Kanit';c.textAlign='center';c.fillStyle='#3a7bd5';c.fillText('?',0,26)},
 zzz(c,t){c.fillStyle='#3a7bd5';c.font='900 56px Kanit';c.fillText('z',0,0);c.font='900 40px Kanit';c.fillText('z',-34,30)},dizzy(c,t){c.strokeStyle='#555';c.lineWidth=6;c.beginPath();for(let k=0;k<30;k++){const a=k*.5+t*4,r=k*1.3;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.stroke()},
 puff(c,t){c.fillStyle='#fff';c.strokeStyle='#999';c.lineWidth=4;for(let k=0;k<4;k++){ell(c,Math.cos(k*1.6)*18,Math.sin(k*1.6)*14,18,16);c.fill();c.stroke()}},star(c,t){PROPS.star_p&&(c.save(),c.scale(.35,.35),c.translate(0,140),PROPS.star_p(c,t,{gold:'#f5c518'}),c.restore())}};
const EMOTE_LIST=[['none','ไม่มี'],['anger','โกรธ 💢'],['sweat','เหงื่อตก'],['shine','ประกายดีใจ'],['heart','หัวใจ'],['exclaim','!'],['question','?'],['zzz','Zzz'],['dizzy','มึนงง'],['puff','ควันโมโห'],['star','ดาว']];
const FACE_EMOTE={angry:'anger',scared:'sweat',laugh:'shine',love:'heart',shock:'exclaim',think:'question',sleepy:'zzz',dizzy:'dizzy',grumpy:'puff'};
Object.assign(CASTS,{
 chibi_m:{C1:MK('ลิงน้อย','monkey',{outfit:'bandana',fur:'#7a4320',face:'#f6d6b0',acc:['bandana','blush'],narrator:true})},
 chibi_mm:{C1:MK('ลิงน้อย','monkey',{outfit:'bandana',fur:'#7a4320',face:'#f6d6b0',acc:['bandana','blush'],narrator:true,keys:['ลิงน้อย','ผม']}),C2:MK('ลิงเพื่อน','monkey',{outfit:'bandana',fur:'#a0643a',face:'#f6d6b0',acc:['bandana','blush'],scarfC:'#3a7bd5',keys:['เพื่อน']})},
 chibi_school:{C1:MK('หนุ่มน้อย','human',{outfit:'student_chibi_b',shirt:'#f4f6f8',pants:'#1f2a4a',acc:['collar','blush'],hair:'#3a2418',hairStyle:'spiky',skin:'#f2c8a0',narrator:true,keys:['เขา','ผู้ชาย','ผม','นักเรียนชาย']}),C2:MK('สาวน้อย','human',{outfit:'student_chibi_g',shirt:'#f4f6f8',pants:'#1f2a4a',acc:['collar','bow_tie','dress','bow','blush'],tie:'#e03a2f',bowC:'#e03a2f',hair:'#4a2a18',hairStyle:'long',skin:'#f6d0ac',keys:['เธอ','ผู้หญิง','สาว','นักเรียนหญิง']})}
});
CAST_LIST.unshift(['chibi_m','ลิงชิบิ ผ้าพันคอแดง'],['chibi_mm','ลิงชิบิ 2 ตัว'],['chibi_school','นักเรียนชิบิ ชาย + หญิง']);
EMO2.push(['eat',['กิน','กล้วย','หิว']],['fist',['สู้','ฮึบ','ลุย']],['arms_cross',['ไม่ยอม','งอน']],['thumbs',['เยี่ยม','เจ๋ง','ดีมาก']],['cover',['เขิน','อาย']]);
PROP_KEYS.unshift(['banana',['กล้วย']],['schoolbag',['กระเป๋านักเรียน']]);

/* ห่อ drawChar: ท่าเพิ่ม, หัวโตแบบชิบิ, แก้มแดง, ผ้าพันคอ, ไอคอนอารมณ์ */
const _drawCharBase=drawChar;
drawChar=function(c,ch,o,S){
 const chibi=S.chibi||ch.chibi;const t=o.t;let pose=o.pose,face=o.face||'neutral';
 const extra={eat:{pose:'hold',face:'happy',hold:'banana'},crouch:{pose:'sit'},fist:{pose:'angry',face:face==='neutral'?'angry':face},cover:{pose:'cry',face:face==='neutral'?'happy':face},arms_cross:{pose:'hold',face:face==='neutral'?'grumpy':face},thumbs:{pose:'point',face:face==='neutral'?'happy':face}}[pose];
 const fm={grumpy:'angry'}[face];
 const o2={...o,pose:extra?extra.pose:pose,face:extra&&extra.face?extra.face:face};if(extra&&extra.hold)o2.hold=extra.hold;const baseFace=o2.face;if(fm)o2.face=fm;
 if(!chibi){_drawCharBase(c,ch,o2,S);emote(c,ch,o,S,baseFace,1);return}
 /* ชิบิ: ย่อตัว ขยายหัว — วาดสองรอบด้วย clip: รอบแรกตัว (หัวเล็ก) รอบสองเฉพาะหัวขยาย */
 const hum=(ch.kind||'monkey')==='human',neckY=hum?-560:-500,k=1.55;
 c.save();c.translate(o.x,o.y);c.scale(o.s,o.s*.82);c.translate(-o.x,-o.y);
 c.save();c.beginPath();c.rect(o.x-2000,o.y+(neckY+40)*o.s,4000,4000);c.clip();_drawCharBase(c,ch,{...o2},S);c.restore();
 c.restore();
 c.save();const ny=o.y+neckY*o.s*.82;c.translate(o.x,ny);c.scale(k,k);c.translate(-o.x,-(o.y+neckY*o.s));
 c.beginPath();c.rect(o.x-2000,o.y-4000,4000,4000+(neckY+60)*o.s);c.clip();_drawCharBase(c,ch,{...o2,noShadow:1},S);c.restore();
 emote(c,ch,o,S,baseFace,k)};
function emote(c,ch,o,S,face,k){const e=o.emote||FACE_EMOTE[face];if(!e||e==='none'||!EMOTE[e])return;const hum=(ch.kind||'monkey')==='human';const y=o.y+(hum?-820:-800)*o.s*(k>1?1.25:1),x=o.x+(o.flip?-1:1)*150*o.s*k;c.save();c.translate(x,y+Math.sin(o.t*4)*8);c.scale(o.s*1.6,o.s*1.6);EMOTE[e](c,o.t);c.restore()}

/* ---------- รูปของผู้ใช้เป็นฉาก ---------- */
function imgFor(id){const r=App.r||{};const src=(r.images||{})[id]||id;if(!src)return null;if(!IMG_CACHE.has(src)){const im=new Image();im.onload=()=>{try{draw()}catch(_){}};im.src=src;IMG_CACHE.set(src,im)}return IMG_CACHE.get(src)}
/* ---------- ฉากหน้าเบลอ (ให้ภาพมีมิติ) ---------- */
const fgCache=new Map();
const FG_KIND={railway:'post',railway_night:'post',forest:'leaf',forest_night:'leaf',park:'leaf',village:'leaf',jungle:'leaf',shop:'shelf',market:'leaf',classroom:'desk',classroom_dark:'desk',office:'desk',living_room:'plant',bedroom:'plant',room_night:'plant',city_night:'post',street_night:'post',rain_street:'post',cemetery:'grave',temple:'post',palace:'pillar',throne:'pillar',old_city:'post',wedding:'flower',hospital:'curtain',corridor:'pillar'};
function getFg(kind,S){const k=kind+'|'+S.ink;if(fgCache.has(k))return fgCache.get(k);const c=document.createElement('canvas');c.width=W/2;c.height=H/2;const x=c.getContext('2d');x.scale(.5,.5);x.filter='blur(9px)';const dark=shade(S.ink,.05),R=rng(kind.length*31);
 if(kind==='post'){x.fillStyle=dark;x.fillRect(-20,-50,120,H+100);x.fillRect(960,300,90,H)}
 else if(kind==='leaf'){x.fillStyle='#163a1a';for(let i=0;i<9;i++){x.save();x.translate(i<5?R()*220-40:W-R()*220+40,R()*H*.4+(i%2?H*.65:0));x.rotate(R()*6);ell(x,0,0,140,48);x.fill();x.restore()}}
 else if(kind==='shelf'){x.fillStyle='#3a3f48';x.fillRect(-30,0,150,H);['#e94b4b','#ffc93c','#3fa7f5'].forEach((col,i)=>{x.fillStyle=col;x.fillRect(-10,300+i*420,120,160)})}
 else if(kind==='desk'){x.fillStyle='#5a3a22';x.fillRect(-60,H-280,520,60);x.fillRect(W-380,H-240,480,60)}
 else if(kind==='plant'){x.fillStyle='#1e4a26';for(let i=0;i<6;i++){x.save();x.translate(W-60,H-200);x.rotate(-1.2+i*.35);ell(x,0,-160,50,170);x.fill();x.restore()}x.fillStyle='#6a3a22';x.fillRect(W-150,H-220,180,240)}
 else if(kind==='grave'){x.fillStyle='#22262e';rr(x,-60,H-520,280,560,130);x.fill()}
 else if(kind==='pillar'){x.fillStyle=dark;x.fillRect(-40,-50,170,H+100);x.fillRect(W-110,-50,170,H+100)}
 else if(kind==='flower'){for(let i=0;i<14;i++){ell(x,R()*260-40+(i%2?W-200:0),H-R()*500,50,50);x.fillStyle=i%3?'#ff8fb1':'#fff';x.fill()}}
 else if(kind==='curtain'){x.fillStyle='#9ecad0';x.fillRect(-40,-50,180,H+100)}
 fgCache.set(k,c);return c}
function drawForeground(c,sc,cam,t,S){const kind=sc.fg===false?null:(sc.fg||FG_KIND[sc.bg]);if(!kind)return;if(['eyes','crash_zoom','pov','top_down'].includes(cam.shot))return;const im=getFg(kind,S);const px=-(cam.fx-540)*.45+Math.sin(t*.3)*18,z=cam.shot==='wide'||cam.shot==='extreme_wide'?1:1.12;c.save();c.globalAlpha=.92;c.translate(540+px,960);c.scale(z,z);c.drawImage(im,-540,-960,W,H);c.restore()}
SUB_LIST.unshift(['auto','อัตโนมัติ: ปกติ + เด้งตอนตื่นเต้น']);
