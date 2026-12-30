(()=>{'use strict';
const PV=window.PV;
/* ===== Round jigsaw „ПОБЕДА“ from the beach photos: a pirate emblem on a compass in a thick green foam frame.
   The picture is my own drawing, laid out like the puzzle on the photos (700×700 units, disc of radius 340). ===== */
// 700 x 700 units, the disc has radius 340 around (350,350).
const DW=700,DC=350,RO=340,TAU=Math.PI*2;
function xs(seed){let s=(seed>>>0)||0x9e3779b9;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function mkc(w,h){const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);return c}
const PATH=d=>new Path2D(d);

function compass(x){
 let g=x.createRadialGradient(DC,DC-10,20,DC,DC,RO+4);g.addColorStop(0,'#5cc067');g.addColorStop(.6,'#3aa553');g.addColorStop(1,'#26904a');
 x.fillStyle=g;x.fillRect(0,0,DW,DW);
 const r=xs(11);
 // a compass rose that fills the whole disc: 32 points, each with a light and a dark half
 const point=(a,len,w,light,dark)=>{const ca=Math.cos(a),sa=Math.sin(a),px=-sa,py=ca,tx=DC+ca*len,ty=DC+sa*len;
  x.fillStyle=light;x.beginPath();x.moveTo(DC,DC);x.lineTo(tx,ty);x.lineTo(DC+px*w,DC+py*w);x.closePath();x.fill();
  x.fillStyle=dark;x.beginPath();x.moveTo(DC,DC);x.lineTo(tx,ty);x.lineTo(DC-px*w,DC-py*w);x.closePath();x.fill()};
 for(let i=0;i<32;i++){const a=-Math.PI/2+i*TAU/32+TAU/64;if(i%2)continue;point(a,360,70,'rgba(150,225,140,.20)','rgba(10,70,30,.16)')}
 for(const lv of[2,1,0])for(let i=0;i<16;i++){const k=i%4===0?0:i%2===0?1:2;if(k!==lv)continue;const a=-Math.PI/2+i*TAU/16;
  if(k===0)point(a,352,58,'rgba(175,240,155,.40)','rgba(6,58,24,.42)');else if(k===1)point(a,320,44,'rgba(165,235,145,.34)','rgba(6,58,24,.36)');else point(a,270,30,'rgba(160,230,140,.30)','rgba(6,58,24,.30)')}
 // the north and south needles are dark
 const needle=(a,len,w)=>{const ca=Math.cos(a),sa=Math.sin(a),px=-sa,py=ca;x.fillStyle='rgba(12,48,26,.85)';x.beginPath();x.moveTo(DC+ca*len,DC+sa*len);x.lineTo(DC+ca*(len-120)+px*w,DC+sa*(len-120)+py*w);x.lineTo(DC+ca*(len-150),DC+sa*(len-150));x.lineTo(DC+ca*(len-120)-px*w,DC+sa*(len-120)-py*w);x.closePath();x.fill()};
 needle(-Math.PI/2,336,13);needle(Math.PI/2,336,13);
 // thin dark rays
 x.strokeStyle='rgba(10,55,25,.22)';x.lineWidth=1.1;x.beginPath();
 for(let i=0;i<16;i++){const a=-Math.PI/2+i*TAU/16;x.moveTo(DC+Math.cos(a)*30,DC+Math.sin(a)*30);x.lineTo(DC+Math.cos(a)*RO,DC+Math.sin(a)*RO)}x.stroke();
 // print texture
 for(let i=0;i<260;i++){const a=r()*TAU,d=Math.sqrt(r())*RO,rr=4+r()*16;x.fillStyle=r()<.5?'rgba(255,255,255,.03)':'rgba(0,30,10,.04)';x.beginPath();x.arc(DC+Math.cos(a)*d,DC+Math.sin(a)*d,rr,0,TAU);x.fill()}
 for(let i=0;i<2200;i++){const a=r()*TAU,d=Math.sqrt(r())*RO;x.fillStyle=r()<.5?'rgba(255,255,255,.09)':'rgba(0,25,8,.10)';x.fillRect(DC+Math.cos(a)*d,DC+Math.sin(a)*d,1.2,1.2)}
 // darker rim
 g=x.createRadialGradient(DC,DC,RO-40,DC,DC,RO+2);g.addColorStop(0,'rgba(0,40,15,0)');g.addColorStop(1,'rgba(0,40,15,.22)');x.fillStyle=g;x.fillRect(0,0,DW,DW);
}

// two flintlock pistols behind the hat: the handles stick out at the sides, the barrels point in under the hat
function pistols(x){
 const one=(hx,hy,ang,flip)=>{x.save();x.translate(hx,hy);x.rotate(ang);if(flip)x.scale(1,-1);
  // barrel and fore-stock, from the lock (x=0) to the muzzle (x=160)
  let g=x.createLinearGradient(0,-9,0,9);g.addColorStop(0,'#8c7aa6');g.addColorStop(.45,'#5a4675');g.addColorStop(1,'#2e2140');
  x.fillStyle=g;x.beginPath();x.moveTo(0,-8);x.lineTo(160,-6);x.lineTo(160,6);x.lineTo(0,9);x.closePath();x.fill();
  x.strokeStyle='rgba(20,10,30,.7)';x.lineWidth=1.4;x.stroke();
  x.fillStyle='#d8a24a';x.fillRect(46,-8,6,16);x.fillRect(100,-7,6,14);
  // lock plate and hammer
  x.fillStyle='#c9b27a';x.beginPath();x.moveTo(-4,-9);x.lineTo(26,-9);x.lineTo(22,4);x.lineTo(-2,4);x.closePath();x.fill();
  x.strokeStyle='#6b5326';x.lineWidth=1.2;x.stroke();
  x.fillStyle='#8a6b33';x.beginPath();x.moveTo(6,-9);x.quadraticCurveTo(2,-20,12,-22);x.lineTo(14,-17);x.quadraticCurveTo(10,-14,12,-9);x.closePath();x.fill();
  // curved handle with a brass butt cap
  g=x.createLinearGradient(-40,0,0,30);g.addColorStop(0,'#e7cf94');g.addColorStop(1,'#a78446');x.fillStyle=g;
  x.beginPath();x.moveTo(2,-8);x.quadraticCurveTo(-26,-8,-40,14);x.lineTo(-30,26);x.quadraticCurveTo(-14,10,8,8);x.closePath();x.fill();
  x.strokeStyle='#6b5326';x.lineWidth=1.4;x.stroke();
  x.fillStyle='#e9b84d';x.beginPath();x.ellipse(-36,21,9,6,.7,0,TAU);x.fill();x.strokeStyle='#8a5a17';x.stroke();
  // trigger guard
  x.strokeStyle='#d8a24a';x.lineWidth=2.2;x.beginPath();x.arc(14,14,7,0,Math.PI);x.stroke();
  x.restore()};
 one(86,352,.44,false);one(616,392,Math.PI-.36,true);
}

// crossed cutlasses: the blades come out from under the middle of the banner, cross, and sweep out to the sides;
// striped cream grips stick out under the ends of the banner
function cutlasses(x){
 const blade=(p0,p1,p2,side)=>{const B=(t)=>{const u=1-t;return[u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1]]};
  const D=(t)=>{const u=1-t;return[2*u*(p1[0]-p0[0])+2*t*(p2[0]-p1[0]),2*u*(p1[1]-p0[1])+2*t*(p2[1]-p1[1])]};
  const N=(t)=>{const d=D(t),l=Math.hypot(d[0],d[1]);return[-d[1]/l*side,d[0]/l*side]};
  const W=t=>t<.45?30:30*Math.pow((1-t)/.55,.8);
  const back=[],edge=[];for(let i=0;i<=30;i++){const t=i/30,c=B(t),n=N(t),w=W(t);back.push([c[0]-n[0]*w*.3,c[1]-n[1]*w*.3]);edge.push([c[0]+n[0]*w*.7,c[1]+n[1]*w*.7])}
  const p=new Path2D();p.moveTo(...back[0]);back.forEach(q=>p.lineTo(...q));for(let i=edge.length-1;i>=0;i--)p.lineTo(...edge[i]);p.closePath();
  const m=B(.45),n=N(.45),g=x.createLinearGradient(m[0]-n[0]*12,m[1]-n[1]*12,m[0]+n[0]*24,m[1]+n[1]*24);
  g.addColorStop(0,'#ffffff');g.addColorStop(.45,'#eef1f4');g.addColorStop(.8,'#bcc4cd');g.addColorStop(1,'#7a8591');
  x.fillStyle=g;x.fill(p);x.strokeStyle='rgba(24,30,40,.9)';x.lineWidth=2;x.lineJoin='round';x.stroke(p);
  // dark shading streak in the lower half of the blade, like on the print
  x.save();x.clip(p);x.strokeStyle='rgba(30,36,48,.55)';x.lineWidth=7;x.lineCap='round';x.beginPath();
  for(let i=6;i<=22;i++){const t=i/30,c=B(t),nn=N(t),w=W(t),q=[c[0]+nn[0]*w*.28,c[1]+nn[1]*w*.28];i===6?x.moveTo(...q):x.lineTo(...q)}x.stroke();x.restore();
  x.strokeStyle='rgba(30,36,48,.8)';x.lineWidth=2;x.beginPath();for(let i=0;i<=24;i++){const t=i/30,c=B(t),nn=N(t),w=W(t),q=[c[0]-nn[0]*w*.12,c[1]-nn[1]*w*.12];i===0?x.moveTo(...q):x.lineTo(...q)}x.stroke()};
 blade([418,500],[300,562],[114,568],-1);
 blade([282,500],[400,562],[586,568],1);
}
function grip(x,x0,y0,x1,y1){const a=Math.atan2(y1-y0,x1-x0),L=Math.hypot(x1-x0,y1-y0);x.save();x.translate(x0,y0);x.rotate(a);
  const g=x.createLinearGradient(0,-12,0,12);g.addColorStop(0,'#fbf1d6');g.addColorStop(.6,'#e8d6aa');g.addColorStop(1,'#b99d66');
  const c=new Path2D();c.moveTo(12,-12);c.lineTo(L-12,-12);c.arc(L-12,0,12,-Math.PI/2,Math.PI/2);c.lineTo(12,12);c.arc(12,0,12,Math.PI/2,Math.PI*1.5);c.closePath();
  x.fillStyle=g;x.fill(c);x.save();x.clip(c);x.strokeStyle='rgba(50,40,24,.75)';x.lineWidth=2.6;x.beginPath();for(let i=10;i<L-6;i+=8){x.moveTo(i,-13);x.lineTo(i+3,13)}x.stroke();x.restore();
  x.strokeStyle='#3e3220';x.lineWidth=2;x.stroke(c);x.restore()}
function gripsOver(x){grip(x,98,490,168,548);grip(x,602,498,532,552)}

const HAT='M108 257C134 248 160 238 182 232C182 190 190 140 222 96C244 66 270 50 296 42C286 70 288 105 300 125C312 145 332 158 352 160C372 158 392 148 404 130C414 112 416 80 412 52C446 72 478 108 494 150C506 185 512 220 515 248C540 258 566 272 585 292C562 305 548 340 532 372C516 402 488 425 452 440L250 440C214 412 180 380 158 352C138 326 120 296 108 257Z';
const HATEDGE='M128 286C118 276 111 266 108 257C134 248 160 238 182 232C182 190 190 140 222 96C244 66 270 50 296 42C286 70 288 105 300 125C312 145 332 158 352 160C372 158 392 148 404 130C414 112 416 80 412 52C446 72 478 108 494 150C506 185 512 220 515 248C540 258 566 272 585 292C576 297 568 304 562 312';
function hatPath(){return PATH(HAT)}
function hat(x){
 const h=hatPath();
 x.save();x.shadowColor='rgba(0,20,0,.45)';x.shadowBlur=10;x.shadowOffsetY=4;x.fillStyle='#2f3552';x.fill(h);x.restore();
 x.save();x.clip(h);
 let g=x.createLinearGradient(0,50,0,440);g.addColorStop(0,'#4a5277');g.addColorStop(.5,'#363d5c');g.addColorStop(1,'#262b43');x.fillStyle=g;x.fillRect(0,0,DW,DW);
 // folds of the felt
 const blot=(cx,cy,rx,ry,a,al)=>{x.save();x.translate(cx,cy);x.rotate(a);const gg=x.createRadialGradient(0,0,0,0,0,1);gg.addColorStop(0,`rgba(140,152,190,${al})`);gg.addColorStop(1,'rgba(140,152,190,0)');x.scale(rx,ry);x.fillStyle=gg;x.beginPath();x.arc(0,0,1,0,TAU);x.fill();x.restore()};
 blot(262,140,48,90,.35,.30);blot(462,150,44,92,-.35,.26);blot(350,215,120,36,0,.16);blot(170,300,46,34,.6,.18);blot(535,318,36,40,-.5,.18);
 x.strokeStyle='rgba(10,12,24,.55)';x.lineWidth=6;x.lineCap='round';
 x.beginPath();x.moveTo(232,128);x.quadraticCurveTo(282,196,330,236);x.moveTo(474,128);x.quadraticCurveTo(430,190,380,234);x.moveTo(178,282);x.quadraticCurveTo(222,322,246,376);x.moveTo(520,292);x.quadraticCurveTo(482,334,458,384);x.stroke();
 x.strokeStyle='rgba(10,12,24,.35)';x.lineWidth=3;x.beginPath();x.moveTo(190,245);x.quadraticCurveTo(350,200,510,252);x.stroke();
 // silver sheen inside the outer edges of the horns
 x.lineCap='round';x.strokeStyle='rgba(235,240,246,.95)';x.lineWidth=4.5;
 x.beginPath();x.moveTo(194,232);x.bezierCurveTo(194,186,204,140,232,104);x.bezierCurveTo(252,78,272,62,292,54);x.stroke();
 x.beginPath();x.moveTo(418,64);x.bezierCurveTo(450,84,476,116,486,152);x.bezierCurveTo(496,184,502,214,504,246);x.stroke();
 x.restore();
 // flaming trim: dark red, orange, yellow
 x.save();x.lineJoin='round';x.lineCap='round';const e=PATH(HATEDGE);
 x.strokeStyle='#a52c0c';x.lineWidth=12;x.stroke(e);x.strokeStyle='#ec7a22';x.lineWidth=7.5;x.stroke(e);x.strokeStyle='#ffcf48';x.lineWidth=2.6;x.stroke(e);
 const flame=(px,py,a,s)=>{x.save();x.translate(px,py);x.rotate(a);x.scale(s,s);
  const f=PATH('M0 0C9 -5 16 -16 14 -30C25 -19 27 -4 19 7C13 14 4 11 0 0Z');x.fillStyle='#b8340e';x.fill(f);x.fillStyle='#ef7d23';x.scale(.75,.75);x.translate(4,1);x.fill(f);x.fillStyle='#ffd24c';x.scale(.6,.6);x.translate(6,2);x.fill(f);x.restore()};
 flame(110,258,-2.3,1.05);flame(583,291,-.85,1.05);
 x.restore();
}

function skull(x){
 const out=PATH('M250 300C250 288 300 282 348 282C396 282 446 288 446 302C448 318 440 326 444 338C452 356 446 376 436 390C430 404 432 420 424 438C418 450 404 452 396 446L310 446C296 452 280 450 274 438C266 420 268 404 262 390C250 376 246 356 254 338C258 326 250 318 250 300Z');
 x.save();x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=8;x.shadowOffsetY=3;x.fillStyle='#e6e9ed';x.fill(out);x.restore();
 x.save();x.clip(out);
 let g=x.createRadialGradient(346,318,20,348,360,120);g.addColorStop(0,'#ffffff');g.addColorStop(.6,'#eceff2');g.addColorStop(1,'#aab1ba');x.fillStyle=g;x.fillRect(0,0,DW,DW);
 // the dark mouth behind the teeth and the hollows beside the jaw
 x.fillStyle='#1b1f2b';x.beginPath();x.roundRect(298,400,106,52,10);x.fill();
 x.beginPath();x.moveTo(262,396);x.quadraticCurveTo(282,410,292,452);x.lineTo(258,452);x.closePath();x.fill();
 x.beginPath();x.moveTo(438,396);x.quadraticCurveTo(418,410,410,452);x.lineTo(444,452);x.closePath();x.fill();
 x.restore();
 x.strokeStyle='#161a24';x.lineWidth=3;x.lineJoin='round';x.stroke(out);
 // temples
 x.fillStyle='#1b1f2b';x.beginPath();x.moveTo(248,318);x.quadraticCurveTo(262,326,256,340);x.lineTo(246,336);x.closePath();x.fill();
 x.beginPath();x.moveTo(448,318);x.quadraticCurveTo(436,326,442,340);x.lineTo(452,336);x.closePath();x.fill();
 // angry eye sockets
 x.fillStyle='#1d2233';
 x.fill(PATH('M262 326C280 312 306 314 340 334C345 350 336 364 316 368C294 372 272 364 266 352C260 344 259 334 262 326Z'));
 x.fill(PATH('M436 326C418 312 392 314 358 334C353 350 362 364 382 368C404 372 426 364 432 352C438 344 439 334 436 326Z'));
 x.fillStyle='rgba(120,130,170,.35)';x.beginPath();x.ellipse(298,348,13,7,.25,0,TAU);x.fill();x.beginPath();x.ellipse(400,350,13,7,-.25,0,TAU);x.fill();
 // brow lines and the crease between the brows
 x.strokeStyle='#161a24';x.lineWidth=3;x.lineCap='round';
 x.beginPath();x.moveTo(270,320);x.quadraticCurveTo(306,306,342,330);x.moveTo(428,320);x.quadraticCurveTo(392,306,356,330);
 x.moveTo(318,296);x.lineTo(338,318);x.moveTo(380,296);x.lineTo(360,318);x.moveTo(349,300);x.lineTo(349,322);x.stroke();
 // nose cavity with the septum
 x.fillStyle='#1b1f2b';x.fill(PATH('M349 352C340 364 330 382 333 398C338 406 345 403 349 396C353 403 360 406 365 398C368 382 358 364 349 352Z'));
 x.strokeStyle='#eef1f4';x.lineWidth=2.4;x.beginPath();x.moveTo(349,370);x.lineTo(349,398);x.stroke();
 // cheek hollows and cracks
 x.fillStyle='#1b1f2b';
 x.beginPath();x.ellipse(292,386,5,13,-.5,0,TAU);x.fill();x.beginPath();x.ellipse(406,386,5,13,.5,0,TAU);x.fill();
 x.strokeStyle='#161a24';x.lineWidth=2;x.beginPath();x.moveTo(270,370);x.lineTo(282,378);x.moveTo(428,370);x.lineTo(416,378);x.moveTo(312,372);x.lineTo(318,390);x.moveTo(386,372);x.lineTo(380,390);x.stroke();
 // long teeth
 for(let i=0;i<9;i++){const tx=304+i*10.6,tw=8.6,len=i===0||i===8?30:38-Math.abs(i-4)*1.2;
  const tg=x.createLinearGradient(0,402,0,402+len);tg.addColorStop(0,'#ffffff');tg.addColorStop(1,'#c9ced5');x.fillStyle=tg;
  x.beginPath();x.moveTo(tx,402);x.lineTo(tx+tw,402);x.lineTo(tx+tw-.5,402+len-6);x.quadraticCurveTo(tx+tw/2,402+len+2,tx+.5,402+len-6);x.closePath();x.fill();
  x.strokeStyle='#161a24';x.lineWidth=1.3;x.stroke()}
 x.strokeStyle='#161a24';x.lineWidth=2.5;x.beginPath();x.moveTo(300,402);x.lineTo(402,402);x.stroke();
}

function band(x){
 // the red bandana on the skull, under the hat
 const b=PATH('M248 274C290 248 410 244 450 268L446 304C410 286 290 284 252 302Z');
 let g=x.createLinearGradient(0,246,0,304);g.addColorStop(0,'#e8434a');g.addColorStop(.5,'#c72633');g.addColorStop(1,'#8c121f');
 x.save();x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=6;x.shadowOffsetY=2;x.fillStyle=g;x.fill(b);x.restore();
 x.strokeStyle='rgba(90,6,16,.7)';x.lineWidth=2.4;x.beginPath();x.moveTo(256,286);x.quadraticCurveTo(350,262,446,284);x.moveTo(254,296);x.quadraticCurveTo(350,276,446,296);x.stroke();
 x.strokeStyle='rgba(255,150,150,.55)';x.lineWidth=2;x.beginPath();x.moveTo(258,272);x.quadraticCurveTo(350,250,442,270);x.stroke();
 x.strokeStyle='rgba(60,0,8,.8)';x.lineWidth=1.6;x.stroke(b);
}

function banner(x){
 // ribbon tails behind the band: a swallowtail at each end
 const tail=d=>{const p=PATH(d);const g=x.createLinearGradient(0,430,0,510);g.addColorStop(0,'#efe3bf');g.addColorStop(1,'#c9b47e');x.fillStyle=g;x.fill(p);x.strokeStyle='#4f4024';x.lineWidth=2;x.stroke(p)};
 tail('M160 440L118 440L72 432L92 456L52 466L122 494L166 500Z');
 tail('M540 452L586 452L610 448L604 476L632 484L572 508L536 508Z');
 x.fillStyle='rgba(60,45,20,.45)';x.beginPath();x.moveTo(160,440);x.lineTo(182,462);x.lineTo(166,500);x.closePath();x.fill();x.beginPath();x.moveTo(540,452);x.lineTo(520,470);x.lineTo(536,508);x.closePath();x.fill();
 // the band itself
 const b=PATH('M146 430C262 420 446 430 562 446L556 516C442 500 262 494 150 506Z');
 const g=x.createLinearGradient(0,424,0,514);g.addColorStop(0,'#fbf3dc');g.addColorStop(.55,'#efe3bf');g.addColorStop(1,'#cdb985');
 x.save();x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=9;x.shadowOffsetY=3;x.fillStyle=g;x.fill(b);x.restore();
 x.strokeStyle='#4f4024';x.lineWidth=2.4;x.stroke(b);
 x.strokeStyle='rgba(120,95,50,.32)';x.lineWidth=1.5;x.beginPath();x.moveTo(166,442);x.quadraticCurveTo(352,428,546,456);x.moveTo(166,496);x.quadraticCurveTo(352,486,540,506);x.stroke();
 // the word, spaced out along the band
 const word='ПОБЕДА',x0=232,x1=492;x.fillStyle='#231a10';x.textAlign='center';x.textBaseline='middle';
 x.font='700 46px "Times New Roman", "Liberation Serif", Georgia, "Noto Serif", "DejaVu Serif", serif';
 for(let i=0;i<word.length;i++){const t=i/(word.length-1),px=x0+(x1-x0)*t,py=470+t*9-Math.sin(Math.PI*t)*3;
  x.save();x.translate(px,py);x.rotate(.035);x.fillText(word[i],0,0);x.restore()}
}

function pirateArt(k){
 const c=mkc(Math.round(DW*k),Math.round(DW*k)),x=c.getContext('2d');x.scale(k,k);
 x.save();x.beginPath();x.arc(DC,DC,RO+1,0,TAU);x.clip();
 compass(x);pistols(x);hat(x);skull(x);band(x);cutlasses(x);banner(x);gripsOver(x);
 x.restore();return c}

/* ===== the cut: a fixed classic jigsaw (tabs and blanks), clipped by the circle ===== */
// Fixed classic jigsaw cut of the round picture (art units: 700 x 700, disc radius 340 around (350,350)).
function pip(poly,x,y){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)c=!c}return c}
const cub=(p0,p1,p2,p3,n,out)=>{for(let i=1;i<=n;i++){const t=i/n,u=1-t;out.push([u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]])}};
// one classic tab in the unit frame: x along the edge 0..1, y across (y>0 = out of the piece on the left of the edge)
function tabShape(r,sz){const j=()=>(r()*2-1),t=sz,a=j()*.03,b=j()*.035,c=j()*.03,d=j()*.025,e=j()*.03;
 const p=[[0,0],[.2,a],[.5+b+d,-t+c],[.5-t+b,t+c],[.5-2*t+b-d,3*t+c],[.5+2*t+b-d,3*t+c],[.5+t+b,t+c],[.5+b+d,-t+c],[.8,e],[1,0]],o=[[0,0]];
 cub(p[0],p[1],p[2],p[3],10,o);cub(p[3],p[4],p[5],p[6],16,o);cub(p[6],p[7],p[8],p[9],10,o);return o}
