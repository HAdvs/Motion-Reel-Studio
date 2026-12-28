const $=id=>document.getElementById(id);
const cv=$('cv'),cx=cv.getContext('2d');
let TLraw=0;const aOff=()=>S.aStart+(S.trimIn||0)/100*TLraw/S.fps;
const SIZES=[{k:'916',n:'9:16',w:1080,h:1920},{k:'45',n:'4:5',w:1080,h:1350},{k:'34',n:'3:4',w:1080,h:1440},{k:'23',n:'2:3',w:1080,h:1620},{k:'11',n:'1:1',w:1080,h:1080},{k:'43',n:'4:3',w:1440,h:1080},{k:'32',n:'3:2',w:1620,h:1080},{k:'169',n:'16:9',w:1920,h:1080},{k:'219',n:'21:9',w:2560,h:1080}];
const F1=[['Instrument Serif','400','normal','Instrument Serif'],['Cormorant Garamond','500','normal','Cormorant'],['Bodoni Moda','400','normal','Bodoni'],['Playfair Display','400','normal','Playfair'],['Pinyon Script','400','normal','Pinyon Script'],['Amiri','400','normal','Amiri (عربي)'],['Reem Kufi','600','normal','Reem Kufi (عربي)'],['Aref Ruqaa','400','normal','Aref Ruqaa (عربي)']];
const F2=[['Pinyon Script','400','normal','Pinyon Script'],['Instrument Serif','400','italic','Instrument Italic'],['Bodoni Moda','400','italic','Bodoni Italic'],['Playfair Display','400','italic','Playfair Italic'],['Great Vibes','400','normal','Great Vibes'],['Italianno','400','normal','Italianno'],['Aref Ruqaa','400','normal','Aref Ruqaa (عربي)'],['Amiri','400','italic','Amiri Italic (عربي)']];
const DEF={lgShAng:55,imgOff:{},elo:{},elt:{},elEdit:true,lgColOn:false,lgCol:'#ffffff',lgSh:false,lgShCol:'#000000',lgShBlur:40,lgShDist:30,lgShOp:50,mbOn:false,fxClean:true,lgShow:false,lgOver:true,lgRot:0,lgOp:100,lgAH:'auto',lgAV:'auto',lgMode:'logo',lkMat:'flat',tpl:'stack',t1:'Motion Reel ',t2:'Studio',f1:0,f2:0,lines:7,lw:84,lpos:'mid',lf:24,diff:true,hold:4,depth:3,scale:100,fps:24,boom:true,border:false,bg:'#000000',size:'916',seed:7,
  cov:'#e48ab6',ink:'#3a1d16',stk:'#3a1d16',badge:'Premium',ct1:'Freshly made · Little moments · Riyadh',ct2:'Handcrafted daily · Made in KSA',th:10,tt:10,vel:true,
  cl:5,cr:2,gl:55,acc:'#ff2d55',zm:true,cend:true,cf:28,ph:5,
  ecard:'#efe9e2',eink:'#c8243c',eh:100,ec:1,e1:'40% off/all items · Starting now/through/December 1st',e2:'Code:/HOLIDAY40 · Available at/Motion Reel Studio',
  words:'Scrapbook · Video · Stories',paper:'#eeebe5',cap1:'MOTION REEL STUDIO',cap2:'Vellum & paper print kit',band:'#8fb3d9',sl:6,
  paperFx:true,paperAmt:45,film:true,filmAmt:40,mbLen:8,mbAng:0,mbCore:36,aVol:85,aStart:0,aFade:true,lang:'ar',theme:'',bgs:{},sfx:false,sfxKind:'auto',sfxVol:45,sndMode:'auto',muted:false,lgInk:'',lgTint:false,speed:100,trimIn:0,trimOut:100,qual:'high',batch:['916','45','11'],subOn:false,subTx:'',subPos:'bottom',subSty:'box',subSz:4,subFrom:0,subTo:100,bkP:'#2547D0',bkD:'#191919',bkL:'#F3EEE7',bkA:'#B3262C',elInk:'#b3262c',elCard1:'#ecdcd3',elCard2:'#a3b4bd',elDark:'#2b231f',elSlate:'#b4c2c8',elHeadInk:'#2a2826',elThanks:'Many thanks',elTop:'Good · Made · Simply',elMsg:'A little piece of our studio, in your home.',elTag:'Organic goods',elHead:'From our hands to you.',elClub:'The loyalty club',elClubTx:'Collect one flower with every purchase. Fill your card and enjoy a little treat on us.',elStamp:'Collect 8 flowers and get your next one on us.',bfStudio:'Haitham Studio',bfLoc:'Made in Riyadh',bfW1:'brand',bfW2:'folio',bfSub:'Brand Identity',bfLight:'#fdfdfd',bfInk:'#111111',bfP1:'Aurelia — Food',bfP2:'nōva — Architecture Studio',bfP3:'Tempra™ — Accommodation',bfP4:'Casa Dune — Accommodation',bfP5:'Wander Duo — Personal brand',bfP6:'AVEN — Travel',bfP7:'lumé — Fashion',bfP8:'kiru — Games and Puzzles',bfP9:'BELLĀ — Beauty',bfP10:'granita — Fashion',bfP11:'SAHRA — Food',nwT:'Quiet Luxury',mzTop:'Motion Reel Studio',mzTag:'Brand identity & packaging',mzEnd:'',mzName:true,bbC1:'#2547D0',bbC2:'#191919',bbC3:'#FFF1D8',bbC4:'#FF7138',bbType:'IBM Plex Sans',bbUrl:'',bbBy:'Haitham Studio',nwL:'Collection 01 · Riyadh · Studio edition · Handmade',lgTag:'Creative studio',v:3,res:1080,gifW:480,gifFps:12,lib:'',slT:'The Formula Does',slL:'Formulated to perform · Selected for function · Matter. Contact. Technique.',mdL:'moodboard · or…?'};
Object.assign(DEF,{ufHead:'',ufHeadW:'auto',ufBody:'',ufBodyW:'auto',bbBgC:'#fbfbfd',bbInk:'#141414',bbOn:'#ffffff'});
Object.assign(DEF,{lgSize:100,lgPos:'auto',lgX:0,lgY:0,lgIcon:false});
Object.assign(DEF,{rmTag:'Link your business with the digital world.',rmWord:'Linked',rmInfo:'Brand · Web · Growth',rmUrl:'Motion Reel Studio',rmCol:'#1f3c8c',rmBg:'#0e0e10',rgMono:true,
 rwYear:'2027',rwMonths:'Jan. / Feb. / March. / April. / May. / June / July. / August. / Sep. / Oct. / Nov. / Dec.',rwDays:'su mo tu we th fr sa',rwBrand:'motion reel studio',rwPop:true,
 rpYear:'2027',rpW1:'slice',rpW2:'your',rpMonths:'january / february / march / april / may / june / july / august / september / october / november / december',rpDays:'S M T W T F S',rpF1:'Motion®',rpF2:'Reel Studio®',rpPaper:'#f5f4f0',rpInk:'#111111',rpBg:'#000000',
 rcoHead:'Color of the year',rcoChip:'COLOR®',rcoNew:'2027',rcoName:'Aqua Splash',rcoHex:'#7ccbc3',rcoSoon:'Coming soon…',rcoMarq:'Aqua Splash',rcoCaps:'HEX #7CCBC3 / RGB 124 203 195 / FRESH + FLUID / INTERIORS + FASHION / BRAND + PACKAGING',rcoEnd:'Save this palette',rcoSub:'Which colour should we design with next?',rcoUrl:'Motion Reel Studio',rcoBg:'#ebe5d6',
 rcoYears:'2000 · Cerulean · #9BB7D4 / 2002 · True Red · #BF1932 / 2004 · Tigerlily · #E2583E / 2006 · Sand Dollar · #DECDBE / 2008 · Blue Iris · #5A5B9F / 2010 · Turquoise · #45B5AA / 2012 · Tangerine Tango · #DD4124 / 2014 · Radiant Orchid · #B163A3 / 2016 · Rose Quartz + Serenity · #F7CAC9 + #92A8D1 / 2017 · Greenery · #88B04B / 2018 · Ultra Violet · #5F4B8B / 2019 · Living Coral · #FF6F61 / 2020 · Classic Blue · #0F4C81 / 2021 · Ultimate Gray + Illuminating · #939597 + #F5DF4D / 2022 · Very Peri · #6667AB / 2023 · Viva Magenta · #BB2649 / 2024 · Peach Fuzz · #FFBE98 / 2025 · Mocha Mousse · #A47864 / 2026 · Cloud Dancer · #F0EEE9'});
Object.assign(DEF,{shRed:'#e8323f',shCream:'#f4f0e4',shDark:'#0b0b0b',shLime:'#c9e64a',shHead:'Protect What / You Create.',shEvent:'Conversation / On Creative / Ownership',shBy:'Presented By / Brian Williams',shTag:'Protect What You Create',shWeb:'Motion Reel Studio / hello@motionreelstudio',shHandle:'@MotionReelStudio',shProof:'Proof Of Ownership. / Power To Act.',shS1:'98%',shC1:'Creator / Satisfaction',shC1b:'We are made to protect / your digital self',shS2:'2.2M+',shC2:'Original Works Registered',shC2b:'Content Protection App',shS3:'20+',shC3:'Years in the / Creative Industry',shApp:'Content Protection',shRate:'4.9 / 13+ / No.3',shVert:'©2026 · All Rights Reserved / Content Protection · Creative Ownership / Original Work · Digital Content Protection / Brand Name · Protect What You Create.',shPerson:'Brian Williams / Founder'});
Object.assign(DEF,{lkTag:'On the move',lkTag2:"You don't need another. / You need the best.",lkInfo:'A concentrated expression / of identity and form / designed for every day / since 2026',lkUrl:'Motion Reel Studio',lkPart:'Partner',lkLtr:'',lkC1:'#e07a2e',lkC2:'#8f969b',lkC3:'#c9ccce',lkC4:'#111111'});
let S=Object.assign({},DEF);
try{Object.assign(S,JSON.parse(localStorage.getItem('atelier-reel-4')||'{}'))}catch(e){}
if(!S.bgs||typeof S.bgs!=='object')S.bgs={};
if(S.v!==3&&S.v!==4){S.sfx=false;S.sfxVol=45;S.sndMode='auto';S.muted=false}
if(S.v!==4){S.lang='ar';S.theme='';S.v=4}
  /* the studio follows the device's day or night until one is picked by hand */
  if(!S.autoTheme){if(S.theme==='day')S.theme='';S.autoTheme=1}
