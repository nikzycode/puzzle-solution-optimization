{
const PV=window.PV;
// world: metres, y up, the thrower stands at z=0 and throws toward +z
const G=9.81,DT=1/1000;
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.sqrt(dot(a,a)),nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},madd=(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];
// quaternions [w,x,y,z]
const qmul=(a,b)=>[a[0]*b[0]-a[1]*b[1]-a[2]*b[2]-a[3]*b[3],a[0]*b[1]+a[1]*b[0]+a[2]*b[3]-a[3]*b[2],a[0]*b[2]-a[1]*b[3]+a[2]*b[0]+a[3]*b[1],a[0]*b[3]+a[1]*b[2]-a[2]*b[1]+a[3]*b[0]];
const qcon=q=>[q[0],-q[1],-q[2],-q[3]];
const qrot=(q,v)=>{const u=[q[1],q[2],q[3]],t=mul(crs(u,v),2);return add(add(v,mul(t,q[0])),crs(u,t))};
const qnrm=q=>{const l=Math.hypot(q[0],q[1],q[2],q[3]);return[q[0]/l,q[1]/l,q[2]/l,q[3]/l]};
const qaxis=(ax,an)=>{const s=Math.sin(an/2),a=nrm(ax);return[Math.cos(an/2),a[0]*s,a[1]*s,a[2]*s]};
// ---- static colliders: hit(p,r,out) pushes contacts {n,pen,e,mu,tag} ----
const C={
 ground:(e,mu)=>({hit(p,r,o){if(p[1]<r)o.push({n:[0,1,0],pen:r-p[1],e,mu,sand:true,tag:'sand'})}}),
 box:(c,h,e,mu,tag)=>({hit(p,r,o){const q=[0,1,2].map(i=>Math.max(c[i]-h[i],Math.min(c[i]+h[i],p[i]))),d=sub(p,q),l=len(d);
  if(l>1e-9){if(l<r)o.push({n:mul(d,1/l),pen:r-l,e,mu,tag})}else{let bi=1,bp=1e9,bs=1;for(let i=0;i<3;i++)for(const s of[-1,1]){const pen=s>0?c[i]+h[i]-p[i]:p[i]-(c[i]-h[i]);if(pen<bp){bp=pen;bi=i;bs=s}}const n=[0,0,0];n[bi]=bs;o.push({n,pen:bp+r,e,mu,tag})}}}),
 obb:(c,ax,h,e,mu,tag)=>({hit(p,r,o){const d=sub(p,c),l=ax.map(a=>dot(d,a));if(Math.abs(l[0])>h[0]+r||Math.abs(l[1])>h[1]+r||Math.abs(l[2])>h[2]+r)return;const cl=l.map((x,i)=>Math.max(-h[i],Math.min(h[i],x))),dd=[l[0]-cl[0],l[1]-cl[1],l[2]-cl[2]],dl=len(dd);
  if(dl>1e-9){if(dl<r){const nl=mul(dd,1/dl);o.push({n:add(add(mul(ax[0],nl[0]),mul(ax[1],nl[1])),mul(ax[2],nl[2])),pen:r-dl,e,mu,tag})}}
  else{let bi=2,bp=1e9,bs=1;for(let i=0;i<3;i++)for(const s of[-1,1]){const pen=h[i]-s*l[i];if(pen<bp){bp=pen;bi=i;bs=s}}o.push({n:mul(ax[bi],bs),pen:bp+r,e,mu,tag})}}}),
 cap:(a,b,rc,e,mu,tag)=>{const ab=sub(b,a),L2=dot(ab,ab);return{hit(p,r,o){let t=dot(sub(p,a),ab)/L2;t=Math.max(0,Math.min(1,t));const d=sub(p,madd(a,ab,t)),l=len(d);if(l<r+rc&&l>1e-9)o.push({n:mul(d,1/l),pen:r+rc-l,e,mu,tag})}}},
 tor:(c,n,R,rt,e,mu,tag)=>({c,n,R,hit(p,r,o){const d=sub(p,c),a=dot(d,n);if(Math.abs(a)>r+rt)return;const pl=madd(d,n,-a),pll=len(pl);if(pll<1e-9||Math.abs(pll-R)>r+rt)return;const dd=sub(p,madd(c,pl,R/pll)),l=len(dd);if(l<r+rt&&l>1e-9)o.push({n:mul(dd,1/l),pen:r+rt-l,e,mu,tag})}}),
 cup:(c,R,h,e,mu,tag)=>({hit(p,r,o){const dx=p[0]-c[0],dz=p[2]-c[2],y=p[1]-c[1],rho=Math.hypot(dx,dz);if(y<-r||y>h+r||rho>R+r)return;
  if(y>0&&y<h&&rho>1e-6){const nx=dx/rho,nz=dz/rho;if(rho<R){if(R-rho<r)o.push({n:[-nx,0,-nz],pen:r-(R-rho),e,mu,tag})}else if(rho-R<r)o.push({n:[nx,0,nz],pen:r-(rho-R),e,mu,tag})}
  if(rho<R&&Math.abs(y)<r)o.push(y>=0?{n:[0,1,0],pen:r-y,e:e*.6,mu,tag}:{n:[0,-1,0],pen:r+y,e,mu,tag})}}),
 sph:(c,rs,e,mu,tag)=>({hit(p,r,o){const d=sub(p,c),l=len(d);if(l<r+rs&&l>1e-9)o.push({n:mul(d,1/l),pen:r+rs-l,e,mu,tag})}})
};
// ---- ring (torus) rigid body ----
const RG={R:.14,r:.03,m:.3,N:24};RG.Ia=RG.m*(RG.R*RG.R+.75*RG.r*RG.r);RG.Id=RG.m*(RG.R*RG.R/2+.625*RG.r*RG.r);
const SAMP=[...Array(RG.N)].map((_,i)=>{const a=i/RG.N*2*Math.PI;return[RG.R*Math.cos(a),0,RG.R*Math.sin(a)]});
const Iinv=(q,x)=>{const b=qrot(qcon(q),x);return qrot(q,[b[0]/RG.Id,b[1]/RG.Ia,b[2]/RG.Id])};
function ringStep(b,dt,cols){
 b.v[1]-=G*dt;b.p=madd(b.p,b.v,dt);
 let w=Iinv(b.q,b.L);const wl=len(w);if(wl>1e-9)b.q=qnrm(qmul(qaxis(w,wl*dt),b.q));
 let touch=0;const o=[];
 for(const s of SAMP){const rr=qrot(b.q,s),p=add(b.p,rr);o.length=0;for(const c of cols)c.hit(p,RG.r,o);
  for(const ct of o){touch++;b.tags.add(ct.tag);b.p=madd(b.p,ct.n,ct.pen*.6);
   w=Iinv(b.q,b.L);const vp=add(b.v,crs(w,rr)),vn=dot(vp,ct.n);if(vn>=0)continue;
   const kn=1/RG.m+dot(ct.n,crs(Iinv(b.q,crs(rr,ct.n)),rr)),jn=-(1+(vn>-.4?0:ct.e))*vn/kn;let J=mul(ct.n,jn);
   const vt=madd(vp,ct.n,-vn),vtl=len(vt);
   if(vtl>1e-6){const t=mul(vt,1/vtl),kt=1/RG.m+dot(t,crs(Iinv(b.q,crs(rr,t)),rr));J=madd(J,t,-Math.min(vtl/kt,ct.mu*jn))}
   b.v=madd(b.v,J,1/RG.m);b.L=add(b.L,crs(rr,J))}}
 if(touch){b.v=mul(b.v,1-1.2*dt);b.L=mul(b.L,1-2.5*dt)}
 b.t+=dt;b.touch=touch>0;
 if(touch&&len(b.v)<.07&&len(Iinv(b.q,b.L))<.8)b.rest+=dt;else b.rest=0}
