/* ======================================================================
   Seven templates rebuilt from the seventh set of references (rf*).
   rfMono   Mono Match Cut   — the logo holds still, black & white world cuts on the beat
   rfGrid   Grid Reveal      — 3×3 wall fills in black & white, turns to colour, then full-screen cuts
   rfBuild  Logo Build       — the mark is constructed on a grid card, then shown across applications
   rfWall   Wall Calendar    — a clipped wall calendar flips month by month over the street
   rfPad    Slice Your Year  — a poster calendar whose giant year is sliced away month by month
   rfCards  Name Cards       — portrait name cards stack up and peel away
   rfColor  Colour of the Year — chips count up the years, the new colour fills in, then takes over
   All text, colours and photos are editable; samples ship in fx/rf_*.jpg.
   ====================================================================== */
const RFN=['card','tote','bldg','board','stone','poster','helmet','blur','black','st1','st2','st3','pool','ink','swirl','wave','p1','p2','p3','p4','p5','p6'];
const RFI={};let rfLd=null;
function rfLoad(){if(rfLd)return rfLd;rfLd=Promise.all(RFN.map(n=>new Promise(res=>{const im=new Image();im.decoding='async';im.onload=()=>{RFI[n]=im;res()};im.onerror=()=>res();im.src='fx/rf_'+n+'.jpg'}))).then(()=>{if(typeof draw==='function'){draw();if(typeof galDraw==='function')galDraw()}});return rfLd}
const rfi=n=>{if(IMGREC.on)IMGREC.k.push('rf:'+n);if(imgHid('rf:'+n))return null;const o=SLOT['rf:'+n];if(o)return o;if(!rfLd)rfLoad();return RFI[n]||null};
const rfC=v=>Math.max(0,Math.min(1,v)),rfEo=t=>1-Math.pow(1-rfC(t),3),rfEio=t=>{t=rfC(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},rfBack=t=>{t=rfC(t);const c=1.6;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const rfA=(h,a)=>{h=String(h);return`rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${a})`};
const rfU=(W,H)=>Math.min(W,H*.5625);
const rfS=k=>{const v=S[k];return bgField(k,v==null||v===''?(DEF[k]==null?'':DEF[k]):v)};
const rfList=(k,sep)=>String(rfS(k)).split(sep||'/').map(s=>s.trim()).filter(Boolean);
const rfName=()=>WMt();
function rfRR(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
/* draw a photo: number = media index, otherwise an image; z zoom, ox/oy shift as fraction of the box */
function rfImg(g,src,x,y,w,h,z,ox,oy){
  if(typeof src==='number'){coverZ(g,src,x,y,w,h,z,ox,oy);return}
  if(!src){g.fillStyle='#6d6d6d';g.fillRect(x,y,w,h);return}
  z=z||1;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const zw=w*z,zh=h*z,cx0=x+w/2+(ox||0)*w,cy0=y+h/2+(oy||0)*h;drawCoverImg(g,src,cx0-zw/2,cy0-zh/2,zw,zh);g.restore()}
/* centre point p of the photo on the frame centre */
function rfAnch(g,src,W,H,p,z0,push){const zx=.5/Math.max(.05,Math.min(p[0],1-p[0])),zy=.5/Math.max(.05,Math.min(p[1],1-p[1]));const z=Math.max(z0||1,zx,zy)*(push||1);rfImg(g,src,0,0,W,H,z,-(p[0]-.5)*z,-(p[1]-.5)*z)}
/* logo (uploaded or default mark), centred, w = logo box width */
function rfLogo(g,cx,cy,w,col,a){const M=logoMask(),[x0,y0,x1,y1]=M.bb,bw=x1-x0,bh=y1-y0,s=w/(bw*1024);let src;
  if(col==='orig'&&M.o)src=M.o;else src=logoTinted(M,'c',col==='orig'?'#111111':col);
  g.save();if(a!=null)g.globalAlpha*=a;g.drawImage(src,cx-(x0+bw/2)*1024*s,cy-(y0+bh/2)*1024*s,1024*s,1024*s);g.restore();return bh/bw*w}
const rfLW=b=>b*Math.min(1.8,Math.max(1,.9/Math.sqrt(Math.max(.05,rfLogoAsp()))));
const rfLogoAsp=()=>{const M=logoMask(),[x0,y0,x1,y1]=M.bb;return (y1-y0)/Math.max(.01,x1-x0)};
function rfTxt(g,s,x,y,px,col,al,wt,fam,ls,base){g.save();g.font=`${wt||500} ${px}px ${fam||'"Inter",'+UI}`;g.fillStyle=col;g.textAlign=al||'left';g.textBaseline=base||'middle';g.direction=isAr(String(s))?'rtl':'ltr';if(ls){try{g.letterSpacing=ls+'px'}catch(e){}}g.fillText(String(s),x,y);g.restore()}
function rfFit(g,s,maxW,px,wt,fam,ls){g.save();g.font=`${wt||500} ${px}px ${fam}`;if(ls){try{g.letterSpacing=ls+'px'}catch(e){}}const w=g.measureText(String(s)).width;g.restore();return w>maxW?px*maxW/w:px}
const rfMono=(g,x,y,w,h)=>mono(g,x,y,w,h);
/* own photos (not the demo set)? */
const rfOwn=()=>!isSample&&media.length>0;

/* ---------- logo contours (marching squares + RDP), in logo-width units ---------- */
const RFC={k:null,L:[],len:0};
function rfContours(){const M=logoMask();if(RFC.k===M.k)return RFC;
  const [x0,y0,x1,y1]=M.bb,bw=x1-x0,bh=y1-y0,N=150,sx=N/Math.max(bw,bh),gw=Math.max(4,Math.ceil(bw*sx))+2,gh=Math.max(4,Math.ceil(bh*sx))+2;
  const c=document.createElement('canvas');c.width=gw;c.height=gh;const g=c.getContext('2d');g.drawImage(M.c,x0*1024,y0*1024,bw*1024,bh*1024,1,1,gw-2,gh-2);
  const d=g.getImageData(0,0,gw,gh).data,B=(x,y)=>x<0||y<0||x>=gw||y>=gh?0:(d[(y*gw+x)*4+3]>110?1:0);
  const adj=new Map(),key=(x,y)=>Math.round(x*2)+','+Math.round(y*2),add=(a,b)=>{const ka=key(a[0],a[1]),kb=key(b[0],b[1]);if(!adj.has(ka))adj.set(ka,{p:a,n:[]});if(!adj.has(kb))adj.set(kb,{p:b,n:[]});adj.get(ka).n.push(kb);adj.get(kb).n.push(ka)};
  for(let y=-1;y<gh;y++)for(let x=-1;x<gw;x++){const a=B(x,y),b=B(x+1,y),cc=B(x+1,y+1),dd=B(x,y+1),ix=a*8+b*4+cc*2+dd;if(ix===0||ix===15)continue;
    const T=[x+.5,y],R=[x+1,y+.5],Bo=[x+.5,y+1],Lf=[x,y+.5];
    const segs={1:[[Lf,Bo]],2:[[Bo,R]],3:[[Lf,R]],4:[[T,R]],5:[[Lf,T],[Bo,R]],6:[[T,Bo]],7:[[Lf,T]],8:[[Lf,T]],9:[[T,Bo]],10:[[T,R],[Lf,Bo]],11:[[T,R]],12:[[Lf,R]],13:[[Bo,R]],14:[[Lf,Bo]]}[ix];
    segs.forEach(s=>add(s[0],s[1]))}
  const seen=new Set(),loops=[];
  for(const [k0,v0] of adj){if(seen.has(k0))continue;const loop=[v0.p];seen.add(k0);let prev=null,cur=k0;
    for(let it=0;it<20000;it++){const nx=adj.get(cur).n.find(n=>n!==prev&&!seen.has(n));if(!nx)break;seen.add(nx);loop.push(adj.get(nx).p);prev=cur;cur=nx}
    if(loop.length>6)loops.push(loop)}
  const rdp=(P,e)=>{if(P.length<3)return P;let dm=0,ix=0;const [ax,ay]=P[0],[bx,by]=P[P.length-1],L=Math.hypot(bx-ax,by-ay)||1;
    for(let i=1;i<P.length-1;i++){const dd=Math.abs((bx-ax)*(ay-P[i][1])-(ax-P[i][0])*(by-ay))/L;if(dd>dm){dm=dd;ix=i}}
    if(dm>e){const l=rdp(P.slice(0,ix+1),e),r=rdp(P.slice(ix),e);return l.slice(0,-1).concat(r)}return [P[0],P[P.length-1]]};
  const ux=1/(gw-2),asp=bh/bw;let tot=0;
  const L=loops.map(lp=>{const h=Math.floor(lp.length/2),a=rdp(lp.slice(0,h+1),1.1),b=rdp(lp.slice(h),1.1);const P=a.slice(0,-1).concat(b).map(p=>[(p[0]-1)*ux-.5,((p[1]-1)/(gh-2)-.5)*asp]);
    let len=0;for(let i=0;i<P.length;i++){const q=P[(i+1)%P.length];len+=Math.hypot(q[0]-P[i][0],q[1]-P[i][1])}tot+=len;return{P,len}}).filter(o=>o.len>.04).sort((a,b)=>b.len-a.len);
  Object.assign(RFC,{k:M.k,L,len:L.reduce((s,o)=>s+o.len,0)});return RFC}
/* stroke the contours up to fraction p (0..1); returns the pen tip */
function rfPen(g,cx,cy,w,p,col,lw,nodes){const C=rfContours();let left=p*C.len,tip=null;g.save();g.strokeStyle=col;g.lineWidth=lw;g.lineJoin='round';g.lineCap='round';
  const nd=[];for(const o of C.L){if(left<=0)break;const P=o.P;g.beginPath();g.moveTo(cx+P[0][0]*w,cy+P[0][1]*w);nd.push(P[0]);
    for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],s=Math.hypot(b[0]-a[0],b[1]-a[1]);if(left<=0)break;
      if(left>=s){g.lineTo(cx+b[0]*w,cy+b[1]*w);left-=s;nd.push(b);tip=b}else{const f=left/s,q=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];g.lineTo(cx+q[0]*w,cy+q[1]*w);left=0;tip=q}}
    g.stroke()}
  if(nodes){const r=Math.max(2,lw*1.6);nd.forEach((q,i)=>{if(i%2)return;g.fillStyle='#ffffff';g.fillRect(cx+q[0]*w-r,cy+q[1]*w-r,r*2,r*2);g.lineWidth=Math.max(1,lw*.6);g.strokeRect(cx+q[0]*w-r,cy+q[1]*w-r,r*2,r*2)})}
  g.restore();return tip?[cx+tip[0]*w,cy+tip[1]*w]:null}
function rfOutline(g,cx,cy,w,col,lw,a){const C=rfContours();g.save();if(a!=null)g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=lw;g.lineJoin='round';
  C.L.forEach(o=>{g.beginPath();o.P.forEach((q,i)=>i?g.lineTo(cx+q[0]*w,cy+q[1]*w):g.moveTo(cx+q[0]*w,cy+q[1]*w));g.closePath();g.stroke()});g.restore()}