/* Dec 2026: the logo is now off by default and is shown only when the user turns it on */
if(!S.lgOffV){S.lgShow=false;S.lgOffV=1}
/* sound effects are off until the user turns them on; settings saved before that are switched off once */
if(!S.sfxOffV){S.sfx=false;S.sfxOffV=1}
if(S.t1==='Your'&&S.t2==='Mark'){S.t1='Motion Reel ';S.t2='Studio'}
let RT='stack';
const BGD={stack:'#000000',cut:'#000000',pile:'#e8e4dc',envelope:'#000000',pieces:'#000000',collage:'#bdbdbf',slik:'#ecebe4',mood:'#f7f7f5'};
function hasBg(id){return !!(S.bgs&&S.bgs[id||RT])}
function bgOf(id){id=id||RT;const k=BGP[id];return (S.bgs&&S.bgs[id])||(k&&S[k])||BGD[id]||'#000000'}
function bgFill(g,W,H,tex){g.fillStyle=bgOf();g.fillRect(0,0,W,H);if(tex&&S.paperFx&&typeof fx==='function'){const pt=fx('paper');if(pt){g.save();g.globalCompositeOperation='multiply';g.globalAlpha=.3;drawCoverImg(g,pt,0,0,W,H);g.restore()}}}
/* ---- the picked background colour reaches every scene of a template ----
   ub   the colour picked for this template, or '' while it keeps its own colours
   bgc  the picked colour, or the scene's own
   bgt  the picked colour kept as light or as dark as the scene was, so everything drawn on it stays readable
   bgi  an ink made for one background: kept while it reads on the picked colour, otherwise moved towards black or white
   BGP  the palette field that is the background of a template
   BGK  palette fields that follow the picked colour: c = the colour, t = its light or dark tone, i = an ink on it, l = the colour at a fixed lightness
   MAT  scenes where photos fill the whole frame get a margin in the picked colour (1 = always, function = per frame, 'own' = drawn by the template) */
const BGP={stack:'bg',cut:'bg',pieces:'bg',scrap:'paper'},BGK={},MAT={};
DEF.bgMat=5;if(S.bgMat===undefined)S.bgMat=5;
const ub=()=>(S.bgs&&S.bgs[RT])||'',bgc=d=>ub()||d;
const RGBM=new Map(),BGIM=new Map(),lumA=c=>(.299*c[0]+.587*c[1]+.114*c[2])/255;
function rgbA(c){let v=RGBM.get(c);if(v)return v;const s=String(c).trim();let m=/^#([0-9a-f]{3})$/i.exec(s);if(m)v=[...m[1]].map(x=>parseInt(x+x,16)).concat(1);else if((m=/^#([0-9a-f]{6})$/i.exec(s))){const n=parseInt(m[1],16);v=[n>>16,n>>8&255,n&255,1]}
  else if((m=/^rgba?\(([^)]+)\)$/i.exec(s))){const p=m[1].split(',').map(Number);v=[p[0],p[1],p[2],p[3]==null?1:p[3]]}else v=[0,0,0,1];if(RGBM.size>400)RGBM.clear();RGBM.set(c,v);return v}
const hexA=c=>'#'+c.slice(0,3).map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mixA=(a,b,t)=>a.map((v,i)=>i<3?v+(b[i]-v)*t:v);
/* the picked colour at a given lightness (0..1) */
function bgl(l,u){const c=rgbA(u||ub()),m=lumA(c);return hexA(l>=m?mixA(c,[255,255,255],m>=1?0:(l-m)/(1-m)):mixA(c,[0,0,0],1-l/m))}
function bgt(d,k){const u=ub();if(!u)return d;const l=lumA(rgbA(d)),m=lumA(rgbA(u));let o=l>.6?(m>=.76?u:bgl(.76,u)):l<.3?(m<=.2?u:bgl(.17,u)):u;if(k)o=hexA(mixA(rgbA(o),k>0?[255,255,255]:[0,0,0],Math.abs(k)));return o}
function bgi(c,d,on){const u=on||ub();if(!u)return c;const key=c+'|'+d+'|'+u;let r=BGIM.get(key);if(r)return r;const C=rgbA(c),lu=lumA(rgbA(u)),dk=lu>.5,P=dk?[0,0,0]:[255,255,255];
  if(C[3]<1)r=(lumA(C)<.5)===dk?c:`rgba(${P.join(',')},${C[3]})`;
  else{const own=Math.abs(lumA(C)-lumA(rgbA(d))),keep=Math.max(.18,Math.min(.42,own)),aim=Math.max(keep,Math.min(own,(dk?lu:1-lu)*.92));let t=0,o=C;
    if(Math.abs(lumA(C)-lu)<keep)do{t+=.1;o=mixA(C,P,Math.min(1,t))}while(t<1&&((lumA(o)-lu)*(dk?-1:1)<aim));r=t?hexA(o):c}
  if(BGIM.size>600)BGIM.clear();BGIM.set(key,r);return r}
const bgField=(k,v)=>{const m=BGK[RT]&&BGK[RT][k];if(!m||!ub())return v;return m[0]==='c'?ub():m[0]==='t'?bgt(v):m[0]==='l'?bgl(m[1]):bgi(v,m[1])};
/* margin in the picked colour: width in pixels, and four strips for scenes that open up to the full frame */
const matW=(W,H)=>ub()&&+S.bgMat>0?Math.round(Math.min(W,H)*S.bgMat/100):0;
function matEdge(g,W,H,k){const m=matW(W,H)*Math.min(1,k);if(!(m>0))return;g.save();g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle=ub();g.fillRect(0,0,W,m);g.fillRect(0,H-m,W,m);g.fillRect(0,0,m,H);g.fillRect(W-m,0,m,H);g.restore()}
/* copy a part of the picture drawn so far, in the units of the scene */
function selfImg(g,sx,sy,sw,sh,dx,dy,dw,dh){const m=g.getTransform();g.drawImage(g.canvas,sx*m.a+m.e,sy*m.d+m.f,sw*m.a,sh*m.d,dx,dy,dw,dh)}
let MATC=null;function drawTpl(g,W,H,f){const T=TPL[RT],m=MAT[RT],k=m&&m!=='own'&&(m===1||m(f))?matW(W,H):0;if(!k)return T.draw(g,W,H,f);
  g.fillStyle=ub();g.fillRect(0,0,W,H);g.save();g.beginPath();g.rect(k,k,W-2*k,H-2*k);g.clip();g.translate(k,k);const p=MATC;MATC=[W-2*k,H-2*k];try{T.draw(g,W-2*k,H-2*k,f)}finally{MATC=p;g.restore()}}
const save=()=>{try{localStorage.setItem('atelier-reel-4',JSON.stringify(S))}catch(e){}if(typeof proTouch==='function')proTouch()};
let media=[],isSample=true,logoImg=null,logoFile=null,SLOT_F={},layout=[],TL=[],frame=0,playing=true,busy=false,fontsV=0,curT=0;

/* ---------- photographed paper props shipped with the page ---------- */
const FX={};const FXN=['vellum.jpg','paper.jpg','envelope.jpg','ledge.jpg','sky.jpg','wall.jpg','tape.png','label.png','spiral.png','pin.png','concrete.jpg','clip.png','hand_line.png','hand_fill.png','mk_tee.jpg'];
const fx=n=>FX[n]||null;
function loadFX(){return Promise.all(FXN.map(n=>fetch('fx/'+n).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>createImageBitmap?createImageBitmap(b):Promise.reject()).catch(()=>new Promise(res=>{const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src='fx/'+n})).then(im=>{if(im)FX[n.split('.')[0]]=im}))).then(()=>{fontsV++;tintC={}})}
/* cover-fit an image into a rect; returns the rect the image would occupy (for placing things on a photo) */
function coverBox(iw,ih,x,y,w,h){const s=Math.max(w/iw,h/ih);const dw=iw*s,dh=ih*s;return{x:x+(w-dw)/2,y:y+(h-dh)/2,w:dw,h:dh,s}}
function drawCoverImg(g,im,x,y,w,h){if(!im)return false;const iw=im.width,ih=im.height,s=Math.max(w/iw,h/ih),cw=w/s,ch=h/s;try{g.drawImage(im,(iw-cw)/2,(ih-ch)/2,cw,ch,x,y,w,h)}catch(e){return false}return true}
/* paper fill: real paper fibres, tinted */
function paperFill(g,x,y,w,h,col,tex){
  g.fillStyle=col||'#f6f3ec';g.fillRect(x,y,w,h);
  const t=(S.paperFx||tex&&tex!=='label'&&tex!=='paper')&&fx(tex||'label');if(t){g.save();g.globalCompositeOperation='multiply';g.globalAlpha=.9;g.drawImage(t,x,y,w,h);g.restore()}
}

/* ---------- helpers ---------- */
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(a,b)=>rng(a*9973+b*31+S.seed)();
const ease=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
const eOut=p=>1-Math.pow(1-p,3);
const IMGREC={on:false,k:[],m:0,ix:new Set()};let CAPOFF=false;
/* images a template draws from the user's media (measured by a draw sweep, see imgmap.js NEED) vs images it owns (rf/lk scenes) */
const tplOwn=id=>{try{const m=IMGMAP[id];if(m&&m.length)return m.length}catch(e){}return 0};
const tplNeed=id=>{if(CAPOFF)return -1;if(id==='rfPad'&&S.tplWords)return 0;try{if(typeof NEED!=='undefined'&&NEED[id]!=null)return NEED[id]}catch(e){}return -1};
const medCap=()=>{if(CAPOFF)return media.length;const n=tplNeed(S.tpl);return n>0?Math.min(n,media.length):media.length};
const capBuild=T=>{const full=media,c=medCap();if(c<full.length)media=full.slice(0,c);try{const t=T.build();return T.skip&&!S.tplWords?skipScenes(T,t):t}finally{media=full}};
const mi=k=>{if(IMGREC.on)IMGREC.m=1;const L=medCap(),r=L?((k%L)+L)%L:-1;if(IMGREC.on&&r>=0)IMGREC.ix.add(r);return r};
const F=s=>Math.max(1,Math.round(s*S.fps));
const fr=n=>Math.max(1,Math.round(n*S.fps/30));
function offs(i){const m=media[i];if(!m||m.kind!=='vid')return 0;if(m.ed&&m.ed.in!=null)return Math.min(Math.max(0,m.dur-.1),m.ed.in);return Math.min(m.dur*.3,Math.max(0,m.dur-1.5))}
function tAt(i,lf,base){const m=media[i];if(!m||m.kind!=='vid')return 0;const span=Math.max(.1,m.dur-.05),sp=(m.ed&&m.ed.sp)||1;return((base==null?offs(i):base)+lf/S.fps*sp)%span}

