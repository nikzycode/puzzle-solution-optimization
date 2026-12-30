(()=>{'use strict';
const PV=window.PV;
/* ===== Art: sea animals on a white ring around a hole — my own drawings (700×700 units, transparent outside the ring) ===== */
const DW=700,DC=350,RO=340,RI=76,TAU=Math.PI*2,RB=374;
const C={red:'#d62839',red2:'#ee5a2f',blue:'#2f74d8',navy:'#26408f',lblue:'#5cb2ea',green:'#2f8b59',green2:'#53a874',dgreen:'#2b6a4b',orange:'#f38b1f',pink:'#f39c9c',gray:'#7e8c9a',bub:'#a5d0ee',bg:'#fbfaf6'};
function bez(p0,p1,p2,p3,n){const o=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;o.push([u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]])}return o}
// continue a polyline with a spiral curl (dir ±1 picks the side)
function curl(pts,r,turns,dir){const n=pts.length,a=pts[n-2],b=pts[n-1],ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
 const cx=b[0]+Math.cos(ang+dir*Math.PI/2)*r,cy=b[1]+Math.sin(ang+dir*Math.PI/2)*r,a0=Math.atan2(b[1]-cy,b[0]-cx),m=Math.round(turns*28);
 for(let i=1;i<=m;i++){const t=i/m,aa=a0+dir*t*turns*TAU,rr=r*(1-t*.72);pts.push([cx+Math.cos(aa)*rr,cy+Math.sin(aa)*rr])}return pts}
// filled tapered stroke along a polyline; w = width at start / end or a function of t
function tube(x,pts,w0,w1){const n=pts.length;if(n<2)return;const W=typeof w0==='function'?w0:t=>w0+(w1-w0)*t,L=[],R=[];
 for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const w=W(i/(n-1))/2;
  L.push([pts[i][0]-dy*w,pts[i][1]+dx*w]);R.push([pts[i][0]+dy*w,pts[i][1]-dx*w])}
 x.beginPath();x.moveTo(L[0][0],L[0][1]);for(let i=1;i<n;i++)x.lineTo(L[i][0],L[i][1]);for(let i=n-1;i>=0;i--)x.lineTo(R[i][0],R[i][1]);x.closePath();x.fill();
 const e0=W(0)/2,e1=W(1)/2;x.beginPath();x.arc(pts[0][0],pts[0][1],e0,0,TAU);x.fill();x.beginPath();x.arc(pts[n-1][0],pts[n-1][1],e1,0,TAU);x.fill()}
const eye=(x,cx,cy,r,pupil,dx)=>{x.fillStyle='#fff';x.beginPath();x.arc(cx,cy,r,0,TAU);x.fill();x.fillStyle=pupil||'#14203a';x.beginPath();x.arc(cx+(dx||0),cy,r*.52,0,TAU);x.fill()};
/* ---------- creatures (local units, roughly ±60) ---------- */
function whale(x){const body=new Path2D();
 body.moveTo(-58,6);body.bezierCurveTo(-60,-14,-40,-26,-12,-25);body.bezierCurveTo(14,-24,34,-14,46,-4);
 body.bezierCurveTo(52,-10,58,-20,68,-24);body.bezierCurveTo(64,-12,62,-5,64,1);body.bezierCurveTo(66,8,68,16,70,22);
 body.bezierCurveTo(58,16,52,9,46,5);body.bezierCurveTo(32,15,8,21,-16,21);body.bezierCurveTo(-38,21,-56,18,-58,6);body.closePath();
 x.fillStyle=C.navy;x.fill(body);
 x.save();x.clip(body);x.fillStyle='#6a8fdc';x.beginPath();x.ellipse(-22,25,42,13,0,0,TAU);x.fill();
 x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=1.5;for(let i=0;i<4;i++){x.beginPath();x.moveTo(-54+i*3,12+i*2.4);x.quadraticCurveTo(-28,19+i*1.4,-2-i*3,16+i*1.6);x.stroke()}x.restore();
 x.fillStyle=C.navy;x.beginPath();x.moveTo(-20,14);x.quadraticCurveTo(-10,30,6,35);x.quadraticCurveTo(-1,23,-7,13);x.closePath();x.fill();
 eye(x,-38,-3,3.8,'#0d1a3a',.6);
 x.strokeStyle='#4f8fe0';x.lineWidth=2.6;x.lineCap='round';[[-32,-27,-40,-42],[-29,-28,-29,-46],[-26,-27,-18,-42]].forEach(([a,b,c,d])=>{x.beginPath();x.moveTo(a,b);x.quadraticCurveTo((a+c)/2+(c-a)*.5,(b+d)/2,c,d);x.stroke()});
 x.fillStyle='#4f8fe0';[[-42,-45,2.6],[-29,-50,2.8],[-15,-45,2.6]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,TAU);x.fill()})}
function octopus(x){x.fillStyle=C.red;
 const T=[[-78,58,1],[-55,62,-1],[-30,64,1],[-9,62,-1],[9,62,1],[30,64,-1],[55,62,1],[78,58,-1]];
 T.forEach(([ad,len,cd],k)=>{const a=ad*Math.PI/180,dx=Math.sin(a),dy=Math.cos(a),bx=(k-3.5)*5.2;
  const p0=[bx,6],p1=[bx+dx*len*.3,6+dy*len*.42],p2=[bx+dx*len*.72-dy*cd*10,6+dy*len*.72+dx*cd*6],p3=[bx+dx*len,6+dy*len*.86];
  tube(x,curl(bez(p0,p1,p2,p3,22),6.5,1.15,cd),12.5,2.4)});
 x.beginPath();x.moveTo(-27,10);x.bezierCurveTo(-36,-16,-28,-54,0,-55);x.bezierCurveTo(28,-54,36,-16,27,10);x.bezierCurveTo(14,19,-14,19,-27,10);x.closePath();x.fill();
 for(const s of[-1,1])eye(x,s*11,-5,6.2,'#3a0a10',s*1.3);
 x.fillStyle='rgba(255,255,255,.32)';[[-13,-33,4.2],[5,-40,3.2],[15,-27,3.6],[-2,-25,2.4],[-19,-19,2.2]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,TAU);x.fill()});
 x.strokeStyle='#8f1222';x.lineWidth=2;x.lineCap='round';x.beginPath();x.moveTo(-5,8);x.quadraticCurveTo(0,12,5,8);x.stroke()}
function seaweed(x){x.fillStyle=C.dgreen;
 [[-15,0,1,100],[0,1.7,-1,112],[15,.8,1,94]].forEach(([bx,ph,s,h])=>{const P=t=>[bx+Math.sin(t*7.5+ph)*6*s,52-t*h],pts=[];for(let i=0;i<=26;i++)pts.push(P(i/26));tube(x,pts,7.5,3);
  for(let i=3;i<24;i+=3){const[px,py]=P(i/26),side=(i/3)%2?1:-1;x.beginPath();x.ellipse(px+side*7,py+2,8,3.2,side*.65,0,TAU);x.fill()}})}
function seahorse(x){x.fillStyle=C.orange;
 const sp=[[10,-32],[0,-20],[2,-6],[8,8],[8,22],[0,32],[-8,38]],pts=[];for(let i=0;i<sp.length-1;i++){const a=sp[Math.max(0,i-1)],b=sp[i],c=sp[i+1],d=sp[Math.min(sp.length-1,i+2)];
  const seg=bez(b,[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6],[c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6],c,8);if(i)seg.shift();pts.push(...seg)}
 const wf=t=>t<.15?16+t*20:t<.55?19+Math.sin((t-.15)/.4*Math.PI)*7:Math.max(5,19-(t-.55)*30);
 tube(x,pts,wf);
 const tail=[[-8,38],[-11,44],[-8,51],[-1,53]];tube(x,curl(bez(...tail,10),6,1.1,-1),7,2.4);
 x.beginPath();x.ellipse(10,-36,11,9,.2,0,TAU);x.fill();
 tube(x,[[14,-38],[24,-36],[33,-34]],6.5,5.5);
 x.beginPath();x.moveTo(2,-43);x.lineTo(4,-52);x.lineTo(8,-45);x.lineTo(11,-53);x.lineTo(14,-44);x.closePath();x.fill();
 x.fillStyle='#ffb35c';x.beginPath();x.moveTo(-4,0);x.quadraticCurveTo(-18,6,-14,20);x.quadraticCurveTo(-6,14,-2,16);x.closePath();x.fill();
 x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=1.4;for(let i=0;i<6;i++){const t=.22+i*.07,k=Math.floor(t*(pts.length-1)),p=pts[k],q=pts[Math.min(pts.length-1,k+1)],a=Math.atan2(q[1]-p[1],q[0]-p[0])+Math.PI/2,w=wf(t)/2-1;
  x.beginPath();x.moveTo(p[0]-Math.cos(a)*w*.2,p[1]-Math.sin(a)*w*.2);x.lineTo(p[0]+Math.cos(a)*w,p[1]+Math.sin(a)*w);x.stroke()}
 eye(x,11,-38,3.4,'#3a1a05',.6)}
function puffer(x){x.fillStyle=C.pink;x.beginPath();for(let i=0;i<20;i++){const a=i/20*TAU;x.moveTo(Math.cos(a-.1)*24,Math.sin(a-.1)*24);x.lineTo(Math.cos(a)*34,Math.sin(a)*34);x.lineTo(Math.cos(a+.1)*24,Math.sin(a+.1)*24)}x.fill();
 x.beginPath();x.moveTo(24,0);x.lineTo(44,-13);x.quadraticCurveTo(39,0,44,13);x.closePath();x.fill();
 x.beginPath();x.arc(0,0,27,0,TAU);x.fill();
 x.save();x.beginPath();x.arc(0,0,27,0,TAU);x.clip();x.fillStyle='#fcd6d2';x.beginPath();x.ellipse(-3,18,26,12,0,0,TAU);x.fill();
 x.fillStyle='rgba(200,80,90,.35)';[[-4,-14],[8,-8],[12,-18],[-14,-20],[2,-22]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,2.2,0,TAU);x.fill()});x.restore();
 eye(x,-12,-5,6.5,'#3a1418',-1.2);
 x.strokeStyle='#b8505a';x.lineWidth=2.2;x.lineCap='round';x.beginPath();x.arc(-24,5,4,-.9,.9);x.stroke();
 x.fillStyle='#e98585';x.beginPath();x.ellipse(5,5,9,4,.55,0,TAU);x.fill()}
