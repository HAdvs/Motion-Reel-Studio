/* ======================================================================
   Eight more logo motions, on the logo library's own engine (lmTPL): they
   take the uploaded logo, its traced outline, the accent colour, speed,
   direction, size and background from the logo panel. Flat background,
   no words. Every one ends on the clean, untouched logo.
   ====================================================================== */
const LX=(id,hits,draw,bg)=>{lmTPL(id,hits,draw,bg);Object.assign(TPL[id],{clean:1,pure:1});LCRE.push(id)};
const lxLogo=(g,o,al)=>{if(al<=0)return;g.save();g.globalAlpha*=Math.min(1,al);g.drawImage(o.a.c,o.B.x,o.B.y,o.B.w,o.B.h);g.restore()};
const lxOut=x=>1-Math.pow(1-cl(x),4);
/* the logo flattened to one colour, kept per colour */
const LXT=new WeakMap();
function lxTint(a,col){let m=LXT.get(a.c);if(!m)LXT.set(a.c,m={});if(m[col])return m[col];const k=Object.keys(m);if(k.length>8)delete m[k[0]];const c=document.createElement('canvas');c.width=a.w;c.height=a.h;const g=c.getContext('2d');g.drawImage(a.c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,a.w,a.h);return m[col]=c}
/* one path for the whole outline, so holes stay holes */
function lxPath(g,G,B){g.beginPath();for(const o of G.C){if(o.bz&&o.bz.length){g.moveTo(B.x+o.bz[0][0]*B.k,B.y+o.bz[0][1]*B.k);for(const s of o.bz)g.bezierCurveTo(B.x+s[2]*B.k,B.y+s[3]*B.k,B.x+s[4]*B.k,B.y+s[5]*B.k,B.x+s[6]*B.k,B.y+s[7]*B.k)}else o.pts.forEach((q,i)=>{const[x,y]=mp(B,q);i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath()}}
/* a small coverage map of the logo, and the middle of its thickest part */
const LXM=new WeakMap();
function lxMap(a){let m=LXM.get(a.c);if(m)return m;const w=150,h=Math.max(8,Math.round(w*a.h/a.w)),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(a.c,0,0,w,h);const d=g.getImageData(0,0,w,h).data,v=new Float32Array(w*h);for(let i=0;i<v.length;i++)v[i]=d[i*4+3]/255;
  let cur=new Uint8Array(w*h),last=0,depth=0;for(let i=0;i<v.length;i++)if(v[i]>.6){cur[i]=1;last=i}for(let n=1;n<h;n++){const nx=new Uint8Array(w*h);let any=0;for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(cur[i]&&cur[i-1]&&cur[i+1]&&cur[i-w]&&cur[i+w]){nx[i]=1;any=1;last=i}}if(!any)break;depth=n;cur=nx}
  m={w,h,v,px:(last%w+.5)/w,py:(Math.floor(last/w)+.5)/h,depth:(depth+.5)/w};LXM.set(a.c,m);return m}

/* a neighbour of a colour on the wheel, kept lively */
function lxHue(c,deg,l){const[r,g,b]=rgbA(c).map((v,i)=>i<3?v/255:v),mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;if(d)h=mx===r?((g-b)/d+6)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+deg+360)%360;const L=cl((mx+mn)/2+l),sa=d<.04?0:Math.max(.62,d/(1-Math.abs(mx+mn-1)||1)),C=(1-Math.abs(2*L-1))*Math.min(.9,sa),F=n=>{const k=(n+h/30)%12;return Math.round(255*(L-C/2*Math.max(-1,Math.min(k-3,9-k,1))))};return hexA([F(0),F(8),F(4)])}

