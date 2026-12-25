/* ======================================================================
   Logo studio — inspired by the Logo Story Studio flow:
   01 motion library (geometric / creative) · 02 before & after ·
   03 logo details · 04 Behance boards.
   Geometry comes from tracing the logo itself (raster, SVG or wordmark):
   contours → anchors, handles, construction circles, counters, parts.
   ====================================================================== */
const LSD={feel:'smooth',dir:'ltr',dur:7,size:72,cam:'auto',spots:[[.22,.45],[.52,.3],[.82,.6]],gGuides:true,gAnchors:true,gHandles:true,gCircles:true,
  accent:'#9474bd',fill:'orig',bgType:'solid',bg2:'#e6e0f2',angle:135,grain:0,vig:0,sig:24,
  baComp:'divider',baPos:50,baMode:'path',pathCol:'#9474bd',baHandles:true,baLines:true,baSize:100,baX:0,baY:0,
  dtPt:5.5,dtW:1.8,dtHandles:true,dtLines:true,dtFill:true,dtZoom:2.6,dtTitle:'',spotSel:0,
  beStyle:'paper',beName:'',beIdea:'',beBy:'',beCur:0,
  beBoards:[['cover',1],['idea',1],['build',1],['details',1],['ba',1],['colors',1],['final',1]]};
S.ls=Object.assign({},LSD,S.ls||{});if(/^From the first idea/.test(S.ls.beIdea))S.ls.beIdea='';if(S.ls.dtTitle==='Every point has a place.')S.ls.dtTitle='';if(!Array.isArray(S.ls.spots)||S.ls.spots.length!==3)S.ls.spots=LSD.spots.map(x=>[...x]);if(!Array.isArray(S.ls.beBoards))S.ls.beBoards=LSD.beBoards.map(x=>[...x]);
const LGEO=['lmBlueprint','lmCorrect','lmDraw','lmKern','lmCounters'],LCRE=['lmParticles','lmAssemble','lmSlices','lmMask','lmGlitch','lmExtrude','lmNeon','lmShine'];
const LSEC=['lsBA','lsDet','lsBeh'];let oldLogo=null;
SIZES.push({k:'34',n:'3:4',w:1080,h:1440},{k:'169',n:'16:9',w:1920,h:1080},{k:'149',n:'14:9',w:1680,h:1080});

/* ---------- geometry: marching squares + RDP ---------- */
let geoC={k:'',v:null};
function lsGeo(a){
  if(!a)return null;const gk=[S.t1,S.t2,S.f1,S.f2,logoImg?(logoImg.width+'x'+logoImg.height+logoName+(logoImg.__id||'')):0,fontsV].join('|');if(geoC.k===gk&&geoC.v)return geoC.v;
  let C=[],vec=false;const V=logoImg&&logoImg.__vec,M=a.map;
  if(V&&M){C=V.map(sp=>contourOf(sp.map(q=>{const o=[];for(let k=0;k<8;k+=2)o.push(q[k]*M.s+M.ox,q[k+1]*M.s+M.oy);o.push(q[8]);return o}))).filter(o=>Math.abs(o.ar)>a.w*a.h*.00002||o.len>a.h*.25);vec=C.length>0}
  if(!vec){
    const sc=Math.min(1,1100/a.w),w=Math.max(2,Math.ceil(a.w*sc)),h=Math.max(2,Math.ceil(a.h*sc)),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(a.c,0,0,w,h);
    const d=g.getImageData(0,0,w,h).data,M2=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&d[(y*w+x)*4+3]>127?1:0;
    const segs=[],adj=new Map(),K=(x,y)=>x*16384+y,add=(p,q)=>{const i=segs.length;segs.push([p,q]);for(const k of[K(p[0],p[1]),K(q[0],q[1])]){let l=adj.get(k);if(!l)adj.set(k,l=[]);l.push(i)}};
    for(let y=-1;y<h;y++)for(let x=-1;x<w;x++){const cd=M2(x,y)*8+M2(x+1,y)*4+M2(x+1,y+1)*2+M2(x,y+1);if(!cd||cd===15)continue;
      const T=[2*x+1,2*y],R=[2*x+2,2*y+1],B=[2*x+1,2*y+2],Lf=[2*x,2*y+1];
      switch(cd){case 1:add(Lf,B);break;case 2:add(B,R);break;case 3:add(Lf,R);break;case 4:add(T,R);break;case 5:add(T,R);add(Lf,B);break;case 6:add(T,B);break;case 7:add(T,Lf);break;
        case 8:add(Lf,T);break;case 9:add(T,B);break;case 10:add(Lf,T);add(B,R);break;case 11:add(T,R);break;case 12:add(Lf,R);break;case 13:add(R,B);break;case 14:add(Lf,B);break}}
    const used=new Uint8Array(segs.length),loops=[];
    for(let s=0;s<segs.length;s++){if(used[s])continue;used[s]=1;const L=[segs[s][0]];let cur=segs[s][1],guard=0;
      while(guard++<400000){L.push(cur);const l=adj.get(K(cur[0],cur[1]))||[];let nx=-1;for(const i of l)if(!used[i]){nx=i;break}if(nx<0)break;used[nx]=1;const sg=segs[nx];cur=(sg[0][0]===cur[0]&&sg[0][1]===cur[1])?sg[1]:sg[0]}
      if(L.length>8)loops.push(L.map(p=>[(p[0]/2+.5)/sc-.5,(p[1]/2+.5)/sc-.5]))}
    const rdp=(pts,eps)=>{if(pts.length<3)return pts;let mx=0,ix=0;const[a1,b1]=[pts[0],pts[pts.length-1]],dx=b1[0]-a1[0],dy=b1[1]-a1[1],ln=Math.hypot(dx,dy)||1;
      for(let i=1;i<pts.length-1;i++){const dd=Math.abs(dy*pts[i][0]-dx*pts[i][1]+b1[0]*a1[1]-b1[1]*a1[0])/ln;if(dd>mx){mx=dd;ix=i}}
      return mx>eps?rdp(pts.slice(0,ix+1),eps).slice(0,-1).concat(rdp(pts.slice(ix),eps)):[a1,b1]};
    const eps=Math.max(1.1,a.h*.0055);
    C=loops.map(L=>{const sm=L.map((q,i)=>{const A=L[(i-1+L.length)%L.length],B2=L[(i+1)%L.length];return[(A[0]+2*q[0]+B2[0])/4,(A[1]+2*q[1]+B2[1])/4]});
        let far=0,fi=0;for(let i=0;i<sm.length;i++){const dd=Math.hypot(sm[i][0]-sm[0][0],sm[i][1]-sm[0][1]);if(dd>far){far=dd;fi=i}}
        const p=rdp(sm.slice(0,fi+1),eps).slice(0,-1).concat(rdp(sm.slice(fi).concat([sm[0]]),eps).slice(0,-1));return p.length>2?contourOf(fitBz(p,Math.PI*.27)):null})
      .filter(o=>o&&Math.abs(o.ar)>(a.w*a.h)*.00004)}
  const F=finishGeo(C,a);C=F.C;
  const nPts=C.reduce((s,o)=>s+o.pts.length,0);
  const pal=(()=>{const cnt={},dd=a.c.getContext('2d').getImageData(0,0,a.w,a.h).data;for(let i=0;i<dd.length;i+=4*7){if(dd[i+3]<200)continue;const k=(dd[i]>>4)+'|'+(dd[i+1]>>4)+'|'+(dd[i+2]>>4);cnt[k]=(cnt[k]||0)+1}
    const out=[];Object.entries(cnt).sort((x,y)=>y[1]-x[1]).forEach(([k])=>{const[r,g2,b]=k.split('|').map(v=>v*16+8);if(out.every(o=>Math.abs(o[0]-r)+Math.abs(o[1]-g2)+Math.abs(o[2]-b)>90))out.push([r,g2,b])});
    return out.slice(0,4).map(([r,g2,b])=>'#'+[r,g2,b].map(v=>Math.min(255,v).toString(16).padStart(2,'0')).join(''))})();
  geoC={k:gk,v:{C,circ:F.circ,nPts,shapes:C.filter(o=>!o.hole).length,paths:C.length,parts:a.segs.length,pal,vec}};return geoC.v}
