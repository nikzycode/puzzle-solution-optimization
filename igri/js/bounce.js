{
const PV=window.PV;
// world units: metres. y up, z = forward (away from the thrower)
const G=-9.81,E=0.72,ER=0.03,DR=0.17,SANDE=0.22;
const BASE={P:[[-0.17,1.62,0],[0.17,1.5,0.06],[-0.17,1.4,0.12],[0.17,1.28,0.18],[-0.17,1.14,0.24],[0.17,1.0,0.3]],
 N:[[0.801,0.563,-0.206],[-0.943,0.334,0.014],[0.938,0.347,0.02],[-0.923,0.383,0.029],[0.909,0.413,0.058],[-0.723,0.337,0.602]],
 hand:[-0.05,1.95,-0.55],v0:[-0.26661555,0.89601412,1.51059135],Z:[0,0,0.95]};
const v3=(x,y,z)=>[x,y,z],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.sqrt(dot(a,a)),nrm=a=>mul(a,1/len(a));
// design normals so that an exact throw bounces off all discs in order and lands on Z
function design(P,hand,Z){
 const g=[0,G,0],seg=(p,q,t)=>{const v=sub(mul(sub(q,p),1/t),mul(g,0.5*t));return[v,add(v,mul(g,t))]};
 let Np=P.map(()=>[0,1,0]),best=null;
 for(let it=0;it<6;it++){
  const C=P.map((p,i)=>add(p,mul(Np[i],ER))),pts=[...C,add(Z,[0,ER,0])];let bestIt=null;
  for(let t0=0.15;t0<=0.9;t0+=0.01){
   let [v0,vin]=seg(hand,C[0],t0),ns=[],ok=true;
   for(let i=0;i<P.length;i++){
    const target=E*len(vin),f=t=>len(seg(pts[i],pts[i+1],t)[0])-target;
    let prev=f(0.02),a=-1;for(let t=0.025;t<1.5;t+=0.005){const c=f(t);if(prev*c<0){a=t-0.005;break}prev=c}
    if(a<0){ok=false;break}
    let lo=a,hi=a+0.005;for(let k=0;k<40;k++){const m=(lo+hi)/2;if(f(lo)*f(m)<=0)hi=m;else lo=m}
    const [vout,vnext]=seg(pts[i],pts[i+1],(lo+hi)/2);let n=nrm(sub(vin,mul(vout,1/E)));if(dot(n,vin)>0)n=mul(n,-1);
    ns.push(n);vin=vnext}
   if(!ok)continue;
   const tilt=Math.max(...ns.map(n=>Math.acos(Math.min(1,n[1]))*180/Math.PI));if(tilt>72)continue;
   if(!bestIt||tilt<bestIt.tilt)bestIt={tilt,v0,ns}}
  if(!bestIt)return null;best=bestIt;Np=best.ns}
 return best}
function mount(view,meta){
 view.innerHTML=`<div class="pv"><h1>${PV.esc(meta.t)}</h1><p class="goal">Подхвърли топчето върху горния диск. То трябва да отскочи от всичките 6 диска (наляво-надясно) и да падне в рамката на пясъка.</p>
 <div class="stage beach" id="stg"><div class="loading" id="ld">Зареждане на 3D…</div><div class="hud">Опити <b id="tr">0</b> · Удари <b id="ht">0</b> от 6</div>
 <svg class="ovl" id="ov" aria-hidden="true"></svg></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="bar"><button class="btn" id="cam">🎥 Изглед: отзад</button><button class="btn" id="pre" aria-pressed="false">Покажи траекторията</button><button class="btn" id="slo" aria-pressed="false">🐢 Забавено</button></div>
 <div class="bar" id="mb"><button class="btn" id="nb">Нова подредба</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Сложи пръст върху картината и плъзни нагоре — като хвърляне. Колкото по-дълго плъзгаш, толкова по-силно хвърляш. Наляво или надясно — накъдето отива топчето.</li>
 <li>Топчето лети по истинска физика: гравитация, отскок от дървото (губи около 28% от скоростта) и пясък, който го спира.</li>
 <li>„Подсказка“ показва точната посока и сила като жълта стрелка. „Решение“ хвърля вместо теб с точната сила.</li>
 <li>„Нова подредба“ мести дисковете малко — всяка подредба има решение.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.textContent=t||'';msgEl.className='msg'+(c?' '+c:'')};
 let L={P:BASE.P,N:BASE.N,hand:BASE.hand,v0:BASE.v0,Z:BASE.Z};
 let tries=0,state='aim',ball=null,hits=[],won=false,preview=false,slow=false,camI=0,ghost=null;
 PV.loadThree().then(init).catch(e=>{$('#ld').textContent=e.message+'. Провери връзката и презареди.'});
 function init(){
  const T=window.THREE,stg=$('#stg');$('#ld').remove();
  const R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));stg.prepend(R.domElement);
  R.shadowMap.enabled=true;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.05,60);
  scene.add(new T.HemisphereLight(0xeef4ff,0xb39a6e,.62));const sun=new T.DirectionalLight(0xfff6e8,.78);sun.position.set(2.5,5,1.5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-2,right:2,top:2,bottom:-2,near:1,far:12});scene.add(sun);
  // sand
  const cv=document.createElement('canvas');cv.width=cv.height=256;const cx=cv.getContext('2d');cx.fillStyle='#d4bf96';cx.fillRect(0,0,256,256);
  for(let i=0;i<5000;i++){const v=Math.random();cx.fillStyle=v<.5?'rgba(160,130,90,.18)':'rgba(255,255,255,.35)';cx.fillRect(Math.random()*256,Math.random()*256,1.5,1.5)}
  const st=new T.CanvasTexture(cv);st.wrapS=st.wrapT=T.RepeatWrapping;st.repeat.set(8,8);
  const ground=new T.Mesh(new T.PlaneGeometry(14,14),new T.MeshStandardMaterial({map:st,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  const black=new T.MeshStandardMaterial({color:0x1c1e22,roughness:.6,metalness:.3}),red=new T.MeshStandardMaterial({color:0xcc4a2c,roughness:.75}),grey=new T.MeshStandardMaterial({color:0x9aa0a8,roughness:.4,metalness:.6});
  const box=(w,h,d,m,x,y,z)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o};
  // thrower's red box (behind)
  const rb=box(.95,.46,.55,red,0,.23,-.62);
  // frame with posts
  const PZ=0.15,PX=0.29;
  const layoutObjs=[];
  function buildRig(){
   layoutObjs.forEach(o=>scene.remove(o));layoutObjs.length=0;
   const keep=o=>{layoutObjs.push(o);return o};
   keep(box(.05,1.78,.05,black,-PX,.89,PZ));keep(box(.05,1.78,.05,black,PX,.89,PZ));
   keep(box(PX*2+.05,.04,.05,black,0,.02,PZ-.25));keep(box(PX*2+.05,.04,.05,black,0,.02,PZ+.25));keep(box(.05,.04,.5,black,-PX,.02,PZ));keep(box(.05,.04,.5,black,PX,.02,PZ));
   L.P.forEach((p,i)=>{
    const n=new T.Vector3(...L.N[i]),d=new T.Mesh(new T.CylinderGeometry(DR,DR,.022,48),red);d.castShadow=true;d.receiveShadow=true;
    d.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),n);d.position.set(...p).addScaledVector(n,-.011);scene.add(keep(d));
    // bracket from post to back of disc
    const px=p[0]<0?-PX:PX,back=new T.Vector3(...p).addScaledVector(n,-.03),from=new T.Vector3(px,p[1]-.02,PZ),mid=from.clone().add(back).multiplyScalar(.5),lenB=from.distanceTo(back);
    const br=new T.Mesh(new T.BoxGeometry(.03,.03,lenB),grey);br.position.copy(mid);br.lookAt(back);br.castShadow=true;scene.add(keep(br));
    const cl=new T.Mesh(new T.BoxGeometry(.07,.09,.07),grey);cl.position.copy(from);scene.add(keep(cl))});
   // zone frame
   const zm=new T.MeshStandardMaterial({color:0xe0612c,roughness:.7}),[zx,,zz]=L.Z;
   keep(box(.56,.05,.02,zm,zx,.025,zz-.17));keep(box(.56,.05,.02,zm,zx,.025,zz+.17));keep(box(.02,.05,.34,zm,zx-.27,.025,zz));keep(box(.02,.05,.34,zm,zx+.27,.025,zz));
  }
  buildRig();
  const ballM=new T.Mesh(new T.SphereGeometry(ER,24,16),new T.MeshStandardMaterial({color:0xfbfbf6,roughness:.35}));ballM.castShadow=true;scene.add(ballM);
  const trail=new T.Line(new T.BufferGeometry(),new T.LineDashedMaterial({color:0xffd24a,dashSize:.03,gapSize:.02}));scene.add(trail);
  const CAMS=[{n:'отзад',p:[.06,2.28,-.98],t:[0,.82,.5]},{n:'отпред',p:[.75,1.35,2.75],t:[0,.95,.25]},{n:'отстрани',p:[2.7,1.4,.25],t:[0,.95,.3]}];
  const setCam=()=>{const c=CAMS[camI];cam.position.set(...c.p);cam.lookAt(new T.Vector3(...c.t));$('#cam').textContent='🎥 Изглед: '+c.n;render()};
  const render=()=>R.render(scene,cam);
  const ro=new ResizeObserver(()=>{const w=stg.clientWidth,h=stg.clientHeight;R.setSize(w,h,false);R.domElement.style.width=w+'px';R.domElement.style.height=h+'px';cam.aspect=w/h;cam.fov=w/h<.8?58:45;cam.updateProjectionMatrix();render()});ro.observe(stg);
  // ---- physics ----
  function step(b,dt){
   b.v[1]+=G*dt;b.p=add(b.p,mul(b.v,dt));
   for(let i=0;i<L.P.length;i++){if(b.last===i&&b.since<0.02)continue;const N=L.N[i],s=dot(sub(b.p,L.P[i]),N);
    if(Math.abs(s)<ER+.011){const q=sub(sub(b.p,L.P[i]),mul(N,s));if(len(q)<DR){const side=s>=0?1:-1,n=mul(N,side),vn=dot(b.v,n);
      if(vn<0){const vN=mul(n,vn),vT=sub(b.v,vN);b.v=sub(mul(vT,E),mul(vN,E));b.p=add(add(L.P[i],q),mul(n,ER+.011));b.hits.push(i);b.last=i;b.since=0}}}}
   for(const sx of[-PX,PX]){const dx=b.p[0]-sx,dz=b.p[2]-PZ,dd=Math.hypot(dx,dz);if(dd<ER+.03&&b.p[1]<1.78){const n=[dx/dd,0,dz/dd],vn=dot(b.v,n);if(vn<0){b.v=sub(b.v,mul(n,(1+E)*vn));b.p=add([sx,b.p[1],PZ],mul(n,ER+.03))}}}
   // red box top/front
   if(b.p[1]<.46+ER&&b.p[1]>.2&&Math.abs(b.p[0])<.475&&Math.abs(b.p[2]+.62)<.275&&b.v[1]<0){b.v[1]*=-.4;b.p[1]=.46+ER}
   b.since+=dt;
   if(b.p[1]<ER){if(!b.land)b.land=b.p.slice();b.p[1]=ER;if(b.v[1]<0)b.v[1]*=-SANDE;b.v[0]*=.6;b.v[2]*=.6;if(Math.abs(b.v[1])<.15){b.v=[0,0,0];b.done=true}}
   b.t+=dt;if(b.t>6)b.done=true}
  function simulate(v0,maxT){const b={p:L.hand.slice(),v:v0.slice(),hits:[],last:-1,since:1,t:0},pts=[b.p.slice()];while(!b.done&&b.t<maxT){for(let k=0;k<10;k++)step(b,1/2000);pts.push(b.p.slice())}return{b,pts}}
  const inZone=p=>p&&Math.abs(p[0]-L.Z[0])<.25&&Math.abs(p[2]-L.Z[2])<.15;
  // ---- swipe → throw ----
  const ov=$('#ov');let sw=null;
  const W=()=>stg.clientWidth,H=()=>stg.clientHeight;
  const toV=(dx,dy)=>{const up=Math.max(0,-dy),k=up/(H()*.34);return[L.v0[0]+dx/W()*2.2,L.v0[1]*(.7+.3*k),L.v0[2]*k]};
  const fromV=v=>({dx:(v[0]-L.v0[0])/2.2*W(),dy:-v[2]/L.v0[2]*H()*.34});
  const handScreen=()=>{const v=new T.Vector3(...L.hand).project(cam);return[(v.x+1)/2*W(),(1-v.y)/2*H()]};
  function drawArrow(dx,dy,col,dash){const[hx,hy]=handScreen();return`<line x1="${hx}" y1="${hy}" x2="${hx+dx}" y2="${hy+dy}" stroke="${col}" stroke-width="5" stroke-linecap="round"${dash?' stroke-dasharray="10 8"':''}/><circle cx="${hx+dx}" cy="${hy+dy}" r="8" fill="${col}"/>`}
  function showPreview(v){if(!v){trail.visible=false;return}const{pts}=simulate(v,preview==='full'?3:0.6);const g=new T.BufferGeometry().setFromPoints(pts.map(p=>new T.Vector3(...p)));trail.geometry.dispose();trail.geometry=g;trail.computeLineDistances();trail.visible=true}
  stg.addEventListener('pointerdown',e=>{if(state!=='aim')return;e.preventDefault();stg.setPointerCapture(e.pointerId);const r=stg.getBoundingClientRect();sw={x:e.clientX,y:e.clientY,dx:0,dy:0,t:performance.now()};ghost=null});
  stg.addEventListener('pointermove',e=>{if(!sw)return;sw.dx=e.clientX-sw.x;sw.dy=e.clientY-sw.y;ov.innerHTML=drawArrow(sw.dx,sw.dy,'#fff',false);if(preview)showPreview(toV(sw.dx,sw.dy));render()});
  const release=e=>{if(!sw)return;const s=sw;sw=null;ov.innerHTML='';trail.visible=false;if(e.type==='pointercancel'||-s.dy<15){render();return}throwBall(toV(s.dx,s.dy),false)};
  stg.addEventListener('pointerup',release);stg.addEventListener('pointercancel',release);
  function throwBall(v,auto){state='fly';tries+=auto?0:1;$('#tr').textContent=tries;ball={p:L.hand.slice(),v:v.slice(),hits:[],last:-1,since:1,t:0,auto};$('#ht').textContent=0;
   const pw=Math.round(v[2]/L.v0[2]*100);msg(auto?'Точното хвърляне…':`Сила ${pw}% от нужната.`);last=performance.now();requestAnimationFrame(loop)}
  let last=0;
  function loop(now){if(state!=='fly')return;let dt=Math.min(.05,(now-last)/1000);last=now;if(slow)dt*=.25;
   const n=Math.ceil(dt*2000);for(let k=0;k<n&&!ball.done;k++)step(ball,dt/n);
   ballM.position.set(...ball.p);const uniq=new Set(ball.hits);$('#ht').textContent=Math.min(6,ballOrder(ball.hits));render();
   if(ball.done){state='done';finish();return}requestAnimationFrame(loop)}
  const ballOrder=h=>{let k=0;for(const i of h){if(i===k)k++}return k};
  function finish(){const ok=inZone(ball.land),k=ballOrder(ball.hits);
   if(ok&&!ball.auto&&!won){won=true;PV.markDone(meta.id);msg(`Вътре в рамката! ${k} от 6 удара.`,'ok');setTimeout(()=>PV.win(`Уцели рамката от ${tries}. опит.`,()=>{resetBall()}),700)}
   else if(ok)msg(ball.auto?'Ето така — точно в рамката.':`Вътре в рамката! ${k} от 6 удара.`,'ok');
   else msg(`Извън рамката. Удари ${k} от 6 диска. ${hintText(ball)}`,'bad');
   setTimeout(()=>{if(state==='done')resetBall()},1600)}
  function hintText(b){if(!b.hits.length)return b.v&&b.land&&b.land[2]>L.P[0][2]?'Прелетя над диска — по-слабо.':'Не уцели първия диск.';return''}
  function resetBall(){state='aim';ball=null;ballM.position.set(...L.hand);render()}
  $('#cam').onclick=()=>{camI=(camI+1)%CAMS.length;setCam()};
  $('#pre').onclick=()=>{preview=preview?false:'start';$('#pre').setAttribute('aria-pressed',!!preview);$('#pre').textContent=preview?'Траектория: вкл.':'Покажи траекторията'};
  $('#slo').onclick=()=>{slow=!slow;$('#slo').setAttribute('aria-pressed',slow)};
  $('#hn').onclick=()=>{if(state!=='aim')return;const a=fromV(L.v0);ov.innerHTML=drawArrow(a.dx,a.dy,'#ffd24a',true);preview='full';showPreview(L.v0);preview=$('#pre').getAttribute('aria-pressed')==='true'?'start':false;render();msg('Подсказка: плъзни по жълтата стрелка — такава сила и посока.','ok');setTimeout(()=>{if(state==='aim'&&!sw){ov.innerHTML='';trail.visible=false;render()}},3500)};
  $('#so').onclick=()=>{if(state==='fly')return;resetBall();const a=fromV(L.v0);ov.innerHTML=drawArrow(a.dx,a.dy,'#ffd24a',true);setTimeout(()=>{ov.innerHTML='';throwBall(L.v0,true)},700)};
  $('#nb').onclick=()=>{if(state==='fly')return;let d=null,P,Zn;for(let k=0;k<20&&!d;k++){P=BASE.P.map((p,i)=>[p[0]+(Math.random()-.5)*.04,p[1]+(Math.random()-.5)*.12,p[2]+(Math.random()-.5)*.06]);Zn=[(Math.random()-.5)*.2,0,.85+Math.random()*.2];d=design(P,BASE.hand,Zn)}
   if(!d){msg('Не стана — опитай пак.');return}L={P,N:d.ns,hand:BASE.hand,v0:d.v0,Z:Zn};won=false;tries=0;$('#tr').textContent=0;buildRig();resetBall();msg('Нова подредба на дисковете.')};
  setCam();resetBall();msg('Плъзни нагоре по картината, за да хвърлиш.');
 }
}
window.PVREG('bounce',mount);
}
