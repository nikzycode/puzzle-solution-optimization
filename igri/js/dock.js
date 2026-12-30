{
const PV=window.PV;
// The emperor on the beach, as in the show: a 4×4 frame on the sand filled with floating-dock cubes (green lids, orange or
// grey bodies). One cell is 2×2 dock cubes. Pieces: the emperor (2×2 cells, with an emblem), three doubles (2×1) and four
// singles; two cells stay empty. The exit is the middle two cells of the near side, where the green posts stand: push the
// emperor out through it. A push of one block, however far it slides and even round a corner, is one move.
const W=4,H=4,U=.5,CB=U/2,BH=.2,FL=.022,START='EEHHEESSHHSSHH..';
const SZ={E:[2,2],H:[2,1],S:[1,1]};
const cellsOf=(t,x,y)=>{const[w,h]=SZ[t],o=[];for(let dy=0;dy<h;dy++)for(let dx=0;dx<w;dx++)o.push((y+dy)*W+x+dx);return o};
function decode(k){const seen=new Uint8Array(16),ps=[];for(let i=0;i<16;i++){if(seen[i]||k[i]==='.')continue;const t=k[i],x=i%W,y=(i/W)|0;for(const c of cellsOf(t,x,y))seen[c]=1;ps.push({t,x,y})}return ps}
const isGoal=k=>k[9]==='E'&&k[10]==='E'&&k[13]==='E'&&k[14]==='E';
const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
function reach(g,p){const[w,h]=SZ[p.t],own=new Set(cellsOf(p.t,p.x,p.y));
 const free=(x,y)=>{if(x<0||y<0||x+w>W||y+h>H)return false;for(const i of cellsOf(p.t,x,y))if(g[i]!=='.'&&!own.has(i))return false;return true};
 const par=new Map([[p.x+','+p.y,null]]),q=[[p.x,p.y]];
 for(let qi=0;qi<q.length;qi++){const[x,y]=q[qi];for(const[dx,dy]of DIRS){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(par.has(k)||!free(nx,ny))continue;par.set(k,x+','+y);q.push([nx,ny])}}
 return par}
function nbrs(k){const g=k.split(''),out=[];
 for(const p of decode(g)){const par=reach(g,p);if(par.size<2)continue;const c0=cellsOf(p.t,p.x,p.y);
  for(const pos of par.keys()){const[nx,ny]=pos.split(',').map(Number);if(nx===p.x&&ny===p.y)continue;const ng=g.slice();for(const i of c0)ng[i]='.';for(const i of cellsOf(p.t,nx,ny))ng[i]=p.t;
   const path=[];let c=pos;while(par.get(c)){path.push(c.split(',').map(Number));c=par.get(c)}
   out.push({k:ng.join(''),fx:p.x,fy:p.y,tx:nx,ty:ny,path:path.reverse()})}}
 return out}
// every position reachable from the show's start, with its distance (in moves) to the exit
const DIST=(()=>{const comp=new Set([START]);let q=[START];while(q.length){const nq=[];for(const k of q)for(const n of nbrs(k))if(!comp.has(n.k)){comp.add(n.k);nq.push(n.k)}q=nq}
 const d=new Map();let fr=[...comp].filter(isGoal);fr.forEach(k=>d.set(k,0));let n=0;
 while(fr.length){n++;const nf=[];for(const k of fr)for(const m of nbrs(k))if(!d.has(m.k)){d.set(m.k,n);nf.push(m.k)}fr=nf}return d})();
const bestMove=k=>{const d=DIST.get(k);if(!d)return null;return nbrs(k).find(n=>DIST.get(n.k)===d-1)||null};
// ---------- textures (original art) ----------
function cnv(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
const ribs=(base,dark,lite)=>cnv(128,128,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let x=6;x<w;x+=16){g.fillStyle=dark;g.fillRect(x,8,5,h-16);g.fillStyle=lite;g.fillRect(x+5,8,2,h-16)}
 g.fillStyle=dark;g.fillRect(0,0,w,5);g.fillRect(0,h-6,w,6);for(let i=0;i<500;i++){g.fillStyle='rgba(0,0,0,.05)';g.fillRect(Math.random()*w,Math.random()*h,2,2)}});
