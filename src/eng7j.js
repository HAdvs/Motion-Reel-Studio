/* ======================================================================
   Logo video for brands — two styles, vertical 9:16, cut to the beat.
   bvMatch  Logo Match Cut: the logo holds the exact same place and size
            while the world around it changes on every beat — hoodie,
            cap, packaging, storefront, screens, glasses, stationery.
            Frames are tinted to the brand palette; any frame order.
   bvPulse  Pulse: an extruded 3D logo that spins, flips and pulses on
            the kick, with material, background and echo options.
   Beat grid: measured for the bundled tracks, detected for own audio.
   ====================================================================== */
const BVF={ // anchor = [cx, cy, box width] as fractions of the 1080×1910 photo
  hoodie:{a:[.5,.40,.25],k:'tint',fin:'print',cat:'wear'},
  tee:{a:[.5,.375,.24],k:'tint',fin:'print',cat:'wear'},
  cap:{a:[.5,.385,.235],k:'tint',fin:'embroider',cat:'wear'},
  tote:{a:[.5,.62,.26],k:'tint',fin:'print',cat:'wear'},
  tag:{a:[.502,.585,.27],k:'tint',fin:'print',cat:'agency'},
  fabric:{a:[.5,.5,.3],k:'all',fin:'embroider',cat:'wear'},
  box:{a:[.5,.47,.3],k:'tint',fin:'emboss',cat:'pack'},
  cup:{a:[.5,.5,.27],k:'tint',fin:'print',cat:'pack'},
  store:{a:[.503,.3375,.235],k:'tint',fin:'sign',cat:'pack'},
  monitor:{a:[.497,.445,.27],k:'screen',fin:'browser',cat:'tech'},
  laptop:{a:[.4975,.466,.27],k:'screen',fin:'screen',cat:'tech'},
  phone:{a:[.5,.464,.29],k:'screen',fin:'screen',cat:'tech'},
  watch:{a:[.5,.473,.27],k:'screen',fin:'screen',cat:'tech'},
  glasses:{a:[.52,.43,.28],k:'lens',fin:'reflect',cat:'tech'},
  card:{a:[.5,.504,.3],k:'tint',fin:'emboss',cat:'agency'},
  paper:{a:[.48,.5,.31],k:'tint',fin:'print',cat:'agency'}};
const BVALL=Object.keys(BVF);
const BVPACK={clothing:['hoodie','cap','tee','tag','tote','fabric','store','box','cup','hoodie'],
  ai:['laptop','phone','glasses','monitor','hoodie','card','cap','watch','tee','paper'],
  tech:['monitor','laptop','phone','watch','box','card','tee','glasses','cap','store'],
  agency:['card','paper','tag','fabric','tote','cup','monitor','box','store','hoodie'],
  merch:['tee','hoodie','cap','tote','cup','box','tag','store','fabric','card'],all:BVALL};
const BVB={bvcut:[.4765,.01],bvpulse:[.469,.01],bvdrift:[.4615,.01],bvtech:[.5005,.01]};
const BVORD=['bvMatch','bvPulse'];
/* ---- lazy assets ---- */
const BVI={},BVM={};let bvLoading=null;
function bvLoad(){if(bvLoading)return bvLoading;const ld=(n,dst,k)=>new Promise(res=>{const im=new Image();im.decoding='async';im.onload=()=>{dst[k]=im;res()};im.onerror=()=>res();im.src='fx/'+n});
  bvLoading=Promise.all(BVALL.flatMap(k=>[ld('bv_'+k+'.jpg',BVI,k),ld('bv_'+k+'_m.png',BVM,k)])).then(()=>{if(typeof draw==='function'){draw();if(typeof galDraw==='function')galDraw()}});return bvLoading}
/* ---- beat grid ---- */
function bvDetect(buf){if(buf.__bv)return buf.__bv;const sr=buf.sampleRate,ch=buf.numberOfChannels,a0=Math.max(0,Math.floor((S.aStart||0)*sr)),n=Math.min(buf.length-a0,sr*24),hop=Math.round(sr/100),E=new Float32Array(Math.floor(n/hop));
  const d=[];for(let c=0;c<ch;c++)d.push(buf.getChannelData(c));let lp=0;const al=1-Math.exp(-2*Math.PI*140/sr);
  for(let i=0;i<E.length;i++){let s=0;for(let j=0;j<hop;j++){let v=0;const ix=a0+i*hop+j;for(let c=0;c<ch;c++)v+=d[c][ix];lp+=al*(v/ch-lp);s+=Math.abs(lp)}E[i]=s}
  const O=new Float32Array(E.length);for(let i=1;i<E.length;i++)O[i]=Math.max(0,E[i]-E[i-1]);
  let best=[0,.5,0];for(let P=.33;P<=.75;P+=.0025){const pf=P*100;for(let ph=0;ph<P;ph+=.01){let s=0,m=0;for(let t=ph*100;t<O.length-2;t+=pf){const i=Math.round(t);s+=Math.max(O[i-1]||0,O[i],O[i+1]);m++}s/=Math.max(1,m);if(s>best[0])best=[s,P,ph]}}
  let P=best[1];while(P<.4)P*=2;while(P>.8)P/=2;const r=[P,best[2]+(S.aStart||0)];buf.__bv=r;return r}
