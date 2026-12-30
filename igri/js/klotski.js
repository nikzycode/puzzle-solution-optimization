{
const PV=window.PV;
const SZ={E:[2,2],V:[1,2],H:[2,1],S:[1,1]};
const DIRS=[[0,-1],[0,1],[-1,0],[1,0]];
const PRE=[
 {n:'Позицията от снимката',r:['EESS','EEHH','S.S.','VVVV','VVVV'],m:26},
 {n:'Разгрявка',r:['SEES','SEES','HHHH','HHHH','HH..'],m:33},
 {n:'Четирите стражи',r:['VEEV','VEEV','SVVS','SVVS','HH..'],m:59},
 {n:'Двата пазача',r:['VEEV','VEEV','SHHS','VSSV','V..V'],m:70},
 {n:'Ъгловите войници',r:['SEES','VEEV','VHHV','VSSV','V..V'],m:72},
 {n:'Стената',r:['VEES','VEES','HHHH','HHSS','HH..'],m:74},
 {n:'Празният коридор',r:['VEEV','VEEV','.HH.','VSSV','VSSV'],m:79},
 {n:'Класическата (от снимката)',r:['VEEV','VEEV','VHHV','VSSV','S..S'],m:81},
 {n:'Двойната стена',r:['VEEV','VEEV','HHHH','VSS.','VSS.'],m:82}
];
const cellsOf=(t,x,y)=>{const[w,h]=SZ[t],o=[];for(let dy=0;dy<h;dy++)for(let dx=0;dx<w;dx++)o.push((y+dy)*4+x+dx);return o};
function decode(g){const seen=new Uint8Array(20),ps=[];for(let i=0;i<20;i++){if(seen[i]||g[i]==='.')continue;const t=g[i],x=i%4,y=(i/4)|0;for(const c of cellsOf(t,x,y))seen[c]=1;ps.push({t,x,y})}return ps}
function gridOf(ps){const g=new Array(20).fill('.');for(const p of ps)for(const c of cellsOf(p.t,p.x,p.y))g[c]=p.t;return g}
const keyOf=ps=>gridOf(ps).join('');
const isGoal=k=>k[13]==='E'&&k[18]==='E';
// all positions a piece can reach by sliding through empty cells: Map "x,y" -> previous "x,y"
function reach(g,p){
 const[w,h]=SZ[p.t],own=new Set(cellsOf(p.t,p.x,p.y));
 const free=(x,y)=>{if(x<0||y<0||x+w>4||y+h>5)return false;for(let dy=0;dy<h;dy++)for(let dx=0;dx<w;dx++){const i=(y+dy)*4+x+dx;if(g[i]!=='.'&&!own.has(i))return false}return true};
 const s=p.x+','+p.y,par=new Map([[s,null]]),q=[[p.x,p.y]];
 for(let qi=0;qi<q.length;qi++){const[x,y]=q[qi];for(const[dx,dy]of DIRS){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(par.has(k)||!free(nx,ny))continue;par.set(k,x+','+y);q.push([nx,ny])}}
 return par}
const pathTo=(par,k)=>{const out=[];while(par.get(k)){out.push(k.split(',').map(Number));k=par.get(k)}return out.reverse()};
function nbrs(k){const g=k.split(''),out=[];
 for(const p of decode(g)){const par=reach(g,p);if(par.size<2)continue;const c0=cellsOf(p.t,p.x,p.y);
  for(const pos of par.keys()){const[nx,ny]=pos.split(',').map(Number);if(nx===p.x&&ny===p.y)continue;const ng=g.slice();for(const i of c0)ng[i]='.';for(const i of cellsOf(p.t,nx,ny))ng[i]=p.t;out.push([ng.join(''),p.x,p.y,nx,ny])}}
 return out}
function solve(k0,cap=900000){
 if(isGoal(k0))return[];const prev=new Map([[k0,null]]);let q=[k0];
 while(q.length){const nq=[];
  for(const k of q)for(const[nk,fx,fy,tx,ty]of nbrs(k)){if(prev.has(nk))continue;prev.set(nk,[k,fx,fy,tx,ty]);
   if(isGoal(nk)){const path=[];let c=nk;while(prev.get(c)){const[pk,a,b,cc,d]=prev.get(c);path.push({fx:a,fy:b,tx:cc,ty:d,k:c});c=pk}return path.reverse()}
   nq.push(nk)}
  if(prev.size>cap)return null;q=nq}
 return false}
function randomHard(){
 for(let tries=0;tries<30;tries++){
  const base=PRE[Math.floor(Math.random()*PRE.length)].r.join('').split('');
  const types=decode(base).map(p=>p.t).sort((a,b)=>SZ[b][0]*SZ[b][1]-SZ[a][0]*SZ[a][1]);
  const g=new Array(20).fill('.');let ok=true;
  for(const t of types){const[w,h]=SZ[t],opts=[];for(let y=0;y+h<=5;y++)for(let x=0;x+w<=4;x++)if(cellsOf(t,x,y).every(c=>g[c]==='.'))opts.push([x,y]);
   if(!opts.length){ok=false;break}const[x,y]=opts[Math.floor(Math.random()*opts.length)];for(const c of cellsOf(t,x,y))g[c]=t}
  if(!ok)continue;
  const k0=g.join(''),comp=new Set([k0]),goals=[];let q=[k0];
  while(q.length&&comp.size<250000){const nq=[];for(const k of q){if(isGoal(k))goals.push(k);for(const[nk]of nbrs(k))if(!comp.has(nk)){comp.add(nk);nq.push(nk)}}q=nq}
  if(!goals.length)continue;
  const dist=new Map(goals.map(k=>[k,0]));q=goals;let d=0;
  while(q.length){const nq=[];d++;for(const k of q)for(const[nk]of nbrs(k))if(!dist.has(nk)){dist.set(nk,d);nq.push(nk)}q=nq}
  const maxd=Math.max(...dist.values());if(maxd<25)continue;
  const lo=Math.max(25,Math.round(maxd*.8)),c=[];for(const[k,v]of dist)if(v>=lo)c.push(k);
  const k=c[Math.floor(Math.random()*c.length)];return{k,m:dist.get(k)}}
 return{k:PRE[7].r.join(''),m:81}}

const HOLE=(x,y)=>`<circle cx="${x}" cy="${y}" r="11.5" fill="#f6faff"/><circle cx="${x}" cy="${y}" r="6.5" fill="#0b0d10"/>`;
const DECO={E:'<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M100 26 174 100 100 174 26 100Z" fill="none" stroke="#f6faff" stroke-width="9" stroke-linejoin="miter"/>'+HOLE(56,100)+HOLE(144,100)+'</svg>',
 V:'<svg viewBox="0 0 100 200" aria-hidden="true">'+HOLE(50,50)+HOLE(50,150)+'</svg>',
 H:'<svg viewBox="0 0 200 100" aria-hidden="true">'+HOLE(50,50)+HOLE(150,50)+'</svg>',
 S:'<svg viewBox="0 0 100 100" aria-hidden="true">'+HOLE(50,50)+'</svg>'};
const NAME={E:'Императорът',V:'Вертикално блокче',H:'Хоризонтално блокче',S:'Малко квадратче'};

function mount(view,meta){
 const own=meta.id==='emperor-own';
 view.innerHTML=`<div class="pv"><h1>${PV.esc(meta.t)}</h1>
 <p class="goal">${own?'Нареди блокчетата точно както са били в предаването. Програмата ще намери най-краткото решение и ще можеш да го играеш.':'Изведи императора (големия квадрат с ромба) през изхода долу в средата. Блокчетата се плъзгат само по празните полета. Едно преместване на блокче (дори да завие) е един ход.'}</p>
 <div class="layout two"><div>
 <div id="pl">
  <div class="bar">${own?'<button class="btn" id="edit">✎ Промени подредбата</button>':`<select class="btn" id="ps" aria-label="Подредба">${PRE.map((p,i)=>`<option value="${i}">${i+1}. ${PV.esc(p.n)} · ${p.m} хода</option>`).join('')}<option value="rnd">★ Случайна трудна подредба</option></select>`}</div>
  <div class="stat">Ходове <b id="mv">0</b><span>Най-малко <b id="mn">–</b></span><span>Време <b id="tm">0:00</b></span></div>
 </div>
 <div id="ed" hidden>
  <div class="pal" role="group" aria-label="Вид блокче">${['E','V','H','S'].map(t=>`<button class="btn sm" data-t="${t}" aria-pressed="${t==='E'}">${{E:'Император 2×2',V:'Вертикално 1×2',H:'Хоризонтално 2×1',S:'Малко 1×1'}[t]}</button>`).join('')}</div>
  <div class="stat" id="ecnt" style="margin-top:8px"></div>
 </div>
 <div class="kwrap" style="margin-top:10px"><div class="kboard" id="bd"></div><span class="kexl">▼ ИЗХОД ▼</span></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следващ ход ›</button><button class="btn sm" id="sa">▶ Пусни</button><button class="btn sm" id="sx">Затвори</button></div>
 <div id="pc">
  <div class="bar"><div class="arrows" role="group" aria-label="Премести избраното блокче"><button class="btn" data-d="2" aria-label="Наляво">←</button><button class="btn" data-d="0" aria-label="Нагоре">↑</button><button class="btn" data-d="1" aria-label="Надолу">↓</button><button class="btn" data-d="3" aria-label="Надясно">→</button></div><button class="btn" id="un">↶ Отмени</button><button class="btn" id="rs">↺ Отначало</button></div>
  <div class="bar"><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 </div>
 <div id="ec" hidden><div class="bar"><button class="btn pri" id="go">▶ Играй тази подредба</button><button class="btn" id="clr">Изчисти</button><button class="btn" id="cls">Започни от класическата</button></div></div>
 </div>
 <div class="help"><b>Как се играе</b><ul>
 ${own?'<li>Избери вид блокче отгоре и докосни поле на дъската. Докосни блокче, за да го махнеш.</li><li>В класическия пъзел има: 1 император, 4 вертикални, 1 хоризонтално и 4 малки блокчета. Остават 2 празни полета.</li><li>„Играй тази подредба“ проверява дали има решение и колко е най-краткото.</li>':''}
 <li>Влачи блокче с пръст. То се плъзга само по празните полета, може и да завие.</li>
 <li>Или докосни блокче, за да го избереш, и после докосни празно поле. Може и със стрелките.</li>
 <li>Ако местиш едно и също блокче няколко пъти подред, това е един ход.</li>
 <li>„Подсказка“ показва кое блокче да преместиш и къде (с пунктир).</li>
 <li>„Решение“ намира най-краткия път от <b>там, където си в момента</b>. Гледаш го ход по ход или го пускаш. „Затвори“ те връща на твоята позиция.</li>
 <li>Цел: императорът (квадратът с ромба) да стигне долу в средата, точно над изхода.</li>
 ${own?'':'<li>Ако си спомняш точната подредба от предаването, въведи я в „Въведи своя подредба“ от началната страница.</li>'}</ul></div>
 </div></div>`;
 const $=s=>view.querySelector(s),bd=$('#bd'),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.textContent=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 let ps=[],start=[],moves=0,lastId=-1,undo=[],sel=-1,busy=false,minMoves=null,won=false,editing=false,tool='E';
 let solMode=false,snap=null,sol=null,solK=0,playT=null,hintMove=null,cache=null,drag=null;
 const clone=a=>a.map(p=>({...p}));
 const atTL=(x,y)=>ps.findIndex(p=>p.x===x&&p.y===y);

 function build(){
  bd.innerHTML='<div class="kgoal"></div><div class="kgap"></div><div id="cells"></div>'+ps.map((p,i)=>`<div class="kp ${p.t}" data-i="${i}" role="button" tabindex="0" style="--w:${SZ[p.t][0]};--h:${SZ[p.t][1]};--x:${p.x};--y:${p.y}"><i>${DECO[p.t]}</i></div>`).join('')+'<div class="kghost" id="gh" hidden><i></i></div>';
 }
 const el=i=>bd.querySelector(`.kp[data-i="${i}"]`);
 function update(){
  const g=gridOf(ps);
  ps.forEach((p,i)=>{const e=el(i);if(!e)return;e.style.setProperty('--x',p.x);e.style.setProperty('--y',p.y);e.classList.toggle('sel',i===sel&&!solMode);
   e.setAttribute('aria-label',`${NAME[p.t]}, колона ${p.x+1}, ред ${p.y+1}`)});
  bd.querySelectorAll('.kp.hint').forEach(e=>e.classList.remove('hint'));
  const nm=solMode?(sol&&solK<sol.length?sol[solK]:null):hintMove,gh=$('#gh');
  if(nm){const i=atTL(nm.fx,nm.fy);if(i>=0){el(i).classList.add('hint');const[w,h]=SZ[ps[i].t];gh.style.cssText=`--x:${nm.tx};--y:${nm.ty};--w:${w};--h:${h}`;gh.hidden=false}}else gh.hidden=true;
  let c='';for(let k=0;k<20;k++)if(g[k]==='.')c+=`<button class="kcell" data-c="${k}" style="left:${k%4*25}%;top:${(k/4|0)*20}%" aria-label="Празно поле, колона ${k%4+1}, ред ${(k/4|0)+1}"></button>`;
  $('#cells').innerHTML=c;
  if(!editing){$('#mv').textContent=moves;$('#mn').textContent=minMoves??'–';$('#un').disabled=!undo.length||solMode}
  else{const n={E:0,V:0,H:0,S:0};ps.forEach(p=>n[p.t]++);$('#ecnt').innerHTML=`Император <b>${n.E}</b><span>Вертикални <b>${n.V}</b></span><span>Хоризонтални <b>${n.H}</b></span><span>Малки <b>${n.S}</b></span><span>Празни <b>${g.filter(x=>x==='.').length}</b></span>`}
 }
 function load(k,m,note){
  ps=decode(k.split(''));start=clone(ps);moves=0;lastId=-1;undo=[];sel=-1;minMoves=m;won=false;hintMove=null;cache=null;
  build();update();tm.reset();msg(note||'Влачи блокче или го докосни и после докосни празно поле.');
 }
 function animate(i,steps,done){busy=true;const e=el(i);let n=0;const tick=()=>{if(n>=steps.length){busy=false;done&&done();return}const[x,y]=steps[n++];e.style.setProperty('--x',x);e.style.setProperty('--y',y);setTimeout(tick,steps.length>1?115:10)};tick()}
 function commit(i,x,y){
  if(x===ps[i].x&&y===ps[i].y)return;
  undo.push({ps:clone(ps),moves,lastId});if(lastId!==i)moves++;lastId=i;ps[i].x=x;ps[i].y=y;hintMove=null;
  if(cache&&!cache.keys.includes(keyOf(ps)))cache=null;
  update();checkWin()}
 function moveVia(i,steps){if(!steps.length)return;const[x,y]=steps[steps.length-1];animate(i,steps,()=>commit(i,x,y))}
 function checkWin(){
  if(won||solMode||editing)return;const e=ps.find(p=>p.t==='E');
  if(e&&e.x===1&&e.y===3){won=true;const t=tm.stop();PV.markDone(meta.id);
   const perfect=minMoves!=null&&moves<=minMoves;
   msg(perfect?'Перфектно — с най-малкия брой ходове!':'Браво! Опитай пак с по-малко ходове.','ok');
   setTimeout(()=>PV.win(`Императорът е навън за ${moves} хода и ${PV.fmt(t)}.${minMoves!=null?` Най-малкото възможно е ${minMoves}.`:''}${perfect?' Перфектно!':''}`,()=>{load(keyOf(start),minMoves)}),450)}}
 // --- pointer: drag pieces, tap to select ---
 bd.addEventListener('pointerdown',e=>{
  if(busy||solMode)return;const pe=e.target.closest('.kp');if(!pe)return;const i=+pe.dataset.i;
  if(editing){ps.splice(i,1);build();update();msg('Блокчето е махнато.');return}
  if(won)return;
  e.preventDefault();pe.setPointerCapture(e.pointerId);
  drag={i,sx:e.clientX,sy:e.clientY,x0:ps[i].x,y0:ps[i].y,par:reach(gridOf(ps),ps[i]),cw:bd.clientWidth/4,ch:bd.clientHeight/5,moved:false,cur:[ps[i].x,ps[i].y]};
  pe.style.zIndex=2});
 bd.addEventListener('pointermove',e=>{
  if(!drag)return;if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<8)return;drag.moved=true;
  const fx=drag.x0+(e.clientX-drag.sx)/drag.cw,fy=drag.y0+(e.clientY-drag.sy)/drag.ch;let best=drag.cur,bdst=1e9;
  for(const pos of drag.par.keys()){const[x,y]=pos.split(',').map(Number),d=(x-fx)**2+(y-fy)**2;if(d<bdst-1e-9){bdst=d;best=[x,y]}}
  if(best[0]!==drag.cur[0]||best[1]!==drag.cur[1]){drag.cur=best;const pe=el(drag.i);pe.style.setProperty('--x',best[0]);pe.style.setProperty('--y',best[1])}});
 const endDrag=e=>{if(!drag)return;const d=drag;drag=null;const pe=el(d.i);if(pe)pe.style.zIndex='';
  if(e.type==='pointercancel'){update();return}
  if(d.moved){if(d.cur[0]!==d.x0||d.cur[1]!==d.y0){sel=d.i;commit(d.i,d.cur[0],d.cur[1])}else update()}
  else{sel=sel===d.i?-1:d.i;update();if(sel>=0){const n=reach(gridOf(ps),ps[sel]).size-1;msg(n?`${NAME[ps[sel].t]} е избрано. Докосни празно поле или ползвай стрелките.`:'Това блокче няма къде да мръдне сега.',n?'':'bad')}}};
 bd.addEventListener('pointerup',endDrag);bd.addEventListener('pointercancel',endDrag);
 bd.addEventListener('click',e=>{const b=e.target.closest('.kcell');if(!b||busy)return;const c=+b.dataset.c;
  if(editing){place(c);return}
  if(solMode||won)return;if(sel<0){msg('Първо докосни блокче, после празното поле.','bad');return}
  const p=ps[sel],par=reach(gridOf(ps),p);let best=null;
  for(const pos of par.keys()){const[x,y]=pos.split(',').map(Number);if(!cellsOf(p.t,x,y).includes(c))continue;const st=pathTo(par,pos);if(st.length&&(!best||st.length<best.length))best=st}
  if(!best){msg('Избраното блокче не може да стигне до това поле.','bad');return}
  msg('');moveVia(sel,best)});
 bd.addEventListener('focusin',e=>{const pe=e.target.closest('.kp');if(pe&&!editing&&!solMode&&!busy&&!drag){sel=+pe.dataset.i;update()}});
 function step(d){if(busy||solMode||won||editing)return;if(sel<0){msg('Първо докосни блокче.','bad');return}
  const p=ps[sel],[dx,dy]=DIRS[d],par=reach(gridOf(ps),p),k=(p.x+dx)+','+(p.y+dy);
  if(!par.has(k)||par.get(k)!==p.x+','+p.y){msg('Натам няма място.','bad');return}msg('');moveVia(sel,[[p.x+dx,p.y+dy]])}
 view.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>step(+b.dataset.d));
 const onKey=e=>{if(!document.body.contains(bd)){removeEventListener('keydown',onKey);return}
  const d={ArrowUp:0,ArrowDown:1,ArrowLeft:2,ArrowRight:3}[e.key];if(d==null||e.target.tagName==='SELECT')return;e.preventDefault();step(d)};
 addEventListener('keydown',onKey);
 $('#un').onclick=()=>{if(busy||solMode||!undo.length)return;const u=undo.pop();ps=u.ps;moves=u.moves;lastId=u.lastId;won=false;hintMove=null;update();msg('Върнат е един ход.')};
 $('#rs').onclick=()=>{if(busy)return;if(solMode)solClose();load(keyOf(start),minMoves,'Отначало.')};
 // --- solver: hint and step-by-step solution ---
 function getSol(k){if(cache){const i=cache.keys.indexOf(k);if(i>=0)return cache.moves.slice(i)}
  const s=solve(k);if(s)cache={keys:[k,...s.map(m=>m.k)],moves:s};return s}
 function withSol(fn){if(busy)return;msg('Смятам най-краткия път…');setTimeout(()=>{const s=getSol(keyOf(ps));
  if(s===false){msg('От тази позиция императорът не може да излезе. Натисни „Отначало“.','bad');return}
  if(s===null){msg('Тази подредба е твърде свободна за изчисляване.','bad');return}fn(s)},30)}
 $('#hn').onclick=()=>{if(solMode||won)return;withSol(s=>{if(!s.length){msg('Императорът вече е на изхода!','ok');return}hintMove=s[0];sel=atTL(s[0].fx,s[0].fy);update();
  msg(`Подсказка: премести светещото блокче на пунктира. Оттук до изхода остават ${s.length} хода.`,'ok')})};
 function solUpd(){const n=sol.length;$('#sbl').textContent=solK===0?`Решение: ${n} хода оттук`:solK>=n?`Готово — ${n} хода. Императорът е на изхода.`:`Ход ${solK} от ${n}`;
  $('#sp').disabled=solK===0;$('#sn').disabled=solK>=n;$('#sa').textContent=playT?'❚❚ Пауза':'▶ Пусни';$('#sa').disabled=solK>=n&&!playT;update()}
 function solFwd(done){if(solK>=sol.length||busy)return;const m=sol[solK],i=atTL(m.fx,m.fy);if(i<0)return;const par=reach(gridOf(ps),ps[i]);solK++;
  animate(i,pathTo(par,m.tx+','+m.ty),()=>{ps[i].x=m.tx;ps[i].y=m.ty;solUpd();done&&done()})}
 function solBack(){if(solK<=0||busy)return;const m=sol[solK-1],i=atTL(m.tx,m.ty);if(i<0)return;const par=reach(gridOf(ps),ps[i]);solK--;
  animate(i,pathTo(par,m.fx+','+m.fy),()=>{ps[i].x=m.fx;ps[i].y=m.fy;solUpd()})}
 function stopPlay(){if(playT){clearTimeout(playT);playT=null}}
 function play(){stopPlay();if(solK>=sol.length){solUpd();return}playT=setTimeout(()=>solFwd(()=>{if(playT){if(solK<sol.length)play();else{playT=null;solUpd()}}}),420);solUpd()}
 function solOpen(){if(solMode||won)return;withSol(s=>{snap={ps:clone(ps),sel};solMode=true;sol=s;solK=0;hintMove=null;$('#sb').classList.add('on');$('#pc').hidden=true;
  msg('Натискай „Следващ ход“ или „Пусни“. Светещото блокче отива на пунктира.');solUpd();$('#sb').scrollIntoView({block:'nearest',behavior:'smooth'})})}
 function solClose(){if(!solMode)return;stopPlay();solMode=false;ps=snap.ps;sel=snap.sel;$('#sb').classList.remove('on');$('#pc').hidden=false;update();msg('Върна се там, където беше. Продължавай!')}
 $('#so').onclick=solOpen;$('#sn').onclick=()=>{stopPlay();solFwd()};$('#sp').onclick=()=>{stopPlay();solBack()};
 $('#sa').onclick=()=>{if(playT){stopPlay();solUpd()}else play()};$('#sx').onclick=()=>{if(!busy)solClose();else setTimeout(solClose,300)};
 // --- presets / random ---
 if(!own){const sel0=$('#ps'),saved=PV.store.get('emp',7);sel0.value=String(saved);
  const pick=()=>{if(solMode)solClose();const v=sel0.value;PV.store.set('emp',v==='rnd'?'rnd':+v);
   if(v==='rnd'){msg('Търся трудна подредба…');bd.style.opacity=.4;setTimeout(()=>{const r=randomHard();bd.style.opacity='';load(r.k,r.m,`Нова случайна подредба. Най-краткото решение е ${r.m} хода.`)},40)}
   else{const p=PRE[+v];load(p.r.join(''),p.m)}};
  sel0.onchange=pick;pick()}
 // --- editor (own layout) ---
 function setEditing(on){editing=on;$('#ed').hidden=!on;$('#ec').hidden=!on;$('#pl').hidden=on;$('#pc').hidden=on;if(on){stopPlay();solMode=false;$('#sb').classList.remove('on');sel=-1;hintMove=null;build();update();msg('Избери вид блокче отгоре и докосни поле. Докосни блокче, за да го махнеш.')}}
 function place(c){const[w,h]=SZ[tool],cx=c%4,cy=c/4|0;
  if(tool==='E'){const j=ps.findIndex(p=>p.t==='E');if(j>=0)ps.splice(j,1)}
  const g=gridOf(ps);
  for(let dy=0;dy<h;dy++)for(let dx=0;dx<w;dx++){const x=cx-dx,y=cy-dy;if(x<0||y<0||x+w>4||y+h>5)continue;if(cellsOf(tool,x,y).every(k=>g[k]==='.')){ps.push({t:tool,x,y});build();update();msg('');return}}
  build();update();msg('Не се побира тук. Махни нещо или избери друго поле.','bad')}
 if(own){
  view.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tool=b.dataset.t;view.querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
  $('#clr').onclick=()=>{ps=[];build();update();msg('Дъската е празна. Започни с императора.')};
  $('#cls').onclick=()=>{ps=decode(PRE[7].r.join('').split(''));build();update();msg('Това е класическата подредба. Промени я, както е била в играта.')};
  $('#edit').onclick=()=>{ps=clone(start);setEditing(true)};
  $('#go').onclick=()=>{const nE=ps.filter(p=>p.t==='E').length;
   if(nE!==1){msg('Трябва да има точно един император.','bad');return}
   if(!gridOf(ps).includes('.')){msg('Трябва да има поне едно празно поле.','bad');return}
   const k=keyOf(ps);if(isGoal(k)){msg('Императорът вече е на изхода. Сложи го другаде.','bad');return}
   msg('Проверявам дали има решение…');setTimeout(()=>{const s=solve(k);
    if(s===false){msg('Тази подредба няма решение — императорът не може да стигне до изхода. Провери я пак.','bad');return}
    if(s===null){msg('Твърде много свободни места — сложи още блокчета.','bad');return}
    PV.store.set('own',k);setEditing(false);load(k,s.length,`Има решение! Най-краткото е ${s.length} хода. Опитай!`);cache={keys:[k,...s.map(m=>m.k)],moves:s}},30)};
  const savedK=PV.store.get('own',null);ps=savedK?decode(savedK.split('')):decode(PRE[7].r.join('').split(''));start=clone(ps);setEditing(true);
 }
}
window.PVREG('emperor',mount);window.PVREG('emperor-own',mount);
}