function autoSpots(G,a){if(!G||!G.C.length)return LSD.spots;const out=[];[[0,.33],[.33,.66],[.66,1]].forEach(([l,r])=>{let best=null,bs=-1;
  G.C.forEach(o=>{const p=o.pts,n=p.length;p.forEach((q,i)=>{if(q[0]<a.w*l||q[0]>a.w*r)return;const A=p[(i-1+n)%n],Cq=p[(i+1)%n],v1=Math.atan2(q[1]-A[1],q[0]-A[0]),v2=Math.atan2(Cq[1]-q[1],Cq[0]-q[0]);let t=Math.abs(v2-v1);if(t>Math.PI)t=2*Math.PI-t;if(t>bs){bs=t;best=q}})});
  out.push(best?[best[0]/a.w,best[1]/a.h]:[(l+r)/2,.5])});return out}
const lsSpots=(G,a)=>S.ls.cam==='auto'?autoSpots(G,a):S.ls.spots;

/* ---------- drawing helpers ---------- */
function lsBox(W,H,a,sz){const s=(sz||S.ls.size)/100,w=Math.min(W*s,H*.52*a.w/a.h),h=w*a.h/a.w;return{w,h,x:W/2-w/2,y:H*.47-h/2,k:w/a.w}}
const mp=(B,q)=>[B.x+q[0]*B.k,B.y+q[1]*B.k];
function lsBg(g,W,H,dark){const c1=bgOf(),c2=S.ls.bg2;
  if(S.ls.bgType==='linear'){const a=S.ls.angle*Math.PI/180,r=Math.hypot(W,H)/2,gr=g.createLinearGradient(W/2-Math.cos(a)*r,H/2-Math.sin(a)*r,W/2+Math.cos(a)*r,H/2+Math.sin(a)*r);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr}
  else if(S.ls.bgType==='radial'){const gr=g.createRadialGradient(W/2,H*.47,0,W/2,H*.47,Math.hypot(W,H)*.6);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr}else g.fillStyle=c1;
  g.fillRect(0,0,W,H)}
function lsPost(g,W,H){if(S.ls.grain>0&&S.paperFx){g.save();g.globalCompositeOperation='overlay';g.globalAlpha=S.ls.grain/40*.6;g.fillStyle=pat(g,grain()[1],W,0,0);g.fillRect(0,0,W,H);g.restore()}
  if(S.ls.vig>0){const gr=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.hypot(W,H)*.6);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,`rgba(0,0,0,${S.ls.vig/100*.75})`);g.fillStyle=gr;g.fillRect(0,0,W,H)}}
