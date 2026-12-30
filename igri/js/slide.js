{
const PV=window.PV;
/* ================= shared: sound ================= */
let AC=null;const ac=()=>{if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC};
function knock(vol=.5,freq=900){const a=ac();if(!a)return;const t=a.currentTime,len=Math.floor(a.sampleRate*.05),buf=a.createBuffer(1,len,a.sampleRate),ch=buf.getChannelData(0);
 for(let i=0;i<len;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/len,4);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=buf;f.type='bandpass';f.frequency.value=freq;f.Q.value=1.4;g.gain.value=vol;s.connect(f).connect(g).connect(a.destination);s.start(t);
 const o=a.createOscillator(),og=a.createGain();o.frequency.setValueAtTime(freq*.32,t);o.frequency.exponentialRampToValueAtTime(freq*.18,t+.06);og.gain.setValueAtTime(vol*.35,t);og.gain.exponentialRampToValueAtTime(.001,t+.08);o.connect(og).connect(a.destination);o.start(t);o.stop(t+.09)}
const buzz=()=>{if(navigator.vibrate)try{navigator.vibrate(12)}catch(e){}};

/* ================= sliding tiles (15 puzzle) ================= */
function pH(t,W,H){let h=0;const n=W*H;
 for(let i=0;i<n;i++){const v=t[i];if(!v)continue;const g=v-1;h+=Math.abs((i/W|0)-(g/W|0))+Math.abs(i%W-g%W)}
 for(let r=0;r<H;r++)for(let a=0;a<W;a++){const va=t[r*W+a];if(!va||((va-1)/W|0)!==r)continue;for(let b=a+1;b<W;b++){const vb=t[r*W+b];if(vb&&((vb-1)/W|0)===r&&vb<va)h+=2}}
 for(let c=0;c<W;c++)for(let a=0;a<H;a++){const va=t[a*W+c];if(!va||(va-1)%W!==c)continue;for(let b=a+1;b<H;b++){const vb=t[b*W+c];if(vb&&(vb-1)%W===c&&vb<va)h+=2}}
 return h}
function pAstar(t0,W,H,w,cap){const key=t=>String.fromCharCode.apply(null,t);const heap=[];
 const lt=(x,y)=>x.f<y.f||(x.f===y.f&&x.g>y.g);
 const push=n=>{heap.push(n);let i=heap.length-1;while(i){const p=(i-1)>>1;if(!lt(heap[i],heap[p]))break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<heap.length&&lt(heap[l],heap[m]))m=l;if(r<heap.length&&lt(heap[r],heap[m]))m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return top};
 const g0=new Map(),par=new Map(),k0=key(t0);g0.set(k0,0);par.set(k0,null);const h0=pH(t0,W,H);push({f:w*h0,g:0,h:h0,t:t0,k:k0,b:t0.indexOf(0)});let n=0;
 while(heap.length){const nd=pop();if(nd.g>g0.get(nd.k))continue;if(nd.h===0){const path=[];let k=nd.k;while(par.get(k)){const[pk,v]=par.get(k);path.push(v);k=pk}return path.reverse()}
  if(++n>cap)return null;const b=nd.b,br=b/W|0,bc=b%W;
  for(const[dr,dc]of[[-1,0],[1,0],[0,-1],[0,1]]){const r=br+dr,c=bc+dc;if(r<0||c<0||r>=H||c>=W)continue;const j=r*W+c,t=nd.t.slice(),v=t[j];t[b]=v;t[j]=0;const k=key(t),g=nd.g+1;
   if(g0.has(k)&&g0.get(k)<=g)continue;g0.set(k,g);par.set(k,[nd.k,v]);const h=pH(t,W,H);push({f:g+w*h,g,h,t,k,b:j})}}
 return null}
/* bring one tile (or two tiles together) to their places without touching the locked cells */
function pPlace(t,W,H,locked,tiles,goals){const n=W*H,two=tiles.length>1,a0=t.indexOf(tiles[0]),b0=two?t.indexOf(tiles[1]):0,z0=t.indexOf(0);
 const enc=(a,b,z)=>(a*n+b)*n+z,seen=new Map([[enc(a0,b0,z0),-1]]);let q=[[a0,b0,z0]];
 const done=(a,b)=>a===goals[0]&&(!two||b===goals[1]);let fin=done(a0,b0)?enc(a0,b0,z0):-1;
 while(q.length&&fin<0){const nq=[];for(const[a,b,z]of q){const zr=z/W|0,zc=z%W;for(const[dr,dc]of[[-1,0],[1,0],[0,-1],[0,1]]){const r=zr+dr,c=zc+dc;if(r<0||c<0||r>=H||c>=W)continue;const j=r*W+c;if(locked[j])continue;
   const na=a===j?z:a,nb=two&&b===j?z:b,e=enc(na,nb,j);if(seen.has(e))continue;seen.set(e,enc(a,b,z));if(done(na,nb)){fin=e;break}nq.push([na,nb,j])}if(fin>=0)break}q=nq}
 if(fin<0)return null;const cells=[];let e=fin;while(seen.get(e)!==-1){cells.push(e%n);e=seen.get(e)}cells.reverse();
 const mv=[];for(const j of cells){const z=t.indexOf(0),v=t[j];t[z]=v;t[j]=0;mv.push(v)}return mv}
/* A* on the unsolved lower-right part (rows r0.., columns c0..) of a partly solved board */
function pSub(t,W,H,r0,c0,tries){const h=H-r0,w=W-c0,sub=new Uint8Array(h*w),back={};
 for(let r=0;r<h;r++)for(let c=0;c<w;c++){const v=t[(r+r0)*W+c+c0];if(!v)continue;const gr=(v-1)/W|0,gc=(v-1)%W,sv=(gr-r0)*w+(gc-c0)+1;sub[r*w+c]=sv;back[sv]=v}
 for(const[wt,cap]of tries){const sp=pAstar(sub,w,h,wt,cap);if(sp)return sp.map(v=>back[v])}return null}
/* row by row / column by column, then A* on the last small rectangle */
function pSolve(t0,W,H){const n=W*H;
 if(n<=9)return pAstar(t0,W,H,1,400000);
 if(n<=16){const p=pAstar(t0,W,H,1.5,60000)||pAstar(t0,W,H,2.5,120000);if(p)return p}
 else if(n<=20){const p=pAstar(t0,W,H,2,60000);if(p)return p}
 const t=Uint8Array.from(t0),locked=new Uint8Array(n),mv=[];let r0=0,c0=0;const gv=(r,c)=>r*W+c+1;
 for(;;){const h=H-r0,w=W-c0;
  if(h*w<=9){const s=pSub(t,W,H,r0,c0,[[1,400000]]);if(!s)return null;mv.push(...s);return mv}
  if(h*w<=16&&h>2&&w>2){const s=pSub(t,W,H,r0,c0,[[1.5,60000],[2.5,120000]]);if(s){mv.push(...s);return mv}}
  if(h>=w&&h>2){for(let c=c0;c<W-2;c++){const m=pPlace(t,W,H,locked,[gv(r0,c)],[r0*W+c]);if(!m)return null;mv.push(...m);locked[r0*W+c]=1}
   const m=pPlace(t,W,H,locked,[gv(r0,W-2),gv(r0,W-1)],[r0*W+W-2,r0*W+W-1]);if(!m)return null;mv.push(...m);locked[r0*W+W-2]=locked[r0*W+W-1]=1;r0++}
  else if(w>2){for(let r=r0;r<H-2;r++){const m=pPlace(t,W,H,locked,[gv(r,c0)],[r*W+c0]);if(!m)return null;mv.push(...m);locked[r*W+c0]=1}
   const m=pPlace(t,W,H,locked,[gv(H-2,c0),gv(H-1,c0)],[(H-2)*W+c0,(H-1)*W+c0]);if(!m)return null;mv.push(...m);locked[(H-2)*W+c0]=locked[(H-1)*W+c0]=1;c0++}
  else{const s=pSub(t,W,H,r0,c0,[[1,400000]]);if(!s)return null;mv.push(...s);return mv}}}
function pSolvable(t,W,H){const a=[...t].filter(x=>x);let inv=0;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)if(a[i]>a[j])inv++;if(W%2)return inv%2===0;const rb=H-(t.indexOf(0)/W|0);return(inv+rb)%2===1}
function pScramble(W,H){const n=W*H;let t;do{t=new Uint8Array(n);const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}a.forEach((v,i)=>t[i]=v);
  if(!pSolvable(t,W,H)){let i=0;while(!t[i])i++;let j=i+1;while(!t[j])j++;[t[i],t[j]]=[t[j],t[i]]}}while(t.every((v,i)=>i===n-1?!v:v===i+1)||pH(t,W,H)<n);return t}
let PIC=null;
function picture(){if(PIC)return PIC;const S=600,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
 let g=x.createLinearGradient(0,0,0,320);g.addColorStop(0,'#ff9a55');g.addColorStop(.45,'#ffd27e');g.addColorStop(1,'#9fd8ea');x.fillStyle=g;x.fillRect(0,0,S,320);
 g=x.createRadialGradient(410,200,10,410,200,150);g.addColorStop(0,'rgba(255,250,215,1)');g.addColorStop(.35,'rgba(255,214,120,.85)');g.addColorStop(1,'rgba(255,190,110,0)');x.fillStyle=g;x.fillRect(240,40,340,300);
 x.fillStyle='#fff4c9';x.beginPath();x.arc(410,200,52,0,7);x.fill();
 x.fillStyle='rgba(255,255,255,.75)';for(const[cx,cy,w]of[[110,80,90],[180,120,60],[520,70,70]]){x.beginPath();x.ellipse(cx,cy,w,w*.22,0,0,7);x.fill()}
 g=x.createLinearGradient(0,300,0,430);g.addColorStop(0,'#2c7fae');g.addColorStop(1,'#56b8cf');x.fillStyle=g;x.fillRect(0,300,S,130);
 x.fillStyle='rgba(255,236,170,.75)';for(let i=0;i<9;i++){x.fillRect(370-i*4,312+i*12,80+i*8,4)}
 x.strokeStyle='rgba(255,255,255,.5)';x.lineWidth=3;for(let i=0;i<14;i++){x.beginPath();const yy=320+(i%5)*22,xx=(i*83)%600;x.moveTo(xx,yy);x.quadraticCurveTo(xx+15,yy-6,xx+30,yy);x.stroke()}
 // boat
 x.fillStyle='#7a3b1d';x.beginPath();x.moveTo(190,350);x.lineTo(280,350);x.lineTo(262,372);x.lineTo(206,372);x.closePath();x.fill();x.fillStyle='#fffaf0';x.beginPath();x.moveTo(232,348);x.lineTo(232,262);x.lineTo(282,344);x.closePath();x.fill();x.fillStyle='#e0634f';x.beginPath();x.moveTo(228,348);x.lineTo(228,282);x.lineTo(196,344);x.closePath();x.fill();
 g=x.createLinearGradient(0,420,0,600);g.addColorStop(0,'#f3dca5');g.addColorStop(1,'#d9b678');x.fillStyle=g;x.beginPath();x.moveTo(0,440);x.quadraticCurveTo(300,405,600,438);x.lineTo(600,600);x.lineTo(0,600);x.fill();
 x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=5;x.beginPath();x.moveTo(0,441);x.quadraticCurveTo(300,406,600,439);x.stroke();
 // wooden tower with flag
 x.fillStyle='#6b4423';for(const px of[60,170])x.fillRect(px,250,16,290);x.fillStyle='#8a5a2e';x.fillRect(48,250,140,20);x.fillRect(48,380,140,16);
 x.strokeStyle='#6b4423';x.lineWidth=9;x.beginPath();x.moveTo(68,270);x.lineTo(178,380);x.moveTo(178,270);x.lineTo(68,380);x.stroke();
 x.fillStyle='#4a2f17';x.fillRect(115,150,6,102);x.fillStyle='#ff8a2a';x.beginPath();x.moveTo(121,152);x.lineTo(185,172);x.lineTo(121,194);x.closePath();x.fill();
 // palm
 x.strokeStyle='#5a3a1e';x.lineWidth=16;x.lineCap='round';x.beginPath();x.moveTo(520,560);x.quadraticCurveTo(540,450,500,330);x.stroke();
 x.fillStyle='#2f8a3c';for(const a of[-2.7,-2.1,-1.5,-.9,-.3,.3]){x.save();x.translate(500,330);x.rotate(a);x.beginPath();x.ellipse(60,0,64,14,0,0,7);x.fill();x.restore()}
 x.fillStyle='#7a4a24';for(const[cx,cy]of[[492,342],[510,346],[500,356]]){x.beginPath();x.arc(cx,cy,9,0,7);x.fill()}
 // ring buoy, shells, footprints
 x.lineWidth=18;x.strokeStyle='#ff5a3a';x.beginPath();x.arc(300,520,34,0,7);x.stroke();x.strokeStyle='#fff';x.lineWidth=18;for(const a of[0,1.57,3.14,4.71]){x.beginPath();x.arc(300,520,34,a-.25,a+.25);x.stroke()}
 x.fillStyle='#e98fb0';x.beginPath();x.arc(410,560,12,Math.PI,0);x.fill();x.fillStyle='#fff7e6';x.beginPath();x.arc(120,575,9,Math.PI,0);x.fill();
 x.fillStyle='rgba(150,110,60,.35)';for(let i=0;i<6;i++){x.beginPath();x.ellipse(200+i*22,470+i*13+(i%2)*10,6,10,.4,0,7);x.fill()}
 PIC=c.toDataURL('image/jpeg',.9);return PIC}
