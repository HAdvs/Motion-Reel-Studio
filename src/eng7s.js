/* ======================================================================
   rfShield — Brand Flash (8th reference). 4:5, 7.2 s, 60 hard cuts.
   Every shot redraws the reference layout on a 720×900 grid: same type
   (tight neo-grotesk), same logo spots, same distribution. Brand name,
   logo, colours, all copy and the photos are editable.
   ====================================================================== */
RFN.push('sh_walk','sh_stage','sh_face','sh_desk','sh_wall','sh_mac','sh_hood','sh_hand','sh_room','sh_swirl');
const SHF='"Inter",'+UI;
const shHx=h=>{h=String(h||'#000000');if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)||0)};
const shRgb=a=>`rgb(${a.map(v=>Math.max(0,Math.min(255,Math.round(v)))).join(',')})`;
const shMix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const shL=k=>rfList(k,'/');
/* which photo: your photos in order, else the demo set */
const SH_SLOT={walk:0,face:1,desk:2,wall:3,mac:4,stage:5,hood:6};
const shPh=n=>rfOwn()&&SH_SLOT[n]!=null?mi(SH_SLOT[n]):rfi('sh_'+n);
function shTx(g,s,x,y,px,col,al,wt,ls){rfTxt(g,s,x,y,px,col,al||'left',wt||500,SHF,ls==null?-px*.045:ls,'alphabetic')}
function shW(g,s,px,wt,ls){g.save();g.font=`${wt||500} ${px}px ${SHF}`;try{g.letterSpacing=(ls==null?-px*.045:ls)+'px'}catch(e){}const w=g.measureText(String(s)).width;g.restore();return w}
const shFit=(g,s,maxW,px,wt)=>{const w=shW(g,s,px,wt);return w>maxW?px*maxW/w:px};
/* map dark→D, light→Lt (inv flips first) inside a box */
function shDuo(g,x,y,w,h,D,Lt,inv){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(x,y,w,h);
  if(inv){g.globalCompositeOperation='difference';g.fillStyle='#ffffff';g.fillRect(x,y,w,h)}
  g.globalCompositeOperation='multiply';g.fillStyle=shRgb(Lt.map((v,i)=>Math.max(0,v-D[i])));g.fillRect(x,y,w,h);g.globalCompositeOperation='lighter';g.fillStyle=shRgb(D);g.fillRect(x,y,w,h);g.restore()}
/* logo by height (wide logos cap their width) */
function shLogoH(g,cx,cy,h,col){const a=Math.max(.12,rfLogoAsp()),w=Math.min(h/a,h*4.2);rfLogo(g,cx,cy,w,col);return w}
const shWide=()=>rfLogoAsp()<.55;
/* logo + name lockup; h = logo height; returns width */
function shLock(g,x,y,h,col,al,txCol){const nm=rfName(),wide=shWide(),a=Math.max(.12,rfLogoAsp()),lw=Math.min(h/a,h*4.2),px=h*1.2,gap=h*.32,tw=wide?0:shW(g,nm,px,500),W=lw+(wide?0:gap+tw);let x0=al==='center'?x-W/2:al==='right'?x-W:x;
  rfLogo(g,x0+lw/2,y,lw,col);if(!wide)shTx(g,nm,x0+lw+gap,y+px*.36,px,txCol||col,'left',500);return W}
function shPlane(g,O,U,V,fn){g.save();g.transform(U[0],U[1],V[0],V[1],O[0],O[1]);fn();g.restore()}
function shIcon(g,cx,cy,s,bg,fg,r){g.save();g.fillStyle=bg;rfRR(g,cx-s/2,cy-s/2,s,s,s*(r==null?.23:r));g.fill();rfLogo(g,cx,cy,Math.min(s*.56,s*.5/Math.max(.3,rfLogoAsp())),fg);g.restore()}
function shGradV(g,x,y,w,h,c0,c1){const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,c0);gr.addColorStop(1,c1);g.fillStyle=gr;g.fillRect(x,y,w,h)}
const SHC=()=>{const R=shHx(rfS('shRed')),C=shHx(rfS('shCream'));return{R,C,r:rfS('shRed'),c:rfS('shCream'),cd:S.shCream||DEF.shCream,k:rfS('shDark'),pink:shRgb(shMix(R,[255,255,255],.72)),lt:shRgb(shMix(R,[255,255,255],.45)),dk:shRgb(shMix(R,[0,0,0],.55))}};
/* —— photo backgrounds —— */
function shSwirl(g,p,dark){const K=SHC();rfImg(g,rfi('sh_swirl'),0,0,720,900,1.12+p*.05,-.02+p*.04,0);shDuo(g,0,0,720,900,[4,0,0],K.R.map(v=>Math.min(255,v*1.08)))}
function shTiles(g){shGradV(g,0,0,720,900,bgt('#d9d9d9'),bgt('#b9b9b9',-.08));g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=2;for(let x=-20;x<=740;x+=96){g.beginPath();g.moveTo(x,0);g.lineTo(x,900);g.stroke()}for(let y=10;y<=900;y+=96){g.beginPath();g.moveTo(0,y);g.lineTo(720,y);g.stroke()}
  const gr=g.createRadialGradient(360,420,80,360,450,620);gr.addColorStop(0,'rgba(255,255,255,.25)');gr.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=gr;g.fillRect(0,0,720,900)}