/* ---------- Cinematic Motion Blur — stillness in motion ---------- */
const mbKey=()=>S.mbLen+'|'+S.mbAng+'|'+S.mbCore;
function buildMB(m){
  const k=mbKey();if(m.mbK===k&&m.mbB)return;
  const sc=Math.min(1,1100/Math.max(m.w,m.h)),w=Math.max(2,Math.round(m.w*sc)),h=Math.max(2,Math.round(m.h*sc));
  const b0=document.createElement('canvas');b0.width=w;b0.height=h;b0.getContext('2d').drawImage(m.el,0,0,w,h);
  const B=document.createElement('canvas');B.width=w;B.height=h;const bg=B.getContext('2d');
  const a=S.mbAng*Math.PI/180,L=w*S.mbLen/100,N=18;bg.drawImage(b0,0,0);
  for(let i=1;i<N;i++){const o=(i/(N-1)-.5)*L;bg.globalAlpha=1/(i+1);bg.drawImage(b0,Math.cos(a)*o,Math.sin(a)*o)}
  bg.globalAlpha=1;
  const C=document.createElement('canvas');C.width=w;C.height=h;const cg=C.getContext('2d');cg.drawImage(b0,0,0);
  const r0=Math.min(w,h)*S.mbCore/100,gr=cg.createRadialGradient(w/2,h/2,r0*.55,w/2,h/2,r0*1.25);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(1,'rgba(0,0,0,0)');
  cg.globalCompositeOperation='destination-in';cg.fillStyle=gr;cg.fillRect(0,0,w,h);
  m.mbB=B;m.mbS=C;m.mbK=k;
}
function blit(g,el,sw,sh,x,y,w,h,dx,dy){const s=Math.max(w/sw,h/sh),cw=w/s,ch=h/s;try{g.drawImage(el,(sw-cw)/2-(dx||0)/s,(sh-ch)/2-(dy||0)/s,cw,ch,x,y,w,h)}catch(e){}}
const edOn=m=>{const e=m&&m.ed;return !!e&&((e.z||1)!==1||!!e.x||!!e.y||!!e.f||(e.b??100)!==100||(e.c??100)!==100||(e.s??100)!==100||!!e.r||!!e.h||!!e.g||!!e.se||!!e.bl||!!e.vg||!!e.fv)};
function cover(g,m,x,y,w,h){
  if(!m||!m.w||!m.h)return;
  if(edOn(m)){const e=m.ed;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const fl=[(e.b??100)!==100?`brightness(${e.b}%)`:'',(e.c??100)!==100?`contrast(${e.c}%)`:'',(e.s??100)!==100?`saturate(${e.s}%)`:'',e.h?`hue-rotate(${e.h}deg)`:'',e.g?`grayscale(${e.g}%)`:'',e.se?`sepia(${e.se}%)`:'',e.bl?`blur(${(e.bl/100*Math.min(w,h)*.03).toFixed(2)}px)`:''].filter(Boolean).join(' ');if(fl)g.filter=fl;
    const th=(e.r||0)*Math.PI/180,ca=Math.abs(Math.cos(th)),sa=Math.abs(Math.sin(th)),ar=Math.max(w/h,h/w),rk=e.r?(ca+ar*sa)*(e.bl?1.04:1):(e.bl?1.04:1),Q=smartBox(g,m.el,m.w,m.h,x,y,w,h),sc=Q.s*(e.z||1)*rk,dw=m.w*sc,dh=m.h*sc,cx0=(e.x?x+w/2:Q.x)-(e.x||0)*Math.abs(dw-w)/2,cy0=(e.y?y+h/2:Q.y)-(e.y||0)*Math.abs(dh-h)/2;if(dw<w-.5||dh<h-.5)softFill(g,m.el,m.w,m.h,{s:sc,x:cx0,y:cy0},x,y,w,h);g.translate(cx0,cy0);if(e.r)g.rotate(th);if(e.f)g.scale(-1,1);if(e.fv)g.scale(1,-1);try{g.drawImage(m.el,-dw/2,-dh/2,dw,dh)}catch(_){}
    g.restore();if(e.vg){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const r0=Math.min(w,h)*.3,r1=Math.hypot(w,h)/2,gr=g.createRadialGradient(x+w/2,y+h/2,r0,x+w/2,y+h/2,r1);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,`rgba(0,0,0,${e.vg/100*.85})`);g.fillStyle=gr;g.fillRect(x,y,w,h);g.restore()}return}
  const Q=smartBox(g,m.el,m.w,m.h,x,y,w,h);if(!m.mb){smartDraw(g,m.el,m.w,m.h,x,y,w,h,Q);return}
  if(Q.ext){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();softFill(g,m.el,m.w,m.h,Q,x,y,w,h);const dw=m.w*Q.s,dh=m.h*Q.s;cover(g,m,Q.x-dw/2,Q.y-dh/2,dw,dh);g.restore();return}
  const a=S.mbAng*Math.PI/180,drift=Math.sin(curT*Math.PI*1.3)*w*S.mbLen/100*.18;
  if(m.kind==='img'){buildMB(m);const bw=m.mbB.width,bh=m.mbB.height;
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
    blit(g,m.mbB,bw,bh,x,y,w,h,Math.cos(a)*drift,Math.sin(a)*drift);blit(g,m.mbS,bw,bh,x,y,w,h);g.restore();return}
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();blit(g,m.el,m.w,m.h,x,y,w,h);
  const L=w*S.mbLen/100;g.globalAlpha=.28;[-1,-.5,.5,1].forEach(k=>blit(g,m.el,m.w,m.h,x+Math.cos(a)*L*k*.5,y+Math.sin(a)*L*k*.5,w,h));g.restore();
}
const full=(g,W,H,i)=>{g.fillStyle='#111';g.fillRect(0,0,W,H);if(i>=0)cover(g,media[i],0,0,W,H)};
function fontStr(list,idx,px){const f=list[idx]||list[0];return `${f[2]} ${f[1]} ${px}px "${f[0]}"`}
const isAr=s=>/[؀-ۿ]/.test(s);
function logoLine(g,cx0,cy,tw,color){
  if(logoImg){const w=tw,h=w*logoImg.height/logoImg.width;g.drawImage(logoImg,cx0-w/2,cy-h/2,w,h);return h}
  const a=S.t1||'',b=S.t2||'';g.font=fontStr(F1,S.f1,100);const wa=a?g.measureText(a).width:0;g.font=fontStr(F2,S.f2,100);const wb=b?g.measureText(b).width:0;
  const px=100*tw/Math.max(1,wa+wb+(a&&b?6:0)),A=wa*px/100,B=wb*px/100,x0=cx0-(A+B)/2,rtl=isAr(a+b);
  g.fillStyle=color;g.textBaseline='middle';g.textAlign='left';g.direction='ltr';
  if(a){g.font=fontStr(F1,S.f1,px);g.fillText(a,rtl?x0+B:x0,cy)}
  if(b){g.font=fontStr(F2,S.f2,px);g.fillText(b,rtl?x0:x0+A,cy)}
  return px;
}
const UI=`"IBM Plex Sans Arabic","Inter",system-ui,sans-serif`;
function smallRow(g,txt,y,x0,x1,size,color,weight){
  const p=String(txt||'').split('·').map(s=>s.trim()).filter(Boolean);g.font=`${weight||500} ${size}px ${UI}`;g.fillStyle=color;g.textBaseline='middle';
  p.forEach((s,i)=>{const n=p.length;if(n===1){g.textAlign='center';g.fillText(s,(x0+x1)/2,y)}else{g.textAlign=i===0?'left':i===n-1?'right':'center';g.fillText(s,x0+(x1-x0)*i/(n-1),y)}});
}
/* a printed photo on real paper stock with a soft shadow */
function print(g,i,cx0,cy,w,h,rot,bd,sh,alpha,paper){
  g.save();g.translate(cx0,cy);g.rotate(rot||0);g.globalAlpha*=alpha==null?1:alpha;
  g.shadowColor='rgba(0,0,0,.32)';g.shadowBlur=sh;g.shadowOffsetY=sh*.4;g.fillStyle=paper||'#f6f3ec';g.fillRect(-w/2,-h/2,w,h);g.shadowColor='transparent';
  if(bd>0)paperFill(g,-w/2,-h/2,w,h,paper||'#f6f3ec');
  const b=bd*w;if(i>=0)cover(g,media[i],-w/2+b,-h/2+b,w-2*b,h-2*b);
  g.restore();
}
const aspOf=i=>{const m=media[i];return m&&m.w?Math.min(1.35,Math.max(.66,m.w/m.h)):.8};
function Bld(){const T=[],first={};return{T,push(o,ids){const fi=T.length;o.uses=[];for(const i of ids||[]){if(i==null||i<0||!media[i])continue;if(first[i]==null)first[i]=fi;o.uses.push({i,t:tAt(i,fi-first[i])})}T.push(o)}}}
const poly=(g,pts)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()};
function seams(g,W,H,cols,rows){
  g.save();g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=Math.max(1,W/540);g.beginPath();
  for(let c=1;c<cols;c++){const x=Math.round(W*c/cols)+.5;g.moveTo(x,0);g.lineTo(x,H)}
  for(let r=1;r<rows;r++){const y=Math.round(H*r/rows)+.5;g.moveTo(0,y);g.lineTo(W,y)}g.stroke();
  g.strokeStyle='rgba(0,0,0,.12)';g.beginPath();for(let r=1;r<rows;r++){const y=Math.round(H*r/rows)+2;g.moveTo(0,y);g.lineTo(W,y)}g.stroke();g.restore();
}

/* ================= paper props ================= */
const blurC={};function blurKeyBump(){for(const k in blurC)delete blurC[k]}
function blurred(key,W,H,paint){
  key+=STGROT?'~'+STGROT:'';const k=key+'|'+W+'x'+H+'|'+fontsV;if(blurC[k])return blurC[k];
  const a=document.createElement('canvas');a.width=W;a.height=H;paint(a.getContext('2d'));
  let cur=a;for(const d of [3,3]){const b=document.createElement('canvas');b.width=Math.max(4,Math.round(cur.width/d));b.height=Math.max(4,Math.round(cur.height/d));const bg=b.getContext('2d');bg.imageSmoothingQuality='high';bg.drawImage(cur,0,0,b.width,b.height);cur=b}
  for(const kk in blurC)if(kk.split('|')[0]===key.split('|')[0])delete blurC[kk];
  return blurC[k]=cur;
}
let tintC={};
function tinted(name,col){const k=name+col;if(tintC[k])return tintC[k];const im=fx(name);if(!im)return null;
  const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);
  g.globalCompositeOperation='multiply';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-in';g.drawImage(im,0,0);return tintC[k]=c}
