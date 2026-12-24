/* ======================================================================
   Logo-Lock set (9th references, 9:16): the logo stays locked in one spot
   while the world cuts around it — normal / negative frames, brand slides
   and product shots. Seven templates share one engine; every shot copies the cut
   point, logo spot and layout of its reference.
   lkLens · lkHoney · lkDune · lkSound · lkChrome · lkFlow · lkOrb
   ====================================================================== */
const LKN=['o_front','o_front2','o_touch','o_hang','o_frame','o_skin','o_lie','o_amber','o_side','h_drip','h_sketch','h_blobs','h_bottle','h_half','h_bees','h_chain','h_braid','h_back','h_box',
 'd_dancer','d_amber','d_dunes','d_trio','d_sand','d_float','d_bottles','d_man','d_slab','d_haze','s_mesh','s_splash','s_thorn','s_fruit','s_sweat','s_rock','s_stone','s_walk','s_clear','s_case','s_rose','s_clay',
 'a_rock','a_chain','a_shoe','a_foil','a_blue','a_meteor','a_disc','a_flask','a_sphere','a_torso','a_watch','a_clay','a_gear','a_block','a_grape','a_mask',
 'e_cup','e_teal','e_shoe','e_bag','e_plate','e_phone','e_wave','e_tiles','b_bubbles','b_inflate','b_prism','b_rocks','b_pink','b_hand','b_chrome','b_cells','b_mallow','b_lava','b_gadget','b_watch','b_moss','b_splash'];
const LKI={};let lkLd=null;
function lkLoad(){if(lkLd)return lkLd;lkLd=Promise.all(LKN.map(n=>new Promise(res=>{const im=new Image();im.decoding='async';im.onload=()=>{LKI[n]=im;res()};im.onerror=()=>res();im.src='fx/lk_'+n+'.jpg'}))).then(()=>{if(typeof draw==='function'){draw();if(typeof galDraw==='function')galDraw();if(typeof lkImgsUI==='function')lkImgsUI()}});return lkLd}
const lki=n=>{if(IMGREC.on)IMGREC.k.push('lk:'+n);if(imgHid('lk:'+n))return null;const o=SLOT['lk:'+n];if(o)return o;if(!lkLd)lkLoad();return LKI[n]||null};
const LKF='"Inter",'+UI;
const lkC=(k)=>rfS(k);
/* ---------- shared drawing ---------- */
function lkInv(g,x,y,w,h){g.save();g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(x,y,w,h);g.globalCompositeOperation='difference';g.fillStyle='#ffffff';g.fillRect(x,y,w,h);g.restore()}
function lkGray(g,x,y,w,h){g.save();g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(x,y,w,h);g.restore()}
function lkFx(g,fx,x,y,w,h){if(fx==='i')lkInv(g,x,y,w,h);else if(fx==='m')lkGray(g,x,y,w,h);else if(fx==='d'){g.fillStyle='rgba(0,0,0,.45)';g.fillRect(x,y,w,h)}}
function lkSrc(T,key){if(imgHid('lk:'+key))return null;{const o=SLOT['lk:'+key];if(o)return o}if(rfOwn()){const i=T.slots.indexOf(key);if(i>=0)return mi(i)}return lki(key)}
const LKFOC={o_front:[.5,.43],o_front2:[.5,.43],o_amber:[.5,.37],o_touch:[.47,.47],o_side:[.5,.47],h_chain:[.5,.4],h_braid:[.5,.42],s_sweat:[.5,.42],e_cup:[.5,.56],e_teal:[.5,.6],e_plate:[.56,.46],b_hand:[.55,.64],b_watch:[.38,.56],a_chain:[.47,.42],a_mask:[.5,.46]};
function lkPhoto(g,T,key,p,s,x,y,w,h){const full=x==null;x=x||0;y=y||0;w=w||720;h=h||1280;const dir=(s%2?1:-1);let z=1.04+p*.05,ox=dir*.012*(p-.5),oy=-.008*p;const F=LKFOC[key];
  if(full&&F&&!SLOT['lk:'+key]&&!(rfOwn()&&T.slots.includes(key))){const ty=(T.ly||640)/1280,d=ty-F[1],dx=.5-F[0];const ok=zz=>Math.abs(ty-.5-(F[1]-.5)*zz)<=(zz-1)/2&&Math.abs((F[0]-.5)*zz)<=(zz-1)/2;let n=0;while(!ok(z)&&n++<200)z+=.01;oy=ty-.5-(F[1]-.5)*z;ox=-(F[0]-.5)*z}
  rfImg(g,lkSrc(T,key),x,y,w,h,z,ox,oy)}
/* gradient-filled logo (chrome / glow) from the logo mask */
const LKG={};
function lkLogoFill(g,cx,cy,w,stops,key,glow){const M=logoMask(),[x0,y0,x1,y1]=M.bb,bw=x1-x0,s=w/(bw*1024),k=M.k+key;let c=LKG[k];
  if(!c){c=document.createElement('canvas');c.width=c.height=1024;const q=c.getContext('2d');const gr=q.createLinearGradient(0,y0*1024,0,y1*1024);stops.forEach((st,i)=>gr.addColorStop(i/(stops.length-1),st));q.fillStyle=gr;q.fillRect(0,0,1024,1024);
    const sh=q.createLinearGradient(x0*1024,0,x1*1024,0);sh.addColorStop(0,'rgba(255,255,255,0)');sh.addColorStop(.42,'rgba(255,255,255,.55)');sh.addColorStop(.5,'rgba(255,255,255,0)');q.fillStyle=sh;q.globalCompositeOperation='overlay';q.fillRect(0,0,1024,1024);
    q.globalCompositeOperation='destination-in';q.drawImage(M.c,0,0);LKG[k]=c}
  g.save();if(glow){g.shadowColor=glow;g.shadowBlur=w*.35}else{g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=w*.12;g.shadowOffsetY=w*.06}
  g.drawImage(c,cx-(x0+bw/2)*1024*s,cy-((y0+y1)/2)*1024*s,1024*s,1024*s);g.restore()}
