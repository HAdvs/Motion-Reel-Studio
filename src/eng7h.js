/* ======================================================================
   One template rebuilt frame by frame from the reference reels.
   mosaic    — a 3-column grid of cut photo tiles; each new scene is laid
               tile by tile on the exact reference frames (278 f @30).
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

const mixC=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const LIN=(f,a,b)=>c01((f-a)/(b-a));
function rr(g,x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)}
ORDER.push('mosaic');