function bvBeat(){let b=null;if(S.sndMode!=='none'){if(S.lib&&BVB[S.lib])b=BVB[S.lib];else if(aud&&S.sndMode==='own')try{b=bvDetect(aud)}catch(e){}if(!b){const sg=SUG[S.tpl];if(sg&&BVB[sg.lib]&&S.sndMode==='auto')b=BVB[sg.lib]}}
  if(!b)b=[60/(+S.bvBpm||120),0];const P=b[0],ph=(((b[1]-(S.aStart||0))%P)+P)%P;return{P,ph}}
const bvKey=id=>{const b=bvBeat();return[id,b.P.toFixed(4),b.ph.toFixed(3),S.bvPace,S.bvLoops,S.bvOutro,S.bvIntro,(S.bvFrames||[]).join(','),S.bvMedia?media.length:0,S.pvBeats,S.pvOut].join('|')};
/* ---- logo masks at 1024 ---- */
const BVL={};let YML=null;{const im=new Image();im.onload=()=>{YML=im;if(typeof blurKeyBump==='function')blurKeyBump();if(typeof draw==='function'){draw();if(typeof galDraw==='function')galDraw()}};im.src='fx/ym_logo.png'}
let YMBK=null;{const im=new Image();im.onload=()=>{YMBK=im;if(typeof blurKeyBump==='function')blurKeyBump();if(typeof draw==='function')draw()};im.src='fx/ym_logo_b.png'}
function bvMask(){const key=logoImg?(logoImg.__id||logoName||'l'):(YML?'ym':'d');if(BVL.k===key)return BVL;const N=1024,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let o=null;
  if(logoImg){const k=Math.min(N*.94/logoImg.width,N*.94/logoImg.height),w=logoImg.width*k,h=logoImg.height*k;o=document.createElement('canvas');o.width=o.height=N;o.getContext('2d').drawImage(logoImg,(N-w)/2,(N-h)/2,w,h);g.drawImage(o,0,0)}
  else if(YML){const k=Math.min(N*.94/YML.width,N*.94/YML.height),w=YML.width*k,h=YML.height*k;o=document.createElement('canvas');o.width=o.height=N;o.getContext('2d').drawImage(YML,(N-w)/2,(N-h)/2,w,h);g.drawImage(o,0,0)}
  else g.drawImage(markMask('ring').c,0,0,N,N);
  g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,N,N);
  let x0=N,y0=N,x1=0,y1=0;const d=g.getImageData(0,0,N,N).data;for(let y=0;y<N;y+=2)for(let x=0;x<N;x+=2)if(d[(y*N+x)*4+3]>24){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<x0){x0=y0=N*.3;x1=y1=N*.7}
  const ol=document.createElement('canvas');ol.width=ol.height=N;const og=ol.getContext('2d'),r=Math.max(6,Math.round((x1-x0)*.018));for(let i=0;i<16;i++){const a=i/16*Math.PI*2;og.drawImage(c,Math.cos(a)*r,Math.sin(a)*r)}og.globalCompositeOperation='destination-out';og.drawImage(c,0,0);
  Object.assign(BVL,{k:key,c,o,ol,bb:[x0/N,y0/N,(x1+2)/N,(y1+2)/N],tint:{}});return BVL}
function bvTinted(M,src,col){const k=src+col;if(M.tint[k])return M.tint[k];const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.drawImage(src==='ol'?M.ol:M.c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,1024,1024);
  const ks=Object.keys(M.tint);if(ks.length>40)delete M.tint[ks[0]];return M.tint[k]=c}
