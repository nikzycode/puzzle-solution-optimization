{
const PV=window.PV;
/* ===== The letter column: green foam blocks stacked on a pole on a box at the beach. Every block turns; on its four sides are
   pieces of big letters that run from block to block. Only one side of each block belongs to the real word. My own drawing. ===== */
const HP=Math.PI/2,Y0=-.32,EL=.12;               // the column is seen turned a little and from a little above
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const free=c=>{if(c){c.width=0;c.height=0}};
function xs(seed){let s=(seed>>>0)||0x9e3779b9;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
const WORDS={
 easy:['ВОЛЯ','СИЛА','ЕКИП','МОРЕ','ВЯРА','ЧЕСТ','БРЯГ','ПЛАЖ','ОГЪН','ИГРА','ЗОРА','КУПА'],
 show:['ВЪЛНА','ПЯСЪК','ФИНАЛ','АРЕНА','КОРАБ','КУРАЖ','СЪРЦЕ','ПЛЕМЕ','ГЕРОЙ','ЛИДЕР','БОРБА','МЕЧТА','ЛОДКА','ВЕСЛО','ЧАЙКА','ВИХЪР'],
 hard:['ЕНЕРГИЯ','ПЛАНИНА','ДЖУНГЛА','ПРИЯТЕЛ','СВОБОДА','СМЕЛОСТ','КАПИТАН','ТРЕНЬОР','ВОДОПАД','ДЕЛФИНИ','ВЕТРОВЕ']};
// block heights of the show's column are measured from the photo (top to bottom)
const VARS={easy:{n:4,asp:2.2,t:'Лесно',sep:true},show:{n:6,asp:2.9,hs:[1.65,1,1.3,.85,1.75,1.6],t:'Като в предаването'},hard:{n:8,asp:3.6,t:'Трудно'}};
const FONT=fs=>`900 ${fs.toFixed(1)}px "Arial Black","Arial Bold","Helvetica Neue",Arial,sans-serif`;
/* ===== sound ===== */
let WCAC=null;const wcAc=()=>{if(!WCAC){try{WCAC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(WCAC&&WCAC.state==='suspended')WCAC.resume();return WCAC};
function wcTone(f,t0,d,v,type){const a=wcAc();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0;o.type=type||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.03)}
const SND={turn(){wcTone(190,0,.07,.09,'triangle');wcTone(120,.02,.09,.06,'sine')},snap(){wcTone(240,0,.05,.08,'triangle')},win(){[523,659,784,1047].forEach((f,i)=>wcTone(f,i*.1,.4,.12,'triangle'))}};

function mount(view,meta){
 let vk=PV.store.get('wcV','show');if(!VARS[vk])vk='show';let snd=PV.store.get('wcSnd',true)!==false;
 view.innerHTML=`<style>
 .wcl .stg{position:relative;max-width:1080px;border-radius:14px;overflow:hidden;border:1px solid var(--line);user-select:none;-webkit-user-select:none;background:#bcd9e6;margin-top:6px}
 .wcl canvas{display:block;width:100%;height:auto;touch-action:pan-y;cursor:grab;outline:none}
 .wcl canvas:focus-visible{box-shadow:inset 0 0 0 3px var(--acc)}
 .wcl canvas.gr{cursor:grabbing}
 .wcl .opts{display:flex;gap:16px;flex-wrap:wrap;align-items:center;font-size:14px;color:var(--mut);margin:6px 0}.wcl .opts label{display:flex;gap:6px;align-items:center;min-height:32px;cursor:pointer}
 .wcl .seg .btn[aria-pressed=true]{color:#ffd9a8;font-weight:700}
 .wcl .wd{font-family:"Russo One",system-ui,sans-serif;letter-spacing:.14em;color:var(--acc)}
 </style>
 <div class="pv wcl"><h1>${PV.esc(meta.t)}</h1><p class="goal">Колона от зелени блокове от дунапрен, нанизани един върху друг като на плажа в предаването. По четирите страни на всеки блок има парчета от големи букви. Завъртай блоковете, докато отпред се подреди цяла дума. Буквите са обърнати настрани и се четат отгоре надолу, а коя е думата, не се казва. Рисунката е моя, не е от предаването.<span id="wdl"></span></p>
 <div class="bar seg" id="vb">${Object.keys(VARS).map(k=>`<button class="btn sm" data-v="${k}" aria-pressed="false">${VARS[k].t} · ${VARS[k].n} блока${k==='show'?' ★':''}</button>`).join('')}</div>
 <div class="opts"><label><input type="checkbox" id="sd"> Звук</label></div>
 <div class="stat"><span>Завъртания <b id="mv">0</b></span><span>Време <b id="tm">0:00</b></span><span>Подсказки <b id="hc">0</b></span><span>Рекорд <b id="rc">—</b></span></div>
 <div class="stg" id="stg"><canvas id="cv" tabindex="0" role="img" aria-label="Колона от зелени блокове с парчета от букви на кутия на плажа"></canvas></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm pri" id="sn">Следващ блок ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="hn">Подсказка</button><button class="btn" id="sw">Покажи думата</button><button class="btn sol" id="so">Решение</button><button class="btn" id="nw">↺ Нова дума</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Плъзни блок наляво или надясно и той се завърта. Или го докосни: докосване вдясно довежда отпред дясната му страна, вляво — лявата.</li>
 <li>Буквите са обърнати настрани: наклони глава надясно и четеш отгоре надолу. Една буква често минава през два блока — търси черти, които продължават през шева.</li>
 <li>Само една дума се подрежда докрай. Другите страни носят парчета от други думи — те подлъгват, но не стигат от горе до долу.</li>
 <li>„Подсказка“ светва един блок и показва накъде да го завъртиш. „Покажи думата“ казва коя е думата. „Решение“ завърта блоковете един по един.</li>
 <li>С клавиатура: ↑ и ↓ избират блок, ← и → го завъртат.</li>
 <li>Рекордът се пази за всяка трудност отделно, само за игра без подсказки, показана дума и решение.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),cv=$('#cv'),stg=$('#stg'),ctx=cv.getContext('2d'),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.textContent=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 let B=[],word='',last='',L=null,dpr=1,W=0,H=0,BG=null,raf=0,drag=null,sel=0,focus=false,MET=null;
 let done=false,moves=0,hints=0,helped=false,shown=false,solMode=false,hintB=-1,hintD=0,hintT=0,winT=0;
 const play=k=>{if(snd)try{SND[k]()}catch(e){}};
 const recs=()=>{const r=PV.store.get('wcRec',{});return r&&typeof r==='object'?r:{}};
 const showRec=()=>{const r=recs()[vk];$('#rc').textContent=r?PV.fmt(r):'—'};
 const md=(k,m)=>((k%m)+m)%m;
 const ok=bk=>md(bk.k+bk.t,4)===0;          // the side with the real word is in front
 const front=bk=>md(-bk.k,4);
 /* --- layout: the column stands in the middle on a box; on a phone the scene is tall --- */
 function layout(){const w=Math.max(280,Math.floor(stg.clientWidth||340)),vh=window.innerHeight||800,port=w<600,V=VARS[vk];
  const lo=Math.max(300,Math.min(460,vh-60));      // a phone held sideways gets a shorter stage, so the whole column fits on the screen
  const h=port?Math.round(clamp(w*1.5,500,Math.max(500,vh-90))):Math.round(clamp(w*.62,lo,Math.max(lo,vh-70)));
  const boxH=Math.round(h*.12),base=h-boxH-6;let Hc=base-Math.round(h*.05)-14,FW=Hc/V.asp;if(FW>w*.4){FW=w*.4;Hc=FW*V.asp}
  return{w,h,port,base,boxH,Hc,FW,top:base-Hc,Xc:Math.round(w/2),bw:Math.min(w*.84,FW*2.7)}}
 function setup(){dpr=Math.min(2.5,window.devicePixelRatio||1);L=layout();W=L.w;H=L.h;
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.height=H+'px';MET=null;buildBG();B.forEach(bk=>{bk.tex.forEach(free);bk.tex=[0,1,2,3].map(i=>faceTex(bk,i))})}
 /* --- the letters: one font size for the column; a wide letter is squeezed along the column to fit its place --- */
 function metrics(x,ch,fs){if(!MET||MET.fs!==fs)MET={fs,m:{}};if(MET.m[ch])return MET.m[ch];x.font=FONT(fs);const t=x.measureText(ch);
  return MET.m[ch]={l:t.actualBoundingBoxLeft||0,r:t.actualBoundingBoxRight||t.width,a:t.actualBoundingBoxAscent||fs*.72,d:t.actualBoundingBoxDescent||0}}
 function fontSize(x,TW,slot){x.font=FONT(100);const t=x.measureText('Н'),cap=(t.actualBoundingBoxAscent||72)+(t.actualBoundingBoxDescent||0),wd=(t.actualBoundingBoxLeft||0)+(t.actualBoundingBoxRight||t.width||75);
  return Math.min(TW*.56/(cap/100),slot*.84/(wd/100))}
 function drawSlice(x,w,y0,TW,TH,HC){const n=w.length,slot=HC/n,fs=fontSize(x,TW,slot),q=Math.max(1,TW*.018),D=3;x.save();x.translate(0,-y0);
  for(let k=0;k<n;k++){const cy=(k+.5)*slot;if(cy+slot<y0||cy-slot>y0+TH)continue;const m=metrics(x,w[k],fs),sx=Math.min(1,slot*.84/Math.max(1,m.l+m.r));
   for(let d=D;d>=0;d--){x.save();x.translate(TW/2+d*q,cy+d*q);x.rotate(HP);x.scale(sx,1);x.font=FONT(fs);x.textAlign='left';x.textBaseline='alphabetic';
    x.fillStyle=d===D?'#17605a':d?'#258a80':'#a3e8f2';x.fillText(w[k],(m.l-m.r)/2,(m.a-m.d)/2);
    if(!d){x.lineWidth=Math.max(1,TW*.007);x.strokeStyle='rgba(18,96,96,.55)';x.strokeText(w[k],(m.l-m.r)/2,(m.a-m.d)/2)}x.restore()}}
  x.restore()}
 // one side of one block: green foam, its piece of a word, soft edges
 function faceTex(bk,i){const TW=Math.max(8,Math.round(L.FW*dpr)),HC=L.Hc*dpr,TH=Math.max(4,Math.round((bk.y1-bk.y0)*HC)),c=mk(TW,TH),x=c.getContext('2d'),r=xs(bk.seed*7+i*131+1);
  let g=x.createLinearGradient(0,0,TW,0);g.addColorStop(0,'#74dd66');g.addColorStop(.55,'#63d257');g.addColorStop(1,'#56c44c');x.fillStyle=g;x.fillRect(0,0,TW,TH);
  for(let k=0;k<TW*TH/90;k++){x.fillStyle=r()<.5?'rgba(20,90,30,.13)':'rgba(255,255,255,.12)';x.fillRect(r()*TW,r()*TH,1+r()*dpr,1+r()*dpr)}
  drawSlice(x,bk.fw[i],bk.y0*HC,TW,TH,HC);
  g=x.createLinearGradient(0,0,TW*.07,0);g.addColorStop(0,'rgba(255,255,255,.32)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,TW*.07,TH);
  g=x.createLinearGradient(TW,0,TW*.9,0);g.addColorStop(0,'rgba(0,50,20,.42)');g.addColorStop(1,'rgba(0,50,20,0)');x.fillStyle=g;x.fillRect(TW*.9,0,TW*.1,TH);
  const sl=Math.max(1,Math.round(dpr*1.4));x.fillStyle='rgba(8,55,28,.6)';x.fillRect(0,0,TW,sl);x.fillRect(0,TH-sl,TW,sl);x.fillStyle='rgba(255,255,255,.2)';x.fillRect(0,sl,TW,Math.max(1,Math.round(dpr)));
  return c}
 /* --- the beach, the sea and the wooden box with a pale blue top --- */
 function buildBG(){free(BG);BG=mk(W*dpr,H*dpr);const x=BG.getContext('2d');x.scale(dpr,dpr);const r=xs(5);
  const sy=Math.round(H*.27),sh=Math.round(H*.25);let g=x.createLinearGradient(0,0,0,sy);g.addColorStop(0,'#94bdd4');g.addColorStop(1,'#d3e5ec');x.fillStyle=g;x.fillRect(0,0,W,sy);
  g=x.createLinearGradient(0,sy,0,sy+sh);g.addColorStop(0,'#2c6684');g.addColorStop(.55,'#3a87a0');g.addColorStop(1,'#78b9c4');x.fillStyle=g;x.fillRect(0,sy,W,sh);
  for(let i=0;i<Math.round(W/9);i++){const y=sy+Math.pow(r(),.8)*sh,len=20+r()*W*.25,x0=r()*W-len/2;x.strokeStyle=`rgba(255,255,255,${(.12+r()*.4*(y-sy)/sh).toFixed(3)})`;x.lineWidth=.8+r()*2.2*(y-sy)/sh;
   x.beginPath();x.moveTo(x0,y);for(let X=x0;X<x0+len;X+=12)x.lineTo(X+12,y+Math.sin(X*.05+i)*1.2);x.stroke()}
  g=x.createLinearGradient(0,sy+sh-6,0,sy+sh+10);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,sy+sh-6,W,16);
  g=x.createLinearGradient(0,sy+sh,0,H);g.addColorStop(0,'#dcd1bb');g.addColorStop(1,'#c9b89a');x.fillStyle=g;x.fillRect(0,sy+sh,W,H-sy-sh);
  for(let i=0;i<W*H/260;i++){const y=sy+sh+r()*(H-sy-sh);x.fillStyle=r()<.5?'rgba(120,95,60,.22)':'rgba(255,255,255,.3)';x.fillRect(r()*W,y,1+r()*1.5,1+r()*1.2)}
  // the box: planks in front, a pale blue painted top seen a little from above
  const bw=L.bw,bx=L.Xc-bw/2,td=Math.max(6,bw*EL*.5),by=L.base;
  x.fillStyle='rgba(60,40,20,.25)';x.beginPath();x.ellipse(L.Xc+8,H-2,bw*.6,10,0,0,7);x.fill();
  g=x.createLinearGradient(0,by+td,0,H);g.addColorStop(0,'#c98d50');g.addColorStop(1,'#a8703b');x.fillStyle=g;x.fillRect(bx,by+td,bw,H-by-td+2);
  const rows=3,ph=(H-by-td)/rows;for(let k=0;k<rows;k++){const y=by+td+k*ph;x.fillStyle=k%2?'rgba(90,50,15,.1)':'rgba(255,220,170,.08)';x.fillRect(bx,y,bw,ph);
   x.fillStyle='rgba(70,38,10,.55)';x.fillRect(bx,y+ph-1.5,bw,1.5);x.strokeStyle='rgba(90,50,15,.22)';x.lineWidth=1;for(let i=0;i<4;i++){const yy=y+4+r()*(ph-8);x.beginPath();x.moveTo(bx,yy);x.bezierCurveTo(bx+bw*.3,yy+(r()-.5)*4,bx+bw*.7,yy+(r()-.5)*4,bx+bw,yy+(r()-.5)*3);x.stroke()}
   for(const nx of[bx+8,bx+bw-8]){x.fillStyle='#5b4a3a';x.beginPath();x.arc(nx,y+ph/2,1.6,0,7);x.fill()}}
  x.fillStyle='rgba(60,30,8,.4)';x.fillRect(bx,by+td,3,H);x.fillRect(bx+bw-3,by+td,3,H);
  g=x.createLinearGradient(0,by-td,0,by+td);g.addColorStop(0,'#a3e3e4');g.addColorStop(1,'#7fcfd3');x.fillStyle=g;x.fillRect(bx,by-td,bw,2*td);
  x.fillStyle='rgba(255,255,255,.45)';x.fillRect(bx,by-td,bw,1.2);x.fillStyle='rgba(20,80,90,.45)';x.fillRect(bx,by+td-1.5,bw,1.5);
  // the column's shadow on the box
  g=x.createRadialGradient(L.Xc+L.FW*.12,by+td*.1,2,L.Xc+L.FW*.12,by+td*.1,L.FW*.85);g.addColorStop(0,'rgba(10,60,60,.35)');g.addColorStop(1,'rgba(10,60,60,0)');x.fillStyle=g;
  x.save();x.beginPath();x.rect(bx,by-td,bw,2*td);x.clip();x.beginPath();x.ellipse(L.Xc+L.FW*.12,by+td*.1,L.FW*.85,td*.9,0,0,7);x.fill();x.restore()}
 /* --- drawing the blocks --- */
 const kick=()=>{if(!raf)raf=requestAnimationFrame(frame)};
 const blockY=b=>L.top+B[b].y0*L.Hc,blockH=b=>(B[b].y1-B[b].y0)*L.Hc;
 // the sides of a block that face us, as quadrilaterals on the screen
 function faces(bk,Yt,h){const R=L.FW/2,ap=bk.a+bk.wob,out=[];
  for(let i=0;i<4;i++){const ps=ap+i*HP+Y0,c=Math.cos(ps),s=Math.sin(ps);if(c<=.003)continue;
   out.push({i,ps,xL:R*(s-c),zL:R*(c+s),xR:R*(s+c),zR:R*(c-s)})}
  return out.map(f=>Object.assign(f,{q:[[L.Xc+f.xL,Yt-f.zL*EL],[L.Xc+f.xR,Yt-f.zR*EL],[L.Xc+f.xR,Yt+h-f.zR*EL],[L.Xc+f.xL,Yt+h-f.zL*EL]]}))}
 function drawBlock(x,bk,Yt,h){faces(bk,Yt,h).forEach(f=>{const tex=bk.tex[f.i],tw=tex.width,th=tex.height;
   x.setTransform((f.xR-f.xL)/tw*dpr,-(f.zR-f.zL)*EL/tw*dpr,0,h/th*dpr,(L.Xc+f.xL)*dpr,(Yt-f.zL*EL)*dpr);x.drawImage(tex,0,0);
   const br=.62+.38*Math.max(0,Math.cos(f.ps+.6));x.fillStyle=`rgba(0,32,16,${((1-br)*.9).toFixed(3)})`;x.fillRect(0,0,tw,th)});
  x.setTransform(dpr,0,0,dpr,0,0)}
 function drawTop(x,bk,Yt){const R=L.FW/2,ap=bk.a+bk.wob+Y0,pts=[[-R,-R],[R,-R],[R,R],[-R,R]].map(([u,w])=>[L.Xc+u*Math.cos(ap)+w*Math.sin(ap),Yt-(-u*Math.sin(ap)+w*Math.cos(ap))*EL]);
  x.beginPath();pts.forEach((p,k)=>k?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fillStyle='#86e07a';x.fill();x.lineWidth=1;x.strokeStyle='rgba(20,90,40,.55)';x.stroke()}
 function quadPath(x,q){x.beginPath();q.forEach((p,k)=>k?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath()}
 function frame(){raf=0;if(!cv.isConnected)return;const now=performance.now();let more=false;
  B.forEach(bk=>{const a=bk.an;if(!a)return;if(now<a.t0){more=true;return}const t=clamp((now-a.t0)/a.d,0,1),e=1-Math.pow(1-t,3);bk.a=a.a0+(a.a1-a.a0)*e;if(t>=1){bk.a=a.a1;bk.an=null;if(a.done)a.done()}else more=true});
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(BG,0,0);ctx.setTransform(dpr,0,0,dpr,0,0);
  for(let b=B.length-1;b>=0;b--)drawBlock(ctx,B[b],blockY(b),blockH(b));
  if(B.length)drawTop(ctx,B[0],blockY(0));
  // the hint: a glowing block and an arrow the way to turn it
  if(hintB>=0&&now-hintT<3800&&!ok(B[hintB])){const p=.5+.5*Math.sin((now-hintT)/170),b=hintB,Yt=blockY(b),h=blockH(b);
   faces(B[b],Yt,h).forEach(f=>{quadPath(ctx,f.q);ctx.fillStyle=`rgba(255,210,74,${(.12+.22*p).toFixed(3)})`;ctx.fill()});
   const R=L.FW/2,ax=hintD>0?L.Xc-R*1.05-34:L.Xc+R*1.05+34,ay=Yt+h/2,dir=hintD>0?1:-1;ctx.save();ctx.translate(ax,ay);ctx.scale(dir,1);ctx.globalAlpha=.65+.35*p;
   const arrow=()=>{ctx.beginPath();ctx.moveTo(-22,-5);ctx.lineTo(8,-5);ctx.lineTo(8,-14);ctx.lineTo(28,0);ctx.lineTo(8,14);ctx.lineTo(8,5);ctx.lineTo(-22,5);ctx.closePath()};
   ctx.translate(-14,0);arrow();ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeStyle='rgba(60,30,0,.7)';ctx.stroke();ctx.fillStyle='#ffd24a';ctx.fill();
   if(Math.abs(hintD)>1){ctx.translate(26,0);arrow();ctx.stroke();ctx.fill()}ctx.restore();more=true}else if(hintB>=0&&now-hintT>=3800)hintB=-1;
  // the chosen block, when the keyboard is used
  if(focus&&!done&&sel>=0&&sel<B.length){const Yt=blockY(sel),h=blockH(sel);faces(B[sel],Yt,h).forEach(f=>{quadPath(ctx,f.q);ctx.lineWidth=2.5;ctx.strokeStyle='rgba(255,210,74,.9)';ctx.stroke()})}
  // the word is whole: the front of the column lights up
  if(winT){const t=(now-winT)/1400;if(t<1){B.forEach((bk,b)=>{const f=faces(bk,blockY(b),blockH(b)).find(f=>f.i===bk.t);if(!f)return;quadPath(ctx,f.q);ctx.fillStyle=`rgba(255,255,230,${(.42*Math.sin(Math.PI*Math.min(1,t*1.4))).toFixed(3)})`;ctx.fill()});more=true}else winT=0}
  if(more)kick()}
 /* --- turning --- */
 function animTo(bk,a1,d,done,delay){bk.an={t0:performance.now()+(delay||0),d,a0:bk.a,a1,done};kick()}
 function settle(bk){const a=bk.an;if(!a)return;bk.an=null;bk.a=a.a1;if(a.done)a.done()}
 function count(){$('#mv').textContent=moves}
 // dir +1: the block turns so its left side comes to the front; -1: its right side
 function turn(b,dir){const bk=B[b];if(!bk||done)return;settle(bk);bk.k+=dir;moves++;count();play('turn');animTo(bk,bk.k*HP,230,check)}
 function check(){if(done||!B.every(ok))return;
  if(solMode){solDone();return}
  done=true;const t=tm.stop();PV.markDone(meta.id);const R=recs(),old=R[vk],nr=!helped&&(!old||t<old);if(nr){R[vk]=t;PV.store.set('wcRec',R)}showRec();
  winT=performance.now();hintB=-1;play('win');msg(`Думата е ${word}!`,'ok');showWord();kick();
  setTimeout(()=>{if(cv.isConnected&&done)PV.win(`Думата е ${word}. ${moves} завъртания за ${PV.fmt(t)}${hints?`, подсказки: ${hints}`:''}.${helped?' С помощ — без рекорд.':nr?' Нов рекорд!':''}`,newGame)},1400)}
 function showWord(){$('#wdl').innerHTML=` Думата е: <span class="wd">${PV.esc(word)}</span>.`}
 /* --- a new word --- */
 function newGame(){if(solMode)solEnd(true);drag=null;cv.classList.remove('gr');const V=VARS[vk],pool=WORDS[vk];
  let w;do{w=pool[Math.floor(Math.random()*pool.length)]}while(w===last&&pool.length>1);last=word=w;
  const n=V.n,hs=V.hs?V.hs.slice():Array.from({length:n},()=>.75+Math.random()*.8),tot=hs.reduce((a,b)=>a+b,0),others=pool.filter(x=>x!==w);let acc=0;
  B.forEach(bk=>bk.tex.forEach(free));
  for(let tries=0;tries<50;tries++){acc=0;B=hs.map((h,b)=>{const y0=acc/tot;acc+=h;return{y0,y1:acc/tot,t:Math.floor(Math.random()*4),k:0,a:0,wob:(Math.random()-.5)*.03,an:null,tex:[],seed:(Math.random()*1e6)|0}});
   // three other words on each block; on the easy column next blocks never share one
   B.forEach((bk,b)=>{const ban=V.sep&&b?new Set(B[b-1].dec):new Set();let c=PV.shuffle(others.filter(x=>!ban.has(x)));if(c.length<3)c=PV.shuffle(others.slice());bk.dec=c.slice(0,3);
    bk.fw=[];let d=0;for(let i=0;i<4;i++)bk.fw.push(i===bk.t?w:bk.dec[d++])});
   // no other word may run through the whole column
   if(!others.some(o=>B.every(bk=>bk.dec.includes(o))))break}
  do{B.forEach(bk=>{bk.k=Math.floor(Math.random()*4);bk.a=bk.k*HP})}while(B.filter(ok).length>Math.floor(n/3));
  done=false;moves=0;hints=0;helped=false;shown=false;hintB=-1;winT=0;sel=0;$('#wdl').textContent='';$('#hc').textContent=0;
  setup();count();showRec();tm.reset();
  view.querySelectorAll('#vb .btn').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===vk));
  msg(`${n} блока, ${w.length} букви. Плъзни или докосни блок, за да го завъртиш, докато отпред се подреди цяла дума.`);kick()}
 /* --- pointer and keys --- */
 function loc(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
 function blockAt(X,Y){if(Math.abs(X-L.Xc)>L.FW*.8+16)return-1;const n=B.length;for(let b=0;b<n;b++){const y0=blockY(b)-(b?0:10),y1=blockY(b)+blockH(b)+(b===n-1?6:0);if(Y>=y0&&Y<y1)return b}return-1}
 cv.addEventListener('pointerdown',e=>{if(done||solMode||drag)return;const[X,Y]=loc(e),b=blockAt(X,Y);if(b<0)return;try{cv.setPointerCapture(e.pointerId)}catch(_){}
  const bk=B[b];settle(bk);sel=b;drag={b,id:e.pointerId,X0:X,Y0:Y,a0:bk.a,k0:bk.k,moved:false,tol:e.pointerType==='mouse'?4:8};cv.classList.add('gr');kick()});
 cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const[X,Y]=loc(e),dx=X-drag.X0;if(!drag.moved&&Math.abs(dx)<drag.tol)return;drag.moved=true;
  B[drag.b].a=drag.a0+dx/(L.FW/2);kick()});
 const up=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;cv.classList.remove('gr');const bk=B[d.b];
  if(e.type==='pointercancel'){bk.k=d.k0;animTo(bk,bk.k*HP,180);return}
  if(!d.moved){const[X]=loc(e);turn(d.b,X>L.Xc?-1:1);return}
  const k=Math.round(bk.a/HP)||0;bk.k=k;if(k!==d.k0){moves+=Math.abs(k-d.k0);count();play('snap')}animTo(bk,k*HP,160,()=>{if(k!==d.k0)check()})};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('focus',()=>{focus=true;kick()});cv.addEventListener('blur',()=>{focus=false;kick()});
 cv.addEventListener('keydown',e=>{if(done||solMode)return;const n=B.length;
  if(e.key==='ArrowUp'){sel=md(sel-1,n);e.preventDefault();kick()}else if(e.key==='ArrowDown'){sel=md(sel+1,n);e.preventDefault();kick()}
  else if(e.key==='ArrowLeft'){turn(sel,-1);e.preventDefault()}else if(e.key==='ArrowRight'){turn(sel,1);e.preventDefault()}});
 /* --- help --- */
 // the shortest turn that brings the real word to the front: -1, +1 or 2
 const need=bk=>{const s=md(-(bk.k+bk.t),4);return s===3?-1:s};
 $('#hn').onclick=()=>{if(done||solMode)return;const wrong=B.map((bk,b)=>b).filter(b=>!ok(B[b]));if(!wrong.length)return;
  const f=wrong.find(b=>b===0||ok(B[b-1])),b=f!=null?f:wrong[0];hintB=b;hintD=need(B[b]);hintT=performance.now();hints++;helped=true;$('#hc').textContent=hints;
  msg(Math.abs(hintD)>1?'Светещият блок трябва да се завърти два пъти — думата е на гърба му.':`Светещият блок: плъзни го веднъж ${hintD<0?'наляво':'надясно'}.`,'ok');kick()};
 $('#sw').onclick=()=>{if(done)return;shown=true;helped=true;showWord();msg(`Думата е ${word}. Сега я подреди отпред — играта вече е с помощ.`)};
 function solShow(){const left=B.filter(bk=>!ok(bk)).length;$('#sbl').textContent=left?`Решение: остават ${left} ${left===1?'блок':'блока'}`:'Думата е подредена';$('#sn').disabled=$('#sa').disabled=!left}
 function solStart(){if(done||solMode)return;solMode=true;helped=true;hintB=-1;B.forEach(settle);$('#sb').classList.add('on');$('#mb').hidden=true;msg('Натискай „Следващ блок“ — блоковете се завъртат отгоре надолу.');solShow()}
 function solSend(b,delay){const bk=B[b],s=need(bk);if(!s)return;bk.k+=s;moves+=Math.abs(s);count();animTo(bk,bk.k*HP,260+120*Math.abs(s)-120,()=>{play('snap');if(solMode)solShow();check()},delay)}
 function solNext(){if(!solMode)return;const b=B.findIndex(bk=>!ok(bk)&&!bk.an);if(b>=0)solSend(b,0);solShow()}
 function solAll(){if(!solMode)return;let k=0;B.forEach((bk,b)=>{if(!ok(bk)&&!bk.an)solSend(b,(k++)*140)});solShow()}
 function solDone(){solMode=false;done=true;tm.stop();$('#sb').classList.remove('on');$('#mb').hidden=false;winT=performance.now();hintB=-1;play('win');showWord();msg(`Думата е ${word} — подредена с решението, без рекорд.`,'ok');kick()}
 function solEnd(quiet){if(!solMode)return;solMode=false;$('#sb').classList.remove('on');$('#mb').hidden=false;if(!quiet)msg('Решението е затворено — блоковете остават, както са.');kick()}
 $('#so').onclick=solStart;$('#sx').onclick=()=>solEnd(false);$('#sn').onclick=solNext;$('#sa').onclick=solAll;$('#nw').onclick=newGame;
 $('#vb').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;vk=b.dataset.v;PV.store.set('wcV',vk);newGame()};
 $('#sd').checked=snd;$('#sd').onchange=()=>{snd=$('#sd').checked;PV.store.set('wcSnd',snd)};
 /* --- resize: only when the width changes --- */
 let rzT=0;const relayout=()=>{if(!cv.isConnected)return;const w=Math.floor(stg.clientWidth||340);if(w===W&&Math.min(2.5,window.devicePixelRatio||1)===dpr)return;
  if(drag){B[drag.b].k=drag.k0;B[drag.b].a=drag.k0*HP;drag=null;cv.classList.remove('gr')}B.forEach(settle);setup();kick()};
 const onRz=()=>{if(!cv.isConnected){window.removeEventListener('resize',onRz);return}clearTimeout(rzT);rzT=setTimeout(relayout,120)};
 window.addEventListener('resize',onRz);
 if(window.ResizeObserver){const ro=new ResizeObserver(()=>{if(!cv.isConnected){ro.disconnect();return}onRz()});ro.observe(stg)}
 newGame();
 view.__wc={get B(){return B},get word(){return word},get done(){return done},get L(){return L},get moves(){return moves},get solMode(){return solMode},get helped(){return helped},get hintB(){return hintB},get W(){return W},
  ok,front,need,turn,blockY,blockH,faces,settle(){B.forEach(settle)},newGame};
}
window.PVREG('column',mount);
}
