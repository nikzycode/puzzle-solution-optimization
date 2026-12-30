{
const PV=window.PV;
// Threaded wall, as in the show: a wall 4 columns wide and 6 rows high, built from blue blocks of different shapes that are
// lowered onto square posts standing on a base plate. A column is two half-columns (hu) wide, so a block may be offset by half
// a column. The four posts stand at the column centres, i.e. on the hu lines 1,3,5,7. A post that passes through the middle
// of a block needs a round through-hole; a post on a block's side edge needs a half-groove (two neighbours' grooves close
// around the post). A painted picture runs across all front faces; the seams show where each block ends.
const U=.12,RH=.16,D=.24,NX=8,NY=6,Y0=.04,POSTS=[1,3,5,7],PS=.046,HR=.036,TOPY=Y0+NY*RH,G=9.81;
const LAY=['AAABBBCC','DDEEFFCC','DDEGGGHH','IIIGJJHH','IKKKJJLL','MMNNNOOO'];
function parse(){const m={};LAY.forEach((row,ri)=>[...row].forEach((ch,x)=>{(m[ch]=m[ch]||[]).push([x,NY-1-ri])}));
 return Object.keys(m).sort().map((k,i)=>{const c=m[k],xs=c.map(v=>v[0]),ys=c.map(v=>v[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)+1-x0,h=Math.max(...ys)+1-y0;
  const rows=[];for(let ly=0;ly<h;ly++){const r=[];c.filter(v=>v[1]-y0===ly).map(v=>v[0]-x0).sort((a,b)=>a-b).forEach(x=>{const l=r[r.length-1];if(l&&l[1]===x)l[1]=x+1;else r.push([x,x+1])});rows.push(r)}
  const holes=rows.map(r=>{const s=[];for(const[a,b]of r)for(const P of POSTS){const q=P-x0;if(q>=a&&q<=b)s.push(q)}return s});
  return{k,i,cells:c,x0,y0,w,h,rows,holes}})}
// 24 axis-aligned orientations; world = M * local. Buttons rotate about world axes.
const mul=(a,b)=>{const r=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++){let s=0;for(let k=0;k<3;k++)s+=a[i*3+k]*b[k*3+j];r.push(s)}return r};
const RY=[0,0,-1,0,1,0,1,0,0],RX=[1,0,0,0,0,-1,0,1,0],RZ=[0,-1,0,1,0,0,0,0,1],GEN=[RY,RX,RZ],BTN=['↻ Завърти','⤵ Обърни','⟲ Наклони'];
const ORI=[[1,0,0,0,1,0,0,0,1]];for(let i=0;i<ORI.length;i++)for(const M of GEN){const m=mul(M,ORI[i]);if(!ORI.some(o=>o+''===m+''))ORI.push(m)}
const oi=m=>ORI.findIndex(o=>o+''===m+''),NEXT=ORI.map(o=>GEN.map(M=>oi(mul(M,o))));
function path(o){const prev=new Map([[o,null]]),q=[o];while(q.length){const a=q.shift();if(a===0)break;NEXT[a].forEach((b,g)=>{if(!prev.has(b)){prev.set(b,[a,g]);q.push(b)}})}
 const seq=[];let c=0;while(prev.get(c)){const[a,g]=prev.get(c);seq.unshift(g);c=a}return seq}
// shape of a block as it hangs over the wall in orientation o (only if its holes are vertical and its face looks front/back)
function shape(p,o){const m=ORI[o];if(Math.abs(m[0])!==1||Math.abs(m[4])!==1)return null;const sx=m[0],sy=m[4],{w,h}=p,rows=[],holes=[];
 for(let ly=0;ly<h;ly++){const sl=sy>0?ly:h-1-ly;rows[ly]=p.rows[sl].map(([a,b])=>sx>0?[a,b]:[w-b,w-a]);holes[ly]=p.holes[sl].map(q=>sx>0?q:w-q)}return{w,h,rows,holes}}
function tryFit(p,o,hx,occ){const s=shape(p,o);if(!s)return{err:'axis'};if(hx<0||hx+s.w>NX)return{err:'out',s};
 for(let ly=0;ly<s.h;ly++)for(const[a,b]of s.rows[ly])for(const P of POSTS){const q=P-hx;if(q>=a&&q<=b&&!s.holes[ly].includes(q))return{err:'post',s,hx}}
 const free=y=>s.rows.every((r,ly)=>r.every(([a,b])=>{for(let x=a;x<b;x++){const Y=y+ly;if(Y<NY&&occ[Y][hx+x]>=0)return false}return true}));
 let y=NY;while(y>0&&free(y-1))y--;if(y+s.h>NY)return{err:'tall',s,hx,y};
 const cells=[];s.rows.forEach((r,ly)=>r.forEach(([a,b])=>{for(let x=a;x<b;x++)cells.push([hx+x,y+ly])}));return{s,hx,y,cells}}
// ---------- the painting (original art: a sea serpent rising toward the sun) ----------
function serpent(g){
 const cr=(P,n)=>{const out=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;
  out.push([0,1].map(j=>.5*(2*p1[j]+(-p0[j]+p2[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t2+(-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t3)))}}out.push(P[P.length-1]);return out};
 const strip=(P,wf)=>{const pts=cr(P,14),L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const tot=L[L.length-1];
  return pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let tx=b[0]-a[0],ty=b[1]-a[1];const l=Math.hypot(tx,ty)||1;tx/=l;ty/=l;return{x:p[0],y:p[1],tx,ty,nx:-ty,ny:tx,w:wf(L[i]/tot)}})};
 const outline=(S,f1,f2)=>{const A=S.map(s=>[s.x+s.nx*s.w*f1,s.y+s.ny*s.w*f1]),B=S.map(s=>[s.x+s.nx*s.w*f2,s.y+s.ny*s.w*f2]).reverse();g.beginPath();[...A,...B].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath()};
 const body=(S,o)=>{// o: which side (+1/-1 along the normal) is the back with the fins
  g.fillStyle='#e8672c';g.strokeStyle='#5a1e0c';g.lineWidth=3;
  for(let i=4;i<S.length-4;i+=5){const a=S[i-2],m=S[i],b=S[i+2];g.beginPath();g.moveTo(a.x+a.nx*a.w*o*.9,a.y+a.ny*a.w*o*.9);g.lineTo(m.x+m.nx*m.w*1.75*o-m.tx*m.w*.35,m.y+m.ny*m.w*1.75*o-m.ty*m.w*.35);g.lineTo(b.x+b.nx*b.w*o*.9,b.y+b.ny*b.w*o*.9);g.closePath();g.fill();g.stroke()}
  outline(S,1,-1);g.fillStyle='#2e9b63';g.fill();
  outline(S,-.22*o,-.95*o);g.fillStyle='#d4e88a';g.fill();
  g.strokeStyle='rgba(110,120,30,.6)';g.lineWidth=2.5;for(let i=2;i<S.length;i+=3){const s=S[i];g.beginPath();g.moveTo(s.x-s.nx*s.w*o*.22,s.y-s.ny*s.w*o*.22);g.lineTo(s.x-s.nx*s.w*o*.95,s.y-s.ny*s.w*o*.95);g.stroke()}
  g.strokeStyle='rgba(8,64,36,.55)';g.lineWidth=2.5;for(let i=1;i<S.length;i+=2)for(const f of[0,.42,.8]){const s=S[i],a=Math.atan2(s.ty,s.tx);g.beginPath();g.arc(s.x+s.nx*s.w*o*f,s.y+s.ny*s.w*o*f,s.w*.2,a+Math.PI/2,a+Math.PI*1.5);g.stroke()}
  outline(S,1,-1);g.strokeStyle='#0d3b25';g.lineWidth=5;g.stroke()};
 const tail=strip([[870,840],[880,760],[915,700],[955,650],[978,600]],t=>32*(1-t)+5);body(tail,-1);
 const e=tail[tail.length-1],ea=Math.atan2(e.ty,e.tx);g.save();g.translate(e.x,e.y);g.rotate(ea);g.fillStyle='#e8672c';g.strokeStyle='#5a1e0c';g.lineWidth=3;g.beginPath();g.moveTo(-6,0);g.bezierCurveTo(10,-40,40,-46,56,-30);g.bezierCurveTo(40,-18,30,-6,30,0);g.bezierCurveTo(30,6,40,18,56,30);g.bezierCurveTo(40,46,10,40,-6,0);g.closePath();g.fill();g.stroke();g.restore();
 body(strip([[555,830],[585,710],[680,640],[775,695],[805,830]],t=>50+8*Math.sin(Math.PI*t)),-1);
 const neck=strip([[175,850],[140,720],[160,580],[235,470],[330,415],[420,385],[490,350]],t=>64-22*t);body(neck,-1);
 const h=neck[neck.length-1];g.save();g.translate(h.x,h.y);g.rotate(Math.atan2(h.ty,h.tx));
 g.fillStyle='#f0d9a0';g.strokeStyle='#4a3a18';g.lineWidth=3;
 for(const[oy,l]of[[-30,1],[-16,.75]]){g.beginPath();g.moveTo(12,oy+6);g.bezierCurveTo(-20,oy-20,-60,oy-40,-95*l,oy-44*l);g.bezierCurveTo(-55,oy-22,-25,oy-4,24,oy+14);g.closePath();g.fill();g.stroke()}
 g.fillStyle='#2e9b63';g.strokeStyle='#0d3b25';g.lineWidth=4;g.beginPath();g.moveTo(8,18);g.bezierCurveTo(60,30,110,52,150,72);g.lineTo(140,84);g.bezierCurveTo(95,76,50,58,-2,40);g.closePath();g.fill();g.stroke();
 g.fillStyle='#a8192e';g.beginPath();g.moveTo(30,14);g.lineTo(162,4);g.lineTo(146,68);g.bezierCurveTo(100,48,60,30,30,22);g.closePath();g.fill();
 g.fillStyle='#fffbea';for(let x=60;x<=148;x+=17){const y=11-x*.04;g.beginPath();g.moveTo(x,y);g.lineTo(x+8,y-.5);g.lineTo(x+4,y+15);g.closePath();g.fill()}
 for(let x=72;x<=136;x+=16){const y=36+(x-60)*.42;g.beginPath();g.moveTo(x,y+6);g.lineTo(x+8,y+8);g.lineTo(x+3,y-9);g.closePath();g.fill()}
 g.strokeStyle='#e0405a';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(60,28);g.bezierCurveTo(110,36,150,30,192,40);g.stroke();g.lineWidth=4;g.beginPath();g.moveTo(190,40);g.lineTo(206,29);g.moveTo(190,40);g.lineTo(205,53);g.stroke();
 g.fillStyle='#32a76b';g.strokeStyle='#0d3b25';g.lineWidth=4;g.beginPath();g.moveTo(-10,-40);g.bezierCurveTo(30,-58,90,-46,140,-26);g.bezierCurveTo(160,-20,172,-10,170,2);g.bezierCurveTo(140,10,80,14,30,16);g.bezierCurveTo(10,18,-6,30,-12,44);g.closePath();g.fill();g.stroke();
 g.strokeStyle='rgba(200,240,170,.6)';g.lineWidth=4;g.beginPath();g.moveTo(10,-40);g.bezierCurveTo(50,-48,100,-38,140,-22);g.stroke();
 g.fillStyle='#0d3b25';g.beginPath();g.ellipse(152,-12,7,4,-.3,0,7);g.fill();
 g.fillStyle='#ffd43a';g.strokeStyle='#0d3b25';g.lineWidth=3;g.beginPath();g.ellipse(62,-22,17,11,-.15,0,7);g.fill();g.stroke();g.fillStyle='#161616';g.beginPath();g.ellipse(64,-22,4,10,0,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(57,-26,3,0,7);g.fill();
 g.fillStyle='#e8672c';g.beginPath();g.moveTo(34,-34);g.bezierCurveTo(60,-50,86,-44,98,-33);g.bezierCurveTo(80,-38,60,-36,40,-27);g.closePath();g.fill();
 g.strokeStyle='#5a1e0c';g.lineWidth=3;g.beginPath();g.moveTo(0,0);g.lineTo(-42,-8);g.lineTo(-16,10);g.lineTo(-46,26);g.lineTo(-8,26);g.lineTo(-32,50);g.lineTo(4,36);g.closePath();g.fill();g.stroke();
 g.restore()}
function paint(S,owner){const c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');g.save();g.scale(S/1000,S/1000);
 const poly=(pts,f)=>{g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=f;g.fill()};const SX=750,SY=250;
 let gr=g.createLinearGradient(0,0,0,610);gr.addColorStop(0,'#103a63');gr.addColorStop(.5,'#2c80b6');gr.addColorStop(1,'#f3c07a');g.fillStyle=gr;g.fillRect(0,0,1000,620);
 gr=g.createRadialGradient(SX,SY,30,SX,SY,380);gr.addColorStop(0,'rgba(255,236,170,.9)');gr.addColorStop(.4,'rgba(255,190,100,.35)');gr.addColorStop(1,'rgba(255,170,80,0)');g.fillStyle=gr;g.fillRect(0,0,1000,640);
 g.save();g.translate(SX,SY);for(let i=0;i<16;i++){g.rotate(Math.PI/8);g.fillStyle='rgba(255,230,160,.15)';g.beginPath();g.moveTo(0,0);g.lineTo(620,-34);g.lineTo(620,34);g.closePath();g.fill()}g.restore();
 gr=g.createRadialGradient(SX-25,SY-25,10,SX,SY,105);gr.addColorStop(0,'#fff8d0');gr.addColorStop(.55,'#ffc65c');gr.addColorStop(1,'#ef7f2a');g.fillStyle=gr;g.beginPath();g.arc(SX,SY,100,0,7);g.fill();
 const cloud=(x,y,s,a)=>{g.fillStyle=`rgba(255,250,240,${a})`;for(const[dx,dy,r]of[[0,0,34],[38,-18,44],[86,-4,36],[120,8,26],[44,14,36]]){g.beginPath();g.arc(x+dx*s,y+dy*s,r*s,0,7);g.fill()}};
 cloud(50,120,1.1,.85);cloud(390,80,.8,.75);cloud(820,450,.7,.55);cloud(250,320,.6,.5);
 g.strokeStyle='#1a2a44';g.lineWidth=5;g.lineCap='round';for(const[x,y,s]of[[560,110,1],[600,150,.75],[205,220,.8],[930,100,.7]]){g.beginPath();g.moveTo(x-24*s,y-6*s);g.quadraticCurveTo(x-10*s,y-18*s,x,y);g.quadraticCurveTo(x+10*s,y-18*s,x+24*s,y-6*s);g.stroke()}
 poly([[0,610],[0,520],[70,450],[130,500],[220,400],[300,480],[360,440],[460,560],[520,610]],'#58709f');
 poly([[380,615],[470,520],[540,560],[640,470],[720,540],[800,480],[900,560],[1000,500],[1000,615]],'#3e5688');
 poly([[220,400],[195,432],[214,427],[232,440],[248,424]],'#e8eef8');poly([[640,470],[618,492],[636,488],[650,498],[664,490]],'#e8eef8');poly([[800,480],[782,498],[797,494],[812,502],[822,494]],'#e8eef8');
 gr=g.createLinearGradient(0,600,0,1000);gr.addColorStop(0,'#2b93c4');gr.addColorStop(.4,'#1a6a9c');gr.addColorStop(1,'#0a2f52');g.fillStyle=gr;g.fillRect(0,600,1000,400);
 for(let i=0;i<10;i++){const w=70-i*5;g.fillStyle=`rgba(255,214,140,${.55-i*.05})`;g.fillRect(SX-w,612+i*20,2*w,6)}
 g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=3;for(let y=640;y<780;y+=28){g.beginPath();for(let x=0;x<=1000;x+=10)x?g.lineTo(x,y+Math.sin(x/40+y)*4):g.moveTo(x,y+Math.sin(y)*4);g.stroke()}
 serpent(g);
 const wy=(x,y,ph)=>y+Math.sin(x/55+ph)*12+Math.sin(x/23+ph*2)*4;
 ['#1f78ad','#1a6a9f','#155c8e','#114f7d','#0c406a'].forEach((col,r)=>{const y=795+r*48,ph=r*1.7;g.beginPath();g.moveTo(0,1000);for(let x=0;x<=1000;x+=8)g.lineTo(x,wy(x,y,ph));g.lineTo(1000,1000);g.closePath();g.fillStyle=col;g.fill();
  g.strokeStyle='rgba(235,250,255,.85)';g.lineWidth=5;g.beginPath();for(let x=0;x<=1000;x+=8)x?g.lineTo(x,wy(x,y,ph)):g.moveTo(x,wy(x,y,ph));g.stroke();
  g.fillStyle='rgba(240,252,255,.9)';for(let x=(r*90)%160+30;x<1000;x+=170){g.beginPath();g.arc(x,wy(x,y,ph)-4,9,Math.PI,0);g.fill()}});
 g.restore();
 // seams: a dark groove with a light lip wherever two blocks meet
 const sx=S/NX,sy=S/NY,seg=[];
 for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const top=(NY-1-y)*sy;if(x<NX-1&&owner[y][x]!==owner[y][x+1])seg.push([(x+1)*sx,top,(x+1)*sx,top+sy]);if(y<NY-1&&owner[y][x]!==owner[y+1][x])seg.push([x*sx,top,(x+1)*sx,top])}
 for(const[col,lw,d]of[['rgba(255,255,255,.3)',2.5,3.5],['rgba(3,18,36,.85)',6.5,0]]){g.strokeStyle=col;g.lineWidth=lw;for(const[a,b,c2,e]of seg){g.beginPath();g.moveTo(a+d,b+d);g.lineTo(c2+d,e+d);g.stroke()}}
 g.strokeStyle='rgba(3,18,36,.8)';g.lineWidth=6;g.strokeRect(0,0,S,S);
 return c}