/* ---------- glass: colour drifts behind a logo cut from glass ---------- */
LX('lmGlass',[[.04,'whoosh'],[.7,'chime']],(g,W,H,o)=>{const{a,B,u,acc}=o,cx0=W/2,cy=H*.47,R=Math.max(B.w,B.h*1.2),inn=lxOut(u/.3),end=ez((u-.64)/.2),bg=bgOf();
  const cols=[acc,lxHue(acc,70,.08),lxHue(acc,-48,.06)];
  const orbs=(c,z)=>cols.forEach((col,i)=>{const t=u*4.4+i*2.1,r=R*(.44-.05*i)*inn*(1-end)*z;if(r<1)return;const x=cx0+Math.cos(t)*R*.4*(1-end*.6)*z,y=cy+Math.sin(t*1.25+i)*R*.26*(1-end*.6)*z,q=c.createRadialGradient(x-r*.3,y-r*.35,r*.05,x,y,r),m=rgbA(col);q.addColorStop(0,hexA(mixA(m,[255,255,255],.45)));q.addColorStop(.6,col);q.addColorStop(1,hexA(mixA(m,[0,0,0],.12)));c.fillStyle=q;c.beginPath();c.arc(x,y,r,0,7);c.fill()});
  orbs(g,1);const ap=lxOut((u-.1)/.22),d=Math.max(1.2,B.h*.022);if(ap<=0)return;
  const[c,cg]=tmp(60,B.w,B.h);cg.setTransform(1,0,0,1,-B.x,-B.y);cg.fillStyle=bg;cg.fillRect(B.x,B.y,B.w,B.h);cg.save();cg.translate(cx0,cy);cg.scale(-1,1);cg.translate(-cx0,-cy);orbs(cg,1.12);cg.restore();cg.setTransform(1,0,0,1,0,0);
  cg.fillStyle=lsDark()?'rgba(255,255,255,.2)':'rgba(255,255,255,.34)';cg.fillRect(0,0,B.w,B.h);const s=cg.createLinearGradient(0,0,0,B.h);s.addColorStop(0,'rgba(255,255,255,.34)');s.addColorStop(.5,'rgba(255,255,255,0)');s.addColorStop(1,'rgba(20,20,40,.2)');cg.fillStyle=s;cg.fillRect(0,0,B.w,B.h);cg.globalCompositeOperation='destination-in';cg.drawImage(a.c,0,0,B.w,B.h);
  g.save();g.globalAlpha=ap*(1-end*end);const sc=.94+.06*ap;g.translate(cx0,cy);g.scale(sc,sc);g.translate(-cx0,-cy);g.save();g.shadowColor='rgba(20,18,40,.38)';g.shadowBlur=B.h*.12;g.shadowOffsetY=B.h*.05;g.drawImage(c,B.x,B.y);g.restore();
  /* lit edge on one side, shade on the other */
  [['#ffffff',d,.95],['#1a1830',-d,.34]].forEach(([col,k,al])=>{const[e,eg]=tmp(61,B.w,B.h);eg.drawImage(lxTint(a,col),0,0,B.w,B.h);eg.globalCompositeOperation='destination-out';eg.drawImage(a.c,k,k,B.w,B.h);g.save();g.globalAlpha*=al;g.drawImage(e,B.x,B.y);g.restore()});g.restore();
  lxLogo(g,o,end)},'#e9ebf1');