function shFrame(g,x,y,w,h,fn){g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=40;g.shadowOffsetY=18;g.fillStyle='#0c0c0c';g.fillRect(x,y,w,h);g.restore();g.save();g.beginPath();g.rect(x+14,y+14,w-28,h-28);g.clip();g.translate(x+14,y+14);g.scale((w-28)/720,(h-28)/900);fn();g.restore();
  g.strokeStyle='rgba(255,255,255,.08)';g.lineWidth=2;g.strokeRect(x+14,y+14,w-28,h-28)}
/* ===================== the shots ===================== */
const SHD={
 /* red silhouette, two vertical text columns, logo bottom centre */
 sil(g,p,v){const K=SHC();rfImg(g,shPh('walk'),0,0,720,900,1.08+p*.04,.01,0);
   if(v==='cy'){shDuo(g,0,0,720,900,[0,0,0],[255,255,255]);shDuo(g,0,0,720,900,ub()?shMix(K.R,[0,0,0],.7):[10,40,150],ub()?shMix(K.R,[255,255,255],.62):[90,255,235],1)}else shDuo(g,0,0,720,900,shMix(K.R,[0,0,0],.82),shMix(K.R,[255,255,255],.06));
   const ink=v==='cy'?'#0b0b0b':K.c,ink2=v==='cy'?ink:K.cd,rows=shL('shVert').map(r=>r.split('·').map(s=>s.trim().replace(/^Brand Name$/i,rfName())));const ys=[140,300,452,600];
   rows.slice(0,4).forEach((r,i)=>{[[332,r[0]],[372,r[1]]].forEach(([x,s])=>{if(!s)return;g.save();g.translate(x,ys[i]+70);g.rotate(-Math.PI/2);shTx(g,s,0,0,10.5,ink2,'left',500,0);g.restore()})});
   rfLogo(g,360,742,Math.min(84,62/Math.max(.3,rfLogoAsp())),ink)},
 /* conference stage: red screen with the talk title */
 stage(g,p){const K=SHC();rfImg(g,shPh('stage'),0,0,720,900,1.02+p*.03,0,.13);
   g.save();g.globalCompositeOperation='multiply';g.fillStyle=K.r;g.fillRect(0,0,720,900);g.restore();
   const gr=g.createLinearGradient(0,0,0,700);gr.addColorStop(0,K.r);gr.addColorStop(.8,K.lt);gr.addColorStop(.93,(c=>`rgba(${c.map(Math.round).join(',')},.9)`)(shMix(K.R,[255,255,255],.55)));gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,720,700);
   g.save();g.translate(0,8);g.rotate(.045);const ev=shL('shEvent'),by=shL('shBy'),c=rfA(rfS('shCream'),.93);
   shLock(g,34,40,22,c,'left');shTx(g,rfS('shTag'),690,92,11,c,'right',500,0);
   const px=Math.min(...ev.map(s=>shFit(g,s,540,98,500)));ev.forEach((s,i)=>shTx(g,s,30,186+i*px*.92,px,c,'left',500));
   by.forEach((s,i)=>shTx(g,s,34,560+i*25,26,rfA(rfS('shCream'),.75),'left',500));g.restore()},
 /* 98% — black band over a red blurred photo */
 stat(g,p){const K=SHC();rfImg(g,shPh('desk'),0,390,720,510,1.12+p*.05,.04-p*.06,0);shDuo(g,0,390,720,510,shMix(K.R,[0,0,0],.15),shMix(K.R,[255,255,255],.9));
   g.fillStyle=K.k;g.fillRect(0,0,720,392);const s=rfS('shS1'),px=shFit(g,s,660,330,500);shTx(g,s,24,290,px,K.cd,'left',500,-px*.06);
   shL('shC1').forEach((t,i)=>shTx(g,t,34,348+i*16,14,K.cd,'left',500,0));shL('shC1b').forEach((t,i)=>shTx(g,t,470,348+i*16,14,K.cd,'left',500,0))},
 /* logo construction grid */
 grid(g,p){const K=SHC();g.fillStyle=bgt('#030303');g.fillRect(0,0,720,900);const cx=360,cy=438,w=Math.min(300,250/Math.max(.35,rfLogoAsp())),h=w*rfLogoAsp(),e=rfEo(p*2.2);
   g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=1.2;g.setLineDash([4,4]);[[cx-w/2,cy-h/2-60,cx-w/2,cy+h/2+60],[cx+w/2,cy-h/2-60,cx+w/2,cy+h/2+60],[cx-w/2-70,cy-h/2,cx+w/2+70,cy-h/2],[cx-w/2-70,cy+h/2,cx+w/2+70,cy+h/2]].forEach(l=>{g.beginPath();g.moveTo(l[0],l[1]);g.lineTo(l[0]+(l[2]-l[0])*e,l[1]+(l[3]-l[1])*e);g.stroke()});g.setLineDash([]);
   rfOutline(g,cx,cy,w,'rgba(255,255,255,.75)',1.6);try{const C=rfContours();g.fillStyle=bgt('#030303');g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.3;C.L.forEach(o=>{const n=o.P.length,st=Math.max(1,Math.floor(n/6));for(let i=0;i<n;i+=st){const q=o.P[i];g.beginPath();g.rect(cx+q[0]*w-3,cy+q[1]*w-3,6,6);g.fill();g.stroke()}})}catch(err){}
   g.fillStyle=K.r;const bar=(x,y,ww,hh)=>g.fillRect(x,y,ww,hh);bar(cx-w/2,cy-h/2-92,w*e,5);[[cx-w/2-78,cy-h/2+4],[cx+w/2+74,cy-h/2+4],[cx-w/2-78,cy+h/2-58],[cx+w/2+74,cy+h/2-58]].forEach(q=>bar(q[0],q[1],5,54*e));bar(cx-w/2+10,cy+h/2+80,58*e,5);bar(cx+w/2-68,cy+h/2+80,58*e,5);
   const lb=(s,x,y)=>shTx(g,s,x,y,10,'rgba(255,255,255,.7)','center',500,0);lb('5x',cx,cy-h/2-104);lb('1x',cx-w/2-92,cy-h/2+30);lb('1x',cx+w/2+92,cy-h/2+30);lb('1x',cx-w/2-92,cy+h/2-30);lb('1x',cx+w/2+92,cy+h/2-30);lb('0.5x',cx-w/2+39,cy+h/2+100);lb('0.5x',cx+w/2-39,cy+h/2+100);
   shTx(g,'Logo Grid',20,24,10,'rgba(255,255,255,.75)','left',500,0);shTx(g,rfName(),700,24,10,'rgba(255,255,255,.75)','right',500,0)},
 /* logo alone on a flat colour or on the red swirl */
 logo(g,p,v){const K=SHC(),bg={r:K.r,c:bgt(K.cd),k:bgt(K.k)}[v[0]],f0={r:K.r,c:K.c,k:K.k}[v[1]],fg=!ub()?f0:v[1]==='r'?bgi(K.r,lum(bg)>.5?'#000000':'#ffffff',bg):v[1]==='c'&&v[0]==='k'?K.cd:v[1]==='k'?bgi(f0,'#e8323f'):f0;if(v[0]==='s')shSwirl(g,p);else{g.fillStyle=bg;g.fillRect(0,0,720,900)}rfLogo(g,360,450,Math.min(190,150/Math.max(.3,rfLogoAsp())),fg)},
 /* dock with three app icons */
 dock(g,p){const K=SHC();shSwirl(g,p);g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=30;g.fillStyle='rgba(60,60,66,.62)';rfRR(g,75,368,575,218,56);g.fill();g.restore();g.strokeStyle='rgba(255,255,255,.14)';g.lineWidth=2;rfRR(g,75,368,575,218,56);g.stroke();
   // generic icon 1: blue chat
   g.save();const a=g.createLinearGradient(0,400,0,550);a.addColorStop(0,'#5fc8ff');a.addColorStop(1,'#1677e8');g.fillStyle=a;rfRR(g,108,404,146,146,34);g.fill();g.fillStyle='#fff';rfRR(g,140,438,82,58,16);g.fill();g.beginPath();g.moveTo(160,492);g.lineTo(152,514);g.lineTo(178,494);g.fill();g.restore();
   shIcon(g,362,477,146,K.r,K.c,.23);
   g.save();g.fillStyle='#ffffff';rfRR(g,469,404,146,146,34);g.fill();const cols=['#f6c343','#f39a2b','#ec4d4d','#d64aa6','#8b5cf6','#3b82f6','#22c1c3','#57c84d'];cols.forEach((c,i)=>{g.save();g.translate(542,477);g.rotate(i*Math.PI/4);g.globalAlpha=.85;g.fillStyle=c;g.beginPath();g.ellipse(0,-26,15,26,0,0,7);g.fill();g.restore()});g.restore();
   g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.arc(362,568,4,0,7);g.fill()},
 /* gallery room with the red wall and the big figure */
 studio(g,p){const K=SHC();rfImg(g,rfi('sh_room'),0,0,720,900,1.1+p*.04,0,0);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,0,720,900);
   const gr=g.createLinearGradient(0,137,588,625);gr.addColorStop(0,K.r);gr.addColorStop(1,shRgb(shMix(K.R,[0,0,0],.12)));g.fillStyle=gr;g.fillRect(0,137,588,488);
   g.save();g.fillStyle='rgba(255,255,255,.32)';g.fillRect(500,100,220,540);g.restore();g.fillStyle='#111';g.fillRect(670,118,22,22);rfLogo(g,681,129,14,'#ffffff');
   const s=rfS('shS2'),px=shFit(g,s,500,190,500);shTx(g,s,110,392,px,K.c,'left',500,-px*.06);shTx(g,rfS('shC2'),114,432,11,K.c,'left',500,0);shTx(g,rfS('shC2b'),114,592,11,K.c,'left',500,0);
   g.fillStyle='#0b0b0b';g.fillRect(325,470,140,72);g.save();g.beginPath();g.rect(325,470,140,72);g.clip();shLock(g,395,506,10,'#ffffff','center');g.restore();
   g.fillStyle='rgba(20,20,20,.9)';g.fillRect(290,600,90,6);g.fillRect(330,606,6,44);g.fillRect(300,648,60,4)},
 /* poster: blurred portrait, headline bottom-left, logo top-left, contact top-right */
 poster(g,p,v){const K=SHC(),lime=v==='lime';rfImg(g,shPh('face'),0,0,720,900,1.06+p*.05,0,-.02);
   if(lime)shDuo(g,0,0,720,900,shHx(bgt(rfS('shLime'))),shMix(shHx(K.cd),[255,255,255],.3),1);else shDuo(g,0,0,720,900,shMix(K.R,[0,0,0],.92),shMix(K.R,[255,255,255],.08));
   const ink=lime?'#0b0b0b':K.c;rfLogo(g,72,70,Math.min(54,46/Math.max(.3,rfLogoAsp())),ink);shL('shWeb').forEach((t,i)=>shTx(g,t,668,66+i*17,14,ink,'right',500,0));
   const L=shL('shHead'),px=Math.min(...L.map(s=>shFit(g,s,600,118,500)));L.forEach((s,i)=>shTx(g,s,52,735+i*px*.9-(L.length-2)*px*.9,px,ink,'left',500))},
 framed(g,p,v){shTiles(g);const z=1+p*.03;g.save();g.translate(360,450);g.scale(z,z);g.translate(-360,-450);shFrame(g,118,96,486,712,()=>{v==='stat'?SHD.stat(g,p):SHD.poster(g,p,'red')});g.restore()},
 /* wordmark over a tinted photo */
 word(g,p,v){const K=SHC(),src=v==='mac'?shPh('mac'):shPh('wall');rfImg(g,src,0,0,720,900,1.08+p*.05,v==='mac'?.03:-.02,0);
   if(v==='grey'){shDuo(g,0,0,720,900,[25,25,25],shHx(bgt('#eeeeee')));shLock(g,360,445,40,'#111111','center')}else{shDuo(g,0,0,720,900,shMix(K.R,[0,0,0],.75),shMix(K.R,[255,255,255],.12));shLock(g,360,v==='mac'?450:445,40,K.c,'center')}
   if(v!=='mac'){const ink=v==='grey'?'#111':K.c;shL('shProof').forEach((t,i)=>shTx(g,t,38,40+i*14,12,ink,'left',500,0));shTx(g,rfS('shHandle'),690,884,11,ink,'right',500,0)}},
 /* three stacked boxes */
 boxes(g,p){const K=SHC();shGradV(g,0,0,720,900,bgt('#e9e9e9'),bgt('#cfcfcf',-.08));const dx=-p*18,dy=p*8,U=[.92,-.39],V=[.4,.93];
   [[-60,10,1],[-90,300,0],[-120,590,1]].forEach(([ox,oy,flip])=>{const O=[ox+dx,oy+dy],L=900,Wd=215,Dp=64;
     g.save();g.fillStyle=shRgb(shMix(K.R,[0,0,0],.3));g.beginPath();g.moveTo(O[0]+V[0]*Wd,O[1]+V[1]*Wd);g.lineTo(O[0]+V[0]*Wd+U[0]*L,O[1]+V[1]*Wd+U[1]*L);g.lineTo(O[0]+V[0]*Wd+U[0]*L,O[1]+V[1]*Wd+U[1]*L+Dp);g.lineTo(O[0]+V[0]*Wd,O[1]+V[1]*Wd+Dp);g.closePath();g.shadowColor='rgba(0,0,0,.3)';g.shadowBlur=30;g.shadowOffsetY=20;g.fill();g.restore();
     shPlane(g,O,U,V,()=>{const gr=g.createLinearGradient(0,0,L,Wd);gr.addColorStop(0,K.r);gr.addColorStop(1,shRgb(shMix(K.R,[255,255,255],.12)));g.fillStyle=gr;g.fillRect(0,0,L,Wd);g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=3;g.strokeRect(24,22,L-48,Wd-44);
       g.save();if(flip){g.translate(L*.62,Wd*.5);g.rotate(Math.PI)}else g.translate(L*.33,Wd*.5);shLock(g,0,0,26,K.c,'center');g.restore();
       g.save();g.translate(L-70,Wd*.5);g.rotate(Math.PI/2);shTx(g,rfS('shTag'),0,0,9,K.c,'center',500,0);g.restore()})});
   g.fillStyle='rgba(255,255,255,.05)';g.fillRect(0,0,720,900)},
 /* opened box with the inner card */
 openbox(g,p){const K=SHC();shGradV(g,0,0,720,900,bgt('#ededed'),bgt('#d6d6d6',-.08));const dz=p*10;
   shPlane(g,[-40-dz,300],[.97,-.12],[.16,.99],()=>{g.fillStyle=K.r;g.fillRect(0,0,320,640);const L=shL('shHead');L.forEach((s,i)=>shTx(g,s,-150,140+i*68,74,K.c,'left',500));shTx(g,rfName(),200,540,8,K.c,'left',500,0)});
   g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=40;g.shadowOffsetY=20;shPlane(g,[270-dz,95],[.97,-.12],[.1,.99],()=>{g.fillStyle=shRgb(shMix(K.R,[0,0,0],.2));g.fillRect(0,0,520,640)});g.restore();
   shPlane(g,[270-dz,95],[.97,-.12],[.1,.99],()=>{g.fillStyle=K.r;g.fillRect(0,0,520,640);g.fillStyle=shRgb(shMix(K.R,[0,0,0],.35));g.fillRect(26,26,494,588);
     const gr=g.createLinearGradient(0,40,0,600);gr.addColorStop(0,K.r);gr.addColorStop(1,shRgb(shMix(K.R,[255,255,255],.22)));g.fillStyle=gr;g.fillRect(48,44,460,540);shLock(g,72,86,14,K.c,'left');
     ['Protection · Ownership','Registry · Verification'].forEach((t,i)=>shTx(g,t,330,150+i*14,8,K.c,'left',500,0))})},
 /* dark interior with a grey sign */
 sign(g,p){shGradV(g,0,0,720,900,bgt('#141414'),bgt('#050505',-.08));g.strokeStyle='rgba(255,255,255,.06)';g.lineWidth=3;for(let i=0;i<8;i++){g.beginPath();g.moveTo(-100+i*90,900);g.lineTo(300+i*90,520);g.stroke()}
   g.fillStyle='#0f0f0f';g.fillRect(60,330,600,170);g.strokeStyle='rgba(255,255,255,.07)';g.strokeRect(60,330,600,170);shLock(g,360+p*6,416,36,'#8c8c8c','center')},
 /* business cards */
 cards(g,p){const K=SHC();shGradV(g,0,0,720,900,bgt('#e7e7e7'),bgt('#d4d4d4',-.08));const card=(O,U,V,fn)=>{g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=26;g.shadowOffsetY=14;shPlane(g,[O[0],O[1]+10],U,V,()=>{g.fillStyle='#151515';g.fillRect(0,0,350,200)});g.restore();shPlane(g,O,U,V,()=>{const gr=g.createLinearGradient(0,0,350,200);gr.addColorStop(0,K.r);gr.addColorStop(1,shRgb(shMix(K.R,[255,255,255],.25)));g.fillStyle=gr;g.fillRect(0,0,350,200);fn()})};
   const U=[1.03,-.66],V=[.72,.6],s=p*6;
   card([70-s,430],U,V,()=>{rfLogo(g,320,26,22,K.cd);shL('shHead').forEach((t,i)=>shTx(g,t,24,150+i*16,15,K.cd,'left',500))});
   card([212+s,570],U,V,()=>{shL('shPerson').forEach((t,i)=>shTx(g,t,24,40+i*14,12,K.cd,'left',500));shL('shWeb').forEach((t,i)=>shTx(g,t,190,150+i*12,9,K.cd,'left',500,0))})},
 /* phone lying at an angle, app screen */
 phone(g,p){const K=SHC();shGradV(g,0,0,720,900,bgt('#eeeeee'),bgt('#cfcfcf',-.08));const up=[.857,-.514],rt=[.514,.857],s=1.02,O=[620-rt[0]*150*s*.8+p*-8,262-rt[1]*150*s*.8+p*6],U=[rt[0]*s*.8,rt[1]*s*.8],V=[-up[0]*s,-up[1]*s];
   g.save();g.shadowColor='rgba(0,0,0,.4)';g.shadowBlur=40;g.shadowOffsetY=26;shPlane(g,O,U,V,()=>{g.fillStyle='#111';rfRR(g,-14,-14,328,648,48);g.fill()});g.restore();
   shPlane(g,O,U,V,()=>{g.save();rfRR(g,0,0,300,620,36);g.clip();rfImg(g,rfi('sh_swirl'),0,0,300,620,1.3,.1,0);shDuo(g,0,0,300,620,[4,0,0],K.R);rfLogo(g,150,250,74,K.c);
     shL('shHead').forEach((t,i)=>shTx(g,t,24,70+i*24,24,K.c,'left',500));g.fillStyle=K.c;rfRR(g,24,520,118,40,20);g.fill();rfRR(g,158,520,118,40,20);g.fill();shTx(g,'Log In',83,546,13,'#111','center',500,0);shTx(g,'Register',217,546,13,'#111','center',500,0);
     g.fillStyle=K.r;rfRR(g,24,572,252,30,15);g.fill();shTx(g,'Sign in with Apple',150,592,11,K.c,'center',500,0);g.restore();shTx(g,'9:41',40,26,12,'#fff','left',600,0)})},
 /* white app card with the 20+ image */
 card20(g,p){const K=SHC();const gr=g.createLinearGradient(0,0,0,900);gr.addColorStop(0,K.r);gr.addColorStop(1,K.pink);g.fillStyle=gr;g.fillRect(0,0,720,900);const z=1+p*.04;g.save();g.translate(360,450);g.scale(z,z);g.translate(-360,-450);
   g.save();g.shadowColor='rgba(0,0,0,.2)';g.shadowBlur=30;g.shadowOffsetY=10;g.fillStyle='#ffffff';rfRR(g,165,238,390,422,26);g.fill();g.restore();
   g.save();rfRR(g,186,256,348,282,8);g.clip();g.fillStyle='#050505';g.fillRect(186,256,348,282);rfImg(g,rfi('sh_swirl'),186,256,348,282,1.2,.15,.1);shDuo(g,186,256,348,282,[3,0,0],K.R);const s=rfS('shS3'),px=shFit(g,s,320,160,500);shTx(g,s,196,420,px,K.cd,'left',500,-px*.06);
   shL('shC3').forEach((t,i)=>shTx(g,t,200,500+i*10,8,K.cd,'left',500,0));shTx(g,rfName(),520,505,8,K.cd,'right',500,0);g.restore();
   shIcon(g,226,600,90,K.r,K.c,.18);shTx(g,rfName(),290,612,fitPx(g,rfName(),240,34),'#111','left',500);g.restore();
   function fitPx(g,s,m,px){return shFit(g,s,m,px,500)}},
 /* phone home screen, the brand app with a badge */
 home(g,p,v){const K=SHC();const gr=g.createLinearGradient(0,0,720,900);gr.addColorStop(0,K.r);gr.addColorStop(1,K.lt);g.fillStyle=gr;g.fillRect(0,0,720,900);const z=v==='b'?1.06:1,sh=p*10;
   g.save();g.translate(360,450);g.rotate(.05);g.scale(z,z);g.translate(-360+sh,-450);
   g.fillStyle='#2b2b2e';rfRR(g,160,92,700,1100,110);g.fill();g.fillStyle='#070707';rfRR(g,176,108,668,1070,96);g.fill();g.fillStyle='#1a1a1c';g.fillRect(150,300,12,90);g.fillRect(150,410,12,90);
   shTx(g,'9:41',348,206,34,'#ffffff','center',600,0);const lab=[rfName(),'Calendar','Photos','Mail','Notes','Reminders'],X=[355,512,667],Y=[362,595,828];
   for(let r=0;r<3;r++)for(let c=0;c<3;c++){const x=X[c],y=Y[r],i=r*3+c,s=124;g.save();
     if(i===0){shIcon(g,x,y,s,'#121212',K.r,.24);g.fillStyle='#ff3b30';g.beginPath();g.arc(x+56,y-56,20,0,7);g.fill();shTx(g,'2',x+56,y-48,22,'#fff','center',600,0)}
     else{const C=['',['#ffffff'],['#ffffff'],['#2f8cff','#16c0ff'],['#fffbe6','#ffd84a'],['#ffffff'],['#ff4f6d','#c2185b'],['#111111'],['#ff6a3d','#ffbf3d']][i];const gg=g.createLinearGradient(0,y-s/2,0,y+s/2);gg.addColorStop(0,C[0]);gg.addColorStop(1,C[1]||C[0]);g.fillStyle=gg;rfRR(g,x-s/2,y-s/2,s,s,s*.24);g.fill();
       if(i===1){shTx(g,'Tue',x,y-22,22,'#ff3b30','center',500,0);shTx(g,'1',x,y+42,60,'#111','center',400,0)}
       if(i===2){['#f6c343','#f39a2b','#ec4d4d','#d64aa6','#8b5cf6','#3b82f6','#22c1c3','#57c84d'].forEach((cc,j)=>{g.save();g.translate(x,y);g.rotate(j*Math.PI/4);g.globalAlpha=.85;g.fillStyle=cc;g.beginPath();g.ellipse(0,-20,12,20,0,0,7);g.fill();g.restore()})}
       if(i===3){g.fillStyle='#fff';g.fillRect(x-38,y-24,76,48);g.strokeStyle='#2f8cff';g.lineWidth=4;g.beginPath();g.moveTo(x-38,y-24);g.lineTo(x,y+6);g.lineTo(x+38,y-24);g.stroke()}
       if(i===4){g.fillStyle='rgba(0,0,0,.12)';for(let k=0;k<3;k++)g.fillRect(x-40,y+k*20-4,80,3)}
       if(i===5){['#ff3b30','#2f8cff','#ff9f0a'].forEach((cc,k)=>{g.fillStyle=cc;g.beginPath();g.arc(x-30,y-24+k*24,7,0,7);g.fill();g.fillStyle='rgba(0,0,0,.15)';g.fillRect(x-14,y-26+k*24,50,3)})}
       if(i===7){shTx(g,'tv',x,y+16,48,'#fff','center',600,0)}
       if(i===8){g.fillStyle='#fff';g.beginPath();g.moveTo(x-20,y+24);g.lineTo(x+26,y-30);g.lineTo(x+6,y+30);g.closePath();g.fill()}}
     if(r<2)shTx(g,lab[i],x,y+92,22,'#ffffff','center',500,0);g.restore()}
   g.restore()},
 /* app-store card */
 store(g,p){const K=SHC();const gr=g.createLinearGradient(0,0,0,900);gr.addColorStop(0,K.r);gr.addColorStop(1,'#fff3f0');g.fillStyle=gr;g.fillRect(0,0,720,900);const z=1+p*.04;g.save();g.translate(360,450);g.scale(z,z);g.translate(-360,-450);
   g.save();g.shadowColor='rgba(0,0,0,.15)';g.shadowBlur=30;g.shadowOffsetY=10;g.fillStyle='#ffffff';rfRR(g,155,300,410,300,30);g.fill();g.restore();
   const ig=g.createLinearGradient(187,350,305,470);ig.addColorStop(0,K.r);ig.addColorStop(1,shRgb(shMix(K.R,[255,255,255],.35)));g.fillStyle=ig;rfRR(g,188,348,118,118,26);g.fill();g.fillStyle='rgba(255,255,255,.9)';rfRR(g,212,372,70,70,14);g.fill();rfLogo(g,247,407,Math.min(48,40/Math.max(.3,rfLogoAsp())),K.r);
   shTx(g,rfName(),330,372,shFit(g,rfName(),220,26,600),'#111','left',600);shTx(g,rfS('shApp'),331,394,13,'#8a8a8a','left',500,0);g.fillStyle='#1f7aff';rfRR(g,330,418,66,28,14);g.fill();shTx(g,'GET',363,437,13,'#fff','center',700,0);
   const R=shL('shRate'),hd=['RATINGS','AGE RATING','CHART'],sub=['★★★★★','Years Old','Productivity'];[237,360,483].forEach((x,i)=>{shTx(g,hd[i],x,505,8,'#9a9a9a','center',600,0);shTx(g,R[i]||'',x,538,28,'#6e6e6e','center',500,0);shTx(g,sub[i],x,556,8,'#9a9a9a','center',500,0);if(i){g.fillStyle='#e3e3e3';g.fillRect(x-62,500,2,58)}});g.restore()},
 /* hand holding the brand card */
 hand(g,p){const K=SHC(),im=rfi('sh_hand');const z=1+p*.04;g.save();g.translate(360,450);g.scale(z,z);g.translate(-360,-450);rfImg(g,im,0,0,720,900,1,0,0);
   const P=q=>[q[0]*.8,q[1]*.8+3.2],A=P([199,517]),B=P([502,200]),D=P([413,724]),Lu=[(B[0]-A[0])/440,(B[1]-A[1])/440],Lv=[(D[0]-A[0])/300,(D[1]-A[1])/300];
   shPlane(g,A,Lu,Lv,()=>{const gr=g.createLinearGradient(0,0,440,300);gr.addColorStop(0,K.r);gr.addColorStop(1,shRgb(shMix(K.R,[255,255,255],.12)));g.fillStyle=gr;g.fillRect(0,0,440,300);g.fillStyle='#141414';g.fillRect(345,0,42,300);
     shLock(g,24,40,18,K.c,'left');shL('shPerson').forEach((t,i)=>shTx(g,t,24,200+i*16,13,K.c,'left',500));shL('shWeb').forEach((t,i)=>shTx(g,t,24,250+i*13,10,K.c,'left',500,0))});
   g.restore()},
 /* hooded figure, logo on the cap */
 hood(g,p){const K=SHC();rfImg(g,shPh('hood'),0,0,720,900,1.04+p*.04,0,0);if(rfOwn()||ub()){shDuo(g,0,0,720,900,[8,8,8],K.R)}rfLogo(g,360,246,Math.min(46,38/Math.max(.3,rfLogoAsp())),'#9a9a9a')}
};
/* ---- shot list: [start second, shot, variant] — exact cut points of the reference ---- */
const SH_SEQ=[[0,'sil'],[.1,'sil','cy'],[.167,'boxes'],[.2,'boxes'],[.3,'dock'],[.367,'stage'],[.5,'stat'],[.6,'grid'],[.7,'logo','rc'],[.767,'dock'],[.867,'studio'],[1,'framed'],[1.2,'poster'],[1.3,'poster','lime'],[1.4,'word','red'],[1.6,'word','grey'],[1.7,'cards'],[1.767,'logo','sc'],[1.9,'word','mac'],[2,'phone'],
 [2.1,'card20'],[2.3,'stage'],[2.467,'home'],[2.5,'home','b'],[2.567,'logo','cr'],[2.7,'logo','kr'],[2.8,'logo','sc'],[2.967,'openbox'],[3.067,'sign'],[3.2,'dock'],[3.267,'store'],[3.367,'logo','rc'],[3.5,'poster'],[3.6,'hand'],[3.7,'stat'],[3.8,'boxes'],[3.9,'framed'],[4,'card20'],[4.1,'hood'],[4.2,'studio'],
 [4.4,'grid'],[4.5,'phone'],[4.6,'openbox'],[4.667,'framed','stat'],[4.8,'boxes'],[4.9,'studio'],[4.967,'word','mac'],[5.1,'logo','cr'],[5.167,'stage'],[5.2,'stage'],[5.3,'hand'],[5.4,'poster'],[5.467,'sil'],[5.5,'sil'],[5.7,'openbox'],[5.8,'home'],[5.967,'studio'],[6.1,'dock'],[6.267,'stat'],[6.4,'sil']];
