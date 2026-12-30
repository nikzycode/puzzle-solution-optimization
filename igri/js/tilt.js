{
const PV=window.PV;
// physics in metres / seconds. Board coords: x → right, y → away from the player.
const G=9.81,K=5/7,BR=0.018,HT=0.006,WH=0.026,MUR=0.008,REST=0.32,MAXT=9*Math.PI/180;
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>17;s^=s<<5;s>>>=0;return s/4294967296}}
// ---------- level builders ----------
function rectFrame(W,D){const w=W/2,d=D/2;return[[-w,-d,w,-d],[w,-d,w,d],[w,d,-w,d],[-w,d,-w,-d]]}
function arcWalls(R,a0,a1,n){const out=[];const st=(a1-a0)/n;for(let i=0;i<n;i++){const a=a0+st*i,b=a+st;out.push([R*Math.cos(a),R*Math.sin(a),R*Math.cos(b),R*Math.sin(b)])}return out}
function buildRings(){
 const W=1.0,D=1.0,RS=[0.075,0.155,0.235,0.315,0.395],OUT=0.46,GW=0.06;
 // gap angles (rad) for each ring wall, inner→outer
 const gaps=[1.9,-0.6,2.6,0.4,-2.3];
 let walls=[...rectFrame(W,D)];
 walls=walls.concat(arcWalls(OUT,0,Math.PI*2,72));
 RS.forEach((R,k)=>{const ga=gaps[k],half=GW/2/R+HT/R;walls=walls.concat(arcWalls(R,ga+half,ga+2*Math.PI-half,Math.max(24,Math.round(R*160))))});
 // radial stoppers so each channel has one way round: put a wall across the long way
 const holes=[];const chan=k=>(RS[k]+RS[k+1])/2; // channel between ring k and k+1
 const ang=(x)=>Math.atan2(Math.sin(x),Math.cos(x));
 // channel k (between ring k and k+1): enter at gaps[k+1], leave at gaps[k]
 const outerCh=(RS[4]+OUT)/2;
 const stops=[];
 for(let k=0;k<4;k++){const a=gaps[k+1],b=gaps[k],dd=ang(b-a);// short way from a to b
  const rc=chan(k),longMid=a-Math.sign(dd)*(Math.PI-Math.abs(dd)/2);
  holes.push({x:rc*Math.cos(longMid),y:rc*Math.sin(longMid),r:0.024,k:'hole'});
  // hole just past the exit gap (overshoot)
  const over=b+Math.sign(dd)*(0.05/rc+0.03/rc+0.02);holes.push({x:rc*Math.cos(over),y:rc*Math.sin(over),r:0.023,k:'hole'});
  // a hole one third along the long way too
  const l2=a-Math.sign(dd)*(2*Math.PI-Math.abs(dd))*0.3;holes.push({x:rc*Math.cos(l2),y:rc*Math.sin(l2),r:0.023,k:'hole'})}
 // outer channel: start opposite-ish of gap 4, block the long way
 const sA=gaps[4]+2.2;
 {const rc=outerCh,dd=ang(gaps[4]-sA);const longMid=sA-Math.sign(dd)*(Math.PI-Math.abs(dd)/2);holes.push({x:rc*Math.cos(longMid),y:rc*Math.sin(longMid),r:0.025,k:'hole'});
  const over=gaps[4]+Math.sign(dd)*(0.1/rc+0.02);holes.push({x:rc*Math.cos(over),y:rc*Math.sin(over),r:0.024,k:'hole'})}
 // fake hole in channel 1 near its exit (looks like the goal)
 const fk=gaps[1]+0.55;holes.push({x:chan(0)*Math.cos(gaps[0]+1.3),y:chan(0)*Math.sin(gaps[0]+1.3),r:0.024,k:'fake'});
 return{name:'Кръговият лабиринт',W,D,walls,holes,goal:{x:0,y:0,r:0.026},start:{x:outerCh*Math.cos(sA),y:outerCh*Math.sin(sA)},theme:'rings',RS,OUT,gaps}}
function buildSnake(){
 const W=1.24,D=0.66,HW=0.058;const pts=[];
 for(let i=0;i<=120;i++){const t=i/120;pts.push([-0.5+1.0*t,0.165*Math.sin(2*Math.PI*1.75*t+0.3)])}
 const nrm=i=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);return[-dy/l,dx/l]};
 const off=s=>pts.map((p,i)=>{const n=nrm(i);return[p[0]+n[0]*s,p[1]+n[1]*s]});
 const L=off(HW+HT),Rr=off(-HW-HT);let walls=[...rectFrame(W,D)];
 for(let i=0;i<pts.length-1;i++){walls.push([L[i][0],L[i][1],L[i+1][0],L[i+1][1]]);walls.push([Rr[i][0],Rr[i][1],Rr[i+1][0],Rr[i+1][1]])}
 walls.push([L[0][0],L[0][1],Rr[0][0],Rr[0][1]]);const e=pts.length-1;walls.push([L[e][0],L[e][1],Rr[e][0],Rr[e][1]]);
 // holes at the outside of each bend + random sides
 const holes=[];const curv=i=>{const a=nrm(i-3),b=nrm(i+3);return a[0]*b[1]-a[1]*b[0]};
 const at=(i,side,r,k)=>{const n=nrm(i);holes.push({x:pts[i][0]+n[0]*side,y:pts[i][1]+n[1]*side,r,k:k||'hole'})};
 [[14,-1],[31,1],[48,-1],[65,1],[82,-1],[99,1]].forEach(([i,s])=>{const c=curv(i);at(i,(c>0?-1:1)*0.03,0.024)});
 at(23,0.03,0.023);at(40,-0.03,0.023);at(57,0.03,0.023);at(74,-0.03,0.023);at(90,0.03,0.023);
 at(108,-0.026,0.033,'hole'); // the big hole before the end
 at(114,0.03,0.022,'fake');
 return{name:'Змеят',W,D,walls,holes,goal:{x:pts[118][0],y:pts[118][1],r:0.026},start:{x:pts[3][0],y:pts[3][1]},theme:'snake',pts,HW}}