const LK_INK={w:'#ffffff',k:'#0b0b0b'};
const LKT2={};
function lkTint(M,col,k){const kk=M.k+'|t|'+k;let c=LKT2[kk];if(!c){c=document.createElement('canvas');c.width=c.height=1024;const q=c.getContext('2d');q.drawImage(M.c,0,0);q.globalCompositeOperation='source-in';q.fillStyle=col;q.fillRect(0,0,1024,1024);LKT2[kk]=c}return c}
/* physical finishes: engraved (pressed into the surface), glass (frosted with lit edge) */
function lkMatLogo(g,cx,cy,w,mode,ink){const M=logoMask(),[x0,y0,x1,y1]=M.bb,bw=x1-x0,s=w/(bw*1024),dx=cx-(x0+bw/2)*1024*s,dy=cy-((y0+y1)/2)*1024*s,S1=1024*s,u=Math.max(1,w*.012),dark=ink==='k';
  const put=(c,ox,oy,al,blur)=>{g.save();g.globalAlpha=al;if(blur)g.filter='blur('+blur+'px)';g.drawImage(c,dx+ox,dy+oy,S1,S1);g.restore()};
  if(mode==='engrave'){put(lkTint(M,'rgba(255,255,255,1)','ew'),u*.9,u*1.1,dark?.55:.28);put(lkTint(M,'rgba(0,0,0,1)','ed'),-u*.7,-u*.8,dark?.5:.75,u*.25);put(lkTint(M,dark?'#2a2a2a':'#6b6b6b','ef'),0,0,.5,0)}
  else{const[c,q]=tmp(26,Math.ceil(S1)+8,Math.ceil(S1)+8);q.clearRect(0,0,c.width,c.height);q.drawImage(lkTint(M,'#ffffff','gw'),0,0,S1,S1);q.globalCompositeOperation='destination-out';q.globalAlpha=1;q.drawImage(lkTint(M,'#ffffff','gw'),u*1.6,u*1.8,S1,S1);q.globalCompositeOperation='source-over';
    g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=w*.1;g.shadowOffsetY=w*.04;g.globalAlpha=.28;g.drawImage(lkTint(M,'#ffffff','gw'),dx,dy,S1,S1);g.restore();put(lkTint(M,'#dfeaff','gb'),0,0,.12);g.save();g.globalAlpha=.95;g.drawImage(c,dx,dy,S1,S1);g.restore()}}
function lkLogo(g,cx,cy,mw,mh,ink){if(ink==='x')return;const a=Math.max(.08,rfLogoAsp()),w=Math.min(mw,Math.sqrt(mw*mh/a),mw*1.0);
  if(S.lkMat==='chrome')return lkLogoFill(g,cx,cy,w,['#ffffff','#b9c0c8','#5d636b','#e9edf2','#8a9099'],'c');
  if(S.lkMat==='engrave'||S.lkMat==='glass')return lkMatLogo(g,cx,cy,w,S.lkMat,ink);
  if(ink==='c')return lkLogoFill(g,cx,cy,w,['#ffffff','#b9c0c8','#5d636b','#e9edf2','#8a9099'],'c');
  if(ink==='b')return lkLogoFill(g,cx,cy,w,['#dfe6ff','#6c7cff','#2a3bff'],'b','rgba(70,90,255,.9)');
  if(ink==='p')return lkLogoFill(g,cx,cy,w,['#ffffff','#f1c6ff','#b45cff','#7a3cff'],'p','rgba(190,90,255,.8)');
  if(ink==='a')return lkLogoFill(g,cx,cy,w,['#cfe8ff','#5aa8ff','#1d5fe0'],'a');
  rfLogo(g,cx,cy,w,ink==='o'?'orig':(LK_INK[ink]||ink))}
