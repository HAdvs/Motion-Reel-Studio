/* ======================================================================
   Two templates rebuilt frame by frame from the reference reels.
   mosaic    — a 3-column grid of cut photo tiles; each new scene is laid
               tile by tile on the exact reference frames (278 f @30).
   brandbook — a brand guide around the logo: construction, grounds,
               versions, colours, type, pattern and applications.
   ====================================================================== */
const MKC={};
/* white mask of the mark: the uploaded logo, or a generic drawn mark */
function markMask(kind){const key=kind+'|'+(logoImg?(logoImg.__id||logoName||'l'):'d');if(MKC[key])return MKC[key];
  const S0=600,c=document.createElement('canvas');c.width=S0;c.height=S0;const g=c.getContext('2d');
  if(logoImg){const k=Math.min(S0*.96/logoImg.width,S0*.96/logoImg.height),w=logoImg.width*k,h=logoImg.height*k;g.drawImage(logoImg,(S0-w)/2,(S0-h)/2,w,h);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,S0,S0)}
  else if(kind.slice(0,5)==='mono:'){const ch=kind.slice(5)||'A';g.fillStyle='#fff';g.font='800 430px "IBM Plex Sans","Inter",system-ui,sans-serif';g.textAlign='center';g.textBaseline='alphabetic';const m=g.measureText(ch),as=m.actualBoundingBoxAscent||300,ds=m.actualBoundingBoxDescent||0;g.fillText(ch,S0/2,S0/2+(as-ds)/2)}
  else if(kind==='sun'){g.fillStyle='#fff';g.translate(S0/2,S0/2);const n=18;
    for(let i=0;i<n;i++){g.save();g.rotate(i/n*Math.PI*2+(i%2?.06:0));const L=i%2?.47:.5,r0=.17,steps=24;g.beginPath();
      const pt=(t,side)=>{const r=(r0+(L-r0)*t)*S0,wv=Math.sin(t*Math.PI*2.2)*S0*.022*t,w=S0*.034*(1-t*.92);return[wv+side*w,-r]};
      for(let s=0;s<=steps;s++){const[x,y]=pt(s/steps,1);s?g.lineTo(x,y):g.moveTo(x,y)}for(let s=steps;s>=0;s--){const[x,y]=pt(s/steps,-1);g.lineTo(x,y)}g.closePath();g.fill();g.restore()}
    g.lineWidth=S0*.03;g.strokeStyle='#fff';g.beginPath();g.arc(0,0,S0*.13,0,7);g.stroke()}
  else{g.fillStyle='#fff';g.translate(S0/2,S0/2);const R=S0*.36,t=S0*.085;g.beginPath();g.roundRect(-R,-R,2*R,2*R,R*.42);g.roundRect(-R+t,-R+t,2*R-2*t,2*R-2*t,R*.42-t*.8);g.fill('evenodd');
    g.save();g.rotate(-Math.PI/4);rr(g,-R*.62,-t*.62,R*1.24,t*1.24,t*.62);g.fill();g.restore();g.beginPath();g.arc(-R*.38,R*.38,t*.62,0,7);g.arc(R*.38,-R*.38,t*.62,0,7);g.fill()}
  let x0=S0,y0=S0,x1=0,y1=0;const d=g.getImageData(0,0,S0,S0).data;for(let y=0;y<S0;y+=2)for(let x=0;x<S0;x+=2)if(d[(y*S0+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  const o={c,bb:[x0/S0,y0/S0,(x1+1)/S0,(y1+1)/S0],ar:Math.max(.05,(x1-x0+1)/Math.max(1,y1-y0+1))};MKC[key]=o;return o}
/* draw the mark tinted, its visible box fitted to width w (or height h) centred on cx,cy */
function drawMark(g,M,cx,cy,w,col,al,comp,slot,hMax){const bw=M.bb[2]-M.bb[0],bh=M.bb[3]-M.bb[1];let k=w/(bw*600);if(hMax&&bh*600*k>hMax)k=hMax/(bh*600);
  const dw=600*k,ox=cx-(M.bb[0]+bw/2)*dw,oy=cy-(M.bb[1]+bh/2)*dw;const[c,cg]=tmp(slot||12,Math.ceil(dw)+2,Math.ceil(dw)+2);cg.clearRect(0,0,c.width,c.height);cg.drawImage(M.c,0,0,dw,dw);cg.globalCompositeOperation='source-in';cg.fillStyle=col;cg.fillRect(0,0,c.width,c.height);cg.globalCompositeOperation='source-over';
  g.save();g.globalAlpha*=al==null?1:al;if(comp)g.globalCompositeOperation=comp;g.drawImage(c,ox,oy);g.restore();return{x:cx-bw*dw/2,y:cy-bh*dw/2,w:bw*dw,h:bh*dw}}
function fitText(g,s,w,wt,fam,hMax){g.save();g.font=`${wt} 100px ${fam}`;const m=g.measureText(s).width;g.restore();let px=100*w/Math.max(1,m);if(hMax)px=Math.min(px,hMax);return px}
const OSW='"Oswald","Inter",'+UI,PLX='"IBM Plex Sans","Inter",'+UI;

/* ---------------- mosaic ---------------- */
const MZ={N:278,cut:228,T:[
  {to:1,rows:3,p:[[0,0,4],[1,0,8],[2,0,12],[0,1,16],[1,1,20],[2,1,24],[0,2,28],[1,2,30],[2,2,34]]},
  {to:2,rows:4,p:[[0,0,44],[1,0,47],[2,0,50],[2,1,53],[1,1,55],[0,1,58],[0,2,61],[1,2,64],[2,2,67],[2,3,70],[1,3,73],[0,3,76]]},
  {to:3,rows:3,p:[[0,0,93],[1,0,97],[2,0,101],[0,1,104],[1,1,106],[2,1,110],[0,2,114],[1,2,118],[2,2,122]]},
  {to:4,rows:4,p:[[2,3,132],[1,3,137],[0,3,144],[0,2,150],[1,2,156],[2,2,158],[2,1,161],[1,1,164],[0,1,168],[0,0,173],[1,0,177],[2,0,181]]},
  {to:5,rows:3,p:[[0,0,192],[1,0,195],[2,0,197],[0,1,201],[1,1,203],[2,1,206],[0,2,209],[1,2,211],[2,2,214]]}]};
const MZS=[ // per scene: logo layout and ink, positions are fractions of the 720×1280 reference
  {lay:'stack',ink:'#1b1a17',al:.95,ic:[.5,.353,.48],wm:[.5,.615,.74],tg:[.5,.728]},
  {lay:'stack',ink:'#5b2610',al:.88,comp:'multiply',ic:[.5,.335,.48],wm:[.5,.615,.74],tg:[.5,.742]},
  {lay:'none'},
  {lay:'split',ink:'#1f201b',al:.94},
  {lay:'stack',ink:'#dcc6a6',al:.92,ic:[.5,.367,.38],wm:[.5,.62,.56],tg:[.5,.685]},
  {lay:'icon',ink:'#1c1a16',al:.82,comp:'multiply',ic:[.5,.5,.4]},
  {lay:'stack',ink:'#d6c29e',al:.9,ic:[.5,.48,.3],wm:[.5,.612,.4]}];
const mzName=()=>WMt().replace(/\s+/g,'').toUpperCase();
function mzScene(g,W,H,k){coverZ(g,mi(k),0,0,W,H,1,0,0);const L=MZS[k];if(L.lay==='none')return;const M=markMask('sun'),WF=`"Inter",${UI}`;
  if(L.lay==='stack'||L.lay==='icon'){drawMark(g,M,L.ic[0]*W,L.ic[1]*H,L.ic[2]*W,L.ink,L.al,L.comp,12,L.ic[2]*W*1.1)}
  if(L.lay==='stack'&&S.mzName!==false){const s=mzName(),px=fitText(g,s,L.wm[2]*W,800,WF,H*.165);g.save();g.globalAlpha=L.al;if(L.comp)g.globalCompositeOperation=L.comp;tx(g,s,L.wm[0]*W,L.wm[1]*H,px,L.ink,'center',800,WF,-px*.03);
    if(L.tg&&S.mzTag)tx(g,S.mzTag,L.tg[0]*W,L.tg[1]*H,W*.03,L.ink,'center',500);g.restore()}
  if(L.lay==='split'){const s=mzName(),a=s.slice(0,Math.ceil(s.length/2)),b=s.slice(Math.ceil(s.length/2)),px=fitText(g,a.length>=b.length?a:b,W*.44,800,WF,H*.18);
    g.save();g.globalAlpha=L.al;tx(g,a,W*.07,H*.43,px,L.ink,'left',800,WF,-px*.03);tx(g,b,W*.07,H*.585,px,L.ink,'left',800,WF,-px*.03);g.restore();drawMark(g,M,W*.74,H*.5,W*.4,L.ink,L.al,null,12)}}
const MZC={};
function mzLayer(k,W,H){const m=media[mi(k)],live=m&&(m.kind==='vid'||m.mb),key=[k,W,H,m&&m.el&&(m.el.__mz||(m.el.__mz=Math.random())),logoImg&&logoImg.__id,S.mzTag,S.mzName,S.t1,S.t2,fontsV,S.lgShow,S.lgSize,S.lgX,S.lgY,S.lgPos,S.lgAH,S.lgAV,S.lgRot,S.lgOp,S.lgColOn,S.lgCol].join('|');
  if(live){const[c,cg]=tmp(13+k,W,H);mzScene(cg,W,H,k);return c}
  let o=MZC[k];if(!o||o.k!==key){o=MZC[k]={k:key,c:document.createElement('canvas')};o.c.width=W;o.c.height=H;mzScene(o.c.getContext('2d'),W,H,k)}return o.c}
function mzTiles(g,W,H,c,rows,list,ti){const cw=W/3,rh=H/rows;list.forEach(([cx,ry])=>{const r=rng(ti*97+cx*13+ry*7+5),dx=(r()-.5)*W*.013,dy=(r()-.5)*W*.013,x=cx*cw+dx,y=ry*rh+dy;
  g.save();g.beginPath();g.rect(x,y,cw,rh);g.clip();g.drawImage(c,dx*.55,dy*.55);g.restore();
  g.save();g.lineWidth=Math.max(1,W*.0017);g.strokeStyle='rgba(255,255,255,.55)';g.strokeRect(x+.5,y+.5,cw-1,rh-1);g.strokeStyle='rgba(0,0,0,.14)';g.beginPath();g.moveTo(x+cw+1,y);g.lineTo(x+cw+1,y+rh+1);g.lineTo(x,y+rh+1);g.stroke();g.restore()})}
TPL.mosaic={fps:30,pv:.42,exact:1,clean:1,
  build(){const b=Bld(),hit={};MZ.T.forEach(t=>t.p.forEach(q=>{hit[q[2]]='tap'}));hit[MZ.cut]='whoosh';hit[232]='tick';
    for(let f=0;f<MZ.N;f++){const sc=f>=MZ.cut?[6]:(()=>{let a=0;MZ.T.forEach((t,j)=>{if(f>=t.p[t.p.length-1][2])a=t.to});const nx=MZ.T.find(t=>t.to===a+1);return nx&&f>=nx.p[0][2]?[a,a+1]:[a]})();b.push({ph:'mz',t:f,sx:hit[f]||null},sc.map(mi))}return b.T},
  draw(g,W,H,fr){const f=fr.t;g.fillStyle=bgc('#e7e5e0');g.fillRect(0,0,W,H);
    if(f>=MZ.cut){g.drawImage(mzLayer(6,W,H),0,0)}
    else{let base=-1;MZ.T.forEach((t,j)=>{if(f>=t.p[t.p.length-1][2])base=j});
      const all3=[...Array(9)].map((_,i)=>[i%3,Math.floor(i/3)]),all4=[...Array(12)].map((_,i)=>[i%3,Math.floor(i/3)]);
      if(base<0)mzTiles(g,W,H,mzLayer(0,W,H),4,all4,9);else{const t=MZ.T[base];mzTiles(g,W,H,mzLayer(t.to,W,H),t.rows,t.rows===3?all3:all4,base)}
      const nx=MZ.T[base+1];if(nx&&f>=nx.p[0][2])mzTiles(g,W,H,mzLayer(nx.to,W,H),nx.rows,nx.p.filter(q=>f>=q[2]),base+1)}
    const bw=W*.0085;g.fillStyle=bgc('rgba(231,229,224,.92)');g.fillRect(0,0,W,bw);g.fillRect(0,H-bw,W,bw);g.fillRect(0,0,bw,H);g.fillRect(W-bw,0,bw,H);
    tx(g,(S.mzTop||'').toUpperCase(),W/2,H*.0953,W*.018,'#fff','center',500,undefined,W*.0008);
    tx(g,mzName(),W/2,H*.924,W*.042,'#fff','center',600,OSW,W*.001);
    if(f>=MZ.cut){const T=(S.mzEnd||('DESIGN '+yr())).toUpperCase(),px=Math.min(W*.08,fitText(g,T,W*.37,600,OSW)),cy=H*.855,bx0=W*.3,bx1=W*.7,bh=H*.0375,t=f-MZ.cut;
      const bwid=t<2?(bx1-bx0)*(.55+.45*t/2):(bx1-bx0),x0=W/2-bwid/2,x1=W/2+bwid/2,ba=t<7?1:Math.max(0,1-(t-7)/4),ka=t<12?1:Math.max(0,1-(t-12)/3);
      g.save();g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=Math.max(1,W*.0022);g.globalAlpha=ka;const L=W*.012;
      [[x0,cy-bh/2,1,1],[x1,cy-bh/2,-1,1],[x0,cy+bh/2,1,-1],[x1,cy+bh/2,-1,-1]].forEach(([x,y,sx,sy])=>{g.beginPath();g.moveTo(x+sx*L,y);g.lineTo(x,y);g.lineTo(x,y+sy*L*.6);g.stroke()});g.restore();
      if(t>=3){const hh=t===3?bh*.08:bh;g.save();g.globalAlpha=ba*.62;g.fillStyle='rgba(200,198,194,1)';g.fillRect(x0,cy-hh/2,bwid,hh);g.restore()}
      if(t>=5){const rv=c01((t-5)/2.6);g.save();g.beginPath();g.rect(0,cy-bh,rv>=1?W:x0+bwid*rv,bh*2);g.clip();tx(g,T,W/2,cy,px,'#fff','center',600,OSW,W*.001);g.restore()}}}};
MAT.mosaic=1;BGD.mosaic='#e7e5e0';SUG.mosaic={lib:'mosaic',sfx:'tap'};

/* ---------------- brandbook ---------------- */
/* A brand guide that turns its pages: construction, one mark on four grounds, versions, colours, type, pattern,
   app icon, cards, bags, sign-off. One margin, one header, one set of colours; the logo is on every page. */
const bbName=()=>WMt();
const bbK=(k,d)=>/^#[0-9a-f]{6}$/i.test(S[k]||'')?S[k]:d;const bbPg=()=>ub()||bbK('bbBgC','#fbfbfd');
const bbFF=()=>`"${S.ufHead||S.bbType||'IBM Plex Sans'}",${UI}`;
const mixC=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const LIN=(f,a,b)=>c01((f-a)/(b-a));
function rr(g,x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)}
/* glass rendering of the mark: frosted white body, accent inner tone, soft edges */
function glassMark(g,M,cx,cy,w,acc,al,sx,blur){const bw=M.bb[2]-M.bb[0],k=w/(bw*600),dw=600*k,[c,cg]=tmp(20,dw+40,dw+40);cg.clearRect(0,0,c.width,c.height);
  const put=(col,dx,dy,bl,a)=>{const[c2,g2]=tmp(21,dw+40,dw+40);g2.clearRect(0,0,c2.width,c2.height);g2.drawImage(M.c,20,20,dw,dw);g2.globalCompositeOperation='source-in';g2.fillStyle=col;g2.fillRect(0,0,c2.width,c2.height);cg.save();cg.globalAlpha=a;if(bl)cg.filter=`blur(${bl}px)`;cg.drawImage(c2,dx,dy);cg.restore()};
  put('#ffffff',0,0,0,1);put('#eef0ff',dw*.012,dw*.02,dw*.012,.85);cg.globalCompositeOperation='source-atop';put('#ffffff',-dw*.01,-dw*.016,dw*.01,.9);cg.globalCompositeOperation='source-over';
  const ox=cx-(M.bb[0]+bw/2)*dw-20,oy=cy-((M.bb[1]+M.bb[3])/2)*dw-20;g.save();g.globalAlpha*=al;if(blur)g.filter=`blur(${blur}px)`;g.translate(cx,cy);g.scale(sx==null?1:sx,1);g.translate(-cx,-cy);
  g.shadowColor='rgba(40,50,120,.25)';g.shadowBlur=dw*.04;g.shadowOffsetY=dw*.02;g.drawImage(c,ox,oy);g.restore()}
/* the logo, trimmed: in its own colours, as a one-colour mask, as an outline, and its symbol alone when it is a long lockup */
const BBA=new Map();
function bbArtOf(src){const N=1000,k=Math.min(N/src.width,N/src.height),c=document.createElement('canvas');c.width=Math.max(2,Math.round(src.width*k));c.height=Math.max(2,Math.round(src.height*k));const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';CanvasRenderingContext2D.prototype.drawImage.call(g,src,0,0,c.width,c.height);
  const im=g.getImageData(0,0,c.width,c.height),d=im.data;let x0=c.width,y0=c.height,x1=0,y1=0;const cnt={};let n=0,light=0,L=0;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const p=(y*c.width+x)*4;if(d[p+3]<24)continue;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(d[p+3]<200||(x+y)%2)continue;n++;const l=(d[p]*.299+d[p+1]*.587+d[p+2]*.114)/255;L+=l;if(l>.86)light++;const q=(d[p]>>4)+','+(d[p+1]>>4)+','+(d[p+2]>>4);const e=cnt[q]||(cnt[q]=[0,0,0,0]);e[0]++;e[1]+=d[p];e[2]+=d[p+1];e[3]+=d[p+2]}
  if(x1<=x0)return null;const pad=3,w=x1-x0+1+2*pad,h=y1-y0+1+2*pad,mk=()=>{const o=document.createElement('canvas');o.width=w;o.height=h;return[o,o.getContext('2d')]};
  const[o,og]=mk();og.drawImage(c,pad-x0,pad-y0);const[m,mg]=mk();
  /* white details inside a coloured logo stay open when it becomes one colour */
  const knock=n&&light/n>.015&&light/n<.6;if(knock){for(let p=0;p<d.length;p+=4){const l=(d[p]*.299+d[p+1]*.587+d[p+2]*.114)/255;d[p+3]*=1-c01((l-.74)/.16)}g.putImageData(im,0,0)}
  /* and a second colour becomes a lighter tone of the one colour, so the parts still read apart */
  const Lm=e=>(e[1]/e[0]*.299+e[2]/e[0]*.587+e[3]/e[0]*.114)/255,big=Object.values(cnt).filter(e=>e[0]>n*.05).map(Lm).filter(l=>l<.8),lo=big.length?Math.min(...big):1;
  if(big.length&&Math.max(...big)-lo>.16){for(let p=0;p<d.length;p+=4){if(d[p+3]){const l=(d[p]*.299+d[p+1]*.587+d[p+2]*.114)/255;d[p+3]*=1-.6*c01((l-lo-.12)/.42)}}g.putImageData(im,0,0)}
  mg.drawImage(c,pad-x0,pad-y0);mg.globalCompositeOperation='source-in';mg.fillStyle='#fff';mg.fillRect(0,0,w,h);
  const[u,ug]=mk(),r=Math.max(1.6,Math.max(w,h)*.0028);for(let i=0;i<16;i++)ug.drawImage(m,Math.cos(i*Math.PI/8)*r,Math.sin(i*Math.PI/8)*r);ug.globalCompositeOperation='destination-out';ug.drawImage(m,0,0);
  const cols=Object.values(cnt).map(e=>({n:e[0]/Math.max(1,n),c:[e[1]/e[0],e[2]/e[0],e[3]/e[0]]})).sort((a,b)=>b.n-a.n);return{o,m,u,w,h,a:w/h,L:n?L/n:0,cols}}