function buildGrid(seed){
 const C=7,Rw=5,S=0.13,W=C*S+0.06,D=Rw*S+0.06,x0=-C*S/2,y0=-Rw*S/2,rnd=rng(seed);
 const cell=(c,r)=>[x0+(c+.5)*S,y0+(r+.5)*S];
 const vis=new Set(),E=new Set(),key=(a,b)=>a<b?a+'|'+b:b+'|'+a,id=(c,r)=>r*C+c;
 const st=[[0,0]];vis.add(0);
 while(st.length){const[c,r]=st[st.length-1];const nb=[[c+1,r],[c-1,r],[c,r+1],[c,r-1]].filter(([a,b])=>a>=0&&b>=0&&a<C&&b<Rw&&!vis.has(id(a,b)));
  if(!nb.length){st.pop();continue}const[a,b]=nb[Math.floor(rnd()*nb.length)];E.add(key(id(c,r),id(a,b)));vis.add(id(a,b));st.push([a,b])}
 let walls=[...rectFrame(W,D)];const bx0=x0,by0=y0;
 walls.push([bx0,by0,bx0+C*S,by0],[bx0+C*S,by0,bx0+C*S,by0+Rw*S],[bx0+C*S,by0+Rw*S,bx0,by0+Rw*S],[bx0,by0+Rw*S,bx0,by0]);
 for(let r=0;r<Rw;r++)for(let c=0;c<C;c++){
  if(c<C-1&&!E.has(key(id(c,r),id(c+1,r))))walls.push([x0+(c+1)*S,y0+r*S,x0+(c+1)*S,y0+(r+1)*S]);
  if(r<Rw-1&&!E.has(key(id(c,r),id(c,r+1))))walls.push([x0+c*S,y0+(r+1)*S,x0+(c+1)*S,y0+(r+1)*S])}
 // solution path start (0,0) near-left, goal (C-1,Rw-1) far-right
 const prev=new Map([[0,-1]]),q=[0];while(q.length){const u=q.shift();const c=u%C,r=u/C|0;for(const[a,b]of[[c+1,r],[c-1,r],[c,r+1],[c,r-1]]){if(a<0||b<0||a>=C||b>=Rw)continue;const v=id(a,b);if(prev.has(v)||!E.has(key(u,v)))continue;prev.set(v,u);q.push(v)}}
 const path=[];for(let u=id(C-1,Rw-1);u>=0;u=prev.get(u))path.unshift(u);
 const onP=new Set(path),holes=[];
 path.forEach((u,i)=>{if(i===0||i===path.length-1)return;const a=path[i-1],b=path[i+1];const[cx,cy]=cell(u%C,u/C|0);
  const d1=[(u%C)-(a%C),(u/C|0)-(a/C|0)],d2=[(b%C)-(u%C),(b/C|0)-(u/C|0)];
  if(d1[0]!==d2[0]||d1[1]!==d2[1]){// turn: hole in the outer corner (straight-on direction + away from exit)
   const ox=d1[0]-d2[0],oy=d1[1]-d2[1];if(rnd()<.8)holes.push({x:cx+ox*S*0.27,y:cy+oy*S*0.27,r:0.022,k:'hole'})}
  else if(rnd()<.45){const s=rnd()<.5?1:-1;holes.push({x:cx+(d1[1]?s*S*0.25:0),y:cy+(d1[0]?s*S*0.25:0),r:0.022,k:'hole'})}});
 for(let u=0;u<C*Rw;u++)if(!onP.has(u)&&rnd()<.5){const[cx,cy]=cell(u%C,u/C|0);holes.push({x:cx,y:cy,r:0.024,k:'hole'})}
 const g=cell(C-1,Rw-1),s=cell(0,0);
 return{name:'Лабиринтът',W,D,walls,holes,goal:{x:g[0],y:g[1],r:0.026},start:{x:s[0],y:s[1]},theme:'grid'}}