function rfLogoPath(g,cx,cy,w){const C=rfContours();g.beginPath();C.L.forEach(o=>{o.P.forEach((q,i)=>i?g.lineTo(cx+q[0]*w,cy+q[1]*w):g.moveTo(cx+q[0]*w,cy+q[1]*w));g.closePath()})}
/* cursor arrow with a tag */
function rfCursor(g,x,y,s,tag,acc){g.save();g.translate(x,y);g.fillStyle='#111';g.strokeStyle='#fff';g.lineWidth=s*.12;g.beginPath();g.moveTo(0,0);g.lineTo(0,s);g.lineTo(s*.28,s*.74);g.lineTo(s*.5,s*1.1);g.lineTo(s*.66,s*1.02);g.lineTo(s*.45,s*.68);g.lineTo(s*.8,s*.68);g.closePath();g.stroke();g.fill();
  if(tag){g.font=`600 ${s*.5}px "IBM Plex Mono",monospace`;const tw=g.measureText(tag).width;g.fillStyle=acc||'#2f6268';rfRR(g,s*.7,s*1.05,tw+s*.5,s*.75,s*.15);g.fill();g.fillStyle='#fff';g.textBaseline='middle';g.fillText(tag,s*.95,s*1.43)}g.restore()}

/* ====================== 1 · rfMono — Mono Match Cut ====================== */
const RM_A={card:[.5,.44,1.15],tote:[.5,.66,1],bldg:[.6,.5,1.05],board:[.5,.4,1.3],stone:[.5,.46,1.15],poster:[.5,.55,1.25],helmet:[.44,.44,1.45],blur:[.48,.52,1.05],black:[.5,.49,1.25]};
const RM_SEQ=[['browser',5],['card',2],['plain',3],['book',7],['bldg',2],['tote',3],['grid',2],['blur',3],['doc',2],['strip',2],['black',3],['tagline',2],['dark',3],['void',2],['light',2],['card',3],
  ['doc',5],['strip',6],['black',8],['tagline',9],['dark',5],['void',4],['light',4],['card',6],['construct',7],['redline',7],['outline',10],['poster',7],['board',6],['stone',10],['helmet',9],['doc',6],['blur',10],['end',27]];
TPL.rfMono={fps:30,pv:.86,exact:1,clean:1,sz:'916',
  build(){const b=Bld();let f=0,ph=0,k=0;const own=rfOwn();RM_SEQ.forEach(([s,n],si)=>{const photo=!!RM_A[s],mi_=photo&&own?mi(k++):-1;for(let j=0;j<n;j++){b.push({ph:'rm',s,t:f,j,n,si,m:mi_,sx:j===0?(s==='end'?'thump':si===0||si===16?'glitch':null):null},mi_>=0?[mi_]:[]);f++}});return b.T},
  draw(g,W,H,fr){const U=rfU(W,H),s=fr.s,cx=W/2,cy=H*.5,lw=rfLW(U*.26),red=rfS('rmCol'),nm=rfName(),bgD=rfS('rmBg');
    const lp=fr.j/Math.max(1,fr.n),push=1+lp*.03,lh=lw*rfLogoAsp();
    const small=(t,x,y,px,col,al,ls)=>rfTxt(g,t,x,y,px,col,al||'center',600,'"Inter",'+UI,ls==null?px*.18:ls);
    const icons=(x,y,r,col)=>{g.save();g.strokeStyle=col;g.lineWidth=r*.18;g.beginPath();g.arc(x,y,r,0,7);g.moveTo(x-r,y);g.lineTo(x+r,y);g.ellipse(x,y,r*.45,r,0,0,7);g.stroke();
      g.strokeRect(x+r*2,y-r,r*2,r*2);g.beginPath();g.moveTo(x+r*2.5,y+r*.5);g.lineTo(x+r*3.5,y-r*.5);g.stroke();
      for(let i=0;i<4;i++)g.strokeRect(x+r*5+(i%2)*r*1.05,y-r+(i>>1)*r*1.05,r*.8,r*.8);g.restore()};
    const darkBg=(c1,c2)=>{const gr=g.createRadialGradient(cx,cy,0,cx,cy,H*.75);gr.addColorStop(0,bgt(c1));gr.addColorStop(1,ub()?bgt(c1,-.45):c2);g.fillStyle=gr;g.fillRect(0,0,W,H)};
    if(RM_A[s]){const a=RM_A[s];if(fr.m>=0){rfImg(g,fr.m,0,0,W,H,1.02*push,0,0);rfMono(g,0,0,W,H)}else rfAnch(g,rfi(s),W,H,a,a[2],push);
      if(s==='blur'){small(rfS('rmInfo').toUpperCase(),cx,cy+lh*.5+U*.035,U*.014,'#f3f3f3');icons(cx-U*.05,cy+lh*.5+U*.07,U*.011,'#eee')}
      rfLogo(g,cx,cy,lw,red);return}
    if(s==='browser'){g.fillStyle=bgt('#f6f6f4');g.fillRect(0,0,W,H);g.fillStyle='#ebebe8';rfRR(g,-U*.1,H*.06,U*.55,U*.07,U*.035);g.fill();
      g.fillStyle='#ffffff';g.shadowColor='rgba(0,0,0,.08)';g.shadowBlur=U*.04;rfRR(g,-U*.1,cy-U*.16,W*1.2,U*.32,U*.16);g.fill();g.shadowColor='transparent';
      g.strokeStyle='#d8d8d4';g.lineWidth=U*.004;g.beginPath();g.arc(U*.09,cy,U*.045,0,7);g.stroke();g.beginPath();g.arc(U*.09,cy,U*.02,.6,5.6);g.stroke();
      g.fillStyle='#0b0b0b';g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=U*.04;g.shadowOffsetY=U*.015;rfRR(g,cx-U*.11-U*.18+U*.18,cy-U*.11,U*.22,U*.22,U*.055);g.fill();g.shadowColor='transparent';
      rfLogo(g,cx,cy,U*.13,red);
      g.strokeStyle='#dcdcd8';g.lineWidth=U*.004;rfRR(g,U*.15,cy+U*.33,W,U*.13,U*.065);g.stroke();g.beginPath();g.arc(U*.05,cy+U*.395,U*.03,0,7);g.stroke();
      rfTxt(g,'https://'+rfS('rmUrl'),U*.22,cy+U*.395,U*.07,'#9a9a96','left',400,'"Inter",'+UI);return}
    if(s==='plain'||s==='light'){g.fillStyle=bgt(s==='plain'?'#f0f0ee':'#e9e9e7');g.fillRect(0,0,W,H);rfLogo(g,cx,cy,lw,red);return}
    if(s==='book'){g.fillStyle=bgt('#f7f7f6');g.fillRect(0,0,W,H);const bw=U*.62,bh=U*.86;g.shadowColor='rgba(0,0,0,.28)';g.shadowBlur=U*.06;g.shadowOffsetY=U*.03;g.fillStyle='#111113';rfRR(g,cx-bw/2+U*.02,cy-bh*.5,bw,bh,U*.025);g.fill();g.shadowColor='transparent';
      const gr=g.createLinearGradient(0,cy-bh/2,0,cy+bh/2);gr.addColorStop(0,'rgba(200,30,40,0)');gr.addColorStop(.3,red);gr.addColorStop(.9,'rgba(200,30,40,0)');g.fillStyle=gr;g.fillRect(cx-bw/2+U*.07,cy-bh*.38,U*.008,bh*.75);
      rfLogo(g,cx,cy,lw,red);const wd=rfS('rmWord');g.save();g.globalCompositeOperation='difference';rfTxt(g,wd,cx-bw*.66,cy-bh*.42,rfFit(g,wd,bw*.9,U*.11,700,'"Inter",'+UI),'#ffffff','left',700,'"Inter",'+UI,-U*.004);g.restore();
      small((nm+' — '+rfS('rmInfo')).toUpperCase(),cx-bw/2+U*.02,cy+bh*.55,U*.013,'#555','left');small('01 / 12',cx+bw/2,cy+bh*.55,U*.013,'#555','right');return}
    if(s==='doc'||s==='tagline'||s==='dark'||s==='strip'||s==='redline'||s==='void'||s==='end'){darkBg(s==='void'?'#050505':'#232326',s==='void'?'#000':bgD)}
    if(s==='doc'){const L=rfList('rmInfo','·');small(rfS('rmTag').toUpperCase(),cx,cy-lh*.5-U*.06,U*.012,'#9a9a9a');small(L.join(' · ').toUpperCase(),cx,cy-lh*.5-U*.035,U*.012,'#9a9a9a');
      g.strokeStyle='#555';g.lineWidth=U*.002;g.beginPath();g.moveTo(cx-U*.36,cy);g.lineTo(cx-U*.2,cy);g.moveTo(cx+U*.2,cy);g.lineTo(cx+U*.36,cy);g.stroke();rfLogo(g,cx,cy,lw,red);small(L.join(' · ').toUpperCase(),cx,cy+lh*.5+U*.04,U*.011,'#888');icons(cx-U*.045,cy+lh*.5+U*.08,U*.011,'#bbb');return}
    if(s==='strip'){g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=U*.002;g.beginPath();g.moveTo(0,cy-U*.07);g.lineTo(W,cy-U*.07);g.moveTo(0,cy+U*.07);g.lineTo(W,cy+U*.07);g.moveTo(cx,0);g.lineTo(cx,H);g.stroke();
      icons(U*.06,cy-U*.005,U*.016,'#ddd');small((rfS('rmInfo')).toUpperCase(),U*.15,cy+U*.04,U*.011,'#aaa');small('EST '+new Date().getFullYear(),W-U*.2,cy-U*.03,U*.012,'#ccc','left');small('GET IN TOUCH →',W-U*.2,cy+U*.03,U*.012,'#ccc','left');rfLogo(g,cx,cy,lw,red);return}
    if(s==='tagline'){rfLogo(g,cx,cy,lw*.85,red);const L=rfList('rmInfo','·'),y1=cy+lh*.43+U*.03;L.slice(0,3).forEach((t,i)=>small(t.toUpperCase(),cx-lw*.42,y1+i*U*.022,U*.012,'#cfcfcf','left'));
      const wd=rfS('rmWord'),px=rfFit(g,wd,U*.42,U*.1,500,'"Inter",'+UI);g.save();g.font=`500 ${px}px "Inter",${UI}`;g.strokeStyle='#f2f2f2';g.lineWidth=U*.0025;g.textAlign='left';g.textBaseline='middle';g.strokeText(wd,cx-lw*.42,y1+U*.11);g.restore();return}
    if(s==='dark'){rfLogo(g,cx,cy,lw,red);return}
    if(s==='void'){rfLogo(g,cx,cy,lw,red);return}
    if(s==='construct'){g.fillStyle=bgt('#eeeeec');g.fillRect(0,0,W,H);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=U*.002;g.beginPath();[.08,.38,.62,.92].forEach(x=>{g.moveTo(W*x,0);g.lineTo(W*x,H)});[cy-U*.1,cy+U*.1,cy+U*.26,cy+U*.36].forEach(y=>{g.moveTo(0,y);g.lineTo(W,y)});g.stroke();
      g.strokeStyle=red;g.lineWidth=U*.0025;g.beginPath();g.moveTo(0,cy-U*.03);g.lineTo(W,cy-U*.03);g.moveTo(0,cy+U*.03);g.lineTo(W,cy+U*.03);g.stroke();rfOutline(g,cx,cy,lw,red,U*.003);
      g.strokeStyle='#888';[[W*.12,cy-U*.12],[W*.15,cy],[W*.85,cy-U*.6]].forEach(([x,y])=>{g.beginPath();g.arc(x,y,U*.012,0,7);g.stroke()});
      small('02 — LOGO',W*.1,cy-U*.32,U*.012,'#444','left');small('CONSTRUCTION, SPACE & VARIANTS',W*.1,cy-U*.3,U*.013,'#111','left');icons(W*.7,cy-U*.31,U*.011,'#333');
      small('GRID · BLOCKS AND BASELINE',W*.1,cy+U*.12,U*.011,'#444','left');small('THE SQUARE IS WHERE IDEAS LAND',W*.1,cy+U*.14,U*.011,'#444','left');g.fillStyle='#111';g.fillRect(W*.1,cy+U*.165,U*.25,U*.004);
      small(nm.toUpperCase(),W*.68,cy+U*.42,U*.011,'#444','left');small(rfS('rmUrl').toUpperCase(),W*.68,cy+U*.5,U*.011,'#444','left');g.fillStyle=red;g.fillRect(W*.9,cy+U*.43,U*.012,U*.012);return}
    if(s==='redline'){const gr=g.createLinearGradient(0,cy-U*.6,0,cy+U*.6);gr.addColorStop(0,'rgba(255,40,50,0)');gr.addColorStop(.5,red);gr.addColorStop(1,'rgba(255,40,50,0)');g.fillStyle=gr;g.fillRect(W*.2,cy-U*.6,U*.012,U*1.2);g.globalAlpha=.25;g.fillRect(W*.2-U*.02,cy-U*.6,U*.05,U*1.2);g.globalAlpha=1;
      g.fillStyle='rgba(255,255,255,.04)';g.fillRect(W*.62,0,W*.38,H);rfLogo(g,cx,cy,lw,red);return}
    if(s==='outline'){if(rfOwn())rfImg(g,mi(0),0,0,W,H,1.3,0,0);else rfAnch(g,rfi('blur'),W,H,[.5,.5],1.5);rfMono(g,0,0,W,H);g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,0,W,H);
      const t=nm.toUpperCase(),h=Math.ceil(t.length/2),A=t.slice(0,h),B=t.slice(h);g.save();g.font=`600 ${U*.1}px "Inter",${UI}`;g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=U*.0025;g.textBaseline='middle';g.textAlign='right';g.strokeText(A,cx-lw*.55,cy);g.textAlign='left';g.strokeText(B,cx+lw*.55,cy);g.restore();
      rfOutline(g,cx,cy,lw*.9,red,U*.003);small(rfS('rmInfo').toUpperCase(),cx+lw*.55,cy+U*.06,U*.01,'#ccc','left');return}
    if(s==='grid'){g.fillStyle=bgt('#e9e9e7');g.fillRect(0,0,W,H);const P=[[.2,.06,.42,.18],[.62,.08,.32,.16],[.38,.27,.48,.2],[.12,.5,.48,.22],[.62,.52,.36,.2]];
      P.forEach((p,i)=>{const src=rfOwn()?mi(i+1):rfi(['bldg','stone','board','poster','helmet'][i]);rfImg(g,src,W*p[0],H*p[1],W*p[2],H*p[3],1.1,0,0);if(rfOwn())rfMono(g,W*p[0],H*p[1],W*p[2],H*p[3])});
      small(nm.toUpperCase(),W*.62,H*.78,U*.011,'#444','left');g.fillStyle=red;g.fillRect(W*.62,H*.8,U*.01,U*.01);rfLogo(g,cx,cy,lw,red);return}
    if(s==='end'){const t=fr.j/fr.n,ap=rfEo(t*3);rfLogo(g,cx,cy-U*.02,lw*.72,red);rfTxt(g,nm,cx,cy-U*.02+lh*.36+U*.05,U*.075,'#ffffff','center',500,'"Inter",'+UI,-U*.002);
      g.globalAlpha=ap;rfTxt(g,rfS('rmTag'),cx,cy-U*.02+lh*.36+U*.12,U*.017,'#bdbdbd','center',400,'"Inter",'+UI);g.globalAlpha=1;g.fillStyle=red;g.beginPath();g.arc(cx,H*.83,U*.006,0,7);g.fill();small(rfS('rmUrl').toUpperCase(),cx,H*.86,U*.01,'#555');return}}};