// a gently wavy plain edge
function plainShape(r){const a=(r()*2-1)*.025,o=[];for(let i=0;i<=12;i++){const t=i/12;o.push([t,a*Math.sin(Math.PI*t)])}return o}
// grid lines of a level: list of x (or y) positions, with the outermost borders beyond the disc
function lines(c,off){const L=[];for(let v=off;v>DC-RO;v-=c)L.unshift(v);for(let v=off+c;v<DC+RO;v+=c)L.push(v);return[DC-RO-40,...L.filter(v=>v>DC-RO&&v<DC+RO),DC+RO+40]}
/* LV: c = cell size, ox/oy = one grid line position (so the cut lines up with the seams seen on the photos), min = smallest kept part of a cell */
function makeCut(lv){const r=xs(lv.seed),cx_=lv.cx||lv.c,cy_=lv.cy||lv.c,X=lines(cx_,lv.ox),Y=lines(cy_,lv.oy),nx=X.length-1,ny=Y.length-1,c=Math.sqrt(cx_*cy_);
 // lattice vertices, jittered inside the disc
 const V=[];for(let j=0;j<=ny;j++){V.push([]);for(let i=0;i<=nx;i++){let x=X[i],y=Y[j];const inner=i>0&&i<nx&&j>0&&j<ny;if(inner){x+=(r()*2-1)*cx_*lv.jit;y+=(r()*2-1)*cy_*lv.jit}V[j].push([x,y])}}
 const R2=(x,y)=>Math.hypot(x-DC,y-DC);
 // in-disc area of each lattice cell (sampled)
 const area=[];for(let j=0;j<ny;j++){area.push([]);for(let i=0;i<nx;i++){const q=[V[j][i],V[j][i+1],V[j+1][i+1],V[j+1][i]].map(([x,y])=>({x,y}));
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;q.forEach(v=>{x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)});let n=0;
  for(let y=Math.floor(y0)+1;y<y1;y+=2)for(let x=Math.floor(x0)+1;x<x1;x+=2)if(R2(x,y)<RO&&pip(q,x,y))n++;area[j].push(n*4)}}
 // pieces: every cell with some disc in it; a too small edge part joins the inward neighbour it shares the most border with
 const owner=[];for(let j=0;j<ny;j++){owner.push([]);for(let i=0;i<nx;i++)owner[j].push(area[j][i]>0?j*nx+i:-1)}
 const full=c*c;let changed=true;
 const pieceArea=id=>{let s=0;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(owner[j][i]===id)s+=area[j][i];return s};
 while(changed){changed=false;
  const ids=[...new Set(owner.flat().filter(v=>v>=0))].map(id=>({id,a:pieceArea(id)})).sort((a,b)=>a.a-b.a);
  for(const {id,a} of ids){if(a>=lv.min*full)continue;
   // neighbours across a lattice edge that lies (partly) in the disc
   let best=-1,bs=-1;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(owner[j][i]!==id)continue;
    for(const[dj,di]of[[0,1],[0,-1],[1,0],[-1,0]]){const jj=j+dj,ii=i+di;if(jj<0||ii<0||jj>=ny||ii>=nx)continue;const o=owner[jj][ii];if(o<0||o===id)continue;
     const s=area[jj][ii]/(1+R2((V[jj][ii][0]+V[jj+1][ii+1][0])/2,(V[jj][ii][1]+V[jj+1][ii+1][1])/2)/c);if(s>bs){bs=s;best=o}}}
   if(best>=0){for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(owner[j][i]===id)owner[j][i]=best;changed=true;break}}}
 // edges: horizontal h[j][i] from V[j][i] to V[j][i+1]; vertical v[j][i] from V[j][i] to V[j+1][i]
 const inside=(a,b)=>{// part of segment a-b inside the disc, as t range
  const dx=b[0]-a[0],dy=b[1]-a[1],fx=a[0]-DC,fy=a[1]-DC,A=dx*dx+dy*dy,B=2*(fx*dx+fy*dy),C=fx*fx+fy*fy-RO*RO,D=B*B-4*A*C;if(D<=0)return null;
  const s=Math.sqrt(D),t0=Math.max(0,(-B-s)/(2*A)),t1=Math.min(1,(-B+s)/(2*A));return t1>t0?[t0,t1]:null};
 const edgePts=(a,b,sep,key)=>{// polyline from a to b; a tab only if this edge separates two pieces and the inside part is long enough
  const rr=xs(lv.seed*31+key*7919),dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx_=uy,ny_=-ux;
  const ins=inside(a,b);let shape=null,t0=0,t1=1;
  if(sep&&ins){t0=ins[0];t1=ins[1];const len=(t1-t0)*L;
   if(len>=lv.minTab*c){const d0=(lv.dir&&lv.dir[key]!=null)?lv.dir[key]:(rr()<.5?1:-1),sz0=.1+(rr()*2-1)*.012,base=tabShape(rr,1);
    // the tab keeps the size of a full edge; if it would cross the rim it turns to the other side or gets smaller
    const tl=Math.min(len,L),mk_=(dir,sz)=>tabShape(xs(lv.seed*131+key),sz).map(([u,v])=>[u,v*dir]),fits=sh=>sh.every(([u,v])=>{const px=a[0]+dx*(t0+(t1-t0)*u)+nx_*v*tl,py=a[1]+dy*(t0+(t1-t0)*u)+ny_*v*tl;return R2(px,py)<RO-6});
    for(const[dir,sz]of[[d0,sz0],[-d0,sz0],[d0,sz0*.85],[-d0,sz0*.85]]){const sh=mk_(dir,sz);if(fits(sh)){shape=sh;break}}}}
  if(!shape){const sh=plainShape(rr);return sh.map(([u,v])=>[a[0]+dx*u+nx_*v*L,a[1]+dy*u+ny_*v*L])}
  const tl=Math.min((t1-t0)*L,L),o=[];if(t0>0)o.push([a[0],a[1]]);
  shape.forEach(([u,v])=>o.push([a[0]+dx*(t0+(t1-t0)*u)+nx_*v*tl,a[1]+dy*(t0+(t1-t0)*u)+ny_*v*tl]));if(t1<1)o.push([b[0],b[1]]);return o};
 const H=[],Vt=[];
 for(let j=0;j<=ny;j++){H.push([]);for(let i=0;i<nx;i++){const up=j>0?owner[j-1][i]:-1,dn=j<ny?owner[j][i]:-1;H[j].push(edgePts(V[j][i],V[j][i+1],up>=0&&dn>=0&&up!==dn,1000+j*50+i))}}
 for(let j=0;j<ny;j++){Vt.push([]);for(let i=0;i<=nx;i++){const lf=i>0?owner[j][i-1]:-1,rt=i<nx?owner[j][i]:-1;Vt[j].push(edgePts(V[j][i],V[j+1][i],lf>=0&&rt>=0&&lf!==rt,5000+j*50+i))}}
 // each piece: collect its cells' directed border edges (clockwise on screen), drop the inner ones, chain them, clip by the circle
 const ids=[...new Set(owner.flat().filter(v=>v>=0))];
 const P=ids.map((id,k)=>{const E=[];
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){if(owner[j][i]!==id)continue;
   const own=(jj,ii)=>jj>=0&&ii>=0&&jj<ny&&ii<nx&&owner[jj][ii]===id;
   if(!own(j-1,i))E.push({a:[j,i],b:[j,i+1],pts:H[j][i]});
   if(!own(j,i+1))E.push({a:[j,i+1],b:[j+1,i+1],pts:Vt[j][i+1]});
   if(!own(j+1,i))E.push({a:[j+1,i+1],b:[j+1,i],pts:H[j+1][i].slice().reverse()});
   if(!own(j,i-1))E.push({a:[j+1,i],b:[j,i],pts:Vt[j][i].slice().reverse()})}
  const key=v=>v[0]+','+v[1],byA=new Map();E.forEach(e=>byA.set(key(e.a),e));
  let e=E[0];const loop=[];for(let g=0;g<E.length;g++){loop.push(...e.pts.slice(0,-1));e=byA.get(key(e.b));if(e===E[0])break}
  const raw=loop.map(([x,y])=>({x,y}));
  // clip by the disc: keep the inside, replace each outside run by the arc between its crossing points
  const poly=[];const n=raw.length;let start=raw.findIndex(v=>R2(v.x,v.y)<=RO);if(start<0)start=0;
  for(let q=0;q<n;q++){const A=raw[(start+q)%n],B=raw[(start+q+1)%n],ia=R2(A.x,A.y)<=RO,ib=R2(B.x,B.y)<=RO;
   if(ia)poly.push(A);
   if(ia!==ib){const tt=inside([A.x,A.y],[B.x,B.y]);let t=ia?(tt?tt[1]:1):(tt?tt[0]:0);const X={x:A.x+(B.x-A.x)*t,y:A.y+(B.y-A.y)*t,cr:ia?'out':'in'};poly.push(X)}}
  // join each 'out' crossing to the following 'in' crossing along the circle (the arc that runs inside the raw outline)
  const fin=[];for(let q=0;q<poly.length;q++){const v=poly[q];fin.push(v);if(v.cr!=='out')continue;
   let w=null;for(let s=1;s<=poly.length;s++){const u=poly[(q+s)%poly.length];if(u.cr==='in'){w=u;break}}if(!w)continue;
   const a0=Math.atan2(v.y-DC,v.x-DC),a1=Math.atan2(w.y-DC,w.x-DC);let d=a1-a0;while(d<=-Math.PI)d+=TAU;while(d>Math.PI)d-=TAU;
   const mid=a0+d/2,mx=DC+Math.cos(mid)*(RO-.5),my=DC+Math.sin(mid)*(RO-.5);if(!pip(raw,mx,my))d=d>0?d-TAU:d+TAU;
   const st=Math.max(2,Math.ceil(Math.abs(d)*RO/6));for(let s=1;s<st;s++){const an=a0+d*s/st;fin.push({x:DC+Math.cos(an)*RO,y:DC+Math.sin(an)*RO})}}
  const out=fin.map(v=>({x:v.x,y:v.y}));
  // the anchor (the piece turns around it): the inside point farthest from the outline, a little pulled toward the middle of the piece
  let x0_=1e9,y0_=1e9,x1_=-1e9,y1_=-1e9,sx_=0,sy_=0,sn_=0;out.forEach(v=>{x0_=Math.min(x0_,v.x);x1_=Math.max(x1_,v.x);y0_=Math.min(y0_,v.y);y1_=Math.max(y1_,v.y)});
  const ins_=[];for(let y=Math.ceil(y0_);y<y1_;y+=4)for(let x=Math.ceil(x0_);x<x1_;x+=4)if(R2(x,y)<RO-1&&pip(out,x,y)){ins_.push([x,y]);sx_+=x;sy_+=y;sn_++}
  let hx=(x0_+x1_)/2,hy=(y0_+y1_)/2,bsc=-1e9;const mx_=sn_?sx_/sn_:hx,my_=sn_?sy_/sn_:hy;
  ins_.forEach(([x,y])=>{let d=1e9;for(let q=0;q<out.length;q+=2){const v=out[q],e=(v.x-x)**2+(v.y-y)**2;if(e<d)d=e}const sc=Math.sqrt(d)-.25*Math.hypot(x-mx_,y-my_);if(sc>bsc){bsc=sc;hx=x;hy=y}});
  let A2=0;for(let q=0,m=out.length;q<m;q++){const a=out[q],b=out[(q+1)%m];A2+=a.x*b.y-b.x*a.y}
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,ext=0,outer=false;out.forEach(v=>{x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y);ext=Math.max(ext,Math.hypot(v.x-hx,v.y-hy));if(R2(v.x,v.y)>RO-1)outer=true});
  const cells=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(owner[j][i]===id)cells.push([j,i]);
  return{i:k,id,poly:out,hx,hy,area:Math.abs(A2)/2,bx0:Math.max(0,Math.floor(x0)-2),by0:Math.max(0,Math.floor(y0)-2),bx1:Math.min(DW,Math.ceil(x1)+2),by1:Math.min(DW,Math.ceil(y1)+2),ext:ext+3,outer,cells,
   row:cells.reduce((s,q)=>s+q[0],0)/cells.length,col:cells.reduce((s,q)=>s+q[1],0)/cells.length,ang:(Math.atan2(hx-DC,DC-hy)+TAU)%TAU}});
 // neighbours: pieces that own cells across a lattice edge inside the disc
 const idx=new Map(P.map(p=>[p.id,p.i]));P.forEach(p=>p.nbs=new Set());
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const o=owner[j][i];if(o<0)continue;for(const[dj,di]of[[0,1],[1,0]]){const jj=j+dj,ii=i+di;if(jj>=ny||ii>=nx)continue;const q=owner[jj][ii];if(q<0||q===o)continue;
  const a=di?V[j][i+1]:V[j+1][i],b=V[j+1][i+1];if(inside(a,b)){P[idx.get(o)].nbs.add(idx.get(q));P[idx.get(q)].nbs.add(idx.get(o))}}}
 P.forEach(p=>{p.nb=[...p.nbs];delete p.nbs});
 return{P,V,X,Y,nx,ny,owner}}

