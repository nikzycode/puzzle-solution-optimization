{
const PV=window.PV;
/* ===== The shape: traced from a photo of the show's foam manta and straightened to a top view (1000×770 units) ===== */
const AW=1000,AH=770;
const BODY=[[29.0,501.8,1],[37.8,492.9],[82.7,478.0],[126.2,469.8],[172.5,465.0],[201.7,461.6],[226.2,453.5],[250.0,450.1],[288.8,405.9],[323.4,371.2],[379.9,330.4],[423.4,320.9,1],[424.8,311.4],[427.5,296.4],[428.2,270.6],[439.0,254.2],[459.4,250.2,1],[498.9,250.2,1],[506.4,254.9],[524.7,264.4],[530.8,276.0],[530.8,291.0],[538.3,305.2],[551.2,318.8],[577.1,322.2,1],[620.6,330.4],[677.0,371.2],[711.7,405.9],[750.5,450.1],[774.3,453.5],[798.8,461.6],[828.0,465.0],[874.2,469.8],[917.8,478.0],[962.6,492.9],[971.5,501.8,1],[966.0,509.9],[915.7,522.2],[893.3,536.4],[850.4,561.6],[821.2,579.3],[792.6,598.3],[724.6,627.6],[688.6,636.4],[647.8,640.5],[590.0,650.0],[564.2,667.0],[552.6,697.6],[541.0,726.2],[528.1,737.0],[514.5,741.1],[506.4,749.3],[500.2,754.0,1],[494.1,749.3],[486.0,741.1],[472.4,737.0],[459.4,726.2],[447.9,697.6],[436.3,667.0],[410.5,650.0],[352.7,640.5],[311.9,636.4],[275.8,627.6],[207.8,598.3],[179.3,579.3],[150.0,561.6],[107.2,536.4],[84.8,522.2],[34.4,509.9]];
const TAILC=[[479.2,250.2],[478.5,228.4],[479.2,194.4],[484.6,167.2],[498.2,145.4],[519.3,130.5],[549.9,119.6],[590.7,115.5],[631.5,125.0],[672.3,141.4],[709.7,157.7],[732.1,162.4],[758.9,160.2],[775.0,153.5],[788.8,142.9],[799.4,129.1],[806.0,113.0],[808.3,95.8],[806.0,78.6],[799.4,62.5],[788.8,48.7],[775.0,38.1],[758.9,31.4],[741.6,29.2],[706.3,29.2],[679.1,29.2],[651.9,29.2]];
const KN={"A-1,3":"-","A0,-1":"+","A0,1":"+","A0,2":"-","B0,2":"+","B1,-3":"-","B1,-1":"+","A1,0":"+","B1,0":"-","A1,1":"-","B1,1":"+","A1,2":"+","B1,2":"-","B2,-1":"-","A2,0":"-","B2,0":"+","A2,1":"+","A2,2":"-","B2,2":"+","B3,-1":"+","A3,0":"+","B3,0":"-","A3,1":"-","B3,1":"+","B4,-1":"-","A4,0":"-","B4,0":"+"};
const TW0=39.4,TW1=31.3;
// the show's cut: square pieces on a grid turned 33.5° against the manta, five pieces in the tail
const GA=33.49*Math.PI/180,GU0=484.35,GV0=32.42,GG=106.28,HP=Math.PI/2;
const VARS={
 easy:{g:GG*1.6,tail:[0,.5],tdir:[-1,1],seed:11},
 show:{g:GG,tail:[0,.164,.313,.552,.805],kn:KN,tdir:[-1,1,-1,1,-1],seed:7},
 hard:{g:GG*.72,tail:[0,.115,.23,.345,.46,.575,.69,.805,.9],seed:23}};
function xs(seed){let s=(seed>>>0)||0x9e3779b9;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const free=c=>{if(c){c.width=0;c.height=0}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// a smooth closed outline through the points, with sharp corners where marked
function cornerSpline(p,P){const n=P.length,pt=i=>P[(i+n)%n],tan=(i,out)=>{const a=pt(i-1),b=pt(i),c=pt(i+1);if(b[2])return out?[c[0]-b[0],c[1]-b[1]]:[b[0]-a[0],b[1]-a[1]];return[(c[0]-a[0])/2,(c[1]-a[1])/2]};
 p.moveTo(P[0][0],P[0][1]);for(let i=0;i<n;i++){const a=pt(i),b=pt(i+1),ta=tan(i,1),tb=tan(i+1,0);p.bezierCurveTo(a[0]+ta[0]/3,a[1]+ta[1]/3,b[0]-tb[0]/3,b[1]-tb[1]/3,b[0],b[1])}p.closePath()}
// the tail's middle line, sampled evenly by length
const TL=(()=>{const P=TAILC,n=P.length,raw=[];for(let i=0;i<n-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(n-1,i+2)];
  for(let k=0;k<24;k++){const t=k/24,t2=t*t,t3=t2*t;raw.push([.5*(2*p1[0]+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),.5*(2*p1[1]+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)])}}
 raw.push(P[n-1]);const L=[0];for(let i=1;i<raw.length;i++)L.push(L[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]));const tot=L[L.length-1],out=[];
 for(let k=0;k<=480;k++){const d=tot*k/480;let i=1;while(i<L.length-1&&L[i]<d)i++;const u=(d-L[i-1])/Math.max(1e-9,L[i]-L[i-1]);out.push([raw[i-1][0]+(raw[i][0]-raw[i-1][0])*u,raw[i-1][1]+(raw[i][1]-raw[i-1][1])*u])}return out})();
// point, unit direction and half width of the tail at u (0 = where it leaves the body, 1 = its flat end)
function tailAt(u){const n=TL.length-1,f=clamp(u,0,1)*n,i=Math.min(n-1,Math.floor(f)),t=f-i,a=TL[i],b=TL[i+1],x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;
 const j0=Math.max(0,i-3),j1=Math.min(n,i+4),dx=TL[j1][0]-TL[j0][0],dy=TL[j1][1]-TL[j0][1],l=Math.hypot(dx,dy)||1;return{x,y,tx:dx/l,ty:dy/l,w:(TW0+(TW1-TW0)*clamp(u,0,1))/2}}
const tailL=u=>{const q=tailAt(u);return[q.x+q.ty*q.w,q.y-q.tx*q.w]},tailR=u=>{const q=tailAt(u);return[q.x-q.ty*q.w,q.y+q.tx*q.w]};
const BODYP=(()=>{const p=new Path2D();cornerSpline(p,BODY);return p})();
const OUTP=(()=>{const p=new Path2D();p.rect(-300,-300,AW+600,AH+600);cornerSpline(p,BODY);return p})();  // with 'evenodd': all but the body
function tailBand(p,u0,u1){const S=Math.max(3,Math.round((u1-u0)*160));for(let k=0;k<=S;k++){const q=tailL(u0+(u1-u0)*k/S);k?p.lineTo(q[0],q[1]):p.moveTo(q[0],q[1])}
 for(let k=S;k>=0;k--){const q=tailR(u0+(u1-u0)*k/S);p.lineTo(q[0],q[1])}p.closePath()}
const TAILP=(()=>{const p=new Path2D();tailBand(p,0,1);return p})();
/* ===== The painting: a spray-painted manta in turquoise, blue, violet and red — my own drawing ===== */
function drawManta(k){const c=mk(AW*k,AH*k),x=c.getContext('2d');x.scale(k,k);let g;const r=xs(4242);
 const blob=(cx,cy,rx,ry,col,a,rot)=>{x.save();x.translate(cx,cy);x.rotate(rot||0);x.scale(rx,ry);const gg=x.createRadialGradient(0,0,0,0,0,1);gg.addColorStop(0,`rgba(${col},${a})`);gg.addColorStop(.5,`rgba(${col},${a*.62})`);gg.addColorStop(1,`rgba(${col},0)`);x.fillStyle=gg;x.beginPath();x.arc(0,0,1,0,7);x.fill();x.restore()};
 const spray=(path,col,bl,a)=>{x.save();x.globalAlpha=a==null?1:a;x.shadowColor=col;x.shadowBlur=bl*k;x.fillStyle=col;x.fill(path);x.restore()};
 const sprayLine=(path,col,w,bl,a)=>{x.save();x.globalAlpha=a==null?1:a;x.shadowColor=col;x.shadowBlur=bl*k;x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.stroke(path);x.restore()};
 const spiral=(cx,cy,r0,a0,turns,dir,sq)=>{const p=new Path2D();for(let i=0;i<=120;i++){const t=i/120,an=a0+dir*t*turns*Math.PI*2,rr=r0*(1-t*.8);const px=cx+Math.cos(an)*rr,py=cy+Math.sin(an)*rr*(sq||1);i?p.lineTo(px,py):p.moveTo(px,py)}return p};
 const star=(cx,cy,R,col,a)=>{const p=new Path2D();for(let i=0;i<8;i++){const an=i*Math.PI/4-Math.PI/2,rr=i%2?R*.3:R;const px=cx+Math.cos(an)*rr,py=cy+Math.sin(an)*rr;i?p.lineTo(px,py):p.moveTo(px,py)}p.closePath();spray(p,col,5,a)};
 const diamond=(cx,cy,w,h)=>{const p=new Path2D();p.moveTo(cx,cy-h);p.quadraticCurveTo(cx+w*.3,cy-h*.3,cx+w,cy);p.quadraticCurveTo(cx+w*.3,cy+h*.3,cx,cy+h);p.quadraticCurveTo(cx-w*.3,cy+h*.3,cx-w,cy);p.quadraticCurveTo(cx-w*.3,cy-h*.3,cx,cy-h);p.closePath();return p};
 const hook=(cx,cy,R,a0,a1,w0,w1)=>{// a thick hook: a band along an arc that gets thinner toward its end
  const p=new Path2D(),S=40;for(let i=0;i<=S;i++){const t=i/S,an=a0+(a1-a0)*t,rr=R*(1-.35*t),w=w0+(w1-w0)*t;const px=cx+Math.cos(an)*(rr+w/2),py=cy+Math.sin(an)*(rr+w/2);i?p.lineTo(px,py):p.moveTo(px,py)}
  for(let i=S;i>=0;i--){const t=i/S,an=a0+(a1-a0)*t,rr=R*(1-.35*t),w=w0+(w1-w0)*t;p.lineTo(cx+Math.cos(an)*(rr-w/2),cy+Math.sin(an)*(rr-w/2))}p.closePath();return p};
 /* --- the body --- */
 x.save();x.clip(BODYP);
 g=x.createRadialGradient(500,470,20,500,480,560);g.addColorStop(0,'#a4f7f1');g.addColorStop(.25,'#5fe0ec');g.addColorStop(.55,'#33aee6');g.addColorStop(1,'#3f55c4');x.fillStyle=g;x.fillRect(0,0,AW,AH);
 for(const s of[-1,1]){
  blob(500+s*445,498,165,80,'86,50,178',.8);          // violet wing tips
  blob(500+s*330,452,210,52,'98,66,196',.5,s*.1);     // the back edge of the wing
  blob(500+s*290,600,200,52,'50,92,210',.45,-s*.36);  // the front edge
  blob(500+s*125,330,105,64,'112,78,204',.5);         // shoulders
  blob(500+s*235,520,120,90,'150,250,250',.35);       // light on the wings
  blob(500+s*390,480,60,40,'255,120,170',.28)}        // pink haze
 blob(500,440,120,86,'255,140,196',.38);blob(500,660,70,95,'76,66,188',.5);blob(500,300,60,50,'110,90,210',.5);
 // big violet hooks either side of the middle (like the show's spray stencils)
 for(const s of[-1,1]){const cx=500+s*118,cy=372;
  spray(hook(cx,cy,52,s>0?Math.PI*1.05:-Math.PI*.05,s>0?Math.PI*2.55:-Math.PI*1.55,24,8),'#4c2f95',8,.9);
  spray(hook(cx,cy,52,s>0?Math.PI*1.05:-Math.PI*.05,s>0?Math.PI*2.55:-Math.PI*1.55,7,2),'#b9a8ff',3,.45)}
 // the trident in the middle, pointing to the tail
 const tri=new Path2D();tri.moveTo(500,276);tri.bezierCurveTo(515,306,521,350,512,404);tri.lineTo(488,404);tri.bezierCurveTo(479,350,485,306,500,276);tri.closePath();
 for(const s of[-1,1]){tri.moveTo(500+s*12,412);tri.bezierCurveTo(500+s*40,384,500+s*60,352,500+s*50,316);tri.bezierCurveTo(500+s*80,350,500+s*76,394,500+s*30,430);tri.closePath()}
 tri.moveTo(458,424);tri.quadraticCurveTo(500,404,542,424);tri.quadraticCurveTo(500,446,458,424);tri.closePath();
 spray(tri,'#4a2d92',9,.93);spray(diamond(500,356,9,20),'#ff3d64',7);spray(diamond(500,430,7,11),'#ff6b8e',5,.9);
 // swirls on the lower wings with red stars in the eye
 for(const s of[-1,1]){const cx=500+s*172,cy=560;
  sprayLine(spiral(cx,cy,74,s>0?Math.PI*1.15:-Math.PI*.15,1.25,s>0?1:-1,.86),'#4b2f96',20,10,.85);
  sprayLine(spiral(cx,cy,74,s>0?Math.PI*1.15:-Math.PI*.15,1.25,s>0?1:-1,.86),'#d2f7ff',5,4,.5);
  star(cx+s*4,cy+2,16,'#ff3158');
  // small swirls toward the wing tips and red sparks
  sprayLine(spiral(500+s*378,500,40,s>0?Math.PI*1.3:-Math.PI*.3,1,s>0?-1:1,.8),'#4a33a6',13,7,.75);
  for(let i=0;i<3;i++)spray(diamond(500+s*(288+i*46),462+i*9,4,8),'#ff4f74',5,.85);
  // the violet leaf at the front edge, and the stripe along it
  const lf=new Path2D();lf.moveTo(500+s*70,630);lf.quadraticCurveTo(500+s*130,596,500+s*196,612);lf.quadraticCurveTo(500+s*130,640,500+s*70,630);lf.closePath();spray(lf,'#5a37aa',7,.75);
  const st=new Path2D();st.moveTo(500+s*230,612);st.bezierCurveTo(500+s*300,594,500+s*370,560,500+s*440,512);sprayLine(st,'#3d3fb6',12,10,.5)}
 // the snout: a red diamond with blue stripes
 for(const s of[-1,1]){const p=new Path2D();p.moveTo(500+s*8,650);p.lineTo(500+s*26,700);p.lineTo(500+s*12,735);sprayLine(p,'#2b48c8',7,5,.8)}
 spray(diamond(500,700,11,34),'#ff3d64',8);spray(diamond(500,700,4,14),'#ffd0dc',4,.8);
 const ar=(y,w,h,col,a)=>{const p=new Path2D();p.moveTo(500-w,y);p.quadraticCurveTo(500-w*.4,y+h*.35,500,y+h);p.quadraticCurveTo(500+w*.4,y+h*.35,500+w,y);p.quadraticCurveTo(500,y+h*.42,500-w,y);p.closePath();spray(p,col,8,a)};
 ar(500,58,64,'#4f34a6',.85);ar(578,40,52,'#5a3aaa',.8);spray(diamond(500,532,6,10),'#ff6b8e',5,.85);
 // spray grain
 for(let i=0;i<900;i++){const px=20+r()*960,py=240+r()*510;x.fillStyle=r()<.55?`rgba(255,255,255,${.05+r()*.12})`:`rgba(60,30,140,${.05+r()*.1})`;x.beginPath();x.arc(px,py,.6+r()*1.5,0,7);x.fill()}
 blob(440,412,120,36,'255,255,255',.2,-.3);blob(600,430,90,28,'255,255,255',.14,.3);
 x.restore();
 /* --- the tail: from violet-blue at the body to sea green at its end --- */
 x.save();x.clip(TAILP);const TC=[[0,[118,104,214]],[.25,[92,160,232]],[.55,[70,196,228]],[.8,[66,190,196]],[1,[70,184,150]]];
 const col=u=>{let i=0;while(i<TC.length-2&&TC[i+1][0]<u)i++;const a=TC[i],b=TC[i+1],t=clamp((u-a[0])/(b[0]-a[0]),0,1);return a[1].map((v,j)=>Math.round(v+(b[1][j]-v)*t))};
 for(let u=0;u<=1.0001;u+=.006){const q=tailAt(u);x.fillStyle=`rgb(${col(u)})`;x.beginPath();x.arc(q.x,q.y,q.w*1.5,0,7);x.fill()}
 for(const u of[.06,.34,.62]){const q=tailAt(u);blob(q.x,q.y,24,16,'255,130,196',.4)}
 for(const u of[.2,.47,.75,.93]){const q=tailAt(u);blob(q.x,q.y,20,14,'86,60,190',.35)}
 for(let u=.01;u<.99;u+=.004){const q=tailAt(u),o=(r()-.5)*q.w*1.8;x.fillStyle=r()<.5?'rgba(255,255,255,.14)':'rgba(50,30,130,.12)';x.beginPath();x.arc(q.x+q.ty*o,q.y-q.tx*o,.7+r()*1.3,0,7);x.fill()}
 x.restore();
 return c}
/* ===== The cut: classic jigsaw pieces with knobs on the turned grid, clipped by the body; the tail is cut across ===== */
let MASK=null;
function masks(){if(MASK)return MASK;const W2=AW/2,H2=AH/2,c=mk(W2,H2),x=c.getContext('2d');x.scale(.5,.5);x.fillStyle='#000';
 x.fill(BODYP);const b=x.getImageData(0,0,W2,H2).data;x.clearRect(0,0,AW,AH);x.fill(TAILP);const t=x.getImageData(0,0,W2,H2).data;free(c);
 const B=new Uint8Array(W2*H2),T=new Uint8Array(W2*H2);for(let i=0;i<B.length;i++){B[i]=b[i*4+3];T[i]=t[i*4+3]}
 const at=(A,X,Y)=>{const i=Math.round(X/2),j=Math.round(Y/2);return i>=0&&j>=0&&i<W2&&j<H2?A[j*W2+i]:0};
 const inB=(X,Y,m)=>{if(at(B,X,Y)<128)return false;if(m)for(let k=0;k<8;k++){const an=k*Math.PI/4;if(at(B,X+Math.cos(an)*m,Y+Math.sin(an)*m)<128)return false}return true};
 return MASK={b:(X,Y)=>at(B,X,Y)>=128,t:(X,Y)=>at(T,X,Y)>=128,inB}}
// the knob: three cubic curves from P0 to P1 bulging to side f (+1/-1) of the line; t sets its size
function tabPts(P0,P1,f,r,t,sh){t=t||.1;const j=()=>(r()-.5)*.08,a=j(),b=j()+(sh||0),c=j(),d=j(),e=j(),dx=P1[0]-P0[0],dy=P1[1]-P0[1],nx=-dy*f,ny=dx*f;
 const q=(l,w)=>[P0[0]+dx*l+nx*w,P0[1]+dy*l+ny*w];
 return[q(0,0),q(.2,a),q(.5+b+d,-t+c),q(.5-t+b,t+c),q(.5-2*t+b-d,3*t+c),q(.5+2*t+b-d,3*t+c),q(.5+t+b,t+c),q(.5+b+d,-t+c),q(.8,e),q(1,0)]}
function edgeTo(p,E,rev){if(!E.tab){const q=rev?E.a:E.b;p.lineTo(q[0],q[1]);return}const T=E.tab;
 if(!rev){p.bezierCurveTo(...T[1],...T[2],...T[3]);p.bezierCurveTo(...T[4],...T[5],...T[6]);p.bezierCurveTo(...T[7],...T[8],...T[9])}
 else{p.bezierCurveTo(...T[8],...T[7],...T[6]);p.bezierCurveTo(...T[5],...T[4],...T[3]);p.bezierCurveTo(...T[2],...T[1],...T[0])}}
function cutManta(V){const M=masks(),r=xs(V.seed),g=V.g,ca=Math.cos(GA),sa=Math.sin(GA),XY=(U,W)=>[U*ca-W*sa,U*sa+W*ca];
 const Ui=i=>GU0+g*i,Vj=j=>GV0+g*j,key=(i,j)=>i+','+j;
 let um=1e9,uM=-1e9,vm=1e9,vM=-1e9;for(const[x,y]of[[0,0],[AW,0],[0,AH],[AW,AH]]){const u=x*ca+y*sa,v=-x*sa+y*ca;um=Math.min(um,u);uM=Math.max(uM,u);vm=Math.min(vm,v);vM=Math.max(vM,v)}
 const i0=Math.floor((um-GU0)/g)-1,i1=Math.ceil((uM-GU0)/g)+1,j0=Math.floor((vm-GV0)/g)-1,j1=Math.ceil((vM-GV0)/g)+1;
 // how much of each grid square lies on the body
 const st=3,cell=new Map();let full=0;
 for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){let n=0,t=0;for(let a=st/2;a<g;a+=st)for(let b=st/2;b<g;b+=st){t++;const q=XY(Ui(i)+a,Vj(j)+b);if(M.b(q[0],q[1]))n++}full=t;if(n)cell.set(key(i,j),{i,j,n})}
 // small bits at the edge join the neighbour they share the longest border with
 const par=new Map(),sz=new Map();cell.forEach((c,k)=>{par.set(k,k);sz.set(k,c.n)});
 const find=k=>{while(par.get(k)!==k){const p=par.get(par.get(k));par.set(k,p);k=p}return k};
 const shared=(c,di,dj)=>{let sh=0;for(let a=st/2;a<g;a+=st){const q=di?XY(Ui(di>0?c.i+1:c.i),Vj(c.j)+a):XY(Ui(c.i)+a,Vj(dj>0?c.j+1:c.j));if(M.b(q[0],q[1]))sh++}return sh};
 for(let pass=0;pass<6;pass++){let ch=false;const order=[...cell.keys()].sort((a,b)=>sz.get(find(a))-sz.get(find(b)));
  for(const k of order){const R=find(k);if(sz.get(R)>=.42*full)continue;const c=cell.get(k);let best=null,bs=0;
   for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){const k2=key(c.i+di,c.j+dj);if(!cell.has(k2)||find(k2)===R)continue;const sh=shared(c,di,dj);if(sh>bs){bs=sh;best=k2}}
   if(best&&(bs>=3||sz.get(R)<.06*full)){const R2=find(best);par.set(R,R2);sz.set(R2,sz.get(R2)+sz.get(R));ch=true}}
  if(!ch)break}
 const roots=[...new Set([...cell.keys()].map(find))],pid=new Map();roots.forEach((R,n)=>pid.set(R,n));
 const pc=(i,j)=>{const k=key(i,j);return cell.has(k)?pid.get(find(k)):-1},vtx=(i,j)=>XY(Ui(i),Vj(j));
 // a knob only where it sits well inside the body; the show's knobs point the way they did on the photo
 const fits=(P0,P1,f,m,sh)=>{const dx=P1[0]-P0[0],dy=P1[1]-P0[1];for(const l0 of[.26,.36,.5,.64,.74])for(const w of[-.1,0,.12,.24,.35]){const l=l0+(sh||0),x=P0[0]+dx*l-dy*f*w,y=P0[1]+dy*l+dx*f*w;if(!M.inB(x,y,m))return false}return true};
 const E=new Map(),mkE=(id,P0,P1,pa,pb,sgn)=>{const e={a:P0,b:P1,tab:null};E.set(id,e);if(pa<0||pb<0||pa===pb)return;
  const kn=V.kn&&V.kn[id],f=kn?(kn==='+'?sgn:-sgn):(r()<.5?1:-1),T1=tabPts(P0,P1,f,r),T2=tabPts(P0,P1,-f,r);
  if(fits(P0,P1,f,kn?2:5))e.tab=T1;
  else if(kn){for(const sh of[.07,-.07,.13,-.13]){if(fits(P0,P1,f,2,sh)){e.tab=tabPts(P0,P1,f,r,.1,sh);break}}if(!e.tab&&fits(P0,P1,-f,2))e.tab=T2}
  else if(fits(P0,P1,-f,5))e.tab=T2;
  if(kn)e.kn=kn+(e.tab===T1?'':e.tab===T2?'flip':e.tab?'shift':'none')};
 for(let j=j0+1;j<j1;j++)for(let i=i0;i<i1;i++)mkE('A'+i+','+j,vtx(i,j),vtx(i+1,j),pc(i,j-1),pc(i,j),1);
 for(let i=i0+1;i<i1;i++)for(let j=j0;j<j1;j++)mkE('B'+i+','+j,vtx(i,j),vtx(i,j+1),pc(i-1,j),pc(i,j),-1);
 const eA=(i,j)=>E.get('A'+i+','+j)||{a:vtx(i,j),b:vtx(i+1,j),tab:null},eB=(i,j)=>E.get('B'+i+','+j)||{a:vtx(i,j),b:vtx(i,j+1),tab:null};
 const P=roots.map((R,n)=>{const cs=[...cell.values()].filter(c=>find(key(c.i,c.j))===R),own=new Set(cs.map(c=>key(c.i,c.j))),ed=[];
  cs.forEach(c=>{const{i,j}=c,inP=(a,b)=>own.has(key(a,b));
   if(!inP(i,j-1))ed.push({e:eA(i,j),rev:false,s:key(i,j),t:key(i+1,j)});
   if(!inP(i+1,j))ed.push({e:eB(i+1,j),rev:false,s:key(i+1,j),t:key(i+1,j+1)});
   if(!inP(i,j+1))ed.push({e:eA(i,j+1),rev:true,s:key(i+1,j+1),t:key(i,j+1)});
   if(!inP(i-1,j))ed.push({e:eB(i,j),rev:true,s:key(i,j+1),t:key(i,j)})});
  const path=new Path2D(),byS=new Map();ed.forEach(e=>{if(!byS.has(e.s))byS.set(e.s,[]);byS.get(e.s).push(e)});const used=new Set();
  ed.forEach(e0=>{if(used.has(e0))return;let e=e0;const s0=e.rev?e.e.b:e.e.a;path.moveTo(s0[0],s0[1]);
   while(e&&!used.has(e)){used.add(e);edgeTo(path,e.e,e.rev);const nx=(byS.get(e.t)||[]).filter(q=>!used.has(q));e=nx[0]||null}path.closePath()});
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;cs.forEach(c=>{for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){const q=vtx(c.i+a,c.j+b);x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1])}});
  return{i:n,tail:false,reg:[{p:path,c:'b'}],bb:[x0-.4*g,y0-.4*g,x1+.4*g,y1+.4*g]}});
 // the tail: cut across, a knob in every cut; the first knob comes up out of the body into the tail
 const tu=V.tail,TE=tu.map((u,k)=>{const a=tailL(u),b=tailR(u),f=k===0?-1:V.tdir?V.tdir[k]:(r()<.5?1:-1);return{a,b,tab:tabPts(a,b,f,r,.2)}});
 for(let k=0;k<tu.length;k++){const u0=tu[k],u1=k+1<tu.length?tu[k+1]:1,p=new Path2D(),S=Math.max(4,Math.round((u1-u0)*200));
  const a0=tailL(u0);p.moveTo(a0[0],a0[1]);for(let q=1;q<=S;q++){const v=tailL(u0+(u1-u0)*q/S);p.lineTo(v[0],v[1])}
  if(k+1<tu.length)edgeTo(p,TE[k+1],false);else{const e=tailR(1);p.lineTo(e[0],e[1])}
  for(let q=S;q>=0;q--){const v=tailR(u0+(u1-u0)*q/S);p.lineTo(v[0],v[1])}
  edgeTo(p,TE[k],true);p.closePath();
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let q=0;q<=24;q++){const u=u0+(u1-u0)*q/24;for(const A of[tailL(u),tailR(u)]){x0=Math.min(x0,A[0]);y0=Math.min(y0,A[1]);x1=Math.max(x1,A[0]);y1=Math.max(y1,A[1])}}
  P.push({i:P.length,tail:true,tk:k,reg:[{p,c:'o'}],bb:[x0-30,y0-30,x1+30,y1+30]})}
 // the body piece under the tail carries the first knob
 const q0=tailAt(0),bx=q0.x,by=q0.y+6,u=bx*ca+by*sa,v=-bx*sa+by*ca,neck=pc(Math.floor((u-GU0)/g),Math.floor((v-GV0)/g));
 if(neck>=0){const nk=new Path2D(),T0=TE[0];nk.moveTo(T0.a[0],T0.a[1]);edgeTo(nk,T0,false);nk.closePath();P[neck].reg.push({p:nk,c:'o'});const b=P[neck].bb;b[1]=Math.min(b[1],q0.y-40)}
 return{P,V,lab:null,E}}