MAT.rfMono=1;BGD.rfMono='#0e0e10';SUG.rfMono={lib:'rfmono',sfx:'thump'};

/* ====================== 2 · rfGrid — Grid Reveal ====================== */
const RG_B=30*.3487;
TPL.rfGrid={fps:30,pv:.3,exact:1,clean:1,sz:'916',
  build(){const b=Bld(),N=432,app=i=>Math.round((.15+i*1.4)*RG_B),col=[0,4,8,2,6,1,5,3,7].map((k,j)=>({k,f:Math.round(132+j*4.6)})),cut=182;
    const shots=[];let f=cut,k=0;while(f<N){const len=Math.round(RG_B*((k%5===4)?2:1));shots.push([f,Math.min(N,f+len),k]);f+=len;k++}
    for(let t=0;t<N;t++){if(t<cut){const ids=[];for(let i=0;i<9;i++)if(t>=app(i))ids.push(mi(i));b.push({ph:'rg',t,a:'grid',sx:[...Array(9)].some((_,i)=>app(i)===t)?'tap':col.some(c=>c.f===t)?'tick':null},ids)}
      else{const sh=shots.find(s=>t>=s[0]&&t<s[1]);b.push({ph:'rg',t,a:'full',k:sh[2],t0:sh[0],t1:sh[1],sx:t===sh[0]?(sh[2]%4===3?'whoosh':'thump'):null},[mi(sh[2]+4)])}}return b.T},
  draw(g,W,H,fr){const t=fr.t,gap=Math.max(1,W*.004);g.fillStyle=bgc('#000');g.fillRect(0,0,W,H);
    if(fr.a==='grid'){const app=i=>Math.round((.15+i*1.4)*RG_B),order=[0,4,8,2,6,1,5,3,7],colF=i=>Math.round(132+order.indexOf(i)*4.6);
      const zoom=t>174?rfEio((t-174)/8):0,tw=W/3,th=H/3;g.save();if(zoom>0){const s=1+zoom*2.1;g.translate(W/2,H/2);g.scale(s,s);g.translate(-W/2,-H/2)}
      for(let i=0;i<9;i++){const a=t-app(i);if(a<0)continue;const r=Math.floor(i/3),c=i%3,x=c*tw+gap/2,y=r*th+gap/2,w=tw-gap,h=th-gap,p=rfEo(a/5),z=1.12-.06*rfC(a/60);
        g.save();g.globalAlpha=p;const sh=(1-p)*h*.06;rfImg(g,mi(i),x,y+sh,w,h,z,0,0);if(!S.rgMono||t<colF(i)){rfMono(g,x,y,w,h)}else{const q=rfC((t-colF(i))/4);if(q<1){g.globalAlpha=1-q;rfMono(g,x,y,w,h)}}g.restore()}
      g.restore();return}
    const p=(t-fr.t0)/Math.max(1,fr.t1-fr.t0),z=1.06+p*.06;rfImg(g,mi(fr.k+4),0,0,W,H,z,0,0);
    if(fr.k%4===3&&p<.35){const q=1-p/.35;g.save();g.globalAlpha=.22*q;for(let i=1;i<6;i++){const s=1+i*.06*q;selfImg(g,0,0,W,H,W/2-W*s/2,H/2-H*s/2,W*s,H*s)}g.restore()}
    if(fr.k===0&&p<.25){g.fillStyle=`rgba(0,0,0,${(1-p/.25)*.5})`;g.fillRect(0,0,W,H)}}};
MAT.rfGrid=1;BGD.rfGrid='#000000';SUG.rfGrid={lib:'rfgrid',sfx:'tap'};