const lsDark=()=>lum(S.ls.bgType==='solid'?bgOf():bgOf())<.45;
const lsInk=()=>(S.lgColOn&&S.lgCol)||S.lgInk||(lsDark()?'#f2efe9':'#161616');
let lsTintC={k:'',c:null};
function lsArt(){const a=logoArt(lsInk());if(!a||S.ls.fill!=='accent')return a;const k=lgArtC.k+S.ls.accent;if(lsTintC.k!==k){const c=document.createElement('canvas');c.width=a.w;c.height=a.h;const g=c.getContext('2d');g.drawImage(a.c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=S.ls.accent;g.fillRect(0,0,a.w,a.h);lsTintC={k,c}}return Object.assign({},a,{c:lsTintC.c})}
function pathC(g,o,B){g.beginPath();if(o.bz&&o.bz.length){const X=v=>B.x+v*B.k,Y=v=>B.y+v*B.k;g.moveTo(X(o.bz[0][0]),Y(o.bz[0][1]));o.bz.forEach(s=>g.bezierCurveTo(X(s[2]),Y(s[3]),X(s[4]),Y(s[5]),X(s[6]),Y(s[7])))}else o.pts.forEach((q,i)=>{const[x,y]=mp(B,q);i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath()}
function strokeC(g,G,B,p,col,lw,order){const tot=G.C.reduce((s,o)=>s+o.len,0)*B.k;let left=p*tot;g.save();g.strokeStyle=col;g.lineWidth=lw;g.lineJoin='round';
  (order||G.C).forEach(o=>{const L=o.len*B.k;if(left<=0)return;const vis=Math.min(L,left);left-=L;pathC(g,o,B);if(vis<L)g.setLineDash([vis,L+1]);else g.setLineDash([]);g.stroke()});g.restore()}
function anchorsC(g,G,B,al,sz,col,lim){if(al<=0)return;g.save();g.globalAlpha*=al;g.fillStyle='#fff';g.strokeStyle=col;g.lineWidth=Math.max(1,sz*.25);let n=0;
  for(const o of G.C){for(const q of o.pts){if(lim&&n++>lim)break;const[x,y]=mp(B,q);g.fillRect(x-sz/2,y-sz/2,sz,sz);g.strokeRect(x-sz/2,y-sz/2,sz,sz)}}g.restore()}
function handlesC(g,G,B,al,sz,col){if(al<=0)return;g.save();g.globalAlpha*=al*.85;g.strokeStyle=col;g.fillStyle=col;g.lineWidth=Math.max(1,sz*.16);let n=0;
  for(const o of G.C){if(!o.bz)continue;for(const s of o.bz){if(s[8]||n>1400)continue;[[0,2],[6,4]].forEach(([p,c])=>{const x=B.x+s[p]*B.k,y=B.y+s[p+1]*B.k,u=B.x+s[c]*B.k,v=B.y+s[c+1]*B.k;if(Math.hypot(u-x,v-y)<sz*.6)return;n++;
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();g.beginPath();g.arc(u,v,sz*.3,0,7);g.fill()})}}g.restore()}
function guidesC(g,G,B,al,col,W,H){if(al<=0||!G.C.length)return;g.save();g.globalAlpha*=al*.55;g.strokeStyle=col;g.lineWidth=1;g.setLineDash([W*.006,W*.006]);g.beginPath();
  const ys=[0,B.h*.5,B.h].map(v=>B.y+v),xs=new Set();G.C.filter(o=>!o.hole).forEach(o=>{xs.add(Math.round(B.x+o.bb[0]*B.k));xs.add(Math.round(B.x+o.bb[2]*B.k))});
  ys.forEach(y=>{g.moveTo(0,y);g.lineTo(W,y)});[...xs].slice(0,14).forEach(x=>{g.moveTo(x,0);g.lineTo(x,H)});g.stroke();g.restore()}
function circlesC(g,G,B,al,col){if(al<=0)return;g.save();g.globalAlpha*=al*.5;g.strokeStyle=col;g.lineWidth=1;G.circ.forEach(([x,y,r])=>{const[u,v]=mp(B,[x,y]);g.beginPath();g.arc(u,v,r*B.k,0,7);g.stroke();g.fillStyle=col;g.fillRect(u-1.5,v-1.5,3,3)});g.restore()}
function sigC(g,W,H,B,al,col){if(!S.lgTag||al<=0)return;g.save();g.globalAlpha*=al;tx(g,String(S.lgTag).toUpperCase(),W/2,B.y+B.h+H*.055,Math.max(7,W*S.ls.sig/1000),col,'center',500,`"Inter",${UI}`,W*.007);g.restore()}
const cl=clamp01,EZ={fast:x=>1-Math.pow(1-x,5),smooth:x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,dramatic:x=>x<.5?Math.pow(2,20*x-10)/2:(2-Math.pow(2,-20*x+10))/2};
const ez=x=>EZ[S.ls.feel](cl(x)),back=x=>{x=cl(x);const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
const uT=(f,n)=>{const u=f/Math.max(1,n-1);return S.ls.feel==='fast'?Math.min(1,u/.8):u};
function camAt(u,sp,W,H,B,a,win){const ks=[[win[0],1,null]];const st=(win[1]-win[0])/3;sp.forEach((s,i)=>ks.push([win[0]+st*(i+.55),2.5,s]));ks.push([win[1]+.06,1,null]);
  let z=1,fx=W/2,fy=H*.47;for(let i=0;i<ks.length-1;i++){const[t0,z0,s0]=ks[i],[t1,z1,s1]=ks[i+1];if(u>=t0&&u<=t1){const e=EZ.smooth((u-t0)/(t1-t0)),P0=s0?[B.x+s0[0]*B.w,B.y+s0[1]*B.h]:[W/2,H*.47],P1=s1?[B.x+s1[0]*B.w,B.y+s1[1]*B.h]:[W/2,H*.47];
    z=z0+(z1-z0)*e;fx=P0[0]+(P1[0]-P0[0])*e;fy=P0[1]+(P1[1]-P0[1])*e}}return[z,fx,fy]}
function applyCam(g,W,H,c){const[z,fx,fy]=c;g.translate(W/2,H*.47);g.scale(z,z);g.translate(-fx,-fy)}
function partDraw(g,a,B,i,dx,dy,rot,al){const[s0,s1]=a.segs[i],cx0=B.x+(s0+s1)/2*B.k,cy=B.y+B.h/2;g.save();g.globalAlpha*=al==null?1:al;g.translate(cx0+dx,cy+dy);g.rotate(rot||0);g.drawImage(a.c,s0,0,s1-s0,a.h,-(s1-s0)/2*B.k,-B.h/2,(s1-s0)*B.k,B.h);g.restore()}
const ordIdx=n=>{const o=[...Array(n).keys()];return S.ls.dir==='rtl'?o.reverse():o};
function revealFill(g,a,B,p,W,H,soft){if(p<=0)return;g.save();const rtl=S.ls.dir==='rtl',x=rtl?B.x+B.w*(1-p):B.x+B.w*p,e=B.w*(soft||.15);
  const[c,cg]=tmp(6,W,H);cg.drawImage(a.c,B.x,B.y,B.w,B.h);cg.globalCompositeOperation='destination-in';const gr=rtl?cg.createLinearGradient(x+e,0,x-e,0):cg.createLinearGradient(x-e,0,x+e,0);
  gr.addColorStop(0,'#000');gr.addColorStop(1,'rgba(0,0,0,0)');cg.fillStyle=gr;cg.fillRect(0,0,W,H);g.drawImage(c,0,0);g.restore()}

/* ---------- the 13 library motions ---------- */
const LMD={},LPV={lmBlueprint:.62,lmCorrect:.56,lmDraw:.32,lmKern:.3,lmCounters:.32,lmParticles:.36,lmAssemble:.3,lmSlices:.32,lmMask:.42,lmGlitch:.46,lmExtrude:.5,lmNeon:.46,lmShine:.56};
function lmTPL(id,hits,draw,bg){BGD[id]=bg||'#f4f3f0';SUG[id]={lib:'',sfx:'tap'};
  TPL[id]={fps:30,pv:LPV[id]||.6,exact:1,logo:1,ls:1,cat:LGEO.includes(id)?'geo':'cre',
    build(){const n=Math.round(S.ls.dur*30),b=Bld(),hs={};hits.forEach(([u,k])=>{hs[Math.round(u*(S.ls.feel==='fast'?.8:1)*(n-1))]=k});for(let f=0;f<n;f++)b.push({ph:'lm',t:f,n,sx:hs[f]||null},[]);return b.T},
    draw(g,W,H,f){lsBg(g,W,H);const a=lsArt();if(!a){lsPost(g,W,H);return}const G=lsGeo(logoArt(lsInk())),B=lsBox(W,H,a),u=uT(f.t,f.n),ink=lsInk(),acc=S.ls.accent;
      draw(g,W,H,{a,G,B,u,ink,acc,f});lsPost(g,W,H)}}}
lmTPL('lmBlueprint',[[.04,'whoosh'],[.55,'tap'],[.76,'chime']],(g,W,H,o)=>{const{a,G,B,u,acc,ink}=o,lw=Math.max(1,W*.0016);
  g.save();if(u<.66)applyCam(g,W,H,camAt(u,lsSpots(G,a),W,H,B,a,[.08,.56]));
  const gA=cl(u/.1)*(1-cl((u-.68)/.1));if(S.ls.gGuides)guidesC(g,G,B,gA,acc,W,H);if(S.ls.gCircles)circlesC(g,G,B,cl((u-.18)/.15)*(1-cl((u-.68)/.1)),acc);
  if(u<.82)strokeC(g,G,B,ez((u-.03)/.34),acc,lw);revealFill(g,a,B,ez((u-.55)/.2),W,H);
  if(S.ls.gHandles)handlesC(g,G,B,cl((u-.2)/.12)*(1-cl((u-.66)/.1)),W*.006,acc);if(S.ls.gAnchors)anchorsC(g,G,B,cl((u-.12)/.12)*(1-cl((u-.66)/.1)),W*.0065,acc,600);g.restore();
  sigC(g,W,H,B,cl((u-.78)/.1),ink)});
lmTPL('lmCorrect',[[.36,'tap'],[.6,'tap'],[.78,'chime']],(g,W,H,o)=>{const{a,G,B,u,acc,ink}=o,n=a.segs.length,r=rng(23),ord=ordIdx(n);
  g.save();if(u<.6)applyCam(g,W,H,camAt(u,lsSpots(G,a),W,H,B,a,[.06,.5]));
  if(S.ls.gGuides)guidesC(g,G,B,cl(u/.1)*(1-cl((u-.66)/.1)),acc,W,H);g.save();g.globalAlpha=.55*(1-cl((u-.62)/.1));strokeC(g,G,B,1,acc,Math.max(1,W*.0012));g.restore();
  const off=[...Array(n)].map(()=>[(r()-.5)*B.w*.1,(r()-.5)*B.h*.35,(r()-.5)*.22]);
  ord.forEach((i,k)=>{const p=back((u-.34-k*.24/n)/.18),[dx,dy,ro]=off[i];partDraw(g,a,B,i,dx*(1-p),dy*(1-p),ro*(1-p),.35+.65*cl((u-.3)/.3))});
  if(S.ls.gAnchors)anchorsC(g,G,B,cl((u-.08)/.1)*(1-cl((u-.62)/.1)),W*.006,acc,500);g.restore();sigC(g,W,H,B,cl((u-.78)/.1),ink)});
lmTPL('lmDraw',[[.02,'whoosh'],[.48,'tap'],[.76,'chime']],(g,W,H,o)=>{const{a,G,B,u,acc,ink}=o,ord=S.ls.dir==='rtl'?[...G.C].reverse():G.C;
  strokeC(g,G,B,ez(u/.46),ink,Math.max(1,W*.0019),ord);g.save();const p=ez((u-.44)/.3),yy=B.y+B.h*(1-p);g.beginPath();
  for(let x=0;x<=W;x+=W/40)g.lineTo(x,yy+Math.sin(x/W*12+u*20)*B.h*.04*(1-p));g.lineTo(W,H);g.lineTo(0,H);g.closePath();g.clip();g.drawImage(a.c,B.x,B.y,B.w,B.h);g.restore();
  if(S.ls.gAnchors)anchorsC(g,G,B,cl(u/.1)*(1-cl((u-.5)/.12)),W*.0055,acc,500);sigC(g,W,H,B,cl((u-.78)/.1),ink)});
lmTPL('lmKern',[[.62,'tap'],[.78,'chime']],(g,W,H,o)=>{const{a,G,B,u,acc,ink}=o,n=a.segs.length,p=ez((u-.06)/.56),sp=1+1.35*(1-p);
  if(S.ls.gGuides)guidesC(g,G,B,cl(u/.1)*(1-cl((u-.68)/.1)),acc,W,H);const xs=[];
  for(let i=0;i<n;i++){const[s0,s1]=a.segs[i],cx0=(s0+s1)/2*B.k,dx=(cx0-B.w/2)*(sp-1);partDraw(g,a,B,i,dx,0,0,cl(u/.12));xs.push([B.x+s0*B.k+dx,B.x+s1*B.k+dx])}
  const ga=cl((u-.04)/.1)*(1-cl((u-.66)/.08));if(ga>0&&n>1){g.save();g.globalAlpha=ga;g.strokeStyle=acc;g.fillStyle=acc;g.lineWidth=1;const y=B.y+B.h+H*.025;
    for(let i=0;i<n-1;i++){const x0=xs[i][1],x1=xs[i+1][0];if(x1-x0<2)continue;g.beginPath();g.moveTo(x0,y-6);g.lineTo(x0,y+6);g.moveTo(x1,y-6);g.lineTo(x1,y+6);g.moveTo(x0,y);g.lineTo(x1,y);g.stroke();
      tx(g,String(Math.round((x1-x0)/B.k)),(x0+x1)/2,y-H*.012,Math.max(6,W*.011),acc,'center',600)}g.restore()}
  sigC(g,W,H,B,cl((u-.78)/.1),ink)});
lmTPL('lmCounters',[[.05,'tap'],[.3,'whoosh'],[.76,'chime']],(g,W,H,o)=>{const{a,G,B,u,acc,ink}=o,holes=G.C.filter(c=>c.hole),pts=(holes.length?holes:[{cx:a.w/2,cy:a.h/2,bb:[0,0,a.w,a.h]}]);
  const gr=ez((u-.28)/.4);if(gr>0){g.save();g.beginPath();pts.forEach(h=>{const[x,y]=mp(B,[h.cx,h.cy]);g.moveTo(x,y);g.arc(x,y,gr*B.w*.75,0,7)});g.clip();g.drawImage(a.c,B.x,B.y,B.w,B.h);g.restore()}
  const ha=1-cl((u-.6)/.12);if(ha>0&&holes.length){g.save();holes.forEach((h,i)=>{const p=back((u-.04-i*.02)/.14);if(p<=0)return;const[x,y]=mp(B,[h.cx,h.cy]);g.save();g.translate(x,y);g.scale(p,p);g.translate(-x,-y);g.globalAlpha=ha;g.fillStyle=acc;pathC(g,h,B);g.fill();g.restore()});g.restore()}
  if(S.ls.gGuides)guidesC(g,G,B,cl(u/.1)*(1-cl((u-.66)/.1)),acc,W,H);sigC(g,W,H,B,cl((u-.78)/.1),ink)});
lmTPL('lmParticles',[[.02,'whoosh'],[.5,'tap'],[.76,'chime']],(g,W,H,o)=>{const{a,G,B,u,acc,ink}=o,r=rng(77),T=[];
  G.C.forEach(c=>{const step=Math.max(1,Math.floor(c.pts.length/Math.max(8,Math.round(420*c.len/G.C.reduce((s,q)=>s+q.len,1)))));for(let i=0;i<c.pts.length;i+=step)T.push(c.pts[i])});
  const fa=ez((u-.44)/.2);g.save();g.globalAlpha=fa;g.drawImage(a.c,B.x,B.y,B.w,B.h);g.restore();
  const da=1-cl((u-.56)/.16);if(da>0){g.save();g.fillStyle=acc;T.forEach((q,i)=>{const sx=r()*W,sy=r()*H,d=r()*.2,p=ez((u-d)/.42),[x,y]=mp(B,q),R=W*.003*(1+(1-p)*1.6);g.globalAlpha=da*(.35+.65*p);g.beginPath();g.arc(sx+(x-sx)*p,sy+(y-sy)*p,R,0,7);g.fill()});g.restore()}
  sigC(g,W,H,B,cl((u-.78)/.1),ink)},'#101014');
lmTPL('lmAssemble',[[.12,'whoosh'],[.55,'slap'],[.76,'chime']],(g,W,H,o)=>{const{a,B,u,ink,G}=o,n=a.segs.length,r=rng(5),ord=ordIdx(n),dirs=[[0,-1],[1,0],[0,1],[-1,0]];
  ord.forEach((i,k)=>{const d=dirs[(i*3+1)%4],p=back((u-.06-k*.3/Math.max(1,n))/.26),ro=(r()-.5)*1.2;partDraw(g,a,B,i,d[0]*W*.7*(1-p),d[1]*H*.6*(1-p),ro*(1-p),cl(p*3))});sigC(g,W,H,B,cl((u-.78)/.1),ink)});
lmTPL('lmSlices',[[.08,'whoosh'],[.52,'tap'],[.76,'chime']],(g,W,H,o)=>{const{a,B,u,acc,ink}=o,K=9,sh=a.h/K;
  for(let k=0;k<K;k++){const p=ez((u-.05-k*.025)/.36),side=(k%2?1:-1)*(S.ls.dir==='rtl'?-1:1),dx=side*W*(1-p);g.drawImage(a.c,0,k*sh,a.w,sh,B.x+dx,B.y+k*sh*B.k,B.w,sh*B.k+.5);
    if(p<1&&p>0){g.save();g.globalAlpha=.6*(1-p);g.fillStyle=acc;g.fillRect(B.x+dx-W*.02*side,B.y+k*sh*B.k,W*.01,sh*B.k*.8);g.restore()}}sigC(g,W,H,B,cl((u-.78)/.1),ink)});
lmTPL('lmMask',[[.1,'whoosh'],[.42,'tap'],[.76,'chime']],(g,W,H,o)=>{const{a,B,u,acc,ink}=o,rtl=S.ls.dir==='rtl',p=EZ.smooth(cl((u-.08)/.5)),pw=W*.55,x=-pw*1.2+(W+pw*2.4)*p,lx=rtl?W-x:x;
  g.save();g.beginPath();if(rtl)g.rect(lx,0,W,H);else g.rect(0,0,lx,H);g.clip();g.drawImage(a.c,B.x,B.y,B.w,B.h);g.restore();
  g.save();g.fillStyle=acc;g.beginPath();const sk=W*.12;if(rtl){g.moveTo(lx,0);g.lineTo(lx+pw,0);g.lineTo(lx+pw-sk,H);g.lineTo(lx-sk,H)}else{g.moveTo(lx-pw,0);g.lineTo(lx,0);g.lineTo(lx+sk,H);g.lineTo(lx-pw+sk,H)}g.closePath();g.fill();g.restore();
  sigC(g,W,H,B,cl((u-.78)/.1),ink)});
lmTPL('lmGlitch',[[.04,'glitch'],[.2,'glitch'],[.46,'tap'],[.76,'chime']],(g,W,H,o)=>{const{a,B,u,ink,acc}=o,gl=u<.48?(1-u/.48):0,fr=o.f.t,r=rng(fr*13+1);
  if(gl>0&&r()<.85){const K=10;for(let k=0;k<K;k++){const sh=a.h/K,j=(r()-.5)*W*.12*gl*(r()<.5?1:0);
      [['#ff2d55',-1],['#00e5ff',1]].forEach(([c,s])=>{g.save();g.globalAlpha=.55*gl;g.globalCompositeOperation=lsDark()?'lighter':'multiply';const[tc,tg]=tmp(7,B.w,sh*B.k+1);tg.drawImage(a.c,0,k*sh,a.w,sh,0,0,B.w,sh*B.k+1);tg.globalCompositeOperation='source-in';tg.fillStyle=c;tg.fillRect(0,0,B.w,sh*B.k+1);g.drawImage(tc,B.x+j+s*W*.012*gl,B.y+k*sh*B.k);g.restore()});
      g.drawImage(a.c,0,k*sh,a.w,sh,B.x+j,B.y+k*sh*B.k,B.w,sh*B.k+.5)}
    if(r()<.3){g.fillStyle=acc;g.globalAlpha=.5;g.fillRect(0,r()*H,W,H*.01);g.globalAlpha=1}}else if(u>=.48||gl<=0)g.drawImage(a.c,B.x,B.y,B.w,B.h);
  sigC(g,W,H,B,cl((u-.78)/.1),ink)},'#0e0e10');
lmTPL('lmExtrude',[[.1,'whoosh'],[.6,'slap'],[.76,'chime']],(g,W,H,o)=>{const{a,B,u,acc,ink}=o,p=ez((u-.08)/.52),D=W*.07*(1-p)+W*.0005,N=26;
  const[tc,tg]=tmp(8,B.w,B.h);tg.drawImage(a.c,0,0,B.w,B.h);tg.globalCompositeOperation='source-in';tg.fillStyle=acc;tg.fillRect(0,0,B.w,B.h);
  for(let k=N;k>0;k--){g.save();g.globalAlpha=.25+.75*(1-k/N);g.drawImage(tc,B.x+D*k/N,B.y+D*k/N);g.restore()}g.drawImage(a.c,B.x,B.y,B.w,B.h);sigC(g,W,H,B,cl((u-.78)/.1),ink)});
lmTPL('lmNeon',[[.08,'glitch'],[.3,'glitch'],[.48,'tap'],[.76,'chime']],(g,W,H,o)=>{const{a,G,B,u,acc}=o,fr=o.f.t,r=rng(fr*7+3),on=u<.46?(r()<.25+u*1.5?1:.15):1,steady=cl((u-.46)/.1);
  g.save();g.globalAlpha=.12+.18*steady;g.drawImage(a.c,B.x,B.y,B.w,B.h);g.restore();
  g.save();g.globalAlpha=on*cl(u/.05);g.shadowColor=acc;[W*.03,W*.012,0].forEach((bl,i)=>{g.shadowBlur=bl;strokeC(g,G,B,1,i===2?'#fff':acc,Math.max(1.2,W*(i===2?.0016:.0035)))});g.restore();sigC(g,W,H,B,cl((u-.78)/.1),acc)},'#0c0b12');
lmTPL('lmShine',[[.02,'whoosh'],[.46,'chime']],(g,W,H,o)=>{const{a,B,u,ink}=o,e=ez(u/.3),s=1.04-.04*e;g.save();g.globalAlpha=e;g.translate(W/2,H*.47);g.scale(s,s);g.translate(-W/2,-H*.47);g.drawImage(a.c,B.x,B.y,B.w,B.h);
  const p=cl((u-.34)/.26);if(p>0&&p<1){const[c,cg]=tmp(3,B.w,B.h);cg.drawImage(a.c,0,0,B.w,B.h);const x=-B.w*.4+B.w*1.8*p,gr=cg.createLinearGradient(x-B.w*.14,0,x+B.w*.14,B.h*.35);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');
    cg.globalCompositeOperation='source-in';cg.fillStyle=gr;cg.fillRect(0,0,B.w,B.h);g.globalCompositeOperation=lsDark()?'lighter':'source-over';g.globalAlpha=lsDark()?.9:.6;g.shadowColor='rgba(255,255,255,.7)';g.shadowBlur=W*.01;g.drawImage(c,B.x,B.y)}
  g.restore();sigC(g,W,H,B,cl((u-.62)/.12),ink)},'#111113');

/* ---------- sections: construction view, before/after, details, Behance ---------- */
function buildView(g,W,H,a,G,B,opt){const col=opt.col||S.ls.pathCol;if(opt.fill){g.save();g.globalAlpha=opt.fill;g.drawImage(a.c,B.x,B.y,B.w,B.h);g.restore()}
  if(opt.lines)guidesC(g,G,B,1,col,W,H);if(opt.circles)circlesC(g,G,B,1,col);strokeC(g,G,B,1,col,opt.lw||Math.max(1,W*.0016));if(opt.handles)handlesC(g,G,B,1,opt.pt||W*.006,col);anchorsC(g,G,B,1,opt.pt||W*.006,col,900)}
function baView(g,W,H,pos,lab){const a=lsArt(),dark=lsDark(),ink=lsInk(),mute=dark?'rgba(255,255,255,.55)':'rgba(0,0,0,.45)';lsBg(g,W,H);if(!a)return;const G=lsGeo(logoArt(lsInk()));
  const comp=S.ls.baComp,bk=S.ls.baSize/100,before=(g2,B)=>{const Bb={...B,w:B.w*bk,h:B.h*bk,k:B.k*bk,x:B.x+B.w*(1-bk)/2+S.ls.baX/100*B.w,y:B.y+B.h*(1-bk)/2+S.ls.baY/100*B.h};
      if(S.ls.baMode==='old'&&oldLogo){const r=Math.min(Bb.w/oldLogo.width,Bb.h*1.4/oldLogo.height),w=oldLogo.width*r,h=oldLogo.height*r;g2.drawImage(oldLogo,Bb.x+Bb.w/2-w/2,Bb.y+Bb.h/2-h/2,w,h)}
      else{g2.fillStyle=dark?'rgba(148,116,189,.08)':'rgba(148,116,189,.07)';g2.fillRect(0,0,W,H);buildView(g2,W,H,a,G,Bb,{lines:S.ls.baLines,handles:S.ls.baHandles,circles:false})}},
    after=(g2,B)=>g2.drawImage(a.c,B.x,B.y,B.w,B.h);
  const lb=S.ls.baMode==='old'?[T_('ba_old'),T_('ba_new')]:[T_('ba_before'),T_('ba_after')],fs=Math.max(6,W*.009);
  if(comp==='side'){const half=(x0)=>({...lsBox(W/2,H,a,S.ls.size*1.6),x:x0+lsBox(W/2,H,a,S.ls.size*1.6).x});const Bl=half(0),Br=half(W/2);g.save();g.beginPath();g.rect(0,0,W/2,H);g.clip();before(g,Bl);g.restore();after(g,Br);
    g.fillStyle=mute;g.fillRect(W/2,H*.08,1,H*.84);tx(g,lb[0],W*.04,H*.06,fs,mute);tx(g,lb[1],W*.54,H*.06,fs,mute);return}
  const B=lsBox(W,H,a);
  if(comp==='half'){const y=H*pos;g.save();g.beginPath();g.rect(0,0,W,y);g.clip();before(g,B);g.restore();g.save();g.beginPath();g.rect(0,y,W,H-y);g.clip();lsBg(g,W,H);after(g,B);g.restore();
    g.fillStyle=S.ls.pathCol;g.fillRect(0,y-1,W,2);tx(g,lb[0],W*.04,H*.05,fs,mute);tx(g,lb[1],W*.04,H*.95,fs,mute);return}
  const x=W*pos;g.save();g.beginPath();g.rect(0,0,x,H);g.clip();before(g,B);g.restore();g.save();g.beginPath();g.rect(x,0,W-x,H);g.clip();lsBg(g,W,H);after(g,B);g.restore();
  g.fillStyle=S.ls.pathCol;g.fillRect(x-1,0,2,H);g.beginPath();g.arc(x,H*.5,W*.014,0,7);g.fill();g.fillStyle='#fff';tx(g,'‹ ›',x,H*.5,W*.012,'#fff','center',700);
  tx(g,lb[0],W*.04,H*.05,fs,mute);tx(g,lb[1],W*.96,H*.05,fs,mute,'right');if(lab)tx(g,lab,W*.04,H*.95,fs,mute)}
function detView(g,W,H,t){const a=lsArt(),dark=lsDark(),ink=lsInk(),mute=dark?'rgba(255,255,255,.6)':'rgba(0,0,0,.5)';lsBg(g,W,H);if(!a)return;const G=lsGeo(logoArt(lsInk())),col=S.ls.pathCol;
  const B=lsBox(W,H*.62,a,S.ls.size*1.1);B.y+=H*.06;const opt={fill:S.ls.dtFill?.12:0,lines:S.ls.dtLines,handles:S.ls.dtHandles,col,lw:S.ls.dtW*W/1000,pt:S.ls.dtPt*W/1000};
  tx(g,S.ls.dtTitle||T_('dt_def'),W*.05,H*.07,Math.max(8,W*.018),dark?'#f2efe9':'#161616','left',600);tx(g,WMt().toUpperCase()+' — '+(T_('dt_cap')),W*.05,H*.105,Math.max(6,W*.009),mute);
  buildView(g,W,H,a,G,B,opt);const sp=lsSpots(G,a),cw=(W*.9-2*W*.025)/3,chh=Math.min(H*.26,cw*.62),y0=H*.68;
  sp.forEach((s,i)=>{const show=t==null?1:cl((t-.15-i*.2)/.15);if(show<=0)return;const px=B.x+s[0]*B.w,py=B.y+s[1]*B.h,x=W*.05+i*(cw+W*.025);g.save();g.globalAlpha=show;
    g.strokeStyle=col;g.lineWidth=Math.max(1,W*.0012);const r0=cw/S.ls.dtZoom/2;g.strokeRect(px-r0,py-r0*chh/cw,r0*2,r0*2*chh/cw);g.fillStyle=col;g.fillRect(px-r0,py-r0*chh/cw-W*.016,W*.022,W*.016);tx(g,'0'+(i+1),px-r0+W*.011,py-r0*chh/cw-W*.008,W*.009,'#fff','center',700);
    g.fillStyle=dark?'#1c1b22':'#fff';g.fillRect(x,y0,cw,chh);g.save();g.beginPath();g.rect(x,y0,cw,chh);g.clip();const z=S.ls.dtZoom;g.translate(x+cw/2,y0+chh/2);g.scale(z,z);g.translate(-px,-py);
    buildView(g,W,H,a,G,B,{...opt,lw:opt.lw/z*1.4,pt:opt.pt/z*1.6,lines:false});g.restore();g.strokeStyle=dark?'rgba(255,255,255,.15)':'rgba(0,0,0,.12)';g.strokeRect(x,y0,cw,chh);tx(g,'0'+(i+1),x+W*.012,y0+chh+H*.025,W*.009,mute,'left',600);g.restore()})}
const BEH={paper:['#efebe3','#1a1814','#7a7368'],white:['#ffffff','#141414','#8a8a8a'],dark:['#141414','#f2efe9','#8a8680']};
function behBoard(g,W,H,id){const[bg,fg,mu]=BEH[S.ls.beStyle]||BEH.paper,a=logoArt(lum(bg)>.5?'#161616':'#f2efe9'),name=S.ls.beName||WMt()+' — '+T_('bb_vi'),fs=Math.max(6,W*.0095),yr=new Date().getFullYear();
  g.fillStyle=bg;g.fillRect(0,0,W,H);if(S.ls.beStyle==='paper'&&S.paperFx){const pt=fx('paper');if(pt){g.save();g.globalCompositeOperation='multiply';g.globalAlpha=.16;drawCoverImg(g,pt,0,0,W,H);g.restore()}}
  const head=(n)=>{tx(g,name.toUpperCase(),W*.05,H*.07,fs,mu);tx(g,n,W*.95,H*.07,fs,mu,'right');g.fillStyle=mu;g.globalAlpha=.4;g.fillRect(W*.05,H*.095,W*.9,1);g.globalAlpha=1;tx(g,(S.ls.beBy||'')+'  ·  '+yr,W*.05,H*.94,fs,mu)};
  const lab={cover:'01',idea:'02',build:'03',details:'04',ba:'05',colors:'06',final:'07'}[id]||'';
  if(!a){head(lab);return}const G=lsGeo(logoArt(lsInk()));
  if(id==='cover'){head(lab+' / '+T_('bb_cover'));const B=lsBox(W,H,a,60);g.drawImage(a.c,B.x,B.y,B.w,B.h);tx(g,name,W*.95,H*.2,Math.max(8,W*.02),fg,'right',500);tx(g,T_('bb_vi').toUpperCase()+'  ·  '+yr,W*.05,H*.86,fs,mu)}
  else if(id==='idea'){head(lab+' / '+T_('bb_idea'));tx(g,T_('bb_idea'),W*.05,H*.22,Math.max(10,W*.034),fg,'left',600);const words=String(S.ls.beIdea||T_('ph_beIdea')).split(/\s+/);let line='',y=H*.32;g.font=`400 ${Math.max(7,W*.013)}px "Inter",${UI}`;
    words.forEach(w2=>{const tst=line?line+' '+w2:w2;if(g.measureText(tst).width>W*.4&&line){tx(g,line,W*.05,y,Math.max(7,W*.013),fg,'left',400);y+=W*.022;line=w2}else line=tst});if(line)tx(g,line,W*.05,y,Math.max(7,W*.013),fg,'left',400);
    g.fillStyle=S.ls.accent;g.fillRect(W*.55,H*.16,W*.4,H*.7);const a2=logoArt(lum(S.ls.accent)>.5?'#161616':'#f2efe9');if(a2){const w=W*.3,h=w*a2.h/a2.w;g.drawImage(a2.c,W*.75-w/2,H*.51-h/2,w,h)}}
  else if(id==='build'){head(lab+' / '+T_('bb_build'));const B=lsBox(W,H,a,70);buildView(g,W,H,a,G,B,{lines:true,handles:true,circles:true,fill:.06,col:S.ls.pathCol})}
  else if(id==='details'){detView(g,W,H,null)}
  else if(id==='ba'){baView(g,W,H,S.ls.baPos/100,lab+' / '+T_('bb_ba'))}
  else if(id==='colors'){head(lab+' / '+T_('bb_colors'));const pal=[];[...(G.pal||[]),S.ls.accent,bg,fg].forEach(c=>{const h=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16));const v=h(c);if(pal.every(p=>{const q=h(p);return Math.abs(q[0]-v[0])+Math.abs(q[1]-v[1])+Math.abs(q[2]-v[2])>60}))pal.push(c)});pal.splice(5),n=pal.length,w=W*.9/n;
    pal.forEach((c,i)=>{g.fillStyle=c;g.fillRect(W*.05+i*w,H*.2,w-W*.01,H*.52);g.strokeStyle=mu;g.globalAlpha=.3;g.strokeRect(W*.05+i*w,H*.2,w-W*.01,H*.52);g.globalAlpha=1;tx(g,c.toUpperCase(),W*.05+i*w,H*.77,fs*1.2,fg,'left',600)})}
  else if(id==='final'){g.fillStyle=S.ls.accent;g.fillRect(0,0,W,H);const a2=logoArt(lum(S.ls.accent)>.5?'#161616':'#f2efe9');if(a2){const B=lsBox(W,H,a2,58);g.drawImage(a2.c,B.x,B.y,B.w,B.h)}tx(g,'07 / '+T_('bb_final'),W*.95,H*.07,fs,lum(S.ls.accent)>.5?'#161616':'#f2efe9','right')}}
const behList=()=>S.ls.beBoards.filter(b=>b[1]).map(b=>b[0]);
BGD.lsBA='#f4f3f0';BGD.lsDet='#f4f3f0';BGD.lsBeh='#f4f3f0';
TPL.lsBA={fps:30,pv:.5,exact:1,logo:1,ls:1,sec:1,build(){const b=Bld();for(let f=0;f<120;f++)b.push({ph:'ba',t:f,sx:f===0?'whoosh':f===74?'tap':null},[]);return b.T},
  draw(g,W,H,f){const u=f.t/119,P=S.ls.baPos/100,pos=u<.6?EZ.smooth(cl(u/.6)):P+(1-P)*(1-EZ.smooth(cl((u-.6)/.3)));baView(g,W,H,pos);lsPost(g,W,H)}};
TPL.lsDet={fps:30,pv:.9,exact:1,logo:1,ls:1,sec:1,build(){const b=Bld();for(let f=0;f<120;f++)b.push({ph:'dt',t:f,sx:[18,42,66].includes(f)?'tap':null},[]);return b.T},draw(g,W,H,f){detView(g,W,H,f.t/119);lsPost(g,W,H)}};
TPL.lsBeh={fps:30,pv:0,exact:1,logo:1,ls:1,sec:1,build(){const b=Bld(),L=behList(),per=75;if(!L.length){b.push({ph:'be',id:'cover',t:0},[]);return b.T}L.forEach((id,i)=>{for(let f=0;f<per;f++)b.push({ph:'be',id,i,t:f,sx:f===0?'whoosh':null},[])});return b.T},
  draw(g,W,H,f){if(!playing&&!busy){behBoard(g,W,H,behList()[S.ls.beCur]||f.id);return}behBoard(g,W,H,f.id);if(f.t<10&&f.i>0){g.save();g.globalAlpha=1-f.t/10;behBoard(g,W,H,behList()[f.i-1]);g.restore()}}};
function crc32(b){let c,t=crc32.t;if(!t){t=crc32.t=new Uint32Array(256);for(let n=0;n<256;n++){c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c}}c=~0;for(let i=0;i<b.length;i++)c=t[(c^b[i])&255]^(c>>>8);return(~c)>>>0}
function zipStore(files){const enc=new TextEncoder(),parts=[],cen=[];let off=0;
  files.forEach(f=>{const nm=enc.encode(f.name),d=f.data,crc=crc32(d),h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint32(14,crc,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nm.length,true);
    parts.push(h.buffer,nm,d);const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint32(16,crc,true);c.setUint32(20,d.length,true);c.setUint32(24,d.length,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);cen.push(c.buffer,nm);off+=30+nm.length+d.length});
  const cs=cen.reduce((s,x)=>s+(x.byteLength||x.length),0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
  return new Blob([...parts,...cen,e.buffer],{type:'application/zip'})}
async function behZip(){if(busy)return;busy=true;msg(T_('m_zip'));try{const files=[],L=behList();for(let i=0;i<L.length;i++){const c=document.createElement('canvas');c.width=2800;c.height=1800;behBoard(c.getContext('2d'),2800,1800,L[i]);
    const bl=await new Promise(r=>c.toBlob(r,'image/png'));files.push({name:String(i+1).padStart(2,'0')+'-'+L[i]+'.png',data:new Uint8Array(await bl.arrayBuffer())});$('pg').style.width=(100*(i+1)/L.length)+'%'}
  await deliver(zipStore(files),(S.ls.beName||WMt()).replace(/[^\w؀-ۿ-]+/g,'-')+'-behance.zip')}catch(e){console.warn(e);msg(T_('m_gifFail'))}busy=false}
