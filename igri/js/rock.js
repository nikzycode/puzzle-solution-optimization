{
const PV=window.PV;
// Side view, metres, body frame: origin on the ground under the rocker's arc centre (at rest), y up, dragon faces +x.
// The body is a rocker (circular bottom, radius R) that rolls on the sand. The head is hinged on the body and held by a rubber
// strap that lets it droop forward; the rope from the back of the head to the player's hands pulls it back.
const G=9.81,R=5.0,MB=140,XB=-0.15,YB=0.45,IB=170,MP=75,DECK=0.85,MC=1.5,CS=0.17,
 HX=1.55,HY=1.0,MH=18,HCX=0.55,HCY=1.2,KH=700,B0=0,CH=120,BMIN=-10*Math.PI/180,BMAX=40*Math.PI/180,
 AX=0.1,AY=1.65,TMAX=450,CA=1.1,XT=-1.72,XF=0.95,VW=0.85,SLIDE=13*Math.PI/180,PFALL=16*Math.PI/180,
 WORD=[...'ПОБЕДА'];
const slotLocal=k=>[0.42+CS*k,1.72+CS/2];
const rcw=(a,x,y)=>[x*Math.cos(a)+y*Math.sin(a),-x*Math.sin(a)+y*Math.cos(a)];
function makeSim(){
 const s={a:0,va:0,acc:0,b:0.5,vb:0,xp:XT,vp:0,ap:0,T:0,u:0,walk:0,t:0,carry:null,placed:[],pile:WORD.slice(),slideT:0,ev:null,fallen:0,stand:0};
 // head parts in head-local coords (relative to hinge, upright)
 function headParts(){const p=[[MH,HCX,HCY]];s.placed.forEach((c,k)=>{if(c){const q=slotLocal(k);p.push([MC,q[0],q[1]])}});return p}
 function hands(){return[s.xp+0.28,DECK+1.05]}
 // body-frame positions of all masses (head parts rotated by b about the hinge)
 function masses(){const m=[[MB,XB,YB],[MP,s.xp,DECK+1.0]];if(s.carry)m.push([MC,s.xp+0.3,DECK+1.0]);
  s.pile.forEach((c,k)=>m.push([MC,XT-0.12+(k%3)*0.02,DECK+CS*(0.5+Math.floor(k/3))]));
  for(const[mm,x,y]of headParts()){const q=rcw(s.b,x,y);m.push([mm,HX+q[0],HY+q[1]])}return m}
 function headTorques(T){// clockwise torques about the hinge (world gravity)
  const ab=s.a+s.b;let tg=0,I=0.6;for(const[m,x,y]of headParts()){const q=rcw(ab,x,y);tg+=m*G*q[0];I+=m*(x*x+y*y)}
  const ts=-KH*(s.b-B0);
  // rope: from A (on head) to the hands; both expressed in the body frame, then the torque in the body frame (same sign convention)
  const qa=rcw(s.b,AX,AY),Aw=[HX+qa[0],HY+qa[1]],h=hands(),d=[h[0]-Aw[0],h[1]-Aw[1]],L=Math.hypot(d[0],d[1])||1,F=[T*d[0]/L,T*d[1]/L];
  const tr=-(qa[0]*F[1]-qa[1]*F[0]);return{tg,ts,tr,I,rope1:T?tr/T:-(qa[0]*d[1]/L-qa[1]*d[0]/L)}}
 function step(dt){s.t+=dt;
  // player
  const vt=VW*s.walk;const ap=Math.max(-3,Math.min(3,(vt-s.vp)/0.15));s.vp+=ap*dt;s.xp+=s.vp*dt;
  if(s.xp<XT){s.xp=XT;s.vp=Math.max(0,s.vp)}if(s.xp>XF){s.xp=XF;s.vp=Math.min(0,s.vp)}
  const gait=Math.abs(s.vp)>.08?0.9*Math.sin(2*Math.PI*1.9*s.t)*Math.min(1,Math.abs(s.vp)/.5):0;s.ap=ap+gait;
  // rope tension follows the hands with a short lag
  s.T+=(s.u*TMAX-s.T)*Math.min(1,dt/0.12);
  // rocker
  let M=0,X=0,Y=0,IP=IB;for(const[m,x,y]of masses()){M+=m;X+=m*x;Y+=m*y;IP+=m*(x*x+y*y)}X/=M;Y/=M;
  const dx=X,dy=Y-R,hh=dx*Math.cos(s.a)+dy*Math.sin(s.a);
  s.acc=(M*G*hh-MP*s.ap*DECK-CA*IP*s.va*0.35)/IP;s.va+=s.acc*dt;s.a+=s.va*dt;
  // head
  const H=headTorques(s.T);let bacc=(H.tg+H.ts+H.tr-CH*s.vb)/H.I-s.acc;s.vb+=bacc*dt;s.b+=s.vb*dt;
  if(s.b<BMIN){s.b=BMIN;if(s.vb<0)s.vb*=-.2}if(s.b>BMAX){s.b=BMAX;if(s.vb>0)s.vb*=-.2}
  // failures
  if(s.pre)return;
  const ph=s.a+s.b;if(s.placed.some(Boolean)&&Math.abs(ph)>SLIDE){s.slideT+=dt;if(s.slideT>.3){s.ev={k:'slide',dir:Math.sign(ph),cubes:s.placed.filter(Boolean)};s.pile.push(...s.placed.filter(Boolean));s.placed=[];s.slideT=0}}else s.slideT=0;
  if(Math.abs(s.a)>PFALL&&!s.fallen){s.fallen=1;s.ev={k:'fall',dir:Math.sign(s.a)};if(s.carry){s.pile.push(s.carry);s.carry=null}s.xp=XT;s.vp=0;s.walk=0}
  else if(Math.abs(s.a)<PFALL*.6)s.fallen=0;
  // pick up / place when standing still at an end
  if(Math.abs(s.vp)<.05)s.stand+=dt;else s.stand=0;
  if(s.stand<.3)s.tiltMsg=0;
  if(s.stand>.3){if(!s.carry&&s.xp<=XT+.03&&s.pile.length){const next=WORD.find((c,k)=>!s.placed[k]&&s.pile.includes(c));if(next){s.pile.splice(s.pile.indexOf(next),1);s.carry=next;s.ev={k:'pick',c:next}}}
   else if(s.carry&&s.xp>=XF-.03){if(Math.abs(s.a+s.b)<6*Math.PI/180){const k=WORD.indexOf(s.carry);s.placed[k]=s.carry;s.carry=null;s.ev={k:'place',c:WORD[k]};if(WORD.every((c,j)=>s.placed[j]))s.ev={k:'win'}}else if(!s.tiltMsg){s.tiltMsg=1;s.ev={k:'tilt'}}}}}
 // autopilot: walk and level the platform with the rope
 function auto(){const want=s.carry?XF:XT;const d=want-s.xp;const H=headTorques(1);
  const bd=Math.max(BMIN+.02,Math.min(BMAX-.05,-s.a)),save=s.b;s.b=bd;const H2=headTorques(1);s.b=save;
  let T=-(H2.tg+H2.ts)/H2.rope1;T+=-700*(s.b-bd)/(-H2.rope1)*0+900*(s.b-bd)+120*s.vb;s.u=Math.max(0,Math.min(1,T/TMAX));
  const settle=Math.abs(s.va)<.03&&Math.abs(s.a+s.b)<.05;
  if(Math.abs(d)>.02){if(s.walk===0&&!settle)return settle;s.walk=Math.sign(d)*Math.min(.55,Math.abs(d)*1.2+.12)}else s.walk=0;return settle}
 s.pre=1;for(let i=0;i<4000;i++)step(1/400);s.pre=0;s.t=0;s.ev=null;
 return{s,step,auto,headTorques,masses}}
if(typeof document==='undefined'){window.__ROCK=makeSim}else{
function mount(view,meta){
 view.innerHTML=`<style>
 .rock .stage{height:auto;min-height:0;background:#d7c49c!important}
 .rock svg{display:block;width:100%;touch-action:none}
 .rctl{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:stretch;margin:8px 0}
 .rctl .wk{display:flex;gap:8px}.rctl .wk .btn{flex:1;font-size:17px;padding:16px 6px;touch-action:none;user-select:none}
 .rope{position:relative;width:86px;height:150px;border-radius:14px;background:var(--panel);border:1px solid var(--line);touch-action:none;cursor:ns-resize}
 .rope .tr{position:absolute;left:41px;top:10px;bottom:10px;width:4px;background:#c9a46a;border-radius:2px}
 .rope .kn{position:absolute;left:23px;width:40px;height:26px;border-radius:8px;background:#8a5a2b;border:2px solid #f5ecdd;margin-top:-13px}
 .rope .lb{position:absolute;left:0;right:0;bottom:-2px;text-align:center;font-size:11px;color:var(--mut)}
 .rope .tv{position:absolute;left:0;right:0;top:2px;text-align:center;font-size:12px;font-weight:700}
 </style>
 <div class="pv rock"><h1>${PV.esc(meta.t)}</h1><p class="goal">Пренеси кубчетата П-О-Б-Е-Д-А едно по едно от опашката до главата на дракона. Драконът се люлее, докато ходиш, а въжето държи главата — дърпай го така, че площадката с кубчетата да остане хоризонтална. Наклони ли се много — кубчетата падат.</p>
 <div class="stage" id="stg"><svg id="sv" viewBox="-2.9 -3.5 6.2 4.1" aria-label="Люлеещият се дракон"></svg>
 <div class="hud">Време <b id="tm">0:00</b> · Падания <b id="fl">0</b></div></div>
 <div class="rctl"><div><div class="wk"><button class="btn" id="wb" aria-label="Върви назад към опашката">◀ назад</button><button class="btn" id="wf" aria-label="Върви напред към главата">напред ▶</button></div>
 <div class="stat" style="margin-top:8px">Наклон на площадката <b id="pt">0°</b><span>Драконът <b id="at">0°</b></span></div><div class="msg" id="msg" aria-live="polite"></div></div>
 <div class="rope" id="rp" role="slider" aria-label="Опъване на въжето" aria-valuemin="0" aria-valuemax="100" tabindex="0"><div class="tv" id="tv">0 N</div><div class="tr"></div><div class="kn" id="kn"></div><div class="lb">дърпай ↓</div></div></div>
 <div class="bar" id="mb"><button class="btn" id="rs">↺ Отначало</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>◀ ▶ (задръж) — вървиш по гърба на дракона. Стигнеш ли опашката и спреш, взимаш следващото кубче. Стигнеш ли главата и спреш — слагаш го.</li>
 <li>Въжето (вдясно) — плъзни дръжката надолу, за да дърпаш по-силно. Пуснеш ли я, ръката държи въжето със същата сила.</li>
 <li>Когато вървиш напред, предницата слиза надолу — дърпай повече. Когато се връщаш назад, предницата се вдига — отпусни. Всяко сложено кубче прави главата по-тежка.</li>
 <li>Площадката трябва да е под ${Math.round(SLIDE*180/Math.PI)}°, иначе кубчетата се плъзгат и падат. Над ${Math.round(PFALL*180/Math.PI)}° падаш и ти. Клавиши: ← → и ↑ ↓.</li></ul></div></div>`;
 const $=q=>view.querySelector(q),msgEl=$('#msg'),sv=$('#sv');
 const msg=(t,c)=>{msgEl.textContent=t||'';msgEl.className='msg'+(c?' '+c:'')};
 let sim=makeSim(),S=sim.s,tm=PV.timer($('#tm')),falls=0,auto=false,won=false,hint=0;
 const deg=a=>Math.round(a*180/Math.PI);
 // static art (body frame), drawn inside a group that is rolled/rotated each frame
 const arc=[];for(let x=-2.02;x<=2.021;x+=.04)arc.push([x,R-Math.sqrt(R*R-x*x)]);
 const bodyD='M'+arc.map(p=>p.map(n=>n.toFixed(3)).join(' ')).join('L')+`L2.02 ${DECK}L1.3 ${DECK}L1.3 ${DECK}L-2.0 ${DECK}Z`;
 const tailD=`M-1.98 ${DECK}C-2.3 ${DECK+.05} -2.55 ${DECK+.35} -2.45 ${DECK+.7}C-2.38 ${DECK+.95} -2.1 ${DECK+.95} -2.12 ${DECK+.72}C-2.14 ${DECK+.56} -2.3 ${DECK+.58} -2.28 ${DECK+.7}C-2.25 ${DECK+.6} -2.1 ${DECK+.3} -1.9 ${DECK+.3}Z`;
 let scales='';for(let x=-1.85;x<1.9;x+=.16)for(let r=0;r<2;r++){const y=DECK-.12-r*.13,yy=y-(R-Math.sqrt(R*R-x*x))*0;if(y<R-Math.sqrt(R*R-x*x)+.06)continue;scales+=`M${(x+r*.08-.07).toFixed(2)} ${y.toFixed(2)}a.075 .075 0 0 0 .15 0`}
 let spikes='';for(let x=-1.8;x<1.3;x+=.22)spikes+=`M${x.toFixed(2)} ${DECK-.02}l.08 -.14l.08 .14Z`;
 let planks='';for(let x=-1.98;x<1.3;x+=.18)planks+=`M${x.toFixed(2)} ${DECK}v.035`;
 // head (head-local, hinge at 0,0)
 const headD=`M-.08 .02C-.1 .5 -.02 1.0 .05 1.3C.08 1.5 .14 1.7 .26 1.72L1.45 1.72C1.6 1.72 1.66 1.6 1.62 1.5L1.5 1.36C1.4 1.3 1.2 1.3 1.0 1.32L.7 1.28C.55 1.22 .45 1.0 .42 .7C.38 .45 .28 .2 .18 .02Z`;
 const jawD=`M.62 1.27C.75 1.12 1.0 1.08 1.38 1.18L1.5 1.36C1.3 1.3 1.0 1.32 .7 1.28Z`;
 let teeth='';for(let x=.78;x<1.45;x+=.1)teeth+=`M${x.toFixed(2)} 1.31l.03 -.07l.03 .07Z`;
 sv.innerHTML=`<defs><linearGradient id="rsky" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e4f3fb"/><stop offset="1" stop-color="#a9d8f2"/></linearGradient><linearGradient id="rsand" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e6d7b6"/><stop offset="1" stop-color="#d3bf95"/></linearGradient></defs><g transform="scale(1 -1)"><rect x="-3" y="0.62" width="6.4" height="3" fill="url(#rsky)"/><rect x="-3" y="0.38" width="6.4" height=".25" fill="#3f93c4"/><rect x="-3" y="0.36" width="6.4" height=".04" fill="#7cc0e4"/><rect x="-3" y="-0.7" width="6.4" height="1.07" fill="url(#rsand)"/><ellipse id="shd" cx="0" cy="-0.02" rx="1.6" ry=".07" fill="rgba(60,40,10,.25)"/><g id="wld">
 <g id="body"><path d="${tailD}" fill="#2a74b3" stroke="#103a5e" stroke-width=".02"/><path d="M-2.42 ${DECK+.72}l-.16 .1l.12 .08l-.14 .12l.18 0" fill="#f2c94c" stroke="#103a5e" stroke-width=".012"/>
 <path d="${bodyD}" fill="#2f86c8" stroke="#103a5e" stroke-width=".025"/><path d="${scales}" fill="none" stroke="#9fd3f5" stroke-width=".012" opacity=".8"/>
 <path d="${spikes}" fill="#f2c94c" stroke="#103a5e" stroke-width=".01"/><rect x="-2" y="${DECK-.01}" width="3.32" height=".05" fill="#9a6a3c" stroke="#5b3a1c" stroke-width=".008"/><path d="${planks}" stroke="#5b3a1c" stroke-width=".008"/>
 <rect x="${XT-.24}" y="${DECK}" width=".34" height=".03" fill="#5b3a1c"/>
 <circle cx="${HX}" cy="${HY}" r=".07" fill="#8b949b" stroke="#333" stroke-width=".01"/>
 <g id="pile"></g>
 <g id="head" transform=""><path d="${headD}" fill="#2f86c8" stroke="#103a5e" stroke-width=".025"/><path d="${jawD}" fill="#1e5f95" stroke="#103a5e" stroke-width=".02"/><path d="${teeth}" fill="#fff"/>
  <path d="M.24 1.7L.02 1.98L.3 1.74M.42 1.72L.3 2.02L.52 1.72" fill="#f2c94c" stroke="#103a5e" stroke-width=".012"/>
  <ellipse cx=".62" cy="1.52" rx=".1" ry=".07" fill="#ffe46b" stroke="#103a5e" stroke-width=".015"/><ellipse cx=".64" cy="1.52" rx=".025" ry=".055" fill="#111"/>
  <circle cx="1.5" cy="1.56" r=".022" fill="#103a5e"/><path d="M.0 .4l-.12 .06l.12 .08M.06 .8l-.12 .06l.12 .08" fill="#f2c94c" stroke="#103a5e" stroke-width=".01"/>
  <rect x=".3" y="1.7" width="1.18" height=".035" fill="#9a6a3c" stroke="#5b3a1c" stroke-width=".008"/>
  ${WORD.map((c,k)=>{const q=slotLocal(k);return`<rect x="${(q[0]-CS/2).toFixed(3)}" y="1.735" width="${CS}" height=".006" fill="#f5ecdd" opacity=".6"/>`}).join('')}
  <g id="placed"></g><circle cx="${AX}" cy="${AY}" r=".03" fill="#ccc" stroke="#333" stroke-width=".008"/></g>
 <g id="man"></g></g>
 <path id="rope" fill="none" stroke="#e8d2a2" stroke-width=".025" stroke-linecap="round"/>
 <g id="fx"></g></g></g>`;
 const cube=(c,x,y,rot)=>`<g transform="translate(${x.toFixed(3)} ${y.toFixed(3)})${rot?` rotate(${rot})`:''}"><rect x="${-CS/2}" y="${-CS/2}" width="${CS}" height="${CS}" rx=".015" fill="#f6f1e4" stroke="#7a5a2c" stroke-width=".01"/><text transform="scale(1 -1)" y=".045" text-anchor="middle" font-size=".13" font-weight="700" fill="#b3261e" font-family="'Russo One',Arial,sans-serif">${c}</text></g>`;
 function manSvg(){const x=S.xp,ph=S.t*2*Math.PI*1.9,mv=Math.min(1,Math.abs(S.vp)/.4),sw=.22*Math.sin(ph)*mv,hip=[x,DECK+.92],sh=[x,DECK+1.45];
  const lean=-Math.min(.25,S.T/TMAX*.3),shx=sh[0]+lean,hd=[shx+.02,DECK+1.68];const h=[S.xp+.28,DECK+1.05];
  return`<g stroke="#2b2b2b" stroke-width=".06" stroke-linecap="round" fill="none"><path d="M${hip[0]} ${hip[1]}L${hip[0]+sw} ${DECK+.47}L${hip[0]+sw*1.1+.06} ${DECK+.02}M${hip[0]} ${hip[1]}L${hip[0]-sw} ${DECK+.47}L${hip[0]-sw*1.1+.06} ${DECK+.02}"/>
  <path d="M${hip[0]} ${hip[1]}L${shx} ${sh[1]}" stroke="#d8401c" stroke-width=".16"/><path d="M${shx} ${sh[1]-.04}L${(shx+h[0])/2} ${sh[1]-.28}L${h[0]} ${h[1]}" stroke="#e8b48a" stroke-width=".05"/></g>
  <circle cx="${hd[0]}" cy="${hd[1]}" r=".12" fill="#e8b48a" stroke="#2b2b2b" stroke-width=".015"/><path d="M${hd[0]-.12} ${hd[1]+.02}a.12 .12 0 0 1 .24 0Z" fill="#3b2a1a"/>
  ${S.carry?cube(S.carry,x+.3,DECK+1.0,0):''}`}
 function draw(){
  const[rx]=[R*S.a];$('#shd').setAttribute('cx',rx.toFixed(3));$('#wld').setAttribute('transform',`translate(${rx.toFixed(4)} 0) rotate(${(-S.a*180/Math.PI).toFixed(3)} 0 ${R})`);
  $('#head').setAttribute('transform',`translate(${HX} ${HY}) rotate(${(-S.b*180/Math.PI).toFixed(3)})`);
  $('#placed').innerHTML=S.placed.map((c,k)=>{if(!c)return'';const q=slotLocal(k);return cube(c,q[0],q[1],0)}).join('');
  $('#pile').innerHTML=S.pile.map((c,k)=>cube(c,XT-.12+(k%3)*.03-(Math.floor(k/3)%2)*.0+((k%3)-1)*.0,DECK+.03+CS*(.5+Math.floor(k/3)),0)).join('');
  $('#man').innerHTML=manSvg();
  // rope in world coords (outside the rotated group): transform points
  const W=(x,y)=>{const q=rcw(S.a,x,y-R);return[q[0]+R*S.a,q[1]+R]};const qa=rcw(S.b,AX,AY),A=W(HX+qa[0],HY+qa[1]),Hh=W(S.xp+.28,DECK+1.05);
  const slack=Math.max(0,.18-S.T/TMAX*.6),mx=(A[0]+Hh[0])/2,my=(A[1]+Hh[1])/2-slack;$('#rope').setAttribute('d',`M${A[0].toFixed(3)} ${A[1].toFixed(3)}Q${mx.toFixed(3)} ${my.toFixed(3)} ${Hh[0].toFixed(3)} ${Hh[1].toFixed(3)}`);
  const pt=S.a+S.b;$('#pt').textContent=deg(pt)+'°';$('#pt').style.color=Math.abs(pt)>SLIDE*.75?'var(--bad)':Math.abs(pt)>SLIDE*.45?'#ffd24a':'var(--ok)';$('#at').textContent=deg(S.a)+'°';
  $('#kn').style.top=(10+S.u*130)+'px';$('#tv').textContent=Math.round(S.T)+' N';$('#rp').setAttribute('aria-valuenow',Math.round(S.u*100));
  if(hint>performance.now()){const bd=-S.a,save=S.b;S.b=bd;const H=sim.headTorques(1);S.b=save;const T=Math.max(0,Math.min(TMAX,-(H.tg+H.ts)/H.rope1));
   $('#fx').innerHTML=`<rect x="${1.0}" y="2.98" width="2.2" height=".3" rx=".06" fill="rgba(0,0,0,.55)"/><text transform="scale(1 -1)" x="2.1" y="-3.08" font-size=".15" text-anchor="middle" fill="#ffd24a" font-weight="700">Нужно: ${Math.round(T)} N</text>`}else $('#fx').innerHTML=''}
 // falling cubes animation
 function burst(cubes,dir,from){const g=$('#fx'),parts=cubes.map((c,k)=>({c,x:from[0]+k*.17*dir*.3,y:from[1],vx:dir*(1+Math.random()),vy:1+Math.random(),r:0,vr:(Math.random()-.5)*600}));let lt=performance.now();
  const el=document.createElementNS('http://www.w3.org/2000/svg','g');g.parentNode.appendChild(el);
  (function f(now){const dt=Math.min(.04,(now-lt)/1000);lt=now;let alive=false;for(const p of parts){p.vy-=G*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;if(p.y<CS/2){p.y=CS/2;p.vy=0;p.vx*=.8;p.vr=0}else alive=true}
   el.innerHTML=parts.map(p=>cube(p.c,p.x,p.y,p.r)).join('');if(alive&&document.body.contains(el))requestAnimationFrame(f);else setTimeout(()=>el.remove(),900)})(lt)}
 // ---- controls ----
 let wIn=0;const hold=(b,d)=>{const on=e=>{e.preventDefault();stopAuto();wIn=d},off=()=>{if(wIn===d)wIn=0};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off)};
 hold($('#wb'),-1);hold($('#wf'),1);
 const rp=$('#rp');let rpDrag=false;const setU=e=>{const r=rp.getBoundingClientRect();S.u=Math.max(0,Math.min(1,(e.clientY-r.top-10)/130))};
 rp.addEventListener('pointerdown',e=>{e.preventDefault();stopAuto();rp.setPointerCapture(e.pointerId);rpDrag=true;setU(e)});rp.addEventListener('pointermove',e=>{if(rpDrag)setU(e)});
 rp.addEventListener('pointerup',()=>rpDrag=false);rp.addEventListener('pointercancel',()=>rpDrag=false);
 const keys=e=>{const k=e.key;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))return;e.preventDefault();stopAuto();
  if(k==='ArrowLeft'||k==='ArrowRight'){const d=k==='ArrowLeft'?-1:1;if(e.type==='keydown')wIn=d;else if(wIn===d)wIn=0}else if(e.type==='keydown')S.u=Math.max(0,Math.min(1,S.u+(k==='ArrowDown'?.04:-.04)))};
 document.addEventListener('keydown',keys);document.addEventListener('keyup',keys);
 function stopAuto(){if(auto){auto=false;msg('Решението спря — продължаваш ти.')}}
 $('#rs').onclick=()=>{sim=makeSim();S=sim.s;falls=0;won=false;auto=false;$('#fl').textContent=0;tm.reset();msg('Отначало. Застани на опашката и спри — взимаш „П“.')};
 $('#hn').onclick=()=>{hint=performance.now()+5000;msg(S.carry?'Подсказка: върви бавно напред и дърпай въжето все по-силно — горе пише колко нютона трябват, за да е хоризонтална площадката.':'Подсказка: на връщане отпускай въжето — предницата се вдига. Горе пише нужната сила.','ok')};
 $('#so').onclick=()=>{auto=true;msg('Решение: вървя бавно и държа площадката хоризонтална с въжето. Докосни контролите, за да поемеш.')};
 let last=performance.now();
 function frame(now){if(!document.body.contains(sv)){document.removeEventListener('keydown',keys);document.removeEventListener('keyup',keys);return}
  const dt=Math.min(.05,(now-last)/1000);last=now;const n=Math.ceil(dt*400);
  for(let k=0;k<n;k++){if(auto)sim.auto();else S.walk=wIn;sim.step(dt/n);if(S.ev)break}
  if(S.ev){const e=S.ev;S.ev=null;
   if(e.k==='pick')msg(`Взе „${e.c}“. Сега към главата — дърпай въжето, докато вървиш.`,'ok');
   else if(e.k==='place')msg(`„${e.c}“ е на главата! Връщай се за следващото — отпускай въжето.`,'ok');
   else if(e.k==='tilt')msg('Площадката е наклонена — изправи я с въжето, после ще сложиш кубчето.');
   else if(e.k==='slide'){if(!auto){falls++;$('#fl').textContent=falls}const q=rcw(S.a,HX+.9,HY+1.8-R);burst(e.cubes,e.dir,[q[0]+R*S.a,q[1]+R]);msg(e.dir>0?'Предницата слезе много — кубчетата паднаха напред! Трябваше да дърпаш повече.':'Главата се вдигна много — кубчетата паднаха назад! Трябваше да отпуснеш въжето.','bad')}
   else if(e.k==='fall'){if(!auto){falls++;$('#fl').textContent=falls}msg('Драконът се наклони твърде много и падна. Започваш от опашката.','bad')}
   else if(e.k==='win'){const t=tm.stop();if(auto){auto=false;S.walk=0;msg('Ето така — ПОБЕДА!','ok')}else if(!won){won=true;PV.markDone(meta.id);msg('ПОБЕДА!','ok');setTimeout(()=>PV.win(`ПОБЕДА на главата на дракона за ${PV.fmt(t)}. Падания: ${falls}.`,()=>$('#rs').click()),800)}}}
  draw();requestAnimationFrame(frame)}
 requestAnimationFrame(frame);
 msg('Застани на опашката и спри — взимаш „П“. После тръгни напред и дърпай въжето.');
 view.__rock=()=>S;
}
window.PVREG('rocker',mount);
}
}