/* the label sticker on the tape line: peels from its left edge, curls, then drops away */
function sticker(g,W,H,s,st){
  const w=W*st.w,h=W*st.h,cx0=W*(st.x||.5),cy=H*(st.y||TAPE),lab=st.tint?tinted('label',st.tint):fx('label'),back=fx('label');
  g.save();g.translate(cx0,cy);g.rotate(st.rot);
  if(s<.5){const q=s/.5,cut=w*q;
    g.save();g.beginPath();g.rect(-w/2+cut,-h/2-2,w-cut,h+4);g.clip();
    g.shadowColor='rgba(0,0,0,.28)';g.shadowBlur=W/90;g.shadowOffsetY=W/300;
    if(lab)g.drawImage(lab,-w/2,-h/2,w,h);else{g.fillStyle=st.tint||'#f6f3ec';g.fillRect(-w/2,-h/2,w,h)}
    g.shadowColor='transparent';st.draw(g,w,h);g.restore();
    if(q>0){const bw=cut*.55;g.save();g.translate(-w/2+cut,0);g.scale(-1,1);g.shadowColor='rgba(0,0,0,.3)';g.shadowBlur=W/70;g.shadowOffsetY=W/200;
      if(back)g.drawImage(back,0,-h/2-h*.08*q,bw,h*(1+.16*q));else{g.fillStyle='#f3efe9';g.fillRect(0,-h/2,bw,h)}
      const L=g.createLinearGradient(0,0,bw,0);L.addColorStop(0,'rgba(0,0,0,.18)');L.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=L;g.fillRect(0,-h/2-h*.08*q,bw,h*(1+.16*q));g.restore()}
  }else{const q=(s-.5)/.5;g.globalAlpha=1-q*q;g.translate(-w*.2+q*w*.1,q*H*.22);g.rotate(q*1.6);g.shadowColor='rgba(0,0,0,.3)';g.shadowBlur=W/60;
    if(back)g.drawImage(back,-h*.6,-h*.7,h*1.2,h*1.4);else{g.fillStyle='#f3efe9';g.fillRect(-h*.6,-h*.7,h*1.2,h*1.4)}}
  g.restore();
}
function clipRectHP(x0,y0,x1,y1,P,d,sign){
  const pts=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],f=p=>((p[0]-P[0])*d[0]+(p[1]-P[1])*d[1])*sign,out=[];
  for(let i=0;i<4;i++){const a=pts[i],b=pts[(i+1)%4],fa=f(a),fb=f(b);if(fa>=0)out.push(a);if((fa>=0)!==(fb>=0)){const t=fa/(fa-fb);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}
  return out;
}
const nrm=(x,y)=>{const l=Math.hypot(x,y);return[x/l,y/l]};
const TAPE=.47;
/* one vellum sheet (real frosted paper) that can peel away; the lifted flap shows the paper's back */
function sheet(g,W,H,y0,y1,peel,up,blur){
  const e=ease(peel),d=up?nrm(.75,1):nrm(-.6,-1),C=up?[W,y1]:[0,y0],E=up?[-d[0]*W*.05,y0-d[1]*W*.05]:[W-d[0]*W*.05,y1-d[1]*W*.05];
  const P=[C[0]+(E[0]-C[0])*e,C[1]+(E[1]-C[1])*e];
  const keep=clipRectHP(0,y0,W,y1,P,d,-1),gone=clipRectHP(0,y0,W,y1,P,d,1),vt=fx('vellum');
  if(gone.length>2&&peel>0){g.save();poly(g,gone);g.clip();const L=g.createLinearGradient(P[0],P[1],P[0]+d[0]*W*.14,P[1]+d[1]*W*.14);L.addColorStop(0,'rgba(0,0,0,.3)');L.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=L;g.fillRect(0,0,W,H);g.restore()}
  if(keep.length>2){g.save();poly(g,keep);g.clip();g.imageSmoothingQuality='high';g.drawImage(blur,0,0,W,H);
    if(vt){g.globalAlpha=.5;drawCoverImg(g,vt,0,0,W,H);g.globalAlpha=1;g.fillStyle='rgba(255,250,251,.16)'}else g.fillStyle='rgba(255,250,251,.42)';
    g.fillRect(0,y0,W,y1-y0);
    if(!up&&peel>0&&peel<.45){g.fillStyle=`rgba(40,20,25,${.16*Math.sin(peel/.45*Math.PI)})`;g.fillRect(0,y0,W,y1-y0)}g.restore()}
  if(gone.length>2&&peel>0){
    const fl=gone.map(p=>{const k=2*((p[0]-P[0])*d[0]+(p[1]-P[1])*d[1]);return[p[0]-k*d[0],p[1]-k*d[1]]});
    g.save();g.shadowColor='rgba(30,10,15,.32)';g.shadowBlur=W/22;g.shadowOffsetY=up?-W/90:W/90;g.fillStyle='#efebe6';poly(g,fl);g.fill();g.shadowColor='transparent';
    poly(g,fl);g.clip();if(vt)drawCoverImg(g,vt,0,0,W,H);
    const L=g.createLinearGradient(P[0],P[1],P[0]-d[0]*W*.5,P[1]-d[1]*W*.5);L.addColorStop(0,'rgba(80,60,50,.22)');L.addColorStop(.25,'rgba(255,255,255,.08)');L.addColorStop(1,'rgba(60,40,30,.08)');
    g.fillStyle=L;g.fillRect(0,0,W,H);g.restore();
  }
}
function vellum2(g,W,H,f,key,paint,st){
  paint(g);const blur=blurred(key,W,H,paint),yT=H*TAPE;
  if(f.lo<1)sheet(g,W,H,yT,H,f.lo,false,blur);
  if(f.up<1)sheet(g,W,H,0,yT,f.up,true,blur);
  if(f.up===0&&f.lo===0){const lb=fx('label'),th=H*.009;g.save();g.shadowColor='rgba(0,0,0,.12)';g.shadowBlur=W/200;g.shadowOffsetY=W/600;
    if(lb){g.globalAlpha=.85;g.drawImage(lb,0,yT-th/2,W,th)}else{g.fillStyle='rgba(255,255,255,.75)';g.fillRect(0,yT-th/2,W,th)}g.restore()}
  if(f.up===0&&f.stk<1)sticker(g,W,H,f.stk,st);
}
function introSeq(b,extra,ids){
  const P=o=>b.push(Object.assign({ph:'vel'},extra||{},o),ids||[]);
  for(let j=0;j<fr(12);j++)P({stk:0,up:0,lo:0});
  let n=fr(9);for(let j=0;j<n;j++)P({stk:.5*(j+1)/n,up:0,lo:0});
  n=fr(6);for(let j=0;j<n;j++)P({stk:.5+.5*(j+1)/n,up:0,lo:0});
  for(let j=0;j<fr(3);j++)P({stk:1,up:0,lo:0});
  n=fr(15);for(let j=0;j<n;j++)P({stk:1,up:(j+1)/n,lo:0});
  for(let j=0;j<fr(2);j++)P({stk:1,up:1,lo:0});
  n=fr(13);for(let j=0;j<n;j++)P({stk:1,up:1,lo:(j+1)/n});
}
function outroSeq(b,extra,ids){
  const P=o=>b.push(Object.assign({ph:'vel'},extra||{},o),ids||[]);
  let n=fr(13);for(let j=0;j<n;j++)P({stk:1,up:1,lo:1-(j+1)/n});
  for(let j=0;j<fr(2);j++)P({stk:1,up:1,lo:0});
  n=fr(15);for(let j=0;j<n;j++)P({stk:1,up:1-(j+1)/n,lo:0});
  n=fr(6);for(let j=0;j<n;j++)P({stk:1-.5*(j+1)/n,up:0,lo:0});
  n=fr(9);for(let j=0;j<n;j++)P({stk:.5-.5*(j+1)/n,up:0,lo:0});
  for(let j=0;j<fr(14);j++)P({stk:0,up:0,lo:0});
}
function halfSeq(b,seq,per){
  if(!seq.length)return;let top=seq[0],bot=seq[0];const r=rng(S.seed+5);
  for(let j=0;j<per;j++)b.push({ph:'half',top,bot},[top,bot]);
  for(let k=1;k<seq.length;k++){const first=r()<.5?'bot':'top';
    if(first==='bot')bot=seq[k];else top=seq[k];for(let j=0;j<per;j++)b.push({ph:'half',top,bot},[top,bot]);
    if(first==='bot')top=seq[k];else bot=seq[k];for(let j=0;j<per;j++)b.push({ph:'half',top,bot},[top,bot]);}
}
function gridSeq(b,a,to,per,hold,seed){
  for(let s=1;s<=12;s++)for(let j=0;j<per;j++)b.push({ph:'grid',a,b:to,n:s,seed},[a,to]);
  for(let j=0;j<hold;j++)b.push({ph:'grid',a:to,b:to,n:12,seed},[to]);
}
function gridOrder(seed){const o=[...Array(12).keys()].map(i=>({i,k:Math.floor(i/3)+hash(seed,i)*1.6}));o.sort((p,q)=>p.k-q.k);const rank=[];o.forEach((x,r)=>rank[x.i]=r);return rank}
function drawGrid(g,W,H,f,pt){
  const rank=gridOrder(f.seed);
  for(let r=0;r<4;r++)for(let c=0;c<3;c++){const i=r*3+c,x=Math.round(W*c/3),y=Math.round(H*r/4),w=Math.round(W*(c+1)/3)-x,h=Math.round(H*(r+1)/4)-y;
    g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate((hash(71,i)-.5)*W*.006,(hash(72,i)-.5)*W*.006);pt(rank[i]<f.n?f.b:f.a)(g);
    g.fillStyle=`rgba(${hash(73,i)<.5?'255,255,255':'0,0,0'},${.02+hash(74,i)*.03})`;g.fillRect(x-4,y-4,w+8,h+8);g.restore()}
  seams(g,W,H,3,4);
}
function drawHalf(g,W,H,f,pt){
  const y=Math.round(H*.5);
  g.save();g.beginPath();g.rect(0,0,W,y);g.clip();pt(f.top)(g);g.restore();
  g.save();g.beginPath();g.rect(0,y,W,H-y);g.clip();g.translate(0,W*.002);pt(f.bot)(g);g.restore();
  seams(g,W,H,1,2);
}
function boardSeq(b,startK,per,hold){
  for(let k=0;k<9;k++)for(let j=0;j<per;j++)b.push({ph:'board',k},[...Array(k+1)].map((_,q)=>mi(startK+q)));
  for(let j=0;j<hold;j++)b.push({ph:'board',k:8},[...Array(9)].map((_,q)=>mi(startK+q)));
}
function drawBoard(g,W,H,f,bgName,tint,cw,cy0,pins){
  if(hasBg())bgFill(g,W,H,true);else{if(bgName==='paper'&&!S.paperFx||!drawCoverImg(g,fx(bgName),0,0,W,H)){g.fillStyle='#f3f1ec';g.fillRect(0,0,W,H)}
  if(tint){g.save();g.globalCompositeOperation='multiply';g.globalAlpha=.35;g.fillStyle=tint;g.fillRect(0,0,W,H);g.restore()}}
  const w=W*cw,h=w*1.28,gap=W*.018,x0=W/2-(w*3+gap*2)/2,y0=H*cy0-(h*3+gap*2)/2,pin=fx('pin');
  f.uses.forEach((u,k)=>{if(k>f.k)return;const c=k%3,r=Math.floor(k/3),x=x0+c*(w+gap)+w/2,y=y0+r*(h+gap)+h/2;
    print(g,u.i,x,y,w,h,(hash(5,k)-.5)*.012,0,W/80,1);
    if(pins&&pin){const s=W*.028;g.drawImage(pin,x-s/2,y-h/2+h*.05-s/2,s,s*pin.height/pin.width)}});
}

/* ================= TEMPLATES ================= */
const TPL={};

