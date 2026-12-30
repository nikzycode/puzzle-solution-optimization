{
const PV=window.PV;
// weights in kg for each tower size (smallest → largest); 6 discs = 2…25 kg, 77 kg total, as described for the show
const KG={3:[10,20,25],4:[5,10,20,25],5:[5,10,15,20,25],6:[2,5,10,15,20,25],7:[2,2.5,5,10,15,20,25],8:[1.25,2,2.5,5,10,15,20,25]};
const MODES=[{id:'free',l:'Свободно'},{id:'flaw',l:'Безгрешно'},{id:'duel',l:'Битка със съперник'},{id:'spin',l:'Въртяща се маса'}];
const SKINS=[{id:'iron',l:'Черни тежести'},{id:'red',l:'Червени дискове'},{id:'color',l:'Цветни'}];
const RB=['#e8453c','#f28b30','#f2c230','#54b948','#2fb3c8','#2f7fd0','#6b4fd0','#c84f9a'];
const OPP=[{l:'Бавен',ld:3.4,mv:2.3},{l:'Среден',ld:2.4,mv:1.5},{l:'Бърз',ld:1.6,mv:.95}];
const G=13,KZ=.34,CV=.94,PR=.78;
const kgTxt=k=>String(k).replace('.',',');
function dist(pos,n,target){let d=0,t=target;for(let k=n-1;k>=0;k--){if(pos[k]!==t){d+=2**k;t=3-pos[k]-t}}return d}
function mount(view,meta){
 let n=PV.store.get('hnN',6);if(!KG[n])n=6;let mode=PV.store.get('hnMode','free');if(!MODES.some(m=>m.id===mode))mode='free';
 let skin=PV.store.get('hnSkin','iron');if(!SKINS.some(s=>s.id===skin))skin='iron';let oppLv=PV.store.get('hnOpp',1);if(!OPP[oppLv])oppLv=1;let snd=PV.store.get('hnSnd',true);
 view.innerHTML=`<style>
 .hnc .hstg{position:relative;border-radius:16px;overflow:hidden;border:1px solid var(--line);touch-action:none;user-select:none;-webkit-user-select:none;background:#cfe6ee}
 .hnc canvas{display:block;width:100%;touch-action:none}
 .hnc .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0}.hnc .row>span{font-size:13px;color:var(--mut);min-width:64px}
 .hnc .opts{display:flex;gap:14px;flex-wrap:wrap;align-items:center;font-size:14px;color:var(--mut);margin:6px 0}.hnc .opts label{display:flex;gap:6px;align-items:center}
 .hnc .opp{display:none;align-items:center;gap:10px;margin:6px 0;font-size:14px}.hnc .opp.on{display:flex}
 .hnc .ob{flex:1;height:12px;border-radius:7px;background:rgba(127,127,127,.25);overflow:hidden}.hnc .ob i{display:block;height:100%;width:0;background:linear-gradient(90deg,#e0634f,#ff8a2a);transition:width .3s}
 .hnc .opp b{min-width:96px;text-align:right;font-variant-numeric:tabular-nums}
 .hnc .flw{font-weight:700}.hnc .flw.ok{color:#5bbf4a}.hnc .flw.bad{color:#e0634f}
 </style>
 <div class="pv hnc"><h1>${PV.esc(meta.t)}</h1><p class="goal">Три метални кола на маса, а на първия — кула от тежести, най-тежката отдолу. Премести цялата кула на <b>третия кол</b>. Местиш само по един диск, само горния, и никога по-голям диск върху по-малък. С 6 диска (от 2 до 25 кг, общо 77 кг — като в шоуто) най-краткото решение е <b>63 хода</b>.</p>
 <div class="row" id="nb"><span>Дискове</span>${[3,4,5,6,7,8].map(k=>`<button class="btn sm" data-n="${k}" aria-pressed="false">${k}${k===6?' ★':''}</button>`).join('')}</div>
 <div class="row" id="mdb"><span>Режим</span>${MODES.map(m=>`<button class="btn sm" data-m="${m.id}" aria-pressed="false">${m.l}</button>`).join('')}</div>
 <div class="row" id="skb"><span>Вид</span>${SKINS.map(s=>`<button class="btn sm" data-s="${s.id}" aria-pressed="false">${s.l}</button>`).join('')}</div>
 <div class="row" id="opb" hidden><span>Съперник</span>${OPP.map((o,i)=>`<button class="btn sm" data-o="${i}" aria-pressed="false">${o.l}</button>`).join('')}</div>
 <div class="stat">Ходове <b id="mv">0</b><span>Минимум <b id="mn">63</b></span><span>Време <b id="tm">0:00</b></span><span id="erw">Излишни <b id="er">0</b></span><span>Тежест <b id="kg">77 кг</b></span><span id="rcw">Рекорд <b id="rc">—</b></span></div>
 <div class="stat"><span class="flw" id="flw" hidden></span></div>
 <div class="opp" id="opp"><span>Съперник</span><div class="ob"><i id="obi"></i></div><b id="opt">чака</b></div>
 <div class="hstg" id="stg"><canvas id="cv" tabindex="0" role="application" aria-label="Маса с три кола и тежести. Клавиши 1, 2 и 3 избират кол."></canvas></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следващ ход ›</button><button class="btn sm" id="sa">▶ Пусни</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="un">↶ Върни ход</button><button class="btn" id="nw">↺ Отначало</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="opts"><label><input type="checkbox" id="sd"> Звук при удар</label></div>
 <div class="help"><b>Как се играе</b><ul>
 <li><b>Влачене:</b> хвани горния диск и го вдигни нагоре по кола. Чак когато излезе над върха, можеш да го носиш настрани. Свали го над друг кол и го пусни — той се плъзга надолу и пада върху купчината. Тежките дискове следват пръста по-бавно.</li>
 <li><b>Докосване:</b> докосни кол — горният диск се вдига. Докосни друг кол — дискът отива там. Същият кол — връща се. Клавиши 1, 2, 3 правят същото.</li>
 <li>По-голям диск не влиза върху по-малък: колът го спира и той се връща.</li>
 <li><b>Безгрешно:</b> всеки ход трябва да е от най-краткото решение — 15 хода за 4 диска, 63 за 6, 255 за 8. Първият излишен ход проваля опита.</li>
 <li><b>Битка със съперник:</b> както в битките за спасение — дисковете са на земята пред масата. Първо ги качваш един по един на първия кол (най-тежкият най-отдолу), после местиш кулата. Съперникът на съседната маса тръгва с първото ти докосване.</li>
 <li><b>Въртяща се маса:</b> колчетата са на кръгла въртяща се платформа и през няколко секунди някой я завърта (както секундантите в сезон 3). Целта е винаги колът с флагчето.</li>
 <li>„Подсказка“ показва следващия ход от най-краткия път. „Решение“ разиграва ходовете от мястото, където си.</li></ul>
 <b>Тайната на най-краткото решение</b><ul>
 <li>Най-малкият диск се мести на всеки втори ход и винаги в една и съща посока: при <b>четен</b> брой дискове 1 → 2 → 3 → 1…, при <b>нечетен</b> 1 → 3 → 2 → 1…</li>
 <li>Между тях правиш единствения възможен ход, който не пипа най-малкия диск.</li>
 <li>Минимумът е 2ⁿ − 1 хода: 3 диска — 7, 4 — 15, 5 — 31, 6 — 63, 7 — 127, 8 — 255.</li></ul>
 <b>В шоуто</b><ul>
 <li>Кулите на Ханой се появяват в различни сезони: като задача за съюзниците в сезон 2, в четворна битка за спасение върху въртящи се платформи в сезон 3, в битки за спасение и елиминация в сезони 5 и 6.</li>
 <li>В сезони 5 и 6 дисковете са истински тежести — 6 диска от 2 до 25 кг, общо 77 кг. Мъжете са с жилетка от 20 кг и пренасят дисковете един по един, преди да нареждат.</li>
 <li>Рисунките тук са мои — не са кадри от предаването.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),cv=$('#cv'),ctx=cv.getContext('2d'),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.innerHTML=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 let W=360,H=300,S=100,cx=180,by=200,dpr=1,groundY=0;
 let st=[[],[],[]],discs=[],R=[],T=[],KGs=[],pegH=.5,hoverH=.6,movers=[],hold=null,moves=0,extra=0,flaw=true,hints=0,hist=[],done=false,started=false,won=false;
 let rot=-2*Math.PI/3,spinA=null,nextSpin=0,shake=0,raf=0,last=0,hintMv=null,illegalMsgT=0;
 let solMode=false,solPath=[],solK=0,solStart=null,solPlay=0;
 let opp=null,loadPhase=false;
 const f=z=>1+z*.1;
 function pegXZ(p){if(mode==='spin'){const a=rot+p*2*Math.PI/3;return[PR*Math.sin(a),PR*Math.cos(a)]}return[(p-1)*1.0,0]}
 const P=(x,y,z)=>[cx+x*S*f(z),by+z*S*KZ-y*S*CV*f(z)];
 const pegTop=p=>{const[x,z]=pegXZ(p);return P(x,pegH,z)};
 const hoverPt=p=>{const[x,z]=pegXZ(p);return P(x,hoverH,z)};
 // ---------- geometry ----------
 function geom(){const w=Math.max(300,Math.min(640,$('#stg').clientWidth||360));W=w;S=W/3.02;cx=W/2;
  const tmax=T[n-1]||.09,zb=mode==='spin'?PR+.05:.55;
  by=Math.round(16+(hoverH+tmax+.18)*S*CV*1.1+(mode==='spin'?PR*S*KZ:0));
  const front=by+(mode==='spin'?1.3:.55)*S*KZ;
  groundY=front+.14*S+.34*S;H=Math.round(mode==='duel'?groundY+.62*S+(n>4?.36*S:0):front+.14*S+.3*S);
  dpr=Math.min(2.5,window.devicePixelRatio||1);cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.height=H+'px';void zb}
 function setup(){const kg=KG[n];KGs=kg;R=kg.map((_,i)=>.17+(.42-.17)*i/(n-1));T=kg.map(k=>.05+.045*Math.sqrt(k/25));
  pegH=T.reduce((a,b)=>a+b,0)+.12;hoverH=pegH+.1}
 const restY=d=>{const s=st[d.peg];let k=s.indexOf(d.i);if(k<0)k=s.length;let y=0;for(let m=0;m<k;m++)y+=T[s[m]];return y};
 const legal=(d,p)=>{const s=st[p];if(!s.length)return true;const top=s[s.length-1];return top===d.i||top>d.i};
 const topOf=p=>st[p].length?discs[st[p][st[p].length-1]]:null;
 const posArr=()=>{const a=Array(n).fill(0);st.forEach((s,p)=>s.forEach(i=>a[i]=p));return a};
 const curDist=()=>dist(posArr(),n,2);
 function bestMove(){const d0=curDist();if(!d0)return null;for(let a=0;a<3;a++){if(!st[a].length)continue;const di=st[a][st[a].length-1];for(let b=0;b<3;b++){if(a===b)continue;const s=st[b];if(s.length&&s[s.length-1]<di)continue;
   st[a].pop();s.push(di);const dd=curDist();s.pop();st[a].push(di);if(dd===d0-1)return[a,b]}}return null}
 function solveFrom(){const save=st.map(s=>s.slice()),path=[];let m,g=0;while((m=bestMove())&&g++<600){path.push(m);st[m[1]].push(st[m[0]].pop())}st=save;return path}
 // ---------- sound ----------
 let ac=null;const getAC=()=>{if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){ac=null}}if(ac&&ac.state==='suspended')ac.resume();return ac};
 function thud(m,v){if(!snd)return;const a=getAC();if(!a)return;const t=a.currentTime,vol=Math.min(.8,.12+m*.55)*Math.min(1,v/3.2);if(vol<.02)return;
  const o=a.createOscillator(),og=a.createGain();o.type='sine';o.frequency.setValueAtTime(150-70*m,t);o.frequency.exponentialRampToValueAtTime(42,t+.2);og.gain.setValueAtTime(vol,t);og.gain.exponentialRampToValueAtTime(.001,t+.28);o.connect(og).connect(a.destination);o.start(t);o.stop(t+.3);
  const len=Math.floor(a.sampleRate*.07),buf=a.createBuffer(1,len,a.sampleRate),ch=buf.getChannelData(0);for(let i=0;i<len;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/len,3);
  const ns=a.createBufferSource(),fl=a.createBiquadFilter(),ng=a.createGain();ns.buffer=buf;fl.type=skin==='iron'?'bandpass':'lowpass';fl.frequency.value=skin==='iron'?2400:skin==='red'?700:1400;ng.gain.value=vol*.7;ns.connect(fl).connect(ng).connect(a.destination);ns.start(t);
  if(skin==='iron'){const p=a.createOscillator(),pg=a.createGain();p.type='triangle';p.frequency.value=1100+Math.random()*500;pg.gain.setValueAtTime(vol*.18,t);pg.gain.exponentialRampToValueAtTime(.001,t+.16);p.connect(pg).connect(a.destination);p.start(t);p.stop(t+.18)}}
 function land(d,v){const m=KGs[d.i]/25;thud(m,v);shake=Math.max(shake,Math.min(7,m*v*1.6));if(navigator.vibrate&&v>1.2)try{navigator.vibrate(Math.round(8+22*m))}catch(e){}}
 // ---------- drawing ----------
 function cyl(sx,sy,r,t,i,o){const fz=o.fz||1,rx=r*S*fz,ry=rx*KZ,h=t*S*CV*fz,ty=sy-h;ctx.save();
  if(o.ang){ctx.translate(sx,sy-h/2);ctx.rotate(o.ang);ctx.translate(-sx,-(sy-h/2))}
  if(o.alpha!=null)ctx.globalAlpha=o.alpha;
  let side,top,rim,txt,hub;
  if(skin==='iron'){side=['#121315','#3a3c40','#18191b'];top='#26282b';rim='#4a4d52';txt='#d9d9d9';hub=true}
  else if(skin==='red'){side=['#8f1712','#e0473c','#9c1b15'];top='#d2342c';rim='#ef6a5f';txt='#fff4ea';hub=true}
  else{const c=RB[(i+(8-n))%8];side=[shade(c,-.45),shade(c,.12),shade(c,-.35)];top=c;rim=shade(c,.3);txt='#fff';hub=false}
  const sg=ctx.createLinearGradient(sx-rx,0,sx+rx,0);sg.addColorStop(0,side[0]);sg.addColorStop(.55,side[1]);sg.addColorStop(1,side[2]);
  ctx.beginPath();ctx.moveTo(sx-rx,ty);ctx.lineTo(sx-rx,sy);ctx.ellipse(sx,sy,rx,ry,0,Math.PI,0,true);ctx.lineTo(sx+rx,ty);ctx.closePath();ctx.fillStyle=sg;ctx.fill();
  const tg=ctx.createRadialGradient(sx-rx*.35,ty-ry*.5,rx*.05,sx,ty,rx*1.1);tg.addColorStop(0,shade(top,.28));tg.addColorStop(.6,top);tg.addColorStop(1,shade(top,-.25));
  ctx.beginPath();ctx.ellipse(sx,ty,rx,ry,0,0,Math.PI*2);ctx.fillStyle=tg;ctx.fill();ctx.lineWidth=Math.max(1,rx*.035);ctx.strokeStyle=shade(top,-.45);ctx.stroke();
  ctx.beginPath();ctx.ellipse(sx,ty,rx*.88,ry*.88,0,0,Math.PI*2);ctx.strokeStyle=rim;ctx.lineWidth=Math.max(1,rx*.05);ctx.stroke();
  if(skin==='iron'&&r>.2){ctx.fillStyle='#0c0d0e';for(const a of[-Math.PI/2,Math.PI/6,5*Math.PI/6]){ctx.beginPath();ctx.ellipse(sx+Math.cos(a)*rx*.6,ty+Math.sin(a)*ry*.6,rx*.14,ry*.1,0,0,Math.PI*2);ctx.fill()}}
  if(hub){const hg=ctx.createLinearGradient(sx-rx*.24,0,sx+rx*.24,0);hg.addColorStop(0,'#8d9399');hg.addColorStop(.5,'#eef1f4');hg.addColorStop(1,'#7c8288');ctx.beginPath();ctx.ellipse(sx,ty,rx*.24,ry*.24,0,0,Math.PI*2);ctx.fillStyle=hg;ctx.fill()}
  ctx.beginPath();ctx.ellipse(sx,ty,Math.max(2,S*.035),Math.max(1,S*.035*KZ),0,0,Math.PI*2);ctx.fillStyle='#0b0b0b';ctx.fill();
  const fs=Math.max(7,Math.min(15,rx*.26));ctx.save();ctx.translate(sx,ty+ry*.66);ctx.scale(1,.62);ctx.font=`700 ${fs}px system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=txt;
  ctx.fillText(skin==='color'?String(i+1):kgTxt(KGs[i])+(r>.26?' KG':''),0,0);ctx.restore();
  if(o.tint){ctx.beginPath();ctx.ellipse(sx,ty,rx,ry,0,0,Math.PI*2);ctx.fillStyle=o.tint;ctx.fill()}
  if(o.glow){ctx.beginPath();ctx.ellipse(sx,ty,rx+3,ry+3,0,0,Math.PI*2);ctx.strokeStyle=o.glow;ctx.lineWidth=3;ctx.stroke()}
  ctx.restore()}
 function shade(hex,a){const v=parseInt(hex.slice(1),16);let r=v>>16,g=v>>8&255,b=v&255;if(a>0){r+=(255-r)*a;g+=(255-g)*a;b+=(255-b)*a}else{r*=1+a;g*=1+a;b*=1+a}return`rgb(${r|0},${g|0},${b|0})`}
 function pole(p,y0,y1){const[x,z]=pegXZ(p),[sx,s0]=P(x,y0,z),[,s1]=P(x,y1,z),w=Math.max(3,S*.05);const g=ctx.createLinearGradient(sx-w/2,0,sx+w/2,0);g.addColorStop(0,'#6d737a');g.addColorStop(.45,'#f2f4f6');g.addColorStop(1,'#5b6066');ctx.fillStyle=g;ctx.fillRect(sx-w/2,s1,w,s0-s1);
  if(y1>=pegH-1e-6){ctx.beginPath();ctx.ellipse(sx,s1,w/2,w/2*KZ,0,0,Math.PI*2);ctx.fillStyle='#d7dbdf';ctx.fill()}}
 function scene(){const sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#a9d8ec');sky.addColorStop(.34,'#d6eef4');sky.addColorStop(.35,'#3e95b5');sky.addColorStop(.43,'#5fb0c8');sky.addColorStop(.44,'#e2cf9e');sky.addColorStop(1,skin==='red'?'#e7d3a4':'#cdb98a');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<5;i++){ctx.fillRect(((i*97+30)%W),H*.37+i%3*4,40+i*9,1.5)}
  if(mode==='spin'){const[ex,ey]=P(0,0,0),rx=1.3*S,ry=rx*KZ,th=.12*S;ctx.fillStyle='#4b3a2a';ctx.fillRect(ex-.18*S,ey,.36*S,H-ey);
   ctx.beginPath();ctx.ellipse(ex,ey+th+.3*S,rx*.6,ry*.6,0,0,Math.PI*2);ctx.fillStyle='rgba(60,40,10,.25)';ctx.fill();
   const sg=ctx.createLinearGradient(ex-rx,0,ex+rx,0);sg.addColorStop(0,'#5b4532');sg.addColorStop(.5,'#9b7a55');sg.addColorStop(1,'#5b4532');ctx.beginPath();ctx.moveTo(ex-rx,ey);ctx.lineTo(ex-rx,ey+th);ctx.ellipse(ex,ey+th,rx,ry,0,Math.PI,0,true);ctx.lineTo(ex+rx,ey);ctx.closePath();ctx.fillStyle=sg;ctx.fill();
   ctx.beginPath();ctx.ellipse(ex,ey,rx,ry,0,0,Math.PI*2);ctx.fillStyle='#b99a6e';ctx.fill();ctx.beginPath();ctx.ellipse(ex,ey,rx*.9,ry*.9,0,0,Math.PI*2);ctx.fillStyle=matCol();ctx.fill();
   ctx.save();ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2;for(let k=0;k<6;k++){const a=rot+k*Math.PI/3;ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(ex+Math.sin(a)*rx*.9,ey+Math.cos(a)*ry*.9);ctx.stroke()}ctx.restore();return}
  const x0=-1.56,x1=1.56,zb=-.55,zf=.55,c=[P(x0,0,zb),P(x1,0,zb),P(x1,0,zf),P(x0,0,zf)],th=.12*S;
  ctx.fillStyle='#4b3a2a';for(const lx of[x0+.12,x1-.12]){const[a,b]=P(lx,0,zf);ctx.fillRect(a-.05*S,b,.1*S,groundY-b);const[a2,b2]=P(lx,0,zb);ctx.fillRect(a2-.04*S,b2,.08*S,groundY-b2-.05*S)}
  ctx.beginPath();ctx.ellipse(cx,groundY,(x1-x0)/2*S*1.05,.1*S,0,0,Math.PI*2);ctx.fillStyle='rgba(60,40,10,.22)';ctx.fill();
  ctx.beginPath();ctx.moveTo(...c[0]);ctx.lineTo(...c[1]);ctx.lineTo(...c[2]);ctx.lineTo(...c[3]);ctx.closePath();ctx.fillStyle=skin==='red'?'#cfd2d4':'#8e8f8c';ctx.fill();
  ctx.fillStyle=skin==='red'?'#b8231c':'#5f5a52';ctx.fillRect(c[3][0],c[3][1],c[2][0]-c[3][0],th);ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(c[3][0],c[3][1]+th*.7,c[2][0]-c[3][0],th*.3);
  if(skin!=='red'){ctx.strokeStyle='rgba(0,0,0,.18)';ctx.lineWidth=1;for(let k=1;k<4;k++){const z=zb+(zf-zb)*k/4,[a,b]=P(x0,0,z),[a2]=P(x1,0,z);ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(a2,b);ctx.stroke()}}
  const m=[P(-1.49,0,-.42),P(1.49,0,-.42),P(1.49,0,.42),P(-1.49,0,.42)];ctx.beginPath();ctx.moveTo(...m[0]);ctx.lineTo(...m[1]);ctx.lineTo(...m[2]);ctx.lineTo(...m[3]);ctx.closePath();ctx.fillStyle=matCol();ctx.fill();
  if(skin==='red'){ctx.strokeStyle='#c0261f';ctx.lineWidth=3;ctx.stroke()}}
 const matCol=()=>skin==='red'?'#e9e4da':skin==='color'?'#7fc8e0':'#4cc3e6';
 function feet(p){const[x,z]=pegXZ(p);ctx.strokeStyle='#1d1f22';ctx.lineCap='round';ctx.lineWidth=Math.max(3,S*.045);ctx.beginPath();ctx.moveTo(...P(x-.24,0,z));ctx.lineTo(...P(x+.24,0,z));ctx.moveTo(...P(x,0,z-.24));ctx.lineTo(...P(x,0,z+.24));ctx.stroke();ctx.lineCap='butt'}
 function label(p){const[x,z]=pegXZ(p);let sx,sy;if(mode==='spin'){const a=Math.atan2(x,z);[sx,sy]=P(Math.sin(a)*1.17,0,Math.cos(a)*1.17)}else{[sx,sy]=P(x,0,.55);sy+=.06*S}
  ctx.font=`800 ${Math.round(S*.12)}px system-ui,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.45)';ctx.strokeText(String(p+1),sx,sy);
  ctx.fillStyle=p===2?'#ffb066':'#f4efe6';ctx.fillText(String(p+1),sx,sy)}
 function flag(p){{const[tx,ty]=pegTop(2),fh=S*.2;ctx.strokeStyle='#5a5a5a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(tx,ty-fh);ctx.stroke();ctx.beginPath();ctx.moveTo(tx,ty-fh);ctx.lineTo(tx+fh*.75,ty-fh*.78);ctx.lineTo(tx,ty-fh*.56);ctx.closePath();ctx.fillStyle='#ff8a2a';ctx.fill()}}
 function draw(){ctx.setTransform(dpr,0,0,dpr,0,0);let ox=0,oy=0;if(shake>.05){ox=(Math.random()-.5)*shake;oy=(Math.random()-.5)*shake}ctx.translate(ox,oy);
  scene();
  // ground discs (battle loading)
  discs.filter(d=>d.peg===-2).sort((a,b)=>a.gy-b.gy).forEach(d=>cyl(d.gx,d.gy,R[d.i],T[d.i],d.i,{}));
  const order=[0,1,2].sort((a,b)=>pegXZ(a)[1]-pegXZ(b)[1]);
  const free=discs.filter(d=>d.peg===-1);
  for(const p of order){feet(p);const[x,z]=pegXZ(p);
   free.forEach(d=>{const sh=shadowOf(d,p);if(sh){ctx.beginPath();ctx.ellipse(sh[0],sh[1],R[d.i]*S*.9,R[d.i]*S*KZ*.9,0,0,Math.PI*2);ctx.fillStyle=`rgba(0,0,0,${sh[2]})`;ctx.fill()}});
   const on=discs.filter(d=>d.peg===p).sort((a,b)=>a.y-b.y);pole(p,0,pegH);
   on.forEach(d=>{const[sx,sy]=P(x,d.y,z);const o={fz:f(z)};if(hold&&hold.d===d)o.glow='#ffd24a';if(hintMv&&!hold&&hintMv[0]===p&&topOf(p)===d)o.glow='#ff8a2a';cyl(sx,sy,R[d.i],T[d.i],d.i,o)});
   const top=on.length?on[on.length-1]:null,yt=top?top.y+T[top.i]:0;if(yt<pegH)pole(p,yt,pegH);
   if(p===2)flag(2)}
  for(let p=0;p<3;p++)label(p);
  if(hintMv&&!hold)arrow(hintMv[0],hintMv[1]);
  free.forEach(d=>{const o={ang:d.ang||0,glow:hold&&hold.d===d?'#ffd24a':null,tint:d.bad?'rgba(230,40,30,.35)':null};cyl(d.sx,d.sy,R[d.i],T[d.i],d.i,o)});
  if(mode==='spin'&&spinA){ctx.font=`700 ${Math.round(S*.14)}px system-ui,sans-serif`;ctx.textAlign='center';ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillText('⟳ въртят масата',cx,18)}}
 function shadowOf(d,p){const x=(d.sx-cx)/S;let near=-1,b=1e9;for(let q=0;q<3;q++){const dx=Math.abs(pegXZ(q)[0]-x);if(dx<b){b=dx;near=q}}if(near!==p)return null;const z=pegXZ(p)[1],[a,c]=P(x,0,z);const h=(c-d.sy)/S;return h>0?[a,c,Math.max(.05,.3-h*.15)]:null}
 function arrow(a,b){const[ax,ay]=pegTop(a),[bx,byy]=pegTop(b),y0=Math.min(ay,byy)-S*.5;ctx.save();ctx.strokeStyle='#ff8a2a';ctx.lineWidth=5;ctx.lineCap='round';ctx.setLineDash([10,7]);ctx.beginPath();ctx.moveTo(ax,ay-S*.12);ctx.quadraticCurveTo((ax+bx)/2,y0,bx,byy-S*.12);ctx.stroke();ctx.setLineDash([]);
  const ang=Math.atan2(byy-S*.12-y0,bx-(ax+bx)/2);ctx.fillStyle='#ff8a2a';ctx.beginPath();ctx.translate(bx,byy-S*.1);ctx.rotate(ang);ctx.moveTo(4,0);ctx.lineTo(-12,-8);ctx.lineTo(-12,8);ctx.closePath();ctx.fill();ctx.restore()}
 // ---------- simulation ----------
 const followA=(d,dt,fast)=>1-Math.pow(1-(fast?.5:.42-.24*KGs[d.i]/25),dt*60);
 function step(dt){let busy=false,alive=false;
  if(mode==='spin'&&spinA){const t=Math.min(1,(performance.now()-spinA.t0)/spinA.dur),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;rot=spinA.from+(spinA.to-spinA.from)*e;if(t>=1)spinA=null;busy=true}
  if(mode==='spin'&&started&&!done&&!solMode)alive=true;
  if(mode==='spin'&&started&&!done&&!solMode&&!spinA&&!won&&performance.now()>nextSpin){const dir=Math.random()<.5?-1:1;spinA={t0:performance.now(),dur:1400,from:rot,to:rot+dir*(Math.PI/2+Math.random()*Math.PI*.7)};nextSpin=performance.now()+8000+Math.random()*5000;msg('Секундантът завъртя масата! Целта е колът с флагчето.');busy=true}
  for(const d of discs){if(d.peg<0||(hold&&hold.d===d)||movers.some(m=>m.d===d))continue;const rest=restY(d);
   if(d.y>rest+1e-4||d.vy){d.vy-=G*dt;d.y+=d.vy*dt;if(d.y<=rest){d.y=rest;if(-d.vy>.6){land(d,-d.vy);d.vy=-d.vy*(skin==='red'?.32:skin==='iron'?.16:.24)}else d.vy=0}busy=true}}
  if(hold){upd(hold,dt);busy=true}
  for(const m of movers.slice()){upd(m,dt);busy=true}
  for(const d of discs)if(d.peg===-1&&!(hold&&hold.d===d)&&!movers.some(m=>m.d===d)){const p=st.findIndex(s=>s.includes(d.i));if(p>=0){d.peg=p;d.y=hoverH;d.vy=0}else if(d.gx!=null){d.peg=-2;d.sx=d.gx;d.sy=d.gy}}
  if(shake>.05){shake*=.82;busy=true}else shake=0;
  if(opp&&opp.run){oppTick();alive=true}
  if(won&&!busy)finish();
  return busy||alive}
 function upd(m,dt){const d=m.d,a=followA(d,dt,m.fast);
  if(d.peg>=0){const[x,z]=pegXZ(d.peg);let yT;
   if(m.ptr!=null){yT=(by+z*S*KZ-m.py)/(S*CV*f(z))-m.offY}
   else if(m.goal===d.peg&&m.then==='drop'){release(m);return}
   else yT=pegH+.12;
   yT=Math.max(yT,restY(d));d.y+=(yT-d.y)*a;if(m.ptr==null&&yT>d.y)d.y=Math.min(yT,d.y+Math.max(.004,(yT-d.y)*.02));
   if(d.y>pegH+.01&&yT>pegH){const[sx,sy]=P(x,d.y,z);d.sx=sx;d.sy=sy;d.peg=-1;d.ang=0;d.vx=0;if(m.ptr!=null){m.ox=m.px-sx;m.oy=m.py-sy}}
   return}
  if(d.peg===-1){let tx,ty;
   if(m.ptr!=null){tx=m.px-m.ox;ty=m.py-m.oy}
   else if(m.goal==='ground'){tx=d.gx;ty=d.gy;if(Math.hypot(tx-d.sx,ty-d.sy)<2){d.sx=tx;d.sy=ty;d.peg=-2;d.ang=0;removeMover(m);return}}
   else{const[hx,hy]=hoverPt(m.goal),py=pegTop(m.goal)[1],hy2=Math.min(hy,...[0,1,2].map(q=>hoverPt(q)[1]));
    if(Math.abs(hx-d.sx)>4&&d.sy>hy2+4){tx=d.sx;ty=hy2}else if(m.then==='drop'&&Math.abs(hx-d.sx)<=4){tx=hx;ty=py+6}else{tx=hx;ty=hy}
    if(m.then!=='drop'&&Math.hypot(hx-d.sx,hy-d.sy)<1.5){d.sx=hx;d.sy=hy}}
   // the poles and the table stop the disc
   const lo=mode==='duel'?groundY+.3*S:P(0,0,.55)[1];ty=Math.min(ty,lo);
   const nx=d.sx+(tx-d.sx)*a;let ny=d.sy+(ty-d.sy)*a;
   if(m.ptr==null){const dx=tx-d.sx,dy=ty-d.sy,dl=Math.hypot(dx,dy),stp=Math.max(1.2,dl*a);if(dl>stp){d.sx+=dx/dl*stp;ny=d.sy+dy/dl*stp}else{d.sx=tx;ny=ty}}else d.sx=nx;
   d.bad=false;const solid=m.ptr!=null||typeof m.goal==='number';
   for(let p=0;p<3&&solid;p++){const[px,py]=pegTop(p);let dx=Math.abs(d.sx-px);
    if(m.ptr!=null&&dx<.3*S&&ny>py-.18*S&&d.sy<=py+2&&legal(d,p)){d.sx+=(px-d.sx)*.3;dx=Math.abs(d.sx-px)}
    if(ny>py-1&&d.sy<=py+2&&dx<.12*S){const fromAbove=d.sy<=py+1;if(fromAbove&&(m.sol||legal(d,p))&&(m.ptr!=null||m.goal===p)){thread(m,p);return}
     if(fromAbove&&!m.sol&&!legal(d,p)){ny=Math.min(ny,py-1);d.bad=true;if(performance.now()-illegalMsgT>1500){illegalMsgT=performance.now();const tp=topOf(p);msg(`Не може: ${kgTxt(KGs[d.i])} кг върху ${kgTxt(KGs[tp.i])} кг. По-голям диск не ляга върху по-малък.`,'bad')}}}
    else if(dx<R[d.i]*S+.03*S&&ny>py&&d.sy<=py+1)ny=py}
   const vx=(d.sx-(d.px0??d.sx))/Math.max(dt,.001);d.px0=d.sx;d.vx=(d.vx||0)*.8+vx*.2;d.ang=Math.max(-.32,Math.min(.32,d.vx*.0006));d.sy=ny}}
 function thread(m,p){const d=m.d;d.peg=p;d.y=pegH;d.vy=0;d.ang=0;d.bad=false;
  if(m.ptr!=null){const[,z]=pegXZ(p);m.offY=(by+z*S*KZ-m.py)/(S*CV*f(z))-pegH}else if(m.goal===p&&m.then==='drop')release(m)}
 function release(m){const d=m.d;if(hold===m)hold=null;removeMover(m);d.vy=-.4;
  if(!m.sol&&d.peg>=0&&d.peg!==m.from)commit(d,m.from,d.peg);kick()}
 const removeMover=m=>{const i=movers.indexOf(m);if(i>=0)movers.splice(i,1)};
 // ---------- rules / moves ----------
 function commit(d,from,to){hintMv=null;
  if(from==='ground'){st[to].push(d.i);if(!started)startRun();
   if(st[0].length===n){loadPhase=false;msg(`Кулата е заредена (${kgTxt(KGs.reduce((a,b)=>a+b,0))} кг). Сега я премести на кол 3 — минимум ${2**n-1} хода!`,'ok')}else msg(`Заредени ${st[0].length} от ${n}.`);return}
  const d0=curDist();st[from].pop();st[to].push(d.i);const d1=curDist();moves++;hist.push([from,to]);if(!started)startRun();
  if(d1!==d0-1){extra++;if(flaw){flaw=false;if(mode==='flaw')msg(`Излишен ход (ход ${moves}) — безгрешното нареждане е провалено. Продължи или натисни „Отначало“.`,'bad')}}
  else if(mode==='flaw'&&flaw)msg(`Безгрешно: ${moves} от ${2**n-1}.`);else msg('');
  stats();if(d1===0)won=true}
 function startRun(){started=true;tm.reset();if(mode==='spin')nextSpin=performance.now()+6000;if(opp&&!opp.run){opp.run=true;opp.t=performance.now();opp.next=opp.t+gap(true);$('#opt').textContent='тръгна'}}
 function stats(){$('#mv').textContent=moves;$('#er').textContent=extra;const fl=$('#flw');
  if(mode==='flaw'){fl.textContent=flaw?`✔ Безгрешно: ${moves}/${2**n-1}`:'✖ Не е безгрешно';fl.className='flw '+(flaw?'ok':'bad');fl.hidden=false}else{fl.textContent='';fl.className='flw';fl.hidden=true}}
 function finish(){if(done)return;done=true;won=false;const t=tm.stop();PV.markDone(meta.id);const min=2**n-1,key=`hnRec_${n}_${mode}`,rec=PV.store.get(key,null);
  let better=!rec||moves<rec.m||(moves===rec.m&&t<rec.t);if(better)PV.store.set(key,{m:moves,t});showRec();
  let txt=moves===min?`Безгрешно! ${min} хода за ${PV.fmt(t)}.`:`Наредена за ${moves} хода (минимумът е ${min}) за ${PV.fmt(t)}.`;
  if(opp){opp.run=false;txt=opp.fin&&opp.finT<t?`Съперникът беше по-бърз с ${((t-opp.finT)/1000).toFixed(1)} с. `+txt:`Победа над съперника! `+txt}
  if(hints)txt+=` Подсказки: ${hints}.`;if(better&&rec)txt+=' Нов рекорд!';
  msg(moves===min?'Кулата е на третия кол — безгрешно!':'Кулата е на третия кол!','ok');setTimeout(()=>{if(cv.isConnected)PV.win(txt,load)},700)}
 function showRec(){const r=PV.store.get(`hnRec_${n}_${mode}`,null);$('#rc').textContent=r?`${r.m} хода · ${PV.fmt(r.t)}`:'—'}
 // ---------- opponent ----------
 function gap(ld){const o=OPP[oppLv],base=ld?o.ld:o.mv*(n>=7?.8:1);return(base*(.7+Math.random()*.6))*1000}
 function oppTick(){const now=performance.now();if(now<opp.next||opp.fin)return;
  if(opp.k<n){opp.k++;opp.next=now+gap(opp.k<n)}else{opp.m++;if(Math.random()<.05&&opp.m<opp.goal-2)opp.goal+=2;opp.next=now+gap(false)}
  const tot=n+opp.goal,dn=opp.k+opp.m;$('#obi').style.width=(100*dn/tot).toFixed(1)+'%';$('#opt').textContent=opp.k<n?`зарежда ${opp.k}/${n}`:`${opp.m}/${opp.goal} хода`;
  if(opp.k>=n&&opp.m>=opp.goal){opp.fin=true;opp.finT=tm.get();$('#opt').textContent='нареди!';if(!done)msg('Съперникът нареди кулата първи! Довърши своята — времето продължава.','bad')}}
 // ---------- input ----------
 function toC(e){const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]}
 function pegAt(x,y){let best=-1,bd=1e9;for(let p=0;p<3;p++){const[px,z]=pegXZ(p),[sx,sb]=P(px,0,z),[,stp]=P(px,hoverH+.45,z);if(y<stp||y>sb+.3*S)continue;const dx=Math.abs(x-sx)-z*4;if(Math.abs(x-sx)<.5*S*f(z)&&dx<bd){bd=dx;best=p}}return best}
 function groundAt(x,y){let best=null;for(const d of discs){if(d.peg!==-2)continue;const rx=R[d.i]*S,ry=rx*KZ,h=T[d.i]*S*CV;if(Math.abs(x-d.gx)<=rx&&y>=d.gy-h-ry&&y<=d.gy+ry&&(!best||d.gy>best.gy))best=d}return best}
 function heldHit(x,y){if(!hold||hold.d.peg!==-1)return false;const d=hold.d,rx=R[d.i]*S;return Math.abs(x-d.sx)<rx+10&&y>d.sy-T[d.i]*S-rx*KZ-14&&y<d.sy+rx*KZ+14}
 function grabPeg(p,e,x,y){const d=topOf(p);if(!d){msg(`Кол ${p+1} е празен.`);return false}
  if(loadPhase){msg('Първо качи всички дискове на кол 1.');return false}
  const[,z]=pegXZ(p),fy=(by+z*S*KZ-y)/(S*CV*f(z));hold={d,from:p,ptr:e?e.pointerId:null,px:x,py:y,offY:Math.max(0,Math.min(fy-d.y,.6)),x0:x,y0:y,t0:performance.now(),moved:false};
  if(e)try{cv.setPointerCapture(e.pointerId)}catch(_){}hintMv=null;return true}
 function sendTo(p){if(!hold)return;const m=hold;
  if(m.from==='ground'){if(p!==0){msg('Дисковете се качват на кол 1.','bad');m.ptr=null;m.goal='ground';movers.push(m);hold=null;kick();return}
   const hv=Math.max(...discs.filter(x=>x.peg===-2||x===m.d&&!st[0].includes(x.i)).map(x=>x.i));
   if(m.d.i!==hv){msg(`Първо най-тежкия диск на земята — ${kgTxt(KGs[hv])} кг. Най-тежкият е най-отдолу.`,'bad');m.ptr=null;m.goal='ground';movers.push(m);hold=null;kick();return}}
  else if(p!==m.from&&!legal(m.d,p)){msg(`Не може: ${kgTxt(KGs[m.d.i])} кг върху ${kgTxt(KGs[topOf(p).i])} кг. Дискът се връща.`,'bad');p=m.from}
  m.ptr=null;m.goal=p;m.then='drop';if(m.d.peg>=0&&m.d.peg===p)p===m.from?release(m):0;if(hold===m){hold=null;movers.push(m)}kick()}
 cv.addEventListener('pointerdown',e=>{if(solMode||done)return;getAC();const[x,y]=toC(e);e.preventDefault();cv.focus({preventScroll:true});
  if(hold&&hold.ptr==null){if(heldHit(x,y)){hold.ptr=e.pointerId;hold.px=x;hold.py=y;hold.ox=x-hold.d.sx;hold.oy=y-hold.d.sy;hold.x0=x;hold.y0=y;hold.t0=performance.now();hold.moved=true;hold.goal=null;try{cv.setPointerCapture(e.pointerId)}catch(_){}return}
   const p=pegAt(x,y);if(p>=0)sendTo(p);return}
  if(hold)return;
  if(mode==='duel'&&loadPhase){const d=groundAt(x,y);if(d){if(!started)startRun();d.peg=-1;d.sx=d.gx;d.sy=d.gy;d.ang=0;hold={d,from:'ground',ptr:e.pointerId,px:x,py:y,ox:x-d.gx,oy:y-d.gy,x0:x,y0:y,t0:performance.now(),moved:false};try{cv.setPointerCapture(e.pointerId)}catch(_){}kick();return}}
  const p=pegAt(x,y);if(p<0)return;if(grabPeg(p,e,x,y))kick()});
 cv.addEventListener('pointermove',e=>{if(!hold||hold.ptr!==e.pointerId)return;const[x,y]=toC(e);hold.px=x;hold.py=y;if(Math.hypot(x-hold.x0,y-hold.y0)>9)hold.moved=true;kick()});
 const up=e=>{if(!hold||hold.ptr!==e.pointerId)return;const m=hold,d=m.d;
  if(!m.moved&&performance.now()-m.t0<450){m.ptr=null;if(m.from==='ground'){sendTo(0);return}m.goal=m.from;m.then='hover';msg(`Държиш ${kgTxt(KGs[d.i])} кг. Докосни кол, за да го пуснеш.`);kick();return}
  m.ptr=null;
  if(d.peg>=0){release(m);return}
  // free in the air: the nearest pole takes it
  let best=-1,bd=.5*S;for(let p=0;p<3;p++){const dx=Math.abs(pegTop(p)[0]-d.sx);if(dx<bd){bd=dx;best=p}}
  if(m.from==='ground'){if(best===0)sendTo(0);else{m.goal='ground';hold=null;movers.push(m);msg('Дискът се връща на земята.');kick()}return}
  if(best<0){best=m.from;msg('Дискът се върна на мястото си.')}
  sendTo(best)};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('keydown',e=>{const k=+e.key;if(!(k>=1&&k<=3)||solMode||done)return;e.preventDefault();getAC();
  if(mode==='duel'&&loadPhase){const g=discs.filter(d=>d.peg===-2).sort((a,b)=>b.i-a.i)[0];if(g&&!hold){if(!started)startRun();g.peg=-1;g.sx=g.gx;g.sy=g.gy;hold={d:g,from:'ground',ptr:null,t0:0};sendTo(k-1)}return}
  if(hold&&hold.ptr==null){sendTo(k-1);return}if(hold)return;if(grabPeg(k-1,null,0,0)){hold.goal=hold.from;hold.then='hover';kick()}});
 // ---------- loop ----------
 function loop(t){raf=0;if(!cv.isConnected)return;const dt=Math.min(.05,last?(t-last)/1000:.016);last=t;const busy=step(dt);draw();if(busy||solPlay)raf=requestAnimationFrame(loop);else last=0}
 const kick=()=>{if(!raf&&cv.isConnected){last=0;raf=requestAnimationFrame(loop)}};
 // ---------- setup ----------
 function layout(ids){const rows=n>4?2:1,per=Math.ceil(n/rows);ids.forEach((i,k)=>{const r=Math.floor(k/per),c=k%per,cnt=Math.min(per,ids.length-r*per),span=W*.84,d=discs[i];d.peg=-2;d.gx=W*.08+span*(c+.5)/Math.max(1,cnt)+(r%2?S*.12:0);d.gy=groundY+.2*S+r*.36*S})}
 function placeGround(){layout(PV.shuffle([...Array(n).keys()]))}
 function load(){if(solMode)solEnd(false);stopPlay();setup();rot=-2*Math.PI/3;spinA=null;geom();
  st=[[],[],[]];discs=[...Array(n).keys()].map(i=>({i,peg:0,y:0,vy:0,sx:0,sy:0,ang:0}));movers=[];hold=null;
  loadPhase=mode==='duel';if(loadPhase)placeGround();else{st[0]=[...Array(n).keys()].reverse();discs.forEach(d=>d.y=restY(d))}
  moves=0;extra=0;flaw=true;hints=0;hist=[];done=false;started=false;won=false;hintMv=null;shake=0;tm.reset();tm.stop();$('#tm').textContent='0:00';
  opp=mode==='duel'?{run:false,k:0,m:0,goal:2**n-1,fin:false}:null;$('#opp').classList.toggle('on',!!opp);$('#obi').style.width='0';$('#opt').textContent='чака';
  $('#opb').hidden=mode!=='duel';$('#mn').textContent=2**n-1;$('#kg').textContent=kgTxt(KGs.reduce((a,b)=>a+b,0))+' кг';
  view.querySelectorAll('#nb [data-n]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===n));view.querySelectorAll('#mdb [data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===mode));
  view.querySelectorAll('#skb [data-s]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===skin));view.querySelectorAll('#opb [data-o]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.o===oppLv));
  stats();showRec();
  msg(mode==='duel'?'Дисковете са на земята. Качи ги на кол 1 — най-тежкия първи. Съперникът тръгва с първото ти докосване.':mode==='flaw'?`Безгрешно: точно ${2**n-1} хода, без нито един излишен.`:mode==='spin'?'Масата ще се върти. Премести кулата на кола с флагчето.':'Хвани горния диск и го вдигни по кола — или просто докосни кол.');
  draw();kick()}
 // ---------- undo / hint / solution ----------
 function snapAll(){for(const m of movers.slice()){const d=m.d;if(m.goal==='ground'){d.peg=-2;d.sx=d.gx;d.sy=d.gy}else if(typeof m.goal==='number'){d.peg=m.goal;if(!m.sol&&m.goal!==m.from&&m.then==='drop'&&!st[m.goal].includes(d.i))commit(d,m.from,m.goal)}removeMover(m)}
  if(hold){const d=hold.d;if(hold.from==='ground'){d.peg=-2;d.sx=d.gx;d.sy=d.gy}else d.peg=hold.from;hold=null}
  discs.forEach(d=>{if(d.peg>=0){d.y=restY(d);d.vy=0}d.ang=0;d.bad=false})}
 $('#un').onclick=()=>{if(solMode||done)return;snapAll();const mv=hist.pop();if(!mv){msg('Няма ход за връщане.');draw();return}const[a,b]=mv,d=topOf(b);st[b].pop();st[a].push(d.i);movers.push({d,from:b,goal:a,then:'drop',ptr:null,fast:true,sol:true});moves++;extra++;flaw=false;stats();
  msg(mode==='flaw'?'Върнах хода — броим го като ход, така че вече не е безгрешно.':'Върнах последния ход (броим го като ход).');kick()};
 $('#hn').onclick=()=>{if(solMode||done)return;if(loadPhase){const g=discs.filter(d=>d.peg===-2).sort((a,b)=>b.i-a.i)[0];msg(`Подсказка: качи на кол 1 най-тежкия диск на земята — ${kgTxt(KGs[g.i])} кг.`,'ok');hints++;return}
  snapAll();const b=bestMove();if(!b){draw();return}hints++;hintMv=b;const d=topOf(b[0]);msg(`Подсказка: премести ${kgTxt(KGs[d.i])} кг от кол ${b[0]+1} на кол ${b[1]+1}. До края: ${curDist()} хода.`,'ok');draw()};
 function stopPlay(){if(solPlay){clearTimeout(solPlay);solPlay=0}$('#sa').textContent='▶ Пусни'}
 function solShow(){const L=solPath.length;$('#sbl').textContent=solK?`Ход ${solK} от ${L}: кол ${solPath[solK-1][0]+1} → ${solPath[solK-1][1]+1}`:`Решение: ${L} хода`;$('#sp').disabled=!solK;$('#sn').disabled=solK>=L}
 function solGo(k){snapAll();if(k>solK){const[a,b]=solPath[solK];const d=topOf(a);st[a].pop();st[b].push(d.i);movers.push({d,from:a,goal:b,then:'drop',ptr:null,fast:true,sol:true});solK++}
  else if(k<solK){solK--;const[a,b]=solPath[solK];const d=topOf(b);st[b].pop();st[a].push(d.i);movers.push({d,from:b,goal:a,then:'drop',ptr:null,fast:true,sol:true})}solShow();kick()}
 function solOpen(){if(solMode||done)return;snapAll();if(loadPhase){const g=discs.filter(d=>d.peg===-2).sort((a,b)=>b.i-a.i);g.forEach(d=>{st[0].push(d.i);d.peg=0;d.y=restY(d)});loadPhase=false}
  solPath=solveFrom();if(!solPath.length){msg('Кулата вече е на мястото си.');return}solStart=st.map(s=>s.slice());solMode=true;solK=0;hintMv=null;$('#sb').classList.add('on');$('#mb').hidden=true;msg('Натискай „Следващ ход“ или „▶ Пусни“.');solShow();draw()}
 function solEnd(restore){stopPlay();solMode=false;$('#sb').classList.remove('on');$('#mb').hidden=false;if(restore){movers=[];st=solStart.map(s=>s.slice());discs.forEach(d=>{d.peg=st.findIndex(s=>s.includes(d.i));d.y=restY(d);d.vy=0});msg('Дисковете са там, където ги остави.');draw()}}
 function playNext(){solPlay=0;if(!solMode)return;if(solK>=solPath.length){stopPlay();return}solGo(solK+1);solPlay=setTimeout(playNext,n>=7?320:520)}
 $('#so').onclick=solOpen;$('#sx').onclick=()=>solEnd(true);$('#sn').onclick=()=>{stopPlay();if(solK<solPath.length)solGo(solK+1)};$('#sp').onclick=()=>{stopPlay();if(solK>0)solGo(solK-1)};
 $('#sa').onclick=()=>{if(solPlay){stopPlay();return}if(solK>=solPath.length)return;$('#sa').textContent='❚❚ Пауза';playNext()};
 $('#nb').onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;n=+b.dataset.n;PV.store.set('hnN',n);load()};
 $('#mdb').onclick=e=>{const b=e.target.closest('[data-m]');if(!b)return;mode=b.dataset.m;PV.store.set('hnMode',mode);load()};
 $('#skb').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;skin=b.dataset.s;PV.store.set('hnSkin',skin);view.querySelectorAll('#skb [data-s]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.s===skin));draw()};
 $('#opb').onclick=e=>{const b=e.target.closest('[data-o]');if(!b)return;oppLv=+b.dataset.o;PV.store.set('hnOpp',oppLv);load()};
 $('#sd').checked=snd;$('#sd').onchange=()=>{snd=$('#sd').checked;PV.store.set('hnSnd',snd)};
 $('#nw').onclick=load;
 const ro=new ResizeObserver(()=>{if(!cv.isConnected){ro.disconnect();return}const w=$('#stg').clientWidth;if(Math.abs(w-W)>2&&w>0){snapAll();geom();if(loadPhase)layout(discs.filter(d=>d.peg===-2).sort((a,b)=>a.gx-b.gx).map(d=>d.i));draw()}});ro.observe($('#stg'));
 load();
 view.__hn={get st(){return st},get n(){return n},get moves(){return moves},get extra(){return extra},get flaw(){return flaw},get done(){return done},get loadPhase(){return loadPhase},get busy(){return !!(hold||movers.length)||discs.some(d=>d.peg>=0&&(d.vy||d.y>restY(d)+1e-4))},
  bestMove,solveFrom,pegTop,hoverPt,groundAt,get discs(){return discs},get W(){return W},get H(){return H},get S(){return S},get opp(){return opp},get mode(){return mode},snapAll,P,pegXZ,get pegH(){return pegH}};
}
window.PVREG('hanoi',mount);
}
