/* ======================================================================
   Two templates rebuilt frame by frame from the reference reels.
   mosaic    — a 3-column grid of cut photo tiles; each new scene is laid
               tile by tile on the exact reference frames (278 f @30).
   brandbook — a brand-identity walkthrough: construction grid, glass
               mark, app icon, phone, browser, type specimen, palette,
               card, sign, tee and a typed credit (450 f @30).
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
const bbc=k=>S['bbC'+k]||['','#2547D0','#191919','#FFF1D8','#FF7138'][k];
const bbName=()=>WMt().replace(/\s+/g,'');const bbLetter=()=>{const t=(bbName().match(/[\p{L}\p{N}]/u)||['A'])[0];return t.toUpperCase()};
const bbK=(k,d)=>/^#[0-9a-f]{6}$/i.test(S[k]||'')?S[k]:d;const bbPg=()=>ub()||bbK('bbBgC','#fbfbfd'),bbIk0=()=>bbK('bbInk','#141414'),bbIk=()=>bgi(bbIk0(),bbK('bbBgC','#fbfbfd')),bbOnC=()=>bbK('bbOn','#ffffff');
const bbFF=()=>`"${S.ufHead||S.bbType||'IBM Plex Sans'}",${UI}`;const bbOn=c=>lum(c)>.55?bbIk0():'#ffffff';
const bbUrl=()=>S.bbUrl||bbName().toLowerCase()+'.com';
const mixC=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const LIN=(f,a,b)=>c01((f-a)/(b-a));
/* glass rendering of the mark: frosted white body, accent inner tone, soft edges */
function glassMark(g,M,cx,cy,w,acc,al,sx,blur){const bw=M.bb[2]-M.bb[0],k=w/(bw*600),dw=600*k,[c,cg]=tmp(20,dw+40,dw+40);cg.clearRect(0,0,c.width,c.height);
  const put=(col,dx,dy,bl,a)=>{const[c2,g2]=tmp(21,dw+40,dw+40);g2.clearRect(0,0,c2.width,c2.height);g2.drawImage(M.c,20,20,dw,dw);g2.globalCompositeOperation='source-in';g2.fillStyle=col;g2.fillRect(0,0,c2.width,c2.height);cg.save();cg.globalAlpha=a;if(bl)cg.filter=`blur(${bl}px)`;cg.drawImage(c2,dx,dy);cg.restore()};
  put('#ffffff',0,0,0,1);put(bbc(3),dw*.012,dw*.02,dw*.012,.85);cg.globalCompositeOperation='source-atop';put('#ffffff',-dw*.01,-dw*.016,dw*.01,.9);cg.globalCompositeOperation='source-over';
  const ox=cx-(M.bb[0]+bw/2)*dw-20,oy=cy-((M.bb[1]+M.bb[3])/2)*dw-20;g.save();g.globalAlpha*=al;if(blur)g.filter=`blur(${blur}px)`;g.translate(cx,cy);g.scale(sx==null?1:sx,1);g.translate(-cx,-cy);
  g.shadowColor='rgba(40,50,120,.25)';g.shadowBlur=dw*.04;g.shadowOffsetY=dw*.02;g.drawImage(c,ox,oy);g.restore()}
function bbGrid(g,W,H,b,al){if(al<=0)return;g.save();g.globalAlpha=al;g.strokeStyle=bbIk();g.globalAlpha=al*.07;g.lineWidth=1;const s=W*.02;g.beginPath();for(let x=0;x<W;x+=s){g.moveTo(x+.5,0);g.lineTo(x+.5,H)}for(let y=0;y<H;y+=s){g.moveTo(0,y+.5);g.lineTo(W,y+.5)}g.stroke();
  g.globalAlpha=al*.14;g.strokeStyle=bbIk();g.lineWidth=Math.max(1,W*.0018);const gp=W*.011;g.beginPath();[b.x,b.x+b.w].forEach(x=>{[x-gp/2,x+gp/2].forEach(xx=>{g.moveTo(xx,0);g.lineTo(xx,H)})});[b.y,b.y+b.h].forEach(y=>{[y-gp/2,y+gp/2].forEach(yy=>{g.moveTo(0,yy);g.lineTo(W,yy)})});g.stroke();
  g.globalAlpha=al*.3;g.fillStyle=bbIk();const q=W*.012;[[b.x,b.y],[b.x+b.w,b.y],[b.x,b.y+b.h],[b.x+b.w,b.y+b.h]].forEach(([x,y])=>g.fillRect(x-q/2,y-q/2,q,q));g.restore()}