function shark(x){const body=new Path2D();
 body.moveTo(62,4);body.bezierCurveTo(54,-9,32,-15,8,-15);body.bezierCurveTo(-16,-15,-34,-8,-48,-2);body.lineTo(-48,4);body.bezierCurveTo(-30,12,-6,16,14,15);body.bezierCurveTo(36,14,54,12,62,4);body.closePath();
 x.fillStyle=C.gray;x.fill(body);
 x.beginPath();x.moveTo(2,-14);x.quadraticCurveTo(-4,-30,-10,-39);x.quadraticCurveTo(6,-29,20,-15);x.closePath();x.fill();
 x.beginPath();x.moveTo(-44,-1);x.quadraticCurveTo(-56,-16,-66,-29);x.quadraticCurveTo(-60,-7,-62,2);x.quadraticCurveTo(-58,12,-64,21);x.quadraticCurveTo(-54,12,-44,4);x.closePath();x.fill();
 x.beginPath();x.moveTo(22,12);x.quadraticCurveTo(12,27,3,33);x.quadraticCurveTo(18,27,32,13);x.closePath();x.fill();
 x.beginPath();x.moveTo(-30,8);x.quadraticCurveTo(-34,15,-38,18);x.quadraticCurveTo(-30,15,-24,10);x.closePath();x.fill();
 x.save();x.clip(body);x.fillStyle='#dde3e9';x.beginPath();x.ellipse(16,17,46,9,-.03,0,TAU);x.fill();x.restore();
 x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=1.6;x.lineCap='round';for(let i=0;i<3;i++){x.beginPath();x.moveTo(31-i*5,-5);x.quadraticCurveTo(29-i*5,1,31-i*5,7);x.stroke()}
 x.fillStyle='#1b2430';x.beginPath();x.arc(46,-3,2.8,0,TAU);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(46.9,-3.9,1,0,TAU);x.fill();
 x.strokeStyle='#4f5a66';x.lineWidth=1.7;x.beginPath();x.moveTo(54,8);x.quadraticCurveTo(47,10.5,40,8.5);x.stroke()}
function dolphin(x){const body=new Path2D();
 body.moveTo(-62,4);body.quadraticCurveTo(-56,-2,-46,-4);body.bezierCurveTo(-40,-16,-20,-20,0,-18);body.bezierCurveTo(24,-16,42,-8,52,4);
 body.bezierCurveTo(58,0,64,-8,72,-11);body.bezierCurveTo(68,-2,66,4,68,10);body.bezierCurveTo(70,14,74,18,77,24);body.bezierCurveTo(64,20,58,14,52,10);
 body.bezierCurveTo(40,14,20,16,0,14);body.bezierCurveTo(-20,12,-40,10,-50,8);body.quadraticCurveTo(-56,8,-62,4);body.closePath();
 x.fillStyle=C.blue;x.fill(body);
 x.beginPath();x.moveTo(2,-17);x.quadraticCurveTo(8,-34,19,-39);x.quadraticCurveTo(15,-27,22,-15);x.closePath();x.fill();
 x.beginPath();x.moveTo(-20,12);x.quadraticCurveTo(-16,27,-5,33);x.quadraticCurveTo(-7,21,-7,12);x.closePath();x.fill();
 x.save();x.clip(body);x.fillStyle='#93c2f2';x.beginPath();x.ellipse(-12,15,44,7,0,0,TAU);x.fill();x.restore();
 eye(x,-40,-6,3,'#0d1a3a',.6);
 x.strokeStyle='#1f4f9c';x.lineWidth=1.5;x.lineCap='round';x.beginPath();x.moveTo(-58,5);x.quadraticCurveTo(-50,8,-44,5);x.stroke()}
function coral(x,seed){const r=xs(seed||7);x.strokeStyle=C.navy;x.fillStyle=C.navy;x.lineCap='round';x.lineJoin='round';
 const br=(x0,y0,a,len,w,d)=>{const x1=x0+Math.cos(a)*len,y1=y0+Math.sin(a)*len;x.lineWidth=w;x.beginPath();x.moveTo(x0,y0);x.quadraticCurveTo((x0+x1)/2+(r()-.5)*6,(y0+y1)/2,x1,y1);x.stroke();
  if(d>=3||len<7){x.beginPath();x.arc(x1,y1,w*.75,0,TAU);x.fill();return}
  br(x1,y1,a-.42-r()*.25,len*(.66+r()*.12),w*.74,d+1);br(x1,y1,a+.38+r()*.25,len*(.64+r()*.12),w*.74,d+1);if(d<1&&r()<.7)br(x1,y1,a+(r()-.5)*.2,len*.6,w*.7,d+2)};
 br(0,46,-Math.PI/2,30,8.5,0);br(-2,40,-Math.PI/2-.9,20,6,1);br(2,38,-Math.PI/2+.9,18,6,1)}
function lobster(x){x.fillStyle=C.red;x.strokeStyle=C.red;x.lineCap='round';
 for(const s of[-1,1]){x.lineWidth=1.6;x.beginPath();x.moveTo(s*4,-36);x.bezierCurveTo(s*12,-58,s*36,-76,s*56,-80);x.stroke();
  x.beginPath();x.moveTo(s*3,-34);x.bezierCurveTo(s*6,-48,s*14,-58,s*22,-62);x.stroke();
  for(let k=0;k<4;k++)tube(x,[[s*11,-8+k*6],[s*24,-5+k*7],[s*30,5+k*8]],3.4,2);
  tube(x,[[s*9,-22],[s*21,-30],[s*25,-42]],7.5,6.5);
  x.fillStyle=C.red;x.beginPath();x.ellipse(s*29,-58,10,16,s*.22,0,TAU);x.fill();
  x.fillStyle=C.bg;x.beginPath();x.moveTo(s*29.5,-55);x.quadraticCurveTo(s*24,-66,s*24.5,-76);x.lineTo(s*33,-75);x.quadraticCurveTo(s*31,-64,s*29.5,-55);x.closePath();x.fill();x.fillStyle=C.red}
 for(let i=0;i<5;i++){x.beginPath();x.ellipse(0,15+i*8.6,12.5-i*1.5,5.8,0,0,TAU);x.fill()}
 x.beginPath();x.moveTo(0,52);x.lineTo(-15,66);x.lineTo(-5,63);x.lineTo(0,69);x.lineTo(5,63);x.lineTo(15,66);x.closePath();x.fill();
 x.beginPath();x.ellipse(0,-8,13.5,22,0,0,TAU);x.fill();
 x.beginPath();x.moveTo(-7,-27);x.lineTo(0,-40);x.lineTo(7,-27);x.closePath();x.fill();
 x.strokeStyle='rgba(255,255,255,.45)';x.lineWidth=1.3;for(let i=0;i<4;i++){x.beginPath();x.moveTo(-10+i*.6,19+i*8.6);x.quadraticCurveTo(0,23+i*8.6,10-i*.6,19+i*8.6);x.stroke()}
 for(const s of[-1,1])eye(x,s*6,-28,2.6,'#2a0a0d',0)}
function fish(x){const body=new Path2D();body.moveTo(-44,0);body.bezierCurveTo(-34,-23,4,-27,26,-6);body.lineTo(45,-20);body.quadraticCurveTo(38,0,45,20);body.lineTo(26,6);body.bezierCurveTo(4,27,-34,23,-44,0);body.closePath();
 x.fillStyle=C.red2;x.beginPath();x.moveTo(-14,-18);x.quadraticCurveTo(0,-36,18,-13);x.closePath();x.fill();x.beginPath();x.moveTo(-4,16);x.quadraticCurveTo(5,29,13,14);x.closePath();x.fill();
 x.fill(body);x.save();x.clip(body);x.fillStyle='rgba(255,214,170,.55)';[-12,2].forEach(cx=>{x.beginPath();x.ellipse(cx,0,3.6,24,0,0,TAU);x.fill()});x.fillStyle='#c93a1c';x.fillRect(30,-30,30,60);x.restore();
 x.strokeStyle='rgba(120,20,10,.45)';x.lineWidth=1.6;x.beginPath();x.moveTo(-24,-12);x.quadraticCurveTo(-20,0,-24,12);x.stroke();
 eye(x,-33,-4,4.2,'#2a0a05',-.8);x.strokeStyle='#8d2412';x.lineWidth=1.6;x.beginPath();x.moveTo(-44,1);x.lineTo(-38,3);x.stroke()}
function jelly(x){x.fillStyle=C.lblue;x.strokeStyle=C.lblue;
 for(let i=0;i<6;i++){const bx=-22+i*8.8,pts=[];for(let k=0;k<=22;k++){const t=k/22;pts.push([bx+Math.sin(t*8+i*1.3)*4+t*8,6+t*(58+(i%3)*9)])}tube(x,pts,3,1.1)}
 x.fillStyle='#8fcaf2';for(const s of[-1,1]){const pts=[];for(let k=0;k<=18;k++){const t=k/18;pts.push([s*5+Math.sin(t*6+(s>0?1:0))*5*s+t*7,4+t*46])}tube(x,pts,8,2.2)}
 x.fillStyle=C.lblue;x.beginPath();x.moveTo(-31,2);x.bezierCurveTo(-32,-36,32,-36,31,2);for(let i=0;i<6;i++){const a=31-i*10.33;x.quadraticCurveTo(a-5.2,9,a-10.33,2)}x.closePath();x.fill();
 x.fillStyle='rgba(255,255,255,.42)';x.beginPath();x.ellipse(-13,-15,6,10,-.5,0,TAU);x.fill();x.beginPath();x.ellipse(-2,-22,3,4,-.3,0,TAU);x.fill()}
function turtle(x){x.fillStyle=C.green2;
 x.beginPath();x.ellipse(-31,-16,26,9,-.75,0,TAU);x.fill();x.beginPath();x.ellipse(31,-16,26,9,.75,0,TAU);x.fill();
 x.beginPath();x.ellipse(-20,25,13,7,.6,0,TAU);x.fill();x.beginPath();x.ellipse(20,25,13,7,-.6,0,TAU);x.fill();
 x.beginPath();x.ellipse(0,-40,10,12.5,0,0,TAU);x.fill();x.beginPath();x.moveTo(-4,30);x.lineTo(0,43);x.lineTo(4,30);x.closePath();x.fill();
 for(const s of[-1,1])eye(x,s*4.6,-44,2.3,'#0f2a1a',0);
 const sh=new Path2D();sh.ellipse(0,0,26,32,0,0,TAU);x.fillStyle=C.green;x.fill(sh);
 x.save();x.clip(sh);x.strokeStyle='rgba(255,255,255,.42)';x.lineWidth=1.8;x.lineJoin='round';
 const hex=(cx,cy,r)=>{x.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;i?x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r):x.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r)}x.closePath();x.stroke()};
 hex(0,0,10);[[0,-20],[0,20],[-17,-10],[17,-10],[-17,10],[17,10]].forEach(([a,b])=>hex(a,b,9.5));x.restore();
 x.strokeStyle='#236b44';x.lineWidth=2;x.stroke(sh)}
function crab(x){x.fillStyle=C.red;
 for(const s of[-1,1]){for(let k=0;k<3;k++)tube(x,[[s*18,3+k*6],[s*33,-1+k*9],[s*40,11+k*9]],4.6,2.4);
  tube(x,[[s*15,-6],[s*25,-17],[s*28,-27]],6.5,6);x.fillStyle=C.red;x.beginPath();x.ellipse(s*30,-37,9.5,12.5,s*.32,0,TAU);x.fill();
  x.fillStyle=C.bg;x.beginPath();x.moveTo(s*30,-35);x.quadraticCurveTo(s*25,-44,s*24,-52);x.lineTo(s*34,-50);x.quadraticCurveTo(s*32,-43,s*30,-35);x.closePath();x.fill();x.fillStyle=C.red}
 x.beginPath();x.ellipse(0,0,27,18.5,0,0,TAU);x.fill();
 for(const s of[-1,1]){x.fillRect(s*7-1.3,-24,2.6,9);eye(x,s*7,-26,3.6,'#2a0a0d',0);x.fillStyle=C.red}
 x.strokeStyle='#8d1222';x.lineWidth=1.8;x.lineCap='round';x.beginPath();x.moveTo(-6,4);x.quadraticCurveTo(0,9,6,4);x.stroke();
 x.fillStyle='rgba(255,255,255,.3)';[[-14,-6,2.6],[13,-7,2.2],[16,4,1.8],[-17,5,1.8]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,TAU);x.fill()})}
