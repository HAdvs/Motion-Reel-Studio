/* ======================================================================
   Two templates rebuilt from Haitham's reference reels (Dec 2026).
   kcMint  Mint Film      — mint film grade, grain & clouds; BEFORE / AFTER cuts, a font-morph title,
                            iris, light leaks, colour-negative flash, typed captions, bullet list,
                            strip / circle wipes, COMING SOON · STAY TUNED.
   kcEdit  Editorial Grid — paper & charcoal editorial pages: fast product cuts, corner brackets,
                            a 2-column photo grid, big split words, crosshair scatter grid,
                            split screen, a wall of stacked wordmarks, before/after flicker, crop-mark frame.
   Photos come from the Media tab (samples when empty). "Before" = the same photo with generated
   dust, smudges & scratches — or, with "photo pairs", the photo before the "after" one.
   ====================================================================== */
Object.assign(DEF,{kmHead:'Motion Reel Studio / for Creators',kmCaps:'FOR THE CREATOR · EVERY DETAIL MATTERS / ONE CLICK · "NO MORE NOISE" / DESIGNED IN DETAIL · BUILT FOR MOTION / ONE STUDIO · MANY WAYS TO MOVE',
  kmList:'ANIMATE / EDIT / PRESERVE / VARIATIONS / EXPORT',kmBefore:'BEFORE',kmAfter:'AFTER',kmSoon:'COMING SOON',kmTuned:'STAY TUNED',kmUrl:'hadvs.github.io/Motion-Reel-Studio',
  kmBg:'#b5dbd0',kmInk:'#1d2624',kmTone:true,kcPair:false,kcLgCol:false,
  keWords:'THE / STUDIO / MOVES',keTags:'MOTION / SELECTED FOR DETAIL / CONTROLLED / BUILT TO PERFORM / REEL · STUDIO',keNote:'NOISE. / REMOVED / [ 1 CLICK ]',
  keCap:'Motion Reel Studio turns your photos into motion reels in one click and keeps the real texture of every product. No timeline. No plugins. No excess.',
  keInfo:'motion · reel / One click. Motion. / © 2026 / Real texture. · Visible result.',kePaper:'#e8e7e3',keDark:'#323232'});
for(const k of Object.keys(DEF))if(k.startsWith('km')||k.startsWith('ke')||k.startsWith('kc'))if(S[k]===undefined)S[k]=DEF[k];

const KCC={};
const kcE=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3);
/* photo for slot p: pair mode uses p*2 (before) and p*2+1 (after) */
const kcM=(p,before)=>S.kcPair?mi(p*2+(before?0:1)):mi(p);
const kcDirty=before=>before&&!S.kcPair;
/* soft cloud layer for the mint film background */
function kcClouds(W,H){const k='cl'+W+'x'+H;if(KCC[k])return KCC[k];const c=document.createElement('canvas'),w=Math.max(40,Math.round(W/5)),h=Math.max(70,Math.round(H/5));c.width=w;c.height=h;const g=c.getContext('2d'),r=rng(4711);
  for(let i=0;i<70;i++){const x=r()*w,y=r()*h,rad=(.12+r()*.3)*w,lt=r()<.55,gr=g.createRadialGradient(x,y,0,x,y,rad);gr.addColorStop(0,lt?'rgba(255,255,255,.17)':'rgba(40,80,70,.09)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}
  return KCC[k]=c}
/* generated "before" dirt: smudges, haze, specks, scratches, a print — cached per size & seed */
function kcDirtC(w,h,seed){w=Math.max(8,Math.round(w));h=Math.max(8,Math.round(h));const k='d'+w+'x'+h+'|'+seed;if(KCC[k])return KCC[k];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),r=rng(900+seed*131),s=w/720;
  g.fillStyle='rgba(235,230,220,.07)';g.fillRect(0,0,w,h);
  for(let i=0;i<22;i++){const x=r()*w,y=r()*h,rad=(.05+r()*.17)*w,lt=r()<.6,gr=g.createRadialGradient(x,y,0,x,y,rad);gr.addColorStop(0,lt?`rgba(240,236,228,${.18+r()*.2})`:`rgba(30,22,16,${.15+r()*.22})`);gr.addColorStop(.6,lt?'rgba(240,236,228,.08)':'rgba(30,22,16,.06)');gr.addColorStop(1,'rgba(0,0,0,0)');
    g.save();g.translate(x,y);g.scale(1,.5+r()*.9);g.rotate(r()*3);g.translate(-x,-y);g.fillStyle=gr;g.fillRect(x-rad,y-rad,rad*2,rad*2);g.restore()}
  for(let i=0;i<420;i++){const x=r()*w,y=r()*h,rad=(.4+Math.pow(r(),3)*3.2)*s,lt=r()<.7;g.fillStyle=lt?`rgba(255,252,245,${.35+r()*.6})`:`rgba(20,14,10,${.3+r()*.5})`;g.beginPath();g.ellipse(x,y,rad,rad*(.5+r()*.6),r()*3,0,7);g.fill()}
  g.lineCap='round';for(let i=0;i<14;i++){const x=r()*w,y=r()*h,l=(.05+r()*.3)*w,a=r()*Math.PI;g.strokeStyle=`rgba(255,255,255,${.18+r()*.3})`;g.lineWidth=(.5+r()*1.2)*s;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a+.3)*l*.5,y+Math.sin(a+.3)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l);g.stroke()}
  for(let f=0;f<2;f++){const x=(.2+r()*.6)*w,y=(.2+r()*.6)*h,rad=(.05+r()*.05)*w;g.strokeStyle='rgba(240,235,225,.12)';g.lineWidth=1.2*s;for(let i=1;i<14;i++){g.beginPath();g.ellipse(x,y,rad*i/14,rad*i/14*1.35,.4,0,7);g.stroke()}}
  return KCC[k]=c}