function lkTx(g,s,x,y,px,col,al,wt,ls){rfTxt(g,s,x,y,px,col,al||'left',wt||500,LKF,ls==null?0:ls,'alphabetic')}
function lkInfo(g,x,y,col,al,n){rfList('lkInfo','/').slice(0,n||4).forEach((t,i)=>lkTx(g,t,x,y+i*11,8.5,col,al,500))}
const lkLight=sh=>sh.ink==='k';
/* ---------- shot kinds ---------- */
const LKD={
 photo(g,T,sh,p){lkPhoto(g,T,sh.im,p,sh.n);lkFx(g,sh.fx,0,0,720,1280)},
 solid(g,T,sh){g.fillStyle=bgt(sh.bg||'#f6f6f4');g.fillRect(0,0,720,1280)},
 frame(g,T,sh,p){g.fillStyle=bgc('#000');g.fillRect(0,0,720,1280);const e=sh.big?rfEio(Math.min(1,p*3)):0,w=720*(.85+.15*e),h=1280*(.6+.4*e),x=(720-w)/2,y=(1280-h)/2;lkPhoto(g,T,sh.im,p,sh.n,x,y,w,h);lkFx(g,sh.fx,x,y,w,h)},
 strip(g,T,sh,p){g.fillStyle=bgc('#000');g.fillRect(0,0,720,1280);const ims=sh.ims,y=560,h=120;g.fillStyle='#f4f4f4';g.fillRect(0,y+30,720,h-60);
   ims.forEach((k,i)=>{const x=-180+((i*230+p*260)%920),fw=i%2?130:160,fh=i%2?h:h*1.9;lkPhoto(g,T,k,p,i,x,y+h/2-fh/2,fw,fh)});
   const fk=ims[sh.n%ims.length];g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=20;lkPhoto(g,T,fk,p,0,280,430,160,250);g.restore()},
 shrink(g,T,sh,p){g.fillStyle=bgc('#000');g.fillRect(0,0,720,1280);const e=1-rfEio(p),w=120+e*260,h=w*1.25;g.save();rfRR(g,360-w/2,600-h/2,w,h,w*.12);g.clip();lkPhoto(g,T,sh.im,p,0,360-w/2,600-h/2,w,h);g.restore()},
 pal(g,T,sh,p){const dk=sh.v==='d',C=[lkC('lkC1'),lkC('lkC2'),lkC('lkC3'),lkC('lkC4')];g.fillStyle=bgt(dk?'#0d0d0d':'#ffffff');g.fillRect(0,0,720,1280);
   g.fillStyle=dk?'#5c5c5c':C[0];g.fillRect(0,0,525,525);g.fillStyle=dk?'#7a7a7a':C[1];g.fillRect(525,0,195,430);g.fillStyle=C[2];g.fillRect(525,430,195,60);g.fillStyle=dk?'#3a3a3a':shRgb(shMix(shHx(C[2]),[255,255,255],.5));g.fillRect(525,490,195,35);
   g.fillStyle=dk?'#1a1a1a':C[3];g.fillRect(0,525,232,210);g.fillStyle=dk?'#2a2a2a':'#ffffff';g.fillRect(232,525,293,210);g.fillStyle=dk?'#121212':'#e2e2e2';g.fillRect(525,525,195,210);
   const gr=g.createLinearGradient(0,0,720,0);gr.addColorStop(0,dk?'#000':'#ffffff');gr.addColorStop(1,'#111');g.fillStyle=gr;g.fillRect(0,735,720,96);
   rfTxt(g,'AaBb',90,825,150,dk?'rgba(255,255,255,.08)':'rgba(0,0,0,.08)','left',500,LKF,-4,'alphabetic');
   [['Primary',540,420,dk?'#ddd':'#222'],['Black',14,720,'#fff'],['Grey',540,720,dk?'#ddd':'#222']].forEach(([t,x,y,c])=>lkTx(g,t,x,y,10,c,'left',600));
   g.fillStyle=bgt(dk?'#000':'#fff');g.fillRect(0,831,720,449);lkTx(g,'— Color System',40,965,13,dk?'#ddd':'#222','left',500);lkInfo(g,330,960,dk?'#888':'#999','left',3)},
 type(g,T,sh,p){lkPhoto(g,T,sh.im,p,1);g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,0,720,1280);g.fillStyle=lkC('lkC1');g.fillRect(0,0,720,330);rfTxt(g,'AaBbCc',-10,880,230,'rgba(255,255,255,.9)','left',400,LKF,-8,'alphabetic');lkTx(g,'Typeface',40,700,12,'#fff');lkTx(g,'Inter — Regular / Medium',40,720,10,'rgba(255,255,255,.7)')},
 monitor(g,T,sh,p){const dk=sh.fx!=='i';g.fillStyle=bgt(dk?'#0c0c0e':'#e9e9ea');g.fillRect(0,0,720,1280);const dz=p*12;g.save();g.translate(dz,0);
   g.fillStyle=dk?'#1d1e21':'#cfd0d2';g.beginPath();g.moveTo(330,850);g.lineTo(390,850);g.lineTo(420,1000);g.lineTo(300,1000);g.closePath();g.fill();g.fillRect(200,1000,320,14);
   g.fillStyle='#08080a';rfRR(g,70,380,640,470,14);g.fill();lkPhoto(g,T,sh.im,p,0,86,396,608,438);if(!dk)lkInv(g,86,396,608,438);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(86,396,150,438);
   rfList('lkInfo','/').forEach((t,i)=>lkTx(g,t,100,430+i*16,10,'rgba(255,255,255,.75)'));g.restore()},
 card(g,T,sh,p){lkPhoto(g,T,sh.im,p,sh.n);lkFx(g,sh.fx,0,0,720,1280);const inv=sh.fx==='i';g.save();g.fillStyle=inv?'rgba(250,250,250,.82)':'rgba(25,25,25,.82)';rfRR(g,215,540,290,230,4);g.fill();
   const gr=g.createLinearGradient(0,770,0,940);gr.addColorStop(0,inv?'rgba(250,250,250,.5)':'rgba(40,40,40,.6)');gr.addColorStop(1,'rgba(128,128,128,0)');g.fillStyle=gr;g.fillRect(215,770,290,170);g.restore();
   g.save();g.globalAlpha=.35;g.translate(0,1560);g.scale(1,-1);lkLogo(g,360,790,140,40,inv?'k':'w');g.restore()},
 duo(g,T,sh,p){g.fillStyle=bgt('#f3f3f3');g.fillRect(0,0,720,1280);const dx=sh.v==='b'?-30:0;g.strokeStyle='#d2d2d2';g.lineWidth=14;rfRR(g,90+dx,-60,900,930,70);g.stroke();
   g.fillStyle='#e2e2e2';rfRR(g,218+dx,500,760,270,56);g.fill();g.save();g.shadowColor='rgba(0,0,0,.15)';g.shadowBlur=22;g.fillStyle='#fafafa';rfRR(g,238+dx,520,244,230,50);g.fill();rfRR(g,498+dx,520,244,230,50);g.fill();g.restore();
   lkLogo(g,360+dx,640,150,96,'k');const pn=rfS('lkPart');lkTx(g,pn,620+dx,652,shFit(g,pn,190,40,600),'#111','center',600,-1)},
 spread(g,T,sh,p){const inv=sh.fx==='i';g.fillStyle=bgt(inv?'#000':'#0b0b0b');g.fillRect(0,0,720,1280);g.save();g.fillStyle='#fff';g.fillRect(70,250,360,520);lkPhoto(g,T,sh.im,p,0,85,265,330,490);lkFx(g,sh.fx,85,265,330,490);g.restore();
   g.fillStyle='#fff';g.fillRect(445,250,200,520);lkPhoto(g,T,sh.im2,p,1,455,262,180,350);lkFx(g,sh.fx,455,262,180,350);lkPhoto(g,T,sh.im3,p,1,250,800,230,480);lkFx(g,sh.fx,250,800,230,480)},
 lines(g,T,sh,p){g.fillStyle=bgt('#fdfdfd');g.fillRect(0,0,720,1280);g.strokeStyle='#e3e3e3';g.lineWidth=1;for(let i=0;i<10;i++){g.beginPath();g.moveTo(0,560+i*14);g.lineTo(720,560+i*14);g.stroke()}
   lkInfo(g,410,640,'#aaa','left',3);rfImg(g,lki('h_sketch'),230,860,260,420,1.3,0,.1);g.globalAlpha=1},
 bigword(g,T,sh,p){const dk=sh.v==='d';g.fillStyle=bgt(dk?'#020202':'#f6f8f8');g.fillRect(0,0,720,1280);const x=230-p*30,y=600,col=dk?'rgba(255,255,255,.42)':'rgba(0,0,0,.25)';
   lkLogo(g,x+60,y,120,100,dk?'w':'k');g.save();g.globalAlpha=.6;lkLogo(g,x+60,y,120,100,col);g.restore();const nm=rfName().toLowerCase();{const a=Math.max(.08,rfLogoAsp()),lw=Math.min(120,Math.sqrt(120*100/a)),tx=x+60+lw/2+26;g.save();g.font=`400 170px ${LKF}`;g.lineWidth=2;g.strokeStyle=col;g.fillStyle=dk?'rgba(255,255,255,.08)':'rgba(0,0,0,.05)';g.textBaseline='middle';g.textAlign='left';g.direction='ltr';try{g.letterSpacing='0px'}catch(e){}g.fillText(nm,tx,y);g.strokeText(nm,tx,y);g.restore()}},
 browser(g,T,sh,p){const dk=sh.v==='d';g.fillStyle=bgt(dk?'#020202':'#f6f8f8');g.fillRect(0,0,720,1280);const x=-p*20;g.save();g.translate(x,0);
   g.fillStyle=dk?'#2d2f31':'#c9cbcd';rfRR(g,0,535,900,240,46);g.fill();g.fillStyle=dk?'#000':'#f6f8f8';rfRR(g,10,545,135,115,32);g.fill();rfRR(g,165,545,800,115,32);g.fill();
   g.strokeStyle=dk?'#ddd':'#333';g.lineWidth=6;g.beginPath();g.moveTo(55,590);g.lineTo(78,612);g.lineTo(101,590);g.stroke();
   g.fillStyle=dk?'#f4f4f4':'#111';rfRR(g,185,555,100,95,22);g.fill();lkLogo(g,235,602,62,50,dk?'k':'w');lkTx(g,rfName().toLowerCase(),310,622,62,dk?'#cfcfcf':'#333','left',400,-1);
   g.lineWidth=4;g.strokeStyle=dk?'#ddd':'#222';g.beginPath();g.moveTo(70,720);g.lineTo(40,720);g.moveTo(52,708);g.lineTo(40,720);g.lineTo(52,732);g.stroke();g.strokeStyle='#888';g.beginPath();g.moveTo(90,720);g.lineTo(115,720);g.stroke();
   g.beginPath();g.arc(170,720,13,.3,5.6);g.stroke();g.fillStyle=dk?'#2f3134':'#c9cbcd';rfRR(g,240,690,520,60,30);g.fill();lkTx(g,rfS('lkUrl'),270,728,22,dk?'#777':'#666','left',500);g.restore()},
 poster(g,T,sh,p){const inv=sh.fx==='i';g.fillStyle='#4a4a4a';g.fillRect(0,0,720,1280);lkPhoto(g,T,'e_tiles',p,0);lkGray(g,0,0,720,1280);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,720,1280);
   const x=200,y=320,w=360,h=520;g.save();g.shadowColor='rgba(0,0,0,.5)';g.shadowBlur=30;g.fillStyle=inv?'#f4f4f4':'#060606';g.fillRect(x,y,w,h);g.restore();lkPhoto(g,T,'e_wave',p,1,x,y+190,w,250);lkGray(g,x,y+190,w,250);if(inv)lkInv(g,x,y+190,w,250);
   const L=rfList('lkTag2','/');L.forEach((t,i)=>lkTx(g,t,x+18,y+38+i*20,17,inv?'#111':'#fff','left',500,-.3));lkInfo(g,x+18,y+100,inv?'#555':'#999','left',3);lkTx(g,rfName().toLowerCase(),x+w/2,y+h-22,14,inv?'#111':'#fff','center',600);
   rfTxt(g,'a™',x-10,y+260,150,inv?'#111':'#fff','right',400,LKF,-4,'alphabetic');if(inv)lkInv(g,0,0,x-1,1280)},
 /* —— Dune set —— */
 collage(g,T,sh,p){g.fillStyle=bgc('#000');g.fillRect(0,0,720,1280);const ks=T.slots,N=16;for(let i=0;i<N;i++){const a=i*2.399,r=40+Math.sqrt(i)*55*(sh.v==='b'?1.25:1),cx=360+Math.cos(a)*r*.9,cy=600+Math.sin(a)*r,w=50+(i*37%60),h=w*(i%3?1.3:.8),k=ks[i%ks.length];
   const jx=Math.sin(p*6+i)*2,jy=Math.cos(p*5+i)*2;lkPhoto(g,T,k,p,i,cx-w/2+jx,cy-h/2+jy,w,h);if(i%3===0)lkGray(g,cx-w/2+jx,cy-h/2+jy,w,h);if(i%5===2){g.fillStyle='#f4f1ec';g.fillRect(cx-w/2+jx,cy-h/2+jy,w,h);lkRing(g,cx+jx,cy+jy,Math.min(w,h)*.3,'#111','#fff')}}},
 scatter(g,T,sh,p){const dk=sh.v==='d';g.fillStyle=bgt(dk?'#000':'#fff');g.fillRect(0,0,720,1280);const ks=T.slots;for(let i=0;i<40;i++){const a=i*2.399+(i*7%5)*.3,rr=(i*53%100)/100,d=(.35+Math.sqrt((i+.5)/40)*.9)*(1+p*.25),cx=360+Math.cos(a)*d*420,cy=640+Math.sin(a)*d*720,s=(30+rr*90)*(1+p*.3);
   g.save();g.translate(cx,cy);g.rotate(a*.3);g.transform(1,0,Math.sin(a)*.4,.75,0,0);if(i%4===0){g.fillStyle=dk?'#f3f1ed':'#111';g.fillRect(-s/2,-s/2,s,s*.7);lkRing(g,0,-s*.15,s*.14,dk?'#111':'#fff',dk?'#fff':'#111')}else{lkPhoto(g,T,ks[i%ks.length],p,i,-s/2,-s/2,s,s*.75);if(i%3===1)lkGray(g,-s/2,-s/2,s,s*.75)}g.restore()}
   g.fillStyle=dk?'#f3f1ed':'#fafafa';g.fillRect(250,480,220,300);lkRing(g,360,620,40,'#111','#fff');lkInfo(g,280,520,'#777','left',2)},
 wave(g,T,sh,p){const dk=sh.v==='d',A=bgt(dk?'#000':'#f3e9df'),B=dk?'#fff':'#000';if(sh.im){lkPhoto(g,T,sh.im,p,0);lkGray(g,0,0,720,1280);if(dk)lkInv(g,0,0,720,1280)}else{g.fillStyle=A;g.fillRect(0,0,720,1280)}
   g.fillStyle=sh.im?(dk?'#000':'#f4f0ea'):B;g.beginPath();g.moveTo(0,1280);g.lineTo(0,700);for(let x=0;x<=720;x+=8){const y=640+Math.sin(x/115+p*2)*120+Math.sin(x/37)*8;g.lineTo(x,y)}g.lineTo(720,1280);g.closePath();g.fill();
   [[120,520],[360,410],[600,520]].forEach(([x,y],i)=>{g.beginPath();g.arc(x,y+Math.sin(p*3+i)*6,95,0,7);g.fill()});lkRing(g,360,420,62,dk||!sh.im?A:'#fff',sh.im?'#111':B);
   const L=rfName().toUpperCase();rfTxt(g,L[0]||'O',-30,790,130,sh.im?'#fff':A,'left',500,LKF,0,'alphabetic');rfTxt(g,L[L.length-1]||'A',700,790,130,sh.im?'#fff':A,'left',500,LKF,0,'alphabetic');lkInfo(g,250,260,sh.im?'#ccc':(dk?'#ccc':'#555'),'left',3)},
 page(g,T,sh,p){const dk=sh.v==='d';g.fillStyle=bgt(dk?'#000':'#fff');g.fillRect(0,0,720,1280);g.fillStyle=dk?'#f6f4f0':'#0b0b0b';g.fillRect(80,360,560,380);lkPhoto(g,T,sh.im,p,0,80,560,560,190);lkGray(g,80,560,560,190);if(!dk)lkInv(g,80,560,560,190);
   lkRing(g,360,450,28,dk?'#111':'#fff',dk?'#fff':'#111');lkRing(g,360,640,54,'#111','#fff');lkInfo(g,100,520,dk?'#333':'#bbb','left',3);g.fillStyle=dk?'#555':'#bbb';g.fillRect(80,770,110,130)},
 rings(g,T,sh,p){const dk=sh.v==='d';g.fillStyle=bgt(dk?'#000':'#fff');g.fillRect(0,0,720,1280);const P=[[360,320,30],[480,380,22],[300,430,26],[420,490,30],[260,540,22],[470,590,26],[340,700,58]];P.forEach(([x,y,r],i)=>{const a=i===6?1:.35+(i%3)*.2;g.save();g.globalAlpha=a;lkRing(g,x,y+Math.sin(p*4+i)*4,r,dk?'#fff':'#111',dk?'#000':'#fff');g.restore()});
   g.fillStyle=dk?'#1a1a1a':'#e8e8e8';rfRR(g,-40,880,420,90,30);g.fill();rfTxt(g,'SO',150,945,60,dk?'#666':'#999','left',500,LKF,0,'alphabetic');lkInfo(g,420,900,dk?'#999':'#777','left',3)},
 /* —— Chrome negative set —— */
 plate(g,T,sh,p){const dk=sh.v!=='l';g.fillStyle=bgt(dk?'#0c0d0f':'#f2f3f4');g.fillRect(0,0,720,1280);g.strokeStyle=dk?'rgba(255,255,255,.15)':'rgba(0,0,0,.15)';g.lineWidth=1.5;
   [[360,470,360,380],[360,790,360,880],[230,630,130,630],[490,630,590,630]].forEach(l=>{g.beginPath();g.moveTo(l[0],l[1]);g.lineTo(l[2],l[3]);g.stroke()});[[360,370],[360,890],[120,630],[600,630]].forEach(([x,y],i)=>{rfRR(g,x-55,y-12,110,24,12);g.stroke();lkTx(g,['Identity','System','Signal','Form'][i],x,y+4,9,dk?'#aaa':'#555','center',500)});
   g.save();if(dk){g.shadowColor=lkC('lkC1');g.shadowBlur=40}const gr=g.createLinearGradient(0,550,0,710);gr.addColorStop(0,dk?'#2a2a2c':'#ffffff');gr.addColorStop(1,dk?'#111':'#d9dadc');g.fillStyle=gr;rfRR(g,280,550,160,160,30);g.fill();g.restore();
   g.strokeStyle=dk?lkC('lkC1'):'#c9c9c9';g.lineWidth=4;rfRR(g,280,550,160,160,30);g.stroke()},
 grid(g,T,sh,p){const dk=sh.v!=='l';g.fillStyle=bgt(dk?'#08090b':'#f6f6f4');g.fillRect(0,0,720,1280);g.strokeStyle=dk?'rgba(255,255,255,.14)':'rgba(0,0,0,.14)';g.lineWidth=1;[[0,630,720,630],[360,0,360,1280],[0,250,720,250],[0,1010,720,1010],[120,0,120,1280],[600,0,600,1280]].forEach(l=>{g.beginPath();g.moveTo(l[0],l[1]);g.lineTo(l[2],l[3]);g.stroke()});
   if(sh.diag){g.beginPath();g.moveTo(0,1280);g.lineTo(720,0);g.stroke()}[[120,250],[600,250],[120,1010],[600,1010],[360,630]].forEach(([x,y])=>{g.fillStyle=dk?'#777':'#999';g.fillRect(x-3,y-3,6,6)});lkInfo(g,420,615,dk?'#888':'#666','left',3);lkInfo(g,140,275,dk?'#666':'#888','left',2);lkInfo(g,440,1035,dk?'#666':'#888','left',2)},
 poster2(g,T,sh,p){const inv=sh.fx==='i';g.fillStyle=inv?'#060606':'#f4f2ee';g.fillRect(0,0,720,1280);lkPhoto(g,T,'a_mask',p,0,60,0,380,500);lkPhoto(g,T,'a_rock',p,1,380,780,320,460);lkGray(g,0,0,720,1280);
   g.fillStyle=inv?'#d9d9d9':'#3a3a3a';g.fillRect(250,420,330,500);const gr=g.createLinearGradient(0,420,0,920);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,inv?'rgba(255,255,255,.4)':'rgba(0,0,0,.4)');g.fillStyle=gr;g.fillRect(250,420,330,500);
   lkTx(g,rfName()+' '+rfS('lkTag'),270,895,16,inv?'#111':'#fff','left',600);lkInfo(g,270,450,inv?'#555':'#aaa','left',2);if(inv)lkInv(g,0,0,720,1280)},
 word(g,T,sh,p){const dk=sh.v==='d';g.fillStyle=bgt(dk?'#0e0f11':'#efefef');g.fillRect(0,0,720,1280);const nm=rfName(),a=Math.max(.08,rfLogoAsp()),lw=Math.min(64,40/a);g.save();g.globalAlpha=.75;lkLogo(g,220,640,64,40,dk?'#8a8a8a':'#bdbdbd');g.restore();
   lkTx(g,nm,220+lw/2+12,660,56,dk?'#3b3b3e':'#e9c9b9','left',400,-2)},
 glass(g,T,sh,p){lkPhoto(g,T,sh.im,p,0);lkFx(g,sh.fx,0,0,720,1280);const inv=sh.fx==='i';g.save();g.fillStyle=inv?'rgba(255,255,255,.35)':'rgba(30,40,45,.5)';g.strokeStyle='rgba(255,255,255,.25)';g.lineWidth=1.5;rfRR(g,180,510,360,300,18);g.fill();g.stroke();g.restore();
   g.fillStyle=inv?'#fff':'#111';rfRR(g,300,540,120,26,13);g.fill();lkTx(g,rfS('lkTag'),360,558,10,inv?'#111':'#ddd','center',500);[300,350,400].forEach(x=>{g.fillStyle=inv?'#aaa':'#666';g.fillRect(x+5,770,14,6)});lkTx(g,rfName()+' '+rfS('lkTag'),360,1200,11,inv?'#333':'#bbb','center',500)},
 orbit(g,T,sh,p){const dk=sh.v==='d';g.fillStyle=bgt(dk?'#050505':'#f7f6f3');g.fillRect(0,0,720,1280);g.strokeStyle=dk?'#333':'#ddd';g.lineWidth=40;g.beginPath();g.arc(360,640,160,0,7);g.stroke();g.fillStyle=dk?'#1a1a1a':'#e6e3df';g.beginPath();g.arc(360,640,95,0,7);g.fill();
   const ks=['a_clay','a_mask','a_gear','a_blue'];[-245,-150,150,245].forEach((dx,i)=>{const s=i%3?72:52;g.save();rfRR(g,360+dx-s/2,640-s/2,s,s,8);g.clip();lkPhoto(g,T,ks[i],p,i,360+dx-s/2,640-s/2,s,s);if(dk)lkGray(g,360+dx-s/2,640-s/2,s,s);g.restore()});
   lkTx(g,rfName()+' '+rfS('lkTag'),360,420,12,dk?'#aaa':'#666','center',500);lkInfo(g,300,880,dk?'#888':'#888','left',3)}
};
/* the ring mark (Dune): letters of the brand around a centre logo */
function lkRing(g,cx,cy,r,ink,bg){g.save();g.fillStyle=ink;g.beginPath();g.arc(cx,cy,r,0,7);g.fill();const L=(rfS('lkLtr')||rfName()).replace(/\s/g,'').toUpperCase().slice(0,8)||'BRAND',n=Math.max(5,L.length);
  for(let i=0;i<n;i++){const a=-Math.PI/2+i*2*Math.PI/n,x=cx+Math.cos(a)*r*.68,y=cy+Math.sin(a)*r*.68;g.fillStyle=bg;g.beginPath();g.arc(x,y,r*.2,0,7);g.fill();if(r>14)rfTxt(g,L[i%L.length],x,y,r*.2,ink,'center',600,LKF,0,'middle')}
  g.restore();lkLogo(g,cx,cy,r*.62,r*.5,bg)}