/* ---------- liquid: drops run together into the logo ---------- */
LX('lmLiquid',[[.05,'whoosh'],[.46,'tap'],[.72,'chime']],(g,W,H,o)=>{const{a,B,G,u,acc,ink}=o,fin=cl((u-.66)/.08);if(fin<1){const x0=0,bw=W,y0=Math.max(0,H*.47-Math.max(B.h*1.5,W*.42)),bh=Math.min(H-y0,Math.max(B.h*3,W*.84)),q=Math.max(1,bw/640),w=Math.ceil(bw/q),h=Math.ceil(bh/q),[c,cg]=tmp(62,w,h),r=rng(41);
    const mg=ez((u-.34)/.28);cg.fillStyle='#000';const P=[],F=[];const tot=G.C.filter(k=>!k.hole);
    for(let i=0;i<30;i++){const cc=tot.length?tot[i%tot.length]:null,pt=cc?cc.pts[Math.floor(r()*cc.pts.length)]:[a.w*r(),a.h*r()],[tx0,ty]=mp(B,pt),an=r()*6.283,ds=W*(.2+.2*r()),d=r()*.16,p=ez((u-.02-d)/.42),e=lxOut((u-d*.6)/.12),ld=lxOut((u-.4-d)/.3),sz=W*(.018+.034*r())*e*(1-cl((p-.8)/.2)*cl(mg*3)),sx=W/2+Math.cos(an)*ds,sy=H*.47+Math.sin(an)*ds*.8;P.push([sx+(tx0-sx)*p+Math.sin(u*14+i)*W*.012*(1-p),sy+(ty-sy)*p+Math.cos(u*12+i*2)*W*.012*(1-p),sz]);if(ld>0)F.push([tx0,ty,ld*B.w*.42])}
    P.forEach(([x,y,s])=>{if(s<=0)return;cg.beginPath();cg.arc((x-x0)/q,(y-y0)/q,s/q,0,7);cg.fill()});
    if(F.length){cg.save();if(mg<1){cg.beginPath();F.forEach(([x,y,R])=>{cg.moveTo((x-x0+R)/q,(y-y0)/q);cg.arc((x-x0)/q,(y-y0)/q,R/q,0,7)});cg.clip()}cg.drawImage(a.c,(B.x-x0)/q,(B.y-y0)/q,B.w/q,B.h/q);cg.restore()}
    /* soften, then harden: neighbouring drops flow into each other */
    const f=1+7*(1-mg),[s,sg]=tmp(63,w/f,h/f);sg.imageSmoothingQuality='high';sg.drawImage(c,0,0,s.width,s.height);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([x,y],i)=>{sg.globalAlpha=(1-mg)/(i+2);sg.drawImage(c,x,y,s.width,s.height)});sg.globalAlpha=1;
    cg.clearRect(0,0,w,h);cg.imageSmoothingEnabled=true;cg.imageSmoothingQuality='high';cg.drawImage(s,0,0,w,h);const I=cg.getImageData(0,0,w,h),D=I.data,col=mixA(rgbA(acc),rgbA(G.pal[0]||ink),cl((mg-.45)/.5)),k=5+3*mg;for(let i=0;i<D.length;i+=4){const v=(D[i+3]-118)*k+128;D[i]=col[0];D[i+1]=col[1];D[i+2]=col[2];D[i+3]=v<0?0:v>255?255:v}cg.putImageData(I,0,0);
    g.save();g.globalAlpha=1-fin;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(c,x0,y0,bw,bh);g.restore()}
  lxLogo(g,o,cl((u-.6)/.08))},'#f1efe9');

/* ---------- lines: hairlines swell until they are the logo ---------- */
LX('lmLines',[[.03,'whoosh'],[.62,'chime']],(g,W,H,o)=>{const{a,B,u,acc,ink}=o,rtl=S.ls.dir==='rtl',n=Math.max(9,Math.min(24,Math.round(B.h/(W*.0175)))),st=B.h/n,lw=Math.max(1.4,W*.0024),fin=cl((u-.62)/.08);
  if(fin<1){g.save();g.globalAlpha=1-fin;
    const o1=cl((u-.42)/.18);g.fillStyle=acc;for(let i=0;i<n;i++){const y=B.y+(i+.5)*st,p=ez((u-i*.006)/.3),q=ez((u-.4-i*.005)/.2),L=W*p,x=W*q;if(L>x){g.globalAlpha=(1-fin)*(1-o1*.4);g.fillRect(rtl?W-L:x,y-lw/2,L-x,lw)}}
    const[c,cg]=tmp(64,B.w,B.h);cg.fillStyle=ink;for(let i=0;i<n;i++){const y=(i+.5)*st;cg.beginPath();const K=28,T=[];for(let k=0;k<=K;k++){const x=k/K,xx=rtl?1-x:x,gr=ez((u-.16-xx*.2-Math.abs(i/n-.5)*.08)/.3);T.push([x*B.w,(lw+(st*1.06-lw)*gr)/2*(u<.1+xx*.1?0:1)])}T.forEach(([x,t],k)=>k?cg.lineTo(x,y-t):cg.moveTo(x,y-t));T.reverse().forEach(([x,t])=>cg.lineTo(x,y+t));cg.closePath();cg.fill()}
    cg.globalCompositeOperation='source-in';cg.drawImage(a.c,0,0,B.w,B.h);g.globalAlpha=1-fin;g.drawImage(c,B.x,B.y);g.restore()}
  lxLogo(g,o,cl((u-.56)/.08))},'#121316');

