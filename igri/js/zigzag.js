{
const PV=window.PV;
// 2D front view, metres, y up. The frame is hinged at PIV and leans on the cube at rest.
const G=9.81,DT=1/1000,RAD=Math.PI/180;
const W=1.0,H=2.5,PIV=[0,.25],BR=.06,GAP=.18,POST=.03,BEAM=.02,SLOPE=6*RAD,SP=.27,NB=6,Y0=2.2;
const PHI_MIN=-25*RAD,PHI_MAX=35*RAD,PHI_B=-40*RAD,KB=260,MGH=12*G*1.1,IF=12*(H*H/3+1/12),CF=18,TMAX=150,HAND=[-3,1.3],LOSS=2.8;
const xL=-W/2+POST,xR=W/2-POST,rise=(xR-xL-GAP)*Math.tan(SLOPE);
// beams in frame coordinates: even = gap on the right, odd = gap on the left; each rises toward its gap
const BEAMS=[...Array(NB)].map((_,i)=>{const y=Y0-i*SP;return i%2===0?{a:[xL,y],b:[xR-GAP,y+rise],gap:1}:{a:[xR,y],b:[xL+GAP,y+rise],gap:-1}});
const SEGS=[{a:[-W/2,0],b:[-W/2,H],r:POST,k:'post'},{a:[W/2,0],b:[W/2,H],r:POST,k:'post'},{a:[-W/2,H],b:[W/2,H],r:POST,k:'top'},{a:[-W/2,.06],b:[W/2,.06],r:.03,k:'tray'},
 ...BEAMS.map((B,i)=>({a:B.a,b:B.b,r:BEAM,k:'beam',i}))];
const rot=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return[v[0]*c-v[1]*s,v[0]*s+v[1]*c]};
const toW=(l,phi)=>{const r=rot(l,phi);return[PIV[0]+r[0],PIV[1]+r[1]]};
const toL=(w,phi)=>rot([w[0]-PIV[0],w[1]-PIV[1]],-phi);
function ropeArm(phi){const A=toW([-W/2,H],phi),d=[HAND[0]-A[0],HAND[1]-A[1]],l=Math.hypot(...d),r=[A[0]-PIV[0],A[1]-PIV[1]];return(r[0]*d[1]-r[1]*d[0])/l}
function mount(view,meta){
 view.innerHTML=`<style>.zz svg#zs{width:100%;display:block;border-radius:16px;background:linear-gradient(#cfe9f7,#a9d6ef 58%,#5fa9d4 59%,#3d8fc2 70%,#e9dfc9 71%,#ddd0b4);touch-action:none;user-select:none;-webkit-user-select:none}
 .zz .pull{display:flex;align-items:center;gap:10px;margin:8px 0 0;font-size:14px;color:var(--mut)}.zz .pull .m{flex:1;height:12px;border-radius:6px;background:var(--panel);border:1px solid var(--line);overflow:hidden}.zz .pull .m i{display:block;height:100%;width:0;background:linear-gradient(90deg,#f0b54a,#e0612c)}
 .zz .seg .btn[aria-pressed=true]{border-color:var(--acc);background:#3a2814}</style>
 <div class="pv zz"><h1>${PV.esc(meta.t)}</h1><p class="goal">Висока рамка с <b>греди на зигзаг</b>, закачена на панта и подпряна на куб. Ти държиш въже от горния ѝ ъгъл. Дърпаш — рамката се накланя към теб. Пускаш — ляга обратно на куба. Свали топката от гредата на гредата до коша долу.</p>
 <div class="bar seg" id="lvb"><button class="btn sm" data-l="0" aria-pressed="false">1 топка</button><button class="btn sm" data-l="1" aria-pressed="false">3 топки</button></div>
 <div class="stat">Топки долу <b id="dn">0</b> от <b id="tot">1</b><span>Време <b id="tm">0:00</b></span><span>Изпуснати <b id="ls">0</b></span><span>Рекорд <b id="best">—</b></span></div>
 <div id="box"></div>
 <div class="pull">Дърпане<div class="m"><i id="pm"></i></div><b id="pn">0 N</b></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="bar" id="mb"><button class="btn" id="nw">↺ Отначало</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Хвани картината и <b>плъзни наляво</b> — това е дърпане на въжето. Колкото по-наляво, толкова по-силно. Пуснеш ли пръста, пускаш и въжето. На компютър: задръж стрелка наляво.</li>
 <li>Всяка греда има <b>отвор</b> в единия край и леко се издига към него. Наклониш ли рамката към отвора, топката се търкулва и пада на следващата греда.</li>
 <li>Отворът вдясно: пусни въжето, рамката ляга на куба. Отворът вляво: дръпни и задръж рамката наклонена наляво.</li>
 <li>Рамката е тежка и се люлее като истинска. Рязко дръпване или удар в куба могат да изхвърлят топката. Изпусната топка се връща горе (+5 с).</li>
 <li>„Подсказка“ показва накъде и колко да наклониш. „Решение“ пуска автопилот, който го прави вместо теб.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.innerHTML=t||'';msgEl.className='msg'+(c?' '+c:'')};
 let lv=+PV.store.get('zzLv',0);if(lv!==0&&lv!==1)lv=0;
 let phi,om,T,Tc,ball,need,down,lost,t0,tEnd,pen,raf=0,auto=false,pull=0,keyPull=0,hintOn=0,lastT=0,acc=0,falling=[],lastBeam=0,running=false;
 const VB={x:-2.05,y:-3.05,w:3.95,h:3.25};
 $('#box').innerHTML=`<svg id="zs" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" role="img" aria-label="Рамка със зигзаг греди">
  <rect x="-3" y="-.02" width="6" height=".4" fill="#ddd0b4"/><ellipse cx="0" cy=".02" rx="1.9" ry=".05" fill="#b8a684" opacity=".5"/>
  <g id="cube"><rect x=".92" y="-1.0" width=".85" height="1.0" fill="#3fbf4a" stroke="#227a2a" stroke-width=".02"/><path d="M.92 -1.0L1.06 -1.12H1.9L1.77 -1.0Z" fill="#62d46b"/><path d="M1.77 0V-1L1.9 -1.12V-.12Z" fill="#2c9636"/></g>
  <rect x="-.22" y="-.25" width=".44" height=".25" fill="#8a6b45" stroke="#5c4428" stroke-width=".015"/>
  <g id="ghost"></g>
  <g id="frm"><rect x="${-W/2-POST}" y="${-H}" width="${2*POST}" height="${H}" fill="#2f8fd0" stroke="#1d5f8d" stroke-width=".008"/><rect x="${W/2-POST}" y="${-H}" width="${2*POST}" height="${H}" fill="#2f8fd0" stroke="#1d5f8d" stroke-width=".008"/>
   <rect x="${-W/2-POST}" y="${-H-POST}" width="${W+2*POST}" height="${2*POST}" fill="#2f8fd0"/><rect x="${-W/2}" y="-.1" width="${W}" height=".1" fill="#2f8fd0" opacity=".9"/><rect x="${-W/2+.03}" y="-.36" width="${W-.06}" height=".27" fill="#1d5f8d" opacity=".25"/>
   ${BEAMS.map((B,i)=>`<line x1="${B.a[0]}" y1="${-B.a[1]}" x2="${B.b[0]}" y2="${-B.b[1]}" stroke="#7a3a22" stroke-width="${2*BEAM+.012}" stroke-linecap="round"/><line x1="${B.a[0]}" y1="${-B.a[1]-.012}" x2="${B.b[0]}" y2="${-B.b[1]-.012}" stroke="#a65a38" stroke-width=".008"/>`).join('')}
   <circle cx="0" cy="0" r=".035" fill="#ddd" stroke="#555" stroke-width=".012"/><circle cx="${-W/2}" cy="${-H}" r=".03" fill="#eee" stroke="#555" stroke-width=".01"/></g>
  <path id="rope" fill="none" stroke="#e9dcc0" stroke-width=".022" stroke-linecap="round"/><path id="rope2" fill="none" stroke="#9c8a62" stroke-width=".006" stroke-dasharray=".03 .03"/>
  <g id="balls"></g>
  <text x="${VB.x+.06}" y="-1.42" font-size=".11" fill="#1b3b55" font-family="Rubik,sans-serif">← ти</text></svg>`;
 const sv=$('#zs');
 function reset(){usedAuto=false;phi=PHI_MIN;om=0;T=0;Tc=0;need=lv?3:1;down=0;lost=0;t0=0;tEnd=0;pen=0;falling=[];lastBeam=0;auto=false;$('#so').textContent='Решение';spawn();draw();stat();
  view.querySelectorAll('#lvb .btn').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.l===lv));msg('Плъзни наляво по картината, за да дръпнеш въжето.');kick()}
 function spawn(){const l=[xL+.09,Y0+BEAM+BR+.004];ball={p:toW(l,phi),v:[0,0],w:0,a:0,beam:0};lastBeam=0}
 function stat(){$('#dn').textContent=down;$('#tot').textContent=need;$('#ls').textContent=lost;const b=PV.store.get('zzBest',{})[lv];$('#best').textContent=b?PV.fmt(b):'—'}
 const now=()=>t0?((tEnd||performance.now())-t0)+pen*1000:0;
 // ---- physics ----
 function stepFrame(dt){const tq=MGH*Math.sin(phi)-KB*(phi-PHI_B)+T*ropeArm(phi)-CF*om;om+=tq/IF*dt;phi+=om*dt;
  if(phi<PHI_MIN){phi=PHI_MIN;if(om<0)om=-om*.15}if(phi>PHI_MAX){phi=PHI_MAX;if(om>0)om=-om*.2}}
 function stepBall(b,dt){b.v[1]-=G*dt;b.p[0]+=b.v[0]*dt;b.p[1]+=b.v[1]*dt;b.w*=1-.2*dt;
  const pl=toL(b.p,phi);let hitMax=0;
  for(const s of SEGS){const ab=[s.b[0]-s.a[0],s.b[1]-s.a[1]],L2=ab[0]*ab[0]+ab[1]*ab[1];let t=((pl[0]-s.a[0])*ab[0]+(pl[1]-s.a[1])*ab[1])/L2;t=Math.max(0,Math.min(1,t));
   const q=[s.a[0]+ab[0]*t,s.a[1]+ab[1]*t],d=[pl[0]-q[0],pl[1]-q[1]],dl=Math.hypot(d[0],d[1]);if(dl>=BR+s.r||dl<1e-9)continue;
   const nl=[d[0]/dl,d[1]/dl],n=rot(nl,phi),pen_=BR+s.r-dl;b.p[0]+=n[0]*pen_;b.p[1]+=n[1]*pen_;
   const cw=toW([q[0]+nl[0]*s.r,q[1]+nl[1]*s.r],phi),rc=[cw[0]-PIV[0],cw[1]-PIV[1]],vf=[-om*rc[1],om*rc[0]],vr=[b.v[0]-vf[0],b.v[1]-vf[1]],vn=vr[0]*n[0]+vr[1]*n[1];
   if(s.k==='beam'){b.beam=s.i}if(s.k==='tray')b.tray=(b.tray||0)+dt;
   if(vn>=0)continue;if(s.k==='beam'&&nl[1]>.5)hitMax=Math.max(hitMax,-vn);if(window.__zzdbg&&-vn>1.5)window.__zzdbg.push({k:s.k,i:s.i,vn:+(-vn).toFixed(2),phi:+(phi/RAD).toFixed(1),om:+om.toFixed(2)});
   const jn=-(1+(vn<-.4?.3:0))*vn;b.v[0]+=n[0]*jn;b.v[1]+=n[1]*jn;
   const tg=[-n[1],n[0]],slip=(vr[0]*tg[0]+vr[1]*tg[1])-b.w*BR;let jt=-slip/3.5;const lim=.6*jn;jt=Math.max(-lim,Math.min(lim,jt));
   b.v[0]+=tg[0]*jt;b.v[1]+=tg[1]*jt;b.w-=jt*2.5/BR}
  b.a+=b.w*dt;return hitMax}
 function tick(dt){
  // rope tension follows the hand with a short lag
  if(auto)Tc=autoT();else Tc=Math.min(1,Math.max(pull,keyPull))*TMAX;
  T+=(Tc-T)*Math.min(1,dt/.08);
  if(!t0&&Tc>1)t0=performance.now();
  stepFrame(dt);
  if(ball){const hit=stepBall(ball,dt);const pl=toL(ball.p,phi);
   if(hit>LOSS)loseBall('Топката се удари твърде силно и отскочи от гредата.');
   else if(Math.abs(pl[0])>W/2+.12||pl[1]<-.05||pl[1]>H+.3)loseBall('Топката излетя от рамката.');
   else if(pl[1]<.36&&Math.abs(pl[0])<W/2&&(ball.tray||0)>.15){down++;falling.push({p:ball.p.slice(),v:[0,0],tray:true,a:ball.a,ttl:9e9,l:pl});ball=null;stat();
    if(down>=need){finish();}else{msg(`Топка ${down} е долу! Идва следващата.`,'ok');setTimeout(()=>{if(!ball&&down<need&&msgEl.isConnected){spawn();kick()}},700)}}}
  for(const f of falling){if(f.tray)continue;f.v[1]-=G*dt;f.p[0]+=f.v[0]*dt;f.p[1]+=f.v[1]*dt;if(f.p[1]<BR){f.p[1]=BR;f.v[1]*=-.3;f.v[0]*=.7}f.ttl-=dt}
  falling=falling.filter(f=>f.ttl>0)}
 function loseBall(t){if(!ball)return;lost++;pen+=5;falling.push({p:ball.p.slice(),v:ball.v.slice(),a:ball.a,ttl:1.4});ball=null;stat();msg(t+' +5 секунди. Нова топка горе.','bad');
  setTimeout(()=>{if(!ball&&down<need&&msgEl.isConnected){spawn();kick()}},900)}
 function finish(){tEnd=performance.now();const tt=now();auto?msg(`Автопилотът свали ${need} ${need>1?'топки':'топка'} за ${PV.fmt(tt)}.`,'ok'):msg(`Всички топки са долу! Време ${PV.fmt(tt)}${lost?`, изпуснати: ${lost}`:''}.`,'ok');
  if(!usedAuto){const B=PV.store.get('zzBest',{}),rec=!B[lv]||tt<B[lv];if(rec){B[lv]=tt;PV.store.set('zzBest',B)}PV.markDone('zigzag');stat();setTimeout(()=>PV.win(`${need} ${need>1?'топки':'топка'} за ${PV.fmt(tt)}${rec?' · нов рекорд!':''}`,reset),700)}
  auto=false;$('#so').textContent='Решение'}
 // which way does the ball need to go now?
 const curBeam=()=>ball?ball.beam:0,wantLeft=()=>BEAMS[curBeam()].gap<0;
 const TARGET_L=15*RAD;
 function autoT(){if(!ball)return 0;if(!wantLeft())return 0;const ph=TARGET_L,need_=(KB*(ph-PHI_B)-MGH*Math.sin(ph))/ropeArm(ph);return Math.max(0,Math.min(TMAX,need_+260*(ph-phi)-120*om))}
 let usedAuto=false;
 function loop(t){if(!msgEl.isConnected){raf=0;return}let dt=Math.min(.05,lastT?(t-lastT)/1000:.016);lastT=t;acc+=dt;let n=0;while(acc>=DT&&n<80){tick(DT);acc-=DT;n++}
  draw();if(t0&&!tEnd)$('#tm').textContent=PV.fmt(now());
  const calm=!ball&&falling.every(f=>f.tray)&&Math.abs(om)<.002&&T<.5&&Tc<.5&&phi<=PHI_MIN+1e-4;
  if(calm&&down>=need){raf=0;return}raf=requestAnimationFrame(loop)}
 function kick(){if(!raf){lastT=0;acc=0;raf=requestAnimationFrame(loop)}}
 // ---- drawing ----
 const ballSvg=(p,a,op=1)=>`<g transform="translate(${p[0].toFixed(4)} ${(-p[1]).toFixed(4)}) rotate(${(-a/RAD).toFixed(1)})" opacity="${op}"><circle r="${BR}" fill="#43c04a" stroke="#1b5e22" stroke-width=".012"/><path d="M${-BR} 0A${BR} ${BR*.45} 0 0 0 ${BR} 0" fill="none" stroke="#1f7a2a" stroke-width=".014"/><circle cx="${-BR*.35}" cy="${-BR*.4}" r="${BR*.22}" fill="#fff" opacity=".5"/></g>`;
 function draw(){$('#frm').setAttribute('transform',`translate(${PIV[0]} ${-PIV[1]}) rotate(${(-phi/RAD).toFixed(3)})`);
  const A=toW([-W/2,H],phi),slack=Math.max(0,1-T/25)*.35,mx=(A[0]+HAND[0])/2,my=(A[1]+HAND[1])/2-slack;
  const d=`M${A[0]} ${-A[1]}Q${mx} ${-my} ${HAND[0]} ${-HAND[1]}`;$('#rope').setAttribute('d',d);$('#rope2').setAttribute('d',d);
  let s='';for(const f of falling){if(f.tray){const w=toW(f.l,phi);s+=ballSvg(w,f.a)}else s+=ballSvg(f.p,f.a,Math.min(1,f.ttl))}if(ball)s+=ballSvg(ball.p,ball.a);$('#balls').innerHTML=s;
  $('#pm').style.width=(T/TMAX*100).toFixed(1)+'%';$('#pn').textContent=Math.round(T)+' N';
  if(hintOn&&performance.now()<hintOn){const ph=wantLeft()?TARGET_L:PHI_MIN;$('#ghost').innerHTML=`<g transform="translate(${PIV[0]} ${-PIV[1]}) rotate(${(-ph/RAD).toFixed(2)})" opacity=".85"><rect x="${-W/2-POST}" y="${-H-POST}" width="${W+2*POST}" height="${H+POST}" fill="none" stroke="#ffd24a" stroke-width=".03" stroke-dasharray=".08 .05"/></g>`}
  else if(hintOn){hintOn=0;$('#ghost').innerHTML=''}}
 // ---- input: drag left = pull ----
 let drag=null;
 sv.addEventListener('pointerdown',e=>{if(auto)stopAuto();e.preventDefault();sv.setPointerCapture(e.pointerId);drag={x:e.clientX};kick()});
 sv.addEventListener('pointermove',e=>{if(!drag)return;pull=Math.max(0,Math.min(1,(drag.x-e.clientX)/(sv.clientWidth*.55)));kick()});
 const up=()=>{drag=null;pull=0};sv.addEventListener('pointerup',up);sv.addEventListener('pointercancel',up);
 const kd=e=>{if(!msgEl.isConnected){removeEventListener('keydown',kd);removeEventListener('keyup',ku);return}if(e.key==='ArrowLeft'){e.preventDefault();if(auto)stopAuto();keyPull=Math.min(1,keyPull+.08);kick()}};
 const ku=e=>{if(e.key==='ArrowLeft')keyPull=0};addEventListener('keydown',kd);addEventListener('keyup',ku);
 function stopAuto(){auto=false;$('#so').textContent='Решение';msg('Автопилотът е спрян. Твой ред.')}
 $('#nw').onclick=reset;
 $('#hn').onclick=()=>{if(!ball){msg('Изчакай следващата топка.');return}hintOn=performance.now()+3500;kick();
  msg(wantLeft()?'Отворът на тази греда е <b>вляво</b>. Дръпни въжето и задръж рамката наклонена наляво — около 15° (жълтия контур), докато топката падне.':'Отворът на тази греда е <b>вдясно</b>. Пусни въжето — рамката ляга на куба и топката се търкулва надясно.','ok')};
 $('#so').onclick=()=>{if(auto){stopAuto();return}if(down>=need)reset();auto=true;usedAuto=true;if(!t0)t0=performance.now();$('#so').textContent='Спри решението';
  msg('Решение: гредата с отвор вдясно — въжето е пуснато, рамката лежи на куба. Гредата с отвор вляво — дърпане и задържане на рамката наклонена наляво около 15°, докато топката падне. И така до долу.','ok');kick()};
 view.querySelectorAll('#lvb .btn').forEach(b=>b.onclick=()=>{lv=+b.dataset.l;PV.store.set('zzLv',lv);reset()});
 reset();
 view.__zz={get phi(){return phi},get down(){return down},get need(){return need},get lost(){return lost},get ball(){return ball},setPull:v=>{pull=v;kick()},get T(){return T}};
}
window.PVREG('zigzag',mount);
}
