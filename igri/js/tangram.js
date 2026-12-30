{
const PV=window.PV;
// the classic seven pieces (small triangle = area 1, the whole set = area 16)
const PC={L:{p:[[0,0],[4,0],[2,2]],r:2.12},M:{p:[[0,0],[2,0],[0,2]],r:1.5},S:{p:[[0,0],[2,0],[1,1]],r:1.06},Q:{p:[[1,0],[2,1],[1,2],[0,1]],r:1.01},P:{p:[[0,0],[2,0],[3,1],[1,1]],r:1.59}};
const SET=['L','L','M','S','S','Q','P'];
const NM=['Голям триъгълник','Голям триъгълник','Среден триъгълник','Малък триъгълник','Малък триъгълник','Квадрат','Успоредник'];
const PAL=['#e4572e','#f3a712','#29a19c','#4f6db8','#c04abc','#76b041','#f28fad','#2f8f5b','#b5651d'];
// the 9-piece wooden tangram: an 8×8 frame, drawn at half size so it sits on the table like the classic set (y up)
const WD=[['w1','Голям триъгълник',[[0,0],[4,0],[0,4]]],['w2','Малък триъгълник',[[4,0],[6,2],[2,2]]],['w3','Голям триъгълник',[[4,0],[8,0],[8,4]]],['w4','Успоредник',[[0,4],[2,2],[2,6],[0,8]]],['w5','Голям триъгълник',[[2,2],[6,2],[2,6]]],['w6','Квадрат',[[6,2],[8,4],[6,6],[4,4]]],['w7','Малък триъгълник',[[8,4],[8,8],[6,6]]],['w8','Тъп триъгълник',[[0,8],[2,6],[8,8]]],['w9','Тъп триъгълник',[[2,6],[4,4],[8,8]]]].map(([t,n,p])=>[t,n,p.map(v=>[v[0]/2,(8-v[1])/2])]);
WD.forEach(([t,,p])=>PC[t]={p});
const SETS={c:{set:SET,nm:NM,txt:'2 големи триъгълника, среден, 2 малки, квадрат и успоредник'},w:{set:WD.map(w=>w[0]),nm:WD.map(w=>w[1]),txt:'3 големи и 2 малки правоъгълни триъгълника, 2 дълги тъпоъгълни триъгълника, квадрат и успоредник'}};
// figures in lattice units (y up); rot = turn of the frame on the table in 45° steps; sol = one checked solution
const FIG=[
 {id:'square',n:'Квадрат',show:true,rot:0,poly:[[0,0],[4,0],[4,4],[0,4]],sol:[["L",[[0,0],[4,0],[2,2]]],["L",[[0,4],[0,0],[2,2]]],["M",[[4,4],[2,4],[4,2]]],["Q",[[3,1],[4,2],[3,3],[2,2]]],["P",[[3,3],[1,3],[0,4],[2,4]]],["S",[[4,0],[4,2],[3,1]]],["S",[[3,3],[1,3],[2,2]]]]},
 {id:'triangle',n:'Триъгълник',rot:0,poly:[[0,0],[8,0],[4,4]],sol:[["L",[[0,0],[4,0],[2,2]]],["L",[[4,0],[4,4],[2,2]]],["M",[[4,0],[6,0],[4,2]]],["Q",[[6,0],[7,1],[6,2],[5,1]]],["P",[[5,1],[5,3],[4,4],[4,2]]],["S",[[6,0],[8,0],[7,1]]],["S",[[5,3],[5,1],[6,2]]]]},
 {id:'rhomb',n:'Ромб',rot:1,poly:[[0,0],[4,0],[4,4],[0,4]],sol:null},
 {id:'rect',n:'Правоъгълник',rot:1,poly:[[0,0],[4,4],[2,6],[-2,2]],sol:[["L",[[0,0],[0,4],[-2,2]]],["L",[[0,4],[0,0],[2,2]]],["M",[[2,4],[0,4],[2,2]]],["Q",[[3,3],[4,4],[3,5],[2,4]]],["P",[[0,4],[2,4],[3,5],[1,5]]],["S",[[2,4],[2,2],[3,3]]],["S",[[1,5],[3,5],[2,6]]]]},
 {id:'para',n:'Успоредник',rot:0,poly:[[0,0],[4,0],[8,4],[4,4]],sol:[["L",[[0,0],[4,0],[2,2]]],["L",[[4,0],[4,4],[2,2]]],["M",[[4,4],[4,2],[6,4]]],["Q",[[5,1],[6,2],[5,3],[4,2]]],["P",[[5,3],[7,3],[8,4],[6,4]]],["S",[[4,2],[4,0],[5,1]]],["S",[[7,3],[5,3],[6,2]]]]},
 {id:'trap',n:'Трапец',rot:0,poly:[[0,0],[6,0],[6,4],[4,4]],sol:[["L",[[0,0],[4,0],[2,2]]],["L",[[6,0],[6,4],[4,2]]],["M",[[4,0],[6,0],[4,2]]],["Q",[[3,1],[4,2],[3,3],[2,2]]],["P",[[3,3],[5,3],[6,4],[4,4]]],["S",[[4,0],[4,2],[3,1]]],["S",[[5,3],[3,3],[4,2]]]]},
 {id:'wood',n:'Дървен · 9 части',set:'w',g:.5,rot:0,poly:[[0,0],[4,0],[4,4],[0,4]],sol:WD.map(([t,,p])=>[t,p])},
 {id:'hex',n:'Шестоъгълник',rot:0,poly:[[2,0],[4,0],[6,2],[4,4],[2,4],[0,2]],sol:[["L",[[2,0],[2,4],[0,2]]],["L",[[2,4],[2,0],[4,2]]],["M",[[4,0],[4,2],[2,0]]],["Q",[[5,1],[6,2],[5,3],[4,2]]],["P",[[5,3],[3,3],[2,4],[4,4]]],["S",[[4,2],[4,0],[5,1]]],["S",[[5,3],[3,3],[4,2]]]]}
];
FIG[2].sol=FIG[0].sol;
const START={'tg-square':'square','tg-tri':'triangle','tg-rhomb':'rhomb','tg-more':'rect','tg-wood':'wood'};
const TEAM={g:{n:'Зелени',a:'#7fd24b',b:'#4f9e2a',fr:'#5cb532',deep:'#3f7f22',ink:'#1d3d10'},r:{n:'Червени',a:'#e2453c',b:'#a9221d',fr:'#c8302a',deep:'#8b1a16',ink:'#3d0907'},w:{n:'Дърво',a:'#e6bd85',b:'#b8834a',fr:'#7a4f26',deep:'#4e3216',ink:'#2a1a0a'}};
const rot=(v,k)=>{const a=k*Math.PI/4,c=Math.cos(a),s=Math.sin(a);return[v[0]*c-v[1]*s,v[0]*s+v[1]*c]};
function cen(p){let A=0,x=0,y=0;for(let i=0;i<p.length;i++){const[a,b]=p[i],[c,d]=p[(i+1)%p.length],q=a*d-c*b;A+=q;x+=(a+c)*q;y+=(b+d)*q}A/=2;return[x/(6*A),y/(6*A)]}
const LOC={};for(const t in PC){const c=cen(PC[t].p);LOC[t]=PC[t].p.map(v=>[v[0]-c[0],v[1]-c[1]])}
const kOf=pc=>((pc.ka%8)+8)%8;
function wpoly(t,x,y,k,f){return LOC[t].map(v=>{const w=rot([f?-v[0]:v[0],v[1]],k);return[w[0]+x,w[1]+y]})}
const near=(a,b,e)=>Math.abs(a[0]-b[0])<e&&Math.abs(a[1]-b[1])<e;
const same=(A,B,e)=>A.length===B.length&&A.every(a=>B.some(b=>near(a,b,e)));
function depth(A,B){let m=Infinity;for(const P of[A,B])for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];let nx=a[1]-b[1],ny=b[0]-a[0];const l=Math.hypot(nx,ny);nx/=l;ny/=l;let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const v of A){const d=nx*v[0]+ny*v[1];a0=Math.min(a0,d);a1=Math.max(a1,d)}for(const v of B){const d=nx*v[0]+ny*v[1];b0=Math.min(b0,d);b1=Math.max(b1,d)}m=Math.min(m,Math.min(a1,b1)-Math.max(a0,b0))}return m}
function area(p){let A=0;for(let i=0;i<p.length;i++){const[a,b]=p[i],[c,d]=p[(i+1)%p.length];A+=a*d-c*b}return A/2}
function offset(P,d){const s=Math.sign(area(P)),n=P.length,L=[];for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];let nx=(b[1]-a[1])*s,ny=-(b[0]-a[0])*s;const l=Math.hypot(nx,ny);nx/=l;ny/=l;L.push([a[0]+nx*d,a[1]+ny*d,b[0]-a[0],b[1]-a[1]])}
 const out=[];L.forEach((l,i)=>{const m=L[(i+n-1)%n],det=m[2]*l[3]-m[3]*l[2],t=((l[0]-m[0])*l[3]-(l[1]-m[1])*l[2])/det,q=[m[0]+m[2]*t,m[1]+m[3]*t],v=P[i];
  if(d>0&&Math.hypot(q[0]-v[0],q[1]-v[1])>d*1.5)out.push([m[0]+m[2],m[1]+m[3]],[l[0],l[1]]);else out.push(q)});return out}