function ray(x){x.fillStyle=C.navy;x.beginPath();
 x.moveTo(0,-26);x.quadraticCurveTo(-16,-24,-30,-10);x.quadraticCurveTo(-46,4,-62,6);x.quadraticCurveTo(-40,14,-20,24);x.quadraticCurveTo(-8,31,0,34);
 x.quadraticCurveTo(8,31,20,24);x.quadraticCurveTo(40,14,62,6);x.quadraticCurveTo(46,4,30,-10);x.quadraticCurveTo(16,-24,0,-26);x.closePath();x.fill();
 for(const s of[-1,1]){x.beginPath();x.ellipse(s*8,-28,3.6,8.5,s*.3,0,TAU);x.fill()}
 x.strokeStyle=C.navy;x.lineWidth=2.2;x.lineCap='round';x.beginPath();x.moveTo(0,32);x.quadraticCurveTo(5,52,-2,72);x.stroke();
 x.fillStyle='rgba(255,255,255,.2)';x.beginPath();x.ellipse(0,5,13,18,0,0,TAU);x.fill();
 for(const s of[-1,1])eye(x,s*9,-16,2.4,'#0d1a3a',0)}
function star(x){x.fillStyle=C.orange;x.strokeStyle=C.orange;x.lineJoin='round';x.lineWidth=7;x.beginPath();
 for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?12:28;i?x.lineTo(Math.cos(a)*r,Math.sin(a)*r):x.moveTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.stroke();x.fill();
 x.fillStyle='rgba(255,255,255,.65)';for(let i=0;i<5;i++){const a=-Math.PI/2+i*TAU/5;for(let k=1;k<=3;k++){x.beginPath();x.arc(Math.cos(a)*k*7.5,Math.sin(a)*k*7.5,1.6,0,TAU);x.fill()}}}
function minnow(x,col){x.fillStyle=col||C.blue;x.beginPath();x.moveTo(-14,0);x.quadraticCurveTo(-4,-8,8,-2);x.lineTo(15,-7);x.lineTo(13,0);x.lineTo(15,7);x.lineTo(8,2);x.quadraticCurveTo(-4,8,-14,0);x.closePath();x.fill();
 x.fillStyle='#fff';x.beginPath();x.arc(-8,-1,1.6,0,TAU);x.fill()}
function shell(x){x.fillStyle='#f4a261';x.beginPath();x.moveTo(0,26);
 for(let i=0;i<=8;i++){const a=-Math.PI*.92+i*(Math.PI*.84/8),r=30;x.lineTo(Math.cos(a)*r,Math.sin(a)*r*.95+2)}x.closePath();x.fill();
 x.beginPath();x.moveTo(-9,22);x.lineTo(-16,30);x.lineTo(16,30);x.lineTo(9,22);x.closePath();x.fill();
 x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=1.6;x.lineCap='round';for(let i=1;i<8;i++){const a=-Math.PI*.92+i*(Math.PI*.84/8);x.beginPath();x.moveTo(0,22);x.lineTo(Math.cos(a)*26,Math.sin(a)*25+2);x.stroke()}
 x.fillStyle='#e07a3a';x.beginPath();x.ellipse(0,-27,9,3,0,0,TAU);x.fill()}
function school(x){[[-18,-10,1,C.lblue],[10,-16,.85,C.blue],[-2,10,.95,C.lblue]].forEach(([a,b,s,col])=>{x.save();x.translate(a,b);x.scale(s,s);minnow(x,col);x.restore()})}
/* ---------- the whole picture ---------- */
const CRE=[ // [function, angle (deg, clockwise from top), radius, scale, rotation]
 [whale,2,246,1.6,-.04],[octopus,40,190,1.28,-.12],[seaweed,69,280,1.15,.3],[seahorse,100,266,1.35,.05],[puffer,125,272,1.2,.2],[shark,116,174,1.22,.14],
 [dolphin,157,258,1.5,-.42],[coral,185,262,1.25,0],[lobster,208,192,1.25,.3],[fish,233,264,1.4,-.35],[jelly,266,246,1.3,.45],[turtle,303,256,1.4,-.55],
 [crab,282,150,1.22,-.25],[ray,338,166,1.15,.5],[star,326,300,1.0,.3],[shell,206,302,.85,.45],[school,158,140,1,.3],[school,247,150,.9,-.2]];
function seaRing(k){const c=document.createElement('canvas');c.width=Math.round(DW*k);c.height=Math.round(DW*k);const x=c.getContext('2d');x.scale(k,k);
 const ring=new Path2D();ring.arc(DC,DC,RO,0,TAU);ring.moveTo(DC+RI,DC);ring.arc(DC,DC,RI,0,TAU,true);
 x.save();x.clip(ring,'evenodd');
 let g=x.createRadialGradient(DC-80,DC-90,40,DC,DC,RO);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#f3f1ea');x.fillStyle=g;x.fillRect(0,0,DW,DW);
 const r=xs(4242);x.fillStyle=C.bub;
 for(let i=0;i<190;i++){const a=r()*TAU,d=RI+12+r()*(RO-RI-24),rr=1.6+r()*r()*5.5;x.globalAlpha=.55+r()*.45;x.beginPath();x.arc(DC+Math.sin(a)*d,DC-Math.cos(a)*d,rr,0,TAU);x.fill()}
 x.globalAlpha=1;
 for(const[f,ad,rad,s,rot]of CRE){const a=ad*Math.PI/180;x.save();x.translate(DC+Math.sin(a)*rad,DC-Math.cos(a)*rad);x.rotate(rot);x.scale(s,s);f(x);x.restore()}
 // a few small fish
 [[-12,282,.95,C.lblue],[-20,300,.8,C.blue],[-27,276,.85,C.navy],[193,220,.8,C.red2],[85,176,.75,C.lblue]].forEach(([ad,rad,s,col])=>{const a=ad*Math.PI/180;x.save();x.translate(DC+Math.sin(a)*rad,DC-Math.cos(a)*rad);x.scale(s,s);minnow(x,col);x.restore()});
 x.restore();
 // thin border lines at both edges (printed on the board image)
 x.strokeStyle='rgba(60,120,180,.35)';x.lineWidth=2;x.beginPath();x.arc(DC,DC,RO-6,0,TAU);x.stroke();x.beginPath();x.arc(DC,DC,RI+5,0,TAU);x.stroke();
 return c}

/* back side of the pieces: grey foam board (same size as the picture) */
function backArt(k){const c=mk(Math.round(DW*k),Math.round(DW*k)),x=c.getContext('2d');x.scale(k,k);
 const ring=new Path2D();ring.arc(DC,DC,RO,0,TAU);ring.moveTo(DC+RI,DC);ring.arc(DC,DC,RI,0,TAU,true);
 x.save();x.clip(ring,'evenodd');const g=x.createRadialGradient(DC-120,DC-140,30,DC,DC,RO);g.addColorStop(0,'#b3b9bf');g.addColorStop(1,'#959ca3');x.fillStyle=g;x.fillRect(0,0,DW,DW);
 const r=xs(99);for(let i=0;i<2600;i++){const a=r()*TAU,d=RI+r()*(RO-RI),s=.7+r()*1.5;x.fillStyle=r()<.5?'rgba(255,255,255,.2)':'rgba(40,44,50,.16)';x.fillRect(DC+Math.cos(a)*d,DC+Math.sin(a)*d,s,s)}
 x.restore();return c}

/* ===== sound ===== */
let DNAC=null;const dnAc=()=>{if(!DNAC){try{DNAC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(DNAC&&DNAC.state==='suspended')DNAC.resume();return DNAC};
function dnTone(f,t0,d,v,type){const a=dnAc();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0;o.type=type||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.03)}
const SND={click(){dnTone(1400,0,.05,.14,'triangle');dnTone(2100,.03,.07,.08,'sine')},thud(){dnTone(150,0,.12,.12,'sine');dnTone(90,.015,.16,.08,'triangle')},pick(){dnTone(620,0,.035,.05,'sine')},
 flip(){dnTone(430,0,.06,.07,'triangle');dnTone(760,.045,.07,.05,'sine')},turn(){dnTone(1150,0,.03,.06,'triangle')},win(){[523,659,784,1047].forEach((f,i)=>dnTone(f,i*.1,.4,.12,'triangle'))}};

/* ===== cutting: Voronoi cells over the ring — straight cuts like broken shards ===== */
function xs(seed){let s=(seed>>>0)||0x9e3779b9;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function pip(poly,x,y){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)c=!c}return c}
function clipHalf(poly,a,b,c,lab){const out=[],n=poly.length;
 for(let k=0;k<n;k++){const P=poly[k],Q=poly[(k+1)%n],dP=a*P.x+b*P.y-c,dQ=a*Q.x+b*Q.y-c;
  if(dP<=0){out.push(P);if(dQ>0){const t=dP/(dP-dQ);out.push({x:P.x+(Q.x-P.x)*t,y:P.y+(Q.y-P.y)*t,e:lab})}}
  else if(dQ<=0){const t=dP/(dP-dQ);out.push({x:P.x+(Q.x-P.x)*t,y:P.y+(Q.y-P.y)*t,e:P.e})}}
 return out}
function dedup(p){const o=[];for(let k=0;k<p.length;k++){const a=p[k],b=p[(k+1)%p.length];if(Math.abs(a.x-b.x)+Math.abs(a.y-b.y)>1e-6)o.push(a)}return o}
// the ring as a mask (exact circles), a coarse grid of inside points and sample points for the seeds
function maskInfo(video){const al=new Uint8Array(DW*DW);let area=0;
 for(let y=0;y<DW;y++)for(let x=0;x<DW;x++){const r=Math.hypot(x+.5-DC,y+.5-DC);if(r<=RO+.5&&r>=RI-.5){al[y*DW+x]=255;area++}}
 const G=4,GW=Math.ceil(DW/G),GH=GW,gin=new Uint8Array(GW*GH);let gc=0,fc=0;const sp=[],spB=BLADES.map(()=>[]),bc=BLADES.map(()=>0),spF=[],ginF=new Uint8Array(GW*GH);
 for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++){const x=gx*G+2,y=gy*G+2,r=Math.hypot(x-DC,y-DC);if(!(r<RO-1&&r>RI+1))continue;const sm=!(gx%2)&&!(gy%2);
  // video start: only the empty places are cut into loose pieces, the rest of the ring is already laid
  if(video){const k=BLADES.findIndex(b=>pip(b,x,y));if(k<0){fc++;ginF[gy*GW+gx]=1;if(sm)spF.push(x,y);continue}bc[k]++;if(sm)spB[k].push(x,y)}
  gin[gy*GW+gx]=1;gc++;if(sm)sp.push(x,y)}
 if(video)area=gc*G*G;
 return{al,area,G,GW,GH,gin,gc,sp,spB,bc,spF,ginF,fc,rgc:gc+fc,video:!!video}}