/* ====================== 3 · rfBuild — Logo Build ====================== */
const RB_B=30*.4876;
const RB_APPS=[['solid',9],['outlineD',9],['outlineL',8],['blueprint',12],['labels',10],['echo',12],['browser',15],['phone',12],['solid2',6],['words',14],['words2',10],['app2',10],['glow',10],['tall',10],['phoneD',12],['pattern',8],['terminal',12],['emboss',10]];
TPL.rfBuild={fps:30,pv:.25,exact:1,clean:1,sz:'916',
  build(){const b=Bld();const steps=[[0,'guides'],[45,'columns'],[95,'pen'],[215,'reflect'],[255,'refine'],[282,'reveal']];let f=0;
    for(;f<290;f++){const st=[...steps].reverse().find(s=>f>=s[0]);b.push({ph:'rb',a:'make',t:f,st:st[1],sx:steps.some(s=>s[0]===f)?'tick':(st[1]==='pen'&&f%9===0?'tap':null)})}
    RB_APPS.forEach(([s,n],i)=>{for(let j=0;j<n;j++)b.push({ph:'rb',a:'app',s,t:f,j,n,sx:j===0?(i%3===0?'whoosh':'tap'):null}),f++});
    for(let j=0;j<60;j++,f++)b.push({ph:'rb',a:'cards',t:f,j,sx:j===0?'whoosh':null});
    for(let j=0;j<76;j++,f++)b.push({ph:'rb',a:'end',t:f,j,sx:j===0?'thump':null});return b.T},
  draw(g,W,H,fr){const U=rfU(W,H),cx=W/2,cy=H/2,C1=rfS('rbC1'),C2=rfS('rbC2'),C3=rfS('rbC3'),C4=rfS('rbC4'),C5=rfS('rbC5'),nm=rfName(),NM=nm.toUpperCase(),mono_='"IBM Plex Mono",monospace',
      /* page colours (B) and the ink of the mark on the page (L1) */u=ub(),B1=bgt(C1),B2=bgc(C2),B3=u?hexA(mixA(rgbA(u),lum(u)>.5?[0,0,0]:[255,255,255],.12)):C3,B4=bgt(C4,-.35),L1=bgi(C1,C2),K=c=>bgi(c,C2),T3=u?bgl(Math.min(1,lum(u)+.22)):C3,T5=u?bgl(Math.max(0,lum(u)-.18)):C5;
    const pastel=()=>{g.fillStyle=B2;g.fillRect(0,0,W,H);const bl=(x,y,r,c,a)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,c);gr.addColorStop(1,u?rfA(c,0):'rgba(255,255,255,0)');g.globalAlpha=a;g.fillStyle=gr;g.fillRect(0,0,W,H);g.globalAlpha=1};
      const tt=fr.t/30;bl(W*.25+Math.sin(tt*.7)*W*.05,H*.12,U*.6,T3,.9);bl(W*.8,H*.2,U*.5,T3,.7);bl(W*.15,H*.78,U*.45,T5,.35);bl(W*.9,H*.62,U*.4,T5,.3)};
    const lab=(x,y,a,b2,big)=>{g.save();g.shadowColor='rgba(0,0,0,.12)';g.shadowBlur=U*.02;g.shadowOffsetY=U*.006;g.fillStyle='#fbfaf7';const w=U*(big?.24:.2),h=U*(big?.07:.055);rfRR(g,x,y,w,h,U*.008);g.fill();g.restore();
      rfTxt(g,a,x+U*.016,y+h*.36,U*(big?.026:.017),'#111','left',600,mono_,U*.003);rfTxt(g,b2,x+U*.016,y+h*.72,U*.011,'#8a8a8a','left',500,mono_,U*.001)};
    if(fr.a==='make'){pastel();const t=fr.t,st=fr.st,cw=U*.62,ch=U*.74,ang=-.05+Math.sin(t/60)*.02,skx=.06-t/290*.07;
      // floating faint construction lines in the background
      g.save();g.strokeStyle=rfA(L1,.16);g.lineWidth=U*.002;for(let i=0;i<5;i++){const x=W*(.1+i*.2);g.beginPath();g.moveTo(x,H*.1);g.lineTo(x+U*.1,H*.22);g.lineTo(x+U*.1,H*.85);g.stroke()}g.restore();
      const showT=rfC(t/8);g.save();g.globalAlpha=showT;g.translate(cx,cy+U*.02);g.rotate(ang);g.transform(1,skx*.3,skx,1,0,0);
      g.shadowColor='rgba(40,60,60,.25)';g.shadowBlur=U*.06;g.shadowOffsetY=U*.03;g.fillStyle='#f7f4ec';g.fillRect(-cw/2,-ch/2,cw,ch);g.shadowColor='transparent';
      const lw=U*.0022,inn=(f0,n)=>rfC((t-f0)/n),LW=cw*.62,lx=0,ly=0;
      // guides
      const gh=inn(4,36);g.strokeStyle=rfA(C1,.6);g.lineWidth=lw;const rows=[-.42,-.28,-.1,.1,.28,.42];rows.forEach((r,i)=>{const p=rfEo(gh*6-i);if(p<=0)return;g.beginPath();g.moveTo(-cw*.8,ch*r);g.lineTo(-cw*.8+cw*1.6*p,ch*r);g.stroke()});
      // columns
      const co=inn(45,40);if(co>0){const cols=8;for(let i=0;i<cols;i++){const p=rfEo(co*cols-i);if(p<=0)continue;const x=-cw/2+cw*(i+.5)/cols;if(i%2){g.fillStyle=rfA(C3,.75*p);g.fillRect(x-cw/cols/2,-ch/2,cw/cols,ch)}g.strokeStyle=rfA(C1,.5*p);g.beginPath();g.moveTo(x,-ch*.75);g.lineTo(x,-ch*.75+ch*1.5*p);g.stroke()}}
      // diagonals
      const dg=inn(95,30);if(dg>0){g.strokeStyle=rfA(C1,.5*dg);const a=rfLogoAsp()*LW;[[-1,-1],[1,-1]].forEach(([sx_,sy])=>{g.beginPath();g.moveTo(sx_*LW*.9,-a*.7);g.lineTo(0,-a*.7-LW*.9*.6);g.lineTo(-sx_*LW*.9,-a*.7);g.stroke();g.beginPath();g.moveTo(sx_*LW*.9,a*.7);g.lineTo(0,a*.7+LW*.9*.6);g.lineTo(-sx_*LW*.9,a*.7);g.stroke()})}
      // pen
      const pp=inn(105,110);let tip=null;if(pp>0&&t<282){tip=rfPen(g,lx,ly,LW,rfEio(pp),'#1b1b1b',U*.004,t<255)}
      // reflect: hatch reveal + axis
      if(t>=215){const rp=rfEo((t-215)/35);g.save();rfLogoPath(g,lx,ly,LW);g.clip();g.beginPath();const half=LW*.6*rp;g.rect(-half,-ch,half*2,ch*2);g.clip();g.strokeStyle='#1b1b1b';g.lineWidth=U*.0018;g.beginPath();for(let k=-40;k<40;k++){g.moveTo(k*U*.014-ch,-ch);g.lineTo(k*U*.014+ch,ch)}g.stroke();g.restore();
        g.setLineDash([U*.01,U*.008]);g.strokeStyle=C5;g.lineWidth=U*.002;g.beginPath();g.moveTo(0,-ch*.62);g.lineTo(0,ch*.62);g.stroke();g.setLineDash([])}
      if(t>=255){const fp=rfEo((t-255)/22);g.save();g.globalAlpha=fp;rfLogo(g,lx,ly,LW,C1);g.restore();if(t<275)rfOutline(g,lx,ly,LW,'#1b1b1b',U*.003)}
      g.restore();
      // UI chrome around the card
      g.save();g.globalAlpha=showT;const tlx=cx-cw*.62-U*.06,tly=cy-ch*.2;g.fillStyle='#fbfaf7';g.shadowColor='rgba(0,0,0,.12)';g.shadowBlur=U*.02;rfRR(g,tlx,tly,U*.045,U*.3,U*.02);g.fill();g.shadowColor='transparent';
      const tool={guides:0,columns:1,pen:2,reflect:3,refine:4,reveal:4}[st];for(let i=0;i<6;i++){const y=tly+U*.03+i*U*.045;if(i===tool){g.fillStyle=C1;rfRR(g,tlx+U*.006,y-U*.016,U*.033,U*.032,U*.008);g.fill()}g.strokeStyle=i===tool?'#fff':'#5a6b6b';g.lineWidth=U*.0025;g.beginPath();
        if(i===0){g.moveTo(tlx+U*.015,y-U*.006);g.lineTo(tlx+U*.03,y-U*.006);g.moveTo(tlx+U*.015,y+U*.006);g.lineTo(tlx+U*.03,y+U*.006)}else if(i===1){g.moveTo(tlx+U*.014,y+U*.01);g.lineTo(tlx+U*.031,y-U*.01)}else if(i===2){g.moveTo(tlx+U*.016,y+U*.01);g.lineTo(tlx+U*.022,y-U*.01);g.lineTo(tlx+U*.03,y+U*.01)}else if(i===3){g.moveTo(tlx+U*.0225,y-U*.012);g.lineTo(tlx+U*.0225,y+U*.012);g.moveTo(tlx+U*.014,y+U*.008);g.lineTo(tlx+U*.0225,y-U*.008);g.lineTo(tlx+U*.031,y+U*.008)}else if(i===4){g.moveTo(tlx+U*.0225,y-U*.011);g.lineTo(tlx+U*.033,y);g.lineTo(tlx+U*.0225,y+U*.011);g.lineTo(tlx+U*.012,y);g.closePath()}else{g.rect(tlx+U*.016,y-U*.007,U*.013,U*.013)}g.stroke()}
      const swx=cx+cw*.62+U*.02,swy=cy-ch*.33;g.fillStyle='#fbfaf7';g.shadowColor='rgba(0,0,0,.12)';g.shadowBlur=U*.02;rfRR(g,swx,swy,U*.045,U*.2,U*.02);g.fill();g.shadowColor='transparent';[C2,C3,C1,C4,C5].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(swx+U*.0225,swy+U*.025+i*U*.036,U*.013,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.15)';g.lineWidth=U*.0015;g.stroke()});
      lab(cx-cw*.36,cy-ch*.62-U*.05,NM,'BRAND MARK · '+new Date().getFullYear());
      const lbl={guides:['01 / 06','GUIDES'],columns:['02 / 06','COLUMNS'],pen:['03 / 06','PEN'],reflect:['04 / 06','REFLECT'],refine:['05 / 06','REFINE'],reveal:['06 / 06','DONE']}[st];
      lab(cx-cw*.62,cy+ch*.52,lbl[1],lbl[0],1);const pts=String(Math.min(26,Math.floor(rfC((t-95)/150)*26))).padStart(2,'0');
      lab(cx+cw*.2,cy+ch*.55,'X '+String(Math.floor(200+(t*37)%800)).padStart(4,'0')+' Y '+String(Math.floor(300+(t*53)%700)).padStart(4,'0'),'POINTS '+pts+' / 26');
      if(tip&&t<250){rfCursor(g,0,0,0,'');const pt=(()=>{const p0=[tip[0],tip[1]],c=Math.cos(ang),s=Math.sin(ang);const x=p0[0]+p0[1]*skx,y=p0[0]*skx*.3+p0[1];return[cx+x*c-y*s,cy+U*.02+x*s+y*c]})();rfCursor(g,pt[0],pt[1],U*.04,'Pen',C1)}
      else if(t<105&&t>10){const q=(t%45)/45;rfCursor(g,cx-cw*.3+q*cw*.6,cy-ch*.42+(st==='columns'?q*ch*.2:0),U*.04,st==='guides'?'Line':'Col',C1)}
      g.restore();
      if(t>=276){g.fillStyle=u?rfA(u,rfC((t-276)/6)):`rgba(239,233,223,${rfC((t-276)/6)})`;g.fillRect(0,0,W,H);rfLogo(g,cx,cy,U*.24,L1,rfC((t-276)/6))}
      return}
    if(fr.a==='app'){const s=fr.s,p=fr.j/fr.n,LW=rfLW(U*.24),sm=(t,x,y,al,col)=>rfTxt(g,t,x,y,U*.012,col||'#8a8a8a',al||'left',500,mono_,U*.002);
      const bg=c=>{g.fillStyle=c;g.fillRect(0,0,W,H)};
      if(s==='solid'){bg(B2);rfLogo(g,cx,cy,LW,L1);return}
      if(s==='solid2'){bg(B2);rfLogo(g,cx,cy,LW,L1);rfTxt(g,'',0,0,1,'#000');return}
      if(s==='outlineD'){bg(B1);rfOutline(g,cx,cy,LW,'#e9f1ef',U*.0035);return}
      if(s==='outlineL'){bg(B2);rfOutline(g,cx,cy,LW,L1,U*.0035);return}
      if(s==='blueprint'){bg(B4);g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=U*.002;g.beginPath();for(let i=-6;i<=6;i++){g.moveTo(cx+i*U*.07,0);g.lineTo(cx+i*U*.07,H)}for(let i=-8;i<=8;i++){g.moveTo(0,cy+i*U*.1);g.lineTo(W,cy+i*U*.1)}g.stroke();
        g.strokeStyle='rgba(255,255,255,.3)';const a=rfLogoAsp()*LW;g.beginPath();g.moveTo(cx-LW*.9,cy-a*.55);g.lineTo(cx,cy-a*.55-LW*.6);g.lineTo(cx+LW*.9,cy-a*.55);g.moveTo(cx-LW*.9,cy+a*.55);g.lineTo(cx,cy+a*.55+LW*.6);g.lineTo(cx+LW*.9,cy+a*.55);g.stroke();
        rfPen(g,cx,cy,LW,1,'rgba(255,255,255,.75)',U*.0025,true);sm(NM,W*.08,H*.06);sm('CONSTRUCTION',W*.92,H*.06,'right');sm(String(rfContours().L.reduce((s,o)=>s+o.P.length,0))+' POINTS',W*.08,H*.94);sm('SCALE 1:1',W*.92,H*.94,'right');sm(String(Math.round(a*1000)),cx+LW*.6,cy,'left','#cfd9d8');return}
      if(s==='labels'){const kg=K('#8a8a8a');bg(B2);rfLogo(g,cx,cy,LW,L1);sm(NM,W*.08,H*.06,'left',kg);sm('BRAND MARK',W*.92,H*.06,'right',kg);sm('PRIMARY',W*.08,H*.94,'left',kg);sm(C1.toUpperCase().replace('#',''),W*.92,H*.94,'right',kg);return}
      if(s==='echo'){bg(B3);for(let i=4;i>=1;i--)rfOutline(g,cx,cy,LW*(1+i*.28),L1,U*.0018,.25+.1*(4-i));rfLogo(g,cx,cy,LW,L1);return}
      if(s==='browser'||s==='app2'){const dark=s==='app2';bg(B3);const x0=cx-U*.36,y0=cy-U*.42;g.fillStyle=dark?C1:C2;rfRR(g,x0,y0,U*.9,U*.9,U*.06);g.fill();
        g.fillStyle=dark?C2:C1;rfRR(g,x0+U*.2,y0+U*.03,U*.32,U*.32,U*.06);g.fill();rfLogo(g,x0+U*.36,y0+U*.19,U*.18,dark?C1:C2);rfTxt(g,NM,x0+U*.58,y0+U*.19,U*.09,dark?'#e9e5dc':'#808080','left',500,'"Inter",'+UI);
        g.fillStyle=dark?C2:'#fff';rfRR(g,x0+U*.03,y0+U*.1,U*.13,U*.13,U*.03);g.fill();g.strokeStyle=dark?C1:'#222';g.lineWidth=U*.006;g.beginPath();g.moveTo(x0+U*.07,y0+U*.15);g.lineTo(x0+U*.095,y0+U*.175);g.lineTo(x0+U*.12,y0+U*.15);g.stroke();
        g.fillStyle=dark?'#fff':'#e9e9e9';rfRR(g,x0+U*.03,y0+U*.42,U*.9,U*.1,U*.02);g.fill();rfTxt(g,'←  →',x0+U*.06,y0+U*.47,U*.05,'#555','left',400,'"Inter",'+UI);
        g.fillStyle=dark?'#ffffff':'#dcdcdc';rfRR(g,x0+U*.25,y0+U*.43,U*.6,U*.08,U*.02);g.fill();rfTxt(g,rfS('rbUrl'),x0+U*.28,y0+U*.47,U*.045,'#222','left',500,'"Inter",'+UI);
        g.fillStyle=C4;rfRR(g,x0+U*.03,y0+U*.58,U*.9,U*.4,U*.03);g.fill();const L=wrapLines(g,NM+' '+rfS('rbAbout').toUpperCase(),U*.75,`500 ${U*.028}px ${mono_}`);L.slice(0,4).forEach((l,i)=>rfTxt(g,l,x0+U*.07,y0+U*.65+i*U*.045,U*.028,'#e9efee','left',500,mono_));return}
      if(s==='phone'||s==='phoneD'){const dk=s==='phoneD';bg(dk?B1:B2);const pw=U*.62,ph=U*1.2,x0=cx-pw/2,y0=cy-ph*.42;g.fillStyle=dk?C4:'#f7f7f5';g.strokeStyle=dk?'#0e2022':'#e2e2de';g.lineWidth=U*.012;rfRR(g,x0,y0,pw,ph,U*.09);g.fill();g.stroke();
        rfTxt(g,'9:41',x0+U*.09,y0+U*.07,U*.035,dk?'#fff':'#111','left',600,'"Inter",'+UI);g.fillStyle='#111';rfRR(g,x0+pw*.36,y0+U*.04,pw*.28,U*.055,U*.03);g.fill();
        const ic=U*.32,ix=cx-ic/2,iy=y0+U*.2;g.fillStyle=dk?C2:C4;g.shadowColor='rgba(0,0,0,.2)';g.shadowBlur=U*.03;rfRR(g,ix,iy,ic,ic,U*.07);g.fill();g.shadowColor='transparent';rfLogo(g,cx,iy+ic/2,ic*.55,dk?C1:C2);
        if(p>.45){g.fillStyle=C5;g.beginPath();g.arc(ix+ic-U*.01,iy+U*.01,U*.03,0,7);g.fill();rfTxt(g,'1',ix+ic-U*.01,iy+U*.012,U*.03,'#fff','center',700,'"Inter",'+UI)}
        rfTxt(g,nm,cx,iy+ic+U*.04,U*.025,dk?'#e9f0ef':'#333','center',500,'"Inter",'+UI);g.fillStyle=dk?'rgba(255,255,255,.06)':'rgba(0,0,0,.04)';rfRR(g,x0+U*.05,iy+ic+U*.1,pw-U*.1,U*.36,U*.05);g.fill();return}
      if(s==='words'||s==='words2'){bg(bgc('#f5f1e9'));rfLogo(g,cx,cy-U*.05,LW*.85,L1);rfTxt(g,NM,cx,cy-U*.3,U*.012,K('#9a9a9a'),'center',500,mono_,U*.003);
        rfTxt(g,rfS('rbTag').toUpperCase(),cx,cy+U*.24,rfFit(g,rfS('rbTag').toUpperCase(),U*.86,U*.04,700,'"Inter",'+UI,U*.002),K('#111'),'center',700,'"Inter",'+UI,U*.002);
        if(s==='words2')rfTxt(g,rfS('rbTag2').toUpperCase(),cx,cy+U*.3,rfFit(g,rfS('rbTag2').toUpperCase(),U*.86,U*.04,700,'"Inter",'+UI,U*.002),L1,'center',700,'"Inter",'+UI,U*.002);return}
      if(s==='glow'){const gr=g.createRadialGradient(cx,cy,0,cx,cy,U*.7);gr.addColorStop(0,u?bgl(Math.min(1,lum(u)+.25)):'#ffffff');gr.addColorStop(1,bgc(C3));g.fillStyle=gr;g.fillRect(0,0,W,H);
        g.strokeStyle=rfA(L1,.25);g.lineWidth=U*.002;for(let i=1;i<=3;i++){g.beginPath();g.ellipse(cx,cy+U*.2,U*.15*i,U*.025*i,0,0,7);g.stroke()}
        const d=U*.012;for(let i=8;i>0;i--)rfLogo(g,cx+i*d*.4,cy-p*U*.02+i*d*.15,LW,C4,.12);rfLogo(g,cx,cy-p*U*.02,LW,L1);return}
      if(s==='tall'){bg(B3);g.fillStyle=rfA(L1,.12);g.beginPath();g.moveTo(W*.05,H);g.lineTo(W*.05,H*.2);g.lineTo(W*.3,H*.12);g.lineTo(W*.3,H);g.fill();g.beginPath();g.moveTo(W*.7,H);g.lineTo(W*.7,H*.35);g.lineTo(W*.95,H*.5);g.lineTo(W*.95,H);g.fill();rfLogo(g,cx,cy,LW,bgi(C4,C3));return}
      if(s==='pattern'){bg(B2);const cols=u?[T3,L1,C5,T5]:[C3,C1,C5,'#d9c7ad'];const sz=U*.16;for(let r=-1;r<9;r++)for(let c=-1;c<5;c++){const x=c*sz*1.4+(r%2)*sz*.7+(p*sz*.5),y=r*sz*1.25;rfLogo(g,x,y,sz*.7,cols[(r*3+c+8)%4],.95)}return}
      if(s==='terminal'){bg(B4);const x0=cx-U*.42,y0=cy-U*.3;g.fillStyle='#132a2c';rfRR(g,x0,y0,U*.84,U*.62,U*.03);g.fill();['#ff5f56','#ffbd2e','#27c93f'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(x0+U*.04+i*U*.03,y0+U*.035,U*.009,0,7);g.fill()});
        const lines=['~/'+nm.toLowerCase().replace(/\s+/g,'')+' $ ./build --brand-mark','compiling 26 points × 2 mirrors …','✓ mark built   '+(rfContours().L.length*26)+' kb','✓ deployed → '+rfS('rbUrl'),'~/'+nm.toLowerCase().replace(/\s+/g,'')+' $ _'];
        const n=Math.ceil(p*lines.length*1.4);lines.slice(0,n).forEach((l,i)=>rfTxt(g,l,x0+U*.04,y0+U*.09+i*U*.035,U*.02,i===0||i===4?'#cfe3e1':'#7fb7b0','left',500,mono_));rfLogo(g,cx+U*.2,y0+U*.42,U*.14,'#e9f1ef');return}
      if(s==='emboss'){bg(B2);g.fillStyle=u?bgl(Math.min(1,lum(u)+.07)):'#e6d8c2';g.shadowColor='rgba(0,0,0,.18)';g.shadowBlur=U*.05;g.shadowOffsetY=U*.02;rfRR(g,cx-U*.28,cy-U*.28,U*.56,U*.56,U*.04);g.fill();g.shadowColor='transparent';
        rfLogo(g,cx+U*.004,cy+U*.004,LW*.8,'rgba(255,255,255,.7)');rfLogo(g,cx-U*.003,cy-U*.003,LW*.8,'rgba(120,96,70,.35)');rfLogo(g,cx,cy,LW*.8,u?bgl(Math.max(0,lum(u)-.03)):'#ddcdb5');return}
      return}
    if(fr.a==='cards'){const j=fr.j,gr=g.createRadialGradient(cx,cy,0,cx,cy,H*.7);gr.addColorStop(0,B1);gr.addColorStop(1,B4);g.fillStyle=gr;g.fillRect(0,0,W,H);
      const N=26,cards=[];for(let i=0;i<N;i++){const r=(k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};const z=((r(1)+j/60*1.3)%1.3),f=1/(.25+z);
        cards.push({z,x:cx+(r(2)-.5)*W*1.6*f*.45,y:cy+(r(3)-.5)*H*1.2*f*.45,s:f,rot:(r(4)-.5)*1.2+j*.01*(r(5)-.5),kind:Math.floor(r(6)*5)})}
      cards.sort((a,b)=>b.z-a.z).forEach(c=>{const w=U*.16*c.s,h=w*1.4,col=[C2,'#f6f3ec',C4,C3,'#d9c7ad'][c.kind];g.save();g.translate(c.x,c.y);g.rotate(c.rot);g.globalAlpha=rfC((1.3-c.z)*2.5)*rfC(c.z*4);g.shadowColor='rgba(0,0,0,.3)';g.shadowBlur=w*.15;g.fillStyle=col;rfRR(g,-w/2,-h/2,w,h,w*.06);g.fill();g.shadowColor='transparent';
        rfLogo(g,0,-h*.05,w*.35,c.kind===2?C2:C1);g.restore()});
      const sp=rfEo(j/20);for(let i=6;i>0;i--)rfLogo(g,cx+i*U*.006,cy+i*U*.004,U*.22*sp,'#d9c7ad',.25);rfLogo(g,cx,cy,U*.22*sp,'#f2e9da');return}
    if(fr.a==='end'){const j=fr.j,t=j/76;g.fillStyle=B2;g.fillRect(0,0,W,H);const gr=g.createRadialGradient(cx,cy,0,cx,cy,U*.6);gr.addColorStop(0,u?'rgba(255,255,255,.16)':'rgba(255,255,255,.7)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);
      g.strokeStyle=rfA(L1,.12);g.lineWidth=U*.002;g.beginPath();g.arc(cx,cy-U*.02,U*.38,0,7);g.stroke();
      for(let i=0;i<34;i++){const r=k=>{const x=Math.sin(i*91.3+k*17.7)*43758.5453;return x-Math.floor(x)};const a=r(1)*Math.PI*2,d=U*(.25+r(2)*.55)*(.4+rfEo(t*1.6)*.6)+t*U*.05,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*1.3,sz=U*(.006+r(3)*.012),c=[L1,T3,C5,K(C4)][i%4];
        g.save();g.globalAlpha=rfC(t*4)*.8;g.translate(x,y);g.rotate(r(4)*6+t*2);g.fillStyle=c;g.strokeStyle=c;g.lineWidth=U*.0025;const k=i%4;if(k===0){g.beginPath();g.arc(0,0,sz,0,7);g.fill()}else if(k===1){g.beginPath();g.arc(0,0,sz*1.2,0,7);g.stroke()}else if(k===2)g.fillRect(-sz,-sz,sz*2,sz*2);else{g.beginPath();g.moveTo(-sz*1.5,0);g.lineTo(sz*1.5,0);g.stroke()}g.restore()}
      const sc=.85+rfBack(t*2.5)*.15;g.fillStyle='rgba(0,0,0,.12)';g.beginPath();g.ellipse(cx,cy+U*.2,U*.12,U*.015,0,0,7);g.fill();
      for(let i=5;i>0;i--)rfLogo(g,cx+i*U*.004,cy-U*.02+i*U*.003,rfLW(U*.24)*sc,C4,.18);rfLogo(g,cx,cy-U*.02,rfLW(U*.24)*sc,L1);
      const ta=rfC((j-15)/12);g.globalAlpha=ta;rfTxt(g,rfS('rbUrl'),cx,cy+U*.3,U*.05,K('#141414'),'center',700,'"Inter",'+UI);rfTxt(g,rfS('rbHandle'),cx,cy+U*.35,U*.02,K('#7a7a7a'),'center',500,mono_,U*.004);g.globalAlpha=1;return}}};