/* place the 1024 mask so its visible box fits w×h centred on cx,cy → returns dest rect of the full square */
function bvFit(M,cx,cy,w,h){const bw=M.bb[2]-M.bb[0],bh=M.bb[3]-M.bb[1],s=Math.min(w/bw,h/bh),D=s;return{x:cx-(M.bb[0]+bw/2)*D,y:cy-(M.bb[1]+bh/2)*D,D,vw:bw*D,vh:bh*D}}
const hexOk=v=>/^#[0-9a-f]{6}$/i.test(v||'');
const bvc=k=>hexOk(S[k])?S[k]:DEF[k];
function bvPal(){return['bvC1','bvC2','bvC3'].map(bvc)}
function bvContrast(bg,cands){let best=cands[0],bd=-1;cands.forEach(c=>{const d=Math.abs(lum(c)-lum(bg));if(d>bd+.02){bd=d;best=c}});return bd<.28?(lum(bg)>.5?'#111111':'#ffffff'):best}
/* ---- timeline for the match cut ---- */
function bvItems(){let fr=(S.bvFrames&&S.bvFrames.length?S.bvFrames:BVPACK.clothing).filter(k=>BVF[k]);if(!fr.length)fr=BVPACK.clothing.slice();
  let list=fr.map(k=>({k}));if(S.bvMedia&&media.length){const mm=media.map((m,i)=>({k:'media',i}));const out=[];const n=Math.max(list.length,mm.length);for(let i=0;i<n;i++){if(list[i])out.push(list[i]);if(mm[i])out.push(mm[i])}list=out}
  const L=Math.max(1,Math.min(4,+S.bvLoops||1));let all=[];for(let r=0;r<L;r++)all=all.concat(list);const n=all.length,pace=S.bvPace||'build';
  all.forEach((it,i)=>{it.b=pace==='1'?1:pace==='2'?2:pace==='half'?.5:(i<Math.ceil(n*.3)?2:i<Math.ceil(n*.62)?1:.5)});
  const items=[];if(S.bvIntro)items.push({k:'intro',b:2});items.push(...all);if((+S.bvOutro||0)>0)items.push({k:'end',b:+S.bvOutro});return items}
/* ---- per-frame drawing helpers ---- */
function bvPhoto(g,k,x,y,w,h,filter){const im=BVI[k];if(!im)return false;g.save();if(filter)g.filter=filter;g.drawImage(im,x,y,w,h);g.restore();return true}
function bvLayer(slot,W,H){return tmp(slot,W,H)}
function bvLogoLayer(slot,W,H,M,r,col,orig){const[c,cg]=bvLayer(slot,W,H);if(orig&&M.o)cg.drawImage(M.o,r.x,r.y,r.D,r.D);else cg.drawImage(bvTinted(M,'c',col),r.x,r.y,r.D,r.D);return[c,cg]}
function bvMetal(cg,W,H,r,kind,t){const g2=cg.createLinearGradient(r.x+r.D*.3,r.y+r.D*.3,r.x+r.D*.7,r.y+r.D*.7),G=kind==='silver'?['#f7f8fa','#9aa0a8','#e9ecef','#6c727b','#fbfbfc']:['#fff3c4','#d4a43c','#fbe39a','#8a5d17','#f3d27b'];
  G.forEach((c,i)=>g2.addColorStop(i/(G.length-1),c));cg.save();cg.globalCompositeOperation='source-in';cg.fillStyle=g2;cg.fillRect(0,0,W,H);cg.globalCompositeOperation='source-atop';
  const sx=r.x+r.D*(-.3+1.6*((t*.6)%1)),sg=cg.createLinearGradient(sx-r.D*.12,0,sx+r.D*.12,0);sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,'rgba(255,255,255,.75)');sg.addColorStop(1,'rgba(255,255,255,0)');cg.fillStyle=sg;cg.fillRect(0,0,W,H);cg.restore()}
function bvBrowser(g,x,y,w,h,bg,ink,url){const bar=h*.11;g.fillStyle=bg;g.fillRect(x,y,w,h);const tb=lum(bg)>.5?'rgba(0,0,0,.07)':'rgba(255,255,255,.1)',tt=lum(bg)>.5?'rgba(0,0,0,.55)':'rgba(255,255,255,.7)';
  g.fillStyle=tb;g.fillRect(x,y,w,bar);['#ff5f57','#febc2e','#28c840'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(x+bar*(.55+i*.42),y+bar/2,bar*.13,0,7);g.fill()});
  g.fillStyle=lum(bg)>.5?'rgba(255,255,255,.9)':'rgba(0,0,0,.25)';const ux=x+w*.3,uw=w*.4;if(g.roundRect){g.beginPath();g.roundRect(ux,y+bar*.2,uw,bar*.6,bar*.3);g.fill()}else g.fillRect(ux,y+bar*.2,uw,bar*.6);
  tx(g,url,ux+uw/2,y+bar/2,bar*.32,tt,'center',500);g.fillStyle=tb;const ny=y+bar*1.55;[.08,.2,.32].forEach(f=>g.fillRect(x+w*f,ny,w*.07,bar*.14));g.fillRect(x+w*.82,ny-bar*.12,w*.1,bar*.38)}
