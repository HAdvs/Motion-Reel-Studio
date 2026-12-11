/* ======================================================================
   Vector geometry for the logo studio. An uploaded SVG keeps its real
   anchors and bezier handles; a PNG is traced and fitted with smooth
   curves so the construction lines follow the drawing closely.
   ====================================================================== */
function a2c(x1,y1,rx,ry,phi,fa,fs,x2,y2){
  const out=[];if(!rx||!ry){return[[x1,y1,x1,y1,x2,y2,x2,y2,1]]}rx=Math.abs(rx);ry=Math.abs(ry);
  const r=phi*Math.PI/180,cs=Math.cos(r),sn=Math.sin(r),dx=(x1-x2)/2,dy=(y1-y2)/2,xp=cs*dx+sn*dy,yp=-sn*dx+cs*dy;
  let l=xp*xp/(rx*rx)+yp*yp/(ry*ry);if(l>1){l=Math.sqrt(l);rx*=l;ry*=l}
  const sg=(fa===fs?-1:1),num=rx*rx*ry*ry-rx*rx*yp*yp-ry*ry*xp*xp,den=rx*rx*yp*yp+ry*ry*xp*xp,co=sg*Math.sqrt(Math.max(0,num/(den||1)));
  const cxp=co*rx*yp/ry,cyp=-co*ry*xp/rx,cx=cs*cxp-sn*cyp+(x1+x2)/2,cy=sn*cxp+cs*cyp+(y1+y2)/2;
  const ang=(ux,uy,vx,vy)=>{const d=Math.hypot(ux,uy)*Math.hypot(vx,vy)||1;let a=Math.acos(Math.max(-1,Math.min(1,(ux*vx+uy*vy)/d)));if(ux*vy-uy*vx<0)a=-a;return a};
  let t1=ang(1,0,(xp-cxp)/rx,(yp-cyp)/ry),dt=ang((xp-cxp)/rx,(yp-cyp)/ry,(-xp-cxp)/rx,(-yp-cyp)/ry);
  if(!fs&&dt>0)dt-=2*Math.PI;else if(fs&&dt<0)dt+=2*Math.PI;
  const n=Math.max(1,Math.ceil(Math.abs(dt)/(Math.PI/2))),d=dt/n,k=4/3*Math.tan(d/4);
  const P=t=>[cx+rx*Math.cos(t)*cs-ry*Math.sin(t)*sn,cy+rx*Math.cos(t)*sn+ry*Math.sin(t)*cs],D=t=>[-rx*Math.sin(t)*cs-ry*Math.cos(t)*sn,-rx*Math.sin(t)*sn+ry*Math.cos(t)*cs];
  for(let i=0;i<n;i++){const a=t1+i*d,b=a+d,p0=P(a),p3=P(b),d0=D(a),d3=D(b);out.push([p0[0],p0[1],p0[0]+k*d0[0],p0[1]+k*d0[1],p3[0]-k*d3[0],p3[1]-k*d3[1],p3[0],p3[1],0])}
  return out}