BGP.rfBuild='rbC2';BGD.rfBuild='#efe9df';SUG.rfBuild={lib:'rfbuild',sfx:'tap'};

/* ====================== 4 · rfWall — Wall Calendar ====================== */
const RW_B=30*.3493,RW_COL=['#1f7a4d','#1d2fd0','#111111','#f2931b','#1a237e','#6b1f2a','#e01ba8','#111111','#e5562d','#111111','#1f2fd6','#5ac43a'],RW_POP=[['#d8261c','#f7e04a'],['#e01b1b','#f5c400'],['#111111','#ffffff'],['#1b1b1b','#e8b81e'],['#111111','#ffffff'],['#a3171d','#fbd5cf'],['#d6145f','#1b0b2e'],['#1a1a1a','#33c6ff'],['#17c8e8','#ffffff'],['#e0221b','#1b1f7a'],['#3622d8','#d8f046'],['#d220e0','#7d3bff']];
const RWPOP=new WeakMap();
function rwPop(m,k){if(!m||m.kind==='vid'||!m.el)return null;let c=RWPOP.get(m.el);if(!c){c={};RWPOP.set(m.el,c)}if(c[k])return c[k];
  const N=360,cv=document.createElement('canvas');cv.width=cv.height=N;const g=cv.getContext('2d');drawCoverImg(g,m.el,0,0,N,N);const d=g.getImageData(0,0,N,N),p=d.data,[a,b]=RW_POP[k],h=x=>[parseInt(x.slice(1,3),16),parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16)],A=h(a),Bc=h(b),Wc=[250,248,242];
  for(let i=0;i<p.length;i+=4){const l=(p[i]*.3+p[i+1]*.59+p[i+2]*.11)/255,c2=l<.33?A:l<.66?Bc:Wc;p[i]=c2[0];p[i+1]=c2[1];p[i+2]=c2[2]}g.putImageData(d,0,0);return c[k]=cv}
