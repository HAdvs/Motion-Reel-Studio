/* ======================================================================
   Five templates rebuilt from the second set of references.
   Frame numbers are the reference frame numbers, so the reference sound
   lines up frame for frame. Every frame that carries a sound event has sx.
   ====================================================================== */
const WMt=()=>((S.t1||'')+(S.t2||'')).trim()||'Brand';
function coverZ(g,i,x,y,w,h,z,ox,oy){
  const m=media[i];if(!m||!m.w){g.fillStyle='#2a2a2a';g.fillRect(x,y,w,h);return}
  z=z||1;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
  const zw=w*z,zh=h*z,cx0=x+w/2+(ox||0)*w,cy0=y+h/2+(oy||0)*h;cover(g,m,cx0-zw/2,cy0-zh/2,zw,zh);g.restore();
}
function mono(g,x,y,w,h){g.save();g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(x,y,w,h);g.globalCompositeOperation='multiply';g.globalAlpha=.08;g.fillStyle='#000';g.fillRect(x,y,w,h);g.restore()}
function tx(g,s,x,y,px,col,al,wt,fam,ls){g.save();g.font=`${wt||500} ${px}px ${fam||'"Inter",'+UI}`;g.fillStyle=col;g.textAlign=al||'left';g.textBaseline='middle';g.direction='ltr';
  if(ls){try{g.letterSpacing=ls+'px'}catch(e){}}g.fillText(s,x,y);g.restore()}
function wmFit(g,cx0,cy,w,col,wt){
  if(logoImg){const CWd=g.canvas.width,CHd=g.canvas.height,asp=logoImg.height/logoImg.width;let w2=Math.min(w,CWd*.46);if(w2*asp>CHd*.13)w2=CHd*.13/asp;const h=w2*asp;g.drawImage(logoImg,cx0-w2/2,cy-h/2,w2,h);return}
  const s=WMt().toUpperCase();g.save();g.font=`${wt||700} 100px "Inter",${UI}`;try{g.letterSpacing='-2px'}catch(e){}
  const mw=g.measureText(s).width,px=100*w/Math.max(1,mw);g.font=`${wt||700} ${px}px "Inter",${UI}`;try{g.letterSpacing=(-px*.02)+'px'}catch(e){}
  g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.direction='ltr';g.fillText(s,cx0,cy);g.restore()}
const slkL=()=>String(S.slL||'').split('·').map(s=>s.trim()).filter(Boolean);
const lab=(k)=>{const a=slkL();return (a.length?a[k%a.length]:'').toUpperCase()};

/* 8 — Split (two halves, alternating cuts every 6 frames) */
const SPLIT=[[0,'F',0],[6,'T',1],[12,'B',2],[18,'T',3],[24,'B',4],[30,'T','=B'],[36,'T',5],[42,'B',6],[48,'T',7],[54,'B',8],[60,'T',9],[66,'B',10],[72,'T',11],[78,'B','=T'],[84,'B',12],[90,'T',13],[96,'B',14],[102,'T',15]];
TPL.split={fps:25,pv:.25,exact:1,
  build(){const b=Bld();let a=mi(0),c=mi(0),ta=0,tb=0,ev=0;const N=109;
    for(let f=0;f<N;f++){let sx=null;
      while(ev<SPLIT.length&&SPLIT[ev][0]===f){const [,h,k]=SPLIT[ev];const v=k==='=B'?c:k==='=T'?a:mi(k);
        if(h==='F'){a=c=v;ta=tb=0}else if(h==='T'){a=v;ta=0}else{c=v;tb=0}sx=f?'tap':'thump';ev++}
      b.push({ph:'sp',a,c,ta,tb,sx},[a,c]);ta++;tb++}
    return b.T},
  draw(g,W,H,f){g.fillStyle=bgOf();g.fillRect(0,0,W,H);
    const half=(i,y0,t)=>{const z=1.04+Math.min(1,t/60)*.05,sm=t<2?(2-t)/2:0;
      g.save();g.beginPath();g.rect(0,y0,W,H/2);g.clip();
      if(sm>0){g.globalAlpha=.45;[-.06,-.03].forEach(o=>coverZ(g,i,0,0,W,H,z,o*sm,0));g.globalAlpha=1;coverZ(g,i,0,0,W,H,z,-.012*sm,0)}else coverZ(g,i,0,0,W,H,z,0,0);
      g.restore()};
    half(f.a,0,f.ta);half(f.c,H/2,f.tb);
  }};