function rr(g,x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)}
function bbAppIcon(g,M,cx,cy,s,acc,blur,glow){g.save();if(glow>0){g.save();g.filter=`blur(${s*.22}px)`;g.globalAlpha=glow;g.fillStyle=acc;rr(g,cx-s*.62,cy-s*.62,s*1.24,s*1.24,s*.3);g.fill();g.restore()}
  if(blur)g.filter=`blur(${blur}px)`;g.fillStyle=acc;rr(g,cx-s/2,cy-s/2,s,s,s*.235);g.fill();g.filter='none';drawMark(g,M,cx,cy,s*.58,bbOn(acc),1,null,22,s*.62);g.restore()}
function bbPhone(g,W,H,M,acc,f){const P=W*1.1;g.save();
  g.fillStyle=bbPg();g.fillRect(0,0,W,H);g.strokeStyle='rgba(0,0,0,.04)';g.lineWidth=1;g.beginPath();for(let i=-6;i<12;i++){g.moveTo(W*(i*.12),H);g.lineTo(W*(.5+i*.03),H*.35)}g.stroke();
  const rise=E3(LIN(f,127,137)),dr=LIN(f,137,166),pw=W*1.1,ph=pw*2.05,rot=.1-.03*dr,x0=-pw/2,y0=-ph/2,slx=x0+pw*.08+pw*.1,sly=y0+P*.17+pw*.1;
  g.translate(W/2-W*.02*dr,H/2+(1-rise)*H*.75-H*.015*dr);g.rotate(rot);g.scale(1+.04*dr,1+.04*dr);g.translate(-slx,-sly);
  g.fillStyle='#0b0b0d';rr(g,x0-P*.018,y0-P*.018,pw+P*.036,ph+P*.036,P*.2);g.fill();g.strokeStyle='#3a3a40';g.lineWidth=P*.006;g.stroke();
  g.fillStyle=bbc(2);rr(g,x0,y0,pw,ph,P*.18);g.fill();
    g.fillStyle='#000';rr(g,x0+pw*.36,y0+P*.035,pw*.28,P*.085,P*.045);g.fill();
  const on2=bbOn(bbc(2));tx(g,'9:41',x0+pw*.17,y0+P*.075,P*.05,on2,'center',600);
  const ic=pw*.2,gx=x0+pw*.08,gy=y0+P*.17,stp=pw*.235,lab=(s,x,y)=>tx(g,s,x,y,P*.032,on2,'center',500,bbFF());
  bbAppIcon(g,M,gx+ic/2,gy+ic/2,ic,acc,0,0);g.fillStyle=bbc(4);g.beginPath();g.arc(gx+ic*.95,gy+ic*.06,ic*.13,0,7);g.fill();tx(g,'7',gx+ic*.95,gy+ic*.065,ic*.15,bbOn(bbc(4)),'center',600);lab(bbName(),gx+ic/2,gy+ic*1.2);
  g.fillStyle=bbc(3);rr(g,gx+stp,gy,ic,ic,ic*.235);g.fill();tx(g,'Mon',gx+stp+ic/2,gy+ic*.24,ic*.15,bbc(4),'center',600);tx(g,'7',gx+stp+ic/2,gy+ic*.6,ic*.46,bbOn(bbc(3)),'center',400);lab('Calendar',gx+stp+ic/2,gy+ic*1.2);
  g.fillStyle=bbc(3);rr(g,gx+2*stp,gy,ic*2.1,ic*2.3,ic*.25);g.fill();tx(g,'JUNE',gx+2*stp+ic*.2,gy+ic*.22,ic*.13,bbc(4),'left',700);
  for(let r=0;r<5;r++)for(let c=0;c<7;c++){tx(g,String(r*7+c+1>30?'':r*7+c+1),gx+2*stp+ic*(.22+c*.27),gy+ic*(.5+r*.33),ic*.11,bbOn(bbc(3)),'center',500)}
  g.fillStyle=bbc(4);rr(g,gx,gy+stp*1.35,ic,ic,ic*.235);g.fill();g.fillStyle=bbOn(bbc(4));g.beginPath();g.moveTo(gx+ic*.2,gy+stp*1.35+ic*.32);g.lineTo(gx+ic*.5,gy+stp*1.35+ic*.55);g.lineTo(gx+ic*.8,gy+stp*1.35+ic*.32);g.lineTo(gx+ic*.8,gy+stp*1.35+ic*.7);g.lineTo(gx+ic*.2,gy+stp*1.35+ic*.7);g.closePath();g.fill();lab('Mail',gx+ic/2,gy+stp*1.35+ic*1.2);
  g.fillStyle=bbc(3);rr(g,gx+stp,gy+stp*1.35,ic,ic,ic*.235);g.fill();g.fillStyle=bbc(1);g.fillRect(gx+stp,gy+stp*1.35,ic,ic*.3);g.strokeStyle=bbOn(bbc(3));g.globalAlpha=.25;g.lineWidth=ic*.02;for(let i=0;i<3;i++){g.beginPath();g.moveTo(gx+stp+ic*.12,gy+stp*1.35+ic*(.48+i*.15));g.lineTo(gx+stp+ic*.88,gy+stp*1.35+ic*(.48+i*.15));g.stroke()}g.globalAlpha=1;lab('Notes',gx+stp+ic/2,gy+stp*1.35+ic*1.2);
  g.restore();return{ix:W/2,iy:H/2+(1-rise)*H*.75,is:ic*(1+.04*dr)}}
