{
const PV=window.PV;
const PHR=[
 {t:'ВСИЧКО, КОЕТО НЕ МЕ УБИВА, МЕ ПРАВИ ПО-СИЛЕН',n:'Финалът (сезон 5)'},
 {t:'КЪДЕТО ИМА ВОЛЯ, ИМА И НАЧИН',n:'Волята'},
 {t:'СЪЕДИНЕНИЕТО ПРАВИ СИЛАТА',n:'Силата'},
 {t:'ТЪРПЕНИЕТО Е ГОРЧИВО, НО ПЛОДОВЕТЕ МУ СА СЛАДКИ',n:'Търпението'},
 {t:'КОЙТО МНОГО ИСКА, МАЛКО ВЗИМА',n:'Алчността'},
 {t:'ПО-ДОБРЕ КЪСНО, ОТКОЛКОТО НИКОГА',n:'Късно'},
 {t:'УТРОТО Е ПО-МЪДРО ОТ ВЕЧЕРТА',n:'Утрото'},
 {t:'КАПКА ПО КАПКА ВИР СТАВА',n:'Капката'}
];
const isL=c=>/[А-ЯЁЪЬЮЯ]/.test(c);
function mount(view,meta){
 let pi=PV.store.get('anaP',0);if(pi>=PHR.length)pi=0;
 view.innerHTML=`<style>
 .ana .ph{display:flex;flex-wrap:wrap;gap:12px 14px;margin:6px 0 14px;padding:14px 10px;border-radius:14px;background:#0f3769;border:6px solid #1d5096}
 .ana .w{display:inline-flex;gap:4px;align-items:flex-end}
 .ana .sl,.ana .tile{width:clamp(25px,8vw,36px);height:clamp(32px,10vw,44px);border-radius:6px;font:700 clamp(17px,5.4vw,23px)/1 'Russo One',system-ui,sans-serif;display:inline-grid;place-items:center;padding:0;cursor:pointer}
 .ana .sl{border:2px dashed #6fa6dc;background:rgba(255,255,255,.06);color:#1b2a3d}
 .ana .sl.f,.ana .tile{border:2px solid #f6faff;background:linear-gradient(170deg,#a9d3f0,#86bde4);color:#0c2440;box-shadow:0 2px 0 #0a2a52}
 .ana .sl.sel{outline:3px solid #ffd24a;outline-offset:1px}
 .ana .sl.fix{border-color:#5cc28a;background:linear-gradient(170deg,#bdebcf,#8fd6ad)}
 .ana .sl.bad{border-color:#ff5a4e;background:linear-gradient(170deg,#f7c0bb,#e99a92)}
 .ana .pu{font:700 22px 'Russo One',system-ui;color:#f6faff;margin-left:-2px}
 .ana .tiles{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;padding:12px;border-radius:14px;background:var(--panel);border:1px solid var(--line);min-height:56px}
 .ana .tile.used{visibility:hidden}
 </style>
 <div class="pv ana"><h1>${PV.esc(meta.t)}</h1><p class="goal">Подреди плочките с букви така, че да се получи фразата. Виждаш колко букви има всяка дума. Запетаите и тиретата са на местата си.</p>
 <div class="bar"><select class="btn" id="ps" aria-label="Фраза">${PHR.map((p,i)=>`<option value="${i}">${i+1}. ${PV.esc(p.n)}</option>`).join('')}</select></div>
 <div class="stat">Поставени <b id="cnt">0</b> от <b id="tot">0</b><span>Време <b id="tm">0:00</b></span></div>
 <div class="ph" id="ph"></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="tiles" id="tl"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следваща дума ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="cl">Изчисти</button><button class="btn" id="nw">↺ Разбъркай</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Докосни плочка отдолу — тя отива в избраното празно място (жълтата рамка) или в първото свободно.</li>
 <li>Докосни празно място, за да го избереш. Докосни поставена буква, за да я върнеш долу.</li>
 <li>Когато всички места са пълни, грешните букви светват в червено.</li>
 <li>„Подсказка“ слага една буква на мястото ѝ (зелена — тя не мърда). „Решение“ показва фразата дума по дума, после се връщаш там, където беше.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.textContent=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 let phrase,slots,tiles,fill,fixed,sel,finished,solMode=false,snap=null,solK=0,words;
 function load(){
  phrase=PHR[pi].t;slots=[];words=[];let cur=[];
  [...phrase].forEach((c,i)=>{if(isL(c)){cur.push(slots.length);slots.push(c)}else if(c===' '){if(cur.length)words.push(cur);cur=[]}});if(cur.length)words.push(cur);
  tiles=PV.shuffle(slots.map((c,i)=>({c,i})));
  // avoid accidental long correct runs
  fill=slots.map(()=>-1);fixed=slots.map(()=>false);sel=-1;finished=false;tm.reset();
  $('#tot').textContent=slots.length;msg('Докосни плочка, за да я сложиш.');draw()}
 function draw(){
  let h='',k=0,word='';
  const chars=[...phrase];
  const parts=[];let w=[];
  chars.forEach(c=>{if(c===' '){parts.push(w);w=[]}else w.push(c)});parts.push(w);
  for(const part of parts){h+='<span class="w">';for(const c of part){if(isL(c)){const i=k++;const t=solMode?(words.slice(0,solK).flat().includes(i)?slots[i]:(fill[i]>=0?tiles[fill[i]].c:'')):(fill[i]>=0?tiles[fill[i]].c:'');
     const full=fill.every(x=>x>=0),bad=!solMode&&full&&fill[i]>=0&&tiles[fill[i]].c!==slots[i];
     h+=`<button class="sl${t?' f':''}${i===sel&&!solMode?' sel':''}${fixed[i]?' fix':''}${bad?' bad':''}" data-i="${i}" aria-label="Място ${i+1}${t?': '+t:''}">${t}</button>`}
    else h+=`<span class="pu">${PV.esc(c)}</span>`}
   h+='</span>'}
  $('#ph').innerHTML=h;
  const used=new Set(fill.filter(x=>x>=0));
  $('#tl').innerHTML=tiles.map((t,j)=>`<button class="tile${used.has(j)?' used':''}" data-j="${j}" aria-label="Буква ${t.c}"${used.has(j)?' tabindex="-1"':''}>${t.c}</button>`).join('');
  $('#cnt').textContent=used.size}
 function check(){if(solMode||finished)return;if(!fill.every(x=>x>=0))return;
  const wrong=fill.filter((x,i)=>tiles[x].c!==slots[i]).length;
  if(!wrong){finished=true;const t=tm.stop();PV.markDone(meta.id);msg('Готово!','ok');setTimeout(()=>PV.win(`„${phrase}“ — за ${PV.fmt(t)}.`,()=>{load()}),300)}
  else msg(`Има ${wrong} ${wrong===1?'грешна буква':'грешни букви'}. Те светят в червено.`,'bad')}
 $('#tl').addEventListener('click',e=>{const b=e.target.closest('.tile');if(!b||solMode)return;const j=+b.dataset.j;
  let i=sel>=0&&fill[sel]<0?sel:fill.indexOf(-1);if(i<0)return;fill[i]=j;
  sel=-1;const nx=fill.indexOf(-1);msg('');draw();check()});
 $('#ph').addEventListener('click',e=>{const b=e.target.closest('.sl');if(!b||solMode)return;const i=+b.dataset.i;
  if(fixed[i]){msg('Тази буква е от подсказка и е на мястото си.');return}
  if(fill[i]>=0){fill[i]=-1;sel=i;msg('');draw();return}
  sel=sel===i?-1:i;draw()});
 $('#cl').onclick=()=>{if(solMode)return;fill=fill.map((x,i)=>fixed[i]?x:-1);sel=-1;msg('Изчистено.');draw()};
 $('#nw').onclick=()=>{if(solMode)solClose();load()};
 $('#ps').value=String(pi);$('#ps').onchange=()=>{pi=+$('#ps').value;PV.store.set('anaP',pi);if(solMode)solClose();load()};
 $('#hn').onclick=()=>{if(solMode||finished)return;const i=slots.findIndex((c,i)=>!fixed[i]&&(fill[i]<0||tiles[fill[i]].c!==c));if(i<0)return;
  // find a tile with the right letter, prefer an unused one
  const used=new Set(fill.filter(x=>x>=0));let j=tiles.findIndex((t,j)=>t.c===slots[i]&&!used.has(j));
  if(j<0){const k=fill.findIndex((x,k)=>x>=0&&!fixed[k]&&k!==i&&tiles[x].c===slots[i]);j=fill[k];fill[k]=-1}
  if(fill[i]>=0)fill[i]=-1;fill[i]=j;fixed[i]=true;sel=-1;msg(`Подсказка: буква „${slots[i]}“ е на мястото си.`,'ok');draw();check()};
 function solShow(){$('#sbl').textContent=solK?`Дума ${solK} от ${words.length}`:`Решение: ${words.length} думи`;$('#sp').disabled=!solK;$('#sn').disabled=solK>=words.length;draw()}
 function solOpen(){if(solMode)return;snap={fill:fill.slice(),fixed:fixed.slice()};solMode=true;solK=0;$('#sb').classList.add('on');$('#mb').hidden=true;msg('Натискай „Следваща дума“.');solShow()}
 function solClose(){if(!solMode)return;solMode=false;fill=snap.fill;fixed=snap.fixed;$('#sb').classList.remove('on');$('#mb').hidden=false;msg('Върна се там, където беше.');draw()}
 $('#so').onclick=solOpen;$('#sx').onclick=solClose;$('#sn').onclick=()=>{if(solK<words.length){solK++;solShow()}};$('#sp').onclick=()=>{if(solK>0){solK--;solShow()}};$('#sa').onclick=()=>{solK=words.length;solShow()};
 load();
}
window.PVREG('anagram',mount);
}