TPL.rfWall={fps:30,pv:.1,exact:1,clean:1,sz:'916',
  build(){const b=Bld(),beats=[3,2,2,2,2,2,2,2,2,2,2,4];let f=0;beats.forEach((n,m)=>{const len=Math.round(n*RW_B),f0=f;for(let j=0;j<len;j++,f++)b.push({ph:'rw',m,t:f,j,len,sx:j===0&&m>0?'paper':null},[mi(m)]);if(m===11){}});return b.T},
  draw(g,W,H,fr){const U=rfU(W,H),m=fr.m,t=fr.t,yr=+rfS('rwYear')||2027,col=RW_COL[m],names=rfList('rwMonths'),days=String(rfS('rwDays')).split(/\s+/).filter(Boolean);
    // background: street photos, change every three months with a whip
    const bgI=Math.floor(m/4)%3,bgSrc=SLOT['rwS'+(bgI+1)]||rfi('st'+(bgI+1)),fb=t/30;const whip=fr.j<4&&m%4===0&&m>0?1-fr.j/4:0;
    if(ub()){/* a plain wall in the picked colour, lit from above */g.fillStyle=ub();g.fillRect(0,0,W,H);const wl=g.createRadialGradient(W*.5,H*.16,W*.1,W*.5,H*.4,H*.85);wl.addColorStop(0,'rgba(255,255,255,.2)');wl.addColorStop(.45,'rgba(255,255,255,0)');wl.addColorStop(1,'rgba(0,0,0,.22)');g.fillStyle=wl;g.fillRect(0,0,W,H)}
    else rfImg(g,bgSrc,0,0,W,H,1.12+fb*.004,Math.sin(fb*.6)*.02+whip*.15,Math.cos(fb*.5)*.01);
    if(whip>0&&!ub()){g.save();g.globalAlpha=.18;for(let i=1;i<6;i++)g.drawImage(g.canvas,-i*W*.03*whip,0,W,H);g.restore()}
    if(!ub()){g.fillStyle='rgba(0,0,0,.08)';g.fillRect(0,0,W,H)}
    const cw=W*.78,x0=(W-cw)/2,iy=H*.15,ih=cw*.66,gy=iy+ih+U*.028,gh=cw*.72,rot=Math.sin(t/23)*.004;
    g.save();g.translate(W/2,iy);g.rotate(rot);g.translate(-W/2,-iy);
    // sheet shadow + clip
    const flip=fr.j<3&&m>0?fr.j/3:1;
    g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=U*.04;g.shadowOffsetY=U*.015;g.fillStyle='#fdfdfb';g.fillRect(x0,iy,cw,ih);g.fillRect(x0,gy,cw,gh);g.restore();
    const drawPage=(mm,sc)=>{g.save();g.translate(0,iy);g.scale(1,sc);g.translate(0,-iy);g.fillStyle='#fdfdfb';g.fillRect(x0,iy,cw,ih);
      const pi=mi(mm),pc=S.rwPop!==false?rwPop(media[pi],mm):null;if(pc)drawCoverImg(g,pc,x0+U*.02,iy+U*.02,cw-U*.04,ih-U*.04);else rfImg(g,pi,x0+U*.02,iy+U*.02,cw-U*.04,ih-U*.04,1.05,0,0);
      rfTxt(g,String(mm+1).padStart(2,'0'),x0+cw-U*.025,iy+U*.045,U*.03,RW_COL[mm],'right',700,'"Inter",'+UI);const ys=String(yr);rfTxt(g,ys.slice(0,2),x0+U*.03,iy+ih-U*.075,U*.03,RW_COL[mm],'left',800,'"Inter",'+UI);rfTxt(g,ys.slice(2),x0+U*.03,iy+ih-U*.04,U*.03,RW_COL[mm],'left',800,'"Inter",'+UI);g.restore()};
    if(flip<1){drawPage(m-1,1);drawPage(m,1);g.save();g.globalAlpha=1-flip;drawPage(m-1,1-flip);g.restore()}else drawPage(m,1);
    // clip
    g.fillStyle=['#111','#111','#c4161c','#c2531b','#c4161c','#c4161c','#111','#111','#111','#111','#1a2fb8','#111'][m];rfRR(g,W/2-U*.05,iy-U*.035,U*.1,U*.05,U*.008);g.fill();g.strokeStyle='#777';g.lineWidth=U*.004;g.beginPath();g.moveTo(W/2-U*.03,iy-U*.035);g.lineTo(W/2-U*.04,iy-U*.06);g.lineTo(W/2+U*.04,iy-U*.06);g.lineTo(W/2+U*.03,iy-U*.035);g.stroke();
    // rings between sheets
    [x0+cw*.35,x0+cw*.65].forEach(x=>{g.strokeStyle='#999';g.lineWidth=U*.004;g.beginPath();g.ellipse(x,gy-U*.014,U*.008,U*.02,0,0,7);g.stroke()});
    // calendar grid
    const nmTxt=names[m]||'';const june=m===5;rfTxt(g,nmTxt,x0+U*.03,gy+U*.07,june?U*.085:U*.066,col,'left',june?400:800,june?'"Pinyon Script",cursive':'"Inter",'+UI,-U*.002);
    const cl=cw-U*.06,cs=cl/7,dy0=gy+U*.155;for(let i=0;i<7;i++){const x=x0+U*.03+cs*(i+.5);g.strokeStyle=col;g.lineWidth=U*.0025;g.beginPath();g.arc(x,dy0,cs*.32,0,7);g.stroke();rfTxt(g,days[i]||'',x,dy0,U*.021,col,'center',600,'"Inter",'+UI)}
    const first=new Date(yr,m,1).getDay(),nd=new Date(yr,m+1,0).getDate();for(let d=1;d<=nd;d++){const k=first+d-1,r=Math.floor(k/7),c=k%7;const x=x0+U*.03+cs*(c+.5),y=dy0+U*.07+r*U*.047;rfTxt(g,String(d).padStart(2,'0'),x,y,U*.03,col,'center',600,'"Inter",'+UI)}
    rfTxt(g,'● '+rfS('rwBrand'),x0+cw-U*.02,gy+gh-U*.022,U*.013,col,'right',600,'"Inter",'+UI);
    g.restore()}};