function bbBrowser(g,x,y,w,M,acc,url){const h=w*.29,r=w*.05;g.save();g.shadowColor='rgba(20,30,90,.18)';g.shadowBlur=w*.06;g.shadowOffsetY=w*.02;g.fillStyle='#ffffff';rr(g,x,y,w,h,r);g.fill();g.restore();
  g.save();rr(g,x,y,w,h,r);g.clip();g.fillStyle=bbc(3);g.fillRect(x,y,w,h*.42);
  [bbc(1),bbc(2),bbc(4)].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(x+w*(.06+i*.045),y+h*.21,w*.014,0,7);g.fill()});
  g.fillStyle='#fff';rr(g,x+w*.22,y+h*.07,w*.36,h*.36,w*.025);g.fill();g.fillRect(x+w*.22,y+h*.3,w*.36,h*.14);drawMark(g,M,x+w*.27,y+h*.25,w*.04,acc,1,null,23,w*.045);
  tx(g,bbName(),x+w*.31,y+h*.25,w*.032,bbIk0(),'left',500,bbFF());tx(g,'×',x+w*.545,y+h*.25,w*.04,'#555','center',400);tx(g,'+',x+w*.63,y+h*.25,w*.045,'#8a8fa8','center',400);
  const yy=y+h*.71;['←','→','↻','⌂'].forEach((s,i)=>tx(g,s,x+w*(.07+i*.075),yy,w*.045,'#444','center',500));
  g.fillStyle='#f1f2f6';rr(g,x+w*.38,yy-h*.11,w*.56,h*.22,h*.11);g.fill();tx(g,'🔒︎',x+w*.42,yy,w*.022,'#555','center',500);tx(g,url,x+w*.45,yy,w*.028,bbIk0(),'left',400,bbFF());g.restore()}