// where each piece lies, on a 4-unit grid: area, middle, a point well inside it, its neighbours
function measure(C){if(C.lab)return C;const P=C.P,M=masks(),cx=mk(4,4).getContext('2d'),G=4,GW=AW/G,GH=Math.ceil(AH/G),lab=new Int16Array(GW*GH).fill(-1);
 const inReg=(R,x,y)=>{if(R.c==='b'&&!M.b(x,y))return false;if(R.c==='o'&&M.b(x,y))return false;return cx.isPointInPath(R.p,x,y)};
 for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++){const x=gx*G+2,y=gy*G+2;if(!M.b(x,y)&&!M.t(x,y))continue;
  for(const p of P){const b=p.bb;if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;if(p.reg.some(R=>inReg(R,x,y))){lab[gy*GW+gx]=p.i;break}}}
 P.forEach(p=>{p.cnt=0;p.sx=0;p.sy=0;p.nbs=new Set();p.mx0=1e9;p.my0=1e9;p.mx1=-1e9;p.my1=-1e9});
 for(let gy=0;gy<GH;gy++)for(let gx=0;gx<GW;gx++){const L=lab[gy*GW+gx];if(L<0)continue;const p=P[L],x=gx*G+2,y=gy*G+2;p.cnt++;p.sx+=x;p.sy+=y;
  if(x<p.mx0)p.mx0=x;if(y<p.my0)p.my0=y;if(x>p.mx1)p.mx1=x;if(y>p.my1)p.my1=y;
  for(const q of[gx<GW-1?gy*GW+gx+1:-1,gy<GH-1?(gy+1)*GW+gx:-1]){if(q<0)continue;const L2=lab[q];if(L2>=0&&L2!==L){p.nbs.add(L2);P[L2].nbs.add(L)}}}
 P.forEach(p=>{p.cx=p.sx/Math.max(1,p.cnt);p.cy=p.sy/Math.max(1,p.cnt);let bd=1e18,any=null,ad=1e18;
  for(let gy=Math.max(2,(p.my0-2)/G|0);gy<=Math.min(GH-3,(p.my1-2)/G|0);gy++)for(let gx=Math.max(2,(p.mx0-2)/G|0);gx<=Math.min(GW-3,(p.mx1-2)/G|0);gx++){const q=gy*GW+gx;if(lab[q]!==p.i)continue;
   const x=gx*G+2,y=gy*G+2,d=(x-p.cx)**2+(y-p.cy)**2;if(d<ad){ad=d;any=[x,y]}let inner=true;for(let dy=-2;dy<=2&&inner;dy++)for(let dx=-2;dx<=2;dx++){if(lab[q+dy*GW+dx]!==p.i){inner=false;break}}
   if(inner&&d<bd){bd=d;p.hx=x;p.hy=y}}
  if(p.hx==null){p.hx=any?any[0]:p.cx;p.hy=any?any[1]:p.cy}
  p.bx0=Math.max(0,p.mx0-8);p.by0=Math.max(0,p.my0-8);p.bx1=Math.min(AW,p.mx1+8);p.by1=Math.min(AH,p.my1+8);p.nb=[...p.nbs];delete p.nbs;delete p.sx;delete p.sy});
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,A=0;P.forEach(p=>{x0=Math.min(x0,p.mx0);y0=Math.min(y0,p.my0);x1=Math.max(x1,p.mx1);y1=Math.max(y1,p.my1);A+=p.cnt*16});
 C.lab=lab;C.GW=GW;C.GH=GH;C.ext={x0,y0,x1,y1,w:x1-x0,h:y1-y0,cx:(x0+x1)/2,cy:(y0+y1)/2};C.area=A;return C}