/* 1 — Stack (Krispy Clean) */
const GRP=[{a:[.56,.62,.7,.75],w:[.42,.55]},{a:[1.3,1.5,1.78],w:[.66,.88]},{a:[.8,.9,1],w:[.5,.78]}];
function buildLayout(){
  const r=rng(S.seed);layout=[];let prev=0;
  for(let i=0;i<media.length;i++){
    const gi=i===0?0:(r()<.72?(prev===0?1:0):2);prev=gi===2?(prev===0?1:0):gi;
    const G=GRP[gi];layout.push({asp:G.a[Math.floor(r()*G.a.length)],wf:G.w[0]+r()*(G.w[1]-G.w[0])});
  }
}
TPL.stack={fps:24,pv:.3,
  build(){
    const n=media.length,h=S.hold,b=Bld();const add=(k,logo)=>{const from=Math.max(0,k-S.depth);b.push({k,logo},[...Array(k-from)].map((_,q)=>from+q))};
    for(let i=0;i<4;i++)add(0,false);
    for(let k=1;k<=n;k++)for(let j=0;j<h;j++)add(k,false);
    if(S.lpos==='mid'&&n){const half=Math.floor(S.lf/2);for(let j=0;j<S.lf;j++)add(j<half?n:Math.max(1,n-1),true)}
    if(S.boom)for(let k=n-1;k>=1;k--)for(let j=0;j<h;j++)add(k,false);
    if(S.lpos==='end')for(let j=0;j<S.lf;j++)add(S.boom?1:n,true);
    if(!n)add(0,S.lpos!=='none');
    for(let i=0;i<4;i++)add(S.boom?1:n,false);
    return b.T;
  },
  draw(g,W,H,f){
    g.fillStyle=bgOf();g.fillRect(0,0,W,H);
    for(const u of f.uses){
      const L=layout[u.i],m=media[u.i];if(!L||!m)continue;
      let w=W*L.wf*S.scale/100,h=w/L.asp;const mh=H*.56*S.scale/100;if(h>mh){h=mh;w=h*L.asp}
      if(w>W*.94){w=W*.94;h=w/L.asp}
      const x=Math.round((W-w)/2),y=Math.round((H-h)/2);cover(g,m,x,y,Math.round(w),Math.round(h));
      if(S.border){g.strokeStyle='#fff';g.lineWidth=Math.max(2,W/360);g.strokeRect(x,y,w,h)}
    }
    if(f.logo&&S.lpos!=='none'){
      g.save();if(S.diff)g.globalCompositeOperation='difference';const lc=S.diff?'#fff':bgi('#ffffff','#000000');
      const N=logoImg?1:S.lines,tw=logoImg?Math.min(W*S.lw/100,W*.5):W*S.lw/100,tmp=document.createElement('canvas').getContext('2d');
      const ph=logoImg?tw*logoImg.height/logoImg.width*1.1:Math.min(H*.142,logoLine(tmp,0,0,tw,lc)*1.0);
      const y0=H/2-ph*(N-1)/2;for(let i=0;i<N;i++)logoLine(g,W/2,y0+i*ph,tw,lc);
      g.restore();
    }
  }};

/* 2 — Melt: two vellum sheets, half swaps, then 3x4 sheets one by one */
function coverPage(g,W,H){
  g.fillStyle=bgOf('tiles');g.fillRect(0,0,W,H);
  const pt=S.paperFx&&fx('paper');if(pt){g.save();g.globalCompositeOperation='multiply';g.globalAlpha=.22;drawCoverImg(g,pt,0,0,W,H);g.restore()}
  const gr=g.createRadialGradient(W*.5,H*.35,W*.1,W*.5,H*.5,H*.8);gr.addColorStop(0,'rgba(255,255,255,.08)');gr.addColorStop(1,'rgba(0,0,0,.08)');g.fillStyle=gr;g.fillRect(0,0,W,H);
  logoLine(g,W/2,H*.53,W*.62,S.ink);
  const fs=Math.max(8,H*.0095);smallRow(g,S.ct1,H*.035,W*.07,W*.93,fs,S.ink,400);smallRow(g,S.ct2,H*.965,W*.07,W*.93,fs,S.ink,400);
  if(S.badge){g.font=`400 ${fs*.8}px ${UI}`;const by=H*.6,rx=Math.max(W*.06,g.measureText(S.badge).width*.8),ry=H*.0095;g.strokeStyle=S.ink;g.lineWidth=Math.max(1,W/800);g.beginPath();g.ellipse(W/2,by,rx,ry,0,0,7);g.stroke();g.fillStyle=S.ink;g.textAlign='center';g.textBaseline='middle';g.fillText(S.badge,W/2,by)}
}
const meltSt=()=>({w:.3,h:.085,x:.42,rot:-.1,tint:S.stk,draw:(g,w)=>logoLine(g,0,0,w*.55,S.cov)});
const meltKey=()=>['melt',S.cov,S.ink,S.t1,S.t2,S.f1,S.f2,S.ct1,S.ct2,S.badge,!!logoImg].join('~');
TPL.tiles={fps:30,pv:.36,
  build(){
    const b=Bld(),n=media.length;
    if(S.vel)introSeq(b);
    for(let j=0;j<fr(12);j++)b.push({ph:'cover'});
    if(!n)return b.T;
    const h=Math.max(2,Math.ceil(n*.55)),A=[...Array(h)].map((_,i)=>mi(i)),Bs=[...Array(Math.max(2,n-h))].map((_,i)=>mi(h+i));
    halfSeq(b,A,fr(5));
    let prev=A[A.length-1];Bs.forEach((x,k)=>{gridSeq(b,prev,x,Math.max(1,Math.round(S.tt/5)),S.th,k+3);prev=x});
    gridSeq(b,prev,-1,Math.max(1,Math.round(S.tt/5)),fr(12),99);
    for(let j=0;j<fr(10);j++)b.push({ph:'cover'});
    if(S.vel)outroSeq(b);
    return b.T;
  },
  draw(g,W,H,f){
    const pt=i=>gg=>i<0?coverPage(gg,W,H):full(gg,W,H,i);
    if(f.ph==='vel')return vellum2(g,W,H,f,meltKey(),gg=>coverPage(gg,W,H),meltSt());
    if(f.ph==='cover')return coverPage(g,W,H);
    if(f.ph==='half')return drawHalf(g,W,H,f,pt);
    if(f.ph==='grid')drawGrid(g,W,H,f,pt);
  }};

/* 3 — Showreel: rapid cuts with glitch accents */
TPL.cut={fps:24,pv:.3,
  build(){
    const r=rng(S.seed+11),b=Bld(),n=media.length,G=S.gl/100;
    for(let pass=0;pass<S.cr;pass++)for(let i=0;i<n;i++){
      const m=media[i],L=Math.max(2,Math.round(S.cl*(.6+r()*.9)));
      const base=m.kind==='vid'?Math.max(0,(m.dur-L/S.fps)*((pass+.3+r()*.4)/S.cr)):0;
      if(r()<G*.25)for(let j=0;j<2;j++)b.push({ph:'black'});
      const zi=r()<.5,z0=zi?1:1.09,z1=zi?1.09:1;
      let fx2=null;if(r()<G){const ty=['invert','block','tint','split'][Math.floor(r()*4)];const rects=[];const nb=1+Math.floor(r()*2);for(let q=0;q<nb;q++)rects.push(r()<.5?[.15+r()*.6,.15+r()*.45,.05+r()*.09,.18+r()*.3]:[r()*.5,.15+r()*.6,.3+r()*.35,.03+r()*.06]);fx2={ty,rects,a:Math.floor(r()*Math.max(1,L-2)),len:1+Math.floor(r()*3)}}
      for(let j=0;j<L;j++){const o={ph:'cut',i,z:S.zm?z0+(z1-z0)*j/Math.max(1,L-1):1,fx:fx2,j};o.uses=[{i,t:tAt(i,j,base)}];b.T.push(o)}
    }
    if(S.cend)for(let j=0;j<S.cf;j++)b.push({ph:'logo',j});
    if(!b.T.length)b.push({ph:'logo',j:9});
    return b.T;
  },
  draw(g,W,H,f){
    g.fillStyle=bgOf();g.fillRect(0,0,W,H);
    if(f.ph==='black')return;
    if(f.ph==='logo'){const fl=f.j<5&&f.j%2===1;g.save();logoLine(g,W/2,H/2,W*.6,fl?S.acc:bgi('#ffffff','#000000'));if(f.j<4&&S.gl>0){g.globalCompositeOperation='difference';g.fillStyle='#fff';g.fillRect(0,H*(.44+.04*f.j),W,H*.03)}g.restore();return}
    const u=f.uses[0],z=f.z,w=W*z,h=H*z;cover(g,media[u.i],(W-w)/2,(H-h)/2,w,h);
    const x=f.fx;if(!x||f.j<x.a||f.j>=x.a+x.len)return;
    g.save();
    if(x.ty==='invert'){g.globalCompositeOperation='difference';g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalCompositeOperation='color';g.fillStyle='rgba(40,160,170,.55)';g.fillRect(0,0,W,H)}
    if(x.ty==='block'){g.fillStyle=S.acc;g.globalAlpha=.9;x.rects.forEach(q=>g.fillRect(q[0]*W,q[1]*H,q[2]*W,q[3]*H));g.globalAlpha=1;g.globalCompositeOperation='difference';g.fillStyle='#fff';const q=x.rects[0];g.fillRect(q[0]*W+q[2]*W*.5,q[1]*H,q[2]*W*.5,q[3]*H*.5)}
    if(x.ty==='tint'){g.globalCompositeOperation='multiply';g.fillStyle=S.acc;g.globalAlpha=.65;g.fillRect(0,0,W,H)}
    if(x.ty==='split'){x.rects.forEach(q=>{const y=q[1]*H,hh=Math.max(q[3],.08)*H*2,dx=(q[0]-.25)*W*.35;selfImg(g,0,y,W,hh,dx,y,W,hh)});g.globalCompositeOperation='screen';g.fillStyle=S.acc;g.globalAlpha=.25;x.rects.forEach(q=>g.fillRect(0,q[1]*H,W,q[3]*H*2))}
    g.restore();
  }};

MAT.cut=1;MAT.pieces=1;MAT.pile=f=>f.ph==='bands';MAT.scrap=f=>f.ph==='vel'||f.ph==='half'||f.ph==='grid';
/* 4 — Cascade (Kamakura): 3-band cascade → prints piling on a blue paper sweep → pinned 3x3 board */
TPL.pile={fps:30,pv:.5,
  build(){
    const b=Bld(),n=media.length;if(!n){b.push({ph:'board',k:-1});return b.T}
    const per=fr(5),steps=Math.max(9,Math.min(21,n*3));let st=[mi(0),mi(0),mi(0)];
    for(let j=0;j<per;j++)b.push({ph:'bands',st:[...st]},st);
    for(let s=0;s<steps;s++){st[s%3]=mi(Math.floor(s/3)+1);for(let j=0;j<per;j++)b.push({ph:'bands',st:[...st]},st)}
    const P=Math.max(8,Math.min(22,n*2));
    for(let k=0;k<P;k++)for(let j=0;j<S.ph;j++){const ids=[];for(let q=Math.max(0,k-4);q<=k;q++)ids.push(mi(q+3));b.push({ph:'pile',k,from:Math.max(0,k-4)},ids)}
    boardSeq(b,0,fr(5),fr(45));
    return b.T;
  },
  draw(g,W,H,f){
    if(f.ph==='bands'){for(let r=0;r<3;r++){const y=Math.round(H*r/3),h=Math.round(H*(r+1)/3)-y;g.save();g.beginPath();g.rect(0,y,W,h);g.clip();full(g,W,H,f.st[r]);g.restore()}seams(g,W,H,1,3);return}
    if(f.ph==='board')return drawBoard(g,W,H,f,'wall',null,.25,.5,true);
    bgFill(g,W,H,true);
    const pw=Math.min(W*.58,H*.33),phh=pw*1.3,cy0=H*.5;
    f.uses.forEach((u,q)=>{const k=f.from+q,rot=(hash(13,k)-.5)*.12,ox=(hash(14,k)-.5)*W*.03,oy=(hash(15,k)-.5)*H*.012;
      print(g,u.i,W/2+ox,cy0+oy,pw,phh,rot,0,W/40,1)});
  }};