function bbBg(g,W,H,acc,a){g.save();g.globalAlpha=a==null?1:a;g.fillStyle=bgc(bbc(3));g.fillRect(0,0,W,H);g.restore()}
function bbPalette(g,W,H,f){const C=[1,2,3,4].map(bbc),U=Math.min(W,H*.5625),FF=bbFF(),lbl=(s,x,y,c,wt)=>tx(g,s,x,y,U*.03,c,'left',wt||500,FF,U*.002);
  const bt=H*(.22-.22*EIO(LIN(f,272,286))),hb=H*(.43-.05*EIO(LIN(f,282,288))),r1=hb+H*.22,ac=E3(LIN(f,274,280)),ak=E3(LIN(f,277,283)),ao=E3(LIN(f,276,284)),ob=H*(.9+.12*EIO(LIN(f,282,288)));
  g.fillStyle=bbPg();g.fillRect(0,0,W,H);
  g.fillStyle=C[0];g.fillRect(0,bt,W,hb-bt+1);
  g.fillStyle=C[2];g.fillRect(W/2+(1-ac)*W*.55,hb,W/2+2,r1-hb);g.fillStyle=C[1];g.fillRect((1-ak)*W*1.02,hb,W/2,r1-hb);
  if(ao>0){g.fillStyle=C[3];g.fillRect(0,r1+(1-ao)*H*.4,W,ob-r1)}
  const N=S.lang==='ar'?['الأساسي','الداكن','الفاتح','المميّز']:['PRIMARY','DARK','LIGHT','ACCENT'];
  const la=LIN(f,284,292);if(la>0){g.save();g.globalAlpha=la;const m=W*.05,blk=(i,x,y0,y1)=>{const c=bbOn(C[i]);lbl('0'+(i+1)+'  '+N[i],x,y0,c,600);lbl(C[i].toUpperCase(),x,y1,c,400)};
    blk(0,m,bt+H*.05,hb-H*.04);blk(1,m,hb+H*.045,r1-H*.04);blk(2,W/2+m,hb+H*.045,r1-H*.04);blk(3,m,r1+H*.06,r1+H*.11);g.restore()}}
