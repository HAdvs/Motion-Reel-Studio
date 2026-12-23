/* ======================================================================
   flash      — eight hard cuts, six frames each (48 f @30, 3:4), a brand
                stationery reel: card wall, photos, headline, cards.
   brandfolio — a studio portfolio reel (354 f @24): typed title on a
                faint grid, then for each project a name card and a strip
                of three images on black.
   Every colour, line of text and image is a field or a media slot.
   ====================================================================== */
const SCR='"Pinyon Script","Great Vibes",cursive',CRM='"Cormorant Garamond",Georgia,serif';
const elc=k=>S[k]||DEF[k];
function flower(g,x,y,r,col,al){g.save();g.globalAlpha*=al==null?1:al;g.fillStyle=col;for(let i=0;i<5;i++){const a=i/5*Math.PI*2-Math.PI/2;g.beginPath();g.ellipse(x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,r*.48,r*.34,a,0,7);g.fill()}
  g.globalCompositeOperation='destination-out';g.beginPath();g.arc(x,y,r*.22,0,7);g.fill();g.restore()}
function wrapLines(g,s,maxW,font){g.save();g.font=font;const out=[];let cur='';String(s||'').split(/\s+/).filter(Boolean).forEach(w=>{const t=cur?cur+' '+w:w;if(g.measureText(t).width>maxW&&cur){out.push(cur);cur=w}else cur=t});if(cur)out.push(cur);g.restore();return out}
function elCard(g,x,y,w,h,col,ink,type,img){if(col){g.fillStyle=col;g.fillRect(x,y,w,h)}if(img){drawCoverImg(g,img,x,y,w,h);return}const sm=w*.052,words=String(elc('elTop')).split('·').map(s=>s.trim()).filter(Boolean);
  if(type===0){words.forEach((s,i)=>tx(g,s.toUpperCase(),x+w*(.14+i*.36),y+h*(.12+i*.045),sm,ink,'center',500,CRM,sm*.05));
    const L=String(elc('elThanks')).split(/\s+/);tx(g,L[0]||'',x+w*.45,y+h*.43,w*.17,ink,'center',400,SCR);tx(g,L.slice(1).join(' '),x+w*.55,y+h*.53,w*.17,ink,'center',400,SCR);flower(g,x+w*.5,y+h*.66,w*.035,ink)}
  else{flower(g,x+w*.5,y+h*.2,w*.035,ink);const ws=String(elc('elMsg')).toUpperCase().split(/\s+/).filter(Boolean),n=Math.ceil(ws.length/2);
    ws.forEach((s,i)=>{const r=i<n?0:1,k=r?i-n:i,m=r?ws.length-n:n;tx(g,s,x+w*(.12+.76*(m>1?k/(m-1):.5)),y+h*(.5+r*.09+k*.025),sm,ink,'center',500,CRM)})}}