/* 9 — Pin grid (3 × 3 cards pinned to concrete, filled one every 3 frames) */
function pinGeo(W,H){const cw=Math.min(W*.236,H*.172*.775),ch=cw/.775,gx=cw*.123,gy=ch*.083,x0=W/2-(cw*1.5+gx),y0=H*.5156-(ch*1.5+gy);
  return k=>({x:x0+(k%3)*(cw+gx),y:y0+Math.floor(k/3)*(ch+gy),w:cw,h:ch})}
function concrete(g,W,H){
  if(hasBg()){bgFill(g,W,H,true);return}
  if(!drawCoverImg(g,fx('concrete'),0,0,W,H)){g.fillStyle='#6f716c';g.fillRect(0,0,W,H)}
  g.save();g.globalCompositeOperation='multiply';g.fillStyle='#a3a69d';g.fillRect(0,0,W,H);
  const gr=g.createLinearGradient(0,0,W*.35,H);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.3,'rgba(120,122,116,.2)');gr.addColorStop(1,'rgba(40,42,38,.55)');g.fillStyle=gr;g.fillRect(0,0,W,H);
  g.globalCompositeOperation='screen';const tl=g.createRadialGradient(W*.75,-H*.02,0,W*.75,-H*.02,H*.42);tl.addColorStop(0,'rgba(215,216,210,.9)');tl.addColorStop(.5,'rgba(180,182,176,.35)');tl.addColorStop(1,'rgba(180,182,176,0)');g.fillStyle=tl;g.fillRect(0,0,W,H);g.restore()}
function metalPin(g,x,y,r){g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=r*1.2;g.shadowOffsetX=r*.35;g.shadowOffsetY=r*.5;
  const gr=g.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);gr.addColorStop(0,'#d9d6cf');gr.addColorStop(.45,'#8a857c');gr.addColorStop(1,'#3c3833');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.restore()}
function brandCard(g,x,y,w,h,dark,k){
  if(dark){g.fillStyle='#0d0e1a';g.fillRect(x,y,w,h);const r=rng(k*31+5),gx=x+w*(.15+r()*.7),gy=y+h*(.1+r()*.8);
    const gr=g.createRadialGradient(gx,gy,0,gx,gy,w*1.05);gr.addColorStop(0,'rgba(12,12,26,0)');gr.addColorStop(.45,'rgba(60,60,78,.25)');gr.addColorStop(1,'rgba(215,215,222,.95)');
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle=gr;g.fillRect(x,y,w,h);g.restore();
    tx(g,WMt().toUpperCase().split('').join(' '),x+w/2,y+h*.5,w*.055,'rgba(225,225,232,.85)','center',400,'"Cormorant Garamond",serif',w*.01)}
  else{g.fillStyle='#a9aaa7';g.fillRect(x,y,w,h);const a=(S.t1||'').toUpperCase(),b=(S.t2||'').toUpperCase();
    tx(g,a,x+w/2,y+h*.47,w*.07,'#2a2a2a','center',500,'"Cormorant Garamond",serif',w*.02);tx(g,b,x+w/2,y+h*.53,w*.07,'#2a2a2a','center',500,'"Cormorant Garamond",serif',w*.02)}}