/* draw one photo frame with the logo on it */
function bvFrame(g,W,H,k,M,LW,LH,pi,t,opt){const F=BVF[k],[ax,ay,aw]=F.a,IW=1080,IH=1910;let s=LW/(aw*IW);
  const need=Math.max(W/2/(ax*IW),W/2/((1-ax)*IW),H/2/(ay*IH),H/2/((1-ay)*IH));if(s<need)s=need;
  const x0=W/2-ax*IW*s,y0=H/2-ay*IH*s,w=IW*s,h=IH*s,lw=aw*IW*s,lh=LH*lw/LW;
  const pal=bvPal(),tintM=S.bvTint||'palette',surf=F.k==='screen'?(tintM==='off'?pal[0]:pal[pi%pal.length]):(tintM==='off'?null:tintM==='primary'?pal[0]:pal[pi%pal.length]);
  if(!bvPhoto(g,k,x0,y0,w,h)){g.fillStyle=surf||'#ddd';g.fillRect(0,0,W,H)}
  const mk=BVM[k];
  if(!BVI[k]){}else if(F.k==='tint'||F.k==='all'){if(surf){const[c,cg]=bvLayer(61,W,H);cg.filter='grayscale(1) brightness(1.1) contrast(1.22)';cg.drawImage(BVI[k],x0,y0,w,h);cg.filter='none';cg.globalCompositeOperation='multiply';cg.fillStyle=surf;cg.fillRect(0,0,W,H);
      cg.globalCompositeOperation='screen';cg.globalAlpha=lum(surf)<.25?.16:.06;cg.filter='grayscale(1)';cg.drawImage(BVI[k],x0,y0,w,h);cg.filter='none';cg.globalAlpha=1;
      if(F.k==='tint'&&mk){cg.globalCompositeOperation='destination-in';cg.drawImage(mk,x0,y0,w,h)}cg.globalCompositeOperation='source-over';g.drawImage(c,0,0)}}
  else if(F.k==='screen'&&mk){const[c,cg]=bvLayer(61,W,H),sb=BVsb[k]||[0,0,1,1],sx=x0+sb[0]*w,sy=y0+sb[1]*h,sw=(sb[2]-sb[0])*w,sh=(sb[3]-sb[1])*h;
    if(F.fin==='browser')bvBrowser(cg,sx,sy,sw,sh,surf,'',(S.bvUrl||(WMt().replace(/\s+/g,'').toLowerCase()+'.com')));else{cg.fillStyle=surf;cg.fillRect(sx,sy,sw,sh)}
    if(k==='phone'){tx(cg,'9:41',sx+sw*.16,sy+sh*.035,sw*.055,bvContrast(surf,['#fff','#111']),'center',600)}
    const gl=cg.createLinearGradient(sx,sy,sx+sw,sy+sh);gl.addColorStop(0,'rgba(255,255,255,.10)');gl.addColorStop(.45,'rgba(255,255,255,0)');cg.fillStyle=gl;cg.fillRect(sx,sy,sw,sh);
    cg.globalCompositeOperation='destination-in';cg.drawImage(mk,x0,y0,w,h);cg.globalCompositeOperation='source-over';g.drawImage(c,0,0)}
  // logo
  const fin=(S.bvFinish&&S.bvFinish!=='auto'&&F.k!=='screen'&&F.k!=='lens')?S.bvFinish:F.fin,base=surf||'#f4f4f2';
  let ink=S.bvInkAuto===false&&hexOk(S.bvInk)?S.bvInk:bvContrast(base,[pal[0],pal[1],pal[2],'#ffffff','#141414'].filter(c=>c!==base));
  if(F.k==='lens')ink='#ffffff';const orig=S.bvLogoMode==='orig'&&!!M.o&&F.k!=='lens';
  const r=bvFit(M,W/2,H/2,lw,lh);bvInk(g,W,H,M,r,ink,orig,fin,x0,y0,w,h,k,t,mk)}