function lkRingGhost(g,cx,cy,r,inv){g.save();const c=inv?'0,0,0':'255,255,255';g.strokeStyle=`rgba(${c},.78)`;g.lineWidth=1.5;g.beginPath();g.arc(cx,cy,r,0,7);g.stroke();
  const L=(rfS('lkLtr')||rfName()).replace(/\s/g,'').toUpperCase().slice(0,8)||'BRAND',n=Math.max(5,L.length);
  for(let i=0;i<n;i++){const a=-Math.PI/2+i*2*Math.PI/n,x=cx+Math.cos(a)*r*.68,y=cy+Math.sin(a)*r*.68;g.beginPath();g.arc(x,y,r*.2,0,7);g.stroke();rfTxt(g,L[i%L.length],x,y,r*.22,`rgba(${c},.9)`,'center',600,LKF,0,'middle')}
  g.restore();lkLogo(g,cx,cy,r*.6,r*.5,inv?'k':'w')}
/* ---------- sequences: [start s, kind or photo key, fx, ink, extras] ---------- */
const L1=[[0,'o_front','n','x'],[1.57,'o_front','n','w'],[1.67,'o_front','i','k'],[1.73,'o_amber','n','w'],[1.8,'o_front','i','k'],[1.9,'o_front2','i','k'],[1.97,'o_front2','i','k'],[2.07,'o_amber','n','w'],[2.13,'o_front','i','k'],[2.2,'o_amber','m','w'],[2.3,'o_front2','n','w'],[2.37,'o_front','n','w'],[2.47,'o_front','i','k'],[2.53,'o_front2','n','w'],[2.6,'o_front','i','k'],[2.7,'o_front2','i','k'],[2.77,'o_front','i','k'],[2.87,'o_front','n','w'],[3.07,'o_front2','i','k'],[3.27,'o_touch','n','w'],[4.13,'o_hang','n','w',{side:1}],[4.87,'o_front','n','k',{side:1}],[5.8,'o_frame','n','w'],[6.53,'o_amber','n','x'],
 [7.27,'monitor','n','w',{im:'o_front'}],[7.33,'monitor','i','k',{im:'o_front'}],[7.4,'o_skin','n','w'],[7.5,'card','n','w',{im:'o_side'}],[7.57,'card','n','w',{im:'o_side'}],[7.67,'card','i','k',{im:'o_side'}],[7.73,'o_hang','n','k'],[7.8,'o_hang','i','w'],[7.9,'o_touch','i','k'],[7.97,'o_touch','i','k'],[8.07,'o_frame','n','w'],[8.13,'o_frame','i','k'],[8.2,'o_hang','n','w'],[8.3,'o_lie','n','w'],[8.37,'o_lie','n','w'],[8.47,'o_lie','i','k'],[8.53,'o_skin','m','w'],[8.6,'o_skin','i','k'],[8.7,'o_hang','m','k'],[8.77,'o_hang','m','k'],[8.87,'o_amber','n','w'],[8.93,'o_front','i','k'],[9,'card','n','w',{im:'o_side'}],[9.1,'o_hang','n','k']];
