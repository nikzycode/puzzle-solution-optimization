{
const PV=window.PV;
const ROWS=[{c:'#25a3dd',d:'#15739f',n:'синьо',f:'синя',r:'синия'},{c:'#f5d63b',d:'#b99a12',n:'жълто',f:'жълта',r:'жълтия'},{c:'#d9252f',d:'#8e141a',n:'червено',f:'червена',r:'червения'},{c:'#45b74a',d:'#24792a',n:'зелено',f:'зелена',r:'зеления'},{c:'#e2399b',d:'#97185f',n:'розово',f:'розова',r:'розовия'}];
const K='#1b1712';
const SYM={
 fish:['Риба',`<path d="M-3.6 0C-2 -2.6 1.6 -2.6 2.6 0C1.6 2.6 -2 2.6 -3.6 0Z" fill="${K}"/><path d="M2.2 0L4 -2V2Z" fill="${K}"/><circle cx="-2.2" cy="-.5" r=".45" fill="#fff"/><path d="M-.6 -1.7C0 -.6 0 .6 -.6 1.7" stroke="#fff" stroke-width=".35" fill="none"/>`],
 anchor:['Котва',`<g fill="none" stroke="${K}" stroke-width=".8" stroke-linecap="round"><circle cy="-3" r=".9"/><path d="M0 -2.1V3.6M-2 -1.2H2M-3.2 1.2C-2.8 3.2 -1 3.8 0 3.8S2.8 3.2 3.2 1.2"/></g><path d="M-3.8 1.6L-3.2 .6L-2.5 1.5ZM3.8 1.6L3.2 .6L2.5 1.5Z" fill="${K}"/>`],
 palm:['Палма',`<path d="M.2 4C.8 1.6 .6 -1 0 -2.4" stroke="${K}" stroke-width=".9" fill="none"/><path d="M0 -2.4C-1.2 -3.8 -3.2 -3.4 -3.8 -2C-2.6 -2.6 -1.2 -2.6 0 -2.4ZM0 -2.4C1.4 -3.9 3.4 -3.3 3.9 -1.8C2.6 -2.5 1.2 -2.6 0 -2.4ZM0 -2.4C-.8 -1.4 -2.4 -.4 -3.4 .2C-2.4 -1.2 -1.2 -2 0 -2.4ZM0 -2.4C1 -1.4 2.4 -.4 3.2 .4C2.4 -1 1.2 -2 0 -2.4Z" fill="${K}"/><path d="M-1.6 4H2.2" stroke="${K}" stroke-width=".6"/>`],
 shell:['Мида',`<path d="M0 3.4L-3.6 -.6C-3.4 -2.8 -1.8 -3.8 0 -3.8S3.4 -2.8 3.6 -.6Z" fill="${K}"/><g stroke="#fff" stroke-width=".3"><path d="M0 3.2V-3.6M0 3.2L-1.8 -3.4M0 3.2L1.8 -3.4M0 3.2L-3 -1.8M0 3.2L3 -1.8"/></g><path d="M-1 3.4H1L.6 4.2H-.6Z" fill="${K}"/>`],
 star:['Морска звезда',`<path d="M0 -3.9L1 -1.2L3.8 -1.2L1.6 .6L2.5 3.4L0 1.8L-2.5 3.4L-1.6 .6L-3.8 -1.2L-1 -1.2Z" fill="${K}" stroke="${K}" stroke-width=".5" stroke-linejoin="round"/><g fill="#fff"><circle cy="-1.6" r=".3"/><circle cx="-.9" cy=".3" r=".3"/><circle cx=".9" cy=".3" r=".3"/></g>`],
 sun:['Слънце',`<circle r="1.9" fill="${K}"/><g stroke="${K}" stroke-width=".7" stroke-linecap="round">${[...Array(8)].map((_,i)=>{const a=i*Math.PI/4;return`<path d="M${(2.7*Math.cos(a)).toFixed(2)} ${(2.7*Math.sin(a)).toFixed(2)}L${(3.8*Math.cos(a)).toFixed(2)} ${(3.8*Math.sin(a)).toFixed(2)}"/>`}).join('')}</g>`],
 boat:['Лодка',`<path d="M-3.8 1.4H3.8L2.6 3.4H-2.6Z" fill="${K}"/><path d="M-.2 1V-3.8L3 .9ZM-.6 -2.6L-3 .9H-.6Z" fill="${K}"/>`],
 crab:['Рак',`<ellipse cy=".8" rx="2.4" ry="1.6" fill="${K}"/><g stroke="${K}" stroke-width=".55" fill="none" stroke-linecap="round"><path d="M-2 1.6L-3.6 2.8M-2.2 .6L-3.9 1.2M2 1.6L3.6 2.8M2.2 .6L3.9 1.2M-1.4 -.6L-2.6 -2.2M1.4 -.6L2.6 -2.2"/></g><path d="M-2.6 -2.2C-3.8 -2.4 -3.8 -3.8 -2.6 -3.8C-2.6 -3.2 -2.2 -2.8 -1.8 -2.8C-2 -2.4 -2.3 -2.2 -2.6 -2.2ZM2.6 -2.2C3.8 -2.4 3.8 -3.8 2.6 -3.8C2.6 -3.2 2.2 -2.8 1.8 -2.8C2 -2.4 2.3 -2.2 2.6 -2.2Z" fill="${K}"/><g fill="#fff"><circle cx="-.7" cy=".3" r=".3"/><circle cx=".7" cy=".3" r=".3"/></g>`],
 light:['Фар',`<path d="M-1.6 3.8L-1 -1.6H1L1.6 3.8Z" fill="${K}"/><path d="M-1.3 -1.6V-2.8H1.3V-1.6ZM-.9 -2.8L0 -3.9L.9 -2.8Z" fill="${K}"/><g stroke="#fff" stroke-width=".45"><path d="M-1.3 .2H1.3M-1.5 2H1.5"/></g><path d="M1.6 -2.3L3.8 -3.2M1.6 -2.1L3.8 -1.2" stroke="${K}" stroke-width=".4"/>`],
 gull:['Чайка',`<path d="M-3.9 -.4C-2.8 -1.8 -1.2 -1.6 0 .2C1.2 -1.6 2.8 -1.8 3.9 -.4C2.6 -.9 1.2 -.4 0 1.4C-1.2 -.4 -2.6 -.9 -3.9 -.4Z" fill="${K}"/><path d="M-3 2.8H3" stroke="${K}" stroke-width=".4" stroke-dasharray=".9 .5"/>`],
 wave:['Вълна',`<path d="M-3.9 1.6C-3 -.6 -1.6 -2.8 .6 -2.8C2.6 -2.8 3.6 -1.4 3.2 -.2C2.8 -1.2 1.6 -1.6 .8 -1C0 -.4 .6 1 1.8 1C2.8 1 3.6 .8 3.9 .2V2.4H-3.9Z" fill="${K}"/>`],
 key:['Ключ',`<circle cx="-2.2" cy="0" r="1.6" fill="none" stroke="${K}" stroke-width=".8"/><path d="M-.6 0H3.8M2.2 0V1.6M3.4 0V1.3" stroke="${K}" stroke-width=".8" fill="none"/>`]
};
const SK=Object.keys(SYM);
const LV={e:{n:5,mem:7,lbl:'Лесно · 5 плочки'},m:{n:8,mem:11,lbl:'Средно · 8 плочки'},h:{n:12,mem:16,lbl:'Трудно · 12 плочки'}};
const BX=7,BY=5,CW=14.33,CH=11.6,COLS=6,HDR=9;
const cellXY=(r,c)=>[BX+c*CW,BY+HDR+r*CH];
function tileSvg(sym,row,w){const R=ROWS[row];return `<svg viewBox="-5 -5 10 10" width="${w}" height="${w}" aria-hidden="true"><rect x="-4.8" y="-4.8" width="9.6" height="9.6" rx=".8" fill="${R.c}" stroke="${R.d}" stroke-width=".4"/><rect x="-4.1" y="-4.1" width="8.2" height="8.2" rx=".5" fill="#fff" opacity=".22"/>${SYM[sym][1]}</svg>`}
function mount(view,meta){
 view.innerHTML=`<style>
 .crd svg#cv{width:100%;display:block;border-radius:16px;touch-action:none;user-select:none;-webkit-user-select:none}
 .crd .tray{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:10px;border-radius:14px;background:var(--panel);border:1px solid var(--line);min-height:70px;touch-action:none}
 .crd .tl{width:56px;height:56px;border-radius:8px;border:2px solid transparent;padding:0;background:none;cursor:grab;touch-action:none}
 .crd .tl.sel{border-color:#ffd24a;box-shadow:0 0 0 3px rgba(255,210,74,.35)}
 .crd .tl svg{display:block;width:100%;height:100%;filter:drop-shadow(0 2px 1px rgba(0,0,0,.5))}
 .crd .ghost{position:fixed;z-index:40;width:62px;height:62px;pointer-events:none;transform:translate(-50%,-60%) rotate(-4deg);filter:drop-shadow(0 6px 6px rgba(0,0,0,.5))}
 .crd .seg .btn[aria-pressed=true]{border-color:var(--acc);background:#3a2814}
 .crd .cv{transition:opacity .25s}
 </style>
 <div class="pv crd"><h1>${PV.esc(meta.t)}</h1><p class="goal">Табло с <b>колони 1–6</b> и <b>5 цветни реда</b>. Първо виждаш образеца с плочки. Запомни ги, после закачи всяка плочка на мястото ѝ. Редът е цветът на плочката, колоната трябва да я помниш.</p>
 <div class="bar seg" id="lvb">${Object.entries(LV).map(([k,v])=>`<button class="btn sm" data-l="${k}" aria-pressed="false">${v.lbl}</button>`).join('')}</div>
 <div class="stat">Закачени <b id="cnt">0</b> от <b id="tot">0</b><span>Време <b id="tm">0:00</b></span><span>Погледи <b id="lk">0</b></span><span>Рекорд <b id="best">—</b></span></div>
 <div id="box"></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="tray" id="tray" aria-label="Плочки за закачане"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следваща ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn pri" id="go">Готов съм</button><button class="btn" id="lookB">Погледни пак (+10 с)</button><button class="btn" id="nw">↺ Ново табло</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Отначало таблото-образец се показва за няколко секунди. Запомни колоната (числото) на всяка плочка. Ако си готов по-рано, натисни „Готов съм“.</li>
 <li>После образецът се скрива. Плъзни плочка от торбата до клетка, или я докосни и после докосни клетката. Плочката увисва на куката и се люлее.</li>
 <li>Докосни закачена плочка, за да я свалиш обратно в торбата.</li>
 <li>Когато всички са закачени, съдията проверява. Грешните падат на пясъка и се връщат в торбата.</li>
 <li>„Погледни пак“ е като да изтичаш до образеца: виждаш го 3 секунди, но губиш 10 секунди.</li>
 <li>„Подсказка“ закача една плочка правилно (+10 с). „Решение“ показва мястото на всяка плочка поред.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.innerHTML=t||'';msgEl.className='msg'+(c?' '+c:'')};
 let lv=PV.store.get('cdLv','e');if(!LV[lv])lv='e';
 let tiles,phase,sel=-1,t0=0,pen=0,tStop=0,looks=0,memT=0,lookT=0,tmId=0,raf=0,solOn=false,solK=0,snap=null,falls=[];
 // tiles: {sym,row,col(target),at:null|col, th,w (swing)}
 function gen(){const n=LV[lv].n,cells=[];
  for(let r=0;r<5;r++)for(let c=0;c<6;c++)cells.push([r,c]);
  PV.shuffle(cells);const pick=[];const perRow=[0,0,0,0,0];
  for(const rc of cells){if(pick.length>=n)break;if(perRow[rc[0]]>=Math.ceil(n/5)+ (n>5?1:0))continue;if(n===5&&perRow[rc[0]])continue;pick.push(rc);perRow[rc[0]]++}
  const syms=PV.shuffle(SK.slice());
  tiles=pick.map(([r,c],i)=>({sym:syms[i%syms.length],row:r,col:c,at:null,th:0,w:0}))}
 function build(){
  let s=`<svg viewBox="0 0 100 98" id="cv" role="img" aria-label="Табло с координати">
  <defs><linearGradient id="csk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe2f6"/><stop offset="1" stop-color="#eaf6fc"/></linearGradient>
  <linearGradient id="csd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6d8ba"/><stop offset="1" stop-color="#d3bf97"/></linearGradient></defs>
  <rect width="100" height="98" fill="url(#csk)"/><path d="M0 70Q20 66 40 69T80 67T100 69V80H0Z" fill="#c9b27a"/><path d="M0 72h100" stroke="#b39a62" stroke-width="3" opacity=".5"/>
  <rect y="78" width="100" height="20" fill="url(#csd)"/><ellipse cx="50" cy="90" rx="46" ry="2.4" fill="#8d7652" opacity=".35"/>
  <rect x="${BX-2.6}" y="${BY-2}" width="${COLS*CW+5.2}" height="${HDR+5*CH+4}" rx="1" fill="#3fbf4a" stroke="#227a2a" stroke-width=".4"/>
  <rect x="${BX-2.6}" y="${BY+HDR+5*CH+2}" width="${COLS*CW+5.2}" height="2.4" fill="#2f9a39"/>
  <rect x="${BX+2}" y="${BY+HDR+5*CH+4}" width="2.4" height="${88-(BY+HDR+5*CH+4)}" fill="#2f9a39"/><rect x="${BX+COLS*CW-4.4}" y="${BY+HDR+5*CH+4}" width="2.4" height="${88-(BY+HDR+5*CH+4)}" fill="#2f9a39"/>`;
  for(let c=0;c<COLS;c++){const x=BX+c*CW;s+=`<rect x="${x+.5}" y="${BY}" width="${CW-1}" height="${HDR-1}" rx=".4" fill="#4fd05a" stroke="#7fd0ef" stroke-width=".5"/><text x="${x+CW/2}" y="${BY+HDR-2.2}" text-anchor="middle" font-family="Russo One,Rubik,sans-serif" font-size="6.6" fill="${K}">${c+1}</text>`}
  for(let r=0;r<5;r++)for(let c=0;c<COLS;c++){const[x,y]=cellXY(r,c),R=ROWS[r];
   s+=`<g class="cell" data-r="${r}" data-c="${c}"><rect x="${x+.5}" y="${y+.3}" width="${CW-1}" height="${CH-.6}" rx=".4" fill="${R.c}" stroke="#7fd0ef" stroke-width=".55"/><rect x="${x+1.3}" y="${y+1}" width="${CW-2.6}" height="${CH-2}" fill="#fff" opacity=".1"/><circle cx="${x+CW/2}" cy="${y+1.5}" r=".55" fill="#555" stroke="#222" stroke-width=".2"/></g>`}
  s+=`<g id="hl"></g><g id="hung"></g><g id="cover"></g><g id="fx"></g></svg>`;
  $('#box').innerHTML=s;
  const sv=$('#cv');
  sv.addEventListener('pointerdown',e=>{if(solOn||phase!=='play')return;const q=svgPt(e.clientX,e.clientY);
   // tap a hung tile -> take it off
   const ti=tiles.findIndex(t=>t.at!=null&&Math.abs(q.x-(cellXY(t.row,t.at)[0]+CW/2))<5&&q.y>cellXY(t.row,t.at)[1]+1&&q.y<cellXY(t.row,t.at)[1]+CH);
   const rc=cellAt(q);
   if(sel>=0&&rc){e.preventDefault();place(sel,rc[0],rc[1],0);return}
   if(ti>=0){e.preventDefault();unhang(ti)}});
 }
 function svgPt(cx,cy){const sv=$('#cv'),pt=sv.createSVGPoint();pt.x=cx;pt.y=cy;return pt.matrixTransform(sv.getScreenCTM().inverse())}
 function cellAt(q){const c=Math.floor((q.x-BX)/CW),r=Math.floor((q.y-BY-HDR)/CH);return(c>=0&&c<COLS&&r>=0&&r<5)?[r,c]:null}
 function drawHung(){
  $('#hung').innerHTML=tiles.map((t,i)=>{if(t.at==null)return'';const[x,y]=cellXY(t.row,t.at),hx=x+CW/2,hy=y+1.5;
   return `<g transform="rotate(${(t.th*57.3).toFixed(2)} ${hx} ${hy})"><path d="M${hx-1.6} ${hy+2.3}L${hx} ${hy}L${hx+1.6} ${hy+2.3}" stroke="#333" stroke-width=".25" fill="none"/><g transform="translate(${hx-4.9} ${hy+2})">${tileSvg(t.sym,t.row,9.8).replace('<svg ','<svg x="0" y="0" ')}</g></g>`}).join('')}
 function drawCover(show){const cv=$('#cover');if(show){cv.innerHTML='';return}
  let s='';for(let r=0;r<5;r++)for(let c=0;c<COLS;c++){}
  cv.innerHTML=s}
 function drawSample(on){$('#hl').innerHTML=on?tiles.map(t=>{const[x,y]=cellXY(t.row,t.col);return `<g opacity=".97"><g transform="translate(${x+CW/2-4.9} ${y+.9})">${tileSvg(t.sym,t.row,9.8).replace('<svg ','<svg x="0" y="0" ')}</g></g>`}).join('')+`<rect x="${BX-2.6}" y="${BY-2}" width="${COLS*CW+5.2}" height="${HDR+5*CH+4}" rx="1" fill="none" stroke="#ffd24a" stroke-width="1" stroke-dasharray="2 1.2"/><text x="50" y="${BY+HDR+5*CH+9.5}" text-anchor="middle" font-family="Russo One,Rubik" font-size="4" fill="#5a3a10">ОБРАЗЕЦ</text>`:''}
 function drawTray(){const tr=$('#tray');
  tr.innerHTML=tiles.map((t,i)=>t.at==null&&!t.falling?`<button class="tl${i===sel?' sel':''}" data-i="${i}" aria-label="${SYM[t.sym][0]}, ${ROWS[t.row].n}">${tileSvg(t.sym,t.row,52)}</button>`:'').join('')||'<span style="color:var(--mut);font-size:14px;align-self:center">Торбата е празна.</span>';
  tr.querySelectorAll('.tl').forEach(b=>b.addEventListener('pointerdown',e=>dragStart(e,+b.dataset.i)))}
 function stat(){const n=tiles.filter(t=>t.at!=null).length;$('#cnt').textContent=n;$('#tot').textContent=tiles.length;$('#lk').textContent=looks;const b=PV.store.get('cdBest',{})[lv];$('#best').textContent=b?PV.fmt(b):'—'}
 function now(){return((tStop||Date.now())-t0)+pen*1000}
 function tick(){if(!msgEl.isConnected){clearInterval(tmId);return}
  if(phase==='mem'){const left=Math.max(0,Math.ceil((memT-Date.now())/1000));$('#tm').textContent='0:00';$('#go').textContent=`Готов съм (${left})`;if(left<=0)beginPlay();return}
  if(phase==='look'&&Date.now()>lookT){phase='play';drawSample(false);msg('Образецът е скрит. Продължи.')}
  $('#tm').textContent=t0?PV.fmt(now()):'0:00'}
 function newGame(){clearTimers();gen();sel=-1;t0=0;pen=0;tStop=0;looks=0;solOn=false;$('#sb').classList.remove('on');$('#mb').hidden=false;falls=[];$('#tray').style.display='';
  build();drawHung();phase='mem';memT=Date.now()+LV[lv].mem*1000;drawSample(true);drawTray();$('#tray').style.opacity=.35;stat();
  $('#go').hidden=false;$('#lookB').hidden=true;msg(`Запомни образеца! ${tiles.length} плочки. Гледай числото над всяка.`);tmId=setInterval(tick,200);tick()}
 function clearTimers(){clearInterval(tmId);tmId=0}
 function beginPlay(){if(phase!=='mem')return;phase='play';drawSample(false);$('#tray').style.opacity=1;$('#go').hidden=true;$('#lookB').hidden=false;t0=Date.now();msg('Образецът е скрит. Закачи плочките по памет.');tick()}
 function look(){if(phase!=='play'||solOn)return;looks++;pen+=10;phase='look';lookT=Date.now()+3000;drawSample(true);stat();msg('Тичаш до образеца… +10 секунди.')}
 // ---- dragging ----
 let drag=null;
 function dragStart(e,i){if(solOn||phase==='mem'){if(phase==='mem')msg('Първо запомни образеца — или натисни „Готов съм“.');return}e.preventDefault();
  const g=document.createElement('div');g.className='ghost';g.innerHTML=tileSvg(tiles[i].sym,tiles[i].row,62);g.style.left=e.clientX+'px';g.style.top=e.clientY+'px';g.style.display='none';view.querySelector('.crd').appendChild(g);
  drag={i,x0:e.clientX,y0:e.clientY,g,moved:false,vx:0,lx:e.clientX,lt:performance.now()};
  addEventListener('pointermove',dragMove);addEventListener('pointerup',dragEnd);addEventListener('pointercancel',dragEnd)}
 function dragMove(e){if(!drag)return;const d=Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0);if(d>7&&!drag.moved){drag.moved=true;drag.g.style.display='block'}
  const t=performance.now();drag.vx=(e.clientX-drag.lx)/Math.max(8,t-drag.lt);drag.lx=e.clientX;drag.lt=t;
  drag.g.style.left=e.clientX+'px';drag.g.style.top=e.clientY+'px';
  if(drag.moved){const q=svgPt(e.clientX,e.clientY),rc=cellAt(q);$('#fx').innerHTML=rc?(()=>{const[x,y]=cellXY(rc[0],rc[1]);return`<rect x="${x+.5}" y="${y+.3}" width="${CW-1}" height="${CH-.6}" fill="none" stroke="#ffd24a" stroke-width=".9"/>`})():''}}
 function dragEnd(e){removeEventListener('pointermove',dragMove);removeEventListener('pointerup',dragEnd);removeEventListener('pointercancel',dragEnd);if(!drag)return;
  const d=drag;drag=null;d.g.remove();$('#fx').innerHTML='';
  if(!d.moved){sel=sel===d.i?-1:d.i;drawTray();if(sel>=0)msg(`Избра: <b>${SYM[tiles[sel].sym][0]}</b> (${ROWS[tiles[sel].row].n}). Докосни клетка от таблото.`);return}
  const rc=cellAt(svgPt(e.clientX,e.clientY));if(rc)place(d.i,rc[0],rc[1],d.vx*0.9)}
 function place(i,r,c,v0){const t=tiles[i];if(phase==='mem')return;if(!t0){t0=Date.now()}
  if(r!==t.row){msg(`Тази плочка е <b>${ROWS[t.row].f}</b> — закачи я на ${ROWS[t.row].r} ред.`,'bad');sel=-1;drawTray();return}
  const other=tiles.findIndex(o=>o!==t&&o.at===c&&o.row===r);if(other>=0){tiles[other].at=null}
  t.at=c;t.th=Math.max(-.9,Math.min(.9,v0||(Math.random()-.5)*.5))+.25*(Math.random()-.5);t.w=0;sel=-1;
  drawTray();drawHung();stat();kick();
  msg(`${SYM[t.sym][0]} → ${ROWS[r].n} ${c+1}.`);
  if(tiles.every(o=>o.at!=null))setTimeout(check,650)}
 function unhang(i){const t=tiles[i];t.at=null;drawHung();drawTray();stat();msg(`Свали ${SYM[t.sym][0]}.`)}
 function check(){if(!tiles.every(o=>o.at!=null)||solOn)return;const bad=tiles.filter(t=>t.at!==t.col);
  if(!bad.length){tStop=Date.now();phase='done';clearTimers();tick();const tt=now();const B=PV.store.get('cdBest',{});const rec=!B[lv]||tt<B[lv];if(rec){B[lv]=tt;PV.store.set('cdBest',B)}stat();PV.markDone('coord');
   msg(`Всичко е вярно! Време <b>${PV.fmt(tt)}</b>${looks?`, погледи: ${looks}`:''}.`,'ok');PV.win(`${tiles.length} плочки за ${PV.fmt(tt)}${looks?` · погледи: ${looks}`:' · без поглед'}${rec?' · нов рекорд!':''}`,newGame);return}
  pen+=0;for(const t of bad){const[x,y]=cellXY(t.row,t.at);falls.push({t,x:x+CW/2-4.9,y:y+3.5,vx:(Math.random()-.5)*10,vy:-6,a:t.th*57,va:(Math.random()-.5)*400});t.at=null;t.falling=true}
  drawHung();stat();kick();msg(`Съдията: ${bad.length} ${bad.length===1?'плочка е грешна':'плочки са грешни'} — падат. Закачи ги отново.`,'bad')}
 // ---- physics: swinging + falling ----
 let lastT=0;
 function kick(){if(!raf){lastT=0;raf=requestAnimationFrame(step)}}
 function step(t){if(!msgEl.isConnected){raf=0;return}const dt=Math.min(.033,lastT?(t-lastT)/1000:.016);lastT=t;let live=false;
  for(const o of tiles){if(o.at==null)continue;const a=-(9.81/0.09)*Math.sin(o.th)-1.6*o.w;o.w+=a*dt;o.th+=o.w*dt;if(Math.abs(o.th)>.002||Math.abs(o.w)>.01)live=true;else{o.th=0;o.w=0}}
  if(live)drawHung();
  if(falls.length){live=true;for(const f of falls){f.vy+=120*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.a+=f.va*dt;if(f.y>83){f.y=83;f.vy*=-.3;f.vx*=.6;f.va*=.4;if(Math.abs(f.vy)<3){f.done=(f.done||0)+dt}}}
   $('#fx').innerHTML=falls.map(f=>`<g transform="translate(${f.x.toFixed(2)} ${f.y.toFixed(2)}) rotate(${f.a.toFixed(1)} 4.9 4.9)">${tileSvg(f.t.sym,f.t.row,9.8).replace('<svg ','<svg x="0" y="0" ')}</g>`).join('');
   const back=falls.filter(f=>f.done>.5);if(back.length){falls=falls.filter(f=>!(f.done>.5));back.forEach(f=>f.t.falling=false);drawTray();if(!falls.length)$('#fx').innerHTML=''}}
  if(live)raf=requestAnimationFrame(step);else raf=0}
 // ---- hint / solution ----
 function hint(){if(phase!=='play'||solOn)return;const wrongHung=tiles.find(t=>t.at!=null&&t.at!==t.col);const t=tiles.find(t=>t.at==null&&!t.falling)||wrongHung;if(!t)return;
  if(!t0)t0=Date.now();pen+=10;const occ=tiles.find(o=>o!==t&&o.row===t.row&&o.at===t.col);if(occ)occ.at=null;t.at=t.col;t.th=.5;t.w=0;drawHung();drawTray();stat();kick();
  msg(`Подсказка: ${SYM[t.sym][0]} е на <b>${ROWS[t.row].n} ${t.col+1}</b>. +10 секунди.`);if(tiles.every(o=>o.at!=null))setTimeout(check,650)}
 const order=()=>tiles.map((t,i)=>i).sort((a,b)=>tiles[a].row-tiles[b].row||tiles[a].col-tiles[b].col);
 function solDraw(){const ord=order();tiles.forEach(t=>{t.at=null;t.th=0;t.w=0});ord.slice(0,solK).forEach(i=>{tiles[i].at=tiles[i].col});drawHung();$('#tray').style.display='none';
  if(solK<ord.length){const t=tiles[ord[solK]],[x,y]=cellXY(t.row,t.col);$('#fx').innerHTML=`<rect x="${x+.4}" y="${y+.2}" width="${CW-.8}" height="${CH-.4}" fill="none" stroke="#ffd24a" stroke-width="1" stroke-dasharray="1.6 .9"/>`;$('#sbl').innerHTML=`${solK+1} от ${ord.length}: ${SYM[t.sym][0]} → ${ROWS[t.row].n} ${t.col+1}`}
  else{$('#fx').innerHTML='';$('#sbl').textContent=`Всички ${ord.length} плочки са на местата си.`}}
 function openSol(){if(solOn||phase==='mem'&&false)return;if(phase==='mem')beginPlay();solOn=true;snap=tiles.map(t=>t.at);solK=0;$('#sb').classList.add('on');$('#mb').hidden=true;sel=-1;drawTray();solDraw();msg('Решение: всяка плочка поред — ред по ред, отляво надясно.')}
 function closeSol(){if(!solOn)return;solOn=false;tiles.forEach((t,i)=>{t.at=snap[i];t.th=0;t.w=0});$('#sb').classList.remove('on');$('#mb').hidden=false;$('#fx').innerHTML='';$('#tray').style.display='';drawHung();drawTray();stat();msg('Обратно към твоето табло.')}
 $('#sp').onclick=()=>{if(solK>0){solK--;solDraw()}};$('#sn').onclick=()=>{if(solK<tiles.length){solK++;solDraw();const t=tiles[order()[solK-1]];t.th=.35;kick()}};
 $('#sa').onclick=()=>{solK=tiles.length;solDraw()};$('#sx').onclick=closeSol;
 $('#so').onclick=openSol;$('#hn').onclick=hint;$('#nw').onclick=newGame;$('#go').onclick=beginPlay;$('#lookB').onclick=look;
 view.querySelectorAll('#lvb .btn').forEach(b=>b.onclick=()=>{lv=b.dataset.l;PV.store.set('cdLv',lv);syncLv();newGame()});
 function syncLv(){view.querySelectorAll('#lvb .btn').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===lv))}
 syncLv();newGame();
 view.__cd={get tiles(){return tiles},place,beginPlay,get phase(){return phase},check};
}
window.PVREG('coord',mount);
const MNEW={
 shrimp:['Скарида',`<path d="M-2.3 -1.9C.6 -3.9 4.1 -1.6 3 1.2C2.4 2.6 1.2 3.1 .2 2.9" fill="none" stroke="${K}" stroke-width="2.2" stroke-linecap="round"/><path d="M.6 2.4L-1.7 2.5L-1.2 3.4L-.2 3.2L-.9 4.2L.2 4.1L.8 3.1Z" fill="${K}"/><circle cx="-2.4" cy="-1.6" r="1.25" fill="${K}"/><circle cx="-2.6" cy="-2" r=".32" fill="#fff"/><g stroke="#fff" stroke-width=".28" fill="none"><path d="M-.2 -3.2L.4 -1.6M1.6 -3L1.4 -1.4M2.8 -1.8L2 -.6M3.2 .4L2.1 .5"/></g><g stroke="${K}" stroke-width=".3" fill="none" stroke-linecap="round"><path d="M-3.4 -2.1C-4.4 -2.8 -4.2 -4.1 -2.6 -4.3M-3.3 -1.6C-4.6 -1.8 -4.8 -3.2 -4.1 -3.8M-.6 -1.3L-1 .2M.6 -1L.4 .5M1.6 -.4L1.2 1M-1.7 -.7L-2.4 .4"/></g>`],
 skull:['Череп със саби',`<g stroke="${K}" stroke-linecap="round" fill="none"><path d="M-3.6 3.6C-1.4 1.2 1.2 -1.6 3.4 -3.7" stroke-width=".7"/><path d="M3.6 3.6C1.4 1.2 -1.2 -1.6 -3.4 -3.7" stroke-width=".7"/><path d="M-3.9 2.5L-2.4 3.9M3.9 2.5L2.4 3.9" stroke-width=".6"/></g><circle cy="-1" r="2.3" fill="${K}"/><rect x="-1.4" y=".6" width="2.8" height="1.8" rx=".5" fill="${K}"/><g fill="#fff"><circle cx="-.85" cy="-.9" r=".62"/><circle cx=".85" cy="-.9" r=".62"/><path d="M0 -.1L-.35 .55H.35Z"/></g><path d="M-.6 1.3V2.3M0 1.3V2.3M.6 1.3V2.3" stroke="#fff" stroke-width=".22"/>`],
 flag:['Знаме',`<path d="M-3.1 4V-3.9" stroke="${K}" stroke-width=".55" stroke-linecap="round"/><circle cx="-3.1" cy="-4.05" r=".45" fill="${K}"/><path d="M-2.9 -3.6C-1.2 -4.3 .6 -2.9 2.2 -3.5C3 -3.8 3.6 -3.8 4 -3.6V.4C3.6 .2 3 .2 2.2 .5C.6 1.1 -1.2 -.3 -2.9 .4Z" fill="${K}"/><circle cx=".6" cy="-2.1" r=".75" fill="#fff"/><rect x=".2" y="-1.6" width=".8" height=".5" fill="#fff"/><path d="M-.5 -.5L1.7 .4M1.7 -.5L-.5 .4" stroke="#fff" stroke-width=".3" stroke-linecap="round"/><circle cx=".3" cy="-2.15" r=".18" fill="${K}"/><circle cx=".9" cy="-2.15" r=".18" fill="${K}"/>`],
 compass:['Компас',`<circle r="3.9" fill="none" stroke="${K}" stroke-width=".7"/><circle r="3.1" fill="none" stroke="${K}" stroke-width=".25"/><g stroke="${K}" stroke-width=".35"><path d="M0 -3.1V-2.5M0 3.1V2.5M-3.1 0H-2.5M3.1 0H2.5"/></g><path d="M0 -2.7L.75 0L0 2.7L-.75 0Z" fill="${K}"/><path d="M0 -2.7L.75 0H-.75Z" fill="${K}"/><path d="M0 2.7L.75 0H-.75Z" fill="#fff" stroke="${K}" stroke-width=".2"/><path d="M-2.7 0L0 -.55L2.7 0L0 .55Z" fill="${K}" opacity=".75"/><circle r=".35" fill="#fff"/><path d="M-.5 -3.9L0 -4.7L.5 -3.9Z" fill="${K}"/>`],
 bomb:['Бомба',`<circle cx="-.5" cy=".9" r="2.9" fill="${K}"/><rect x=".6" y="-2.4" width="1.6" height="1.2" rx=".2" transform="rotate(40 1.4 -1.8)" fill="${K}"/><path d="M1.9 -2.3C2.6 -3.2 2.4 -3.7 3 -3.9" stroke="${K}" stroke-width=".35" fill="none"/><path d="M3.2 -4.6L3.4 -4.1L3.9 -4.2L3.5 -3.85L3.8 -3.4L3.25 -3.6L2.9 -3.2L2.95 -3.75L2.5 -4L3 -4.1Z" fill="${K}"/><path d="M-2.4 .2A2.2 2.2 0 0 1 -1.2 -1.3" stroke="#fff" stroke-width=".45" fill="none" stroke-linecap="round"/>`],
 sabres:['Саби',`<g fill="${K}"><path d="M-3.3 3.9L-2.6 3.2C-.6 .6 1.4 -1.8 3.9 -3.9C2.6 -1.4 .6 1.2 -2 3.7L-2.6 4.3Z"/><path d="M3.3 3.9L2.6 3.2C.6 .6 -1.4 -1.8 -3.9 -3.9C-2.6 -1.4 -.6 1.2 2 3.7L2.6 4.3Z"/></g><g fill="none" stroke="${K}" stroke-width=".45" stroke-linecap="round"><path d="M-3.9 2.2C-3.6 3.6 -2.4 4.4 -1.3 3.7M3.9 2.2C3.6 3.6 2.4 4.4 1.3 3.7"/></g><g fill="${K}"><circle cx="-3.5" cy="4.1" r=".45"/><circle cx="3.5" cy="4.1" r=".45"/></g>`],
 pistols:['Пищови',(()=>{const p=`<rect x="-.4" y="-.32" width="4.5" height=".64" rx=".15" fill="${K}"/><rect x="3.7" y="-.48" width=".55" height=".96" rx=".12" fill="${K}"/><path d="M-.2 -.6H-1.6C-2.2 -.6 -2.6 -.3 -3 .1L-3.9 .9C-4.25 1.25 -4.1 1.8 -3.6 1.75L-2.9 1.6C-2.5 1.2 -2 .9 -1.4 .62H-.2Z" fill="${K}"/><path d="M-1.35 -.58L-1.75 -1.15L-1.42 -1.26L-1.02 -.58Z" fill="${K}"/><path d="M-1 .6Q-.7 1.3 -.05 .6" fill="none" stroke="${K}" stroke-width=".28"/><circle cx="-1.15" cy="-.05" r=".2" fill="#fff"/>`;return`<g transform="translate(-.75 .95) rotate(-45) scale(.95)">${p}</g><g transform="scale(-1 1) translate(-.75 .95) rotate(-45) scale(.95)">${p}</g>`})()],
 ship:['Кораб',`<path d="M-4.1 .8H4L3.2 2.9H-3.1Z" fill="${K}"/><path d="M-4.1 .8L-4.3 -.2H-2.6L-2.4 .8Z" fill="${K}"/><path d="M-1.5 .8V-4M1.1 .8V-3.4" stroke="${K}" stroke-width=".35"/><path d="M-3.1 -3.3C-2.4 -3.6 -.6 -3.6 .1 -3.3C.3 -2.6 .3 -1.9 .1 -1.3C-.6 -1 -2.4 -1 -3.1 -1.3C-3.3 -1.9 -3.3 -2.6 -3.1 -3.3Z" fill="${K}"/><path d="M-2.9 -.9C-2.2 -1.1 -.8 -1.1 -.1 -.9C.1 -.4 .1 0 -.1 .5H-2.9C-3.1 0 -3.1 -.4 -2.9 -.9Z" fill="${K}"/><path d="M-.1 -2.9C.6 -3.1 2.1 -3.1 2.6 -2.9C2.8 -2.2 2.8 -1.4 2.6 -.6C2 -.4 .6 -.4 -.1 -.6C-.3 -1.3 -.3 -2.2 -.1 -2.9Z" fill="${K}"/><path d="M-1.5 -4L-.3 -4.35L-1.5 -4.7Z" fill="${K}"/><path d="M2.4 .8L3.6 -1.4" stroke="${K}" stroke-width=".3"/><g fill="#fff"><circle cx="-2.2" cy="1.6" r=".26"/><circle cx="-1" cy="1.6" r=".26"/><circle cx=".2" cy="1.6" r=".26"/><circle cx="1.4" cy="1.6" r=".26"/></g><path d="M-3.8 3.6Q-2.9 3.1 -2 3.6T-.2 3.6T1.6 3.6T3.4 3.6" stroke="${K}" stroke-width=".3" fill="none"/>`]
};

/* ================= Мемори 6×6 с пиратите: дъската от арената (колони 1–6, 5 цветни реда, 15 двойки) ================= */
const MSYM={shrimp:MNEW.shrimp,fish:SYM.fish,star:SYM.star,palm:SYM.palm,skull:MNEW.skull,flag:MNEW.flag,compass:MNEW.compass,bomb:MNEW.bomb,sabres:MNEW.sabres,pistols:MNEW.pistols,anchor:SYM.anchor,ship:MNEW.ship,shell:SYM.shell,light:SYM.light,crab:SYM.crab};
const MK=Object.keys(MSYM);
let PMAC=null;const pmAc=()=>{if(!PMAC){try{PMAC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(PMAC&&PMAC.state==='suspended')PMAC.resume();return PMAC};
function pmTone(f,t0,d,v,type){const a=pmAc();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0;o.type=type||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.03)}
function pmFlip(){const a=pmAc();if(!a)return;const len=Math.floor(a.sampleRate*.07),buf=a.createBuffer(1,len,a.sampleRate),ch=buf.getChannelData(0);for(let i=0;i<len;i++)ch[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/len);
 const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=buf;f.type='bandpass';f.frequency.value=1600;f.Q.value=.7;g.gain.value=.3;s.connect(f).connect(g).connect(a.destination);s.start()}
function mountMem(view,meta){
 let mode=PV.store.get('pmMode','solo');if(!['solo','duo','cpu'].includes(mode))mode='solo';
 let lvl=PV.store.get('pmLvl','m');if(!['e','m','h'].includes(lvl))lvl='m';
 let peekOn=PV.store.get('pmPeek',false),snd=PV.store.get('pmSnd',true);
 const PMEM={e:.3,m:.6,h:.93},LVN={e:'Лесно',m:'Средно',h:'Трудно'};
 view.innerHTML=`<style>
 .pm .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0}.pm .row>span{font-size:13px;color:var(--mut);min-width:70px}
 .pm .row .btn[aria-pressed=true]{border-color:var(--acc);background:#3a2814;color:#ffd9a8;font-weight:700}
 .pm .opts{display:flex;gap:14px;flex-wrap:wrap;align-items:center;font-size:14px;color:var(--mut);margin:8px 0}.pm .opts label{display:flex;gap:6px;align-items:center}
 .pm.multi .so1{display:none}
 .pm .score{display:none;gap:8px;margin:8px 0}.pm.multi .score{display:flex}
 .pm .pl{flex:1 1 0;min-width:0;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 12px;border-radius:12px;border:2px solid var(--line);background:var(--panel)}
 .pm .pl span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pm .pl b{font-size:22px}
 .pm .pl.on{border-color:var(--acc);box-shadow:0 0 0 3px rgba(255,138,42,.22)}
 .pm .pl i{display:inline-block;width:16px;height:16px;border-radius:50%;margin-right:6px;vertical-align:-2px;font:700 10px/16px system-ui;text-align:center;font-style:normal;background:#1b1712;color:#fff;border:1px solid #fff}
 .pm .pl i.p1{background:#fff;color:#1b1712}
 .pm .scene{position:relative;max-width:480px;margin:10px auto 0;padding:12px 12px 34px;border-radius:16px;background:linear-gradient(#bfe2f6,#e7f4fb 72%,#d6c296 72%,#cbb185);overflow:hidden}
 .pm .scene::before,.pm .scene::after{content:'';position:absolute;bottom:0;width:13px;height:40px;background:#2f9a39;box-shadow:inset -3px 0 0 rgba(0,0,0,.15)}
 .pm .scene::before{left:20%}.pm .scene::after{right:20%}
 .pm .frame{position:relative;z-index:1;background:#3fbf4a;border:2px solid #227a2a;border-radius:5px;padding:6px;box-shadow:0 6px 0 #2f9a39,0 16px 16px -8px rgba(0,0,0,.45)}
 .pm .hdr,.pm .grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px}
 .pm .hdr b{display:block;background:#4fd05a;border:2px solid #7fd0ef;border-radius:3px;text-align:center;font:400 clamp(15px,4.6vw,24px)/1.35 'Russo One',Rubik,system-ui,sans-serif;color:#1b1712}
 .pm .grid{margin-top:5px}
 .pm .mc{position:relative;display:block;width:100%;aspect-ratio:1.12;border:0;padding:0;margin:0;background:none;cursor:pointer;perspective:520px;border-radius:4px;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
 .pm .in{position:absolute;inset:0;transform-style:preserve-3d;-webkit-transform-style:preserve-3d;transition:transform .36s cubic-bezier(.3,.7,.3,1)}
 .pm .mc.up .in{transform:rotateY(180deg)}
 .pm .bk,.pm .fr{position:absolute;inset:0;border-radius:4px;border:2px solid #7fd0ef;-webkit-backface-visibility:hidden;backface-visibility:hidden}
 .pm .bk{background:linear-gradient(155deg,rgba(255,255,255,.36),rgba(255,255,255,0) 44%),linear-gradient(0deg,rgba(0,0,0,.18),rgba(0,0,0,0) 34%),var(--rc);box-shadow:0 2px 2px rgba(0,0,0,.35)}
 .pm .bk::after{content:'';position:absolute;left:50%;top:4px;width:6px;height:6px;margin-left:-3px;border-radius:50%;background:#666;box-shadow:inset 0 0 0 1px #222}
 .pm .fr{transform:rotateY(180deg);background:linear-gradient(rgba(255,255,255,.26),rgba(255,255,255,.26)),var(--rc);display:flex;align-items:center;justify-content:center;box-shadow:0 2px 2px rgba(0,0,0,.35)}
 .pm .fr svg{width:94%;height:94%;display:block}
 .pm .mc.done{cursor:default}.pm .mc.done .fr{box-shadow:inset 0 0 0 2px rgba(255,255,255,.9),0 2px 2px rgba(0,0,0,.35)}
 .pm .ow{position:absolute;right:2px;top:2px;width:15px;height:15px;border-radius:50%;font:700 10px/15px system-ui;text-align:center;font-style:normal;color:#fff;background:#1b1712;border:1px solid #fff;display:none}
 .pm .ow.p1{background:#fff;color:#1b1712;border-color:#1b1712}
 .pm.multi .mc.done .ow{display:block}
 .pm .mc.hint{box-shadow:0 0 0 3px #ff8a2a,0 0 16px #ff8a2a;z-index:2}
 .pm .mc.pop{animation:pmPop .5s}
 @keyframes pmPop{40%{transform:scale(1.12)}}
 .pm .mc.shk{animation:pmShk .36s}
 @keyframes pmShk{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
 .pm .mc:focus-visible{outline:3px solid #ffd24a;outline-offset:1px;z-index:3}
 @media(prefers-reduced-motion:reduce){.pm .in{transition:none}.pm .mc.pop,.pm .mc.shk{animation:none}}
 </style>
 <div class="pv pm"><h1>${PV.esc(meta.t)}</h1>
 <p class="goal">Дъската от арената: колони <b>1–6</b> и <b>5 цветни реда</b> — 30 карти с морски и пиратски символи, <b>15 двойки</b>. Обръщай по две карти и намери всички двойки. Цветът показва само реда, двойката е по <b>символа</b>.</p>
 <div class="row" id="mdb"><span>Игра</span><button class="btn sm" data-m="solo">Сам</button><button class="btn sm" data-m="duo">Двама</button><button class="btn sm" data-m="cpu">Срещу компютъра</button></div>
 <div class="row" id="lvb"><span>Компютър</span>${['e','m','h'].map(k=>`<button class="btn sm" data-l="${k}">${LVN[k]}</button>`).join('')}</div>
 <div class="stat">Двойки <b id="pr">0</b> от 15<span class="so1">Ходове <b id="mv">0</b></span><span>Време <b id="tm">0:00</b></span><span class="so1">Рекорд <b id="rc">—</b></span></div>
 <div class="score"><div class="pl" id="p0"><span><i>1</i><em id="n0"></em></span><b id="s0">0</b></div><div class="pl" id="p1"><span><i class="p1">2</i><em id="n1"></em></span><b id="s1">0</b></div></div>
 <div class="scene"><div class="frame"><div class="hdr" aria-hidden="true">${[1,2,3,4,5,6].map(n=>`<b>${n}</b>`).join('')}</div><div class="grid" id="bd" role="group" aria-label="Дъска с 30 карти: 6 колони и 5 цветни реда"></div></div></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следваща двойка ›</button><button class="btn sm" id="sa">▶ Пусни</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="nw">↺ Нова игра</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="opts"><label><input type="checkbox" id="pk"> Покажи всички карти за 5 секунди в началото</label><label><input type="checkbox" id="sd"> Звук</label></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Докосни карта, за да я обърнеш, после обърни втора. Еднакви символи — двойката остава открита. Различни — картите се затварят след миг. Запомни къде бяха!</li>
 <li>Всеки ход е точно две карти. Не искаш да чакаш? Докосни трета карта и предните две се затварят веднага.</li>
 <li>Цветът е само за ориентир: еднаквите символи често са на различни редове. Запомняй мястото като в арената — „жълт ред, колона 4“.</li>
 <li><b>Двама:</b> играчите се редуват на един телефон. Намериш ли двойка, играеш пак. Печели този с повече двойки.</li>
 <li><b>Срещу компютъра:</b> и компютърът помни картите, които е видял. На „Лесно“ забравя много, на „Трудно“ почти нищо.</li>
 <li>„Подсказка“ за миг показва двойката на отворената карта (или една двойка, ако няма отворена). „Решение“ показва всички останали двойки една по една и после те връща в играта. С помощ рекорд не се записва.</li>
 <li>С клавиатура: стрелките местят избора, Enter обръща картата.</li>
 <li>Символите: ${MK.map(k=>MSYM[k][0].toLowerCase()).join(', ')}.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),bd=$('#bd'),msgEl=$('#msg'),root=$('.pm');
 const msg=(t,c)=>{msgEl.innerHTML=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 let deck=[],st=[],own=[],open=[],cur=0,sc=[0,0],turns=0,started=false,over=false,helped=false,hints=0,pendT=0,pendSwitch=false,mem=new Map(),peek=false,hintSet=new Set(),hintT=0,solMode=false,solPairs=[],solK=0,solPlayT=0,snapOpen=[],speed=1;
 const timers=new Set();
 const later=(f,ms)=>{const id=setTimeout(()=>{timers.delete(id);if(bd.isConnected)f()},ms/speed);timers.add(id);return id};
 const drop=id=>{if(id){clearTimeout(id);timers.delete(id)}};
 const clearAll=()=>{timers.forEach(clearTimeout);timers.clear();pendT=hintT=solPlayT=0};
 const names=()=>mode==='cpu'?['Ти','Компютърът']:['Играч 1','Играч 2'];
 const badge=p=>mode==='cpu'?(p?'К':'Т'):String(p+1);
 const where=i=>`${ROWS[deck[i].r].r} ред, колона ${deck[i].c+1}`;
 const symName=i=>MSYM[deck[i].sym][0];
 const unmatched=()=>st.map((x,i)=>x===0?i:-1).filter(i=>i>=0);
 const partner=i=>st.findIndex((x,j)=>j!==i&&x===0&&deck[j].sym===deck[i].sym);
 function deal(){const cards=[];MK.forEach(k=>cards.push(k,k));PV.shuffle(cards);deck=cards.map((sym,i)=>({sym,r:(i/6)|0,c:i%6}))}
 const solShown=i=>solPairs.slice(0,solK).some(p=>p.includes(i));
 const face=i=>st[i]===2||open.includes(i)||peek||hintSet.has(i)||(solMode&&solShown(i));
 function build(){bd.innerHTML=deck.map((d,i)=>`<button class="mc" data-i="${i}" style="--rc:${ROWS[d.r].c}"><span class="in"><span class="bk"></span><span class="fr"><svg viewBox="-5 -5 10 10" aria-hidden="true">${MSYM[d.sym][1]}</svg><i class="ow"></i></span></span></button>`).join('');sync()}
 function sync(){const cur1=solMode&&solK?solPairs[solK-1]:null;
  [...bd.children].forEach((e,i)=>{const up=face(i);e.classList.toggle('up',up);e.classList.toggle('done',st[i]===2);e.classList.toggle('hint',hintSet.has(i)||!!(cur1&&cur1.includes(i)));
   e.setAttribute('aria-label',`Карта в ${where(i)}`+(up?`: ${symName(i)}`:', затворена')+(st[i]===2?', намерена':''));
   const o=e.querySelector('.ow');if(st[i]===2){o.textContent=badge(own[i]);o.className='ow'+(own[i]===1?' p1':'')}})}
 function ui(){root.classList.toggle('multi',mode!=='solo');$('#lvb').hidden=mode!=='cpu';
  view.querySelectorAll('#mdb [data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===mode));
  view.querySelectorAll('#lvb [data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===lvl));
  $('#pr').textContent=st.filter(x=>x===2).length/2;$('#mv').textContent=turns;
  const nm=names();[0,1].forEach(p=>{$('#n'+p).textContent=nm[p];$('#p'+p+' i').textContent=badge(p);$('#s'+p).textContent=sc[p];$('#p'+p).classList.toggle('on',mode!=='solo'&&cur===p&&!over)});
  const r=PV.store.get('pmRec',null);$('#rc').textContent=r?`${r.m} хода · ${PV.fmt(r.t)}`:'—';
  $('#hn').disabled=over||(mode==='cpu'&&cur===1);$('#so').disabled=over}
 const startMsg=()=>mode==='solo'?'Обърни две карти. Намери 15-те двойки с възможно най-малко ходове.':mode==='cpu'?'Ти започваш. Обърни две карти.':'Играч 1 започва. Обърни две карти.';
 function newGame(){clearAll();if(solMode){solMode=false;$('#sb').classList.remove('on');$('#mb').hidden=false}
  deal();st=deck.map(()=>0);own=deck.map(()=>-1);open=[];cur=0;sc=[0,0];turns=0;started=false;over=false;helped=false;hints=0;pendSwitch=false;mem=new Map();peek=false;hintSet.clear();solPairs=[];solK=0;
  tm.reset();tm.stop();$('#tm').textContent='0:00';build();ui();
  if(peekOn){peek=true;sync();let n=5;const tick=()=>{if(!peek)return;if(n<=0){endPeek();return}msg(`Запомни картите: ${n}… (докосни карта, за да започнеш по-рано)`);n--;later(tick,1000)};tick()}else msg(startMsg())}
 function endPeek(){if(!peek)return;peek=false;if(mode==='cpu')deck.forEach((_,i)=>{if(Math.random()<PMEM[lvl]*.5)mem.set(i,1)});sync();msg(startMsg())}
 function remember(i){if(mode==='cpu'&&Math.random()<PMEM[lvl])mem.set(i,1)}
 function clearHint(){if(hintSet.size){hintSet.clear();drop(hintT);hintT=0}}
 function tap(i){if(over||solMode)return;if(peek){endPeek();return}
  if(mode==='cpu'&&cur===1){if(open.length===2&&pendSwitch)closePair();else return}
  if(open.length===2){closePair();if(mode==='cpu'&&cur===1)return}
  if(st[i]===2||open.includes(i))return;
  reveal(i)}
 function reveal(i){if(!started){started=true;tm.reset()}clearHint();open.push(i);remember(i);sync();if(snd)pmFlip();
  if(open.length===2){turns++;judge()}else{ui();if(mode==='solo'||!(mode==='cpu'&&cur===1))msg(`${symName(i)}. Къде беше другата?`)}}
 function judge(){const[a,b]=open;
  if(deck[a].sym===deck[b].sym){st[a]=st[b]=2;own[a]=own[b]=cur;sc[cur]++;open=[];mem.delete(a);mem.delete(b);sync();
   [a,b].forEach(k=>{const e=bd.children[k];e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')});
   if(snd){pmTone(660,.05,.2,.16);pmTone(990,.15,.32,.14)}ui();
   if(st.every(x=>x===2)){finish();return}
   const nm=symName(a).toLowerCase();
   msg(mode==='solo'?`Двойка: ${nm}!`:mode==='cpu'?(cur===0?`Двойка: ${nm}! Играеш пак.`:`Компютърът намери ${nm}. Играе пак…`):`${names()[cur]}: двойка ${nm}! Играе пак.`,'ok');
   if(mode==='cpu'&&cur===1)later(cpuMove,950)}
  else{if(snd)pmTone(190,.05,.2,.12,'triangle');
   later(()=>[a,b].forEach(k=>{const e=bd.children[k];if(!e)return;e.classList.remove('shk');void e.offsetWidth;e.classList.add('shk')}),380);
   pendSwitch=mode!=='solo';ui();
   msg(mode==='solo'?'Не са еднакви. Запомни ги!':`Не са еднакви. На ход: ${names()[1-cur]}.`);
   pendT=later(closePair,1150)}}
 function closePair(){drop(pendT);pendT=0;if(open.length===2)open=[];sync();
  if(pendSwitch){pendSwitch=false;cur=1-cur;ui();if(mode==='cpu'&&cur===1){msg('Компютърът мисли…');later(cpuMove,650)}else msg(mode==='cpu'?'Твой ред.':`${names()[cur]} е на ход.`)}}
 function cpuMove(){if(over||solMode||mode!=='cpu'||cur!==1||open.length)return;
  const un=unmatched(),known=un.filter(i=>mem.has(i)),pick=a=>a[Math.floor(Math.random()*a.length)];let a=-1,b=-1;
  for(const x of known){const y=known.find(j=>j!==x&&deck[j].sym===deck[x].sym);if(y!==undefined){a=x;b=y;break}}
  if(a<0){const unk=un.filter(i=>!mem.has(i));a=pick(unk.length?unk:un)}
  reveal(a);
  later(()=>{if(over||solMode||cur!==1||open.length!==1)return;
   if(b<0){const m=un.find(i=>i!==a&&mem.has(i)&&deck[i].sym===deck[a].sym);if(m!==undefined)b=m;else{const unk=un.filter(i=>i!==a&&!mem.has(i));b=pick(unk.length?unk:un.filter(i=>i!==a))}}
   reveal(b)},820)}
 function finish(){over=true;const ms=tm.stop();PV.markDone(meta.id);let t;
  if(mode==='solo'){const r=PV.store.get('pmRec',null),better=!helped&&(!r||turns<r.m||(turns===r.m&&ms<r.t));if(better)PV.store.set('pmRec',{m:turns,t:ms});
   t=`Всички 15 двойки за ${turns} хода и ${PV.fmt(ms)}.${helped?' С помощ — без рекорд.':better&&r?' Нов рекорд!':''}${turns===15?' Перфектна памет!':''}`}
  else{const[a,b]=sc;t=a===b?`Равенство ${a}:${b}!`:mode==='cpu'?(a>b?`Ти печелиш ${a}:${b}!`:`Компютърът печели ${b}:${a}. Опитай пак!`):`${names()[a>b?0:1]} печели ${Math.max(a,b)}:${Math.min(a,b)}!`}
  ui();msg(t,'ok');if(snd)[523,659,784,1047].forEach((f,k)=>pmTone(f,k*.12,.34,.13));
  later(()=>PV.win(t,newGame),650)}
 function hint(){if(over||solMode)return;if(peek)endPeek();if(mode==='cpu'&&cur===1)return;if(open.length===2)closePair();if(mode==='cpu'&&cur===1)return;
  const un=unmatched();if(!un.length)return;let show,txt;
  if(open.length===1){const p=partner(open[0]);show=[p];txt=`Двойката на отворената карта е в ${where(p)}.`}
  else{const a=un[Math.floor(Math.random()*un.length)],p=partner(a);show=[a,p];txt=`Една двойка: ${symName(a).toLowerCase()} — ${where(a)} и ${where(p)}.`}
  hints++;helped=true;hintSet=new Set(show);sync();msg('Подсказка: '+txt,'ok');drop(hintT);hintT=later(()=>{hintSet.clear();hintT=0;sync()},1500)}
 function solOpen(){if(solMode||over)return;if(peek)endPeek();clearHint();
  if(open.length===2)closePair();clearAll();
  const seen=new Set();solPairs=[];st.forEach((x,i)=>{if(x===0&&!seen.has(deck[i].sym)){seen.add(deck[i].sym);solPairs.push([i,partner(i)])}});
  snapOpen=open.slice();open=[];solMode=true;solK=0;helped=true;$('#sb').classList.add('on');$('#mb').hidden=true;solShow();
  msg('Решение: двойките една по една. „Затвори“ те връща в играта и картите пак са затворени.');$('#sb').scrollIntoView({block:'nearest',behavior:'smooth'})}
 function solShow(){const L=solPairs.length,p=solK?solPairs[solK-1]:null;
  $('#sbl').textContent=p?`Двойка ${solK} от ${L}: ${symName(p[0])} — ${where(p[0])} и ${where(p[1])}`:`Решение: ${L} ${L===1?'двойка':'двойки'}`;
  $('#sp').disabled=!solK;$('#sn').disabled=solK>=L;$('#sa').textContent=solPlayT?'❚❚ Пауза':'▶ Пусни';sync()}
 function solStop(){drop(solPlayT);solPlayT=0}
 function solPlay(){solPlayT=0;if(!solMode)return;if(solK>=solPairs.length){solShow();return}solK++;if(snd)pmFlip();solShow();if(solK<solPairs.length)solPlayT=later(solPlay,900);else solShow()}
 function solClose(){if(!solMode)return;solStop();solMode=false;open=snapOpen.filter(i=>st[i]===0);solPairs=[];solK=0;$('#sb').classList.remove('on');$('#mb').hidden=false;sync();ui();
  msg('Обратно в играта. Картите са затворени — сега помниш ли ги?');if(mode==='cpu'&&cur===1&&!over)later(cpuMove,700)}
 bd.addEventListener('click',e=>{const b=e.target.closest('.mc');if(b){pmAc();tap(+b.dataset.i)}});
 bd.addEventListener('keydown',e=>{const k={ArrowLeft:-1,ArrowRight:1,ArrowUp:-6,ArrowDown:6}[e.key];if(k==null)return;const ce=e.target.closest('.mc');if(!ce)return;e.preventDefault();
  const i0=+ce.dataset.i,i=i0+k;if(i<0||i>29||(Math.abs(k)===1&&(i/6|0)!==(i0/6|0)))return;bd.children[i].focus()});
 $('#nw').onclick=newGame;$('#hn').onclick=hint;$('#so').onclick=solOpen;
 $('#sn').onclick=()=>{solStop();if(solK<solPairs.length){solK++;if(snd)pmFlip();solShow()}};
 $('#sp').onclick=()=>{solStop();if(solK>0){solK--;solShow()}};
 $('#sa').onclick=()=>{if(solPlayT){solStop();solShow();return}if(solK>=solPairs.length)return;solPlay()};
 $('#sx').onclick=solClose;
 $('#mdb').onclick=e=>{const b=e.target.closest('[data-m]');if(!b||b.dataset.m===mode)return;mode=b.dataset.m;PV.store.set('pmMode',mode);newGame()};
 $('#lvb').onclick=e=>{const b=e.target.closest('[data-l]');if(!b||b.dataset.l===lvl)return;lvl=b.dataset.l;PV.store.set('pmLvl',lvl);newGame();msg(`Компютър: ${LVN[lvl].toLowerCase()}. Нова игра — ти започваш.`)};
 $('#pk').checked=peekOn;$('#pk').onchange=()=>{peekOn=$('#pk').checked;PV.store.set('pmPeek',peekOn);if(!started)newGame()};
 $('#sd').checked=snd;$('#sd').onchange=()=>{snd=$('#sd').checked;PV.store.set('pmSnd',snd)};
 newGame();
 view.__pm={get deck(){return deck},get st(){return st},get open(){return open},get cur(){return cur},get sc(){return sc},get turns(){return turns},get over(){return over},get mem(){return mem},get peek(){return peek},get helped(){return helped},get solMode(){return solMode},tap,newGame,setSpeed:v=>{speed=v}};
}
window.PVREG('pirmem',mountMem);
}