function kcDirt(g,x,y,w,h,seed){const c=kcDirtC(Math.min(900,w),Math.min(1600,h),seed%5);g.drawImage(c,x,y,w,h)}
/* mint duotone over a rect */
function kcTone(g,x,y,w,h,light,dark){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(x,y,w,h);
  g.globalCompositeOperation='multiply';g.fillStyle=light;g.fillRect(x,y,w,h);g.globalCompositeOperation='lighten';g.fillStyle=dark;g.fillRect(x,y,w,h);g.restore()}
/* photo with optional dirt; tone = mint grade */
function kcPhoto(g,m,x,y,w,h,z,ox,oy,dirty,seed,tone){coverZ(g,m,x,y,w,h,z||1,ox||0,oy||0);
  if(dirty){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle='rgba(128,120,110,.08)';g.fillRect(x,y,w,h);kcDirt(g,x,y,w,h,seed||0);g.restore()}
  if(tone)kcTone(g,x,y,w,h,mixHex(rfS('kmBg'),'#ffffff',ub()?Math.max(.25,.75-lum(ub())):.25),ub()?bgl(Math.min(.1,lum(ub()))):mixHex(rfS('kmInk'),'#000000',.2))}
function mixHex(a,b,t){const p=h=>[1,3,5].map(i=>parseInt(String(h).slice(i,i+2),16)||0),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')}
/* the wordmark: your logo (or Motion Reel / Studio text), tinted unless "keep logo colours" */
function kcMark(g,x,y,w,ink,a,al,mh){const art=logoArt('#111111');if(!art)return 0;if(mh&&w*art.h/art.w>mh)w=mh*art.w/art.h;const h=w*art.h/art.w;let src=art.c;
  if(!(S.kcLgCol&&logoImg&&!isDefLogo())){const k='mk|'+(lgArtC.k||'')+'|'+ink+'|'+art.w;if(!KCC[k]){const c=document.createElement('canvas');c.width=art.w;c.height=art.h;const cg=c.getContext('2d');cg.drawImage(art.c,0,0);cg.globalCompositeOperation='source-in';cg.fillStyle=ink;cg.fillRect(0,0,c.width,c.height);KCC[k]=c}src=KCC[k]}
  const x0=al==='left'?x:al==='right'?x-w:x-w/2;g.save();if(a!=null)g.globalAlpha*=a;g.drawImage(src,x0,y-h/2,w,h);g.restore();return h}
function kcGrain(g,W,H,t,a){if(!S.paperFx)return;const T=grain()[t%3],r=rng(t*17+3);g.save();g.globalCompositeOperation='overlay';g.globalAlpha=a;g.fillStyle=pat(g,T,W,-r()*256,-r()*256);g.fillRect(0,0,W,H);g.restore()}
function kcWrap(g,s,maxW){const out=[];let line='';String(s).split(/\s+/).forEach(w=>{const t=line?line+' '+w:w;if(g.measureText(t).width>maxW&&line){out.push(line);line=w}else line=t});if(line)out.push(line);return out}
const KCSCR='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>';
function kcScramble(s,p,seed){s=String(s);const n=Math.floor(s.length*Math.max(0,Math.min(1,p)));if(n>=s.length)return s;const r=rng(seed);let o=s.slice(0,n);for(let i=n;i<s.length;i++)o+=s[i]===' '?' ':KCSCR[Math.floor(r()*KCSCR.length)];return o}

/* ====================== 1 · kcMint — Mint Film ====================== */
const KM_SEQ=[['blank',8],['bar',5],['logo',7],
  ['ba',13,{p:0,b:1}],['ba',13,{p:0,b:0,z:1.42,oy:.14}],['ba',15,{p:1,b:1}],['ba',12,{p:1,b:0}],['ba',4,{p:2,b:0}],
  ['morph',24],['iris',4],
  ['ba',6,{p:3,b:1}],['ba',6,{p:3,b:0}],['wash',1,{p:4}],['ba',8,{p:4,b:1}],['ba',4,{p:4,b:0}],['leak',2,{p:4}],['neg',2,{p:4}],
  ['cap',14,{c:0}],['cap',13,{c:1}],['cap',12,{c:2}],['cap',12,{c:3}],['gl',4],['list',15],
  ['cyan',1],['strips',3,{p:5}],['circ',3],
  ['ba',9,{p:5,b:0}],['ba',10,{p:6,b:1}],['ba',10,{p:6,b:0}],['ba',10,{p:7,b:1}],['ba',10,{p:7,b:0}],['ba',10,{p:8,b:1}],['ba',15,{p:8,b:0}],
  ['bigleak',15],['soon',31],['tuned',32],['black',5]];
const KM_SX={bar:'whoosh',logo:'thump',morph:'glitch',iris:'whoosh',wash:'glitch',leak:'glitch',neg:'glitch',cap:'tap',gl:'glitch',cyan:'glitch',strips:'whoosh',circ:'whoosh',bigleak:'whoosh',soon:'thump',tuned:'tap'};
TPL.kcMint={fps:25,pv:.11,exact:1,clean:1,sz:'916',
  build(){const b=Bld();let f=0;KM_SEQ.forEach(([s,n,o],si)=>{o=o||{};for(let j=0;j<n;j++){const ids=[];let m=-1;
      if(o.p!=null){m=kcM(o.p,s==='ba'?!!o.b:s==='wash');ids.push(m)}
      b.push({ph:'km',s,t:f,j,n,si,o,m,sx:j===0?(s==='ba'?(o.b?'tick':'shutter'):KM_SX[s]||null):(s==='list'&&j%3===0?'tick':null)},ids);f++}});return b.T},
  draw(g,W,H,fr){const U=rfU(W,H),cx=W/2,cy=H/2,s=fr.s,j=fr.j,o=fr.o||{},ink=rfS('kmInk'),bg=rfS('kmBg'),tone=S.kmTone!==false,MONO='"IBM Plex Mono",monospace';
    const back=()=>{g.fillStyle=bg;g.fillRect(0,0,W,H);const c=kcClouds(W,H),t=fr.t;g.save();g.globalAlpha=.95;g.drawImage(c,-W*.06+Math.sin(t/37)*W*.03,-H*.06+Math.cos(t/51)*H*.02,W*1.12,H*1.12);g.restore();
      const vg=g.createRadialGradient(cx,cy,H*.2,cx,cy,H*.75);vg.addColorStop(0,'rgba(255,255,255,0)');vg.addColorStop(1,'rgba(30,55,48,.22)');g.fillStyle=vg;g.fillRect(0,0,W,H)};
    const mono=(t,x,y,px,al,col,wt)=>rfTxt(g,t,x,y,px,col||ink,al||'center',wt||500,MONO,px*.04);
    const lbl=t=>mono(t,cx,H*.043,U*.017);
    const box=(m,before,z,oy,seed)=>{const y0=H*.08,h0=H*.82,p=j/Math.max(1,fr.n);kcPhoto(g,m,0,y0,W,h0,(z||1.02)+p*.025,0,oy||0,kcDirty(before),seed,tone)};
    const leak=(k,warm)=>{g.save();g.globalCompositeOperation='screen';let gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,`rgba(255,255,255,${.95*k})`);gr.addColorStop(.45,`rgba(245,240,255,${.7*k})`);gr.addColorStop(.62,`rgba(170,140,255,${.25*k})`);gr.addColorStop(.78,`rgba(255,226,150,${.85*k*warm})`);gr.addColorStop(1,`rgba(255,246,220,${.9*k})`);g.fillStyle=gr;g.fillRect(0,0,W,H);g.restore()};
    const caps=()=>rfList('kmCaps','/');
    const capLines=c=>String(caps()[c%Math.max(1,caps().length)]||'').split('·').map(x=>x.trim());
    const dots=(y,k)=>{for(let i=0;i<3;i++){g.fillStyle=ink;g.globalAlpha=(Math.floor(k/3)%3===i)?1:.85;g.beginPath();g.arc(cx+(i-1)*U*.045,y,U*.0065,0,7);g.fill()}g.globalAlpha=1};
    const capBlock=(c,p,seed)=>{kcMark(g,cx,cy-U*.085,U*.2,ink,1,'',U*.06);const L=capLines(c);L.forEach((t,i)=>mono(kcScramble(t.toUpperCase(),p,seed+i),cx,cy-U*.025+i*U*.026,U*.019));dots(cy-U*.025+L.length*U*.026+U*.02,fr.t)};
    if(s==='black'){g.fillStyle=bgt('#050505');g.fillRect(0,0,W,H);return}
    back();
    if(s==='bar'){if(j===fr.n-1){g.fillStyle=bgt('#120d0f');g.fillRect(0,0,W,H)}else{const p=j/(fr.n-1),x=W*(.66-p*.5),w=W*(.08+p*.5);const gr=g.createLinearGradient(x-w,0,x+w,0);gr.addColorStop(0,'rgba(18,13,15,0)');gr.addColorStop(.25,'rgba(18,13,15,1)');gr.addColorStop(.75,'rgba(18,13,15,1)');gr.addColorStop(1,'rgba(18,13,15,0)');g.fillStyle=gr;g.fillRect(x-w,0,w*2,H)}}
    else if(s==='logo'){kcMark(g,cx,cy,U*.24,ink,1,'',U*.09)}
    else if(s==='ba'){lbl(o.b?rfS('kmBefore'):rfS('kmAfter'));box(fr.m,!!o.b,o.z,o.oy,o.p)}
    else if(s==='wash'){lbl(rfS('kmBefore'));box(fr.m,true,1.02,0,o.p);g.fillStyle='rgba(235,248,244,.72)';g.fillRect(0,0,W,H)}
    else if(s==='leak'){lbl(rfS('kmAfter'));box(fr.m,false,1.05,0,o.p);leak(j?1:.7,1)}
    else if(s==='neg'){lbl(rfS('kmAfter'));coverZ(g,fr.m,0,H*.08,W,H*.82,1.06,0,0);g.save();g.globalCompositeOperation='difference';g.fillStyle='#ffffff';g.fillRect(0,0,W,H);g.globalCompositeOperation='multiply';g.fillStyle=j?'#5cf0b0':'#ffd0c8';g.fillRect(0,0,W,H);g.restore()}
    else if(s==='morph'){if(j<1){g.fillStyle=bgt('#120d0f');g.fillRect(0,0,W,H);return}
      const MF=[['600','"Inter"',0],['500',MONO,1],['400','"Pinyon Script"',0],['400','"Mrs Saint Delafield"',0],['400','"Instrument Serif"',0],['400','"Bodoni Moda"',2]],st=MF[Math.min(MF.length-1,Math.floor((j-1)/4))];
      const L=rfList('kmHead','/'),txt=st[2]===1?L.map(x=>x.toUpperCase()):L,fam=st[1]+',serif';let px=U*(st[2]===1?.03:.058);txt.forEach(t=>{px=Math.min(px,rfFit(g,t,U*.7,px,st[0],fam))});
      g.save();if(st[2]===2){g.translate(cx,cy);g.scale(.82,1);g.translate(-cx,-cy)}txt.forEach((t,i)=>rfTxt(g,t,cx,cy+(i-(txt.length-1)/2)*px*1.02,px,ink,'center',st[0],fam));g.restore();
      if(st[1].includes('Delafield')){g.save();g.globalAlpha=.35;txt.forEach((t,i)=>rfTxt(g,t,cx+U*.006,cy+(i-(txt.length-1)/2)*px*1.02+U*.004,px,ink,'center',st[0],fam));g.restore()}}
    else if(s==='iris'){const gr=g.createRadialGradient(cx,cy,0,cx,cy,H*.7);gr.addColorStop(0,ub()?bgl(Math.min(1,lum(ub())+.12)):'#2fe0c6');gr.addColorStop(1,ub()?bgl(Math.max(0,lum(ub())-.22)):'#0a9e90');g.fillStyle=gr;g.fillRect(0,0,W,H);
      const R=U*(.3+j*.045);g.save();g.beginPath();g.arc(cx,cy,R,0,7);g.clip();back();g.restore();g.strokeStyle='#1d2f78';g.lineWidth=U*.007;g.beginPath();for(let a=0;a<=64;a++){const an=a/64*Math.PI*2,rr=R*(1+.012*Math.sin(an*9+j));a?g.lineTo(cx+Math.cos(an)*rr,cy+Math.sin(an)*rr):g.moveTo(cx+Math.cos(an)*rr,cy+Math.sin(an)*rr)}g.stroke();
      rfList('kmHead','/').forEach((t,i,A)=>mono(t.toUpperCase(),cx,cy+(i-(A.length-1)/2)*U*.03,U*.02,'center',ink,700))}
    else if(s==='cap'){capBlock(o.c,(j+1)/7,fr.si*31+o.c)}
    else if(s==='gl'){const c=3;for(let k=-3;k<=3;k++){g.save();g.globalAlpha=.16;g.translate(k*U*.012,0);kcMark(g,cx,cy-U*.085,U*.2,ink,1,'',U*.06);capLines(c).forEach((t,i)=>mono(t.toUpperCase(),cx,cy-U*.025+i*U*.026,U*.019));g.restore()}
      const x=W*(.62-j*.04),gr=g.createLinearGradient(x-U*.02,0,x+U*.02,0);gr.addColorStop(0,'rgba(30,40,38,0)');gr.addColorStop(.5,'rgba(30,40,38,.75)');gr.addColorStop(1,'rgba(30,40,38,0)');g.fillStyle=gr;g.fillRect(x-U*.02,0,U*.04,H)}
    else if(s==='list'||s==='cyan'){kcMark(g,cx,cy-U*.085,U*.2,ink,1,'',U*.06);const L=rfList('kmList','/'),n=s==='cyan'?L.length:Math.min(L.length,1+Math.floor(j/3)),x0=cx-U*.095;
      for(let i=0;i<n;i++){const y=cy-U*.025+i*U*.024;g.strokeStyle=ink;g.lineWidth=U*.002;g.beginPath();g.arc(x0,y,U*.0065,0,7);g.stroke();g.fillStyle=ink;g.beginPath();g.arc(x0,y,U*.0035,0,7);g.fill();mono(L[i].toUpperCase(),x0+U*.02,y,U*.018,'left')}
      if(s==='cyan'){g.save();g.globalCompositeOperation='multiply';const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,ub()?bgl(.75):'#7fd8cc');gr.addColorStop(1,ub()?bgl(Math.max(.2,lum(ub())-.1)):'#109c90');g.fillStyle=gr;g.fillRect(0,0,W,H);g.restore()}}
    else if(s==='strips'){const p=(j+1)/fr.n;kcPhoto(g,fr.m,0,-H*.12*p,W,H*.42,1.6,-.1,.25,false,0,tone);g.fillStyle=mixHex(bg,'#ffffff',.25);g.fillRect(0,H*.42-H*.12*p,W,H*.06);
      kcPhoto(g,fr.m,0,H*.5+H*.1*(1-p),W,H*.5,1.25,0,-.05,false,0,tone)}
    else if(s==='circ'){const p=(j+1)/fr.n;g.fillStyle='#120d0f';g.beginPath();g.arc(W*1.05,H*.95,H*(.45+p*.75),0,7);g.fill()}
    else if(s==='bigleak'){mono(rfS('kmSoon'),cx,cy,U*.026);const k=j<4?(j+1)/4:j>11?(fr.n-j)/4:1;leak(k,.9);g.fillStyle=`rgba(255,255,255,${.55*k})`;g.fillRect(0,0,W,H);
      if(j>=6&&j<=10){g.save();g.globalAlpha=.6;rfTxt(g,rfS('kmSoon').split(' ').pop(),W*.62,cy,U*.06,'#f2c96a','center',600,MONO);g.restore()}}
    else if(s==='soon'){mono(rfS('kmSoon'),cx,cy,U*.026)}
    else if(s==='tuned'){mono(rfS('kmTuned'),cx,cy-U*.018,U*.026);mono(rfS('kmUrl'),cx,cy+U*.018,U*.02)}
    kcGrain(g,W,H,fr.t,.5)}};