function bvInk(g,W,H,M,r,ink,orig,fin,x0,y0,w,h,k,t,mk){
  if(fin==='screen'||fin==='browser'){const[c]=bvLogoLayer(62,W,H,M,r,ink,orig);g.save();g.shadowColor=ink;g.shadowBlur=r.vw*.06;g.globalAlpha=.35;g.drawImage(c,0,0);g.restore();g.drawImage(c,0,0);return}
  if(fin==='reflect'){const[c,cg]=bvLogoLayer(62,W,H,M,r,'#ffffff',false);if(mk){cg.globalCompositeOperation='destination-in';cg.drawImage(mk,x0,y0,w,h)}g.save();g.globalCompositeOperation='screen';g.globalAlpha=.82;g.filter=`blur(${Math.max(.5,r.vw*.004)}px)`;g.drawImage(c,0,0);g.restore();
    if(mk){const[c2,c2g]=bvLayer(63,W,H);const gg=c2g.createLinearGradient(0,H*.3,W,H*.6);gg.addColorStop(0,'rgba(255,255,255,0)');gg.addColorStop(.5,'rgba(255,255,255,.18)');gg.addColorStop(.56,'rgba(255,255,255,0)');c2g.fillStyle=gg;c2g.fillRect(0,0,W,H);c2g.globalCompositeOperation='destination-in';c2g.drawImage(mk,x0,y0,w,h);g.drawImage(c2,0,0)}return}
  const[c,cg]=bvLogoLayer(62,W,H,M,r,ink,orig);
  if(fin==='foil'||fin==='silver')bvMetal(cg,W,H,r,fin==='silver'?'silver':'gold',t);
  if(fin==='embroider'){const p=W*.0055;cg.save();cg.globalCompositeOperation='source-atop';cg.lineWidth=p*.45;for(let i=-H;i<W+H;i+=p){cg.strokeStyle=(Math.round(i/p)%2)?'rgba(255,255,255,.16)':'rgba(0,0,0,.18)';cg.beginPath();cg.moveTo(i,0);cg.lineTo(i+H*.55,H);cg.stroke()}cg.restore()}
  // shading from the photo keeps folds and paper grain inside the ink
  if(BVI[k]&&fin!=='foil'&&fin!=='silver'){cg.save();cg.globalCompositeOperation='multiply';cg.globalAlpha=fin==='sign'?.5:.92;cg.filter='grayscale(1) brightness(1.16) contrast(1.12)';cg.drawImage(BVI[k],x0,y0,w,h);cg.restore();cg.save();cg.globalCompositeOperation='destination-in';cg.drawImage(M.c,r.x,r.y,r.D,r.D);cg.restore()}
  const u=r.vw;
  if(fin==='emboss'){const sh=bvTinted(M,'c','#000000'),hl=bvTinted(M,'c','#ffffff');g.save();g.globalAlpha=.28;g.filter=`blur(${u*.004}px)`;g.drawImage(sh,r.x+u*.004,r.y+u*.006,r.D,r.D);g.globalAlpha=.55;g.drawImage(hl,r.x-u*.003,r.y-u*.004,r.D,r.D);g.restore()}
  if(fin==='embroider'){const sh=bvTinted(M,'c','#000000');g.save();g.globalAlpha=.35;g.filter=`blur(${u*.006}px)`;g.drawImage(sh,r.x+u*.004,r.y+u*.008,r.D,r.D);g.restore()}
  if(fin==='sign'){const d=bvTinted(M,'c',lum(ink)>.5?'#6b6b6b':'#000000');g.save();g.globalAlpha=.32;g.filter=`blur(${u*.02}px)`;g.drawImage(d,r.x+u*.02,r.y+u*.05,r.D,r.D);g.restore();g.save();g.globalAlpha=.75;for(let i=6;i>0;i--)g.drawImage(d,r.x+u*.0022*i,r.y+u*.003*i,r.D,r.D);g.restore()}
  if(fin==='foil'||fin==='silver'){const sh=bvTinted(M,'c','#000000');g.save();g.globalAlpha=.25;g.filter=`blur(${u*.005}px)`;g.drawImage(sh,r.x+u*.003,r.y+u*.005,r.D,r.D);g.restore()}
  g.save();g.globalAlpha=fin==='print'?.95:1;g.drawImage(c,0,0);g.restore()}
const BVsb={monitor:[.0408,.2768,.9526,.5915],laptop:[.0882,.3203,.9072,.6112],phone:[.2395,.1581,.7625,.7708],watch:[.2388,.2946,.7618,.6514]};
function bvCard(g,W,H,M,LW,LH,col,a,pulse,tagA,orig){g.fillStyle=col;g.fillRect(0,0,W,H);const ink=S.bvInkAuto===false&&hexOk(S.bvInk)&&S.bvInk!==col?S.bvInk:bvContrast(col,bvPal().concat(['#ffffff','#141414']).filter(c=>c!==col)),z=1+pulse;
  const r=bvFit(M,W/2,H/2,LW*z,LH*z);if(a>0){g.save();g.globalAlpha=a;if(orig&&M.o)g.drawImage(M.o,r.x,r.y,r.D,r.D);else g.drawImage(bvTinted(M,'c',ink),r.x,r.y,r.D,r.D);g.restore()}
  if(tagA>0){const U=Math.min(W,H*.5625),y=H/2+LH/2+U*.13;g.save();g.globalAlpha=tagA;const tg=String(S.bvTag||'').trim();if(tg)tx(g,tg,W/2,y+(1-tagA)*U*.03,U*.042,ink,'center',600,undefined,U*.002);
    const url=String(S.bvUrl||'').trim();if(url)tx(g,url,W/2,y+U*.075+(1-tagA)*U*.03,U*.03,ink,'center',400,undefined,U*.004);g.restore()}}