BGD.rfWall='#3a3a3a';SUG.rfWall={lib:'rfwall',sfx:'paper'};

/* ====================== 5 · rfPad — Slice Your Year ====================== */
const RP_H=30*.6249/2;
TPL.rfPad={fps:30,pv:.2,exact:1,clean:1,sz:'916',
  build(){const b=Bld(),seq=[];const cyc=()=>{seq.push(['cover',2]);for(let m=0;m<12;m++)seq.push(['m'+m,1])};cyc();cyc();seq.push(['cover',2],['end',8]);let f=0,acc=0;
    seq.forEach(([s,n],i)=>{acc+=n*RP_H;const end=Math.round(acc),f0=f;for(;f<end;f++)b.push({ph:'rp',s,t:f,j:f-f0,len:end-f0,sx:f===f0?(s==='end'?null:s==='cover'?'thump':'paper'):null})});return b.T},
  draw(g,W,H,fr){const U=rfU(W,H),bg=rfS('rpBg'),paper=rfS('rpPaper'),ink=rfS('rpInk'),yr=String(rfS('rpYear')),s=fr.s;g.fillStyle=bg;g.fillRect(0,0,W,H);
    rfTxt(g,rfS('rpF1'),W/2-U*.04,H*.915,U*.016,bgi('#f2f2f2','#000000'),'right',700,'"Inter",'+UI);rfTxt(g,rfS('rpF2'),W/2+U*.04,H*.915,U*.016,bgi('#f2f2f2','#000000'),'left',700,'"Inter",'+UI);
    if(s==='end'){return}
    const m=s==='cover'?-1:+s.slice(1),wv=m<0?0:Math.sin(Math.PI*(m+.5)/12),pw=U*(.48+.06*wv),bottom=H*.775,nh=pw*.82,calH=m<0?pw*.13:pw*(.55+.62*wv),top=bottom-nh-calH,x0=W/2-pw/2,wob=Math.sin(fr.t*.7)*U*.002;
    g.save();g.translate(0,wob);g.fillStyle=paper;g.fillRect(x0,top,pw,calH+nh);
    // paper curl shading on new page
    if(fr.j<3&&m>=0){g.fillStyle=`rgba(0,0,0,${.18*(1-fr.j/3)})`;g.fillRect(x0,top,pw,calH*.4)}
    if(m<0){g.fillStyle='#111';g.fillRect(x0,top,pw,calH);rfTxt(g,rfS('rpW1'),x0+pw*.04,top+calH*.55,calH*.55,'#fff','left',700,'"Inter",'+UI,-calH*.02);rfTxt(g,rfS('rpW2'),x0+pw*.96,top+calH*.55,calH*.55,'#fff','right',700,'"Inter",'+UI,-calH*.02);
      for(let i=0;i<4;i++){g.strokeStyle='#bbb';g.lineWidth=U*.002;g.beginPath();g.arc(x0+pw*(.08+i*.28),top+calH*.12,calH*.06,0,7);g.stroke()}}
    else{const months=rfList('rpMonths'),days=String(rfS('rpDays')).split(/\s+/).filter(Boolean),y=+yr||2027,first=new Date(y,m,1).getDay(),nd=new Date(y,m+1,0).getDate(),pd=new Date(y,m,0).getDate();
      const hh=calH*.1,cs=pw/7.4,rh=(calH-hh*2.1)/6.2,fx=x0+pw*.03;rfTxt(g,String(m+1).padStart(2,'0'),fx,top+hh*.45,hh*.42,ink,'left',600,'"Inter",'+UI);rfTxt(g,months[m]||'',x0+pw*.97,top+hh*.45,hh*.42,ink,'right',600,'"Inter",'+UI);
      for(let i=0;i<7;i++){const x=fx+cs*(i+.5);if(i===0||i===6){g.strokeStyle=ink;g.lineWidth=Math.max(1,U*.0018);g.beginPath();g.arc(x,top+hh*1.35,hh*.36,0,7);g.stroke()}rfTxt(g,days[i]||'',x,top+hh*1.35,hh*.42,ink,'center',600,'"Inter",'+UI)}
      for(let k=0;k<42;k++){const r=Math.floor(k/7),c=k%7,d=k-first+1;let txt,grey=false;if(d<1){txt=pd+d;grey=true}else if(d>nd){txt=d-nd;grey=true}else txt=d;if(r>=5&&d>nd&&k%7===0)break;
        const x=fx+cs*(c+.5),yy=top+hh*2.1+rh*(r+.55);rfTxt(g,String(txt),x,yy,Math.min(rh*.62,cs*.5),grey?'#c9c9c5':ink,'center',(c===0||c===6)&&!grey?800:600,'"Inter",'+UI)}}
    // the year, sliced: black fill height follows the months
    const fill=m<0?1:Math.abs(Math.cos(Math.PI*(m+1)/12)),ny=top+calH,px=nh*1.05;g.save();g.beginPath();g.rect(x0,ny,pw,nh);g.clip();g.font=`400 ${px}px "Anton",${UI}`;g.textBaseline='alphabetic';g.textAlign='center';
    const mw=g.measureText(yr).width,sc=pw*.98/mw;g.translate(W/2,ny+nh*.93);g.scale(sc,1);
    g.setLineDash([U*.008,U*.006]);g.strokeStyle=ink;g.lineWidth=U*.0025/sc;g.strokeText(yr,0,0);g.setLineDash([]);
    const fh=nh*fill,firstHalf=m<6;g.save();g.beginPath();if(firstHalf||m<0)g.rect(-pw,-nh*.93+(nh-fh),pw*2,fh);else g.rect(-pw,-nh*.93+(nh-fh),pw*2,fh);g.clip();g.fillStyle=ink;g.fillText(yr,0,0);g.restore();g.restore();
    ['①','②','③','④'].forEach((c,i)=>rfTxt(g,c,x0+pw*(.1+i*.24),ny+nh*(.25+(i%2)*.3),U*.02,'#888','center',400,'"Inter",'+UI));
    rfTxt(g,rfS('rpF1'),x0+pw*.04,ny+nh*.965,U*.012,ink,'left',600,'"Inter",'+UI);rfTxt(g,yr+' ©',x0+pw*.96,ny+nh*.965,U*.012,ink,'right',600,'"Inter",'+UI);
    g.restore()}};
BGP.rfPad='rpBg';BGK.rfPad={rpBg:['c']};BGD.rfPad='#000000';SUG.rfPad={lib:'rfpad',sfx:'paper'};

/* ====================== 6 · rfCards — Name Cards ====================== */
const RC_B=30*.5998,RC_POS=[[0,0,-.08],[.03,-.05,-.12],[-.02,.03,-.06],[.02,.16,.05],[.0,-.09,-.1],[.02,.07,-.03],[-.03,-.03,.06],[.01,.1,-.05]];
TPL.rfCards={fps:30,pv:.55,exact:1,clean:1,sz:'916',
  build(){const b=Bld(),N=Math.max(1,Math.min(8,rfList('rcList').length)),add=Math.round(RC_B),rem=Math.round(RC_B/2);let f=0;
    for(let cyc=0;cyc<2;cyc++){for(let n=1;n<=N;n++)for(let j=0;j<add;j++,f++)b.push({ph:'rc',n,j,t:f,mode:'add',sx:j===0?'slap':null},[...Array(n)].map((_,i)=>mi(i)));
      for(let j=0;j<rem;j++,f++)b.push({ph:'rc',n:N,j:rem,t:f,mode:'hold'},[...Array(N)].map((_,i)=>mi(i)));
      for(let n=N-1;n>=1;n--)for(let j=0;j<rem;j++,f++)b.push({ph:'rc',n,j,t:f,mode:'rem',sx:j===0?'paper':null},[...Array(n)].map((_,i)=>mi(i)));
      for(let j=0;j<add;j++,f++)b.push({ph:'rc',n:1,j:add,t:f,mode:'hold'},[mi(0)])}
    return b.T},
  draw(g,W,H,fr){const U=rfU(W,H),L=rfList('rcList').map(s=>s.split(/—|–|-{1,2}|:/).map(x=>x.trim())),cw=U*.56,ch=cw*1.15,cx=W/2,cy=H*.46,card=rfS('rcCard'),ink=rfS('rcInk');
    g.fillStyle=rfS('rcBg');g.fillRect(0,0,W,H);
    for(let i=0;i<fr.n;i++){const p=RC_POS[i%RC_POS.length],top=i===fr.n-1&&fr.mode==='add',e=top?rfEo(fr.j/5):1,sc=top?1+.06*(1-e):1,dx=p[0]*U+(top?(1-e)*U*.02:0),dy=p[1]*U*1.8-(top?(1-e)*U*.04:0),rot=p[2]+(top?(1-e)*.05:0);
      g.save();g.translate(cx+dx,cy+dy);g.rotate(rot);g.scale(sc,sc);g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=U*.03;g.shadowOffsetY=U*.01;g.fillStyle=card;g.fillRect(-cw/2,-ch/2,cw,ch);g.shadowColor='transparent';
      // oval portrait
      const ow=cw*.22,oh=cw*.29,ox=-cw*.03,oy=-ch*.27;g.save();g.beginPath();g.ellipse(ox,oy,ow/2,oh/2,0,0,7);g.clip();const src=rfOwn()?mi(i):rfi('p'+(i%6+1));rfImg(g,src,ox-ow/2,oy-oh/2,ow,oh,1.35,0,.08);rfMono(g,ox-ow/2,oy-oh/2,ow,oh);g.restore();
      g.strokeStyle=ink;g.lineWidth=U*.0025;g.beginPath();g.ellipse(ox,oy,ow/2,oh/2,0,0,7);g.stroke();
      g.save();g.translate(cw*.42,-ch*.36);g.rotate(Math.PI/2);rfTxt(g,rfS('rcBrand'),0,0,U*.016,ink,'left',500,'"Inter",'+UI);g.restore();
      const it=L[i%L.length]||['',''];[[rfS('rcL1'),it[0]||'',.16],[rfS('rcL2'),it[1]||'',.33]].forEach(([lb,v,yy])=>{const y=ch*yy;rfTxt(g,lb,-cw*.4,y,U*.016,ink,'left',600,'"Inter",'+UI);g.strokeStyle=ink;g.lineWidth=U*.002;g.beginPath();g.moveTo(-cw*.27,y+U*.008);g.lineTo(cw*.32,y+U*.008);g.stroke();
        const px=rfFit(g,v,cw*.55,U*.075,400,'"Mrs Saint Delafield",cursive');g.save();g.translate(cw*.02,y-U*.008);g.rotate(-.12);rfTxt(g,v,0,0,px,ink,'center',400,'"Mrs Saint Delafield",cursive');g.restore()});
      g.restore()}}};
BGP.rfCards='rcBg';BGK.rfCards={rcBg:['c']};BGD.rfCards='#000000';SUG.rfCards={lib:'rfcards',sfx:'slap'};