/* ---- mockups: designs printed onto generated product photos (1080×1440 space) ---- */
const SLOT={};const imgHid=k=>!!(S.imgOff&&S.imgOff[k]),imgSetOff=(k,v)=>{const o=Object.assign({},S.imgOff);if(v)o[k]=1;else delete o[k];S.imgOff=o};
function warpQuad(g,src,q,N){N=N||12;const sw=src.width,sh=src.height,P=(u,v)=>[(1-v)*((1-u)*q[0][0]+u*q[1][0])+v*((1-u)*q[3][0]+u*q[2][0]),(1-v)*((1-u)*q[0][1]+u*q[1][1])+v*((1-u)*q[3][1]+u*q[2][1])];
  const tri=(s0,s1,s2,d0,d1,d2)=>{const cx=(d0[0]+d1[0]+d2[0])/3,cy=(d0[1]+d1[1]+d2[1])/3,ex=p=>[p[0]+(p[0]-cx)*.02,p[1]+(p[1]-cy)*.02];g.save();g.beginPath();const a=ex(d0),b=ex(d1),c=ex(d2);g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.closePath();g.clip();
    const den=(s1[0]-s0[0])*(s2[1]-s0[1])-(s2[0]-s0[0])*(s1[1]-s0[1]);if(Math.abs(den)<1e-9){g.restore();return}
    const m11=((d1[0]-d0[0])*(s2[1]-s0[1])-(d2[0]-d0[0])*(s1[1]-s0[1]))/den,m12=((d2[0]-d0[0])*(s1[0]-s0[0])-(d1[0]-d0[0])*(s2[0]-s0[0]))/den,m21=((d1[1]-d0[1])*(s2[1]-s0[1])-(d2[1]-d0[1])*(s1[1]-s0[1]))/den,m22=((d2[1]-d0[1])*(s1[0]-s0[0])-(d1[1]-d0[1])*(s2[0]-s0[0]))/den;
    g.transform(m11,m21,m12,m22,d0[0]-m11*s0[0]-m12*s0[1],d0[1]-m21*s0[0]-m22*s0[1]);g.drawImage(src,0,0);g.restore()};
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u0=i/N,u1=(i+1)/N,v0=j/N,v1=(j+1)/N,s00=[u0*sw,v0*sh],s10=[u1*sw,v0*sh],s01=[u0*sw,v1*sh],s11=[u1*sw,v1*sh],d00=P(u0,v0),d10=P(u1,v0),d01=P(u0,v1),d11=P(u1,v1);tri(s00,s10,s11,d00,d10,d11);tri(s00,s11,s01,d00,d11,d01)}}
function face(w,h,fn,img,col){const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);const g=c.getContext('2d');if(img){if(col){g.fillStyle=col;g.fillRect(0,0,c.width,c.height)}drawCoverImg(g,img,0,0,c.width,c.height)}else fn(g,c.width,c.height);return c}
const MKS={};
/* the eight cuts: card wall, photo, photo, photo, photo, headline photo, photo, cards — no logo of its own */
const ELS=6,ELP={1:0,2:3,3:2,4:4,5:1,6:5};
TPL.flash={fps:30,pv:.35,exact:1,clean:1,sz:'34',
  build(){const b=Bld();for(let f=0;f<48;f++){const k=Math.floor(f/ELS),ph=ELP[k];b.push({ph:'el',t:f,k,sx:f%ELS===0?'shutter':null},ph==null||(k===5&&SLOT.elPh)?[]:[mi(ph)])}return b.T},
  draw(g,W,H,fr){const k=fr.k,ink=elc('elInk'),U=Math.min(W,H*.75);
    if(k===0){g.fillStyle=elc('elDark');g.fillRect(0,0,W,H);g.save();g.translate(W*.47,H*.53);g.rotate(.4);const cw=U*.4,chh=U*.56,gp=U*.03;
      for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const x=i*(cw+gp)-cw/2+(j%2?0:0),y=j*(chh+gp)-chh/2,c=(i+j)&1;elCard(g,x,y,cw,chh,c?elc('elCard2'):elc('elCard1'),c?elc('elCard1'):ink,((i+j*3)&2)?1:0,SLOT[c?'elImgB':'elImgA'])}g.restore()}
    else if(k===5){if(SLOT.elPh)drawCoverImg(g,SLOT.elPh,0,0,W,H);else coverZ(g,mi(ELP[5]),0,0,W,H,1,0,0);const f=`500 ${U*.026}px ${CRM}`,L=wrapLines(g,String(elc('elHead')).toUpperCase(),U*.34,f);L.forEach((s,i)=>tx(g,s,W/2,H*.255+i*U*.032,U*.026,elc('elHeadInk'),'center',500,CRM,U*.001))}
    else if(k===7){g.fillStyle=elc('elSlate');g.fillRect(0,0,W,H);const card=(cx,cy,w,h,r,fill,fn)=>{g.save();g.translate(cx,cy);g.rotate(r);g.shadowColor='rgba(20,30,40,.28)';g.shadowBlur=U*.03;g.shadowOffsetY=U*.012;g.fillStyle=fill;g.fillRect(-w/2,-h/2,w,h);g.shadowColor='transparent';fn(w,h);g.restore()};
      const cream=elc('elCard1');
      card(W*.41,H*.28,U*.47,U*.35,-.045,cream,(w,h)=>{if(SLOT.elC1){drawCoverImg(g,SLOT.elC1,-w/2,-h/2,w,h);return}g.strokeStyle=ink;g.lineWidth=U*.004;g.strokeRect(-w/2+U*.012,-h/2+U*.012,w-U*.024,h-U*.024);tx(g,elc('elTag'),0,0,U*.034,ink,'center',500,CRM)});
      card(W*.47,H*.7,U*.5,U*.3,.06,cream,(w,h)=>{if(SLOT.elC3){drawCoverImg(g,SLOT.elC3,-w/2,-h/2,w,h);return}for(let i=0;i<8;i++){const r=Math.floor(i/4),c=i%4;flower(g,-w*.33+c*w*.2,-h*.2+r*h*.27,w*.055,i<3?ink:'#ffffff',i<3?.92:.95)}tx(g,elc('elStamp'),0,h*.36,U*.019,ink,'center',500,CRM)});
      card(W*.69,H*.48,U*.48,U*.36,-.06,ink,(w,h)=>{if(SLOT.elC2){drawCoverImg(g,SLOT.elC2,-w/2,-h/2,w,h);return}tx(g,String(elc('elClub')).toUpperCase(),-w*.4,-h*.38,U*.017,'#f3e9e2','left',500,CRM,U*.001);
        const L=wrapLines(g,elc('elClubTx'),w*.42,`500 ${U*.016}px ${CRM}`);L.forEach((s,i)=>tx(g,s,w*.44,h*.2+i*U*.02,U*.016,'#f3e9e2','right',500,CRM))})}
    else coverZ(g,mi(ELP[k]),0,0,W,H,1,0,0)}};
BGD.flash='#e8e2dd';SUG.flash={lib:'',sfx:'shutter'};

