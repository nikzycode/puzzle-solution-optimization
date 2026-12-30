{
const PV=window.PV;
/* ===== Пъзелът от шперплат: плъзгащ се пъзел като Клотски, по видео от предаването =====
   Дъска 4 колони × 6 реда с изход (2 полета) долу в средата. Четири ъглови L-парчета с келтска
   плетеница и квадрат 2×2 с лъв. Всички рисунки по дървото са мои. */
const COLS=4,ROWS=6,GX=1,GY=4,ORD=['A','B','C','D','Q'];
const CELLS={A:[[0,0],[1,0],[0,1]],B:[[0,0],[1,0],[1,1]],C:[[0,0],[0,1],[1,1]],D:[[1,0],[0,1],[1,1]],Q:[[0,0],[1,0],[0,1],[1,1]]};
const MIR={A:[1,1],B:[-1,1],C:[1,-1],D:[-1,-1]},CORNER={A:[0,0],B:[1,0],C:[0,1],D:[1,1]};
const HOME={A:[0,0],B:[2,0],Q:[1,1],C:[0,2],D:[2,2]};
const LAY=[
 {n:'Както във видеото',s:'Видеото ★',p:HOME,m:9},
 {n:'Квадратът над рамката',s:'Над рамката',p:{A:[0,2],B:[2,2],C:[0,4],D:[2,4],Q:[1,0]},m:12},
 {n:'Обърнатата рамка',s:'Обърната рамка',p:{A:[0,3],B:[2,3],C:[0,1],D:[2,1],Q:[1,0]},m:15}];
const CROSS='0020220214'; // крайната картина от видеото: ъглите са на кръст, квадратът е над изхода
const NAME={A:'Ъгловото парче ┌',B:'Ъгловото парче ┐',C:'Ъгловото парче └',D:'Ъгловото парче ┘',Q:'Квадратът с лъва'};
const DIRS=[[0,-1],[0,1],[-1,0],[1,0]];
/* ---------- solver (state key = x,y of A,B,C,D,Q) ---------- */
const keyOf=ps=>ps.map(p=>''+p.x+p.y).join('');
const isGoal=k=>k[8]==='1'&&k[9]==='4';
function occ(ps,skip){const g=new Uint8Array(COLS*ROWS);ps.forEach((p,i)=>{if(i!==skip)for(const[a,b]of CELLS[p.t])g[(p.y+b)*COLS+p.x+a]=1});return g}
function fits(t,x,y,g){for(const[a,b]of CELLS[t]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=COLS||Y>=ROWS||g[Y*COLS+X])return false}return true}
// every place piece i can slide to through empty cells: Map "x,y" -> previous "x,y"
function reach(ps,i){const p=ps[i],g=occ(ps,i),par=new Map([[p.x+','+p.y,null]]),q=[[p.x,p.y]];
 for(let k=0;k<q.length;k++){const[x,y]=q[k];for(const[dx,dy]of DIRS){const nx=x+dx,ny=y+dy,kk=nx+','+ny;if(par.has(kk)||!fits(p.t,nx,ny,g))continue;par.set(kk,x+','+y);q.push([nx,ny])}}
 return par}
const pathTo=(par,k)=>{const out=[];while(par.get(k)){out.push(k.split(',').map(Number));k=par.get(k)}return out.reverse()};
const posOf=k=>ORD.map((t,i)=>({t,x:+k[2*i],y:+k[2*i+1]}));
function nbrs(k){const ps=posOf(k),out=[];
 for(let i=0;i<5;i++){const par=reach(ps,i);if(par.size<2)continue;
  for(const pos of par.keys()){const[nx,ny]=pos.split(',').map(Number);if(nx===ps[i].x&&ny===ps[i].y)continue;out.push([k.slice(0,2*i)+nx+ny+k.slice(2*i+2),i,ps[i].x,ps[i].y,nx,ny])}}
 return out}
function solve(k0){if(isGoal(k0))return[];const prev=new Map([[k0,null]]);let q=[k0];
 while(q.length){const nq=[],goals=[];
  for(const k of q)for(const[nk,i,fx,fy,tx,ty]of nbrs(k)){if(prev.has(nk))continue;prev.set(nk,[k,i,fx,fy,tx,ty]);if(isGoal(nk))goals.push(nk);else nq.push(nk)}
  if(goals.length){let c=goals.includes(CROSS)?CROSS:goals[0];const path=[];while(prev.get(c)){const[pk,i,a,b,cc,d]=prev.get(c);path.push({i,fx:a,fy:b,tx:cc,ty:d,k:c});c=pk}return path.reverse()}
  q=nq}
 return false}

/* ---------- art: plywood, laser-burnt Celtic scrollwork, triskeles and a lion (my own drawing) ---------- */
const INK='#4a2810';
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const free=c=>{if(c){c.width=c.height=0}};
function rng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function burn(x,p,lw,soft){x.save();x.lineCap='round';x.lineJoin='round';
 x.strokeStyle='rgba(125,72,28,'+(soft??.26)+')';x.lineWidth=lw*2.3;x.stroke(p);
 x.strokeStyle=INK;x.lineWidth=lw;x.stroke(p);x.restore()}
// plywood sheet W×H device px; k = device px per CSS px, so the grain looks the same on every screen
function sheet(W,H,seed,tone,k){const c=mk(W,H),x=c.getContext('2d'),r=rng(seed);k=k||1;x.scale(k,k);const w=W/k,h=H/k;
 const T=tone==='fl'?['#c9a473','#b98f5c','#c39c69']:tone==='rim'?['#e6cc9f','#d8b989','#e0c493']:['#efd9ae','#e2c594','#ead0a2'];
 let g=x.createLinearGradient(0,0,w*.3,h);g.addColorStop(0,T[0]);g.addColorStop(.55,T[2]);g.addColorStop(1,T[1]);x.fillStyle=g;x.fillRect(0,0,w,h);
 for(let i=0;i<7;i++){const y=r()*h,hh=h*(.05+r()*.12);g=x.createLinearGradient(0,y-hh,0,y+hh);g.addColorStop(0,'rgba(150,100,50,0)');g.addColorStop(.5,'rgba(150,100,50,'+(.04+r()*.06)+')');g.addColorStop(1,'rgba(150,100,50,0)');x.fillStyle=g;x.fillRect(0,y-hh,w,2*hh)}
 const n=Math.round(h/2.2);x.lineCap='round';
 for(let i=0;i<n;i++){const y0=r()*h,amp=.6+r()*2.4,ph=r()*6.28,f=.002+r()*.006,len=w*(.3+r()*.9),xs=r()*w-len*.3;
  x.strokeStyle='rgba(120,74,32,'+(.05+r()*.1)+')';x.lineWidth=.35+r()*.9;x.beginPath();
  for(let xx=xs;xx<=xs+len;xx+=6){const yy=y0+Math.sin(xx*f+ph)*amp+Math.sin(xx*f*3.1+ph*2)*amp*.25;xx===xs?x.moveTo(xx,yy):x.lineTo(xx,yy)}x.stroke()}
 for(let i=0;i<w*h/260;i++){x.fillStyle='rgba(110,66,28,'+(.05+r()*.1)+')';x.fillRect(r()*w,r()*h,1+r()*1.6,.6+r()*.6)}
 for(let i=0;i<2;i++){const cx=r()*w,cy=r()*h,rr=2+r()*4;g=x.createRadialGradient(cx,cy,0,cx,cy,rr*3);g.addColorStop(0,'rgba(120,70,30,.28)');g.addColorStop(1,'rgba(120,70,30,0)');x.fillStyle=g;x.beginPath();x.ellipse(cx,cy,rr*4,rr*1.6,0,0,7);x.fill()}
 return c}