/* ===== sound ===== */
let MTAC=null;const mtAc=()=>{if(!MTAC){try{MTAC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(MTAC&&MTAC.state==='suspended')MTAC.resume();return MTAC};
function mtTone(f,t0,d,v,type){const a=mtAc();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0;o.type=type||'sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.03)}
const SND={click(){mtTone(1250,0,.05,.13,'triangle');mtTone(1900,.03,.07,.07,'sine')},thud(){mtTone(170,0,.1,.1,'sine');mtTone(100,.012,.14,.07,'triangle')},pick(){mtTone(600,0,.035,.05,'sine')},
 turn(){mtTone(820,0,.04,.05,'triangle');mtTone(980,.04,.04,.04,'sine')},win(){[523,659,784,1047].forEach((f,i)=>mtTone(f,i*.1,.4,.12,'triangle'))}};

/* ===== the game ===== */
const VK=['easy','show','hard'],VN={easy:11,show:24,hard:45},VT={easy:'Лесно',show:'Като в предаването',hard:'Трудно'};
const CUTS={},getCut=k=>CUTS[k]||(CUTS[k]=measure(cutManta(VARS[k])));
const C4=[1,0,-1,0],S4=[0,1,0,-1];
function mount(view,meta){
 let vk=PV.store.get('mtV','show');if(!VK.includes(vk))vk='show';
 let rot=PV.store.get('mtRot',true)!==false,snd=PV.store.get('mtSnd',true)!==false;
 view.innerHTML=`<style>
 .mnt .stg{position:relative;max-width:1080px;border-radius:14px;overflow:hidden;border:1px solid var(--line);touch-action:none;user-select:none;-webkit-user-select:none;background:#6b4423;margin-top:6px}
 .mnt canvas{display:block;width:100%;height:auto;touch-action:none;cursor:grab}
 .mnt canvas.gr{cursor:grabbing}
 .mnt .opts{display:flex;gap:16px;flex-wrap:wrap;align-items:center;font-size:14px;color:var(--mut);margin:6px 0}.mnt .opts label{display:flex;gap:6px;align-items:center;min-height:32px;cursor:pointer}
 .mnt .seg .btn[aria-pressed=true]{color:#ffd9a8;font-weight:700}
 </style>
 <div class="pv mnt"><h1>${PV.esc(meta.t)}</h1><p class="goal">Голяма манта от дебел дунапрен, нарязана като в предаването: класически пъзелни парчета с издатини по мрежа, завъртяна диагонално, а опашката-кука е на пет части. Частите са разбъркани по дъската — свържи ги всичките в една манта. Рисунката е моя, не е от предаването.</p>
 <div class="bar seg" id="vb">${VK.map(k=>`<button class="btn sm" data-v="${k}" aria-pressed="false">${VT[k]} · ${VN[k]} части${k==='show'?' ★':''}</button>`).join('')}</div>
 <div class="opts"><label><input type="checkbox" id="rt"> Въртене на частите</label><label><input type="checkbox" id="sd"> Звук</label></div>
 <div class="stat"><span>Свързани <b id="cnt">0</b> от <b id="tot">0</b></span><span>Време <b id="tm">0:00</b></span><span>Подсказки <b id="hc">0</b></span><span>Рекорд <b id="rc">—</b></span></div>
 <div class="stg" id="stg"><canvas id="cv" role="img" aria-label="Дъска от шперплат с разбъркани части от дунапрен на манта"></canvas></div>
 <div class="msg" id="msg" aria-live="polite"></div>
 <div class="solbar" id="sb"><span class="lbl" id="sbl"></span><button class="btn sm pri" id="sn">Следваща част ›</button><button class="btn sm" id="sa">Всички</button><button class="btn sm" id="sx">Затвори</button></div>
 <div class="bar" id="mb"><button class="btn" id="hn">Подсказка</button><button class="btn sol" id="so">Решение</button><button class="btn" id="nw">↺ Разбъркай отново</button></div>
 <div class="help"><b>Как се играе</b><ul>
 <li>Мантата няма рамка: сглобяваш я където искаш на дъската. Готово е, когато всички части са свързани в една манта.</li>
 <li>Хвани част и я плъзни до съседната ѝ. Щом застане точно, прищраква и после двете се местят заедно. Може да редиш няколко групи наведнъж и после да ги съединиш.</li>
 <li>Докосни част или група, без да я местиш, и тя се завърта на 90°. Свързват се само части, завъртени еднакво. Ако не искаш въртене, махни отметката „Въртене на частите“ — тогава всички лежат правилно.</li>
 <li>Ориентири: опашката-кука, острите върхове на крилата, муцуната отдолу и шарките — спиралите, тризъбецът и червените звезди.</li>
 <li>На телефон мантата се сглобява настрани, за да са частите по-големи. Обърнеш ли телефона, дъската се завърта заедно с частите.</li>
 <li>„Подсказка“ светва една част и мястото ѝ до най-голямата група. „Решение“ довършва мантата част по част. Рекордът се пази за всяка трудност отделно, само за игра без подсказки и решение.</li></ul></div></div>`;
 const $=s=>view.querySelector(s),cv=$('#cv'),stg=$('#stg'),ctx=cv.getContext('2d'),msgEl=$('#msg');
 const msg=(t,c)=>{msgEl.textContent=t||'';msgEl.className='msg'+(c?' '+c:'')};
 const tm=PV.timer($('#tm'));
 let C=null,V=null,N=0,P=[],G=[],L=null,dpr=1,W=0,H=0,BASE=null,CACHE=null,SHN=null,ART=null,artK=0,rkey='';
 let done=false,hints=0,helped=false,drag=null,raf=0,solMode=false,solMain=null,hintP=null,hintM=null,hintT=0,shineT=0,flash=[];
 const play=k=>{if(snd)try{SND[k]()}catch(e){}};
 const recs=()=>{const r=PV.store.get('mtRec',{});return r&&typeof r==='object'?r:{}};
 const recKey=()=>vk+(rot?'r':'');
 const showRec=()=>{const r=recs()[recKey()];$('#rc').textContent=r?PV.fmt(r):'—'};
 const thr=()=>clamp(.16*V.g*L.s,10,22);
 /* --- a part (one piece or pieces that clicked together) lies turned by k quarters; its middle ca is at S on the screen --- */
 function gfix(g){let sx=0,sy=0,n=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;g.P.forEach(p=>{sx+=p.cx*p.cnt;sy+=p.cy*p.cnt;n+=p.cnt;x0=Math.min(x0,p.mx0-2);y0=Math.min(y0,p.my0-2);x1=Math.max(x1,p.mx1+2);y1=Math.max(y1,p.my1+2)});g.ca=[sx/n,sy/n];g.bb=[x0,y0,x1,y1]}
 // where the picture's corner (0,0) lands and which way the part is turned
 function poseAt(g,S,k,ang){const c=ang==null?C4[k]:Math.cos(ang),sn=ang==null?S4[k]:Math.sin(ang),s=L.s;return{c,sn,ox:S.x-s*(c*g.ca[0]-sn*g.ca[1]),oy:S.y-s*(sn*g.ca[0]+c*g.ca[1])}}
 const pose=g=>poseAt(g,g.S,g.k,g.an?g.ang:null);
 const scr=(po,ax,ay)=>[po.ox+L.s*(po.c*ax-po.sn*ay),po.oy+L.s*(po.sn*ax+po.c*ay)];
 function gbox(g,S,k){const po=poseAt(g,S,k),b=g.bb;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const[ax,ay]of[[b[0],b[1]],[b[2],b[1]],[b[0],b[3]],[b[2],b[3]]]){const q=scr(po,ax,ay);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}return{x0,y0,x1,y1}}
 // while it is carried, the middle of a part stays over the board
 function holdO(g,S,k){const b=gbox(g,S,k),I=L.I,cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2;return{x:S.x+clamp(cx,I.x,I.x+I.w)-cx,y:S.y+clamp(cy,I.y,I.y+I.h)-cy}}
 // a part put down over the frame slides back onto the board
 function inO(g,S,k){const b=gbox(g,S,k),I=L.I,w=b.x1-b.x0,h=b.y1-b.y0;let dx=0,dy=0;
  if(w>I.w)dx=I.x+(I.w-w)/2-b.x0;else if(b.x0<I.x)dx=I.x-b.x0;else if(b.x1>I.x+I.w)dx=I.x+I.w-b.x1;
  if(h>I.h)dy=I.y+(I.h-h)/2-b.y0;else if(b.y0<I.y)dy=I.y-b.y0;else if(b.y1>I.y+I.h)dy=I.y+I.h-b.y1;return{x:S.x+dx,y:S.y+dy}}
 const count=()=>{$('#cnt').textContent=G.reduce((a,g)=>a+(g.P.length>1?g.P.length:0),0);$('#tot').textContent=N};
 /* --- layout: the whole stage is the board; on a phone the manta lies sideways so the pieces come out bigger --- */
 function layout(){const w=Math.max(280,Math.floor(stg.clientWidth||340)),vh=window.innerHeight||800,port=w<560,kp=port?1:0;
  const h=port?Math.round(clamp(w*1.62,460,Math.max(460,vh-80))):Math.round(clamp(w*.64,380,Math.max(380,vh-60)));
  const fw=Math.round(clamp(w*.018,7,14)),I={x:fw,y:fw,w:w-2*fw,h:h-2*fw},E=C.ext,ew=(kp?E.h:E.w)+30,eh=(kp?E.w:E.h)+30;
  const s=Math.min(I.w/ew,I.h/eh,Math.sqrt(I.w*I.h/(2.5*C.area)),1.15);
  return{w,h,s,kp,fw,I,sd:clamp(7.5*s,2,8)}}
 function setup(){dpr=Math.min(2.5,window.devicePixelRatio||1);L=layout();W=L.w;H=L.h;
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}cv.style.height=H+'px';
  const k=clamp(Math.ceil(L.s*dpr*4)/4,.5,2),key=[vk,W,H,dpr,k].join(':');if(key===rkey&&P.every(p=>p.cv))return;rkey=key;
  if(k!==artK){free(ART);ART=drawManta(k);artK=k}
  P.forEach(renderPiece);buildBase();CACHE=null}
 /* --- sprites: the top of each foam piece, its side and its shadow --- */
 const tintC=(src,col)=>{const c=mk(src.width,src.height),x=c.getContext('2d');x.drawImage(src,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,c.width,c.height);return c};
 function freePiece(p){free(p.cv);free(p.sh);free(p.s1);free(p.s2);(p.sl||[]).forEach(free);if(p.tc)Object.values(p.tc).forEach(free);p.cv=p.sh=p.s1=p.s2=null;p.sl=[];p.tc={}}
 function renderPiece(p){freePiece(p);const r=L.s*dpr,pd=3,fx=Math.floor(p.bx0*r)-pd,fy=Math.floor(p.by0*r)-pd,w=Math.ceil(p.bx1*r)+pd-fx,h=Math.ceil(p.by1*r)+pd-fy;
  const c=mk(w,h),x=c.getContext('2d');
  p.reg.forEach(R=>{x.save();x.setTransform(r,0,0,r,-fx,-fy);if(R.c==='b')x.clip(BODYP);else x.clip(OUTP,'evenodd');x.clip(R.p);x.drawImage(ART,0,0,AW,AH);x.restore()});
  // the soft foam edge: a lighter band inside, a dark seam line at the very edge
  const inv=mk(w,h),ix=inv.getContext('2d');ix.fillRect(0,0,w,h);ix.globalCompositeOperation='destination-out';ix.drawImage(c,0,0);
  const OFF=w+40;x.save();x.globalCompositeOperation='source-atop';x.shadowOffsetX=OFF;
  x.shadowColor='rgba(255,255,255,.34)';x.shadowBlur=Math.max(2,5*r);x.drawImage(inv,-OFF,0);
  x.shadowColor='rgba(0,30,42,.8)';x.shadowBlur=Math.max(1,1.3*dpr);x.drawImage(inv,-OFF,0);x.restore();free(inv);
  p.cv=c;p.fx=fx;p.fy=fy;p.s1=tintC(c,'#127684');p.s2=tintC(c,'#0a4b55');p.sl=[];p.tc={};
  const sb=Math.ceil(6*dpr),sc=mk(w+2*sb,h+2*sb),sx=sc.getContext('2d'),off=w+2*sb+40;
  sx.shadowColor='rgba(70,28,0,.5)';sx.shadowBlur=sb*.85;sx.shadowOffsetX=off;sx.drawImage(c,sb-off,sb);p.sh=sc;p.sb=sb}
 function tint(p,col){return p.tc[col]||(p.tc[col]=tintC(p.cv,col))}
 // the side of the foam shows under the piece, whichever way it is turned
 function slab(p,k){if(p.sl[k])return p.sl[k];const n=Math.max(1,Math.round(L.sd*dpr)),D=n+1,c=mk(p.cv.width+2*D,p.cv.height+2*D),x=c.getContext('2d');
  for(let t=n;t>=1;t--)x.drawImage(t>n*.55?p.s2:p.s1,D+S4[k]*t,D+C4[k]*t);p.D=D;return p.sl[k]=c}
 function buildBase(){free(BASE);BASE=mk(cv.width,cv.height);const x=BASE.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);const r=xs(91),I=L.I;
  // a frame of darker wood
  let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#7a4a24');g.addColorStop(1,'#573216');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.lineWidth=1;for(let i=0;i<60;i++){const y=r()*H;x.strokeStyle=r()<.5?'rgba(30,12,2,.25)':'rgba(255,210,160,.07)';x.beginPath();x.moveTo(0,y);x.lineTo(W,y+(r()-.5)*8);x.stroke()}
  // the plywood: warm orange with soft grain, knots and dark specks
  g=x.createLinearGradient(I.x,I.y,I.x+I.w,I.y+I.h);g.addColorStop(0,'#e7a05c');g.addColorStop(.5,'#db8c47');g.addColorStop(1,'#d07f3c');x.fillStyle=g;x.fillRect(I.x,I.y,I.w,I.h);
  x.save();x.beginPath();x.rect(I.x,I.y,I.w,I.h);x.clip();
  for(let i=0;i<Math.round(I.h/4);i++){let y=I.y+r()*I.h;x.strokeStyle=r()<.55?'rgba(150,70,20,.12)':'rgba(255,218,165,.1)';x.lineWidth=.6+r()*1.8;x.beginPath();x.moveTo(I.x,y);
   for(let X=I.x;X<I.x+I.w;X+=30){const ny=y+(r()-.5)*3;x.quadraticCurveTo(X+15,(y+ny)/2+(r()-.5)*3,X+30,ny);y=ny}x.stroke()}
  for(let i=0;i<5;i++){const kx=I.x+r()*I.w,ky=I.y+r()*I.h;x.strokeStyle='rgba(140,60,14,.16)';for(let q=1;q<5;q++){x.beginPath();x.ellipse(kx,ky,q*10,q*3.4,0,0,7);x.stroke()}}
  for(let i=0;i<Math.round(I.w*I.h/7000);i++){x.fillStyle='rgba(90,38,8,.32)';x.beginPath();x.arc(I.x+r()*I.w,I.y+r()*I.h,.5+r()*1.2,0,7);x.fill()}
  x.shadowColor='rgba(50,18,0,.55)';x.shadowBlur=9*dpr;x.lineWidth=12;x.strokeStyle='#000';x.strokeRect(I.x-6,I.y-6,I.w+12,I.h+12);x.restore();
  x.strokeStyle='rgba(255,222,175,.28)';x.lineWidth=1;x.strokeRect(I.x-.5,I.y-.5,I.w+1,I.h+1)}
 /* --- drawing --- */
 const kick=()=>{if(!raf)raf=requestAnimationFrame(frame)};
 // the transform that puts piece p of a part with pose po on the screen, in device pixels
 function ptx(p,po,DX,DY){let tx=DX+po.c*p.fx-po.sn*p.fy,ty=DY+po.sn*p.fx+po.c*p.fy;if(p.off){tx+=p.off.x*p.off.e*dpr;ty+=p.off.y*p.off.e*dpr}return[tx,ty]}
 function drawGroup(x,g,lift){const po=pose(g),st=!lift&&!g.an;let c=po.c,sn=po.sn,ox=po.ox,oy=po.oy;
  if(lift){const f=1.025;ox=lift.X+f*(ox-lift.X);oy=lift.Y+f*(oy-lift.Y);c*=f;sn*=f}
  let DX=ox*dpr,DY=oy*dpr;if(st){DX=Math.round(DX);DY=Math.round(DY)}
  const q={c,sn},kk=g.an?((Math.round(g.ang/HP)%4)+4)%4:g.k,T=g.P.map(p=>ptx(p,q,DX,DY)),so=(lift?9:3)*dpr;
  g.P.forEach((p,i)=>{x.setTransform(c,sn,-sn,c,T[i][0]+so*.5,T[i][1]+so);x.drawImage(p.sh,-p.sb,-p.sb)});
  g.P.forEach((p,i)=>{const sl=slab(p,kk);x.setTransform(c,sn,-sn,c,T[i][0],T[i][1]);x.drawImage(sl,-p.D,-p.D)});
  g.P.forEach((p,i)=>{x.setTransform(c,sn,-sn,c,T[i][0],T[i][1]);x.drawImage(p.cv,0,0)});
  x.setTransform(1,0,0,1,0,0)}
 function overlay(x,p,po,img,a){const T=ptx(p,po,po.ox*dpr,po.oy*dpr);x.globalAlpha=a;x.setTransform(po.c,po.sn,-po.sn,po.c,T[0],T[1]);x.drawImage(img,0,0);x.globalAlpha=1;x.setTransform(1,0,0,1,0,0)}
 function buildCache(){if(!CACHE||CACHE.width!==cv.width||CACHE.height!==cv.height){free(CACHE);CACHE=mk(cv.width,cv.height)}const x=CACHE.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,CACHE.width,CACHE.height);
  x.drawImage(BASE,0,0);G.forEach(g=>{if(!drag||g!==drag.g)drawGroup(x,g,null)});CACHE.ok=true}
 function endAn(g){const a=g.an;if(!a)return;g.an=null;g.ang=g.k*HP;g.S=a.S1;if(CACHE)CACHE.ok=false;if(a.done)a.done()}
 function settleAll(){for(let it=0;it<8;it++){const A=G.filter(g=>g.an);if(!A.length)break;A.forEach(endAn)}P.forEach(p=>p.off=null);flash=[]}
 // turn a part to quarter k and move its middle to S1 in d milliseconds
 function animTo(g,k,S1,d,done,delay){const dk=((k-g.k)%4+4)%4,a0=g.an?g.ang:g.k*HP;g.k=k;g.ang=a0;
  g.an={t0:performance.now()+(delay||0),d,a0,a1:a0+[0,HP,Math.PI,-HP][dk],S0:{x:g.S.x,y:g.S.y},S1:{x:S1.x,y:S1.y},done};kick()}
 function frame(){raf=0;if(!cv.isConnected)return;const now=performance.now();let more=false;
  G.slice().forEach(g=>{const a=g.an;if(!a)return;if(now<a.t0){more=true;return}const t=clamp((now-a.t0)/a.d,0,1),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
   g.ang=a.a0+(a.a1-a.a0)*e;g.S={x:a.S0.x+(a.S1.x-a.S0.x)*e,y:a.S0.y+(a.S1.y-a.S0.y)*e};if(t>=1)endAn(g);else more=true});
  P.forEach(p=>{if(p.off){const t=(now-p.off.t0)/160;if(t>=1)p.off=null;else{p.off.e=(1-t)*(1-t);more=true}}});
  ctx.setTransform(1,0,0,1,0,0);
  if(drag&&CACHE&&CACHE.ok)ctx.drawImage(CACHE,0,0);else{ctx.drawImage(BASE,0,0);G.forEach(g=>{if(!drag||g!==drag.g)drawGroup(ctx,g,null)})}
  // the hint: the place next to the biggest part glows, and so does the piece that goes there
  if(hintP&&(now-hintT>3600||hintP.g===hintM||!G.includes(hintM)))hintP=null;
  const pulse=.5+.5*Math.sin((now-hintT)/170);
  if(hintP){overlay(ctx,hintP,pose(hintM),tint(hintP,'#ffd24a'),.22+.42*pulse);more=true}
  if(drag)drawGroup(ctx,drag.g,drag);
  if(hintP&&!(drag&&drag.g===hintP.g))overlay(ctx,hintP,pose(hintP.g),tint(hintP,'#ffd24a'),.18+.42*pulse);
  flash=flash.filter(f=>{const a=1-(now-f.t0)/450;if(a<=0||!f.p.g)return false;overlay(ctx,f.p,pose(f.p.g),tint(f.p,'#ffffff'),a*.5);more=true;return true});
  if(shineT){const t=(now-shineT)/1300;if(t<1&&G.length===1){if(!SHN||SHN.width!==cv.width||SHN.height!==cv.height){free(SHN);SHN=mk(cv.width,cv.height)}const x=SHN.getContext('2d');
    x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.clearRect(0,0,SHN.width,SHN.height);const g=G[0],po=pose(g);g.P.forEach(p=>overlay(x,p,po,p.cv,1));
    x.globalCompositeOperation='source-in';const bx=(-.35+t*1.7)*SHN.width,gr=x.createLinearGradient(bx,0,bx+SHN.width*.3,SHN.height*.3);
    gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,SHN.width,SHN.height);x.globalCompositeOperation='source-over';
    ctx.drawImage(SHN,0,0);more=true}else shineT=0}
  if(more)kick()}
 /* --- pieces on the board --- */
 function scatter(){const I=L.I,put=[],it=PV.shuffle(G.slice()).map(g=>{g.k=rot?Math.floor(Math.random()*4):L.kp;g.ang=g.k*HP;g.an=null;const b=gbox(g,{x:0,y:0},g.k);
   return{g,w:b.x1-b.x0,h:b.y1-b.y0,bx:(b.x0+b.x1)/2,by:(b.y0+b.y1)/2,r:Math.sqrt(g.P[0].cnt*16)*L.s*.6,cx:0,cy:0}});
  it.forEach(q=>{let best=null,bs=-1;for(let t=0;t<40;t++){const cx=I.x+q.w/2+Math.random()*Math.max(0,I.w-q.w),cy=I.y+q.h/2+Math.random()*Math.max(0,I.h-q.h);let sc=1e9;
    put.forEach(o=>{sc=Math.min(sc,Math.hypot(o.cx-cx,o.cy-cy)/(o.r+q.r))});if(sc>bs){bs=sc;best=[cx,cy]}if(sc>1.15)break}q.cx=best[0];q.cy=best[1];put.push(q)});
  // push overlapping pieces apart, keep them on the board
  for(let k=0;k<80;k++){let mv=false;for(let a=0;a<it.length;a++)for(let b=a+1;b<it.length;b++){const A=it[a],B=it[b];let dx=B.cx-A.cx,dy=B.cy-A.cy;const d=Math.hypot(dx,dy)||.01,need=(A.r+B.r)*.95;
     if(d<need){const f=(need-d)/2;dx/=d;dy/=d;if(d<.02){dx=Math.random()-.5;dy=Math.random()-.5}A.cx-=dx*f;A.cy-=dy*f;B.cx+=dx*f;B.cy+=dy*f;mv=true}}
   it.forEach(q=>{q.cx=clamp(q.cx,I.x+q.w/2,I.x+Math.max(q.w/2,I.w-q.w/2));q.cy=clamp(q.cy,I.y+q.h/2,I.y+Math.max(q.h/2,I.h-q.h/2))});if(!mv)break}
  it.forEach(q=>{q.g.S={x:q.cx-q.bx,y:q.cy-q.by}});G=it.map(q=>q.g);CACHE=null}
 function toTop(g){G=G.filter(x=>x!==g);G.push(g)}
 /* --- game --- */
 function newGame(){if(solMode)solEnd(true);drag=null;cv.classList.remove('gr');
  const nc=getCut(vk);if(C!==nc){if(C)C.P.forEach(freePiece);C=nc;V=VARS[vk];rkey=''}P=C.P;N=P.length;
  G=P.map(p=>{const g={P:[p],k:0,ang:0,an:null,S:{x:0,y:0}};p.g=g;p.off=null;gfix(g);return g});
  done=false;hints=0;helped=false;hintP=null;hintM=null;shineT=0;flash=[];solMain=null;$('#hc').textContent=0;
  setup();scatter();count();showRec();tm.reset();
  view.querySelectorAll('#vb .btn').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===vk));
  msg(rot?`${N} части са разбъркани по дъската и са завъртени различно. Докосни част, за да я завъртиш, и я плъзни до съседната ѝ — щом застане точно, прищраква.`:`${N} части са разбъркани по дъската. Плъзни част до съседната ѝ — щом застане точно, прищраква.`);kick()}
 // a neighbour in another part, turned the same way, that lies right where the picture goes on
 function joinFit(g){const t=thr(),po=pose(g);let best=null,bd=t;
  g.P.forEach(p=>p.nb.forEach(j=>{const h=P[j].g;if(!h||h===g||h.an||h.k!==g.k)return;const q=pose(h),d=Math.hypot(po.ox-q.ox,po.oy-q.oy);if(d<=bd){bd=d;best=h}}));return best}
 // two parts become one: the smaller one (or the one just dropped) moves onto the other
 function merge(a,b){const keep=b.P.length>=a.P.length?b:a,oth=keep===a?b:a,now=performance.now(),pk=pose(keep),po=pose(oth);
  oth.P.forEach(p=>{p.g=keep;keep.P.push(p);p.off={x:po.ox-pk.ox,y:po.oy-pk.oy,t0:now,e:1};flash.push({p,t0:now})});
  G=G.filter(x=>x!==oth);gfix(keep);keep.S={x:pk.ox+L.s*(pk.c*keep.ca[0]-pk.sn*keep.ca[1]),y:pk.oy+L.s*(pk.sn*keep.ca[0]+pk.c*keep.ca[1])};
  toTop(keep);if(CACHE)CACHE.ok=false;return keep}
 // why a dropped part did not click: a little off its neighbour, or turned the other way
 function nearMiss(g){const t=thr()*2.6;let r=null;
  g.P.forEach(p=>p.nb.forEach(j=>{const h=P[j].g;if(!h||h===g||h.an||r==='nb')return;const q=pose(h),po=poseAt(g,g.S,h.k),d=Math.hypot(po.ox-q.ox,po.oy-q.oy);
   if(h.k===g.k){if(d<=t)r='nb'}else if(d<=t*1.6)r='rot'}));return r}
 function dropGroup(g,quiet){if(done||solMode||!G.includes(g))return'free';let res='free';
  for(let it=0;it<100;it++){const h=joinFit(g);if(!h)break;g=merge(g,h);res='join'}
  const S1=inO(g,g.S,g.k);if(Math.abs(S1.x-g.S.x)+Math.abs(S1.y-g.S.y)>.5)animTo(g,g.k,S1,200);
  if(res==='join'){play('click');count();if(G.length===1){check();return'win'}msg(`Щрак! Тези части пасват — вече са ${g.P.length} заедно.`,'ok');return'join'}
  const nm=nearMiss(g);if(!quiet)play('thud');
  if(nm==='nb')msg(g.P.length>1?'Почти пасва — побутни групата още малко.':'Почти пасва — побутни частта още малко.');
  else if(nm==='rot'&&!quiet)msg('Тук пасва, но е завъртяна различно от съседката си — докосни я, за да се завърти.');else if(!quiet)msg('');
  return'free'}
 function turn(g){if(!rot){msg('Въртенето е изключено — всички части лежат правилно. Плъзни частта до съседната ѝ.');return}
  const k=(g.k+1)%4;toTop(g);animTo(g,k,inO(g,g.S,k),170,()=>dropGroup(g,true));play('turn')}
 function check(){if(done||G.length!==1)return;if(solMode){solDone();return}
  done=true;const t=tm.stop();PV.markDone(meta.id);const R=recs(),key=recKey(),old=R[key],nr=!helped&&(!old||t<old);if(nr){R[key]=t;PV.store.set('mtRec',R)}showRec();
  hintP=null;const g=G[0];if(g.an)endAn(g);animTo(g,L.kp,centreS(g,L.kp),650,()=>{shineT=performance.now();kick()});play('win');msg('Мантата е сглобена!','ok');count();kick();
  setTimeout(()=>{if(cv.isConnected&&done)PV.win(`${N} части за ${PV.fmt(t)}${hints?`, подсказки: ${hints}`:''}.${helped?' С помощ — без рекорд.':nr?' Нов рекорд!':''}`,newGame)},1500)}
 /* --- pointer --- */
 function loc(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
 function artAt(g,X,Y){const po=pose(g),dx=(X-po.ox)/L.s,dy=(Y-po.oy)/L.s;return[po.c*dx+po.sn*dy,-po.sn*dx+po.c*dy]}
 function pick(X,Y){for(let k=G.length-1;k>=0;k--){const g=G[k],[ax,ay]=artAt(g,X,Y);if(ax<0||ay<0||ax>=AW||ay>=AH)continue;const l=C.lab[(ay/4|0)*C.GW+(ax/4|0)];if(l>=0&&P[l].g===g)return P[l]}
  let best=null,bd=22;P.forEach(p=>{const q=scr(pose(p.g),p.hx,p.hy),d=Math.hypot(q[0]-X,q[1]-Y);if(d<bd){bd=d;best=p}});return best}
 cv.addEventListener('pointerdown',e=>{if(solMode||done||drag)return;settleAll();if(done)return;const[X,Y]=loc(e),p=pick(X,Y);if(!p)return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}
  const g=p.g;toTop(g);drag={g,p,id:e.pointerId,S0:{x:g.S.x,y:g.S.y},X0:X,Y0:Y,X,Y,moved:false,tol:e.pointerType==='mouse'?4:8};buildCache();cv.classList.add('gr');play('pick');kick()});
 cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const[X,Y]=loc(e);if(!drag.moved&&Math.hypot(X-drag.X0,Y-drag.Y0)<drag.tol)return;drag.moved=true;
  drag.X=X;drag.Y=Y;const g=drag.g;g.S=holdO(g,{x:drag.S0.x+X-drag.X0,y:drag.S0.y+Y-drag.Y0},g.k);kick()});
 const up=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(CACHE)CACHE.ok=false;cv.classList.remove('gr');
  if(e.type==='pointercancel')d.g.S=d.S0;else if(!d.moved){d.g.S=d.S0;turn(d.g)}else dropGroup(d.g);kick()};
 cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 /* --- help --- */
 const biggest=()=>G.reduce((a,b)=>b.P.length>a.P.length?b:a);
 $('#hn').onclick=()=>{if(solMode||done)return;settleAll();if(G.length<2)return;const m=biggest();let cand=P.filter(p=>p.g!==m&&p.nb.some(j=>P[j].g===m));if(!cand.length)return;
  const lo=Math.min(...cand.map(p=>p.g.P.length));cand=cand.filter(p=>p.g.P.length===lo);const p=cand[Math.floor(Math.random()*cand.length)];
  hints++;helped=true;$('#hc').textContent=hints;hintP=p;hintM=m;hintT=performance.now();toTop(p.g);
  msg(p.g.k!==m.k?'Светещата част отива на светещото място — първо я завърти с докосване.':'Светещата част отива на светещото място.','ok');kick()};
 function centreS(g,k){const I=L.I,E=C.ext,po=poseAt(g,{x:0,y:0},k);let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const[ax,ay]of[[E.x0,E.y0],[E.x1,E.y0],[E.x0,E.y1],[E.x1,E.y1]]){const q=scr(po,ax,ay);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1])}
  return{x:I.x+I.w/2-(x0+x1)/2,y:I.y+I.h/2-(y0+y1)/2}}
 function solShow(){const left=P.filter(p=>p.g!==solMain).length;$('#sbl').textContent=left?`Решение: остават ${left} ${left===1?'част':'части'}`:'Мантата е сглобена';$('#sn').disabled=$('#sa').disabled=!G.some(g=>g!==solMain&&!g.sol)}
 function solStart(){if(solMode||done)return;settleAll();if(G.length<2)return;solMode=true;helped=true;hintP=null;solMain=biggest();
  // the biggest part turns to lie the way the board does, so the whole manta ends up in the middle
  animTo(solMain,L.kp,centreS(solMain,L.kp),380);toTop(solMain);
  $('#sb').classList.add('on');$('#mb').hidden=true;msg('Натискай „Следваща част“ — частите отиват една по една при най-голямата група.');solShow()}
 function solSend(h,delay){h.sol=true;const m=solMain,mp=poseAt(m,m.an?m.an.S1:m.S,m.k);
  animTo(h,m.k,{x:mp.ox+L.s*(mp.c*h.ca[0]-mp.sn*h.ca[1]),y:mp.oy+L.s*(mp.sn*h.ca[0]+mp.c*h.ca[1])},420,()=>{h.sol=false;if(!G.includes(h)||!G.includes(m))return;
   if(m.an)endAn(m);merge(h,m);count();if(solMode)solShow();if(G.length===1)check()},delay);toTop(h)}
 function solNext(){if(!solMode)return;const cand=G.filter(g=>g!==solMain&&!g.sol);if(!cand.length)return;
  const near=g=>g.P.some(p=>p.nb.some(j=>{const h=P[j].g;return h===solMain||(h&&h.sol)}));solSend(cand.find(near)||cand[0],0);solShow()}
 function solAll(){if(!solMode)return;const m=solMain,cand=G.filter(g=>g!==m&&!g.sol).sort((a,b)=>Math.hypot(a.ca[0]-m.ca[0],a.ca[1]-m.ca[1])-Math.hypot(b.ca[0]-m.ca[0],b.ca[1]-m.ca[1]));
  cand.forEach((h,i)=>solSend(h,i*80));solShow()}
 function solDone(){solMode=false;done=true;tm.stop();$('#sb').classList.remove('on');$('#mb').hidden=false;hintP=null;shineT=performance.now();play('win');msg('Мантата е сглобена с решението — без рекорд.','ok');count();kick()}
 function solEnd(quiet){if(!solMode)return;solMode=false;$('#sb').classList.remove('on');$('#mb').hidden=false;if(!quiet)msg('Решението е затворено — частите остават, където са.');kick()}
 $('#so').onclick=solStart;$('#sx').onclick=()=>solEnd(false);$('#sn').onclick=solNext;$('#sa').onclick=solAll;$('#nw').onclick=newGame;
 $('#vb').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;vk=b.dataset.v;PV.store.set('mtV',vk);newGame()};
 $('#rt').checked=rot;$('#rt').onchange=()=>{rot=$('#rt').checked;PV.store.set('mtRot',rot);newGame()};
 $('#sd').checked=snd;$('#sd').onchange=()=>{snd=$('#sd').checked;PV.store.set('mtSnd',snd)};
 /* --- resize: only when the width changes; turning the phone turns the board with all its pieces --- */
 let rzT=0;const relayout=()=>{if(!cv.isConnected)return;const w=Math.floor(stg.clientWidth||340);if(w===W&&Math.min(2.5,window.devicePixelRatio||1)===dpr)return;
  if(solMode)solEnd(true);if(drag){drag.g.S=drag.S0;drag=null;cv.classList.remove('gr')}settleAll();
  const I=L.I,kp0=L.kp,mem=G.map(g=>({g,u:(g.S.x-I.x)/I.w,v:(g.S.y-I.y)/I.h}));
  setup();const dk=((L.kp-kp0)%4+4)%4;
  mem.forEach(m=>{let u=m.u,v=m.v;if(dk===1)[u,v]=[1-v,u];else if(dk===3)[u,v]=[v,1-u];const g=m.g;g.k=(g.k+dk)%4;g.ang=g.k*HP;g.S=inO(g,{x:L.I.x+u*L.I.w,y:L.I.y+v*L.I.h},g.k)});
  CACHE=null;kick()};
 const onRz=()=>{if(!cv.isConnected){window.removeEventListener('resize',onRz);return}clearTimeout(rzT);rzT=setTimeout(relayout,120)};
 window.addEventListener('resize',onRz);
 if(window.ResizeObserver){const ro=new ResizeObserver(()=>{if(!cv.isConnected){ro.disconnect();return}onRz()});ro.observe(stg)}
 newGame();
 view.__mt={get P(){return P},get G(){return G},get L(){return L},get C(){return C},get done(){return done},get solMode(){return solMode},get helped(){return helped},get hintP(){return hintP},get dpr(){return dpr},get W(){return W},get H(){return H},
  pose,scr,thr,pick,newGame,settleAll,turn,
  at(i){const p=P[i];return scr(pose(p.g),p.hx,p.hy)},
  target(i,j){const p=P[i];return scr(pose(P[j].g),p.hx,p.hy)},
  dropAt(i,X,Y){const p=P[i],g=p.g,q=scr(pose(g),p.hx,p.hy);g.S={x:g.S.x+X-q[0],y:g.S.y+Y-q[1]};return dropGroup(g)}};
}
window.PVREG('manta',mount);
}