BGP.kcMint='kmBg';BGK.kcMint={kmBg:['c'],kmInk:['i','#b5dbd0']};BGD.kcMint='#b5dbd0';SUG.kcMint={lib:'kcmint',sfx:'tick'};

/* ====================== 2 · kcEdit — Editorial Grid ====================== */
const KE_SEQ=[['dark0',3,{p:0}],['zoom',3,{p:0,b:1,z:2.6,ox:-.06,oy:.16}],['full',2,{p:1,z:1.04}],['bracket',9,{p:1}],['grid6',9],['fullLogo',6,{p:2}],['words',26],['scatter',11],['split2',11,{p:3,q:4}],
  ['gridOver',22,{p:5}],['paperLogo',4],['stack',27],['caption',17,{p:6}],['full',5,{p:6,z:1.06}],['flick',32,{p:7}],['fullText',7,{p:8}],['frame',4,{p:9}],['full',5,{p:9,z:1.1}],['face',11,{p:10}],['endLogo',6],['endInfo',6]];
const KE_G6=[[.55,.09],[.12,.3],[.55,.3],[.12,.52],[.55,.52],[.12,.74],[.55,.74],[.12,.09]],KE_SC=[[.5,.07],[.42,.27],[.73,.27],[.17,.41],[.56,.48],[.83,.56],[.27,.64],[.08,.84]];
const KE_FL=[[0,1],[3,0],[6,1],[14,0],[22,1],[25,0],[27,1],[29,0]];
const keBefore=(s,j)=>s==='zoom'?1:s==='bracket'?j<3:s==='gridOver'?j<10:s==='caption'?j<7:s==='flick'?[...KE_FL].reverse().find(q=>j>=q[0])[1]:0;
const KE_SX={dark0:'tick',zoom:'tick',full:'tick',bracket:'tick',grid6:'tap',fullLogo:'tick',words:'thump',scatter:'tap',split2:'whoosh',gridOver:'tick',paperLogo:'tick',stack:'whoosh',caption:'tick',flick:'tick',fullText:'tick',frame:'tick',face:'tick',endLogo:'thump',endInfo:'tick'};
TPL.kcEdit={fps:30,pv:.2,exact:1,clean:1,sz:'916',
  build(){const b=Bld();let f=0;KE_SEQ.forEach(([s,n,o])=>{o=o||{};for(let j=0;j<n;j++){const ids=[];let m=-1,m2=-1;const bf=!!keBefore(s,j);
      if(o.p!=null){m=kcM(o.p,bf);ids.push(m)}if(o.q!=null){m2=kcM(o.q,false);ids.push(m2)}
      if(s==='grid6')KE_G6.forEach((_,i)=>{if(j>=i)ids.push(mi(2+i))});if(s==='scatter')KE_SC.forEach((_,i)=>{if(j>=i*1.3)ids.push(mi((10+i*2)%12))});
      const flip=s==='flick'&&KE_FL.some(q=>q[0]===j&&j>0),row=s==='stack'&&j%4===0&&j<20,cell=(s==='grid6'&&j<8)||(s==='scatter'&&j%2===0&&j<11);
      b.push({ph:'ke',s,t:f,j,n,o,m,m2,bf,sx:j===0?KE_SX[s]||null:(flip||row||cell||(s==='bracket'&&j===3)||(s==='face'&&(j===2||j===6)))?'tick':null},ids);f++}});return b.T},
  draw(g,W,H,fr){const U=rfU(W,H),cx=W/2,cy=H/2,s=fr.s,j=fr.j,o=fr.o||{},P=rfS('kePaper'),D=rfS('keDark'),SANS='"Inter",'+UI,K=c=>bgi(c,'#e8e7e3');
    const T=rfList('keTags','/'),tg=i=>String(T[i%Math.max(1,T.length)]||'').toUpperCase();
    const micro=(t,x,y,col,al,px)=>rfTxt(g,String(t).toUpperCase(),x,y,px||U*.0118,col,al||'left',500,SANS,U*.0006);
    const tick=(x,y,col)=>{g.fillStyle=col;g.fillRect(x,y-U*.007,U*.0028,U*.014)};
    const photo=(m,x,y,w,h,z,ox,oy,dirty)=>kcPhoto(g,m,x,y,w,h,z,ox,oy,dirty,o.p||0,false);
    const full=(z,ox,oy)=>photo(fr.m,0,0,W,H,z||1.04,ox,oy,fr.bf);
    const paper=()=>{g.fillStyle=P;g.fillRect(0,0,W,H)},dark=()=>{g.fillStyle=D;g.fillRect(0,0,W,H)};
    const head=(col)=>{micro(tg(3),W*.07,H*.04,col);micro('[ 001 ]',W*.56,H*.04,col,'center');micro(tg(1),W*.93,H*.04,col,'right')};
    const foot=(col,left)=>{micro(left||'[ '+new Date().getFullYear()+' ]',W*.07,H*.965,col);const f=tg(4).split('·').map(x=>x.trim());micro(f[0]||'',W*.74,H*.965,col,'right');micro(f[1]||'',W*.93,H*.965,col,'right')};
    const p=j/Math.max(1,fr.n);
    if(s==='dark0'){g.fillStyle='#111';g.fillRect(0,0,W,H);photo(fr.m,0,0,W,H,1.18+p*.05,0,0,false);const vg=g.createRadialGradient(cx,cy*.95,U*.12,cx,cy,U*.62);vg.addColorStop(0,'rgba(10,10,10,0)');vg.addColorStop(1,'rgba(14,14,14,1)');g.fillStyle=vg;g.fillRect(0,0,W,H)}
    else if(s==='zoom'){full(o.z+p*.1,o.ox,o.oy)}
    else if(s==='full'){full((o.z||1.04)+p*.03)}
    else if(s==='bracket'){full(j<3?1.06:1.16+p*.04,0,j<3?0:.03);const x=W*.1,y=H*.06,h=H*.38;g.strokeStyle='rgba(30,30,30,.8)';g.lineWidth=U*.0018;g.beginPath();g.moveTo(x+U*.06,y);g.lineTo(x,y);g.lineTo(x,y+h);g.lineTo(x+U*.15,y+h);g.stroke();
      rfList('keNote','/').forEach((t,i)=>micro(t,W*.3+i*U*.03,H*.06+i*U*.016,'#1a1a1a'))}
    else if(s==='grid6'){paper();KE_G6.forEach((q,i)=>{if(j<i)return;const x=W*q[0],y=H*q[1],w=W*.2,h=H*.155;photo(mi(2+i),x,y,w,h,1.1,0,0,false);g.save();g.translate(x-U*.018,y+h);g.rotate(-Math.PI/2);micro('[ 0'+(i+1)+' ]',0,0,K('#555'),'left',U*.009);g.restore()})}
    else if(s==='fullLogo'){full(1.05+p*.04);g.strokeStyle='rgba(20,20,20,.7)';g.lineWidth=U*.0018;g.strokeRect(W*.6,H*.13,W*.25,H*.1);rfList('keNote','/').forEach((t,i)=>micro(t,W*.6,H*.06+i*U*.016,'#1a1a1a'));kcMark(g,W*.93,H*.95,W*.16,'#222',1,'right',H*.03)}
    else if(s==='words'){dark();const Wd=rfList('keWords','/').map(x=>x.toUpperCase()),px=U*.072,col='#ececec';
      if(j>=0&&Wd[0])rfTxt(g,Wd[0],W*.07,H*.12,px,col,'left',400,SANS);if(j>=2&&Wd[1])rfTxt(g,Wd[1],W*.93,H*.12,Math.min(px,rfFit(g,Wd[1],W*.55,px,400,SANS)),col,'right',400,SANS);if(j>=4&&Wd[2])rfTxt(g,Wd[2],W*.07,H*.335,px,col,'left',400,SANS);
      if(j>=6){const c2='#bdbdbd';tick(W*.075,H*.187,c2);micro(tg(0),W*.085,H*.187,c2);micro(tg(1),W*.93,H*.187,c2,'right');tick(W*.075,H*.41,c2);micro(tg(2),W*.085,H*.41,c2);tick(W*.4,H*.655,c2);micro(tg(3),W*.41,H*.655,c2);foot('#9a9a9a')}}
    else if(s==='scatter'){paper();g.strokeStyle=K('rgba(0,0,0,.09)');g.lineWidth=U*.0015;g.beginPath();[.3,.6,.82].forEach(x=>{g.moveTo(W*x,0);g.lineTo(W*x,H)});[.2,.4,.6,.8].forEach(y=>{g.moveTo(0,H*y);g.lineTo(W,H*y)});g.stroke();
      g.strokeStyle=K('rgba(0,0,0,.45)');[.3,.6,.82].forEach(x=>[.2,.4,.6,.8].forEach(y=>{const a=U*.008;g.beginPath();g.moveTo(W*x-a,H*y);g.lineTo(W*x+a,H*y);g.moveTo(W*x,H*y-a);g.lineTo(W*x,H*y+a);g.stroke()}));
      KE_SC.forEach((q,i)=>{if(j<i*1.3)return;const w=W*.14,h=W*.16,x=W*q[0]-w/2,y=H*q[1]-h/2;photo(mi((10+i*2)%12),x,y,w,h,1.15,0,0,false);micro('[ 0'+(i+1)+' ]',x,y-U*.012,K('#444'),'left',U*.009)})}
    else if(s==='split2'){photo(fr.m,0,0,W,H/2,1.05+p*.04,0,0,false);photo(fr.m2,0,H/2,W,H/2,1.05+p*.04,0,0,false);g.fillStyle=P;g.fillRect(0,H/2-U*.002,W,U*.004);micro('[ 001 ]',W*.07,H*.465,'#f2f2f2');micro('[ '+tg(0)+' ]',W*.93,H*.465,'#f2f2f2','right')}
    else if(s==='gridOver'){full((fr.bf?1.06:1.1)+p*.05);g.strokeStyle='rgba(255,255,255,.14)';g.lineWidth=U*.0015;g.beginPath();[.33,.66].forEach(x=>{g.moveTo(W*x,0);g.lineTo(W*x,H)});[.25,.5,.75].forEach(y=>{g.moveTo(0,H*y);g.lineTo(W,H*y)});g.stroke();
      micro('[ '+tg(2)+' ]',W*.36,H*.52,'#eee');micro(fr.bf?'[ BEFORE ]':'[ AFTER ]',W*.93,H*.27,'#eee','right')}
    else if(s==='paperLogo'){paper();head(K('#333'));g.fillStyle=K('rgba(0,0,0,.25)');g.fillRect(0,H*.835,W,U*.0015);kcMark(g,cx,H*.905,W*.86,K('#151515'),1,'',H*.1)}
    else if(s==='stack'){dark();head('#bbb');const rows=5,rh=H*.185;for(let i=0;i<rows;i++){const a=j-i*4;if(a<0)continue;const k=kcE(a/3),y=H*.9-i*rh,xo=(1-k)*W*.35;
        g.save();g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=U*.0015;g.setLineDash([U*.01,U*.004,U*.002,U*.006]);g.beginPath();g.moveTo(0,y+rh*.27);g.lineTo(W,y+rh*.27);g.moveTo(0,y-rh*.25);g.lineTo(W,y-rh*.25);g.stroke();g.restore();
        kcMark(g,W*.06+xo,y,W*.86,'#f0f0f0',k,'left',rh*.4)}}
    else if(s==='caption'){paper();photo(fr.m,0,0,W,H*.6,1.04+p*.04,0,0,fr.bf);tick(W*.07,H*.63,K('#222'));micro(tg(2)==='CONTROLLED'?'NOISE. DUST. SCRATCH.':tg(2),W*.08,H*.63,K('#222'));micro(fr.bf?'[ BEFORE ]':'[ AFTER ]',W*.93,H*.63,K('#222'),'right');
      g.font=`500 ${U*.0135}px ${SANS}`;kcWrap(g,rfS('keCap'),W*.62).slice(0,3).forEach((l,i)=>rfTxt(g,l,W*.07,H*.89+i*U*.019,U*.0135,K('#1a1a1a'),'left',500,SANS))}
    else if(s==='flick'){full(1.05+p*.06);micro(fr.bf?'[ BEFORE ]':'[ AFTER ]',W*.07,H*.965,'#f0f0f0');micro(tg(0),W*.93,H*.965,'#f0f0f0','right')}
    else if(s==='fullText'){full(1.05+p*.06);g.font=`500 ${U*.0105}px ${SANS}`;kcWrap(g,rfS('keCap'),W*.3).slice(0,5).forEach((l,i)=>rfTxt(g,l.toUpperCase(),W*.62,H*.33+i*U*.015,U*.0105,'#f2f2f2','left',500,SANS));micro(tg(3),W*.08,H*.62,'#f2f2f2');micro(tg(1),W*.93,H*.94,'#f2f2f2','right')}
    else if(s==='frame'){paper();kcMark(g,W*.07,H*.05,W*.17,K('#151515'),1,'left',H*.025);micro(fr.bf?'[ BEFORE ]':'[ AFTER ]',W*.93,H*.05,K('#333'),'right');const w=W*.53,h=H*.45,x=cx-w/2,y=cy-h/2+H*.02;photo(fr.m,x,y,w,h,1.05,0,0,false);
      g.fillStyle=K('#111');[[x-U*.02,y-U*.02],[x+w+U*.017,y-U*.02],[x-U*.02,y+h-U*.012],[x+w+U*.017,y+h-U*.012]].forEach(([a,b2])=>g.fillRect(a,b2,U*.003,U*.03));foot(K('#333'),' ')}
    else if(s==='face'){const z=j>=2&&j<6?2.3:1.06+p*.03;full(z,0,j>=2&&j<6?-.12:0);micro(tg(3),W*.08,H*.6,'#f2f2f2');micro('[ '+tg(0)+' ]',W*.66,H*.6,'#f2f2f2');kcMark(g,W*.07,H*.955,W*.13,'#f2f2f2',.9,'left',H*.022)}
    else if(s==='endLogo'){paper();kcMark(g,cx,cy,W*.42,K('#151515'),1,'',H*.06)}
    else if(s==='endInfo'){const dk=j<3;dk?dark():paper();const col=dk?'#eeeeee':K('#151515'),sub=dk?'#cfcfcf':K('#333');g.strokeStyle=dk?'rgba(255,255,255,.12)':K('rgba(0,0,0,.08)');g.lineWidth=U*.0015;g.beginPath();[.33,.66].forEach(x=>{g.moveTo(W*x,0);g.lineTo(W*x,H)});g.moveTo(0,cy+U*.03);g.lineTo(W,cy+U*.03);g.stroke();
      const mw=W*.42,mh=kcMark(g,cx,cy,mw,col,1,'',H*.06),I=rfList('keInfo','/'),y0=cy+mh/2+U*.04;const put=(t,x,y,al)=>String(t||'').split('·').forEach((l,i)=>rfTxt(g,l.trim(),x,y+i*U*.016,U*.0115,sub,al,500,SANS));
      put(I[0],cx-mw/2,y0,'left');put(I[1],cx+mw/2,y0,'right');put(I[2],cx-mw/2,y0+U*.05,'left');put(I[3],cx+mw/2,y0+U*.04,'right')}
    kcGrain(g,W,H,fr.t,.22)}};