TPL.pins={fps:25,pv:.22,exact:1,cool:1,
  build(){const b=Bld(),cnt=f=>{if(f<3)return 0;if(f<=27)return Math.floor(f/3);if(f<54)return 9-Math.floor((f-27)/3);return 0};
    for(let f=0;f<117;f++){let pass=1,n,sx=null;
      if(f<57){n=cnt(f)}else if(f<111){pass=2;const q=f-54;n=q<3?0:q<=27?Math.floor(q/3):(q<54?9-Math.floor((q-27)/3):0)}else{pass=3;n=0}
      if(f>0&&f%3===0&&f<111)sx='tap';if(f===111)sx='thump';
      const ids=pass===1?[...Array(n).keys()].filter(k=>k!==4).map(k=>mi(k>4?k-1:k)):[];b.push({ph:'pg',pass,n,sx},ids)}
    return b.T},
  draw(g,W,H,f){
    if(f.pass===3){g.fillStyle='#000';g.fillRect(0,0,W,H);return}
    concrete(g,W,H);const geo=pinGeo(W,H);
    for(let k=0;k<9;k++){const c=geo(k);g.save();g.shadowColor='rgba(0,0,0,.38)';g.shadowBlur=c.w*.06;g.shadowOffsetX=c.w*.012;g.shadowOffsetY=c.w*.03;g.fillStyle='#dcd8d3';g.fillRect(c.x,c.y,c.w,c.h);g.restore();
      {const sg=g.createLinearGradient(c.x,c.y,c.x+c.w,c.y+c.h);sg.addColorStop(0,'rgba(255,255,255,.12)');sg.addColorStop(1,'rgba(0,0,0,.05)');g.fillStyle=sg;g.fillRect(c.x,c.y,c.w,c.h)}
      if(k<f.n){if(f.pass===1&&k===4)brandCard(g,c.x,c.y,c.w,c.h,false,k);else if(f.pass===1)coverZ(g,mi(k>4?k-1:k),c.x,c.y,c.w,c.h,1,0,0);else brandCard(g,c.x,c.y,c.w,c.h,k%2===0,k)}
      metalPin(g,c.x+c.w*.5,c.y+c.h*.012,c.w*.028)}
  }};

/* 10 — Collage (prints drop one by one onto grey stock) */
const COL=[[5,.178,.819,.247,.752,0,'p',1],[15,.186,.600,.244,.527,-.07,'p',0],[29,.444,.847,.464,.761,.025,'p',0],[47,.219,.589,.250,.456,-.035,'l',0],[63,.400,.656,.361,.558,0,'r',0],[72,.522,.767,.442,.634,0,'r',0],[87,.133,.647,.322,.709,-.012,'p',0],[103,.331,.697,.244,.498,.018,'p',0],[118,.189,.517,.386,.623,-.05,'q',0]];
function greyStock(g,W,H){
  if(hasBg()){bgFill(g,W,H,true);return}
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#d2d2d4');gr.addColorStop(1,'#a6a7aa');g.fillStyle=gr;g.fillRect(0,0,W,H);
  const t=grain()[0];g.save();g.globalCompositeOperation='overlay';g.globalAlpha=.22;g.fillStyle=pat(g,t,W,0,0);g.fillRect(0,0,W,H);g.restore()}
function colCard(g,W,H,c,i,k){
  const [,x0,x1,y0,y1,rot,ty,clip]=c,sc=Math.min(1,(W/H)/(9/16))||1,cw0=(x1-x0)*W,ch0=(y1-y0)*H*sc,cxp=(x0+x1)/2*W,cyp=H*.5+((y0+y1)/2-.5)*H*sc;
  const cw=cw0*Math.cos(Math.abs(rot))-0,ch=ch0*.985;
  g.save();g.translate(cxp,cyp);g.rotate(rot);g.shadowColor='rgba(0,0,0,.28)';g.shadowBlur=W*.012;g.shadowOffsetY=W*.004;
  const r=ty==='r'?cw*.07:0;g.fillStyle='#f7f6f3';g.beginPath();g.roundRect?g.roundRect(-cw/2,-ch/2,cw,ch,r):g.rect(-cw/2,-ch/2,cw,ch);g.fill();g.shadowColor='transparent';
  const m=cw*.035,font=F2[S.f2]||F2[0];
  if(ty==='p'||ty==='l'){const bot=ty==='p'?ch*.09:m;coverZ(g,i,-cw/2+m,-ch/2+m,cw-2*m,ch-m-bot,1,0,0);
    if(ty==='p'){tx(g,WMt()+' '+(k===0?'':'— no. '+(k+1)),-cw/2+m*1.6,ch/2-bot/2,Math.max(7,bot*.34),'#2b2b2b','left',400,`"${font[0]}",cursive`);tx(g,'('+(S.t2||'').toLowerCase()+')',cw/2-m*1.6,ch/2-bot/2,Math.max(6,bot*.22),'#555','right',400,`"${font[0]}",cursive`)}}
  if(ty==='r'){g.fillStyle='#ececea';g.fillRect(-cw/2+m*2,-ch/2+m*2,cw-4*m,ch*.55);coverZ(g,i,-cw*.22,-ch*.36,cw*.44,ch*.34,1,0,0);
    for(let j=0;j<3;j++){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(-cw*.3,ch*.2+j*ch*.05,cw*(.5-j*.1),Math.max(1,ch*.008))}}
  if(ty==='q'){tx(g,'“'+WMt()+'”',-cw/2+m*2,-ch/2+ch*.1,Math.max(7,cw*.065),'#2b2b2b','left',400,`"${font[0]}",cursive`);
    tx(g,(S.cap2||''),-cw/2+m*2,-ch/2+ch*.17,Math.max(6,cw*.04),'#444','left',400,`"${font[0]}",cursive`);coverZ(g,i,-cw/2+m*2,-ch/2+ch*.25,cw-4*m,ch*.68,1,0,0)}
  if(clip){const im=fx('clip');if(im){const w=cw*.085,h=w*im.height/im.width;g.drawImage(im,-cw/2+cw*.04,-ch/2-h*.3,w,h)}}
  g.restore()}
