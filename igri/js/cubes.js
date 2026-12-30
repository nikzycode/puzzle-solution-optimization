{
const PV=window.PV;
// faces in Three.js box order: 0:+x 1:-x 2:+y 3:-y 4:+z(front) 5:-z(back); UP = where the top of the letter points on that face
const N=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],UP=[[0,1,0],[0,1,0],[0,0,-1],[0,0,1],[0,1,0],[0,1,0]];
const mul=(A,B)=>{const C=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++){let s=0;for(let k=0;k<3;k++)s+=A[i*3+k]*B[k*3+j];C.push(s)}return C};
const app=(M,v)=>[0,1,2].map(i=>M[i*3]*v[0]+M[i*3+1]*v[1]+M[i*3+2]*v[2]);
const I3=[1,0,0,0,1,0,0,0,1];
const rot=(a,s)=>{// 90deg about axis a (unit, axis aligned), s=+1/-1 : R = s[a]x + a a^T
 const[x,y,z]=a;return[x*x,-s*z+x*y,s*y+x*z, s*z+x*y,y*y,-s*x+y*z, -s*y+x*z,s*x+y*z,z*z]};
const ORI=(()=>{const out=[],seen=new Set([I3.join()]),q=[I3];while(q.length){const M=q.shift();out.push(M);for(const a of[[1,0,0],[0,1,0],[0,0,1]]){const X=mul(rot(a,1),M);if(!seen.has(X.join())){seen.add(X.join());q.push(X)}}}return out})();
const face=(M,d)=>N.findIndex(n=>{const w=app(M,n);return w[0]===d[0]&&w[1]===d[1]&&w[2]===d[2]});
const eqv=(a,b)=>a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2];
// ---- puzzle data ----
const W1=[...'ПОБЕДА'],W2=[...'ВОЛЯТА'];
// each cube: front, back (opposite), then 4 other faces
const LET=[['П','А','О','Е','Я','Д'],['О','Т','А','Б','Л','П'],['Б','Я','Е','О','В','Т'],['Е','Л','Д','П','А','Я'],['Д','О','Б','В','Т','Е'],['А','В','Л','Д','О','Б']].map(c=>[c[2],c[3],c[4],c[5],c[0],c[1]]);
const COL=['#d93a2b','#2f6fd1','#3aa556','#f2c230'],CN=['червено','синьо','зелено','жълто'];
const CC=[[1,1,3,2,2,0],[0,2,0,0,3,1],[1,0,3,0,2,3],[0,3,1,2,3,0]].map(([F,B,U,D,L,R])=>[R,L,U,D,F,B]);
const SIDES=[[0,0,1],[1,0,0],[0,0,-1],[-1,0,0]];
function colourSolution(){for(const b of ORI)for(const c of ORI)for(const d of ORI){const Ms=[I3,b,c,d];if(SIDES.every(s=>new Set(Ms.map((M,i)=>CC[i][face(M,s)])).size===4))return Ms}}
function mount(view,meta){
 const L=meta.id==='letters',NC=L?6:4;
 view.innerHTML=`<style>
 .cub .stage.row{height:auto;min-height:0;aspect-ratio:16/11}
 .cub .reads{display:grid;gap:6px;margin:8px 0}
 .cub .rd{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.cub .rd b{min-width:62px;font-size:13px;color:var(--mut);font-weight:600}
 .cub .lt{width:30px;height:34px;display:inline-grid;place-items:center;border-radius:6px;background:#f6f1e4;color:#9c1f14;font:700 20px 'Russo One',system-ui,sans-serif;border:2px solid #7a5a2c}
 .cub .lt.ok{border-color:var(--ok);box-shadow:0 0 0 2px rgba(92,194,138,.35)}.cub .lt.no{border-color:var(--bad)}
 .cub .lt span{display:inline-block}
 .cub .sides{display:flex;gap:12px;justify-content:center;margin:8px 0}.cub .sd{display:flex;flex-direction:column-reverse;gap:3px;align-items:center;padding:6px;border-radius:10px;border:2px solid var(--line)}
 .cub .sd.ok{border-color:var(--ok)}.cub .sd i{width:24px;height:18px;border-radius:4px;display:block}.cub .sd small{font-size:11px;color:var(--mut)}
 .cub .rot{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}.cub .rot .btn{padding:11px 4px;font-size:14px}
 </style>
 <div class="pv cub"><h1>${PV.esc(meta.t)}</h1><p class="goal">${L?`Нареди 6-те куба в редица и ги завърти така, че <b>отпред</b> да пише <b>ПОБЕДА</b>, а <b>отзад</b> (погледнато отзад) — <b>ВОЛЯТА</b>. Буквите трябва да са изправени.`:`Наредени един върху друг, 4-те куба правят колона. Завърти ги така, че на всяка от 4-те страни на колоната да има по едно от четирите цвята — червено, синьо, зелено и жълто.`}</p>
 <div class="stage${L?' row':''}" id="stg"><div class="loading" id="ld">Зареждане на 3D…</div><div class="hud">Ходове <b id="mv">0</b> · Време <b id="tm">0:00</b></div></div>
 <div class="bar"><button class="btn" id="vw">${L?'👀 Виж отзад':'↻ Обиколи колоната'}</button></div>
 ${L?`<div class="reads"><div class="rd"><b>Отпред:</b><span id="rf"></span></div><div class="rd"><b>Отзад:</b><span id="rb"></span></div></div>`:`<div class="sides" id="sides"></div>`}
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm pri" id="sn">Следващ куб ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="nw">↺ Разбъркай</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li><b>Въртене:</b> хвани куб с пръст и го завърти накъдето искаш — все едно е в ръката ти. С два пръста върху него го въртиш в кръг. Като го пуснеш, той застава прав, в най-близкото положение. С мишка: влачи куба. С клавиатура: докосни куб, после стрелките и Q / E.</li>
 ${L?'<li><b>Размяна:</b> докосни куб (повдига се), после докосни друг — двата си разменят местата.</li>':''}
 <li>Плъзни по празното, за да обиколиш с поглед${L?' — или „Виж отзад“':''}.</li>
 <li>${L?'Долу виждаш какво се чете отпред и отзад. Наклонена или обърната буква не се брои.':'Долу виждаш 4-те страни на колоната. Зелена рамка = на тази страна има и четирите цвята.'}</li>
 <li>„Подсказка“ слага един куб както трябва и го заключва (зелен). „Решение“ подрежда кубовете един по един.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.textContent=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 const SOLC=L?null:colourSolution();
 // state: cube c at slot pos[c] with orientation M[c]
 let st,moves=0,sel=-1,won=false,solMode=false;
 function fresh(){const order=L?PV.shuffle([...Array(NC).keys()]):[...Array(NC).keys()];st={pos:[],M:[],lock:[]};order.forEach((c,i)=>{st.pos[c]=i});
  for(let c=0;c<NC;c++){let M;do{M=ORI[Math.floor(Math.random()*24)]}while(correct(c,M,st.pos[c]));st.M[c]=M;st.lock[c]=false}moves=0;sel=-1;won=false;tm.reset()}
 function correct(c,M,p){if(L){const f=face(M,[0,0,1]),b=face(M,[0,0,-1]);return LET[c][f]===W1[p]&&LET[c][b]===W2[NC-1-p]&&app(M,UP[f])[1]===1&&app(M,UP[b])[1]===1}return false}
 const solved=()=>L?[...Array(NC).keys()].every(c=>correct(c,st.M[c],st.pos[c])):SIDES.every(s=>new Set(st.M.map((M,i)=>CC[i][face(M,s)])).size===4);
 PV.loadThree().then(init).catch(e=>{$('#ld').textContent=e.message+'. Провери връзката и презареди.'});
 function init(){
  const T=window.THREE,stg=$('#stg');$('#ld').remove();
  const R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));stg.prepend(R.domElement);R.shadowMap.enabled=true;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(L?34:38,1,.1,100);
  scene.add(new T.HemisphereLight(0xffffff,0x8a6a48,.75));const sun=new T.DirectionalLight(0xffffff,.65);sun.position.set(3,8,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6});scene.add(sun);
  const tcv=document.createElement('canvas');tcv.width=tcv.height=256;const tg=tcv.getContext('2d');tg.fillStyle='#7b5230';tg.fillRect(0,0,256,256);for(let i=0;i<40;i++){tg.strokeStyle=`rgba(${40+Math.random()*30},${25+Math.random()*20},10,.35)`;tg.lineWidth=1+Math.random()*3;tg.beginPath();const y=Math.random()*256;tg.moveTo(0,y);tg.bezierCurveTo(80,y+Math.random()*10-5,170,y+Math.random()*10-5,256,y);tg.stroke()}
  const tt=new T.CanvasTexture(tcv);tt.wrapS=tt.wrapT=T.RepeatWrapping;tt.repeat.set(3,3);
  const table=new T.Mesh(new T.BoxGeometry(L?10:6,.3,L?5:6),new T.MeshStandardMaterial({map:tt,roughness:.8}));table.position.y=-.15;table.receiveShadow=true;scene.add(table);
  const tex=(f,c)=>{const k=document.createElement('canvas');k.width=k.height=256;const g=k.getContext('2d');
   if(L){g.fillStyle='#f6f1e4';g.fillRect(0,0,256,256);g.strokeStyle='#c9b48a';g.lineWidth=10;g.strokeRect(5,5,246,246);g.fillStyle='#a8231a';g.font="700 178px 'Russo One',Arial,sans-serif";g.textAlign='center';g.textBaseline='middle';g.fillText(LET[c][f],128,140)}
   else{const col=COL[CC[c][f]];g.fillStyle='#222';g.fillRect(0,0,256,256);g.fillStyle=col;g.beginPath();g.roundRect?g.roundRect(14,14,228,228,26):g.rect(14,14,228,228);g.fill();const gr=g.createLinearGradient(0,0,256,256);gr.addColorStop(0,'rgba(255,255,255,.28)');gr.addColorStop(.5,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(14,14,228,228)}
   const t=new T.CanvasTexture(k);t.anisotropy=4;return t};
  const geo=new T.BoxGeometry(1,1,1),edges=new T.EdgesGeometry(geo);
  const cubes=[];for(let c=0;c<NC;c++){const mats=[0,1,2,3,4,5].map(f=>new T.MeshStandardMaterial({map:tex(f,c),roughness:.55}));const m=new T.Mesh(geo,mats);m.castShadow=true;m.receiveShadow=true;m.userData.c=c;
   const e=new T.LineSegments(edges,new T.LineBasicMaterial({color:0xffd24a}));e.scale.setScalar(1.04);e.visible=false;m.add(e);scene.add(m);cubes.push({m,e,q:new T.Quaternion(),p:new T.Vector3()})}
  const slotPos=p=>L?new T.Vector3((p-(NC-1)/2)*1.22,.5,0):new T.Vector3(0,.5+p*1.02,0);
  const quatOf=M=>{const m4=new T.Matrix4().set(M[0],M[1],M[2],0,M[3],M[4],M[5],0,M[6],M[7],M[8],0,0,0,0,1);return new T.Quaternion().setFromRotationMatrix(m4)};
  function snap(){for(let c=0;c<NC;c++){cubes[c].q.copy(quatOf(st.M[c]));cubes[c].p.copy(slotPos(st.pos[c]));cubes[c].m.quaternion.copy(cubes[c].q);cubes[c].m.position.copy(cubes[c].p)}}
  // camera orbit
  let az=0,el=L?.32:.3,dist=L?9.6:8.2;const tgt=L?new T.Vector3(0,.5,0):new T.Vector3(0,2,0);let azT=0;
  function placeCam(){cam.position.set(tgt.x+dist*Math.sin(az)*Math.cos(el),tgt.y+dist*Math.sin(el),tgt.z+dist*Math.cos(az)*Math.cos(el));cam.lookAt(tgt)}
  // which world axis faces the viewer
  const viewAxis=()=>{const k=((Math.round(az/(Math.PI/2))%4)+4)%4;return[[0,0,1],[1,0,0],[0,0,-1],[-1,0,0]][k]};
  function turn(code){if(sel<0){msg('Първо докосни куб.');return}if(st.lock[sel]){msg('Този куб е заключен от подсказка — той е на мястото си.');return}
   const v=viewAxis(),r=[v[2],0,-v[0]];// right = up x v
   const Rm={yl:rot([0,1,0],-1),yr:rot([0,1,0],1),xf:rot(r,1),xb:rot(r,-1),zl:rot(v,1),zr:rot(v,-1)}[code];
   st.M[sel]=mul(Rm,st.M[sel]);moves++;after()}
  function after(){$('#mv').textContent=moves;readout();if(!won&&!solMode&&solved()){won=true;const t=tm.stop();PV.markDone(meta.id);sel=-1;msg(L?'ПОБЕДА отпред и ВОЛЯТА отзад!':'Всяка страна има и четирите цвята!','ok');setTimeout(()=>PV.win(`Готово за ${moves} хода и ${PV.fmt(t)}.`,()=>{fresh();snap();readout();msg('Нова подредба.')}),700)}}
  function readout(){if(L){const at=p=>st.pos.indexOf(p);
    const cell=(c,dir,want,flipX)=>{const M=st.M[c],f=face(M,dir),u=app(M,UP[f]);const sx=flipX?-u[0]:u[0];const ang=Math.round(Math.atan2(sx,u[1])*180/Math.PI);const ch=LET[c][f],ok=ch===want&&ang===0;return`<span class="lt ${ok?'ok':'no'}"><span style="transform:rotate(${ang}deg)">${ch}</span></span>`};
    $('#rf').innerHTML=[...Array(NC).keys()].map(p=>cell(at(p),[0,0,1],W1[p],false)).join('');
    $('#rb').innerHTML=[...Array(NC).keys()].map(q=>{const p=NC-1-q;return cell(at(p),[0,0,-1],W2[q],true)}).join('')}
   else{$('#sides').innerHTML=SIDES.map((s,k)=>{const cs=st.M.map((M,i)=>CC[i][face(M,s)]),ok=new Set(cs).size===4;return`<div class="sd${ok?' ok':''}">${cs.map(x=>`<i style="background:${COL[x]}" title="${CN[x]}"></i>`).join('')}<small>${['отпред','дясно','отзад','ляво'][k]}</small></div>`}).join('')}
   cubes.forEach((o,c)=>{o.e.visible=c===sel||st.lock[c];o.e.material.color.set(st.lock[c]?0x5cc28a:0xffd24a)})}
  // picking + orbit
  const ray=new T.Raycaster(),ptr=new T.Vector2(),ptrs=new Map();let down=null,held=-1,two=null;
  const pick=(x,y)=>{const r=stg.getBoundingClientRect();ptr.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);ray.setFromCamera(ptr,cam);const h=ray.intersectObjects(cubes.map(o=>o.m),false)[0];return h?h.object.userData.c:-1};
  const camAx=(x,y,z)=>new T.Vector3(x,y,z).applyQuaternion(cam.quaternion);
  const spinC=(c,ax,ang)=>{cubes[c].m.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(ax,ang)).normalize()};
  const ball=(c,dx,dy)=>{const v=new T.Vector3(dy,dx,0),l=v.length();if(l)spinC(c,v.normalize().applyQuaternion(cam.quaternion),l*.011)};
  // let go: the cube settles in the nearest straight position
  function settle(c){const e=new T.Matrix4().makeRotationFromQuaternion(cubes[c].m.quaternion).elements;let best=st.M[c],bs=-9;
   for(const M of ORI){let s=0;for(let r=0;r<3;r++)for(let k=0;k<3;k++)s+=M[r*3+k]*e[k*4+r];if(s>bs){bs=s;best=M}}
   sel=-1;if(best.join()!==st.M[c].join()){st.M[c]=best;moves++;after()}else readout()}
  const lockedMsg=()=>msg('Този куб е заключен от подсказка — той е на мястото си.');
  stg.addEventListener('pointerdown',e=>{e.preventDefault();try{stg.setPointerCapture(e.pointerId)}catch(_){}ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(ptrs.size===2){if(solMode)return;const[a,b]=[...ptrs.values()];let c=held>=0?held:pick((a.x+b.x)/2,(a.y+b.y)/2);if(c<0&&down&&down.c>=0)c=down.c;if(c<0&&sel>=0)c=sel;if(c<0)return;if(st.lock[c]){lockedMsg();return}
    held=c;sel=c;two={ang:Math.atan2(b.y-a.y,b.x-a.x),mx:(a.x+b.x)/2,my:(a.y+b.y)/2};down=null;readout();return}
   down={x:e.clientX,y:e.clientY,az,el,moved:false,c:solMode?-1:pick(e.clientX,e.clientY)}});
  stg.addEventListener('pointermove',e=>{const pr=ptrs.get(e.pointerId);if(!pr)return;const dx=e.clientX-pr.x,dy=e.clientY-pr.y;pr.x=e.clientX;pr.y=e.clientY;
   if(two&&ptrs.size===2){const[a,b]=[...ptrs.values()],ang=Math.atan2(b.y-a.y,b.x-a.x),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;let da=ang-two.ang;da=Math.atan2(Math.sin(da),Math.cos(da));
    spinC(held,camAx(0,0,1),-da);ball(held,mx-two.mx,my-two.my);two={ang,mx,my};return}
   if(!down)return;if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>6)down.moved=true;if(!down.moved)return;
   if(down.c>=0){if(st.lock[down.c]){lockedMsg();Object.assign(down,{c:-1,x:e.clientX,y:e.clientY,az,el});return}
    if(held<0){held=down.c;sel=down.c;readout()}ball(held,dx,dy);return}
   az=down.az-(e.clientX-down.x)/stg.clientWidth*3.2;azT=az;el=Math.max(-.1,Math.min(1.2,down.el+(e.clientY-down.y)/stg.clientHeight*2))});
  const up=e=>{ptrs.delete(e.pointerId);
   if(two){if(ptrs.size<2){two=null;const c=held;held=-1;if(c>=0)settle(c)}down=null;return}
   const d=down;down=null;if(held>=0){const c=held;held=-1;settle(c);return}
   if(!d||d.moved||solMode||e.type!=='pointerup')return;const c=d.c;
   if(c<0){sel=-1;readout();return}
   if(sel<0){sel=c}else if(sel===c){sel=-1}else if(L){if(st.lock[sel]||st.lock[c]){msg('Заключен куб не се мести.');sel=-1}else{const t=st.pos[sel];st.pos[sel]=st.pos[c];st.pos[c]=t;moves++;sel=-1;after()}}else sel=c;readout()};
  stg.addEventListener('pointerup',up);stg.addEventListener('pointercancel',up);stg.addEventListener('contextmenu',e=>e.preventDefault());
  stg.tabIndex=0;view.addEventListener('keydown',e=>{if(solMode||sel<0)return;const code={ArrowLeft:'yl',ArrowRight:'yr',ArrowDown:'xf',ArrowUp:'xb',q:'zl',Q:'zl',e:'zr',E:'zr'}[e.key];if(!code)return;e.preventDefault();turn(code)});
  view.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{if(!solMode)turn(b.dataset.r)});
  $('#vw').onclick=()=>{azT=L?(Math.abs(Math.sin(az/2))>.7?0:Math.PI):az+Math.PI/2};
  // solution / hints
  function targetFor(c){if(L){const p=c;for(const M of ORI)if(correct(c,M,p))return{p,M}}return{p:st.pos[c],M:SOLC[c]}}
  function fix(c,lock){const t=targetFor(c);if(L&&st.pos[c]!==t.p){const o=st.pos.indexOf(t.p);st.pos[o]=st.pos[c];st.pos[c]=t.p}st.M[c]=t.M;if(lock)st.lock[c]=true}
  const isDone=c=>{const t=targetFor(c);return st.pos[c]===t.p&&st.M[c].join()===t.M.join()};
  $('#hn').onclick=()=>{if(won||solMode)return;let c=-1;for(let k=0;k<NC;k++){if(st.lock[k]||isDone(k)&&(L||st.lock.slice(0,k).every(Boolean)))continue;c=k;break}
   if(c<0)return;fix(c,true);sel=-1;moves++;msg(L?`Подсказка: кубът с „${W1[c]}“ отпред и „${W2[NC-1-c]}“ отзад е на място ${c+1} (заключен).`:`Подсказка: куб ${c+1} отдолу е завъртян както трябва (заключен).`,'ok');after()};
  let solK=0;function solShow(){$('#sbl').textContent=`Куб ${solK} от ${NC}`;$('#sn').disabled=$('#sa').disabled=solK>=NC}
  $('#so').onclick=()=>{if(won)return;solMode=true;sel=-1;solK=0;while(solK<NC&&isDone(solK))solK++;$('#sb').classList.add('on');$('#mb').hidden=true;msg('Натискай „Следващ куб“.');solShow();readout()};
  $('#sn').onclick=()=>{if(solK>=NC)return;fix(solK,false);solK++;while(solK<NC&&isDone(solK))solK++;readout();solShow();if(solK>=NC)msg(L?'Отпред: ПОБЕДА, отзад: ВОЛЯТА.':'Всяка страна има и четирите цвята.','ok')};
  $('#sa').onclick=()=>{const go=()=>{if(!solMode||solK>=NC)return;$('#sn').click();setTimeout(go,420)};go()};
  $('#sx').onclick=()=>{solMode=false;$('#sb').classList.remove('on');$('#mb').hidden=false;if(solved()){won=true;tm.stop();msg('Готово.')}else msg('Продължаваш ти.')};
  $('#nw').onclick=()=>{if(solMode)$('#sx').click();fresh();won=false;snap();readout();msg('Нова подредба.')};
  // loop
  let cw=0,ch=0,last=performance.now();
  function frame(now){if(!document.body.contains(R.domElement))return;const dt=Math.min(.05,(now-last)/1000);last=now;const k=1-Math.exp(-dt*12);
   az+=(azT-az)*(down&&down.moved?1:k);
   for(let c=0;c<NC;c++){const o=cubes[c],tq=quatOf(st.M[c]),tp=slotPos(st.pos[c]);if(c===sel)tp.y+=L?.28:0,tp.z+=L?0:.35;if(c!==held)o.m.quaternion.slerp(tq,k);o.m.position.lerp(tp,k)}
   placeCam();const w=stg.clientWidth,h=stg.clientHeight;if(w!==cw||h!==ch){cw=w;ch=h;R.setSize(w,h,false);R.domElement.style.width='100%';R.domElement.style.height='100%';cam.aspect=w/h;cam.updateProjectionMatrix()}
   R.render(scene,cam);requestAnimationFrame(frame)}
  fresh();snap();readout();requestAnimationFrame(frame);
  msg(L?'Хвани куб с пръст и го завърти. Докосни два куба един след друг — разменят се.':'Хвани куб с пръст и го завърти — като го пуснеш, застава прав.');
  view.__cub={st:()=>st,solved,cubes,get cam(){return cam},get held(){return held}};
 }
}
window.PVREG('letters',mount);window.PVREG('colors',mount);
}