function seeds(M,n,r){const sp=M.sp,m=sp.length/2,S=[],D=new Float64Array(m).fill(1e18);
 let k=Math.floor(r()*m);for(let t=0;t<n;t++){S.push({x:sp[2*k],y:sp[2*k+1]});let sum=0;
  for(let i=0;i<m;i++){const d=(sp[2*i]-S[t].x)**2+(sp[2*i+1]-S[t].y)**2;if(d<D[i])D[i]=d;sum+=D[i]}
  let u=r()*sum;k=m-1;for(let i=0;i<m;i++){u-=D[i];if(u<=0){k=i;break}}}
 // one smoothing step only: the pieces stay irregular, like shards
 const ax=new Float64Array(n),ay=new Float64Array(n),cn=new Uint32Array(n);
 for(let i=0;i<m;i++){const x=sp[2*i],y=sp[2*i+1];let b=0,bd=1e18;for(let j=0;j<n;j++){const d=(S[j].x-x)**2+(S[j].y-y)**2;if(d<bd){bd=d;b=j}}ax[b]+=x;ay[b]+=y;cn[b]++}
 for(let j=0;j<n;j++)if(cn[j]){S[j].x=ax[j]/cn[j];S[j].y=ay[j]/cn[j]}
 return S}
function cells(S){return S.map((s,i)=>{let poly=[{x:-24,y:-24,e:-1},{x:DW+24,y:-24,e:-1},{x:DW+24,y:DW+24,e:-1},{x:-24,y:DW+24,e:-1}];
 S.forEach((t,j)=>{if(j!==i)poly=clipHalf(poly,2*(t.x-s.x),2*(t.y-s.y),t.x*t.x+t.y*t.y-s.x*s.x-s.y*s.y,j)});return dedup(poly).map(v=>({x:v.x,y:v.y}))})}
function cut(M,n,seed){let best=null;
 for(let at=0;at<24;at++){const r=xs(seed+at*7919+n*31);let S=[],polys=[];
  if(M.video)looseCounts(M,n).forEach((m,k)=>{const Sk=seeds({sp:M.spB[k]},m,r);
   // Voronoi cells of this place's own seeds, cut out of the place's outline
   Sk.forEach((s,i)=>{let q=BLADES[k].map(v=>({x:v.x,y:v.y,e:-1}));Sk.forEach((t,j)=>{if(j!==i)q=clipHalf(q,2*(t.x-s.x),2*(t.y-s.y),t.x*t.x+t.y*t.y-s.x*s.x-s.y*s.y,j)});
    S.push(s);polys.push(dedup(q).map(v=>({x:v.x,y:v.y})))})});
  else{S=seeds(M,n,r);polys=cells(S)}
  const res=pieces(M,polys,S);if(!best||res.bad<best.bad)best=res;if(!res.bad)break}
 return best.P}
function pieces(M,polys,S){const{G,GW,GH,gin}=M,n=polys.length,lab=new Int16Array(GW*GH).fill(-1);let bad=0;
 const bb=polys.map(p=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;p.forEach(v=>{if(v.x<x0)x0=v.x;if(v.x>x1)x1=v.x;if(v.y<y0)y0=v.y;if(v.y>y1)y1=v.y});return{x0,y0,x1,y1}});
 for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++){const id=gy*GW+gx;if(!gin[id])continue;const x=gx*G+2,y=gy*G+2;let L=-1;
  for(let i=0;i<n;i++){const b=bb[i];if(x<b.x0||x>b.x1||y<b.y0||y>b.y1)continue;if(pip(polys[i],x,y)){L=i;break}}
  if(L<0){let bd=1e18;S.forEach((s,i)=>{const d=(s.x-x)**2+(s.y-y)**2;if(d<bd){bd=d;L=i}})}
  lab[id]=L}
 const P=polys.map((poly,i)=>({i,poly,cnt:0,sx:0,sy:0,gx0:1e9,gy0:1e9,gx1:-1e9,gy1:-1e9,outer:false,inner:false,fx:false,quad:0,nbs:new Set(),comp:0,ca:{},cf:[0,0,0]}));
 for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++){const id=gy*GW+gx,L=lab[id];if(L<0)continue;const p=P[L],x=gx*G+2,y=gy*G+2;
  p.cnt++;p.sx+=x;p.sy+=y;if(x<p.gx0)p.gx0=x;if(x>p.gx1)p.gx1=x;if(y<p.gy0)p.gy0=y;if(y>p.gy1)p.gy1=y;
  const rr=Math.hypot(x-DC,y-DC);if(rr>RO-10)p.outer=true;if(rr<RI+10)p.inner=true;p.quad|=1<<((x>DC?1:0)+(y>DC?2:0));
  // where the piece touches each neighbour (and the laid part): the middle of the common border
  for(const q of[gx>0?id-1:-1,gx<GW-1?id+1:-1,gy>0?id-GW:-1,gy<GH-1?id+GW:-1]){if(q<0)continue;const mx=(x+(q%GW)*G+2)/2,my=(y+((q/GW)|0)*G+2)/2;
   if(lab[q]<0){if(M.video&&M.ginF[q]){p.fx=true;p.cf[0]+=mx;p.cf[1]+=my;p.cf[2]++}continue}
   if(lab[q]!==L){p.nbs.add(lab[q]);const a=p.ca[lab[q]]||(p.ca[lab[q]]=[0,0,0]);a[0]+=mx;a[1]+=my;a[2]++}}}
 // every piece must be one connected part and must not wrap around the hole
 const seen=new Uint8Array(GW*GH);
 for(let id=0;id<lab.length;id++){const L=lab[id];if(L<0||seen[id])continue;P[L].comp++;const st=[id];seen[id]=1;
  while(st.length){const c=st.pop(),cx=c%GW,cy=(c/GW)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const q=ny*GW+nx;if(!seen[q]&&lab[q]===L){seen[q]=1;st.push(q)}}}}
 const mean=M.gc/n;
 P.forEach((p,i)=>{if(p.comp!==1)bad+=3;if(p.quad===15&&pip(p.poly,DC,DC))bad+=5;if(p.cnt<.45*mean||p.cnt>2.1*mean)bad++;
  p.cx=p.sx/Math.max(1,p.cnt);p.cy=p.sy/Math.max(1,p.cnt);
  // an inner point near the middle (all 8 neighbours belong to the same piece): the piece turns around it
  let bd=1e18,any=null,ad=1e18;const gyA=Math.max(1,(p.gy0-2)/G|0),gyB=Math.min(GH-2,(p.gy1-2)/G|0),gxA=Math.max(1,(p.gx0-2)/G|0),gxB=Math.min(GW-2,(p.gx1-2)/G|0);
  for(let gy=gyA;gy<=gyB;gy++)for(let gx=gxA;gx<=gxB;gx++){const id=gy*GW+gx;if(lab[id]!==i)continue;const x=gx*G+2,y=gy*G+2,d=(x-p.cx)**2+(y-p.cy)**2;
   if(d<ad){ad=d;any=[x,y]}let inner=true;for(let dy=-1;dy<=1&&inner;dy++)for(let dx=-1;dx<=1;dx++)if(lab[id+dy*GW+dx]!==i){inner=false;break}
   if(inner&&d<bd){bd=d;p.hx=x;p.hy=y}}
  if(p.hx==null){bad++;p.hx=any?any[0]:p.cx;p.hy=any?any[1]:p.cy}
  let e=0;for(let gy=gyA;gy<=gyB;gy++)for(let gx=gxA;gx<=gxB;gx++){if(lab[gy*GW+gx]!==i)continue;const d=Math.hypot(gx*G+2-p.hx,gy*G+2-p.hy);if(d>e)e=d}p.ext=e+4;
  const b=bb[i];p.bx0=Math.max(0,Math.floor(Math.max(b.x0,p.gx0-7)));p.by0=Math.max(0,Math.floor(Math.max(b.y0,p.gy0-7)));
  p.bx1=Math.min(DW,Math.ceil(Math.min(b.x1,p.gx1+7)));p.by1=Math.min(DW,Math.ceil(Math.min(b.y1,p.gy1+7)));
  p.ang=(Math.atan2(p.cx-DC,DC-p.cy)+TAU)%TAU;
  p.nb=[...p.nbs];p.ct={};p.nb.forEach(j=>{const a=p.ca[j];p.ct[j]={x:a[0]/a[2],y:a[1]/a[2]}});if(p.cf[2])p.ctF={x:p.cf[0]/p.cf[2],y:p.cf[1]/p.cf[2]};delete p.nbs;delete p.ca;delete p.cf});
 return{P,bad}}
function polyPath(poly){const p=new Path2D();poly.forEach((v,i)=>i?p.lineTo(v.x,v.y):p.moveTo(v.x,v.y));p.closePath();return p}
const free=c=>{if(c){c.width=0;c.height=0}};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);return c};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const FLIPMS=300;
// the four empty places in the ring when the player reaches the barrel in the video (traced from the frames, same 700-unit system)
const BLADES=[[[326,93],[295,87],[275,102],[235,114],[181,152],[122,224],[129,251],[166,257],[198,238],[238,250],[250,232],[294,216],[327,205],[337,185]],
 [[449,116],[410,223],[455,263],[482,327],[517,341],[553,334],[614,330],[612,285],[572,202],[530,156]],
 [[589,454],[548,439],[520,416],[475,401],[440,445],[412,462],[356,445],[365,489],[367,611],[408,613],[478,587],[520,558],[572,502]],
 [[92,374],[93,416],[104,456],[132,503],[202,571],[245,594],[295,471],[256,442],[203,368]]].map(b=>b.map(([x,y])=>({x,y})));
// T loose pieces in all, shared out by area (largest remainder), at least two in each place
function looseCounts(M,T){const q=M.bc.map(c=>c*T/M.gc),k=q.map(v=>Math.max(2,Math.floor(v)));let left=T-k.reduce((a,b)=>a+b,0);
 const ord=q.map((v,i)=>[v-k[i],i]).sort((a,b)=>b[0]-a[0]);for(let j=0;left>0;j=(j+1)%ord.length){k[ord[j][1]]++;left--}return k}
// the pieces already laid in the ring, about as big as the loose ones: only their seams are drawn; the most even of a few tries
function fixedCut(M,T,seed){const MF={G:M.G,GW:M.GW,GH:M.GH,gin:M.ginF,gc:M.fc,sp:M.spF},m=Math.max(6,Math.round(T*M.fc/M.gc));let best=null;
 for(let at=0;at<20;at++){const S=seeds(MF,m,xs(seed+at*104729+12345)),polys=cells(S),res=pieces(MF,polys,S);if(!best||res.bad<best.bad)best={polys,bad:res.bad};if(!res.bad)break}
 return best.polys}