/* 5 — Envelope (Holiday Sale): a photographed vellum envelope; the front pocket is laid back over the cards */
function textCard(g,w,h){
  paperFill(g,-w/2,-h/2,w,h,S.ecard);
  const fs=w*.042,c=S.eink,blocks=s=>String(s||'').split('·').map(x=>x.split('/').map(y=>y.trim()).filter(Boolean));
  const T=blocks(S.e1),B=blocks(S.e2);g.font=`700 ${fs}px "Inter",${UI}`;g.fillStyle=c;g.textAlign='center';g.direction='ltr';
  const col=(arr,x,y,base)=>{if(!arr)return;g.textBaseline=base;arr.forEach((s,i)=>g.fillText(s.toUpperCase(),x,base==='top'?y+i*fs*1.15:y-(arr.length-1-i)*fs*1.15))};
  col(T[0],-w*.22,-h*.43,'top');col(T[1],w*.22,-h*.43,'top');col(B[0],-w*.22,h*.43,'bottom');col(B[1],w*.22,h*.43,'bottom');
  g.save();g.translate(0,-h*.02);g.rotate(-.07);logoLine(g,0,0,w*.74,c);g.restore();
}
const ENV={x0:.025,x1:.967,y0:.116,hinge:.385,y1:.804};
/* the envelope photo was shot on black: cut it out so a picked colour shows around and through the vellum */
let envCut=null;function envArt(E){if(!E||!ub())return E;if(envCut&&envCut.of===E)return envCut;try{const c=document.createElement('canvas');c.width=E.width;c.height=E.height;const g=c.getContext('2d');g.drawImage(E,0,0);const id=g.getImageData(0,0,c.width,c.height),d=id.data;
  for(let i=0;i<d.length;i+=4){const l=d[i]*.299+d[i+1]*.587+d[i+2]*.114,a=Math.max(0,Math.min(1,(l-12)/70));if(a<1&&a>0){const k=Math.min(1/a,190/Math.max(1,l));d[i]*=k;d[i+1]*=k;d[i+2]*=k}d[i+3]=255*a*.93}
  g.putImageData(id,0,0);c.of=E;return envCut=c}catch(e){return E}}
TPL.envelope={fps:30,pv:.3,
  build(){
    const b=Bld(),n=Math.max(1,media.length),cycles=Math.max(1,Math.min(n,S.ec));
    for(let c=0;c<cycles;c++){const i=mi(c);
      for(let j=0;j<fr(9);j++)b.push({ph:'env',u:0,h:0},[i]);
      let k=fr(20);for(let j=0;j<k;j++)b.push({ph:'env',u:eOut((j+1)/k),h:0},[i]);
      for(let j=0;j<S.eh;j++)b.push({ph:'env',u:1,h:j/S.eh},[i]);
      k=fr(28);for(let j=0;j<k;j++)b.push({ph:'env',u:1-ease((j+1)/k),h:1},[i]);
      for(let j=0;j<fr(10);j++)b.push({ph:'env',u:0,h:1},[i]);
    }
    return b.T;
  },
  draw(g,W,H,f){
    bgFill(g,W,H,hasBg());
    const s=Math.min(W,H*.5625),E=envArt(fx('envelope')),iw=s*.7,ih=E?iw*E.height/E.width:iw*1.768,ix=W/2-iw/2,iy=H*.6-ih*(ENV.hinge+ENV.y1)/2;
    const Ex=ix+ENV.x0*iw,Ew=(ENV.x1-ENV.x0)*iw,Hy=iy+ENV.hinge*ih,By=iy+ENV.y1*ih,Eh=(ENV.y1-ENV.y0)*ih;
    if(E)g.drawImage(E,ix,iy,iw,ih);else{g.fillStyle='#bdbdbb';g.fillRect(Ex,Hy-Eh*.4,Ew,By-Hy+Eh*.4)}
    const u=f.u,h=f.h,pw=Ew*.55,phh=pw/.56,tw=Ew*.62,thh=tw/.6;
    const pcx=Ex+Ew*(.32-.06*u),pcy=By-Ew*.03-phh/2-Eh*(.35*u+.02*h*u),pr=-.03-.11*u-.035*h*u;
    print(g,f.uses[0]?f.uses[0].i:-1,pcx,pcy,pw,phh,pr,.035,W/45,1);
    g.save();g.translate(Ex+Ew*(.6+.03*u),By-Ew*.02-thh/2-Eh*.04*u);g.rotate(.01+.06*u+.02*h*u);g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=W/45;g.shadowOffsetY=W/150;g.fillStyle=S.ecard;g.fillRect(-tw/2,-thh/2,tw,thh);g.shadowColor='transparent';textCard(g,tw,thh);g.restore();
    if(E){g.save();g.beginPath();g.rect(ix,Hy,iw,ih-(Hy-iy));g.clip();g.globalAlpha=.8;g.drawImage(E,ix,iy,iw,ih);g.restore()}
    else{g.fillStyle='rgba(235,235,233,.8)';g.fillRect(Ex,Hy,Ew,By-Hy)}
  }};

/* 6 — Scrapbook */
const scrapWords=()=>String(S.words||'').split('·').map(s=>s.trim()).filter(Boolean);
const scrapSt=word=>({w:.26,h:.058,x:.44,rot:-.15,draw:(g,w,h)=>{g.fillStyle='#161412';g.font=`500 ${h*.42}px "Cormorant Garamond",serif`;g.textAlign='center';g.textBaseline='middle';g.direction='ltr';g.fillText(String(word||'').toUpperCase(),0,h*.04)}});
function paperBg(g,W,H){if(hasBg()){bgFill(g,W,H,true);return}if(!S.paperFx||!drawCoverImg(g,fx('paper'),0,0,W,H)){g.fillStyle=S.paper;g.fillRect(0,0,W,H);return}g.save();g.globalCompositeOperation='soft-light';g.globalAlpha=.85;g.fillStyle=S.paper;g.fillRect(0,0,W,H);g.restore()}
function wordPage(g,W,H){paperBg(g,W,H);g.save();g.translate(W*.47,H*.5);g.rotate(-Math.PI/2);g.fillStyle=bgi('#161412','#e9dfcb');g.font=`400 ${W*.055}px "Cormorant Garamond",serif`;g.textAlign='center';g.textBaseline='middle';g.direction='ltr';g.fillText(String(scrapWords()[0]||'SCRAPBOOK').toUpperCase(),0,0);g.restore()}
const scrapPt=(W,H)=>i=>gg=>i===-2?wordPage(gg,W,H):full(gg,W,H,i);
function tape(g,x,y,w,rot){const t=fx('tape');g.save();g.translate(x,y);g.rotate(rot);if(t){g.globalAlpha=.92;g.drawImage(t,-w/2,-w*t.height/t.width/2,w,w*t.height/t.width)}else{g.fillStyle='rgba(236,226,200,.78)';g.fillRect(-w/2,-w*.1,w,w*.2)}g.restore()}
TPL.scrap={fps:30,pv:.33,
  build(){
    const b=Bld(),n=media.length;if(!n){b.push({ph:'paper'});return b.T}
    const w=scrapWords(),w0=w[0]||'Scrapbook';let k=1;const nx=()=>mi(k++);
    introSeq(b,{word:w0},[0]);
    halfSeq(b,[0,nx(),nx(),nx(),-2,nx(),nx(),nx(),nx()],fr(5));
    const col=[];for(let c=0;c<7;c++)col.push(nx());for(let c=0;c<7;c++)for(let j=0;j<fr(6);j++)b.push({ph:'collage',c,ids:col},col.slice(0,c+1));
    const desk=[];for(let c=0;c<5;c++)desk.push(nx());for(let c=0;c<5;c++)for(let j=0;j<fr(10);j++)b.push({ph:'desk',c,ids:desk},desk.slice(Math.max(0,c-2),c+1));
    let a=nx(),c2=nx();for(let j=0;j<fr(6);j++)b.push({ph:'grid',a,b:a,n:0,seed:4},[a]);gridSeq(b,a,c2,fr(2),fr(12),5);
    boardSeq(b,k,fr(5),fr(16));k+=9;
    halfSeq(b,[nx(),nx(),-2,nx(),nx()],fr(5));
    let A=[nx(),nx()];for(let s=0;s<3;s++){const B=[nx(),nx()];for(let j=0;j<fr(12);j++)b.push({ph:'book',A,B,p:0},A);for(let j=0;j<fr(8);j++)b.push({ph:'book',A,B,p:(j+1)/fr(8)},[...A,...B]);A=B}
    const fa=nx(),fb=nx(),FF=fr(36);for(let j=0;j<FF;j++)b.push({ph:'frame',p:j/FF},[fa,fb]);
    outroSeq(b,{word:w0},[0]);
    [...w.slice(1),w0].forEach(word=>{for(let j=0;j<fr(11);j++)b.push({ph:'vel',stk:0,up:0,lo:0,word},[0])});
    return b.T;
  },
  draw(g,W,H,f){
    const pt=scrapPt(W,H);
    if(f.ph==='vel'){const i=f.uses[0]?f.uses[0].i:-1;return vellum2(g,W,H,f,'scrap~'+i+'~'+(media[i]&&media[i].name)+'~'+(media[i]&&media[i].mb),gg=>full(gg,W,H,i),scrapSt(f.word))}
    if(f.ph==='paper')return paperBg(g,W,H);
    if(f.ph==='half')return drawHalf(g,W,H,f,pt);
    if(f.ph==='grid')return drawGrid(g,W,H,f,pt);
    if(f.ph==='board')return drawBoard(g,W,H,f,'paper',S.paper,.2,.42,false);
    if(f.ph==='collage'){
      paperBg(g,W,H);
      f.ids.forEach((i,c)=>{if(c>f.c)return;const asp=aspOf(i),w=Math.min(W*(.5+hash(21,c)*.22),H*.36*asp),h=w/asp,x=W*(.38+hash(22,c)*.24),y=H*(.36+hash(23,c)*.26),rot=(hash(24,c)-.5)*.07;
        print(g,i,x,y,w,h,rot,.035,W/45,1);if(hash(25,c)<.7)tape(g,x+(hash(26,c)-.5)*w*.4,y-h/2,w*.38,(hash(27,c)-.5)*.35);
        if(c%3===1){g.save();g.fillStyle=bgi('rgba(22,20,18,.72)','#e9dfcb');g.font=`italic 400 ${W*.022}px "Cormorant Garamond",serif`;g.textAlign='left';g.direction='ltr';g.fillText('archive no. '+(c+1)+' — studio notes',x-w/2,y+h/2+W*.035);g.restore()}});
      return;
    }
    if(f.ph==='desk'){
      paperBg(g,W,H);
      f.uses.forEach((u,q)=>{const c=f.c-(f.uses.length-1-q),asp=Math.min(.85,aspOf(u.i)),w=W*.4,h=w/asp;print(g,u.i,W*(.5+(hash(31,c)-.5)*.16),H*(.4+(hash(32,c)-.5)*.06),w,h,(hash(33,c)-.5)*.05,.05,W/50,1)});
      return;
    }
    if(f.ph==='book'){
      paperBg(g,W,H);
      const bw=Math.min(W*.46,H*.26),ph=bw*.62,x0=W/2-bw/2,by=H*.42,m=bw*.05;
      const page=(i,y,h,shade)=>{g.save();g.shadowColor='rgba(0,0,0,.22)';g.shadowBlur=W/70;g.fillStyle='#f6f4ef';g.fillRect(x0,y,bw,h);g.shadowColor='transparent';
        const yy=h>0?y:y+h,hh=Math.abs(h);paperFill(g,x0,yy,bw,hh,'#f7f4ee');
        if(hh>m*2.2)cover(g,media[i],x0+m,yy+m,bw-2*m,hh-2*m);if(shade){g.fillStyle=`rgba(0,0,0,${shade})`;g.fillRect(x0,yy,bw,hh)}g.restore()};
      const p=f.p;
      page(p>0?f.B[0]:f.A[0],by-ph,ph,0);page(f.A[1],by,ph,0);
      if(p>0&&p<.5){const h=ph*Math.cos(p*Math.PI);page(f.A[0],by-h,h,.3*p)}
      if(p>=.5){const h=ph*-Math.cos(p*Math.PI);page(f.B[1],by,h,.3*(1-p))}
      const sp=fx('spiral');if(sp){const sw=bw*1.02,sh=sw*sp.height/sp.width;g.drawImage(sp,W/2-sw/2,by-sh/2,sw,sh)}
      return;
    }
    if(f.ph==='frame'){
      const im=fx('ledge'),bx=im&&!hasBg()?coverBox(im.width,im.height,0,0,W,H):{x:0,y:0,w:W,h:H};
      if(hasBg()){bgFill(g,W,H,true);const sy=H*.739;g.save();const sg=g.createLinearGradient(0,sy,0,sy+H*.05);sg.addColorStop(0,'rgba(0,0,0,.28)');sg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sg;g.fillRect(0,sy,W,H*.05);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,sy-H*.002,W,H*.002);g.restore()}
      else if(!drawCoverImg(g,im,0,0,W,H)){g.fillStyle='#ecebe8';g.fillRect(0,0,W,H);g.fillStyle='#111';g.fillRect(0,H*.739,W,H*.04)}
      const sy=bx.y+bx.h*.739,pw=bx.w*.46,ph=Math.min(bx.h*.33,pw*1.25),px=bx.x+bx.w*.5,pyc=sy-ph/2-bx.h*.004,a=f.uses[0],b2=f.uses[1];
      print(g,a?a.i:-1,px,pyc,pw,ph,0,.045,W/40,1);
      if(b2){const bd=pw*.045,iw=pw-2*bd,ihh=ph-2*bd,rise=ihh*.45*ease(f.p);g.save();g.beginPath();g.rect(px-iw/2,pyc+ihh/2-rise,iw,rise);g.clip();cover(g,media[b2.i],px-iw/2,pyc+ihh/2-rise,iw,ihh);g.restore()}
      return;
    }
  }};