const SH_END=7.17,SH_USE={sil:'walk',stage:'stage',stat:'desk',poster:'face',word:'wall',hood:'hood'};
TPL.rfShield={fps:30,pv:.33,exact:1,clean:1,sz:'45',
  build(){const b=Bld(),N=Math.round(SH_END*30);let k=0;for(let f=0;f<N;f++){const t=f/30;while(k<SH_SEQ.length-1&&t>=SH_SEQ[k+1][0]-1e-6)k++;const sh=SH_SEQ[k],t0=sh[0],t1=k<SH_SEQ.length-1?SH_SEQ[k+1][0]:SH_END,first=Math.abs(t-t0)<1/60||(f===Math.round(t0*30));
      let ph=sh[1]==='word'&&sh[2]==='mac'?'mac':sh[1]==='framed'?(sh[2]==='stat'?'desk':'face'):SH_USE[sh[1]],sx=null;if(f===Math.round(t0*30)){sx=k===0?'glitch':k===SH_SEQ.length-1?'thump':(k%2===0?'tick':null);if(sh[1]==='logo'&&k)sx='slap'}
      b.push({ph:'sh',k,s:sh[1],v:sh[2]||'',p:rfC((t-t0)/Math.max(.05,t1-t0)),j:f-Math.round(t0*30),sx},ph&&SH_SLOT[ph]!=null&&rfOwn()?[mi(SH_SLOT[ph])]:[])}
    return b.T},
  draw(g,W,H,fr){g.fillStyle='#000';g.fillRect(0,0,W,H);const s=Math.max(W/720,H/900);g.save();g.translate((W-720*s)/2,(H-900*s)/2);g.scale(s,s);g.beginPath();g.rect(0,0,720,900);g.clip();
    const fn=SHD[fr.s];if(fn)fn(g,fr.p,fr.v);
    if(fr.j===0&&fr.k>0){g.fillStyle='rgba(255,255,255,.06)';g.fillRect(0,0,720,900)}g.restore()}};
BGP.rfShield='shRed';BGK.rfShield={shRed:['c'],shCream:['i','#e8323f']};BGD.rfShield='#e8323f';SUG.rfShield={lib:'rfshield',sfx:'tick'};
RFORD.push('rfShield');ORDER.push('rfShield');
