{
const PV=window.PV;
/* number positions read off the show's wall (fraction of wall width / height) */
const SHOW=[[.893,.159],[.296,.459],[.639,.323],[.965,.555],[.729,.295],[.296,.623],[.25,.195],[.614,.227],[.104,.491],[.914,.386],[.314,.295],[.782,.336],[.464,.236],[.768,.582],[.418,.368],[.361,.477],[.679,.573],[.436,.709],[.582,.368],[.214,.414],[.861,.477],[.561,.695],[.607,.441],[.496,.527]];
const WX=6,WW=88,WT=14,WB=76,GND=88,NP=22,PW=WW/NP;
const TEAM={g:{f:'#5cc34e',d:'#3f9a36',l:'#7dd86e',ink:'#173a14',n:'Зелените'},b:{f:'#86a9d6',d:'#5f84b6',l:'#a8c4e8',ink:'#14263f',n:'Сините'}};
function rnd(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)%100000)/100000}}
function mount(view,meta){
 view.innerHTML=`<style>
 .nw svg{width:100%;display:block;border-radius:16px;touch-action:manipulation;user-select:none;-webkit-user-select:none;background:#cfe9f7}
 .nw .num{cursor:pointer}
 .nw .num text{font:700 4.3px 'Russo One',Rubik,sans-serif;pointer-events:none}
 .nw .num.done text{opacity:.45}
 .nw .num.bad text{fill:#d22!important}
 .nw .pulse{fill:none;stroke:#ffd24a;stroke-width:.9;animation:nwp 1s ease-out infinite}
 @keyframes nwp{0%{r:3;opacity:1}100%{r:9;opacity:0}}
 .nw .seg .btn[aria-pressed=true]{border-color:var(--acc);background:#3a2814}
 </style>
 <div class="pv nw"><h1>${PV.esc(meta.t)}</h1><p class="goal">Стена от дъски с разпръснати числа. До всяко число има дупка. Забивай колче в дупките <b>по ред — от 1 до последното</b>, колкото можеш по-бързо. Грешно число = колчето отскача и падаш с 2 секунди назад.</p>
 <div class="bar seg"><span style="color:var(--mut);font-size:14px">Стена:</span><button class="btn sm" id="lyS" aria-pressed="true">Като в предаването</button><button class="btn sm" id="lyR" aria-pressed="false">Случайна</button></div>
 <div class="bar seg"><span style="color:var(--mut);font-size:14px">Числа:</span><button class="btn sm" id="n24" aria-pressed="true">1–24</button><button class="btn sm" id="n36" aria-pressed="false">1–36</button><span style="color:var(--mut);font-size:14px;margin-left:6px">Отбор:</span><button class="btn sm" id="tG" aria-pressed="true">Зелени</button><button class="btn sm" id="tB" aria-pressed="false">Сини</button></div>
 <div class="stat">Колче <b id="cnt">0</b> от <b id="tot">24</b><span>Време <b id="tm">0:00</b></span><span>Грешки <b id="er">0</b></span><span>Рекорд <b id="best">—</b></span></div>
 <div id="box"></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следващо ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="nw">↺ Отначало</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Докосни числото (или дупката до него), за да забиеш колче. Започни от 1.</li>
 <li>Колчето влиза само при правилното число. При грешно отскача, пада на пясъка и губиш 2 секунди.</li>
 <li>„Подсказка“ показва къде е следващото число с жълт кръг (+3 секунди).</li>
 <li>„Решение“ чертае пътя от 1 до края стъпка по стъпка. Когато го затвориш, продължаваш оттам, докъдето си стигнал.</li>
 <li>Тренирай: запомни къде са числата на стената от предаването, после пробвай случайна стена и 36 числа.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.innerHTML=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const NS='http://www.w3.org/2000/svg';
 let lay=PV.store.get('nwLay','show'),N=PV.store.get('nwN',24),team=PV.store.get('nwTeam','g');
 let pos,next,errs,pen,t0,tStop,running,finished,pegs,fall,solOn=false,solK=0,hintT=0,seed=Date.now()%100000,raf=0;
 const key=()=>lay+N;
 function layout(){
  if(lay==='show'&&N===24)return SHOW.map(([x,y])=>[WX+x*WW,WT+4+y*(WB-WT-4)]);
  const r=rnd(seed+N*7+(lay==='show'?1:0)),out=[];let tries=0;
  while(out.length<N&&tries<20000){tries++;const x=WX+3+r()*(WW-8),y=WT+6+r()*(WB-WT-12);
   if(out.every(([a,b])=>Math.hypot(a-x,(b-y)*1.25)>(N>24?8.2:9.5)))out.push([x,y])}
  return out}
 function tops(){const r=rnd(1234+(team==='b'?7:0)),t=[];for(let i=0;i<NP;i++){const base=WT-1-Math.sin(i/NP*Math.PI)*5;t.push([base+r()*3.5,base+r()*3.5])}return t}
 function build(){
  const T=TEAM[team],tp=tops();
  let s=`<svg viewBox="0 0 100 96" id="sv" role="img" aria-label="Стена с числа">
  <defs><linearGradient id="nsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe2f6"/><stop offset="1" stop-color="#e3f3fb"/></linearGradient>
  <linearGradient id="nsea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aa9d6"/><stop offset="1" stop-color="#8cc7e6"/></linearGradient>
  <linearGradient id="nsand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9dcc0"/><stop offset="1" stop-color="#d7c39c"/></linearGradient>
  <radialGradient id="npeg" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#f1d6a4"/><stop offset=".6" stop-color="#c9955a"/><stop offset="1" stop-color="#8a5a2c"/></radialGradient>
  <linearGradient id="npl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${T.d}"/><stop offset=".25" stop-color="${T.f}"/><stop offset=".8" stop-color="${T.l}"/><stop offset="1" stop-color="${T.d}"/></linearGradient></defs>
  <rect width="100" height="96" fill="url(#nsk)"/><rect y="66" width="100" height="12" fill="url(#nsea)"/><path d="M0 66.4h100" stroke="#e8f6ff" stroke-width=".4"/>
  <rect y="77" width="100" height="19" fill="url(#nsand)"/>
  <g fill="#cdb78f" opacity=".6">${[...Array(40)].map((_,i)=>`<circle cx="${(i*37.3)%100}" cy="${79+(i*13.7)%16}" r=".35"/>`).join('')}</g>
  <ellipse cx="50" cy="${GND+.5}" rx="44" ry="2.2" fill="#9c8660" opacity=".35"/>`;
  for(const lx of [13,37,63,87])s+=`<rect x="${lx-1}" y="${WB-3}" width="2" height="${GND-WB+3}" fill="${T.d}" stroke="${T.ink}" stroke-width=".15"/><ellipse cx="${lx}" cy="${GND}" rx="2" ry=".6" fill="#8d7652" opacity=".5"/>`;
  s+=`<g id="wall">`;
  for(let i=0;i<NP;i++){const x=WX+i*PW,[a,b]=tp[i];
   s+=`<path d="M${x+.12} ${WB}V${a}L${x+PW-.12} ${b}V${WB}Z" fill="url(#npl)" stroke="${T.ink}" stroke-opacity=".55" stroke-width=".14"/>
   <path d="M${x+PW*.35} ${Math.max(a,b)+2}V${WB-1}M${x+PW*.7} ${Math.max(a,b)+5}V${WB-3}" stroke="${T.d}" stroke-width=".12" opacity=".6"/>`}
  s+=`<path d="M${WX} ${WB-6}h${WW}M${WX} ${WT+10}h${WW}" stroke="${T.ink}" stroke-opacity=".18" stroke-width=".9"/></g>
  <g id="nums"></g><g id="path"></g><g id="pegs"></g><g id="fx"></g></svg>`;
  $('#box').innerHTML=s;
  const g=$('#nums');let h='';
  pos.forEach(([x,y],i)=>{h+=`<g class="num" data-i="${i}" transform="translate(${x.toFixed(2)} ${y.toFixed(2)})"><text x="-.6" y="1.5" text-anchor="end" fill="${T.ink}">${i+1}</text><ellipse cx="1.6" cy="0" rx="1.05" ry="1.1" fill="#1b1610" opacity=".85"/><ellipse cx="1.75" cy=".2" rx=".7" ry=".75" fill="#000"/></g>`});
  g.innerHTML=h;
  const sv=$('#sv');sv.addEventListener('pointerdown',e=>{const pt=sv.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(sv.getScreenCTM().inverse());
   let bi=-1,bd=1e9;pos.forEach(([x,y],i)=>{const tx=x-(i>=9?2.6:1.6),d=Math.min(Math.hypot(q.x-tx,(q.y-y+.2)*1.1),Math.hypot(q.x-x-1.6,q.y-y)+.4);if(d<bd){bd=d;bi=i}});
   if(bi>=0&&bd<4.6){e.preventDefault();tap(bi)}});
 }
 function pegSvg(x,y,sc){return `<g transform="translate(${(x+1.6).toFixed(2)} ${y.toFixed(2)}) scale(${sc})"><ellipse cx=".35" cy=".45" rx="1.15" ry="1.1" fill="#000" opacity=".25"/><circle r="1.05" fill="url(#npeg)" stroke="#6b4220" stroke-width=".15"/><circle r=".55" fill="none" stroke="#a87442" stroke-width=".12"/></g>`}
 function drawPegs(k){$('#pegs').innerHTML=pos.slice(0,k).map(([x,y],i)=>pegSvg(x,y,1)).join('');
  view.querySelectorAll('.num').forEach(el=>el.classList.toggle('done',+el.dataset.i<k))}
 function now(){return (tStop||Date.now())-t0+pen*1000}
 let tmId=0;
 function tick(){if(!msgEl.isConnected){clearInterval(tmId);return}$('#tm').textContent=running?PV.fmt(now()):(finished?PV.fmt(now()):'0:00')}
 function stat(){$('#cnt').textContent=next;$('#tot').textContent=N;$('#er').textContent=errs;const b=PV.store.get('nwBest',{})[key()];$('#best').textContent=b?PV.fmt(b):'—'}
 function reset(newSeed){if(newSeed)seed=(Date.now()+Math.random()*1e5|0)%100000;cancelSol();pos=layout();next=0;errs=0;pen=0;t0=0;tStop=0;running=false;finished=false;fall=[];build();drawPegs(0);stat();tick();
  msg(lay==='show'&&N===24?'Подредбата от предаването. Започни от <b>1</b> — горе вдясно.':'Нова стена. Намери <b>1</b>.')}
 function start(){if(!running&&!finished){running=true;t0=Date.now();clearInterval(tmId);tmId=setInterval(tick,200)}}
 function tap(i){if(solOn||finished)return;start();
  if(i===next){next++;drawPegs(next);const el=view.querySelector(`.num[data-i="${i}"]`);const[x,y]=pos[i];
   $('#fx').innerHTML=`<circle cx="${x+1.6}" cy="${y}" r="1" fill="none" stroke="#fff" stroke-width=".5"><animate attributeName="r" from="1" to="4" dur=".35s" fill="freeze"/><animate attributeName="opacity" from="1" to="0" dur=".35s" fill="freeze"/></circle>`;
   wobble();stat();
   if(next===N)return done();
   msg(`Колче в <b>${next}</b>. Сега <b>${next+1}</b>.`)}
  else if(i<next){msg(`В ${i+1} вече има колче. Търси <b>${next+1}</b>.`)}
  else{errs++;pen+=2;stat();tick();const el=view.querySelector(`.num[data-i="${i}"]`);el.classList.add('bad');setTimeout(()=>el.classList.remove('bad'),600);
   const[x,y]=pos[i];fall.push({x:x+1.6,y,vx:(Math.random()-.5)*14+(x<50?6:-6),vy:-18,a:0,va:(Math.random()-.5)*900,rest:false});if(!raf)raf=requestAnimationFrame(step);
   msg(`Това е ${i+1}, а трябва <b>${next+1}</b>. Колчето отскочи: +2 секунди.`,'bad')}}
 let wob=0;
 function wobble(){const w=$('#wall');if(!w)return;wob=.5;const t1=performance.now();const f=t=>{const k=(t-t1)/1000;const a=wob*Math.exp(-k*9)*Math.sin(k*48);w.setAttribute('transform',`translate(${a.toFixed(3)} 0)`);if(k<.5)requestAnimationFrame(f);else w.removeAttribute('transform')};requestAnimationFrame(f)}
 let lastT=0;
 function step(t){if(!msgEl.isConnected){raf=0;return}const dt=Math.min(.033,lastT?(t-lastT)/1000:.016);lastT=t;let live=false;
  for(const p of fall){if(p.rest)continue;live=true;p.vy+=140*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt;
   const gy=GND+1.5+((p.x*7)%3);if(p.y>gy){p.y=gy;if(Math.abs(p.vy)<6){p.vy=0;p.vx*=.85;p.va*=.85;if(Math.abs(p.vx)<.4){p.rest=true;p.a=Math.round(p.a/180)*180+(p.vx>0?8:-8)}}else{p.vy*=-.35;p.vx*=.6;p.va*=-.5}}
   if(p.x<1||p.x>99)p.vx*=-.5}
  $('#fx').innerHTML=fall.map(p=>`<g transform="translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${p.a.toFixed(1)})"><rect x="-2.2" y="-.6" width="4.4" height="1.2" rx=".5" fill="#c9955a" stroke="#6b4220" stroke-width=".15"/><ellipse cx="2.1" cy="0" rx=".3" ry=".6" fill="#e6c08a"/></g>`).join('');
  if(live)raf=requestAnimationFrame(step);else{raf=0;lastT=0}}
 function done(){finished=true;running=false;tStop=Date.now();clearInterval(tmId);tick();const tt=now();const B=PV.store.get('nwBest',{});const rec=!B[key()]||tt<B[key()];if(rec){B[key()]=tt;PV.store.set('nwBest',B)}stat();PV.markDone('numwall');
  msg(`Готово! ${N} колчета за <b>${PV.fmt(tt)}</b>${errs?`, грешки: ${errs}`:' без грешка'}.${rec?' Нов рекорд!':''}`,'ok');
  PV.win(`${N} колчета за ${PV.fmt(tt)}${errs?` · грешки: ${errs}`:' · без грешка'}${rec?' · нов рекорд!':''}`,()=>reset(lay!=='show'))}
 function hint(){if(solOn||finished)return;start();pen+=3;tick();const[x,y]=pos[next];$('#fx').innerHTML+=`<circle class="pulse" cx="${x}" cy="${y}" r="3"/>`;clearTimeout(hintT);hintT=setTimeout(()=>{const p=view.querySelector('.pulse');if(p)p.remove()},2600);msg(`Следващото е <b>${next+1}</b> — виж жълтия кръг. +3 секунди.`)}
 function solDraw(){const pts=pos.slice(0,solK).map(([x,y])=>`${(x+1.6).toFixed(2)},${y.toFixed(2)}`).join(' ');
  $('#path').innerHTML=solK>1?`<polyline points="${pts}" fill="none" stroke="#ff8a2a" stroke-width=".8" stroke-linejoin="round" stroke-linecap="round" opacity=".9"/>`:'';
  drawPegs(solK);if(solK<N){const[x,y]=pos[solK];$('#path').innerHTML+=`<circle cx="${x}" cy="${y}" r="4" fill="none" stroke="#ffd24a" stroke-width=".7" stroke-dasharray="1.2 .8"/>`}
  $('#sbl').textContent=solK<N?`Стъпка ${solK} от ${N}: следва ${solK+1}`:`Целият път: ${N} от ${N}`}
 function openSol(){if(solOn)return;solOn=true;solK=Math.max(1,next);$('#sb').classList.add('on');$('#mb').hidden=true;solDraw();msg('Решение: оранжевата линия показва реда. Жълтият кръг е следващото число.')}
 function cancelSol(){if(!solOn)return;solOn=false;$('#sb').classList.remove('on');$('#mb').hidden=false;$('#path').innerHTML='';drawPegs(next)}
 $('#sp').onclick=()=>{if(solK>1){solK--;solDraw()}};
 $('#sn').onclick=()=>{if(solK<N){solK++;solDraw()}};
 $('#sa').onclick=()=>{solK=N;solDraw()};
 $('#sx').onclick=()=>{cancelSol();msg(finished?'':`Продължи от <b>${next+1}</b>.`)};
 $('#so').onclick=openSol;$('#hn').onclick=hint;$('#nw').onclick=()=>reset(lay!=='show');
 const seg=(a,b,on)=>{$(a).setAttribute('aria-pressed',on);$(b).setAttribute('aria-pressed',!on)};
 function syncSeg(){seg('#lyS','#lyR',lay==='show');seg('#n24','#n36',N===24);seg('#tG','#tB',team==='g')}
 $('#lyS').onclick=()=>{lay='show';PV.store.set('nwLay',lay);syncSeg();reset()};
 $('#lyR').onclick=()=>{lay='rand';PV.store.set('nwLay',lay);syncSeg();reset(true)};
 $('#n24').onclick=()=>{N=24;PV.store.set('nwN',N);syncSeg();reset()};
 $('#n36').onclick=()=>{N=36;PV.store.set('nwN',N);syncSeg();reset(true)};
 $('#tG').onclick=()=>{team='g';PV.store.set('nwTeam',team);syncSeg();build();drawPegs(next)};
 $('#tB').onclick=()=>{team='b';PV.store.set('nwTeam',team);syncSeg();build();drawPegs(next)};
 syncSeg();reset();
 view.__nw={get pos(){return pos},get next(){return next},tap,get errs(){return errs},get N(){return N}};
}
window.PVREG('numwall',mount);
}