function spiral(p,cx,cy,r0,r1,a0,turns,dir,move){const N=Math.max(16,Math.round(turns*36));for(let i=0;i<=N;i++){const t=i/N,a=a0+dir*t*turns*Math.PI*2,r=r0+(r1-r0)*t;const X=cx+Math.cos(a)*r,Y=cy+Math.sin(a)*r;(i===0&&move)?p.moveTo(X,Y):p.lineTo(X,Y)}}
// running vine scroll inside a horizontal strip
const VP={u:.70,a:.14,r:.30,cx:.12,cy:.17,turn:1.3};
function vine(x0,x1,y0,y1){const p=new Path2D(),h=y1-y0,yc=(y0+y1)/2,L=x1-x0;const n=Math.max(2,Math.round(L/(h*VP.u))),U=L/n,A=h*VP.a;
 const cr=[];for(let k=0;k<=n;k++)cr.push([x0+k*U,yc+(k%2?A:-A)]);
 p.moveTo(cr[0][0],cr[0][1]);for(let k=0;k<n;k++){const[a,b]=cr[k],[c,d]=cr[k+1];p.bezierCurveTo(a+U*.42,b,c-U*.42,d,c,d)}
 for(let k=0;k<n;k++){const s=k%2===0?-1:1;
  const mx=x0+(k+.5)*U,R=h*VP.r,cx=mx+U*VP.cx,cy=yc+s*h*VP.cy;
  const a0=s<0?Math.PI*.85:-Math.PI*.85;const ox=cx+Math.cos(a0)*R,oy=cy+Math.sin(a0)*R;
  p.moveTo(mx-U*.04,yc);p.bezierCurveTo(mx-U*.04,yc+s*h*.12,ox-U*.04,oy+s*h*.02,ox,oy);
  spiral(p,cx,cy,R,R*.15,a0,VP.turn,s<0?1:-1,false);
  const lx=mx-U*.30,ly=yc-s*h*.30;p.moveTo(mx-U*.12,yc-s*A*.55);p.quadraticCurveTo(lx+U*.02,yc-s*h*.05,lx,ly);p.quadraticCurveTo(lx+U*.17,yc-s*h*.22,mx-U*.12,yc-s*A*.55);
  const bx=mx-U*.36,by=yc+s*h*.22;p.moveTo(bx+h*.045,by);p.arc(bx,by,h*.045,0,Math.PI*2)}
 return p}
function bandH(x,x0,x1,y0,y1,lw){const h=y1-y0,p=new Path2D();
 const e=h*.085;p.moveTo(x0,y0);p.lineTo(x1,y0);p.moveTo(x0,y0+e);p.lineTo(x1,y0+e);p.moveTo(x0,y1);p.lineTo(x1,y1);p.moveTo(x0,y1-e);p.lineTo(x1,y1-e);
 p.moveTo(x1,y0);p.lineTo(x1,y1);
 burn(x,p,lw);burn(x,vine(x0+h*.10,x1-h*.10,y0+e*1.7,y1-e*1.7),lw*.92)}
function trisk(x,cx,cy,r,lw){const p=new Path2D();
 for(let i=0;i<3;i++){const b=-Math.PI/2+i*Math.PI*2/3;
  const lx=cx+Math.cos(b)*r*.50,ly=cy+Math.sin(b)*r*.50,R=r*.46,a0=b+Math.PI;
  const ox=lx+Math.cos(a0)*R,oy=ly+Math.sin(a0)*R;
  p.moveTo(cx+Math.cos(b+2.1)*r*.10,cy+Math.sin(b+2.1)*r*.10);p.quadraticCurveTo(cx+Math.cos(b+1.15)*r*.22,cy+Math.sin(b+1.15)*r*.22,ox,oy);
  spiral(p,lx,ly,R,R*.12,a0,1.35,1,false);
  const R2=R*.78,o2x=lx+Math.cos(a0+.25)*R2,o2y=ly+Math.sin(a0+.25)*R2;p.moveTo(o2x,o2y);spiral(p,lx,ly,R2,R2*.18,a0+.25,1.05,1,false)}
 p.moveTo(cx+r*.10,cy);p.arc(cx,cy,r*.10,0,Math.PI*2);
 burn(x,p,lw)}