BGP.kcEdit='kePaper';BGK.kcEdit={kePaper:['c'],keDark:['t']};MAT.kcEdit=1;BGD.kcEdit='#e8e7e3';SUG.kcEdit={lib:'kcedit',sfx:'tick'};

ORDER.push('kcMint','kcEdit');NEED.kcMint=9;NEED.kcEdit=12;
TN.kcMint={en:['Mint Film','A mint film grade with grain and clouds: before / after cuts of your photos, a font-morph title, iris, light leaks, a colour-negative flash, typed captions, a bullet list and a coming-soon end.'],
  ar:['فيلم النعناع','تلوين سينمائي بالنعناع مع حبيبات وسُحب: لقطات قبل / بعد لصورك، عنوان يتبدّل خطّه، فتحة دائرية، تسريب ضوء، وميض سالب ملوّن، عبارات تُكتب، قائمة نقاط، وخاتمة «قريباً».']};
TN.kcEdit={en:['Editorial Grid','Paper and charcoal editorial pages: fast product cuts, corner brackets, a photo grid, big split words, a crosshair scatter grid, split screen, a wall of stacked logos, before / after flicker and a crop-mark frame.'],
  ar:['شبكة تحريرية','صفحات تحريرية بالورق والفحمي: لقطات منتج سريعة، أقواس زوايا، شبكة صور، كلمات كبيرة موزعة، شبكة متقاطعة بصور متناثرة، شاشة مقسومة، جدار من الشعار المتكرر، وميض قبل / بعد وإطار بعلامات القص.']};