const L2=[[0,'h_drip','n','x'],[1.33,'h_half','n','w',{tx:1}],[1.4,'h_half','i','k',{tx:1}],[1.5,'h_sketch','n','k'],[1.67,'h_blobs','n','w'],[1.73,'h_blobs','m','k'],[1.8,'h_bottle','n','x'],[1.9,'pal','n','k'],[2.07,'pal','n','w',{v:'d'}],[2.13,'h_box','n','o'],[2.2,'h_box','i','w'],[2.3,'h_bees','n','w',{tx:1}],[2.47,'spread','n','w',{im:'h_half',im2:'h_drip',im3:'h_bottle'}],[2.53,'spread','i','w',{im:'h_half',im2:'h_drip',im3:'h_bottle'}],[2.6,'lines','n','k'],
 [2.7,'h_chain','n','w',{bar:1,tx:1}],[2.87,'h_chain','i','k',{bar:1,tx:1}],[2.93,'h_braid','n','w',{tx:1}],[3,'h_braid','i','w',{tx:1}],[3.1,'h_bottle','n','x'],[3.7,'duo','n','x'],[3.77,'duo','n','x',{v:'b'}],[3.87,'h_blobs','n','w'],[3.93,'h_blobs','m','k'],[4,'h_back','n','w'],[4.1,'h_drip','n','w',{tx:1}],[4.27,'h_drip','i','k',{tx:1}],[4.33,'h_braid','m','w',{bar:1}],[4.4,'h_braid','i','k',{bar:1}],[4.5,'h_half','n','w',{tx:1}],[4.57,'h_half','i','k',{tx:1}],[4.67,'h_blobs','n','w'],[4.73,'h_blobs','m','k'],[4.8,'h_bottle','n','x'],[4.9,'pal','n','k'],[5.07,'pal','n','w',{v:'d'}],[5.13,'h_half','n','w',{tx:1}],[5.2,'h_half','i','k',{tx:1}],[5.3,'h_bees','n','w',{tx:1}]];