function medal(x,cx,cy,r,lw){const p=new Path2D();p.arc(cx,cy,r,0,Math.PI*2);p.moveTo(cx+r*.86,cy);p.arc(cx,cy,r*.86,0,Math.PI*2);burn(x,p,lw*1.15);trisk(x,cx,cy,r*.78,lw)}
function lion(x,cx,cy,r,lw){const P=(a,b)=>[cx+a*r,cy+b*r];const p=new Path2D();
 const N=18;for(let i=0;i<N;i++){const a=-Math.PI/2+i/N*Math.PI*2,a2=a+Math.PI*2/N,am=(a+a2)/2;
  const r0=.56,r1=.98+(i%2?-.06:.02);const[x1,y1]=[cx+Math.cos(a)*r0*r,cy+Math.sin(a)*r0*r*1.02],[x2,y2]=[cx+Math.cos(a2)*r0*r,cy+Math.sin(a2)*r0*r*1.02];
  const tx=cx+Math.cos(am+.22)*r1*r,ty=cy+Math.sin(am+.22)*r1*r;
  p.moveTo(x1,y1);p.quadraticCurveTo(cx+Math.cos(a-.05)*r*.86,cy+Math.sin(a-.05)*r*.86,tx,ty);p.quadraticCurveTo(cx+Math.cos(am+.08)*r*.78,cy+Math.sin(am+.08)*r*.78,x2,y2);
  const ix=cx+Math.cos(am+.05)*r*.70,iy=cy+Math.sin(am+.05)*r*.70;p.moveTo(ix,iy);p.quadraticCurveTo(cx+Math.cos(am+.14)*r*.80,cy+Math.sin(am+.14)*r*.80,cx+Math.cos(am+.2)*r*.84,cy+Math.sin(am+.2)*r*.84)}
 burn(x,p,lw);
 const f=new Path2D();
 f.moveTo(...P(0,-.50));f.bezierCurveTo(...P(.26,-.52),...P(.46,-.36),...P(.47,-.10));f.bezierCurveTo(...P(.48,.14),...P(.36,.34),...P(.20,.46));
 f.bezierCurveTo(...P(.12,.56),...P(-.12,.56),...P(-.20,.46));f.bezierCurveTo(...P(-.36,.34),...P(-.48,.14),...P(-.47,-.10));f.bezierCurveTo(...P(-.46,-.36),...P(-.26,-.52),...P(0,-.50));
 x.save();x.fillStyle='rgba(239,217,174,.55)';x.fill(f);x.restore();burn(x,f,lw*1.1);
 const d=new Path2D();
 for(const s of[-1,1]){d.moveTo(...P(s*.30,-.44));d.quadraticCurveTo(...P(s*.44,-.66),...P(s*.52,-.40));d.moveTo(...P(s*.36,-.46));d.quadraticCurveTo(...P(s*.44,-.56),...P(s*.47,-.42))}
 for(const s of[-1,1]){d.moveTo(...P(s*.06,-.18));d.quadraticCurveTo(...P(s*.20,-.30),...P(s*.36,-.20));
  d.moveTo(...P(s*.10,-.10));d.quadraticCurveTo(...P(s*.21,-.18),...P(s*.32,-.09));d.quadraticCurveTo(...P(s*.21,-.03),...P(s*.10,-.10))}
 d.moveTo(...P(-.06,-.08));d.quadraticCurveTo(...P(-.07,.04),...P(-.11,.12));d.moveTo(...P(.06,-.08));d.quadraticCurveTo(...P(.07,.04),...P(.11,.12));
 d.moveTo(...P(-.13,.13));d.quadraticCurveTo(...P(0,.06),...P(.13,.13));d.quadraticCurveTo(...P(.06,.23),...P(0,.22));d.quadraticCurveTo(...P(-.06,.23),...P(-.13,.13));
 d.moveTo(...P(0,.22));d.lineTo(...P(0,.29));d.moveTo(...P(-.18,.30));d.quadraticCurveTo(...P(-.08,.38),...P(0,.29));d.quadraticCurveTo(...P(.08,.38),...P(.18,.30));
 d.moveTo(...P(-.10,.40));d.quadraticCurveTo(...P(0,.46),...P(.10,.40));
 burn(x,d,lw);
 x.save();x.fillStyle=INK;for(const s of[-1,1]){x.beginPath();x.arc(...P(s*.21,-.10),r*.035,0,7);x.fill();for(let k=0;k<3;k++){x.beginPath();x.arc(...P(s*(.18+k*.05),.25+k*.012),r*.012,0,7);x.fill()}}
 x.beginPath();x.moveTo(...P(-.11,.13));x.quadraticCurveTo(...P(0,.08),...P(.11,.13));x.quadraticCurveTo(...P(.05,.2),...P(0,.2));x.quadraticCurveTo(...P(-.05,.2),...P(-.11,.13));x.fill();x.restore()}
// rounded polygon (radius per corner or one for all)
function rrPoly(p,pts,r){const n=pts.length;for(let i=0;i<n;i++){const a=pts[(i-1+n)%n],b=pts[i],c=pts[(i+1)%n];
 const v1=[a[0]-b[0],a[1]-b[1]],v2=[c[0]-b[0],c[1]-b[1]],l1=Math.hypot(...v1),l2=Math.hypot(...v2),rr=Math.min(Array.isArray(r)?r[i]:r,l1/2,l2/2);
 const p1=[b[0]+v1[0]/l1*rr,b[1]+v1[1]/l1*rr],p2=[b[0]+v2[0]/l2*rr,b[1]+v2[1]/l2*rr];i===0?p.moveTo(...p1):p.lineTo(...p1);p.quadraticCurveTo(b[0],b[1],...p2)}p.closePath()}
// piece outline in its own 2×2 box (cell size cs, gap g)
function outline(t,cs,g){const p=new Path2D();
 if(t==='Q'){rrPoly(p,[[g,g],[2*cs-g,g],[2*cs-g,2*cs-g],[g,2*cs-g]],cs*.07);return p}
 const[mx,my]=MIR[t],A=[[g,g],[2*cs-g,g],[2*cs-g,cs-g],[cs-g,cs-g],[cs-g,2*cs-g],[g,2*cs-g]];
 rrPoly(p,A.map(([X,Y])=>[mx>0?X:2*cs-X,my>0?Y:2*cs-Y]),[cs*.08,cs*.08,cs*.05,cs*.03,cs*.05,cs*.08]);return p}
// one piece cut from the plywood sheet SH at (sx,sy); c = cell size in device px
function pieceSprite(t,c,SH,sx,sy){const pad=Math.ceil(c*.06)+2,S=Math.ceil(2*c)+2*pad,cv=mk(S,S),x=cv.getContext('2d');
 x.translate(pad,pad);const g=c*.022,o=outline(t,c,g),lw=Math.max(1,c*.0125);
 x.save();x.clip(o);x.drawImage(SH,sx,sy,2*c,2*c,0,0,2*c,2*c);
 if(t==='Q'){const p=new Path2D();p.arc(c,c,c*.90,0,7);p.moveTo(c*1.82,c);p.arc(c,c,c*.82,0,7);p.moveTo(c*1.62,c);p.arc(c,c,c*.62,0,7);burn(x,p,lw*1.2);
  x.save();x.fillStyle=INK;for(let i=0;i<36;i++){const a=i/36*Math.PI*2;x.beginPath();x.arc(c+Math.cos(a)*c*.72,c+Math.sin(a)*c*.72,c*(i%3?.018:.03),0,7);x.fill()}x.restore();
  lion(x,c,c,c*.56,lw);
  const b=new Path2D();rrPoly(b,[[c*.09,c*.09],[c*1.91,c*.09],[c*1.91,c*1.91],[c*.09,c*1.91]],c*.05);burn(x,b,lw*.8,.18);
 }else{const[mx,my]=MIR[t];
  x.save();x.translate(mx>0?0:2*c,my>0?0:2*c);x.scale(mx,my);
  const b0=g+c*.065,b1=c*.63,s0=c*.94,s1=2*c-g-c*.055;
  bandH(x,s0,s1,b0,b1,lw);
  x.save();x.transform(0,1,1,0,0,0);bandH(x,s0,s1,b0,b1,lw);x.restore();
  const m=new Path2D(),q=c*.70;m.moveTo(s0,q);m.lineTo(s1,q);m.moveTo(q,s0);m.lineTo(q,s1);
  m.moveTo(c-g-c*.03,c-g-c*.03);m.lineTo(c*.83,c*.83);burn(x,m,lw*.75,.16);
  x.restore();
  const[cx0,cy0]=CORNER[t];medal(x,cx0*c+c/2,cy0*c+c/2,c*.43,lw)}
 const d=c*.02;x.save();x.translate(d,d);x.strokeStyle='rgba(255,246,222,.55)';x.lineWidth=d*2;x.stroke(o);x.restore();
 x.save();x.translate(-d,-d);x.strokeStyle='rgba(70,36,10,.35)';x.lineWidth=d*2.4;x.stroke(o);x.restore();
 x.restore();x.strokeStyle='#5a3313';x.lineWidth=Math.max(1,c*.016);x.stroke(o);
 // soft shadow sprite (offset trick: no ctx.filter, works in Safari)
 const sb=Math.ceil(c*.12),sc=mk(S+2*sb,S+2*sb),y=sc.getContext('2d'),off=S+2*sb+50;
 y.shadowColor='rgba(25,10,0,.62)';y.shadowBlur=c*.07;y.shadowOffsetX=off;y.translate(sb+pad-off,sb+pad);y.fillStyle='#000';y.fill(o);
 return{c:cv,pad,sh:sc,sb}}