/* path data → subpaths of cubic segments [x0,y0,c1x,c1y,c2x,c2y,x3,y3,isLine] */
function parseD(d){
  const tk=String(d||'').match(/[a-df-z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/gi)||[];let i=0,cmd='',x=0,y=0,sx=0,sy=0,pcx=null,pcy=null,pq=null,cur=null;const subs=[];
  const num=()=>parseFloat(tk[i++]),isN=()=>i<tk.length&&!/^[a-z]$/i.test(tk[i]),line=(nx,ny)=>{cur.push([x,y,x+(nx-x)/3,y+(ny-y)/3,x+2*(nx-x)/3,y+2*(ny-y)/3,nx,ny,1]);x=nx;y=ny};
  const flag=()=>{const t=tk[i];if(t&&/^[01]{2,}/.test(t)){tk[i]=t.slice(1);return+t[0]}return num()};
  while(i<tk.length){if(/^[a-z]$/i.test(tk[i]))cmd=tk[i++];else if(!cmd)break;const rel=cmd===cmd.toLowerCase(),C=cmd.toUpperCase();
    if(C==='Z'){if(cur&&(Math.abs(x-sx)>1e-6||Math.abs(y-sy)>1e-6))line(sx,sy);if(cur&&cur.length){cur.closed=1}x=sx;y=sy;pcx=pq=null;cur=null;continue}
    if(!isN())continue;
    if(C==='M'){let nx=num(),ny=num();if(rel){nx+=x;ny+=y}x=sx=nx;y=sy=ny;cur=[];subs.push(cur);cmd=rel?'l':'L';pcx=pq=null;continue}
    if(!cur){cur=[];subs.push(cur);sx=x;sy=y}
    if(C==='L'){let nx=num(),ny=num();if(rel){nx+=x;ny+=y}line(nx,ny);pcx=pq=null}
    else if(C==='H'){let nx=num();if(rel)nx+=x;line(nx,y);pcx=pq=null}
    else if(C==='V'){let ny=num();if(rel)ny+=y;line(x,ny);pcx=pq=null}
    else if(C==='C'||C==='S'){let a,b;if(C==='C'){a=num();b=num();if(rel){a+=x;b+=y}}else{a=pcx!=null?2*x-pcx:x;b=pcx!=null?2*y-pcy:y}
      let c=num(),e=num(),nx=num(),ny=num();if(rel){c+=x;e+=y;nx+=x;ny+=y}cur.push([x,y,a,b,c,e,nx,ny,0]);pcx=c;pcy=e;pq=null;x=nx;y=ny}
    else if(C==='Q'||C==='T'){let qx,qy;if(C==='Q'){qx=num();qy=num();if(rel){qx+=x;qy+=y}}else{qx=pq?2*x-pq[0]:x;qy=pq?2*y-pq[1]:y}
      let nx=num(),ny=num();if(rel){nx+=x;ny+=y}cur.push([x,y,x+2/3*(qx-x),y+2/3*(qy-y),nx+2/3*(qx-nx),ny+2/3*(qy-ny),nx,ny,0]);pq=[qx,qy];pcx=null;x=nx;y=ny}
    else if(C==='A'){const rx=num(),ry=num(),ph=num(),fa=flag(),fs=flag();let nx=num(),ny=num();if(rel){nx+=x;ny+=y}a2c(x,y,rx,ry,ph,fa,fs,nx,ny).forEach(s=>cur.push(s));x=nx;y=ny;pcx=pq=null}
    else i++}
  return subs.filter(s=>s.length)}
function shapeD(el){const n=el.nodeName.toLowerCase(),A=k=>parseFloat(el.getAttribute(k))||0;
  if(n==='path')return el.getAttribute('d')||'';
  if(n==='rect'){const x=A('x'),y=A('y'),w=A('width'),h=A('height');let rx=A('rx'),ry=A('ry');if(!w||!h)return'';if(!rx&&ry)rx=ry;if(!ry&&rx)ry=rx;rx=Math.min(rx,w/2);ry=Math.min(ry,h/2);
    return rx?`M${x+rx},${y}H${x+w-rx}A${rx},${ry} 0 0 1 ${x+w},${y+ry}V${y+h-ry}A${rx},${ry} 0 0 1 ${x+w-rx},${y+h}H${x+rx}A${rx},${ry} 0 0 1 ${x},${y+h-ry}V${y+ry}A${rx},${ry} 0 0 1 ${x+rx},${y}Z`:`M${x},${y}H${x+w}V${y+h}H${x}Z`}
  if(n==='circle'||n==='ellipse'){const cx=A('cx'),cy=A('cy'),rx=n==='circle'?A('r'):A('rx'),ry=n==='circle'?A('r'):A('ry');if(!rx||!ry)return'';
    return`M${cx-rx},${cy}A${rx},${ry} 0 1 0 ${cx+rx},${cy}A${rx},${ry} 0 1 0 ${cx-rx},${cy}Z`}
  if(n==='line')return`M${A('x1')},${A('y1')}L${A('x2')},${A('y2')}`;
  if(n==='polyline'||n==='polygon'){const p=(el.getAttribute('points')||'').trim();return p?'M'+p+(n==='polygon'?'Z':''):''}
  return''}
/* reads every visible shape of a rasterised svg in its pixel space (W×H) */
function svgVec(sv,W,H){try{
  const host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none';
  const s=document.importNode(sv,true);host.appendChild(s);document.body.appendChild(host);const out=[];
  s.querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon').forEach(el=>{if(el.closest('defs,clipPath,mask,symbol,pattern,marker'))return;
    const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0)return;
    const d=shapeD(el);if(!d)return;const m=el.getCTM&&el.getCTM();if(!m)return;
    parseD(d).forEach(sp=>{const T=sp.map(q=>{const o=[];for(let k=0;k<8;k+=2){o.push(m.a*q[k]+m.c*q[k+1]+m.e,m.b*q[k]+m.d*q[k+1]+m.f)}o.push(q[8]);return o});T.closed=sp.closed;out.push(T)})});
  host.remove();const bgS=sp=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;sp.forEach(q=>{x0=Math.min(x0,q[0],q[6]);y0=Math.min(y0,q[1],q[7]);x1=Math.max(x1,q[0],q[6]);y1=Math.max(y1,q[1],q[7])});return(x1-x0)>W*.95&&(y1-y0)>H*.95};
  if(out.length>1){const k=out.filter(sp=>!bgS(sp));out.length=0;k.forEach(x=>out.push(x))}const n=out.reduce((a,s)=>a+s.length,0);if(!n)console.warn("svgVec empty");return n&&n<20000?out:null}catch(e){console.warn("svgVec",e.message);return null}}