TPL.bvMatch={fps:30,pv:.42,exact:1,clean:1,sz:'916',bv:1,
  build(){bvLoad();const b=Bld(),{P,ph}=bvBeat(),its=bvItems(),fps=30;let tb=0;const st=its.map(it=>{const s=tb;tb+=it.b;return s});const T=ph+tb*P,N=Math.max(30,Math.round(T*fps));
    for(let f=0;f<N;f++){const t=f/fps;let j=0;for(let i=0;i<its.length;i++){const ts=i===0?0:ph+st[i]*P;if(t>=ts-1e-6)j=i}const it=its[j],ts=j===0?0:ph+st[j]*P,cut=f>0&&Math.abs(t-ts)<.5/fps&&j>0;
      b.push({ph:'bv',t:f,it:j,k:it.k,mi:it.i,tc:t-ts,bt:(t-ph)/P,P,pi:j,end:it.k==='end',sx:cut&&it.k==='end'?'thump':null},it.k==='media'?[it.i]:[])}
    this._k=bvKey('bvMatch');return b.T},
  draw(g,W,H,f){if(!busy&&this._k&&this._k!==bvKey('bvMatch')&&!bvRB){bvRB=1;setTimeout(()=>{bvRB=0;buildTL();draw()},0)}
    const M=bvMask(),LW=W*(+S.bvSize||34)/100,LH=LW*.62,pal=bvPal(),P=f.P,tc=f.tc,orig=S.bvLogoMode==='orig'&&!!M.o;
    const punch=S.bvPunch!==false&&f.k!=='intro'?.045*Math.exp(-tc/(P*.22)):0;g.save();g.translate(W/2,H/2);g.scale(1+punch,1+punch);g.translate(-W/2,-H/2);
    if(f.k==='intro'){const a=E3(tc/(P*.9)),sc=.82+.18*BK(c01(tc/(P*1.1)));g.fillStyle=pal[0];g.fillRect(0,0,W,H);g.save();g.translate(W/2,H/2);g.scale(sc,sc);g.translate(-W/2,-H/2);bvCard(g,W,H,M,LW,LH,pal[0],a,0,0,orig);g.restore()}
    else if(f.k==='end'){const fr=f.bt-Math.floor(f.bt),pl=S.bvPulseEnd!==false?.035*Math.exp(-fr*6)*(f.bt>0?1:0):0;bvCard(g,W,H,M,LW,LH,pal[0],1,pl,E3((tc-P*.5)/(P*1.2)),orig)}
    else if(f.k==='media'){coverZ(g,f.mi,0,0,W,H,1.04-.04*c01(tc/(P*2)),0,0);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(0,0,W,H);const r=bvFit(M,W/2,H/2,LW,LH);
      g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=LW*.04;if(orig)g.drawImage(M.o,r.x,r.y,r.D,r.D);else g.drawImage(bvTinted(M,'c',hexOk(S.bvInk)&&S.bvInkAuto===false?S.bvInk:'#ffffff'),r.x,r.y,r.D,r.D);g.restore()}
    else bvFrame(g,W,H,f.k,M,LW,LH,f.pi,f.t/30,{});
    g.restore();if(S.bvFlash&&f.tc<1/30*1.5&&f.it>0){g.fillStyle='rgba(255,255,255,.55)';g.fillRect(0,0,W,H)}}};
let bvRB=0;
/* ---------------- Pulse ---------------- */
function pvAngles(bt,mv){const k=Math.floor(bt),fr=bt-k,on=bt>=0,snap=c01(fr/.42),e=on?BK(snap):0;
  if(mv==='spin')return[on?(k%2?-1:1)*e*Math.PI*2:0,.3];
  if(mv==='flip')return[0,.3+(on?e*Math.PI*2:0)];
  if(mv==='orbit')return[Math.sin(bt*Math.PI/4)*.85,.34+Math.sin(bt*Math.PI/8)*.12];
  if(mv==='bounce')return[Math.sin(bt*Math.PI)*.22,.32+.1*Math.cos(bt*Math.PI)];
  return[0,.28]}
function pvMat(M,mat,face){if(mat==='chrome'||mat==='gold'){const k='m'+mat;if(M.tint[k])return M.tint[k];const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.drawImage(M.c,0,0);g.globalCompositeOperation='source-in';
    const y0=M.bb[1]*1024,y1=M.bb[3]*1024,gr=g.createLinearGradient(0,y0,0,y1),G=mat==='chrome'?['#ffffff','#c9ced6','#5b616b','#1d2026','#9aa1ab','#ffffff']:['#fff7d1','#f1c95c','#9b6a1c','#4d3008','#d9a640','#fff1b0'];G.forEach((c,i)=>gr.addColorStop(i/(G.length-1),c));g.fillStyle=gr;g.fillRect(0,0,1024,1024);return M.tint[k]=c}
  return bvTinted(M,'c',face)}