let APIC=null;
/* picture for the yellow 5×4 board (original drawing, not the show's logo): a ship's wheel with a wooden sign, sunset over the sea */
function arenaPic(){if(APIC)return APIC;const WD=1000,HD=800,c=document.createElement('canvas');c.width=WD;c.height=HD;const x=c.getContext('2d');
 // my own drawing: a beach obstacle course at dusk (tower with a climbing net, zip line with a sign, rings, balloon, island with a lighthouse, sandcastle)
 let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;const hz=470,sx=725;
 const shore=X=>612+14*Math.sin(X/150+.6)+7*Math.sin(X/57);
 const FONT='system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif';
 // dusk sky: deep blue, violet, coral, gold at the horizon
 let g=x.createLinearGradient(0,0,0,hz);g.addColorStop(0,'#16204a');g.addColorStop(.3,'#3a3a78');g.addColorStop(.56,'#8c5390');g.addColorStop(.8,'#ec7a6a');g.addColorStop(1,'#ffc76c');x.fillStyle=g;x.fillRect(0,0,WD,hz);
 for(let i=0;i<80;i++){const yy=rnd()*200,xx=rnd()*WD,r=.6+rnd()*1.5;x.fillStyle=`rgba(255,250,235,${((.35+rnd()*.6)*(1-yy/215)).toFixed(3)})`;x.beginPath();x.arc(xx,yy,r,0,7);x.fill()}
 // thin moon
 const mc=document.createElement('canvas');mc.width=mc.height=90;const m=mc.getContext('2d');m.fillStyle='#fff1c8';m.beginPath();m.arc(45,45,27,0,7);m.fill();m.globalCompositeOperation='destination-out';m.beginPath();m.arc(57,36,25,0,7);m.fill();
 x.save();x.shadowColor='rgba(255,240,200,.8)';x.shadowBlur=20;x.drawImage(mc,262,14);x.restore();
 // soft lit clouds
 for(let i=0;i<30;i++){const yy=150+rnd()*270,xx=rnd()*WD,w=60+rnd()*180,h=5+rnd()*11,t=(yy-150)/270;x.fillStyle=`rgba(255,${150+t*70|0},${170-t*60|0},${(.12+rnd()*.2).toFixed(3)})`;x.beginPath();x.ellipse(xx,yy,w,h,0,0,7);x.fill()}
 // sun glow and the setting sun
 g=x.createRadialGradient(sx,hz,10,sx,hz,400);g.addColorStop(0,'rgba(255,238,180,.9)');g.addColorStop(.3,'rgba(255,190,110,.38)');g.addColorStop(1,'rgba(255,150,90,0)');x.fillStyle=g;x.fillRect(0,60,WD,hz-60);
 x.save();x.beginPath();x.rect(0,0,WD,hz);x.clip();g=x.createRadialGradient(sx,hz,6,sx,hz,66);g.addColorStop(0,'#fffbe6');g.addColorStop(.65,'#ffe08a');g.addColorStop(1,'#ffb050');x.fillStyle=g;x.beginPath();x.arc(sx,hz,66,0,7);x.fill();x.restore();
 // far island with a lighthouse
 x.fillStyle='#5f3f78';x.beginPath();x.moveTo(420,hz);x.quadraticCurveTo(455,hz-30,500,hz-27);x.quadraticCurveTo(545,hz-44,600,hz);x.closePath();x.fill();
 x.fillStyle='#fbf3e6';x.beginPath();x.moveTo(503,hz-34);x.lineTo(517,hz-34);x.lineTo(514,hz-86);x.lineTo(506,hz-86);x.closePath();x.fill();
 x.fillStyle='#e0473a';x.fillRect(504.5,hz-50,11.5,8);x.fillRect(505.6,hz-70,9.2,8);
 x.fillStyle='#3a2a44';x.fillRect(503,hz-92,14,6);x.beginPath();x.moveTo(503,hz-92);x.lineTo(510,hz-101);x.lineTo(517,hz-92);x.closePath();x.fill();
 g=x.createRadialGradient(510,hz-89,1,510,hz-89,34);g.addColorStop(0,'rgba(255,245,180,.95)');g.addColorStop(1,'rgba(255,230,150,0)');x.fillStyle=g;x.beginPath();x.arc(510,hz-89,34,0,7);x.fill();
 x.fillStyle='rgba(255,240,170,.22)';x.beginPath();x.moveTo(510,hz-89);x.lineTo(400,hz-112);x.lineTo(400,hz-80);x.closePath();x.fill();
 // sea reflecting the sky
 g=x.createLinearGradient(0,hz,0,640);g.addColorStop(0,'#8a5f98');g.addColorStop(.3,'#4a4f8c');g.addColorStop(.75,'#255a83');g.addColorStop(1,'#2c8592');x.fillStyle=g;x.fillRect(0,hz,WD,HD-hz);
 for(let i=0;i<13;i++){const yy=hz+6+i*10.5,w=124-i*6+rnd()*26;x.fillStyle=`rgba(255,${200+rnd()*40|0},120,${(.78-i*.045).toFixed(3)})`;x.fillRect(sx-w/2+(rnd()-.5)*30,yy,w,3.5+rnd()*2.5)}
 x.strokeStyle='rgba(255,215,200,.3)';x.lineWidth=2;for(let i=0;i<46;i++){const yy=hz+10+rnd()*125,xx=rnd()*WD,l=10+rnd()*30;x.beginPath();x.moveTo(xx,yy);x.quadraticCurveTo(xx+l/2,yy-3,xx+l,yy);x.stroke()}
 // small sailing boat
 x.save();x.translate(-12,0);x.fillStyle='rgba(20,20,50,.28)';x.fillRect(298,563,96,4);x.fillRect(312,571,70,3);
 x.fillStyle='#2a2342';x.beginPath();x.moveTo(288,540);x.lineTo(404,540);x.lineTo(390,560);x.lineTo(302,560);x.closePath();x.fill();x.strokeStyle='#ffb27a';x.lineWidth=2;x.beginPath();x.moveTo(288,540);x.lineTo(404,540);x.stroke();
 x.strokeStyle='#2a2342';x.lineWidth=4;x.beginPath();x.moveTo(342,540);x.lineTo(342,448);x.stroke();
 g=x.createLinearGradient(346,460,396,536);g.addColorStop(0,'#fff0d6');g.addColorStop(1,'#f5a36e');x.fillStyle=g;x.beginPath();x.moveTo(346,452);x.quadraticCurveTo(384,488,394,536);x.lineTo(346,536);x.closePath();x.fill();
 g=x.createLinearGradient(304,480,338,536);g.addColorStop(0,'#ffd9b0');g.addColorStop(1,'#e07c56');x.fillStyle=g;x.beginPath();x.moveTo(338,468);x.lineTo(338,536);x.lineTo(304,536);x.closePath();x.fill();x.restore();
 // sand and the surf line
 x.beginPath();x.moveTo(0,HD);for(let X=0;X<=WD;X+=10)x.lineTo(X,shore(X));x.lineTo(WD,HD);x.closePath();g=x.createLinearGradient(0,590,0,HD);g.addColorStop(0,'#c39a68');g.addColorStop(.13,'#ecca90');g.addColorStop(1,'#d5a365');x.fillStyle=g;x.fill();
 x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=4;x.beginPath();for(let X=0;X<=WD;X+=10){const Y=shore(X)-2;X?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke();
 x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;x.beginPath();for(let X=0;X<=WD;X+=10){const Y=shore(X)-12+3*Math.sin(X/23);X?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke();
 for(let i=0;i<1100;i++){const xx=rnd()*WD,yy=600+rnd()*200;if(yy<shore(xx)+5)continue;x.fillStyle=rnd()<.5?'rgba(150,100,55,.25)':'rgba(255,246,220,.4)';x.fillRect(xx,yy,2,2)}
 // footprints across the sand
 x.fillStyle='rgba(140,92,48,.32)';for(let i=0;i<14;i++){const fx=560+i*31,fy=790-i*9+(i%2?8:-8);x.beginPath();x.ellipse(fx,fy,7,4,-.3,0,7);x.fill()}
 const ink='#1d1830';x.lineCap='round';x.lineJoin='round';
 // lattice tower on the left with a flag
 x.strokeStyle=ink;x.fillStyle=ink;x.lineWidth=11;for(const lx of[48,170]){x.beginPath();x.moveTo(lx,132);x.lineTo(lx,708);x.stroke()}
 x.lineWidth=5;for(let y=136;y<700;y+=72){x.beginPath();x.moveTo(48,y);x.lineTo(170,y);x.stroke();x.beginPath();x.moveTo(48,y);x.lineTo(170,y+72);x.moveTo(170,y);x.lineTo(48,y+72);x.stroke()}
 x.fillRect(28,118,184,16);x.lineWidth=4;x.beginPath();x.moveTo(28,96);x.lineTo(212,96);x.stroke();for(const px of[30,80,130,180,210]){x.beginPath();x.moveTo(px,96);x.lineTo(px,120);x.stroke()}
 x.lineWidth=5;x.beginPath();x.moveTo(58,118);x.lineTo(58,22);x.stroke();
 x.fillStyle='#ffcf4a';x.beginPath();x.moveTo(60,24);x.quadraticCurveTo(88,14,112,30);x.quadraticCurveTo(136,46,158,36);x.lineTo(150,62);x.quadraticCurveTo(128,72,104,58);x.quadraticCurveTo(82,46,60,58);x.closePath();x.fill();
 x.fillStyle='#e8a92e';x.beginPath();x.moveTo(60,44);x.quadraticCurveTo(84,34,106,46);x.quadraticCurveTo(128,58,152,50);x.lineTo(150,62);x.quadraticCurveTo(128,72,104,58);x.quadraticCurveTo(82,46,60,58);x.closePath();x.fill();
 for(const lx of[48,170]){x.fillStyle='rgba(120,80,40,.35)';x.beginPath();x.ellipse(lx,708,22,6,0,0,7);x.fill()}
 // climbing net from the tower down to the sand
 const A=[170,400],B=[170,655],C=[352,664],P=(u,v)=>[A[0]+u*(B[0]-A[0])+v*(C[0]-A[0]),A[1]+u*(B[1]-A[1])+v*(C[1]-A[1])];
 const netLines=()=>{for(let k=1;k<=8;k++){const u=k/8;let p=P(u,0),q=P(u,1-u);x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(q[0],q[1]);x.stroke();const v=k/8;p=P(0,v);q=P(1-v,v);x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(q[0],q[1]);x.stroke()}let p=P(0,0),q=P(0,1);x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(q[0],q[1]);x.stroke()};
 x.strokeStyle=ink;x.lineWidth=5;netLines();x.strokeStyle='#d9b27a';x.lineWidth=1.6;netLines();
 x.fillStyle='#5a3b22';x.fillRect(346,646,12,30);
 // zip line from the tower to the ring posts, with a sign hanging from it
 const R0=[190,128],R1=[852,158],RC=[520,250],rope=t=>[(1-t)*(1-t)*R0[0]+2*(1-t)*t*RC[0]+t*t*R1[0],(1-t)*(1-t)*R0[1]+2*(1-t)*t*RC[1]+t*t*R1[1]];
 const ropeAt=X=>{let lo=0,hi=1;for(let i=0;i<40;i++){const mid=(lo+hi)/2;if(rope(mid)[0]<X)lo=mid;else hi=mid}return rope(lo)[1]};
 x.strokeStyle='#241d38';x.lineWidth=4;x.beginPath();x.moveTo(R0[0],R0[1]);x.quadraticCurveTo(RC[0],RC[1],R1[0],R1[1]);x.stroke();
 // pulley handle on the zip line
 {const t=.9,p=rope(t);x.fillStyle='#ffcf4a';x.beginPath();x.arc(p[0],p[1],8,0,7);x.fill();x.strokeStyle='#241d38';x.lineWidth=3;x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0]-4,p[1]+40);x.moveTo(p[0]-22,p[1]+40);x.lineTo(p[0]+14,p[1]+40);x.stroke()}
 const SX0=250,SX1=700,SY0=226,SY1=350;
 x.strokeStyle='#3a2a1a';x.lineWidth=3;for(const hx of[300,650]){x.beginPath();x.moveTo(hx,ropeAt(hx));x.lineTo(hx,SY0+10);x.stroke()}
 x.fillStyle='rgba(10,10,30,.3)';x.beginPath();x.roundRect(SX0+8,SY0+10,SX1-SX0,SY1-SY0,12);x.fill();
 g=x.createLinearGradient(0,SY0,0,SY1);g.addColorStop(0,'#3a9aa0');g.addColorStop(1,'#256e78');x.fillStyle=g;x.beginPath();x.roundRect(SX0,SY0,SX1-SX0,SY1-SY0,12);x.fill();
 x.strokeStyle='rgba(10,40,50,.45)';x.lineWidth=2;for(const yy of[SY0+44,SY0+88]){x.beginPath();x.moveTo(SX0+6,yy);x.lineTo(SX1-6,yy);x.stroke()}
 x.strokeStyle='rgba(255,255,255,.12)';x.lineWidth=1.5;for(let i=0;i<22;i++){const yy=SY0+8+rnd()*(SY1-SY0-16),xx=SX0+10+rnd()*(SX1-SX0-120),l=40+rnd()*100;x.beginPath();x.moveTo(xx,yy);x.quadraticCurveTo(xx+l/2,yy+(rnd()-.5)*4,xx+l,yy);x.stroke()}
 x.strokeStyle='#123f46';x.lineWidth=5;x.beginPath();x.roundRect(SX0,SY0,SX1-SX0,SY1-SY0,12);x.stroke();
 for(const [nx,ny] of[[SX0+16,SY0+14],[SX1-16,SY0+14],[SX0+16,SY1-14],[SX1-16,SY1-14]]){x.fillStyle='#cfd6d8';x.beginPath();x.arc(nx,ny,5,0,7);x.fill();x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.arc(nx+1,ny+1,2,0,7);x.fill()}
 {const L1='ПЪЗЕЛИТЕ',L2='НА ВОЛЯТА';let fs=60;x.textAlign='center';x.textBaseline='middle';do{x.font=`900 ${fs}px ${FONT}`;if(Math.max(x.measureText(L1).width,x.measureText(L2).width)<=SX1-SX0-70)break;fs-=2}while(fs>20);
  const mx=(SX0+SX1)/2;x.lineWidth=7;x.strokeStyle='#0f343a';x.strokeText(L1,mx,SY0+40);x.strokeText(L2,mx,SY1-38);x.fillStyle='#fff3d6';x.fillText(L1,mx,SY0+40);x.fillText(L2,mx,SY1-38)}
 // ring posts on the right
 x.strokeStyle=ink;x.lineWidth=12;for(const px of[852,978]){x.beginPath();x.moveTo(px,150);x.lineTo(px,712);x.stroke()}
 x.lineWidth=10;x.beginPath();x.moveTo(836,160);x.lineTo(994,160);x.stroke();x.lineWidth=5;x.beginPath();x.moveTo(852,250);x.lineTo(978,320);x.moveTo(978,250);x.lineTo(852,320);x.stroke();
 for(const [rx,L] of[[884,92],[915,122],[946,100]]){x.strokeStyle='#2c2440';x.lineWidth=3;x.beginPath();x.moveTo(rx,164);x.lineTo(rx,164+L);x.stroke();x.lineWidth=6;x.strokeStyle=ink;x.beginPath();x.arc(rx,164+L+15,15,0,7);x.stroke();x.lineWidth=2;x.strokeStyle='#ffcf4a';x.beginPath();x.arc(rx,164+L+15,15,3.6,5.2);x.stroke()}
 for(const px of[852,978]){x.fillStyle='rgba(120,80,40,.35)';x.beginPath();x.ellipse(px,712,22,6,0,0,7);x.fill()}
 // hot-air balloon
 {const bx=505,by=82;x.save();x.beginPath();x.moveTo(bx,by+70);x.bezierCurveTo(bx-30,by+52,bx-56,by+20,bx-52,by-10);x.bezierCurveTo(bx-48,by-50,bx+48,by-50,bx+52,by-10);x.bezierCurveTo(bx+56,by+20,bx+30,by+52,bx,by+70);x.closePath();x.fillStyle='#ff6b5a';x.fill();x.clip();
  x.fillStyle='#ffd25a';x.beginPath();x.ellipse(bx,by+8,38,72,0,0,7);x.fill();x.fillStyle='#3fb5a8';x.beginPath();x.ellipse(bx,by+8,22,72,0,0,7);x.fill();x.fillStyle='#fff3e0';x.beginPath();x.ellipse(bx,by+8,8,72,0,0,7);x.fill();
  g=x.createRadialGradient(bx-20,by-22,4,bx,by,80);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(40,20,60,.35)');x.fillStyle=g;x.fillRect(bx-60,by-60,120,140);x.restore();
  x.strokeStyle='#3a2a1a';x.lineWidth=2;x.beginPath();x.moveTo(bx-12,by+66);x.lineTo(bx-10,by+86);x.moveTo(bx+12,by+66);x.lineTo(bx+10,by+86);x.stroke();x.fillStyle='#7a4a26';x.fillRect(bx-13,by+86,26,17);x.fillStyle='#5a3418';x.fillRect(bx-13,by+86,26,4)}
 // gulls
 x.strokeStyle='#2a2040';x.lineWidth=3;for(const [gx,gy,s] of[[668,62,1],[716,96,.8],[772,54,1.1],[905,92,.9]]){x.beginPath();x.moveTo(gx-14*s,gy-5*s);x.quadraticCurveTo(gx-6*s,gy-10*s,gx,gy);x.quadraticCurveTo(gx+6*s,gy-10*s,gx+14*s,gy-5*s);x.stroke()}
 // starfish
 {const fx=112,fy=752;x.fillStyle='#f07a4a';x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?11:30;x.lineTo(fx+r*Math.cos(a),fy+r*Math.sin(a)*.8)}x.closePath();x.fill();x.fillStyle='#ffd0a0';for(let i=0;i<5;i++){const a=-Math.PI/2+i*2*Math.PI/5;for(const d of[7,15]){x.beginPath();x.arc(fx+d*Math.cos(a),fy+d*Math.sin(a)*.8,2,0,7);x.fill()}}}
 // ring buoy lying on the sand
 {x.fillStyle='rgba(120,80,40,.35)';x.beginPath();x.ellipse(292,752,52,20,0,0,7);x.fill();x.save();x.translate(286,742);x.scale(1,.45);x.lineWidth=17;x.strokeStyle='#e23a2c';x.beginPath();x.arc(0,0,40,0,7);x.stroke();x.strokeStyle='#fff4ea';for(const a of[0,1.57,3.14,4.71]){x.beginPath();x.arc(0,0,40,a-.3,a+.3);x.stroke()}x.restore()}
 // sandcastle
 {const cx0=500,base=772;x.fillStyle='rgba(120,80,40,.3)';x.beginPath();x.ellipse(cx0,base,80,10,0,0,7);x.fill();x.fillStyle='#e2b46e';x.fillRect(cx0-66,base-44,132,44);x.fillRect(cx0-74,base-84,40,84);x.fillRect(cx0+34,base-84,40,84);x.fillRect(cx0-20,base-104,40,104);
  for(const [tx,ty,tw] of[[cx0-74,base-84,40],[cx0+34,base-84,40],[cx0-20,base-104,40],[cx0-66,base-44,132]])for(let k=0;k<tw;k+=13.4){x.fillRect(tx+k,ty-9,8,9)}
  x.fillStyle='#b98549';x.fillRect(cx0-8,base-26,16,26);x.fillRect(cx0-58,base-64,8,12);x.fillRect(cx0+50,base-64,8,12);x.fillRect(cx0-4,base-84,8,12);
  x.fillStyle='rgba(120,75,35,.22)';x.fillRect(cx0+18,base-104,2,104);x.fillRect(cx0+72,base-84,2,84);
  x.strokeStyle='#3a2a1a';x.lineWidth=2;x.beginPath();x.moveTo(cx0,base-113);x.lineTo(cx0,base-140);x.stroke();x.fillStyle='#3fb5a8';x.beginPath();x.moveTo(cx0,base-140);x.lineTo(cx0+20,base-134);x.lineTo(cx0,base-127);x.closePath();x.fill()}
 // bucket and spade
 {const bx=700,by=748;x.fillStyle='rgba(120,80,40,.3)';x.beginPath();x.ellipse(bx+6,by+28,42,8,0,0,7);x.fill();x.fillStyle='#2fa7b0';x.beginPath();x.moveTo(bx-26,by-22);x.lineTo(bx+26,by-22);x.lineTo(bx+20,by+28);x.lineTo(bx-20,by+28);x.closePath();x.fill();x.fillStyle='#24848c';x.fillRect(bx-27,by-26,54,7);
  x.strokeStyle='#1d5f66';x.lineWidth=3;x.beginPath();x.arc(bx,by-18,24,Math.PI*1.05,Math.PI*1.95);x.stroke();
  x.strokeStyle='#ffcf4a';x.lineWidth=5;x.beginPath();x.moveTo(bx+40,by+24);x.lineTo(bx+64,by-30);x.stroke();x.fillStyle='#ff6b5a';x.beginPath();x.moveTo(bx+30,by+18);x.lineTo(bx+50,by+26);x.lineTo(bx+42,by+44);x.lineTo(bx+24,by+36);x.closePath();x.fill()}
 // shells
 for(const [px,py,col] of[[236,700,'#ffe2e0'],[410,712,'#fff3df'],[620,782,'#ffd6c8'],[905,760,'#fff3df'],[860,690,'#ffe2e0'],[60,668,'#fff3df']]){x.fillStyle=col;x.beginPath();x.moveTo(px-8,py+5);x.quadraticCurveTo(px,py-10,px+8,py+5);x.closePath();x.fill();x.strokeStyle='rgba(150,100,80,.5)';x.lineWidth=1;for(const d of[-4,0,4]){x.beginPath();x.moveTo(px,py+5);x.lineTo(px+d,py-3);x.stroke()}}
 // soft vignette
 g=x.createRadialGradient(WD/2,HD/2,HD*.42,WD/2,HD/2,HD*.85);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(10,6,25,.3)');x.fillStyle=g;x.fillRect(0,0,WD,HD);
 APIC=c.toDataURL('image/jpeg',.9);return APIC}
