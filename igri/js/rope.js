{
const PV=window.PV;
// Front view, metres, y up. Frame posts at x=±0.5. A bar is lifted by two ropes (one per end).
const G=9.81,C=0.6,BR=0.035,PX=0.5,TOPY=2.28,HMIN=0.12,HMAX=2.22,DMAX=0.32,VROPE=0.9,MUR=0.01,HW=0.11,A=0.24,PER=1.06;
const cx=y=>y<0.3?0:y>1.9?0:A*Math.sin(2*Math.PI*(y-0.3)/PER);
const TRAPS=[{x:cx(0.62)+0.05,y:0.62,r:0.045},{x:cx(1.15)+0.045,y:1.15,r:0.045},{x:cx(1.62)-0.05,y:1.62,r:0.045}];
const GOAL={x:0,y:2.03,r:0.05};
function inBody(x,y){if(y<0.34&&y>0.02&&Math.abs(x)<0.3)return true;if(y>=0.3&&y<=1.92&&Math.abs(x-cx(y))<HW)return true;if(y>1.84&&y<2.24&&Math.abs(x)<0.2-Math.max(0,y-2.12)*1.2)return true;return false}
// safe line (for hint and autopilot)
function safeX(y){let x=cx(y);for(const t of TRAPS){const d=Math.abs(y-t.y);if(d<0.16){const side=t.x>cx(t.y)?-1:1,w=0.5+0.5*Math.cos(Math.PI*d/0.16);x+=side*0.065*w}}if(y>1.86)x=x*(1-Math.min(1,(y-1.86)/0.1));return x}
function art(){// original serpent-dragon drawing in world coords (y up)
 const L=[],Rr=[];for(let y=0.3;y<=1.921;y+=0.01){L.push([cx(y)-HW,y]);Rr.push([cx(y)+HW,y])}
 const band='M'+L.map(p=>p.map(n=>n.toFixed(3)).join(' ')).join('L')+'L'+Rr.reverse().map(p=>p.map(n=>n.toFixed(3)).join(' ')).join('L')+'Z';
 let scales='';for(let y=0.36;y<1.88;y+=0.045)for(let k=-2;k<=2;k++){const x=cx(y)+k*0.042+(Math.round(y/0.045)%2?0.021:0);if(Math.abs(x-cx(y))>HW-0.025)continue;scales+=`M${(x-0.018).toFixed(3)} ${y.toFixed(3)}a0.019 0.019 0 0 0 0.036 0`}
 let fins='';for(let y=0.4;y<1.86;y+=0.07){const e=cx(y)-HW,s=(cx(y+0.01)-cx(y-0.01))/0.02;fins+=`M${e.toFixed(3)} ${(y-0.025).toFixed(3)}L${(e-0.05).toFixed(3)} ${(y+0.01+s*0.0).toFixed(3)}L${e.toFixed(3)} ${(y+0.025).toFixed(3)}Z`}
 return`<defs><linearGradient id="rb" x1="0" x2="1"><stop offset="0" stop-color="#1f6f8b"/><stop offset=".5" stop-color="#3fb0c9"/><stop offset="1" stop-color="#1f6f8b"/></linearGradient>
 <radialGradient id="rh" cx=".5" cy=".4" r=".7"><stop offset="0" stop-color="#4cc3d9"/><stop offset="1" stop-color="#1b5f7a"/></radialGradient></defs>
 <path d="${fins}" fill="#e2b13c" stroke="#0e3a4b" stroke-width=".006"/>
 <path d="M-0.3 0.04H0.3V0.34H-0.3Z" fill="#2a86a3" stroke="#0e3a4b" stroke-width=".01"/>
 <path d="M-0.28 0.08c.1 .12 .2 .1 .25 .02c.05 .12 .2 .14 .3 .04" fill="none" stroke="#e2b13c" stroke-width=".02" stroke-linecap="round"/>
 <path d="${band}" fill="url(#rb)" stroke="#0e3a4b" stroke-width=".012" stroke-linejoin="round"/>
 <path d="${scales}" fill="none" stroke="#0e3a4b" stroke-width=".005" opacity=".55"/>
 <path d="M${(cx(1.0)).toFixed(3)} 0.3" />
 <g transform="translate(0 2.03)">
  <path d="M-0.06 .15L-0.13 .3L-0.04 .18Z M0.06 .15L0.13 .3L0.04 .18Z" fill="#f2e2b6" stroke="#5a4a20" stroke-width=".006"/>
  <path d="M-0.2 .09Q-0.21 .2 -0.08 .19Q0 .23 .08 .19Q.21 .2 .2 .09L.2 -.1Q.12 -.2 0 -.2Q-.12 -.2 -.2 -.1Z" fill="url(#rh)" stroke="#0e3a4b" stroke-width=".012"/>
  <path d="M-0.2 .02l-.07 .05l.07 .02l-.07 .06l.07 .0M.2 .02l.07 .05l-.07 .02l.07 .06l-.07 0" fill="#e2b13c" stroke="#0e3a4b" stroke-width=".005"/>
  <ellipse cx="-0.09" cy=".11" rx=".04" ry=".028" fill="#ffe46b" stroke="#0e3a4b" stroke-width=".007"/><ellipse cx=".09" cy=".11" rx=".04" ry=".028" fill="#ffe46b" stroke="#0e3a4b" stroke-width=".007"/>
  <ellipse cx="-0.085" cy=".11" rx=".011" ry=".024" fill="#111"/><ellipse cx=".085" cy=".11" rx=".011" ry=".024" fill="#111"/>
  <path d="M-0.13 .16Q-0.09 .19 -0.05 .15M.13 .16Q.09 .19 .05 .15" fill="none" stroke="#0e3a4b" stroke-width=".01"/>
  <ellipse cx="0" cy="-.005" rx=".095" ry=".085" fill="#3b0d12" stroke="#0e3a4b" stroke-width=".01"/>
  <path d="${[-0.075,-0.045,-0.015,0.015,0.045,0.075].map(x=>`M${x-0.012} ${0.07-Math.abs(x)*0.25}l.012 -.03l.012 .03Z`).join('')}${[-0.06,-0.02,0.02,0.06].map(x=>`M${x-0.012} ${-0.08+Math.abs(x)*0.2}l.012 .03l.012 -.03Z`).join('')}" fill="#f7f3e3"/>
  <circle cx="-0.025" cy=".045" r=".007" fill="#0e3a4b"/><circle cx=".025" cy=".045" r=".007" fill="#0e3a4b"/>
 </g>`}
function mount(view,meta){
 view.innerHTML=`<div class="pv"><h1>${PV.esc(meta.t)}</h1><p class="goal">Вдигай летвата с двете въжета и води червеното топче нагоре по тялото на змея до дупката в устата му. Ако топчето излезе извън змея — пада. Пази се и от трите капана.</p>
 <div class="stage tall rope" id="stg"><svg id="sv" viewBox="-0.66 -2.42 1.32 2.5" preserveAspectRatio="xMidYMid meet" aria-label="Змеят и летвата"></svg>
 <div class="hud">Време <b id="tm">0:00</b> · Падания <b id="fl">0</b> · Височина <b id="hg">0</b> см</div><svg class="ovl" id="ov" aria-hidden="true"></svg></div>
 <div class="ropebtns"><div><span>Ляво въже</span><button class="btn" data-r="l" data-d="1" aria-label="Ляво въже нагоре">▲</button><button class="btn" data-r="l" data-d="-1" aria-label="Ляво въже надолу">▼</button></div>
 <div><span>Дясно въже</span><button class="btn" data-r="r" data-d="1" aria-label="Дясно въже нагоре">▲</button><button class="btn" data-r="r" data-d="-1" aria-label="Дясно въже надолу">▼</button></div></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="bar" id="mb"><button class="btn" id="rs">↺ Отначало</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Сложи два пръста върху картината — левият дърпа лявото въже, десният — дясното. Плъзгаш пръста нагоре — този край на летвата се вдига толкова, колкото си плъзнал. Вдигнеш пръста и го сложиш пак по-долу — като да хванеш въжето отново.</li>
 <li>Можеш и с бутоните ▲▼ (задръж) или с клавиши W/S (ляво) и ↑/↓ (дясно).</li>
 <li>Топчето се търкаля към по-ниския край — колкото по-голям е наклонът, толкова по-бързо. Излезе ли от тялото на змея или мине през капан, пада и започваш отначало.</li>
 <li>„Подсказка“ показва безопасния път за 4 секунди. „Решение“ вдига летвата вместо теб.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg'),sv=$('#sv'),stg=$('#stg'),ov=$('#ov');
 const msg=(t,c)=>{msgEl.textContent=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));let falls=0,won=false,auto=false,showPath=0;
 // static scene (flip y by drawing inside scale(1,-1))
 let path='M'+[...Array(181)].map((_,i)=>{const y=0.2+i*0.01;return`${safeX(y).toFixed(3)} ${y.toFixed(3)}`}).join('L');
 sv.innerHTML=`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd3f2"/><stop offset=".62" stop-color="#cfeaf8"/><stop offset=".63" stop-color="#4a9cc9"/><stop offset=".72" stop-color="#3a8abc"/><stop offset=".73" stop-color="#e3d3b0"/><stop offset="1" stop-color="#d2bd92"/></linearGradient></defs>
 <rect x="-0.7" y="-2.5" width="1.4" height="2.6" fill="url(#sky)"/>
 <g transform="scale(1 -1)">
 ${art()}
 ${TRAPS.map(t=>`<circle cx="${t.x}" cy="${t.y}" r="${t.r}" fill="#050708" stroke="#9aa7ad" stroke-width=".008"/><circle cx="${t.x-0.01}" cy="${t.y+0.012}" r="${t.r*0.6}" fill="#13191c"/>`).join('')}
 <circle cx="${GOAL.x}" cy="${GOAL.y}" r="${GOAL.r}" fill="#020303" stroke="#c9d3d8" stroke-width=".008"/>
 <path id="sp" d="${path}" fill="none" stroke="#ffd24a" stroke-width=".012" stroke-dasharray=".03 .02" opacity="0"/>
 <rect x="${-PX-0.035}" y="0" width=".035" height="${TOPY}" fill="#7fb8e3" stroke="#4d86b3" stroke-width=".004"/><rect x="${PX}" y="0" width=".035" height="${TOPY}" fill="#7fb8e3" stroke="#4d86b3" stroke-width=".004"/>
 <rect x="${-PX-0.035}" y="${TOPY}" width="${2*PX+0.07}" height=".035" fill="#7fb8e3" stroke="#4d86b3" stroke-width=".004"/>
 <circle cx="${-PX-0.0175}" cy="${TOPY+0.0175}" r=".03" fill="#555"/><circle cx="${PX+0.0175}" cy="${TOPY+0.0175}" r=".03" fill="#555"/>
 <path d="M${-PX-0.09} -0.1L${-PX-0.0175} 0L${PX+0.0175} 0L${PX+0.09} -0.1" fill="none" stroke="#7fb8e3" stroke-width=".03"/>
 <g id="dyn"><line id="rl" stroke="#eee" stroke-width=".008"/><line id="rr" stroke="#eee" stroke-width=".008"/><line id="rl2" stroke="#eee" stroke-width=".008"/><line id="rr2" stroke="#eee" stroke-width=".008"/>
 <line id="bar" stroke="#8a5a2b" stroke-width=".03" stroke-linecap="round"/><rect id="cl" width=".06" height=".05" fill="#555"/><rect id="cr" width=".06" height=".05" fill="#555"/>
 <g id="ball"><circle r="${BR}" fill="#d8261c"/><circle cx="-0.01" cy=".012" r="${BR*0.35}" fill="#ff8a7a" opacity=".8"/><circle r="${BR}" fill="none" stroke="#7a0f0a" stroke-width=".004"/></g></g>
 </g>`;
 const E=id=>sv.querySelector('#'+id);
 const s={hl:HMIN,hr:HMIN,x:0,vx:0,st:'on',fallT:0,trapT:0,goalT:0},ctl={l:0,r:0};view.__rope=s;
 let pend=0;function reset(){clearTimeout(pend);s.hl=s.hr=HMIN;s.x=0;s.vx=0;s.st='on';s.fallT=0;s.trapT=0;s.goalT=0;auto=false;ctl.l=ctl.r=0}
 const barY=x=>s.hl+(s.hr-s.hl)*(x+PX)/(2*PX);
 function step(dt){
  // ropes
  const mv=(h,v)=>Math.max(HMIN,Math.min(HMAX,h+Math.max(-VROPE,Math.min(VROPE,v))*dt));
  if(auto)autoCtl();
  s.hl=mv(s.hl,ctl.l);s.hr=mv(s.hr,ctl.r);
  if(s.hl-s.hr>DMAX){const m=(s.hl+s.hr)/2;s.hl=m+DMAX/2;s.hr=m-DMAX/2}if(s.hr-s.hl>DMAX){const m=(s.hl+s.hr)/2;s.hr=m+DMAX/2;s.hl=m-DMAX/2}
  if(s.st!=='on'){s.fallT+=dt;return}
  const th=Math.atan2(s.hr-s.hl,2*PX);let a=-C*G*Math.sin(th)*Math.cos(th);if(Math.abs(s.vx)>1e-4)a-=MUR*G*Math.sign(s.vx);else if(Math.abs(a)<MUR*G)a=0;
  s.vx+=a*dt;s.x+=s.vx*dt;const lim=PX-BR-0.02;if(s.x>lim){s.x=lim;if(s.vx>0)s.vx*=-0.35}if(s.x<-lim){s.x=-lim;if(s.vx<0)s.vx*=-0.35}
  const y=barY(s.x)+BR/Math.cos(th);
  // goal
  if(Math.hypot(s.x-GOAL.x,y-GOAL.y)<GOAL.r-BR*0.25){s.goalT+=dt;if(s.goalT>0.05){s.st='goal';s.fy=y;end();return}}else s.goalT=0;
  let tr=null;for(const t of TRAPS)if(Math.hypot(s.x-t.x,y-t.y)<t.r-BR*0.2)tr=t;
  if(tr){s.trapT+=dt;if(s.trapT>0.04){s.st='trap';s.fy=y;end();return}}else s.trapT=0;
  if(!inBody(s.x,y)){s.st='off';s.fy=y;end()}}
 function end(){if(s.st==='goal'){if(auto){auto=false;msg('Ето така — топчето е в устата на змея.','ok');return}if(won)return;won=true;const t=tm.stop();PV.markDone(meta.id);msg('Влезе в устата! Браво!','ok');setTimeout(()=>PV.win(`Змеят е победен за ${PV.fmt(t)}. Падания: ${falls}.`,()=>{won=false;falls=0;$('#fl').textContent=0;tm.reset();reset()}),600);return}
  const wa=auto;auto=false;ctl.l=ctl.r=0;if(!wa){falls++;$('#fl').textContent=falls}
  msg(s.st==='trap'?'Капан! Топчето падна в дупката.':'Топчето излезе извън змея и падна.','bad');pend=setTimeout(()=>{reset();msg(wa?'Решението не успя — натисни пак.':'Отначало. Вдигай бавно.')},1100)}
 // autopilot: lift steadily and steer with the tilt
 function autoCtl(){const th=Math.atan2(s.hr-s.hl,2*PX),y=barY(s.x)+BR,near=Math.hypot(s.x-GOAL.x,y-GOAL.y)<0.12;
  const look=y+0.05,xt=near?GOAL.x:safeX(Math.min(2.0,look));const vd=Math.max(-0.22,Math.min(0.22,3.2*(xt-s.x))),acc=6*(vd-s.vx);
  const sinT=Math.max(-0.29,Math.min(0.29,-acc/(C*G))),dW=Math.tan(Math.asin(sinT))*2*PX;
  const err=Math.abs(xt-s.x),up=near?(GOAL.y-BR-0.002-barY(s.x))*3:(err<0.05?0.14:err<0.09?0.06:0);
  const mid=(s.hl+s.hr)/2,tl=mid-dW/2,trr=mid+dW/2;ctl.l=Math.max(-VROPE,Math.min(VROPE,(tl-s.hl)*8+up));ctl.r=Math.max(-VROPE,Math.min(VROPE,(trr-s.hr)*8+up))}
 function draw(){const th=Math.atan2(s.hr-s.hl,2*PX);const yl=s.hl,yr=s.hr;
  const set=(e,o)=>{for(const k in o)e.setAttribute(k,o[k])};
  set(E('bar'),{x1:-PX,y1:yl,x2:PX,y2:yr});set(E('cl'),{x:-PX-0.0475,y:yl-0.025});set(E('cr'),{x:PX-0.0125,y:yr-0.025});
  set(E('rl'),{x1:-PX-0.0175,y1:yl+0.02,x2:-PX-0.0175,y2:TOPY});set(E('rr'),{x1:PX+0.0175,y1:yr+0.02,x2:PX+0.0175,y2:TOPY});
  set(E('rl2'),{x1:-PX-0.047,y1:TOPY+0.02,x2:-PX-0.09,y2:-0.1});set(E('rr2'),{x1:PX+0.047,y1:TOPY+0.02,x2:PX+0.09,y2:-0.1});
  let bx=s.x,by=s.st==='on'?barY(s.x)+BR/Math.cos(th):s.fy,sc=1,op=1;
  if(s.st==='off'){by-=4.9*s.fallT*s.fallT;sc=Math.max(.5,1-s.fallT*.6)}else if(s.st==='trap'||s.st==='goal'){sc=Math.max(0.2,1-s.fallT*2.5);op=Math.max(0,1-s.fallT*1.5)}
  set(E('ball'),{transform:`translate(${bx.toFixed(4)} ${by.toFixed(4)}) scale(${sc.toFixed(3)})`,opacity:op});
  E('sp').setAttribute('opacity',performance.now()<showPath?1:0);
  $('#hg').textContent=Math.round(((s.hl+s.hr)/2-HMIN)*100)}
 // ---- input: two fingers = two ropes, incremental like hand-over-hand ----
 const ptrs=new Map();const mPerPx=()=>{const m=sv.getScreenCTM();return m?1/m.d*-1:0.004};
 stg.addEventListener('pointerdown',e=>{e.preventDefault();stg.setPointerCapture(e.pointerId);if(auto){auto=false;ctl.l=ctl.r=0;msg('Решението спря — продължаваш ти.')}
  const r=stg.getBoundingClientRect();ptrs.set(e.pointerId,{side:e.clientX-r.left<r.width/2?'l':'r',y:e.clientY,x:e.clientX-r.left,yy:e.clientY-r.top})});
 stg.addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p||s.st!=='on'&&s.st!=='off')return;const dy=e.clientY-p.y;p.y=e.clientY;const r=stg.getBoundingClientRect();p.yy=e.clientY-r.top;
  const m=Math.abs(1/sv.getScreenCTM().d);const d=-dy*m;if(p.side==='l')s.hl=Math.max(HMIN,Math.min(HMAX,s.hl+d));else s.hr=Math.max(HMIN,Math.min(HMAX,s.hr+d))});
 const up=e=>{ptrs.delete(e.pointerId)};stg.addEventListener('pointerup',up);stg.addEventListener('pointercancel',up);
 // hold buttons
 view.querySelectorAll('[data-r]').forEach(b=>{const on=e=>{e.preventDefault();if(auto){auto=false;ctl.l=ctl.r=0}ctl[b.dataset.r]=0.35*(+b.dataset.d)},off=()=>{ctl[b.dataset.r]=0};
  b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off)});
 const keys={w:['l',1],s:['l',-1],ArrowUp:['r',1],ArrowDown:['r',-1]};
 const kd=e=>{const k=keys[e.key]||keys[e.key.toLowerCase()];if(!k)return;e.preventDefault();if(auto){auto=false;ctl.l=ctl.r=0}ctl[k[0]]=e.type==='keydown'?0.35*k[1]:0};
 document.addEventListener('keydown',kd);document.addEventListener('keyup',kd);
 let last=performance.now();
 function frame(now){if(!document.body.contains(sv)){document.removeEventListener('keydown',kd);document.removeEventListener('keyup',kd);return}
  const dt=Math.min(.05,(now-last)/1000);last=now;const n=Math.ceil(dt*1000);for(let k=0;k<n;k++)step(dt/n);
  draw();ov.innerHTML=[...ptrs.values()].map(p=>`<circle cx="${p.x}" cy="${p.yy}" r="22" fill="rgba(255,210,74,.35)" stroke="#ffd24a" stroke-width="2"/>`).join('');requestAnimationFrame(frame)}
 reset();requestAnimationFrame(frame);
 msg('Сложи два пръста — ляв и десен — и вдигай бавно. Топчето бяга към по-ниския край.');
 $('#rs').onclick=()=>{reset();msg('Отначало.')};
 $('#hn').onclick=()=>{showPath=performance.now()+4000;msg('Подсказка: жълтата линия е безопасният път покрай капаните.','ok')};
 $('#so').onclick=()=>{reset();auto=true;showPath=performance.now()+60000;msg('Решение: летвата се вдига сама. Докосни картината, за да поемеш.')};
}
window.PVREG('dragon',mount);
}