function emblem(){return cnv(512,512,(g,w)=>{const c=w/2;
 g.fillStyle='#f4efe4';g.beginPath();g.arc(c,c,250,0,7);g.fill();g.fillStyle='#7d1414';g.beginPath();g.arc(c,c,232,0,7);g.fill();
 g.strokeStyle='#e9c46a';g.lineWidth=8;g.beginPath();g.arc(c,c,212,0,7);g.stroke();
 // crown
 g.fillStyle='#f2c14e';g.strokeStyle='#5a3a06';g.lineWidth=7;g.beginPath();
 g.moveTo(140,330);g.lineTo(120,180);g.lineTo(190,250);g.lineTo(256,140);g.lineTo(322,250);g.lineTo(392,180);g.lineTo(372,330);g.closePath();g.fill();g.stroke();
 g.fillRect(140,338,232,34);g.strokeRect(140,338,232,34);
 for(const[x,y,r]of[[120,172,16],[256,130,18],[392,172,16]]){g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke()}
 for(const[x,col]of[[190,'#2f7fd1'],[256,'#d63c3c'],[322,'#2fa35a']]){g.fillStyle=col;g.beginPath();g.arc(x,300,15,0,7);g.fill();g.stroke()}
 g.fillStyle='#f4efe4';g.font='bold 44px system-ui,sans-serif';g.textAlign='center';g.fillText('ИМПЕРАТОР',c,430);
 for(const a of[-.5,.5]){g.save();g.translate(c+Math.sin(a)*170,c-Math.cos(a)*170);g.fillStyle='#e9c46a';g.beginPath();for(let i=0;i<10;i++){const r=i%2?7:17,t=i*Math.PI/5;g.lineTo(Math.sin(t)*r,-Math.cos(t)*r)}g.fill();g.restore()}})}
function exitMat(){return cnv(256,192,(g,w,h)=>{g.fillStyle='#f1ece2';g.fillRect(0,0,w,h);g.fillStyle='#d83a2e';for(let x=-h;x<w;x+=36){g.beginPath();g.moveTo(x,0);g.lineTo(x+18,0);g.lineTo(x+18+h,h);g.lineTo(x+h,h);g.fill()}
 g.fillStyle='rgba(255,255,255,.92)';g.fillRect(28,52,200,88);g.fillStyle='#b8231a';g.font='bold 46px system-ui,sans-serif';g.textAlign='center';g.fillText('ИЗХОД',128,112);
 g.beginPath();g.moveTo(128,180);g.lineTo(104,150);g.lineTo(152,150);g.fill()})}