TPL.collage={fps:25,pv:.85,exact:1,cool:1,
  build(){const b=Bld();for(let f=0;f<139;f++){let n=0,sx=null;COL.forEach((c,k)=>{if(f>=c[0])n=k+1;if(f===c[0])sx='slap'});b.push({ph:'cg',n,sx},[...Array(n).keys()].map(k=>mi(k)))}return b.T},
  draw(g,W,H,f){greyStock(g,W,H);for(let k=0;k<f.n;k++)colCard(g,W,H,COL[k],mi(k),k)}};

/* 11 — Monochrome editorial (SLIK-style: fast cuts between photos and Swiss layouts) */
const SLK=[[0,'full',0,1],[3,'zoom',1,1.9],[4,'zoom',1,2.3],[6,'zoom',1,2.8],[8,'spec',2,1],[11,'spec2',2,1],[17,'scatter',3],[26,'framed',4],[32,'title'],[38,'full',5,1],[44,'mount',6],[52,'full',7,1],[57,'zoom',7,1.5],
  [60,'grid',8],[71,'full',9,1],[75,'zoom',9,1.18],[79,'splitp',10],[90,'gridover',11],[105,'zoom',11,1.6],[112,'bigword',0,0],[116,'bigword',0,1],[120,'caption',9],[127,'full',0,1.06],[131,'portrait',1],[140,'full',2,1],[144,'full',3,1],
  [154,'dots'],[166,'labels',4],[172,'zoom',4,1.3],[176,'labels',5],[178,'zoom',5,1.8],[182,'labels',5,1.15],[187,'word',0,0],[193,'word2',0,1],[196,'word2',0,0]];