/* ====================== 7 · rfColor — Colour of the Year ====================== */
const rcoParse=()=>rfList('rcoYears').map(l=>{const a=l.split('·').map(s=>s.trim());const hex=(a[2]||'#cccccc').split('+').map(s=>s.trim());return{y:a[0]||'',n:a[1]||'',c:hex}});
const rcoMix=(a,b,t)=>{const h=x=>[parseInt(x.slice(1,3),16),parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16)],A=h(a),B=h(b);return`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')})`};
const rcoLum=c=>{const v=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));return(v[0]*.3+v[1]*.59+v[2]*.11)/255};
TPL.rfColor={fps:30,pv:.65,exact:1,clean:1,sz:'916',
  build(){const b=Bld(),Y=rcoParse(),n=Y.length,T=[];let f=10;for(let i=0;i<n;i++){T.push(f);const p=i/Math.max(1,n-1);f+=Math.round(3+p*p*9)}
    const tQ=f+14,tFill=tQ+42,tWipe=tFill+26,bgs=5,bgL=46,tEnd=tWipe+8+bgs*bgL,N=tEnd+52;
    for(let t=0;t<N;t++){let o;if(t<tQ){let k=0;for(let i=0;i<n;i++)if(t>=T[i])k=i;o={a:'years',k,t,since:t-T[k],sx:T.includes(t)?'tick':null}}
      else if(t<tWipe+8){o={a:'new',t,q:t-tQ,fill:rfC((t-tFill)/24),wipe:t>=tWipe?rfEio((t-tWipe)/8):0,sx:t===tQ?'thump':t===tFill?'whoosh':null}}
      else if(t<tEnd){const k=Math.floor((t-tWipe-8)/bgL);o={a:'bg',t,k,j:(t-tWipe-8)%bgL,sx:(t-tWipe-8)%bgL===0?'whoosh':null}}
      else o={a:'end',t,j:t-tEnd,sx:t===tEnd?'thump':null};
      o.ph='rco';b.push(o,o.a==='bg'&&rfOwn()?[mi(o.k)]:[])}
    return b.T},
  draw(g,W,H,fr){const U=rfU(W,H),cx=W/2,Y=rcoParse(),base=rfS('rcoBg'),nc=rfS('rcoHex'),chip=rfS('rcoChip'),cw=U*.44,ch=cw*1.25,ccx=cx,ccy=H*.44,K=c=>bgi(c,'#ebe5d6'),W2=bgi('#ffffff','#1a1a1a');
    const head=(yr,col)=>{rfTxt(g,rfS('rcoHead').toUpperCase(),cx,H*.12,U*.017,col||K('#222'),'center',800,'"Inter",'+UI,U*.002);rfTxt(g,yr,cx,H*.165,U*.075,col||K('#111'),'center',800,'"Inter",'+UI,-U*.002)};
    const drawChip=(x,y,rot,cols,name,code,sc,a,fillP,q)=>{g.save();g.translate(x,y);g.rotate(rot);g.scale(sc||1,sc||1);if(a!=null)g.globalAlpha*=a;g.shadowColor='rgba(0,0,0,.22)';g.shadowBlur=U*.03;g.shadowOffsetY=U*.012;g.fillStyle='#ffffff';g.fillRect(-cw/2,-ch/2,cw,ch);g.shadowColor='transparent';
      const sh=ch*.74,sw=cw-U*.0;if(cols.length>1){g.fillStyle=cols[0];g.fillRect(-cw/2,-ch/2,cw/2,sh);g.fillStyle=cols[1];g.fillRect(0,-ch/2,cw/2,sh)}else{g.fillStyle=cols[0];g.fillRect(-cw/2,-ch/2,cw,sh)}
      if(q!=null){g.fillStyle='#f1efe9';g.fillRect(-cw/2,-ch/2,cw,sh);rfTxt(g,'?',0,-ch/2+sh*.48,sh*.5,'#cfcac0','center',800,'"Inter",'+UI);
        if(fillP>0){const lvl=-ch/2+sh*(1-fillP),tt=fr.t*.25;g.save();g.beginPath();g.rect(-cw/2,-ch/2,cw,sh);g.clip();g.fillStyle=nc;g.beginPath();g.moveTo(-cw/2,lvl);for(let i=0;i<=20;i++){const xx=-cw/2+cw*i/20;g.lineTo(xx,lvl+Math.sin(i*.9+tt)*U*.008*(1-fillP*.6))}g.lineTo(cw/2,ch/2);g.lineTo(-cw/2,ch/2);g.closePath();g.fill();g.restore()}}
      rfTxt(g,chip,-cw/2+U*.02,-ch/2+sh+U*.032,U*.022,'#111','left',800,'"Inter",'+UI);rfTxt(g,code,-cw/2+U*.02,-ch/2+sh+U*.06,U*.014,'#555','left',500,'"Inter",'+UI);rfTxt(g,name,-cw/2+U*.02,-ch/2+sh+U*.083,U*.015,'#222','left',600,'"Inter",'+UI);g.restore()};
    const timeline=(k,n)=>{const y=H*.88,x0=W*.2,x1=W*.8;g.setLineDash([U*.004,U*.004]);g.strokeStyle=K('rgba(0,0,0,.35)');g.lineWidth=U*.002;g.beginPath();g.moveTo(x0,y);g.lineTo(x1,y);g.stroke();g.setLineDash([]);
      Y.forEach((o,i)=>{const x=x0+(x1-x0)*i/Math.max(1,Y.length);g.fillStyle=o.c[0];g.fillRect(x-U*.003,y-U*.006,U*.006,U*.012)});if(k!=null){const x=x0+(x1-x0)*k/Math.max(1,Y.length);g.fillStyle=K('#111');g.beginPath();g.arc(x,y,U*.006,0,7);g.fill()}
      rfTxt(g,(Y[0]||{}).y||'',x0,y+U*.025,U*.012,K('#666'),'left',600,'"Inter",'+UI);rfTxt(g,rfS('rcoNew'),x1,y+U*.025,U*.012,K('#666'),'right',600,'"Inter",'+UI)};
    const pile=(k)=>{for(let i=Math.max(0,k-3);i<k;i++){const o=Y[i],d=k-i;drawChip(ccx+Math.sin(i*2.3)*U*.012*d,ccy+d*U*.006,Math.sin(i*1.7)*.05*d,o.c,o.n,o.c.join(' + ').toUpperCase(),1,1)}};
    if(fr.a==='years'){const o=Y[fr.k]||{c:['#ccc'],y:'',n:''};g.fillStyle=rcoMix(base,o.c[0],.22);g.fillRect(0,0,W,H);head(o.y);pile(fr.k);const p=rfEo(fr.since/5);
      drawChip(ccx+(1-p)*-U*.18,ccy+(1-p)*H*.32,(1-p)*-.35,o.c,o.n,o.c.join(' + ').toUpperCase(),1,1);timeline(fr.k);return}
    if(fr.a==='new'){g.fillStyle=base;g.fillRect(0,0,W,H);const q=fr.q;let yr=rfS('rcoNew');if(q<8){const a=String((Y[Y.length-1]||{}).y||''),bb=yr;yr=q<4?a:bb}head(yr);pile(Y.length);
      const p=rfEo(q/7);drawChip(ccx,ccy+(1-p)*H*.3,(1-p)*.2,['#f1efe9'],fr.fill>.6?rfS('rcoName'):rfS('rcoSoon'),fr.fill>.6?nc.toUpperCase():'??-????',1,1,rfEio(fr.fill),1);timeline(Y.length);
      if(fr.wipe>0){const r=Math.hypot(W,H)*fr.wipe;g.save();g.beginPath();g.arc(ccx,ccy,r,0,7);g.clip();rcoBg(g,W,H,0,0);head(rfS('rcoNew'),W2);drawChip(ccx,ccy,0,[nc],rfS('rcoName'),nc.toUpperCase(),1,1);g.restore()}return}
    if(fr.a==='bg'){rcoBg(g,W,H,fr.k,fr.j/46);head(rfS('rcoNew'),W2);drawChip(ccx,ccy,0,[nc],rfS('rcoName'),nc.toUpperCase(),1,1);
      const caps=rfList('rcoCaps');rfTxt(g,caps[fr.k%Math.max(1,caps.length)]||'',cx,ccy+ch/2+U*.05,U*.016,W2,'center',600,'"Inter",'+UI,U*.003);
      const mq=(rfS('rcoMarq')+'  •  ').toUpperCase();g.save();g.font=`800 ${U*.11}px "Inter",${UI}`;const mw=g.measureText(mq).width,off=-((fr.t*U*.012)%mw);g.globalAlpha=.35;g.fillStyle=W2;g.textBaseline='middle';for(let x=off;x<W;x+=mw)g.fillText(mq,x,H*.84);g.restore();return}
    if(fr.a==='end'){const j=fr.j,w=rfEio(j/10);g.fillStyle=base;g.fillRect(0,0,W,H);if(w<1){g.save();g.beginPath();g.arc(ccx,ccy,Math.hypot(W,H)*(1-w),0,7);g.clip();rcoBg(g,W,H,4,1);g.restore()}
      head(rfS('rcoNew'),w<.5?(ub()?W2:'#fff'):K('#111'));drawChip(ccx,ccy,0,[nc],rfS('rcoName'),nc.toUpperCase(),1,1);const a=rfC((j-8)/10);g.globalAlpha=a;rfTxt(g,rfS('rcoEnd').toUpperCase(),cx,ccy+ch/2+U*.06,U*.022,K('#111'),'center',800,'"Inter",'+UI,U*.004);
      rfTxt(g,rfS('rcoSub'),cx,ccy+ch/2+U*.095,U*.016,K('#666'),'center',500,'"Inter",'+UI);rfTxt(g,rfS('rcoUrl'),cx,H*.93,U*.012,K('#888'),'center',500,'"Inter",'+UI,U*.002);g.globalAlpha=1}}};
function rcoBg(g,W,H,k,p){const nc=bgc(rfS('rcoHex')),src=rfOwn()?mi(k):rfi(['pool','ink','wave','swirl','pool'][k%5]),z=1.08+p*.06;rfImg(g,src,0,0,W,H,z,0,(k%2?-1:1)*p*.02);
  g.save();g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(0,0,W,H);g.globalCompositeOperation='color';g.fillStyle=nc;g.fillRect(0,0,W,H);g.globalCompositeOperation='multiply';g.globalAlpha=.25;g.fillStyle=rcoMix(nc,'#000000',.5);g.fillRect(0,0,W,H);if(ub()){/* keep the photo's texture but sit at the picked colour */g.globalCompositeOperation='source-over';g.globalAlpha=.6;g.fillStyle=nc;g.fillRect(0,0,W,H)}g.restore()}
BGP.rfColor='rcoBg';BGK.rfColor={rcoBg:['c']};BGD.rfColor='#ebe5d6';SUG.rfColor={lib:'rfcolor',sfx:'tick'};

const RFORD=['rfMono','rfGrid','rfBuild','rfWall','rfPad','rfCards','rfColor'];
ORDER.push(...RFORD);