/* ---------------- brandfolio ---------------- */
const BF={N:354,name:[46,74,102,131,159,187,215,243,271,299,327],strip:[60,88,116,144,172,200,228,256,284,312,340]};
const BFF=[{f:'"Bodoni Moda",serif',w:400,up:1,ls:.04},{f:'"Comfortaa","Inter",sans-serif',w:500,lo:1},{f:`"Inter",${UI}`,w:400},{f:CRM,w:500},{f:'"Great Vibes",cursive',w:400,sc:1},{f:'"Bodoni Moda",serif',w:400,up:1},
  {f:'"Syne","Inter",sans-serif',w:500,lo:1},{f:'"Syne","Inter",sans-serif',w:800,lo:1},{f:CRM,w:400,up:1,ls:.12},{f:'"Comfortaa","Inter",sans-serif',w:400,lo:1},{f:OSW,w:600,up:1}];
const bfP=k=>{const s=String(S['bfP'+(k+1)]||DEF['bfP'+(k+1)]||'').split(/—|–|\|/);return{n:(s[0]||'').trim(),c:(s[1]||'').trim()}};
TPL.brandfolio={fps:24,pv:.2,exact:1,clean:1,
  build(){const b=Bld(),hit={5:'tap',18:'tap',33:'tick'};BF.name.forEach(f=>hit[f]='thump');BF.strip.forEach(f=>hit[f]='whoosh');
    for(let f=0;f<BF.N;f++){let k=-1,st=0;BF.name.forEach((s,i)=>{if(f>=s)k=i});if(k>=0&&f>=BF.strip[k])st=1;b.push({ph:'bf',t:f,k,st,sx:hit[f]||null},st?[3*k,3*k+1,3*k+2].map(mi):[])}return b.T},
  draw(g,W,H,fr){const f=fr.t,U=Math.min(W,H*.5625),lab=U*.0185;
    if(f<46){const bg=elc('bfLight'),ink=elc('bfInk');g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle='rgba(0,0,0,.055)';g.lineWidth=Math.max(1,W*.003);g.beginPath();
      [.225,.772].forEach(x=>{g.moveTo(W*x,0);g.lineTo(W*x,H)});[.365,.377,.621,.634].forEach(y=>{g.moveTo(0,H*y);g.lineTo(W,H*y)});g.stroke();
      g.strokeStyle='rgba(0,0,0,.03)';g.lineWidth=1;g.beginPath();[.013,.212,.238,.759,.785,.987].forEach(x=>{g.moveTo(W*x,0);g.lineTo(W*x,H)});[.01,.355,.387,.611,.644,.99].forEach(y=>{g.moveTo(0,H*y);g.lineTo(W,H*y)});g.stroke();
      tx(g,elc('bfStudio'),W/2,H*.2745,lab,ink,'center',500);tx(g,elc('bfLoc'),W/2,H*.7235,lab,ink,'center',500);
      if(f>=5){const w1=elc('bfW1'),w2=elc('bfW2'),px=Math.min(W*.12,fitText(g,elc('bfW1')+elc('bfW2'),W*.43,400,'"Instrument Serif",serif')),full=w1+w2;g.save();g.font=`400 ${px}px "Instrument Serif",serif`;const fw=g.measureText(full).width;g.restore();
        tx(g,f>=18?full:w1,W/2-fw/2,H*.5,px,ink,'left',400,'"Instrument Serif",serif');if(f>=33)tx(g,yr()+'©',W/2,H*.5415,lab*.95,'#9a9a9a','center',400)}}
    else{g.fillStyle=bgOf();g.fillRect(0,0,W,H);const k=fr.k,P=bfP(k),st=BFF[k%BFF.length];
      tx(g,elc('bfStudio'),W/2,H*.2745,lab,'#f2f2f2','center',500);tx(g,yr()+'©',W/2,H*.2977,lab*.95,'#8a8a8a','center',400);
      tx(g,P.c,W/2,H*.7035,lab,'#f2f2f2','center',500);tx(g,elc('bfSub'),W/2,H*.7245,lab*.95,'#8a8a8a','center',400);
      if(!fr.st){let s=P.n;if(st.up)s=s.toUpperCase();if(st.lo)s=s.toLowerCase();const px=Math.min(st.sc?W*.14:W*.095,fitText(g,s,st.sc?W*.52:W*.44,st.w,st.f));tx(g,s,W/2,H*.5,px,'#ffffff','center',st.w,st.f,px*(st.ls||0))}
      else{const cw=W*.392,ch=H*.29,gp=W*.0139,y=H*.5-ch/2;[[-1,1],[0,0],[1,2]].forEach(([p,o])=>coverZ(g,mi(3*k+o),W/2-cw/2+p*(cw+gp),y,cw,ch,1,0,0))}}}};
BGD.brandfolio='#000000';SUG.brandfolio={lib:'brandfolio',sfx:'tick'};
ORDER.push('flash','brandfolio');