/* ---------- halftone: dots grow in a wave and close into the logo ---------- */
LX('lmDots',[[.03,'tap'],[.34,'whoosh'],[.7,'chime']],(g,W,H,o)=>{const{a,G,B,u,acc,ink}=o,M=lxMap(a),fin=cl((u-.6)/.1);if(fin<1){const s=Math.max(3,W*.0165),RX=Math.max(B.w*.78,W*.42),RY=Math.max(B.h*.9,W*.34),nx=Math.ceil(2*RX/s),ny=Math.ceil(2*RY/(s*.866)),mixc=ez((u-.3)/.3),ca=rgbA(acc),ci=rgbA(G.pal[0]||ink);g.save();g.globalAlpha=1-fin;g.fillStyle=hexA(mixA(ca,ci,mixc));g.beginPath();
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=W/2-RX+(i+(j%2?.5:0))*s,y=H*.47-RY+j*s*.866,env=1-Math.pow((x-W/2)/RX,2)-Math.pow((y-H*.47)/RY,2);if(env<=0)continue;const fx0=(x-B.x)/B.w,fy=(y-B.y)/B.h,mx=Math.floor(fx0*M.w),my=Math.floor(fy*M.h),v=mx>=0&&my>=0&&mx<M.w&&my<M.h?M.v[my*M.w+mx]:0;
      const d=Math.hypot(x-W/2,(y-H*.47)*1.4)/(B.w*.6),w=cl((u-.02-d*.16)/.14),gw=ez((u-.2-d*.14)/.3),ps=Math.sin(cl((u-.02-d*.16)/.34)*Math.PI),r=s*(v*(.2*w+.46*gw)+(1-v)*.3*ps*(1-gw)*Math.min(1,env*1.6));if(r>.25){g.moveTo(x+r,y);g.arc(x,y,r,0,6.284)}}
    g.fill();g.restore()}lxLogo(g,o,cl((u-.54)/.1))},'#efece6');

/* ---------- spin: a thick logo turns to face you ---------- */
LX('lmSpin',[[.04,'whoosh'],[.34,'whoosh'],[.66,'slap']],(g,W,H,o)=>{const{a,B,u,acc}=o,p=lxOut((u-.02)/.64),an=(1-p)*Math.PI*3.5,ca=Math.cos(an),sa=Math.sin(an),D=Math.min(W*.075,B.h*.3)*(1-cl((u-.6)/.12)),inn=lxOut(u/.16),cx0=W/2,cy=H*.47,N=Math.max(2,Math.ceil(Math.abs(sa)*D/Math.max(1,W*.0016))),A=rgbA(acc),sc=(.72+.28*p)*(.7+.3*inn);
  const lay=(c,z)=>{const pers=1+z*ca/(W*3.2),x=cx0+z*sa;g.save();g.translate(x,cy);g.scale(ca*sc*pers,sc*pers);g.drawImage(c,-B.w/2,-B.h/2,B.w,B.h);g.restore()};
  g.save();g.globalAlpha=inn;if(D>.5){const dir=ca>=0?1:-1,side=lxTint(a,hexA(mixA(A,[0,0,0],.18+.2*Math.abs(ca)))),back=lxTint(a,acc);for(let i=0;i<=N;i++){const z=(-.5+i/N)*D*dir;lay(i===0?back:side,z)}if(ca<0)lay(back,D*.5*dir);else lay(a.c,D*.5)}else lay(ca<0?lxTint(a,acc):a.c,0);g.restore()},'#e6e8ea');