/* ===== the back of the pieces: plain pale foam ===== */
function backArt(k){const c=mkc(Math.round(DW*k),Math.round(DW*k)),x=c.getContext('2d');x.scale(k,k);
 x.save();x.beginPath();x.arc(DC,DC,RO+1,0,TAU);x.clip();const g=x.createRadialGradient(DC-120,DC-140,30,DC,DC,RO);g.addColorStop(0,'#e3edbf');g.addColorStop(1,'#c8d898');x.fillStyle=g;x.fillRect(0,0,DW,DW);
 const r=xs(99);for(let i=0;i<3200;i++){const a=r()*TAU,d=Math.sqrt(r())*RO,s=.7+r()*1.5;x.fillStyle=r()<.5?'rgba(255,255,255,.3)':'rgba(80,100,40,.14)';x.fillRect(DC+Math.cos(a)*d,DC+Math.sin(a)*d,s,s)}
 x.restore();return c}

/* ===== sound ===== */
let RDAC=null;const rdAc=()=>{if(!RDAC){try{RDAC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(RDAC&&RDAC.state==='suspended')RDAC.resume();return RDAC};
function rdTone(f,t0,d,v,type){const a=rdAc();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0;o.type=type||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.03)}
const SND={click(){rdTone(1300,0,.05,.13,'triangle');rdTone(1900,.03,.07,.07,'sine')},thud(){rdTone(150,0,.12,.12,'sine');rdTone(90,.015,.16,.08,'triangle')},pick(){rdTone(600,0,.035,.05,'sine')},
 flip(){rdTone(430,0,.06,.07,'triangle');rdTone(760,.045,.07,.05,'sine')},turn(){rdTone(1150,0,.03,.06,'triangle')},win(){[523,659,784,1047].forEach((f,i)=>rdTone(f,i*.1,.4,.12,'triangle'))}};

const free=c=>{if(c){c.width=0;c.height=0}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function polyPath(poly){const p=new Path2D();poly.forEach((v,i)=>i?p.lineTo(v.x,v.y):p.moveTo(v.x,v.y));p.closePath();return p}
const FLIPMS=300,RB=440,TB=400,QT=Math.PI/2,
 TOLA=.81; // a turn this close (a little over 45°) is straightened when two parts click together: so any piece fits some quarter turn
const ang=a=>{a=(a+Math.PI)%TAU;if(a<0)a+=TAU;return a-Math.PI};
// the cuts: the hardest one is like the puzzle on the beach (grid lines where the seams are on the photos); the cut never changes, like a real puzzle
const LV=[{n:15,cx:170,cy:170,ox:350,oy:350,jit:.06,min:.3,minTab:.36,seed:5},
 {n:25,cx:120,cy:120,ox:290,oy:290,jit:.07,min:.34,minTab:.36,seed:77},
 {n:50,cx:85,cy:90,ox:150,oy:195,jit:.07,min:.36,minTab:.36,seed:1219}];
const CUTS={};
function getCut(k){if(CUTS[k])return CUTS[k];const P=makeCut(LV[k]).P;
 // where two neighbours touch: the middle of their common edge (two pieces click together when these points meet)
 const key=v=>Math.round(v.x*8)+','+Math.round(v.y*8),own=new Map();
 P.forEach(p=>p.poly.forEach(v=>{const q=key(v);let s=own.get(q);if(!s)own.set(q,s=new Set());s.add(p.i)}));
 P.forEach(p=>{const acc={};p.poly.forEach(v=>{const s=own.get(key(v));if(s)s.forEach(j=>{if(j===p.i)return;const a=acc[j]||(acc[j]={x:0,y:0,n:0});a.x+=v.x;a.y+=v.y;a.n++})});
  p.ct={};p.nb.forEach(j=>{const a=acc[j];p.ct[j]=a&&a.n>2?{x:a.x/a.n,y:a.y/a.n}:{x:(p.hx+P[j].hx)/2,y:(p.hy+P[j].hy)/2}})});
 return CUTS[k]=P}
// the disc as a mask (for picking)
let MASK=null;const mask=()=>{if(MASK)return MASK;const al=new Uint8Array(DW*DW);let area=0;for(let y=0;y<DW;y++)for(let x=0;x<DW;x++)if(Math.hypot(x+.5-DC,y+.5-DC)<=RO+.5){al[y*DW+x]=255;area++}return MASK={al,area}};

function mount(view,meta){
 let lv=PV.store.get('rdLv2',2);if(!LV[lv])lv=2;
 let fd=!!PV.store.get('rdFd2',false),rt=!!PV.store.get('rdRt2',true),sil=!!PV.store.get('rdSil2',false),snd=!!PV.store.get('rdSnd2',true);
 view.innerHTML=`<style>
 .rdj .stg{position:relative;max-width:1080px;border-radius:16px;overflow:hidden;border:1px solid var(--line);touch-action:none;user-select:none;-webkit-user-select:none;background:#e3cfa5;margin-top:6px}
 .rdj canvas{display:block;width:100%;height:auto;touch-action:none;cursor:grab;outline:none}
 .rdj canvas.gr{cursor:grabbing}
 .rdj canvas:focus-visible{box-shadow:inset 0 0 0 3px var(--acc)}
 .rdj .opts{display:flex;gap:6px 16px;flex-wrap:wrap;align-items:center;font-size:14px;color:var(--mut);margin:6px 0}.rdj .opts label{display:flex;gap:6px;align-items:center;min-height:32px;cursor:pointer}
 .rdj .seg .btn[aria-pressed=true]{color:#ffd9a8;font-weight:700}
 .rdj .tools{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}
 .rdj .tools .btn{min-width:48px}
 .rdj .tools .lbl{font-size:13px;color:var(--mut);flex:1 1 180px}
 </style>
 <div class="pv rdj"><h1>${PV.esc(meta.t)}</h1><p class="goal">Кръгъл пъзел в дебела зелена рамка от дунапрен върху зелена метална маса на пясъка — като на снимките от плажа. Картината е пиратска емблема върху компас: тривърха шапка с огнен кант, череп с червена кърпа, лента „ПОБЕДА“, кръстосани саби и пистолети. Частите са класически, с издатини и вдлъбнатини, а тези по ръба са извити по кръга. Както при истинския пъзел, слагаш частите свободно, където искаш: съседните прищракват една към друга, а извитите застават до стената на рамката навсякъде по кръга. Затова картината може да излезе завъртяна под какъвто и да е ъгъл — важното е всичко да пасне и да се затвори кръгът. Рисунката е моя, по разположението от снимките.</p>
 <div class="bar seg" id="nb">${LV.map((l,k)=>`<button class="btn sm" data-l="${k}" aria-pressed="false">${l.n} части${k===2?' ★':''}</button>`).join('')}</div>
 <div class="opts"><label><input type="checkbox" id="rt"> Завъртени</label><label><input type="checkbox" id="fd"> С гърба нагоре</label><label><input type="checkbox" id="sl"> Блед образец</label><label><input type="checkbox" id="sd"> Звук</label></div>
 <div class="stat"><span>Свързани <b id="cnt">0</b> от <b id="tot">0</b></span><span>Време <b id="tm">0:00</b></span><span>Подсказки <b id="hc">0</b></span><span>Рекорд <b id="rc">—</b></span></div>
 <div class="stg" id="stg"><canvas id="cv" tabindex="0" role="img" aria-label="Празната кръгла рамка от зелен дунапрен на маса на пясъка и разбъркани части от пъзела около нея"></canvas></div>
 <div class="tools" id="tb"><span class="lbl" id="tl"></span><button class="btn sm" id="rl" title="Завърти наляво (E)" aria-label="Завърти избраното наляво">↺</button><button class="btn sm" id="rr" title="Завърти надясно (R)" aria-label="Завърти избраното надясно">↻</button><button class="btn sm" id="fl" title="Обърни от другата страна (F)">⇄ Обърни</button></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следваща част ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button><button class="btn" id="nw">Разбъркай отново</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Плъзни част, където искаш — в рамката или на пясъка — и тя остава там.</li>
 <li>Доближи част до съседката ѝ в правилната посока и двете прищракват; после се местят заедно. Ако посоката е почти вярна (до 45°), частта сама се изправя.</li>
 <li>Частите с извит ръб застават до стената на рамката навсякъде по кръга (360°). Затова цялата картина може да излезе завъртяна — важното е всичко да пасне и да се получи кръг.</li>
 <li>Докосни част или група, която не е до стената, и тя се завърта на 90° по часовниковата стрелка. Ако частта е с гърба нагоре (бледозелена), докосването я обръща. Бутоните ↺, ↻ и „Обърни“ действат на избраното (от клавиатурата: R, E и F).</li>
 <li>„Подсказка“ избира част до вече сглобеното, завърта я правилно и светва мястото ѝ. „Решение“ показва останалите части на местата им една по една, завъртяно като твоето сглобяване. „Блед образец“ показва картината бледо в рамката.</li>
 <li>Рекордът се пази отделно за всеки брой части и настройки — само за игра без помощ (без образец, подсказки и решение).</li></ul></div></div>`;
 const $=s=>view.querySelector(s),cv=$('#cv'),stg=$('#stg'),ctx=cv.getContext('2d'),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.textContent=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 const M=mask(),DISC=new Path2D();DISC.arc(DC,DC,RO,0,TAU);
 let ART=null,BACK=null,artK=0,P=[],G=[],L=null,dpr=1,W=0,H=0,BASE=null,SIL=null,meanA=1,zc=0;
 let done=false,hints=0,helped=false,sel=null,drag=null,raf=0,solMode=false,solK=0,solList=[],solT=null,hint=null,shineT=0,flash=[];
 const play=k=>{if(snd)try{SND[k]()}catch(e){}};
 const rkey=()=>LV[lv].n+(fd?'s':'')+(rt?'r':'');
 const recs=()=>{const r=PV.store.get('rdRec3',{});return r&&typeof r==='object'?r:{}};
 const showRec=()=>{const r=recs()[rkey()];$('#rc').textContent=r?PV.fmt(r):'—'};
 const rad=p=>Math.sqrt(p.area)*L.s*.62;
 const mrg=p=>Math.min(p.ext*L.s*.8,L.F.w/2,L.F.h/2);
 const thrJ=()=>clamp(.38*Math.sqrt(meanA)*L.s,15,30);
 const count=()=>{$('#cnt').textContent=P.filter(p=>p.g.P.length>1).length;$('#tot').textContent=P.length};
 /* --- geometry: every group of joined pieces has one frame — C is where the middle of the whole picture would be on the screen, th is its turn --- */
 const F0=()=>({x:L.cx,y:L.cy});
 const hA=p=>({x:p.hx,y:p.hy});
 function atT(C,th,m,ax,ay){const c=Math.cos(th),n=Math.sin(th),u=m*(ax-DC)*L.s,v=(ay-DC)*L.s;return{x:C.x+c*u-n*v,y:C.y+n*u+c*v}}
 const mir=g=>g.P.length===1&&!g.P[0].up?-1:1; // only a single piece can lie with its back up (it is seen mirrored)
 const at=(g,a)=>atT(g.C,g.th,mir(g),a.x,a.y);
 // turn the group to th and move it so that the picture point a lands on the screen point A
 function place(g,a,A,th){g.th=ang(th);const B=atT({x:0,y:0},g.th,mir(g),a.x,a.y);g.C={x:A.x-B.x,y:A.y-B.y}}
 const cen=g=>{let x=0,y=0;g.P.forEach(p=>{x+=p.hx;y+=p.hy});return{x:x/g.P.length,y:y/g.P.length}};
 const tr=p=>p.son?{C:solT.C,th:solT.th,m:1}:{C:p.g.C,th:p.g.th,m:p.up?1:-1};
 /* --- layout: the table on top (phone) or on the left (wide screen); the sand around it takes the pieces --- */
 function layout(){const w=Math.max(280,Math.floor(stg.clientWidth||340)),vh=window.innerHeight||800;
  const sw=2*RB,sh=2*RB,A=M.area*2.1,m=8,bm=4,gap=8,solve=(b,c)=>(-b+Math.sqrt(b*b+4*A*c))/(2*A);
  const Hp=Math.round(Math.max(440,Math.min(vh-96,w*2.05))),Wf=w-2*m;
  const sP=Math.min(solve(Wf*sh,Wf*(Hp-2*bm-gap-2*m)),(w-2*m-2*bm)/sw,1);
  const Hl=Math.round(Math.max(300,Math.min(vh-64,w*.92)));
  const sL=Math.min(solve(sw*(Hl-2*m),Math.max(1,(w-2*bm-gap-3*m)*(Hl-2*m))),(Hl-2*m-2*bm)/sh,1);
  const land=w>=520&&(sL>sP*1.04||vh<600),s=land?sL:sP,
   h=land?Hl:Math.min(Hp,Math.round(sh*sP+2*bm+gap+2*m+Math.max(190,A*sP*sP/Wf*1.5))),bw=sw*s+2*bm,bh=sh*s+2*bm;let B,F;
  if(land){B={x:m,y:Math.round((h-bh)/2),w:bw,h:bh};F={x:m+bw+gap,y:m,w:w-bw-gap-2*m,h:h-2*m}}
  else{B={x:Math.round((w-bw)/2),y:m,w:bw,h:bh};F={x:m,y:m+bh+gap,w:w-2*m,h:h-bh-gap-2*m}}
  const cx=B.x+B.w/2,cy=B.y+B.h/2;
  return{w,h,s,land,B,F,cx,cy,ox:cx-DC*s,oy:cy-DC*s}}
 function setup(){dpr=Math.min(2.5,window.devicePixelRatio||1);L=layout();W=L.w;H=L.h;
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.height=H+'px';
  const k=L.s*dpr>1.02?2:L.s*dpr>.62?1:.7;if(k!==artK){free(ART);free(BACK);ART=pirateArt(k);BACK=backArt(k);artK=k}
  P.forEach(renderPiece);buildBase();if(SIL){free(SIL.c);SIL=null}}
 function freePiece(p){free(p.cv);free(p.bk);free(p.sh);if(p.tc)Object.values(p.tc).forEach(free);p.cv=p.bk=p.sh=null;p.tc={}}
 // sprites of one piece: front (the picture), back (pale foam) and the shadow, all unturned; (ax,ay) is the anchor inside the sprite
 function renderPiece(p){freePiece(p);const s=L.s,r=s*dpr,pd=3,TX=(L.ox+p.bx0*s)*dpr,TY=(L.oy+p.by0*s)*dpr,fx=Math.floor(TX)-pd,fy=Math.floor(TY)-pd;
  const w=Math.ceil((p.bx1-p.bx0)*r+TX-fx)+pd,h=Math.ceil((p.by1-p.by0)*r+TY-fy)+pd,pp=polyPath(p.poly),ed=new Path2D(pp);
  ed.moveTo(DC+RO,DC);ed.arc(DC,DC,RO,0,TAU);
  const draw=(src,light,dark)=>{const c=mkc(w,h),x=c.getContext('2d');x.translate(TX-fx,TY-fy);x.scale(r,r);x.translate(-p.bx0,-p.by0);
   x.save();x.clip(pp);x.drawImage(src,0,0,DW,DW);x.globalCompositeOperation='source-atop';x.lineJoin='round';
   x.strokeStyle=light;x.lineWidth=3.4/s;x.stroke(ed);x.strokeStyle=dark;x.lineWidth=1.1/s;x.stroke(ed);x.restore();return c};
  p.cv=draw(ART,'rgba(232,244,178,.85)','rgba(28,48,20,.4)');p.bk=draw(BACK,'rgba(255,255,255,.4)','rgba(60,80,30,.45)');
  p.ax=(L.ox+p.hx*s)*dpr-fx;p.ay=(L.oy+p.hy*s)*dpr-fy;
  const sb=Math.ceil(6*dpr),sc=mkc(w+2*sb,h+2*sb),sx=sc.getContext('2d'),off=w+2*sb+40;
  sx.shadowColor='rgba(60,40,10,.55)';sx.shadowBlur=sb*.9;sx.shadowOffsetX=off;sx.drawImage(p.cv,sb-off,sb);p.sh=sc;p.sb=sb;p.tc={}}
 function tint(p,col){if(p.tc[col])return p.tc[col];const c=mkc(p.cv.width,p.cv.height),x=c.getContext('2d');x.drawImage(p.cv,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);return p.tc[col]=c}
 function buildBase(){free(BASE);BASE=mkc(cv.width,cv.height);const x=BASE.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);const r=xs(77);
  // sand: warm beige with grains and soft dents
  let g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#ead8b2');g.addColorStop(1,'#dcc596');x.fillStyle=g;x.fillRect(0,0,W,H);
  for(let i=0,n=Math.round(W*H/90);i<n;i++){const px=r()*W,py=r()*H,rx=5+r()*16,ry=3+r()*8,a=r()*Math.PI;x.fillStyle='rgba(150,115,70,.05)';x.beginPath();x.ellipse(px,py,rx,ry,a,0,TAU);x.fill();x.fillStyle='rgba(255,255,255,.07)';x.beginPath();x.ellipse(px+1.4,py-1.4,rx*.75,ry*.65,a,0,TAU);x.fill()}
  for(let i=0,n=Math.round(W*H/36);i<n;i++){const c=r();x.fillStyle=c<.4?'rgba(255,255,255,.35)':c<.8?'rgba(140,105,60,.2)':'rgba(70,55,35,.3)';const z=.7+r()*1.3;x.fillRect(r()*W,r()*H,z,z)}
  const s=L.s,cx=L.cx,cy=L.cy,tb=TB*s,Rr=RB*s;
  // the green metal table: a square top under the ring, its corners stick out
  x.save();x.shadowColor='rgba(70,45,10,.45)';x.shadowBlur=16*dpr;x.shadowOffsetY=6*dpr;x.fillStyle='#2f7d3a';x.fillRect(cx-tb,cy-tb,2*tb,2*tb);x.restore();
  g=x.createLinearGradient(cx-tb,cy-tb,cx+tb,cy+tb);g.addColorStop(0,'#4aa755');g.addColorStop(1,'#2f8240');x.fillStyle=g;x.fillRect(cx-tb,cy-tb,2*tb,2*tb);
  x.save();x.beginPath();x.rect(cx-tb,cy-tb,2*tb,2*tb);x.clip();const rr=xs(9);
  for(let i=0;i<60;i++){x.fillStyle=rr()<.5?'rgba(255,255,255,.06)':'rgba(10,40,10,.08)';x.beginPath();x.ellipse(cx-tb+rr()*2*tb,cy-tb+rr()*2*tb,(4+rr()*20)*s*2,(2+rr()*8)*s*2,rr()*Math.PI,0,TAU);x.fill()}
  x.strokeStyle='rgba(220,240,210,.18)';x.lineWidth=1;x.beginPath();for(let i=0;i<40;i++){const px=cx-tb+rr()*2*tb,py=cy-tb+rr()*2*tb,a=rr()*TAU,l=(6+rr()*30)*s;x.moveTo(px,py);x.lineTo(px+Math.cos(a)*l,py+Math.sin(a)*l)}x.stroke();
  // rusty specks and the folded edge of the sheet
  for(let i=0;i<70;i++){x.fillStyle=`rgba(${120+rr()*40|0},${70+rr()*30|0},30,${(.15+rr()*.25).toFixed(2)})`;x.fillRect(cx-tb+rr()*2*tb,cy-tb+rr()*2*tb,1+rr()*2.4,1+rr()*2.4)}
  x.lineWidth=Math.max(2,9*s);x.strokeStyle='rgba(20,60,25,.55)';x.strokeRect(cx-tb+x.lineWidth/2,cy-tb+x.lineWidth/2,2*tb-x.lineWidth,2*tb-x.lineWidth);
  x.lineWidth=1;x.strokeStyle='rgba(200,240,200,.25)';x.strokeRect(cx-tb+.5,cy-tb+.5,2*tb-1,2*tb-1);x.restore();
  // the thick foam ring with its soft shadow
  const ring=(a,b)=>{const q=new Path2D();q.arc(cx,cy,a,0,TAU);q.moveTo(cx+b,cy);q.arc(cx,cy,b,0,TAU,true);return q};
  x.save();x.shadowColor='rgba(30,40,10,.45)';x.shadowBlur=14*dpr;x.shadowOffsetY=6*dpr;x.fillStyle='#7cc965';x.fill(ring(Rr,RO*s),'evenodd');x.restore();
  g=x.createRadialGradient(cx-Rr*.3,cy-Rr*.35,Rr*.2,cx,cy,Rr);g.addColorStop(0,'#a8e68d');g.addColorStop(.75,'#8ad470');g.addColorStop(1,'#6fbd58');x.fillStyle=g;x.fill(ring(Rr,RO*s),'evenodd');
  x.save();x.clip(ring(Rr,RO*s),'evenodd');const fr=xs(13);for(let i=0;i<Math.round(Rr*Rr/6);i++){const a=fr()*TAU,d=(RO+fr()*(RB-RO))*s;x.fillStyle=fr()<.5?'rgba(255,255,255,.14)':'rgba(30,70,20,.1)';x.fillRect(cx+Math.cos(a)*d,cy+Math.sin(a)*d,1.1,1.1)}
  // a seam where the foam ring was glued (as on the photos)
  x.strokeStyle='rgba(40,90,30,.35)';x.lineWidth=Math.max(1,1.4*s);x.beginPath();for(const an of[1.05,2.9,4.6]){x.moveTo(cx+Math.cos(an)*RO*s,cy+Math.sin(an)*RO*s);x.lineTo(cx+Math.cos(an+.02)*Rr,cy+Math.sin(an+.02)*Rr)}x.stroke();x.restore();
  x.strokeStyle='rgba(40,90,30,.45)';x.lineWidth=Math.max(1,2*s);x.beginPath();x.arc(cx,cy,Rr-1,0,TAU);x.stroke();
  // the recess: a grey inner wall and the pale floor that shows between the pieces
  g=x.createRadialGradient(cx,cy,(RO-14)*s,cx,cy,(RO+9)*s);g.addColorStop(0,'#d4e2a0');g.addColorStop(.6,'#c3d18e');g.addColorStop(.62,'#9aa79a');g.addColorStop(1,'#6f7b6c');
  x.fillStyle=g;x.beginPath();x.arc(cx,cy,(RO+9)*s,0,TAU);x.fill();
  x.save();x.beginPath();x.arc(cx,cy,RO*s,0,TAU);x.clip();g=x.createRadialGradient(cx-RO*s*.3,cy-RO*s*.35,RO*s*.1,cx,cy,RO*s);g.addColorStop(0,'#e0ecb0');g.addColorStop(1,'#c9d993');x.fillStyle=g;x.fillRect(cx-RO*s,cy-RO*s,2*RO*s,2*RO*s);
  const fl=xs(5);for(let i=0;i<1400;i++){const a=fl()*TAU,d=Math.sqrt(fl())*RO*s;x.fillStyle=fl()<.5?'rgba(255,255,255,.2)':'rgba(70,90,30,.1)';x.fillRect(cx+Math.cos(a)*d,cy+Math.sin(a)*d,1.2,1.2)}
  x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=6*dpr;x.shadowOffsetY=2*dpr;x.lineWidth=10;x.strokeStyle='#000';x.beginPath();x.arc(cx,cy,RO*s+5,0,TAU);x.stroke();x.restore()}
 /* --- motion: a piece glides from where it is shown to where its group is, turning around the point q; flipping squashes it sideways --- */
 const ease=t=>1-Math.pow(1-t,3);
 function dpose(p,now){const T=tr(p);let C=T.C,th=T.th,m=T.m,fs=1,anim=false;const a=p.an;
  if(a){const t=(now-a.t0)/a.dur;if(t>=1)p.an=null;else{const k=ease(Math.max(0,t)),Q1=atT(C,th,m,a.q.x,a.q.y);th=a.th0+ang(th-a.th0)*k;
    const B=atT({x:0,y:0},th,m,a.q.x,a.q.y);C={x:a.Q0.x+(Q1.x-a.Q0.x)*k-B.x,y:a.Q0.y+(Q1.y-a.Q0.y)*k-B.y};anim=true}}
  const f=p.fl;if(f){const t=(now-f.t0)/FLIPMS;if(t>=1)p.fl=null;else{if(t<.5){C=f.C;th=f.th;m=f.m;fs=Math.cos(Math.PI*t)}else fs=-Math.cos(Math.PI*t);fs=Math.max(.03,fs);anim=true}}
  const A=atT(C,th,m,p.hx,p.hy);return{x:A.x,y:A.y,C,th,m,fs,anim}}
 function glide(ps,q,dur){const now=performance.now();ps.forEach(p=>{const o=dpose(p,now);p.an={Q0:atT(o.C,o.th,o.m,q.x,q.y),th0:o.th,q,t0:now,dur}})}
 const settleAll=()=>P.forEach(p=>{p.an=null;p.fl=null});
 /* --- drawing --- */
 const kick=()=>{if(!raf)raf=requestAnimationFrame(frame)};
 // a sprite with the anchor at (X,Y), turned th, mirrored if m<0, squashed sideways by fs (flip), grown by sc (lifted); quarter turns are kept pixel-sharp
 function spr(x,p,img,X,Y,th,m,fs,sc){
  if(fs===1&&sc===1){const q=Math.round(th/QT);if(Math.abs(th-q*QT)<1e-4){const i=((q%4)+4)%4,c=[1,0,-1,0][i],n=[0,1,0,-1][i],ux=-p.ax*m,uy=-p.ay,ox=c*ux-n*uy,oy=n*ux+c*uy;th=i*QT;X=(Math.round(X*dpr+ox)-ox)/dpr;Y=(Math.round(Y*dpr+oy)-oy)/dpr}}
  x.save();x.translate(X,Y);if(fs!==1)x.scale(fs,1);if(th)x.rotate(th);if(m<0||sc!==1)x.scale(m*sc,sc);x.drawImage(img,-p.ax/dpr,-p.ay/dpr,img.width/dpr,img.height/dpr);x.restore()}
 function shd(x,p,X,Y,th,m,fs,sc){const b=p.sb/dpr;x.save();x.translate(X,Y);if(fs!==1)x.scale(fs,1);if(th)x.rotate(th);if(m<0||sc!==1)x.scale(m*sc,sc);x.drawImage(p.sh,-p.ax/dpr-b,-p.ay/dpr-b,p.sh.width/dpr,p.sh.height/dpr);x.restore()}
 // what lies lowest: the parts against the wall, then the loose ones in the order they were touched; the one in the hand on top
 function order(){const o=G.slice().sort((a,b)=>(a.anch?0:1)-(b.anch?0:1)||a.z-b.z);if(drag&&drag.moved){const i=o.indexOf(drag.g);if(i>=0){o.splice(i,1);o.push(drag.g)}}return o}
 // the pale sample in the frame, turned like the biggest assembled part
 function drawSil(){const th=refT().th,D=Math.ceil(2*(RO+2)*L.s*dpr);
  if(!SIL||SIL.th!==th||SIL.D!==D||SIL.ak!==artK){if(SIL)free(SIL.c);const c=mkc(D,D),x=c.getContext('2d'),k=L.s*dpr;x.translate(D/2,D/2);x.rotate(th);x.scale(k,k);x.beginPath();x.arc(0,0,RO,0,TAU);x.clip();x.drawImage(ART,-DC,-DC,DW,DW);SIL={c,th,D,ak:artK}}
  ctx.save();ctx.globalAlpha=.26;ctx.drawImage(SIL.c,L.cx-D/2/dpr,L.cy-D/2/dpr,D/dpr,D/dpr);ctx.restore()}
 function frame(){raf=0;if(!cv.isConnected)return;const now=performance.now();let more=false;
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(BASE,0,0);ctx.setTransform(dpr,0,0,dpr,0,0);
  if(sil&&!done)drawSil();
  if(hint&&(now-hint.t0>4200||!G.includes(hint.g)||done||solMode))hint=null;
  const pulse=hint?.5+.5*Math.sin((now-hint.t0)/170):0;
  if(hint){ctx.globalAlpha=.22+.45*pulse;hint.g.P.forEach(p=>{const A=atT(hint.T.C,hint.T.th,1,p.hx,p.hy);spr(ctx,p,tint(p,'#ffd24a'),A.x,A.y,hint.T.th,1,1,1)});ctx.globalAlpha=1;more=true}
  order().forEach(g=>{const lift=!!(drag&&drag.g===g&&drag.moved),sc=lift?(g.P.length>1?1.025:1.05):1,pv=lift?drag.pt:null,ps=[];
   g.P.forEach(p=>{if(p.son)return;const o=dpose(p,now);if(o.anim)more=true;if(lift){o.x=pv.x+(o.x-pv.x)*sc;o.y=pv.y+(o.y-pv.y)*sc}ps.push([p,o])});if(!ps.length)return;
   const hl=hint&&hint.g===g?'#ffd24a':g===sel&&!solMode&&!done?'#ffffff':null;
   if(hl){const w=hl==='#ffffff'?1.7:2+1.4*pulse;ctx.globalAlpha=hl==='#ffffff'?.9:.6+.4*pulse;for(const[dx,dy]of[[-w,0],[w,0],[0,-w],[0,w]])ps.forEach(([p,o])=>spr(ctx,p,tint(p,hl),o.x+dx,o.y+dy,o.th,o.m,o.fs,sc));ctx.globalAlpha=1}
   ps.forEach(([p,o])=>{if(g.anch&&!o.anim)return;const off=lift||o.anim?9:2.5;shd(ctx,p,o.x+off*.6,o.y+off,o.th,o.m,o.fs,sc)});
   ps.forEach(([p,o])=>spr(ctx,p,o.m>0?p.cv:p.bk,o.x,o.y,o.th,o.m,o.fs,sc))});
  if(solMode)solList.forEach(p=>{if(!p.son)return;const o=dpose(p,now);if(o.anim){more=true;shd(ctx,p,o.x+5,o.y+8,o.th,o.m,o.fs,1)}spr(ctx,p,p.cv,o.x,o.y,o.th,1,o.fs,1)});
  flash=flash.filter(f=>{const a=1-(now-f.t0)/450;if(a<=0)return false;const o=dpose(f.p,now);ctx.globalAlpha=Math.min(1,a)*.6;spr(ctx,f.p,tint(f.p,'#ffffff'),o.x,o.y,o.th,o.m,o.fs,1);ctx.globalAlpha=1;more=true;return true});
  if(shineT){const t=(now-shineT)/1400;if(t<1){ctx.save();ctx.translate(L.ox,L.oy);ctx.scale(L.s,L.s);ctx.clip(DISC);const bx=-300+t*1300,g=ctx.createLinearGradient(bx,0,bx+300,140);
    g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,DW,DW);ctx.restore();more=true}else shineT=0}
  if(more)kick()}
 /* --- pieces on the sand --- */
 function scatter(gs){const F=L.F,put=[];
  const it=PV.shuffle(gs.slice()).map(g=>{const p=g.P[0];g.z=++zc;return{g,p,r:rad(p),e:mrg(p),cx:0,cy:0}}),cl=q=>{q.cx=clamp(q.cx,F.x+q.e,F.x+Math.max(q.e,F.w-q.e));q.cy=clamp(q.cy,F.y+q.e,F.y+Math.max(q.e,F.h-q.e))};
  it.forEach(q=>{let best=null,bs=-1;for(let t=0;t<40;t++){const cx=F.x+q.e+Math.random()*Math.max(0,F.w-2*q.e),cy=F.y+q.e+Math.random()*Math.max(0,F.h-2*q.e);let sc=1e9;
   put.forEach(o=>{sc=Math.min(sc,Math.hypot(o.cx-cx,o.cy-cy)/(o.r+q.r))});if(sc>bs){bs=sc;best=[cx,cy]}if(sc>1.1)break}q.cx=best[0];q.cy=best[1];put.push(q)});
  for(let k=0;k<80;k++){let mv=false;for(let a=0;a<it.length;a++)for(let b=a+1;b<it.length;b++){const A=it[a],B=it[b];let dx=B.cx-A.cx,dy=B.cy-A.cy;const d=Math.hypot(dx,dy)||.01,need=(A.r+B.r)*.96;
    if(d<need){const f=(need-d)/2;dx/=d;dy/=d;if(d<.02){dx=Math.random()-.5;dy=Math.random()-.5}A.cx-=dx*f;A.cy-=dy*f;B.cx+=dx*f;B.cy+=dy*f;mv=true}}
   it.forEach(cl);if(!mv)break}
  it.forEach(q=>place(q.g,hA(q.p),{x:q.cx,y:q.cy},q.g.th))}
 /* --- how the parts fit: to each other, and to the round wall of the frame --- */
 // the biggest part against the wall (or else the biggest assembled part): the picture is turned like it
 function refT(){let best=null,bs=-1;G.forEach(g=>{if(!g.anch&&g.P.length<2)return;const sc=(g.anch?1e6:0)+g.P.length;if(sc>bs){bs=sc;best=g}});
  return best?{g:best,C:best.anch?F0():{x:best.C.x,y:best.C.y},th:best.th}:{g:null,C:F0(),th:0}}
 // a neighbour in another part whose common edge is right here, turned (almost) the same way
 function joinFit(g){if(mir(g)<0)return null;let best=null,bd=thrJ();
  g.P.forEach(p=>p.nb.forEach(j=>{const h=P[j].g;if(h===g||mir(h)<0||Math.abs(ang(h.th-g.th))>TOLA)return;
   const c=p.ct[j],a=at(g,c),b=at(h,c),d=Math.hypot(a.x-b.x,a.y-b.y);if(d<=bd){bd=d;best={h,d}}}));
  return best}
 // the middle of the curved pieces of a part, in the picture
 const outerMid=g=>{const o=g.P.filter(p=>p.outer);if(!o.length)return null;let x=0,y=0;o.forEach(p=>{x+=p.hx;y+=p.hy});return{x:x/o.length,y:y/o.length}};
 // the curved edge lies against the round wall: anywhere around the circle, as long as it faces the wall
 function wallFit(g){if(mir(g)<0)return null;const c=outerMid(g);if(!c)return null;const f=F0(),t=thrJ(),ra=Math.hypot(c.x-DC,c.y-DC);
  if(ra<.25*RO)return Math.hypot(g.C.x-f.x,g.C.y-f.y)<=t?{C:f,th:g.th}:null;
  const A=at(g,c);if(Math.abs(Math.hypot(A.x-f.x,A.y-f.y)-ra*L.s)>t)return null;
  const d=ang(Math.atan2(A.y-f.y,A.x-f.x)-Math.atan2(c.y-DC,c.x-DC)-g.th);return Math.abs(d)<=TOLA?{C:f,th:ang(g.th+d)}:null}
 // why a dropped piece did not click: it lies right but is turned or with its back up
 function nearMiss(g){const m=mir(g),t=thrJ()*1.3;
  for(const p of g.P)for(const j of p.nb){const h=P[j].g;if(h===g||mir(h)<0)continue;const a=at(g,hA(p)),b=at(h,hA(p));
   if(Math.hypot(a.x-b.x,a.y-b.y)<=t&&(m<0||Math.abs(ang(h.th-g.th))>TOLA))return m<0?'back':'turned'}
  const c=outerMid(g);if(!c||g.anch)return null;const ra=Math.hypot(c.x-DC,c.y-DC);if(ra<.25*RO)return null;const A=at(g,c),f=F0();
  return Math.abs(Math.hypot(A.x-f.x,A.y-f.y)-ra*L.s)<=thrJ()?(m<0?'back':'wall'):null}
 // two parts become one: the one that is less settled (not at the wall, smaller, or the one just dropped) moves onto the other
 function merge(a,b){const fa=(a.anch?1e6:0)+a.P.length,fb=(b.anch?1e6:0)+b.P.length,keep=fb>=fa?b:a,oth=keep===a?b:a,now=performance.now();
  glide(oth.P,cen(oth),160);oth.P.forEach(p=>{p.g=keep;keep.P.push(p);flash.push({p,t0:now})});
  G=G.filter(x=>x!==oth);keep.z=Math.max(keep.z,oth.z);if(sel===oth)sel=keep;if(hint&&(hint.g===oth||hint.g===keep))hint=null;return keep}
 function afterMove(g,how){if(done||solMode)return'free';let res='free';
  for(let it=0;it<200;it++){const j=joinFit(g);if(j){g=merge(g,j.h);res='join';continue}
   if(!g.anch){const w=wallFit(g);if(w){glide(g.P,cen(g),170);g.C=w.C;g.th=w.th;g.anch=true;if(res==='free')res='wall';continue}}break}
  if(res!=='free'){play('click');setSel(null)}else if(how==='drop')play('thud');
  if(res==='join')msg(`Щрак! Частите пасват една към друга${g.P.length>2?` — вече са ${g.P.length} заедно`:''}.`,'ok');
  else if(res==='wall')msg(g.P.length>1?'Групата застана до стената на рамката.':'Частта застана до стената на рамката.','ok');
  else if(how==='drop'){const nm=nearMiss(g);msg(nm==='back'?'Тази част е с гърба нагоре — докосни я, за да я обърнеш.':nm==='turned'?'Почти — частта е до съседката си, но е завъртена накриво. Докосни я, за да я завъртиш.':nm==='wall'?'Частта е до стената, но извитият ѝ ръб не гледа към стената — докосни я, за да я завъртиш.':'')}
  count();check();kick();return done?'done':res}
 /* --- turning and flipping --- */
 function setSel(g){sel=g&&G.includes(g)?g:null;const ok=!!sel&&!solMode&&!done;$('#rl').disabled=$('#rr').disabled=!ok;$('#fl').disabled=!(ok&&sel.P.length===1);
  $('#tl').textContent=!sel?'Докосни част, за да я избереш.':sel.P.length>1?`Избрани са ${sel.P.length} свързани части${sel.anch?' до стената':''}.`:!sel.P[0].up?'Избраната част е с гърба нагоре.':sel.anch?'Избраната част е до стената на рамката.':'Избрана е една част.'}
 // a quarter turn: a part at the wall turns around the middle of the frame (it slides along the wall), a loose one around its own middle
 function turn(g,d){if(!g||!G.includes(g)||solMode||done)return;const c=g.anch?{x:DC,y:DC}:cen(g),A=at(g,c);glide(g.P,c,150);place(g,c,A,g.th+d*QT);play('turn');setSel(g);afterMove(g,'turn')}
 function flipP(p,quiet){const g=p.g;if(!g||g.P.length!==1||solMode||done)return;p.an=null;const A=at(g,hA(p));p.fl={t0:performance.now(),C:{x:g.C.x,y:g.C.y},th:g.th,m:mir(g)};
  p.up=!p.up;g.anch=false;place(g,hA(p),A,-g.th);if(!quiet)play('flip');setSel(g);kick();if(p.up&&!quiet)afterMove(g,'flip')}
 function tap(g,p){if(g.P.length===1&&!p.up){flipP(p);return}
  if(g.anch){msg(g.P.length>1?'Тези части са до стената на рамката. Плъзни ги, ако искаш да ги преместиш.':'Частта е до стената на рамката. Плъзни я, ако искаш да я преместиш.');return}
  turn(g,1)}
 /* --- game --- */
 function newGame(){if(solMode)solEnd(true);drag=null;cv.classList.remove('gr');P.forEach(freePiece);
  P=getCut(lv).map(q=>Object.assign({},q,{g:null,an:null,fl:null,son:false,up:true,tc:{}}));
  meanA=P.reduce((s,p)=>s+p.area,0)/P.length;zc=0;
  G=P.map(p=>{if(fd)p.up=Math.random()<.25;const g={P:[p],C:{x:0,y:0},th:rt?ang(Math.floor(Math.random()*4)*QT):0,anch:false,z:0};p.g=g;return g});
  done=false;hints=0;helped=sil;hint=null;shineT=0;flash=[];solT=null;$('#hc').textContent=0;
  setup();scatter(G);count();showRec();tm.reset();setSel(null);
  view.querySelectorAll('#nb .btn').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.l===lv));
  msg(`${P.length} части лежат на пясъка${rt?', завъртени':''}${fd?', някои с гърба нагоре':''}. Пускай ги свободно в рамката — съседните прищракват една към друга, а тези с извит ръб застават до стената, където и да е по кръга.`);kick()}
 function check(){if(done||solMode||G.length!==1)return;const g=G[0];done=true;hint=null;if(!g.anch){glide(g.P,cen(g),450);g.C=F0();g.anch=true}
  const t=tm.stop();PV.markDone(meta.id);setSel(null);
  const R=recs(),k=rkey(),old=R[k],nr=!helped&&(!old||t<old);if(nr){R[k]=t;PV.store.set('rdRec3',R)}showRec();
  shineT=performance.now();play('win');msg('Кръгът е затворен — ПОБЕДА!','ok');kick();
  setTimeout(()=>{if(cv.isConnected&&done)PV.win(`${P.length} части за ${PV.fmt(t)}${hints?`, подсказки: ${hints}`:''}.${helped?' С помощ — без рекорд.':nr?' Нов рекорд!':''}`,newGame)},1500)}
 /* --- pointer --- */
 function loc(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
 // screen point → picture point of this piece (undo its turn, then its flip)
 function hit(p,X,Y){const T=tr(p),A=atT(T.C,T.th,T.m,p.hx,p.hy),c=Math.cos(T.th),n=Math.sin(T.th),dx=(X-A.x)/L.s,dy=(Y-A.y)/L.s;let u=c*dx+n*dy;const v=-n*dx+c*dy;if(T.m<0)u=-u;
  const ix=p.hx+u,iy=p.hy+v;if(ix<p.bx0||iy<p.by0||ix>=p.bx1||iy>=p.by1)return false;return M.al[(iy|0)*DW+(ix|0)]>60&&pip(p.poly,ix,iy)}
 function pick(X,Y){const o=order();for(let k=o.length-1;k>=0;k--){for(const p of o[k].P)if(hit(p,X,Y))return p}
  let best=null,bd=22;o.forEach(g=>{if(g.anch)return;g.P.forEach(p=>{const A=at(g,hA(p)),d=Math.hypot(A.x-X,A.y-Y);if(d<bd){bd=d;best=p}})});return best}
 cv.addEventListener('pointerdown',e=>{if(solMode||done||drag)return;const[X,Y]=loc(e),p=pick(X,Y);if(!p)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}
  const g=p.g;drag={g,p,id:e.pointerId,X0:X,Y0:Y,C0:{x:g.C.x,y:g.C.y},an0:g.anch,moved:false,tol:e.pointerType==='touch'?9:4,pt:{x:X,y:Y}};setSel(g);cv.classList.add('gr');play('pick');kick()});
 cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const[X,Y]=loc(e),d=drag,g=d.g;if(!d.moved&&Math.hypot(X-d.X0,Y-d.Y0)<d.tol)return;
  if(!d.moved){d.moved=true;g.anch=false;g.z=++zc;g.P.forEach(p=>{p.an=null})}
  // the middle of the part stays on the canvas
  const c=cen(g),A0=atT(d.C0,g.th,mir(g),c.x,c.y),dx=clamp(A0.x+X-d.X0,4,W-4)-A0.x,dy=clamp(A0.y+Y-d.Y0,4,H-4)-A0.y;
  g.C={x:d.C0.x+dx,y:d.C0.y+dy};d.pt={x:X,y:Y};kick()});
 const up=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag,g=d.g;drag=null;cv.classList.remove('gr');
  if(e.type==='pointercancel'){if(d.moved){glide(g.P,cen(g),200);g.C=d.C0;g.anch=d.an0}kick();return}
  if(!d.moved)tap(g,d.p);else afterMove(g,'drop');kick()};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 const act=f=>{if(solMode||done||!sel||!G.includes(sel))return;f(sel)};
 $('#rl').onclick=()=>act(g=>turn(g,-1));$('#rr').onclick=()=>act(g=>turn(g,1));$('#fl').onclick=()=>act(g=>{if(g.P.length===1)flipP(g.P[0])});
 const onKey=e=>{if(!cv.isConnected){document.removeEventListener('keydown',onKey);return}if(e.ctrlKey||e.metaKey||e.altKey)return;const tg=e.target&&e.target.tagName;if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT')return;
  const k=(e.key||'').toLowerCase();if(k==='r'||k==='к')act(g=>turn(g,1));else if(k==='e'||k==='е')act(g=>turn(g,-1));else if(k==='f'||k==='ф')act(g=>{if(g.P.length===1)flipP(g.P[0])});else return;e.preventDefault()};
 document.addEventListener('keydown',onKey);
 /* --- help --- */
 $('#hn').onclick=()=>{if(solMode||done)return;settleAll();const T=refT(),R=T.g,c0=G.filter(g=>g!==R);if(!c0.length)return;
  let h=sel&&sel!==R&&G.includes(sel)?sel:null;
  if(!h){let c=R?c0.filter(g=>g.P.some(p=>p.nb.some(j=>P[j].g===R))):[];if(!c.length)c=c0.filter(g=>g.P.some(p=>p.outer));if(!c.length)c=c0;
   const one=c.filter(g=>g.P.length===1);if(one.length)c=one;h=c[Math.floor(Math.random()*c.length)]}
  if(h.P.length===1&&!h.P[0].up)flipP(h.P[0],true);
  const q=cen(h),A=at(h,q);glide(h.P,q,240);place(h,q,A,T.th);h.anch=false;h.z=++zc;
  hints++;helped=true;$('#hc').textContent=hints;setSel(h);hint={g:h,T:{C:{x:T.C.x,y:T.C.y},th:T.th},t0:performance.now()};
  msg(h.P.length>1?'Светещите части са завъртени правилно — плъзни ги на светещото място.':'Светещата част е завъртена правилно — плъзни я на светещото място.','ok');kick()};
 function solShow(){$('#sbl').textContent=solK?`Част ${solK} от ${solList.length}`:`Решение: остават ${solList.length} части — първо ръбът, после средата`;
  $('#sp').disabled=!solK;$('#sn').disabled=$('#sa').disabled=solK>=solList.length;
  solList.forEach((p,k)=>{const on=k<solK;if(on!==p.son){glide([p],hA(p),260);p.son=on}});kick()}
 function solStart(){if(solMode||done)return;settleAll();const T=refT(),R=T.g&&T.g.anch?T.g:null,left=P.filter(p=>p.g!==R);if(!left.length)return;
  solT={C:F0(),th:T.th};solMode=true;helped=true;hint=null;setSel(null);
  // like a person would: the curved edge pieces clockwise from the top, then the middle row by row — turned like what is already assembled
  const rowH=Math.sqrt(meanA)*L.s,sa=p=>((p.ang+solT.th)%TAU+TAU)%TAU,scr=p=>atT(solT.C,solT.th,1,p.hx,p.hy);
  solList=left.slice().sort((a,b)=>{if(a.outer!==b.outer)return a.outer?-1:1;if(a.outer)return sa(a)-sa(b);const A=scr(a),B=scr(b);return(Math.round(A.y/rowH)-Math.round(B.y/rowH))||(A.x-B.x)});solK=0;
  $('#sb').classList.add('on');$('#mb').hidden=true;$('#tb').hidden=true;msg('Натискай „Следваща част“ — частите отиват на местата си една по една, завъртяно като сглобеното досега.');solShow()}
 function solEnd(quiet){if(!solMode)return;solMode=false;P.forEach(p=>{if(p.son){if(!quiet)glide([p],hA(p),260);p.son=false}});
  $('#sb').classList.remove('on');$('#mb').hidden=false;$('#tb').hidden=false;setSel(null);if(!quiet)msg('Частите са там, където ги остави.');kick()}
 $('#so').onclick=solStart;$('#sx').onclick=()=>solEnd(false);
 $('#sn').onclick=()=>{if(solK<solList.length){solK++;solShow()}};$('#sp').onclick=()=>{if(solK>0){solK--;solShow()}};$('#sa').onclick=()=>{solK=solList.length;solShow()};
 $('#nw').onclick=newGame;
 $('#nb').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;lv=+b.dataset.l;PV.store.set('rdLv2',lv);newGame()};
 $('#fd').checked=fd;$('#fd').onchange=()=>{fd=$('#fd').checked;PV.store.set('rdFd2',fd);newGame()};
 $('#rt').checked=rt;$('#rt').onchange=()=>{rt=$('#rt').checked;PV.store.set('rdRt2',rt);newGame()};
 $('#sl').checked=sil;$('#sl').onchange=()=>{sil=$('#sl').checked;PV.store.set('rdSil2',sil);if(sil&&!done)helped=true;kick();
  msg(sil?'Бледият образец е включен — тази игра вече е с помощ и няма да се запише като рекорд.':'Образецът е скрит.')};
 $('#sd').checked=snd;$('#sd').onchange=()=>{snd=$('#sd').checked;PV.store.set('rdSnd2',snd)};
 /* --- resize: only when the width changes (the phone's address bar must not reshuffle anything); every part keeps its place --- */
 let rzT=0;const relayout=()=>{if(!cv.isConnected)return;const w=Math.floor(stg.clientWidth||340);if(w===W&&Math.min(2.5,window.devicePixelRatio||1)===dpr)return;
  if(solMode)solEnd(true);if(drag){drag.g.C=drag.C0;drag.g.anch=drag.an0;drag=null;cv.classList.remove('gr')}settleAll();
  const o=L,was=L.land,info=G.map(g=>{const c=cen(g),A=at(g,c);return{g,c,A,inB:Math.hypot(A.x-o.cx,A.y-o.cy)<RB*o.s}});
  setup();const k=L.s/o.s,loose=[];
  info.forEach(({g,c,A,inB})=>{if(g.anch){g.C=F0();return}
   if(inB)place(g,c,{x:L.cx+(A.x-o.cx)*k,y:L.cy+(A.y-o.cy)*k},g.th);
   else{place(g,c,{x:L.F.x+clamp((A.x-o.F.x)/o.F.w,0,1)*L.F.w,y:L.F.y+clamp((A.y-o.F.y)/o.F.h,0,1)*L.F.h},g.th);if(g.P.length===1)loose.push(g)}});
  if(L.land!==was&&loose.length)scatter(loose);kick()};
 const onRz=()=>{if(!cv.isConnected){window.removeEventListener('resize',onRz);return}clearTimeout(rzT);rzT=setTimeout(relayout,120)};
 window.addEventListener('resize',onRz);
 if(window.ResizeObserver){const ro=new ResizeObserver(()=>{if(!cv.isConnected){ro.disconnect();return}onRz()});ro.observe(stg)}
 newGame();
 view.__rd={M,get P(){return P},get G(){return G},get L(){return L},get done(){return done},get solMode(){return solMode},get helped(){return helped},get sel(){return sel},get dpr(){return dpr},get lv(){return lv},get hint(){return hint},
  refT,thrJ,at,cen,hit,pick,newGame,settleAll,
  tpose:(p,T)=>atT(T.C,T.th,1,p.hx,p.hy),
  lpose:p=>{const T=tr(p);return Object.assign(atT(T.C,T.th,T.m,p.hx,p.hy),{th:T.th,m:T.m})},
  flip:i=>flipP(P[i]),turn:(i,d)=>turn(P[i].g,d),
  dropAt(i,x,y,th){const p=P[i],g=p.g;place(g,hA(p),{x,y},th==null?g.th:th);g.anch=false;g.z=++zc;return afterMove(g,'drop')}};
}
window.PVREG('round',mount);
})();