let PLY=null;
/* laser-engraved plywood picture: an iron gate with an emblem in the middle (original drawing) */
function plyPic(){if(PLY)return PLY;const S=600,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');
 let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
 let g=x.createLinearGradient(0,0,S,S);g.addColorStop(0,'#f4e5c6');g.addColorStop(.5,'#eed8b1');g.addColorStop(1,'#e5c99c');x.fillStyle=g;x.fillRect(0,0,S,S);
 x.lineWidth=1;for(let i=0;i<110;i++){const y0=rnd()*S,a=3+rnd()*9,f=.004+rnd()*.008,ph=rnd()*6;x.strokeStyle=`rgba(${150+rnd()*40|0},${95+rnd()*30|0},45,${.05+rnd()*.07})`;x.beginPath();for(let xx=0;xx<=S;xx+=10){const yy=y0+Math.sin(xx*f+ph)*a;xx?x.lineTo(xx,yy):x.moveTo(xx,yy)}x.stroke()}
 for(const[kx,ky]of[[132,468],[468,112],[300,585]])for(let r=3;r<24;r+=4){x.strokeStyle='rgba(135,85,35,.13)';x.beginPath();x.ellipse(kx,ky,r*1.9,r*.7,0,0,7);x.stroke()}
 const ink='#4a2711';x.strokeStyle=ink;x.fillStyle=ink;x.lineCap='round';x.lineJoin='round';x.shadowColor='rgba(120,60,15,.55)';x.shadowBlur=2.5;
 const L=(w,pts)=>{x.lineWidth=w;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke()};
 const ring=(cx,cy,r,w)=>{x.lineWidth=w;x.beginPath();x.arc(cx,cy,r,0,7);x.stroke()};
 // spiral that starts at angle a0 on radius r and winds inward (dir 1 = clockwise on screen)
 const spiral=(cx,cy,r,a0,turn,dir,w)=>{x.lineWidth=w;x.beginPath();for(let i=0;i<=48;i++){const t=i/48,an=a0+dir*t*turn,rr=r*(1-t*.8);const px=cx+Math.cos(an)*rr,py=cy+Math.sin(an)*rr;i?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()};
 const rrect=(a,b,w,h,r,lw)=>{x.lineWidth=lw;x.beginPath();x.roundRect(a,b,w,h,r);x.stroke()};
 // outer border
 rrect(10,10,580,580,22,4);rrect(19,19,562,562,16,1.5);
 // top frieze: running scroll wave
 L(3,[[30,34],[570,34]]);L(3,[[30,74],[570,74]]);
 for(let k=0;k<9;k++){const cx=48+k*63,up=k%2===0;x.lineWidth=2.6;x.beginPath();x.moveTo(cx-31,54);x.bezierCurveTo(cx-18,54,cx-12,up?40:68,cx,up?44:64);x.stroke();
  spiral(cx+6,54+(up?-1:1)*3,12,up?Math.PI*1.15:Math.PI*.85,Math.PI*1.7,up?1:-1,2.6)}
 // a gate wing: frame, bars, column of lyre scrolls, cross bar with rosette, ring handle
 function wing(x0,mir){const X=v=>mir?600-v:v;
  rrect(Math.min(X(40),X(196)),86,156,476,6,4);
  for(const b of[62,84,152,174])L(3,[[X(b),90],[X(b),558]]);
  for(let k=0;k<6;k++){const cy=128+k*78+(k>2?14:0),cx=X(118);
   for(const s of[-1,1]){x.lineWidth=2.6;x.beginPath();x.moveTo(cx,cy-34);x.bezierCurveTo(cx+s*30,cy-36,cx+s*34,cy-6,cx+s*16,cy+4);x.stroke();
    spiral(cx+s*20,cy-6,11,s>0?Math.PI*.6:Math.PI*.4,Math.PI*1.8,s>0?-1:1,2.4);
    x.beginPath();x.moveTo(cx,cy+34);x.bezierCurveTo(cx+s*22,cy+30,cx+s*24,cy+16,cx+s*12,cy+12);x.stroke()}
   ring(cx,cy+34,3.5,2)}
  // cross bar with rosette
  L(4,[[X(40),330],[X(196),330]]);L(2,[[X(40),340],[X(196),340]]);
  x.fillStyle=ink;x.beginPath();x.arc(X(118),335,11,0,7);x.fill();x.fillStyle='#efd8b0';x.beginPath();x.arc(X(118),335,5,0,7);x.fill();x.fillStyle=ink;
  for(let p=0;p<8;p++){const an=p*Math.PI/4;x.beginPath();x.ellipse(X(118)+Math.cos(an)*18,335+Math.sin(an)*18,6,2.6,an,0,7);x.fill()}
  // spear tips along the top
  for(const b of[62,84,152,174]){x.beginPath();x.moveTo(X(b),92);x.lineTo(X(b)-5,104);x.lineTo(X(b)+5,104);x.closePath();x.fill()}
  // ring handle on the inner edge
  ring(X(186),300,10,3);x.beginPath();x.arc(X(186),284,4,0,7);x.fill()}
 wing(40,false);wing(40,true);
 // middle: hinge plates
 for(const yy of[150,470]){x.fillRect(196,yy-6,12,12);x.fillRect(392,yy-6,12,12)}
 // emblem (original): double ring, rope band, text, rings and a star
 const ex=300,ey=196;x.fillStyle='rgba(74,39,17,.08)';x.beginPath();x.arc(ex,ey,98,0,7);x.fill();x.fillStyle=ink;
 ring(ex,ey,98,5);ring(ex,ey,90,2);ring(ex,ey,62,2);ring(ex,ey,56,4);
 // rope: short slanted ticks round the lower half
 x.lineWidth=2.4;for(let a=.15;a<Math.PI-.1;a+=.105){const c1=Math.cos(a),s1=Math.sin(a);x.beginPath();x.moveTo(ex+Math.cos(a-.05)*66,ey+Math.sin(a-.05)*66);x.lineTo(ex+Math.cos(a+.05)*86,ey+Math.sin(a+.05)*86);x.stroke()}
 // text on the upper arc
 x.font='bold 15px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';const txt='ПЪЗЕЛИТЕ НА ВОЛЯТА';const span=Math.PI*.92,st=-Math.PI/2-span/2;
 [...txt].forEach((ch,i)=>{const an=st+span*(i+.5)/txt.length;x.save();x.translate(ex+Math.cos(an)*76,ey+Math.sin(an)*76);x.rotate(an+Math.PI/2);x.fillText(ch,0,0);x.restore()});
 for(const s of[-1,1]){x.beginPath();x.arc(ex+s*80,ey+8,3,0,7);x.fill()}
 // inside: star, straps and two gymnastic rings
 x.beginPath();for(let i=0;i<10;i++){const r=i%2?6.5:16,an=-Math.PI/2+i*Math.PI/5;x.lineTo(ex+Math.cos(an)*r,ey-22+Math.sin(an)*r)}x.closePath();x.fill();
 L(3,[[ex-26,ey-46],[ex-22,ey+8]]);L(3,[[ex+26,ey-46],[ex+22,ey+8]]);ring(ex-22,ey+21,13,4);ring(ex+22,ey+21,13,4);
 L(2,[[ex-44,ey+46],[ex+44,ey+46]]);
 // doorway below the emblem: arch, bars, lock plate with keyhole
 x.lineWidth=4;x.beginPath();x.moveTo(232,562);x.lineTo(232,372);x.arc(300,372,68,Math.PI,0);x.lineTo(368,562);x.stroke();
 x.lineWidth=2;x.beginPath();x.moveTo(242,562);x.lineTo(242,372);x.arc(300,372,58,Math.PI,0);x.lineTo(358,562);x.stroke();
 for(const b of[263,286,314,337]){const top=372-Math.sqrt(Math.max(0,58*58-(b-300)**2));L(2.4,[[b,top+3],[b,558]])}
 x.fillStyle='#efd8b0';x.fillRect(272,402,56,84);x.fillStyle=ink;rrect(272,402,56,84,6,3);
 x.beginPath();x.arc(300,432,9,0,7);x.fill();x.beginPath();x.moveTo(295,436);x.lineTo(305,436);x.lineTo(309,462);x.lineTo(291,462);x.closePath();x.fill();
 for(const[a,b]of[[279,409],[321,409],[279,479],[321,479]]){x.beginPath();x.arc(a,b,2.6,0,7);x.fill()}
 L(4,[[242,520],[358,520]]);for(let k=0;k<4;k++){x.beginPath();x.arc(256+k*29,540,6,0,7);x.lineWidth=2;x.stroke()}
 // little stars in the arch corners
 for(const[a,b]of[[222,318],[378,318]]){x.beginPath();for(let i=0;i<10;i++){const r=i%2?3.5:8,an=-Math.PI/2+i*Math.PI/5;x.lineTo(a+Math.cos(an)*r,b+Math.sin(an)*r)}x.closePath();x.fill()}
 // bottom ground band with diamonds
 L(3,[[30,566],[570,566]]);for(let k=0;k<22;k++){const cx=42+k*24.8;x.beginPath();x.moveTo(cx,571);x.lineTo(cx+6,577);x.lineTo(cx,583);x.lineTo(cx-6,577);x.closePath();x.fill()}
 x.shadowBlur=0;PLY=c.toDataURL('image/jpeg',.92);return PLY}
/* the player's own picture: stays in this browser only */
function readPic(f,cb,ar=1){const crop=src=>new Promise(res=>{const im=new Image();im.onload=()=>{try{const w=im.naturalWidth,h=im.naturalHeight;if(!w||!h){res(null);return}const cw=Math.min(w,h*ar),ch=cw/ar,OW=ar>1?750:600,OH=Math.round(OW/ar),c=document.createElement('canvas');c.width=OW;c.height=OH;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,OW,OH);x.drawImage(im,(w-cw)/2,(h-ch)/2,cw,ch,0,0,OW,OH);res(c.toDataURL('image/jpeg',.86))}catch(e){res(null)}};im.onerror=()=>res(null);im.src=src});
 let url=null;try{url=URL.createObjectURL(f)}catch(e){}
 (url?crop(url):Promise.resolve(null)).then(d=>{if(url)URL.revokeObjectURL(url);if(d){cb(d);return}
  try{const r=new FileReader();r.onload=()=>crop(r.result).then(cb);r.onerror=()=>cb(null);r.readAsDataURL(f)}catch(e){cb(null)}})}