const L3=[[0,'d_dancer','i','x'],[.27,'d_dancer','n','x'],[1.03,'d_dancer','m','x'],[1.23,'d_dancer','n','x'],[1.5,'collage','n','x'],[2.1,'d_amber','n','r'],[3.27,'d_dunes','n','r'],[3.37,'d_dunes','i','r'],[3.47,'d_trio','n','r',{big:1}],[3.57,'d_trio','i','r',{big:1}],[3.67,'d_haze','n','r',{grid:1}],[3.77,'d_haze','i','r',{grid:1}],[3.87,'wave','n','x',{im:'d_sand'}],[3.97,'wave','n','x',{im:'d_sand',v:'d'}],[4.07,'d_float','n','r'],[4.17,'d_float','i','r'],[4.27,'d_bottles','n','r'],[4.37,'d_bottles','i','r'],[4.47,'d_man','n','x'],[5.2,'d_man','i','x'],[5.3,'d_man','n','r'],[5.4,'d_man','i','r'],
 [5.5,'wave','n','x'],[5.6,'wave','n','x',{v:'d'}],[5.7,'d_dancer','n','R'],[5.8,'d_dancer','i','R'],[5.9,'page','n','x',{im:'d_sand'}],[6,'page','n','x',{im:'d_sand',v:'d'}],[6.1,'d_bottles','m','R'],[6.2,'d_bottles','i','R'],[6.3,'collage','n','x',{v:'b'}],[7.07,'d_slab','n','x'],[7.73,'d_slab','n','r'],[7.83,'d_slab','i','r'],[7.93,'page','n','x',{im:'d_float',v:'d'}],[8.03,'page','n','x',{im:'d_float'}],[8.13,'rings','n','x',{v:'d'}],[8.23,'rings','n','x'],[8.33,'page','n','x',{im:'d_dunes'}],
 [8.43,'scatter','n','x'],[8.53,'scatter','n','x',{v:'d'}],[8.63,'scatter','n','x'],[8.73,'scatter','n','x',{v:'d'}],[9.3,'d_float','n','x'],[9.83,'d_float','i','x'],[10.2,'d_float','n','x']];
