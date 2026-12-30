{
const PV=window.PV;
// Square pyramid (base 4 x 4, height H). A horizontal cut at HC gives the top piece; the lower frustum is cut by planes
// through the apex. Every plane through the apex meets the base in a chord, so each lower piece is the frustum of a cone
// over one region of the base.
const H=3.2,HC=1.45,HALF=2,S=1-HC/H;
const CHORDS=[[[-2,-0.6],[2,1.0]],[[-0.4,-2],[0.9,2]],[[-2,1.3],[0.5,2]]];
function split(poly,a,b){const d=p=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);const L=[],R=[];
 for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],dp=d(p),dq=d(q);if(dp>=0)L.push(p);if(dp<=0)R.push(p);
  if(dp*dq<0){const t=dp/(dp-dq),x=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];L.push(x);R.push(x)}}
 const area=P=>Math.abs(P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-q[0]*p[1]},0))/2;
 return[L,R].filter(P=>P.length>=3&&area(P)>1e-3)}
function regions(){let ps=[[[-HALF,-HALF],[HALF,-HALF],[HALF,HALF],[-HALF,HALF]]];for(const[a,b]of CHORDS)ps=ps.flatMap(P=>split(P,a,b));
 // drop duplicate consecutive points
 return ps.map(P=>P.filter((p,i)=>{const q=P[(i+1)%P.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>1e-6}))}
// convex polyhedron as list of faces (arrays of [x,y,z]); returns faces + centroid
function lowerPiece(B){const bot=B.map(([x,z])=>[x,0,z]),top=B.map(([x,z])=>[x*S,HC,z*S]);const F=[bot.slice().reverse(),top];for(let i=0;i<B.length;i++){const j=(i+1)%B.length;F.push([bot[i],bot[j],top[j],top[i]])}return F}
function topPiece(){const h=HALF*S,q=[[-h,HC,-h],[h,HC,-h],[h,HC,h],[-h,HC,h]],A=[0,H,0];const F=[q.slice()];for(let i=0;i<4;i++)F.push([q[i],q[(i+1)%4],A]);return F}
const NAMES=['Връх'];
function mount(view,meta){
 view.innerHTML=`<div class="pv"><h1>${PV.esc(meta.t)}</h1><p class="goal">Квадратна пирамида от тежки части: долната половина е нарязана с разрези, които сочат към върха, а върхът е отделна част. Нареди долните части върху основата, после сложи върха.</p>
 <div class="stage beach" id="stg"><div class="loading" id="ld">Зареждане на 3D…</div><div class="hud">Сложени <b id="cnt">0</b> от <b id="tot">0</b> · Време <b id="tm">0:00</b></div></div>
 <div class="bar"><button class="btn" id="ol" aria-pressed="false">Контур</button></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm pri" id="sn">Следваща част ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="nw">↺ Разбъркай</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Хвани част с пръст и я влачи по пясъка.</li>
 <li><b>Въртене:</b> около хванатата част се появява жълт пръстен — завърти го с пръст. Или сложи два пръста върху частта и ги завърти в кръг. С мишка: влачи частта с десния бутон.</li>
 <li>Пусни я на мястото ѝ върху основата — ако е завъртяна правилно, ляга вътре и се заключва. Ако не пасва, я избутва обратно.</li>
 <li>Върхът се слага последен — той стъпва върху долните части. Плъзни по празното място, за да обиколиш с поглед.</li>
 <li>„Контур“ показва очертанието на пирамидата. „Подсказка“ показва една част и мястото ѝ. „Решение“ ги слага една по една.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.textContent=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 PV.loadThree().then(init).catch(e=>{$('#ld').textContent=e.message+'. Провери връзката и презареди.'});
 function init(){
  const T=window.THREE,stg=$('#stg');$('#ld').remove();stg.tabIndex=0;
  const R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));stg.prepend(R.domElement);R.shadowMap.enabled=true;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.1,100);
  scene.add(new T.HemisphereLight(0xeef6ff,0xb39a6e,.7));const sun=new T.DirectionalLight(0xfff4e2,.75);sun.position.set(5,9,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:1,far:30});scene.add(sun);
  const cv=document.createElement('canvas');cv.width=cv.height=256;const g2=cv.getContext('2d');g2.fillStyle='#dcc9a0';g2.fillRect(0,0,256,256);for(let i=0;i<6000;i++){g2.fillStyle=Math.random()<.5?'rgba(150,120,80,.18)':'rgba(255,255,255,.35)';g2.fillRect(Math.random()*256,Math.random()*256,1.5,1.5)}
  const st=new T.CanvasTexture(cv);st.wrapS=st.wrapT=T.RepeatWrapping;st.repeat.set(10,10);
  const ground=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshStandardMaterial({map:st,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const plate=new T.Mesh(new T.BoxGeometry(4.5,.06,4.5),new T.MeshStandardMaterial({color:0x2f6aa8,roughness:.8}));plate.position.y=-.025;plate.receiveShadow=true;scene.add(plate);
  const blue=new T.MeshStandardMaterial({color:0x9fd6f2,roughness:.55,flatShading:true}),red=new T.MeshStandardMaterial({color:0xd8321f,roughness:.6});
  // build pieces
  const defs=regions().map(B=>({faces:lowerPiece(B),B,top:false}));defs.push({faces:topPiece(),top:true});
  const pieces=defs.map((d,i)=>{let cx=0,cz=0,n=0;d.faces.flat().forEach(p=>{cx+=p[0];cz+=p[2];n++});cx/=n;cz/=n;const cy=d.top?HC:0;
   const pos=[],nv=[];const cen=[cx,d.faces.flat().reduce((s,p)=>s+p[1],0)/n,cz];
   for(const F of d.faces){// fix winding so the normal points away from the centroid
    const a=F[0],b=F[1],c=F[2],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],nn=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const fc=F.reduce((s,p)=>[s[0]+p[0]/F.length,s[1]+p[1]/F.length,s[2]+p[2]/F.length],[0,0,0]);const out=(fc[0]-cen[0])*nn[0]+(fc[1]-cen[1])*nn[1]+(fc[2]-cen[2])*nn[2]>0;const P=out?F:F.slice().reverse();
    for(let k=1;k<P.length-1;k++)for(const q of[P[0],P[k],P[k+1]])pos.push(q[0]-cx,q[1]-cy,q[2]-cz)}
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.computeVertexNormals();
   const grp=new T.Group(),mesh=new T.Mesh(geo,blue);mesh.castShadow=mesh.receiveShadow=true;mesh.userData.i=i;grp.add(mesh);
   // red trim on every edge
   const seen=new Set();for(const F of d.faces)for(let k=0;k<F.length;k++){const p=F[k],q=F[(k+1)%F.length],key=[p,q].map(v=>v.map(x=>x.toFixed(3)).join(',')).sort().join('|');if(seen.has(key))continue;seen.add(key);
    const a=new T.Vector3(p[0]-cx,p[1]-cy,p[2]-cz),b=new T.Vector3(q[0]-cx,q[1]-cy,q[2]-cz),len=a.distanceTo(b);if(len<1e-3)continue;const cyl=new T.Mesh(new T.CylinderGeometry(.035,.035,len,6),red);cyl.position.copy(a).add(b).multiplyScalar(.5);cyl.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());cyl.castShadow=true;cyl.userData.i=i;grp.add(cyl)}
   const sel=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xffd24a,wireframe:true,transparent:true,opacity:.0}));grp.add(sel);
   let fr=0;for(let k=0;k<pos.length;k+=3)fr=Math.max(fr,Math.hypot(pos[k],pos[k+2]));
   scene.add(grp);return{i,top:d.top,home:new T.Vector3(cx,cy,cz),grp,sel,k:0,placed:false,p:new T.Vector3(),ang:0,fr,tw:false}});
  const NP=pieces.length;$('#tot').textContent=NP;
  // outline ghost
  const ghostGeo=new T.EdgesGeometry(new T.ConeGeometry(HALF*Math.SQRT2,H,4,1).rotateY(Math.PI/4).translate(0,H/2,0));const ghost=new T.LineSegments(ghostGeo,new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.7}));ghost.visible=false;scene.add(ghost);
  const ring=new T.Group(),ringM=new T.MeshBasicMaterial({color:0xffd24a,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false,depthTest:false});
  ring.add(new T.Mesh(new T.RingGeometry(.93,1,64).rotateX(-Math.PI/2),ringM));
  for(let a=0;a<4;a++){const t=new T.Mesh(new T.CircleGeometry(.1,3).rotateX(-Math.PI/2),ringM);const an=a*Math.PI/2+.35;t.position.set(Math.cos(an)*.965,0,Math.sin(an)*.965);t.rotation.y=-an;ring.add(t)}
  ring.visible=false;ring.renderOrder=10;ring.traverse(o=>o.renderOrder=10);scene.add(ring);
  const tgtM=new T.MeshBasicMaterial({color:0xffd24a,transparent:true,opacity:.35,depthWrite:false});let tgt=null;
  // state
  let selI=-1,won=false,solMode=false;
  function scatter(){const order=PV.shuffle(pieces.map(p=>p.i));order.forEach((i,j)=>{const p=pieces[i],a=j/NP*Math.PI*2+.3,r=3.55+(j%2)*.35;p.placed=false;p.k=1+Math.floor(Math.random()*3);p.p.set(Math.cos(a)*r,0,Math.sin(a)*r);p.ang=p.k*Math.PI/2;p.grp.position.copy(p.p);p.grp.rotation.y=p.ang});won=false;selI=-1;tm.reset();count()}
  const count=()=>{$('#cnt').textContent=pieces.filter(p=>p.placed).length};
  const lowerDone=()=>pieces.every(p=>p.top||p.placed);
  // camera
  let az=.6,el=.72,dist=14.5,azv=0;const look=new T.Vector3(0,.9,0);
  const placeCam=()=>{cam.position.set(look.x+dist*Math.sin(az)*Math.cos(el),look.y+dist*Math.sin(el),look.z+dist*Math.cos(az)*Math.cos(el));cam.lookAt(look)};
  // interaction
  const ray=new T.Raycaster(),ptr=new T.Vector2(),gplane=new T.Plane(new T.Vector3(0,1,0),0);let drag=null;
  const setPtr=e=>{const r=stg.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ptr,cam)};
  const ground3=()=>{const v=new T.Vector3();return ray.ray.intersectPlane(gplane,v)?v:null};
  const ptrs=new Map(),ringR=p=>p.fr+.4;let two=null;
  const tw2=()=>{const[a,b]=[...ptrs.values()];return{ang:Math.atan2(b.y-a.y,b.x-a.x),mx:(a.x+b.x)/2,my:(a.y+b.y)/2}};
  const pieceAtScreen=(x,y)=>{let best=-1,bd=1e9;for(const p of pieces){if(p.placed)continue;const v=p.grp.position.clone().project(cam),r=stg.getBoundingClientRect(),sx=r.left+(v.x+1)/2*r.width,sy=r.top+(1-v.y)/2*r.height,d=Math.hypot(sx-x,sy-y);if(d<bd){bd=d;best=p.i}}return bd<90?best:-1};
  const endTwist=i=>{const p=pieces[i];p.tw=false;p.k=((Math.round(p.ang/(Math.PI/2))%4)+4)%4;p.ang=Math.atan2(Math.sin(p.ang),Math.cos(p.ang));
   const inside=Math.abs(p.p.x)<HALF+.3&&Math.abs(p.p.z)<HALF+.3;if(inside&&!drag)drop(i);else msg(p.k%4===0?'Така е завъртяна правилно — сложи я на мястото ѝ.':'')};
  stg.addEventListener('contextmenu',e=>e.preventDefault());
  stg.addEventListener('pointerdown',e=>{e.preventDefault();stg.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});setPtr(e);
   if(ptrs.size===2){if(solMode)return;const s=tw2();let i=drag&&drag.i!=null?drag.i:pieceAtScreen(s.mx,s.my);if(i<0)return;
    if(drag&&drag.i!=null&&drag.moved)drop0(drag.i);selI=i;pieces[i].tw=true;two={i,s};drag=null;return}
   const g0=ground3();if(g0&&selI>=0&&!pieces[selI].placed&&!solMode){const p=pieces[selI],d=Math.hypot(g0.x-p.p.x,g0.z-p.p.z);
    if(Math.abs(d-ringR(p))<.45){p.tw=true;drag={ring:selI,a:Math.atan2(g0.z-p.p.z,g0.x-p.p.x)};return}}
   const hit=ray.intersectObjects(pieces.filter(p=>!p.placed).map(p=>p.grp),true)[0];
   if(hit&&!solMode){const i=hit.object.userData.i;selI=i;const g=ground3();
    if(e.button===2||e.shiftKey){pieces[i].tw=true;drag={spin:i,x:e.clientX}}else drag={i,x:e.clientX,y:e.clientY,moved:false,off:g?pieces[i].p.clone().sub(g):new T.Vector3()};return}
   drag={orbit:true,x:e.clientX,y:e.clientY,az,el}});
  stg.addEventListener('pointermove',e=>{const pr=ptrs.get(e.pointerId);if(pr){pr.x=e.clientX;pr.y=e.clientY}
   if(two&&ptrs.size===2){const s=tw2();let da=s.ang-two.s.ang;da=Math.atan2(Math.sin(da),Math.cos(da));pieces[two.i].ang-=da;two.s=s;return}
   if(!drag)return;
   if(drag.ring!=null){setPtr(e);const g=ground3();if(!g)return;const p=pieces[drag.ring],a=Math.atan2(g.z-p.p.z,g.x-p.p.x);let da=a-drag.a;da=Math.atan2(Math.sin(da),Math.cos(da));p.ang-=da;drag.a=a;return}
   if(drag.spin!=null){pieces[drag.spin].ang+=(e.clientX-drag.x)*.012;drag.x=e.clientX;return}
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>6)drag.moved=true;if(!drag.moved)return;
   if(drag.orbit){az=drag.az-dx/stg.clientWidth*3.5;el=Math.max(.15,Math.min(1.35,drag.el+dy/stg.clientHeight*2.2));return}
   setPtr(e);const g=ground3();if(g){const p=pieces[drag.i];p.p.copy(g.add(drag.off));p.p.y=0;const r=Math.hypot(p.p.x,p.p.z);if(r>9)p.p.multiplyScalar(9/r)}});
  const up=e=>{ptrs.delete(e.pointerId);
   if(two){if(ptrs.size<2){const i=two.i;two=null;endTwist(i);drag=null}return}
   const d=drag;drag=null;if(!d)return;
   if(d.ring!=null){endTwist(d.ring);return}if(d.spin!=null){endTwist(d.spin);return}
   if(d.orbit||!d.moved)return;drop(d.i)};
  stg.addEventListener('pointerup',up);stg.addEventListener('pointercancel',up);
  // a dragged piece that gets a second finger stays where it is
  function drop0(i){const p=pieces[i];p.p.y=0}
  function drop(i){const p=pieces[i];const home=p.top?new T.Vector3(p.home.x,0,p.home.z):p.home;const dist2=Math.hypot(p.p.x-home.x,p.p.z-home.z),rot=p.k%4===0;
   if(dist2<.45&&rot){if(p.top&&!lowerDone()){msg('Върхът стъпва върху долните части — първо ги нареди всичките.','bad');push(p);return}place(i);return}
   const inside=Math.abs(p.p.x)<HALF+.3&&Math.abs(p.p.z)<HALF+.3;if(inside){msg(dist2<.45&&!rot?'Мястото е това, но частта е завъртяна грешно — завърти я с пръстена или с два пръста.':'Не пасва тук.','bad');push(p)}}
  function push(p){const r=Math.hypot(p.p.x,p.p.z)||1,a=Math.atan2(p.p.z,p.p.x);if(r<3.4)p.p.set(Math.cos(a)*3.5,0,Math.sin(a)*3.5)}
  function place(i){const p=pieces[i];p.placed=true;p.k=0;p.p.copy(p.home);if(selI===i)selI=-1;count();
   if(pieces.every(q=>q.placed)){if(won)return;won=true;const t=tm.stop();if(solMode){msg('Пирамидата е готова.','ok');return}PV.markDone(meta.id);msg('Пирамидата е готова!','ok');setTimeout(()=>PV.win(`Пирамидата е сглобена за ${PV.fmt(t)}.`,()=>scatter()),700)}
   else if(!solMode)msg(p.top?'':`Легна! ${pieces.filter(q=>q.placed).length} от ${NP}.`,'ok')}
  view.addEventListener('keydown',e=>{if(selI<0||pieces[selI].placed||solMode)return;const d={ArrowLeft:1,q:1,Q:1,ArrowRight:-1,e:-1,E:-1}[e.key];if(!d)return;e.preventDefault();const p=pieces[selI];p.k=(p.k+d+4)%4});
  $('#ol').onclick=()=>{ghost.visible=!ghost.visible;$('#ol').setAttribute('aria-pressed',ghost.visible)};
  const nextI=()=>{const lo=pieces.find(p=>!p.top&&!p.placed);return lo?lo.i:(pieces.find(p=>!p.placed)||{}).i};
  $('#hn').onclick=()=>{if(won||solMode)return;const i=nextI();if(i==null)return;const p=pieces[i];selI=i;if(tgt)scene.remove(tgt);tgt=new T.Mesh(p.grp.children[0].geometry,tgtM);tgt.position.copy(p.home);scene.add(tgt);
   setTimeout(()=>{if(tgt){scene.remove(tgt);tgt=null}},3500);msg(p.k%4?'Подсказка: светналата част отива в жълтото място — завърти я, докато легне права.':'Подсказка: светналата част отива в жълтото място.','ok')};
  let busy=false;function solShow(){const n=pieces.filter(p=>p.placed).length;$('#sbl').textContent=`Сложени ${n} от ${NP}`;$('#sn').disabled=$('#sa').disabled=n===NP}
  function autoPlace(i,cb){const p=pieces[i];p.k=0;const from=p.p.clone(),a0=p.ang,to=p.home.clone(),t0=performance.now();busy=true;
   (function f(now){const u=Math.min(1,(now-t0)/700),e=u*u*(3-2*u);p.p.lerpVectors(from,to,e);p.p.y=Math.max(p.p.y,Math.sin(u*Math.PI)*1.2+(p.top?HC*e:0));p.ang=a0+(Math.round(a0/(2*Math.PI))*2*Math.PI-a0)*e;
    if(u<1)requestAnimationFrame(f);else{busy=false;place(i);cb&&cb()}})(t0)}
  $('#so').onclick=()=>{if(won)return;solMode=true;selI=-1;$('#sb').classList.add('on');$('#mb').hidden=true;msg('Натискай „Следваща част“.');solShow()};
  $('#sn').onclick=()=>{if(busy)return;const i=nextI();if(i==null)return;autoPlace(i,solShow)};
  $('#sa').onclick=()=>{if(busy)return;(function go(){const i=nextI();if(i==null||!solMode){solShow();return}autoPlace(i,()=>{solShow();setTimeout(go,120)})})()};
  $('#sx').onclick=()=>{solMode=false;$('#sb').classList.remove('on');$('#mb').hidden=false;msg(won?'Готово.':'Продължаваш ти.')};
  $('#nw').onclick=()=>{if(solMode)$('#sx').click();scatter();msg('Частите са разхвърляни около основата.')};
  // loop
  let cw=0,ch=0,last=performance.now();
  function frame(now){if(!document.body.contains(R.domElement))return;const dt=Math.min(.05,(now-last)/1000);last=now;const k=1-Math.exp(-dt*14);
   for(const p of pieces){if(!p.tw&&(!busy||p.i!==nextI())){const ta=p.k*Math.PI/2;let d=ta-p.ang;d=Math.atan2(Math.sin(d),Math.cos(d));p.ang+=d*k}
    const lift=(drag&&drag.i===p.i&&drag.moved)?.25:0;p.grp.position.lerp(new T.Vector3(p.p.x,p.p.y+lift,p.p.z),busy?1:k);p.grp.rotation.y=p.ang;
    p.sel.material.opacity=p.i===selI?.9:0}
   {const sp=selI>=0&&!solMode?pieces[selI]:null;ring.visible=!!(sp&&!sp.placed);if(ring.visible){ring.position.set(sp.grp.position.x,.03,sp.grp.position.z);ring.scale.setScalar(ringR(sp));ring.rotation.y=sp.ang;ringM.opacity=sp.tw?1:.75}}
   placeCam();const w=stg.clientWidth,h=stg.clientHeight;if(w!==cw||h!==ch){cw=w;ch=h;R.setSize(w,h,false);R.domElement.style.width='100%';R.domElement.style.height='100%';cam.aspect=w/h;cam.updateProjectionMatrix();dist=14.5*Math.max(1,.95/cam.aspect)}
   R.render(scene,cam);requestAnimationFrame(frame)}
  scatter();requestAnimationFrame(frame);
  msg('Хвани част и я завлечи на основата. Върхът е последен.');
  view.__pyr={pieces,get selI(){return selI},cam,HALF,get drag(){return drag},get two(){return two}};
 }
}
window.PVREG('pyramid',mount);
}