TN.kcmint={en:['Mint Film',''],ar:['فيلم النعناع','']};TN.kcedit={en:['Editorial Grid',''],ar:['شبكة تحريرية','']};
LIB.push({k:'kcmint',n:'Mint Film'},{k:'kcedit',n:'Editorial Cut'});
FS.push(['brand','editorial','kmHead','text','kcMint'],['brand','editorial','kmCaps','text','kcMint'],['brand','editorial','kmList','text','kcMint'],['brand','editorial','kmBefore','text','kcMint'],['brand','editorial','kmAfter','text','kcMint'],
  ['brand','editorial','kmSoon','text','kcMint'],['brand','editorial','kmTuned','text','kcMint'],['brand','editorial','kmUrl','text','kcMint'],['brand','colour','kmBg','color','kcMint'],['brand','colour','kmInk','color','kcMint'],['brand','colour','kmTone','check','kcMint'],
  ['brand','editorial','keWords','text','kcEdit'],['brand','editorial','keTags','text','kcEdit'],['brand','editorial','keNote','text','kcEdit'],['brand','editorial','keCap','text','kcEdit'],['brand','editorial','keInfo','text','kcEdit'],
  ['brand','colour','kePaper','color','kcEdit'],['brand','colour','keDark','color','kcEdit'],['brand','colour','kcPair','check','kcMint kcEdit'],['brand','colour','kcLgCol','check','kcMint kcEdit']);