function pvExtrude(g,W,H,M,cx,cy,LW,LH,th,phi,o){const r=bvFit(M,0,0,LW,LH),depth=r.vw*(+S.pvDepth||40)/100*.34,ct=Math.cos(th),st=Math.sin(th),cp=Math.cos(phi),sp=Math.sin(phi),N=Math.max(6,Math.min(96,Math.round(depth*Math.max(Math.abs(Math.sin(th)),Math.abs(Math.sin(phi))*.9)/.75)));
  const front=ct*cp>=0,mat=S.pvMat||'solid',side=bvc('pvSide'),face=bvc('pvFace'),glass=mat==='glass',neon=mat==='neon';
  const lay=i=>{const z=depth*i/N;g.setTransform(ct*o.k,0,0,cp*o.k,o.ox+(cx+z*st)*o.k,o.oy+(cy+z*sp*.9)*o.k)};
  const sides=[0,1,2,3,4,5,6,7,8,9].map(i=>bvTinted(M,'c',i===0?mixC(side,'#ffffff',.3):mixC(side,'#000000',(i-1)*.045)));
  g.save();if(!neon){const order=[];for(let i=N;i>=1;i--)order.push(i);if(!front)order.reverse();
    order.forEach(i=>{lay(i);const q=i/N,sd=sides[q<.07?0:1+Math.min(8,Math.floor(q*9))];g.globalAlpha=glass?.09:1;g.drawImage(sd,r.x,r.y,r.D,r.D)})}
  lay(front?0:N);g.globalAlpha=1;
  if(neon){const gl=bvc('pvGlow');g.shadowColor=gl;g.shadowBlur=r.vw*.08*o.k;g.drawImage(bvTinted(M,'ol',gl),r.x,r.y,r.D,r.D);g.shadowBlur=r.vw*.02*o.k;g.drawImage(bvTinted(M,'ol','#ffffff'),r.x,r.y,r.D,r.D);g.shadowBlur=0;g.globalAlpha=.18;g.drawImage(bvTinted(M,'c',gl),r.x,r.y,r.D,r.D)}
  else if(mat==='orig'&&M.o)g.drawImage(M.o,r.x,r.y,r.D,r.D);
  else{g.globalAlpha=glass?.42:1;g.drawImage(pvMat(M,mat,face),r.x,r.y,r.D,r.D);if(glass){g.globalAlpha=.85;g.drawImage(bvTinted(M,'ol','#ffffff'),r.x,r.y,r.D,r.D)}
    {const[c,cg]=tmp(64,256,256);cg.clearRect(0,0,256,256);cg.drawImage(M.c,0,0,256,256);cg.globalCompositeOperation='source-in';const sx=(((th/(Math.PI*2))%1+1)%1)*1.6-.3,sg=cg.createLinearGradient((sx-.15)*256,0,(sx+.15)*256,256);
      sg.addColorStop(0,'rgba(255,255,255,0)');sg.addColorStop(.5,`rgba(255,255,255,${mat==='solid'?.22:.55})`);sg.addColorStop(1,'rgba(255,255,255,0)');cg.fillStyle=sg;cg.fillRect(0,0,256,256);g.globalAlpha=1;g.globalCompositeOperation='screen';g.drawImage(c,r.x,r.y,r.D,r.D);g.globalCompositeOperation='source-over'}}
  g.restore();g.setTransform(1,0,0,1,0,0);return r}
