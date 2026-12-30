{
const PV=window.PV;
/* ===== Art: a glossy blue skull with filigree, my own drawing (600×700, transparent background) ===== */
const SKW=600,SKH=700;
function skullOutline(){const R=[[300,26],[424,46],[512,116],[562,226],[566,330],[540,410],[508,456],[470,484],[446,524],[452,580],[434,634],[392,674],[300,692]];
 return R.concat(R.slice(1,-1).reverse().map(([x,y])=>[600-x,y]))}
function spl(x,pts){const n=pts.length;x.moveTo(pts[0][0],pts[0][1]);
 for(let i=0;i<n;i++){const p0=pts[(i-1+n)%n],p1=pts[i],p2=pts[(i+1)%n],p3=pts[(i+2)%n];
  x.bezierCurveTo(p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,p2[0],p2[1])}x.closePath()}
function splinePath(x,pts){x.beginPath();spl(x,pts)}
function rrect(x,X,Y,w,h,r){const[a,b,c,d]=Array.isArray(r)?r:[r,r,r,r];x.moveTo(X+a,Y);x.arcTo(X+w,Y,X+w,Y+h,b);x.arcTo(X+w,Y+h,X,Y+h,c);x.arcTo(X,Y+h,X,Y,d);x.arcTo(X,Y,X+w,Y,a);x.closePath()}
function drawSkull(k){const c=document.createElement('canvas');c.width=Math.round(SKW*k);c.height=Math.round(SKH*k);const x=c.getContext('2d');x.scale(k,k);const O=skullOutline();let g;
 // body
 splinePath(x,O);g=x.createRadialGradient(235,200,20,300,330,420);g.addColorStop(0,'#8fd0ff');g.addColorStop(.25,'#3d97f0');g.addColorStop(.62,'#165fcf');g.addColorStop(1,'#0a2a78');x.fillStyle=g;x.fill();
 x.save();splinePath(x,O);x.clip();
 g=x.createLinearGradient(0,380,0,700);g.addColorStop(0,'rgba(4,16,60,0)');g.addColorStop(1,'rgba(4,16,60,.45)');x.fillStyle=g;x.fillRect(0,0,SKW,SKH);
 g=x.createLinearGradient(40,0,560,0);g.addColorStop(0,'rgba(2,10,45,.35)');g.addColorStop(.2,'rgba(2,10,45,0)');g.addColorStop(.86,'rgba(160,220,255,0)');g.addColorStop(1,'rgba(160,220,255,.35)');x.fillStyle=g;x.fillRect(0,0,SKW,SKH);
 for(const s of[-1,1]){g=x.createRadialGradient(300+s*232,330,10,300+s*232,330,90);g.addColorStop(0,'rgba(3,14,55,.45)');g.addColorStop(1,'rgba(3,14,55,0)');x.fillStyle=g;x.fillRect(0,200,SKW,260)}
 for(const s of[-1,1]){x.fillStyle='rgba(190,230,255,.22)';x.beginPath();x.ellipse(300+s*150,440,58,20,s*-.35,0,7);x.fill()}
 x.restore();
 // eye sockets with a rim of pearls, a glint and a little star
 const eye=(cx,cy,s)=>{x.beginPath();x.moveTo(cx,cy-52);x.bezierCurveTo(cx+s*40,cy-60,cx+s*72,cy-30,cx+s*66,cy+8);x.bezierCurveTo(cx+s*60,cy+48,cx+s*20,cy+58,cx-s*8,cy+52);x.bezierCurveTo(cx-s*48,cy+44,cx-s*64,cy+12,cx-s*58,cy-16);x.bezierCurveTo(cx-s*52,cy-44,cx-s*24,cy-50,cx,cy-52);x.closePath()};
 for(const s of[-1,1]){const cx=300+s*96,cy=338;eye(cx,cy,s);g=x.createRadialGradient(cx-s*6,cy+6,6,cx,cy,80);g.addColorStop(0,'#030a26');g.addColorStop(.7,'#061648');g.addColorStop(1,'#0c2a7a');x.fillStyle=g;x.fill();
  x.lineWidth=5;x.strokeStyle='#04103a';x.stroke();
  for(let i=0;i<22;i++){const a=i/22*Math.PI*2;x.fillStyle=i%2?'#ffd56b':'#e9f6ff';x.beginPath();x.arc(cx+Math.cos(a)*78,cy+Math.sin(a)*68,i%2?3.2:4.2,0,7);x.fill()}
  x.fillStyle='rgba(120,190,255,.55)';x.beginPath();x.ellipse(cx+s*22,cy-18,9,5,-.6*s,0,7);x.fill();
  x.fillStyle='#ffd56b';x.beginPath();for(let i=0;i<10;i++){const r=i%2?4:11,a=-Math.PI/2+i*Math.PI/5;x.lineTo(cx-s*6+Math.cos(a)*r,cy+14+Math.sin(a)*r)}x.closePath();x.fill()}
 // nose
 x.beginPath();x.moveTo(300,414);x.bezierCurveTo(318,428,336,462,326,480);x.bezierCurveTo(316,492,306,486,300,474);x.bezierCurveTo(294,486,284,492,274,480);x.bezierCurveTo(264,462,282,428,300,414);x.closePath();x.fillStyle='#04103a';x.fill();
 x.strokeStyle='rgba(170,220,255,.6)';x.lineWidth=2.5;x.stroke();
 // teeth
 x.fillStyle='#04103a';x.beginPath();rrect(x,196,522,208,76,22);x.fill();
 for(let row=0;row<2;row++)for(let i=0;i<6;i++){const tx=204+i*33.5,ty=row?563:528,tw=30,th=row?29:31;g=x.createLinearGradient(0,ty,0,ty+th);g.addColorStop(0,row?'#a9d6ff':'#e3f3ff');g.addColorStop(1,row?'#e3f3ff':'#9fd0ff');x.fillStyle=g;x.beginPath();rrect(x,tx,ty,tw,th,row?[3,3,10,10]:[10,10,3,3]);x.fill();x.strokeStyle='#04103a';x.lineWidth=2;x.stroke()}
 x.strokeStyle='rgba(4,16,58,.7)';x.lineWidth=3;x.beginPath();x.moveTo(178,606);x.quadraticCurveTo(300,640,422,606);x.stroke();
 // filigree
 const spiral=(cx,cy,r,a0,turn,dir,w,col)=>{x.strokeStyle=col;x.lineWidth=w;x.beginPath();for(let i=0;i<=40;i++){const t=i/40,an=a0+dir*t*turn,rr=r*(1-t*.82);const px=cx+Math.cos(an)*rr,py=cy+Math.sin(an)*rr;i?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()};
 const gold='#ffd56b',ice='#e9f6ff';x.lineCap='round';x.lineJoin='round';
 x.save();splinePath(x,O);x.clip();x.shadowColor='rgba(255,230,150,.55)';x.shadowBlur=5*k;
 x.fillStyle=gold;x.beginPath();x.moveTo(300,118);x.bezierCurveTo(326,150,326,178,300,196);x.bezierCurveTo(274,178,274,150,300,118);x.fill();
 x.fillStyle='#0b3a9a';x.beginPath();x.moveTo(300,140);x.bezierCurveTo(312,156,312,170,300,180);x.bezierCurveTo(288,170,288,156,300,140);x.fill();
 for(const s of[-1,1]){x.strokeStyle=ice;x.lineWidth=4;x.beginPath();x.moveTo(300+s*14,192);x.bezierCurveTo(300+s*60,214,300+s*110,196,300+s*120,160);x.stroke();
  spiral(300+s*104,150,22,s>0?Math.PI*.15:Math.PI*.85,Math.PI*1.7,s>0?-1:1,4,ice);
  x.strokeStyle=gold;x.lineWidth=3.2;x.beginPath();x.moveTo(300+s*10,206);x.bezierCurveTo(300+s*48,240,300+s*96,236,300+s*130,214);x.stroke();
  spiral(300+s*140,226,16,s>0?Math.PI*1.3:-Math.PI*.3,Math.PI*1.6,s>0?1:-1,3.2,gold);
  for(let i=0;i<4;i++){const px=300+s*(70+i*30),py=250-i*6+(i===3?10:0);x.fillStyle=i%2?gold:ice;x.beginPath();x.ellipse(px,py,10,4.5,s*(.5-i*.25),0,7);x.fill()}
  for(let i=0;i<7;i++){const a=-Math.PI/2+s*(.35+i*.13);x.fillStyle=i%2?gold:ice;x.beginPath();x.arc(300+Math.cos(a)*205,268+Math.sin(a)*205,i%2?3:4,0,7);x.fill()}
  x.strokeStyle=ice;x.lineWidth=3.2;x.beginPath();x.moveTo(300+s*186,470);x.bezierCurveTo(300+s*170,500,300+s*140,506,300+s*128,488);x.stroke();
  spiral(300+s*134,476,14,Math.PI*.5,Math.PI*1.7,s>0?1:-1,3.2,ice);
  x.fillStyle=gold;for(let i=0;i<3;i++){x.beginPath();x.arc(300+s*(200+i*10),430+i*16,3,0,7);x.fill()}
  x.strokeStyle=gold;x.lineWidth=3;x.beginPath();x.moveTo(300,650);x.bezierCurveTo(300+s*40,664,300+s*80,652,300+s*96,628);x.stroke();
  spiral(300+s*102,618,11,s>0?Math.PI*.7:Math.PI*.3,Math.PI*1.6,s>0?-1:1,3,gold);
  const fx=300+s*228,fy=318;for(let i=0;i<6;i++){const a=i*Math.PI/3;x.fillStyle=i%2?gold:ice;x.beginPath();x.ellipse(fx+Math.cos(a)*11,fy+Math.sin(a)*11,8,4,a,0,7);x.fill()}x.fillStyle=gold;x.beginPath();x.arc(fx,fy,5,0,7);x.fill()}
 x.restore();
 // crack on the right of the cranium
 x.strokeStyle='#04103a';x.lineWidth=3;x.beginPath();x.moveTo(468,92);x.lineTo(444,126);x.lineTo(458,150);x.lineTo(432,186);x.lineTo(446,206);x.stroke();
 x.strokeStyle='rgba(170,220,255,.5)';x.lineWidth=1.2;x.beginPath();x.moveTo(471,94);x.lineTo(447,128);x.lineTo(461,152);x.lineTo(435,188);x.stroke();
 // gloss
 x.save();splinePath(x,O);x.clip();
 g=x.createRadialGradient(205,140,4,205,150,120);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.35,'rgba(255,255,255,.28)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.ellipse(205,150,120,80,-.5,0,7);x.fill();
 x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.ellipse(170,120,34,11,-.62,0,7);x.fill();
 x.fillStyle='rgba(255,255,255,.3)';x.beginPath();x.ellipse(505,300,10,48,.08,0,7);x.fill();
 x.restore();
 // outline
 splinePath(x,O);x.lineWidth=6;x.strokeStyle='#04103a';x.stroke();x.lineWidth=2;x.strokeStyle='rgba(150,210,255,.55)';x.stroke();
 return c}

/* ===== sound ===== */
let SKAC=null;const skAc=()=>{if(!SKAC){try{SKAC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(SKAC&&SKAC.state==='suspended')SKAC.resume();return SKAC};
function skTone(f,t0,d,v,type){const a=skAc();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0;o.type=type||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.03)}
const SND={click(){skTone(1400,0,.05,.14,'triangle');skTone(2100,.03,.07,.08,'sine')},thud(){skTone(150,0,.12,.12,'sine');skTone(90,.015,.16,.08,'triangle')},pick(){skTone(620,0,.035,.05,'sine')},win(){[523,659,784,1047].forEach((f,i)=>skTone(f,i*.1,.4,.12,'triangle'))}};

/* ===== cutting: Voronoi cells over the skull, shared edges get the same kinks ===== */
function xs(seed){let s=(seed>>>0)||0x9e3779b9;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
function pip(poly,x,y){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)c=!c}return c}
function clipHalf(poly,a,b,c,lab){const out=[],n=poly.length;
 for(let k=0;k<n;k++){const P=poly[k],Q=poly[(k+1)%n],dP=a*P.x+b*P.y-c,dQ=a*Q.x+b*Q.y-c;
  if(dP<=0){out.push(P);if(dQ>0){const t=dP/(dP-dQ);out.push({x:P.x+(Q.x-P.x)*t,y:P.y+(Q.y-P.y)*t,e:lab})}}
  else if(dQ<=0){const t=dP/(dP-dQ);out.push({x:P.x+(Q.x-P.x)*t,y:P.y+(Q.y-P.y)*t,e:P.e})}}
 return out}
function dedup(p){const o=[];for(let k=0;k<p.length;k++){const a=p[k],b=p[(k+1)%p.length];if(Math.abs(a.x-b.x)+Math.abs(a.y-b.y)>1e-6)o.push(a)}return o}
function segX(a,b,c,d){const o=(p,q,r)=>(q.x-p.x)*(r.y-p.y)-(q.y-p.y)*(r.x-p.x);const d1=o(c,d,a),d2=o(c,d,b),d3=o(a,b,c),d4=o(a,b,d);return d1*d2<0&&d3*d4<0}
function selfX(p){const n=p.length;for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(i===0&&j===n-1)continue;if(segX(p[i],p[(i+1)%n],p[j],p[(j+1)%n]))return true}return false}
function maskInfo(){const c=drawSkull(1),d=c.getContext('2d').getImageData(0,0,SKW,SKH).data,al=new Uint8Array(SKW*SKH);let x0=SKW,y0=SKH,x1=0,y1=0,area=0;
 for(let i=0;i<al.length;i++){const v=d[i*4+3];al[i]=v;if(v>128){area++;const x=i%SKW,y=(i/SKW)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
 const G=4,GW=Math.ceil(SKW/G),GH=Math.ceil(SKH/G),gin=new Uint8Array(GW*GH);let gc=0;const sp=[];
 for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++){const x=gx*G+2,y=gy*G+2;if(x<SKW&&y<SKH&&al[y*SKW+x]>128){gin[gy*GW+gx]=1;gc++;if(!(gx%2)&&!(gy%2))sp.push(x,y)}}
 free(c);return{al,x0,y0,x1,y1,area,G,GW,GH,gin,gc,sp}}
function seeds(M,n,r){const sp=M.sp,m=sp.length/2,S=[],D=new Float64Array(m).fill(1e18);
 let k=Math.floor(r()*m);for(let t=0;t<n;t++){S.push({x:sp[2*k],y:sp[2*k+1]});let sum=0;
  for(let i=0;i<m;i++){const d=(sp[2*i]-S[t].x)**2+(sp[2*i+1]-S[t].y)**2;if(d<D[i])D[i]=d;sum+=D[i]}
  let u=r()*sum;k=m-1;for(let i=0;i<m;i++){u-=D[i];if(u<=0){k=i;break}}}
 for(let it=0;it<2;it++){const ax=new Float64Array(n),ay=new Float64Array(n),cn=new Uint32Array(n);
  for(let i=0;i<m;i++){const x=sp[2*i],y=sp[2*i+1];let b=0,bd=1e18;for(let j=0;j<n;j++){const d=(S[j].x-x)**2+(S[j].y-y)**2;if(d<bd){bd=d;b=j}}ax[b]+=x;ay[b]+=y;cn[b]++}
  for(let j=0;j<n;j++)if(cn[j]){S[j].x=ax[j]/cn[j];S[j].y=ay[j]/cn[j]}}
 return S}
function cells(S){return S.map((s,i)=>{let poly=[{x:-24,y:-24,e:-1},{x:SKW+24,y:-24,e:-1},{x:SKW+24,y:SKH+24,e:-1},{x:-24,y:SKH+24,e:-1}];
 S.forEach((t,j)=>{if(j!==i)poly=clipHalf(poly,2*(t.x-s.x),2*(t.y-s.y),t.x*t.x+t.y*t.y-s.x*s.x-s.y*s.y,j)});return dedup(poly)})}
function kinks(C,r){const KM=new Map(),key=(i,j)=>Math.min(i,j)+','+Math.max(i,j),use=new Map();
 C.forEach((poly,i)=>poly.forEach((V,k)=>{if(V.e>=0){const q=key(i,V.e);use.set(q,(use.get(q)||0)+1)}
  const j=V.e;if(j<=i)return;const W=poly[(k+1)%poly.length],dx=W.x-V.x,dy=W.y-V.y,L=Math.hypot(dx,dy);if(L<16)return;
  const nx=-dy/L,ny=dx/L,sg=r()<.5?-1:1,at=(t,o)=>({x:V.x+dx*t+nx*o,y:V.y+dy*t+ny*o});
  KM.set(key(i,j),L>64?[at(.27+r()*.1,sg*(.06+r()*.06)*L),at(.63+r()*.1,-sg*(.05+r()*.06)*L)]:[at(.42+r()*.16,sg*(.08+r()*.07)*L)])}));
 for(const q of[...KM.keys()])if(use.get(q)!==2)KM.delete(q);
 return C.map((poly,i)=>{const o=[];poly.forEach(V=>{o.push({x:V.x,y:V.y});if(V.e>=0){const kp=KM.get(key(i,V.e));if(kp)(i<V.e?kp:kp.slice().reverse()).forEach(q=>o.push({x:q.x,y:q.y}))}});return o})}
function topSeed(S){let t=0,bd=1e18;S.forEach((s,i)=>{const d=(s.x-300)**2+(s.y-40)**2;if(d<bd){bd=d;t=i}});return t}
// at first the top piece hangs on the hook alone: move its seed sideways until the piece's middle is right below the hook
function centreTop(M,S){const{G,GW,GH,gin}=M,n=S.length,t=topSeed(S);
 for(let it=0;it<10;it++){let sx=0,c=0;const tx=S[t].x,ty=S[t].y;
  for(let gy=0;gy<GH;gy++){const y=gy*G+2;if(y>ty+300)break;for(let gx=0;gx<GW;gx++){if(!gin[gy*GW+gx])continue;const x=gx*G+2,d0=(tx-x)**2+(ty-y)**2;let mine=true;
   for(let j=0;j<n;j++)if(j!==t&&(S[j].x-x)**2+(S[j].y-y)**2<d0){mine=false;break}if(mine){sx+=x;c++}}}
  if(!c)break;const dx=sx/c-300;if(Math.abs(dx)<.4)break;S[t].x=Math.max(200,Math.min(400,tx-dx*1.6))}}
function cut(M,n,seed){let best=null;
 for(let at=0;at<16;at++){const r=xs(seed+at*7919+n*31),S=seeds(M,n,r);centreTop(M,S);const ks=(r()*4294967296)>>>0;let res=null;
  // the kinks shift the top piece a little: correct its seed once or twice more
  for(let k=0;k<3;k++){res=pieces(M,kinks(cells(S),xs(ks)),S);const tp=res.P.find(p=>pip(p.poly,300,40));res.tdx=tp?tp.cx-300:99;if(Math.abs(res.tdx)<=2.5)break;S[topSeed(S)].x-=res.tdx*1.6}
  if(Math.abs(res.tdx)>2.5)res.bad+=1;
  if(!best||res.bad<best.bad)best=res;if(!res.bad)break}
 return best.P}
function pieces(M,polys,S){const{G,GW,GH,gin}=M,n=polys.length,lab=new Int16Array(GW*GH).fill(-1);let bad=0;
 polys.forEach(p=>{if(selfX(p))bad+=5});
 const bb=polys.map(p=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;p.forEach(v=>{if(v.x<x0)x0=v.x;if(v.x>x1)x1=v.x;if(v.y<y0)y0=v.y;if(v.y>y1)y1=v.y});return{x0,y0,x1,y1}});
 for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++){const id=gy*GW+gx;if(!gin[id])continue;const x=gx*G+2,y=gy*G+2;let L=-1;
  for(let i=0;i<n;i++){const b=bb[i];if(x<b.x0||x>b.x1||y<b.y0||y>b.y1)continue;if(pip(polys[i],x,y)){L=i;break}}
  if(L<0){let bd=1e18;S.forEach((s,i)=>{const d=(s.x-x)**2+(s.y-y)**2;if(d<bd){bd=d;L=i}})}
  lab[id]=L}
 const P=polys.map((poly,i)=>({i,poly,cnt:0,sx:0,sy:0,gx0:1e9,gy0:1e9,gx1:-1e9,gy1:-1e9,edge:false,nbs:new Set(),comp:0}));
 for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++){const id=gy*GW+gx,L=lab[id];if(L<0)continue;const p=P[L],x=gx*G+2,y=gy*G+2;
  p.cnt++;p.sx+=x;p.sy+=y;if(x<p.gx0)p.gx0=x;if(x>p.gx1)p.gx1=x;if(y<p.gy0)p.gy0=y;if(y>p.gy1)p.gy1=y;
  for(const q of[gx>0?id-1:-1,gx<GW-1?id+1:-1,gy>0?id-GW:-1,gy<GH-1?id+GW:-1]){if(q<0||lab[q]<0){p.edge=true;continue}if(lab[q]!==L)p.nbs.add(lab[q])}}
 // every piece must be one connected part
 const seen=new Uint8Array(GW*GH);
 for(let id=0;id<lab.length;id++){const L=lab[id];if(L<0||seen[id])continue;P[L].comp++;const st=[id];seen[id]=1;
  while(st.length){const c=st.pop(),cx=c%GW,cy=(c/GW)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const q=ny*GW+nx;if(!seen[q]&&lab[q]===L){seen[q]=1;st.push(q)}}}}
 const mean=M.gc/n;
 P.forEach((p,i)=>{if(p.comp!==1)bad+=3;if(p.cnt<.42*mean||p.cnt>2.2*mean)bad++;
  p.cx=p.sx/Math.max(1,p.cnt);p.cy=p.sy/Math.max(1,p.cnt);
  // an inner point near the middle (all 8 neighbours belong to the same piece)
  let bd=1e18,any=null,ad=1e18;
  for(let gy=Math.max(1,(p.gy0-2)/G|0);gy<=Math.min(GH-2,(p.gy1-2)/G|0);gy++)for(let gx=Math.max(1,(p.gx0-2)/G|0);gx<=Math.min(GW-2,(p.gx1-2)/G|0);gx++){const id=gy*GW+gx;if(lab[id]!==i)continue;const x=gx*G+2,y=gy*G+2,d=(x-p.cx)**2+(y-p.cy)**2;
   if(d<ad){ad=d;any=[x,y]}let inner=true;for(let dy=-1;dy<=1&&inner;dy++)for(let dx=-1;dx<=1;dx++)if(lab[id+dy*GW+dx]!==i){inner=false;break}
   if(inner&&d<bd){bd=d;p.hx=x;p.hy=y}}
  if(p.hx==null){p.hx=any?any[0]:p.cx;p.hy=any?any[1]:p.cy}
  const b=bb[i];p.bx0=Math.max(0,Math.floor(Math.max(b.x0,p.gx0-7)));p.by0=Math.max(0,Math.floor(Math.max(b.y0,p.gy0-7)));
  p.bx1=Math.min(SKW,Math.ceil(Math.min(b.x1,p.gx1+7)));p.by1=Math.min(SKH,Math.ceil(Math.min(b.y1,p.gy1+7)));
  p.nb=[...p.nbs];delete p.nbs});
 return{P,bad}}
