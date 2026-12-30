{
const PV=window.PV;
const LV=[{d:3,lbl:'3 шайби'},{d:4,lbl:'4 шайби'}];
function fb(code,g){let a=0,b=0;const cr=[],gr=[];for(let i=0;i<code.length;i++){if(code[i]===g[i])a++;else{cr.push(code[i]);gr.push(g[i])}}for(const x of gr){const j=cr.indexOf(x);if(j>=0){b++;cr.splice(j,1)}}return[a,b]}
function allCodes(d){const out=[];const N=10**d;for(let n=0;n<N;n++){const s=String(n).padStart(d,'0').split('').map(Number);if(new Set(s).size===d)out.push(s)}return out}
function gen(d){const codes=allCodes(d);
 for(let t=0;t<300;t++){const secret=codes[Math.floor(Math.random()*codes.length)];let cand=codes.slice(),clues=[];
  for(let k=0;k<40&&cand.length>1&&clues.length<(d===3?6:7);k++){const g=codes[Math.floor(Math.random()*codes.length)];if(g.join('')===secret.join(''))continue;const f=fb(secret,g);
   const nc=cand.filter(c=>{const h=fb(c,g);return h[0]===f[0]&&h[1]===f[1]});if(nc.length<cand.length&&nc.length>=1&&!(f[0]===0&&f[1]===0&&clues.some(c=>c.f[0]===0&&c.f[1]===0))){cand=nc;clues.push({g,f})}}
  if(cand.length===1&&clues.length>=4)return{secret,clues}}
 return null}
const say=(f,d)=>{const[a,b]=f;if(!a&&!b)return'Нищо не е вярно.';const p=[];const w=n=>n===1?'една цифра е вярна':n===2?'две цифри са верни':n===3?'три цифри са верни':'четири цифри са верни';
 if(a)p.push(`${w(a)} и ${a===1?'е':'са'} на мястото си`);if(b)p.push(`${w(b)}, но ${b===1?'е':'са'} на грешно място`);const s=p.join('; ');return s[0].toUpperCase()+s.slice(1)+'.'};
function mount(view,meta){
 let lv=+PV.store.get('cbLv',0);if(!LV[lv])lv=0;
 view.innerHTML=`<style>.cb .clue{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;background:var(--panel);border:1px solid var(--line);margin:6px 0;font-size:15px}
 .cb .clue .g{display:flex;gap:4px}.cb .clue .g b{width:28px;height:32px;display:grid;place-items:center;border-radius:6px;background:#2a3138;color:#f0f4f7;font:700 19px 'Russo One',system-ui}
 .cb .clue.on{border-color:#ffd24a}.cb .clue .g b.hl{background:#ffd24a;color:#1b1712}
 .cb svg.sc{width:100%;max-width:420px;display:block;margin:0 auto;user-select:none;-webkit-user-select:none;touch-action:manipulation}
 .cb .seg .btn[aria-pressed=true]{border-color:var(--acc);background:#3a2814}</style>
 <div class="pv cb"><h1>${PV.esc(meta.t)}</h1><p class="goal">Метална кутия с шайби за код. Всяка цифра в кода е различна. Под нея има бележки с опити и какво е вярно в тях. Намери кода и отвори кутията.</p>
 <div class="bar seg" id="lvb">${LV.map((l,i)=>`<button class="btn sm" data-l="${i}" aria-pressed="false">${l.lbl}</button>`).join('')}</div>
 <div class="stat">Опити да отвориш <b id="at">0</b><span>Време <b id="tm">0:00</b></span></div>
 <div id="box"></div><div class="msg" id="msg" aria-live="polite"></div>
 <div id="cl"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следваща цифра ›</button><button class="btn sm" id="sa">Целият код</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn pri" id="op">🔓 Отвори</button><button class="btn" id="nw">↺ Нова кутия</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul><li>Върти шайбите: докосни горната половина на шайба за +1, долната за −1.</li>
 <li>Всяка бележка е опит с отговор. „На мястото си“ значи вярна цифра на вярната позиция. „На грешно място“ значи, че цифрата е в кода, но другаде.</li>
 <li>„Отвори“ пробва кода. Има само един код, който отговаря на всички бележки.</li>
 <li>„Подсказка“ открива една цифра от кода. „Решение“ го показва цифра по цифра и светва бележките, които я доказват.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg');const msg=(t,c)=>{msgEl.innerHTML=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 let G,dial,att,open,solMode=false,solK=0,fixed;
 function load(){const d=LV[lv].d;G=gen(d);dial=Array(d).fill(0);fixed=Array(d).fill(false);att=0;open=false;tm.reset();view.querySelectorAll('#lvb .btn').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.l===lv));draw();drawClues();msg('Прочети бележките и нагласи шайбите.')}
 function drawClues(hlPos=-1,hlDig=-1){$('#cl').innerHTML=G.clues.map(c=>{const on=hlDig>=0&&c.g.includes(hlDig);return`<div class="clue${on?' on':''}"><span class="g">${c.g.map((x,i)=>`<b class="${on&&x===hlDig?'hl':''}">${x}</b>`).join('')}</span><span>${say(c.f,c.g.length)}</span></div>`}).join('')}
 function draw(){const d=dial.length,W=100,dw=Math.min(22,80/d),x0=50-d*dw/2;
  let s=`<svg class="sc" viewBox="0 0 100 62" role="img" aria-label="Кутия с ${d} шайби"><rect x="4" y="${open?2:8}" width="92" height="${open?10:12}" rx="2" fill="#7f8a92" stroke="#4a5258" stroke-width=".6" transform="${open?'rotate(-8 4 12)':''}"/>
   <rect x="4" y="18" width="92" height="40" rx="2" fill="#9aa4ab" stroke="#4a5258" stroke-width=".6"/><rect x="8" y="22" width="84" height="32" rx="1.5" fill="#b8c0c6"/>
   ${open?'<rect x="10" y="14" width="80" height="6" fill="#2a2a2a"/><text x="50" y="18.6" text-anchor="middle" font-family="Rubik" font-size="3.6" fill="#ffd24a">★ ОТВОРЕНО ★</text>':''}`;
  dial.forEach((v,i)=>{const cx=x0+i*dw+dw/2,cy=38,r=dw*.42,shown=solMode?(i<solK?G.secret[i]:'?'):v;
   s+=`<g class="dl" data-i="${i}" style="cursor:pointer"><circle cx="${cx}" cy="${cy}" r="${r+1.2}" fill="#5d666c"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#dfe4e7" stroke="#4a5258" stroke-width=".5"/>
    ${[...Array(10)].map((_,k)=>{const a=(k-(typeof shown==='number'?shown:0))*36*Math.PI/180-Math.PI/2;return`<text x="${(cx+Math.cos(a)*r*.72).toFixed(2)}" y="${(cy+Math.sin(a)*r*.72+1.1).toFixed(2)}" text-anchor="middle" font-family="Rubik" font-size="${(r*.24).toFixed(2)}" fill="#7a8288">${k}</text>`}).join('')}
    <circle cx="${cx}" cy="${cy}" r="${r*.42}" fill="${fixed[i]&&!solMode?'#bdf0cf':'#fff'}" stroke="#4a5258" stroke-width=".4"/><text x="${cx}" y="${cy+r*.18}" text-anchor="middle" font-family="Russo One,Rubik" font-size="${(r*.5).toFixed(2)}" fill="#14140f">${shown}</text>
    <path d="M${cx} ${cy-r-1.2}l-1.4 -2h2.8z" fill="#d8262e"/>
    <rect class="up" data-i="${i}" x="${cx-r-1}" y="${cy-r-1}" width="${2*r+2}" height="${r+1}" fill="transparent"/><rect class="dn" data-i="${i}" x="${cx-r-1}" y="${cy}" width="${2*r+2}" height="${r+1}" fill="transparent"/></g>`});
  s+=`<text x="50" y="58.6" text-anchor="middle" font-family="Rubik" font-size="2.8" fill="#4a5258">▲ +1 горе · −1 долу ▼</text></svg>`;$('#box').innerHTML=s;$('#at').textContent=att}
 $('#box').addEventListener('click',e=>{if(solMode||open)return;const u=e.target.closest('.up,.dn');if(!u)return;const i=+u.dataset.i;if(fixed[i]){msg('Тази шайба е от подсказка — тя е вярна.');return}dial[i]=(dial[i]+(u.classList.contains('up')?1:9))%10;draw()});
 $('#op').onclick=()=>{if(solMode||open)return;att++;const f=fb(G.secret,dial);
  if(f[0]===dial.length){open=true;const t=tm.stop();draw();PV.markDone(meta.id);msg(`Щрак! Кутията се отвори с ${G.secret.join('')}.`,'ok');setTimeout(()=>PV.win(`Код ${G.secret.join('')} · ${att} ${att===1?'опит':'опита'} · ${PV.fmt(t)}`,load),600);return}
  const bad=G.clues.find(c=>{const h=fb(dial,c.g);return h[0]!==c.f[0]||h[1]!==c.f[1]});draw();
  msg(new Set(dial).size<dial.length?'Не се отваря. Помни: всички цифри в кода са различни.':`Не се отваря. ${bad?`Кодът ${dial.join('')} не пасва на бележката ${bad.g.join('')}.`:''}`,'bad')};
 $('#nw').onclick=()=>{if(solMode)solClose();load()};
 $('#hn').onclick=()=>{if(solMode||open)return;const i=fixed.findIndex((f,i)=>!f&&dial[i]!==G.secret[i]);const j=i>=0?i:fixed.findIndex(f=>!f);if(j<0)return;dial[j]=G.secret[j];fixed[j]=true;draw();drawClues(j,G.secret[j]);msg(`Подсказка: шайба ${j+1} е <b>${G.secret[j]}</b>. Светнаха бележките с тази цифра.`,'ok')};
 function solShow(){draw();if(solK){const i=solK-1,v=G.secret[i];drawClues(i,v);const yes=G.clues.filter(c=>c.g[i]===v&&c.f[0]>0).length,el=G.clues.filter(c=>c.g.includes(v)&&c.g[i]!==v).length;$('#sbl').textContent=`Шайба ${solK}: ${v}`;
   msg(`Цифра ${v} на място ${solK}. ${yes?`В ${yes} ${yes===1?'бележка':'бележки'} тя стои точно тук и там има вярна цифра на място.`:''} ${el?`В ${el} ${el===1?'бележка':'бележки'} я има на друго място — затова „грешно място“.`:''} Само кодът ${G.secret.join('')} пасва на всички бележки.`,'ok')}
  else{drawClues();$('#sbl').textContent=`Решение: ${G.secret.length} цифри`;msg('')}}
 function solOpen(){if(solMode)return;solMode=true;solK=0;$('#sb').classList.add('on');$('#mb').hidden=true;solShow()}
 function solClose(){if(!solMode)return;solMode=false;$('#sb').classList.remove('on');$('#mb').hidden=false;drawClues();draw();msg('')}
 $('#so').onclick=solOpen;$('#sx').onclick=solClose;$('#sn').onclick=()=>{if(solK<G.secret.length){solK++;solShow()}};$('#sp').onclick=()=>{if(solK>0){solK--;solShow()}};$('#sa').onclick=()=>{solK=G.secret.length;solShow()};
 view.querySelectorAll('#lvb .btn').forEach(b=>b.onclick=()=>{lv=+b.dataset.l;PV.store.set('cbLv',lv);if(solMode)solClose();load()});
 load();view.__cb={get G(){return G},set(v){dial=v.slice();draw()},open:()=>$('#op').click()};
}
window.PVREG('codebox',mount);
}
