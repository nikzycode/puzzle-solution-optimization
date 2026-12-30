{
const D=window.DATA3D,PV=window.PV;
const M3={ry:[[0,0,1],[0,1,0],[-1,0,0]],rx:[[1,0,0],[0,0,-1],[0,1,0]],rz:[[0,-1,0],[1,0,0],[0,0,1]],r3:[[0,0,1],[1,0,0],[0,1,0]],mir:[[0,1,0],[1,0,0],[0,0,1]],id:[[1,0,0],[0,1,0],[0,0,1]]};
const mul=(A,B)=>A.map(r=>[0,1,2].map(j=>r[0]*B[0][j]+r[1]*B[1][j]+r[2]*B[2][j]));
const ap=(M,p)=>[0,1,2].map(i=>M[i][0]*p[0]+M[i][1]*p[1]+M[i][2]*p[2]);
const K=p=>p.join(',');
const normKey=cells=>{const m=cells.reduce((a,c)=>(c[0]<a[0]||(c[0]===a[0]&&(c[1]<a[1]||(c[1]===a[1]&&c[2]<a[2]))))?c:a);return cells.map(c=>K([c[0]-m[0],c[1]-m[1],c[2]-m[2]])).sort().join('|')};
const sameSet=(a,b)=>a&&b&&a.map(K).sort().join('|')===b.map(K).sort().join('|');
function closure(gens){const out=[M3.id],seen=new Set([JSON.stringify(M3.id)]);for(let i=0;i<out.length;i++)for(const g of gens){const m=mul(g,out[i]),k=JSON.stringify(m);if(!seen.has(k)){seen.add(k);out.push(m)}}return out}
const S3=Math.sqrt(3),S6=Math.sqrt(6);
const cubeNb=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])===1;
const CFG={
 balls:{kind:'fcc',goal:'Сглоби пирамида с основа триъгълник (тетраедър) от 20 топчета. Частите са 6: две по 4 топчета и четири по 3.',ops:[['r3','⟳ Завърти'],['rx','⤵ Наклони'],['mir','⇋ Обърни']],
  w:p=>[(p[0]-p[1])/2,-(p[0]+p[1]+p[2])/S6,(p[0]+p[1]-2*p[2])/(2*S3)],lvl:p=>3-(p[0]+p[1]+p[2])/2,
  nb:(a,b)=>{const d=[0,1,2].map(i=>Math.abs(a[i]-b[i]));return d[0]+d[1]+d[2]===2&&Math.max(...d)===1},spot:'точка в пирамидата'},
 balls2:null,balls3:null,
 steps:{kind:'cube',goal:'Сглоби стъпаловидна пирамида: долу 5×5, в средата 3×3 и 1 кубче на върха. 7 тежки части по 5 кубчета.',ops:[['ry','⟳ Завърти'],['rx','⤵ Наклони'],['rz','↔ Обърни']],w:p=>p.slice(),lvl:p=>p[1],nb:cubeNb,spot:'празно място (точка)'},
 block:{kind:'cube',goal:'Сглоби голям блок 4 × 3 × 2 (дълъг, висок, дебел) от 6 тежки части по 4 кубчета. Някои части са извити в три посоки.',ops:[['ry','⟳ Завърти'],['rx','⤵ Наклони'],['rz','↔ Обърни']],w:p=>p.slice(),lvl:p=>p[1],nb:cubeNb,spot:'празно място (точка)'},
 cube:{kind:'cube',goal:'Сглоби куб 3×3×3 от 6 части: три по 5 кубчета (едната е „плюс“) и три по 4.',ops:[['ry','⟳ Завърти'],['rx','⤵ Наклони'],['rz','↔ Обърни']],w:p=>p.slice(),lvl:p=>p[1],nb:cubeNb,spot:'празно място (точка)'},
 soma:{kind:'cube',soma:true,goal:'',ops:[['ry','⟳ Завърти'],['rx','⤵ Наклони'],['rz','↔ Обърни']],w:p=>p.slice(),lvl:p=>p[1],nb:cubeNb,spot:'празно място (точка)'}
};
CFG.balls2={...CFG.balls,goal:'Сглоби малка пирамида (тетраедър) от 10 топчета. Всички части са прави: две по 3 и две по 2 топчета.'};
CFG.balls3={...CFG.balls,goal:'Сглоби пирамида (тетраедър) от 20 топчета. Всички части са прави: две по 4 и четири по 3 топчета.'};
const COLS=['#e4572e','#f3a712','#29a19c','#4f6db8','#c04abc','#76b041','#f28fad'];

const det3=M=>M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]);
function inv3(m){const[a,b,c]=m[0],[d,e,f]=m[1],[g,h,i]=m[2];const A=e*i-f*h,B=-(d*i-f*g),Cc=d*h-e*g,dt=a*A+b*B+c*Cc;
 return[[A/dt,-(b*i-c*h)/dt,(b*f-c*e)/dt],[B/dt,(a*i-c*g)/dt,-(a*f-c*d)/dt],[Cc/dt,-(a*h-b*g)/dt,(a*e-b*d)/dt]]}
// directions a piece may be pushed in from (never from below the plate)
const CUBED=[[0,1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]];
const FCCD=[];for(const a of[1,-1])for(const b of[1,-1])FCCD.push([a,b,0],[a,0,b],[0,a,b]);
const FCCUP=FCCD.filter(d=>d[0]+d[1]+d[2]<=0);