function polyPath(poly){const p=new Path2D();poly.forEach((v,i)=>i?p.lineTo(v.x,v.y):p.moveTo(v.x,v.y));p.closePath();return p}
const free=c=>{if(c){c.width=0;c.height=0}};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,h);return c};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ===== the game: the skull hangs on a hook, the way the show does it ===== */
function mount(view,meta){
 const NS=[12,25,40];let N=PV.store.get('skN',25);if(!NS.includes(N))N=25;
 let sil=!!PV.store.get('skSil',false),snd=!!PV.store.get('skSnd',true);
 view.innerHTML=`<style>
 .skl .stg{position:relative;max-width:1080px;border-radius:16px;overflow:hidden;border:1px solid var(--line);touch-action:none;user-select:none;-webkit-user-select:none;background:#8fbfe3;margin-top:6px}
 .skl canvas{display:block;width:100%;height:auto;touch-action:none;cursor:grab}
 .skl canvas.gr{cursor:grabbing}
 .skl .opts{display:flex;gap:16px;flex-wrap:wrap;align-items:center;font-size:14px;color:var(--mut);margin:6px 0}.skl .opts label{display:flex;gap:6px;align-items:center;min-height:32px;cursor:pointer}
 .skl .seg .btn[aria-pressed=true]{color:#ffd9a8;font-weight:700}
 </style>
 <div class="pv skl"><h1>${PV.esc(meta.t)}</h1><p class="goal">Лъскав син череп с орнаменти, нарязан на неправилни части. Виси на кука като в предаването: в началото на куката е само горното парче, а ти окачваш останалите под него. Рисунката е моя, не е от предаването.</p>
 <div class="bar seg" id="nb">${NS.map(k=>`<button class="btn sm" data-n="${k}" aria-pressed="false">${k} части${k===25?' ★':''}</button>`).join('')}</div>
 <div class="opts"><label><input type="checkbox" id="sl"> Блед силует на черепа</label><label><input type="checkbox" id="sd"> Звук</label></div>
 <div class="stat"><span>Окачени <b id="cnt">0</b> от <b id="tot">0</b></span><span>Време <b id="tm">0:00</b></span><span>Подсказки <b id="hc">0</b></span><span>Рекорд <b id="rc">—</b></span></div>
 <div class="stg" id="stg"><canvas id="cv" role="img" aria-label="Черепът виси на кука, а частите му са на масата отдолу"></canvas></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm pri" id="sn">Следваща част ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button><button class="btn" id="nw">↺ Ново нарязване</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>На куката виси само горното парче. Хвани част от масата и я занеси на мястото ѝ в черепа. Пусни я — ако е точно на мястото си и до вече окачена част, тя се закача.</li>
 <li>Пусната във въздуха, но не на мястото си, частта пада право надолу на масата.</li>
 <li>На масата частите стоят там, където ги пуснеш. Две съседни части, сложени точно една до друга, прищракват и после се местят заедно — така можеш да сглобиш парче на масата и да го окачиш наведнъж.</li>
 <li>Черепът виси от една точка, затова се накланя и люлее според това кои части са окачени — точно като истински. Мястото на следващата част се мести с него.</li>
 <li>Частите не се въртят. Ориентири: контурът на черепа, очите, носът, зъбите и орнаментите.</li>
 <li>„Блед силует“ показва целия череп бледо. „Подсказка“ светва част, която може да се окачи сега, и мястото ѝ. „Решение“ окачва частите една по една.</li>
 <li>Рекордът се пази само за игра без помощ — без силует, подсказки и решение.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),cv=$('#cv'),stg=$('#stg'),ctx=cv.getContext('2d'),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.textContent=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 const M=maskInfo(),OP=new Path2D();spl(OP,skullOutline());
 // the pivot: the inside of the ring screwed into the top of the skull (art units, just above the picture)
 const HK={x:300,y:-6},GRAV=5000,DAMP=1.3;
 let ART=null,artK=0,P=[],Z=[],G=[],L=null,dpr=1,W=0,H=0,BASE=null,ASM=null,ASMS=null,apd=0,top=null;
 let done=false,hints=0,helped=false,sel=null,drag=null,raf=0,solMode=false,busy=false,hintP=null,hintT=0,shineT=0,flash=[],fly=[];
 let th=0,om=0,mp=null,swinging=false,lastT=0;
 const play=k=>{if(snd)try{SND[k]()}catch(e){}};
 const recs=()=>{const r=PV.store.get('skRec2',{});return r&&typeof r==='object'?r:{}};
 const showRec=()=>{const r=recs()[N];$('#rc').textContent=r?PV.fmt(r):'—'};
 // a loose part lies flat on the table: piece p sits at tgt(p) shifted by its part's offset o (o = where the picture's corner would be)
 const tgt=p=>({x:p.bx0*L.s,y:p.by0*L.s});
 const ctr=p=>[p.x+(p.hx-p.bx0)*L.s,p.y+(p.hy-p.by0)*L.s];
 const pw=p=>(p.bx1-p.bx0)*L.s,ph=p=>(p.by1-p.by0)*L.s;
 const thr=()=>clamp(.3*Math.sqrt(M.gc*16/Math.max(1,P.length))*L.s,12,24);
 const hungN=()=>P.filter(p=>p.hung).length;
 // where a point of the picture is right now in the hanging skull
 function asmPt(ax,ay){const c=Math.cos(th),sn=Math.sin(th),dx=(ax-HK.x)*L.s,dy=(ay-HK.y)*L.s;return{x:L.pv.x+dx*c-dy*sn,y:L.pv.y+dx*sn+dy*c}}
 const abox=g=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;g.P.forEach(p=>{if(p.bx0<x0)x0=p.bx0;if(p.by0<y0)y0=p.by0;if(p.bx1>x1)x1=p.bx1;if(p.by1>y1)y1=p.by1});return{x0,y0,x1,y1}};
 const gbox=(g,o)=>{const a=abox(g),s=L.s;o=o||g.o;return{x0:a.x0*s+o.x,y0:a.y0*s+o.y,x1:a.x1*s+o.x,y1:a.y1*s+o.y}};
 function setO(g,o,k){g.o={x:o.x,y:o.y};g.P.forEach(p=>{const t=tgt(p),x=t.x+o.x,y=t.y+o.y;if(k)p.mv={x,y,k};else{p.x=x;p.y=y;p.mv=null}})}
 // while it is carried, the middle of a part stays over the picture
 function holdO(g,o){const b=gbox(g,o),cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2;return{x:o.x+clamp(cx,0,W)-cx,y:o.y+clamp(cy,0,H)-cy}}
 // where parts can lie: the table, and (on a wide screen) also the ground under the skull
 const inside=(R,x,y)=>x>=R.x&&x<=R.x+R.w&&y>=R.y&&y<=R.y+R.h;
 function regionOf(g,o){const b=gbox(g,o),cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2;let R=L.R.find(R=>inside(R,cx,cy));
  if(!R){let bd=1e18;L.R.forEach(Q=>{const d=Math.hypot(clamp(cx,Q.x,Q.x+Q.w)-cx,clamp(cy,Q.y,Q.y+Q.h)-cy);if(d<bd){bd=d;R=Q}})}return R}
 // a part put down on the table (or the ground) slides fully onto it
 function inT(g,o,F){const b=gbox(g,o),w=b.x1-b.x0,h=b.y1-b.y0;F=F||regionOf(g,o);let dx=0,dy=0;
  if(w>F.w)dx=F.x+(F.w-w)/2-b.x0;else if(b.x0<F.x)dx=F.x-b.x0;else if(b.x1>F.x+F.w)dx=F.x+F.w-b.x1;
  if(h>F.h)dy=F.y+F.h-b.y1;else if(b.y0<F.y)dy=F.y-b.y0;else if(b.y1>F.y+F.h)dy=F.y+F.h-b.y1;return{x:o.x+dx,y:o.y+dy}}
 const count=()=>{$('#cnt').textContent=hungN();$('#tot').textContent=P.length};
 /* --- layout: tall screens get the table below the skull; wide ones get the skull on the left, the table on the right and the ground below the skull --- */
 function layout(){const w=Math.max(280,Math.floor(stg.clientWidth||340)),vh=window.innerHeight||800;
  const top=50,gap=12,m=8,ht=M.y1+4-HK.y,A=M.area*1.9,qd=(a,b,c)=>(-b+Math.sqrt(b*b-4*a*c))/(2*a),pc=Math.sqrt(M.area/Math.max(12,N))*1.25;
  // tall: the skull's height plus a table big enough for all the pieces fill the height
  const hP=Math.round(Math.max(460,Math.min(vh-(w<520?96:64),w*2.1))),WfP=w-2*m;
  const sP=Math.min(qd(A/WfP,ht,top+gap+2*m-hP),(w-16)/(SKW*1.18),1.1);
  // wide: the table on the right must hold all the pieces; the ground strip below the skull may overlap its chin on short screens
  const hL=Math.round(Math.max(300,Math.min(vh-64,w*.9))),kw=SKW*1.22,sA=qd(A,kw*(hL-2*m),-(w-gap-3*m)*(hL-2*m));
  let sL=Math.min(sA,(hL-top-m)/ht,1.1);const sB=Math.min(sA,(hL-top-gap-2*m)/(ht+pc),1.1);if(sB>=sL*.92)sL=sB;
  const land=w>=520&&(sL>sP*1.04||vh<600);
  if(!land){const s=sP,gy=Math.round(top+ht*s+gap),F={x:m,y:gy+m,w:WfP,h:hP-gy-2*m};return{w,h:hP,s,land,pv:{x:w/2,y:top},gy,F,Gd:F,R:[F]}}
  const s=sL,HA=Math.round(kw*s)+2*m,F={x:HA+gap,y:m,w:w-HA-gap-m,h:hL-2*m},gh=Math.round(clamp(pc*s+2*m,40,hL*.3)),Gd={x:m,y:hL-m-gh,w:HA-2*m,h:gh};
  return{w,h:hL,s,land,pv:{x:HA/2,y:top},gy:Gd.y,F,Gd,R:[F,Gd]}}
 function setup(){dpr=Math.min(2.5,window.devicePixelRatio||1);L=layout();W=L.w;H=L.h;
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.height=H+'px';
  const k=L.s*dpr>1.02?2:1;if(k!==artK){free(ART);ART=drawSkull(k);artK=k}
  P.forEach(renderPiece);buildBase();buildAsm()}
 function freePiece(p){free(p.cv);free(p.sh);if(p.tc)Object.values(p.tc).forEach(free);p.cv=p.sh=null;p.tc={}}
 function renderPiece(p){freePiece(p);const s=L.s,r=s*dpr,pd=3,TX=p.bx0*s*dpr,TY=p.by0*s*dpr,fx=Math.floor(TX)-pd,fy=Math.floor(TY)-pd;
  const w=Math.ceil((p.bx1-p.bx0)*r+TX-fx)+pd,h=Math.ceil((p.by1-p.by0)*r+TY-fy)+pd,c=mk(w,h),x=c.getContext('2d');
  x.translate(TX-fx,TY-fy);x.scale(r,r);x.translate(-p.bx0,-p.by0);const pp=polyPath(p.poly);
  x.save();x.clip(pp);x.drawImage(ART,0,0,SKW,SKH);x.globalCompositeOperation='source-atop';x.lineJoin='round';
  x.strokeStyle='rgba(2,8,34,.9)';x.lineWidth=2.6/s;x.stroke(pp);
  x.translate(.9/s,.9/s);x.strokeStyle='rgba(205,235,255,.5)';x.lineWidth=1.5/s;x.stroke(pp);x.restore();
  p.cv=c;p.dx=fx/dpr-p.bx0*s;p.dy=fy/dpr-p.by0*s;p.tc={};
  const sb=Math.ceil(7*dpr),sc=mk(w+2*sb,h+2*sb),sx=sc.getContext('2d'),off=w+2*sb+40;
  sx.shadowColor='rgba(20,8,0,.6)';sx.shadowBlur=sb*.9;sx.shadowOffsetX=off;sx.drawImage(c,sb-off,sb);p.sh=sc;p.sb=sb/dpr}
 function tint(p,col){if(p.tc[col])return p.tc[col];const c=mk(p.cv.width,p.cv.height),x=c.getContext('2d');x.drawImage(p.cv,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);return p.tc[col]=c}
 function planks(x,X,Y,w,h,r){x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.fillStyle='#6a4524';x.fillRect(X,Y,w,h);const tones=['#7a5130','#6c4627','#77502e','#664024'];
  for(let y=Y,k=0;y<Y+h;y+=44,k++){const g2=x.createLinearGradient(0,y,0,y+44);g2.addColorStop(0,tones[k%4]);g2.addColorStop(1,'#5a3a1d');x.fillStyle=g2;x.fillRect(X,y,w,44);
   x.fillStyle='rgba(0,0,0,.35)';x.fillRect(X,y+42.5,w,1.5);x.fillStyle='rgba(255,220,170,.08)';x.fillRect(X,y,w,1);
   x.strokeStyle='rgba(40,20,5,.2)';x.lineWidth=1;for(let i=0;i<6;i++){let yy=y+5+r()*34;x.beginPath();x.moveTo(X,yy);for(let xx=X;xx<X+w;xx+=40){const ny=yy+(r()-.5)*4;x.quadraticCurveTo(xx+20,(yy+ny)/2+(r()-.5)*4,xx+40,ny);yy=ny}x.stroke()}
   if(r()<.45){const kx=X+r()*w,ky=y+22;x.strokeStyle='rgba(40,20,5,.28)';for(let q=1;q<4;q++){x.beginPath();x.ellipse(kx,ky,q*5,q*2.2,0,0,7);x.stroke()}}}x.restore()}
 function buildBase(){BASE=mk(cv.width,cv.height);const x=BASE.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);const r=xs(77),pv=L.pv,s=L.s,SW=L.land?L.F.x-6:W,gy=L.gy;
  // sky, a few clouds and a line of bushes far away
  let g=x.createLinearGradient(0,0,0,gy);g.addColorStop(0,'#4f8fcf');g.addColorStop(.55,'#9cc9ea');g.addColorStop(1,'#dcebe3');x.fillStyle=g;x.fillRect(0,0,SW,gy+2);
  x.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<6;i++){const cx=r()*SW,cy=26+r()*gy*.42,cw=30+r()*60;x.beginPath();x.ellipse(cx,cy,cw,cw*.26,0,0,7);x.fill();x.beginPath();x.ellipse(cx+cw*.3,cy-cw*.13,cw*.45,cw*.24,0,0,7);x.fill()}
  const hy=gy-clamp(gy*.13,24,64);
  x.fillStyle='#86ad74';x.beginPath();x.moveTo(0,gy+2);for(let xx=0;xx<=SW+20;xx+=20)x.lineTo(xx,hy+Math.sin(xx*.045)*6+r()*6);x.lineTo(SW+20,gy+2);x.closePath();x.fill();
  x.fillStyle='#6b955f';x.beginPath();x.moveTo(0,gy+2);for(let xx=0;xx<=SW+16;xx+=16)x.lineTo(xx,hy+16+Math.sin(xx*.08+1)*4+r()*5);x.lineTo(SW+16,gy+2);x.closePath();x.fill();
  // the frame: two slanted legs and a beam across
  const bw=clamp(SKW*s*1.22,180,SW-24),bx0=pv.x-bw/2,bx1=pv.x+bw/2,by=8,bh=13,lw=clamp(10*s+5,8,15),sp=clamp(gy*.1,14,56);
  const pole=(x0,y0,x1,y1)=>{const dx=x1-x0,dy=y1-y0,l=Math.hypot(dx,dy),nx=-dy/l*lw/2,ny=dx/l*lw/2,gr=x.createLinearGradient(x0-nx,y0-ny,x0+nx,y0+ny);
   gr.addColorStop(0,'#7c4f27');gr.addColorStop(.45,'#b8834b');gr.addColorStop(1,'#64401f');x.fillStyle=gr;x.beginPath();x.moveTo(x0-nx,y0-ny);x.lineTo(x1-nx,y1-ny);x.lineTo(x1+nx,y1+ny);x.lineTo(x0+nx,y0+ny);x.closePath();x.fill();x.strokeStyle='rgba(50,25,8,.5)';x.lineWidth=1;x.stroke()};
  pole(bx0+lw*.7,by+bh*.5,bx0-sp,gy+6);pole(bx1-lw*.7,by+bh*.5,bx1+sp,gy+6);
  g=x.createLinearGradient(0,by,0,by+bh);g.addColorStop(0,'#c8915a');g.addColorStop(1,'#7a4c25');x.fillStyle=g;x.beginPath();rrect(x,bx0-10,by,bw+20,bh,3);x.fill();x.strokeStyle='rgba(50,25,8,.6)';x.lineWidth=1;x.stroke();
  x.fillStyle='rgba(255,230,190,.25)';x.fillRect(bx0-8,by+1.5,bw+16,1.5);
  // the rope down to the hook
  x.lineCap='round';x.strokeStyle='#cdb88c';x.lineWidth=3.4;x.beginPath();x.moveTo(pv.x-6,by+bh-1);x.lineTo(pv.x-6,pv.y-31);x.stroke();
  x.strokeStyle='rgba(95,72,40,.6)';x.lineWidth=1;for(let yy=by+bh+1;yy<pv.y-32;yy+=3.5){x.beginPath();x.moveTo(pv.x-7.6,yy);x.lineTo(pv.x-4.4,yy+2.4);x.stroke()}
  if(!L.land){// the table with the pieces, right below the skull
   planks(x,0,gy+6,W,H-gy-6,r);x.fillStyle='#4a2d14';x.fillRect(0,gy,W,6);x.fillStyle='rgba(255,220,170,.28)';x.fillRect(0,gy,W,1);x.fillStyle='rgba(0,0,0,.3)';x.fillRect(0,gy+6,W,2);return}
  // wide: sand under the skull, the table on the right
  g=x.createLinearGradient(0,gy-4,0,H);g.addColorStop(0,'#d9bf8a');g.addColorStop(1,'#c4a26a');x.fillStyle=g;x.fillRect(0,gy-4,SW,H-gy+4);
  x.fillStyle='rgba(120,90,40,.25)';for(let i=0;i<SW*(H-gy)/60;i++){x.fillRect(r()*SW,gy-2+r()*(H-gy+2),1.4,1.4)}
  x.fillStyle='rgba(255,245,215,.35)';x.fillRect(0,gy-4,SW,1.5);
  x.save();x.shadowColor='rgba(0,0,0,.45)';x.shadowBlur=10*dpr;x.shadowOffsetX=-3*dpr;x.fillStyle='#4a2d14';x.fillRect(SW,0,W-SW,H);x.restore();
  planks(x,SW+5,0,W-SW-5,H,r);x.fillStyle='#4a2d14';x.fillRect(SW,0,5,H);x.fillStyle='rgba(255,220,170,.25)';x.fillRect(SW+5,0,1,H)}
 // the hanging pieces, drawn once into their own picture that then only turns with the skull
 function buildAsm(){const s=L.s,pd=Math.ceil(12*dpr),w=Math.ceil(SKW*s*dpr)+2*pd,h=Math.ceil(SKH*s*dpr)+2*pd;apd=pd;
  if(!ASM||ASM.width!==w||ASM.height!==h){free(ASM);free(ASMS);ASM=mk(w,h);ASMS=mk(w,h)}
  const x=ASM.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.clearRect(0,0,w,h);
  if(done){x.setTransform(s*dpr,0,0,s*dpr,pd,pd);x.drawImage(ART,0,0,SKW,SKH);x.setTransform(1,0,0,1,0,0)}
  else P.forEach(p=>{if(p.hung)x.drawImage(p.cv,pd+Math.round((p.bx0*s+p.dx)*dpr),pd+Math.round((p.by0*s+p.dy)*dpr))});
  const y=ASMS.getContext('2d');y.setTransform(1,0,0,1,0,0);y.clearRect(0,0,w,h);y.save();y.shadowColor='rgba(12,24,48,.45)';y.shadowBlur=8*dpr;y.shadowOffsetX=w+30;y.drawImage(ASM,-w-30,0);y.restore();
  if(sil&&!done){x.save();x.globalCompositeOperation='destination-over';x.setTransform(s*dpr,0,0,s*dpr,pd,pd);x.globalAlpha=.26;x.drawImage(ART,0,0,SKW,SKH);x.restore()}}
 /* --- the pendulum: the skull hangs from one point, so it turns until its centre of mass is right below the hook --- */
 function massProps(){let m=0,X=0,Y=0,I=0;P.forEach(p=>{if(!p.hung)return;const w=p.cnt,x=p.cx-HK.x,y=p.cy-HK.y,bw=p.gx1-p.gx0,bh=p.gy1-p.gy0;m+=w;X+=w*x;Y+=w*y;I+=w*(x*x+y*y+(bw*bw+bh*bh)/12)});return{M:m,X:X/m,Y:Y/m,I}}
 function swing(){if(!swinging){swinging=true;lastT=performance.now()}kick()}
 /* --- drawing --- */
 const kick=()=>{if(!raf)raf=requestAnimationFrame(frame)};
 function drawRun(x,ps,lift,hp,pulse){const rd=lift?v=>v:v=>Math.round(v*dpr)/dpr;x.save();
  // the part in the hand is lifted a little: one piece around its middle, a joined part around the finger
  if(lift){let cx=lift.X,cy=lift.Y,sc=1.025;if(ps.length===1){const p=ps[0];cx=p.x+p.dx+p.cv.width/dpr/2;cy=p.y+p.dy+p.cv.height/dpr/2;sc=1.04}
   x.translate(cx,cy);x.scale(sc,sc);x.translate(-cx,-cy)}
  const o=lift?9:2.5;ps.forEach(p=>x.drawImage(p.sh,rd(p.x+p.dx-p.sb+o*.6),rd(p.y+p.dy-p.sb+o),p.sh.width/dpr,p.sh.height/dpr));
  const h=hp&&ps.includes(hp)?hp:null;
  if(h){const w=h.cv.width/dpr,hh=h.cv.height/dpr,sc=1.1+.07*pulse;x.save();x.translate(h.x+h.dx+w/2,h.y+h.dy+hh/2);x.scale(sc,sc);x.globalAlpha=.6+.4*pulse;x.shadowColor='rgba(255,210,74,.95)';x.shadowBlur=14*dpr;x.drawImage(tint(h,'#ffd24a'),-w/2,-hh/2,w,hh);x.restore()}
  ps.forEach(p=>x.drawImage(p.cv,rd(p.x+p.dx),rd(p.y+p.dy),p.cv.width/dpr,p.cv.height/dpr));
  if(h&&ps.length>1){x.globalAlpha=.18+.3*pulse;x.drawImage(tint(h,'#ffd24a'),rd(h.x+h.dx),rd(h.y+h.dy),h.cv.width/dpr,h.cv.height/dpr);x.globalAlpha=1}
  x.restore()}
 // a part on its way into the skull: it flies there and turns with the skull's tilt
 function drawPosed(x,g,S,a,c){const s=L.s,cs=Math.cos(a),sn=Math.sin(a);x.save();x.setTransform(dpr*cs,dpr*sn,-dpr*sn,dpr*cs,S.x*dpr,S.y*dpr);
  g.P.forEach(p=>x.drawImage(p.sh,p.bx0*s+p.dx-p.sb-c.x*s+2,p.by0*s+p.dy-p.sb-c.y*s+4,p.sh.width/dpr,p.sh.height/dpr));
  g.P.forEach(p=>x.drawImage(p.cv,p.bx0*s+p.dx-c.x*s,p.by0*s+p.dy-c.y*s,p.cv.width/dpr,p.cv.height/dpr));x.restore()}
 function drawHook(x){const pv=L.pv,c=Math.cos(th),sn=Math.sin(th),s=L.s,at=d=>({x:pv.x-sn*d,y:pv.y+c*d});x.save();x.lineCap='round';
  // the eye bolt in the top of the skull turns with it
  const rc=at(5.3),b0=at(10),b1=at((26-HK.y)*s+5);
  x.strokeStyle='#545d66';x.lineWidth=3.2;x.beginPath();x.moveTo(b0.x,b0.y);x.lineTo(b1.x,b1.y);x.stroke();
  x.strokeStyle='#909aa3';x.lineWidth=3;x.beginPath();x.arc(rc.x,rc.y,5,0,7);x.stroke();
  // the hook itself hangs still on the rope
  x.strokeStyle='#454d55';x.lineWidth=3.6;x.beginPath();x.moveTo(pv.x-6,pv.y-27);x.lineTo(pv.x-6,pv.y-7);x.arc(pv.x,pv.y-7,6,Math.PI,0,true);x.lineTo(pv.x+6,pv.y-12);x.stroke();
  x.strokeStyle='rgba(225,235,245,.55)';x.lineWidth=1;x.beginPath();x.moveTo(pv.x-7,pv.y-25);x.lineTo(pv.x-7,pv.y-8);x.stroke();
  x.strokeStyle='#454d55';x.lineWidth=2.4;x.beginPath();x.arc(pv.x-6,pv.y-30.5,3.4,0,7);x.stroke();x.restore()}
 function frame(){raf=0;if(!cv.isConnected)return;const now=performance.now();let more=false;
  if(swinging&&mp){const dt=Math.min(.04,Math.max(0,(now-lastT)/1000));lastT=now;
   for(let k=0;k<8;k++){const h=dt/8,wx=mp.X*Math.cos(th)-mp.Y*Math.sin(th);om+=(GRAV*mp.M*wx/mp.I-DAMP*om)*h;th+=om*h}
   const eq=Math.atan2(mp.X,mp.Y);if(Math.abs(om)<.003&&Math.abs(th-eq)<.0015){th=eq;om=0;swinging=false}else more=true}
  P.forEach(p=>{const m=p.mv;if(!m)return;const dx=m.x-p.x,dy=m.y-p.y;
   if(Math.hypot(dx,dy)<.5){p.x=m.x;p.y=m.y;p.mv=null;if(m.done)m.done()}else{p.x+=dx*(m.k||.25);p.y+=dy*(m.k||.25);more=true}});
  fly.slice().forEach(g=>{const f=g.fly;if(!f)return;
   if(f.k==='fall'){const dt=Math.min(.04,Math.max(0,(now-f.lt)/1000));f.lt=now;f.vy+=2600*dt;const y=g.o.y+f.vy*dt;
    if(y>=f.y1){setO(g,{x:f.x1,y:f.y1});land(g)}else{const u=f.y1>f.y0?(y-f.y0)/(f.y1-f.y0):1;setO(g,{x:f.x0+(f.x1-f.x0)*u,y});more=true}}
   else if(now-f.t0>=f.d)finishHang(g);else more=true});
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(BASE,0,0);
  // the hanging skull
  const s=L.s,c=Math.cos(th),sn=Math.sin(th),ox=L.pv.x-(c*HK.x-sn*HK.y)*s,oy=L.pv.y-(sn*HK.x+c*HK.y)*s;
  const asmT=(dx,dy)=>ctx.setTransform(dpr*c,dpr*sn,-dpr*sn,dpr*c,(ox+dx)*dpr,(oy+dy)*dpr),q=apd/dpr;
  asmT(3,6);ctx.drawImage(ASMS,-q,-q,ASMS.width/dpr,ASMS.height/dpr);
  asmT(0,0);ctx.drawImage(ASM,-q,-q,ASM.width/dpr,ASM.height/dpr);
  const hp=hintP&&!hintP.hung&&now-hintT<3400?hintP:null,pulse=.5+.5*Math.sin((now-hintT)/170);
  if(hp){ctx.globalAlpha=.3+.5*pulse;ctx.drawImage(tint(hp,'#ffd24a'),hp.bx0*s+hp.dx,hp.by0*s+hp.dy,hp.cv.width/dpr,hp.cv.height/dpr);ctx.globalAlpha=1;more=true}else hintP=null;
  flash=flash.filter(f=>{const a=1-(now-f.t0)/450;if(a<=0)return false;const p=f.p;if(!p.hung)return true;ctx.globalAlpha=a*.6;ctx.drawImage(tint(p,'#ffffff'),p.bx0*s+p.dx,p.by0*s+p.dy,p.cv.width/dpr,p.cv.height/dpr);ctx.globalAlpha=1;more=true;return true});
  if(shineT){const t=(now-shineT)/1300;if(t<1){ctx.save();ctx.scale(s,s);ctx.clip(OP);const bx=-250+t*1100,g=ctx.createLinearGradient(bx,0,bx+260,120);
    g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(0,0,SKW,SKH);ctx.restore();more=true}else shineT=0}
  ctx.setTransform(dpr,0,0,dpr,0,0);drawHook(ctx);
  // the pieces on the table lie in runs, one run per part: shadows first, so no piece throws a shadow onto its neighbour
  const runs=[];Z.forEach(p=>{const g=p.g;if(!g||g.fly||(drag&&g===drag.g))return;const r=runs[runs.length-1];if(r&&r.g===g)r.ps.push(p);else runs.push({g,ps:[p]})});
  runs.forEach(r=>drawRun(ctx,r.ps,null,hp,pulse));
  fly.forEach(g=>{const f=g.fly;if(!f)return;if(f.k==='fall')drawRun(ctx,g.P,null,null,0);
   else{const u=Math.min(1,(now-f.t0)/f.d),e=u*u*(3-2*u),T=asmPt(f.c.x,f.c.y);drawPosed(ctx,g,{x:f.S0.x+(T.x-f.S0.x)*e,y:f.S0.y+(T.y-f.S0.y)*e},th*e,f.c)}});
  if(drag)drawRun(ctx,drag.g.P,drag,hp,pulse);
  flash.forEach(f=>{const p=f.p;if(p.hung||!p.g)return;const a=1-(now-f.t0)/450;if(a<=0)return;ctx.globalAlpha=a*.6;ctx.drawImage(tint(p,'#ffffff'),p.x+p.dx,p.y+p.dy,p.cv.width/dpr,p.cv.height/dpr);ctx.globalAlpha=1;more=true});
  if(more)kick()}
 /* --- the pieces on the table --- */
 function scatter(){const F=L.F,s=L.s,put=[];Z=PV.shuffle(P.filter(p=>!p.hung));
  const it=Z.map(p=>({p,w:pw(p),h:ph(p),r:Math.sqrt(p.cnt*16)*s*.55,cx:0,cy:0}));
  it.forEach(q=>{let best=null,bs=-1;for(let t=0;t<40;t++){const cx=F.x+q.w/2+Math.random()*Math.max(0,F.w-q.w),cy=F.y+q.h/2+Math.random()*Math.max(0,F.h-q.h);let sc=1e9;
   put.forEach(o=>{sc=Math.min(sc,Math.hypot(o.cx-cx,o.cy-cy)/(o.r+q.r))});if(sc>bs){bs=sc;best=[cx,cy]}if(sc>1.1)break}q.cx=best[0];q.cy=best[1];put.push(q)});
  // push overlapping pieces apart, keep them on the table
  for(let k=0;k<80;k++){let mv=false;for(let a=0;a<it.length;a++)for(let b=a+1;b<it.length;b++){const A=it[a],B=it[b];let dx=B.cx-A.cx,dy=B.cy-A.cy;const d=Math.hypot(dx,dy)||.01,need=(A.r+B.r)*.96;
    if(d<need){const f=(need-d)/2;dx/=d;dy/=d;if(d<.02){dx=Math.random()-.5;dy=Math.random()-.5}A.cx-=dx*f;A.cy-=dy*f;B.cx+=dx*f;B.cy+=dy*f;mv=true}}
   it.forEach(q=>{q.cx=clamp(q.cx,F.x+q.w/2,F.x+Math.max(q.w/2,F.w-q.w/2));q.cy=clamp(q.cy,F.y+q.h/2,F.y+Math.max(q.h/2,F.h-q.h/2))});if(!mv)break}
  it.forEach(q=>{const t=tgt(q.p);setO(q.p.g,{x:q.cx-q.w/2-t.x,y:q.cy-q.h/2-t.y})})}
 function toTop(g){if(!g)return;const s=new Set(g.P);Z=Z.filter(q=>!s.has(q));g.P.forEach(p=>Z.push(p))}
 function settleG(g){g.P.forEach(p=>{const m=p.mv;if(m){p.x=m.x;p.y=m.y;p.mv=null;if(m.done)m.done()}})}
 function settle(){P.forEach(p=>{const m=p.mv;if(m){p.x=m.x;p.y=m.y;p.mv=null;if(m.done)m.done()}})}
 // finish every fall and every flight into the skull at once
 function settleFly(){fly.slice().forEach(g=>{const f=g.fly;if(!f)return;if(f.k==='fall'){setO(g,{x:f.x1,y:f.y1});land(g,true)}else finishHang(g)})}
 /* --- game --- */
 function newGame(){if(solMode)solEnd(true);drag=null;busy=false;fly=[];cv.classList.remove('gr');
  const seed=(Math.random()*2147483647)|0;P.forEach(freePiece);P=cut(M,N,seed).map(p=>Object.assign(p,{hung:false,mv:null,x:0,y:0,g:null}));
  top=P.find(p=>pip(p.poly,300,40))||P.reduce((a,b)=>a.cy<b.cy?a:b);top.hung=true;
  G=P.filter(p=>!p.hung).map(p=>p.g={P:[p],o:{x:0,y:0},fly:null});
  done=false;hints=0;helped=sil;sel=null;hintP=null;shineT=0;flash=[];$('#hc').textContent=0;
  mp=massProps();th=Math.atan2(mp.X,mp.Y);om=0;swinging=false;
  setup();scatter();count();showRec();tm.reset();
  view.querySelectorAll('#nb .btn').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===N));
  msg(`На куката виси горното парче. Останалите ${N-1} части са на масата — окачвай ги под него.`);kick()}
 // a part that fits flies into its place in the skull and hangs there for good
 function hangGroup(g,d,cb){settleG(g);const a=abox(g),c={x:(a.x0+a.x1)/2,y:(a.y0+a.y1)/2};
  g.fly={k:'hang',t0:performance.now(),d:d||190,c,S0:{x:g.o.x+c.x*L.s,y:g.o.y+c.y*L.s},cb};fly.push(g);kick()}
 function finishHang(g){const f=g.fly;g.fly=null;fly=fly.filter(x=>x!==g);G=G.filter(x=>x!==g);const I0=mp.I,now=performance.now(),set=new Set(g.P);
  g.P.forEach(p=>{p.hung=true;p.g=null;p.mv=null;if(hintP===p)hintP=null;flash.push({p,t0:now})});Z=Z.filter(q=>!set.has(q));if(sel&&set.has(sel))sel=null;
  // the new piece is at rest: the swing keeps its angular momentum, then the skull settles to its new tilt
  mp=massProps();om*=I0/mp.I;swing();buildAsm();count();play('click');
  const n=hungN();if(n<P.length&&!solMode)msg(`${g.P.length>1?'Закачиха се':'Закачи се'}! ${n} от ${P.length}.`,'ok');
  check();if(f&&f.cb)f.cb();kick()}
 // a part let go in the air that does not hang falls straight down onto the table, near its back edge
 function fallGroup(g){settleG(g);const F=L.Gd,b=gbox(g),bh=b.y1-b.y0,yTop=F.y+2+Math.random()*Math.max(0,Math.min(F.h-bh,F.h*.35));
  const o=inT(g,{x:g.o.x,y:g.o.y+yTop-b.y0},F);g.fly={k:'fall',vy:0,lt:performance.now(),x0:g.o.x,y0:g.o.y,x1:o.x,y1:Math.max(o.y,g.o.y)};fly.push(g);toTop(g);kick()}
 function land(g,quiet){g.fly=null;fly=fly.filter(x=>x!==g);if(!quiet)play('thud');kick()}
 // a neighbour in another loose part that lies right beside it, the way the picture goes on
 function joinFit(g){let best=null,bd=thr();
  g.P.forEach(p=>p.nb.forEach(j=>{const h=P[j].g;if(!h||h===g||h.fly)return;const d=Math.hypot(g.o.x-h.o.x,g.o.y-h.o.y);if(d<=bd){bd=d;best=h}}));return best}
 // two parts become one: the smaller one (or, if they are equal, the one just dropped) moves onto the other
 function merge(a,b){const keep=b.P.length>=a.P.length?b:a,oth=keep===a?b:a,now=performance.now();
  G=G.filter(x=>x!==oth);oth.P.forEach(p=>{const t=tgt(p);p.g=keep;keep.P.push(p);p.mv={x:t.x+keep.o.x,y:t.y+keep.o.y,k:.35};flash.push({p,t0:now})});
  toTop(keep);return keep}
 function dropGroup(g){if(done||solMode)return'free';const t=thr(),many=g.P.length>1;
  // does it hang? one of its pieces is on its place in the skull, next to a piece that already hangs
  let best=null,bd=1e9,lone=false,near=false;
  g.P.forEach(p=>{const T=asmPt(p.hx,p.hy),d=Math.hypot(g.o.x+p.hx*L.s-T.x,g.o.y+p.hy*L.s-T.y),nb=p.nb.some(j=>P[j].hung);
   if(nb){if(d<bd){bd=d;best=p}if(d<=t*2.5)near=true}else if(d<=t)lone=true});
  if(best&&bd<=t){hangGroup(g);return'hang'}
  // put right beside a neighbour lying on the table, it clicks onto it (and the part slides fully onto the table)
  let joined=false;for(let it=0;it<100;it++){const h=joinFit(g);if(!h)break;g=merge(g,h);joined=true}
  if(joined){const o=inT(g,g.o);if(Math.abs(o.x-g.o.x)+Math.abs(o.y-g.o.y)>.5)setO(g,o,.3);play('click');msg(`Щрак! Частите пасват една към друга — вече са ${g.P.length} заедно.`,'ok');return'join'}
  const b=gbox(g),F=L.Gd,cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2;
  if(!L.R.some(R=>inside(R,cx,cy))&&cy<F.y&&b.y1<F.y+F.h-2){fallGroup(g);
   msg(lone?`Мястото е вярно, но ${many?'частите нямат':'частта няма'} за какво да се закачи — първо окачи част до ${many?'тях':'нея'}. Падна на масата.`:near?`Почти — ${many?'частите не застанаха':'частта не застана'} точно на мястото си и ${many?'паднаха':'падна'} на масата.`:'Не пасна там — падна на масата.','bad');return'fall'}
  // on the table it simply stays where it was put down
  const o=inT(g,g.o);if(Math.abs(o.x-g.o.x)+Math.abs(o.y-g.o.y)>.5)setO(g,o,.3);
  play('thud');let nm=false;const t2=t*2.5;for(const p of g.P)for(const j of p.nb){const h=P[j].g;if(h&&h!==g&&!h.fly&&Math.hypot(g.o.x-h.o.x,g.o.y-h.o.y)<=t2)nm=true}
  msg(nm?'Почти пасва до съседната част — побутни я още малко.':'');return'free'}
 function check(){if(done||P.some(p=>!p.hung))return;done=true;const t=tm.stop();buildAsm();shineT=performance.now();play('win');kick();
  if(solMode){msg('Черепът е сглобен с решението — без рекорд.','ok');solShow();return}
  PV.markDone(meta.id);const R=recs(),old=R[N],nr=!helped&&(!old||t<old);if(nr){R[N]=t;PV.store.set('skRec2',R)}showRec();msg('Черепът виси цял!','ok');
  setTimeout(()=>{if(cv.isConnected&&done&&!solMode)PV.win(`${N} части за ${PV.fmt(t)}${hints?`, подсказки: ${hints}`:''}.${helped?' С помощ — без рекорд.':nr?' Нов рекорд!':''}`,newGame)},1500)}
 /* --- pointer --- */
 function loc(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
 function hit(p,X,Y){const ix=p.bx0+(X-p.x)/L.s,iy=p.by0+(Y-p.y)/L.s;if(ix<p.bx0||iy<p.by0||ix>=p.bx1||iy>=p.by1)return false;return M.al[(iy|0)*SKW+(ix|0)]>60&&pip(p.poly,ix,iy)}
 const free2=p=>!p.mv&&p.g&&!p.g.fly;
 function pick(X,Y){for(let k=Z.length-1;k>=0;k--){const p=Z[k];if(free2(p)&&hit(p,X,Y))return p}
  let best=null,bd=22;Z.forEach(p=>{if(!free2(p))return;const c=ctr(p),d=Math.hypot(c[0]-X,c[1]-Y);if(d<bd){bd=d;best=p}});return best}
 cv.addEventListener('pointerdown',e=>{if(solMode||done||drag)return;const[X,Y]=loc(e),p=pick(X,Y);if(!p||!p.g)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}
  const g=p.g;settleG(g);drag={g,p,id:e.pointerId,o0:{x:g.o.x,y:g.o.y},X0:X,Y0:Y,X,Y,moved:false};sel=p;toTop(g);cv.classList.add('gr');play('pick');kick()});
 cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const[X,Y]=loc(e);if(!drag.moved&&Math.hypot(X-drag.X0,Y-drag.Y0)<3)return;drag.moved=true;
  drag.X=X;drag.Y=Y;setO(drag.g,holdO(drag.g,{x:drag.o0.x+X-drag.X0,y:drag.o0.y+Y-drag.Y0}));kick()});
 const up=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;cv.classList.remove('gr');
  if(e.type==='pointercancel')setO(d.g,d.o0,.3);else if(!d.moved)msg(d.g.P.length>1?'Плъзни групата — окачи я на мястото ѝ в черепа или я остави на масата.':'Плъзни частта — окачи я на мястото ѝ в черепа или я остави на масата.');else dropGroup(d.g);kick()};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 /* --- help --- */
 const canHang=p=>!p.hung&&p.g&&!p.g.fly&&p.nb.some(j=>P[j].hung);
 // the next piece for the solution: of those that can hang now, the highest one
 function nextPiece(){const c=P.filter(canHang);if(!c.length)return null;c.sort((a,b)=>a.cy-b.cy||a.cx-b.cx);return c[0]}
 $('#hn').onclick=()=>{if(solMode||done)return;settle();settleFly();let p=sel&&canHang(sel)?sel:null;
  if(!p){const c=P.filter(canHang);if(!c.length)return;p=c[Math.floor(Math.random()*c.length)]}
  hints++;helped=true;$('#hc').textContent=hints;hintP=p;hintT=performance.now();toTop(p.g);
  msg(p.g.P.length>1?'Светещата част отива на светещото място в черепа — занеси там цялата ѝ група.':'Светещата част отива на светещото място в черепа.','ok');kick()};
 function solShow(){const n=hungN();$('#sbl').textContent=`Окачени ${n} от ${P.length}`;$('#sn').disabled=$('#sa').disabled=n===P.length}
 function solStart(){if(solMode||done)return;if(drag){setO(drag.g,drag.o0);drag=null;cv.classList.remove('gr')}settle();settleFly();
  solMode=true;helped=true;sel=null;hintP=null;$('#sb').classList.add('on');$('#mb').hidden=true;msg('Натискай „Следваща част“ — окачвам ги една по една, отгоре надолу.');solShow();kick()}
 function solEnd(quiet){if(!solMode)return;solMode=false;busy=false;$('#sb').classList.remove('on');$('#mb').hidden=false;if(!quiet)msg(done?'Готово.':'Продължаваш ти.');kick()}
 // one step: the highest piece that can hang flies up from the table, with its whole part
 function solStep(cb){if(busy||!solMode)return false;settle();settleFly();const p=nextPiece();if(!p)return false;busy=true;hangGroup(p.g,420,()=>{busy=false;solShow();if(cb)cb()});return true}
 $('#so').onclick=solStart;$('#sx').onclick=()=>solEnd(false);
 $('#sn').onclick=()=>solStep();
 $('#sa').onclick=()=>{if(busy)return;(function go(){if(!solMode||done)return;solStep(()=>setTimeout(go,70))})()};
 $('#nw').onclick=newGame;
 $('#nb').onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;N=+b.dataset.n;PV.store.set('skN',N);newGame()};
 $('#sl').checked=sil;$('#sl').onchange=()=>{sil=$('#sl').checked;PV.store.set('skSil',sil);if(sil&&!done)helped=true;buildAsm();kick();
  msg(sil?'Бледият силует е включен — тази игра вече е с помощ и няма да се запише като рекорд.':'Силуетът е скрит.')};
 $('#sd').checked=snd;$('#sd').onchange=()=>{snd=$('#sd').checked;PV.store.set('skSnd',snd)};
 /* --- resize: only when the width changes (the phone's address bar must not reshuffle anything) --- */
 let rzT=0;const relayout=()=>{if(!cv.isConnected)return;const w=Math.floor(stg.clientWidth||340);if(w===W&&Math.min(2.5,window.devicePixelRatio||1)===dpr)return;
  if(drag){setO(drag.g,drag.o0);drag=null;cv.classList.remove('gr')}settle();settleFly();
  // every part keeps its place on the table (or on the ground); the skull keeps its tilt
  const mem=G.map(g=>{const R=regionOf(g),ri=L.R.indexOf(R),b=gbox(g),bw=b.x1-b.x0,bh=b.y1-b.y0;return{g,ri,u:R.w>bw?clamp((b.x0-R.x)/(R.w-bw),0,1):.5,v:R.h>bh?clamp((b.y0-R.y)/(R.h-bh),0,1):1}});
  setup();
  mem.forEach(m=>{const g=m.g,s=L.s,a=abox(g),E=L.R[m.ri]||L.F,bw=(a.x1-a.x0)*s,bh=(a.y1-a.y0)*s;setO(g,inT(g,{x:E.x+m.u*Math.max(0,E.w-bw)-a.x0*s,y:E.y+m.v*Math.max(0,E.h-bh)-a.y0*s},E))});
  kick()};
 const onRz=()=>{if(!cv.isConnected){window.removeEventListener('resize',onRz);return}clearTimeout(rzT);rzT=setTimeout(relayout,120)};
 window.addEventListener('resize',onRz);
 if(window.ResizeObserver){const ro=new ResizeObserver(()=>{if(!cv.isConnected){ro.disconnect();return}onRz()});ro.observe(stg)}
 newGame();
 view.__sk={get P(){return P},get Z(){return Z},get G(){return G},get L(){return L},get done(){return done},get solMode(){return solMode},get helped(){return helped},get hintP(){return hintP},get dpr(){return dpr},get W(){return W},get H(){return H},
  get th(){return th},get om(){return om},get swinging(){return swinging},get top(){return top},get fly(){return fly.length},get busy(){return busy},
  tgt,ctr,thr,abox,gbox,pick,newGame,settle,settleFly,asmPt,massProps,hungN,canHang,regionOf,inside,
  eq(){const m=massProps();return Math.atan2(m.X,m.Y)},
  dropAt(i,x,y){const p=P[i],g=p.g;if(!g)return'hung';const t=tgt(p);setO(g,{x:x-t.x,y:y-t.y});return dropGroup(g)},
  anchorTo(i,X,Y){const p=P[i],g=p.g;if(!g)return'hung';setO(g,{x:X-p.hx*L.s,y:Y-p.hy*L.s});return dropGroup(g)}};
}
window.PVREG('skull',mount);
}