const LEVELS={'maze-rings':()=>buildRings(),'maze-snake':()=>buildSnake(),'maze-grid':s=>buildGrid(s)};
// ---------- path planner (for hint / solution) ----------
function plan(L){
 const res=0.005,nx=Math.ceil(L.W/res),ny=Math.ceil(L.D/res),free=new Uint8Array(nx*ny);
 const wx=i=>-L.W/2+(i+.5)*res,wy=j=>-L.D/2+(j+.5)*res;
 const segD=(px,py,w)=>{const[ax,ay,bx,by]=w,dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy;let t=l2?((px-ax)*dx+(py-ay)*dy)/l2:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-ax-dx*t,py-ay-dy*t)};
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=wx(i),y=wy(j);let ok=true;
  for(const w of L.walls)if(Math.abs(x-(w[0]+w[2])/2)<Math.abs(w[0]-w[2])/2+0.05&&Math.abs(y-(w[1]+w[3])/2)<Math.abs(w[1]-w[3])/2+0.05&&segD(x,y,w)<BR+HT+0.004){ok=false;break}
  if(ok)for(const h of L.holes)if(Math.hypot(x-h.x,y-h.y)<h.r+0.012){ok=false;break}
  free[j*nx+i]=ok?1:0}
 const ci=x=>Math.max(0,Math.min(nx-1,Math.floor((x+L.W/2)/res))),cj=y=>Math.max(0,Math.min(ny-1,Math.floor((y+L.D/2)/res)));
 const s=cj(L.start.y)*nx+ci(L.start.x),g=cj(L.goal.y)*nx+ci(L.goal.x);free[s]=1;
 // allow the goal cell area
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)if(Math.hypot(wx(i)-L.goal.x,wy(j)-L.goal.y)<0.02)free[j*nx+i]=1;
 // BFS with distance-to-wall preference: use Dijkstra-lite via cost = 1 + penalty near obstacles
 const dist=new Float64Array(nx*ny).fill(1e9),prev=new Int32Array(nx*ny).fill(-1);dist[s]=0;
 const clear=new Float32Array(nx*ny);// distance transform (approx, 8 passes)
 for(let k=0;k<nx*ny;k++)clear[k]=free[k]?1e3:0;
 for(let pass=0;pass<2;pass++){for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i;if(!clear[k])continue;let m=clear[k];if(i)m=Math.min(m,clear[k-1]+1);if(j)m=Math.min(m,clear[k-nx]+1);clear[k]=m}
  for(let j=ny-1;j>=0;j--)for(let i=nx-1;i>=0;i--){const k=j*nx+i;if(!clear[k])continue;let m=clear[k];if(i<nx-1)m=Math.min(m,clear[k+1]+1);if(j<ny-1)m=Math.min(m,clear[k+nx]+1);clear[k]=m}}
 // simple bucket queue Dijkstra
 const heap=[[0,s]];const push=(d,k)=>{heap.push([d,k]);let i=heap.length-1;while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
 const pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let a=2*i+1,b=a+1,m=i;if(a<heap.length&&heap[a][0]<heap[m][0])m=a;if(b<heap.length&&heap[b][0]<heap[m][0])m=b;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return t};
 while(heap.length){const[d,k]=pop();if(d>dist[k])continue;if(k===g)break;const i=k%nx,j=k/nx|0;
  for(const[di,dj,c]of[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]]){const a=i+di,b=j+dj;if(a<0||b<0||a>=nx||b>=ny)continue;const v=b*nx+a;if(!free[v])continue;
   const nd=d+c*(1+6/Math.max(1,clear[v]));if(nd<dist[v]){dist[v]=nd;prev[v]=k;push(nd,v)}}}
 if(prev[g]<0)return null;const out=[];for(let k=g;k>=0;k=prev[k])out.unshift([wx(k%nx),wy(k/nx|0)]);
 // thin out
 const pts=[out[0]];for(let i=1;i<out.length;i++){const p=pts[pts.length-1];if(Math.hypot(out[i][0]-p[0],out[i][1]-p[1])>0.025||i===out.length-1)pts.push(out[i])}
 return pts}

