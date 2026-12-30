{
const PV=window.PV;
const COL=[{c:'#f2c230',d:'#b8890f',n:'жълта'},{c:'#f4f1ea',d:'#b9b2a3',n:'бяла'},{c:'#d8343a',d:'#8f1a1f',n:'червена'},{c:'#4fb53b',d:'#2c7a20',n:'зелена'},{c:'#2f7fd0',d:'#174f8c',n:'синя'},{c:'#f08a2c',d:'#a8540e',n:'оранжева'}];
const LV=[{nc:3,ns:3,cap:5,lbl:'Лесно · 3 цвята'},{nc:5,ns:5,cap:5,lbl:'Като в играта · 5'},{nc:6,ns:6,cap:5,lbl:'Трудно · 6 цвята'},{nc:5,ns:6,cap:4,lbl:'С празна колона'}];
const PER=4;
// weighted A*: good short solutions in a fraction of a second
function hval(s){let t=0;const base={};for(const r of s){if(!r.length)continue;let k=1;while(k<r.length&&r[k]===r[0])k++;t+=r.length-k;(base[r[0]]=base[r[0]]||[]).push(k)}
 for(const c in base){const ks=base[c].sort((a,b)=>b-a);for(let i=1;i<ks.length;i++)t+=ks[i]}return t}
const solved=s=>s.every(r=>!r.length||(r.length===PER&&r.every(x=>x===r[0])));
function solve(st,cap,lim=250000){const key=s=>s.map(r=>r.join('')).join('|');
 const start=st.map(r=>r.slice()),heap=[],push=(n)=>{heap.push(n);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p].f<=heap[i].f)break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}},
 pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<heap.length&&heap[l].f<heap[m].f)m=l;if(r<heap.length&&heap[r].f<heap[m].f)m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return top};
 const g=new Map(),k0=key(start);g.set(k0,0);push({f:2*hval(start),g:0,s:start,p:null,m:null});let n=0;
 while(heap.length){const nd=pop();if(nd.g>g.get(key(nd.s)))continue;if(solved(nd.s)){const path=[];let x=nd;while(x.p){path.push(x.m);x=x.p}return path.reverse()}
  if(++n>lim)return null;const s=nd.s;
  for(let a=0;a<s.length;a++){if(!s[a].length)continue;const uni=s[a].every(x=>x===s[a][0]);
   for(let b=0;b<s.length;b++){if(a===b||s[b].length>=cap)continue;if(uni&&!s[b].length)continue;
    const t=s.map(r=>r);t[a]=s[a].slice(0,-1);t[b]=s[b].concat(s[a][s[a].length-1]);const k=key(t),gc=nd.g+1;
    if(!g.has(k)||g.get(k)>gc){g.set(k,gc);push({f:gc+2*hval(t),g:gc,s:t,p:nd,m:[a,b]})}}}}
 return null}
