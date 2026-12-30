{
const PV=window.PV;
const css=`<style>
.lg svg.sc{width:100%;display:block;border-radius:16px;touch-action:manipulation;user-select:none;-webkit-user-select:none}
.lg .seg .btn[aria-pressed=true]{border-color:var(--acc);background:#3a2814}
.lg .bag{cursor:pointer}.lg .bag:focus{outline:none}
</style>`;
// ================= Чувалите с числа =================
const BLV=[{n:8,k:3,lbl:'Лесно · 3 от 8'},{n:10,k:4,lbl:'Средно · 4 от 10'},{n:12,k:5,lbl:'Трудно · 5 от 12'}];
function subsets(nums,k,T){const out=[];const rec=(i,c,s)=>{if(c.length===k){if(s===T)out.push(c.slice());return}if(i>=nums.length||out.length>1)return;if(nums.length-i<k-c.length)return;c.push(i);rec(i+1,c,s+nums[i]);c.pop();rec(i+1,c,s)};rec(0,[],0);return out}
function genBags(lv){const{n,k}=BLV[lv];for(let tries=0;tries<4000;tries++){const set=new Set();while(set.size<n)set.add(5*(2+Math.floor(Math.random()*14)));const nums=PV.shuffle([...set]);
  const pick=PV.shuffle(nums.map((_,i)=>i)).slice(0,k),T=pick.reduce((s,i)=>s+nums[i],0);const all=subsets(nums,k,T);if(all.length===1)return{nums,T,sol:all[0].sort((a,b)=>a-b)}}
 return null}
function mountBags(view,meta){
 let lv=+PV.store.get('bgLv',0);if(!BLV[lv])lv=0;
 view.innerHTML=css+`<div class="pv lg"><h1>${PV.esc(meta.t)}</h1><p class="goal">На рамка в морето висят чували с числа. На брега има бъчва с <b>число-цел</b>. Пренеси в бъчвата <b>точно толкова чувала</b>, колкото е казано, така че числата им да дадат целта. Има само едно вярно решение.</p>
 <div class="bar seg" id="lvb">${BLV.map((l,i)=>`<button class="btn sm" data-l="${i}" aria-pressed="false">${l.lbl}</button>`).join('')}</div>
 <div class="stat">В бъчвата <b id="cn">0</b> от <b id="ck">0</b><span>Сбор <b id="sm">0</b> / <b id="tg">0</b></span><span>Курсове <b id="tr">0</b></span><span>Време <b id="tm">0:00</b></span></div>
 <div id="box"></div><div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следващ чувал ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="nw">↺ Нови чували</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul><li>Докосни чувал на рамката — носиш го до бъчвата. Докосни чувал в бъчвата — връщаш го на рамката.</li>
 <li>Всеки пренесен чувал е един курс. В играта всеки курс е тичане през водата, затова се брои.</li>
 <li>Когато в бъчвата са точно толкова чувала, колкото трябва, съдията проверява сбора.</li>
 <li>„Подсказка“ казва един чувал, който е от решението. „Решение“ ги показва един по един.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg');const msg=(t,c)=>{msgEl.innerHTML=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 let G,inB,trips,done,solMode=false,solK=0,anim=null;
 const pos=i=>{const n=G.nums.length,per=Math.ceil(n/2),r=Math.floor(i/per),c=i%per;return[12+c*(76/(per-1||1)),20+r*26]};
 function load(){G=genBags(lv);inB=[];trips=0;done=false;tm.reset();view.querySelectorAll('#lvb .btn').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.l===lv));draw();msg(`Цел: <b>${G.T}</b> с точно <b>${BLV[lv].k}</b> чувала.`)}
 function bagSvg(x,y,v,i,st){return`<g class="bag" data-i="${i}" transform="translate(${x} ${y})" tabindex="0" role="button" aria-label="Чувал ${v}"><path d="M0 -9V-6" stroke="#555" stroke-width=".5"/><path d="M-5 -5Q0 -7.5 5 -5L6.5 6Q0 8.5 -6.5 6Z" fill="${st==='sol'?'#ffd24a':'#3fa3d8'}" stroke="#1f6a96" stroke-width=".5"/><path d="M-3 -5.6Q0 -4.4 3 -5.6" stroke="#1f6a96" stroke-width=".5" fill="none"/><text y="3" text-anchor="middle" font-family="Russo One,Rubik" font-size="5" fill="#c4142c" stroke="#fff" stroke-width=".9" paint-order="stroke">${v}</text></g>`}
 function draw(){const k=BLV[lv].k,show=solMode?G.sol.slice(0,solK):inB;
  let s=`<svg class="sc" viewBox="0 0 100 100" role="img" aria-label="Рамка с чували и бъчва"><defs><linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fc0e6"/><stop offset="1" stop-color="#2f86b8"/></linearGradient></defs>
  <rect width="100" height="100" fill="#cfeaf8"/><rect y="12" width="100" height="58" fill="url(#sea)"/><path d="M0 70Q25 66 50 70T100 69V100H0Z" fill="#e2d5b6"/>
  <g stroke="#7fc2e6" stroke-width="1.4"><path d="M5 8H95M5 8V62M95 8V62M5 34H95"/>${[...Array(7)].map((_,i)=>`<path d="M${5+i*15} 8V62"/>`).join('')}</g>
  <path d="M0 50Q25 47 50 50T100 49" stroke="#bfe6f7" stroke-width=".6" fill="none" opacity=".8"/>
  <g transform="translate(50 86)"><ellipse cy="8" rx="11" ry="2.4" fill="#a8946c" opacity=".5"/><path d="M-9 -8Q-10.5 0 -9 8H9Q10.5 0 9 -8Z" fill="#9fb3bf" stroke="#58707e" stroke-width=".6"/><path d="M-9.6 -4H9.6M-9.6 4H9.6" stroke="#58707e" stroke-width=".8"/><ellipse cy="-8" rx="9" ry="2" fill="#6e8794"/>
   <rect x="-9" y="-19" width="18" height="8" rx="1.5" fill="#fff8e6" stroke="#58707e" stroke-width=".5"/><text y="-13" text-anchor="middle" font-family="Russo One,Rubik" font-size="5.6" fill="#1b1712">${G.T}</text></g>`;
  G.nums.forEach((v,i)=>{if(show.includes(i))return;const[x,y]=pos(i);s+=bagSvg(x,y+5,v,i)});
  show.forEach((i,j)=>{const x=50+(j-(show.length-1)/2)*7.5;s+=bagSvg(x,80-(j%2)*1.5,G.nums[i],i,solMode?'sol':'')});
  s+=`</svg>`;$('#box').innerHTML=s;
  const sum=show.reduce((a,i)=>a+G.nums[i],0);$('#cn').textContent=show.length;$('#ck').textContent=k;$('#sm').textContent=sum;$('#tg').textContent=G.T;$('#tr').textContent=trips}
 function tap(i){if(solMode||done)return;const j=inB.indexOf(i);trips++;if(j>=0){inB.splice(j,1);msg(`Върна ${G.nums[i]} на рамката.`)}else{if(inB.length>=BLV[lv].k){trips--;msg(`В бъчвата вече има ${BLV[lv].k} чувала. Върни някой.`,'bad');return}inB.push(i);msg(`Пренесе ${G.nums[i]}.`)}
  draw();if(inB.length===BLV[lv].k){const sum=inB.reduce((a,i)=>a+G.nums[i],0);
   if(sum===G.T){done=true;const t=tm.stop();PV.markDone(meta.id);msg(`Точно ${G.T}! Решено с ${trips} курса.`,'ok');setTimeout(()=>PV.win(`${G.T} = ${inB.map(i=>G.nums[i]).join(' + ')} · ${trips} курса · ${PV.fmt(t)}`,load),400)}
   else msg(`Сборът е ${sum}, а трябва ${G.T}. ${sum>G.T?'Много е — смени някой чувал с по-лек.':'Малко е — смени някой чувал с по-голямо число.'}`,'bad')}}
 $('#box').addEventListener('click',e=>{const g=e.target.closest('.bag');if(g)tap(+g.dataset.i)});
 $('#box').addEventListener('keydown',e=>{const g=e.target.closest('.bag');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();tap(+g.dataset.i)}});
 $('#nw').onclick=()=>{if(solMode)solClose();load()};
 $('#hn').onclick=()=>{if(solMode||done)return;const wrong=inB.find(i=>!G.sol.includes(i));if(wrong!=null){msg(`Подсказка: чувалът <b>${G.nums[wrong]}</b> не е от решението.`,'ok');return}const i=G.sol.find(i=>!inB.includes(i));msg(`Подсказка: чувалът <b>${G.nums[i]}</b> е от решението.`,'ok')};
 function solShow(){$('#sbl').textContent=solK?`${G.sol.slice(0,solK).map(i=>G.nums[i]).join(' + ')} = ${G.sol.slice(0,solK).reduce((a,i)=>a+G.nums[i],0)}${solK===G.sol.length?' ✓':''}`:`Решение: ${G.sol.length} чувала за ${G.T}`;draw()}
 function solOpen(){if(solMode)return;solMode=true;solK=0;$('#sb').classList.add('on');$('#mb').hidden=true;solShow()}
 function solClose(){if(!solMode)return;solMode=false;$('#sb').classList.remove('on');$('#mb').hidden=false;draw()}
 $('#so').onclick=solOpen;$('#sx').onclick=solClose;$('#sn').onclick=()=>{if(solK<G.sol.length){solK++;solShow()}};$('#sp').onclick=()=>{if(solK>0){solK--;solShow()}};$('#sa').onclick=()=>{solK=G.sol.length;solShow()};
 view.querySelectorAll('#lvb .btn').forEach(b=>b.onclick=()=>{lv=+b.dataset.l;PV.store.set('bgLv',lv);if(solMode)solClose();load()});
 load();view.__bg={get G(){return G},tap};
}
// ================= Кулата с числа (Ханойска кула) =================
function hanoiMoves(st,n){// st[d] = peg of block d (0 = biggest); move all to peg 2
 const s=st.slice(),mv=[];
 function moveTower(k,to){// move blocks k..n-1 (k biggest of them) onto peg "to"
  if(k>=n)return;if(s[k]===to){moveTower(k+1,to);return}const other=3-s[k]-to;moveTower(k+1,other);mv.push([s[k],to,k]);s[k]=to;moveTower(k+1,to)}
 moveTower(0,2);return mv}
function mountTower(view,meta){
 let n=+PV.store.get('hnN',4);if(!(n>=3&&n<=7))n=4;
 view.innerHTML=css+`<div class="pv lg"><h1>${PV.esc(meta.t)}</h1><p class="goal">Три кола. На левия е кула от зелени блокове с числа: <b>1 е най-големият</b>, най-отдолу. Премести цялата кула на десния кол. Местиш <b>по един блок</b> и никога не слагаш по-голям блок (по-малко число) върху по-малък.</p>
 <div class="bar seg" id="lvb">${[3,4,5,6,7].map(k=>`<button class="btn sm" data-n="${k}" aria-pressed="false">${k} блока</button>`).join('')}</div>
 <div class="stat">Ходове <b id="mv">0</b><span>Минимум <b id="mn">0</b></span><span>Време <b id="tm">0:00</b></span><span>Рекорд <b id="best">—</b></span></div>
 <div id="box"></div><div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следващ ход ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="un">↶ Върни ход</button><button class="btn" id="nw">↺ Отначало</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul><li>Докосни кол — горният му блок се вдига. Докосни друг кол — блокът пада там.</li>
 <li>Блок с по-малко число е по-голям и тежък. Не може да стои върху блок с по-голямо число.</li>
 <li>Най-малкият брой ходове за ${'n'} блока е 2ⁿ − 1: за 4 блока са 15 хода.</li>
 <li>„Подсказка“ показва най-добрия следващ ход от мястото, където си. „Решение“ продължава ход по ход оттам до края.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg');const msg=(t,c)=>{msgEl.innerHTML=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 let st,moves,hist,lift=-1,done,solMode=false,solMv=[],solK=0,solBase=null,hl=null;
 const PX=[18,50,82],top=(peg,S=st)=>{let b=-1;S.forEach((p,d)=>{if(p===peg&&d>b)b=d});return b};
 function load(){st=Array(n).fill(0);moves=0;hist=[];lift=-1;done=false;tm.reset();view.querySelectorAll('#lvb .btn').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===n));
  $('#mn').textContent=2**n-1;const B=PV.store.get('hnBest',{})[n];$('#best').textContent=B?B+' хода':'—';draw();msg('Докосни левия кол, за да вдигнеш горния блок.')}
 function draw(S=st){const bh=Math.min(8,44/n);let s=`<svg class="sc" viewBox="0 0 100 82" role="img" aria-label="Три кола с блокове"><rect width="100" height="82" fill="#cfeaf8"/><rect y="40" width="100" height="16" fill="#5fa9d4"/><rect y="56" width="100" height="26" fill="#e2d5b6"/>
   <rect x="4" y="66" width="92" height="4" fill="#3fbf4a" stroke="#227a2a" stroke-width=".4"/><path d="M8 70L4 78M92 70L96 78M50 70V78" stroke="#227a2a" stroke-width="1.2"/>`;
  PX.forEach((x,p)=>{s+=`<rect x="${x-1}" y="${66-bh*n-6}" width="2" height="${bh*n+6}" rx=".8" fill="#2f9a39"/><text x="${x}" y="76.5" text-anchor="middle" font-family="Rubik" font-size="3.2" fill="#5a4a2a">${['старт','помощен','цел'][p]}</text>`});
  if(hl)s+=`<path d="M${PX[hl[0]]} 12Q${(PX[hl[0]]+PX[hl[1]])/2} 2 ${PX[hl[1]]} 12" stroke="#ffd24a" stroke-width="1.2" fill="none" stroke-dasharray="2 1.2" marker-end="url(#ar)"/><defs><marker id="ar" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#ffd24a"/></marker></defs>`;
  [0,1,2].forEach(p=>{let h=0;for(let d=0;d<n;d++){if(S[d]!==p)continue;const w=26-d*(18/(n-1||1)),x=PX[p],up=(d===lift&&!solMode);const y=up?14:66-(h+1)*bh;if(!up)h++;
    s+=`<g transform="translate(${x} ${y})"><rect x="${-w/2}" y="0" width="${w}" height="${bh-.5}" rx=".6" fill="${up?'#7be37f':'#4cd05a'}" stroke="#227a2a" stroke-width=".4"/><rect x="${-w/2+.6}" y=".5" width="${w-1.2}" height="1" fill="#fff" opacity=".25"/><text y="${bh*.72}" text-anchor="middle" font-family="Russo One,Rubik" font-size="${Math.min(6,bh*.8)}" fill="#14140f">${d+1}</text></g>`}});
  PX.forEach((x,p)=>{s+=`<rect class="peg" data-p="${p}" x="${x-15}" y="4" width="30" height="70" fill="transparent" style="cursor:pointer" role="button" aria-label="Кол ${p+1}"/>`});
  s+=`</svg>`;$('#box').innerHTML=s;$('#mv').textContent=moves}
 function tapPeg(p){if(solMode||done)return;hl=null;
  if(lift<0){const t=top(p);if(t<0){msg('Този кол е празен.');return}lift=t;draw();msg(`Вдигна блок ${t+1}. Докосни кол, където да падне.`);return}
  const from=st[lift];if(p===from){lift=-1;draw();msg('Върна блока обратно.');return}
  const t=top(p);if(t>lift){msg(`Блок ${lift+1} е по-голям от блок ${t+1} и не може да легне върху него.`,'bad');return}
  hist.push(st.slice());st[lift]=p;lift=-1;moves++;draw();
  if(st.every(x=>x===2)){done=true;const tt=tm.stop(),min=2**n-1;const B=PV.store.get('hnBest',{}),rec=!B[n]||moves<B[n];if(rec){B[n]=moves;PV.store.set('hnBest',B)}PV.markDone(meta.id);
   msg(moves===min?`Перфектно! ${moves} хода — точно минимумът.`:`Кулата е преместена с ${moves} хода (минимумът е ${min}).`,'ok');setTimeout(()=>PV.win(`${n} блока · ${moves} хода${moves===min?' (минимум!)':''} · ${PV.fmt(tt)}`,load),400)}
  else msg('')}
 $('#box').addEventListener('click',e=>{const g=e.target.closest('.peg');if(g)tapPeg(+g.dataset.p)});
 $('#un').onclick=()=>{if(solMode||done||!hist.length)return;st=hist.pop();moves++;lift=-1;hl=null;draw();msg('Върна последния ход (брои се като ход).')};
 $('#nw').onclick=()=>{if(solMode)solClose();load()};
 $('#hn').onclick=()=>{if(solMode||done)return;lift=-1;const m=hanoiMoves(st,n)[0];if(!m)return;hl=[m[0],m[1]];draw();msg(`Подсказка: премести блок ${m[2]+1} от ${['левия','средния','десния'][m[0]]} на ${['левия','средния','десния'][m[1]]} кол. Остават още ${hanoiMoves(st,n).length} хода.`,'ok')};
 function solShow(){let S=solBase.slice();for(let k=0;k<solK;k++)S[solMv[k][2]]=solMv[k][1];hl=solK<solMv.length?[solMv[solK][0],solMv[solK][1]]:null;draw(S);
  $('#sbl').textContent=solK<solMv.length?`Ход ${solK+1} от ${solMv.length}: блок ${solMv[solK][2]+1} → ${['ляв','среден','десен'][solMv[solK][1]]} кол`:`Готово: ${solMv.length} хода.`}
 function solOpen(){if(solMode)return;lift=-1;solMode=true;solBase=st.slice();solMv=hanoiMoves(st,n);solK=0;$('#sb').classList.add('on');$('#mb').hidden=true;msg(`Решение от текущото положение: ${solMv.length} хода. Жълтата стрелка показва следващия.`);solShow()}
 function solClose(){if(!solMode)return;solMode=false;hl=null;$('#sb').classList.remove('on');$('#mb').hidden=false;draw();msg('Върна се към твоята кула.')}
 $('#so').onclick=solOpen;$('#sx').onclick=solClose;$('#sn').onclick=()=>{if(solK<solMv.length){solK++;solShow()}};$('#sp').onclick=()=>{if(solK>0){solK--;solShow()}};$('#sa').onclick=()=>{solK=solMv.length;solShow()};
 view.querySelectorAll('#lvb .btn').forEach(b=>b.onclick=()=>{n=+b.dataset.n;PV.store.set('hnN',n);if(solMode)solClose();load()});
 load();view.__hn={tapPeg,get st(){return st},get moves(){return moves},hanoi:()=>hanoiMoves(st,n)};
}
window.PVREG('sandbags',mountBags);window.PVREG('tower',mountTower);
}