function mount(view,meta){
 view.innerHTML=`<div class="pv"><h1>${PV.esc(meta.t)}</h1><p class="goal">Стена 4 колони × 6 реда от 15 сини блокчета с различна форма. В тях има кръгли дупки и полу-улеи, а на основата стърчат 4 пръчки. Нанизвай блокчетата отгоре, докато отпред се подреди картината.</p>
 <div class="stage beach tall" id="stg"><div class="loading" id="ld">Зареждане на 3D…</div><div class="hud">На място <b id="cnt">0</b> от <b id="tot">0</b> · Време <b id="tm">0:00</b></div><img id="pic" alt="Цялата картина" hidden style="position:absolute;right:8px;top:8px;width:34%;max-width:190px;border:2px solid #fff;border-radius:6px;box-shadow:0 2px 10px rgba(0,0,0,.45);pointer-events:none"></div>
 <div class="bar"><button class="btn" id="pc" aria-pressed="false">Картина</button></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm pri" id="sn">Следваща стъпка ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="nw">↺ Разбъркай</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li><b>Въртене:</b> хвани блокче на пясъка с два пръста и ги завърти в кръг — блокчето се върти към теб. Местиш ли двата пръста заедно нагоре-надолу или встрани, то се преобръща и накланя. С мишка: влачи блокчето с десния бутон (или със Shift). Като го пуснеш, застава в най-близкото право положение. Картината трябва да гледа към теб и да е права, а дупките — нагоре-надолу.</li>
 <li>Завлечи блокчето над стената и то застава над пръчките. Местиш го наляво-надясно през половин колона. Зелената сянка показва къде ще падне, червеното значи, че не влиза.</li>
 <li>Пуснеш ли го, то се плъзга по пръчките и ляга върху долните. Затова се реди отдолу нагоре.</li>
 <li>Грешно блокче сваляш, като го докоснеш на стената — само ако над него няма друго.</li>
 <li>Фугите на картината показват къде свършва всяко блокче. „Картина“ показва цялата рисунка. Плъзни по празното, за да обиколиш, а с два пръста приближаваш.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.textContent=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 PV.loadThree().then(init).catch(e=>{$('#ld').textContent=e.message+'. Провери връзката и презареди.'});
 function init(){
  const T=window.THREE,stg=$('#stg');$('#ld').remove();
  const R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));stg.prepend(R.domElement);R.shadowMap.enabled=true;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.05,60);
  scene.add(new T.HemisphereLight(0xeef6ff,0xb39a6e,.72));const sun=new T.DirectionalLight(0xfff4e2,.8);sun.position.set(2.2,4.6,3.4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-2.4,right:2.4,top:2.4,bottom:-2.4,near:.5,far:12});sun.shadow.bias=-.0006;scene.add(sun);
  const cv=document.createElement('canvas');cv.width=cv.height=256;const g2=cv.getContext('2d');g2.fillStyle='#dcc9a0';g2.fillRect(0,0,256,256);for(let i=0;i<6000;i++){g2.fillStyle=Math.random()<.5?'rgba(150,120,80,.18)':'rgba(255,255,255,.35)';g2.fillRect(Math.random()*256,Math.random()*256,1.5,1.5)}
  const st=new T.CanvasTexture(cv);st.wrapS=st.wrapT=T.RepeatWrapping;st.repeat.set(14,14);
  const ground=new T.Mesh(new T.PlaneGeometry(24,24),new T.MeshStandardMaterial({map:st,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const plate=new T.Mesh(new T.BoxGeometry(NX*U+.14,Y0,D+.18),new T.MeshStandardMaterial({color:0x2a78b5,roughness:.8}));plate.position.y=Y0/2;plate.castShadow=plate.receiveShadow=true;scene.add(plate);
  const PH=NY*RH+.05,postM=new T.MeshStandardMaterial({color:0x2f8ad0,roughness:.55});
  for(const P of POSTS){const m=new T.Mesh(new T.BoxGeometry(PS,PH,PS),postM);m.position.set((P-NX/2)*U,Y0+PH/2,0);m.castShadow=m.receiveShadow=true;scene.add(m)}
  // blocks
  const defs=parse(),owner=[...Array(NY)].map(()=>Array(NX).fill(-1));defs.forEach(p=>p.cells.forEach(([x,y])=>owner[y][x]=p.i));
  const art=paint(1024,owner),tex=new T.CanvasTexture(art);tex.anisotropy=R.capabilities.getMaxAnisotropy();
  const picM=new T.MeshStandardMaterial({map:tex,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const ghostM=new T.MeshBasicMaterial({color:0x4cd964,transparent:true,opacity:.38,depthWrite:false}),hintM=new T.MeshBasicMaterial({color:0xffd24a,transparent:true,opacity:.45,depthWrite:false});
  const Q=ORI.map(m=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().set(m[0],m[1],m[2],0,m[3],m[4],m[5],0,m[6],m[7],m[8],0,0,0,0,1)));
  function blockGeo(p,a,b,hs,y0,y1){const cx=p.w/2,cy=p.h/2,xa=(a-cx)*U,xb=(b-cx)*U,H=D/2,sh=new T.Shape();
   sh.moveTo(xa,-H);sh.lineTo(xb,-H);if(hs.includes(b)){sh.lineTo(xb,-HR);sh.absarc(xb,0,HR,-Math.PI/2,Math.PI/2,true)}sh.lineTo(xb,H);sh.lineTo(xa,H);
   if(hs.includes(a)){sh.lineTo(xa,HR);sh.absarc(xa,0,HR,Math.PI/2,-Math.PI/2,true)}sh.lineTo(xa,-H);
   for(const q of hs)if(q>a&&q<b){const hp=new T.Path();hp.absarc((q-cx)*U,0,HR,0,Math.PI*2,true);sh.holes.push(hp)}
   const geo=new T.ExtrudeGeometry(sh,{depth:(y1-y0)*RH,bevelEnabled:false,curveSegments:14});geo.rotateX(-Math.PI/2);geo.translate(0,(y0-cy)*RH,0);return geo}
  function picGeo(p){const pos=[],uv=[],idx=[],cx=p.w/2,cy=p.h/2;let n=0;
   p.rows.forEach((runs,ly)=>runs.forEach(([a,b])=>{const xa=(a-cx)*U,xb=(b-cx)*U,ya=(ly-cy)*RH,yb=ya+RH,z=D/2;pos.push(xa,ya,z,xb,ya,z,xb,yb,z,xa,yb,z);
    const ua=(p.x0+a)/NX,ub=(p.x0+b)/NX,va=(p.y0+ly)/NY,vb=(p.y0+ly+1)/NY;uv.push(ua,va,ub,va,ub,vb,ua,vb);idx.push(n,n+1,n+2,n,n+2,n+3);n+=4}));
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g}
  const pieces=defs.map(p=>{const grp=new T.Group(),gh=new T.Group(),mat=new T.MeshStandardMaterial({color:0x2b8fd3,roughness:.6});
   // stack identical rows into one tall block so a two-row piece has no inner joint
   const blocks=[];let open=new Map();p.rows.forEach((runs,ly)=>{const nx=new Map();runs.forEach(([a,b])=>{const hs=p.holes[ly].filter(q=>q>=a&&q<=b),key=a+','+b+':'+hs;const pr=open.get(key);
    if(pr&&pr.y1===ly){pr.y1=ly+1;nx.set(key,pr)}else{const bl={a,b,hs,y0:ly,y1:ly+1};blocks.push(bl);nx.set(key,bl)}});open=nx});
   const geos=blocks.map(bl=>blockGeo(p,bl.a,bl.b,bl.hs,bl.y0,bl.y1));geos.push(picGeo(p));
   geos.forEach((geo,j)=>{const last=j===geos.length-1,m=new T.Mesh(geo,last?picM:mat);m.castShadow=!last;m.receiveShadow=true;m.userData.i=p.i;grp.add(m);gh.add(new T.Mesh(geo,ghostM))});
   gh.visible=false;scene.add(grp);scene.add(gh);
   return Object.assign(p,{grp,gh,mat,o:0,st:'sand',sx:0,sz:0,jq:new T.Quaternion(),at:null,ok:false,vy:0,tx:0,ty:0,tgt:new T.Vector3(),fl:null,hv:null,flash:0})});
  const N=pieces.length;$('#tot').textContent=N;
  const occ=[...Array(NY)].map(()=>Array(NX).fill(-1));
  // static solving order: lowest first, every block lands fully supported
  const ORDER=(()=>{const o=[...Array(NY)].map(()=>Array(NX).fill(-1)),done=new Set(),out=[];
   while(out.length<N){const r=pieces.filter(p=>!done.has(p.i)&&supported(p,o)).sort((a,b)=>a.y0-b.y0||a.x0-b.x0)[0];out.push(r.i);done.add(r.i);r.cells.forEach(([x,y])=>o[y][x]=r.i)}return out})();
  function supported(p,o){return p.cells.every(([x,y])=>y===0||o[y-1][x]>=0||p.cells.some(c=>c[0]===x&&c[1]===y-1))}
  const SLOTS=[];for(const z of[.5,.88,1.26,1.64])for(const x of[-.6,-.2,.2,.6])SLOTS.push([x,z]);
  const half=(o,p)=>{const m=ORI[o],hw=p.w*U/2,hh=p.h*RH/2,hd=D/2;return[Math.abs(m[0])*hw+Math.abs(m[1])*hh+Math.abs(m[2])*hd,Math.abs(m[3])*hw+Math.abs(m[4])*hh+Math.abs(m[5])*hd]};
  const sandV=p=>new T.Vector3(p.sx,half(p.o,p)[1],p.sz);
  const wallX=(hx,w)=>(hx+w/2-NX/2)*U,hoverY=p=>TOPY+.1+half(p.o,p)[1];
  // state
  let selI=-1,won=false,solMode=false,busy=false,hintP=null,hintT=0;
  function sel(i){selI=i}
  function count(){const n=pieces.filter(p=>p.ok).length;$('#cnt').textContent=n;return n}
  function scatter(){if(busy)return;occ.forEach(r=>r.fill(-1));const order=PV.shuffle(pieces.map(p=>p.i));
   order.forEach((i,j)=>{const p=pieces[i],s=SLOTS[j];p.sx=s[0]+(Math.random()-.5)*.03;p.sz=s[1]+(Math.random()-.5)*.03;p.o=1+Math.floor(Math.random()*23);
    p.jq.setFromAxisAngle(new T.Vector3(0,1,0),(Math.random()-.5)*.3);p.at=null;p.ok=false;p.st='sand';p.fl=null;p.gh.visible=false;
    p.grp.position.copy(sandV(p));p.grp.quaternion.copy(Q[p.o]).premultiply(p.jq)});
   won=false;sel(-1);hideHint();tm.reset();count();if(az!==0||Math.abs(dist-3.45)>.01)camGo={az:0,el:.62,dist:3.45,ly:.3,lz:.7}}
  // camera
  let az=0,el=.62,dist=3.45,camGo=null;const look=new T.Vector3(0,.3,.7);
  const placeCam=()=>{cam.position.set(look.x+dist*Math.sin(az)*Math.cos(el),look.y+dist*Math.sin(el),look.z+dist*Math.cos(az)*Math.cos(el));cam.lookAt(look)};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  // pointer input
  const ray=new T.Raycaster(),ptr=new T.Vector2(),gplane=new T.Plane(new T.Vector3(0,1,0),0),wplane=new T.Plane(new T.Vector3(0,0,1),0);
  const setPtr=e=>{const r=stg.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ptr,cam)};
  const hitPlane=pl=>{const v=new T.Vector3();return ray.ray.intersectPlane(pl,v)?v:null};
  function pick(){const h=ray.intersectObjects(pieces.map(p=>p.grp),true)[0];if(h)return h.object.userData.i;
   const g=hitPlane(gplane);if(!g)return null;let best=null,bd=.14;for(const p of pieces)if(p.st==='sand'){const d=Math.hypot(p.sx-g.x,p.sz-g.z);if(d<bd){bd=d;best=p.i}}return best}
  const ptrs=new Map();let drag=null,pinch=null,turn2=null;
  // turning a block with the fingers: it follows freely, and settles in the nearest straight position when let go
  const camAx=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(cam.quaternion);
  const spinB=(p,ax,ang)=>{p.turnQ.premultiply(new T.Quaternion().setFromAxisAngle(ax,ang)).normalize()};
  const ballB=(p,dx,dy)=>{const v=new T.Vector3(dy,dx,0),l=v.length();if(l)spinB(p,v.normalize().applyQuaternion(cam.quaternion),l*.011)};
  function startTurn(p){if(p.st==='held'||p.st==='hover'){p.st='sand';p.hv=null;if(p!==hintP)p.gh.visible=false}p.turning=true;p.turnQ=p.grp.quaternion.clone();sel(p.i)}
  function endTurn(p){if(!p.turning)return;const e=new T.Matrix4().makeRotationFromQuaternion(p.turnQ).elements;let best=p.o,bs=-9;
   ORI.forEach((o,k)=>{let s2=0;for(let r=0;r<3;r++)for(let c=0;c<3;c++)s2+=o[r*3+c]*e[c*4+r];if(s2>bs){bs=s2;best=k}});p.o=best;p.jq.identity();p.turning=false}
  const two=()=>{const[a,b]=[...ptrs.values()];return{ang:Math.atan2(b[1]-a[1],b[0]-a[0]),mx:(a[0]+b[0])/2,my:(a[1]+b[1])/2,d:Math.hypot(a[0]-b[0],a[1]-b[1])||1}};
  stg.addEventListener('contextmenu',e=>e.preventDefault());
  stg.addEventListener('pointerdown',e=>{e.preventDefault();try{stg.setPointerCapture(e.pointerId)}catch(_){}ptrs.set(e.pointerId,[e.clientX,e.clientY]);
   if(ptrs.size===2){const t=two();let i=drag&&drag.i!=null?drag.i:drag&&drag.turn!=null?drag.turn:null;
    if(i==null){setPtr({clientX:t.mx,clientY:t.my});i=pick()}
    if(i!=null&&!solMode&&!busy&&['sand','held','hover'].includes(pieces[i].st)){const p=pieces[i];if(!p.turning)startTurn(p);turn2={i,...t};drag=null;return}
    if(!(drag&&drag.i!=null&&drag.moved)){pinch={d:t.d,dist};drag=null}return}
   if(ptrs.size>1)return;setPtr(e);const i=pick();
   if(i!=null&&!solMode&&!busy){const p=pieces[i];
    if(p.st==='sand'&&(e.button===2||e.shiftKey)){startTurn(p);drag={turn:i,x:e.clientX,y:e.clientY,moved:true};return}
    if(p.st==='sand'){sel(i);const g=hitPlane(gplane);drag={i,x:e.clientX,y:e.clientY,moved:false,off:g?new T.Vector3(p.sx-g.x,0,p.sz-g.z):new T.Vector3()};return}
    if(p.st==='wall'){drag={wall:i,x:e.clientX,y:e.clientY,moved:false};return}}
   drag={orbit:true,x:e.clientX,y:e.clientY,az,el,moved:false}});
  stg.addEventListener('pointermove',e=>{const pr=ptrs.get(e.pointerId);if(pr)ptrs.set(e.pointerId,[e.clientX,e.clientY]);
   if(turn2){if(ptrs.size>=2){const t=two(),p=pieces[turn2.i];let da=t.ang-turn2.ang;da=Math.atan2(Math.sin(da),Math.cos(da));spinB(p,camAx(0,0,1),-da);ballB(p,t.mx-turn2.mx,t.my-turn2.my);Object.assign(turn2,t)}return}
   if(drag&&drag.turn!=null){if(pr)ballB(pieces[drag.turn],e.clientX-pr[0],e.clientY-pr[1]);return}
   if(pinch){if(ptrs.size>=2){const[a,b]=[...ptrs.values()];dist=clamp(pinch.dist*pinch.d/(Math.hypot(a[0]-b[0],a[1]-b[1])||1),1.5,5.5)}return}
   if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)>6)drag.moved=true;if(!drag.moved)return;
   if(drag.wall!=null)drag={orbit:true,x:drag.x,y:drag.y,az,el,moved:true};
   if(drag.orbit){camGo=null;az=clamp(drag.az-dx/stg.clientWidth*3,-1.4,1.4);el=clamp(drag.el+dy/stg.clientHeight*2,.1,1.3);return}
   setPtr(e);moveHeld(pieces[drag.i],drag)});
  function moveHeld(p,d){const g=hitPlane(gplane),wp=hitPlane(wplane);
   const over=wp&&Math.abs(wp.x)<NX*U/2+.18&&wp.y>-.2&&(!g||g.z<D/2+.08);
   if(over){p.st='hover';const s=shape(p,p.o);
    if(s){const hx=clamp(Math.round(wp.x/U+NX/2-s.w/2),0,NX-s.w);p.hv={hx,fit:tryFit(p,p.o,hx,occ)};p.tgt.set(wallX(hx,s.w),hoverY(p),0)}
    else{p.hv={fit:{err:'axis'}};p.tgt.set(clamp(wp.x,-NX*U/2,NX*U/2),hoverY(p),0)}
    const f=p.hv.fit;if(!f.err){p.gh.visible=true;p.gh.children.forEach(m=>m.material=ghostM);p.gh.position.set(wallX(f.hx,f.s.w),Y0+(f.y+f.s.h/2)*RH,0);p.gh.quaternion.copy(Q[p.o])}else p.gh.visible=false;return}
   p.st='held';p.hv=null;if(p!==hintP)p.gh.visible=false;if(!g)return;const v=g.add(d.off);const r=Math.hypot(v.x,v.z-.4);if(r>2.2){v.x*=2.2/r;v.z=.4+(v.z-.4)*2.2/r}
   if(Math.abs(v.x)<NX*U/2+.16&&v.z<D/2+.2)v.z=D/2+.2;p.sx=v.x;p.sz=v.z;p.tgt.copy(sandV(p)).setY(half(p.o,p)[1]+.05)}
  const up=e=>{ptrs.delete(e.pointerId);
   if(turn2){if(ptrs.size<2){endTurn(pieces[turn2.i]);turn2=null}drag=null;return}
   if(drag&&drag.turn!=null){endTurn(pieces[drag.turn]);drag=null;return}
   if(pinch){if(ptrs.size<2)pinch=null;drag=null;return}const d=drag;drag=null;if(!d)return;
   if(d.wall!=null){if(!d.moved)tapWall(d.wall);return}
   if(d.orbit){if(!d.moved)sel(-1);return}
   const p=pieces[d.i];if(p.st==='hover')thread(p);else if(p.st==='held')p.st='sand'};
  stg.addEventListener('pointerup',up);stg.addEventListener('pointercancel',up);
  stg.addEventListener('wheel',e=>{e.preventDefault();dist=clamp(dist*Math.exp(e.deltaY*.001),1.5,5.5)},{passive:false});
  const ERR={axis:'Така не влиза — дупките трябва да гледат нагоре-надолу, а картината напред. Завърти блокчето с два пръста.',
   post:'Пръчката удря в блокчето — дупките не са над пръчките. Премести го с половин колона или го завърти.',
   out:'Излиза извън стената.',tall:'Не се побира — ще стърчи над стената. Отдолу нещо не е както трябва.'};
  function thread(p){const f=p.hv&&p.hv.fit;p.hv=null;p.gh.visible=false;if(!f||f.err){msg(ERR[f?f.err:'axis'],'bad');back(p);return}drop(p,f)}
  function drop(p,f,cb){f.cells.forEach(([x,y])=>occ[y][x]=p.i);p.at={hx:f.hx,y:f.y,cells:f.cells};p.st='fall';p.vy=0;p.tx=wallX(f.hx,f.s.w);p.ty=Y0+(f.y+f.s.h/2)*RH;p.onLand=cb||null}
  function landed(p){p.ok=p.at.hx===p.x0&&p.at.y===p.y0&&p.o===0;const n=count();if(p===hintP)hideHint();const cb=p.onLand;p.onLand=null;
   if(n===N){if(!won){won=true;const t=tm.stop();camGo={az:0,el:.2,dist:2.35,ly:.52,lz:.1};if(solMode)msg('Стената е готова.','ok');else{PV.markDone(meta.id);msg('Стената е готова — картината е цяла!','ok');setTimeout(()=>PV.win(`Стената е нанизана за ${PV.fmt(t)}.`,()=>scatter()),800)}}}
   else if(!solMode){const full=occ.every(r=>r.every(v=>v>=0));
    if(full)msg('Стената е пълна, но картината не излиза — има разменени или обърнати блокчета.','bad');
    else if(p.ok)msg(`Нанизано! На място ${n} от ${N}.`,'ok');
    else if(p.o!==0)msg('Нанизано, но картината на това блокче е обърната.','bad');
    else msg('Нанизано. Сравни картината със съседите — пасва ли?')}
   cb&&cb()}
  function fly(p,to,dur,arc,then){p.st='fly';p.fl={from:p.grp.position.clone(),to:to.clone(),t0:performance.now(),dur:dur*1000,arc,then}}
  function back(p){fly(p,sandV(p),.5,.2,()=>{p.st='sand'})}
  function isFree(p){return p.at.cells.every(([x,y])=>{for(let Y=y+1;Y<NY;Y++){const o=occ[Y][x];if(o>=0&&o!==p.i)return false}return true})}
  function lift(p,cb){p.at.cells.forEach(([x,y])=>occ[y][x]=-1);p.at=null;p.ok=false;count();
   fly(p,new T.Vector3(p.grp.position.x,hoverY(p),0),.4,0,()=>fly(p,sandV(p),.55,.25,()=>{p.st='sand';cb&&cb()}))}
  function tapWall(i){if(solMode||busy)return;const p=pieces[i];if(p.st!=='wall')return;
   if(!isFree(p)){msg('Не може да се извади — над него има други блокчета. Първо свали тях.','bad');p.flash=performance.now()+900;return}
   lift(p,()=>sel(p.i));msg('Блокчето е свалено обратно на пясъка.')}
  function rot(g){if(selI<0||busy||solMode){msg('Първо докосни блокче на пясъка.');return}const p=pieces[selI];if(p.st!=='sand'){msg('Върти блокчето, докато е на пясъка.');return}p.o=NEXT[p.o][g];p.jq.identity()}
  stg.tabIndex=0;view.addEventListener('keydown',e=>{const g={ArrowLeft:0,ArrowRight:0,ArrowUp:1,ArrowDown:1,q:2,Q:2,e:2,E:2}[e.key];if(g==null||selI<0)return;e.preventDefault();const n=/Right|Down|e|E/.test(e.key)?3:1;for(let k=0;k<n;k++)rot(g)});
  $('#pc').onclick=()=>{const im=$('#pic');if(!im.src)im.src=art.toDataURL('image/jpeg',.82);im.hidden=!im.hidden;$('#pc').setAttribute('aria-pressed',!im.hidden)};
  // hints and solution
  function next(){const r=pieces.filter(p=>!p.at&&p.st!=='fall'&&supported(p,occ));r.sort((a,b)=>ORDER.indexOf(a.i)-ORDER.indexOf(b.i));return r[0]}
  function hideHint(){if(hintP){hintP.gh.visible=false;hintP.gh.children.forEach(m=>m.material=ghostM)}hintP=null}
  function showTarget(p){hideHint();hintP=p;hintT=performance.now()+4500;p.gh.children.forEach(m=>m.material=hintM);p.gh.position.set(wallX(p.x0,p.w),Y0+(p.y0+p.h/2)*RH,0);p.gh.quaternion.copy(Q[0]);p.gh.visible=true}
  function blockers(){const wrong=pieces.filter(p=>p.at&&!p.ok);if(!wrong.length)return null;const S=new Set(wrong);
   for(let k=0;k<N;k++){const f=[...S].find(isFree);if(f)return f;for(const q of[...S])for(const[x,y]of q.at.cells)for(let Y=y+1;Y<NY;Y++){const o=occ[Y][x];if(o>=0)S.add(pieces[o])}}return null}
  $('#hn').onclick=()=>{if(won||solMode||busy)return;const w=pieces.find(p=>p.at&&!p.ok);
   if(w){w.flash=performance.now()+2500;msg(isFree(w)?'Светналото блокче не е на мястото си или е обърнато — докосни го, за да го свалиш.':'Светналото блокче не е на мястото си, но над него има други — първо свали тях.','bad');return}
   const p=next();if(!p)return;sel(p.i);showTarget(p);const seq=path(p.o);
   const said=[];seq.forEach(g=>{const l=said[said.length-1];if(l&&l[0]===g)l[1]++;else said.push([g,1])});
   msg(seq.length?'Подсказка: светналото блокче отива в жълтото място. Завърти го с два пръста като жълтата сянка — картината напред и изправена.':'Подсказка: светналото блокче отива в жълтото място — вече е завъртяно правилно.','ok')};
  function autoPlace(p,cb){p.o=0;p.jq.identity();const f=tryFit(p,0,p.x0,occ);if(f.err||f.y!==p.y0){cb();return}
   fly(p,new T.Vector3(wallX(p.x0,p.w),hoverY(p),0),.75,.35,()=>drop(p,f,cb))}
  function solStep(cb){const b=blockers();if(b){busy=true;lift(b,()=>{busy=false;cb()});return}
   const p=next();if(!p){cb();return}busy=true;autoPlace(p,()=>{busy=false;cb()})}
  function solShow(){const n=count();$('#sbl').textContent=`На място ${n} от ${N}`;$('#sn').disabled=$('#sa').disabled=n===N}
  $('#so').onclick=()=>{if(won)return;solMode=true;sel(-1);hideHint();$('#sb').classList.add('on');$('#mb').hidden=true;msg('Натискай „Следваща стъпка“ — блокчетата се нанизват отдолу нагоре, а сгрешените първо се свалят.');solShow()};
  $('#sn').onclick=()=>{if(busy)return;solStep(solShow)};
  $('#sa').onclick=()=>{if(busy)return;(function go(){if(!solMode||pieces.every(p=>p.ok)){solShow();return}solStep(()=>{solShow();setTimeout(go,60)})})()};
  $('#sx').onclick=()=>{solMode=false;$('#sb').classList.remove('on');$('#mb').hidden=false;msg(won?'Готово.':'Продължаваш ти.')};
  $('#nw').onclick=()=>{if(busy)return;if(solMode)$('#sx').click();scatter();msg('Блокчетата са разхвърляни по пясъка. Започни от долния ред.')};
  // loop
  let cw=0,ch=0,last=performance.now();const tq=new T.Quaternion();
  function frame(now){if(!document.body.contains(R.domElement))return;const dt=Math.min(.04,(now-last)/1000);last=now;const k=1-Math.exp(-dt*16);
   if(hintP&&now>hintT)hideHint();
   for(const p of pieces){const gp=p.grp.position;
    if(p.st==='sand')gp.lerp(p.turning?sandV(p).setY(sandV(p).y+.12):sandV(p),k);
    else if(p.st==='held'||p.st==='hover')gp.lerp(p.tgt,1-Math.exp(-dt*(p.st==='held'?30:20)));
    else if(p.st==='fly'){const f=p.fl,u=Math.min(1,(now-f.t0)/f.dur),e=u*u*(3-2*u);gp.lerpVectors(f.from,f.to,e);gp.y+=Math.sin(u*Math.PI)*f.arc;if(u>=1){p.st='idle';f.then&&f.then()}}
    else if(p.st==='fall'){gp.x+=(p.tx-gp.x)*Math.min(1,k*2);gp.z+=(0-gp.z)*Math.min(1,k*2);p.vy-=G*.8*dt;gp.y+=p.vy*dt;
     if(gp.y<=p.ty){gp.y=p.ty;if(p.vy<-.45)p.vy*=-.16;else{p.vy=0;p.st='wall';gp.set(p.tx,p.ty,0);landed(p)}}}
    tq.copy(Q[p.o]);if(p.st==='sand'||p.st==='held')tq.premultiply(p.jq);
    if(p.turning)p.grp.quaternion.copy(p.turnQ);else if(p.st==='fall'||p.st==='wall')p.grp.quaternion.copy(tq);else p.grp.quaternion.slerp(tq,Math.min(1,k*1.3));
    const fl=p.flash>now&&Math.floor(now/180)%2===0;
    p.mat.emissive.setHex(fl?0x6a3a00:p.st==='hover'?(p.hv&&p.hv.fit&&!p.hv.fit.err?0x0c3a12:0x4a0c0c):p.i===selI&&p.st!=='wall'?0x3a2c00:0)}
   if(camGo){const c=1-Math.exp(-dt*2.5);az+=(camGo.az-az)*c;el+=(camGo.el-el)*c;dist+=(camGo.dist-dist)*c;look.y+=(camGo.ly-look.y)*c;look.z+=(camGo.lz-look.z)*c;if(Math.abs(camGo.dist-dist)<.005)camGo=null}
   placeCam();const w=stg.clientWidth,h=stg.clientHeight;if(w!==cw||h!==ch){cw=w;ch=h;R.setSize(w,h,false);R.domElement.style.width='100%';R.domElement.style.height='100%';cam.aspect=w/h;cam.updateProjectionMatrix()}
   R.render(scene,cam);requestAnimationFrame(frame)}
  scatter();requestAnimationFrame(frame);
  msg('Блокчетата са на пясъка. Започни от долния ред — горните стъпват върху долните.');
  view.__wall={pieces,occ,ORDER,ORI,path,get camera(){return cam},get selI(){return selI},tryFit:(i,o,hx)=>tryFit(pieces[i],o,hx,occ),
   threadAt(i,o,hx){const p=pieces[i];if(p.st!=='sand')return'busy';p.o=o;const f=tryFit(p,o,hx,occ);if(f.err)return f.err;drop(p,f);return'ok'},
   cam:()=>({az,el,dist}),setCam(a,b,c){az=a;el=b;dist=c},
   scr(x,y,z){const v=new T.Vector3(x,y,z).project(cam),r=stg.getBoundingClientRect();return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]},solStep:cb=>solStep(cb||(()=>{})),get won(){return won}};
 }
}
window.PVREG('wall',mount);
}