const PAPER='#ecebe4',INK='#161616',DARK='#1d1d1d';
function darkPage(g,W,H,c){g.fillStyle=c||DARK;g.fillRect(0,0,W,H)}
function crop(g,x,y,w,h,col){const l=w*.03;g.strokeStyle=col;g.lineWidth=Math.max(1,W_*.002);g.beginPath();[[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]].forEach(([a,b,sx2,sy])=>{g.moveTo(a,b+sy*l);g.lineTo(a,b);g.lineTo(a+sx2*l,b)});g.stroke()}
let W_=1080;
function foot(g,W,H,col){const s=Math.max(5,W*.0075);tx(g,'[ '+new Date().getFullYear()+' ]',W*.05,H*.965,s,col,'left',500);tx(g,lab(0),W*.72,H*.965,s,col,'right',500);tx(g,lab(1),W*.95,H*.965,s,col,'right',500)}
TPL.slik={fps:30,pv:.24,exact:1,cool:1,
  build(){const b=Bld();let s=0;
    for(let f=0;f<199;f++){while(s+1<SLK.length&&SLK[s+1][0]<=f)s++;const d=SLK[s],ty=d[1],start=f===d[0];
      const sx=start?(['word','word2','bigword','title'].includes(ty)?'thump':['full','zoom','portrait','labels'].includes(ty)?'tap':'tick'):null;
      const ids=d[2]!=null&&!['bigword','word','word2','title','dots'].includes(ty)?[mi(d[2])]:[];
      b.push({ph:'sl',s,t:f-d[0],sx},ids)}
    return b.T},
  draw(g,W,H,f){W_=W;const d=SLK[f.s],ty=d[1],i=d[2]!=null?mi(d[2]):-1,z=d[3]||1,t=f.t,s=Math.max(5,W*.0075);
    const photo=(x,y,w,h,zz)=>{coverZ(g,i,x,y,w,h,zz||1,0,0);mono(g,x,y,w,h)};
    if(ty==='full'||ty==='zoom'){photo(0,0,W,H,z+t*.004);return}
    if(ty==='portrait'){photo(0,0,W,H,1+t*.004);g.save();g.translate(W*.93,H*.5);g.rotate(Math.PI/2);tx(g,lab(0)+'   ·   '+lab(1),0,0,s,'rgba(255,255,255,.8)','center',500);g.restore();return}
    if(ty==='labels'){photo(0,0,W,H,z+t*.004);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=1;g.beginPath();g.moveTo(0,H*.3);g.lineTo(W,H*.3);g.moveTo(0,H*.86);g.lineTo(W,H*.86);g.stroke();
      tx(g,lab(0),W*.06,H*.3-s*1.6,s,'#fff');tx(g,'[ 0'+(f.s%9+1)+' ]',W*.6,H*.3-s*1.6,s,'#fff');wmFit(g,W*.12,H*.95,W*.14,'#fff');tx(g,lab(2),W*.94,H*.9,s,'#fff','right');return}
    if(ty==='spec'||ty==='spec2'){darkPage(g,W,H,'#060606');if(ty==='spec')photo(0,0,W,H,1);else{photo(W*.08,H*.2,W*.84,H*.8,1);const gr=g.createLinearGradient(0,H*.2,0,H*.34);gr.addColorStop(0,'#060606');gr.addColorStop(1,'rgba(6,6,6,0)');g.fillStyle=gr;g.fillRect(0,H*.2,W,H*.14)}
      g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=Math.max(1,W*.0018);g.beginPath();g.moveTo(W*.1,H*.065);g.lineTo(W*.1,H*.43);g.lineTo(W*.2,H*.43);g.stroke();g.fillStyle='#fff';g.fillRect(W*.096,H*.058,W*.008,H*.012);
      const L3=[lab(0),lab(1),'[ 50 ML ]'];L3.forEach((x,k)=>tx(g,x,W*.2+k*W*.02,H*.065+k*s*1.4,s,'#fff'));return}
    if(ty==='scatter'){darkPage(g,W,H,PAPER);[[.62,.12,.18,.12,1],[.17,.33,.26,.12,2],[.17,.53,.18,.11,3],[.62,.53,.27,.11,4]].forEach(([x,y,w,h,k])=>{coverZ(g,mi(d[2]+k),x*W,y*H,w*W,h*H,1,0,0);mono(g,x*W,y*H,w*W,h*H);
        g.save();g.translate(x*W-W*.05,(y+h*.55)*H);g.rotate(-Math.PI/2);tx(g,'[ 00'+k+' ]',0,0,s*.9,INK,'center');g.restore()});return}
    if(ty==='framed'){darkPage(g,W,H,'#0c0c0c');photo(0,0,W,H,1.02);g.strokeStyle='#fff';g.lineWidth=Math.max(1,W*.0018);g.strokeRect(W*.63,H*.13,W*.26,H*.15);
      tx(g,lab(0),W*.52,H*.115,s,'#fff');wmFit(g,W*.86,H*.94,W*.15,'#fff');tx(g,'[ '+new Date().getFullYear()+' ]',W*.05,H*.965,s,'#ddd');return}
    if(ty==='title'){darkPage(g,W,H);const T=String(S.slT||'THE FORMULA DOES').toUpperCase().split(/\s+/),px=W*.088;
      tx(g,T[0]||'',W*.05,H*.12,px,'#f2f2f2','left',500);tx(g,T[1]||'',W*.95,H*.12,px,'#f2f2f2','right',500);tx(g,T.slice(2).join(' '),W*.05,H*.36,px,'#f2f2f2','left',500);
      [[.05,.19,0],[.62,.19,1],[.05,.41,2],[.32,.66,0]].forEach(([x,y,k])=>{g.fillStyle='#fff';g.fillRect(x*W+W*.02,y*H-s*.7,W*.004,s*1.4);tx(g,lab(k),x*W+W*.04,y*H,s,'#ddd')});
      g.fillStyle='rgba(255,255,255,.05)';g.fillRect(0,H*.6,W,H*.4);foot(g,W,H,'#bbb');return}
    if(ty==='mount'){darkPage(g,W,H,PAPER);wmFit(g,W*.13,H*.05,W*.14,INK);tx(g,'[ '+lab(1)+' ]',W*.94,H*.05,s,INK,'right');photo(W*.21,H*.27,W*.58,H*.45,1);crop(g,W*.21,H*.27,W*.58,H*.45,INK);foot(g,W,H,'#555');return}
    if(ty==='grid'){darkPage(g,W,H,PAPER);g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=1;g.beginPath();for(let c=1;c<3;c++){g.moveTo(W*c/3,0);g.lineTo(W*c/3,H)}for(let r=1;r<5;r++){g.moveTo(0,H*r/5);g.lineTo(W,H*r/5)}g.stroke();
      [[.44,.06,.11,.09,1],[.1,.62,.11,.08,2],[.44,.83,.11,.09,3]].forEach(([x,y,w,h,k])=>{coverZ(g,mi(d[2]+k),x*W,y*H,w*W,h*H,1,0,0);mono(g,x*W,y*H,w*W,h*H)});
      tx(g,'[ '+lab(0)+' ]',W*.37,H*.42,s,INK);tx(g,'[ 001 ]',W*.73,H*.86,s,INK);return}
    if(ty==='splitp'){darkPage(g,W,H,'#232323');photo(W*.37,H*.21,W*.23,H*.17,1);tx(g,'[ 001 ]',W*.2,H*.3,s,'#ddd');tx(g,'[ '+lab(1)+' ]',W*.75,H*.3,s,'#ddd');photo(0,H*.52,W,H*.48,1);return}
    if(ty==='gridover'){photo(0,0,W,H,1.05+t*.003);g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=1;g.beginPath();for(let c=1;c<3;c++){g.moveTo(W*c/3,0);g.lineTo(W*c/3,H)}for(let r=1;r<5;r++){g.moveTo(0,H*r/5);g.lineTo(W,H*r/5)}g.stroke();
      tx(g,'[ 001 ]',W*.62,H*.21,s,'#fff');tx(g,'[ '+lab(2)+' ]',W*.95,H*.61,s,'#fff','right');return}
    if(ty==='bigword'){const dk=!!d[3];darkPage(g,W,H,dk?'#2a2a2a':PAPER);const c=dk?'#f0f0ec':INK;tx(g,lab(0),W*.05,H*.05,s,c);tx(g,'[ 001 ]',W*.62,H*.05,s,c);tx(g,lab(1),W*.95,H*.05,s,c,'right');
      g.strokeStyle=c;g.globalAlpha=.6;g.lineWidth=1;g.beginPath();g.moveTo(0,H*.86);g.lineTo(W,H*.86);g.moveTo(0,H*.985);g.lineTo(W,H*.985);g.stroke();g.globalAlpha=1;wmFit(g,W/2,H*.925,W*.9,c,800);return}
    if(ty==='caption'){darkPage(g,W,H,PAPER);coverZ(g,i,0,0,W,H*.62,1,0,0);mono(g,0,0,W,H*.62);g.fillStyle=INK;g.fillRect(W*.06,H*.66,W*.006,s*1.6);tx(g,lab(2),W*.08,H*.665,s,INK);
      const p=String(S.cap2||'');tx(g,p,W*.05,H*.95,s*1.1,INK,'left',500);return}
    if(ty==='dots'){darkPage(g,W,H,PAPER);const r=rng(41),R=Math.max(1,W*.0028),dx=W*.0125,n=Math.min(34,22+t);g.fillStyle=INK;
      const dot=(x,y)=>{g.beginPath();g.arc(x,y,R,0,7);g.fill()};
      for(let k=0;k<n;k++){const cx0=W*(.05+r()*.9),cy0=H*(.05+r()*.9),ty2=Math.floor(r()*5),m=2+Math.floor(r()*4);
        if(ty2===0)for(let a=-m;a<=m;a++){dot(cx0+a*dx,cy0);if(a)dot(cx0,cy0+a*dx)}
        else if(ty2===1)for(let a=0;a<m*2;a++)dot(cx0+a*dx,cy0+a*dx*.9);
        else if(ty2===2)for(let a=0;a<m;a++)for(let b2=0;b2<m;b2++)dot(cx0+a*dx,cy0+b2*dx);
        else if(ty2===3)for(let a=0;a<m+2;a++)dot(cx0+a*dx,cy0);
        else for(let a=0;a<m;a++)dot(cx0,cy0+a*dx)}
      for(let k=0;k<40;k++)dot(W*r(),H*r());
      g.strokeStyle=INK;g.lineWidth=1;[[.07,.29],[.9,.76]].forEach(([x,y])=>{g.beginPath();g.arc(x*W,y*H,W*.012,0,7);g.stroke()});tx(g,'( '+lab(0)+' )',W*.13,H*.29,s,INK);tx(g,lab(2),W*.86,H*.76,s,INK,'right');
      g.strokeStyle=INK;g.globalAlpha=.6;g.beginPath();g.moveTo(W*.76,H*.6);g.lineTo(W*.8,H*.6);g.moveTo(W*.78,H*.585);g.lineTo(W*.78,H*.615);g.stroke();g.globalAlpha=1;return}
    if(ty==='word'||ty==='word2'){const dk=!!d[3];darkPage(g,W,H,dk?'#2b2b2b':PAPER);const c=dk?'#f2f2ee':INK;wmFit(g,W/2,H*.5,W*.38,c,700);
      if(ty==='word2'){g.save();g.setLineDash([W*.006,W*.006]);g.strokeStyle=c;g.globalAlpha=.35;g.lineWidth=1;g.beginPath();[.3,.7].forEach(x=>{g.moveTo(W*x,0);g.lineTo(W*x,H)});[.46,.555].forEach(y=>{g.moveTo(0,H*y);g.lineTo(W,H*y)});g.stroke();g.restore();
        tx(g,lab(0),W*.3,H*.575,s,c);tx(g,lab(1),W*.53,H*.575,s,c);tx(g,'© '+new Date().getFullYear(),W*.3,H*.6,s,c);tx(g,lab(2),W*.53,H*.6,s,c)}return}
    darkPage(g,W,H)}};