function mount(view,meta){
 const id=meta.id;let seed=PV.store.get('gridSeed',7);
 let L=LEVELS[id](seed);
 const desc={'maze-rings':'Кръгов лабиринт с 5 кръга. Изкарай топчето от външния кръг до центъра през отворите, без да падне в дупка. Има и една фалшива дупка.',
  'maze-snake':'Лабиринтът „змей“. Прекарай топчето по тялото на змея от опашката до устата. Пази се от дупките и от голямата дупка точно преди края.',
  'maze-grid':'Класически лабиринт с дупки. Прекарай топчето от долния ляв ъгъл до финала горе вдясно.'}[id];
 let mode=PV.store.get('tiltMode','two');
 view.innerHTML=`<div class="pv"><h1>${PV.esc(meta.t)}</h1><p class="goal">${desc}</p>
 <div class="bar seg" role="group" aria-label="Управление"><button class="btn sm" data-m="two">✋✋ Две ръце</button><button class="btn sm" data-m="one">☝ Един пръст</button><button class="btn sm" data-m="gyro">📱 Наклон</button></div>
 <div class="stage tall" id="stg"><div class="loading" id="ld">Зареждане на 3D…</div><div class="hud">Време <b id="tm">0:00</b> · Падания <b id="fl">0</b></div>
 <svg class="ovl" id="ov" aria-hidden="true"></svg></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="bar" id="mb"><button class="btn" id="rs">↺ Топчето в началото</button>${id==='maze-grid'?'<button class="btn" id="nm">Нов лабиринт</button>':''}<button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li><b>Две ръце</b> (като в играта): сложи два пръста — ляв и десен. Всеки е една ръкохватка. Вдигнеш ли лявата ръка (пръста нагоре), дъската се накланя надясно и топчето тръгва надясно. Двата пръста нагоре — топчето бяга напред, надолу — към теб.</li>
 <li><b>Един пръст</b>: плъзни накъдето искаш да тръгне топчето. Колкото по-далеч, толкова по-голям наклон.</li>
 <li><b>Наклон</b>: накланяш самия телефон.</li>
 <li>Физиката е като истинската: топчето ускорява по наклона, отскача леко от стените и ако мине през ръба на дупка, тя го дърпа вътре. Дъската се накланя най-много до 9°.</li>
 <li>„Подсказка“ показва пътя за 4 секунди. „Решение“ кара топчето само по пътя.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.textContent=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));let falls=0,won=false;
 const setMode=m=>{mode=m;PV.store.set('tiltMode',m);view.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m))};setMode(mode);
 PV.loadThree().then(init).catch(e=>{$('#ld').textContent=e.message+'. Провери връзката и презареди.'});
 function init(){
  const T=window.THREE,stg=$('#stg');$('#ld').remove();
  const R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;stg.prepend(R.domElement);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.05,30);
  scene.add(new T.HemisphereLight(0xf2f6ff,0xa08a64,.7));const sun=new T.DirectionalLight(0xfff4e0,.75);sun.position.set(.8,2.2,.9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-1,right:1,top:1,bottom:-1,near:.5,far:5});scene.add(sun);
  const sandC=document.createElement('canvas');sandC.width=sandC.height=256;{const c=sandC.getContext('2d');c.fillStyle='#d4bf96';c.fillRect(0,0,256,256);for(let i=0;i<5000;i++){c.fillStyle=Math.random()<.5?'rgba(150,120,80,.18)':'rgba(255,255,255,.3)';c.fillRect(Math.random()*256,Math.random()*256,1.5,1.5)}}
  const sandT=new T.CanvasTexture(sandC);sandT.wrapS=sandT.wrapT=T.RepeatWrapping;sandT.repeat.set(10,10);
  const ground=new T.Mesh(new T.PlaneGeometry(12,12),new T.MeshStandardMaterial({map:sandT,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.9;ground.receiveShadow=true;scene.add(ground);
  const board=new T.Group();board.position.y=0;scene.add(board);
  const TH=0.03;let slab,top,wallsMesh,ballM,trail;
  const ballTexC=document.createElement('canvas');ballTexC.width=128;ballTexC.height=64;{const c=ballTexC.getContext('2d');c.fillStyle='#f6f3ea';c.fillRect(0,0,128,64);c.fillStyle='#d9472b';c.fillRect(0,28,128,8);c.fillRect(60,0,8,64)}
  ballM=new T.Mesh(new T.SphereGeometry(BR,32,20),new T.MeshStandardMaterial({map:new T.CanvasTexture(ballTexC),roughness:.35}));ballM.castShadow=true;board.add(ballM);
  trail=new T.Line(new T.BufferGeometry(),new T.LineDashedMaterial({color:0xffd24a,dashSize:.02,gapSize:.012}));board.add(trail);trail.visible=false;
  function boxesGeo(list){// list of [x,y,len,angle] walls → merged box geometry
   const pos=[],nor=[],idx=[];let base=0;
   for(const[ax,ay,bx,by]of list){const dx=bx-ax,dy=by-ay,l=Math.hypot(dx,dy)+HT*2;if(l<1e-6)continue;const ux=dx/(l-HT*2||1),uy=dy/(l-HT*2||1),cx=(ax+bx)/2,cy=(ay+by)/2;
    const corners=[];for(const sx of[-1,1])for(const sy of[-1,1])for(const sz of[0,1]){const lx=sx*l/2,ly=sy*HT;corners.push([cx+ux*lx-uy*ly,sz*WH,-(cy+uy*lx+ux*ly)])}
    const F=[[0,1,3,2,[-ux,0,uy]],[4,6,7,5,[ux,0,-uy]],[0,4,5,1,[uy,0,ux]],[2,3,7,6,[-uy,0,-ux]],[1,5,7,3,[0,1,0]]];
    for(const[a,b,c,d,n]of F){for(const v of[a,b,c,d]){pos.push(...corners[v]);nor.push(...n)}idx.push(base,base+1,base+2,base,base+2,base+3);base+=4}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(idx);return g}
  function drawTex(){const cw=1024,ch=Math.round(1024*L.D/L.W),c=document.createElement('canvas');c.width=cw;c.height=ch;const x=c.getContext('2d');
   const P=(px,py)=>[(px+L.W/2)/L.W*cw,(L.D/2-py)/L.D*ch],S=v=>v/L.W*cw;
   // base paint
   if(L.theme==='rings'){x.fillStyle='#2b6cb0';x.fillRect(0,0,cw,ch);const[cx0,cy0]=P(0,0);
    const cols=['#f6d55c','#ed553b','#3caea3','#20639b','#f6d55c','#173f5f'];for(let k=5;k>=0;k--){const r=k===5?L.OUT:L.RS[k];x.beginPath();x.arc(cx0,cy0,S(r),0,7);x.fillStyle=cols[k];x.fill()}
    x.fillStyle='rgba(255,255,255,.12)';for(let k=0;k<5;k++){x.font=`bold ${S(.03)}px sans-serif`;x.textAlign='center';const r=(k===4?(L.RS[4]+L.OUT)/2:(L.RS[k]+L.RS[k+1])/2);const[a,b]=P(r*Math.cos(-2.9),r*Math.sin(-2.9));x.fillStyle='rgba(255,255,255,.55)';x.fillText(String(5-k),a,b+S(.01))}}
   else if(L.theme==='snake'){x.fillStyle='#3d7a46';x.fillRect(0,0,cw,ch);for(let i=0;i<900;i++){x.fillStyle=`rgba(${Math.random()<.5?'20,60,30':'90,150,80'},.25)`;const[a,b]=P((Math.random()-.5)*L.W,(Math.random()-.5)*L.D);x.beginPath();x.arc(a,b,S(.008),0,7);x.fill()}
    // snake body (channel)
    x.lineCap='round';x.lineJoin='round';x.strokeStyle='#e8c25a';x.lineWidth=S(L.HW*2);x.beginPath();L.pts.forEach((p,i)=>{const[a,b]=P(...p);i?x.lineTo(a,b):x.moveTo(a,b)});x.stroke();
    x.strokeStyle='rgba(150,90,20,.35)';x.lineWidth=S(.004);for(let i=2;i<L.pts.length-2;i+=2){const[a,b]=P(...L.pts[i]);x.beginPath();x.arc(a,b,S(.03),.3,2.8);x.stroke()}
    // head
    const e=L.pts[L.pts.length-1],[hx,hy]=P(e[0]+.04,e[1]);x.fillStyle='#e8c25a';x.strokeStyle='#5a3a10';x.lineWidth=S(.006);x.beginPath();x.ellipse(hx,hy,S(.075),S(.07),0,0,7);x.fill();x.stroke();
    x.fillStyle='#fff';x.beginPath();x.arc(hx+S(.02),hy-S(.04),S(.014),0,7);x.fill();x.fillStyle='#111';x.beginPath();x.arc(hx+S(.024),hy-S(.04),S(.007),0,7);x.fill();
    x.fillStyle='#c0392b';x.beginPath();x.moveTo(hx+S(.07),hy);x.lineTo(hx+S(.11),hy-S(.012));x.lineTo(hx+S(.1),hy);x.lineTo(hx+S(.11),hy+S(.012));x.fill();
    x.fillStyle='#5a3a10';x.beginPath();const t0=P(...L.pts[0]);x.moveTo(t0[0],t0[1]);x.lineTo(t0[0]-S(.06),t0[1]-S(.03));x.lineTo(t0[0]-S(.05),t0[1]+S(.03));x.fill()}
   else{x.fillStyle='#d9b98a';x.fillRect(0,0,cw,ch);for(let i=0;i<60;i++){x.strokeStyle=`rgba(120,80,40,${.05+Math.random()*.08})`;x.lineWidth=S(.002+Math.random()*.004);x.beginPath();const y=Math.random()*ch;x.moveTo(0,y);x.bezierCurveTo(cw*.3,y+Math.random()*20-10,cw*.6,y+Math.random()*20-10,cw,y+Math.random()*16-8);x.stroke()}
}
   // holes
   for(const h of L.holes){const[a,b]=P(h.x,h.y);const gr=x.createRadialGradient(a,b,S(h.r*.2),a,b,S(h.r));gr.addColorStop(0,'#000');gr.addColorStop(.75,'#0d0d0d');gr.addColorStop(1,'#3a3a3a');x.fillStyle=gr;x.beginPath();x.arc(a,b,S(h.r),0,7);x.fill();
    if(h.k==='fake'){x.strokeStyle='#2ecc71';x.lineWidth=S(.006);x.beginPath();x.arc(a,b,S(h.r+.004),0,7);x.stroke()}}
   {const h=L.goal,[a,b]=P(h.x,h.y);const gr=x.createRadialGradient(a,b,S(h.r*.2),a,b,S(h.r));gr.addColorStop(0,'#000');gr.addColorStop(1,'#202020');x.fillStyle=gr;x.beginPath();x.arc(a,b,S(h.r),0,7);x.fill();x.strokeStyle='#2ecc71';x.lineWidth=S(.006);x.beginPath();x.arc(a,b,S(h.r+.004),0,7);x.stroke();
    x.fillStyle='#fff';x.font=`bold ${S(.022)}px sans-serif`;x.textAlign='center';x.fillText('ФИНАЛ',a,b-S(h.r+.012))}
   {const[a,b]=P(L.start.x,L.start.y);x.strokeStyle='rgba(255,255,255,.7)';x.setLineDash([S(.006),S(.006)]);x.lineWidth=S(.004);x.beginPath();x.arc(a,b,S(.026),0,7);x.stroke();x.setLineDash([])}
   const t=new T.CanvasTexture(c);t.anisotropy=4;return t}
  function buildBoard(){
   [slab,top,wallsMesh].forEach(o=>{if(o){board.remove(o);o.geometry.dispose()}});
   slab=new T.Mesh(new T.BoxGeometry(L.W+.04,TH,L.D+.04),new T.MeshStandardMaterial({color:0x8a5a2b,roughness:.8}));slab.position.y=-TH/2-.0005;slab.castShadow=true;slab.receiveShadow=true;board.add(slab);
   top=new T.Mesh(new T.PlaneGeometry(L.W,L.D),new T.MeshStandardMaterial({map:drawTex(),roughness:.7}));top.rotation.x=-Math.PI/2;top.receiveShadow=true;board.add(top);
   const wc={rings:0xf3efe6,snake:0x2c4a22,grid:0x6b3f1d}[L.theme];
   wallsMesh=new T.Mesh(boxesGeo(L.walls),new T.MeshStandardMaterial({color:wc,roughness:.6,side:T.DoubleSide}));wallsMesh.castShadow=true;wallsMesh.receiveShadow=true;board.add(wallsMesh);
   // handles
   board.children.filter(o=>o.userData.handle).forEach(o=>board.remove(o));
   for(const s of[-1,1]){const h=new T.Mesh(new T.CylinderGeometry(.018,.018,.16,16),new T.MeshStandardMaterial({color:0x222222,roughness:.5}));h.rotation.z=Math.PI/2;h.position.set(s*(L.W/2+.1),-.005,0);h.userData.handle=1;board.add(h);
    const a=new T.Mesh(new T.BoxGeometry(.06,.02,.05),new T.MeshStandardMaterial({color:0x555555}));a.position.set(s*(L.W/2+.035),-.005,0);a.userData.handle=1;board.add(a)}
   fitCam();path=null}
  let path=null;
  const fitCam=()=>{const w=stg.clientWidth,h=stg.clientHeight;if(!w)return;cam.aspect=w/h;const vf=cam.fov*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*cam.aspect);
   const need=Math.max((L.W/2+.14)/Math.tan(hf/2),(L.D*.62)/Math.tan(vf/2))*1.02,el=58*Math.PI/180;cam.position.set(0,need*Math.sin(el),need*Math.cos(el));cam.lookAt(0,0,-.02);cam.updateProjectionMatrix()};
  const ro=new ResizeObserver(()=>{const w=stg.clientWidth,h=stg.clientHeight;R.setSize(w,h,false);R.domElement.style.width=w+'px';R.domElement.style.height=h+'px';fitCam()});ro.observe(stg);
  // ---------- state ----------
  const b={x:0,y:0,vx:0,vy:0,z:0,vz:0,st:'roll',q:new T.Quaternion()};
  let tilt={r:0,p:0,vr:0,vp:0},target={r:0,p:0},auto=null,showUntil=0;
  function resetBall(){b.x=L.start.x;b.y=L.start.y;b.vx=b.vy=b.z=b.vz=0;b.st='roll';auto=null}
  function step(dt){
   // board follows the hands with some inertia (critically damped spring)
   const w=14;for(const k of['r','p']){const vk='v'+k;tilt[vk]+=(w*w*(target[k]-tilt[k])-2*w*tilt[vk])*dt;tilt[k]+=tilt[vk]*dt;tilt[k]=Math.max(-MAXT,Math.min(MAXT,tilt[k]))}
   if(b.st!=='roll')return;
   let ax=K*G*Math.sin(tilt.r),ay=K*G*Math.sin(tilt.p);const sp=Math.hypot(b.vx,b.vy);
   if(sp>1e-4){ax-=MUR*G*b.vx/sp;ay-=MUR*G*b.vy/sp}else if(Math.hypot(ax,ay)<MUR*G){ax=ay=0}
   let support=true,inHole=null;
   for(const h of[...L.holes,{...L.goal,k:'goal'}]){const dx=h.x-b.x,dy=h.y-b.y,d=Math.hypot(dx,dy);if(d>=h.r)continue;inHole=h;const e=h.r-d;
    if(e>=BR*.97||b.z>BR*.35){support=false;// inside: falls, constrained by hole wall
     if(d>h.r-BR&&b.z>BR*.3){const nx=-dx/(d||1),ny=-dy/(d||1),vn=b.vx*nx+b.vy*ny;if(vn>0){b.vx-=1.5*vn*nx;b.vy-=1.5*vn*ny}}}
    else{const he=Math.sqrt(BR*BR-e*e),ze=BR-he;if(b.z<ze){b.z=ze;b.vz=0}const pull=K*G*e/Math.max(he,BR*.3);ax+=pull*dx/(d||1);ay+=pull*dy/(d||1)}
    break}
   if(!inHole){b.z=Math.max(0,b.z-0.5*dt);b.vz=0}
   else if(!support){b.vz+=G*dt;b.z+=b.vz*dt}
   b.vx+=ax*dt;b.vy+=ay*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
   if(b.z<BR*.5)for(const w of L.walls){const[x1,y1,x2,y2]=w,dx=x2-x1,dy=y2-y1,l2=dx*dx+dy*dy;let t=l2?((b.x-x1)*dx+(b.y-y1)*dy)/l2:0;t=Math.max(0,Math.min(1,t));
    const px=x1+dx*t,py=y1+dy*t,ex=b.x-px,ey=b.y-py,d=Math.hypot(ex,ey),m=BR+HT;if(d<m&&d>1e-9){const nx=ex/d,ny=ey/d;b.x=px+nx*m;b.y=py+ny*m;const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=(1+REST)*vn*nx;b.vy-=(1+REST)*vn*ny;b.vx*=.98;b.vy*=.98}}}
   // rolling rotation
   const v=new T.Vector3(b.vx,0,-b.vy),s2=v.length();if(s2>1e-6){const ax3=new T.Vector3(0,1,0).cross(v).normalize();b.q.premultiply(new T.Quaternion().setFromAxisAngle(ax3,s2*dt/BR))}
   if(b.z>BR*.8&&inHole){b.st=inHole.k==='goal'?'goal':'fall';b.hole=inHole;onEnd()}}
  function onEnd(){if(b.st==='goal'){if(auto){msg('Ето така — топчето е във финала.','ok');auto=null;return}if(won)return;won=true;const t=tm.stop();PV.markDone(meta.id);msg('Финал!','ok');setTimeout(()=>PV.win(`„${meta.t}“ — за ${PV.fmt(t)}, падания: ${falls}.`,()=>{won=false;falls=0;$('#fl').textContent=0;tm.reset();resetBall()}),500)}
   else{if(!auto){falls++;$('#fl').textContent=falls}msg(b.hole.k==='fake'?'Фалшивата дупка! Топчето се връща в началото.':'Падна в дупка. Топчето се връща в началото.','bad');const wasAuto=!!auto;auto=null;setTimeout(()=>{resetBall();if(wasAuto)msg('Решението се провали от толкова голям наклон — натисни пак.')},900)}}
  // ---------- autopilot ----------
  function autoTarget(){if(!path)path=plan(L);if(!path){auto=null;return}
   let i=auto.i;while(i<path.length-1&&Math.hypot(path[i][0]-b.x,path[i][1]-b.y)<0.03)i++;
   // look ahead: farthest point within 6 cm
   auto.i=i;const p=path[Math.min(path.length-1,i+1)],dx=p[0]-b.x,dy=p[1]-b.y,d=Math.hypot(dx,dy)||1;
   const vmax=0.12,vd=Math.min(vmax,2.2*d+0.03),wx=dx/d*vd,wy=dy/d*vd;
   const axd=4*(wx-b.vx),ayd=4*(wy-b.vy);target.r=Math.max(-MAXT,Math.min(MAXT,Math.asin(Math.max(-1,Math.min(1,axd/(K*G))))));target.p=Math.max(-MAXT,Math.min(MAXT,Math.asin(Math.max(-1,Math.min(1,ayd/(K*G))))))}
  // ---------- input ----------
  const ov=$('#ov'),ptrs=new Map();let gyroT=null;
  const W=()=>stg.clientWidth,H=()=>stg.clientHeight;
  function updateTarget(){if(auto)return;if(mode==='gyro'){if(gyroT){target.r=gyroT.r;target.p=gyroT.p}return}
   const arr=[...ptrs.values()];let r=0,p=0,svg='';
   if(mode==='one'&&arr.length){const a=arr[0],dx=a.x-a.sx,dy=a.y-a.sy,s=Math.min(W(),H())*.28;r=Math.max(-1,Math.min(1,dx/s))*MAXT;p=Math.max(-1,Math.min(1,-dy/s))*MAXT;
    svg=`<circle cx="${a.sx}" cy="${a.sy}" r="${s}" fill="rgba(0,0,0,.18)" stroke="rgba(255,255,255,.6)" stroke-width="2"/><line x1="${a.sx}" y1="${a.sy}" x2="${a.sx+Math.max(-s,Math.min(s,dx))}" y2="${a.sy+Math.max(-s,Math.min(s,dy))}" stroke="#ffd24a" stroke-width="5" stroke-linecap="round"/><circle cx="${a.sx+Math.max(-s,Math.min(s,dx))}" cy="${a.sy+Math.max(-s,Math.min(s,dy))}" r="16" fill="#ffd24a"/>`}
   else if(mode==='two'){let hl=0,hr=0;const s=H()*.3;for(const a of arr){const v=Math.max(-1,Math.min(1,-(a.y-a.sy)/s));if(a.side<0)hl=v;else hr=v}
    // handle heights → board angles. Handles 1.3 m apart; ±1 ≈ ±10 cm
    r=Math.max(-MAXT,Math.min(MAXT,Math.asin((hl-hr)*0.1/1.3)*1.0*(MAXT/Math.asin(0.2/1.3))));p=Math.max(-MAXT,Math.min(MAXT,(hl+hr)/2*MAXT));
    const g=(x,v,on)=>`<rect x="${x-9}" y="${H()*.2}" width="18" height="${H()*.6}" rx="9" fill="rgba(0,0,0,${on?.35:.18})" stroke="rgba(255,255,255,.5)"/><circle cx="${x}" cy="${H()*.5-v*H()*.28}" r="13" fill="${on?'#ffd24a':'rgba(255,255,255,.65)'}"/>`;
    svg=g(16,hl,arr.some(a=>a.side<0))+g(W()-16,hr,arr.some(a=>a.side>0))}
   target.r=r;target.p=p;ov.innerHTML=svg}
  stg.addEventListener('pointerdown',e=>{if(mode==='gyro')return;e.preventDefault();stg.setPointerCapture(e.pointerId);const rc=stg.getBoundingClientRect(),x=e.clientX-rc.left,y=e.clientY-rc.top;
   if(auto){auto=null;msg('Решението спря — продължаваш ти.')}
   ptrs.set(e.pointerId,{sx:x,sy:y,x,y,side:x<W()/2?-1:1});updateTarget()});
  stg.addEventListener('pointermove',e=>{const a=ptrs.get(e.pointerId);if(!a)return;const rc=stg.getBoundingClientRect();a.x=e.clientX-rc.left;a.y=e.clientY-rc.top;updateTarget()});
  const up=e=>{ptrs.delete(e.pointerId);updateTarget()};stg.addEventListener('pointerup',up);stg.addEventListener('pointercancel',up);
  const keys=new Set();view.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){keys.add(e.key);e.preventDefault()}});view.addEventListener('keyup',e=>keys.delete(e.key));stg.tabIndex=0;
  function onGyro(e){if(e.beta==null)return;const land=Math.abs(window.orientation||0)===90;let r=(land?e.beta*Math.sign(window.orientation):e.gamma)*Math.PI/180,p=(land?-e.gamma*Math.sign(window.orientation):-(e.beta-35))*Math.PI/180;gyroT={r:Math.max(-MAXT,Math.min(MAXT,r*.6)),p:Math.max(-MAXT,Math.min(MAXT,p*.6))}}
  view.querySelectorAll('[data-m]').forEach(bt=>bt.onclick=async()=>{const m=bt.dataset.m;if(m==='gyro'){try{if(window.DeviceOrientationEvent&&DeviceOrientationEvent.requestPermission){const r=await DeviceOrientationEvent.requestPermission();if(r!=='granted'){msg('Телефонът не разреши наклона.','bad');return}}
    window.addEventListener('deviceorientation',onGyro);msg('Наклонявай телефона. Дръж го почти хоризонтално.')}catch(err){msg('Наклонът не работи на това устройство.','bad');return}}
   else window.removeEventListener('deviceorientation',onGyro);setMode(m);ptrs.clear();ov.innerHTML='';target.r=target.p=0;if(m!=='gyro')msg(m==='two'?'Сложи два пръста — ляв и десен.':'Плъзни с един пръст накъдето да тръгне топчето.')});
  // ---------- loop ----------
  let last=performance.now();
  function frame(now){if(!document.body.contains(stg)){ro.disconnect();window.removeEventListener('deviceorientation',onGyro);return}
   const dt=Math.min(.05,(now-last)/1000);last=now;
   if(keys.size&&!auto){target.r=(keys.has('ArrowRight')-keys.has('ArrowLeft'))*MAXT*.7;target.p=(keys.has('ArrowUp')-keys.has('ArrowDown'))*MAXT*.7}
   else if(!ptrs.size&&!auto&&mode!=='gyro'){target.r=0;target.p=0}
   else if(mode==='gyro'&&!auto)updateTarget();
   const n=Math.ceil(dt*1000);for(let k=0;k<n;k++){if(auto&&k%5===0)autoTarget();step(dt/n)}
   board.rotation.set(-tilt.p,0,-tilt.r,'XZY');
   ballM.position.set(b.x,BR-b.z,-b.y);ballM.quaternion.copy(b.q);ballM.visible=b.z<BR*2.2;
   if(trail.visible&&now>showUntil)trail.visible=false;
   R.render(scene,cam);requestAnimationFrame(frame)}
  buildBoard();resetBall();requestAnimationFrame(frame);
  msg(mode==='two'?'Сложи два пръста на картината — ляв и десен. Те са ръкохватките.':mode==='one'?'Плъзни с един пръст накъдето да тръгне топчето.':'Натисни „Наклон“, за да разрешиш сензора.');
  $('#rs').onclick=()=>{resetBall();msg('Топчето е в началото.')};
  if($('#nm'))$('#nm').onclick=()=>{seed=Math.floor(Math.random()*1e6);PV.store.set('gridSeed',seed);L=LEVELS[id](seed);buildBoard();resetBall();won=false;falls=0;$('#fl').textContent=0;tm.reset();msg('Нов лабиринт.')};
  $('#hn').onclick=()=>{if(!path)path=plan(L);if(!path){msg('Няма път?!','bad');return}const g=new T.BufferGeometry().setFromPoints(path.map(p=>new T.Vector3(p[0],.006,-p[1])));trail.geometry.dispose();trail.geometry=g;trail.computeLineDistances();trail.visible=true;showUntil=performance.now()+4000;msg('Подсказка: жълтият път, без дупки.','ok')};
  $('#so').onclick=()=>{resetBall();path=path||plan(L);if(!path){msg('Няма път?!','bad');return}auto={i:0};msg('Решение: топчето се кара само. Докосни картината, за да поемеш.');$('#hn').onclick()};
 }
}
['maze-rings','maze-snake','maze-grid'].forEach(k=>window.PVREG(k,mount));
window.__TILT={buildRings,buildSnake,buildGrid,plan};
}