const ROWC=['#e4572e','#f3a712','#4fb53b','#2f7fd0','#8a5cd0'];
function mountSlide(view,meta){
 const PM=meta.id==='slide-ply',YM=meta.id==='slide54';
 const KN=PM?'slNp':'slN',KS=YM?'slSkinY':PM?'slSkinP':'slSkin',KR=YM?'slRecY_':PM?'slRecP_':'slRec_',KO=YM?'pv:slOwnPicY':'pv:slOwnPic',KNM=YM?'slNumsY':'slNums';
 let N=PV.store.get(KN,PM?3:4);if(![3,4,5].includes(N))N=PM?3:4;
 let W=YM?5:N,H=YM?4:N;const AR=YM?5/4:1;
 let ownPic=null;try{ownPic=localStorage.getItem(KO)}catch(e){}
 const SKS=YM?['arena','wood','rows','own']:['wood','pic','rows','ply','own'],SK0=YM?'arena':PM?'ply':'wood';
 let skin=PV.store.get(KS,SK0);if(!SKS.includes(skin)||(skin==='own'&&!ownPic))skin=SK0;let nums=PV.store.get(KNM,!YM),numsOwn=PV.store.get('slNumsOwn',false),snd=PV.store.get('slSnd',true);
 const isPic=()=>skin==='pic'||skin==='ply'||skin==='own'||skin==='arena',showNums=()=>skin==='own'?numsOwn:nums,recKey=()=>KR+(YM?W+'x'+H:N);
 view.innerHTML=`<style>
 .slc .frame{position:relative;margin:8px auto;padding:12px;border-radius:16px;background:linear-gradient(145deg,#7c4f2a,#5a3618 60%,#4a2c13);box-shadow:inset 0 2px 0 rgba(255,255,255,.18),0 10px 24px rgba(0,0,0,.45);max-width:460px;touch-action:none;user-select:none;-webkit-user-select:none}
 .slc .bd{position:relative;width:100%;aspect-ratio:1;border-radius:8px;background:#2a1a0c;box-shadow:inset 0 3px 10px rgba(0,0,0,.7);overflow:hidden}
 .slc .tl{position:absolute;left:0;top:0;border-radius:9%;display:flex;align-items:center;justify-content:center;font-weight:800;cursor:pointer;will-change:transform;
  box-shadow:inset 0 2px 0 rgba(255,255,255,.45),inset 0 -3px 0 rgba(0,0,0,.25),0 3px 5px rgba(0,0,0,.45)}
 .slc .tl.an{transition:transform .13s cubic-bezier(.3,.7,.4,1)}
 .slc .tl.wood{background:linear-gradient(145deg,#f6d9a4,#dfac68 55%,#c88d4a);color:#4a2a10;text-shadow:0 1px 0 rgba(255,240,210,.7)}
 .slc .tl.wood::after{content:'';position:absolute;inset:0;border-radius:inherit;background:repeating-linear-gradient(100deg,rgba(120,70,20,.0) 0 7px,rgba(120,70,20,.09) 7px 9px);pointer-events:none}
 .slc .tl.rows{color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.45)}
 .slc .tl.pic{background-repeat:no-repeat;color:#fff}
 .slc .tl.pic span{position:absolute;left:6%;top:4%;font-size:.42em;background:rgba(0,0,0,.45);border-radius:6px;padding:0 .25em;line-height:1.3;z-index:1}
 .slc .tl.ply{border-radius:3%;box-shadow:inset 0 0 0 1.5px rgba(75,38,12,.9),inset 0 0 7px rgba(95,48,12,.45),0 3px 5px rgba(0,0,0,.5)}
 .slc.ply .frame{background:linear-gradient(145deg,#ead5ad,#dcbd8e 60%,#cfae7c);box-shadow:inset 0 0 0 2px #6b4321,inset 0 0 10px rgba(90,45,10,.35),0 10px 24px rgba(0,0,0,.45)}
 .slc.ply .bd{background:#3b2513}
 .slc .yc{display:none}
 .slc.y .frame{border-radius:5px;padding:13px;max-width:560px;background:linear-gradient(145deg,#ffe25e,#f6c919 45%,#e2b108);box-shadow:inset 0 2px 0 rgba(255,255,255,.55),inset 0 -2px 0 rgba(120,80,0,.35),0 10px 24px rgba(0,0,0,.45)}
 .slc.y .yc{display:block;position:absolute;right:0;bottom:0;background:linear-gradient(145deg,#64676b,#3f4246 60%,#2f3134);box-shadow:inset 0 1px 0 rgba(255,255,255,.22)}
 .slc.y .yc1{height:13px;width:46%;border-radius:0 0 5px 0}
 .slc.y .yc2{width:13px;height:52%;border-radius:0 0 5px 0}
 .slc.y .bd{border-radius:2px;background:linear-gradient(145deg,#f8d63e,#edc118);box-shadow:inset 0 2px 7px rgba(120,80,0,.55)}
 .slc .tl.pic.y{border-radius:2.5%;box-shadow:inset 0 0 0 1px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.3),0 2px 3px rgba(0,0,0,.5)}
 .slc .tl.pic.y::after{content:'';position:absolute;inset:0;border-radius:inherit;background:linear-gradient(160deg,rgba(255,255,255,.2),rgba(255,255,255,0) 40%);pointer-events:none}
 .slc .row .btn[aria-pressed=true]{border-color:var(--acc);background:#3a2814;color:#ffd9a8;font-weight:700}
 .slc .tl.ok-pos{outline:none}
 .slc .tl.hint{box-shadow:0 0 0 4px #ff8a2a,0 0 18px #ff8a2a}
 .slc .tl.shk{animation:slshk .28s}
 @keyframes slshk{0%,100%{translate:0}25%{translate:-4px}75%{translate:4px}}
 .slc .opts{display:flex;gap:14px;flex-wrap:wrap;align-items:center;font-size:14px;color:var(--mut);margin:6px 0}.slc .opts label{display:flex;gap:6px;align-items:center}
 .slc .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0}.slc .row>span{font-size:13px;color:var(--mut);min-width:64px}
 .slc .goalpic{display:none;width:84px;height:84px;border-radius:8px;border:2px solid #7c4f2a;background-size:cover;background-position:center;float:right;margin:0 0 6px 10px}
 .slc .goalpic.on{display:block}
 </style>
 <div class="pv slc${YM?' y':''}"><h1>${PV.esc(meta.t)}</h1>${YM?'<p class="goal">Правоъгълна жълта рамка <b>5 × 4</b> с <b>19 квадратни плочки</b> и едно празно поле. На плочките е отпечатана една голяма картина. Плъзгай ги, докато картината се подреди, а празното поле остане <b>долу вдясно</b>. Картината тук е моя рисунка, не е от предаването.</p>':PM?'<p class="goal">Цяла картина, гравирана с лазер на <b>шперплат</b> и нарязана на еднакви квадратчета. Едно квадратче е махнато — това е празното място. Плъзгай парчетата, докато портата с емблемата в средата се подреди отново. Празното остава долу вдясно.</p>':`<p class="goal">Квадратна рамка с плочки и едно празно място. Плъзгай плочка в празното, докато наредиш числата по ред — <b>1, 2, 3…</b> отгоре надолу, а празното остане долу вдясно. Това е „слайд пъзелът 15“ от битките в сезони 5–8.</p>`}
 ${YM?'':'<div class="row" id="nb"><span>Размер</span><button class="btn sm" data-n="3">3×3 · 8</button><button class="btn sm" data-n="4">4×4 · 15 ★</button><button class="btn sm" data-n="5">5×5 · 24</button></div>'}
 <div class="row" id="skb"><span>Вид</span>${YM?'<button class="btn sm" data-s="arena">Картина</button><button class="btn sm" data-s="wood">Числа</button><button class="btn sm" data-s="rows">Цветни редове</button>':'<button class="btn sm" data-s="wood">Числа</button><button class="btn sm" data-s="rows">Цветни редове</button><button class="btn sm" data-s="pic">Картина</button><button class="btn sm" data-s="ply">Шперплат</button>'}<button class="btn sm" data-s="own">Твоя картинка</button><input type="file" id="fi" accept="image/*" hidden></div>
 <div class="stat">Ходове <b id="mv">0</b><span>Време <b id="tm">0:00</b></span><span>Подсказки <b id="hc">0</b></span><span>Рекорд <b id="rc">—</b></span></div>
 <div class="frame"><div class="bd" id="bd" tabindex="0" role="application" aria-label="Слайд пъзел. Стрелките местят плочка в празното място."></div><span class="yc yc1"></span><span class="yc yc2"></span></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следващ ход ›</button><button class="btn sm" id="sa">▶ Пусни</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="un">↶ Върни ход</button><button class="btn" id="nw">↺ Разбъркай</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="opts"><label id="nml"><input type="checkbox" id="nm"> Номера върху картината</label><label><input type="checkbox" id="sd"> Звук</label><button class="btn sm" id="chg" hidden>Смени картинката</button></div>
 <div class="help"><div class="goalpic" id="gp"></div><b>Как се играе</b><ul>
 <li><b>Докосни</b> плочка до празното — тя се плъзга вътре. Ако докоснеш плочка по-далеч в същия ред или колона, се плъзгат всички плочки между нея и празното.</li>
 <li><b>Влачене:</b> бутни плочката с пръст към празното. Ако я пуснеш преди средата, тя се връща.</li>
 <li><b>Клавиатура:</b> стрелките плъзгат плочка в празното място.</li>
 <li>Всяка преместена плочка е един ход.</li><li><b>Твоя картинка:</b> избери снимка от телефона или компютъра. Изрязва се ${YM?'правоъгълно, 5 на 4,':'на квадрат'} от средата и се нарязва на парчета, без номера. Ако искаш номера, отметни „Номера върху картината“. Картинката остава само на това устройство и не се качва никъде.</li>${PM?'<li>Без номерата е по-трудно: гледай орнамента. Двете крила на портата са огледални — гледай накъде сочат халките и копията.</li>':''}${YM?'<li>Без номерата гледай картината: балонът, луната и знамето са в горния ред, табелата с надписа е във втория, морето с лодката, фара и слънцето е в третия, а пясъкът с морската звезда, пояса, пясъчния замък и кофичката е най-долу. Кулата с мрежата е вляво, халките са вдясно.</li>':''}</ul>
 <b>Как се нарежда (метод „ред по ред“)</b><ul>${YM?`
 <li>Нареди горния ред (1–5), после втория (6–10). Последните две плочки от реда вкарай заедно: сложи последната на мястото на предпоследната, а предпоследната — точно под нея, после ги завърти навътре.</li>
 <li>Долните два реда нареждай колона по колона отляво: 11 и 16 заедно, после 12 и 17, после 13 и 18 — същия номер с двойката, но завъртян настрани.</li>
 <li>Последния квадрат 2×2 вдясно долу въртиш в кръг, докато 14, 15 и 19 застанат по местата си.</li>`:`
 <li>Нареди първия ред. Последните две плочки от реда вкарай заедно: сложи последната на мястото на предпоследната, а предпоследната — точно под нея, после ги завърти навътре.</li>
 <li>Нареди първата колона по същия начин. Остава по-малък квадрат — повтори.</li>
 <li>Последния квадрат 2×2 (или 3×3) въртиш в кръг, докато плочките застанат по местата си.</li>`}
 <li>Не всяка подредба има решение: ако две съседни плочки са разменени, а всичко друго е наредено, пъзелът не може да се реши. Тук разбъркването винаги има решение.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),bd=$('#bd'),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.innerHTML=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 let t,els={},cs=0,moves=0,hints=0,hist=[],done=false,started=false,drag=null,solMode=false,solPath=[],solK=0,solStart=null,solPlay=0,hintV=0;
 const gap=()=>cs*(YM?.018:.035);
 const solved=()=>t.every((v,i)=>i===W*H-1?!v:v===i+1);
 function size(){cs=bd.clientWidth/W}
 function place(v,anim){const e=els[v],i=t.indexOf(v),g=gap();e.classList.toggle('an',!!anim);e.style.transform=`translate(${(i%W)*cs+g}px,${(i/W|0)*cs+g}px)`}
 const picFor=()=>skin==='pic'?picture():skin==='ply'?plyPic():skin==='arena'?arenaPic():skin==='own'?ownPic:null;
 function build(){bd.innerHTML='';els={};bd.style.aspectRatio=W+' / '+H;size();const g=gap(),pic=picFor(),wl=skin==='ply'||(PM&&skin==='own');view.querySelector('.slc').classList.toggle('ply',wl);$('#chg').hidden=skin!=='own';
  for(let v=1;v<W*H;v++){const e=document.createElement('div');e.className='tl '+(pic?(wl?'pic ply':YM?'pic y':'pic'):skin);e.dataset.v=v;e.style.width=e.style.height=(cs-2*g)+'px';e.style.fontSize=Math.round(cs*(Math.max(W,H)===5?.36:.4))+'px';
   const gr=(v-1)/W|0,gc=(v-1)%W;
   if(skin==='rows')e.style.background=`linear-gradient(145deg,${ROWC[gr]},${shade(ROWC[gr],-.28)})`;
   if(pic){e.style.backgroundImage=`url(${pic})`;e.style.backgroundSize=`${W*cs}px ${H*cs}px`;e.style.backgroundPosition=`${-gc*cs-g}px ${-gr*cs-g}px`;e.innerHTML=showNums()?`<span>${v}</span>`:''}else e.textContent=v;
   bd.appendChild(e);els[v]=e;place(v,false)}
  const gp=$('#gp');gp.classList.toggle('on',!!pic);gp.style.width=Math.round(84*W/H)+'px';if(pic)gp.style.backgroundImage=`url(${pic})`;$('#nml').style.display=pic?'':'none';$('#nm').checked=showNums()}
 function shade(hex,a){const v=parseInt(hex.slice(1),16);let r=v>>16,g=v>>8&255,b=v&255;r*=1+a;g*=1+a;b*=1+a;return`rgb(${r|0},${g|0},${b|0})`}
 function showRec(){const r=PV.store.get(recKey(),null);$('#rc').textContent=r?`${r.m} · ${PV.fmt(r.t)}`:'—'}
 const startText=()=>isPic()?(showNums()?`Подреди картината (парчета 1–${W*H-1}). Докосни или бутни парче до празното място.`:'Подреди картината. Докосни или бутни парче до празното място.'):`Нареди 1–${W*H-1}. Докосни или бутни плочка до празното място.`;
 function load(){if(solMode)solEnd(false);t=pScramble(W,H);moves=0;hints=0;hist=[];done=false;started=false;hintV=0;$('#mv').textContent=0;$('#hc').textContent=0;tm.reset();tm.stop();$('#tm').textContent='0:00';
  view.querySelectorAll('#nb [data-n]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===N));view.querySelectorAll('#skb [data-s]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===skin));
  build();showRec();msg(startText())}
 // chain of tiles between a tile and the blank (closest to the blank first)
 function chainOf(v){const i=t.indexOf(v),z=t.indexOf(0),ir=i/W|0,ic=i%W,zr=z/W|0,zc=z%W;if(ir!==zr&&ic!==zc)return null;
  const dr=Math.sign(ir-zr),dc=Math.sign(ic-zc),out=[];let r=zr+dr,c=zc+dc;while(true){out.push(t[r*W+c]);if(r===ir&&c===ic)break;r+=dr;c+=dc}return{vals:out,dx:-dc,dy:-dr}}
 function commit(ch,fromSol){const z0=t.indexOf(0);let z=z0;for(const v of ch.vals){const i=t.indexOf(v);t[z]=v;t[i]=0;z=i;place(v,true)}
  if(!fromSol){if(!started){started=true;tm.reset()}moves+=ch.vals.length;hist.push(ch.vals.slice());$('#mv').textContent=moves}
  if(snd)knock(.35+.08*Math.min(3,ch.vals.length),780+Math.random()*120);clearHint();
  if(!fromSol&&solved())win()}
 function win(){if(done)return;done=true;const ms=tm.stop();PV.markDone(meta.id);const key=recKey(),r=PV.store.get(key,null),better=!r||moves<r.m||(moves===r.m&&ms<r.t);if(better)PV.store.set(key,{m:moves,t:ms});showRec();
  msg('Наредено!','ok');setTimeout(()=>{if(bd.isConnected)PV.win(`${W}×${H}: ${moves} хода за ${PV.fmt(ms)}${hints?`, подсказки: ${hints}`:''}.${better&&r?' Нов рекорд!':''}`,load)},500)}
 function clearHint(){if(hintV&&els[hintV])els[hintV].classList.remove('hint');hintV=0}
 const pos=e=>{const b=bd.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
 bd.addEventListener('pointerdown',e=>{if(solMode||done)return;ac();const el=e.target.closest('.tl');if(!el)return;e.preventDefault();bd.focus({preventScroll:true});const v=+el.dataset.v,ch=chainOf(v);
  if(!ch){el.classList.remove('shk');void el.offsetWidth;el.classList.add('shk');buzz();return}
  const[x,y]=pos(e);drag={id:e.pointerId,ch,x0:x,y0:y,t0:performance.now(),off:0};try{bd.setPointerCapture(e.pointerId)}catch(_){}
  ch.vals.forEach(w=>els[w].classList.remove('an'))});
 bd.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const[x,y]=pos(e),d=(x-drag.x0)*drag.ch.dx+(y-drag.y0)*drag.ch.dy;drag.off=Math.max(0,Math.min(cs,d));
  const g=gap();for(const w of drag.ch.vals){const i=t.indexOf(w);els[w].style.transform=`translate(${(i%W)*cs+g+drag.ch.dx*drag.off}px,${(i/W|0)*cs+g+drag.ch.dy*drag.off}px)`}});
 const up=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;const tap=performance.now()-d.t0<350&&d.off<6;
  if(tap||d.off>cs*.4)commit(d.ch);else d.ch.vals.forEach(w=>place(w,true))};
 bd.addEventListener('pointerup',up);bd.addEventListener('pointercancel',up);
 bd.addEventListener('keydown',e=>{const k={ArrowLeft:[0,1],ArrowRight:[0,-1],ArrowUp:[1,0],ArrowDown:[-1,0]}[e.key];if(!k||solMode||done)return;e.preventDefault();ac();
  const z=t.indexOf(0),r=(z/W|0)+k[0],c=z%W+k[1];if(r<0||c<0||r>=H||c>=W)return;commit(chainOf(t[r*W+c]))});
 $('#un').onclick=()=>{if(solMode||done)return;const last=hist.pop();if(!last){msg('Няма ход за връщане.');return}
  // reverse: the last tile of the chain goes back first
  for(let k=last.length-1;k>=0;k--){const v=last[k],i=t.indexOf(v),z=t.indexOf(0);t[z]=v;t[i]=0;place(v,true)}moves+=last.length;$('#mv').textContent=moves;clearHint();if(snd)knock(.3,700);msg('Върнах хода (броим го като ход).')};
 $('#hn').onclick=()=>{if(solMode||done)return;const p=pSolve(t,W,H);if(!p||!p.length)return;clearHint();hints++;$('#hc').textContent=hints;hintV=p[0];els[hintV].classList.add('hint');
  const i=t.indexOf(hintV),z=t.indexOf(0),dir=z===i-1?'наляво':z===i+1?'надясно':z<i?'нагоре':'надолу';
  msg(`Подсказка: плъзни ${isPic()&&!showNums()?'светещото парче':`плочка <b>${hintV}</b>`} ${dir}. До края: ${W*H<=9?'точно ':'около '}${p.length} хода.`,'ok')};
 // solution player
 const stopPlay=()=>{if(solPlay){clearTimeout(solPlay);solPlay=0}$('#sa').textContent='▶ Пусни'};
 function solShow(){const L=solPath.length;$('#sbl').textContent=solK?`Ход ${solK} от ${L}`+(isPic()&&!showNums()?'':`: плочка ${solPath[solK-1]}`):`Решение: ${L} хода`;$('#sp').disabled=!solK;$('#sn').disabled=solK>=L}
 function solStep(f){if(f){commit({vals:[solPath[solK]]},true);solK++}else{solK--;const v=solPath[solK],i=t.indexOf(v),z=t.indexOf(0);t[z]=v;t[i]=0;place(v,true);if(snd)knock(.3,760)}solShow()}
 function solOpen(){if(solMode||done)return;solPath=pSolve(t,W,H)||[];if(!solPath.length){msg('Не намирам решение.','bad');return}solStart=t.slice();solMode=true;solK=0;clearHint();$('#sb').classList.add('on');$('#mb').hidden=true;msg('Натискай „Следващ ход“ или „▶ Пусни“.');solShow()}
 function solEnd(restore){stopPlay();solMode=false;$('#sb').classList.remove('on');$('#mb').hidden=false;if(restore){t=solStart.slice();for(let v=1;v<W*H;v++)place(v,true);msg('Плочките са там, където ги остави.')}}
 function play(){solPlay=0;if(!solMode)return;if(solK>=solPath.length){stopPlay();return}solStep(true);solPlay=setTimeout(play,W*H>=20?160:260)}
 $('#so').onclick=solOpen;$('#sx').onclick=()=>solEnd(true);$('#sn').onclick=()=>{stopPlay();if(solK<solPath.length)solStep(true)};$('#sp').onclick=()=>{stopPlay();if(solK>0)solStep(false)};
 $('#sa').onclick=()=>{if(solPlay){stopPlay();return}if(solK>=solPath.length)return;$('#sa').textContent='❚❚ Пауза';play()};
 const nb=$('#nb');if(nb)nb.onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;N=+b.dataset.n;W=H=N;PV.store.set(KN,N);load()};
 function setSkin(s){skin=s;PV.store.set(KS,skin);view.querySelectorAll('#skb [data-s]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.s===skin));build();if(!done&&!solMode)msg(startText())}
 const fi=$('#fi');
 $('#skb').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;const s=b.dataset.s;if(s==='own'&&(!ownPic||skin==='own')){fi.click();return}setSkin(s)};
 $('#chg').onclick=()=>fi.click();
 fi.onchange=()=>{const f=fi.files&&fi.files[0];fi.value='';if(!f)return;msg('Режа картинката на парчета…');
  readPic(f,d=>{if(!bd.isConnected)return;if(!d){msg('Не мога да отворя тази картинка. Опитай с друга снимка (JPG или PNG).','bad');return}
   ownPic=d;let kept=false;try{localStorage.setItem(KO,d);kept=localStorage.getItem(KO)===d}catch(e){}
   setSkin('own');msg(kept?'Готово! Картинката е нарязана на парчета. Тя остава само на това устройство и не се качва никъде.':'Готово! Картинката е нарязана. Не успях да я запазя за следващия път, но сега можеш да играеш.','ok')},AR)};
 $('#nm').onchange=()=>{const on=$('#nm').checked;if(skin==='own'){numsOwn=on;PV.store.set('slNumsOwn',on)}else{nums=on;PV.store.set(KNM,on)}build();if(!done&&!solMode&&!moves)msg(startText())};
 $('#sd').checked=snd;$('#sd').onchange=()=>{snd=$('#sd').checked;PV.store.set('slSnd',snd)};
 $('#nw').onclick=load;
 const ro=new ResizeObserver(()=>{if(!bd.isConnected){ro.disconnect();return}const w=bd.clientWidth/W;if(Math.abs(w-cs)>1)build()});ro.observe(bd);
 load();
 view.__sl={get t(){return t},get N(){return N},get W(){return W},get H(){return H},get moves(){return moves},get done(){return done},solve:()=>pSolve(t,W,H),chainOf,commit:v=>{const c=chainOf(v);if(c)commit(c)},get cs(){return cs},setT:a=>{t=Uint8Array.from(a);for(let v=1;v<W*H;v++)place(v,false)}};
}

/* ================= sliding beams (exit puzzle) ================= */
const JL=[[{"s":"BBC.....C.DDAAEFGHIIEFGH..E....JJ...","m":6},{"s":"B..CC.BDDDEFAAG.EFH.GIIIH.JJJ.HKKLLL","m":6},{"s":".BB...CCD.EEAAD.FG..HHFG.IIJJ.......","m":7},{"s":"BCCDDDB.x.EF.AA.EFGGHIE.JJHI.x...KKK","m":7},{"s":".BCCC..BDDEFAAGHEFIJGHKKIJ..L.IJ..L.","m":8},{"s":".BCDDEFBC.GEFAA.GEHH..IIJKKL..JMMLNN","m":8},{"s":"B..CDDB..C.EAA.C.E..FFG.HHIIG...JJKK","m":9},{"s":"BB....CC....AADEFG..DEFGHI..FGHIJJKK","m":9},{"s":"....BB.CCDEEAA.D.FG..D.FG.HH.I.JJKKI","m":9},{"s":"BCCDDDB...EEAA.FGH...FGH...F.I..JJ.I","m":10},{"s":"..BB.C..DD.C.EAA.CFE.GHHF..GIIF..JJJ","m":10},{"s":".BBBCCDDEE.F.AA.GF..HIGF..HIJJ....KK","m":10}],[{"s":".BBCCD...EEDAA.FGH.IIFGHJ.KLLLJ.Kx..","m":11},{"s":".BCDEE.BCDFG.AADFGH..IIIHx..JKH.LLJK","m":12},{"s":"BBCCD..EEFD.GAAFDHG....HG.IJJ.KKI...","m":13},{"s":"BCCDEEBFFDG.AAH.GIJJH..I...KKKLL.x..","m":13},{"s":"..BCC...B..DAAB..D.EE.FGx.HHFG..IIIG","m":14},{"s":"BCCDD.B..EE.BAA.F.GGH.FI.xHJJI..KKKI","m":14},{"s":".BCCCDEBFFGDEAAHG.I.JH..I.JKKx......","m":15},{"s":"BCCDE.B.FDExAAF...GGHH...IJJKK.ILLL.","m":15},{"s":"B.CCDEBxF.DEAAFG.EH..GIIHJJ.KK..LLMM","m":16},{"s":"..B.CCDxB.EFD.AAEFGHHIIFG..JKKLL.JMM","m":16},{"s":"BCCD..BE.DFF.EAAGH.EI.GHJJI..K.LL..K","m":17},{"s":"BCCDEEBF.D..BF.AAGHHIIJG....JxxKKLL.","m":17}],[{"s":"BBCCCDx.EE.DFAAG.HF.IG.H..IGJJ..KK..","m":18},{"s":"B.CDD.BEC.F.BEAAF.GGGHI....HI.JJ.H..","m":19},{"s":".BBCC.DD..E.AA..EFGGHHEFIJJKLLI..KMM","m":20},{"s":"x...BB.CCCDE.AA.DEFFG.DHI.G..HI.JJKK","m":21},{"s":"x.BCCDE.BFFDEAAG..HH.GIIJJKKK.LLMM..","m":22},{"s":"BCC.DDBEEF..AAGF.HI.GJJHI.KKL.MM..L.","m":22},{"s":".BCC.DxBE..DAAE..D..E.FFxGGHI.JJJHI.","m":23},{"s":"B.xC..B.DCEFAADGEFxHHGEI.J.KKI.J.LL.","m":23},{"s":".BCCDx.BEED.FAAGD.F.HGIIx.H..J.KKLLJ","m":24},{"s":"BBCCCD.xx..DAAE..FGGEHIFJKKHI.J.LL..","m":25},{"s":".BB.CCDDD.EFAA..EFGHHxEIGxJKKILLJ...","m":26},{"s":"BBC..xDECxF.DEAAFGHHHIFG...IJJ.KKLL.","m":26}],[{"s":"..BBCC..DEEFAAD..F..DGHIJKKGHIJLLGMM","m":27},{"s":"BBCCCDEEEFGDAA.FGHIIJKKHL.J.MML.NN..","m":28},{"s":"BCDDEFBCG.EFH.GAAFHIIJKKLL.J..MM.NN.","m":29},{"s":"BCCCDEB.FGDEAAFG.EHH.Ix....IJJ......","m":30},{"s":"BCC..DBEEEFDAA..FGHHIJFG..IJKKLLLJ..","m":31},{"s":"BBB.C.....C.AA..DEFGHHDEFGIJJ.KKI...","m":31},{"s":".BB.CDEFFFCDE.GAAHIIGJ.H...JKKLLLJ..","m":32},{"s":"BCCDD.B.EFFGAAEH.G...HII.JJJK..LLxK.","m":33},{"s":".BBBCD...ECDAA.E.DFGGHx.F.IHJJKKI...","m":34},{"s":"BBB.CD.EE.CDAA..F.GHIIF.GHJKKxLLJ...","m":36},{"s":"BBBC.....CD.AA.EDFGHHExFG.IJJFKKI.LL","m":37},{"s":"BBC....DCEE..DAAFGHHI.FGJ.IKx.JLLK.x","m":41}]];
const TIERS=[{l:'Лесно'},{l:'Средно'},{l:'Трудно'},{l:'Експерт'}];
function jParse(s){const B=[],seen={},walls=[];for(let i=0;i<36;i++){const c=s[i];if(c==='.')continue;if(c==='x'){walls.push(i);continue}if(seen[c])continue;seen[c]=1;
 const r=(i/6)|0,col=i%6,h=col<5&&s[i+1]===c;let len=1;if(h){while(col+len<6&&s[i+len]===c)len++}else{while(r+len<6&&s[i+6*len]===c)len++}
 B.push({id:c,h,len,fix:h?r:col,v:h?col:r})}
 B.sort((a,b)=>(a.id==='A'?-1:0)-(b.id==='A'?-1:0));return{B,walls}}
function jCells(b,v){const o=[];for(let k=0;k<b.len;k++)o.push(b.h?b.fix*6+v+k:(v+k)*6+b.fix);return o}
function jOcc(B,vs,walls){const o=new Uint8Array(36);for(const w of walls)o[w]=255;for(let i=0;i<B.length;i++)for(const c of jCells(B[i],vs[i]))o[c]=i+1;return o}
function jNbrs(B,vs,walls){const o=jOcc(B,vs,walls),out=[];
 for(let i=0;i<B.length;i++){const b=B[i],v0=vs[i],at=v=>b.h?b.fix*6+v:v*6+b.fix;
  for(let v=v0-1;v>=0&&!o[at(v)];v--)out.push([i,v]);
  for(let e=v0+b.len;e<6&&!o[at(e)];e++)out.push([i,e-b.len+1])}
 return out}
const jKey=vs=>String.fromCharCode.apply(null,vs.map(v=>48+v));
function jSolve(B,vs0,walls,cap=400000){const k0=jKey(vs0);if(vs0[0]===4)return[];const prev=new Map([[k0,null]]);let q=[vs0];
 while(q.length){const nq=[];for(const vs of q){for(const[i,v]of jNbrs(B,vs,walls)){const n=vs.slice();n[i]=v;const k=jKey(n);if(prev.has(k))continue;prev.set(k,[jKey(vs),i,v]);
    if(i===0&&v===4){const path=[];let c=k;while(prev.get(c)){const[p,a,b]=prev.get(c);path.push([a,b]);c=p}return path.reverse()}nq.push(n)}}
  if(prev.size>cap)return null;q=nq}
 return false}
const WOOD=['#d8a565','#c48a4c','#e2b878','#b67b40','#e8c48c','#a96f38'];
function mountJam(view,meta){
 let tier=PV.store.get('jamTier',0);if(!TIERS[tier])tier=0;let lvl=PV.store.get('jamLvl',[0,0,0,0]);if(!Array.isArray(lvl)||lvl.length!==4)lvl=[0,0,0,0];let snd=PV.store.get('slSnd',true);
 view.innerHTML=`<style>
 .jmc .frame{position:relative;margin:8px auto;padding:12px;border-radius:14px;background:linear-gradient(145deg,#3f9a36,#2d7a26 60%,#22611c);box-shadow:inset 0 2px 0 rgba(255,255,255,.2),0 10px 24px rgba(0,0,0,.45);max-width:440px;touch-action:none;user-select:none;-webkit-user-select:none}
 .jmc .bd{position:relative;width:100%;aspect-ratio:1;border-radius:6px;background:linear-gradient(#e9d6ad,#dcc391);box-shadow:inset 0 3px 10px rgba(0,0,0,.45)}
 .jmc .bd::before{content:'';position:absolute;inset:0;border-radius:6px;background-image:linear-gradient(rgba(90,60,20,.13) 1px,transparent 1px),linear-gradient(90deg,rgba(90,60,20,.13) 1px,transparent 1px);background-size:calc(100%/6) calc(100%/6);pointer-events:none}
 .jmc .gate{position:absolute;right:-12px;width:12px;background:linear-gradient(90deg,#dcc391,#e9d6ad);z-index:1;display:flex;align-items:center;justify-content:center}
 .jmc .gate::after{content:'❯';font-size:13px;font-weight:900;color:#c42a20;animation:jmg 1.2s ease-in-out infinite}
 @keyframes jmg{0%,100%{transform:translateX(-1px);opacity:.6}50%{transform:translateX(2px);opacity:1}}
 .jmc .bk{position:absolute;left:0;top:0;border-radius:8px;cursor:grab;will-change:transform;z-index:2;
  box-shadow:inset 0 2px 0 rgba(255,255,255,.35),inset 0 -3px 0 rgba(0,0,0,.25),0 3px 6px rgba(0,0,0,.4)}
 .jmc .bk.an{transition:transform .16s cubic-bezier(.3,.7,.4,1)}
 .jmc .bk.out{transition:transform .55s ease-in}
 .jmc .bk.sel{outline:3px solid #ffd24a;outline-offset:-3px}
 .jmc .bk.hint{box-shadow:0 0 0 4px #ff8a2a,0 0 16px #ff8a2a}
 .jmc .bk.tg{background:linear-gradient(160deg,#f0584c,#c42a20 60%,#9c1d15)!important}
 .jmc .bk.tg::after{content:'➜';position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#fff;font-size:1.6em;text-shadow:0 2px 2px rgba(0,0,0,.35)}
 .jmc .bk.wl{background:radial-gradient(circle at 35% 30%,#9aa0a6,#5d6369 70%)!important;cursor:default;border-radius:30%}
 .jmc .gh{position:absolute;left:0;top:0;border:3px dashed #ff8a2a;border-radius:8px;z-index:3;pointer-events:none;display:none}
 .jmc .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0}.jmc .row>span{font-size:13px;color:var(--mut);min-width:64px}
 .jmc .lv{display:flex;align-items:center;gap:8px;margin:6px 0}.jmc .lv b{min-width:110px;text-align:center}
 .jmc .opts{display:flex;gap:14px;align-items:center;font-size:14px;color:var(--mut);margin:6px 0}.jmc .opts label{display:flex;gap:6px;align-items:center}
 </style>
 <div class="pv jmc"><h1>${PV.esc(meta.t)}</h1><p class="goal">Рамка 6×6, натъпкана с дървени блокове. Всеки блок се плъзга <b>само по дължината си</b> — легналите наляво-надясно, изправените нагоре-надолу. Отвори път и изкарай <b>червения блок</b> през отвора в рамката вдясно (❯). Плъзгащ се пъзел като Императорския, но с други правила.</p>
 <div class="row" id="tb"><span>Ниво</span>${TIERS.map((x,i)=>`<button class="btn sm" data-t="${i}">${x.l}</button>`).join('')}</div>
 <div class="lv"><button class="btn sm" id="pv" aria-label="Предишна задача">‹</button><b id="ln"></b><button class="btn sm" id="nx" aria-label="Следваща задача">›</button><button class="btn sm" id="rn">🎲 Случайна</button></div>
 <div class="stat">Ходове <b id="mv">0</b><span>Минимум <b id="mn">—</b></span><span>Време <b id="tm">0:00</b></span><span>Подсказки <b id="hc">0</b></span></div>
 <div class="frame"><div class="bd" id="bd" tabindex="0" role="application" aria-label="Рамка с блокове. Докосни блок, после стрелките го местят."><div class="gate" id="gt"></div><div class="gh" id="gh"></div></div></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm" id="sp">‹ Назад</button><button class="btn sm pri" id="sn">Следващ ход ›</button><button class="btn sm" id="sa">▶ Пусни</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="un">↶ Върни ход</button><button class="btn" id="rs">↺ Отначало</button><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button></div>
 <div class="opts"><label><input type="checkbox" id="sd"> Звук</label></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Хвани блок и го плъзни. Той спира, когато опре в друг блок или в рамката.</li>
 <li>Един ход е едно плъзгане на един блок — без значение на колко квадратчета.</li>
 <li>Когато пътят пред червения блок е свободен, бутни го докрай вдясно — излиза през изхода.</li>
 <li>Сивите камъни не мърдат.</li>
 <li><b>Клавиатура:</b> докосни блок (или Tab), после стрелките го местят с едно квадратче.</li>
 <li>„Минимум“ е най-краткото решение. „Подсказка“ показва кой блок да преместиш и докъде.</li></ul>
 <b>Съвети</b><ul>
 <li>Започни отзад напред: виж кой блок пречи на червения, после какво пречи на него.</li>
 <li>Дългите изправени блокове (по 3 квадратчета) в реда на червения често трябва да слязат най-долу или да се качат най-горе — освободи им място първо.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),bd=$('#bd'),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.innerHTML=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 let L=null,B=[],walls=[],vs=[],els=[],cs=0,moves=0,hints=0,hist=[],done=false,started=false,drag=null,sel=0,solMode=false,solPath=[],solK=0,solStart=null,solPlay=0,hintI=-1,cur=null;
 const size=()=>{cs=bd.clientWidth/6};
 function tf(i,v){const b=B[i],g=cs*.05;return b.h?`translate(${v*cs+g}px,${b.fix*cs+g}px)`:`translate(${b.fix*cs+g}px,${v*cs+g}px)`}
 function place(i,anim){const e=els[i];e.classList.toggle('an',!!anim);e.classList.remove('out');e.style.transform=tf(i,vs[i])}
 function build(){[...bd.querySelectorAll('.bk')].forEach(e=>e.remove());els=[];size();const g=cs*.05;
  B.forEach((b,i)=>{const e=document.createElement('div');e.className='bk'+(i===0?' tg':'');e.dataset.i=i;const w=(b.h?b.len:1)*cs-2*g,h=(b.h?1:b.len)*cs-2*g;e.style.width=w+'px';e.style.height=h+'px';
   if(i){const c=WOOD[(b.id.charCodeAt(0)*7)%WOOD.length];e.style.background=`repeating-linear-gradient(${b.h?'4deg':'94deg'},rgba(90,50,15,0) 0 9px,rgba(90,50,15,.12) 9px 11px),linear-gradient(${b.h?'180deg':'90deg'},${c},${dark(c)})`}
   e.style.fontSize=Math.round(cs*.42)+'px';bd.appendChild(e);els.push(e);place(i,false)});
  walls.forEach(w=>{const e=document.createElement('div');e.className='bk wl';e.style.width=e.style.height=(cs-2*g)+'px';e.style.transform=`translate(${(w%6)*cs+g}px,${(w/6|0)*cs+g}px)`;bd.appendChild(e)});
  const gt=$('#gt');gt.style.top=(2*cs+cs*.05)+'px';gt.style.height=(cs*.9)+'px';markSel()}
 function dark(hex){const v=parseInt(hex.slice(1),16);return`rgb(${(v>>16)*.78|0},${(v>>8&255)*.78|0},${(v&255)*.78|0})`}
 function markSel(){els.forEach((e,i)=>e.classList.toggle('sel',i===sel&&document.activeElement===bd))}
 function loadLevel(lv){if(solMode)solEnd(false);cur=lv;const p=jParse(lv.s);B=p.B;walls=p.walls;vs=B.map(b=>b.v);moves=0;hints=0;hist=[];done=false;started=false;sel=0;hintI=-1;
  $('#mv').textContent=0;$('#hc').textContent=0;$('#mn').textContent=lv.m;tm.reset();tm.stop();$('#tm').textContent='0:00';hideGhost();build();
  view.querySelectorAll('#tb [data-t]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.t===tier));
  const best=PV.store.get('jamBest',{})[lv.s];
  $('#ln').textContent=`Задача ${lvl[tier]+1} / ${JL[tier].length}`+(best?' ✓':'');msg(`Изкарай червения блок. Най-краткото решение е ${lv.m} хода.`)}
 function load(){lvl[tier]=Math.max(0,Math.min(JL[tier].length-1,lvl[tier]));PV.store.set('jamLvl',lvl);loadLevel(JL[tier][lvl[tier]])}
 function range(i){const o=jOcc(B,vs,walls),b=B[i],at=v=>b.h?b.fix*6+v:v*6+b.fix;let lo=vs[i],hi=vs[i];while(lo-1>=0&&!o[at(lo-1)])lo--;while(hi+b.len<6&&!o[at(hi+b.len)])hi++;return[lo,hi]}
 function commit(i,v,fromSol){if(v===vs[i]){place(i,true);return}const from=vs[i];vs[i]=v;place(i,true);if(snd)knock(.32+.06*B[i].len,520+B[i].len*60);clearHint();
  if(!fromSol){if(!started){started=true;tm.reset()}moves++;hist.push([i,from,v]);$('#mv').textContent=moves}
  if(i===0&&v===4&&!fromSol)exit()}
 function exit(){done=true;const ms=tm.stop();const e=els[0];setTimeout(()=>{e.classList.remove('an');e.classList.add('out');e.style.transform=tf(0,7.2)},170);
  if(snd)setTimeout(()=>knock(.5,400),600);PV.markDone(meta.id);const bm=PV.store.get('jamBest',{}),prev=bm[cur.s];if(!prev||moves<prev){bm[cur.s]=moves;PV.store.set('jamBest',bm)}
  msg(moves===cur.m?'Червеният блок излезе — с най-малко ходове!':'Червеният блок излезе!','ok');
  setTimeout(()=>{if(bd.isConnected)PV.win(`${moves} ${moves===1?'ход':'хода'} (минимум ${cur.m}) за ${PV.fmt(ms)}${hints?`, подсказки: ${hints}`:''}.`,()=>{if(lvl[tier]<JL[tier].length-1)lvl[tier]++;else if(tier<3){tier++;PV.store.set('jamTier',tier)}load()})},900)}
 const axis=(e,b)=>{const r=bd.getBoundingClientRect();return b.h?e.clientX-r.left:e.clientY-r.top};
 bd.addEventListener('pointerdown',e=>{if(solMode||done)return;ac();const el=e.target.closest('.bk');if(!el||el.classList.contains('wl'))return;e.preventDefault();bd.focus({preventScroll:true});
  const i=+el.dataset.i,b=B[i],[lo,hi]=range(i);sel=i;markSel();drag={id:e.pointerId,i,p0:axis(e,b),v0:vs[i],lo,hi,hx:i===0&&hi===4?7.2:hi,cur:vs[i],moved:false};el.classList.remove('an');try{bd.setPointerCapture(e.pointerId)}catch(_){}});
 bd.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const b=B[drag.i],d=(axis(e,b)-drag.p0)/cs;if(Math.abs(d)>.08)drag.moved=true;
  let v=drag.v0+d;if(v<drag.lo){v=drag.lo-Math.min(.06,(drag.lo-v)*.15)}if(v>drag.hx){v=drag.hx+Math.min(.06,(v-drag.hx)*.15)}drag.cur=v;els[drag.i].style.transform=tf(drag.i,v)});
 const up=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.moved){place(d.i,true);msg(`Избран блок. Плъзни го или ползвай стрелките.`);return}
  let v=Math.round(Math.max(d.lo,Math.min(d.hi,d.cur)));if(d.i===0&&d.hi===4&&d.cur>3.5)v=4;
  if((d.cur>d.hi+.25||d.cur<d.lo-.25)&&snd)knock(.25,300);commit(d.i,v)};
 bd.addEventListener('pointerup',up);bd.addEventListener('pointercancel',up);
 bd.addEventListener('focus',markSel);bd.addEventListener('blur',markSel);
 bd.addEventListener('keydown',e=>{if(solMode||done)return;if(e.key==='Tab'){e.preventDefault();sel=(sel+(e.shiftKey?B.length-1:1))%B.length;markSel();return}
  const d={ArrowLeft:[-1,1],ArrowRight:[1,1],ArrowUp:[-1,0],ArrowDown:[1,0]}[e.key];if(!d)return;e.preventDefault();ac();const b=B[sel];if(b.h!==!!d[1]){msg(b.h?'Този блок се движи само наляво-надясно.':'Този блок се движи само нагоре-надолу.');return}
  const[lo,hi]=range(sel),v=vs[sel]+d[0];if(v<lo||v>hi){if(snd)knock(.2,300);return}commit(sel,v)});
 function hideGhost(){$('#gh').style.display='none'}
 function clearHint(){if(hintI>=0&&els[hintI])els[hintI].classList.remove('hint');hintI=-1;hideGhost()}
 function ghost(i,v){const b=B[i],g=$('#gh'),gg=cs*.05;g.style.width=((b.h?b.len:1)*cs-2*gg)+'px';g.style.height=((b.h?1:b.len)*cs-2*gg)+'px';g.style.transform=tf(i,v);g.style.display='block'}
 $('#hn').onclick=()=>{if(solMode||done)return;const p=jSolve(B,vs,walls);if(!p||!p.length){msg('Не намирам решение оттук.','bad');return}clearHint();const[i,v]=p[0];hints++;$('#hc').textContent=hints;hintI=i;els[i].classList.add('hint');ghost(i,v);
  const b=B[i],dir=b.h?(v>vs[i]?'надясно':'наляво'):(v>vs[i]?'надолу':'нагоре'),n=Math.abs(v-vs[i]);msg(`Подсказка: ${i===0?'червения блок':'оградения блок'} ${dir} с ${n} ${n===1?'квадратче':'квадратчета'}. До края: ${p.length} ${p.length===1?'ход':'хода'}.`,'ok')};
 $('#un').onclick=()=>{if(solMode||done)return;const h=hist.pop();if(!h){msg('Няма ход за връщане.');return}const[i,a]=h;vs[i]=a;place(i,true);moves++;$('#mv').textContent=moves;clearHint();if(snd)knock(.3,500);msg('Върнах хода (броим го като ход).')};
 $('#rs').onclick=()=>loadLevel(cur);
 const stopPlay=()=>{if(solPlay){clearTimeout(solPlay);solPlay=0}$('#sa').textContent='▶ Пусни'};
 function solShow(){const n=solPath.length;$('#sbl').textContent=solK?`Ход ${solK} от ${n}`:`Решение: ${n} хода`;$('#sp').disabled=!solK;$('#sn').disabled=solK>=n}
 function solApply(k){vs=solStart.slice();for(let j=0;j<k;j++){const[i,v]=solPath[j];vs[i]=v}B.forEach((_,i)=>place(i,true));clearHint();
  if(k){const[i]=solPath[k-1];hintI=i;els[i].classList.add('hint')}if(snd)knock(.3,560)}
 function solOpen(){if(solMode||done)return;const p=jSolve(B,vs,walls);if(!p||!p.length){msg('Не намирам решение.','bad');return}solPath=p;solStart=vs.slice();solK=0;solMode=true;clearHint();$('#sb').classList.add('on');$('#mb').hidden=true;msg('Натискай „Следващ ход“ или „▶ Пусни“. Блокът, който се мести, е ограден.');solShow()}
 function solEnd(restore){stopPlay();solMode=false;$('#sb').classList.remove('on');$('#mb').hidden=false;clearHint();if(restore){vs=solStart.slice();B.forEach((_,i)=>place(i,true));msg('Блоковете са там, където ги остави.')}}
 function play(){solPlay=0;if(!solMode)return;if(solK>=solPath.length){stopPlay();return}solK++;solApply(solK);solShow();solPlay=setTimeout(play,520)}
 $('#so').onclick=solOpen;$('#sx').onclick=()=>solEnd(true);$('#sn').onclick=()=>{stopPlay();if(solK<solPath.length){solK++;solApply(solK);solShow()}};$('#sp').onclick=()=>{stopPlay();if(solK>0){solK--;solApply(solK);solShow()}};
 $('#sa').onclick=()=>{if(solPlay){stopPlay();return}if(solK>=solPath.length)return;$('#sa').textContent='❚❚ Пауза';play()};
 $('#tb').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;tier=+b.dataset.t;PV.store.set('jamTier',tier);load()};
 $('#pv').onclick=()=>{if(lvl[tier]>0){lvl[tier]--;load()}};$('#nx').onclick=()=>{if(lvl[tier]<JL[tier].length-1){lvl[tier]++;load()}};
 function newRandom(){const pool=JL[tier];let k;do{k=Math.floor(Math.random()*pool.length)}while(pool.length>1&&pool[k]===cur);lvl[tier]=k;load()}
 $('#rn').onclick=newRandom;
 $('#sd').checked=snd;$('#sd').onchange=()=>{snd=$('#sd').checked;PV.store.set('slSnd',snd)};
 const ro=new ResizeObserver(()=>{if(!bd.isConnected){ro.disconnect();return}const w=bd.clientWidth/6;if(Math.abs(w-cs)>1)build()});ro.observe(bd);
 load();
 view.__jm={get vs(){return vs},get B(){return B},get done(){return done},get moves(){return moves},get cur(){return cur},solve:()=>jSolve(B,vs,walls),commit:(i,v)=>commit(i,v),range,get cs(){return cs},get tier(){return tier}};
}
window.PVREG('slide15',mountSlide);window.PVREG('slide54',mountSlide);window.PVREG('jam',mountJam);
}