const L4=[[0,'frame','n','w',{im:'s_mesh'}],[.4,'frame','n','w',{im:'s_mesh',big:1}],[1.6,'strip','n','w',{ims:['s_case','s_sweat','s_clear','s_mesh','s_walk']}],[2.4,'pal','n','k'],[2.9,'pal','n','w',{v:'d'}],[3.27,'shrink','n','w',{im:'s_splash'}],[4.5,'solid','n','k'],[4.7,'monitor','n','w',{im:'s_mesh'}],[4.8,'s_splash','n','w'],[4.97,'s_splash','i','k'],[5.03,'s_mesh','n','w'],[5.1,'s_mesh','i','k'],[5.2,'s_thorn','n','w'],[5.37,'s_splash','n','w'],[6.8,'s_thorn','n','w'],[6.97,'s_fruit','n','w'],[7.03,'s_fruit','m','w'],[7.1,'solid','n','k'],
 [7.37,'s_clay','n','w'],[7.4,'s_clay','i','k'],[7.5,'s_sweat','n','w',{tx:1}],[7.6,'s_rock','n','w'],[7.73,'s_rock','i','k'],[7.83,'s_mesh','n','w',{pl:1}],[7.9,'s_mesh','i','k',{pl:1}],[8,'s_clay','m','w',{tx:1}],[8.13,'s_walk','n','w',{tx:1}],[8.23,'s_walk','i','k',{tx:1}],[8.3,'s_stone','n','w'],[8.4,'s_clear','n','w'],[8.53,'s_clear','m','w'],[8.63,'s_case','n','w',{tx:1}],[8.7,'s_case','i','k',{tx:1}],[8.8,'s_rose','n','w',{bar:1}],[8.93,'grid','n','w'],[9.03,'solid','n','end',{bg:'#000'}]];
const L5=[[0,'plate','n','w'],[.13,'plate','n','k',{v:'l'}],[.27,'a_rock','n','w'],[.37,'a_rock','i','k'],[.5,'grid','n','w',{diag:1}],[.6,'grid','n','k',{v:'l',diag:1}],[.73,'a_chain','n','w',{tx:1}],[.87,'a_chain','i','k',{tx:1}],[.97,'a_shoe','n','k',{tx:1}],[1.1,'a_shoe','i','w',{tx:1}],[1.2,'a_foil','n','k'],[1.33,'a_foil','i','w'],[1.47,'poster2','n','w'],[1.57,'poster2','i','k'],[1.7,'a_blue','n','w',{tx:1}],[1.8,'a_blue','i','k',{tx:1}],[1.93,'a_meteor','n','w'],[2.07,'a_meteor','i','k'],[2.17,'a_disc','n','k'],[2.3,'a_disc','i','w'],[2.4,'a_flask','n','w'],[2.53,'a_flask','i','k'],[2.67,'a_sphere','n','w',{tx:1}],[2.77,'a_sphere','i','k',{tx:1}],
 [2.9,'word','n','x'],[3,'word','n','x',{v:'d'}],[3.13,'glass','n','w',{im:'a_torso'}],[3.27,'glass','i','k',{im:'a_torso'}],[3.37,'orbit','n','k'],[3.5,'orbit','n','w',{v:'d'}],[3.6,'a_watch','n','w'],[3.73,'a_watch','i','k'],[3.87,'a_clay','n','w'],[3.97,'a_clay','i','k'],[4.1,'grid','n','w'],[4.2,'grid','n','k',{v:'l'}],[4.33,'a_gear','n','w'],[4.47,'a_gear','i','k'],[4.57,'a_meteor','n','w'],[4.7,'a_meteor','i','k'],[4.8,'a_block','n','w'],[4.93,'a_block','i','k'],[5.07,'a_grape','n','w'],[5.17,'a_grape','i','k'],[5.3,'a_shoe','n','k']];
const L6=[[0,'e_cup','n','w'],[.1,'e_cup','i','k'],[.2,'e_phone','n','w'],[.3,'e_phone','i','k'],[.4,'bigword','n','x'],[.5,'bigword','n','x',{v:'d'}],[.6,'e_teal','n','k'],[.7,'e_cup','m','w'],[.8,'e_shoe','n','w',{tx:1}],[.9,'e_shoe','i','k',{tx:1}],[1,'e_bag','n','w'],[1.1,'e_bag','i','k'],[1.2,'browser','n','x'],[1.3,'browser','n','x',{v:'d'}],[1.4,'poster','n','x'],[1.5,'poster','i','x'],[1.6,'e_plate','n','k'],[1.7,'e_plate','i','w'],[1.8,'e_cup','n','w'],[1.93,'e_cup','i','k'],[2.07,'e_phone','n','w'],[2.17,'e_phone','i','k'],[2.3,'bigword','n','x'],[2.47,'bigword','n','x',{v:'d'}],[2.6,'e_teal','n','k'],[2.8,'e_cup','m','w'],
 [2.97,'e_shoe','n','w',{tx:1}],[3.1,'e_shoe','i','k',{tx:1}],[3.27,'e_bag','n','w'],[3.4,'e_bag','i','k'],[3.57,'browser','n','x'],[3.77,'browser','n','x',{v:'d'}],[3.97,'poster','n','x'],[4.17,'poster','i','x'],[4.4,'e_plate','n','k'],[4.67,'e_plate','i','w'],[4.97,'e_cup','n','w'],[5.33,'e_cup','i','k'],[5.73,'bigword','n','x'],[6.17,'bigword','n','x',{v:'d'}],[6.7,'e_teal','n','k'],[7.3,'e_cup','m','w']];
const L7=[[0,'b_bubbles','n','c'],[.33,'b_inflate','n','c'],[.53,'b_prism','n','b'],[.7,'b_rocks','n','c'],[1.07,'b_pink','n','p',{at:[.5,.47]}],[1.4,'b_hand','n','c',{at:[.5,.47]}],[1.67,'b_gadget','n','w',{at:[.5,.37],sm:.55}],[2.03,'b_lava','n','a'],[2.17,'b_chrome','n','c'],[2.27,'solid','n','x',{bg:'#000'}],[2.4,'b_splash','n','c'],[2.57,'b_cells','d','c'],[2.63,'b_cells','n','c'],[2.8,'b_prism','n','b'],[3.03,'b_rocks','n','c'],[3.27,'b_mallow','n','a'],[3.5,'b_pink','n','p'],[3.7,'b_bubbles','n','c'],[3.87,'b_cells','n','c'],[4.07,'b_gadget','n','w',{at:[.5,.37],sm:.55}],[4.37,'b_moss','n','a'],[4.5,'b_moss','n','c'],
 [4.63,'b_chrome','n','c'],[4.8,'b_hand','n','c'],[5,'b_inflate','n','c'],[5.2,'b_gadget','n','w',{at:[.5,.37],sm:.55}],[5.43,'b_mallow','n','a'],[5.63,'b_gadget','n','w',{at:[.5,.37],sm:.55}],[5.83,'b_chrome','n','c'],[6.03,'b_moss','d','c'],[6.2,'b_hand','n','c'],[6.6,'solid','n','x',{bg:'#000'}],[7.17,'b_mallow','n','a'],[7.73,'b_rocks','n','c'],[8.53,'b_watch','n','a',{sm:.35}],[9.3,'b_gadget','n','w',{at:[.5,.37],sm:.55}],[10.1,'b_cells','n','c'],[10.83,'b_inflate','n','c'],[11.53,'b_hand','n','c'],[12.23,'b_lava','n','a'],[12.83,'b_pink','n','p'],[14.6,'solid','n','x',{bg:'#000'}]];