/* plain backgrounds (white card, flat colour) become transparent, so tracing sees the mark only */
function keyLogo(c){try{const W=c.width,H=c.height,g=c.getContext('2d'),im=g.getImageData(0,0,W,H),d=im.data,P=(x,y)=>(y*W+x)*4;
  const cs=[P(0,0),P(W-1,0),P(0,H-1),P(W-1,H-1),P(W>>1,0),P(0,H>>1)];if(cs.some(i=>d[i+3]<250))return c;
  const bg=[0,1,2].map(k=>cs.reduce((s,i)=>s+d[i+k],0)/cs.length);if(cs.some(i=>Math.abs(d[i]-bg[0])+Math.abs(d[i+1]-bg[1])+Math.abs(d[i+2]-bg[2])>40))return c;
  for(let i=0;i<d.length;i+=4){const df=Math.max(Math.abs(d[i]-bg[0]),Math.abs(d[i+1]-bg[1]),Math.abs(d[i+2]-bg[2]));const a=Math.max(0,Math.min(1,(df-10)/70));
    if(a<1){d[i+3]=Math.round(d[i+3]*a);if(a>0){for(let k=0;k<3;k++)d[i+k]=Math.max(0,Math.min(255,Math.round((d[i+k]-bg[k]*(1-a))/a)))}}}
  g.putImageData(im,0,0);c.__keyed=1;return c}catch(e){return c}}
/* fit smooth beziers through a traced polygon: corners stay sharp, the rest gets tangent handles */
function fitBz(p,corner){const n=p.length,sm=p.map((q,i)=>{const A=p[(i-1+n)%n],C=p[(i+1)%n],v1=[q[0]-A[0],q[1]-A[1]],v2=[C[0]-q[0],C[1]-q[1]],l1=Math.hypot(...v1)||1,l2=Math.hypot(...v2)||1;
    const c=(v1[0]*v2[0]+v1[1]*v2[1])/(l1*l2);return c>Math.cos(corner)&&Math.min(l1,l2)/Math.max(l1,l2)>.18});
  const tan=i=>{const A=p[(i-1+n)%n],C=p[(i+1)%n],dx=C[0]-A[0],dy=C[1]-A[1],l=Math.hypot(dx,dy)||1;return[dx/l,dy/l]};
  return p.map((q,i)=>{const r=p[(i+1)%n],L=Math.hypot(r[0]-q[0],r[1]-q[1])/3,j=(i+1)%n;if(!sm[i]&&!sm[j])return[q[0],q[1],q[0]+(r[0]-q[0])/3,q[1]+(r[1]-q[1])/3,q[0]+2*(r[0]-q[0])/3,q[1]+2*(r[1]-q[1])/3,r[0],r[1],1];
    const t0=sm[i]?tan(i):[(r[0]-q[0])/(3*L||1),(r[1]-q[1])/(3*L||1)],t1=sm[j]?tan(j):[(r[0]-q[0])/(3*L||1),(r[1]-q[1])/(3*L||1)];
    return[q[0],q[1],q[0]+t0[0]*L,q[1]+t0[1]*L,r[0]-t1[0]*L,r[1]-t1[1]*L,r[0],r[1],0]})}