/* ---------- pull back: the camera starts inside the logo ---------- */
LX('lmZoom',[[.03,'whoosh'],[.6,'slap']],(g,W,H,o)=>{const{a,G,B,u,ink,acc}=o,M=lxMap(a),x=B.x+M.px*B.w,y=B.y+M.py*B.h,z0=Math.min(400,Math.hypot(W,H)*.62/Math.max(2,M.depth*B.w)),p=EZ.smooth(cl((u-.05)/.55)),e=1-Math.pow(1-p,1.6),z=Math.exp(Math.log(z0)*(1-e)),t=(z-1)/Math.max(.001,z0-1),k=cl((u-.03)/.1);
  /* the point it starts from slides from the middle of the frame to its own place */
  const sx=W/2+(x-W/2)*(1-Math.min(1,t*3+Math.pow(1-e,2))),sy=H/2+(y-H/2)*(1-Math.min(1,t*3+Math.pow(1-e,2))),rot=(1-e)*.5*(S.ls.dir==='rtl'?-1:1),mixc=cl((e-.35)/.5),col=hexA(mixA(rgbA(acc),rgbA(G.pal[0]||ink),mixc)),fin=cl((u-.52)/.1);
  if(e<1||fin<1){g.save();g.globalAlpha=1-fin*(e>=1?1:0);g.translate(sx,sy);g.rotate(rot);g.scale(z,z);g.translate(-x,-y);lxPath(g,G,B);g.fillStyle=col;g.fill('evenodd');g.restore()}
  if(fin>0){g.save();g.globalAlpha=fin;g.translate(sx,sy);g.rotate(rot);g.scale(z,z);g.translate(-x,-y);g.drawImage(a.c,B.x,B.y,B.w,B.h);g.restore()}},'#f2f0ec');

/* ---------- echo: contour lines run out from the logo and come back ---------- */
LX('lmEcho',[[.03,'whoosh'],[.44,'whoosh'],[.68,'chime']],(g,W,H,o)=>{const{a,G,B,u,acc}=o,N=9,gap=Math.min(W,H)*.034,th=Math.max(1.8,W*.0042),out=lxOut((u-.02)/.44),bk=ez((u-.4)/.28),[c,cg]=tmp(65,W,H);cg.lineJoin='round';cg.lineCap='round';
  if(bk<1){for(let i=N;i>=1;i--){const q=cl(out*1.5-(i/N)*.5),d=gap*i*q*(1-bk)*(1+.035*Math.sin(u*22-i*.8)),al=q*(1-i/(N+5));if(d<th*.6||al<=0)continue;lxPath(cg,G,B);cg.globalCompositeOperation='destination-out';cg.globalAlpha=1;cg.lineWidth=2*d+th;cg.strokeStyle='#000';cg.stroke();cg.globalCompositeOperation='source-over';cg.globalAlpha=al;cg.strokeStyle=acc;cg.stroke();cg.globalCompositeOperation='destination-out';cg.globalAlpha=1;cg.lineWidth=Math.max(.1,2*d-th);cg.stroke()}
    lxPath(cg,G,B);cg.globalCompositeOperation='destination-out';cg.fill('evenodd');g.drawImage(c,0,0)}
  const s=1-.05*Math.sin(cl((u-.6)/.14)*Math.PI),al=lxOut(u/.14);g.save();g.translate(W/2,H*.47);g.scale(s,s);g.translate(-W/2,-H*.47);lxLogo(g,o,al);g.restore()},'#14141a');