/* 7 — Editorial (Into Pieces) */
TPL.pieces={fps:30,pv:.3,
  build(){
    const r=rng(S.seed+77),b=Bld(),n=media.length;if(!n){b.push({ph:'pc',card:false,band:false});return b.T}
    const shots=Math.max(n*2,20);
    for(let s=0;s<shots;s++){const i=mi(s),card=r()<.3,band=r()<.12,rot=(r()-.5)*.12;
      for(let j=0;j<S.sl;j++)b.push({ph:'pc',card,band,rot},[i])}
    return b.T;
  },
  draw(g,W,H,f){
    g.fillStyle=bgOf();g.fillRect(0,0,W,H);
    const u=f.uses[0];
    if(u){if(f.card){const asp=aspOf(u.i),w=Math.min(W*.62,H*.4*asp),h=w/asp;print(g,u.i,W/2,H*.5,w,h,f.rot,0,W/25,1)}else cover(g,media[u.i],0,0,W,H)}
    const y=H*.49,fs=Math.max(7,H*.0095);
    if(f.band){g.fillStyle=S.band;g.fillRect(0,y-H*.017,W,H*.034)}
    g.save();g.shadowColor='rgba(0,0,0,.3)';g.shadowBlur=W/300;g.direction='ltr';g.textBaseline='middle';g.fillStyle='#fff';
    g.font=`700 ${fs}px "Inter",${UI}`;g.textAlign='left';g.fillText(String(S.cap1||'').toUpperCase(),W*.07,y);
    g.font=`400 ${fs}px "Inter",${UI}`;g.fillText(S.cap2||'',W*.54,y);g.restore();
  }};
const ORDER=['stack','tiles','cut','pile','envelope','scrap','pieces'];

/* ================= finishing: paper texture + soft film ================= */
let grainT=null,speckD=null,speckL=null,softC=null;
function noiseTile(n,fn){const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),d=g.createImageData(n,n),a=d.data;const r=rng(n*7+fn.length);for(let i=0;i<a.length;i+=4)fn(a,i,r);g.putImageData(d,0,0);return c}
function grain(){if(!grainT)grainT=[0,1,2].map(k=>noiseTile(256,(a,i,r)=>{const v=128+((r()+r()+r()+r()-2)*90)|0;a[i]=a[i+1]=a[i+2]=v;a[i+3]=255}));return grainT}
function specks(){if(!speckD){speckD=noiseTile(384,(a,i,r)=>{const x=r();if(x<.004){const v=60+r()*60|0;a[i]=v;a[i+1]=v-8;a[i+2]=v-16;a[i+3]=150+r()*100|0}else a[i+3]=0});
  speckL=noiseTile(384,(a,i,r)=>{const x=r();if(x<.003){a[i]=a[i+1]=a[i+2]=250;a[i+3]=120+r()*120|0}else a[i+3]=0})}return[speckD,speckL]}
function pat(g,c,W,ox,oy){const p=g.createPattern(c,'repeat');try{p.setTransform(new DOMMatrix().translate(ox,oy).scale(Math.max(.35,W/1080)))}catch(e){}return p}
let greyP=null;function greyPaper(){if(greyP)return greyP;const im=fx('paper');if(!im)return null;const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='screen';g.fillStyle='rgba(40,40,40,1)';g.fillRect(0,0,c.width,c.height);return greyP=c}
function finish(g,W,H,fi){
  const CLN=TPL[RT]&&(TPL[RT].clean&&S.fxClean===false||(TPL[RT].lock||TPL[RT].pure)&&!S.lkTex);
  if(S.mbOn&&S.mbLen>0)frameMB(g,W,H);
  if(S.film&&S.filmAmt>0&&!CLN){const k=S.filmAmt/100;
    if(!softC)softC=document.createElement('canvas');const sw=Math.max(8,Math.round(W/7)),sh=Math.max(8,Math.round(H/7));if(softC.width!==sw||softC.height!==sh){softC.width=sw;softC.height=sh}
    const sg=softC.getContext('2d');sg.imageSmoothingQuality='high';sg.drawImage(g.canvas,0,0,sw,sh);
    g.save();g.imageSmoothingQuality='high';g.globalAlpha=.14*k;g.drawImage(softC,0,0,W,H);g.globalCompositeOperation='screen';g.globalAlpha=.12*k;g.drawImage(softC,0,0,W,H);g.restore();
    const t=grain()[fi%3],r=rng(fi*13+5);g.save();g.globalCompositeOperation='overlay';g.globalAlpha=S.paperFx?.32*k:0;g.fillStyle=pat(g,t,W,-r()*256,-r()*256);g.fillRect(0,0,W,H);g.restore();
  }
  if(S.paperFx&&S.paperAmt>0&&!CLN){const k=S.paperAmt/100,cool=TPL[RT]&&TPL[RT].cool,pp=cool?greyPaper():fx('paper');
    g.save();
    if(pp){g.globalCompositeOperation='multiply';g.globalAlpha=.5*k;drawCoverImg(g,pp,0,0,W,H)}
    const [d,l]=specks(),r=rng(Math.floor(fi/3)*7+1);g.globalCompositeOperation='multiply';g.globalAlpha=Math.min(1,1.1*k);g.fillStyle=pat(g,d,W,-r()*384,-r()*384);g.fillRect(0,0,W,H);
    g.globalCompositeOperation='screen';g.globalAlpha=.8*k;g.fillStyle=pat(g,l,W,-r()*384,-r()*384);g.fillRect(0,0,W,H);
    if(!cool){g.globalAlpha=.08*k;g.fillStyle='#f1e4c8';g.fillRect(0,0,W,H)}g.restore();
  }
}

/* ================= engine ================= */
function buildTL(){TL=capBuild(TPL[S.tpl]);if(!TL.length)TL=[{ph:'none',uses:[]}];TLraw=TL.length;if(typeof retime==='function')TL=retime(TL);stgUses();$('scrub').max=Math.max(0,TL.length-1);if(frame>=TL.length)frame=0}
function render(g,W,H,fi,tl,id,noFinish){
  curT=fi/S.fps;
  g.save();g.globalCompositeOperation='source-over';g.globalAlpha=1;
  RT=id||S.tpl;const f=(tl||TL)[fi];if(!f||f.ph==='none'){g.fillStyle=bgOf();g.fillRect(0,0,W,H)}else{const wo=TXOFF;TXOFF=!S.tplWords&&!(typeof custDef==='function'&&custDef(RT));try{/* no hairline of an older frame can show between pieces */g.fillStyle=bgOf();g.fillRect(0,0,W,H);stageTpl(g,W,H,f,fi,tl,RT===S.tpl&&!tl)}catch(e){console.error(e)}finally{TXOFF=wo}}
  g.restore();
  if(!noFinish){g.save();try{finish(g,W,H,fi)}catch(e){console.error(e)}g.restore();if(typeof drawSub==='function'){g.save();try{drawSub(g,W,H,fi,(tl||TL).length)}catch(e){}g.restore()}}
}
function size(){return SIZES.find(s=>s.k===S.size)||SIZES[0]}
function outSize(){const z=size(),k=(+S.res||1080)/1080,ev=v=>Math.round(v*k/2)*2;return {w:ev(z.w),h:ev(z.h)}}
function sizeCanvas(){const z=size();cv.width=z.w/2;cv.height=z.h/2}
function draw(){render(cx,cv.width,cv.height,frame);$('scrub').value=frame;$('tc').textContent=(frame/S.fps).toFixed(2)+' / '+(TL.length/S.fps).toFixed(2);onDraw()}
let last=0,acc=0;
function tick(t){
  if(playing&&!busy){acc+=t-last;const step=1000/S.fps;if(acc>step*4)acc=step;let moved=false,wrapped=false;while(acc>=step){acc-=step;const nf=(frame+1)%TL.length;if(nf<frame)wrapped=true;frame=nf;moved=true}
    if(wrapped)restartAudio();if(moved||media.some(m=>m.kind==='vid'))draw()}
  last=t;requestAnimationFrame(tick);
}
const vids=()=>media.filter(m=>m.kind==='vid');
function seek(v,t){return new Promise(r=>{if(Math.abs(v.currentTime-t)<.002&&v.readyState>=2)return r();let done=false;const fin=()=>{if(done)return;done=true;v.removeEventListener('seeked',fin);r()};v.addEventListener('seeked',fin);v.currentTime=t;setTimeout(fin,2000)})}
async function seekFor(fi){const f=TL[fi];if(!f||!f.uses)return;for(const u of f.uses){const m=media[u.i];if(m&&m.kind==='vid')await seek(m.el,u.t)}}
const pauseVids=()=>vids().forEach(m=>m.el.pause());
const playVids=()=>vids().forEach(m=>{const p=m.el.play();p&&p.catch(()=>{})});