const bzAt=(s,t)=>{const u=1-t;return[u*u*u*s[0]+3*u*u*t*s[2]+3*u*t*t*s[4]+t*t*t*s[6],u*u*u*s[1]+3*u*u*t*s[3]+3*u*t*t*s[5]+t*t*t*s[7]]};
function contourOf(bz){const fl=[];bz.forEach(s=>{const k=s[8]?1:10;for(let j=0;j<k;j++)fl.push(bzAt(s,j/k))});
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,len=0,ar=0;fl.forEach((q,i)=>{const r=fl[(i+1)%fl.length];x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1]);len+=Math.hypot(r[0]-q[0],r[1]-q[1]);ar+=q[0]*r[1]-r[0]*q[1]});
  return{pts:bz.map(s=>[s[0],s[1]]),bz,fl,ar:ar/2,bb:[x0,y0,x1,y1],len,cx:(x0+x1)/2,cy:(y0+y1)/2}}
const inPoly=(pt,fl)=>{let c=false;for(let i=0,j=fl.length-1;i<fl.length;j=i++){const a=fl[i],b=fl[j];if((a[1]>pt[1])!==(b[1]>pt[1])&&pt[0]<(b[0]-a[0])*(pt[1]-a[1])/((b[1]-a[1])||1e-9)+a[0])c=!c}return c};
function finishGeo(C,a){
  if(C.length>1)C=C.filter(o=>!((o.bb[2]-o.bb[0])>a.w*.97&&(o.bb[3]-o.bb[1])>a.h*.9));
  C.forEach(o=>{const pt=o.fl[0];let dep=0;C.forEach(q=>{if(q!==o&&Math.abs(q.ar)>Math.abs(o.ar)&&pt[0]>=q.bb[0]&&pt[0]<=q.bb[2]&&pt[1]>=q.bb[1]&&pt[1]<=q.bb[3]&&inPoly(pt,q.fl))dep++});o.hole=dep%2===1});
  C.sort((p,q)=>p.bb[0]-q.bb[0]);
  const circ=[];C.forEach(o=>o.bz.forEach(s=>{if(s[8])return;const A=bzAt(s,0),B=bzAt(s,.5),Cc=bzAt(s,1);if(Math.hypot(Cc[0]-A[0],Cc[1]-A[1])<a.h*.06)return;
    const ax=B[0]-A[0],ay=B[1]-A[1],bx=Cc[0]-A[0],by=Cc[1]-A[1],D=2*(ax*by-ay*bx);if(Math.abs(D)<1e-6)return;const ux=(by*(ax*ax+ay*ay)-ay*(bx*bx+by*by))/D,uy=(ax*(bx*bx+by*by)-bx*(ax*ax+ay*ay))/D,r=Math.hypot(ux,uy);
    if(r<a.h*.05||r>a.h*.62)return;const c=[A[0]+ux,A[1]+uy,r];if(c[0]<-a.w*.04||c[0]>a.w*1.04||c[1]<-a.h*.1||c[1]>a.h*1.1)return;if(circ.every(q=>Math.hypot(q[0]-c[0],q[1]-c[1])>r*.2||Math.abs(q[2]-r)>r*.2))circ.push(c)}));
  return{C,circ:circ.sort((p,q)=>q[2]-p[2]).slice(0,8)}}