// paths of the laid part (art units): the empty places, the laid region (even-odd) and every seam
function fixedPaths(polys){const add=(P,poly)=>{poly.forEach((v,i)=>i?P.lineTo(v.x,v.y):P.moveTo(v.x,v.y));P.closePath()},holes=new Path2D(),region=new Path2D(),seams=new Path2D();
 region.arc(DC,DC,RO,0,TAU);region.moveTo(DC+RI,DC);region.arc(DC,DC,RI,0,TAU,true);
 BLADES.forEach(b=>{add(holes,b);add(region,b);add(seams,b)});polys.forEach(q=>add(seams,q));
 seams.moveTo(DC+RO,DC);seams.arc(DC,DC,RO,0,TAU);seams.moveTo(DC+RI,DC);seams.arc(DC,DC,RI,0,TAU);
 return{holes,region,seams,polys,n:polys.length}}

/* ===== the game ===== */
const QT=Math.PI/2,TOLA=.81; // a turn this close (a little over 45°) is straightened when two parts click together
const ang=a=>{a=(a+Math.PI)%TAU;if(a<0)a+=TAU;return a-Math.PI};
function mount(view,meta){
 // two cards share this game: the empty ring, and the start from the video (most of the ring already laid, four empty places)
 const VIDEO=meta.id==='donut-video',NS=VIDEO?[8,12,18]:[24,36,50],N0=VIDEO?12:36,NK=VIDEO?'dnvN':'dnN';let N=PV.store.get(NK,N0);if(!NS.includes(N))N=N0;
 let fd=!!PV.store.get('dnFd',true),rt=!!PV.store.get('dnRt',true),sil=!!PV.store.get('dnSil',false),snd=!!PV.store.get('dnSnd',true);
 view.innerHTML=`<style>
 .dnt .stg{position:relative;max-width:1080px;border-radius:16px;overflow:hidden;border:1px solid var(--line);touch-action:none;user-select:none;-webkit-user-select:none;background:#2a2c30;margin-top:6px}
 .dnt canvas{display:block;width:100%;height:auto;touch-action:none;cursor:grab;outline:none}
 .dnt canvas.gr{cursor:grabbing}
 .dnt canvas:focus-visible{box-shadow:inset 0 0 0 3px var(--acc)}
 .dnt .opts{display:flex;gap:6px 16px;flex-wrap:wrap;align-items:center;font-size:14px;color:var(--mut);margin:6px 0}.dnt .opts label{display:flex;gap:6px;align-items:center;min-height:32px;cursor:pointer}
 .dnt .seg .btn[aria-pressed=true]{color:#ffd9a8;font-weight:700}
 .dnt .tools{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}
 .dnt .tools .btn{min-width:48px}
 .dnt .tools .lbl{font-size:13px;color:var(--mut);flex:1 1 180px}
 </style>
 <div class="pv dnt"><h1>${PV.esc(meta.t)}</h1><p class="goal">${VIDEO?'Започваш така, както във видеото, когато състезателят стига до бидона: голяма част от пръстена вече е подредена, а на четири места зее празно. Частите за тях лежат около бидона, повечето с гърба нагоре (сиви) и завъртени. Слагаш ги свободно, където искаш; прищракват, когато легнат точно на мястото си до подредените или една до друга. Празният пръстен от самото начало е в <a href="#donut">„Пъзелът-поничка“</a>. Рисунката е моя, не е от предаването.':'Бял пръстен с морски животни около зелена дупка — като на капака на бидона във видеото. Частите са нарязани с прави разрези и лежат разбъркани, повечето с гърба нагоре (сиви). Обърни ги, завърти ги и ги подреди — свободно, като истински пъзел: съседните части прищракват една към друга, а тези от ръба застават до стената навсякъде по кръга. Затова пръстенът може да излезе завъртян както и да е — важното е всичко да пасне. Има и вариант <a href="#donut-video">„както във видеото“</a>, в който пръстенът е наполовина подреден. Рисунката е моя, не е от предаването.'}</p>
 <div class="bar seg" id="nb">${NS.map(k=>`<button class="btn sm" data-n="${k}" aria-pressed="false">${k} части${k===N0?' ★':''}</button>`).join('')}</div>
 <div class="opts"><label><input type="checkbox" id="fd"> С гърба нагоре (сиви)</label><label><input type="checkbox" id="rt"> Завъртени</label><label><input type="checkbox" id="sl"> Блед образец</label><label><input type="checkbox" id="sd"> Звук</label></div>
 <div class="stat"><span>${VIDEO?'На място':'Свързани'} <b id="cnt">0</b> от <b id="tot">0</b></span><span>Време <b id="tm">0:00</b></span><span>Подсказки <b id="hc">0</b></span><span>Рекорд <b id="rc">—</b></span></div>
 <div class="stg" id="stg"><canvas id="cv" tabindex="0" role="img" aria-label="${VIDEO?'Капакът на бидона с наполовина подреден пръстен, четири празни места в него и разбъркани части наоколо':'Капакът на бидона с празен пръстен за пъзела и разбъркани части около него'}"></canvas></div>
 <div class="tools" id="tb"><span class="lbl" id="tl"></span><button class="btn sm" id="rl" title="Завърти наляво (E)" aria-label="Завърти избраното наляво">↺</button><button class="btn sm" id="rr" title="Завърти надясно (R)" aria-label="Завърти избраното надясно">↻</button><button class="btn sm" id="fl" title="Обърни от другата страна (F)">⇄ Обърни</button></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следваща част ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button><button class="btn" id="nw">Ново нарязване</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Сивите части са с гърба нагоре. Докосни сива част и тя се обръща с картинката нагоре.</li>
 <li>Докосни част с картинката нагоре и тя се завърта на 90° по часовниковата стрелка. Бутоните ↺, ↻ и „Обърни“ действат на избраното (от клавиатурата: R, E и F).</li>
 <li>Плъзни част, където искаш — тя остава там. Доближи я до съседката ѝ в правилната посока и двете прищракват; после се местят заедно. Ако посоката е почти вярна (до 45°), частта сама се изправя.</li>
 <li>${VIDEO?'Част, която легне точно на мястото си до вече подредената част от пръстена, прищраква и остава там.':'Частите от външния и от вътрешния ръб застават до стената на пръстена навсякъде по кръга. Затова поничката може да излезе завъртяна — важното е всичко да пасне.'}</li>
 <li>${VIDEO?'Ориентири: формата на празните места, ръбовете им и рисунката на подредените части около тях — животните продължават през разрезите.':'Ориентири: външният и вътрешният ръб на пръстена, животните и мехурчетата.'}</li>
 <li>„Подсказка“ обръща и завърта правилно една част и светва мястото ѝ. „Решение“ показва останалите части на местата им една по една. „Блед образец“ показва картината бледо в пръстена.</li>
 <li>Рекордът се пази отделно за всеки брой части и вариант — само за игра без помощ (без образец, подсказки и решение).</li></ul></div></div>`;
 const $=s=>view.querySelector(s),cv=$('#cv'),stg=$('#stg'),ctx=cv.getContext('2d'),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.textContent=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 const M=maskInfo(VIDEO),RING=new Path2D();RING.arc(DC,DC,RO,0,TAU);RING.moveTo(DC+RI,DC);RING.arc(DC,DC,RI,0,TAU,true);
 let ART=null,BACK=null,artK=0,P=[],G=[],L=null,dpr=1,W=0,H=0,BASE=null,SIL=null,FX=null,FIX=null,meanA=1,zc=0;
 let done=false,hints=0,helped=false,sel=null,drag=null,raf=0,solMode=false,solK=0,solList=[],solT=null,hint=null,shineT=0,flash=[];
 const play=k=>{if(snd)try{SND[k]()}catch(e){}};
 const rkey=()=>(VIDEO?'v':'')+N+(fd?'s':'')+(rt?'r':'');
 const recs=()=>{const r=PV.store.get('dnRec2',{});return r&&typeof r==='object'?r:{}};
 const showRec=()=>{const r=recs()[rkey()];$('#rc').textContent=r?PV.fmt(r):'—'};
 const rad=p=>Math.sqrt(p.area)*L.s*.56;
 const mrg=p=>Math.min(p.ext*L.s*.8,L.F.w/2,L.F.h/2);
 const thrJ=()=>clamp(.38*Math.sqrt(meanA)*L.s,15,30);
 const count=()=>{$('#cnt').textContent=VIDEO?FIX.P.length:P.filter(p=>p.g.P.length>1).length;$('#tot').textContent=P.length};
 /* --- geometry: every group of joined pieces has one frame — C is where the middle of the whole ring would be on the screen, th is its turn.
    In the video start the laid part of the ring is a fixed group (FIX): pieces that click into it stay there. --- */
 const F0=()=>({x:L.cx,y:L.cy});
 const hA=p=>({x:p.hx,y:p.hy});
 function atT(C,th,m,ax,ay){const c=Math.cos(th),n=Math.sin(th),u=m*(ax-DC)*L.s,v=(ay-DC)*L.s;return{x:C.x+c*u-n*v,y:C.y+n*u+c*v}}
 const mir=g=>g.P.length===1&&!g.P[0].up?-1:1; // only a single piece can lie with its back up (it is seen mirrored)
 const at=(g,a)=>atT(g.C,g.th,mir(g),a.x,a.y);
 function place(g,a,A,th){g.th=ang(th);const B=atT({x:0,y:0},g.th,mir(g),a.x,a.y);g.C={x:A.x-B.x,y:A.y-B.y}}
 const cen=g=>{let x=0,y=0;g.P.forEach(p=>{x+=p.hx;y+=p.hy});return{x:x/g.P.length,y:y/g.P.length}};
 const tr=p=>p.son?{C:solT.C,th:solT.th,m:1}:{C:p.g.C,th:p.g.th,m:p.up?1:-1};
 /* --- layout: the barrel on top (phone) or on the left (wide screen); the floor around it takes the pieces --- */
 function layout(){const w=Math.max(280,Math.floor(stg.clientWidth||340)),vh=window.innerHeight||800;
  const sw=2*RB,sh=2*RB,A=M.area*1.9,m=8,bm=4,gap=8,solve=(b,c)=>(-b+Math.sqrt(b*b+4*A*c))/(2*A);
  const Hp=Math.round(Math.max(440,Math.min(vh-96,w*2.05))),Wf=w-2*m;
  const sP=Math.min(solve(Wf*sh,Wf*(Hp-2*bm-gap-2*m)),(w-2*m-2*bm)/sw,1);
  const Hl=Math.round(Math.max(300,Math.min(vh-64,w*.92)));
  const sL=Math.min(solve(sw*(Hl-2*m),Math.max(1,(w-2*bm-gap-3*m)*(Hl-2*m))),(Hl-2*m-2*bm)/sh,1);
  const land=w>=520&&(sL>sP*1.04||vh<600),s=land?sL:sP,
   // on a narrow screen the floor gets no taller than the loose pieces need (fewer pieces in the video start)
   h=land?Hl:Math.min(Hp,Math.round(sh*sP+2*bm+gap+2*m+Math.max(190,A*sP*sP/Wf*1.5))),bw=sw*s+2*bm,bh=sh*s+2*bm;let B,F;
  if(land){B={x:m,y:Math.round((h-bh)/2),w:bw,h:bh};F={x:m+bw+gap,y:m,w:w-bw-gap-2*m,h:h-2*m}}
  else{B={x:Math.round((w-bw)/2),y:m,w:bw,h:bh};F={x:m,y:m+bh+gap,w:w-2*m,h:h-bh-gap-2*m}}
  const cx=B.x+B.w/2,cy=B.y+B.h/2;
  return{w,h,s,land,B,F,cx,cy,ox:cx-DC*s,oy:cy-DC*s}}
 function setup(){dpr=Math.min(2.5,window.devicePixelRatio||1);L=layout();W=L.w;H=L.h;
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.height=H+'px';
  const k=L.s*dpr>1.02?2:1;if(k!==artK){free(ART);free(BACK);ART=seaRing(k);BACK=backArt(k);artK=k}
  P.forEach(renderPiece);buildBase();if(SIL){free(SIL.c);SIL=null}if(FIX)FIX.C=F0()}
 function freePiece(p){free(p.cv);free(p.bk);free(p.sh);if(p.tc)Object.values(p.tc).forEach(free);p.cv=p.bk=p.sh=null;p.tc={}}
 // sprites of one piece: front (the picture), back (grey) and the shadow, all unturned; (ax,ay) is the anchor inside the sprite
 function renderPiece(p){freePiece(p);const s=L.s,r=s*dpr,pd=3,TX=(L.ox+p.bx0*s)*dpr,TY=(L.oy+p.by0*s)*dpr,fx=Math.floor(TX)-pd,fy=Math.floor(TY)-pd;
  const w=Math.ceil((p.bx1-p.bx0)*r+TX-fx)+pd,h=Math.ceil((p.by1-p.by0)*r+TY-fy)+pd,pp=polyPath(p.poly),ed=new Path2D(pp);
  ed.moveTo(DC+RO,DC);ed.arc(DC,DC,RO,0,TAU);ed.moveTo(DC+RI,DC);ed.arc(DC,DC,RI,0,TAU);
  const draw=(src,light,dark)=>{const c=mk(w,h),x=c.getContext('2d');x.translate(TX-fx,TY-fy);x.scale(r,r);x.translate(-p.bx0,-p.by0);
   x.save();x.clip(pp);x.drawImage(src,0,0,DW,DW);x.globalCompositeOperation='source-atop';x.lineJoin='round';
   x.strokeStyle=light;x.lineWidth=3.6/s;x.stroke(ed);x.strokeStyle=dark;x.lineWidth=1.6/s;x.stroke(ed);x.restore();return c};
  p.cv=draw(ART,'rgba(255,255,255,.6)','rgba(38,52,66,.55)');p.bk=draw(BACK,'rgba(255,255,255,.22)','rgba(28,32,38,.6)');
  p.ax=(L.ox+p.hx*s)*dpr-fx;p.ay=(L.oy+p.hy*s)*dpr-fy;
  const sb=Math.ceil(6*dpr),sc=mk(w+2*sb,h+2*sb),sx=sc.getContext('2d'),off=w+2*sb+40;
  sx.shadowColor='rgba(0,0,0,.6)';sx.shadowBlur=sb*.9;sx.shadowOffsetX=off;sx.drawImage(p.cv,sb-off,sb);p.sh=sc;p.sb=sb;p.tc={}}
 function tint(p,col){if(p.tc[col])return p.tc[col];const c=mk(p.cv.width,p.cv.height),x=c.getContext('2d');x.drawImage(p.cv,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);return p.tc[col]=c}
 function buildBase(){free(BASE);BASE=mk(cv.width,cv.height);const x=BASE.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);const r=xs(77);
  // rubber gym floor: dark tiles with coloured flecks
  x.fillStyle='#2a2c30';x.fillRect(0,0,W,H);const T=Math.max(96,Math.round(W/4));
  for(let ty=0;ty<H;ty+=T)for(let tx=0;tx<W;tx+=T){x.fillStyle=`rgba(255,255,255,${(.012+r()*.03).toFixed(3)})`;x.fillRect(tx,ty,T,T)}
  for(let i=0,n=Math.round(W*H/70);i<n;i++){const c=r();x.fillStyle=c<.05?'rgba(90,150,215,.55)':c<.09?'rgba(210,90,70,.5)':c<.13?'rgba(240,200,80,.4)':c<.55?'rgba(255,255,255,.07)':'rgba(0,0,0,.28)';const z=1+r()*1.6;x.fillRect(r()*W,r()*H,z,z)}
  x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=1.2;x.beginPath();for(let ty=T;ty<H;ty+=T){x.moveTo(0,ty);x.lineTo(W,ty)}for(let tx=T;tx<W;tx+=T){x.moveTo(tx,0);x.lineTo(tx,H)}x.stroke();
  // the barrel top: black rim, green lid with ridges
  const s=L.s,cx=L.cx,cy=L.cy,Rr=RB*s,Rl=(RB-13)*s;
  x.save();x.shadowColor='rgba(0,0,0,.65)';x.shadowBlur=16*dpr;x.shadowOffsetY=5*dpr;x.beginPath();x.arc(cx,cy,Rr,0,TAU);x.fillStyle='#141517';x.fill();x.restore();
  let g=x.createRadialGradient(cx-Rr*.3,cy-Rr*.4,Rr*.2,cx,cy,Rr);g.addColorStop(0,'#45484c');g.addColorStop(.8,'#1b1c1f');g.addColorStop(1,'#0d0e10');x.beginPath();x.arc(cx,cy,Rr,0,TAU);x.fillStyle=g;x.fill();
  g=x.createRadialGradient(cx-Rl*.35,cy-Rl*.45,Rl*.05,cx,cy,Rl);g.addColorStop(0,'#33a463');g.addColorStop(1,'#196a3b');x.beginPath();x.arc(cx,cy,Rl,0,TAU);x.fillStyle=g;x.fill();
  x.lineWidth=Math.max(1,1.6*s);for(const f of[.985,.955]){x.strokeStyle='rgba(0,0,0,.22)';x.beginPath();x.arc(cx,cy,Rl*f,0,TAU);x.stroke();x.strokeStyle='rgba(255,255,255,.1)';x.beginPath();x.arc(cx,cy,Rl*f-1.2,0,TAU);x.stroke()}
  // the tray: a light ring slightly wider than the picture, with the grey recess for the pieces
  const ring=(a,b)=>{const q=new Path2D();q.arc(cx,cy,a,0,TAU);q.moveTo(cx+b,cy);q.arc(cx,cy,b,0,TAU,true);return q};
  x.save();x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=6*dpr;x.shadowOffsetY=2*dpr;x.fillStyle='#dfe2e5';x.fill(ring((RO+8)*s,(RI-6)*s),'evenodd');x.restore();
  const rec=ring(RO*s,RI*s);x.fillStyle='#a7adb3';x.fill(rec,'evenodd');
  x.save();x.clip(rec,'evenodd');const fl=xs(5);for(let i=0;i<900;i++){const a=fl()*TAU,d=(RI+fl()*(RO-RI))*s;x.fillStyle=fl()<.5?'rgba(255,255,255,.12)':'rgba(0,0,0,.08)';x.fillRect(cx+Math.cos(a)*d,cy+Math.sin(a)*d,1.2,1.2)}
  x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=7*dpr;x.shadowOffsetY=1.5*dpr;x.lineWidth=8;x.strokeStyle='#000';x.beginPath();x.arc(cx,cy,RO*s+4,0,TAU);x.stroke();x.beginPath();x.arc(cx,cy,RI*s-4,0,TAU);x.stroke();x.restore();
  if(FX){const T=dx=>x.setTransform(dpr*s,0,0,dpr*s,L.ox*dpr+dx,L.oy*dpr),D=cv.width+200;
   // the laid pieces cast a soft shadow into the empty places (the shape is drawn off the canvas, only its shadow lands)
   x.save();T(0);x.clip(FX.holes);T(-D);x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=5*dpr;x.shadowOffsetX=D+1.8*dpr;x.shadowOffsetY=2.4*dpr;x.fillStyle='#000';x.fill(FX.region,'evenodd');x.restore();
   // the laid pieces: the picture with the same thin seams as the loose ones
   x.save();T(0);x.clip(FX.region,'evenodd');x.drawImage(ART,0,0,DW,DW);x.lineJoin='round';
   x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=3.6/s;x.stroke(FX.seams);x.strokeStyle='rgba(38,52,66,.55)';x.lineWidth=1.6/s;x.stroke(FX.seams);x.restore();
   x.setTransform(dpr,0,0,dpr,0,0)}}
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
 // what lies lowest: the parts in the ring (against the wall or laid), then the loose ones in the order they were touched; the one in the hand on top
 function order(){const o=G.slice().sort((a,b)=>(a.anch?0:1)-(b.anch?0:1)||a.z-b.z);if(drag&&drag.moved){const i=o.indexOf(drag.g);if(i>=0){o.splice(i,1);o.push(drag.g)}}return o}
 // the pale sample: in the video start only in the empty places; on the empty ring turned like the biggest assembled part
 function drawSil(){const th=refT().th,D=Math.ceil(2*(RO+2)*L.s*dpr);
  if(!SIL||SIL.th!==th||SIL.D!==D||SIL.ak!==artK){if(SIL)free(SIL.c);const c=mk(D,D),x=c.getContext('2d'),k=L.s*dpr;x.translate(D/2,D/2);x.rotate(th);x.scale(k,k);x.translate(-DC,-DC);
   if(FX)x.clip(FX.holes);else x.clip(RING,'evenodd');x.drawImage(ART,0,0,DW,DW);SIL={c,th,D,ak:artK}}
  ctx.save();ctx.globalAlpha=.24;ctx.drawImage(SIL.c,L.cx-D/2/dpr,L.cy-D/2/dpr,D/dpr,D/dpr);ctx.restore()}
 function frame(){raf=0;if(!cv.isConnected)return;const now=performance.now();let more=false;
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(BASE,0,0);ctx.setTransform(dpr,0,0,dpr,0,0);
  if(sil&&!done)drawSil();
  if(hint&&(now-hint.t0>4200||!G.includes(hint.g)||done||solMode))hint=null;
  const pulse=hint?.5+.5*Math.sin((now-hint.t0)/170):0;
  if(hint){ctx.globalAlpha=.22+.45*pulse;hint.g.P.forEach(p=>{const A=atT(hint.T.C,hint.T.th,1,p.hx,p.hy);spr(ctx,p,tint(p,'#ffd24a'),A.x,A.y,hint.T.th,1,1,1)});ctx.globalAlpha=1;more=true}
  order().forEach(g=>{const lift=!!(drag&&drag.g===g&&drag.moved),sc=lift?(g.P.length>1?1.025:1.05):1,pv=lift?drag.pt:null,ps=[];
   g.P.forEach(p=>{if(p.son)return;const o=dpose(p,now);if(o.anim)more=true;if(lift){o.x=pv.x+(o.x-pv.x)*sc;o.y=pv.y+(o.y-pv.y)*sc}ps.push([p,o])});if(!ps.length)return;
   const hl=hint&&hint.g===g?'#ffd24a':g===sel&&!solMode&&!done?'#7fd6ff':null;
   if(hl){const w=hl==='#7fd6ff'?1.7:2+1.4*pulse;ctx.globalAlpha=hl==='#7fd6ff'?.9:.6+.4*pulse;for(const[dx,dy]of[[-w,0],[w,0],[0,-w],[0,w]])ps.forEach(([p,o])=>spr(ctx,p,tint(p,hl),o.x+dx,o.y+dy,o.th,o.m,o.fs,sc));ctx.globalAlpha=1}
   ps.forEach(([p,o])=>{if(g.anch&&!o.anim)return;const off=lift||o.anim?9:2.5;shd(ctx,p,o.x+off*.6,o.y+off,o.th,o.m,o.fs,sc)});
   ps.forEach(([p,o])=>spr(ctx,p,o.m>0?p.cv:p.bk,o.x,o.y,o.th,o.m,o.fs,sc))});
  if(solMode)solList.forEach(p=>{if(!p.son)return;const o=dpose(p,now);if(o.anim){more=true;shd(ctx,p,o.x+5,o.y+8,o.th,o.m,o.fs,1)}spr(ctx,p,p.cv,o.x,o.y,o.th,1,o.fs,1)});
  flash=flash.filter(f=>{const a=1-(now-f.t0)/450;if(a<=0)return false;const o=dpose(f.p,now);ctx.globalAlpha=Math.min(1,a)*.6;spr(ctx,f.p,tint(f.p,'#ffffff'),o.x,o.y,o.th,o.m,o.fs,1);ctx.globalAlpha=1;more=true;return true});
  if(shineT){const t=(now-shineT)/1400;if(t<1){ctx.save();ctx.translate(L.ox,L.oy);ctx.scale(L.s,L.s);ctx.clip(RING,'evenodd');const bx=-300+t*1300,g=ctx.createLinearGradient(bx,0,bx+300,140);
    g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.6)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,DW,DW);ctx.restore();more=true}else shineT=0}
  if(more)kick()}
 /* --- pieces on the floor --- */
 function scatter(gs){const F=L.F,put=[];
  const it=PV.shuffle(gs.slice()).map(g=>{const p=g.P[0];g.z=++zc;return{g,p,r:rad(p),e:mrg(p),cx:0,cy:0}}),cl=q=>{q.cx=clamp(q.cx,F.x+q.e,F.x+Math.max(q.e,F.w-q.e));q.cy=clamp(q.cy,F.y+q.e,F.y+Math.max(q.e,F.h-q.e))};
  it.forEach(q=>{let best=null,bs=-1;for(let t=0;t<40;t++){const cx=F.x+q.e+Math.random()*Math.max(0,F.w-2*q.e),cy=F.y+q.e+Math.random()*Math.max(0,F.h-2*q.e);let sc=1e9;
   put.forEach(o=>{sc=Math.min(sc,Math.hypot(o.cx-cx,o.cy-cy)/(o.r+q.r))});if(sc>bs){bs=sc;best=[cx,cy]}if(sc>1.1)break}q.cx=best[0];q.cy=best[1];put.push(q)});
  for(let k=0;k<80;k++){let mv=false;for(let a=0;a<it.length;a++)for(let b=a+1;b<it.length;b++){const A=it[a],B=it[b];let dx=B.cx-A.cx,dy=B.cy-A.cy;const d=Math.hypot(dx,dy)||.01,need=(A.r+B.r)*.96;
    if(d<need){const f=(need-d)/2;dx/=d;dy/=d;if(d<.02){dx=Math.random()-.5;dy=Math.random()-.5}A.cx-=dx*f;A.cy-=dy*f;B.cx+=dx*f;B.cy+=dy*f;mv=true}}
   it.forEach(cl);if(!mv)break}
  it.forEach(q=>place(q.g,hA(q.p),{x:q.cx,y:q.cy},q.g.th))}
 /* --- how the parts fit: to each other, to the laid part (video start), and to the round walls of the tray --- */
 // what the picture is turned like: the laid part in the video start; else the biggest part against the wall (or the biggest assembled part)
 function refT(){if(VIDEO)return{g:FIX,C:F0(),th:0};let best=null,bs=-1;G.forEach(g=>{if(!g.anch&&g.P.length<2)return;const sc=(g.anch?1e6:0)+g.P.length;if(sc>bs){bs=sc;best=g}});
  return best?{g:best,C:best.anch?F0():{x:best.C.x,y:best.C.y},th:best.th}:{g:null,C:F0(),th:0}}
 // a neighbour in another part (or the laid part) whose common edge is right here, turned (almost) the same way
 function joinFit(g){if(g.lock||mir(g)<0)return null;let best=null,bd=thrJ();
  g.P.forEach(p=>{p.nb.forEach(j=>{const h=P[j].g;if(h===g||mir(h)<0||Math.abs(ang(h.th-g.th))>TOLA)return;
    const c=p.ct[j],a=at(g,c),b=at(h,c),d=Math.hypot(a.x-b.x,a.y-b.y);if(d<=bd){bd=d;best={h,d}}});
   if(FIX&&p.ctF&&Math.abs(ang(g.th-FIX.th))<=TOLA){const a=at(g,p.ctF),b=at(FIX,p.ctF),d=Math.hypot(a.x-b.x,a.y-b.y);if(d<=bd){bd=d;best={h:FIX,d}}}});
  return best}
 const edgeMid=g=>{const o=g.P.filter(p=>p.outer||p.inner);if(!o.length)return null;let x=0,y=0;o.forEach(p=>{x+=p.hx;y+=p.hy});return{x:x/o.length,y:y/o.length}};
 // a part with a piece from the outer or inner edge lies against the round wall: anywhere around the circle, at the right distance from the middle and facing the right way
 function wallFit(g){if(VIDEO||mir(g)<0)return null;const c=edgeMid(g);if(!c)return null;const f=F0(),t=thrJ(),ra=Math.hypot(c.x-DC,c.y-DC);
  if(ra<.25*RO)return Math.hypot(g.C.x-f.x,g.C.y-f.y)<=t?{C:f,th:g.th}:null;
  const A=at(g,c);if(Math.abs(Math.hypot(A.x-f.x,A.y-f.y)-ra*L.s)>t)return null;
  const d=ang(Math.atan2(A.y-f.y,A.x-f.x)-Math.atan2(c.y-DC,c.x-DC)-g.th);return Math.abs(d)<=TOLA?{C:f,th:ang(g.th+d)}:null}
 // why a dropped piece did not click: it lies right but is turned or with its back up
 function nearMiss(g){const m=mir(g),t=thrJ()*1.3;
  for(const p of g.P){for(const j of p.nb){const h=P[j].g;if(h===g||mir(h)<0)continue;const a=at(g,hA(p)),b=at(h,hA(p));
    if(Math.hypot(a.x-b.x,a.y-b.y)<=t&&(m<0||Math.abs(ang(h.th-g.th))>TOLA))return m<0?'back':'turned'}
   if(FIX&&p.ctF){const a=at(g,hA(p)),b=at(FIX,hA(p));if(Math.hypot(a.x-b.x,a.y-b.y)<=t&&(m<0||Math.abs(ang(g.th))>TOLA))return m<0?'back':'turned'}}
  if(VIDEO)return null;const c=edgeMid(g);if(!c||g.anch)return null;const ra=Math.hypot(c.x-DC,c.y-DC);if(ra<.25*RO)return null;const A=at(g,c),f=F0();
  return Math.abs(Math.hypot(A.x-f.x,A.y-f.y)-ra*L.s)<=thrJ()?(m<0?'back':'wall'):null}
 // two parts become one: the one that is less settled (not laid, not at the wall, smaller, or the one just dropped) moves onto the other
 const fixd=g=>(g.lock?1e9:0)+(g.anch?1e6:0)+g.P.length;
 function merge(a,b){const keep=fixd(b)>=fixd(a)?b:a,oth=keep===a?b:a,now=performance.now();
  glide(oth.P,cen(oth),160);oth.P.forEach(p=>{p.g=keep;keep.P.push(p);flash.push({p,t0:now})});
  G=G.filter(x=>x!==oth);keep.z=Math.max(keep.z,oth.z);if(sel===oth)sel=keep;if(hint&&(hint.g===oth||hint.g===keep))hint=null;return keep}
 function afterMove(g,how){if(done||solMode)return'free';let res='free';
  for(let it=0;it<200;it++){const j=joinFit(g);if(j){g=merge(g,j.h);res=g.lock?'laid':'join';continue}
   if(!g.anch){const w=wallFit(g);if(w){glide(g.P,cen(g),170);g.C=w.C;g.th=w.th;g.anch=true;if(res==='free')res='wall';continue}}break}
  if(res!=='free'){play('click');setSel(null)}else if(how==='drop')play('thud');
  if(res==='laid')msg('Щрак! Частта легна на мястото си в пръстена.','ok');
  else if(res==='join')msg(`Щрак! Частите пасват една към друга${g.P.length>2?` — вече са ${g.P.length} заедно`:''}.`,'ok');
  else if(res==='wall')msg(g.P.length>1?'Групата застана до стената на пръстена.':'Частта застана до стената на пръстена.','ok');
  else if(how==='drop'){const nm=nearMiss(g);msg(nm==='back'?'Тази част е с гърба нагоре — докосни я, за да я обърнеш.':nm==='turned'?'Почти — мястото е точно, но частта е завъртена накриво. Докосни я, за да я завъртиш.':nm==='wall'?'Частта е до стената, но ръбът ѝ не гледа към стената — докосни я, за да я завъртиш.':'')}
  count();check();kick();return done?'done':res}
 /* --- turning and flipping --- */
 function setSel(g){sel=g&&G.includes(g)&&!g.lock?g:null;const ok=!!sel&&!solMode&&!done;$('#rl').disabled=$('#rr').disabled=!ok;$('#fl').disabled=!(ok&&sel.P.length===1);
  $('#tl').textContent=!sel?'Докосни част, за да я избереш.':sel.P.length>1?`Избрани са ${sel.P.length} свързани части${sel.anch?' до стената':''}.`:!sel.P[0].up?'Избраната част е с гърба нагоре.':sel.anch?'Избраната част е до стената на пръстена.':'Избраната част е с картинката нагоре.'}
 // a quarter turn: a part at the wall turns around the middle of the ring (it slides along the wall), a loose one around its own middle
 function turn(g,d){if(!g||g.lock||!G.includes(g)||solMode||done)return;const c=g.anch?{x:DC,y:DC}:cen(g),A=at(g,c);glide(g.P,c,150);place(g,c,A,g.th+d*QT);play('turn');setSel(g);afterMove(g,'turn')}
 function flipP(p,quiet){const g=p.g;if(!g||g.lock||g.P.length!==1||solMode||done)return;p.an=null;const A=at(g,hA(p));p.fl={t0:performance.now(),C:{x:g.C.x,y:g.C.y},th:g.th,m:mir(g)};
  p.up=!p.up;g.anch=false;place(g,hA(p),A,-g.th);if(!quiet)play('flip');setSel(g);kick();if(p.up&&!quiet)afterMove(g,'flip')}
 function tap(g,p){if(g.P.length===1&&!p.up){flipP(p);return}
  if(g.anch){msg(g.P.length>1?'Тези части са до стената на пръстена. Плъзни ги, ако искаш да ги преместиш.':'Частта е до стената на пръстена. Плъзни я, ако искаш да я преместиш.');return}
  turn(g,1)}
 /* --- game --- */
 function newGame(){if(solMode)solEnd(true);drag=null;cv.classList.remove('gr');
  const seed=(Math.random()*2147483647)|0;P.forEach(freePiece);
  P=cut(M,N,seed).map(p=>Object.assign(p,{area:p.cnt*16,g:null,an:null,fl:null,son:false,up:true,tc:{}}));
  meanA=P.reduce((s,p)=>s+p.area,0)/P.length;zc=0;
  FX=VIDEO?fixedPaths(fixedCut(M,N,seed)):null;FIX=VIDEO?{P:[],C:{x:0,y:0},th:0,anch:true,lock:true,z:-1}:null;
  // like in the video: most pieces lie picture-down, and all are turned at random
  G=P.map(p=>{if(fd)p.up=Math.random()<.2;const g={P:[p],C:{x:0,y:0},th:rt?ang(Math.floor(Math.random()*4)*QT):0,anch:false,z:0};p.g=g;return g});
  const loose=G.slice();if(FIX)G.unshift(FIX);
  done=false;hints=0;helped=sil;hint=null;shineT=0;flash=[];solT=null;$('#hc').textContent=0;
  setup();scatter(loose);count();showRec();tm.reset();setSel(null);
  view.querySelectorAll('#nb .btn').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===N));
  msg(VIDEO?`Пръстенът е подреден наполовина, както във видеото. Останалите ${P.length} части лежат около бидона${fd?', повечето с гърба нагоре — докосни сива част, за да я обърнеш':''}. Пускай ги свободно — прищракват, когато легнат точно до подредените или една до друга.`:`${N} части лежат около бидона${fd?', повечето с гърба нагоре — докосни сива част, за да я обърнеш':''}. Пускай ги свободно в пръстена — съседните прищракват една към друга, а тези от ръба застават до стената, където и да е по кръга.`);kick()}
 function check(){if(done||solMode)return;if(VIDEO?FIX.P.length!==P.length:(G.length!==1||G[0].P.length!==P.length))return;
  const g=VIDEO?FIX:G[0];done=true;hint=null;if(!g.anch){glide(g.P,cen(g),450);g.C=F0();g.anch=true}
  const t=tm.stop();PV.markDone(meta.id);setSel(null);
  const R=recs(),k=rkey(),old=R[k],nr=!helped&&(!old||t<old);if(nr){R[k]=t;PV.store.set('dnRec2',R)}showRec();
  shineT=performance.now();play('win');msg(VIDEO?'Празните места са запълнени!':'Поничката е подредена!','ok');kick();
  setTimeout(()=>{if(cv.isConnected&&done)PV.win(`${VIDEO?'Празните места са запълнени: ':''}${P.length} части за ${PV.fmt(t)}${hints?`, подсказки: ${hints}`:''}.${helped?' С помощ — без рекорд.':nr?' Нов рекорд!':''}`,newGame)},1500)}
 /* --- pointer --- */
 function loc(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
 // screen point → picture point of this piece (undo its turn, then its flip)
 function hit(p,X,Y){const T=tr(p),A=atT(T.C,T.th,T.m,p.hx,p.hy),c=Math.cos(T.th),n=Math.sin(T.th),dx=(X-A.x)/L.s,dy=(Y-A.y)/L.s;let u=c*dx+n*dy;const v=-n*dx+c*dy;if(T.m<0)u=-u;
  const ix=p.hx+u,iy=p.hy+v;if(ix<p.bx0||iy<p.by0||ix>=p.bx1||iy>=p.by1)return false;return M.al[(iy|0)*DW+(ix|0)]>60&&pip(p.poly,ix,iy)}
 function pick(X,Y){const o=order();for(let k=o.length-1;k>=0;k--){if(o[k].lock)continue;for(const p of o[k].P)if(hit(p,X,Y))return p}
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
 $('#hn').onclick=()=>{if(solMode||done)return;settleAll();const T=refT(),R=T.g,c0=G.filter(g=>g!==R&&!g.lock);if(!c0.length)return;
  let h=sel&&sel!==R&&G.includes(sel)?sel:null;
  if(!h){let c=R?c0.filter(g=>g.P.some(p=>(R===FIX&&p.fx)||p.nb.some(j=>P[j].g===R))):[];if(!c.length)c=c0.filter(g=>g.P.some(p=>p.outer||p.inner));if(!c.length)c=c0;
   const one=c.filter(g=>g.P.length===1);if(one.length)c=one;h=c[Math.floor(Math.random()*c.length)]}
  if(h.P.length===1&&!h.P[0].up)flipP(h.P[0],true);
  const q=cen(h),A=at(h,q);glide(h.P,q,240);place(h,q,A,T.th);h.anch=false;h.z=++zc;
  hints++;helped=true;$('#hc').textContent=hints;setSel(h);hint={g:h,T:{C:{x:T.C.x,y:T.C.y},th:T.th},t0:performance.now()};
  msg(h.P.length>1?'Светещите части са обърнати и завъртени правилно — плъзни ги на светещото място.':'Светещата част е обърната и завъртена правилно — плъзни я на светещото място.','ok');kick()};
 function solShow(){$('#sbl').textContent=solK?`Част ${solK} от ${solList.length}`:`Решение: остават ${solList.length} части, по часовниковата стрелка`;
  $('#sp').disabled=!solK;$('#sn').disabled=$('#sa').disabled=solK>=solList.length;
  solList.forEach((p,k)=>{const on=k<solK;if(on!==p.son){glide([p],hA(p),260);p.son=on}});kick()}
 function solStart(){if(solMode||done)return;settleAll();const T=refT(),R=T.g&&T.g.anch?T.g:null,left=P.filter(p=>p.g!==R);if(!left.length)return;
  solT={C:F0(),th:T.th};solMode=true;helped=true;hint=null;setSel(null);
  const sa=p=>((p.ang+solT.th)%TAU+TAU)%TAU;solList=left.slice().sort((a,b)=>sa(a)-sa(b));solK=0;
  $('#sb').classList.add('on');$('#mb').hidden=true;$('#tb').hidden=true;msg(VIDEO?'Натискай „Следваща част“ — частите отиват на местата си една по една.':'Натискай „Следваща част“ — частите отиват на местата си една по една, завъртяно като сглобеното досега.');solShow()}
 function solEnd(quiet){if(!solMode)return;solMode=false;P.forEach(p=>{if(p.son){if(!quiet)glide([p],hA(p),260);p.son=false}});
  $('#sb').classList.remove('on');$('#mb').hidden=false;$('#tb').hidden=false;setSel(null);if(!quiet)msg('Частите са там, където ги остави.');kick()}
 $('#so').onclick=solStart;$('#sx').onclick=()=>solEnd(false);
 $('#sn').onclick=()=>{if(solK<solList.length){solK++;solShow()}};$('#sp').onclick=()=>{if(solK>0){solK--;solShow()}};$('#sa').onclick=()=>{solK=solList.length;solShow()};
 $('#nw').onclick=newGame;
 $('#nb').onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;N=+b.dataset.n;PV.store.set(NK,N);newGame()};
 $('#fd').checked=fd;$('#fd').onchange=()=>{fd=$('#fd').checked;PV.store.set('dnFd',fd);newGame()};
 $('#rt').checked=rt;$('#rt').onchange=()=>{rt=$('#rt').checked;PV.store.set('dnRt',rt);newGame()};
 $('#sl').checked=sil;$('#sl').onchange=()=>{sil=$('#sl').checked;PV.store.set('dnSil',sil);if(sil&&!done)helped=true;kick();
  msg(sil?'Бледият образец е включен — тази игра вече е с помощ и няма да се запише като рекорд.':'Образецът е скрит.')};
 $('#sd').checked=snd;$('#sd').onchange=()=>{snd=$('#sd').checked;PV.store.set('dnSnd',snd)};
 /* --- resize: only when the width changes (the phone's address bar must not reshuffle anything); every part keeps its place --- */
 let rzT=0;const relayout=()=>{if(!cv.isConnected)return;const w=Math.floor(stg.clientWidth||340);if(w===W&&Math.min(2.5,window.devicePixelRatio||1)===dpr)return;
  if(solMode)solEnd(true);if(drag){drag.g.C=drag.C0;drag.g.anch=drag.an0;drag=null;cv.classList.remove('gr')}settleAll();
  const o=L,was=L.land,info=G.filter(g=>g.P.length).map(g=>{const c=cen(g),A=at(g,c);return{g,c,A,inB:Math.hypot(A.x-o.cx,A.y-o.cy)<RB*o.s}});
  setup();const k=L.s/o.s,loose=[];
  info.forEach(({g,c,A,inB})=>{if(g.anch){g.C=F0();return}
   if(inB)place(g,c,{x:L.cx+(A.x-o.cx)*k,y:L.cy+(A.y-o.cy)*k},g.th);
   else{place(g,c,{x:L.F.x+clamp((A.x-o.F.x)/o.F.w,0,1)*L.F.w,y:L.F.y+clamp((A.y-o.F.y)/o.F.h,0,1)*L.F.h},g.th);if(g.P.length===1)loose.push(g)}});
  // the floor turned from a column into a strip (or back): spread the loose pieces again instead of squeezing them
  if(L.land!==was&&loose.length)scatter(loose);kick()};
 const onRz=()=>{if(!cv.isConnected){window.removeEventListener('resize',onRz);return}clearTimeout(rzT);rzT=setTimeout(relayout,120)};
 window.addEventListener('resize',onRz);
 if(window.ResizeObserver){const ro=new ResizeObserver(()=>{if(!cv.isConnected){ro.disconnect();return}onRz()});ro.observe(stg)}
 newGame();
 view.__dn={VIDEO,M,get FX(){return FX},get FIX(){return FIX},get P(){return P},get G(){return G},get L(){return L},get done(){return done},get solMode(){return solMode},get helped(){return helped},get sel(){return sel},get dpr(){return dpr},get hint(){return hint},
  refT,thrJ,at,cen,hit,pick,newGame,settleAll,
  tpose:(p,T)=>atT(T.C,T.th,1,p.hx,p.hy),
  lpose:p=>{const T=tr(p);return Object.assign(atT(T.C,T.th,T.m,p.hx,p.hy),{th:T.th,m:T.m})},
  flip:i=>flipP(P[i]),turn:(i,d)=>turn(P[i].g,d),
  dropAt(i,x,y,th){const p=P[i],g=p.g;if(g.lock)return'locked';place(g,hA(p),{x,y},th==null?g.th:th);g.anch=false;g.z=++zc;return afterMove(g,'drop')}};
}
window.PVREG('donut',mount);window.PVREG('donut-video',mount);
})();