/* ================= sound ================= */
let AC=null,aud=null,audFile=null,audName='',aSrc=null,aGain=null,xSrc=null,xGain=null;
function ensureAC(){if(!AC){const ua=navigator.userActivation;if(ua&&!ua.hasBeenActive&&!(window.MRSNative&&window.MRSNative.emit))return null; /* sound waits for the first tap: browsers block it before that */const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C()}if(AC.state==='suspended')AC.resume().catch(()=>{});return AC}
/* ---- motion sound effects: synthesised, synced to the cuts ---- */
const SUG={stack:{lib:'stack',sfx:'tap'},tiles:{lib:'tiles',sfx:'paper'},cut:{lib:'cut',sfx:'whoosh'},pile:{lib:'pile',sfx:'paper'},envelope:{lib:'envelope',sfx:'paper'},scrap:{lib:'scrap',sfx:'paper'},pieces:{lib:'tiles',sfx:'shutter'},collage:{lib:'collage',sfx:'slap'},slik:{lib:'slik',sfx:'tick'},mood:{lib:'mood',sfx:'tap'}};
const SFXK=['tap','paper','whoosh','glitch','tick','shutter','thump','slap','chime'];
const SDUR={slap:.2,tap:.09,paper:.24,whoosh:.42,glitch:.12,tick:.035,shutter:.1,thump:.3},SGAP={slap:.15,tap:.1,paper:.2,whoosh:.32,glitch:.08,tick:.1,shutter:.16,thump:.3};
function sfxEvents(){
  const ev=[];if(!TL.length)return ev;
  if(TPL[S.tpl]&&TPL[S.tpl].exact){const mk=S.sfxKind!=='auto'?S.sfxKind:null;TL.forEach((f,i)=>{if(f&&f.sx)ev.push({t:i/S.fps,k:mk||f.sx})});return ev}
  const man=S.sfxKind!=='auto',k0=man?S.sfxKind:(SUG[S.tpl]||SUG.stack).sfx;let prev='',pph='',plg=false,lastT=-9;
  for(let i=0;i<TL.length;i++){const f=TL[i];if(!f)continue;const ph=f.ph||'',sig=ph+'|'+(f.uses||[]).map(u=>u.i).join(',')+'|'+(f.k??'')+'|'+(f.u??'')+'|'+(f.logo?1:0);
    if(sig!==prev){let k=k0;
      if(!man){if(ph==='black')k='glitch';else if(f.logo||ph==='logo'||ph==='end')k=plg?null:'thump';else if(ph==='board')k='tap';else if(ph==='bands')k='whoosh'}
      const t=i/S.fps;if(k&&(t-lastT>=SGAP[k]||ev.length===0||k==='thump')){ev.push({t,k});lastT=t}}
    prev=sig;pph=ph;plg=!!(f.logo||ph==='logo'||ph==='end')}
  return ev}
function bq(sr){let b0,b1,b2,a1,a2,x1=0,x2=0,y1=0,y2=0;const o={set(type,f,q){f=Math.min(f,sr*.45);const w=2*Math.PI*f/sr,c=Math.cos(w),sn=Math.sin(w),a=sn/(2*q),a0=1+a;
    if(type==='bp'){b0=a;b1=0;b2=-a}else if(type==='lp'){b0=(1-c)/2;b1=1-c;b2=(1-c)/2}else{b0=(1+c)/2;b1=-(1+c);b2=(1+c)/2}
    b0/=a0;b1/=a0;b2/=a0;a1=-2*c/a0;a2=(1-a)/a0;return o},run(x){const y=b0*x+b1*x1+b2*x2-a1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;return y}};return o}
/* soft palette: rounded attacks, low-passed, quiet — every hit lands on its frame (whoosh/chime swell is pre-rolled to peak on it) */
function synth(k,sr,r){
  const n=Math.floor(sr*SDUR[k]),o=new Float32Array(n),N=()=>r()*2-1,v=.94+r()*.12,S2=(f,t)=>Math.sin(2*Math.PI*f*t),att=(t,a)=>t<a?Math.sin(Math.PI/2*t/a):1;
  if(k==='tap'){const f=bq(sr).set('bp',1100*v,.9);for(let i=0;i<n;i++){const t=i/sr;o[i]=(S2(430*v-90*t*8,t)*Math.exp(-t/.028)*.55+f.run(N())*Math.exp(-t/.006)*.18)*att(t,.002)}}
  if(k==='paper'){const f=bq(sr).set('bp',1900*v,.6),l=bq(sr).set('lp',3200,.7);let g=0,gt=0;for(let i=0;i<n;i++){const t=i/sr;if(i%Math.floor(sr*.012)===0)gt=.35+r()*.65;g+=(gt-g)*.004;o[i]=l.run(f.run(N()))*g*Math.sin(Math.PI*Math.min(1,t/SDUR.paper))*.55}}
  if(k==='whoosh'){const f=bq(sr),l=bq(sr).set('lp',2400,.7);for(let i=0;i<n;i++){const t=i/sr,p=t/SDUR.whoosh;if(i%32===0)f.set('bp',(260+1300*Math.pow(Math.sin(Math.PI*Math.min(1,p)),1.4))*v,.9);o[i]=l.run(f.run(N()))*Math.pow(Math.sin(Math.PI*p),2.2)*.7}}
  if(k==='glitch'){for(let i=0;i<n;i++){const t=i/sr,t2=t-.045;o[i]=(S2(880*v,t)*Math.exp(-t/.03)+(t2>0?S2(1320*v,t2)*Math.exp(-t2/.035)*.8:0))*att(t,.003)*.22}}
  if(k==='tick'){for(let i=0;i<n;i++){const t=i/sr;o[i]=(S2(1250*v,t)*Math.exp(-t/.009)*.32+S2(2500*v,t)*Math.exp(-t/.004)*.06)*att(t,.0015)}}
  if(k==='shutter'){for(let i=0;i<n;i++){const t=i/sr,t2=t-.05;o[i]=(S2(520*v,t)*Math.exp(-t/.018)*.4+(t2>0?S2(470*v,t2)*Math.exp(-t2/.02)*.26:0))*att(t,.002)}}
  if(k==='slap'){const l=bq(sr).set('lp',900,.7);for(let i=0;i<n;i++){const t=i/sr;o[i]=(l.run(N())*Math.exp(-t/.05)*.5+S2(150*v,t)*Math.exp(-t/.06)*.35)*att(t,.004)}}
  if(k==='thump'){const l=bq(sr).set('lp',260,.7);let ph=0;for(let i=0;i<n;i++){const t=i/sr;ph+=(52+26*Math.exp(-t/.06))*v/sr;o[i]=(Math.sin(2*Math.PI*ph)*Math.exp(-t/.16)*.6+l.run(N())*Math.exp(-t/.05)*.12)*att(t,.006)}}
  if(k==='chime'){const fs=[1046.5,1568,2093,2637];for(let i=0;i<n;i++){const t=i/sr;let x=0;fs.forEach((f,j)=>x+=S2(f*v,t)*Math.exp(-t/(.9-j*.18))*[.32,.18,.1,.05][j]);o[i]=x*att(t,.012)}}
  return o}
const SPRE={whoosh:.28};
let sfxC={key:'',buf:null};
function sfxBuffer(ctx,sr){
  const ev=sfxEvents(),dur=TL.length/S.fps,key=[S.tpl,S.sfxKind,S.fps,TL.length,sr,ev.map(e=>e.k[0]+e.t.toFixed(3)).join('')].join('|');
  if(sfxC.key===key&&sfxC.buf&&sfxC.ctx===ctx)return sfxC.buf;
  const len=Math.max(1,Math.ceil(dur*sr)),L=new Float32Array(len),Rr=new Float32Array(len),r=rng(91+TL.length);
  for(const e of ev){const o=synth(e.k,sr,r),st=Math.floor((e.t-(SPRE[e.k]||0))*sr),pan=(r()-.5)*.3,g=.9+r()*.15;
    for(let i=0;i<o.length&&st+i<len;i++){if(st+i<0)continue;const x=o[i]*g;L[st+i]+=x*(1-pan);Rr[st+i]+=x*(1+pan)}}
  const lp=[0,0],a=Math.exp(-2*Math.PI*6500/sr);let pk=0;
  for(let i=0;i<len;i++){lp[0]=L[i]+(lp[0]-L[i])*a;lp[1]=Rr[i]+(lp[1]-Rr[i])*a;L[i]=lp[0];Rr[i]=lp[1];pk=Math.max(pk,Math.abs(L[i]),Math.abs(Rr[i]))}
  const nm=pk>.45?.45/pk:1;for(let i=0;i<len;i++){L[i]=Math.tanh(L[i]*nm*1.1)/1.1;Rr[i]=Math.tanh(Rr[i]*nm*1.1)/1.1}
  const b=ctx.createBuffer(2,len,sr);b.copyToChannel?(b.copyToChannel(L,0),b.copyToChannel(Rr,1)):(b.getChannelData(0).set(L),b.getChannelData(1).set(Rr));
  sfxC={key,buf:b,ctx};return b}
const isLg=id=>/^(lg|lm|ls)[A-Z]/.test(id||'');
const sfxOn=()=>!isLg(S.tpl)&&!!S.sfx&&S.sfxVol>0&&sfxEvents().length>0;
const hasAudio=()=>!isLg(S.tpl)&&(!!aud||sfxOn());
function stopAudio(){for(const s of [aSrc,xSrc])if(s){try{s.stop()}catch(e){}try{s.disconnect()}catch(e){}}aSrc=null;xSrc=null}
function startAudio(){stopAudio();if(!hasAudio()||!playing||busy||S.muted)return;const ac=ensureAC();if(!ac)return;const t0=frame/S.fps,when=ac.currentTime+.02;
  if(aud){const off=aOff()+t0;if(off<aud.duration){aSrc=ac.createBufferSource();aSrc.buffer=aud;aGain=ac.createGain();aGain.gain.value=S.aVol/100;aSrc.connect(aGain).connect(ac.destination);aSrc.start(when,off)}}
  if(sfxOn()){const b=sfxBuffer(ac,ac.sampleRate);if(t0<b.duration){xSrc=ac.createBufferSource();xSrc.buffer=b;xGain=ac.createGain();xGain.gain.value=S.sfxVol/100;xSrc.connect(xGain).connect(ac.destination);xSrc.start(when,t0)}}}
function restartAudio(){if(hasAudio()&&playing)startAudio()}
function decodeAudio(buf){const ac=new OfflineAudioContext(2,1,44100);return new Promise((res,rej)=>{try{const p=ac.decodeAudioData(buf,res,rej);if(p&&p.then)p.then(res,rej)}catch(e){rej(e)}})}
async function mixAudio(dur,sr){
  const len=Math.ceil(dur*sr),oc=new OfflineAudioContext(2,len,sr);
  if(aud){const src=oc.createBufferSource(),gn=oc.createGain();src.buffer=aud;src.connect(gn).connect(oc.destination);const v=S.aVol/100;
    gn.gain.setValueAtTime(0,0);gn.gain.linearRampToValueAtTime(v,.03);
    if(S.aFade&&dur>1.2){gn.gain.setValueAtTime(v,dur-.9);gn.gain.linearRampToValueAtTime(0,dur)}
    src.start(0,Math.min(aOff(),Math.max(0,aud.duration-.05)))}
  if(sfxOn()){const src=oc.createBufferSource(),gn=oc.createGain();src.buffer=sfxBuffer(oc,sr);gn.gain.value=S.sfxVol/100;src.connect(gn).connect(oc.destination);src.start(0)}
  return oc.startRendering();
}