function mount(view,meta){
 if(view.__p3off)view.__p3off();
 const id=meta.id,C=CFG[id],G=closure(C.ops.map(o=>M3[o[0]])).filter(M=>det3(M)>0);let data=D[id];
 // Soma: one set of 7 pieces, many figures, a fresh random solution for every game
 const SM=C.soma?{figs:data.figs,fi:Math.min(data.figs.length-1,Math.max(0,+PV.store.get('somaFig',0)||0)),df:[0,1,2].includes(+PV.store.get('somaDf',1))?+PV.store.get('somaDf',1):1,hints:0,helped:false}:null;
 if(SM)data={target:SM.figs[SM.fi].cells,pieces:data.pieces.map(p=>({name:p.name,cells:p.cells,sol:p.cells}))};
 const DFN=['Лесно','Средно','Трудно'],DFK=[4,2,0];
 const target=data.target,TS=new Set(target.map(K)),N=data.pieces.length,DIRS=C.kind==='fcc'?FCCUP:CUBED;
 const Wt=target.map(C.w),ctr=[0,1,2].map(i=>(Math.min(...Wt.map(w=>w[i]))+Math.max(...Wt.map(w=>w[i])))/2);
 const lv0=Math.min(...target.map(C.lvl)),LV=p=>C.lvl(p)-lv0,maxL=Math.max(...target.map(LV));
 const somaGoal=SM?(SM.fi?`Сглоби фигурата „${SM.figs[SM.fi].name}“ от седемте части на Сома. Контурът е показан с точки.`:'Сглоби куб 3×3×3 от седемте части на Сома: едно „ъгълче“ от 3 кубчета и шест части по 4. Има 240 различни решения — всяка игра тръгва от ново.'):C.goal;
 view.innerHTML=`<div class="pv"><h1>${PV.esc(meta.t)}</h1><p class="goal">${PV.esc(somaGoal)}</p>
 ${SM?`<div class="bar seg" id="sf" aria-label="Фигура">${SM.figs.map((f,i)=>`<button class="btn sm" data-f="${i}" aria-pressed="${i===SM.fi}">${PV.esc(f.name)}</button>`).join('')}</div>
 <div class="bar seg" id="sdf" aria-label="Трудност">${DFN.map((t,i)=>`<button class="btn sm" data-d="${i}" aria-pressed="${i===SM.df}">${t}${DFK[i]?` · ${DFK[i]} готови`:' · празно'}</button>`).join('')}</div>
 <div class="stat">Подсказки <b id="hcn">0</b><span>Рекорд <b id="rec">—</b></span></div>`:''}
 <div class="stage" id="stg"><div class="loading" id="ld">Зареждане на 3D…</div><button class="btn sm" id="cv0" aria-label="Върни изгледа отначало" title="Върни изгледа" style="position:absolute;top:8px;right:8px;z-index:2;min-width:0;padding:6px 10px">📷</button><div class="hud">Време <b id="tm">0:00</b> · Поставени <b id="cnt">0</b> от ${N}</div>
 <div class="lvl"><label for="lv">Нива</label><input type="range" id="lv" min="0" max="${maxL}" step="1" value="${maxL}"><b id="lvt">всички</b></div></div>
 <div class="msg" id="msg" aria-live="polite">Избери част отдолу. Тя ще се появи над пъзела — хвани я с пръст и я завлечи до мястото ѝ.</div>
 <div class="tray" id="tray" aria-label="Части"></div>
 <div class="rot"><button class="btn" id="rm">✕ Махни частта</button><button class="btn" id="cm" aria-pressed="false">🎨 Цветни части</button></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl">Решение</span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следваща част ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar"><button class="btn" id="nw">${SM?'🎲 Нов пъзел':'↺ Разбъркай отначало'}</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Избери част отдолу — тя се появява над пъзела, все едно я държиш в ръка.</li>
 <li><b>Местене:</b> хвани частта с един пръст и я влачи. Близо до място, където пасва, тя сама прилепва и светва в зелено. Пуснеш ли я там — влиза и се заключва.</li>
 <li><b>Въртене:</b> сложи и втори пръст. Завърташ ли двата пръста в кръг, частта се върти към теб. Местиш ли ги заедно нагоре-надолу или встрани, тя се накланя. С мишка: влачи с десния бутон (или със Shift). С клавиатура: стрелките и Q / E.</li>
 <li>Когато пуснеш, частта застава в най-близкото истинско положение — както си я завъртял.</li>
 <li>Грешно завъртяна част не влиза. Не влиза и ако друга част ѝ пречи да мине — тогава първо нареди тази отдолу или отзад.</li>
 <li>Докосни поставена част, за да я хванеш пак, и я издърпай. Плъзни по празното, за да обиколиш пъзела, а с два пръста по празното приближаваш.</li>
 <li>Плъзгачът „Нива“ скрива горните нива. „Подсказка“ слага една част на мястото ѝ, „Решение“ показва всичко част по част.</li>${SM?`
 <li><b>Трудност:</b> на „Лесно“ 4 части вече са сложени и заключени (🔒), на „Средно“ — 2, на „Трудно“ започваш от нулата. Всяка игра е с ново случайно решение.</li>
 <li>Важи всяко вярно подреждане, не само моето. Ако си сложил част там, откъдето фигурата вече не може да се затвори, „Подсказка“ ще ти каже коя е и ще я върне в ръката ти.</li>
 <li>Рекордът се пази за всяка фигура и трудност — само за игри без подсказки и без решение.</li>`:''}</ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.textContent=t;msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 const P=data.pieces.map((d,i)=>({name:d.name,col:COLS[i%COLS.length],base:d.cells,sol:d.sol,M:M3.id,lock:false,placed:false,cells:null,grp:null,fp:null,tp:null,spin:null,snapC:null,bumpT:0}));
 const occ=new Map();let sel=-1,L=maxL,order=P.map((_,i)=>i),solMode=false,snap=null,solK=0,finished=false;
 const ins=(cells,blocked)=>DIRS.some(d=>{for(let k=1;k<16;k++){const m=cells.map(c=>[c[0]+d[0]*k,c[1]+d[1]*k,c[2]+d[2]*k]);if(m.some(blocked))return false;if(m.every(c=>!TS.has(K(c))))return true}return false});
 // an order in which every piece can be pushed in along a straight line (used by the hint and the solution)
 const calcOrder=strict=>{const memo=new Map(),full=(1<<N)-1;const dfs=mask=>{if(mask===full)return[];if(memo.has(mask))return memo.get(mask);const o=new Set();P.forEach((p,i)=>{if(mask>>i&1)p.sol.forEach(c=>o.add(K(c)))});
  let r=null;const byLv=P.map((_,i)=>i).sort((a,b)=>{const av=i=>P[i].sol.reduce((s,x)=>s+LV(x),0)/P[i].sol.length;return av(a)-av(b)});
  for(const i of byLv){if(r)break;if(!(mask>>i&1)&&ins(P[i].sol,c=>o.has(K(c)))){const t=dfs(mask|1<<i);if(t)r=[i,...t]}}memo.set(mask,r);return r};
  return dfs(0)||(strict?null:P.map((_,i)=>i))};
 let solOrder=SM?P.map((_,i)=>i):calcOrder(false);
 // exact-cover search over the figure (rotations only, no mirror), random order of tries; fixed = pieces that must stay
 const PLC=SM?P.map(p=>{const out=[],seen=new Set();for(const M of G){const o=p.base.map(c=>ap(M,c));for(const t of target){const a=o[0],cells=o.map(c=>[c[0]-a[0]+t[0],c[1]-a[1]+t[1],c[2]-a[2]+t[2]]);if(!cells.every(c=>TS.has(K(c))))continue;const k=cells.map(K).sort().join('|');if(seen.has(k))continue;seen.add(k);out.push(cells)}}return out}):null;
 function solveFig(fixed,limit=4e5){const idx=new Map(target.map((c,i)=>[K(c),i])),NC=target.length,used=new Uint8Array(NC),sol=P.map(()=>null);
  const PL=P.map((_,i)=>(fixed[i]?[fixed[i]]:PLC[i]).map(cells=>({cells,ids:cells.map(c=>idx.get(K(c)))})));
  for(const i in fixed){for(const x of PL[i][0].ids){if(x==null||used[x])return null;used[x]=1}sol[i]=fixed[i]}
  const byC=Array.from({length:NC},()=>[]);PL.forEach((L,pi)=>{if(!fixed[pi])L.forEach(pl=>pl.ids.forEach(x=>byC[x].push([pi,pl])))});
  const left=new Set(P.map((_,i)=>i).filter(i=>!fixed[i]));let nodes=0;
  const rec=()=>{if(++nodes>limit)return false;if(!left.size)return true;let bo=null,bc=1e9;
   for(let x=0;x<NC;x++){if(used[x])continue;const o=[];for(const e of byC[x])if(left.has(e[0])&&e[1].ids.every(y=>!used[y]))o.push(e);if(o.length<bc){bc=o.length;bo=o;if(!bc)return false}}
   for(let i=bo.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[bo[i],bo[j]]=[bo[j],bo[i]]}
   for(const[pi,pl]of bo){for(const y of pl.ids)used[y]=1;left.delete(pi);sol[pi]=pl.cells;if(rec())return true;for(const y of pl.ids)used[y]=0;left.add(pi);sol[pi]=null}return false};
  return rec()?sol:null}

 PV.loadThree().then(init).catch(e=>{$('#ld').textContent=e.message+'. Провери връзката и презареди.'});

 function init(){
  const T=window.THREE,stg=$('#stg');$('#ld').remove();
  const R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));stg.prepend(R.domElement);
  const cv=R.domElement,scene=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.1,200);cv.tabIndex=0;
  const offs=[];view.__p3off=()=>{view.__p3off=null;offs.forEach(f=>{try{f()}catch(_){}})};offs.push(()=>{R.dispose();R.forceContextLoss()});
  const addLights=s=>{s.add(new T.HemisphereLight(0xfff1dd,0x3a2a1c,.95));const a=new T.DirectionalLight(0xffffff,.75);a.position.set(4,9,6);s.add(a);const b=new T.DirectionalLight(0xffc890,.35);b.position.set(-6,3,-5);s.add(b)};
  addLights(scene);
  const toW=p=>{const w=C.w(p);return new T.Vector3(w[0]-ctr[0],w[1]-ctr[1],w[2]-ctr[2])};
  const ys=target.map(p=>toW(p).y),minY=Math.min(...ys),topY=Math.max(...ys);
  const hr=Math.max(...target.map(p=>{const v=toW(p);return Math.hypot(v.x,v.z)}))+.5;
  const fcc=C.kind==='fcc',pH=fcc?1.4:.3,plate=new T.Mesh(new T.CylinderGeometry(hr*(fcc?.98:1.12),hr*(fcc?1.02:1.18),pH,48),new T.MeshStandardMaterial({color:0x7c4f2a,roughness:.85}));plate.position.y=minY-.5-pH/2;scene.add(plate);
  const geoS=new T.SphereGeometry(.48,28,18),geoN=new T.CylinderGeometry(.21,.21,1,14),geoHit=new T.SphereGeometry(.46,8,6);
  const geoDot=fcc?new T.SphereGeometry(.13,12,8):new T.BoxGeometry(.22,.22,.22);
  const matDot=new T.MeshBasicMaterial({color:0xf0dcb4,transparent:true,opacity:.8}),geoBody=fcc?new T.SphereGeometry(.44,18,12):new T.BoxGeometry(.9,.9,.9),matBody=new T.MeshBasicMaterial({color:0xf0dcb4,transparent:true,opacity:fcc?.12:.07,depthWrite:false}),matHit=new T.MeshBasicMaterial({visible:false});
  const ghosts=new Map();
  for(const c of target){const g=new T.Group(),v=toW(c);const d=new T.Mesh(geoDot,matDot),bo=new T.Mesh(geoBody,matBody),h=new T.Mesh(geoHit,matHit);h.userData={cell:c};g.add(bo,d,h);g.position.copy(v);g.userData={lvl:LV(c),hit:h};scene.add(g);ghosts.set(K(c),g)}
  const WOOD=fcc?['#8fcf3c','#93d244','#8acb38','#96d449','#8dcd3f','#91d041']:['#dcae74','#d6a66c','#e0b47b','#d9aa70','#d3a36a','#ddb077','#d8a86e'],RW=fcc?.3:.72;let colorMode=PV.store.get('col3d','wood');
  const mats=P.map((p,i)=>new T.MeshStandardMaterial({color:colorMode==='wood'?WOOD[i%WOOD.length]:p.col,roughness:colorMode==='wood'?RW:.5,metalness:0}));
  const edgeMat=new T.LineBasicMaterial({color:0x2a1a0e,transparent:true,opacity:.55});
  function cubeGeo(cells,pos){
   const set=new Set(cells.map(K)),P3=[],N3=[],F=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],h=.49;
   for(const c of cells){const w=pos(c);for(const f of F){if(set.has(K([c[0]+f[0],c[1]+f[1],c[2]+f[2]])))continue;
    const u=[f[1],f[2],f[0]],v=[f[1]*u[2]-f[2]*u[1],f[2]*u[0]-f[0]*u[2],f[0]*u[1]-f[1]*u[0]];
    const has=d=>set.has(K([c[0]+d[0],c[1]+d[1],c[2]+d[2]]))&&!set.has(K([c[0]+d[0]+f[0],c[1]+d[1]+f[1],c[2]+d[2]+f[2]]));
    const up=has(u)?.5:h,um=has(u.map(x=>-x))?.5:h,vp=has(v)?.5:h,vm=has(v.map(x=>-x))?.5:h;
    const fc=[w.x+f[0]*h,w.y+f[1]*h,w.z+f[2]*h],pt=(a,b)=>[0,1,2].map(i=>fc[i]+u[i]*a+v[i]*b);
    const A=pt(-um,-vm),B=pt(up,-vm),Cc=pt(up,vp),Dd=pt(-um,vp);P3.push(...A,...B,...Cc,...A,...Cc,...Dd);for(let k=0;k<6;k++)N3.push(...f)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P3,3));g.setAttribute('normal',new T.Float32BufferAttribute(N3,3));return g}
  function build(cells,mat,pos,pi,withLvl){
   const g=new T.Group();
   if(fcc){
    for(const c of cells){const m=new T.Mesh(geoS,mat);m.position.copy(pos(c));m.userData={pi,lvl:LV(c)};g.add(m)}
    for(let i=0;i<cells.length;i++)for(let j=i+1;j<cells.length;j++)if(C.nb(cells[i],cells[j])){const a=pos(cells[i]),b=pos(cells[j]),m=new T.Mesh(geoN,mat);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());m.userData={pi,lvl:Math.max(LV(cells[i]),LV(cells[j]))};g.add(m)}
   }else if(withLvl){
    const by={};for(const c of cells)(by[LV(c)]=by[LV(c)]||[]).push(c);
    for(const l in by){const geo=cubeGeo(by[l],pos),m=new T.Mesh(geo,mat);m.userData={pi,lvl:+l};const e=new T.LineSegments(new T.EdgesGeometry(geo,20),edgeMat);e.userData={lvl:+l,edge:1};g.add(m,e)}
   }else{const geo=cubeGeo(cells,pos),m=new T.Mesh(geo,mat);m.userData={pi,lvl:0};g.add(m,new T.LineSegments(new T.EdgesGeometry(geo,20),edgeMat))}
   return g}
  // thumbnails
  const thR=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});thR.setSize(144,144);offs.push(()=>{thR.dispose();thR.forceContextLoss()});
  let thumbs=[];const mkThumbs=()=>{thumbs=P.map((p,i)=>{const s=new T.Scene();addLights(s);const cs=p.base,ws=cs.map(c=>{const w=C.w(c);return new T.Vector3(...w)}),cen=ws.reduce((a,b)=>a.add(b),new T.Vector3()).multiplyScalar(1/ws.length);
   const grp=build(cs,mats[i],c=>{const w=C.w(c);return new T.Vector3(w[0],w[1],w[2]).sub(cen)},i,false);s.add(grp);const r=Math.max(...ws.map(w=>w.distanceTo(cen)))+.8;const cm=new T.PerspectiveCamera(35,1,.1,50);cm.position.set(r*1.6,r*1.5,r*2.1);cm.lookAt(0,0,0);thR.render(s,cm);return thR.domElement.toDataURL()})};mkThumbs();
  // lattice orientation -> world rotation (W·M·W⁻¹)
  const Wm=[0,1,2].map(r=>[0,1,2].map(j=>C.w([0,1,2].map(i=>i===j?1:0))[r])),Wi=inv3(Wm);
  const GW=G.map(M=>{const A=mul(mul(Wm,M),Wi);return{M,key:JSON.stringify(M),m:new T.Matrix4().set(A[0][0],A[0][1],A[0][2],0,A[1][0],A[1][1],A[1][2],0,A[2][0],A[2][1],A[2][2],0,0,0,0,1)}});
  const gwOf=M=>{const k=JSON.stringify(M);return(GW.find(g=>g.key===k)||GW[0]).m};
  // camera orbit
  const yLo=minY-.65,yHi=topY+2.9,vh=(yHi-yLo)/2,Rb=Math.hypot(hr,vh)*.92;
  let th=.7,ph=1.08,zoom=1,fit=10,rad=10;const look=new T.Vector3(0,(yLo+yHi)/2,0);const setRad=()=>{zoom=Math.min(1.9,Math.max(.45,zoom));rad=fit*zoom};
  const updCam=()=>{cam.position.set(look.x+rad*Math.sin(ph)*Math.sin(th),look.y+rad*Math.cos(ph),look.z+rad*Math.sin(ph)*Math.cos(th));cam.lookAt(look);render()};
  const render=()=>R.render(scene,cam);
  const ro=new ResizeObserver(()=>{const w=stg.clientWidth,h=stg.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();const hv=cam.fov*Math.PI/360,hh=Math.atan(Math.tan(hv)*cam.aspect);fit=Rb/Math.sin(Math.min(hv,hh))*1.04;setRad();updCam()});ro.observe(stg);offs.push(()=>ro.disconnect());
  const rc=new T.Raycaster(),IDQ=new T.Quaternion();
  const setRay=(x,y)=>{const r=cv.getBoundingClientRect();rc.setFromCamera(new T.Vector2((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1),cam)};
  const toScreen=v=>{const r=cv.getBoundingClientRect(),q=v.clone().project(cam);return{x:r.left+(q.x+1)/2*r.width,y:r.top+(1-q.y)/2*r.height}};
  const pxPerUnit=v=>{const a=toScreen(v),b=toScreen(v.clone().add(new T.Vector3(1,0,0).applyQuaternion(cam.quaternion)));return Math.hypot(a.x-b.x,a.y-b.y)||1};
  // geometry helpers
  const oriented=p=>p.base.map(c=>ap(p.M,c));
  const cenOf=cells=>{const v=new T.Vector3();cells.forEach(c=>v.add(toW(c)));return v.multiplyScalar(1/cells.length)};
  const radOf=cells=>{const c=cenOf(cells);return Math.max(...cells.map(x=>toW(x).distanceTo(c)))+.5};
  const hoverPos=pi=>new T.Vector3(0,topY+.75+radOf(P[pi].base),0);
  const freeOf=pi=>c=>{const o=occ.get(K(c));return o!=null&&o!==pi};
  function cands(pi){const o=oriented(P[pi]),seen=new Set(),out=[],bl=freeOf(pi);
   for(const c of target)for(const q of o){const cells=o.map(x=>[x[0]+c[0]-q[0],x[1]+c[1]-q[1],x[2]+c[2]-q[2]]),k=cells.map(K).sort().join('|');if(seen.has(k))continue;seen.add(k);
    if(cells.every(x=>TS.has(K(x))&&!bl(x)))out.push({cells,cen:cenOf(cells),open:ins(cells,bl)})}
   return out}
  function nearest(list,pos){const sp=toScreen(pos),cz=Math.min(...list.map(c=>cam.position.distanceTo(c.cen)).concat([1e9]));let best=null,bs=1e9;
   for(const c of list){const s=toScreen(c.cen),d=Math.hypot(s.x-sp.x,s.y-sp.y)/pxPerUnit(c.cen),sc=d+(cam.position.distanceTo(c.cen)-cz)*.06;if(d<.8&&sc<bs){bs=sc;best=c}}return best}
  // dropped over the puzzle (as seen on the screen)?
  const nearStruct=pos=>{const sp=toScreen(pos);return target.some(c=>{const w=toW(c),s=toScreen(w);return Math.hypot(s.x-sp.x,s.y-sp.y)<pxPerUnit(w)*.9})};
  function unplace(pi){const p=P[pi];if(p.cells)for(const c of p.cells)if(occ.get(K(c))===pi)occ.delete(K(c));p.placed=false;p.cells=null}
  function placeAt(pi,cells){unplace(pi);const p=P[pi];p.cells=cells;p.placed=true;p.fp=null;p.snapC=null;for(const c of cells)occ.set(K(c),pi)}
  // drawing
  let raf=0;const kick=()=>{if(!raf)raf=requestAnimationFrame(loop)};
  function loop(now){raf=0;if(!cv.isConnected)return;let mv=false;
   for(const p of P){const g=p.grp;if(!g)continue;
    if(p.tp){if(g.position.distanceTo(p.tp)>.003){g.position.lerp(p.tp,.3);mv=true}else g.position.copy(p.tp)}
    if(!(rotating&&p===P[sel])){if(1-Math.abs(g.quaternion.w)>1e-6){g.quaternion.slerp(IDQ,.22);mv=true}else g.quaternion.identity()}
    if(p.bumpT){const u=(now-p.bumpT)/300;if(u>=1){p.bumpT=0;g.scale.setScalar(1)}else{g.scale.setScalar(1+.07*Math.sin(u*Math.PI));mv=true}}}
   render();if(mv)kick()}
  function redraw(pi){const p=P[pi],old=p.grp;let p0=null;
   if(old){p0=old.position.clone();scene.remove(old);old.traverse(o=>{if(o.geometry&&o.geometry!==geoS&&o.geometry!==geoN)o.geometry.dispose()})}p.grp=null;
   mats[pi].emissive.setHex(pi===sel?(p.snapC?0x1f6a12:0x5a2c00):0);
   const cells=p.placed?p.cells:(pi===sel?oriented(p):null);if(!cells)return;
   const cen=cenOf(cells);p.grp=build(cells,mats[pi],c=>toW(c).sub(cen),pi,p.placed);
   const pos=p.placed?cen:(p.fp||hoverPos(pi));p.tp=pos.clone();p.grp.position.copy(p0||pos);
   if(p.spin){p.grp.quaternion.copy(p.spin);p.spin=null}
   scene.add(p.grp);kick()}
  function vis(){for(const[k,g]of ghosts)g.visible=!occ.has(k)&&g.userData.lvl<=L;P.forEach(p=>{if(p.grp&&p.placed)p.grp.children.forEach(m=>m.visible=m.userData.lvl<=L)});$('#lvt').textContent=L>=maxL?'всички':'до '+(L+1)}
  function refresh(){P.forEach((_,i)=>redraw(i));vis();chips();$('#cnt').textContent=P.filter(p=>p.placed).length;render()}
  function chips(){$('#tray').innerHTML=order.map(i=>`<button class="chip${i===sel?' sel':''}${P[i].placed?' placed':''}" data-i="${i}" aria-pressed="${i===sel}"><img alt="" src="${thumbs[i]}"><span>${P[i].lock?'🔒 ':''}${PV.esc(P[i].name)}</span></button>`).join('')}
  const HOLD='Хвани я с пръст и я влачи. Завърташ я с два пръста (с мишка — с десния бутон).';
  function select(pi){if(solMode)return;if(P[pi].lock){msg(`„${P[pi].name}“ е сложена от играта и е заключена 🔒. Нареди останалите около нея.`);return}if(sel>=0&&sel!==pi&&!P[sel].placed)P[sel].fp=null;sel=pi;const p=P[pi];if(!p.placed)p.fp=null;
   msg(p.placed?`Хвана „${p.name}“. Издърпай я с пръст или я завърти на място с два пръста.`:`„${p.name}“ е над пъзела. ${HOLD}`);refresh()}
  function lock(pi,c){placeAt(pi,c.cells);const p=P[pi];p.bumpT=performance.now();sel=-1;refresh();
   msg(occ.size===target.length?'':'Влезе и се заключи!','ok');check()}
  function check(){if(!finished&&occ.size===target.length){finished=true;const t=tm.stop();PV.markDone(id);
   let txt=`Готово! „${meta.t}“ — за ${PV.fmt(t)}.`;
   if(SM){const rk=`somaRec_${SM.figs[SM.fi].id}_${SM.df}`,old=PV.store.get(rk,0);const fig=SM.figs[SM.fi].name.toLowerCase();
    if(SM.helped)txt=`${SM.figs[SM.fi].name} е готов${SM.fi?'а':''} (с помощ) за ${PV.fmt(t)}. Опитай без подсказки за рекорд.`;
    else{const nr=!old||t<old;if(nr)PV.store.set(rk,t);txt=`Сглоби „${fig}“ (${DFN[SM.df].toLowerCase()}) за ${PV.fmt(t)}.${nr?' Нов рекорд!':` Рекорд: ${PV.fmt(old)}.`}`;updHud()}}
   setTimeout(()=>{if(cv.isConnected)PV.win(txt,SM?newPuzzle:scramble)},450)}}
  function updHud(){if(!SM)return;$('#hcn').textContent=SM.hints;const r=PV.store.get(`somaRec_${SM.figs[SM.fi].id}_${SM.df}`,0);$('#rec').textContent=r?PV.fmt(r):'—'}
  // after a drag or a turn: lock if it sits on a spot where it fits, else lift it back up when it is stuck in the puzzle
  function settle(pi,c){const p=P[pi];
   if(c&&c.open){lock(pi,c);return}
   const pos=p.grp?p.grp.position.clone():hoverPos(pi);
   if(!c){const all=cands(pi);c=all.filter(x=>x.open).find(x=>x.cen.distanceTo(pos)<.55);if(c){lock(pi,c);return}c=all.find(x=>x.cen.distanceTo(pos)<.55)}
   if(c&&!c.open){p.fp=null;p.snapC=null;redraw(pi);msg('Тук ще пасне, но няма откъде да влезе — друга част ѝ пречи. Махни я или нареди първо тази.','bad');return}
   if(nearStruct(pos)){p.fp=null;p.snapC=null;redraw(pi);msg('Така не влиза. Завърти я с два пръста или я пробвай на друго място.','bad');return}
   const lim=hr+3;if(pos.length()>lim)pos.multiplyScalar(lim/pos.length());p.fp=pos;p.tp=pos.clone();p.snapC=null;mats[pi].emissive.setHex(0x5a2c00);kick()}
  // turning: nearest real orientation to what the fingers did
  function snapOri(pi){const p=P[pi],g=p.grp;if(!g)return;const V=new T.Matrix4().makeRotationFromQuaternion(g.quaternion).multiply(gwOf(p.M));
   let best=GW[0],bs=-1e9;const b=V.elements;for(const gw of GW){const a=gw.m.elements,sc=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[4]*b[4]+a[5]*b[5]+a[6]*b[6]+a[8]*b[8]+a[9]*b[9]+a[10]*b[10];if(sc>bs){bs=sc;best=gw}}
   const rem=V.clone().multiply(best.m.clone().transpose());p.spin=new T.Quaternion().setFromRotationMatrix(rem);p.fp=g.position.clone();p.M=best.M;redraw(pi)}
  function turn(ax,ang){const g=P[sel]&&P[sel].grp;if(!g)return;g.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(ax,ang)).normalize();kick()}
  const camAx=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(cam.quaternion);
  function spin(dx,dy,tw){if(dx||dy){const a=new T.Vector3(dy,dx,0),l=a.length();turn(a.normalize().applyQuaternion(cam.quaternion),l*.011)}if(tw)turn(camAx(0,0,1),-tw)}
  // pointer handling
  const ptrs=new Map();let mode=null,down=null,rotating=false,pinch0=0,zoom0=1,plane=new T.Plane(),grabOff=new T.Vector3(),cl=[],two=null;
  function hitSel(x,y){const p=P[sel];if(!p||!p.grp)return false;setRay(x,y);const ms=[];p.grp.traverse(o=>{if(o.isMesh&&o.visible)ms.push(o)});if(rc.intersectObjects(ms,false).length)return true;
   const s=toScreen(p.grp.position);return Math.hypot(s.x-x,s.y-y)<Math.max(34,pxPerUnit(p.grp.position)*radOf(p.base)*.55)}
  function startDrag(x,y){const p=P[sel];if(p.placed){p.fp=p.grp.position.clone();unplace(sel);vis();$('#cnt').textContent=P.filter(q=>q.placed).length;chips()}
   const g=p.grp;if(!g)return;plane.setFromNormalAndCoplanarPoint(camAx(0,0,1),g.position);setRay(x,y);const h=new T.Vector3();if(!rc.ray.intersectPlane(plane,h))h.copy(g.position);grabOff.copy(g.position).sub(h);cl=cands(sel)}
  function moveDrag(x,y){const p=P[sel],g=p.grp;if(!g)return;setRay(x,y);const h=new T.Vector3();if(!rc.ray.intersectPlane(plane,h))return;const free=h.add(grabOff);
   const c=nearest(cl.filter(q=>q.open),free);const was=p.snapC;p.snapC=c;p.fp=free;p.tp=c?c.cen.clone():free.clone();
   if(!!was!==!!c)mats[sel].emissive.setHex(c?0x1f6a12:0x5a2c00);if(c&&c!==was)msg('Пасва! Пусни я — ще се заключи.','ok');else if(!c&&was)msg(HOLD);kick()}
  function startRot(){const p=P[sel];if(p.placed){p.fp=p.grp.position.clone();unplace(sel);vis();$('#cnt').textContent=P.filter(q=>q.placed).length;chips()}
   if(p.grp){p.fp=p.grp.position.clone();p.tp=p.fp.clone()}p.snapC=null;mats[sel].emissive.setHex(0x5a2c00);rotating=true}
  function endRot(){rotating=false;if(sel>=0)snapOri(sel)}
  const twoState=()=>{const[a,b]=[...ptrs.values()];return{ang:Math.atan2(b.y-a.y,b.x-a.x),mx:(a.x+b.x)/2,my:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)||1}};
  cv.addEventListener('contextmenu',e=>e.preventDefault());
  cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch(_){}ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(ptrs.size===1){down={x:e.clientX,y:e.clientY,moved:false};
    const canHold=!solMode&&sel>=0&&P[sel].grp;
    if(canHold&&(e.button===2||e.shiftKey)){mode='rot';startRot()}
    else if(canHold&&hitSel(e.clientX,e.clientY))mode='hold';
    else mode='orbit'}
   else if(ptrs.size===2){if(mode==='hold'||mode==='drag'||mode==='rot'){if(mode!=='rot')startRot();mode='rot2';two=twoState()}
    else if(mode==='orbit'){const s=twoState(),p=sel>=0&&!solMode?P[sel]:null;
     // two fingers around the piece in your hand turn it; elsewhere they zoom
     if(p&&p.grp&&!down.moved&&(()=>{const c=toScreen(p.grp.position);return Math.hypot(c.x-s.mx,c.y-s.my)<Math.max(70,pxPerUnit(p.grp.position)*radOf(p.base))})()){startRot();mode='rot2';two=s}
     else{mode='pinch';pinch0=s.d;zoom0=zoom}}}});
  cv.addEventListener('pointermove',e=>{const pr=ptrs.get(e.pointerId);if(!pr)return;const dx=e.clientX-pr.x,dy=e.clientY-pr.y;pr.x=e.clientX;pr.y=e.clientY;
   if(down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>6)down.moved=true;
   if(mode==='orbit'&&down&&down.moved){th-=dx*.009;ph=Math.min(1.62,Math.max(.18,ph-dy*.009));updCam()}
   else if(mode==='pinch'&&ptrs.size===2){zoom=zoom0*pinch0/twoState().d;setRad();updCam()}
   else if(mode==='hold'&&down.moved){mode='drag';startDrag(down.x,down.y);moveDrag(e.clientX,e.clientY)}
   else if(mode==='drag')moveDrag(e.clientX,e.clientY);
   else if(mode==='rot')spin(dx,dy,0);
   else if(mode==='rot2'&&ptrs.size===2){const s=twoState();let da=s.ang-two.ang;da=Math.atan2(Math.sin(da),Math.cos(da));spin(s.mx-two.mx,s.my-two.my,da);two=s}});
  const up=e=>{if(!ptrs.has(e.pointerId))return;ptrs.delete(e.pointerId);
   if(mode==='rot2'){endRot();if(ptrs.size===1){const[q]=[...ptrs.values()];mode='drag';startDrag(q.x,q.y)}else{mode=null;down=null;if(sel>=0)settle(sel,null)}return}
   if(ptrs.size)return;
   if(mode==='orbit'&&down&&!down.moved&&e.type==='pointerup')tap(e);
   else if(mode==='drag'){const p=P[sel];settle(sel,p.snapC)}
   else if(mode==='rot'){endRot();settle(sel,null)}
   mode=null;down=null};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();zoom*=1+e.deltaY*.0012;setRad();updCam()},{passive:false});
  const onKey=e=>{if(solMode||sel<0||!P[sel].grp||e.target.tagName==='INPUT')return;
   const m={ArrowLeft:[0,1,0,-1],ArrowRight:[0,1,0,1],ArrowUp:[1,0,0,-1],ArrowDown:[1,0,0,1],q:[0,0,1,1],e:[0,0,1,-1],Q:[0,0,1,1],E:[0,0,1,-1]}[e.key];if(!m)return;e.preventDefault();
   startRot();turn(camAx(m[0],m[1],m[2]),m[3]*Math.PI/2);endRot();settle(sel,null)};view.addEventListener('keydown',onKey);offs.push(()=>view.removeEventListener('keydown',onKey));
  function tap(e){
   if(solMode){msg('Затвори решението, за да продължиш да редиш.');return}
   setRay(e.clientX,e.clientY);const objs=[];
   P.forEach(p=>{if(p.placed&&p.grp)p.grp.children.forEach(m=>{if(m.isMesh&&m.visible)objs.push(m)})});
   for(const g of ghosts.values())if(g.visible)objs.push(g.userData.hit);
   const hit=rc.intersectObjects(objs,false)[0];if(!hit)return;
   if(hit.object.userData.cell){msg(sel<0?'Избери част отдолу.':'Хвани частта с пръст и я довлечи дотук.');return}
   select(hit.object.userData.pi)}
  // hint and solution
  function findM(p,cells){const k=normKey(cells);return G.find(M=>normKey(p.base.map(c=>ap(M,c)))===k)||M3.id}
  function putSol(pi){const p=P[pi];for(const c of p.sol){const o=occ.get(K(c));if(o!=null&&o!==pi)unplace(o)}p.M=findM(p,p.sol);placeAt(pi,p.sol)}
  function scramble(){P.forEach(p=>{p.M=G[Math.floor(Math.random()*G.length)];p.placed=false;p.cells=null;p.fp=null;p.snapC=null});occ.clear();order=PV.shuffle(P.map((_,i)=>i));sel=-1;finished=false;tm.reset();msg('Избери част отдолу. Тя ще се появи над пъзела — хвани я с пръст и я завлечи до мястото ѝ.');refresh()}
  function hint(){if(solMode)return;
   if(SM){SM.hints++;SM.helped=true;updHud();
    if(!P.every(p=>!p.placed||sameSet(p.cells,p.sol))){const fixed={};P.forEach((p,i)=>{if(p.placed)fixed[i]=p.cells});
     const s=solveFig(fixed);
     if(s){P.forEach((p,i)=>p.sol=s[i]);solOrder=calcOrder(false)}
     else{const user=P.map((_,i)=>i).filter(i=>P[i].placed&&!P[i].lock);let bad=user.find(i=>{const f={...fixed};delete f[i];return !!solveFig(f)});
      if(bad==null)bad=user.find(i=>!sameSet(P[i].cells,P[i].sol));
      if(bad!=null){unplace(bad);P[bad].fp=null;if(sel===bad)sel=-1;msg(`„${P[bad].name}“ стои там, откъдето фигурата вече не може да се затвори. Върнах я — пробвай я другаде.`,'bad');refresh();return}}}}
   const pi=solOrder.find(i=>!(P[i].placed&&sameSet(P[i].cells,P[i].sol)));if(pi==null){msg('Всичко вече е на мястото си.');return}
   if(sel===pi)sel=-1;putSol(pi);P[pi].bumpT=performance.now();msg(`Подсказка: „${P[pi].name}“ е на правилното място.`,'ok');refresh();check()}
  function solShow(){P.forEach((_,i)=>unplace(i));for(let k=0;k<solK;k++)putSol(solOrder[k]);sel=-1;
   $('#sbl').textContent=solK?`Част ${solK} от ${N}: „${P[solOrder[solK-1]].name}“`:`Решение: ${N} части`;$('#sp').disabled=!solK;$('#sn').disabled=solK>=N;refresh();if(solK)P[solOrder[solK-1]].bumpT=performance.now()}
  function solOpen(){if(solMode)return;if(SM){SM.helped=true;if(!P.every(p=>!p.placed||sameSet(p.cells,p.sol))){const fixed={};P.forEach((p,i)=>{if(p.placed)fixed[i]=p.cells});const s=solveFig(fixed);if(s){P.forEach((p,i)=>p.sol=s[i]);solOrder=calcOrder(false)}}}snap=P.map(p=>({M:p.M,placed:p.placed,cells:p.cells,lock:p.lock}));solMode=true;solK=0;$('#sb').classList.add('on');msg('Натискай „Следваща част“. Частите влизат в ред, в който всяка има откъде да мине.');solShow()}
  function solClose(){if(!solMode)return;solMode=false;P.forEach((_,i)=>unplace(i));snap.forEach((s,i)=>{const p=P[i];p.M=s.M;p.fp=null;p.lock=s.lock;if(s.placed)placeAt(i,s.cells)});sel=-1;$('#sb').classList.remove('on');msg('Върна се там, където беше. Продължавай!');refresh()}
  $('#tray').addEventListener('click',e=>{const b=e.target.closest('.chip');if(b)select(+b.dataset.i)});
  $('#rm').onclick=()=>{if(solMode||sel<0||P[sel].lock)return;const p=P[sel];unplace(sel);p.fp=null;sel=-1;msg(`„${p.name}“ е махната.`);refresh()};
  const setCM=()=>{const sh=colorMode==='wood';mats.forEach((m,i)=>{m.color.set(sh?WOOD[i%WOOD.length]:P[i].col);m.roughness=sh?RW:.5});plate.material.color.set(fcc&&sh?0x3f9a3c:0x7c4f2a);stg.classList.toggle('beach',fcc&&sh);$('#cm').setAttribute('aria-pressed',!sh);$('#cm').textContent=sh?'🎨 Цветни части':(fcc?'🟢 Като в играта':'🪵 Като в играта');mkThumbs();chips();render()};
  $('#cm').onclick=()=>{colorMode=colorMode==='wood'?'col':'wood';PV.store.set('col3d',colorMode);setCM()};setCM();
  $('#lv').oninput=e=>{L=+e.target.value;vis();render()};
  // Soma: new random solution, then the first pieces of the build order go in already locked
  function newPuzzle(){if(solMode){solMode=false;$('#sb').classList.remove('on')}
   let ord=null;for(let t=0;t<40&&!ord;t++){const s=solveFig({},2e6);if(!s)break;P.forEach((p,i)=>p.sol=s[i]);ord=calcOrder(true)}
   solOrder=ord||calcOrder(false);scramble();P.forEach(p=>p.lock=false);
   const k=DFK[SM.df];for(const i of solOrder.slice(0,k)){putSol(i);P[i].lock=true}
   order=order.filter(i=>!P[i].lock).concat(order.filter(i=>P[i].lock));
   SM.hints=0;SM.helped=false;updHud();msg(k?`${k} части вече са по местата си и са заключени 🔒. Избери част отдолу и я довлечи до фигурата.`:'Празна фигура — всичките 7 части са твои. Избери част отдолу и я довлечи.');refresh()}
  $('#nw').onclick=()=>{if(solMode)solClose();SM?newPuzzle():scramble()};
  $('#cv0').onclick=()=>{th=.7;ph=1.08;zoom=1;setRad();updCam()};
  if(SM){view.querySelector('#sf').onclick=e=>{const b=e.target.closest('[data-f]');if(!b||+b.dataset.f===SM.fi)return;PV.store.set('somaFig',+b.dataset.f);mount(view,meta)};
   view.querySelector('#sdf').onclick=e=>{const b=e.target.closest('[data-d]');if(!b)return;SM.df=+b.dataset.d;PV.store.set('somaDf',SM.df);view.querySelectorAll('#sdf .btn').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.d===SM.df));newPuzzle()}}$('#hn').onclick=hint;$('#so').onclick=solOpen;
  $('#sn').onclick=()=>{if(solK<N){solK++;solShow()}};$('#sp').onclick=()=>{if(solK>0){solK--;solShow()}};$('#sa').onclick=()=>{solK=N;solShow()};$('#sx').onclick=solClose;
  if(SM)newPuzzle();else scramble();updCam();
  view.__p3={P,G,GW,occ,get solOrder(){return solOrder},SM,solveFig,newPuzzle,hint,lockPiece:lock,get finished(){return finished},cands,oriented,toScreen,toW,cenOf,select,get sel(){return sel},get cam(){return cam},get mode(){return mode},setM(i,M){P[i].M=M;redraw(i)},findM};
 }
}
['balls','balls2','balls3','steps','cube','block','soma'].forEach(k=>window.PVREG(k,mount));
}