/* per-template: duration, logo spot [x,y,maxW,maxH] on the 720×1280 grid */
const LKP1={0:null,19:null,23:null,26:null,40:null,41:null,44:null,45:null,20:[.246,.487,.175],21:[.246,.487,.175],22:[.668,.357,.103],27:[.504,.407,.147],28:[.504,.407,.147],29:[.504,.407,.147],46:[.504,.407,.147],34:[.696,.357,.103],35:[.696,.357,.103],47:[.5,.454,.208]};
const LKP2={1:null,2:null,12:null,13:null,29:null,36:null,37:null};
const LKP4={0:[.5,.5,.09],1:[.5,.5,.09],2:[.5,.5,.09],7:[.53,.5,.29],8:[.5,.5,.2],12:[.5,.5,.1],14:[.5,.5,.1],15:[.5,.5,.1],16:[.5,.5,.1],19:[.5,.5,.2],21:[.5,.5,.19],35:[.5,.5,.1]};
const LKP6={12:[.49,.498,.147],13:[.49,.498,.147],30:[.49,.497,.147],31:[.49,.497,.147],2:[.496,.497,.169],3:[.496,.497,.169],4:[.487,.497,.169],5:[.487,.497,.169],8:[.487,.497,.169],9:[.487,.497,.169],20:[.496,.497,.169],21:[.496,.497,.169],22:[.487,.497,.169],26:[.487,.497,.169],27:[.487,.497,.169],38:[.487,.497,.169]};
const LKT={lkLens:{seq:L1,end:9.31,lg:[359,641,200,76],P:LKP1},lkHoney:{seq:L2,end:5.62,lg:[361,635,150,64],P:LKP2},lkDune:{seq:L3,end:10.79,lg:[360,634,0,0]},lkSound:{seq:L4,end:9.82,lg:[374,637,150,46],P:LKP4},lkChrome:{seq:L5,end:5.62,lg:[356,640,104,96]},lkFlow:{seq:L6,end:8.13,lg:[356,637,136,98],P:LKP6},lkOrb:{seq:L7,end:15.23,lg:[360,640,150,140]}};
Object.keys(LKT).forEach(id=>{const T=LKT[id];const sl=[];T.seq.forEach(s=>{const k=LKD[s[1]]?(s[4]&&s[4].im):s[1];if(k&&!sl.includes(k)&&!/^[a-z]_tiles|e_wave/.test(k))sl.push(k)});T.slots=sl;
  TPL[id]={fps:30,pv:.5,exact:1,clean:1,sz:'916',
   build(){const b=Bld(),N=Math.round(T.end*30);let k=0;for(let f=0;f<N;f++){const t=f/30;while(k<T.seq.length-1&&t>=T.seq[k+1][0]-1e-6)k++;const s=T.seq[k],t1=k<T.seq.length-1?T.seq[k+1][0]:T.end,f0=Math.round(s[0]*30),key=LKD[s[1]]?(s[4]&&s[4].im):s[1],si=T.slots.indexOf(key);
      let sx=null;if(f===f0&&k>0){const dur=t1-s[0];sx=dur>.5?'whoosh':(k%2?'tick':null);if(s[1]==='solid'||s[1]==='pal')sx='thump'}if(f===0)sx='glitch';
      b.push({ph:'lk',k,p:rfC((t-s[0])/Math.max(.05,t1-s[0])),j:f-f0,sx},rfOwn()&&si>=0?[mi(si)]:[])}return b.T},
   draw(g,W,H,fr){T.ly=T.lg[1];g.fillStyle=bgc('#000');g.fillRect(0,0,W,H);const sc=Math.max(W/720,H/1280);g.save();g.textAlign='left';g.direction='ltr';try{g.letterSpacing='0px'}catch(e){}g.translate((W-720*sc)/2,(H-1280*sc)/2);g.scale(sc,sc);g.beginPath();g.rect(0,0,720,1280);g.clip();
     const s=T.seq[fr.k],o=s[4]||{},sh={n:fr.k,fx:s[2],ink:s[3],...o,im:o.im||(LKD[s[1]]?null:s[1])},fn=LKD[s[1]]||LKD.photo;fn(g,T,sh,fr.p);
     let [lx,ly,lw,lh]=T.lg;if(o.at){lx=o.at[0]*720;ly=o.at[1]*1280}if(o.sm){lw*=o.sm;lh*=o.sm}const PP=T.P?T.P[fr.k]:undefined;if(PP){const f=PP[2]*720/lw;lx=PP[0]*720;ly=PP[1]*1280;lw*=f;lh*=f}const ink=s[3],light=ink==='k';
     if(o.bar){g.fillStyle=light?'rgba(40,40,40,.35)':'rgba(255,255,255,.35)';g.fillRect(0,ly-22,720,44)}
     if(o.pl){g.save();g.fillStyle=s[2]==='i'?'rgba(200,200,200,.85)':rfA(lkC('lkC1'),.88);rfRR(g,lx-62,ly-62,124,124,18);g.fill();g.restore()}
     if(o.grid){g.strokeStyle=light?'rgba(0,0,0,.2)':'rgba(255,255,255,.25)';g.lineWidth=1;[[0,ly,720,ly],[lx,0,lx,1280]].forEach(l=>{g.beginPath();g.moveTo(l[0],l[1]);g.lineTo(l[2],l[3]);g.stroke()})}
     if(PP===null){}else if(id==='lkDune'){if(ink==='r'||ink==='R'){if(ink==='R')lkRing(g,lx,ly,o.big?105:92,'#111','#fff');else lkRingGhost(g,lx,ly,o.big?96:72,s[2]==='i')}if(o.big){const Lt=rfName().toUpperCase();rfTxt(g,Lt[0]||'O',-20,ly+40,120,s[2]==='i'?'rgba(0,0,0,.25)':'rgba(255,255,255,.3)','left',500,LKF,0,'alphabetic');rfTxt(g,Lt[Lt.length-1]||'A',740,ly+40,120,s[2]==='i'?'rgba(0,0,0,.25)':'rgba(255,255,255,.3)','right',500,LKF,0,'alphabetic')}}
     else if(ink==='end'){lkLogo(g,lx,ly,46,30,'#ffffff')}
     else if(o.side){lkLogo(g,lx,ly,lw,lh,ink);lkTx(g,'01',lx+Math.min(lw,lh)/2+14,ly-Math.min(lw,lh)/2+6,9,light?'#222':'#ddd','left',600);lkInfo(g,475,ly-8,light?'#222':'#ddd','left',2);lkInfo(g,590,ly-8,light?'#222':'#ddd','left',2)}
     else{lkLogo(g,lx,ly,lw,lh,ink);if(s[1]==='plate'){}}
     if(o.tx&&PP!==null){const c=light?'rgba(0,0,0,.75)':'rgba(255,255,255,.8)',a=Math.max(.08,rfLogoAsp()),w=Math.min(lw,lh/a);lkInfo(g,lx+w/2+26,ly-10,c,'left',3);lkTx(g,rfS('lkTag').toUpperCase(),lx-w/2-26,ly+3,10,c,'right',700)}
     if(fr.j===0&&fr.k>0){g.fillStyle='rgba(255,255,255,.04)';g.fillRect(0,0,720,1280)}g.restore()}};
  MAT[id]=1;BGD[id]='#000000';SUG[id]={lib:id.toLowerCase(),sfx:'tick'}});
const LKORD=Object.keys(LKT);RFORD.push(...LKORD);ORDER.push(...LKORD);