/* line-art hand holding a frosted glass card — drawn, not photographed */
const BBH={iw:600,ih:814.3,q:[[127,220],[358,282],[316,445],[85,383]],wl:[[425,698],[45,78]],wr:[[531,655],[41,55]],lw:3.1};
function bbHand(g,W,H,f,M){const hl=fx('hand_line'),hf=fx('hand_fill');if(!hl||!hf)return;const U=Math.min(W,H*.5625),rise=E3(LIN(f,312,324)),dr=EIO(LIN(f,320,376)),
    dw=Math.min(W*1.28,H*.78),s=dw/BBH.iw,dh=BBH.ih*s,ccx=W*(.44+.03*dr),ccy=H*(.43-.025*dr)+(1-rise)*H*.7,rot=-.12*(1-rise)+.035*dr,z=1+.05*dr,
    P=([x,y])=>[x*s,y*s],cc=[(BBH.q[0][0]+BBH.q[2][0])/2,(BBH.q[0][1]+BBH.q[2][1])/2];
  g.save();g.translate(ccx,ccy);g.rotate(rot);g.scale(z,z);g.translate(-cc[0]*s,-cc[1]*s);
  const Q=BBH.q.map(P),ink=bbIk(),skin=bbPg(),lw=BBH.lw*s;
  // frosted card: the background seen through it, blurred
  g.save();g.beginPath();Q.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.clip();
  const m=g.getTransform();g.save();g.setTransform(1,0,0,1,0,0);g.filter=`blur(${U*.03}px)`;g.drawImage(g.canvas,0,0,g.canvas.width,g.canvas.height,0,0,W,H);g.restore();g.setTransform(m);
  g.fillStyle='rgba(255,255,255,.24)';g.fill();
  const ang=Math.atan2(Q[1][1]-Q[0][1],Q[1][0]-Q[0][0]),ex=Math.hypot(Q[1][0]-Q[0][0],Q[1][1]-Q[0][1]),ey=Math.hypot(Q[3][0]-Q[0][0],Q[3][1]-Q[0][1]);
  const lx=Q[0][0]+(Q[1][0]-Q[0][0])*.44+(Q[3][0]-Q[0][0])*.44,ly=Q[0][1]+(Q[1][1]-Q[0][1])*.44+(Q[3][1]-Q[0][1])*.44;
  const la=E3(LIN(f,318,330));if(la>0){g.save();g.translate(lx,ly);g.rotate(ang);drawMark(g,M,0,0,ex*.34,bbOnC(),.95*la,null,12,ey*.36);g.restore()}
  g.restore();
  // wrist runs off the frame
  const ext=(p,d,k)=>{const n=Math.hypot(d[0],d[1]);return[p[0]*s+d[0]/n*k,p[1]*s+d[1]/n*k]},a0=ext(BBH.wl[0],BBH.wl[1],-lw*2.5),b0=ext(BBH.wr[0],BBH.wr[1],-lw*2.5),a1=ext(BBH.wl[0],BBH.wl[1],dh*2),b1=ext(BBH.wr[0],BBH.wr[1],dh*2);
  g.fillStyle=skin;g.beginPath();g.moveTo(a0[0],a0[1]);g.lineTo(a1[0],a1[1]);g.lineTo(b1[0],b1[1]);g.lineTo(b0[0],b0[1]);g.closePath();g.fill();
  const[fc,fg2]=tmp(66,Math.ceil(dw),Math.ceil(dh));fg2.drawImage(hf,0,0,dw,dh);fg2.globalCompositeOperation='source-in';fg2.fillStyle=skin;fg2.fillRect(0,0,dw,dh);g.drawImage(fc,0,0);
  const[lc,lg2]=tmp(67,Math.ceil(dw),Math.ceil(dh));lg2.drawImage(hl,0,0,dw,dh);lg2.globalCompositeOperation='source-in';lg2.fillStyle=ink;lg2.fillRect(0,0,dw,dh);g.drawImage(lc,0,0);
  g.strokeStyle=ink;g.lineWidth=lw;g.lineCap='round';[[P(BBH.wl[0]),a1],[P(BBH.wr[0]),b1]].forEach(([p,q])=>{g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke()});
  g.restore()}