function bbArt(){const id=logoImg?'i'+(logoImg.__id||logoName)+logoImg.width+'x'+logoImg.height:'t'+WMt()+fontsV+bbFF();let A=BBA.get(id);if(A)return A;let src=logoImg;
  if(!src){src=document.createElement('canvas');src.width=1400;src.height=360;const g=src.getContext('2d'),t=TXOFF;TXOFF=false;try{tx(g,WMt(),700,180,fitText(g,WMt(),1300,700,bbFF(),220),'#141414','center',700,bbFF())}finally{TXOFF=t}}
  A=bbArtOf(src);if(!A){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#141414';g.arc(32,32,30,0,7);g.fill();A=bbArtOf(c)}
  A.s=A;if(A.a>2.5&&logoImg){const k=lgIconCrop(A.o);if(k){const b=bbArtOf(k);if(b&&b.a>.45&&b.a<2)A.s=b}}
  /* the colours of the brand, read from the logo */
  const sat=c=>{const a=Math.max(...c),b=Math.min(...c);return a?(a-b)/a:0},hex=c=>'#'+c.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join(''),hue=c=>{const[r,g,b]=c,a=Math.max(r,g,b),m=a-Math.min(r,g,b)||1;return((a===r?(g-b)/m:a===g?2+(b-r)/m:4+(r-g)/m)*60+360)%360};
  const vv=e=>Math.pow(e.n,.7)*(.15+sat(e.c)*Math.max(...e.c)/255);const C=A.cols.filter(e=>e.n>.004&&sat(e.c)>.24&&Math.max(...e.c)>46).sort((a,b)=>vv(b)-vv(a));if(C.length&&C.reduce((t,e)=>t+e.n,0)>.06){const p=C[0].c,q=C.find(e=>{const d=Math.abs(hue(e.c)-hue(p));return e.n>.01&&Math.min(d,360-d)>24}),P=hex(p);A.pal=[P,mixC(P,'#0d0d10',.86),mixC(P,'#fbfaf7',.92),q?hex(q.c):mixC(P,lum(P)>.5?'#1a1a1e':'#ffffff',.48)]}
  BBA.set(id,A);if(BBA.size>6)BBA.delete(BBA.keys().next().value);return A}
const bbDef=['#2547D0','#191919','#FFF1D8','#FF7138'];
const bbCols=A=>S.bbAuto!==false&&A.pal?A.pal:bbDef.map((d,i)=>bbK('bbC'+(i+1),d));
/* what stays readable on a ground */
const bbInkOn=(bg,C)=>lum(bg)>.56?(lum(C[1])<.4?C[1]:'#141414'):'#ffffff';
/* draws the logo or its symbol inside a box; col null keeps its own colours */
function bbMark(g,A,cx,cy,w,h,col,al,hero){const k=Math.min(w/A.w,h/A.h)*(hero?Math.max(.3,Math.min(1.6,(+S.lgSize||100)/100)):1),dw=A.w*k,dh=A.h*k;let im=A.o;if(col){const key='c'+col;im=A[key];if(!im){im=A[key]=document.createElement('canvas');im.width=A.w;im.height=A.h;const q=im.getContext('2d');q.drawImage(A.m,0,0);q.globalCompositeOperation='source-in';q.fillStyle=col;q.fillRect(0,0,A.w,A.h);const ks=Object.keys(A).filter(x=>x[0]==='c'&&x[1]==='#');if(ks.length>14)delete A[ks[0]]}}
  /* small marks are drawn from a small copy: a page of pattern stays light on phones */
  if(dw<A.w*.3*(g.canvas.width>1200?.6:1)){let q=im.__sm;if(!q){q=im.__sm=document.createElement('canvas');q.width=Math.ceil(A.w*.32);q.height=Math.ceil(A.h*.32);const z=q.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(im,0,0,q.width,q.height)}im=q}
  g.save();g.globalAlpha*=al==null?1:al;g.imageSmoothingQuality='high';g.drawImage(im,cx-dw/2,cy-dh/2,dw,dh);g.restore();const b={x:cx-dw/2,y:cy-dh/2,w:dw,h:dh};if(hero&&g.canvas===cv)LGHIT=b;return b}
/* the logo in its own colours when they can be read on this ground, otherwise in one colour */
const bbOwn=(A,bg,C)=>lgColOn()?S.lgCol:Math.abs(A.L-lum(bg))>.3||A.pal&&Math.abs(A.L-lum(bg))>.2?null:bbInkOn(bg,C);
const BBW={ar:{c:'بناء الشعار',l:'الشعار',v:'نسخ الشعار',p:'الألوان',t:'الخطوط',n:'النمط',a:'أيقونة التطبيق',b:'بطاقات العمل',g:'التغليف',g0:'دليل الهوية',vs:['الأساسي','المعكوس','المميّز','الداكن'],cs:['الأساسي','الداكن','الفاتح','المميّز'],w:['عادي','متوسط','عريض']},
  en:{c:'Construction',l:'Logo',v:'Logo versions',p:'Colour',t:'Typography',n:'Pattern',a:'App icon',b:'Business cards',g:'Packaging',g0:'Brand guidelines',vs:['Primary','Reversed','Accent','Dark'],cs:['Primary','Dark','Light','Accent'],w:['Regular','Medium','Bold']}};
const bbT=()=>BBW[S.lang==='ar'?'ar':'en'],bbAr=()=>S.lang==='ar';
function bbTx(g,s,x,y,px,c,al,wt){tx(g,s,x,y,px,c,al,wt||500,bbFF())}
/* the same header and foot on every page */
function bbHead(g,V,no,ti,c,al){const{W,H,U,m}=V,ar=bbAr(),px=U*.03,a=al==null?1:al;if(a<=0)return;g.save();g.globalAlpha*=a;const y=V.top;bbTx(g,ti,ar?W-m:m,y,px,c,ar?'right':'left',600);bbTx(g,String(no).padStart(2,'0'),ar?m:W-m,y,px,c,ar?'left':'right',500);
  if(!TXOFF){g.globalAlpha*=.28;g.fillStyle=c;g.fillRect(m,y+U*.036,W-2*m,Math.max(1,U*.0014))}g.restore();
  g.save();g.globalAlpha*=a*.62;const n=bbName();bbTx(g,bbT().g0,ar?W-m:m,V.bot,U*.024,c,ar?'right':'left',500);bbTx(g,n,ar?m:W-m,V.bot,U*.024,c,ar?'left':'right',500);g.restore()}
const bbHero=V=>[V.W/2,V.H/2,Math.min(V.W*.62,V.U*.72),Math.min(V.H*.26,V.U*.5)];
const BBP=[
 /* 1 · construction */
 {n:58,sx:[[10,'whoosh']],draw(g,V,t){t+=16;/* the first frame already shows the drawing */const{W,H,U,A,C}=V,bg=bbPg(),ink=bbInkOn(bg,C),[cx,cy,mw,mh]=bbHero(V),lc=lum(bg)>.5?C[0]:'#ffffff';g.fillStyle=bg;g.fillRect(0,0,W,H);bbHead(g,V,1,bbT().c,ink,LIN(t,0,10));
   const k=Math.min(mw/A.w,mh/A.h)*Math.max(.3,Math.min(1.6,(+S.lgSize||100)/100)),w=A.w*k,h=A.h*k,x=cx-w/2,y=cy-h/2,e=E3(LIN(t,0,24)),out=1-E3(LIN(t,50,64)),X=Math.min(w,h)*.24;
   if(out>0){g.save();g.beginPath();g.rect(0,V.top+U*.06,W,V.bot-V.top-U*.1);g.clip();g.lineWidth=Math.max(1,U*.0013);g.strokeStyle=lc;
     g.globalAlpha=.13*out*e;const s=X/2;g.beginPath();for(let i=-Math.ceil(W/2/s);i<=Math.ceil(W/2/s);i++){g.moveTo(cx+i*s,0);g.lineTo(cx+i*s,H)}for(let i=-Math.ceil(H/2/s);i<=Math.ceil(H/2/s);i++){g.moveTo(0,cy+i*s);g.lineTo(W,cy+i*s)}g.stroke();
     g.globalAlpha=.6*out;g.beginPath();[x,x+w].forEach(v=>{g.moveTo(v,cy-H*e*.6);g.lineTo(v,cy+H*e*.6)});[y,y+h].forEach(v=>{g.moveTo(cx-W*e*.6,v);g.lineTo(cx+W*e*.6,v)});g.stroke();
     g.globalAlpha=.32*out;g.beginPath();g.moveTo(cx-W*e*.6,cy);g.lineTo(cx+W*e*.6,cy);g.moveTo(cx,cy-H*e*.6);g.lineTo(cx,cy+H*e*.6);g.stroke();
     const c2=E3(LIN(t,8,34));g.globalAlpha=.5*out;[[cx,cy,Math.hypot(w,h)/2],[x+h/2,cy,h/2],[x+w-h/2,cy,h/2]].forEach(([a,b,r],i)=>{g.beginPath();g.arc(a,b,r,-Math.PI/2,-Math.PI/2+Math.PI*2*c2);g.stroke()});
     /* clear space */
     const q=E3(LIN(t,16,36));if(q>0){g.globalAlpha=.75*out*q;g.setLineDash([U*.009,U*.007]);g.strokeRect(x-X*q,y-X*q,w+2*X*q,h+2*X*q);g.setLineDash([]);g.globalAlpha=.16*out*q;g.fillStyle=C[3];[[x-X*q,y-X*q],[x+w+X*q-X,y-X*q],[x-X*q,y+h+X*q-X],[x+w+X*q-X,y+h+X*q-X]].forEach(([a,b])=>g.fillRect(a,b,X,X));g.globalAlpha=out*q;[[x-X/2,y-X/2],[x+w+X/2,y-X/2],[x-X/2,y+h+X/2],[x+w+X/2,y+h+X/2]].forEach(([a,b])=>bbTx(g,'x',a,b,X*.3,lc,'center',600))}g.restore()}
   const oa=LIN(t,6,20)*(1-LIN(t,36,44));if(oa>0){g.save();g.globalAlpha=oa;g.beginPath();g.rect(x,0,w*E3(LIN(t,6,26)),H);g.clip();let im=A['u'+ink];if(!im){im=A['u'+ink]=document.createElement('canvas');im.width=A.w;im.height=A.h;const q=im.getContext('2d');q.drawImage(A.u,0,0);q.globalCompositeOperation='source-in';q.fillStyle=ink;q.fillRect(0,0,A.w,A.h)}g.drawImage(im,x,y,w,h);g.restore()}
   const f=EIO(LIN(t,24,46));if(f>0){g.save();g.beginPath();g.rect(0,y+h-(h+4)*f-2,W,H);g.clip();bbMark(g,A,cx,cy,mw,mh,bbOwn(A,bg,C),1,1);g.restore()}}},
 /* 2 · one mark, four grounds: the logo never moves, the ground changes through it */
 {n:58,cut:1,sx:[[2,'whoosh'],[20,'whoosh'],[38,'whoosh']],draw(g,V,t){const{W,H,A,C}=V,[cx,cy,mw,mh]=bbHero(V),gr=[bbPg(),C[0],C[3],C[1]],one=(i)=>{const bg=gr[i];g.fillStyle=bg;g.fillRect(0,0,W,H);bbHead(g,V,i?2:1,i?bbT().l:bbT().c,bbInkOn(bg,C));bbMark(g,A,cx,cy,mw,mh,i?bbInkOn(bg,C):bbOwn(A,bg,C),1,1)};
   let b=0;[0,18,36].forEach((s,i)=>{if(t>=s)b=i+1});const p=EIO(LIN(t,(b-1)*18,(b-1)*18+15));one(b-1);if(p>0){g.save();g.beginPath();if(b===1)g.rect(0,H*(1-p),W,H*p);else if(b===2)g.rect(0,0,W*p,H);else g.rect(0,0,W,H*p);g.clip();one(b);g.restore()}}},
 /* 3 · versions: the camera pulls back and the last ground turns out to be one of four */
 {n:50,cut:1,sx:[[2,'whoosh']],draw(g,V,t){const{W,H,U,A,C}=V,z=2-EIO(LIN(t,0,20)),pg=bbPg(),T=[[0,0,pg,bbOwn(A,pg,C)],[1,0,C[0],bbInkOn(C[0],C)],[0,1,C[3],bbInkOn(C[3],C)],[1,1,C[1],'#ffffff']],[,,mw,mh]=bbHero(V);
   g.save();g.translate(W,H);g.scale(z,z);g.translate(-W,-H);T.forEach(([x,y,bg,c],i)=>{const X=x*W/2,Y=y*H/2;g.fillStyle=bg;g.fillRect(X-.5,Y-.5,W/2+1,H/2+1);bbMark(g,A,X+W/4,Y+H/4,mw/2,mh/2,i===3?bbInkOn(bg,C):c,1);
     const a=LIN(t,16+i*2,26+i*2);if(a>0){g.save();g.globalAlpha=a;const ar=bbAr(),k=bbInkOn(bg,C);bbTx(g,bbT().vs[i],ar?X+W/2-U*.045:X+U*.045,Y+H/2-U*.05,U*.026,k,ar?'right':'left',600);g.restore()}});g.restore()}},
 /* 4 · colours: the four tiles stretch into bands sized by how much each colour is used */
 {n:56,cut:1,sx:[[2,'whoosh'],[16,'tap']],draw(g,V,t){const{W,H,U,m,A,C}=V,wide=W>H*1.1,P=[C[0],C[1],C[2],C[3]],sh=[.42,.25,.19,.14],from=[[.5,0],[.5,.5],[0,0],[0,.5]],ar=bbAr();g.fillStyle=C[1];g.fillRect(0,0,W,H);let o=0;
   const pg=bbPg();P.forEach((c,i)=>{const e=EIO(LIN(t,i*1.5,18+i*1.5)),F=from[i],a=[F[0]*W,F[1]*H,W/2,H/2],b=wide?[o*W,0,sh[i]*W,H]:[0,o*H,W,sh[i]*H];o+=sh[i];const r=a.map((v,k)=>v+(b[k]-v)*e);g.fillStyle=i===2?mixC(pg.length===7?pg:c,c,e):c;g.fillRect(r[0]-.5,r[1]-.5,r[2]+1,r[3]+1);
     const l=E3(LIN(t,18+i*2,30+i*2));if(l>0){const k=bbInkOn(c,C),px=U*(wide?.026:.028),rgb=[1,3,5].map(q=>parseInt(c.slice(q,q+2),16)).join('  '),hx=c.toUpperCase();g.save();g.beginPath();g.rect(r[0],r[1],r[2],r[3]);g.clip();g.globalAlpha=l;const dy=(1-l)*U*.03;
       if(wide){const x=ar?r[0]+r[2]-U*.04:r[0]+U*.04,al=ar?'right':'left',big=Math.min(U*.066,r[2]*.17);bbTx(g,bbT().cs[i],x,V.top+dy,px,k,al,600);bbTx(g,hx,x,H-m-U*.075+dy,big,k,al,600);bbTx(g,rgb,x,H-m-U*.02+dy,Math.min(px*.85,r[2]*.08),k,al,500);bbTx(g,Math.round(sh[i]*100)+'%',x,V.top+U*.045+dy,px*.85,k,al,500)}
       else{const top=i?r[1]+Math.min(U*.055,r[3]*.28):V.top,x=ar?W-m:m,x2=ar?m:W-m,al=ar?'right':'left',al2=ar?'left':'right',bot=r[1]+r[3]-Math.min(U*.07,r[3]*.3);bbTx(g,bbT().cs[i],x,top+dy,px,k,al,600);bbTx(g,Math.round(sh[i]*100)+'%',x2,top+dy,px,k,al2,500);bbTx(g,hx,x,bot+dy,Math.min(U*.085,r[3]*.32),k,al,600);bbTx(g,rgb,x2,bot+dy,px*.9,k,al2,500)}g.restore()}})}},
 /* 5 · type */
 {n:52,words:1,sx:[[2,'paper'],[20,'tick']],draw(g,V,t){const{W,H,U,m,C}=V,bg=bbPg(),k=bbInkOn(bg,C),wide=W>H*.95,ar=bbAr(),FF=bbFF(),e=i=>E3(LIN(t,8+i*3,24+i*3)),acc=lum(bg)>.5&&lum(C[0])<.75?C[0]:C[3];g.fillStyle=bg;g.fillRect(0,0,W,H);bbHead(g,V,4,bbT().t,k);
   const x0=m,x1=wide?W*.5:W-m,y0=V.top+U*.09,yb=wide?V.bot-U*.09:y0+(V.bot-y0)*.42,A0=Math.min((x1-x0)*.36,(yb-y0)*.72);g.save();g.beginPath();g.rect(0,y0-U*.03,W,yb-y0+U*.06);g.clip();
   tx(g,'Aa',x0-A0*.03,(y0+yb)/2+(1-e(0))*A0,A0,k,'left',600,FF);tx(g,'أب',x1,(y0+yb)/2+(1-e(1))*A0,A0,acc,'right',600,FF);g.restore();
   const X0=wide?W*.56:m,X1=W-m,Y0=wide?y0+U*.04:yb+U*.07,Y1=V.bot-U*.08,fam=S.ufHead||S.bbType||'IBM Plex Sans',ln=(y,a)=>{g.save();g.globalAlpha=.24*a;g.fillStyle=k;g.fillRect(X0,y,(X1-X0)*a,Math.max(1,U*.0014));g.restore()};
   g.save();g.globalAlpha=e(2);bbTx(g,fam,ar?X1:X0,Y0,fitText(g,fam,(X1-X0)*.9,700,FF,U*.066),k,ar?'right':'left',700);g.restore();
   const rows=3,rh=Math.min(U*.13,(Y1-Y0-U*.2)/rows),ry=Y0+U*.085;[400,500,700].forEach((w,i)=>{const a=e(3+i),y=ry+rh*i;ln(y,a);g.save();g.globalAlpha=a;const nm=bbName();bbTx(g,bbT().w[i],ar?X1:X0,y+rh/2,U*.024,k,ar?'right':'left',500);tx(g,nm,ar?X0:X1,y+rh/2,fitText(g,nm,(X1-X0)*.66,w,FF,rh*.44),k,ar?'left':'right',w,FF);g.restore()});ln(ry+rh*rows,e(6));
   g.save();g.globalAlpha=e(6)*.8;const yy=ry+rh*rows+U*.055,s1='ABCDEFGHIJKLMNOPQRSTUVWXYZ',s2='ا ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي',p1=fitText(g,s1,X1-X0,500,FF,U*.05);if(yy<Y1+U*.03)bbTx(g,s1,X0,yy,p1,k,'left',500);if(yy+U*.065<Y1+U*.04)bbTx(g,s2,X1,yy+U*.065,fitText(g,s2,X1-X0,500,FF,U*.045),k,'right',500);if(yy+U*.13<Y1+U*.04)bbTx(g,'0123456789',X0,yy+U*.13,U*.045,k,'left',500);g.restore()}},
 /* 6 · pattern */
 {n:44,sx:[[2,'whoosh']],draw(g,V,t){const{W,H,U,A,C}=V,bg=C[0],k=bbInkOn(bg,C),M=A.s,st=U*(W>H*1.1?.2:.235),s=st*.56;g.fillStyle=bg;g.fillRect(0,0,W,H);const nx=Math.ceil(W/st/2)+2,ny=Math.ceil(H/st/2)+1,soft=mixC(bg,k,.2),q=rng(7);
   for(let r=-ny;r<=ny;r++){const dir=r%2?1:-1,off=((t*st*.012*dir)%st+st)%st+(r%2?st/2:0);for(let c=-nx-1;c<=nx;c++){const hot=q()<.13,x=W/2+c*st+off,y=H/2+r*st,d=Math.hypot(x-W/2,y-H/2)/Math.hypot(W,H)*2,a=E3(LIN(t,d*12,d*12+12)),z=s*(.5+.5*a);if(a>0)bbMark(g,M,x,y,z,z,hot?((c+r)%2?C[3]:k):soft,a)}}}},
 /* 7 · app icon */
 {n:44,sx:[[4,'thump'],[16,'tap']],draw(g,V,t){const{W,H,U,A,C}=V,bg=C[2],k=bbInkOn(bg,C),wide=W>H*1.1,M=A.s,ic=(x,y,s,c,e)=>{if(e<=0)return;g.save();g.globalAlpha=Math.min(1,e*1.6);g.translate(x,y+(1-e)*s*.35);const z=.86+.14*e;g.scale(z,z);rvShadow(g,-s/2,-s/2,s,s,s*.235,s*.16,s*.07,.26);g.fillStyle=c;rr(g,-s/2,-s/2,s,s,s*.235);g.fill();bbMark(g,M,0,0,s*.6,s*.54,bbInkOn(c,C));g.restore()};
   g.fillStyle=bg;g.fillRect(0,0,W,H);bbHead(g,V,6,bbT().a,k);const S0=wide?Math.min(H*.46,W*.3):U*.46,s=S0*.36,e=i=>E3(LIN(t,4+i*4,20+i*4)),fl=1+.02*LIN(t,0,44);
   if(wide){const gx=S0*.34,tw=S0+gx+3*s+s*.7,x=W/2-tw/2;ic(x+S0/2,H/2,S0*fl,C[0],e(0));[C[1],C[3],bbPg()].forEach((c,i)=>ic(x+S0+gx+s/2+i*s*1.35,H/2,s,c,e(i+1)))}
   else{const gy=S0*.3,y=H/2-(S0+gy+s)/2;ic(W/2,y+S0/2,S0*fl,C[0],e(0));[C[1],C[3],bbPg()].forEach((c,i)=>ic(W/2+(i-1)*s*1.4,y+S0+gy+s/2,s,c,e(i+1)))}}},
 /* 8 · cards */
 {n:48,sx:[[4,'paper'],[12,'paper']],draw(g,V,t){const{W,H,U,A,C}=V,bg=mixC(C[2],C[1],.09),k=bbInkOn(bg,C),wide=W>H*1.1;g.fillStyle=bg;g.fillRect(0,0,W,H);bbHead(g,V,7,bbT().b,k);const w=wide?Math.min(W*.4,H*.86):Math.min(W*.74,H*.5),h=w*.6,d=LIN(t,0,48),r=w*.018,
     card=(x,y,ro,c,e,fn)=>{if(e<=0)return;g.save();g.translate(x,y+(1-e)*H*.5);g.rotate(ro+(1-e)*.3);rvShadow(g,-w/2,-h/2,w,h,r,w*.075,w*.04,.3);g.fillStyle=c;rr(g,-w/2,-h/2,w,h,r);g.fill();fn();g.restore()},e0=E3(LIN(t,3,22)),e1=E3(LIN(t,9,28)),ro=-.12;
   const px=wide?w*.52:w*.05,py=wide?0:h*.56,front='#ffffff',ar=bbAr();
   card(W/2+px,H/2+py-d*U*.012,ro+.012*d,front,e0,()=>{const c=bbOwn(A,front,C),x=ar?w*.42:-w*.42,al=ar?'right':'left';const k2=bbInkOn(front,C);bbMark(g,A,ar?w*.42-w*.1:-w*.42+w*.1,-h*.28,w*.2,h*.2,c);bbTx(g,bbName(),x,h*.14,w*.042,k2,al,700);if(S.bbUrl)bbTx(g,S.bbUrl,x,h*.24,w*.026,k2,al,500);g.globalAlpha*=.2;g.fillStyle=k2;[[.3,.32],[.36,.24]].forEach(([yy,ww])=>{if(S.bbUrl&&yy<.32)return;g.fillRect(ar?w*.42-w*ww:-w*.42,h*yy,w*ww,h*.012)});g.globalAlpha/=.2;g.fillStyle=C[3];g.fillRect(ar?-w/2:w/2-w*.03,-h/2,w*.03,h)});
   card(W/2-px,H/2-py+d*U*.012,ro-.012*d,C[0],e1,()=>bbMark(g,A,0,0,w*.46,h*.36,bbInkOn(C[0],C)))}},
 /* 9 · bags */
 {n:46,sx:[[4,'paper']],draw(g,V,t){const{W,H,U,A,C}=V,bg=C[3],k=bbInkOn(bg,C),wide=W>H*1.1;g.fillStyle=bg;g.fillRect(0,0,W,H);bbHead(g,V,8,bbT().g,k);const fy=wide?H*.84:H*(W/H>.72?.8:.72),bw=wide?H*.4:Math.min(U*.44,H*.36),
     bag=(x,w,h,c,e,mk)=>{if(e<=0)return;const y=fy-h+(1-e)*H*.3,sd=w*.2;g.save();g.globalAlpha=Math.min(1,e*1.5);
       rvShadow(g,x-w*.5,fy-U*.03,w+sd,U*.034,U*.014,U*.035,U*.012,.42*e);
       const hd=(ox,a)=>{g.save();g.globalAlpha*=a;g.strokeStyle=c===C[1]?mixC(C[1],'#ffffff',.35):C[1];g.lineWidth=w*.022;g.lineCap='round';g.beginPath();g.moveTo(x-w*.2+ox,y+w*.05);g.bezierCurveTo(x-w*.2+ox,y-w*.34,x+w*.2+ox,y-w*.34,x+w*.2+ox,y+w*.05);g.stroke();g.restore()};hd(sd*.55,.55);
       g.fillStyle=mixC(c,'#000000',.2);g.beginPath();g.moveTo(x+w/2-1,y);g.lineTo(x+w/2+sd,y-w*.03);g.lineTo(x+w/2+sd,fy-w*.05);g.lineTo(x+w/2-1,fy);g.closePath();g.fill();g.fillStyle='rgba(0,0,0,.12)';g.beginPath();g.moveTo(x+w/2+sd*.5,y-w*.015);g.lineTo(x+w/2+sd,y-w*.03);g.lineTo(x+w/2+sd,fy-w*.05);g.lineTo(x+w/2+sd*.5,fy-w*.2);g.closePath();g.fill();
       g.fillStyle=c;g.fillRect(x-w/2,y,w,fy-y);const l=g.createLinearGradient(x-w/2,y,x+w/2,fy);l.addColorStop(0,'rgba(255,255,255,.14)');l.addColorStop(.5,'rgba(255,255,255,0)');l.addColorStop(1,'rgba(0,0,0,.07)');g.fillStyle=l;g.fillRect(x-w/2,y,w,fy-y);hd(0,1);mk(x,(y+fy)/2);g.restore()},e0=E3(LIN(t,3,20)),e1=E3(LIN(t,8,26));
   const x=W/2-(wide?bw*.1:bw*.02),s=.7;bag(x+bw*.5,bw*s,bw*1.3*s,C[1],e0,(a,b)=>bbMark(g,A.s,a,b,bw*s*.4,bw*s*.4,'#ffffff'));if(wide)bag(x-bw*1.02,bw*s,bw*1.3*s,C[0],e0,(a,b)=>bbMark(g,A.s,a,b,bw*s*.4,bw*s*.4,bbInkOn(C[0],C)));
   const f=lum(C[3])>.86?C[0]:C[2];bag(x-(wide?0:bw*.24),bw,bw*1.28,f,e1,(a,b)=>bbMark(g,A,a,b,bw*.66,bw*.42,f===C[0]?bbInkOn(f,C):bbOwn(A,f,C)))}},
 /* 10 · sign-off, then the first page again */
 {n:62,sx:[[2,'whoosh'],[18,'chime'],[50,'whoosh']],draw(g,V,t){const{W,H,U,A,C}=V,bg=C[0],k=bbInkOn(bg,C),[cx,cy,mw,mh]=bbHero(V);g.fillStyle=bg;g.fillRect(0,0,W,H);const e=E3(LIN(t,8,26));g.save();g.beginPath();g.rect(0,0,W,H);g.clip();const b=bbMark(g,A,cx,cy+(1-e)*U*.06,mw,mh,k,e,1);g.restore();
   const l=E3(LIN(t,20,36));g.save();g.globalAlpha=l;const s=S.bbUrl||S.bbBy||bbName();bbTx(g,s,W/2,b.y+b.h+U*.12,U*.032,k,'center',500);g.restore();
   const o=EIO(LIN(t,50,62));if(o>0){g.save();g.beginPath();g.rect(0,H*(1-o),W,H*o+1);g.clip();g.translate(0,H*(1-o));BBP[0].draw(g,V,0);g.restore()}}}];
const bbPages=()=>{let s=0;return BBP.filter(p=>!p.words||S.tplWords).map(p=>{const r={p,s};s+=p.n;return r})};
TPL.brandbook={fps:30,pv:.09,exact:1,clean:1,resp:1,brand:1,
  build(){const b=Bld(),L=bbPages();L.forEach(({p},i)=>{const h=Object.fromEntries(p.sx||[]);for(let t=0;t<p.n;t++)b.push({ph:'bb',i,t,sx:h[t]||null},[])});return b.T},
  draw(g,W,H,f){const U=Math.min(W,H),A=bbArt(),V={W,H,U,m:U*.07,top:Math.max(U*.075,H*.055),bot:H-Math.max(U*.07,H*.05),A,C:bbCols(A)},L=bbPages(),c=L[f.i],pv=L[f.i-1];if(!c)return;
    /* pages turn the same way: the next one rises over the last */
    const e=pv&&!c.p.cut?EIO(LIN(f.t,0,16)):1;if(e<1){g.save();g.translate(0,-H*.16*e);pv.p.draw(g,V,pv.p.n-1);g.restore();g.fillStyle=`rgba(0,0,0,${.22*e})`;g.fillRect(0,0,W,H);g.save();g.beginPath();g.rect(0,H*(1-e),W,H*e+1);g.clip();g.translate(0,H*(1-e));c.p.draw(g,V,f.t);g.restore()}else c.p.draw(g,V,f.t)}};
BGP.brandbook='bbBgC';BGD.brandbook='#fbfbfd';SUG.brandbook={lib:'brandbook',sfx:'whoosh'};
ORDER.push('mosaic','brandbook');