/* ---------- sound (WebAudio, no files) ---------- */
let PAC=null;const pAc=()=>{if(!PAC){try{PAC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(PAC&&PAC.state==='suspended')PAC.resume();return PAC};
function pTone(f,t0,d,v,type){const a=pAc();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0;o.type=type||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.03)}
function pNoise(t0,d,v,f){const a=pAc();if(!a)return;const n=Math.max(1,Math.ceil(a.sampleRate*d)),b=a.createBuffer(1,n,a.sampleRate),ch=b.getChannelData(0);for(let i=0;i<n;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);
 const s=a.createBufferSource();s.buffer=b;const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=1.1;const g=a.createGain();g.gain.value=v;s.connect(bp);bp.connect(g);g.connect(a.destination);s.start(a.currentTime+t0)}
const SND={tok(){pNoise(0,.04,.55,1300);pTone(300,0,.08,.13,'triangle');pTone(610,0,.035,.05,'sine')},pick(){pNoise(0,.025,.25,2400)},bump(){pTone(130,0,.1,.12,'sine')},
 win(){[523,659,784,1047].forEach((f,i)=>pTone(f,i*.1,.42,.12,'triangle'))}};

/* ---------- the game ---------- */
function mount(view,meta){
 view.innerHTML=`<style>
 .plz .stg{width:100%;display:flex;justify-content:center;margin-top:8px}
 .plz canvas{display:block;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;outline:none;border-radius:10px}
 .plz canvas:focus-visible{box-shadow:0 0 0 3px var(--acc)}
 .plz .opts{display:flex;gap:16px;flex-wrap:wrap;align-items:center;font-size:14px;color:var(--mut);margin:4px 0}.plz .opts label{display:flex;gap:6px;align-items:center;min-height:32px;cursor:pointer}
 .plz .seg .btn[aria-pressed=true]{color:#ffd9a8;font-weight:700}
 </style>
 <div class="pv plz"><h1>${PV.esc(meta.t)}</h1>
 <p class="goal">Изведи квадрата с лъва през изхода долу в средата. Парчетата се плъзгат само по празните полета, като в Клотски. Първата подредба е точно като във видеото от предаването.</p>
 <div class="layout two"><div>
 <div class="bar seg" id="ly" role="group" aria-label="Подредба">${LAY.map((l,i)=>`<button class="btn sm" data-l="${i}" aria-pressed="false" title="${PV.esc(l.n)} · ${l.m} хода" aria-label="${i+1}. ${PV.esc(l.n)}, най-малко ${l.m} хода">${i+1}. ${PV.esc(l.s)}</button>`).join('')}</div>
 <div class="stat">Ходове <b id="mv">0</b><span>Най-малко <b id="mn">–</b></span><span>Време <b id="tm">0:00</b></span><span>Рекорд <b id="rc">—</b></span></div>
 <div class="stg" id="stg"><canvas id="cv" tabindex="0" role="img"></canvas></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следващ ход ›</button><button class="btn sm" id="sa">▶ Пусни</button><button class="btn sm" id="sx">Затвори</button></div>
 <div id="pc">
  <div class="bar"><div class="arrows" role="group" aria-label="Премести избраното парче"><button class="btn" data-d="2" aria-label="Наляво">←</button><button class="btn" data-d="0" aria-label="Нагоре">↑</button><button class="btn" data-d="1" aria-label="Надолу">↓</button><button class="btn" data-d="3" aria-label="Надясно">→</button></div><button class="btn" id="un">↶ Отмени</button><button class="btn" id="rs">↺ Отначало</button></div>
  <div class="bar"><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 </div>
 <div class="opts"><label><input type="checkbox" id="sd"> Звук</label></div>
 </div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Влачи парче с пръст. То се плъзга само по празните полета: нагоре, надолу, наляво и надясно. Парчетата не се въртят и не се вдигат.</li>
 <li>Можеш и така: докосни парче, за да го избереш, и после докосни празно поле. Има и стрелки, също и на клавиатурата.</li>
 <li>Едно преместване на парче е един ход, дори да завие. Ако местиш едно и също парче няколко пъти подред, пак е един ход.</li>
 <li>Цел: квадратът с лъва да стигне долу в средата. Оттам излиза през изхода.</li>
 <li><b>Подредба 1</b> е точно като във видеото: четирите ъглови парчета са рамка около квадрата, а долните два реда са празни. Най-краткото решение е 9 хода и завършва със същата картина като във видеото: ъглите са на кръст, а квадратът е отдолу.</li>
 <li>Подредби 2 и 3 са мои, със същите парчета. Те са по-трудни: 12 и 15 хода.</li>
 <li>„Подсказка“ показва кое парче да преместиш и къде (с пунктир). „Решение“ показва най-краткия път от <b>там, където си в момента</b>. „Затвори“ те връща на твоята позиция.</li>
 <li>Рекордът се пази само за игра без подсказка и решение.</li>
 <li>Рисунките по дървото (плетеницата, трискелите и лъвът) са мои, не са от предаването.</li></ul></div>
 </div></div>`;
 const $=s=>view.querySelector(s),cv=$('#cv'),stg=$('#stg'),ctx=cv.getContext('2d'),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.textContent=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 const M=8;
 let dpr=1,cs=0,R=0,EH=0,W=0,H=0,OX=0,OY=0,BASE=null,SPR=[],OUT={};
 let li=0,ps=[],moves=0,lastId=-1,undo=[],sel=-1,won=false,helped=false,qOut=0;
 let busy=false,anim=null,raf=0,drag=null,tapE=null;
 let solMode=false,snap=null,sol=null,solK=0,playT=null,hintMove=null,cache=null;
 let snd=!!PV.store.get('plySnd',true);
 const play=k=>{if(snd)try{SND[k]()}catch(e){}};
 const recs=()=>{const r=PV.store.get('plyRec',{});return r&&typeof r==='object'?r:{}};
 const showRec=()=>{const r=recs()[li];$('#rc').textContent=r?`${r.m} хода · ${PV.fmt(r.t)}`:'—'};
 const setKey=k=>{posOf(k).forEach((q,i)=>{const p=ps[i];p.x=p.vx=q.x;p.y=p.vy=q.y})};
 const alive=()=>document.body.contains(cv);

 /* --- size: as big as fits the width (phone) or the height (desktop) --- */
 function calc(){const w=Math.max(260,Math.floor(stg.clientWidth||340)),vh=window.innerHeight||800;
  return{d:Math.min(2.5,window.devicePixelRatio||1),c:Math.max(34,Math.floor(Math.min((w-2*M)/4.68,(vh-190)/7.53,112)))}}
 let lastW=0;
 function setup(){const z=calc();lastW=stg.clientWidth;dpr=z.d;cs=z.c;R=Math.round(cs*.34);EH=Math.round(cs*.85);
  W=4*cs+2*R+2*M;H=M+6*cs+2*R+EH;OX=M+R;OY=M+R;
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.width=W+'px';cv.style.height=H+'px';
  buildBase();buildSprites();draw()}
 function buildSprites(){SPR.forEach(s=>{free(s.c);free(s.sh)});SPR=[];const c=cs*dpr,SH=sheet(Math.ceil(4*c),Math.ceil(4*c),7,'pc',dpr);
  ORD.forEach((t,i)=>{const[hx,hy]=HOME[t];SPR[i]=pieceSprite(t,c,SH,hx*c,hy*c)});free(SH);
  OUT={};ORD.forEach(t=>OUT[t]=outline(t,cs,cs*.022))}
 function buildBase(){free(BASE);BASE=mk(cv.width,cv.height);const x=BASE.getContext('2d');x.scale(dpr,dpr);
  const bx=M,by=M,bw=4*cs+2*R,bh=6*cs+2*R,rad=Math.max(6,R*.5),hx=OX,hy=OY,hw=4*cs,hh=6*cs,cr=cs*.05;
  const boardP=new Path2D();rrPoly(boardP,[[bx,by],[bx+bw,by],[bx+bw,by+bh],[bx,by+bh]],rad);
  x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=14*dpr;x.shadowOffsetY=5*dpr;x.fillStyle='#c9a36f';x.fill(boardP);x.restore();
  const RIM=sheet(Math.ceil(bw*dpr),Math.ceil(bh*dpr),11,'rim',dpr);x.save();x.clip(boardP);x.drawImage(RIM,bx,by,bw,bh);
  x.save();x.translate(cs*.025,cs*.025);x.strokeStyle='rgba(255,246,222,.5)';x.lineWidth=cs*.05;x.stroke(boardP);x.restore();
  x.save();x.translate(-cs*.025,-cs*.025);x.strokeStyle='rgba(80,42,12,.35)';x.lineWidth=cs*.05;x.stroke(boardP);x.restore();
  x.restore();free(RIM);
  // engraved border line along the rim, open at the exit
  const d=R*.36,x0=bx+d,y0=by+d,x1=bx+bw-d,y1=by+bh-d,rr=Math.max(3,rad-d*.5),ln=new Path2D();
  ln.moveTo(hx+cs-d,y1);ln.lineTo(x0+rr,y1);ln.arcTo(x0,y1,x0,y1-rr,rr);ln.lineTo(x0,y0+rr);ln.arcTo(x0,y0,x0+rr,y0,rr);ln.lineTo(x1-rr,y0);ln.arcTo(x1,y0,x1,y0+rr,rr);ln.lineTo(x1,y1-rr);ln.arcTo(x1,y1,x1-rr,y1,rr);ln.lineTo(hx+3*cs+d,y1);
  burn(x,ln,Math.max(.8,cs*.012),.2);
  // the recess: play area + exit channel cut through the bottom rim
  const cut=(yEnd)=>{const p=new Path2D();rrPoly(p,[[hx,hy],[hx+hw,hy],[hx+hw,hy+hh],[hx+3*cs,hy+hh],[hx+3*cs,yEnd],[hx+cs,yEnd],[hx+cs,hy+hh],[hx,hy+hh]],[cr,cr,cr,cr*.6,0,0,cr*.6,cr]);return p};
  const holeP=cut(by+bh),holeX=cut(H+80);
  const FL=sheet(Math.ceil(hw*dpr),Math.ceil((hh+R+2)*dpr),3,'fl',dpr);
  x.save();x.clip(holeP);x.drawImage(FL,hx,hy,hw,hh+R+2);free(FL);
  const sp=new Path2D();sp.rect(-40,-40,W+80,H+160);sp.addPath(holeX);
  x.shadowColor='rgba(28,12,0,.82)';x.shadowBlur=cs*.13*dpr;x.shadowOffsetX=cs*.04*dpr;x.shadowOffsetY=cs*.06*dpr;x.fillStyle='#000';x.fill(sp,'evenodd');x.restore();
  x.save();x.clip(holeP);x.translate(-1.2,-1.2);x.strokeStyle='rgba(255,236,200,.3)';x.lineWidth=1.6;x.stroke(holeX);x.restore();
  x.save();x.beginPath();x.rect(0,0,W,by+bh-1.5);x.clip();x.strokeStyle='#5a3313';x.lineWidth=Math.max(1.2,cs*.02);x.stroke(holeP);x.restore();
  // goal marker and arrows in the channel
  const gp=new Path2D(),e=cs*.1;rrPoly(gp,[[hx+cs+e,hy+4*cs+e],[hx+3*cs-e,hy+4*cs+e],[hx+3*cs-e,hy+6*cs-e],[hx+cs+e,hy+6*cs-e]],cs*.08);
  x.save();x.setLineDash([cs*.12,cs*.09]);x.lineWidth=Math.max(1.2,cs*.022);x.strokeStyle='rgba(255,214,120,.6)';x.stroke(gp);x.restore();
  const ch=new Path2D(),mx=hx+2*cs,cy0=hy+hh+R*.2;for(let k=0;k<2;k++){const yy=cy0+k*R*.34;ch.moveTo(mx-cs*.26,yy);ch.lineTo(mx,yy+R*.26);ch.lineTo(mx+cs*.26,yy)}
  x.save();x.lineWidth=Math.max(1.4,cs*.03);x.lineCap='round';x.lineJoin='round';x.strokeStyle='rgba(255,214,120,.75)';x.stroke(ch);x.restore();
  x.fillStyle='#ffd24a';x.font=`700 ${Math.max(11,Math.round(cs*.17))}px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif`;x.textAlign='center';x.textBaseline='middle';
  x.fillText('▼  И З Х О Д  ▼',mx,by+bh+EH*.5)}

 /* --- drawing --- */
 const sm=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
 const yOf=i=>ps[i].vy+(i===4?qOut*1.6:0);
 const alpha=i=>i===4?1-sm(.2,.9,qOut):1;
 const at=(x,y)=>ctx.setTransform(dpr,0,0,dpr,(OX+x*cs)*dpr,(OY+y*cs)*dpr);
 function curGhost(){if(won)return null;const m=solMode?(sol&&solK<sol.length?sol[solK]:null):hintMove;return m}
 function draw(){if(!BASE||!ps.length)return;ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.clearRect(0,0,cv.width,cv.height);ctx.drawImage(BASE,0,0);
  const gm=curGhost(),top=drag&&drag.moved?drag.i:anim&&anim.i>=0?anim.i:-1;
  const list=[0,1,2,3,4].filter(i=>i!==top);
  const shadow=(i,lift)=>{const p=ps[i],s=SPR[i],ox=lift?cs*.08:cs*.035,oy=lift?cs*.12:cs*.05;ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=alpha(i)*(lift?.8:.7);
   ctx.drawImage(s.sh,Math.round((OX+p.vx*cs+ox)*dpr)-s.pad-s.sb,Math.round((OY+yOf(i)*cs+oy)*dpr)-s.pad-s.sb)};
  const sprite=i=>{const p=ps[i],s=SPR[i];ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=alpha(i);ctx.drawImage(s.c,Math.round((OX+p.vx*cs)*dpr)-s.pad,Math.round((OY+yOf(i)*cs)*dpr)-s.pad)};
  const glow=(i,col,w)=>{const p=ps[i];at(p.vx,yOf(i));ctx.globalAlpha=1;ctx.save();ctx.shadowColor=col;ctx.shadowBlur=10*dpr;ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke(OUT[p.t]);ctx.restore()};
  for(const i of list)shadow(i,false);
  for(const i of list)sprite(i);
  if(top>=0){shadow(top,true);sprite(top)}
  ctx.globalAlpha=1;
  if(gm){const t=ORD[gm.i];at(gm.tx,gm.ty);ctx.save();ctx.fillStyle='rgba(127,224,255,.16)';ctx.fill(OUT[t]);ctx.setLineDash([cs*.1,cs*.07]);ctx.lineWidth=2.6;ctx.strokeStyle='#7fe0ff';ctx.shadowColor='rgba(0,30,50,.7)';ctx.shadowBlur=3*dpr;ctx.stroke(OUT[t]);ctx.restore()}
  if(gm)glow(gm.i,'#7fe0ff',3);
  else if(sel>=0&&!solMode&&!won)glow(sel,'#ffb020',3);
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1}
 function kick(){if(!raf)raf=requestAnimationFrame(frame)}
 function frame(now){raf=0;if(!alive()){anim=null;return}
  if(anim){const a=anim,u=Math.min(1,(now-a.t0)/a.dur);a.fn(a.ease?a.ease(u):u);if(u>=1){anim=null;busy=false;a.done&&a.done()}}
  draw();if(anim)kick()}
 function tween(dur,fn,done,i,ease){anim={t0:performance.now(),dur,fn,done,i:i??-1,ease};busy=true;kick()}
 const eio=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,eout=u=>1-Math.pow(1-u,3);
 // slide piece i along the cell positions pts (the visual position follows, the logic waits for done)
 function animPath(i,pts,done,fast){const p=ps[i],P=[[p.vx,p.vy],...pts],L=[0];
  for(let k=1;k<P.length;k++)L.push(L[k-1]+Math.hypot(P[k][0]-P[k-1][0],P[k][1]-P[k-1][1]));const T=L[L.length-1];
  if(T<1e-6){p.vx=P[P.length-1][0];p.vy=P[P.length-1][1];draw();done&&done();return}
  tween(fast?Math.max(60,T*170):Math.min(950,Math.max(130,T*125)),u=>{const dd=u*T;let k=1;while(k<P.length-1&&L[k]<dd)k++;const f=Math.min(1,(dd-L[k-1])/((L[k]-L[k-1])||1));
   p.vx=P[k-1][0]+(P[k][0]-P[k-1][0])*f;p.vy=P[k-1][1]+(P[k][1]-P[k-1][1])*f},()=>{p.vx=P[P.length-1][0];p.vy=P[P.length-1][1];done&&done()},i,fast?eout:eio)}

 /* --- game state --- */
 function aria(){cv.setAttribute('aria-label',`Дъска 4 на 6 с изход долу в средата. ${ps.map(p=>`${NAME[p.t]}: колона ${p.x+1}, ред ${p.y+1}`).join('; ')}.${sel>=0?` Избрано: ${NAME[ps[sel].t]}.`:''}`)}
 function upd(){$('#mv').textContent=moves;$('#mn').textContent=LAY[li].m;$('#un').disabled=!undo.length||solMode;aria()}
 function segUpd(){view.querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.l===li)))}
 function load(n,note){stopPlay();if(solMode){solMode=false;$('#sb').classList.remove('on');$('#pc').hidden=false}
  li=n;PV.store.set('plyLay',n);const L=LAY[n];ps=ORD.map(t=>({t,x:L.p[t][0],y:L.p[t][1],vx:L.p[t][0],vy:L.p[t][1]}));
  moves=0;lastId=-1;undo=[];sel=-1;won=false;helped=false;hintMove=null;cache=null;qOut=0;drag=null;
  tm.reset();upd();segUpd();showRec();draw();msg(note||'Влачи парче с пръст или го докосни и после докосни празно поле.')}
 function commit(i,x,y){const p=ps[i];if(x===p.x&&y===p.y){p.vx=x;p.vy=y;draw();return}
  undo.push({k:keyOf(ps),moves,lastId});if(lastId!==i)moves++;lastId=i;p.x=p.vx=x;p.y=p.vy=y;hintMove=null;
  if(cache&&!cache.keys.includes(keyOf(ps)))cache=null;
  play('tok');upd();draw();checkWin()}
 function checkWin(){if(won||solMode)return;const q=ps[4];if(q.x!==GX||q.y!==GY)return;
  won=true;sel=-1;const t=tm.stop(),best=LAY[li].m,perfect=moves<=best;PV.markDone(meta.id);
  let nr=false;if(!helped){const r=recs(),o=r[li];if(!o||moves<o.m||(moves===o.m&&t<o.t)){r[li]={m:moves,t};PV.store.set('plyRec',r);nr=true}}
  showRec();upd();msg(perfect?'Перфектно — с най-малкия брой ходове!':'Браво! Квадратът излезе. Опитай пак с по-малко ходове.','ok');
  setTimeout(()=>{if(!won||!alive())return;play('win');tween(950,u=>{qOut=u},()=>{setTimeout(()=>{if(won&&alive())PV.win(`Квадратът излезе за ${moves} хода и ${PV.fmt(t)}. Най-малкото възможно е ${best}.${perfect?' Перфектно!':''}${nr?' Нов рекорд!':''}`,()=>load(li))},250)},4,u=>u*u)},180)}
 function selMsg(){if(sel<0){msg('');return}const n=reach(ps,sel).size-1;
  msg(n?`${NAME[ps[sel].t]} е избрано. Докосни празно поле, влачи го или ползвай стрелките.`:'Това парче няма къде да мръдне сега.',n?'':'bad')}

 /* --- dragging: the piece follows the finger along free lines and turns corners --- */
 const isInt=v=>Math.abs(v-Math.round(v))<1e-6;
 function span(d,ax){const p=ps[d.i],ok=(x,y)=>fits(p.t,x,y,d.g);
  if(ax==='x'){let lo=Math.floor(p.vx+1e-9),hi=Math.ceil(p.vx-1e-9);while(ok(lo-1,p.vy))lo--;while(ok(hi+1,p.vy))hi++;return[lo,hi]}
  let lo=Math.floor(p.vy+1e-9),hi=Math.ceil(p.vy-1e-9);while(ok(p.vx,lo-1))lo--;while(ok(p.vx,hi+1))hi++;return[lo,hi]}
 function dragTo(fx,fy){const d=drag,p=ps[d.i],ok=(x,y)=>fits(p.t,x,y,d.g);
  for(let it=0;it<4;it++){if(isInt(p.vx))p.vx=Math.round(p.vx);if(isInt(p.vy))p.vy=Math.round(p.vy);const wx=fx-p.vx,wy=fy-p.vy;if(Math.abs(wx)<1e-4&&Math.abs(wy)<1e-4)break;
   const axes=Math.abs(wx)>=Math.abs(wy)?['x','y']:['y','x'];let moved=false;
   for(let a=0;a<2&&!moved;a++){const ax=axes[a],w=ax==='x'?wx:wy;if(Math.abs(w)<1e-4)continue;
    if(ax==='x'){
     if(!isInt(p.vy)){const ry=Math.round(p.vy);if(a||Math.abs(p.vy-ry)>.38||Math.abs(w)<.2||!ok(Math.round(p.vx)+Math.sign(w),ry))continue;p.vy=ry;p.vx=Math.round(p.vx)}
     const[lo,hi]=span(d,'x'),nx=Math.min(hi,Math.max(lo,fx));if(Math.abs(nx-p.vx)>1e-6){p.vx=nx;moved=true}
    }else{
     if(!isInt(p.vx)){const rx=Math.round(p.vx);if(a||Math.abs(p.vx-rx)>.38||Math.abs(w)<.2||!ok(rx,Math.round(p.vy)+Math.sign(w)))continue;p.vx=rx;p.vy=Math.round(p.vy)}
     const[lo,hi]=span(d,'y'),ny=Math.min(hi,Math.max(lo,fy));if(Math.abs(ny-p.vy)>1e-6){p.vy=ny;moved=true}
    }}
   if(!moved)break}}
 function locate(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*(W/r.width),(e.clientY-r.top)*(H/r.height)]}
 function cellAt(px,py){const cx=Math.floor((px-OX)/cs),cy=Math.floor((py-OY)/cs);return(cx<0||cy<0||cx>=COLS||cy>=ROWS)?null:[cx,cy]}
 function pieceAt(cx,cy){for(let i=0;i<5;i++){const p=ps[i];for(const[a,b]of CELLS[p.t])if(p.x+a===cx&&p.y+b===cy)return i}return-1}
 cv.addEventListener('pointerdown',e=>{if(e.button>0||drag)return;tapE=null;
  const[px,py]=locate(e),c=cellAt(px,py);if(!c||busy||solMode||won)return;
  e.preventDefault();
  const i=pieceAt(c[0],c[1]);
  if(i<0){tapE={c,sx:e.clientX,sy:e.clientY,id:e.pointerId};return}
  try{cv.setPointerCapture(e.pointerId)}catch(_){}
  const r=cv.getBoundingClientRect();drag={i,id:e.pointerId,sx:e.clientX,sy:e.clientY,x0:ps[i].x,y0:ps[i].y,g:occ(ps,i),moved:false,k:W/r.width/cs}});
 cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;e.preventDefault();
  const dx=(e.clientX-drag.sx)*drag.k,dy=(e.clientY-drag.sy)*drag.k;
  if(!drag.moved){if(Math.hypot(dx,dy)*cs<7)return;drag.moved=true;sel=drag.i;play('pick')}
  dragTo(drag.x0+dx,drag.y0+dy);kick()});
 const endPtr=e=>{
  if(tapE&&e.pointerId===tapE.id){const t=tapE;tapE=null;if(e.type==='pointerup'&&Math.hypot(e.clientX-t.sx,e.clientY-t.sy)<12)tapCell(t.c);return}
  if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;const p=ps[d.i];
  if(!d.moved){if(e.type==='pointerup'){sel=sel===d.i?-1:d.i;selMsg();aria()}draw();return}
  const tx=Math.round(p.vx),ty=Math.round(p.vy);msg('');
  animPath(d.i,[[tx,ty]],()=>commit(d.i,tx,ty),true)};
 cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
 cv.addEventListener('contextmenu',e=>e.preventDefault());
 function tapCell([cx,cy]){if(busy||solMode||won)return;
  if(sel<0){msg('Първо докосни парче, после празно поле.','bad');return}
  const p=ps[sel],par=reach(ps,sel);let best=null;
  for(const pos of par.keys()){const[x,y]=pos.split(',').map(Number);if(!CELLS[p.t].some(([a,b])=>x+a===cx&&y+b===cy))continue;const st=pathTo(par,pos);if(st.length&&(!best||st.length<best.length))best=st}
  if(!best){msg('Избраното парче не може да стигне до това поле.','bad');play('bump');return}
  msg('');const i=sel,[tx,ty]=best[best.length-1];animPath(i,best,()=>commit(i,tx,ty))}
 function step(d){if(busy||solMode||won)return;if(sel<0){msg('Първо докосни парче.','bad');return}
  const p=ps[sel],[dx,dy]=DIRS[d],tx=p.x+dx,ty=p.y+dy;if(!fits(p.t,tx,ty,occ(ps,sel))){msg('Натам няма място.','bad');play('bump');return}
  msg('');const i=sel;animPath(i,[[tx,ty]],()=>commit(i,tx,ty))}
 view.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>step(+b.dataset.d));
 const onKey=e=>{if(!alive()){removeEventListener('keydown',onKey);removeEventListener('resize',onRs);return}
  const tg=e.target&&e.target.tagName;if(tg==='SELECT'||tg==='INPUT'||tg==='TEXTAREA')return;
  const d={ArrowUp:0,ArrowDown:1,ArrowLeft:2,ArrowRight:3}[e.key];if(d!=null){e.preventDefault();step(d);return}
  if(e.target===cv&&(e.key===' '||e.key==='Enter')){e.preventDefault();if(busy||solMode||won)return;sel=(sel+1)%5;selMsg();aria();draw()}};
 addEventListener('keydown',onKey);
 let rsT=0;const onRs=()=>{if(!alive()){removeEventListener('resize',onRs);removeEventListener('keydown',onKey);return}
  clearTimeout(rsT);const go=()=>{if(!alive())return;if(drag||busy){rsT=setTimeout(go,200);return}const z=calc();if((Math.abs(stg.clientWidth-lastW)>=2&&z.c!==cs)||z.d!==dpr)setup()};rsT=setTimeout(go,160)};
 addEventListener('resize',onRs);

 /* --- buttons --- */
 $('#un').onclick=()=>{if(busy||solMode||!undo.length)return;const u=undo.pop();setKey(u.k);moves=u.moves;lastId=u.lastId;won=false;qOut=0;hintMove=null;upd();draw();msg('Върнат е един ход.')};
 $('#rs').onclick=()=>{if(busy)return;load(li,'Отначало.')};
 view.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{if(busy)return;load(+b.dataset.l,+b.dataset.l===0?'Подредбата от видеото. Най-краткото решение е 9 хода.':`Моя подредба със същите парчета. Най-краткото решение е ${LAY[+b.dataset.l].m} хода.`)});
 $('#sd').checked=snd;$('#sd').onchange=()=>{snd=$('#sd').checked;PV.store.set('plySnd',snd);if(snd)play('tok')};
 /* --- hint and step-by-step solution --- */
 function getSol(k){if(cache){const i=cache.keys.indexOf(k);if(i>=0)return cache.moves.slice(i)}
  const s=solve(k);if(s)cache={keys:[k,...s.map(m=>m.k)],moves:s};return s}
 function withSol(fn){if(busy)return;const s=getSol(keyOf(ps));
  if(s===false){msg('От тази позиция квадратът не може да излезе. Натисни „Отначало“.','bad');return}fn(s)}
 $('#hn').onclick=()=>{if(solMode||won||busy)return;withSol(s=>{if(!s.length){msg('Квадратът вече е над изхода!','ok');return}helped=true;hintMove=s[0];sel=s[0].i;aria();draw();
  msg(`Подсказка: премести светещото парче на пунктира. Оттук до изхода остават ${s.length} ${s.length===1?'ход':'хода'}.`,'ok')})};
 function solUpd(){const n=sol.length;$('#sbl').textContent=solK===0?`Решение: ${n} ${n===1?'ход':'хода'} оттук`:solK>=n?`Готово — ${n} ${n===1?'ход':'хода'}. Квадратът е над изхода.`:`Ход ${solK} от ${n}`;
  $('#sp').disabled=solK===0;$('#sn').disabled=solK>=n;$('#sa').textContent=playT?'❚❚ Пауза':'▶ Пусни';$('#sa').disabled=solK>=n&&!playT;draw()}
 function solFwd(done){if(solK>=sol.length||busy)return;const m=sol[solK],par=reach(ps,m.i);solK++;
  animPath(m.i,pathTo(par,m.tx+','+m.ty),()=>{const p=ps[m.i];p.x=p.vx=m.tx;p.y=p.vy=m.ty;play('tok');solUpd();done&&done()})}
 function solBack(){if(solK<=0||busy)return;const m=sol[solK-1],par=reach(ps,m.i);solK--;
  animPath(m.i,pathTo(par,m.fx+','+m.fy),()=>{const p=ps[m.i];p.x=p.vx=m.fx;p.y=p.vy=m.fy;solUpd()})}
 function stopPlay(){if(playT){clearTimeout(playT);playT=null}}
 function playSol(){stopPlay();if(solK>=sol.length){solUpd();return}playT=setTimeout(()=>solFwd(()=>{if(playT){if(solK<sol.length)playSol();else{playT=null;solUpd()}}}),480);solUpd()}
 function solOpen(){if(solMode||won||busy)return;withSol(s=>{if(!s.length){msg('Квадратът вече е над изхода!','ok');return}
  snap={k:keyOf(ps),sel};solMode=true;helped=true;sol=s;solK=0;hintMove=null;$('#sb').classList.add('on');$('#pc').hidden=true;upd();
  msg('Натискай „Следващ ход“ или „Пусни“. Светещото парче отива на пунктира.');solUpd();$('#sb').scrollIntoView({block:'nearest',behavior:'smooth'})})}
 function solClose(){if(!solMode)return;stopPlay();solMode=false;setKey(snap.k);sel=snap.sel;$('#sb').classList.remove('on');$('#pc').hidden=false;upd();draw();msg('Върна се там, където беше. Продължавай!')}
 $('#so').onclick=solOpen;$('#sn').onclick=()=>{stopPlay();solFwd()};$('#sp').onclick=()=>{stopPlay();solBack()};
 $('#sa').onclick=()=>{if(playT){stopPlay();solUpd()}else playSol()};
 $('#sx').onclick=()=>{stopPlay();const go=()=>{if(busy)setTimeout(go,60);else solClose()};go()};

 /* --- start --- */
 setup();let l0=+PV.store.get('plyLay',0);if(!(l0>=0&&l0<LAY.length))l0=0;load(l0);
 // the stage width is known only after layout on some browsers
 requestAnimationFrame(()=>{if(alive()){const z=calc();if(z.c!==cs||z.d!==dpr)setup()}});
}
window.PVREG('slide-ply',mount);
}
