{
const PV=window.PV;
// rows of the wall; a space inside a row is an empty cell between two words
const PR=[
 {r:['ВИНАГИ','ПОМНИ','КРЪВТА','ВОДА НЕ','СТАВА'],n:'Кръвта (като в играта)'},
 {r:['КАПКА','ПО КАПКА','ВИР','СТАВА'],n:'Капката'},
 {r:['КОЙТО','РАНО','РАНИ','ДВЕ','ПЕЧЕЛИ'],n:'Ранното ставане'},
 {r:['ГЛАДНА','МЕЧКА','ХОРО','НЕ ИГРАЕ'],n:'Мечката'},
 {r:['ТИХА','ВОДА','БРЕГОВЕ','РОНИ'],n:'Тихата вода'},
 {r:['ОЧИТЕ СЕ','ПЛАШАТ','РЪЦЕТЕ','ПРАВЯТ'],n:'Очите и ръцете'},
 {r:['СГОВОРНА','ДРУЖИНА','ПЛАНИНА','ПОВДИГА'],n:'Дружината'},
 {r:['БЪРЗАТА','РАБОТА','СРАМ','ЗА','МАЙСТОРА'],n:'Бързата работа'},
 {r:['ЧУЖДАТА','КОКОШКА','ПАТКА','НИ СЕ','ВИЖДА'],n:'Чуждата кокошка'},
 {r:['С ЕДИН','КУРШУМ','ДВА','ЗАЕКА'],n:'Двата заека'}
];
const DECOY='АОЕИНТРСВЛКДПМ';
function mount(view,meta){
 let pi=PV.store.get('prvP',0);if(!(pi<PR.length))pi=0;
 let hard=PV.store.get('prvHard',false),showBad=PV.store.get('prvBad',true);
 view.innerHTML=`<style>
 .prv .wall{margin:6px auto 0;padding:10px 10px 12px;background:#b81f25;border:6px solid #7a1418;border-radius:6px;box-shadow:inset 0 0 0 2px #e2454a;display:grid;gap:5px;justify-content:center}
 .prv .row{display:flex;gap:5px}
 .prv .c,.prv .tl{width:clamp(30px,9.4vw,40px);height:clamp(34px,10.5vw,44px);border-radius:3px;font:700 clamp(17px,5.6vw,24px)/1 'Russo One',system-ui,sans-serif;display:grid;place-items:center;padding:0}
 .prv .c{border:2px solid #8f171c;background:#d63238;color:#1d0a0a;cursor:pointer;box-shadow:inset 0 2px 0 rgba(255,255,255,.18)}
 .prv .c.gap{visibility:hidden}
 .prv .c.f{background:linear-gradient(170deg,#ef4b50,#cf2a30);border-color:#ffd9d9}
 .prv .c.sel{outline:3px solid #ffd24a;outline-offset:1px}
 .prv .c.fix{border-color:#7be3a2}
 .prv .c.bad{background:#5a1013;color:#ffb3b3}
 .prv .legs{display:flex;justify-content:space-between;width:80%;margin:0 auto;height:22px}.prv .legs i{width:10px;background:#7a1418}
 .prv .sand{position:relative;height:250px;border-radius:14px;background:radial-gradient(#e7dcc2 0,#d9cba9 100%);border:1px solid var(--line);overflow:hidden;touch-action:manipulation}
 .prv .tl{position:absolute;border:2px solid #8f171c;background:linear-gradient(170deg,#ef4b50,#cf2a30);color:#1d0a0a;cursor:pointer;box-shadow:0 3px 3px rgba(80,50,20,.35);transition:transform .15s}
 .prv .tl.hold{outline:3px solid #ffd24a;transform:scale(1.12)!important;z-index:5}
 .prv .opts{display:flex;gap:14px;flex-wrap:wrap;font-size:14px;color:var(--mut);margin:6px 0}.prv .opts label{display:flex;gap:6px;align-items:center}
 </style>
 <div class="pv prv"><h1>${PV.esc(meta.t)}</h1><p class="goal">На червената стена има редове от празни места. Буквите са разпилени по пясъка. Нареди ги така, че редовете да образуват <b>скрита поговорка</b>. Не знаеш коя е — само колко букви има всеки ред.</p>
 <div class="bar"><select class="btn" id="ps" aria-label="Поговорка">${PR.map((p,i)=>`<option value="${i}">${i+1}. ${PV.esc(p.n)}</option>`).join('')}</select></div>
 <div class="opts"><label><input type="checkbox" id="hd"> Излишни букви (4 капана)</label><label><input type="checkbox" id="sbd"> Грешните светят</label></div>
 <div class="stat">Закачени <b id="cnt">0</b> от <b id="tot">0</b><span>Време <b id="tm">0:00</b></span><span>Проверки <b id="ck">0</b></span></div>
 <div class="wall" id="wl"></div><div class="legs"><i></i><i></i></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="sand" id="sd" aria-label="Букви на пясъка"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следващ ред ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="cl">Свали всички</button><button class="btn" id="nw">↺ Разпилей пак</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Докосни буква на пясъка — взимаш я в ръка (жълта рамка). После докосни празно място на стената, за да я закачиш. Може и обратно: първо място, после буква.</li>
 <li>Докосни закачена буква, за да я свалиш обратно на пясъка.</li>
 <li>Когато стената е пълна, съдията проверява. Ако „Грешните светят“ е изключено, както в играта, казва само колко букви са грешни.</li>
 <li>С „Излишни букви“ на пясъка има 4 букви, които не са от поговорката.</li>
 <li>„Подсказка“ закача една буква на точното място (зелена рамка). „Решение“ показва поговорката ред по ред.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.innerHTML=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 let rows,slots,tiles,fill,fixed,sel,hold,done,checks,solMode=false,solK=0,snap=null;
 function load(){rows=PR[pi].r;slots=[];rows.forEach((r,ri)=>[...r].forEach((c,ci)=>{if(c!==' ')slots.push({c,ri,ci})}));
  const letters=slots.map(s=>s.c);if(hard){for(let k=0;k<4;k++)letters.push(DECOY[Math.floor(Math.random()*DECOY.length)])}
  const W=$("#sd").clientWidth||340,H=250;tiles=PV.shuffle(letters).map((c,j)=>({c,x:0,y:0,r:(Math.random()-.5)*40}));
  // scatter without heavy overlap
  const placed=[];tiles.forEach(t=>{let best=null,bd=-1;for(let k=0;k<40;k++){const x=6+Math.random()*(W-52),y=6+Math.random()*(H-54);const d=Math.min(1e9,...placed.map(p=>Math.hypot(p[0]-x,p[1]-y)));if(d>bd){bd=d;best=[x,y]}if(d>46)break}placed.push(best);t.x=best[0];t.y=best[1]});
  fill=slots.map(()=>-1);fixed=slots.map(()=>false);sel=-1;hold=-1;done=false;checks=0;tm.reset();$('#tot').textContent=slots.length;
  msg(`Поговорка от ${rows.length} реда. Докосни буква на пясъка.`);draw()}
 function draw(){const full=fill.every(x=>x>=0);let k=0,h='';
  const solSet=new Set();if(solMode){slots.forEach((s,i)=>{if(s.ri<solK)solSet.add(i)})}
  rows.forEach((r,ri)=>{h+='<div class="row">';[...r].forEach((c,ci)=>{if(c===' '){h+='<span class="c gap"></span>';return}const i=k++;
    const t=solMode?(solSet.has(i)?slots[i].c:''):(fill[i]>=0?tiles[fill[i]].c:'');
    const bad=!solMode&&showBad&&full&&fill[i]>=0&&tiles[fill[i]].c!==slots[i].c;
    h+=`<button class="c${t?' f':''}${i===sel?' sel':''}${fixed[i]&&!solMode?' fix':''}${bad?' bad':''}" data-i="${i}" aria-label="Ред ${ri+1}, място ${ci+1}${t?': '+t:''}">${t}</button>`});h+='</div>'});
  $('#wl').innerHTML=h;
  const used=new Set(fill.filter(x=>x>=0));
  $('#sd').innerHTML=solMode?'':tiles.map((t,j)=>used.has(j)?'':`<button class="tl${j===hold?' hold':''}" data-j="${j}" style="left:${t.x}px;top:${t.y}px;transform:rotate(${t.r}deg)" aria-label="Буква ${t.c}">${t.c}</button>`).join('');
  $('#cnt').textContent=used.size;$('#ck').textContent=checks}
 function put(i,j){if(fixed[i])return;if(fill[i]>=0)fill[i]=-1;fill[i]=j;hold=-1;sel=-1;draw();check()}
 function check(){if(solMode||done||!fill.every(x=>x>=0))return;checks++;const wrong=fill.filter((x,i)=>tiles[x].c!==slots[i].c).length;draw();
  if(!wrong){done=true;const t=tm.stop();PV.markDone(meta.id);msg('Поговорката е вярна!','ok');setTimeout(()=>PV.win(`„${rows.join(' ')}“ — за ${PV.fmt(t)}, проверки: ${checks}.`,load),300)}
  else msg(`Съдията: ${wrong} ${wrong===1?'буква не е на мястото си':'букви не са на местата си'}.${showBad?' Те светят.':' Кои — трябва да познаеш сам.'}`,'bad')}
 $('#sd').addEventListener('click',e=>{const b=e.target.closest('.tl');if(!b||solMode)return;const j=+b.dataset.j;
  if(sel>=0&&fill[sel]<0){put(sel,j);return}
  hold=hold===j?-1:j;draw();if(hold>=0)msg(`Носиш „${tiles[j].c}“. Докосни празно място на стената.`)});
 $('#wl').addEventListener('click',e=>{const b=e.target.closest('.c');if(!b||solMode||b.classList.contains('gap'))return;const i=+b.dataset.i;
  if(fixed[i]){msg('Тази буква е от подсказка и е вярна.');return}
  if(fill[i]>=0){const j=fill[i];fill[i]=-1;const W=$('#sd').clientWidth||340;tiles[j].x=6+Math.random()*(W-52);tiles[j].y=150+Math.random()*50;sel=-1;msg(`Свали „${tiles[j].c}“.`);draw();return}
  if(hold>=0){put(i,hold);return}
  sel=sel===i?-1:i;draw();if(sel>=0)msg('Сега докосни буква на пясъка.')});
 $('#cl').onclick=()=>{if(solMode)return;fill=fill.map((x,i)=>fixed[i]?x:-1);sel=-1;hold=-1;msg('Всички букви са свалени.');draw()};
 $('#nw').onclick=()=>{if(solMode)solClose();load()};
 $('#ps').value=String(pi);$('#ps').onchange=()=>{pi=+$('#ps').value;PV.store.set('prvP',pi);if(solMode)solClose();load()};
 $('#hd').checked=hard;$('#hd').onchange=()=>{hard=$('#hd').checked;PV.store.set('prvHard',hard);if(solMode)solClose();load()};
 $('#sbd').checked=showBad;$('#sbd').onchange=()=>{showBad=$('#sbd').checked;PV.store.set('prvBad',showBad);draw()};
 $('#hn').onclick=()=>{if(solMode||done)return;const i=slots.findIndex((s,i)=>!fixed[i]&&(fill[i]<0||tiles[fill[i]].c!==s.c));if(i<0)return;
  const used=new Set(fill.filter(x=>x>=0));let j=tiles.findIndex((t,j)=>t.c===slots[i].c&&!used.has(j));
  if(j<0){const k=fill.findIndex((x,k)=>x>=0&&!fixed[k]&&k!==i&&tiles[x].c===slots[i].c);j=fill[k];fill[k]=-1}
  fill[i]=j;fixed[i]=true;sel=-1;hold=-1;msg(`Подсказка: „${slots[i].c}“ е ${slots[i].ci+1}-ва буква на ред ${slots[i].ri+1}.`,'ok');draw();check()};
 function solShow(){$('#sbl').textContent=solK?`Ред ${solK} от ${rows.length}: ${rows[solK-1]}`:`Решение: ${rows.length} реда`;$('#sp').disabled=!solK;$('#sn').disabled=solK>=rows.length;draw()}
 function solOpen(){if(solMode)return;solMode=true;solK=0;$('#sb').classList.add('on');$('#mb').hidden=true;msg('Натискай „Следващ ред“.');solShow()}
 function solClose(){if(!solMode)return;solMode=false;$('#sb').classList.remove('on');$('#mb').hidden=false;msg('Върна се там, където беше.');draw()}
 $('#so').onclick=solOpen;$('#sx').onclick=solClose;$('#sn').onclick=()=>{if(solK<rows.length){solK++;solShow()}};$('#sp').onclick=()=>{if(solK>0){solK--;solShow()}};$('#sa').onclick=()=>{solK=rows.length;solShow()};
 load();
 view.__pv={get slots(){return slots},get tiles(){return tiles},get fill(){return fill},put};
}
window.PVREG('proverb',mount);
}
