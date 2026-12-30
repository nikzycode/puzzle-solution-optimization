{
const PV=window.PV;
const CL=[{c:'#1c1c1e',n:'черно'},{c:'#3fbf4a',n:'зелено'},{c:'#2f6fd0',n:'синьо'},{c:'#d8262e',n:'червено'},{c:'#f4d43a',n:'жълто'},{c:'#f4f4ee',n:'бяло'},{c:'#e2399b',n:'розово'},{c:'#35c6e0',n:'светлосиньо'}];
const css=`<style>.cm svg.sc{width:100%;display:block;border-radius:16px;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.cm .seg .btn[aria-pressed=true]{border-color:var(--acc);background:#3a2814}
.cm .pal{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px 0}.cm .pal button{width:54px;height:44px;border-radius:10px;border:2px solid #0006;cursor:pointer;box-shadow:inset 0 -4px 0 #0003}
.cm .pal button:disabled{opacity:.35;cursor:default}</style>`;
// ============ Цветната поредица ============
const SLV=[{n:4,t:5,p:5,lbl:'4 блока'},{n:6,t:7,p:6,lbl:'6 блока'},{n:8,t:9,p:7,lbl:'8 блока'}];
function mountSeq(view,meta){
 let lv=+PV.store.get('csLv',0);if(!SLV[lv])lv=0;
 view.innerHTML=css+`<div class="pv cm"><h1>${PV.esc(meta.t)}</h1><p class="goal">На стълба има кула от цветни блокове. Гледаш я няколко секунди, после я покриват. Кажи цветовете <b>отгоре надолу</b>, в точния ред.</p>
 <div class="bar seg" id="lvb">${SLV.map((l,i)=>`<button class="btn sm" data-l="${i}" aria-pressed="false">${l.lbl}</button>`).join('')}</div>
 <div class="stat">Казани <b id="cnt">0</b> от <b id="tot">0</b><span>Време <b id="tm">0:00</b></span><span>Погледи <b id="lk">0</b></span><span>Опити <b id="at">0</b></span></div>
 <div id="box"></div><div class="msg" id="msg" aria-live="polite"></div>
 <div class="pal" id="pal"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следващ ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn pri" id="go">Готов съм</button><button class="btn" id="bk">⌫ Изтрий последния</button><button class="btn" id="lkB">Погледни пак (+10 с)</button><button class="btn" id="nw">↺ Нова кула</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul><li>Запомни кулата. Натисни „Готов съм“ или изчакай да я покрият.</li><li>Натискай цветовете отдолу в реда отгоре надолу. Сгрешиш ли, изтрий последния.</li>
 <li>Когато кажеш всички, водещият проверява. Грешен отговор: +10 секунди и опитваш пак.</li><li>„Погледни пак“ открива кулата за 2 секунди срещу 10 секунди наказание. „Подсказка“ казва един цвят (+5 с).</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg');const msg=(t,c)=>{msgEl.innerHTML=t||'';msgEl.className='msg'+(c?' '+c:'')};
 let seq,ans,phase,looks,att,pen,t0,tEnd,memT,lookT,iv=0,solMode=false,solK=0,hintAt=new Set();
 const now=()=>t0?((tEnd||Date.now())-t0)+pen*1000:0;
 function load(){const L=SLV[lv];const pool=CL.slice(0,L.p);seq=[];for(let i=0;i<L.n;i++){let c;do{c=Math.floor(Math.random()*pool.length)}while(i&&c===seq[i-1]);seq.push(c)}
  ans=[];phase='mem';looks=0;att=0;pen=0;t0=0;tEnd=0;hintAt=new Set();memT=Date.now()+L.t*1000;clearInterval(iv);iv=setInterval(tick,200);
  view.querySelectorAll('#lvb .btn').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.l===lv));
  $('#pal').innerHTML=pool.map((c,i)=>`<button data-c="${i}" style="background:${c.c}" aria-label="${c.n}" title="${c.n}"></button>`).join('');
  $('#go').hidden=false;$('#lkB').hidden=true;msg(`Запомни ${L.n} цвята отгоре надолу!`);draw();stat()}
 function stat(){$('#cnt').textContent=ans.length;$('#tot').textContent=seq.length;$('#lk').textContent=looks;$('#at').textContent=att}
 function tick(){if(!msgEl.isConnected){clearInterval(iv);return}
  if(phase==='mem'){const left=Math.max(0,Math.ceil((memT-Date.now())/1000));$('#go').textContent=`Готов съм (${left})`;if(left<=0)begin()}
  else if(phase==='look'&&Date.now()>lookT){phase='play';draw()}
  $('#tm').textContent=PV.fmt(now())}
 function begin(){if(phase!=='mem')return;phase='play';t0=Date.now();$('#go').hidden=true;$('#lkB').hidden=false;draw();msg('Покрито! Кажи цветовете отгоре надолу.')}
 function draw(){const n=seq.length,bh=Math.min(10,64/n),open=phase==='mem'||phase==='look'||phase==='done'||solMode;
  let s=`<svg class="sc" viewBox="0 0 100 86" role="img" aria-label="Стълб с цветни блокове"><rect width="100" height="86" fill="#cfe9f7"/><path d="M0 52Q30 48 60 52T100 51V86H0Z" fill="#9fc46a"/><path d="M0 60Q40 56 100 62V86H0Z" fill="#86b356"/>
   <rect x="47" y="${78-n*bh-4}" width="6" height="${n*bh+8}" fill="#8a6b45"/><rect x="36" y="78" width="28" height="4" fill="#6b5233"/>`;
  seq.forEach((c,i)=>{const y=78-(n-i)*bh,shown=open&&(!solMode||i<solK);s+=`<rect x="38" y="${y}" width="24" height="${bh-.6}" rx=".8" fill="${shown?CL[c].c:'#c9b48a'}" stroke="#3a2a18" stroke-width=".4"/>${!shown&&!solMode?`<path d="M40 ${y+bh/2}H60" stroke="#a8946a" stroke-width=".4"/>`:''}`});
  if(!open)s+=`<text x="50" y="${78-n*bh-7}" text-anchor="middle" font-family="Rubik" font-size="4" fill="#5a4a2a">покрито</text>`;
  // answer column
  s+=`<text x="80" y="10" text-anchor="middle" font-family="Rubik" font-size="3.6" fill="#33424e">твоят отговор</text>`;
  seq.forEach((_,i)=>{const y=14+i*Math.min(8,66/n),c=ans[i];s+=`<rect x="73" y="${y}" width="14" height="${Math.min(8,66/n)-1}" rx="1" fill="${c!=null?CL[c].c:'none'}" stroke="${c!=null?'#222':'#7a8b97'}" stroke-width=".4" stroke-dasharray="${c!=null?'':'1 .8'}"/><text x="71" y="${y+Math.min(8,66/n)*.62}" text-anchor="end" font-family="Rubik" font-size="3" fill="#33424e">${i+1}</text>`});
  s+=`</svg>`;$('#box').innerHTML=s;view.querySelectorAll('#pal button').forEach(b=>b.disabled=phase!=='play'&&phase!=='look'||solMode)}
 $('#pal').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||phase==='mem')return;if(ans.length>=seq.length)return;ans.push(+b.dataset.c);stat();draw();
  if(ans.length===seq.length){att++;stat();const bad=ans.filter((c,i)=>c!==seq[i]).length;
   if(!bad){phase='done';tEnd=Date.now();clearInterval(iv);$('#tm').textContent=PV.fmt(now());draw();PV.markDone(meta.id);const tt=now();msg(`100%! Всичко е вярно — ${seq.map(c=>CL[c].n).join(', ')}.`,'ok');setTimeout(()=>PV.win(`${seq.length} цвята за ${PV.fmt(tt)}${looks?` · погледи: ${looks}`:''}${att>1?` · опити: ${att}`:''}`,load),500)}
   else{pen+=10;msg(`Водещият: „Не.“ ${bad} ${bad===1?'цвят е грешен':'цвята са грешни'}. +10 секунди. Изтрий и пробвай пак.`,'bad')}}});
 $('#bk').onclick=()=>{if(solMode||!ans.length||phase==='done')return;ans.pop();stat();draw();msg('')};
 $('#go').onclick=begin;
 $('#lkB').onclick=()=>{if(phase!=='play'||solMode)return;looks++;pen+=10;phase='look';lookT=Date.now()+2000;draw();stat();msg('Поглед: 2 секунди. +10 секунди.')};
 $('#nw').onclick=()=>{if(solMode)solClose();load()};
 $('#hn').onclick=()=>{if(solMode||phase==='mem'||phase==='done')return;const i=seq.findIndex((c,i)=>ans[i]!==c);if(i<0)return;pen+=5;msg(`Подсказка: блок ${i+1} отгоре е <b>${CL[seq[i]].n}</b>. +5 секунди.`,'ok')};
 function solShow(){$('#sbl').textContent=solK?`${solK}. ${CL[seq[solK-1]].n}`:`Решение: ${seq.length} цвята отгоре надолу`;draw()}
 function solOpen(){if(solMode)return;if(phase==='mem')begin();solMode=true;solK=0;$('#sb').classList.add('on');$('#mb').hidden=true;solShow()}
 function solClose(){if(!solMode)return;solMode=false;$('#sb').classList.remove('on');$('#mb').hidden=false;draw()}
 $('#so').onclick=solOpen;$('#sx').onclick=solClose;$('#sn').onclick=()=>{if(solK<seq.length){solK++;solShow()}};$('#sp').onclick=()=>{if(solK>0){solK--;solShow()}};$('#sa').onclick=()=>{solK=seq.length;solShow()};
 view.querySelectorAll('#lvb .btn').forEach(b=>b.onclick=()=>{lv=+b.dataset.l;PV.store.set('csLv',lv);if(solMode)solClose();load()});
 load();view.__cs={get seq(){return seq},begin};
}
// ============ Пътеката по цветовете ============
const PLV=[{L:7,mem:10,lbl:'Лесно · 7 стъпки'},{L:9,mem:12,lbl:'Средно · 9 стъпки'},{L:12,mem:15,lbl:'Трудно · 12 стъпки'}];
const PC=[7,4,3,6];// светлосиньо, жълто, червено, розово (като колчетата)
const GW=5,GH=7;
function mountPath(view,meta){
 let lv=+PV.store.get('cpLv',0);if(!PLV[lv])lv=0;
 view.innerHTML=css+`<div class="pv cm"><h1>${PV.esc(meta.t)}</h1><p class="goal">Поле с колчета с цветни върхове. На табло до старта е написан <b>редът на цветовете</b>. Запомни го, после мини по колчетата до другия край, като стъпваш само на съседни колчета в този ред. Стъпиш ли на грешен цвят — падаш.</p>
 <div class="bar seg" id="lvb">${PLV.map((l,i)=>`<button class="btn sm" data-l="${i}" aria-pressed="false">${l.lbl}</button>`).join('')}</div>
 <div class="stat">Стъпка <b id="st">0</b> от <b id="tot">0</b><span>Време <b id="tm">0:00</b></span><span>Падания <b id="fl">0</b></span><span>Погледи <b id="lk">0</b></span></div>
 <div id="box"></div><div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следваща стъпка ›</button><button class="btn sm" id="sa">Целият път</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn pri" id="go">Готов съм</button><button class="btn" id="bk">↶ Стъпка назад</button><button class="btn" id="lkB">Изтичай до таблото (+10 с)</button><button class="btn" id="nw">↺ Ново поле</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul><li>Първо гледаш таблото с цветовете. После то остава далеч и не се вижда.</li><li>Докосни колче до теб (и по диагонал) с <b>следващия цвят</b> от реда. Започваш от пейката долу и трябва да стигнеш най-горния ред на последната стъпка.</li>
 <li>Грешен цвят или несъседно колче — падаш и почваш отначало (+5 секунди). Може да се върнеш една стъпка назад.</li><li>Понякога два пътя изглеждат верни, но единият води в задънена улица — тогава се върни.</li><li>„Изтичай до таблото“ показва реда за 3 секунди срещу 10 секунди. „Подсказка“ мига върху верното следващо колче.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg');const msg=(t,c)=>{msgEl.innerHTML=t||'';msgEl.className='msg'+(c?' '+c:'')};
 let F,seq,path,me,phase,falls,looks,pen,t0,tEnd,memT,lookT,iv=0,solMode=false,solK=0,hintC=null,fallAnim=0;
 const now=()=>t0?((tEnd||Date.now())-t0)+pen*1000:0;
 const adj=(a,b)=>Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1]))===1;
 function gen(){const L=PLV[lv].L;
  for(let tries=0;tries<500;tries++){// random path bottom->top with exactly L steps, mostly upward
   const p=[[Math.floor(Math.random()*GW),GH-1]];let ok=true;
   while(p.length<L){const[c,r]=p[p.length-1],left=L-p.length,needUp=r;// rows to climb to reach row 0
    const opts=[];for(let dc=-1;dc<=1;dc++)for(let dr=-1;dr<=0;dr++){if(!dc&&!dr)continue;const nc=c+dc,nr=r+dr;if(nc<0||nc>=GW||nr<0)continue;if(p.some(q=>q[0]===nc&&q[1]===nr))continue;const up=nr;if(up>left-1)continue;if(dr===0&&needUp>=left)continue;opts.push([nc,nr])}
    if(!opts.length){ok=false;break}const up=opts.filter(o=>o[1]<r);p.push((up.length&&Math.random()<.7)?up[Math.floor(Math.random()*up.length)]:opts[Math.floor(Math.random()*opts.length)])}
   if(!ok||p[p.length-1][1]!==0)continue;
   const col={};const s=[];p.forEach((q,i)=>{let c;do{c=Math.floor(Math.random()*PC.length)}while(i&&c===s[i-1]);s.push(c);col[q]=c});
   const grid=[];for(let r=0;r<GH;r++)for(let c=0;c<GW;c++){grid.push({c,r,k:col[[c,r]]!=null?col[[c,r]]:Math.floor(Math.random()*PC.length)})}
   // ensure the start has exactly one bottom post of the first colour on the path... allow decoys but require solvable: BFS over (pos,step)
   const at=(c,r)=>grid[r*GW+c];const startOk=()=>{let fr=grid.filter(g=>g.r===GH-1&&g.k===s[0]).map(g=>[g.c,g.r]);for(let k=1;k<L;k++){const nx=[];for(const q of fr)for(const g of grid)if(g.k===s[k]&&adj(q,[g.c,g.r])&&!nx.some(z=>z[0]===g.c&&z[1]===g.r))nx.push([g.c,g.r]);fr=nx}return fr.some(q=>q[1]===0)};
   if(!startOk())continue;return{grid,seq:s,path:p}}
  return null}
 function load(){const g=gen();F=g.grid;seq=g.seq;path=g.path;me=[];phase='mem';falls=0;looks=0;pen=0;t0=0;tEnd=0;hintC=null;memT=Date.now()+PLV[lv].mem*1000;clearInterval(iv);iv=setInterval(tick,200);
  view.querySelectorAll('#lvb .btn').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.l===lv));$('#go').hidden=false;$('#lkB').hidden=true;msg(`Запомни реда: ${seq.length} цвята.`);draw();stat()}
 function stat(){$('#st').textContent=me.length;$('#tot').textContent=seq.length;$('#fl').textContent=falls;$('#lk').textContent=looks}
 function tick(){if(!msgEl.isConnected){clearInterval(iv);return}
  if(phase==='mem'){const left=Math.max(0,Math.ceil((memT-Date.now())/1000));$('#go').textContent=`Готов съм (${left})`;if(left<=0)begin()}
  else if(phase==='look'&&Date.now()>lookT){phase='play';draw()}
  if(hintC&&Date.now()>hintC.t){hintC=null;draw()}
  $('#tm').textContent=PV.fmt(now())}
 function begin(){if(phase!=='mem')return;phase='play';t0=Date.now();$('#go').hidden=true;$('#lkB').hidden=false;draw();msg('Таблото вече е далеч. Стъпи на първото колче.')}
 const XY=(c,r)=>[14+c*14.5,22+r*9.6];
 function draw(){const showBoard=phase==='mem'||phase==='look'||phase==='done'||solMode;
  let s=`<svg class="sc" viewBox="0 0 100 100" role="img" aria-label="Поле с цветни колчета"><rect width="100" height="100" fill="#9fc46a"/><rect width="100" height="8" fill="#cfe9f7"/><path d="M0 8Q50 4 100 8V12H0Z" fill="#86b356"/>
   <rect x="20" y="9" width="60" height="5" rx="1" fill="#b78f5a" stroke="#6b5233" stroke-width=".4"/><text x="50" y="12.9" text-anchor="middle" font-family="Rubik" font-size="3.2" fill="#3a2a18">ФИНАЛ</text>
   <rect x="30" y="90" width="40" height="6" rx="1" fill="#c9b0e6" stroke="#6a4f8a" stroke-width=".4"/><text x="50" y="94.2" text-anchor="middle" font-family="Rubik" font-size="3.2" fill="#3a2a4a">СТАРТ</text>`;
  if(solMode){const sp=path.slice(0,solK);if(sp.length)s+=`<polyline points="50,90 ${sp.map(q=>XY(...q).join(',')).join(' ')}" fill="none" stroke="#ffd24a" stroke-width="1.2" stroke-dasharray="2 1" stroke-linecap="round"/>`}
  else if(me.length)s+=`<polyline points="50,90 ${me.map(q=>XY(...q).join(',')).join(' ')}" fill="none" stroke="#fff" stroke-width=".8" stroke-dasharray="1.4 1" opacity=".8"/>`;
  F.forEach(g=>{const[x,y]=XY(g.c,g.r),col=CL[PC[g.k]].c;s+=`<g class="post" data-c="${g.c}" data-r="${g.r}" style="cursor:pointer"><ellipse cx="${x}" cy="${y+3.2}" rx="3.2" ry="1.2" fill="#6b8f3a" opacity=".6"/><rect x="${x-1.2}" y="${y}" width="2.4" height="3.4" fill="#9c7a4c"/><rect x="${x-3}" y="${y-3.4}" width="6" height="3.6" rx=".6" fill="${col}" stroke="#0005" stroke-width=".3"/><path d="M${x-3} ${y-3.4}h6l-.8 -1.2h-4.4z" fill="${col}" opacity=".7"/>${hintC&&hintC.c===g.c&&hintC.r===g.r?`<circle cx="${x}" cy="${y-1.5}" r="5" fill="none" stroke="#ffd24a" stroke-width=".8"><animate attributeName="r" values="4;6;4" dur="1s" repeatCount="indefinite"/></circle>`:''}<rect x="${x-6}" y="${y-5.5}" width="12" height="10" fill="transparent"/></g>`});
  const pos=me.length?XY(...me[me.length-1]):[50,90];
  s+=`<g transform="translate(${pos[0]} ${pos[1]-4-(fallAnim?0:0)})" opacity="${fallAnim?.4:1}"><circle cy="-3.2" r="1.7" fill="#f0c9a0" stroke="#5a3a20" stroke-width=".3"/><path d="M-2 -1.4h4l.6 4h-5.2z" fill="#d8262e"/><path d="M-1.4 2.6v2M1.4 2.6v2" stroke="#3a2a18" stroke-width=".7"/></g>`;
  // the board
  if(showBoard){const n=seq.length,cw=Math.min(6.4,84/n);s+=`<g><rect x="${50-n*cw/2-2}" y="${solMode?0:38}" width="${n*cw+4}" height="${solMode?7:14}" rx="1" fill="#fffef6" stroke="#6b5233" stroke-width=".6"/>${solMode?'':`<text x="50" y="42.5" text-anchor="middle" font-family="Rubik" font-size="3" fill="#3a2a18">РЕДЪТ НА ЦВЕТОВЕТЕ →</text>`}${seq.map((k,i)=>`<rect x="${50-n*cw/2+i*cw+.4}" y="${solMode?1:44}" width="${cw-.8}" height="${solMode?5:6}" fill="${CL[PC[k]].c}" stroke="#0005" stroke-width=".3"/>`).join('')}</g>`}
  s+=`</svg>`;$('#box').innerHTML=s}
 function fall(why){falls++;pen+=5;me=[];fallAnim=1;draw();setTimeout(()=>{fallAnim=0;draw()},500);stat();msg(`${why} Падна! +5 секунди. Обратно на старта.`,'bad')}
 function step(c,r){if(solMode||(phase!=='play'&&phase!=='look'))return;hintC=null;const k=me.length,cur=me.length?me[me.length-1]:null;
  if(cur&&cur[0]===c&&cur[1]===r)return;
  if(k>0&&me.length>1&&me[me.length-2][0]===c&&me[me.length-2][1]===r){me.pop();stat();draw();msg('Върна се една стъпка.');return}
  if(k>=seq.length){msg('Вече направи всички стъпки — трябваше да си на горния ред.');return}
  if(cur?!adj(cur,[c,r]):r!==GH-1){fall(cur?'Това колче е твърде далеч.':'От старта стигаш само до долния ред.');return}
  const g=F[r*GW+c];if(g.k!==seq[k]){fall(`Стъпи на ${CL[PC[g.k]].n}, а трябваше ${CL[PC[seq[k]]].n}.`);return}
  me.push([c,r]);stat();draw();
  if(me.length===seq.length){if(r===0){phase='done';tEnd=Date.now();clearInterval(iv);$('#tm').textContent=PV.fmt(now());draw();PV.markDone(meta.id);const tt=now();msg('Стигна до финала по верния ред!','ok');setTimeout(()=>PV.win(`${seq.length} стъпки за ${PV.fmt(tt)} · падания: ${falls}${looks?` · погледи: ${looks}`:''}`,load),500)}
   else msg('Цветовете свършиха, а не си на горния ред — върни се и опитай по друг път.','bad')}
  else msg('')}
 $('#box').addEventListener('click',e=>{const g=e.target.closest('.post');if(g)step(+g.dataset.c,+g.dataset.r)});
 $('#bk').onclick=()=>{if(solMode||!me.length||phase==='done')return;me.pop();stat();draw();msg('Стъпка назад.')};
 $('#go').onclick=begin;
 $('#lkB').onclick=()=>{if(phase!=='play'||solMode)return;looks++;pen+=10;phase='look';lookT=Date.now()+3000;draw();stat();msg('Тичаш до таблото… +10 секунди.')};
 $('#nw').onclick=()=>{if(solMode)solClose();load()};
 // hint: a next post from which the top can still be reached
 function reachable(from,k){// can we finish from position `from` after k steps done?
  let fr=[from];for(let j=k;j<seq.length;j++){const nx=[];for(const q of fr)for(const g of F)if(g.k===seq[j]&&(q?adj(q,[g.c,g.r]):g.r===GH-1)&&!nx.some(z=>z[0]===g.c&&z[1]===g.r))nx.push([g.c,g.r]);fr=nx;if(!fr.length)return false}return fr.some(q=>q[1]===0)}
 $('#hn').onclick=()=>{if(solMode||phase!=='play')return;const cur=me.length?me[me.length-1]:null,k=me.length;if(k>=seq.length)return;
  if(!reachable(cur,k)){msg('От тук няма път до финала. Върни се назад.','bad');return}
  const g=F.find(g=>g.k===seq[k]&&(cur?adj(cur,[g.c,g.r]):g.r===GH-1)&&reachable([g.c,g.r],k+1));hintC={c:g.c,r:g.r,t:Date.now()+2500};pen+=5;draw();msg(`Подсказка: следващото е ${CL[PC[seq[k]]].n} — ето това колче. +5 секунди.`,'ok')};
 function solShow(){$('#sbl').textContent=solK?`Стъпка ${solK}: ${CL[PC[seq[solK-1]]].n}`:`Решение: ${seq.length} стъпки`;draw()}
 function solOpen(){if(solMode)return;if(phase==='mem')begin();solMode=true;solK=0;$('#sb').classList.add('on');$('#mb').hidden=true;solShow()}
 function solClose(){if(!solMode)return;solMode=false;$('#sb').classList.remove('on');$('#mb').hidden=false;draw()}
 $('#so').onclick=solOpen;$('#sx').onclick=solClose;$('#sn').onclick=()=>{if(solK<seq.length){solK++;solShow()}};$('#sp').onclick=()=>{if(solK>0){solK--;solShow()}};$('#sa').onclick=()=>{solK=seq.length;solShow()};
 view.querySelectorAll('#lvb .btn').forEach(b=>b.onclick=()=>{lv=+b.dataset.l;PV.store.set('cpLv',lv);if(solMode)solClose();load()});
 load();view.__cp={get path(){return path},get seq(){return seq},step,begin,get me(){return me}};
}
window.PVREG('colseq',mountSeq);window.PVREG('colpath',mountPath);
}