/* 12 — Moodboard (pins on white, then a black-cut brand montage that speeds up) */
const MOODA=[[4,.031,.400,.653,.817,'p',0],[8,.214,.43,.43,.598,'p',1],[8,.37,.667,.317,.55,'t',0],[12,.447,.811,.714,.920,'p',2],[16,.528,.814,.186,.347,'t',1],[16,.667,.95,.598,.794,'p',3],[20,.658,.950,.025,.228,'p',4],[24,.031,.303,.420,.622,'p',5],[24,.200,.489,.764,.969,'p',6],[28,.131,.450,.066,.334,'p',7],[28,.628,.819,.428,.647,'p',8]];
const MOODB=[[32,'q'],[51,'ph',0],[74,'k'],[90,'ph',1],[113,'k'],[126,'ph',2],[151,'k'],[163,'ph',3],[189,'k'],[203,'ph',4],[228,'two',5],[247,'grid',6],[262,'ph',7],[275,'ph',8],[286,'ph',9],[295,'ph',10],[301,'ph',11],[305,'ph',0],[309,'scat',1],[312,'ph',1],[315,'end']];
const moodW=()=>String(S.mdL||'').split('·').map(s=>s.trim()).filter(Boolean);
function bracket(g,W,H,s,col,a){tx(g,'[ '+s+' ]',W*.5,H*.5,Math.max(7,W*.024),col,'center','italic 500','"Inter",sans-serif');}
TPL.mood={fps:25,pv:.2,exact:1,cool:1,
  build(){const b=Bld();let s=-1;
    for(let f=0;f<357;f++){let sx=null;if(f<32){const n=MOODA.filter(a=>a[0]<=f).length;if(MOODA.some(a=>a[0]===f))sx='tap';b.push({ph:'ma',n,sx},MOODA.slice(0,n).filter(a=>a[5]==='p').map(a=>mi(a[6])));continue}
      while(s+1<MOODB.length&&MOODB[s+1][0]<=f)s++;const d=MOODB[s],t=f-d[0];
      if(t===0)sx=d[1]==='ph'&&MOODB[s-1]&&MOODB[s-1][1]==='k'?'thump':d[1]==='ph'||d[1]==='scat'||d[1]==='grid'||d[1]==='two'?(f>=247?'tick':'thump'):d[1]==='end'?'thump':null;
      const ids=d[1]==='ph'?[mi(d[2])]:d[1]==='two'?[mi(d[2]),mi(d[2]+1)]:[];b.push({ph:'mb',s,t,sx},ids)}
    return b.T},
  draw(g,W,H,f){const w=moodW(),L0=w[0]||'moodboard',L1=w[1]||'or…?',WM='[ '+WMt().toLowerCase()+' ]';
    if(f.ph==='ma'){g.fillStyle=hasBg()?bgOf():'#f7f7f5';g.fillRect(0,0,W,H);
      for(let k=0;k<f.n;k++){const [,x0,x1,y0,y1,ty,i]=MOODA[k],x=x0*W,y=y0*H,w2=(x1-x0)*W,h=(y1-y0)*H;
        if(ty==='p')coverZ(g,mi(i),x,y,w2,h,1,0,0);else{g.fillStyle=i===0?'#cfccc5':'#e6e5e1';g.fillRect(x,y,w2,h);const s=Math.max(4,W*.006);
          if(i===0){for(let j=0;j<7;j++){g.fillStyle='rgba(30,30,30,.55)';g.fillRect(x+w2*.32,y+h*.12+j*s*1.5,w2*(.36-(j%3)*.05),Math.max(1,s*.4))}}
          else{tx(g,'[ by '+WMt().toLowerCase()+' ]',x+w2/2,y+h*.45,Math.max(6,W*.017),'#333','center','italic 500','"Inter",sans-serif');[.15,.5,.85].forEach(p=>{g.fillStyle='rgba(30,30,30,.5)';g.fillRect(x+w2*p-w2*.04,y+h*.92,w2*.08,Math.max(1,s*.35))})}}}
      bracket(g,W,H,L0,'#2a2a2a');return}
    const d=MOODB[f.s],ty=d[1],t=f.t;g.fillStyle='#000';g.fillRect(0,0,W,H);
    if(ty==='q'){bracket(g,W,H,L1,'#e8e8e8');return}
    if(ty==='k')return;
    if(ty==='ph'){coverZ(g,mi(d[2]),0,0,W,H,1.02+t*.0012,0,0)}
    if(ty==='two'){[[.17,.26,.66,.23,0],[.17,.52,.66,.23,1]].forEach(([x,y,w2,h,k])=>{g.fillStyle='#f2f1ec';g.fillRect(x*W,y*H,w2*W,h*H);coverZ(g,mi(d[2]+k),x*W+W*.015,y*H+W*.015,w2*W-W*.03,h*H-W*.03,1,0,0)})}
    if(ty==='grid'){g.fillStyle='#dcdcdc';g.fillRect(0,0,W,H);const cw=W*.31,ch=H*.188;for(let r=0;r<5;r++)for(let c=0;c<3;c++)coverZ(g,mi(d[2]+r*3+c),W*.02+c*(cw+W*.015),H*.012+r*(ch+H*.009),cw,ch,1,0,0)}
    if(ty==='scat'){const r=rng(17);for(let k=0;k<7;k++){const cw=W*.55,ch=cw*.62;g.save();g.translate(W*(.1+r()*.8),H*(.08+r()*.84));g.rotate((r()-.5)*1.1);g.fillStyle='#f2f1ec';g.fillRect(-cw/2,-ch/2,cw,ch);coverZ(g,mi(d[2]+k),-cw/2+cw*.04,-ch/2+cw*.04,cw*.5,ch-cw*.08,1,0,0);g.restore()}}
    if(ty==='end'){const a=f.t>30?Math.max(0,1-(f.t-30)/11):1;g.globalAlpha=a;bracket(g,W,H,WM.slice(2,-2),'#e8e8e8');g.globalAlpha=1;return}
    bracket(g,W,H,WM.slice(2,-2),'#f2f2f2')}};
ORDER.push('split','pins','collage','slik','mood');
