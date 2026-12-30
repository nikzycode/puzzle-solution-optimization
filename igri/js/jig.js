{
const PV=window.PV;
// Hanging jigsaw. Only the top piece hangs on the hook; every other piece must be hung onto a placed neighbour.
// The assembly hangs from one point, so it tilts until its centre of mass is right below the hook (a real pendulum).
const S=64,X0=40,Y0=44,COLS=5,ROWS=7,HX=200,HY=30,TRAY=540,GR=1962;
function tentacles(){const bx=[92,140,182,218,260,308],len=[188,214,232,232,214,188],out=[];
 bx.forEach((b,k)=>{const side=b<200?-1:1,pts=[];const n=40;for(let j=0;j<=n;j++){const t=j/n;pts.push([b+14*Math.sin(Math.PI*t*1.6+k*1.3)*t+(b-200)*.22*t,250+len[k]*t,40*(1-.66*t)])}
  // outward curl at the tip
  const e=pts[pts.length-1],r=9;for(let j=1;j<=10;j++){const a=Math.PI*j/10;pts.push([e[0]+side*r*(1-Math.cos(a)),e[1]-r*Math.sin(a)*.9,Math.max(7,e[2]*(1-j/14))])}
  const L=[],Rr=[];for(let j=0;j<pts.length;j++){const p=pts[j],q=pts[Math.min(pts.length-1,j+1)],o=pts[Math.max(0,j-1)];let dx=q[0]-o[0],dy=q[1]-o[1];const d=Math.hypot(dx,dy)||1;const nx=-dy/d,ny=dx/d;L.push([p[0]+nx*p[2]/2,p[1]+ny*p[2]/2]);Rr.push([p[0]-nx*p[2]/2,p[1]-ny*p[2]/2])}
  const poly=L.concat(Rr.reverse());out.push({d:'M'+poly.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z',c:pts,side})});return out}
const HEAD='M50 196C50 96 116 52 200 52C284 52 350 96 350 196C350 246 322 270 288 276L112 276C78 270 50 246 50 196Z';
function art(T){let cups='';T.forEach(t=>{for(let j=6;j<t.c.length-10;j+=4){const p=t.c[j],q=t.c[j+1];const dx=q[0]-p[0],dy=q[1]-p[1],d=Math.hypot(dx,dy)||1,nx=-dy/d*t.side,ny=dx/d*t.side,r=Math.max(2.2,p[2]*.13);cups+=`<circle cx="${(p[0]+nx*p[2]*.22).toFixed(1)}" cy="${(p[1]+ny*p[2]*.22).toFixed(1)}" r="${r.toFixed(1)}"/>`}});
 return`<linearGradient id="jtg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c85aa0"/><stop offset="1" stop-color="#7a2c7c"/></linearGradient>
 <radialGradient id="jhg" cx=".45" cy=".35" r=".75"><stop offset="0" stop-color="#ef86b8"/><stop offset=".6" stop-color="#c4569b"/><stop offset="1" stop-color="#8e3688"/></radialGradient>
 <g id="oct"><rect x="0" y="0" width="400" height="520" fill="#7a2c7c"/>
 ${T.map(t=>`<path d="${t.d}" fill="url(#jtg)" stroke="#5a1f5c" stroke-width="2"/>`).join('')}
 <g fill="#f6c6dc" stroke="#a84a8e" stroke-width="1.2">${cups}</g>
 <path d="${HEAD}" fill="url(#jhg)" stroke="#5a1f5c" stroke-width="2.5"/>
 <g fill="#f3a4c9" opacity=".55"><ellipse cx="132" cy="112" rx="16" ry="11"/><ellipse cx="262" cy="96" rx="11" ry="8"/><ellipse cx="300" cy="140" rx="14" ry="10"/><ellipse cx="96" cy="160" rx="9" ry="7"/><ellipse cx="200" cy="88" rx="8" ry="6"/></g>
 <path d="M118 118Q132 104 150 110M282 118Q268 104 250 110" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".35"/>
 <ellipse cx="155" cy="178" rx="31" ry="37" fill="#fff" stroke="#3a1440" stroke-width="3"/><ellipse cx="245" cy="178" rx="31" ry="37" fill="#fff" stroke="#3a1440" stroke-width="3"/>
 <circle cx="161" cy="186" r="18" fill="#1d1030"/><circle cx="239" cy="186" r="18" fill="#1d1030"/><circle cx="167" cy="178" r="6.5" fill="#fff"/><circle cx="245" cy="178" r="6.5" fill="#fff"/><circle cx="156" cy="194" r="3" fill="#fff"/><circle cx="234" cy="194" r="3" fill="#fff"/>
 <ellipse cx="114" cy="226" rx="17" ry="10" fill="#ff8fb3" opacity=".75"/><ellipse cx="286" cy="226" rx="17" ry="10" fill="#ff8fb3" opacity=".75"/>
 <path d="M180 228Q200 248 220 228" fill="#5a1430" stroke="#3a1440" stroke-width="3" stroke-linejoin="round"/></g>`}
// symmetric jigsaw tab from P to Q, bump towards absolute vector b
function edge(P,Q,b){const pt=(u,v)=>[(P[0]+(Q[0]-P[0])*u+b[0]*v).toFixed(1),(P[1]+(Q[1]-P[1])*u+b[1]*v).toFixed(1)].join(' ');
 if(!b)return`L${Q[0]} ${Q[1]}`;
 return`L${pt(.37,0)}C${pt(.42,0)} ${pt(.44,.12)} ${pt(.40,.2)}C${pt(.34,.34)} ${pt(.44,.5)} ${pt(.5,.5)}C${pt(.56,.5)} ${pt(.66,.34)} ${pt(.60,.2)}C${pt(.56,.12)} ${pt(.58,0)} ${pt(.63,0)}L${Q[0]} ${Q[1]}`}
let rs=7;const rnd=()=>{rs=(rs*16807)%2147483647;return rs/2147483647};
function build(){
 const T=tentacles(),cv=document.createElement('canvas');cv.width=400;cv.height=520;const g=cv.getContext('2d');g.fillStyle='#000';g.fill(new Path2D(HEAD));T.forEach(t=>g.fill(new Path2D(t.d)));
 const im=g.getImageData(0,0,400,520).data;
 const cells=[];for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){let n=0,sx=0,sy=0;for(let y=Y0+r*S;y<Y0+(r+1)*S;y++)for(let x=X0+c*S;x<X0+(c+1)*S;x++)if(im[(y*400+x)*4+3]>128){n++;sx+=x;sy+=y}cells.push({r,c,n,cx:n?sx/n:0,cy:n?sy/n:0,cov:n/(S*S)})}
 const at=(r,c)=>r>=0&&r<ROWS&&c>=0&&c<COLS?cells[r*COLS+c]:null,on=(r,c)=>{const k=at(r,c);return k&&k.cov>.035};
 // merge small cells into a neighbour
 cells.forEach(k=>{k.p=k.cov>.035?k:null});
 cells.forEach(k=>{if(!k.p||k.cov>=.2)return;const nb=[[k.r-1,k.c],[k.r,k.c-1],[k.r,k.c+1],[k.r+1,k.c]].map(([r,c])=>at(r,c)).filter(q=>q&&q.cov>=.2);if(nb.length)k.p=nb[0]});
 // tabs
 rs=7;const hT={},vT={};for(let r=0;r<=ROWS;r++)for(let c=0;c<COLS;c++)hT[r+','+c]=rnd()<.5?1:-1;for(let r=0;r<ROWS;r++)for(let c=0;c<=COLS;c++)vT[r+','+c]=rnd()<.5?1:-1;
 const B=S*.44;
 cells.forEach(k=>{if(!k.p)return;const{r,c}=k,x0=X0+c*S,y0=Y0+r*S,x1=x0+S,y1=y0+S;
  const inner=(r2,c2)=>{const q=at(r2,c2);return q&&q.p&&q.p!==k.p};// tab only between different pieces
  const tb=inner(r-1,c)?[0,B*hT[r+','+c]]:0,rb=inner(r,c+1)?[B*vT[r+','+(c+1)],0]:0,bb=inner(r+1,c)?[0,B*hT[(r+1)+','+c]]:0,lb=inner(r,c-1)?[B*vT[r+','+c],0]:0;
  k.d=`M${x0} ${y0}`+edge([x0,y0],[x1,y0],tb)+edge([x1,y0],[x1,y1],rb)+edge([x1,y1],[x0,y1],bb)+edge([x0,y1],[x0,y0],lb)+'Z'});
 const roots=[...new Set(cells.filter(k=>k.p).map(k=>k.p))];
 const pieces=roots.map((root,i)=>{const cs=cells.filter(k=>k.p===root);const n=cs.reduce((a,k)=>a+k.n,0);
  const minx=Math.min(...cs.map(k=>X0+k.c*S)),maxx=Math.max(...cs.map(k=>X0+k.c*S+S)),miny=Math.min(...cs.map(k=>Y0+k.r*S)),maxy=Math.max(...cs.map(k=>Y0+k.r*S+S));
  return{i,cells:cs,d:cs.map(k=>k.d).join(''),m:n,mx:cs.reduce((a,k)=>a+k.cx*k.n,0)/n,my:cs.reduce((a,k)=>a+k.cy*k.n,0)/n,cx:(minx+maxx)/2,cy:(miny+maxy)/2,w:maxx-minx,h:maxy-miny}});
 pieces.forEach(p=>p.nb=new Set());
 const idx=new Map();pieces.forEach(p=>p.cells.forEach(k=>idx.set(k,p)));
 cells.forEach(k=>{if(!k.p)return;const p=idx.get(k);[[k.r+1,k.c],[k.r,k.c+1]].forEach(([r,c])=>{const q=at(r,c);if(q&&q.p){const o=idx.get(q);if(o!==p){p.nb.add(o.i);o.nb.add(p.i)}}})});
 const top=pieces.find(p=>p.cells.some(k=>k.r===0&&k.c===2));
 // keep only pieces connected to the top one
 const seen=new Set([top.i]),order=[top.i];for(let h=0;h<order.length;h++)for(const j of pieces[order[h]].nb)if(!seen.has(j)){seen.add(j);order.push(j)}
 return{T,pieces,top:top.i,order}}
function mount(view,meta){
 view.innerHTML=`<style>
 .jig .stage{height:auto;background:linear-gradient(#cfe8f5,#eef6fa 66%,#9a6a3c 66%)!important}
 .jig svg{display:block;width:100%;max-height:78vh;touch-action:none;user-select:none}
 .jig .jp{cursor:grab}.jig .jp.drag{cursor:grabbing}
 .jig .tray .jp{filter:drop-shadow(0 1.5px 1.5px rgba(0,0,0,.55))}
 .jig .hl{animation:jpul .5s ease-in-out infinite alternate}@keyframes jpul{to{opacity:.35}}
 </style>
 <div class="pv jig"><h1>${PV.esc(meta.t)}</h1><p class="goal">На куката виси само горното парче. Окачи всички останали под него — парче се задържа само ако е точно на мястото си, правилно завъртяно и до вече окачено парче. Иначе пада.</p>
 <div class="stat">Окачени <b id="cnt">1</b> от <b id="tot">0</b><span>Време <b id="tm">0:00</b></span></div>
 <div class="stage" id="stg"><svg id="sv" viewBox="0 0 400 800" aria-label="Висящ пъзел — октопод"></svg></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="bar"><button class="btn" id="ol" aria-pressed="false">Контур</button></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm pri" id="sn">Следващо парче ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="nw">↺ Разбъркай</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Хвани парче от масата долу и го занеси на мястото му в октопода. Пусни го — ако пасва, закача се.</li>
 <li>Докосни парче на масата (без да го местиш), за да го завъртиш на 90°.</li>
 <li>Пъзелът виси от една точка, затова се накланя и люлее, когато окачиш парче отстрани — точно като истинския. Целта се мести с него.</li>
 <li>„Контур“ показва бледо очертанието. „Подсказка“ показва кое парче може да се окачи сега и къде. „Решение“ окачва парчетата едно по едно.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg'),sv=$('#sv');
 const msg=(t,c)=>{msgEl.textContent=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const P=build(),N=P.pieces.length;$('#tot').textContent=N;
 sv.innerHTML=`<defs>${art(P.T)}<clipPath id="jsil"><path d="${HEAD}"/>${P.T.map(t=>`<path d="${t.d}"/>`).join('')}</clipPath>
 <g id="octc" clip-path="url(#jsil)"><use href="#oct"/></g>
 ${P.pieces.map(p=>`<clipPath id="jc${p.i}"><path d="${p.d}"/></clipPath>`).join('')}</defs>
 <rect x="0" y="${TRAY-12}" width="400" height="${800-TRAY+12}" fill="#9a6a3c"/><rect x="0" y="${TRAY-12}" width="400" height="8" fill="#b9854f"/>
 <rect x="60" y="2" width="280" height="14" rx="3" fill="#7b5230" stroke="#4e321a"/>
 <path d="M200 16v6a7 7 0 1 1-7 7" fill="none" stroke="#5b6670" stroke-width="4" stroke-linecap="round"/>
 <g id="asm"><path id="ghost" d="${HEAD}${P.T.map(t=>t.d).join('')}" fill="rgba(255,255,255,.18)" stroke="rgba(60,30,70,.45)" stroke-width="1.5" stroke-dasharray="5 4" opacity="0"/>
 <g fill="none" stroke="#8b949b" stroke-width="3"><ellipse cx="200" cy="37" rx="4" ry="6"/><ellipse cx="200" cy="47" rx="4" ry="6"/></g><g id="placed"></g><path id="tgt" fill="none" stroke="#ffd24a" stroke-width="3" opacity="0"/></g>
 <g class="tray" id="tray"></g><g id="fly"></g>`;
 const pieceSvg=p=>`<g transform="translate(${-p.cx} ${-p.cy})"><g clip-path="url(#jc${p.i})"><use href="#octc"/></g><path d="${p.d}" fill="none" stroke="rgba(40,10,45,.35)" stroke-width="1" clip-path="url(#jsil)"/></g>`;
 // state
 let st,th=0,om=0,raf=0,drag=null,solMode=false,finished=false,tm=PV.timer($('#tm'));
 const slots=[];{const per=8,sw=400/per,sh=60;for(let k=0;k<N;k++)slots.push([sw*(k%per)+sw/2,TRAY+20+sh*Math.floor(k/per)+sh/2-12])}
 function fresh(){const ids=PV.shuffle(P.pieces.map(p=>p.i).filter(i=>i!==P.top));st={placed:new Set([P.top]),k:{},slot:{}};
  ids.forEach((i,j)=>{st.k[i]=Math.floor(Math.random()*4);st.slot[i]=j});th=0;om=0;finished=false;tm.reset();render();msg('Хвани парче от масата и го окачи. Докосни го, за да го завъртиш.')}
 const trayScale=p=>Math.min(.5,46/Math.max(p.w,p.h));
 function render(){
  $('#placed').innerHTML=[...st.placed].map(i=>{const p=P.pieces[i];return`<g transform="translate(${p.cx} ${p.cy})">${pieceSvg(p)}</g>`}).join('');
  $('#tray').innerHTML=P.pieces.filter(p=>!st.placed.has(p.i)&&!(drag&&drag.i===p.i)).map(p=>{const s=st.slot[p.i],sl=slots[s];return`<g class="jp" data-i="${p.i}" transform="translate(${sl[0]} ${sl[1]}) rotate(${st.k[p.i]*90}) scale(${trayScale(p)})"><rect x="${-p.w/2-6}" y="${-p.h/2-6}" width="${p.w+12}" height="${p.h+12}" fill="transparent"/>${pieceSvg(p)}</g>`}).join('');
  $('#cnt').textContent=st.placed.size;setAsm()}
 function setAsm(){$('#asm').setAttribute('transform',`rotate(${(th*180/Math.PI).toFixed(3)} ${HX} ${HY})`)}
 // pendulum
 function massProps(){let M=0,X=0,Y=0,I=0;for(const i of st.placed){const p=P.pieces[i],x=p.mx-HX,y=p.my-HY;M+=p.m;X+=p.m*x;Y+=p.m*y;I+=p.m*(x*x+y*y+(p.w*p.w+p.h*p.h)/12)}return{M,X:X/M,Y:Y/M,I}}
 let mp=null,lastT=0;
 function swing(){mp=massProps();if(!raf){lastT=performance.now();raf=requestAnimationFrame(tick)}}
 function tick(now){raf=0;if(!document.body.contains(sv))return;const dt=Math.min(.04,(now-lastT)/1000);lastT=now;const n=8;
  for(let k=0;k<n;k++){const h=dt/n,wx=mp.X*Math.cos(th)-mp.Y*Math.sin(th);om+=(GR*mp.M*wx/mp.I-1.1*om)*h;th+=om*h}
  setAsm();const eq=Math.atan2(mp.X,mp.Y);if(Math.abs(om)>1e-4||Math.abs(th-eq)>1e-4)raf=requestAnimationFrame(tick);else th=eq}
 // coordinates
 const toSvg=e=>{const pt=sv.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;return pt.matrixTransform(sv.getScreenCTM().inverse())};
 const toLocal=(x,y)=>{const c=Math.cos(-th),s=Math.sin(-th),dx=x-HX,dy=y-HY;return[HX+dx*c-dy*s,HY+dx*s+dy*c]};
 const toWorld=(x,y)=>{const c=Math.cos(th),s=Math.sin(th),dx=x-HX,dy=y-HY;return[HX+dx*c-dy*s,HY+dx*s+dy*c]};
 const LIFT=34;
 sv.addEventListener('pointerdown',e=>{if(finished||solMode)return;const g=e.target.closest('.jp');if(!g)return;e.preventDefault();sv.setPointerCapture(e.pointerId);const i=+g.dataset.i,p0=toSvg(e);drag={i,x0:p0.x,y0:p0.y,moved:false,el:g}});
 sv.addEventListener('pointermove',e=>{if(!drag)return;const p=toSvg(e);if(!drag.moved&&Math.hypot(p.x-drag.x0,p.y-drag.y0)<6)return;
  if(!drag.moved){drag.moved=true;render();$('#fly').innerHTML=`<g class="jp drag" style="filter:drop-shadow(0 6px 5px rgba(0,0,0,.45))">${pieceSvg(P.pieces[drag.i])}</g>`}
  drag.x=p.x;drag.y=p.y-LIFT;$('#fly').firstChild.setAttribute('transform',`translate(${drag.x} ${drag.y}) rotate(${st.k[drag.i]*90})`)});
 const up=e=>{if(!drag)return;const d=drag;drag=null;$('#fly').innerHTML='';
  if(!d.moved){st.k[d.i]=(st.k[d.i]+1)%4;render();return}
  if(e.type==='pointercancel'){render();return}
  drop(d.i,d.x,d.y)};
 sv.addEventListener('pointerup',up);sv.addEventListener('pointercancel',up);
 function drop(i,x,y){const p=P.pieces[i],[lx,ly]=toLocal(x,y),dist=Math.hypot(lx-p.cx,ly-p.cy),near=dist<18,rot=st.k[i]%4===0,nb=[...p.nb].some(j=>st.placed.has(j));
  if(near&&rot&&nb){place(i);return}
  render();
  if(y<TRAY-20){fall(i,x,y);msg(near&&!rot?'Мястото е вярно, но парчето е завъртяно грешно — докосни го на масата, за да го завъртиш.':near&&!nb?'Няма за какво да се закачи — първо окачи парче до него.':'Не пасна там — падна.','bad')}}
 function fall(i,x,y){const p=P.pieces[i];let vy=0,yy=y,rot=st.k[i]*90,vr=(Math.random()-.5)*300,t0=performance.now(),lt=t0;const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=pieceSvg(p);$('#fly').appendChild(g);
  (function f(now){const dt=Math.min(.04,(now-lt)/1000);lt=now;vy+=1400*dt;yy+=vy*dt;rot+=vr*dt;g.setAttribute('transform',`translate(${x} ${yy}) rotate(${rot})`);g.setAttribute('opacity',Math.max(0,1-(yy-y)/500));if(yy<y+520&&document.body.contains(g))requestAnimationFrame(f);else g.remove()})(t0)}
 function place(i){st.placed.add(i);st.k[i]=0;const I0=mp?mp.I:massProps().I;render();const m1=massProps();om*=I0/m1.I;swing();
  if(st.placed.size===N&&!finished){finished=true;const t=tm.stop();if(solMode){msg('Октоподът е готов.','ok');return}PV.markDone(meta.id);msg('Октоподът е цял!','ok');setTimeout(()=>PV.win(`Октоподът виси цял за ${PV.fmt(t)}.`,()=>fresh()),700)}
  else if(!solMode)msg(`Закачи се! ${st.placed.size} от ${N}.`,'ok')}
 function nextPiece(){for(const i of P.order)if(!st.placed.has(i)&&[...P.pieces[i].nb].some(j=>st.placed.has(j)))return i;return-1}
 function flash(i){const p=P.pieces[i],t=$('#tgt');t.setAttribute('d',p.d);t.setAttribute('opacity',1);t.classList.add('hl');const g=$(`#tray .jp[data-i="${i}"]`);if(g)g.classList.add('hl');setTimeout(()=>{t.setAttribute('opacity',0);t.classList.remove('hl');const g2=$(`#tray .jp[data-i="${i}"]`);if(g2)g2.classList.remove('hl')},3000)}
 $('#hn').onclick=()=>{if(finished)return;const i=nextPiece();if(i<0)return;flash(i);msg(st.k[i]%4?'Подсказка: мигащото парче отива в жълтия контур — но първо го завърти.':'Подсказка: мигащото парче отива в жълтия контур.','ok')};
 // animated placement for the solution
 function autoPlace(i,cb){const p=P.pieces[i],sl=slots[st.slot[i]],[tx,ty]=toWorld(p.cx,p.cy),r0=st.k[i]*90,r1=r0%360>180?360:0,s0=trayScale(p);let t0=performance.now();
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML=pieceSvg(p);drag={i,moved:true,auto:1};render();$('#fly').appendChild(g);
  (function f(now){const u=Math.min(1,(now-t0)/450),e=u*u*(3-2*u);g.setAttribute('transform',`translate(${sl[0]+(tx-sl[0])*e} ${sl[1]+(ty-sl[1])*e}) rotate(${r0+(r1-r0)*e+th*180/Math.PI*e}) scale(${s0+(1-s0)*e})`);
   if(u<1)requestAnimationFrame(f);else{g.remove();drag=null;place(i);cb&&cb()}})(t0)}
 let busy=false;
 function solShow(){$('#sbl').textContent=`Окачени ${st.placed.size} от ${N}`;$('#sn').disabled=$('#sa').disabled=st.placed.size===N}
 $('#so').onclick=()=>{if(finished)return;solMode=true;$('#sb').classList.add('on');$('#mb').hidden=true;msg('Натискай „Следващо парче“ — окачвам ги в реда, в който се закачат.');solShow()};
 $('#sn').onclick=()=>{if(busy)return;const i=nextPiece();if(i<0)return;busy=true;autoPlace(i,()=>{busy=false;solShow()})};
 $('#sa').onclick=()=>{if(busy)return;busy=true;(function go(){const i=nextPiece();if(i<0||!solMode){busy=false;solShow();return}autoPlace(i,()=>{solShow();setTimeout(go,60)})})()};
 $('#sx').onclick=()=>{solMode=false;$('#sb').classList.remove('on');$('#mb').hidden=false;msg(finished?'Готово.':'Продължаваш ти.')};
 $('#nw').onclick=()=>{fresh()};
 $('#ol').onclick=()=>{const on=$('#ol').getAttribute('aria-pressed')!=='true';$('#ol').setAttribute('aria-pressed',on);$('#ghost').setAttribute('opacity',on?1:0)};
 fresh();mp=massProps();
 view.__jig={P,st:()=>st,th:()=>th};
}
window.PVREG('octopus',mount);
}