const pts=p=>p.map(v=>v[0].toFixed(3)+','+v[1].toFixed(3)).join(' ');

function mount(view,meta){
 let fi=Math.max(0,FIG.findIndex(f=>f.id===START[meta.id]));
 let team=PV.store.get('tgTeam','g');if(!TEAM[team])team='g';
 let colorful=PV.store.get('tgCol',false);
 view.innerHTML=`<style>
 .tgm .tbl{position:relative;width:100%;border-radius:16px;overflow:hidden;border:1px solid var(--line);touch-action:none;user-select:none;-webkit-user-select:none}
 .tgm svg{display:block;width:100%;height:auto}
 .tgm .pc{cursor:grab}.tgm .pc.drag{cursor:grabbing}
 .tgm .opts{display:flex;gap:14px;flex-wrap:wrap;align-items:center;font-size:14px;color:var(--mut);margin:6px 0}.tgm .opts label{display:flex;gap:6px;align-items:center}
 .tgm .ctl .btn{min-width:64px}
 </style>
 <div class="pv tgm"><h1>${PV.esc(meta.t)}</h1><p class="goal" id="gl"></p>
 <div class="bar seg" id="fg">${FIG.map((f,i)=>`<button class="btn sm" data-f="${i}" aria-pressed="false">${f.n}</button>`).join('')}</div>
 <div class="opts"><span>Цвят:</span><span class="seg" id="tmb">${Object.keys(TEAM).map(k=>`<button class="btn sm" data-t="${k}" aria-pressed="false">${TEAM[k].n}</button>`).join(' ')}</span><label><input type="checkbox" id="cf"> Цветни части (по-лесно)</label></div>
 <div class="stat">В рамката <b id="cnt">0</b> от <span id="tot">7</span><span>Време <b id="tm">0:00</b></span><span>Подсказки <b id="hc">0</b></span></div>
 <div class="tbl" id="tb"><svg id="sv" xmlns="http://www.w3.org/2000/svg" role="application" aria-label="Маса с рамка и части"></svg></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="bar ctl" id="cb"><button class="btn" id="rl" aria-label="Завърти наляво с 45 градуса">↶ 45°</button><button class="btn" id="rr" aria-label="Завърти надясно с 45 градуса">↷ 45°</button><button class="btn" id="fl">⇋ Обърни</button></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следваща част ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="nw">↺ Разпилей пак</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Частите лежат на масата (<span id="hp"></span>). Подреди ги в рамката така, че да я запълнят цялата, без да се застъпват.</li>
 <li>Влачи част с пръст или мишка. Близо до ръб или ъгъл тя сама „щраква“ на място.</li>
 <li>Докосни вече избрана част, за да я завъртиш с 45°. Бутоните ↶ ↷ въртят, „Обърни“ я обръща с другата страна нагоре — нужно е най-често за успоредника.</li>
 <li>Части, които се застъпват, светят в червено. Клавиатура: стрелки — местене, R — завъртане, F — обръщане, Tab — следваща част.</li>
 <li>„Подсказка“ слага една част на точното ѝ място. „Решение“ показва подредбата част по част.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),sv=$('#sv'),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.innerHTML=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 const NS='http://www.w3.org/2000/svg',mk=(n,a,p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
 let F,S=SETS.c,FW,W,H,FT,P=[],T=[],sel=-1,done=false,hints=0,solMode=false,solK=0,snap=null,drag=null,raf=0,order=[];
 const toW=a=>{const v=rot([a[0]-FT.c[0],-(a[1]-FT.c[1])],FT.k);return[v[0]+FT.C[0],v[1]+FT.C[1]]};
 const fromW=w=>{const v=rot([w[0]-FT.C[0],w[1]-FT.C[1]],-FT.k);return[v[0]+FT.c[0],-v[1]+FT.c[1]]};
 const poly=pc=>wpoly(pc.t,pc.x,pc.y,kOf(pc),pc.f);
 function layout(){
  F=FIG[fi];S=SETS[F.set||'c'];FT={c:cen(F.poly),k:F.rot,C:[0,0]};
  let fw=F.poly.map(toW);const xs=fw.map(v=>v[0]),ys=fw.map(v=>v[1]),bw=Math.max(...xs)-Math.min(...xs),bh=Math.max(...ys)-Math.min(...ys);
  W=Math.max(9,bw+2.4);FT.C=[W/2-(Math.min(...xs)+bw/2),1.0-Math.min(...ys)];FW=F.poly.map(toW);
  // targets of the checked solution, in table units
  const used={};T=F.sol.map(([t,pp])=>{const wp=pp.map(toW),c=cen(wp);let k=0,f=0;
   outer:for(f=0;f<2;f++)for(k=0;k<8;k++)if(same(wpoly(t,c[0],c[1],k,f),wp,1e-6))break outer;
   const idx=S.set.findIndex((s,i)=>s===t&&!used[i]);used[idx]=1;return{t,i:idx,x:c[0],y:c[1],k,f:!!f,wp}});
  // scatter the pieces on the free part of the table (real shapes, a finger's gap between them)
  const keep=offset(FW,.62),ys2=FW.map(v=>v[1]);
  for(let hh=Math.max(...ys2)+.9+Math.max(4.2,58/W);;hh+=.5){H=hh;const got=[];let ok=true;
   for(let i=0;i<S.set.length&&ok;i++){let tries=0,c=null;
    while(tries++<900){const ka=Math.floor(Math.random()*8),f=Math.random()<.5,x=.3+Math.random()*(W-.6),y=.3+Math.random()*(H-.6),pp=wpoly(S.set[i],x,y,((ka%8)+8)%8,f);
     if(pp.some(v=>v[0]<.2||v[0]>W-.2||v[1]<.2||v[1]>H-.2))continue;
     if(depth(pp,keep)>-.12)continue;if(got.some(g=>depth(pp,g.pp)>-.3))continue;c={x,y,ka,f,pp};break}
    if(c)got.push(c);else ok=false}
   if(ok){P=S.set.map((t,i)=>{const g=got[i];return{t,i,x:g.x,y:g.y,ka:g.ka,f:g.f,hx:g.x,hy:g.y,hka:g.ka,hf:g.f,d:{x:g.x,y:g.y,a:g.ka*45,s:g.f?-1:1},bad:false}});break}}
  order=P.map((p,i)=>i);
 }
 function build(){
  const tc=TEAM[team];sv.setAttribute('viewBox',`0 0 ${W} ${H}`);sv.innerHTML='';
  const defs=mk('defs',{},sv);
  const wg=mk('linearGradient',{id:'tgw',x1:0,y1:0,x2:0,y2:1},defs);mk('stop',{offset:0,'stop-color':'#d8b98a'},wg);mk('stop',{offset:1,'stop-color':'#b8915e'},wg);
  const pg=mk('linearGradient',{id:'tgp',x1:0,y1:0,x2:1,y2:1},defs);mk('stop',{offset:0,'stop-color':tc.a},pg);mk('stop',{offset:1,'stop-color':tc.b},pg);
  mk('rect',{x:0,y:0,width:W,height:H,fill:'url(#tgw)'},sv);
  for(let y=1.3;y<H;y+=1.3)mk('line',{x1:0,y1:y,x2:W,y2:y,stroke:'#8d6b42','stroke-width':.035,opacity:.55},sv);
  for(let i=0;i<14;i++){const y=Math.random()*H,x=Math.random()*W;mk('path',{d:`M${x} ${y}q${.6+Math.random()} ${-.08+Math.random()*.16} ${1.4+Math.random()*1.6} 0`,stroke:'#9c7a4e','stroke-width':.025,fill:'none',opacity:.5},sv)}
  // the frame: raised border around a recessed tray in the team colour, white edging like on the show
  const out=offset(FW,.5);mk('polygon',{points:pts(offset(FW,.62)),fill:'rgba(40,24,8,.35)',transform:'translate(.12 .16)'},sv);
  mk('polygon',{points:pts(out),fill:tc.fr,stroke:'#f6f1e6','stroke-width':.07,'stroke-linejoin':'miter'},sv);
  mk('polygon',{points:pts(FW),fill:tc.deep,stroke:'#f6f1e6','stroke-width':.07,'stroke-linejoin':'miter'},sv);
  mk('polygon',{points:pts(offset(FW,-.08)),fill:'none',stroke:'rgba(0,0,0,.35)','stroke-width':.14},sv);
  const shL=mk('g',{},sv),pcL=mk('g',{id:'pcs'},sv);
  P.forEach((p,i)=>{const lp=pts(LOC[p.t]);
   p.sh=mk('polygon',{points:lp,fill:'rgba(30,18,6,.32)'},shL);
   p.g=mk('g',{class:'pc','data-i':i},pcL);
   p.ol=mk('polygon',{points:lp,fill:'none',stroke:'none','stroke-width':.28,'stroke-linejoin':'round'},p.g);
   p.body=mk('polygon',{points:lp,fill:colorful?PAL[i]:'url(#tgp)',stroke:'#f6f1e6','stroke-width':.1,'stroke-linejoin':'round'},p.g);
   mk('polygon',{points:pts(offset(LOC[p.t].map(v=>[v[0],v[1]]),-.16)),fill:'none',stroke:'rgba(255,255,255,.22)','stroke-width':.05},p.g)});
  order.forEach(i=>pcL.appendChild(P[i].g));
  render();
 }
 function render(){P.forEach((p,i)=>{const d=p.d,lift=drag&&drag.i===i,o=lift?.32:.1;
  p.g.setAttribute('transform',`translate(${d.x.toFixed(3)} ${d.y.toFixed(3)}) rotate(${d.a.toFixed(2)}) scale(${(d.s*(lift?1.04:1)).toFixed(3)} ${lift?1.04:1})`);
  p.sh.setAttribute('transform',`translate(${(d.x+o).toFixed(3)} ${(d.y+o*1.3).toFixed(3)}) rotate(${d.a.toFixed(2)}) scale(${d.s.toFixed(3)} 1)`);
  p.ol.setAttribute('stroke',p.bad?'#ff5a4e':i===sel?'#ffd24a':'none')})}
 function tick(){let moving=false;P.forEach((p,i)=>{const d=p.d,tg={x:p.x,y:p.y,a:p.ka*45,s:p.f?-1:1};
   if(drag&&drag.i===i){d.x=tg.x;d.y=tg.y}
   for(const k of['x','y','a','s']){const df=tg[k]-d[k];if(Math.abs(df)>(k==='a'?.3:.004)){d[k]+=df*.28;moving=true}else d[k]=tg[k]}});
  render();raf=moving&&sv.isConnected?requestAnimationFrame(tick):0}
 const kick=()=>{if(!raf)raf=requestAnimationFrame(tick)};
 function toT(e){const pt=sv.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const q=pt.matrixTransform(sv.getScreenCTM().inverse());return[q.x,q.y]}
 function clampIn(p){const vs=poly(p),xs=vs.map(v=>v[0]),ys=vs.map(v=>v[1]);let dx=0,dy=0;const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys);
  if(a<.05)dx=.05-a;else if(b>W-.05)dx=W-.05-b;if(c<.05)dy=.05-c;else if(d>H-.05)dy=H-.05-d;p.x+=dx;p.y+=dy}
 // snap: bring one vertex onto a lattice point of the frame or onto a vertex of another piece
 function snapPiece(i){const p=P[i],vs=poly(p);let best=null,bd=.42;
  const cand=[];P.forEach((q,j)=>{if(j!==i)poly(q).forEach(v=>cand.push(v))});
  const gs=F.g||1;for(const v of vs){const a=fromW(v),g=toW([Math.round(a[0]/gs)*gs,Math.round(a[1]/gs)*gs]);
   const dd=Math.hypot(g[0]-v[0],g[1]-v[1]);if(dd<bd){bd=dd;best=[g[0]-v[0],g[1]-v[1]]}
   for(const c of cand){const e=Math.hypot(c[0]-v[0],c[1]-v[1]);if(e<bd-.02){bd=e;best=[c[0]-v[0],c[1]-v[1]]}}}
  if(best){p.x+=best[0];p.y+=best[1]}}
 function inFrame(p){const s=Math.sign(area(FW));return poly(p).every(v=>FW.every((a,k)=>{const b=FW[(k+1)%FW.length],cr=((b[0]-a[0])*(v[1]-a[1])-(b[1]-a[1])*(v[0]-a[0]))*s/Math.hypot(b[0]-a[0],b[1]-a[1]);return cr>=-.04}))}
 function evalState(){const ps=P.map(poly);P.forEach(p=>p.bad=false);
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)if(depth(ps[i],ps[j])>.04){P[i].bad=P[j].bad=true}
  const n=P.filter(inFrame).length;$('#cnt').textContent=n;return n===P.length&&!P.some(p=>p.bad)}
 function after(i){if(i>=0){snapPiece(i);clampIn(P[i])}const win=evalState();kick();
  if(win&&!done&&!solMode){done=true;const t=tm.stop();PV.markDone(meta.id);sel=-1;msg(`Рамката е запълнена — ${F.set==='w'?'квадрат':F.n.toLowerCase()} от ${P.length} части!`,'ok');
   setTimeout(()=>{if(sv.isConnected)PV.win(`${F.set==='w'?'Дървеният танграм':F.n} за ${PV.fmt(t)}${hints?`, подсказки: ${hints}`:''}.`,load)},500)}}
 function front(i){order=order.filter(j=>j!==i);order.push(i);$('#pcs').appendChild(P[i].g)}
 function select(i){sel=i;if(i>=0){front(i);const p=P[i];msg(`${S.nm[i]}${p.t==='P'||p.t==='w4'?' — ако наклонът не пасва, натисни „Обърни“':''}. Докосни го пак, за да го завъртиш.`)}btns();render()}
 function btns(){const off=sel<0||solMode||done;['#rl','#rr','#fl'].forEach(s=>$(s).disabled=off)}
 function turn(d){if(sel<0||solMode||done)return;P[sel].ka+=d;after(sel)}
 function flip(){if(sel<0||solMode||done)return;P[sel].f=!P[sel].f;after(sel)}
 sv.addEventListener('pointerdown',e=>{if(solMode||done)return;const g=e.target.closest('.pc');
  if(!g){if(sel>=0){sel=-1;btns();render();msg('')}return}
  const i=+g.dataset.i,p=P[i],w=toT(e);e.preventDefault();sv.setPointerCapture(e.pointerId);
  drag={i,id:e.pointerId,w0:w,x0:p.x,y0:p.y,was:sel===i,moved:false};g.classList.add('drag');select(i);kick()});
 sv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const w=toT(e),p=P[drag.i];
  if(!drag.moved&&Math.hypot(w[0]-drag.w0[0],w[1]-drag.w0[1])<.15)return;drag.moved=true;
  p.x=drag.x0+w[0]-drag.w0[0];p.y=drag.y0+w[1]-drag.w0[1];clampIn(p);p.d.x=p.x;p.d.y=p.y;render()});
 const up=e=>{if(!drag||e.pointerId!==drag.id)return;const{i,moved,was}=drag;P[i].g.classList.remove('drag');drag=null;
  if(!moved&&was){P[i].ka+=1}after(i)};
 sv.addEventListener('pointerup',up);sv.addEventListener('pointercancel',up);
 sv.tabIndex=0;sv.addEventListener('keydown',e=>{if(solMode||done)return;const k=e.key;
  if(k==='Tab'){e.preventDefault();select(((sel<0?-1:sel)+(e.shiftKey?P.length-1:1))%P.length);return}
  if(sel<0)return;const p=P[sel],st=e.shiftKey?.25:1;
  if(k==='ArrowLeft'){p.x-=st}else if(k==='ArrowRight'){p.x+=st}else if(k==='ArrowUp'){p.y-=st}else if(k==='ArrowDown'){p.y+=st}
  else if(k==='r'||k==='R'){p.ka+=e.shiftKey?-1:1}else if(k==='f'||k==='F'){p.f=!p.f}else return;
  e.preventDefault();after(sel)});
 $('#rl').onclick=()=>turn(-1);$('#rr').onclick=()=>turn(1);$('#fl').onclick=flip;
 function satisfied(){const ok=new Set(),usedP=new Set();T.forEach((s,k)=>{const j=P.findIndex((p,j)=>!usedP.has(j)&&p.t===s.t&&same(poly(p),s.wp,.03));if(j>=0){ok.add(k);usedP.add(j)}});return{ok,usedP}}
 function hint(){if(solMode||done)return;const{ok,usedP}=satisfied();const k=T.findIndex((s,k)=>!ok.has(k));if(k<0)return;const s=T[k];
  let j=P.findIndex((p,j)=>p.t===s.t&&!usedP.has(j));
  const p=P[j];p.x=s.x;p.y=s.y;p.ka=s.k+8*Math.round((p.ka-s.k)/8);p.f=s.f;hints++;$('#hc').textContent=hints;
  // anything lying on that spot is pushed back to the table
  P.forEach((q,m)=>{if(m!==j&&depth(poly(q),s.wp)>.04){q.x=q.hx;q.y=q.hy;q.ka=q.hka;q.f=q.hf}});
  select(j);msg(`Подсказка: ${S.nm[j].toLowerCase()} отива ето тук.`,'ok');after(-1)}
 function solShow(){$('#sbl').textContent=solK?`Част ${solK} от ${P.length}: ${S.nm[T[solK-1].i].toLowerCase()}`:`Решение: ${P.length} части`;$('#sp').disabled=!solK;$('#sn').disabled=solK>=P.length;
  P.forEach(p=>{p.x=p.hx;p.y=p.hy;p.ka=p.hka;p.f=p.hf});
  T.slice(0,solK).forEach(s=>{const p=P[s.i];p.x=s.x;p.y=s.y;p.ka=s.k;p.f=s.f;front(s.i)});
  P.forEach(p=>p.bad=false);kick()}
 function solOpen(){if(solMode)return;snap=P.map(p=>({x:p.x,y:p.y,ka:p.ka,f:p.f}));solMode=true;solK=0;sel=-1;btns();$('#sb').classList.add('on');$('#mb').hidden=true;msg('Натискай „Следваща част“.');solShow()}
 function solClose(){if(!solMode)return;solMode=false;snap.forEach((s,i)=>Object.assign(P[i],s));$('#sb').classList.remove('on');$('#mb').hidden=false;btns();evalState();kick();msg('Частите са там, където ги остави.')}
 $('#so').onclick=solOpen;$('#sx').onclick=solClose;$('#sn').onclick=()=>{if(solK<P.length){solK++;solShow()}};$('#sp').onclick=()=>{if(solK>0){solK--;solShow()}};$('#sa').onclick=()=>{solK=P.length;solShow()};
 $('#hn').onclick=hint;
 function load(){if(solMode){solMode=false;$('#sb').classList.remove('on');$('#mb').hidden=false}
  layout();done=false;hints=0;sel=-1;$('#hc').textContent=0;tm.reset();build();evalState();btns();
  view.querySelectorAll('#fg .btn').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.f===fi));
  view.querySelectorAll('#tmb .btn').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===team));
  $('h1').textContent=F.set==='w'?'Дървен танграм с 9 части':'Танграм: '+F.n.toLowerCase();$('#tot').textContent=P.length;$('#hp').textContent=S.txt;$('#gl').innerHTML=(F.show?'Пъзелът от Арената: битката на Матей и Йордан, където и двамата дълго не можаха да го наредят. ':'')+(F.set==='w'?'Деветте дървени части от рамката трябва пак да станат един цял <b>квадрат</b>. Освен познатите форми има два дълги тъпоъгълни триъгълника — затова е по-труден от класическия. ':`Подреди ${P.length}-те части така, че да запълнят рамката-<b>${F.n.toLowerCase()}</b>. `)+'Разделението не се вижда — само контурът.';
  msg('Хвани част и я сложи в рамката.')}
 $('#fg').onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;fi=+b.dataset.f;load()};
 $('#tmb').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;team=b.dataset.t;PV.store.set('tgTeam',team);view.querySelectorAll('#tmb .btn').forEach(x=>x.setAttribute('aria-pressed',x.dataset.t===team));build()};
 $('#cf').checked=colorful;$('#cf').onchange=()=>{colorful=$('#cf').checked;PV.store.set('tgCol',colorful);build()};
 $('#nw').onclick=load;
 load();
 view.__tg={get P(){return P},get T(){return T},get F(){return F},poly,after,evalState,get done(){return done},place(i,x,y,ka,f){Object.assign(P[i],{x,y,ka,f});after(-1)}};
}
['tg-square','tg-tri','tg-rhomb','tg-more','tg-wood'].forEach(id=>window.PVREG(id,mount));
}