TPL.brandbook={fps:30,pv:.6,exact:1,clean:1,
  build(){const b=Bld(),hit={22:'tap',52:'whoosh',121:'chime',127:'whoosh',166:'whoosh',220:'whoosh',272:'whoosh',312:'whoosh',348:'thump',379:'thump',410:'tick'};
    for(let f=0;f<450;f++)b.push({ph:'bb',t:f,sx:hit[f]||null},[]);return b.T},
  draw(g,W,H,fr){const f=fr.t,acc=bbc(1),aP=bgi(acc,'#fbfbfd'),M=markMask(logoImg?'ring':'mono:'+bbLetter()),U=Math.min(W,H*.5625),FB=bbFF(),IK=bbIk();g.fillStyle=bbPg();g.fillRect(0,0,W,H);
    if(f<127){const cy=H*.5,wm=bbName(),MW=M.ar,gap=W*.035,wpx=Math.min(fitText(g,wm,W*.5,500,FB),W*.15/MW/.74);g.save();g.font=`500 ${wpx}px ${FB}`;const tw=g.measureText(wm).width;g.restore();
      const cxF=W/2-(W*.15+gap+tw)/2+W*.075,wx=cxF+W*.075+gap;
      let w,cx=W/2;if(f<19)w=W*(.42-.09*Math.pow(f/18,1.7));else if(f<21)w=W*(.33-(.33-.19)*(f-18)/3);else if(f<28)w=W*(.19-.01*E3((f-21)/6));else{const t=EIO(LIN(f,28,40));w=W*(.18-.03*t);cx=W/2+(cxF-W/2)*t}
      const bh=w/MW,box={x:cx-w/2,y:cy-bh/2,w,h:bh};
      if(f<52){bbGrid(g,W,H,box,1-LIN(f,28,40));
        if(f<21){drawMark(g,M,cx,cy,w,IK,.14,null,12)}
        else drawMark(g,M,cx,cy,w,aP,1,null,12);
        const wa=LIN(f,29,40);if(wa>0){g.save();g.beginPath();g.rect(cx+w/2+gap*.5,0,W,H);g.clip();g.globalAlpha=wa;tx(g,wm,wx-W*.04*(1-E3(wa)),cy,wpx,aP,'left',500,FB);g.restore()}}
      else if(f<88){const mv=EIO(LIN(f,52,70)),gr=LIN(f,70,88),ang=LIN(f,60,86)*Math.PI*2,sx=Math.cos(ang);
        drawMark(g,M,cxF,cy,W*.15,aP,1-LIN(f,54,62),null,12);
        const wa=1-LIN(f,52,57);if(wa>0){g.save();g.globalAlpha=wa;tx(g,wm,wx+W*.05*(1-wa),cy,wpx,aP,'left',500,FB);g.restore()}
        const ba=LIN(f,62,70);if(ba>0){const bw2=W*(.3+.14*gr),bht=H*(.11+.07*gr),sw2=W*.028,bx=W*.12+W*.02*(1-gr);g.save();g.globalAlpha=ba;g.strokeStyle=aP;g.lineWidth=sw2;
          rr(g,W/2-bw2/2+sw2/2,cy-bht/2,bx,bht,bx*.5);g.stroke();rr(g,W/2+bw2/2-sw2/2-bx,cy-bht/2,bx,bht,bx*.5);g.stroke();g.restore()}
        const gw=W*(.15+.05*gr),gx=cxF+(W/2-cxF)*mv;glassMark(g,M,gx,cy,gw,acc,LIN(f,52,56),Math.sign(sx||1)*Math.max(.08,Math.abs(sx)),(1-Math.abs(sx))*W*.006)}
      else if(f<121){const gw=W*(f<95?.2+.24*E3(LIN(f,88,95)):.44-.03*E3(LIN(f,95,100))),glow=Math.sin(Math.PI*LIN(f,88,112))*.95,ba=1-LIN(f,88,92);
        if(ba>0){const bw2=W*.44,bht=H*.18,sw2=W*.028,bx=W*.12;g.save();g.globalAlpha=ba;g.strokeStyle=aP;g.lineWidth=sw2;rr(g,W/2-bw2/2+sw2/2,cy-bht/2,bx,bht,bx*.5);g.stroke();rr(g,W/2+bw2/2-sw2/2-bx,cy-bht/2,bx,bht,bx*.5);g.stroke();g.restore()}
        if(glow>0){g.save();g.filter=`blur(${W*.06}px)`;g.globalAlpha=glow;drawMark(g,M,W/2,cy,gw*1.08,acc,1,null,12);g.restore()}
        const[c,cg]=tmp(25,W,H);cg.clearRect(0,0,W,H);glassMark(cg,M,W/2,cy,gw,acc,1,1,0);const wp=LIN(f,106,121);if(wp>0){cg.globalCompositeOperation='destination-out';const xx=W*(.22+.62*wp),gr2=cg.createLinearGradient(xx-W*.14,0,xx+W*.04,0);gr2.addColorStop(0,'rgba(0,0,0,1)');gr2.addColorStop(1,'rgba(0,0,0,0)');cg.fillStyle=gr2;cg.fillRect(0,0,W,H);cg.globalCompositeOperation='source-over'}
        g.drawImage(c,0,0)}
      else{const t=LIN(f,121,127);bbAppIcon(g,M,W/2,cy,W*(.5-.11*E3(t)),acc,W*.035*(1-t),(1-t)*.95)}}
    else if(f<168){const P=bbPhone(g,W,H,M,acc,f),dock=E3(LIN(f,127,137));if(dock<1){const s=W*.39+(P.is-W*.39)*dock;g.save();bbAppIcon(g,M,W/2,H*.5,s,acc,0,0);g.restore()}
      const ba=LIN(f,160,168);if(ba>0){g.save();g.globalAlpha=ba;tx(g,'→',W*.1,H*.37,U*.08,IK,'center',300);g.restore()}}
    if(f>=160&&f<238){const a=LIN(f,160,172);if(f>=168){g.save();g.globalAlpha=a;bbBg(g,W,H,acc);g.restore()}else if(a>0){g.save();g.filter=`blur(${U*.02*a}px)`;g.globalAlpha=a*.6;g.fillStyle='#fff';g.fillRect(0,0,W,H);g.restore()}
      const zi=E3(LIN(f,164,186)),bw=W*(2.1-1.38*zi),bx=W*(-.25+.49*zi)+W*.01*LIN(f,186,212),by=H*(.43-.01*zi)-H*.01*LIN(f,186,212)-H*.62*EIO(LIN(f,216,236)),n=Math.floor(LIN(f,188,212)*bbUrl().length);
      bbBrowser(g,bx,by,bw,M,acc,bbUrl().slice(0,Math.max(0,n)))}
    if(f>=216&&f<272){if(f>=232){bbBg(g,W,H,acc)}const y0=H*(.3-.13*EIO(LIN(f,226,240))-.025*LIN(f,240,252)-.125*EIO(LIN(f,252,264))-.95*Math.pow(LIN(f,264,272),1.6)),sc=H*.3-y0,fam=S.ufHead||S.bbType||'IBM Plex Sans',FF=`"${fam}",${UI}`,act=f<244?0:f<254?1:2;
      const la=LIN(f,218,226);g.save();g.globalAlpha=la;g.fillStyle=acc;g.fillRect(W*.05,y0-U*.003,U*.018,U*.006);g.save();g.globalAlpha*=.7;tx(g,S.lang==='ar'?'الخط الأساسي':'PRIMARY TYPEFACE',W*.05+U*.03,y0,U*.03,IK,'left',500,FB,U*.002);g.restore();
      const tt=(fam||'').toUpperCase(),tn=Math.floor(LIN(f,226,248)*tt.length),tpx=Math.min(U*.065,fitText(g,tt||'A',W*.8,600,FF)),ny=y0+U*.1;const sT=tt.slice(0,tn);tx(g,sT,W*.05,ny,tpx,IK,'left',600,FF);
      if((f>>3)%2===0||f<244){g.save();g.font=`600 ${tpx}px ${FF}`;const mw=g.measureText(sT).width;g.restore();g.fillStyle=acc;g.fillRect(W*.05+mw+U*.01,ny+tpx*.38,U*.035,U*.007)}
      const pills=['REGULAR','MEDIUM','BOLD'],pa=LIN(f,232,240),yy=y0+U*.185,ph=U*.045;if(pa>0){let px0=W*.05;g.globalAlpha=la*pa;pills.forEach((p,i)=>{g.save();g.font=`500 ${U*.026}px ${FB}`;const pw=g.measureText(p).width+U*(.045+p.length*.0026);g.restore();g.lineWidth=U*.004;g.strokeStyle=IK;rr(g,px0,yy-ph/2,pw,ph,ph/2);if(i===act){g.fillStyle=IK;g.fill()}g.stroke();tx(g,p,px0+pw/2,yy,U*.026,i===act?bbPg():IK,'center',500,FB,U*.001);px0+=pw+U*.02})}
      const rows=['Aa Bb Cc Dd Ee Ff Gg Hh Ii','Jj Kk Ll Mm Nn Oo Pp Qq Rr','Ss Tt Uu Vv Ww Xx Yy Zz'],rp=Math.min(W*.046,U*.05,fitText(g,rows[0],W*.88,400,FF)),
        aTop=yy+ph/2+U*.05;g.save();g.textBaseline='middle';g.font=`${[400,500,700][act]} 100px ${FF}`;const am=g.measureText('Aa'),aAs=Math.max(.3,(am.actualBoundingBoxAscent||40)/100),aDs=Math.max(.05,(am.actualBoundingBoxDescent||30)/100),aWd=am.width/100;g.restore();const A=Math.max(U*.2,Math.min(W*.9/Math.max(.5,aWd),U*.62,(H*.93-(y0>H*.2?H*.2:y0)-(aTop-y0)-rp*4.4)/(aAs+aDs+.08))),aC=aTop+A*aAs,rY=aC+A*aDs+rp*1.3;
      const aa=LIN(f,236,244);if(aa>0){g.globalAlpha=la*aa;tx(g,'Aa',W*.04,aC,A,IK,'left',[400,500,700][act],FF,-A*.02);
        rows.forEach((s,i)=>tx(g,s,W*.05,rY+i*rp*1.32,rp,IK,'left',400,FF))}
      g.restore();g.save();g.fillStyle=IK;g.globalAlpha=.25;g.fillRect(W*.985,H*.42-sc*.15,W*.004,H*.06);g.restore()}
    if(f>=270&&f<316){bbPalette(g,W,H,f);if(f>=310){g.save();const b=LIN(f,310,318);g.filter=`blur(${U*.06*b}px)`;g.drawImage(g.canvas,0,0,W,H);g.restore()}}
    if(f>=312&&f<379){const C=[1,2,3,4].map(bbc);if(f>=316){g.save();g.fillStyle=C[0];g.fillRect(0,0,W,H*.38);g.fillStyle=C[1];g.fillRect(0,H*.38,W/2,H*.22);g.fillStyle=C[2];g.fillRect(W/2,H*.38,W/2,H*.22);g.fillStyle=C[3];g.fillRect(0,H*.6,W,H*.4);g.restore()}
      bbHand(g,W,H,f,M)}
    if(f>=379&&f<410){const te=fx('mk_tee'),tt=E3(LIN(f,379,395)),z=1.85-.85*tt;g.save();g.translate(W*(.555-.3*(1-tt)),H*(.36+.09*(1-tt)));g.scale(z,z);g.translate(-W*.555,-H*.36);if(te)drawCoverImg(g,te,0,0,W,H);else{g.fillStyle='#0c0c0e';g.fillRect(0,0,W,H)}
      drawMark(g,M,W*.555,H*.355,W*.11,bbOnC(),.9,null,12,W*.12);g.restore();const fd=LIN(f,395,404),wh=LIN(f,402,409);if(fd>0){g.save();g.globalAlpha=fd*.85;g.fillStyle=bbPg();g.fillRect(0,0,W,H);g.restore()}if(wh>0){g.save();g.globalAlpha=wh;g.fillStyle=bbPg();g.fillRect(0,0,W,H);g.restore()}}
    if(f>=280&&f<406)matEdge(g,W,H,LIN(f,280,290)*(1-LIN(f,398,406)));
    if(f>=409){g.fillStyle=bbPg();g.fillRect(0,0,W,H);const s=S.bbBy||'Haitham Studio',n=Math.min(s.length,f<414?f-409:4+Math.floor((f-413)/2.5)),t=s.slice(0,Math.max(0,n)),px=W*.042;
      g.save();g.font=`400 ${px}px ${FB}`;const mw=g.measureText(s).width,tw=g.measureText(t).width;g.restore();tx(g,t,W/2-mw/2,H*.5,px,aP,'left',400,FB);
      if(((f-410)>>3)%2===0||n<s.length){g.fillStyle=bbc(4);g.fillRect(W/2-mw/2+tw+px*.08,H*.5-px*.6,Math.max(1,px*.06),px*1.2)}}}};
BGP.brandbook='bbBgC';MAT.brandbook='own';BGD.brandbook='#fbfbfd';SUG.brandbook={lib:'brandbook',sfx:'whoosh'};
ORDER.push('mosaic','brandbook');