function pvBg(g,W,H,bt,P){const b1=bvc('pvBg1'),b2=bvc('pvBg2'),gl=bvc('pvGlow'),mode=S.pvBgM||'rings',k=Math.floor(bt),fr=bt-k,on=bt>=0;
  g.fillStyle=mode==='flash'&&on&&k%2?b2:b1;g.fillRect(0,0,W,H);const U=Math.min(W,H);
  if(mode==='radial'||mode==='rings'){const a=.35+(on?.4*Math.exp(-fr*4):0),gr=g.createRadialGradient(W/2,H*.47,0,W/2,H*.47,U*.75);gr.addColorStop(0,gl);gr.addColorStop(1,'rgba(0,0,0,0)');g.save();g.globalAlpha=a*(mode==='rings'?.5:1);g.fillStyle=gr;g.fillRect(0,0,W,H);g.restore()}
  if(mode==='rings'&&on){for(let j=0;j<3;j++){const q=fr+j;if(q>2.6)continue;const R=U*(.2+q*.42),al=Math.max(0,.55*(1-q/2.6));g.save();g.globalAlpha=al;g.strokeStyle=gl;g.lineWidth=U*.006*(1+q);g.beginPath();g.arc(W/2,H*.47,R,0,7);g.stroke();g.restore()}}
  if(mode==='grid'){const hz=H*.6,sp=(bt*.5)%1;g.save();g.strokeStyle=gl;g.lineWidth=Math.max(1,U*.002);for(let i=0;i<14;i++){const q=((i+sp)/14),y=hz+(H-hz)*q*q;g.globalAlpha=.5*q;g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
    g.globalAlpha=.35;for(let i=-12;i<=12;i++){g.beginPath();g.moveTo(W/2+i*W*.02,hz);g.lineTo(W/2+i*W*.32,H);g.stroke()}const sk=g.createLinearGradient(0,hz-H*.3,0,hz);sk.addColorStop(0,'rgba(0,0,0,0)');sk.addColorStop(1,gl);g.globalAlpha=.25+(on?.3*Math.exp(-fr*5):0);g.fillStyle=sk;g.fillRect(0,hz-H*.3,W,H*.3);g.restore()}
  if(mode==='flash'&&on&&fr<.12){g.fillStyle=`rgba(255,255,255,${.25*(1-fr/.12)})`;g.fillRect(0,0,W,H)}}
TPL.bvPulse={fps:30,pv:.36,exact:1,clean:1,sz:'916',bv:1,
  build(){const b=Bld(),{P,ph}=bvBeat(),B=Math.max(4,+S.pvBeats||16),O=Math.max(0,+S.pvOut||4),T=ph+(B+O)*P,N=Math.round(T*30);
    for(let f=0;f<N;f++){const t=f/30,bt=(t-ph)/P;b.push({ph:'pv',t:f,bt,P,B,sx:null},[])}this._k=bvKey('bvPulse');return b.T},
  draw(g,W,H,f){if(!busy&&this._k&&this._k!==bvKey('bvPulse')&&!bvRB){bvRB=1;setTimeout(()=>{bvRB=0;buildTL();draw()},0)}
    const M=bvMask(),bt=f.bt,B=f.B,live=bt<B,btx=live?bt:B-.001,k=Math.floor(btx),fr=btx-k,on=bt>=0&&live,amp=(+S.pvAmp||60)/100;
    pvBg(g,W,H,live?bt:-1,f.P);
    const mv=S.pvMove||'spin',[th0,ph0]=pvAngles(live?bt:Math.ceil(B),mv),intro=E3(c01((bt+1.2)/1.2)),hold=live?1:1,LW=W*(+S.pvSize||52)/100*(.35+.65*BK(c01((bt+1.6)/1.4))),LH=LW*.72;
    const pulse=on?amp*.16*Math.exp(-fr*5.5):0,ty=mv==='bounce'&&on?-H*.04*amp*Math.sin(Math.PI*c01(fr/.5)):0;
    let sx=0,sy=0;if(S.pvShake&&on){const rr=rng(k*31+7),e=Math.exp(-fr*9)*amp*W*.012;sx=(rr()-.5)*2*e;sy=(rr()-.5)*2*e}
    const txt=S.pvText!==false&&String(WMt()).length>0,tOut=c01((bt-B)/.9),cy=H*.47-(txt?H*.05*E3(tOut):0)+ty;
    const ecA=c01((Math.abs(Math.cos(th0))-.75)/.25);if(S.pvEcho!==false&&on&&ecA>0){for(let j=0;j<2;j++){const q=fr+j;if(q>1.6)continue;const z=1+q*.55,al=.5*(1-q/1.6),r=bvFit(M,W/2+sx,cy+sy,LW*z,LH*z);g.save();g.globalAlpha=al*intro*ecA;g.drawImage(bvTinted(M,'ol',bvc('pvGlow')),r.x,r.y,r.D,r.D);g.restore()}}
    // floor shadow
    g.save();g.globalAlpha=.35*intro;g.filter=`blur(${W*.03}px)`;g.fillStyle='#000';g.beginPath();g.ellipse(W/2,cy+LH*.75,LW*.42*(1+pulse),LW*.06,0,0,7);g.fill();g.restore();
    const z=1+pulse,o={k:1,ox:0,oy:0};g.save();g.globalAlpha=intro;
    if(mv==='glitch'&&on&&fr<.3){const[c,cg]=tmp(65,W,H);cg.clearRect(0,0,W,H);pvExtrude(cg,W,H,M,W/2+sx,cy+sy,LW*z,LH*z,th0,ph0,o);const rr=rng(k*13+3),n=7,a=amp*(1-fr/.3);
      g.save();g.globalCompositeOperation='screen';g.globalAlpha=.55*a;g.filter='hue-rotate(-60deg)';g.drawImage(c,-W*.012*a,0);g.filter='hue-rotate(120deg)';g.drawImage(c,W*.012*a,0);g.restore();
      for(let i=0;i<n;i++){const y0=H*i/n,dx=(rr()-.5)*W*.06*a;g.drawImage(c,0,y0,W,H/n,dx,y0,W,H/n)}}
    else pvExtrude(g,W,H,M,W/2+sx,cy+sy,LW*z,LH*z,th0,ph0,o);
    g.restore();
    if(txt&&tOut>0){const U=Math.min(W,H*.5625),ink=bvContrast(bvc('pvBg1'),['#ffffff','#111111',bvc('pvFace'),bvc('pvGlow')]);g.save();g.globalAlpha=tOut;const ny=cy+LH*.5+U*.2+(1-tOut)*U*.04;
      tx(g,WMt().toUpperCase(),W/2,ny,Math.min(U*.075,fitText(g,WMt().toUpperCase(),W*.7,700)),ink,'center',700,undefined,U*.01);const tg=String(S.bvTag||'').trim();if(tg){g.globalAlpha=tOut*.75;tx(g,tg,W/2,ny+U*.07,U*.034,ink,'center',500)}g.restore()}}};
BGD.bvMatch='#111111';BGD.bvPulse='#0b0b10';SUG.bvMatch={lib:'bvcut',sfx:'thump'};SUG.bvPulse={lib:'bvpulse',sfx:'thump'};