// ---- ball ----
function ballStep(b,dt,cols){
 b.v[1]-=G*dt;b.v=mul(b.v,1-.02*dt);b.p=madd(b.p,b.v,dt);const o=[];for(const c of cols)c.hit(b.p,b.r,o);
 let ns=null;
 for(const ct of o){b.tags.add(ct.tag);b.p=madd(b.p,ct.n,ct.pen);ns=ns?add(ns,ct.n):ct.n;const vn=dot(b.v,ct.n);if(vn>=0)continue;
  const hard=vn<-.3,dvn=-(1+(hard?ct.e:0))*vn,vt=madd(b.v,ct.n,-vn),vtl=len(vt);b.v=madd(b.v,ct.n,dvn);
  if(vtl>1e-6){const dvt=Math.min(ct.mu*dvn,hard?vtl*2/7:Math.min(vtl,.6*dt));b.v=madd(b.v,vt,-dvt/vtl)}
  if(ct.sand){b.v[0]*=1-5*dt;b.v[2]*=1-5*dt}}
 b.t+=dt;b.touch=!!ns;
 if(ns){const n=nrm(ns);b.om=mul(crs(n,b.v),1/b.r)}
 const wl=len(b.om);if(wl>1e-6)b.q=qnrm(qmul(qaxis(b.om,wl*dt),b.q));
 if(b.touch&&len(b.v)<.05)b.rest+=dt;else b.rest=0}