function mount(view,meta){
 view.innerHTML=`<div class="pv"><h1>${PV.esc(meta.t)}</h1><p class="goal">Рамка 4×4 на пясъка, пълна с плаващи кубове: императорът (2×2, с короната), 3 двойни и 4 единични блока. Празни са само две полета. Избутай императора навън през отвора — средните две полета между зелените колчета.</p>
 <div class="stage tall" id="stg" style="background:linear-gradient(#bfe2f6 0%,#9fd0ee 55%,#cfe7f3 100%)"><div class="loading" id="ld">Зареждане на 3D…</div><div class="hud">Ходове <b id="mv">0</b> · най-малко <b id="mn">0</b> · Време <b id="tm">0:00</b></div></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm pri" id="sn">Следваща стъпка ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="nw">↺ Отначало</button><button class="btn" id="rn">Друга подредба</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Бутни блок с пръст. Той се плъзга само по празните полета, както в истинската рамка, и може да завие, ако има място.</li>
 <li>Като го пуснеш, блокът застава точно в квадратчето. Всяко бутане на един блок е един ход, колкото и далеч да отиде.</li>
 <li>Императорът е големият блок с короната. Щом стигне двете средни полета до колчетата, излиза навън.</li>
 <li>Началната подредба е като в предаването. „Друга подредба“ дава нова задача, а „Решение“ показва най-краткия път стъпка по стъпка.</li>
 <li>Плъзни по пясъка, за да обиколиш с камерата, а с два пръста приближаваш.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.textContent=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 PV.loadThree().then(init).catch(e=>{$('#ld').textContent=e.message+'. Провери връзката и презареди.'});
 function init(){
  const T=window.THREE,stg=$('#stg');$('#ld').remove();
  const R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));stg.prepend(R.domElement);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.05,120);scene.fog=new T.Fog(0xcfe7f3,18,60);
  scene.add(new T.HemisphereLight(0xeef6ff,0xc2a878,.7));const sun=new T.DirectionalLight(0xfff3dc,.85);sun.position.set(-2.6,5.5,2.2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:.5,far:14});sun.shadow.bias=-.0005;scene.add(sun);
  const sand=cnv(256,256,(g,w,h)=>{g.fillStyle='#e2d2ad';g.fillRect(0,0,w,h);for(let i=0;i<7000;i++){g.fillStyle=Math.random()<.5?'rgba(150,120,80,.16)':'rgba(255,255,255,.32)';g.fillRect(Math.random()*w,Math.random()*h,1.5,1.5)}});
  const st=new T.CanvasTexture(sand);st.wrapS=st.wrapT=T.RepeatWrapping;st.repeat.set(16,10);
  const ground=new T.Mesh(new T.PlaneGeometry(40,26),new T.MeshStandardMaterial({map:st,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.z=5;ground.receiveShadow=true;scene.add(ground);
  const wet=new T.Mesh(new T.PlaneGeometry(80,1.6),new T.MeshStandardMaterial({color:0xb9a27a,roughness:.6}));wet.rotation.x=-Math.PI/2;wet.position.set(0,.002,-8.6);scene.add(wet);
  const seaC=cnv(512,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2a78b0');gr.addColorStop(.75,'#3f97c8');gr.addColorStop(1,'#7cc3dd');g.fillStyle=gr;g.fillRect(0,0,w,h);
   for(let i=0;i<260;i++){const y=Math.pow(Math.random(),.7)*h;g.fillStyle=`rgba(255,255,255,${.12+.4*y/h})`;g.fillRect(Math.random()*w,y,8+Math.random()*30,1.5)}g.fillStyle='rgba(255,255,255,.85)';g.fillRect(0,h-7,w,7)});
  const sea=new T.Mesh(new T.PlaneGeometry(160,60),new T.MeshStandardMaterial({map:new T.CanvasTexture(seaC),roughness:.35,metalness:.1}));sea.rotation.x=-Math.PI/2;sea.position.set(0,.004,-39.4);scene.add(sea);
  // plywood floor and the green frame
  const ply=cnv(256,256,(g,w,h)=>{g.fillStyle='#d9bd8a';g.fillRect(0,0,w,h);for(let i=0;i<90;i++){g.strokeStyle=`rgba(${120+Math.random()*40|0},80,40,.18)`;g.lineWidth=1+Math.random()*2;g.beginPath();let y=Math.random()*h;g.moveTo(0,y);for(let x=0;x<=w;x+=16){y+=(Math.random()-.5)*4;g.lineTo(x,y)}g.stroke()}
   g.strokeStyle='rgba(90,60,30,.35)';g.lineWidth=2;g.strokeRect(1,1,w-2,h-2)});
  const pt=new T.CanvasTexture(ply);pt.wrapS=pt.wrapT=T.RepeatWrapping;pt.repeat.set(2,2);
  const floor=new T.Mesh(new T.BoxGeometry(W*U+.06,FL,H*U+.06),new T.MeshStandardMaterial({map:pt,roughness:.9}));floor.position.y=FL/2;floor.receiveShadow=true;scene.add(floor);
  const frM=new T.MeshStandardMaterial({color:0x45ad4b,roughness:.7}),FT=.07,FH=.09,HW=W*U/2;
  const beam=(sx,sz,x,z)=>{const m=new T.Mesh(new T.BoxGeometry(sx,FH,sz),frM);m.position.set(x,FH/2,z);m.castShadow=m.receiveShadow=true;scene.add(m)};
  beam(W*U+2*FT+.06,FT,0,-HW-.03-FT/2);beam(FT,H*U+.06,-HW-.03-FT/2,0);beam(FT,H*U+.06,HW+.03+FT/2,0);
  const sideL=HW+.03+FT-U;beam(sideL,FT,-U-sideL/2,HW+.03+FT/2);beam(sideL,FT,U+sideL/2,HW+.03+FT/2);
  for(const s of[-1,1]){const m=new T.Mesh(new T.BoxGeometry(.07,.55,.07),frM);m.position.set(s*(U+.035),.275,HW+.03+FT/2);m.castShadow=true;scene.add(m);
   const f=new T.Mesh(new T.PlaneGeometry(.16,.1),new T.MeshStandardMaterial({color:0xd83a2e,side:T.DoubleSide,roughness:.8}));f.position.set(s*(U+.035)+s*.085,.5,HW+.03+FT/2);scene.add(f)}
  const mat=new T.Mesh(new T.PlaneGeometry(2*U+.1,.75),new T.MeshStandardMaterial({map:new T.CanvasTexture(exitMat()),roughness:.9}));mat.rotation.x=-Math.PI/2;mat.position.set(0,.003,HW+.55);mat.receiveShadow=true;scene.add(mat);
  // dock cubes
  const oT=new T.CanvasTexture(ribs('#e9772b','#c95c19','#f59a52')),gT=new T.CanvasTexture(ribs('#b7bcbd','#979d9f','#d6dadb'));
  const bodyM=[new T.MeshStandardMaterial({map:oT,roughness:.6}),new T.MeshStandardMaterial({map:gT,roughness:.45})];
  const bodyTop=new T.MeshStandardMaterial({color:0x6b6f70,roughness:.7});
  // a piece is its cubes bolted together: tight seams inside a piece, a clear gap between pieces
  const GAP=.042,geoC={};
  function cubeGeo(sz){if(geoC[sz])return geoC[sz];const ls=sz-.012,lr=.03,lh=ls/2,rs=new T.Shape();
   rs.moveTo(-lh+lr,-lh);rs.lineTo(lh-lr,-lh);rs.quadraticCurveTo(lh,-lh,lh,-lh+lr);rs.lineTo(lh,lh-lr);rs.quadraticCurveTo(lh,lh,lh-lr,lh);rs.lineTo(-lh+lr,lh);rs.quadraticCurveTo(-lh,lh,-lh,lh-lr);rs.lineTo(-lh,-lh+lr);rs.quadraticCurveTo(-lh,-lh,-lh+lr,-lh);
   const lid=new T.ExtrudeGeometry(rs,{depth:.022,bevelEnabled:true,bevelThickness:.01,bevelSize:.008,bevelSegments:2,curveSegments:4});lid.rotateX(-Math.PI/2);
   return geoC[sz]={body:new T.BoxGeometry(sz,BH-.03,sz),lid}}
  const lugGeo=new T.CylinderGeometry(.022,.024,.03,12),lugM=new T.MeshStandardMaterial({color:0x2c2f31,roughness:.5});
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const ghostM=new T.MeshBasicMaterial({color:0xffd24a,transparent:true,opacity:.42,depthWrite:false});
  const pieces=decode(START).map((d,i)=>{const[w,h]=SZ[d.t],nx=w*2,nz=h*2,grp=new T.Group(),inner=new T.Group();grp.add(inner);
   const lidM=new T.MeshStandardMaterial({color:0x5bcf56,roughness:.5});
   const pitch=(w*U-GAP)/nx,cg=cubeGeo(Math.round((pitch-.005)*1000)/1000);
   for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){const x=(a+.5-nx/2)*pitch,z=(b+.5-nz/2)*pitch;
    const body=new T.Mesh(cg.body,[...Array(6)].map((_,f)=>f===2||f===3?bodyTop:bodyM[rnd()<.6?0:1]));body.position.set(x,(BH-.03)/2,z);
    const lid=new T.Mesh(cg.lid,lidM);lid.position.set(x,BH-.03+.01,z);for(const m of[body,lid]){m.castShadow=m.receiveShadow=true;m.userData.pi=i;inner.add(m)}}
   for(let a=1;a<nx;a++)for(let b=1;b<nz;b++){const l=new T.Mesh(lugGeo,lugM);l.position.set((a-nx/2)*pitch,BH+.008,(b-nz/2)*pitch);l.userData.pi=i;inner.add(l)}
   if(d.t==='E'){const em=new T.Mesh(new T.CylinderGeometry(.21,.21,.012,48),[new T.MeshStandardMaterial({color:0x5a0f0f}),new T.MeshStandardMaterial({map:new T.CanvasTexture(emblem()),roughness:.6}),new T.MeshStandardMaterial({color:0x5a0f0f})]);
    em.position.set(0,BH+.03,0);em.rotation.y=Math.PI;em.castShadow=true;em.userData.pi=i;inner.add(em)}
   const gh=new T.Mesh(new T.BoxGeometry(w*U-.02,BH+.02,h*U-.02),ghostM);gh.visible=false;scene.add(gh);
   scene.add(grp);return{i,t:d.t,w,h,x:d.x,y:d.y,grp,inner,lidM,gh,rx:0,rz:0,wob:0,wt:0,wax:0,ws:1,v:0,exit:null}});
  const E=pieces.find(p=>p.t==='E');
  const wx=p=>(p.x+p.w/2-W/2)*U,wz=p=>(p.y+p.h/2-H/2)*U;
  // state
  let moves=0,won=false,solMode=false,busy=false,held=null,hint=null,startKey=START;
  function grid(skip){const g=new Int8Array(16).fill(-1);for(const p of pieces){if(p===skip||p.exit)continue;for(const c of cellsOf(p.t,Math.round(p.x),Math.round(p.y)))g[c]=p.i}return g}
  const key=()=>{const g=Array(16).fill('.');for(const p of pieces)if(!p.exit)for(const c of cellsOf(p.t,Math.round(p.x),Math.round(p.y)))g[c]=p.t;return g.join('')};
  function limits(p,ax,pr){const g=grid(p),free=(c,r)=>c>=0&&c<W&&r>=0&&r<H&&g[r*W+c]<0;
   if(ax===0){const ok=c=>{for(let r=pr;r<pr+p.h;r++)if(!free(c,r))return false;return true};let lo=Math.floor(p.x+1e-6),hi=Math.ceil(p.x-1e-6);while(lo-1>=0&&ok(lo-1))lo--;while(hi+p.w<W&&ok(hi+p.w))hi++;return[lo,hi]}
   const ok=r=>{for(let c=pr;c<pr+p.w;c++)if(!free(c,r))return false;return true};let lo=Math.floor(p.y+1e-6),hi=Math.ceil(p.y-1e-6);while(lo-1>=0&&ok(lo-1))lo--;while(hi+p.h<H&&ok(hi+p.h))hi++;return[lo,hi]}
  // move p toward (tx,ty) through free cells, at most `bud` cells of travel; returns {d:travel, hit:stopped by a block}
  function slide(p,tx,ty,bud){let d=0,hit=false;
   for(let it=0;it<80&&bud>1e-4;it++){const dx=tx-p.x,dy=ty-p.y;if(Math.abs(dx)<1e-3&&Math.abs(dy)<1e-3)break;
    const ord=Math.abs(dx)>=Math.abs(dy)?[0,1]:[1,0];let ok=false;
    for(const ax of ord){const dd=ax?dy:dx;if(Math.abs(dd)<1e-3)continue;const perp=ax?p.x:p.y,pr=Math.round(perp);if(Math.abs(perp-pr)>.24)continue;
     const[lo,hi]=limits(p,ax,pr),cur=ax?p.y:p.x,nv=Math.max(lo,Math.min(hi,cur+Math.sign(dd)*Math.min(Math.abs(dd),bud,.05)));
     if(Math.abs(nv-cur)<1e-5){hit=true;continue}
     if(ax){p.x=pr;p.y=nv}else{p.y=pr;p.x=nv}bud-=Math.abs(nv-cur);d+=Math.abs(nv-cur);p.lastAx=ax;p.lastS=Math.sign(nv-cur);ok=true;hit=false;break}
    if(!ok){// line the block up on the other axis so it can turn the corner
     for(const ax of ord){const perp=ax?p.x:p.y,pr=Math.round(perp);if(Math.abs(perp-pr)<1e-4)continue;const s=Math.min(Math.abs(pr-perp),bud,.05)*Math.sign(pr-perp);if(ax)p.x+=s;else p.y+=s;bud-=Math.abs(s);d+=Math.abs(s);ok=true;break}}
    if(!ok)break}
   return{d,hit}}
  function bump(p,v){if(v<1.2)return;p.wob=Math.min(.05,v*.009);p.wt=0;p.wax=p.lastAx;p.ws=p.lastS||1;dust(p,v)}
  // sand dust
  const dC=cnv(64,64,(g)=>{const gr=g.createRadialGradient(32,32,2,32,32,30);gr.addColorStop(0,'rgba(236,222,190,.9)');gr.addColorStop(1,'rgba(236,222,190,0)');g.fillStyle=gr;g.fillRect(0,0,64,64)});
  const dM=new T.SpriteMaterial({map:new T.CanvasTexture(dC),transparent:true,depthWrite:false}),puffs=[];
  for(let i=0;i<40;i++){const s=new T.Sprite(dM.clone());s.visible=false;scene.add(s);puffs.push({s,t:9,vx:0,vy:0,vz:0})}
  let pi0=0;function dust(p,v){const n=Math.min(6,2+v|0);for(let k=0;k<n;k++){const q=puffs[pi0++%puffs.length],ax=p.lastAx,sg=p.lastS||1;
   const ex=ax?wx(p)+(Math.random()-.5)*p.w*U:wx(p)+sg*p.w*U/2,ez=ax?wz(p)+sg*p.h*U/2:wz(p)+(Math.random()-.5)*p.h*U;
   q.s.position.set(ex,.04,ez);q.vx=(Math.random()-.5)*.3+(ax?0:sg*.3);q.vz=(Math.random()-.5)*.3+(ax?sg*.3:0);q.vy=.25+Math.random()*.25;q.t=0;q.s.visible=true}}
  function setHUD(){$('#mv').textContent=moves}
  function place(k){const ps=decode(k),by={};ps.forEach(d=>(by[d.t]=by[d.t]||[]).push(d));const used={};
   for(const p of pieces){const d=by[p.t][used[p.t]=(used[p.t]||0)];used[p.t]++;p.x=d.x;p.y=d.y;p.exit=null;p.wob=0;p.v=0;p.auto=null;p.snap=null;p.gh.visible=false;p.grp.position.set(wx(p),FL,wz(p))}}
  function reset(k){if(busy)return;startKey=k;place(k);moves=0;won=false;held=null;hideHint();setHUD();tm.reset();$('#mn').textContent=DIST.get(k)}
  function hideHint(){if(hint){hint.p.gh.visible=false;hint=null}}
  function settled(p){p.x=Math.round(p.x);p.y=Math.round(p.y);if(p.x!==p.ox||p.y!==p.oy){moves++;setHUD()}checkWin()}
  function checkWin(){if(won||!isGoal(key()))return;won=true;const t=tm.stop();E.exit={t:0};hideHint();
   if(solMode){msg(`Императорът е навън за ${moves} хода.`,'ok');solShow()}
   else{PV.markDone(meta.id);msg(`Браво! Императорът излезе за ${moves} хода`+(moves<=DIST.get(startKey)?' — най-краткият път!':` (може и с ${DIST.get(startKey)}).`),'ok');
    setTimeout(()=>PV.win(`Императорът е навън — ${moves} хода за ${PV.fmt(t)}.`,()=>reset(startKey)),1500)}}
  // camera
  let az=0,el=.9,dist=4.2,camGo=null;const look=new T.Vector3(0,0,.42);
  const placeCam=()=>{cam.position.set(look.x+dist*Math.sin(az)*Math.cos(el),look.y+dist*Math.sin(el),look.z+dist*Math.cos(az)*Math.cos(el));cam.lookAt(look)};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  // input
  const ray=new T.Raycaster(),ptr=new T.Vector2(),pl=new T.Plane(new T.Vector3(0,1,0),-BH);
  const setPtr=e=>{const r=stg.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ptr,cam)};
  const hitPl=()=>{const v=new T.Vector3();return ray.ray.intersectPlane(pl,v)?v:null};
  const pick=()=>{const h=ray.intersectObjects(pieces.map(p=>p.grp),true)[0];return h&&h.object.userData.pi!=null?pieces[h.object.userData.pi]:null};
  const ptrs=new Map();let drag=null,pinch=null;
  stg.addEventListener('pointerdown',e=>{e.preventDefault();try{stg.setPointerCapture(e.pointerId)}catch(_){}ptrs.set(e.pointerId,[e.clientX,e.clientY]);
   if(ptrs.size===2&&!held){const[a,b]=[...ptrs.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,dist};drag=null;return}
   if(ptrs.size>1)return;setPtr(e);const p=pick();
   if(p&&!p.exit&&!won&&!solMode&&!busy&&!p.snap){const h=hitPl();if(h){held=p;p.ox=Math.round(p.x);p.oy=Math.round(p.y);p.off=[p.x-(h.x/U+W/2),p.y-(h.z/U+H/2)];p.tgt=[p.x,p.y];hideHint();drag={piece:true};return}}
   drag={orbit:true,x:e.clientX,y:e.clientY,az,el,moved:false}});
  stg.addEventListener('pointermove',e=>{if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,[e.clientX,e.clientY]);
   if(pinch){if(ptrs.size>=2){const[a,b]=[...ptrs.values()];dist=clamp(pinch.dist*pinch.d/(Math.hypot(a[0]-b[0],a[1]-b[1])||1),2.6,8)}return}
   if(!drag)return;
   if(drag.piece&&held){setPtr(e);const h=hitPl();if(h)held.tgt=[h.x/U+W/2+held.off[0],h.z/U+H/2+held.off[1]];return}
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)>6)drag.moved=true;if(!drag.moved)return;
   camGo=null;az=clamp(drag.az-dx/stg.clientWidth*3,-1.3,1.3);el=clamp(drag.el+dy/stg.clientHeight*2,.3,1.45)});
  const up=e=>{ptrs.delete(e.pointerId);if(pinch){if(ptrs.size<2)pinch=null;drag=null;return}drag=null;
   if(held){const p=held;held=null;p.snap=[Math.round(p.x),Math.round(p.y)]}};
  stg.addEventListener('pointerup',up);stg.addEventListener('pointercancel',up);
  stg.addEventListener('wheel',e=>{e.preventDefault();dist=clamp(dist*Math.exp(e.deltaY*.001),2.6,8)},{passive:false});
  // hint and solution
  function pieceAt(x,y){return pieces.find(p=>!p.exit&&Math.round(p.x)===x&&Math.round(p.y)===y)}
  $('#hn').onclick=()=>{if(won||solMode||busy||held)return;const m=bestMove(key());if(!m)return;const p=pieceAt(m.fx,m.fy);hideHint();
   hint={p,until:performance.now()+5000};p.gh.position.set((m.tx+p.w/2-W/2)*U,FL+BH/2,(m.ty+p.h/2-H/2)*U);p.gh.visible=true;
   msg(`Подсказка: бутни светналия ${p.t==='E'?'император':p.t==='H'?'двоен блок':'единичен блок'} до жълтото място. До изхода остават ${DIST.get(key())} хода.`,'ok')};
  function solStep(cb){const m=bestMove(key());if(!m||busy){cb&&cb();return}const p=pieceAt(m.fx,m.fy);busy=true;p.ox=m.fx;p.oy=m.fy;p.auto={path:m.path,i:0,cb:()=>{busy=false;settled(p);cb&&cb()}}}
  function solShow(){const k=key(),d=won?0:DIST.get(k);$('#sbl').textContent=won?'Готово — императорът е навън.':`Остават ${d} хода · направени ${moves}`;$('#sn').disabled=$('#sa').disabled=won}
  $('#so').onclick=()=>{if(won||held)return;solMode=true;hideHint();$('#sb').classList.add('on');$('#mb').hidden=true;msg('Натискай „Следваща стъпка“ — всеки път се бута по един блок по най-краткия път.');solShow()};
  $('#sn').onclick=()=>{if(busy)return;solStep(solShow)};
  $('#sa').onclick=()=>{if(busy)return;(function go(){if(!solMode||won){solShow();return}solStep(()=>{solShow();setTimeout(go,120)})})()};
  $('#sx').onclick=()=>{solMode=false;$('#sb').classList.remove('on');$('#mb').hidden=false;msg(won?'Готово.':'Продължаваш ти.')};
  $('#nw').onclick=()=>{if(busy)return;if(solMode)$('#sx').click();reset(START);msg('Подредбата е като в предаването — императорът е заседнал горе.')};
  const pool=[...DIST].filter(([k,d])=>d>=14&&k!==START).map(([k])=>k);
  $('#rn').onclick=()=>{if(busy)return;if(solMode)$('#sx').click();const k=pool[Math.floor(Math.random()*pool.length)];reset(k);msg(`Нова подредба — може да се реши с ${DIST.get(k)} хода.`)};
  // loop
  let cw=0,ch=0,last=performance.now();
  function frame(now){if(!document.body.contains(R.domElement))return;const dt=Math.min(.04,(now-last)/1000);last=now;
   if(hint&&now>hint.until)hideHint();
   for(const p of pieces){let r=null;
    if(p===held){r=slide(p,p.tgt[0],p.tgt[1],7*dt)}
    else if(p.snap){r=slide(p,p.snap[0],p.snap[1],4*dt);if(Math.abs(p.x-p.snap[0])<1e-3&&Math.abs(p.y-p.snap[1])<1e-3){p.snap=null;settled(p)}}
    else if(p.auto){const a=p.auto,wp=a.path[a.i];r=slide(p,wp[0],wp[1],3.2*dt);if(Math.abs(p.x-wp[0])<1e-3&&Math.abs(p.y-wp[1])<1e-3){a.i++;if(a.i>=a.path.length){p.auto=null;r={d:0,hit:true};p.v=Math.max(p.v,1.6);a.cb()}}}
    if(r){const v=r.d/dt;if(r.hit&&p.v>1.2)bump(p,p.v);p.v=v}
    if(p.exit){const x=p.exit;x.t+=dt;const sp=Math.min(1.6,x.t*2.2);p.y+=sp*dt;if(p.y>H+1.6)p.y=H+1.6}
    const tx=wx(p),tz=wz(p),gp=p.grp.position,k=1-Math.exp(-dt*28);gp.x+=(tx-gp.x)*k;gp.z+=(tz-gp.z)*k;
    let y=FL;if(p.exit&&p.y>H-.02){const out=p.y-(H-.02);y=Math.max(0,FL-out*.25)}gp.y=y;
    // wobble after a knock, lift when held
    p.wt+=dt;const wb=p.wob*Math.sin(p.wt*26)*Math.exp(-p.wt*5),lift=p===held?.012:0;
    p.inner.rotation.set(p.wax===1?wb*p.ws:0,0,p.wax===0?-wb*p.ws:0);p.inner.position.y+=(lift-p.inner.position.y)*k;
    const fl=hint&&hint.p===p&&Math.floor(now/220)%2===0;p.lidM.emissive.setHex(fl?0x5a4300:p===held?0x1e3a12:0)}
   for(const q of puffs)if(q.t<1){q.t+=dt*1.3;q.s.position.x+=q.vx*dt;q.s.position.y+=q.vy*dt;q.s.position.z+=q.vz*dt;q.vy*=.96;const s=.08+q.t*.22;q.s.scale.set(s,s,s);q.s.material.opacity=.7*(1-q.t);if(q.t>=1)q.s.visible=false}
   if(camGo){const c=1-Math.exp(-dt*2.5);az+=(camGo.az-az)*c;el+=(camGo.el-el)*c;dist+=(camGo.dist-dist)*c;if(Math.abs(camGo.dist-dist)<.005)camGo=null}
   placeCam();const w=stg.clientWidth,h=stg.clientHeight;if(w!==cw||h!==ch){cw=w;ch=h;R.setSize(w,h,false);R.domElement.style.width='100%';R.domElement.style.height='100%';cam.aspect=w/h;
    // fit the frame into narrow (phone) screens
    const fitD=(2.6/2)/Math.tan(Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect))*1.05;dist=clamp(Math.max(3.6,fitD),2.6,8);cam.updateProjectionMatrix()}
   R.render(scene,cam);requestAnimationFrame(frame)}
  reset(START);requestAnimationFrame(frame);
  msg('Подредбата е като в предаването: императорът е заседнал горе вляво. Избутай го през изхода долу в средата.');
  view.__dock={pieces,key,DIST,START,bestMove,isGoal,get moves(){return moves},get won(){return won},
   scr(x,y,z){const v=new T.Vector3(x,y,z).project(cam),r=stg.getBoundingClientRect();return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]},
   cellW:(x,y)=>[(x+.5-W/2)*U,FL+BH,(y+.5-H/2)*U],setCam(a,b,c){az=a;el=b;dist=c},solStep:cb=>solStep(cb)};
 }
}
window.PVREG('dock',mount);
}