/* ---------- tiles: the whole wall turns over, twice ---------- */
LX('lmTiles',[[.05,'whoosh'],[.36,'whoosh'],[.66,'tap']],(g,W,H,o)=>{const{a,B,u,acc}=o,nx=W>H?9:6,s=W/nx,ny=Math.ceil(H/s),sy=H/ny,rtl=S.ls.dir==='rtl',A=rgbA(acc),[c,cg]=tmp(66,W,H);lsBg(cg,W,H);cg.drawImage(a.c,B.x,B.y,B.w,B.h);
  if(u>=.74){g.drawImage(c,0,0);return}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const x=i*s,y=j*sy,ii=rtl?nx-1-i:i,d=(ii/nx+j/ny)*.5,p=EZ.smooth(cl((u-.03-d*.2)/.13)),q=EZ.smooth(cl((u-.34-d*.22)/.16)),turn=q>0?q:p,k=Math.cos(turn*Math.PI),second=turn>.5,face=q>0?(second?2:1):(second?1:0),w=Math.max(.02,Math.abs(k));
    if(turn>0&&turn<1){g.fillStyle=lsDark()?'#000':hexA(mixA(rgbA(bgOf()),[0,0,0],.16));g.fillRect(x-.4,y-.4,s+.8,sy+.8)}
    g.save();g.translate(x+s/2,y+sy/2);g.scale(w,1);if(face===1){const v=((i*7+j*13)%5)/5;g.fillStyle=hexA(mixA(A,(i+j)%2?[255,255,255]:[0,0,0],.02+.05*v));g.fillRect(-s/2-.4,-sy/2-.4,s+.8,sy+.8)}else if(face===2)g.drawImage(c,x,y,s,sy,-s/2-.4,-sy/2-.4,s+.8,sy+.8);else{g.fillStyle=bgOf();g.fillRect(-s/2-.4,-sy/2-.4,s+.8,sy+.8)}
    if(turn>0&&turn<1){g.fillStyle=k*(second?-1:1)>0?`rgba(0,0,0,${.34*(1-w)})`:`rgba(255,255,255,${.3*(1-w)})`;g.fillRect(-s/2-.4,-sy/2-.4,s+.8,sy+.8)}g.restore()}},'#f3f1ee');

const LXN={lmGlass:[['Glass logo','Colour drifts behind a logo cut from glass, then it turns solid.'],['شعار زجاجي','ألوان تسبح خلف شعار منحوت من الزجاج، ثم يثبت بلونه.']],
  lmLiquid:[['Liquid','Drops gather, flow into each other and set as the logo.'],['قطرات سائلة','قطرات تتجمع وتذوب في بعضها حتى تتشكل شعاراً.']],
  lmLines:[['Growing lines','Hairlines cross the frame and swell until they are the logo.'],['خطوط متنامية','خطوط رفيعة تعبر المشهد وتثخن حتى تصبح الشعار.']],
  lmDots:[['Halftone','Dots grow in a wave and close into the logo.'],['نقاط الطباعة','نقاط تكبر كموجة ثم تلتحم لتكوّن الشعار.']],
  lmSpin:[['3D spin','A thick logo turns in space and stops facing you.'],['دوران مجسّم','شعار سميك يدور في الفراغ ثم يقف مواجهاً لك.']],
  lmZoom:[['Pull back','The camera starts inside the logo and pulls back until you see it.'],['انسحاب الكاميرا','تبدأ الكاميرا من داخل الشعار وتبتعد حتى يظهر كاملاً.']],
  lmEcho:[['Echo lines','Contour lines run out from the logo and come back into it.'],['أصداء الحدود','خطوط تنطلق من حدود الشعار ثم تعود إليه.']],
  lmTiles:[['Turning tiles','A wall of tiles turns to colour, then turns again to the logo.'],['مربعات دوّارة','جدار مربعات ينقلب إلى اللون ثم ينقلب ثانية إلى الشعار.']]};
for(const id in LXN){TN[id]={en:LXN[id][0],ar:LXN[id][1]};LPV[id]=.5;TPL[id].pv={lmGlass:.4,lmLiquid:.335,lmLines:.4,lmDots:.41,lmSpin:.24,lmZoom:.335,lmEcho:.3,lmTiles:.53}[id]}
{const e=FS.find(x=>x[2]==='lkTex');if(e)e[4]+=' '+Object.keys(LXN).join(' ')}