function mount(view,meta){
 let lv=PV.store.get('sdLv',1);if(!LV[lv])lv=1;let marks=PV.store.get('sdMk',false);
 view.innerHTML=`<style>
 .sdc .tbl{border-radius:16px;overflow:hidden;border:1px solid var(--line);touch-action:none;user-select:none;-webkit-user-select:none}
 .sdc svg{display:block;width:100%;height:auto}
 .sdc .col{cursor:pointer}
 .sdc .opts{display:flex;gap:14px;flex-wrap:wrap;align-items:center;font-size:14px;color:var(--mut);margin:6px 0}.sdc .opts label{display:flex;gap:6px;align-items:center}
 </style>
 <div class="pv sdc"><h1>${PV.esc(meta.t)}</h1><p class="goal">Рамка с прозрачни колони, а в тях разбъркани цветни шайби — като в битката Боян срещу Велизар (сезон 8). Вадиш само <b>горната</b> шайба и я пускаш в друга колона, ако има място. Направи всяка колона от един цвят.</p>
 <div class="bar seg" id="lvb">${LV.map((l,i)=>`<button class="btn sm" data-l="${i}" aria-pressed="false">${l.lbl}</button>`).join('')}</div>
 <div class="opts"><label><input type="checkbox" id="mk"> Знаци върху шайбите (за цветовете)</label></div>
 <div class="stat">Ходове <b id="mv">0</b><span>Време <b id="tm">0:00</b></span><span>Подсказки <b id="hc">0</b></span></div>
 <div class="tbl"><svg id="sv" tabindex="0" xmlns="http://www.w3.org/2000/svg" role="application" aria-label="Рамка с колони и шайби"></svg></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следващ ход ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="un">↶ Върни ход</button><button class="btn" id="nw">↺ Разбъркай</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Докосни колона — горната шайба се вдига над рамката. Докосни друга колона — шайбата пада вътре. Може и да я влачиш.</li>
 <li></li>
 <li></li>
 <li>„Подсказка“ показва следващия добър ход. „Решение“ разиграва ход по ход от мястото, където си.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),sv=$('#sv'),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.innerHTML=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 const R=26,GAP=4,CW=70,TOP=110;let L,W,H,BOT,st=[],hand=null,discs=[],moves=0,hints=0,hist=[],done=false,solMode=false,solK=0,solPath=null,solStart=null,raf=0,hintMv=null,drag=null;
 const colX=i=>W/2+(i-(L.ns-1)/2)*CW;
 const slotY=(k)=>BOT-R-k*(2*R+GAP);
 function geom(){L=LV[lv];W=Math.max(380,L.ns*CW+90);BOT=TOP+L.cap*(2*R+GAP)+8;H=BOT+70}
 function scramble(){let s=Array.from({length:L.ns},(_,i)=>i<L.nc?Array(PER).fill(i):[]);
  for(let t=0;t<1500||hval(s)<L.nc*2.2;t++){const a=Math.floor(Math.random()*L.ns),b=Math.floor(Math.random()*L.ns);if(a!==b&&s[a].length&&s[b].length<L.cap)s[b].push(s[a].pop());if(t>6000)break}
  if(solved(s))return scramble();return s}
 function mkDiscs(){discs=[];st.forEach((r,i)=>r.forEach((c,k)=>discs.push({c,col:i,k,x:colX(i),y:slotY(k),vy:0})))}
 const topDisc=i=>discs.filter(d=>d.col===i&&d!==(hand&&hand.d)).sort((a,b)=>b.k-a.k)[0];
 function load(){if(solMode)solEnd(false);geom();st=scramble();hand=null;moves=0;hints=0;hist=[];done=false;hintMv=null;$('#mv').textContent=0;$('#hc').textContent=0;tm.reset();mkDiscs();build();
  view.querySelectorAll('#lvb .btn').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.l===lv));
  view.querySelector('.help li:nth-child(2)').innerHTML=`В една колона се събират най-много <b>${L.cap}</b> шайби. Ако докоснеш същата колона, шайбата се връща обратно.`;
  view.querySelector('.help li:nth-child(3)').innerHTML=`Цел: ${L.nc} колони с по 4 шайби от един цвят${L.ns>L.nc?' и една празна':''}.`;
  msg('Докосни колона, за да вдигнеш горната шайба.')}
 function build(){sv.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const x0=colX(0)-CW/2-10,x1=colX(L.ns-1)+CW/2+10;
  let s=`<defs><linearGradient id="sdsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f2"/><stop offset=".55" stop-color="#e9dcc0"/><stop offset="1" stop-color="#d6c39c"/></linearGradient>
  <linearGradient id="sdgl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity=".28"/><stop offset=".25" stop-color="#ffffff" stop-opacity=".06"/><stop offset=".8" stop-color="#ffffff" stop-opacity=".04"/><stop offset="1" stop-color="#ffffff" stop-opacity=".22"/></linearGradient>
  ${COL.map((c,i)=>`<radialGradient id="sdd${i}" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="${c.c}"/><stop offset="1" stop-color="${c.d}"/></radialGradient>`).join('')}</defs>
  <rect width="${W}" height="${H}" fill="url(#sdsky)"/><rect y="${BOT+30}" width="${W}" height="${H-BOT-30}" fill="#d9c79f"/>
  <ellipse cx="${W/2}" cy="${BOT+44}" rx="${(x1-x0)/2+30}" ry="12" fill="rgba(60,40,10,.25)"/>
  <rect x="${x0-14}" y="${TOP-30}" width="16" height="${BOT-TOP+70}" fill="#3f9a36" stroke="#1d3d10" stroke-width="2"/><rect x="${x1-2}" y="${TOP-30}" width="16" height="${BOT-TOP+70}" fill="#3f9a36" stroke="#1d3d10" stroke-width="2"/>
  <rect x="${x0-24}" y="${BOT+6}" width="${x1-x0+48}" height="18" rx="3" fill="#5cb532" stroke="#1d3d10" stroke-width="2"/>`;
  for(let i=0;i<L.ns;i++){const cx=colX(i);s+=`<g class="col" data-c="${i}"><rect x="${cx-CW/2}" y="${TOP-70}" width="${CW}" height="${BOT-TOP+76}" fill="#000" opacity="0"/>
   <rect x="${cx-R-5}" y="${TOP-26}" width="${2*R+10}" height="${BOT-TOP+30}" rx="8" fill="rgba(210,235,245,.25)" stroke="rgba(255,255,255,.75)" stroke-width="2"/>
   <text x="${cx}" y="${BOT+48}" text-anchor="middle" font-size="15" font-weight="700" fill="#3a2a14">${i+1}</text></g>`}
  s+=`<rect id="ht" x="0" y="${TOP-28}" width="${2*R+14}" height="${BOT-TOP+34}" rx="10" fill="rgba(255,138,42,.12)" stroke="#ff8a2a" stroke-width="3" stroke-dasharray="8 6" opacity="0"/><rect id="hl" x="0" y="${TOP-8}" width="${2*R+14}" height="${BOT-TOP+14}" rx="10" fill="none" stroke="#ffd24a" stroke-width="4" opacity="0"/><path id="ar" d="" fill="none" stroke="#ff8a2a" stroke-width="6" stroke-linecap="round" marker-end="url(#arh)" opacity="0"/>
  <defs><marker id="arh" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ff8a2a"/></marker></defs><g id="dk"></g>`;
  for(let i=0;i<L.ns;i++){const cx=colX(i);s+=`<rect x="${cx-R-5}" y="${TOP-26}" width="${2*R+10}" height="${BOT-TOP+30}" rx="8" fill="url(#sdgl)" pointer-events="none"/>`}
  s+=`<rect x="${x0-24}" y="${TOP-40}" width="${x1-x0+48}" height="14" rx="3" fill="#5cb532" stroke="#1d3d10" stroke-width="2" pointer-events="none"/>`;
  sv.innerHTML=s;render()}
 function discSvg(d){const c=COL[d.c];return`<g transform="translate(${d.x.toFixed(1)} ${d.y.toFixed(1)})"><circle r="${R}" fill="url(#sdd${d.c})" stroke="${c.d}" stroke-width="2"/><circle r="${R*.62}" fill="none" stroke="${c.d}" stroke-width="2" opacity=".6"/>${marks?`<text y="8" text-anchor="middle" font-size="23" font-weight="700" fill="${d.c<2?'#2a1d10':'#fff'}" opacity=".88">${'▲●■◆★✚'[d.c]}</text>`:`<circle r="${R*.2}" fill="#2a1d10" opacity=".75"/>`}</g>`}
 function render(){const g=$('#dk');if(!g)return;const hd=hand&&hand.d;g.innerHTML=discs.filter(d=>d!==hd).map(discSvg).join('')+(hd?discSvg(hd):'');
  const hl=$('#hl');if(hand){hl.setAttribute('x',colX(hand.from)-R-7);hl.setAttribute('opacity',1)}else hl.setAttribute('opacity',0)}
 function tick(){let mv=false;
  for(const d of discs){if(hand&&d===hand.d){const tx=hand.x,ty=TOP-72;d.x+=(tx-d.x)*.35;d.y+=(ty-d.y)*.35;if(Math.abs(tx-d.x)>.5||Math.abs(ty-d.y)>.5)mv=true;continue}
   const tx=colX(d.col),ty=slotY(d.k),LY=TOP-72;if(Math.abs(tx-d.x)>.5){mv=true;d.vy=0;if(d.y>LY+2){d.y+=(LY-d.y)*.35;continue}d.x+=(tx-d.x)*.3;continue}d.x=tx;
   if(d.y<ty-.2||Math.abs(d.vy)>.5){d.vy+=1.1;d.y+=d.vy;if(d.y>ty){d.y=ty;d.vy=d.vy>4?-d.vy*.28:0}mv=true}else{d.y=ty;d.vy=0}}
  render();raf=mv&&sv.isConnected?requestAnimationFrame(tick):0}
 const kick=()=>{if(!raf)raf=requestAnimationFrame(tick)};
 function lift(i){if(!st[i].length){msg('Тази колона е празна.');return false}const d=topDisc(i);hand={d,from:i,x:colX(i)};msg(`Държиш ${COL[d.c].n} шайба. Докосни колона, за да я пуснеш.`);kick();return true}
 function dropTo(j){if(!hand)return;const{d,from}=hand;
  if(j===from){hand=null;d.vy=0;kick();msg('Върна я обратно.');render();return}
  if(st[j].length>=L.cap){msg(`Колона ${j+1} е пълна.`,'bad');hand.x=colX(from);kick();return}
  st[from].pop();st[j].push(d.c);d.col=j;d.k=st[j].length-1;d.vy=0;hand=null;moves++;hist.push([from,j]);$('#mv').textContent=moves;hintMv=null;clrHint();kick();render();msg('');check()}
 function clrHint(){$('#ar').setAttribute('opacity',0);$('#ht').setAttribute('opacity',0)}
 function check(){if(done||!solved(st)||solMode)return;done=true;const t=tm.stop();PV.markDone(meta.id);msg('Всички колони са подредени!','ok');
  setTimeout(()=>{if(sv.isConnected)PV.win(`${moves} ${moves===1?'ход':'хода'} за ${PV.fmt(t)}${hints?`, подсказки: ${hints}`:''}.`,load)},600)}
 function toT(e){const pt=sv.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(sv.getScreenCTM().inverse());return[q.x,q.y]}
 const colAt=x=>{const i=Math.round((x-W/2)/CW+(L.ns-1)/2);return i>=0&&i<L.ns&&Math.abs(x-colX(i))<CW*.6?i:-1};
 sv.addEventListener('pointerdown',e=>{if(solMode||done)return;const[x,y]=toT(e),i=colAt(x);if(i<0)return;e.preventDefault();
  if(hand){dropTo(i);return}
  if(lift(i)){sv.setPointerCapture(e.pointerId);drag={id:e.pointerId,x0:x,moved:false}}});
 sv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id||!hand)return;const[x]=toT(e);if(Math.abs(x-drag.x0)>12)drag.moved=true;if(drag.moved){hand.x=Math.max(colX(0),Math.min(colX(L.ns-1),x));kick()}});
 const up=e=>{if(!drag||e.pointerId!==drag.id)return;const moved=drag.moved;drag=null;if(moved&&hand){const[x]=toT(e);let i=colAt(x);if(i<0)i=hand.from;dropTo(i)}};
 sv.addEventListener('pointerup',up);sv.addEventListener('pointercancel',up);
 view.addEventListener('keydown',e=>{const n=+e.key;if(n>=1&&n<=L.ns&&!solMode&&!done){if(hand)dropTo(n-1);else lift(n-1)}});
 $('#un').onclick=()=>{if(solMode||done)return;if(hand){dropTo(hand.from);return}const m=hist.pop();if(!m){msg('Няма какво да се върне.');return}
  const[a,b]=m;st[a].push(st[b].pop());const d=topDisc(b);d.col=a;d.k=st[a].length-1;d.y=TOP-72;d.vy=0;moves++;$('#mv').textContent=moves;clrHint();kick();msg('Върнах последния ход (броим го като ход).')};
 function hint(){if(solMode||done)return;if(hand)dropTo(hand.from);const p=solve(st,L.cap);if(!p||!p.length){msg('Не намирам решение оттук — пробвай „Върни ход“.','bad');return}
  const[a,b]=p[0];hints++;$('#hc').textContent=hints;hintMv=p[0];const ar=$('#ar'),ya=TOP-46,yb=TOP-50;
  ar.setAttribute('d',`M${colX(a)} ${ya}Q${(colX(a)+colX(b))/2} ${TOP-100} ${colX(b)} ${yb}`);ar.setAttribute('opacity',1);const ht=$('#ht');ht.setAttribute('x',colX(b)-R-7);ht.setAttribute('opacity',1);
  msg(`Подсказка: премести горната шайба от колона ${a+1} в колона ${b+1}. До края остават ${p.length} ${p.length===1?'ход':'хода'}.`,'ok')}
 $('#hn').onclick=hint;
 function solShow(){const n=solPath.length;$('#sbl').textContent=solK?`Ход ${solK} от ${n}: колона ${solPath[solK-1][0]+1} → ${solPath[solK-1][1]+1}`:`Решение: ${n} ${n===1?'ход':'хода'}`;$('#sp').disabled=!solK;$('#sn').disabled=solK>=n;
  st=solStart.map(r=>r.slice());for(let k=0;k<solK;k++){const[a,b]=solPath[k];st[b].push(st[a].pop())}
  const old=discs.slice();mkDiscs();const free=[];
  discs.forEach(d=>{const i=old.findIndex(o=>o&&o.c===d.c&&o.col===d.col&&o.k===d.k);if(i>=0){d.x=old[i].x;d.y=old[i].y;old[i]=null}else free.push(d)});
  free.forEach(d=>{const i=old.findIndex(o=>o&&o.c===d.c);if(i>=0){d.x=old[i].x;d.y=Math.min(old[i].y,TOP-72);old[i]=null}});
  kick()}
 function solOpen(){if(solMode||done)return;if(hand)dropTo(hand.from);solPath=solve(st,L.cap);if(!solPath){msg('Не намирам решение оттук.','bad');return}solStart=st.map(r=>r.slice());solMode=true;solK=0;$('#sb').classList.add('on');$('#mb').hidden=true;clrHint();msg('Натискай „Следващ ход“.');solShow()}
 function solEnd(restore){solMode=false;$('#sb').classList.remove('on');$('#mb').hidden=false;if(restore){st=solStart.map(r=>r.slice());mkDiscs();render();msg('Шайбите са там, където ги остави.')}}
 $('#so').onclick=solOpen;$('#sx').onclick=()=>solEnd(true);$('#sn').onclick=()=>{if(solK<solPath.length){solK++;solShow()}};$('#sp').onclick=()=>{if(solK>0){solK--;solShow()}};$('#sa').onclick=()=>{solK=solPath.length;solShow()};
 $('#lvb').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;lv=+b.dataset.l;PV.store.set('sdLv',lv);load()};
 $('#mk').checked=marks;$('#mk').onchange=()=>{marks=$('#mk').checked;PV.store.set('sdMk',marks);render()};
 $('#nw').onclick=load;
 load();
 view.__sd={get st(){return st},solve:()=>solve(st,L.cap),lift,dropTo,get done(){return done},get L(){return L}};
}
window.PVREG('discsort',mount);
}