Object.assign(L.en,{f_kmHead:'Here: morphing title ( / between lines)',f_kmCaps:'Here: captions ( / between captions, · between lines)',f_kmList:'Here: bullet list ( / between items)',f_kmBefore:'Here: “before” label',f_kmAfter:'Here: “after” label',
  f_kmSoon:'Here: coming-soon line',f_kmTuned:'Here: last line',f_kmUrl:'Here: website',f_kmBg:'Mint background',f_kmInk:'Ink',f_kmTone:'Mint film grade on photos',
  f_keWords:'Here: three big words ( / between)',f_keTags:'Here: small labels ( / between, · splits the footer)',f_keNote:'Here: note next to the bracket ( / between lines)',f_keCap:'Here: paragraph under the photo',f_keInfo:'Here: end info columns ( / between, · new line)',
  f_kePaper:'Paper',f_keDark:'Charcoal',f_kcPair:'Photo pairs: before = one photo, after = the next one',f_kcLgCol:'Keep the uploaded logo colours'});
Object.assign(L.ar,{f_kmHead:'هنا العنوان المتبدّل ( / بين السطور)',f_kmCaps:'هنا العبارات ( / بين العبارات، · بين السطرين)',f_kmList:'هنا قائمة النقاط ( / بين العناصر)',f_kmBefore:'هنا كلمة «قبل»',f_kmAfter:'هنا كلمة «بعد»',
  f_kmSoon:'هنا عبارة «قريباً»',f_kmTuned:'هنا السطر الأخير',f_kmUrl:'هنا الموقع',f_kmBg:'خلفية النعناع',f_kmInk:'لون الحبر',f_kmTone:'تلوين الصور بالنعناع السينمائي',
  f_keWords:'هنا الكلمات الثلاث الكبيرة ( / بينها)',f_keTags:'هنا العناوين الصغيرة ( / بينها، · تقسم التذييل)',f_keNote:'هنا الملاحظة بجانب القوس ( / بين السطور)',f_keCap:'هنا الفقرة تحت الصورة',f_keInfo:'هنا أعمدة معلومات الخاتمة ( / بينها، · سطر جديد)',
  f_kePaper:'الورق',f_keDark:'الفحمي',f_kcPair:'أزواج صور: «قبل» صورة و«بعد» الصورة التالية',f_kcLgCol:'احتفظ بألوان الشعار المرفوع'});
