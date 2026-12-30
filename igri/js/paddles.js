{
const PV=window.PV;
// Six paddles on posts. Each paddle turns on an axle in the frame's plane. At rest the blade (with the letter) hangs down
// and the arrow end points up. The arrow head is wider than the ring, so a ring cannot go over the top. Halfway up, an arm
// sticks out to the side with an upturned hook at its end: a ring that drops over the hook hangs on the arm, and its weight,
// far out to the side, turns the paddle over.
const G=9.81,D2R=Math.PI/180,SP=1.0,PY=1.0,PH=1.36,PR=0.055,LT=0.81,LPEG=0.66,LAB=0.73,LB0=0.5,LB1=0.84,BW=0.135,
 PHMIN=22*D2R,PHMAX=135*D2R,IP=0.40,MD=0.09,MR=0.45,CB=0.04,
 RI=0.094,RT=0.0135,RM=RI+RT,RO=RI+2*RT,AH=0.045,RS=0.018,ALPHA=48*D2R,LINEZ=2.45,HANDY=1.45,HOFF=0.17,
 WORD=[...'ПОБЕДА'],SMIN=4.0,SRNG=1.6,LA=.35,AL=.2,SH=.09,SD=.045,AR=.012,KR=.018,AWH=.108,AA=22*D2R;
// side arm in the paddle's own frame (x across the paddle, y along the shaft): level and with the hook straight up when the
// paddle stands at rest, as on the real one
const AD=[Math.cos(AA),Math.sin(AA)],SDIR=[-Math.sin(AA),Math.cos(AA)],LP=(l,a,s2)=>[a*AD[0]+s2*SDIR[0],l+a*AD[1]+s2*SDIR[1]],
 HP=LP(LA,AL-.035,0),R2=HP[0]*HP[0]+HP[1]*HP[1];
const toW=(p,q)=>{const u=U(p.ph);return[p.x+q[0]*u[1]+q[1]*u[0],PY-q[0]*u[0]+q[1]*u[1],p.z]};
const postX=i=>(i-2.5)*SP,padZ=i=>0.10+(i%2)*0.06;
const U=ph=>[Math.sin(ph),Math.cos(ph)];
const tipOf=p=>{const u=U(p.ph);return[p.x+LT*u[0],PY+LT*u[1],p.z]};
// top of the side hook (the ring must drop over it)
const hookOf=p=>toW(p,LP(LA,AL,SH));
const standX=i=>hookOf({x:postX(i),ph:PHMIN,z:0})[0]-HOFF;
function solveV(H,T){const dx=T[0]-H[0],dz=T[2]-H[2],D=Math.hypot(dx,dz),dy=T[1]-H[1],ca=Math.cos(ALPHA),den=2*ca*ca*(D*Math.tan(ALPHA)-dy);if(den<=0)return null;const s=Math.sqrt(G*D*D/den);return[s*ca*dx/D,s*Math.sin(ALPHA),s*ca*dz/D]}
function segClosest(c,a,b){const ab=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l2=ab[0]**2+ab[1]**2+ab[2]**2;let t=((c[0]-a[0])*ab[0]+(c[1]-a[1])*ab[1]+(c[2]-a[2])*ab[2])/l2;t=Math.max(0,Math.min(1,t));return[a[0]+ab[0]*t,a[1]+ab[1]*t,a[2]+ab[2]*t]}
function mount(view,meta){
 view.innerHTML=`<style>
 .pchips{display:flex;gap:6px;justify-content:center;margin:8px 0}
 .pch{width:46px;height:50px;border-radius:8px;border:2px solid #7a2a14;background:#3a1a10;color:#7a4a3a;font:700 26px/1 'Russo One',system-ui,sans-serif;cursor:pointer;padding:0}
 .pch.on{background:linear-gradient(170deg,#ff7a45,#d8401c);color:#2a0d05;border-color:#ffd24a;box-shadow:0 0 12px rgba(255,140,60,.6)}
 .pch.here{outline:3px solid #ffd24a;outline-offset:2px}
 .walk{display:flex;gap:8px;justify-content:center;align-items:center;margin:6px 0}
 .walk .btn{min-width:64px;font-size:18px;touch-action:none;user-select:none}
 </style>
 <div class="pv"><h1>${PV.esc(meta.t)}</h1><p class="goal">Хвърли ринг на куката на всяка лопатка — малкото рамо отстрани на дръжката, с кукичка нагоре. Стрелката горе е по-широка от ринга и през нея не минава. Закачен на куката, рингът виси встрани и тежестта му обръща лопатката, а буквата излиза горе. Обърнеш ли всичките 6 — пише ПОБЕДА.</p>
 <div class="stage tall beach" id="stg"><div class="loading" id="ld">Зареждане на 3D…</div><div class="hud">Хвърляния <b id="th">0</b> · Време <b id="tm">0:00</b></div><svg class="ovl" id="ov" aria-hidden="true"></svg></div>
 <div class="pchips" id="ch">${WORD.map((c,i)=>`<button class="pch" data-i="${i}" aria-label="Отиди при лопатка ${i+1}, буква ${c}">${c}</button>`).join('')}</div>
 <div class="walk"><button class="btn" id="wl" aria-label="Върви наляво">◀</button><span style="color:var(--mut);font-size:14px">върви</span><button class="btn" id="wr" aria-label="Върви надясно">▶</button><button class="btn" id="aim" aria-pressed="false">🎯 Мерник</button></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="bar" id="mb"><button class="btn" id="rs">↺ Отначало</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Застанеш пред лопатка (докосни буквата отдолу или върви с ◀ ▶). Сложи пръст върху картината и плъзни нагоре — като хвърляне. По-дълго плъзгане = по-силно. Наляво/надясно = посоката.</li>
 <li>Рингът лети по истинска физика. Ако падне така, че кукичката мине през дупката му (до около 6 см встрани) — закача се. Удари ли стрелката, рамото или дръжката, отскача и пада в пясъка.</li>
 <li>Закачен, рингът се смъква по кукичката на рамото и виси встрани от дръжката — тежестта му (заедно с удара) превърта лопатката и буквата излиза горе.</li>
 <li>„🎯 Мерник“ показва пътя на ринга, докато плъзгаш. „Подсказка“ показва точното хвърляне. „Решение“ обръща всички лопатки вместо теб.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.textContent=t||'';msgEl.className='msg'+(c?' '+c:'')};
 PV.loadThree().then(init).catch(e=>{$('#ld').textContent=e.message+'. Провери връзката и презареди.'});
 function init(){
  const T=window.THREE,stg=$('#stg');$('#ld').remove();
  const R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));stg.prepend(R.domElement);R.shadowMap.enabled=true;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(52,1,.05,80);
  scene.add(new T.HemisphereLight(0xeef4ff,0xb39a6e,.6));const sun=new T.DirectionalLight(0xfff4e2,.85);sun.position.set(-2,6,4);sun.castShadow=true;sun.shadow.mapSize.set(2048,1024);
  Object.assign(sun.shadow.camera,{left:-4,right:4,top:3,bottom:-3,near:1,far:16});scene.add(sun);
  // sand
  const cv=document.createElement('canvas');cv.width=cv.height=256;const g2=cv.getContext('2d');g2.fillStyle='#e4d8be';g2.fillRect(0,0,256,256);
  for(let i=0;i<6000;i++){const v=Math.random();g2.fillStyle=v<.5?'rgba(150,125,90,.16)':'rgba(255,255,255,.4)';g2.fillRect(Math.random()*256,Math.random()*256,1.5,1.5)}
  const st=new T.CanvasTexture(cv);st.wrapS=st.wrapT=T.RepeatWrapping;st.repeat.set(12,12);
  const ground=new T.Mesh(new T.PlaneGeometry(24,24),new T.MeshStandardMaterial({map:st,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.z=-2;ground.receiveShadow=true;scene.add(ground);
  const red=new T.MeshStandardMaterial({color:0xd8401c,roughness:.65}),rope=new T.MeshStandardMaterial({color:0xcdb487,roughness:1}),grey=new T.MeshStandardMaterial({color:0xb8b6ae,roughness:.95});
  const add=(geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o};
  // concrete blocks far behind
  for(let k=0;k<6;k++)add(new T.BoxGeometry(.9,.8,.7),grey,-4.5+k*1.8+(k%2)*.2,.4,-5.5-(k%3)*.3);
  // base frame
  add(new T.BoxGeometry(6.3,.15,.26),red,0,.075,0);
  for(const x of[-3.05,3.05])add(new T.BoxGeometry(.14,.1,.9),red,x,.05,0);
  // posts with rope band, collar and axle
  for(let i=0;i<6;i++){const x=postX(i);add(new T.CylinderGeometry(PR,PR*1.06,PH,20),red,x,PH/2,0);
   add(new T.CylinderGeometry(PR+.007,PR+.007,.1,20),rope,x,PH-.17,0);add(new T.CylinderGeometry(PR+.014,PR+.014,.07,20),red,x,PY,0);
   const ax=add(new T.CylinderGeometry(.03,.03,padZ(i),14),red,x,PY,padZ(i)/2);ax.rotation.x=Math.PI/2}
  // letter textures
  const letterTex=c=>{const k=document.createElement('canvas');k.width=k.height=128;const q=k.getContext('2d');q.fillStyle='#2b0e06';q.font="700 104px 'Russo One',Arial,sans-serif";q.textAlign='center';q.textBaseline='middle';q.fillText(c,64,70);const t=new T.CanvasTexture(k);return t};
  // paddles
  const bladeShape=new T.Shape();bladeShape.moveTo(-.022,-.44);bladeShape.lineTo(-BW,-.57);bladeShape.lineTo(-BW,-LB1);bladeShape.lineTo(BW,-LB1);bladeShape.lineTo(BW,-.57);bladeShape.lineTo(.022,-.44);bladeShape.closePath();
  const bladeGeo=new T.ExtrudeGeometry(bladeShape,{depth:.025,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:1});bladeGeo.translate(0,0,-.0125);
  const arrowShape=new T.Shape();arrowShape.moveTo(-AWH,LT-.13);arrowShape.lineTo(AWH,LT-.13);arrowShape.lineTo(0,LT+.02);arrowShape.closePath();
  const arrowGeo=new T.ExtrudeGeometry(arrowShape,{depth:.022,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:1});arrowGeo.translate(0,0,-.011);
  const pads=[];
  for(let i=0;i<6;i++){const gp=new T.Group();gp.position.set(postX(i),PY,padZ(i));scene.add(gp);
   const m=(geo,mat,x,y,z)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;gp.add(o);return o};
   m(new T.CylinderGeometry(RS,RS,LT-.1+LB0,12),red,0,(LT-.1-LB0)/2,0);
   m(arrowGeo,red,0,0,0);
   const am=LP(LA,AL/2,0),arm=m(new T.CylinderGeometry(AR,AR,AL,10),red,am[0],am[1],0);arm.rotation.z=-(Math.PI/2-AA);
   const sm=LP(LA,AL,(SH-SD)/2),stub=m(new T.CylinderGeometry(AR,AR,SH+SD,10),red,sm[0],sm[1],0);stub.rotation.z=AA;
   const kt=LP(LA,AL,SH),kb=LP(LA,AL,0);m(new T.SphereGeometry(KR,14,10),red,kt[0],kt[1],0);m(new T.SphereGeometry(AR*1.4,10,8),red,kb[0],kb[1],0);
   const hub=m(new T.CylinderGeometry(.04,.04,.05,16),red,0,0,0);hub.rotation.x=Math.PI/2;
   m(bladeGeo,red,0,0,0);
   const lt=new T.Mesh(new T.PlaneGeometry(.22,.22),new T.MeshStandardMaterial({map:letterTex(WORD[i]),transparent:true,roughness:.8}));lt.position.set(0,-(.57+LB1)/2,.0175);lt.rotation.z=Math.PI;gp.add(lt);
   pads.push({i,x:postX(i),z:padZ(i),ph:PHMIN,w:0,mr:0,lr:LPEG,flipped:false,settle:0,g:gp})}
  // rings
  const rc=document.createElement('canvas');rc.width=256;rc.height=32;const r2=rc.getContext('2d');r2.fillStyle='#dccaa2';r2.fillRect(0,0,256,32);
  r2.strokeStyle='rgba(120,95,60,.45)';r2.lineWidth=2;for(let x=-32;x<256;x+=7){r2.beginPath();r2.moveTo(x,0);r2.lineTo(x+32,32);r2.stroke()}
  r2.fillStyle='#cf3a22';for(let k=0;k<8;k++)r2.fillRect(k*32+4,0,12,32);
  const rtex=new T.CanvasTexture(rc);rtex.wrapS=T.RepeatWrapping;
  const ringGeo=new T.TorusGeometry(RM,RT,10,44),ringMat=new T.MeshStandardMaterial({map:rtex,roughness:.95});
  const mkRing=()=>{const o=new T.Mesh(ringGeo,ringMat);o.castShadow=true;scene.add(o);return o};
  const trail=new T.Line(new T.BufferGeometry(),new T.LineDashedMaterial({color:0xffd24a,dashSize:.06,gapSize:.04}));trail.visible=false;scene.add(trail);
  const handRing=mkRing();
  // ---- state ----
  let rings=[],cur=null,state='hand',endT=0,px=standX(0),goal=px,walkDir=0,camX=px,throws=0,tm=null,won=false,aim=false,auto=false,autoWait=0,lastOut='';
  const hand=()=>[px+HOFF,HANDY,LINEZ];
  const Z3=new T.Vector3(0,0,1);
  function setRingMesh(r){const ax=new T.Vector3(...r.ax).normalize();r.m.quaternion.setFromUnitVectors(Z3,ax);r.m.rotateZ(r.spin||0);r.m.position.set(...r.c)}
  function pstep(p,dt){const I=IP+p.mr*R2;p.w+=(G*(p.mr*(HP[0]*Math.cos(p.ph)+HP[1]*Math.sin(p.ph))-MD*Math.sin(p.ph))-CB*p.w)/I*dt;p.ph+=p.w*dt;
   if(p.ph<PHMIN){p.ph=PHMIN;p.w=p.w<0?-p.w*.25:p.w;if(Math.abs(p.w)<.05)p.w=0}
   if(p.ph>PHMAX){p.ph=PHMAX;p.w=p.w>0?-p.w*.2:p.w;if(Math.abs(p.w)<.05)p.w=0}
}
  function kick(p,pt,vo,vn){const dpx=MR*(vn[0]-vo[0]),dpy=MR*(vn[1]-vo[1]),rx=pt[0]-p.x,ry=pt[1]-PY;const Jz=-(rx*dpy-ry*dpx);p.w-=Jz/(IP+p.mr*R2)}
  function tumble(r,s){r.tum=[(Math.random()-.5)*s,(Math.random()-.5)*s*.3,(Math.random()-.5)*s]}
  function contact(r,Q,ro,pad,kind){const d=[r.c[0]-Q[0],r.c[1]-Q[1],r.c[2]-Q[2]],a=RO+ro,b=RT+ro+.004;const q=(d[0]*d[0]+d[2]*d[2])/(a*a)+d[1]*d[1]/(b*b);if(q>=1)return false;
   let N=[d[0]/(a*a),d[1]/(b*b),d[2]/(a*a)];const nl=Math.hypot(...N);N=nl>1e-9?N.map(x=>x/nl):[0,1,0];const sq=Math.sqrt(Math.max(q,1e-4));
   r.c=[Q[0]+d[0]/sq,Q[1]+d[1]/sq,Q[2]+d[2]/sq];const vn=r.v[0]*N[0]+r.v[1]*N[1]+r.v[2]*N[2];
   if(vn<0){const old=r.v.slice(),vt=r.v.map((x,k)=>x-vn*N[k]);r.v=vt.map((x,k)=>x*.7-.3*vn*N[k]);if(pad)kick(pad,Q,old,r.v);if(!r.hit)r.hit=kind;if(Math.abs(vn)>.4)tumble(r,14)}
   return true}
  function attach(r,p){const hk=hookOf(p),rx=hk[0]-p.x,ry=hk[1]-PY,Lz=MR*(rx*r.v[1]-ry*r.v[0]),I0=IP+p.mr*R2;
   p.mr+=MR;const I1=IP+p.mr*R2;p.w=(I0*p.w-Lz)/I1;r.st='att';r.p=p;r.slide=SH;r.tum=null}
  // a caught ring first drops down the hook onto the arm (lying flat round the hook), then, as the paddle turns, it swings
  // to hang from the arm next to the hook, with the arm through its hole
  function attPose(r){const p=r.p,u=U(p.ph);r.slide+=(0-r.slide)*.18;
   const fl=toW(p,LP(LA,AL,r.slide+AR+RT)),hp=toW(p,HP),hg=[hp[0],hp[1]-(RM-AR),p.z];
   const sw=[SDIR[0]*u[1]+SDIR[1]*u[0],-SDIR[0]*u[0]+SDIR[1]*u[1],0],aw=[AD[0]*u[1]+AD[1]*u[0],-AD[0]*u[0]+AD[1]*u[1],0];
   const tilt=Math.acos(Math.max(-1,Math.min(1,u[1]))),w=Math.max(0,Math.min(1,(tilt-.55)/.7))*(r.slide<.01?1:0);r.hw=(r.hw||0)+(w-(r.hw||0))*.2;const k=r.hw;
   r.c=fl.map((v,i)=>v+(hg[i]-v)*k);r.ax=sw.map((v,i)=>v+(aw[i]-v)*k)}
  function rstep(r,dt,prev){const cp=r.c.slice();r.v[1]-=G*dt;for(let k=0;k<3;k++)r.c[k]+=r.v[k]*dt;r.t+=dt;
   if(r.tum){const t=new T.Vector3(...r.tum),a=new T.Vector3(...r.ax);a.add(t.clone().cross(a).multiplyScalar(dt)).normalize();r.ax=[a.x,a.y,a.z]}
   r.spin+=9*dt;
   // nearest-target bookkeeping for feedback
   for(const p of pads){const Tn=hookOf(p),Tp=prev[p.i];if(r.cool[p.i]>0){r.cool[p.i]-=dt;continue}
    const sP=Tp[1]-cp[1],sN=Tn[1]-r.c[1];
    if(sP<0&&sN>=0){const f=-sP/(sN-sP),cx=cp[0]+(r.c[0]-cp[0])*f,cz=cp[2]+(r.c[2]-cp[2])*f,tx=Tp[0]+(Tn[0]-Tp[0])*f,tz=Tp[2]+(Tn[2]-Tp[2])*f,rho=Math.hypot(cx-tx,cz-tz);
     if(Math.abs(cx-tx)<.5&&(!r.cross||rho<r.cross.rho))r.cross={rho,dx:cx-tx,dz:cz-tz,i:p.i};
     if(rho<RI-KR*1.6&&Math.cos(p.ph)>.55){attach(r,p);return}
     if(rho<RO+KR*.6){let nx=cx-tx,nz=cz-tz;const nn=Math.hypot(nx,nz);if(nn<1e-6){nx=Math.random()-.5;nz=.5}else{nx/=nn;nz/=nn}
      const old=r.v.slice();r.v=[r.v[0]*.3+nx*1.1,Math.abs(r.v[1])*.18,r.v[2]*.3+nz*1.1];r.cool[p.i]=.3;kick(p,Tn,old,r.v);r.hit=r.hit||'rim';tumble(r,16)}}}
   // a ring that has come to rest on an edge (never on a hook) slips off after a while and drops to the sand
   if(r.t>3.2&&!r.slip){r.slip=true;r.v=[r.v[0]*.3,0,.6];tumble(r,6)}
   if(r.slip){if(r.c[1]<RT){r.c[1]=RT;r.v=[0,0,0];r.st='rest';r.tum=null;r.ax=[0,1,0]}return}
   // paddles: shaft, blade
   for(const p of pads){const u=U(p.ph),a=[p.x-LB0*u[0],PY-LB0*u[1],p.z],b=[p.x+(LT-.19)*u[0],PY+(LT-.19)*u[1],p.z];
    contact(r,segClosest(r.c,a,b),RS,p,'shaft');
    const at=(l,s2)=>[p.x+l*u[0]+s2*u[1],PY+l*u[1]-s2*u[0],p.z],aL=at(LT-.13,-AWH),aR=at(LT-.13,AWH),aT=at(LT+.02,0);
    for(const[q1,q2]of[[aL,aR],[aL,aT],[aR,aT]])contact(r,segClosest(r.c,q1,q2),.012,p,'arrow');
    const hb=toW(p,LP(LA,AL,0));contact(r,segClosest(r.c,toW(p,LP(LA,0,0)),hb),AR,p,'arm');if(Math.hypot(r.c[0]-hb[0],r.c[2]-hb[2])>RI-AR-.004)contact(r,segClosest(r.c,toW(p,LP(LA,AL,-SD)),toW(p,LP(LA,AL,SH-KR))),AR,p,'hook');
    const mid=(.57+LB1)/2,hl=(LB1-.57)/2,cc=[p.x-mid*u[0],PY-mid*u[1],p.z],d=[r.c[0]-cc[0],r.c[1]-cc[1]],pu=[u[1],-u[0]];
    let su=Math.max(-hl,Math.min(hl,d[0]*-u[0]+d[1]*-u[1])),sp=Math.max(-BW,Math.min(BW,d[0]*pu[0]+d[1]*pu[1]));
    contact(r,[cc[0]-su*u[0]+sp*pu[0],cc[1]-su*u[1]+sp*pu[1],p.z],.014,p,'blade')}
   for(let i=0;i<6;i++)contact(r,segClosest(r.c,[postX(i),0,0],[postX(i),PH,0]),PR,null,'post');
   contact(r,[Math.max(-3.15,Math.min(3.15,r.c[0])),Math.max(0,Math.min(.15,r.c[1])),Math.max(-.13,Math.min(.13,r.c[2]))],0,null,'frame');
   if(r.c[1]<RT){r.c[1]=RT;if(r.v[1]<0)r.v[1]*=-.12;r.v[0]*=.5;r.v[2]*=.5;if(Math.hypot(...r.v)<.25||r.t>6){r.v=[0,0,0];r.st='rest';r.tum=null;r.ax=[0,1,0]}}}
  // ---- throw / input ----
  const ov=$('#ov'),W=()=>stg.clientWidth,H=()=>stg.clientHeight;
  const toV=(dx,up)=>{const k=Math.max(0,Math.min(1.25,up/(H()*.55))),s=SMIN+SRNG*k,yaw=dx/W()*.6,ca=Math.cos(ALPHA);return[s*ca*Math.sin(yaw),s*Math.sin(ALPHA),-s*ca*Math.cos(yaw)]};
  const fromV=v=>{const s=Math.hypot(...v),k=(s-SMIN)/SRNG,yaw=Math.atan2(v[0],-v[2]);return{dx:yaw/.6*W(),up:k*H()*.55}};
  const handScreen=()=>{const v=new T.Vector3(...hand()).project(cam);return[(v.x+1)/2*W(),(1-v.y)/2*H()]};
  function arrowSvg(dx,up,col,dash){const[hx,hy]=handScreen(),k=up/(H()*.55),gh=H()*.5,gy=H()*.25,fill=Math.max(0,Math.min(1.25,k))/1.25;
   return`<line x1="${hx}" y1="${hy}" x2="${hx+dx}" y2="${hy-up}" stroke="${col}" stroke-width="5" stroke-linecap="round"${dash?' stroke-dasharray="10 8"':''}/><circle cx="${hx+dx}" cy="${hy-up}" r="8" fill="${col}"/>
   <rect x="${W()-26}" y="${gy}" width="14" height="${gh}" rx="7" fill="rgba(0,0,0,.45)" stroke="#fff" stroke-width="1.5"/><rect x="${W()-24}" y="${gy+gh*(1-fill)}" width="10" height="${gh*fill}" rx="5" fill="${col}"/>
   <text x="${W()-19}" y="${gy-8}" fill="#fff" font-size="13" text-anchor="middle" font-weight="700">${Math.round(SMIN*0+(SMIN+SRNG*Math.max(0,Math.min(1.25,k)))*10)/10} м/с</text>`}
  function path(v,maxT){const pts=[];let p=hand(),vv=v.slice();for(let t=0;t<maxT;t+=1/60){pts.push(new T.Vector3(...p));vv[1]-=G/60;p=p.map((x,k)=>x+vv[k]/60);if(p[1]<0||p[2]<-.6)break}return pts}
  function showTrail(v,maxT){if(!v){trail.visible=false;return}trail.geometry.dispose();trail.geometry=new T.BufferGeometry().setFromPoints(path(v,maxT));trail.computeLineDistances();trail.visible=true}
  let sw=null;
  stg.addEventListener('pointerdown',e=>{if(auto){auto=false;msg('Решението спря — продължаваш ти.')}if(state!=='hand'||Math.abs(goal-px)>.01)return;e.preventDefault();stg.setPointerCapture(e.pointerId);sw={x:e.clientX,y:e.clientY,dx:0,up:0}});
  stg.addEventListener('pointermove',e=>{if(!sw)return;sw.dx=e.clientX-sw.x;sw.up=Math.max(0,sw.y-e.clientY);ov.innerHTML=arrowSvg(sw.dx,sw.up,'#fff',false);if(aim)showTrail(toV(sw.dx,sw.up),2)});
  const rel=e=>{if(!sw)return;const s=sw;sw=null;ov.innerHTML='';trail.visible=false;if(e.type==='pointercancel'||s.up<15)return;throwRing(toV(s.dx,s.up),false)};
  stg.addEventListener('pointerup',rel);stg.addEventListener('pointercancel',rel);
  function throwRing(v,isAuto){if(state!=='hand')return;state='fly';if(!isAuto){throws++;$('#th').textContent=throws;if(!tm)tm=PV.timer($('#tm'))}
   const r={c:hand(),v:v.slice(),ax:[0,1,.12],spin:0,t:0,st:'fly',cool:[0,0,0,0,0,0],m:mkRing(),hit:null,cross:null,auto:isAuto};rings.push(r);cur=r;handRing.visible=false;
   const rest=rings.filter(x=>x.st==='rest');if(rest.length>14){const o=rest[0];scene.remove(o.m);rings.splice(rings.indexOf(o),1)}msg(isAuto?'Точното хвърляне…':'')}
  function outcome(r){if(r.st==='att')return r.auto?'Закачи — лопатката се обръща…':'Закачи! Тежестта на ринга обръща лопатката…';
   const h={rim:'Удари върха на куката и падна — съвсем малко встрани.',arrow:'Удари стрелката горе — тя е по-широка от ринга, там не се закача. Целѝ куката отстрани.',arm:'Удари рамото на куката.',hook:'Удари куката отстрани.',shaft:'Удари дръжката на лопатката.',blade:'Удари лопатката.',post:'Удари стълба.',frame:'Удари рамката.'}[r.hit];
   const c=r.cross;let f='';if(c){const s=[];if(c.dz>.06)s.push('късо — по-силно');else if(c.dz<-.06)s.push('дълго — по-слабо');if(c.dx<-.06)s.push('наляво — дай малко надясно');else if(c.dx>.06)s.push('надясно — дай малко наляво');f=s.length?' Рингът мина '+s.join(', ')+'.':''}else f=' Не стигна до куката — по-силно.';
   return(h||'Не закачи.')+f}
  // walking
  const hold=(b,d)=>{const on=e=>{e.preventDefault();if(auto)auto=false;walkDir=d},off=()=>{if(walkDir===d)walkDir=0};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off)};
  hold($('#wl'),-1);hold($('#wr'),1);
  const kd=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const d=e.key==='ArrowLeft'?-1:1;if(e.type==='keydown'){walkDir=d;auto=false}else if(walkDir===d)walkDir=0}};
  document.addEventListener('keydown',kd);document.addEventListener('keyup',kd);
  $('#ch').addEventListener('click',e=>{const b=e.target.closest('.pch');if(!b)return;auto=false;goal=standX(+b.dataset.i)});
  $('#aim').onclick=()=>{aim=!aim;$('#aim').setAttribute('aria-pressed',aim)};
  function nearestOpen(){let best=null,bd=1e9;for(const p of pads){if(p.flipped||p.mr)continue;const d=Math.abs(standX(p.i)-px);if(d<bd){bd=d;best=p}}return best}
  $('#hn').onclick=()=>{if(state!=='hand')return;const p=nearestOpen();if(!p)return;if(Math.abs(standX(p.i)-px)>.05){goal=standX(p.i);msg(`Подсказка: застани пред „${WORD[p.i]}“ — отивам там. Натисни пак.`,'ok');return}
   const v=solveV(hand(),hookOf(p)),a=fromV(v);ov.innerHTML=arrowSvg(a.dx,a.up,'#ffd24a',true);showTrail(v,2);msg(`Подсказка: плъзни по жълтата стрелка — скорост ${Math.hypot(...v).toFixed(1)} м/с, ъгъл 48°.`,'ok');
   setTimeout(()=>{if(!sw){ov.innerHTML='';trail.visible=false}},3500)};
  $('#so').onclick=()=>{if(!nearestOpen())return;auto=true;autoWait=0;msg('Решение: обръщам лопатките една по една. Докосни картината, за да поемеш.')};
  function resetAll(){for(const r of rings)scene.remove(r.m);rings=[];cur=null;state='hand';handRing.visible=true;
   for(const p of pads){p.ph=PHMIN;p.w=0;p.mr=0;p.lr=LPEG;p.flipped=false;p.settle=0}won=false;throws=0;$('#th').textContent=0;if(tm){tm.reset()}auto=false;chips();msg('Отначало. Плъзни нагоре, за да хвърлиш.')}
  $('#rs').onclick=resetAll;
  function chips(){view.querySelectorAll('.pch').forEach((b,i)=>{b.classList.toggle('on',pads[i].flipped);b.classList.toggle('here',Math.abs(standX(i)-goal)<.01)})}
  // ---- loop ----
  let last=performance.now(),cw=0,chh=0;
  function frame(now){if(!document.body.contains(R.domElement)){document.removeEventListener('keydown',kd);document.removeEventListener('keyup',kd);return}
   const dt=Math.min(.05,(now-last)/1000);last=now;
   // walking
   if(walkDir){goal=Math.max(standX(0)-.6,Math.min(standX(5)+.6,px+walkDir*1.2*dt));}
   const dd=goal-px;px+=Math.sign(dd)*Math.min(Math.abs(dd),1.3*dt);
   // physics
   const n=Math.ceil(dt*1000),h=dt/n;
   for(let s=0;s<n;s++){const prev=pads.map(hookOf);for(const p of pads)pstep(p,h);for(const r of rings)if(r.st==='fly')rstep(r,h,prev)}
   for(const r of rings)if(r.st==='att')attPose(r);
   // flips
   for(const p of pads){if(p.mr&&!p.flipped){if(p.ph>PHMAX-.004&&Math.abs(p.w)<.15)p.settle+=dt;else p.settle=0;
     if(p.settle>.35){p.flipped=true;chips();const left=pads.filter(q=>!q.flipped).length;
      if(!left){const tt=tm?tm.stop():0;if(auto||cur&&cur.auto){auto=false;msg('Ето така — ПОБЕДА!','ok')}else if(!won){won=true;PV.markDone(meta.id);msg('ПОБЕДА!','ok');setTimeout(()=>PV.win(`ПОБЕДА! ${throws} хвърляния за ${PV.fmt(tt)}.`,()=>resetAll()),900)}}
      else msg(`„${WORD[p.i]}“ е горе! Остават ${left}.`,'ok')}}}
   // throw end
   if(state==='fly'&&cur&&cur.st!=='fly'){if(!endT){endT=now;msg(outcome(cur),cur.st==='att'?'ok':'bad')}else if(now-endT>700){state='hand';endT=0;handRing.visible=true}}
   // autopilot
   if(auto&&state==='hand'){const p=nearestOpen()||pads.find(q=>!q.flipped&&!q.mr);if(!p){if(pads.every(q=>q.flipped||q.mr)){}}
    else{const gx=standX(p.i);if(Math.abs(goal-gx)>1e-6)goal=gx;if(Math.abs(px-gx)<1e-4&&pads.every(q=>Math.abs(q.w)<.02||q.flipped)){autoWait+=dt;if(autoWait>.45){autoWait=0;throwRing(solveV(hand(),hookOf(p)),true)}}else autoWait=0}}
   // visuals
   for(const p of pads)p.g.rotation.z=-p.ph;
   for(const r of rings){setRingMesh(r)}
   const hd=hand();handRing.position.set(hd[0]+.2,hd[1]-.2,hd[2]+.5);handRing.quaternion.setFromUnitVectors(Z3,new T.Vector3(-.2,1,.5).normalize());
   camX+=(px-camX)*Math.min(1,dt*6);cam.position.set(camX+.04,1.9,LINEZ+1.35);cam.lookAt(camX+HOFF*.7,1.02,0);
   const w=stg.clientWidth,hh=stg.clientHeight;if(w!==cw||hh!==chh){cw=w;chh=hh;R.setSize(w,hh,false);R.domElement.style.width='100%';R.domElement.style.height='100%';cam.aspect=w/hh;cam.updateProjectionMatrix()}
   if(Math.abs(goal-px)>1e-3||walkDir)chips();
   R.render(scene,cam);requestAnimationFrame(frame)}
  chips();requestAnimationFrame(frame);
  msg('Плъзни нагоре по картината, за да хвърлиш ринга към куката отстрани на лопатката.');
  view.__pad={pads,get px(){return px},get state(){return state},rings:()=>rings};
 }
}
window.PVREG('paddles',mount);
}