// ---- the three games ----
const RAD=Math.PI/180;
const GAMES={
 ringtoss:{kind:'ring',ang:42,els:[42,46,38,50,34,55,30],need:'халки',levels:['Близо · 2,5 м','Средно · 3,5 м','Далеч · 4,5 м'],yl:1.55,
  goal:'Зелен кол стърчи от кутия насред пясъка. Хвърли раираните халки така, че да паднат <b>около кола</b>. Трябват <b>5 халки</b> на кола.',
  help:['Халката лети въртейки се, като истинска: удари ли кола с ръба, отскача. Мине ли колът през дупката, тя се плъзга надолу до кутията.','Халките на кола се трупат една върху друга. Халките на пясъка остават там, където паднат.'],
  build(K,lv){const D=[2.5,3.5,4.5][lv],top=2.25,bt=.55;K.box([0,bt/2,D],[.32,bt/2,.32],K.M.green);K.cyl([0,bt,D],[0,top,D],.028,K.M.lime);K.sph([0,top,D],.03,K.M.lime);K.line(D);
   const cols=[C.box([0,bt/2,D],[.32,bt/2,.32],.3,.5,'box'),C.cap([0,bt,D],[0,top,D],.028,.3,.25,'pole')];
   const test=b=>{const n=qrot(b.q,[0,1,0]);if(Math.abs(n[1])<.15)return false;const y=b.p[1]-(n[0]*(0-b.p[0])+n[2]*(D-b.p[2]))/n[1];return len(sub([0,y,D],b.p))<RG.R-RG.r*.5&&y<top+.03&&y>bt-.08};
   return{cols,D,targets:[{name:'кола',need:5,have:0,aim:()=>[0,top+.1,D],test}],cams:camsFor(D,1.45)}},
 },
 hooptree:{kind:'ball',r:.1,ang:58,els:[58,62,55,66,52,68,48,45],need:'гнезда',levels:['3 гнезда','5 гнезда'],yl:1.9,
  goal:'Висок зелен стълб с рамене. На края на всяко рамо има малка халка-гнездо. Хвърли топката така, че да <b>кацне и да остане</b> в гнездото. Напълни всички.',
  help:['Топката е мека, но отскача. Ако падне твърде бързо или в ръба на халката, излита. Най-добре влиза отгоре, с висока дъга.','Топка, която остане в гнездо, си стои там. Другите се връщат.'],
  build(K,lv){const D=3.2,H=3.3,n=lv?5:3;K.cyl([0,0,D],[0,H,D],.045,K.M.green);K.sph([0,H,D],.045,K.M.green);
   for(let i=0;i<3;i++){const a=i*2.094+.5;K.cyl([0,.7,D],[Math.cos(a)*.65,0,D+Math.sin(a)*.65],.03,K.M.green)}
   const cols=[C.cap([0,0,D],[0,H,D],.045,.4,.4,'pole')];for(let i=0;i<3;i++){const a=i*2.094+.5;cols.push(C.cap([0,.7,D],[Math.cos(a)*.65,0,D+Math.sin(a)*.65],.03,.4,.4,'leg'))}
   const spec=(lv?[[1.05,-55],[1.5,35],[1.95,-20],[2.4,60],[2.85,-60]]:[[1.2,-45],[1.9,40],[2.6,-15]]);
   const targets=spec.map(([y,deg],i)=>{const a=deg*RAD,dir=[Math.sin(a),0,-Math.cos(a)],base=[0,y,D],tip=madd(base,dir,.42),c=madd(base,dir,.42+.075);
    K.cyl(madd(base,dir,.04),tip,.012,K.M.green);K.tor(c,[0,1,0],.075,.013,K.M.lime);
    cols.push(C.cap(madd(base,dir,.04),madd(tip,dir,-.01),.012,.4,.5,'arm'),C.tor(c,[0,1,0],.075,.01,.35,.6,'hold'));
    return{name:`гнездо ${i+1}`,need:1,have:0,aim:()=>add(c,[0,.13,0]),test:b=>b.kind==='ball'&&Math.hypot(b.p[0]-c[0],b.p[2]-c[2])<.045&&b.p[1]>y}});
   return{cols,D,targets,cams:camsFor(D,1.9)}}
 },
 baskets:{kind:'ball',r:.055,ang:52,els:[52,56,48,60,45,64,40,36],need:'кошчета',levels:['Подредба 1','Подредба 2','Случайна'],yl:1.4,
  goal:'Наклонено сиво табло с три телени кошчета: <b>синьо, розово и жълто</b>. Хвърли зелените топки така, че във <b>всяко кошче да остане поне една</b>.',
  help:['Топката отскача от таблото и от телта. В кошчето влиза най-сигурно отгоре, с висока дъга.','Топките на пясъка се връщат. Топка в кошче си остава там.'],
  build(K,lv,rnd){const D=3.3,al=22*RAD,bw=1.9,bh=2.2,y0=.35,u=[1,0,0],v=[0,Math.cos(al),Math.sin(al)],w=[0,Math.sin(al),-Math.cos(al)];
   const bot=[0,y0,D],cen=madd(madd(bot,v,bh/2),w,-.025);K.obb(cen,[u,v,w],[bw/2,bh/2,.025],K.M.grey);
   K.obb(madd(madd(bot,v,bh),w,-.01),[u,v,w],[bw/2+.04,.04,.04],K.M.dark);K.obb(madd(bot,w,-.01),[u,v,w],[bw/2+.04,.04,.04],K.M.dark);
   for(const sx of[-1,1]){K.obb(madd(madd(bot,v,bh/2),u,sx*(bw/2+.02)).map((x,i)=>x-w[i]*.01),[u,v,w],[.04,bh/2+.04,.04],K.M.dark);const topB=madd(madd(madd(bot,v,bh*.9),u,sx*(bw/2-.1)),w,-.05);K.cyl(topB,[sx*(bw/2-.1),0,topB[2]+.9],.03,K.M.dark);K.cyl([sx*(bw/2-.1),y0,D],[sx*(bw/2-.1),0,D],.035,K.M.dark)}
   const cols=[C.obb(cen,[u,v,w],[bw/2,bh/2,.025],.55,.3,'board'),C.obb(madd(madd(bot,v,bh),w,-.01),[u,v,w],[bw/2+.04,.04,.04],.5,.3,'board'),C.obb(madd(bot,w,-.01),[u,v,w],[bw/2+.04,.04,.04],.5,.3,'board')];
   let spots=[[[-.5,.35],[.45,.95],[-.15,1.6]],[[.5,.3],[-.55,1.05],[.25,1.7]]][lv];
   if(!spots){spots=[];for(let k=0;k<200&&spots.length<3;k++){const s=[(rnd()-.5)*1.3,.25+rnd()*1.55];if(spots.every(o=>Math.hypot(o[0]-s[0],(o[1]-s[1])*1.3)>.55))spots.push(s)}}
   const COLS=[[K.M.cyan,'синьото'],[K.M.pink,'розовото'],[K.M.yell,'жълтото']],Rb=.14,hb=.2;
   const targets=spots.map(([x,s],i)=>{const P=madd(madd(bot,u,x),v,s),c=[P[0],P[1],P[2]-Rb-.03];const m=COLS[i][0];
    K.tor(add(c,[0,hb,0]),[0,1,0],Rb,.006,m);K.tor(add(c,[0,hb*.5,0]),[0,1,0],Rb,.004,m);K.tor(c,[0,1,0],Rb,.005,m);K.disc(c,Rb,m);
    for(let k=0;k<14;k++){const a=k/14*Math.PI*2,x2=c[0]+Math.cos(a)*Rb,z2=c[2]+Math.sin(a)*Rb;K.cyl([x2,c[1],z2],[x2,c[1]+hb,z2],.0035,m)}
    const pb=madd(madd(bot,u,x),v,s+hb*.6);K.cyl([c[0],c[1]+hb*.6,c[2]+Rb],[pb[0],pb[1],pb[2]-.01],.012,K.M.dark);
    cols.push(C.cup(c,Rb,hb,.25,.5,'basket'),C.tor(add(c,[0,hb,0]),[0,1,0],Rb,.006,.3,.4,'rim'));
    return{name:COLS[i][1]+' кошче',need:1,have:0,aim:()=>add(c,[0,hb+.22,0]),test:b=>b.kind==='ball'&&Math.hypot(b.p[0]-c[0],b.p[2]-c[2])<Rb&&b.p[1]>c[1]&&b.p[1]<c[1]+hb+.03}});
   return{cols,D,targets,cams:camsFor(D,1.35)}}
 }
};
function camsFor(D,yl){return[{n:'отзад',p:[.12,2.0,-1.5],t:[0,yl,D*.85]},{n:'отстрани',p:[4.3,2.2,D*.3],t:[0,yl,D*.82]},{n:'отблизо',p:[1.1,yl+.55,D-1.55],t:[0,yl+.1,D]}]}
const HAND=[-.16,1.45,0],VMIN=3,VMAX=12,AZM=50*RAD;
function mount(view,meta){
 const cfg=GAMES[meta.id];
 view.innerHTML=`<div class="pv"><h1>${PV.esc(meta.t)}</h1><p class="goal">${cfg.goal}</p>
 <div class="bar seg" id="lvb">${cfg.levels.map((l,i)=>`<button class="btn sm" data-l="${i}" aria-pressed="false">${l}</button>`).join('')}</div>
 <div class="stage beach tall" id="stg"><div class="loading" id="ld">Зареждане на 3D…</div><div class="hud" id="hud"></div>
 <label class="lvl" id="angW">Ъгъл <input type="range" id="ang" min="15" max="70" step="1"><b id="angV"></b></label>
 <svg class="ovl" id="ov" aria-hidden="true"></svg></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="bar"><button class="btn" id="cam">🎥 Изглед: отзад</button><button class="btn" id="pre" aria-pressed="false">Покажи траекторията</button><button class="btn" id="slo" aria-pressed="false">🐢 Забавено</button></div>
 <div class="bar" id="mb"><button class="btn" id="nb">↺ Отначало</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul><li>Плъзни с пръст <b>нагоре</b> по картината и пусни. Колкото по-дълго плъзнеш, толкова по-силно хвърляш. Наляво-надясно задава посоката.</li>
 <li>„Ъгъл“ долу вдясно задава колко нагоре излита хвърлянето: голям ъгъл е висока дъга.</li>${cfg.help.map(h=>`<li>${h}</li>`).join('')}
 <li>„Подсказка“ слага точния ъгъл и показва жълта стрелка за следващата цел. „Решение“ хвърля вместо теб, по една цел на натискане.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.innerHTML=t||'';msgEl.className='msg'+(c?' '+c:'')};
 let lv=+PV.store.get('th_'+meta.id+'_lv',0);if(!(lv<cfg.levels.length))lv=0;
 let ang=+PV.store.get('th_'+meta.id+'_ang',cfg.ang);
 let throws=0,helped=false,state='aim',fly=null,bodies=[],frozen=[],scene_=null,preview=false,slow=false,camI=0,won=false,seed=1;
 const angI=$('#ang'),angV=$('#angV');const setAng=a=>{ang=Math.round(a);angI.value=ang;angV.textContent=ang+'°';PV.store.set('th_'+meta.id+'_ang',ang)};setAng(ang);
 angI.oninput=()=>setAng(+angI.value);
 PV.loadThree().then(init).catch(e=>{$('#ld').textContent=e.message+'. Провери връзката и презареди.'});
 function init(){
  const T=window.THREE,stg=$('#stg');$('#ld').remove();
  const R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,2));stg.prepend(R.domElement);R.shadowMap.enabled=true;
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.05,80);
  scene.add(new T.HemisphereLight(0xeef4ff,0xb39a6e,.65));const sun=new T.DirectionalLight(0xfff6e8,.8);sun.position.set(3,7,1);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-4,right:4,top:5,bottom:-3,near:1,far:20});sun.target.position.set(0,0,3);scene.add(sun,sun.target);
  const cv=document.createElement('canvas');cv.width=cv.height=256;const cx=cv.getContext('2d');cx.fillStyle='#d4bf96';cx.fillRect(0,0,256,256);
  for(let i=0;i<5000;i++){const v=Math.random();cx.fillStyle=v<.5?'rgba(160,130,90,.18)':'rgba(255,255,255,.35)';cx.fillRect(Math.random()*256,Math.random()*256,1.5,1.5)}
  const st=new T.CanvasTexture(cv);st.wrapS=st.wrapT=T.RepeatWrapping;st.repeat.set(10,10);
  const ground=new T.Mesh(new T.PlaneGeometry(24,24),new T.MeshStandardMaterial({map:st,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.z=4;ground.receiveShadow=true;scene.add(ground);
  const mat=(c,r=.7,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
  const M={green:mat(0x3fbf4a,.6),lime:mat(0x7ad957,.5),grey:mat(0xc9ced2,.8),dark:mat(0x4b5258,.6,.3),cyan:mat(0x22b8e0,.4,.4),pink:mat(0xe8429a,.4,.4),yell:mat(0xf3cf2a,.4,.4),red:mat(0xd8392c,.7),white:mat(0xf4f1ea,.8)};
  let rig=new T.Group();scene.add(rig);
  const add3=o=>{o.castShadow=true;o.receiveShadow=true;rig.add(o);return o};
  const UP=new T.Vector3(0,1,0);
  const K={M,
   box:(c,h,m)=>{const o=add3(new T.Mesh(new T.BoxGeometry(h[0]*2,h[1]*2,h[2]*2),m));o.position.set(...c);return o},
   obb:(c,ax,h,m)=>{const o=add3(new T.Mesh(new T.BoxGeometry(h[0]*2,h[1]*2,h[2]*2),m));o.position.set(...c);const mm=new T.Matrix4().makeBasis(new T.Vector3(...ax[0]),new T.Vector3(...ax[1]),new T.Vector3(...ax[2]));o.quaternion.setFromRotationMatrix(mm);return o},
   cyl:(a,b,r,m)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),o=add3(new T.Mesh(new T.CylinderGeometry(r,r,d.length(),14),m));o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(UP,d.normalize());return o},
   sph:(c,r,m)=>{const o=add3(new T.Mesh(new T.SphereGeometry(r,16,12),m));o.position.set(...c);return o},
   tor:(c,n,R,r,m)=>{const g=new T.TorusGeometry(R,r,10,40);g.rotateX(Math.PI/2);const o=add3(new T.Mesh(g,m));o.position.set(...c);o.quaternion.setFromUnitVectors(UP,new T.Vector3(...n));return o},
   disc:(c,R,m)=>{const tx=document.createElement('canvas');tx.width=tx.height=128;const g=tx.getContext('2d');g.strokeStyle='#fff';g.lineWidth=3;for(let i=0;i<=128;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i,128);g.moveTo(0,i);g.lineTo(128,i);g.stroke()}
    const t=new T.CanvasTexture(tx),mm=m.clone();mm.alphaMap=t;mm.transparent=true;mm.side=T.DoubleSide;const o=add3(new T.Mesh(new T.CircleGeometry(R,28),mm));o.rotation.x=-Math.PI/2;o.position.set(c[0],c[1]+.002,c[2]);return o},
   line:D=>{for(let i=0;i<8;i++){const o=add3(new T.Mesh(new T.BoxGeometry(.25,.012,.05),i%2?M.white:M.red));o.position.set(-.875+i*.25,.006,.35)}}
  };
  // projectile looks
  const ringTex=(()=>{const c=document.createElement('canvas');c.width=256;c.height=16;const g=c.getContext('2d');for(let i=0;i<10;i++){g.fillStyle=i%2?'#f6f1e6':'#ef6a1f';g.fillRect(i*25.6,0,25.6,16)}return new T.CanvasTexture(c)})();
  const ringGeo=new T.TorusGeometry(RG.R,RG.r,14,48);ringGeo.rotateX(Math.PI/2);const ringMat=new T.MeshStandardMaterial({map:ringTex,roughness:.55});
  const ballTex=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#43c04a';g.fillRect(0,0,256,128);g.strokeStyle='#1f7a2a';g.lineWidth=4;
   g.beginPath();for(let x=0;x<=256;x+=4){const y=64+38*Math.sin(x/256*Math.PI*4);x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.beginPath();g.moveTo(0,20);g.lineTo(256,20);g.moveTo(0,108);g.lineTo(256,108);g.stroke();return new T.CanvasTexture(c)})();
  const ballMat=new T.MeshStandardMaterial({map:ballTex,roughness:.6});
  const meshFor=b=>{const o=new T.Mesh(b.kind==='ring'?ringGeo:new T.SphereGeometry(b.r,28,18),b.kind==='ring'?ringMat:ballMat);o.castShadow=true;scene.add(o);return o};
  const place=b=>{b.mesh.position.set(...b.p);b.mesh.quaternion.set(b.q[1],b.q[2],b.q[3],b.q[0])};
  const held={kind:cfg.kind,r:cfg.r,p:HAND.slice(),q:[1,0,0,0]};held.mesh=meshFor(held);
  const trail=new T.Line(new T.BufferGeometry(),new T.LineDashedMaterial({color:0xffd24a,dashSize:.06,gapSize:.04}));trail.visible=false;scene.add(trail);
  let cams=[];
  const setCam=()=>{const c=cams[camI];cam.position.set(...c.p);cam.lookAt(new T.Vector3(...c.t));$('#cam').textContent='🎥 Изглед: '+c.n;render()};
  const render=()=>R.render(scene,cam);
  const ro=new ResizeObserver(()=>{const w=stg.clientWidth,h=stg.clientHeight;R.setSize(w,h,false);R.domElement.style.width=w+'px';R.domElement.style.height=h+'px';cam.aspect=w/h;cam.fov=w/h<.8?60:48;cam.updateProjectionMatrix();render()});ro.observe(stg);
  // ---- world ----
  let W0=null;const ground_=C.ground(.12,.9);
  const rnd=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646};
  function build(){bodies.forEach(b=>b.mesh&&scene.remove(b.mesh));bodies=[];frozen=[];if(fly&&fly.mesh)scene.remove(fly.mesh);fly=null;
   scene.remove(rig);rig=new T.Group();scene.add(rig);seed=(Date.now()%100000)+7;
   W0=cfg.build(K,lv,rnd);cams=W0.cams;throws=0;helped=false;won=false;state='aim';
   view.querySelectorAll('#lvb .btn').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.l===lv));
   held.mesh.visible=true;place(held);setCam();hud()}
  const allCols=()=>[ground_,...W0.cols,...frozen.map(f=>f.col)];
  const total=()=>W0.targets.reduce((s,t)=>s+t.need,0),have=()=>W0.targets.reduce((s,t)=>s+t.have,0);
  function hud(){const best=PV.store.get('th_best',{})[meta.id+lv];$('#hud').innerHTML=`Хвърляния <b>${throws}</b> · ${cfg.kind==='ring'?'На кола':cfg.need==='гнезда'?'Гнезда':'Кошчета'} <b>${have()}</b> от ${total()}${best?` · рекорд ${best}`:''}`}
  // ---- throwing ----
  function make(el,az,sp){const ce=Math.cos(el*RAD),d=[-Math.sin(az)*ce,Math.sin(el*RAD),Math.cos(az)*ce],v=mul(d,sp);
   if(cfg.kind==='ring'){const dh=nrm([d[0],0,d[2]]),q=qaxis(crs(dh,[0,1,0]),.15),ax=qrot(q,[0,1,0]);return{kind:'ring',p:HAND.slice(),v,q,L:mul(ax,RG.Ia*18),t:0,rest:0,tags:new Set(),el,az,sp}}
   return{kind:'ball',r:cfg.r,p:HAND.slice(),v,q:[1,0,0,0],om:[0,0,0],t:0,rest:0,tags:new Set(),el,az,sp}}
  const stepB=(b,cols)=>{if(b.kind==='ring')ringStep(b,DT,cols);else ballStep(b,DT,cols);
   if(!b.cross){const tg=nextT();if(tg&&b.p[2]>=tg.aim()[2])b.cross=b.p.slice()}};
  const settled=b=>b.rest>(b.kind==='ring'?.35:.3)||b.t>9||b.p[1]<-1;
  function simulate(b,maxT,pts){const cols=allCols();let k=0;while(!settled(b)&&b.t<maxT){stepB(b,cols);if(pts&&++k%12===0)pts.push(b.p.slice())}return b}
  const nextT=()=>W0.targets.find(t=>t.have<t.need);
  function solve(tg){const offs=[[0,0,0],[0,.04,0],[0,0,-.04],[0,0,.04],[0,.08,0],[.03,0,0],[-.03,0,0],[0,-.03,0],[0,.04,.04],[0,.04,-.04]];
   for(const el of cfg.els)for(const off of offs){const Tp=add(tg.aim(),off),dx=Tp[0]-HAND[0],dz=Tp[2]-HAND[2],Dh=Math.hypot(dx,dz),dy=Tp[1]-HAND[1],te=Math.tan(el*RAD),c=Math.cos(el*RAD);
    if(Dh*te<=dy+.05)continue;const sp=Math.sqrt(G*Dh*Dh/(2*c*c*(Dh*te-dy)));if(sp<VMIN+.05||sp>VMAX-.05)continue;const az=Math.atan2(-dx,dz);if(Math.abs(az)>AZM*.95)continue;
    const b=simulate(make(el,az,sp),9);if(tg.test(b))return{el,az,sp}}
   return null}
  // swipe <-> velocity
  const Wd=()=>stg.clientWidth,Hd=()=>stg.clientHeight;
  const toS=(dx,dy)=>{const up=Math.max(0,-dy),k=Math.min(1,up/(Hd()*.6));return{az:Math.max(-AZM,Math.min(AZM,dx/Wd()*AZM*1.6)),sp:VMIN+(VMAX-VMIN)*k}};
  const fromS=(az,sp)=>({dx:az/(AZM*1.6)*Wd(),dy:-(sp-VMIN)/(VMAX-VMIN)*Hd()*.6});
  const handScreen=()=>{const v=new T.Vector3(...HAND).project(cam);return[(v.x+1)/2*Wd(),(1-v.y)/2*Hd()]};
  function arrow(dx,dy,col,dash){let[hx,hy]=handScreen();hy=Math.min(hy,Hd()-14);return`<line x1="${hx}" y1="${hy}" x2="${hx+dx}" y2="${hy+dy}" stroke="${col}" stroke-width="5" stroke-linecap="round"${dash?' stroke-dasharray="10 8"':''}/><circle cx="${hx+dx}" cy="${hy+dy}" r="8" fill="${col}"/><circle cx="${hx}" cy="${hy}" r="5" fill="none" stroke="${col}" stroke-width="2"/>`}
  function showPath(b,maxT){if(!b){trail.visible=false;return}const pts=[b.p.slice()];simulate(b,maxT,pts);trail.geometry.dispose();trail.geometry=new T.BufferGeometry().setFromPoints(pts.map(p=>new T.Vector3(...p)));trail.computeLineDistances();trail.visible=true}
  const ov=$('#ov');let sw=null;
  stg.addEventListener('pointerdown',e=>{if(e.target.closest('.lvl')||state!=='aim'||!W0)return;e.preventDefault();stg.setPointerCapture(e.pointerId);sw={x:e.clientX,y:e.clientY,dx:0,dy:0}});
  stg.addEventListener('pointermove',e=>{if(!sw)return;sw.dx=e.clientX-sw.x;sw.dy=e.clientY-sw.y;ov.innerHTML=arrow(sw.dx,sw.dy,'#fff',false);const s=toS(sw.dx,sw.dy);
   ov.innerHTML+=`<text x="12" y="${Hd()-14}" fill="#fff" font-size="14" font-family="Rubik,sans-serif" stroke="#0008" stroke-width="3" paint-order="stroke">${s.sp.toFixed(1)} м/с · ${Math.abs(s.az/RAD).toFixed(0)}° ${s.az>.005?'вдясно':s.az<-.005?'вляво':''}</text>`;
   if(preview&&-sw.dy>15)showPath(make(ang,s.az,s.sp),.7);render()});
  const release=e=>{if(!sw)return;const s=sw;sw=null;ov.innerHTML='';trail.visible=false;if(e.type==='pointercancel'||-s.dy<15){render();return}const v=toS(s.dx,s.dy);launch(make(ang,v.az,v.sp),false)};
  stg.addEventListener('pointerup',release);stg.addEventListener('pointercancel',release);
  function launch(b,auto){state='fly';if(!auto)throws++;else helped=true;b.auto=auto;b.mesh=meshFor(b);place(b);held.mesh.visible=false;fly=b;hud();
   msg(auto?`Точното хвърляне: ъгъл ${b.el}°, ${b.sp.toFixed(1)} м/с${Math.abs(b.az)>.01?`, ${Math.abs(b.az/RAD).toFixed(1)}° ${b.az>0?'вдясно':'вляво'}`:''}.`:'');acc=0;last=performance.now();requestAnimationFrame(loop)}
  let acc=0,last=0;
  function loop(now){if(!msgEl.isConnected)return;if(state!=='fly'){return}let dt=Math.min(.05,(now-last)/1000);last=now;if(slow)dt*=.25;acc+=dt;const cols=allCols();
   while(acc>=DT&&!settled(fly)){stepB(fly,cols);acc-=DT}place(fly);render();
   if(settled(fly)){land(fly);return}requestAnimationFrame(loop)}
  function land(b){fly=null;const tg=W0.targets.find(t=>t.have<t.need&&t.test(b));
   if(tg){tg.have++;const col=b.kind==='ring'?C.tor(b.p.slice(),qrot(b.q,[0,1,0]),RG.R,RG.r,.3,.5,'ring'):C.sph(b.p.slice(),b.r,.3,.5,'ball');frozen.push({b,col});bodies.push(b);
    msg(`${cfg.kind==='ring'?'Халката е на кола!':`В ${tg.name}!`} ${have()} от ${total()}.`,'ok')}
   else{msg(missText(b),'bad');
    if(b.kind==='ring'&&b.p[1]<.12){bodies.push(b);const sand=bodies.filter(o=>!frozen.some(f=>f.b===o));if(sand.length>8){const old=sand[0];scene.remove(old.mesh);bodies=bodies.filter(o=>o!==old)}}
    else setTimeout(()=>{scene.remove(b.mesh);render()},1300)}
   hud();
   if(have()>=total()){state='done';finish();return}
   setTimeout(()=>{if(state==='fly'||state==='done')return;},0);state='aim';held.mesh.visible=true;place(held);render()}
  function missText(b){const tg=nextT()||W0.targets[0],A=tg.aim();
   if(b.kind==='ring'&&b.tags.has('pole'))return'Удари кола, но не се закачи. Почти!';
   if(b.tags.has('rim')||b.tags.has('hold'))return'Удари ръба и изскочи. Почти! Опитай по-висока дъга.';
   if(b.tags.has('basket'))return'Влезе, но изскочи от кошчето. По-мек удар — по-висок ъгъл.';
   const c=b.cross;if(!c)return'Къса — хвърли по-силно.';
   const side=c[0]-A[0];let s='';if(c[1]<A[1]-.25)s='Ниско — по-силно или по-висок ъгъл.';else if(c[1]>A[1]+.6)s='Високо — по-слабо.';
   if(Math.abs(side)>.2)s+=(s?' ':'')+(side>0?'Отиде вляво.':'Отиде вдясно.');return'Мимо. '+(s||'Близо беше.')}
  function finish(){const n=throws;msg(`Готово! ${total()} ${cfg.need==='гнезда'?'гнезда':cfg.kind==='ring'?'халки':'кошчета'} за ${n} ${n===1?'хвърляне':'хвърляния'}${helped?' (с помощ)':''}.`,'ok');
   if(!helped){PV.markDone(meta.id);const B=PV.store.get('th_best',{}),k=meta.id+lv,rec=!B[k]||n<B[k];if(rec){B[k]=n;PV.store.set('th_best',B)}hud();setTimeout(()=>PV.win(`${n} ${n===1?'хвърляне':'хвърляния'}${rec?' · нов рекорд!':''}`,()=>build()),900)}
   else setTimeout(()=>{if(state==='done'){}},0)}
  // ---- buttons ----
  $('#cam').onclick=()=>{camI=(camI+1)%cams.length;setCam()};
  $('#pre').onclick=()=>{preview=!preview;$('#pre').setAttribute('aria-pressed',preview);$('#pre').textContent=preview?'Траектория: вкл.':'Покажи траекторията'};
  $('#slo').onclick=()=>{slow=!slow;$('#slo').setAttribute('aria-pressed',slow)};
  $('#nb').onclick=()=>{if(state==='fly')return;build();msg('Отначало.')};
  view.querySelectorAll('#lvb .btn').forEach(b=>b.onclick=()=>{if(state==='fly')return;lv=+b.dataset.l;PV.store.set('th_'+meta.id+'_lv',lv);build();msg('')});
  let solving=false;
  function withSol(fn){const tg=nextT();if(!tg||state!=='aim'||solving)return;solving=true;msg('Смятам точното хвърляне…');
   setTimeout(()=>{const s=solve(tg);solving=false;if(!s){msg('Не намерих чисто хвърляне от тук. Натисни „Отначало“.','bad');return}fn(s,tg)},30)}
  $('#hn').onclick=()=>withSol((s,tg)=>{setAng(s.el);const a=fromS(s.az,s.sp);ov.innerHTML=arrow(a.dx,a.dy,'#ffd24a',true);showPath(make(s.el,s.az,s.sp),9);render();
   msg(`Подсказка за ${tg.name}: ъгъл <b>${s.el}°</b>, сила <b>${s.sp.toFixed(1)} м/с</b>${Math.abs(s.az)>.01?`, <b>${Math.abs(s.az/RAD).toFixed(1)}° ${s.az>0?'вдясно':'вляво'}</b>`:''}. Плъзни по жълтата стрелка.`,'ok');
   setTimeout(()=>{if(state==='aim'&&!sw){ov.innerHTML='';trail.visible=false;render()}},4500)});
  $('#so').onclick=()=>withSol(s=>{setAng(s.el);const a=fromS(s.az,s.sp);ov.innerHTML=arrow(a.dx,a.dy,'#ffd24a',true);render();setTimeout(()=>{ov.innerHTML='';launch(make(s.el,s.az,s.sp),true)},700)});
  build();msg('Плъзни нагоре по картината, за да хвърлиш.');
  view.__th={get state(){return state},get targets(){return W0.targets},make,launch,solve:()=>solve(nextT()),fromS,toS,get throws(){return throws}};
 }
}
window.PVREG('ringtoss',mount);window.PVREG('hooptree',mount);window.PVREG('baskets',mount);
}
