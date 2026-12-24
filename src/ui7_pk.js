/* ======================================================================
   lkPack · lkDigi — two locked-logo reels rebuilt from Haitham's reference
   videos (Dec 2026). Cut tables, positions, type sizes and movements were
   measured frame by frame at 720 × 1280, 30 fps.
   lkPack: a packaging identity — die lines, spec cards, duotone photos; the
     logo stays in one place and turns light or dark with what is behind it.
   lkDigi: a digital identity — phone, app icon, prompt bar, code, globe.
   The scene photos (fx/lk_n_*.jpg, fx/lk_r_cloth.jpg) are our own renders and
   every one of them can be replaced; the rest is drawn in code.
   ====================================================================== */
Object.assign(DEF,{pkItem:'Motion reels / made in minutes',pkItemAr:'قوالب حركة / جاهزة في دقائق',pkQty:'30 fps',pkHead:'One shape. / Turn it over.',pkHeadAr:'شكل واحد / اقلبه',
  pkNote:'Mark 100 x 46 / Stem 36, opening 28 / Gap 4.5',pkTurn:'The mark / turned over / still reads.',pkClear:'Keep half a mark of clear / space on every side.',pkSize:'Reel 1080 x 1920 px / Post 1080 x 1350 px',
  pkList1:'Open the studio. / Pick a template. / Add your photos. / Turn it over. / Type your words. / اكتب نصك هنا / Press play. / Save the reel.',
  pkList2:'Half for the photo. / Half for the motion. / نُصّ للصورة / نُصّ للحركة / Photos, clips. / Keep it short and clear. / Phone and desktop: / full HD export. / 30 fps',
  pkSides:'Half / photo / Half / motion',pkFold:'Dashed lines fold. / Solid lines cut.',pkBeside:'move',pkCube:'Motion حركة',pkFlat:'Frame, flat / 1080 x 1920 px',
  pkSpec:'Reel 1080 x 1920 px / Post 1080 x 1350 px / Story 9:16, 30 fps',pkSpec2:'Photos crop themselves. / Every cut lands / on the beat.',pkCols:'Plum / Lime / Pink / Milk / Deep',pkFonts:'Parkinsans / Alexandria',pkWord:'حركة',pkWordCap:'haraka: motion, in Arabic',pkBack:'Motion / goes in here.',
  pkDeep:'#240117',pkPlum:'#530d35',pkPink:'#cd93b2',pkMilk:'#f8e0eb',pkLime:'#b8e03a',
  aiName:'Motion|Reel',aiTag:'motion for your brand',aiUrl:'www.yourbrand.com',aiTime:'10:24',aiBadge:'new update',aiLeft:'logo design',aiMain:'primary color / black',aiSec:'secondary color / vermilion / slate',aiTog:'white',
  aiAsk:'Add prompt...',aiFile:'add files',aiSteps:'read_photos / map_motion / build_reel...',aiType:'Typography / Host Grotesk',aiWords:'Movement / Clarity / Rhythm / Precision / Colour / Contrast / Balance / Signal / Timing / Intent / Scale / Depth / Trust / Order',
  aiGlyph:'be',aiRow:'Plan / Make / Share',aiInk:'#000000',aiPaper:'#ebebe9',aiRed:'#e05a45',aiSlate:'#374958',lkTex:false});
const PKKEYS=['pkItem','pkItemAr','pkQty','pkHead','pkHeadAr','pkNote','pkTurn','pkClear','pkSize','pkList1','pkList2','pkSides','pkFold','pkBeside','pkCube','pkFlat','pkSpec','pkSpec2','pkCols','pkFonts','pkWord','pkWordCap','pkBack'],PKCOL=['pkDeep','pkPlum','pkPink','pkMilk','pkLime'],
  AIKEYS=['aiName','aiTag','aiUrl','aiTime','aiBadge','aiLeft','aiMain','aiSec','aiTog','aiAsk','aiFile','aiSteps','aiType','aiWords','aiGlyph','aiRow'],AICOL=['aiInk','aiPaper','aiRed','aiSlate'];
for(const k of [...PKKEYS,...PKCOL,...AIKEYS,...AICOL,'lkTex'])if(S[k]===undefined)S[k]=DEF[k];
const PKF='"Parkinsans","Alexandria",'+UI,AIF='"Host Grotesk",'+UI,AIM='"Geist Mono","IBM Plex Mono",monospace';
const PKC={},pkCv=(w,h,rf)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return[c,c.getContext('2d',rf?{willReadFrequently:true}:undefined)]};
const pkL=(k,s)=>String(rfS(k)).split(s||'/').map(x=>x.trim());
const pkRGB=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(String(h)),v=m?parseInt(m[1],16):0;return[v>>16,v>>8&255,v&255]},pkS=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
const pkCut=(T,f)=>{let i=T.length-1;while(i>0&&f<T[i][0])i--;return[i,T[i][1],f-T[i][0]]};
const pkPal=()=>PKCOL.map(rfS).join('|');
/* brightness → colour: the measured duotone curve, built from the palette fields */
function pkLut(){const k='lut|'+pkPal();if(PKC.lut&&PKC.lut.k===k)return PKC.lut;const st=[[0,mixHex(rfS('pkDeep'),'#000000',.12)],[8,rfS('pkDeep')],[40,rfS('pkPlum')],[168,rfS('pkPink')],[232,rfS('pkMilk')],[255,mixHex(rfS('pkMilk'),'#ffffff',.5)]].map(s=>[s[0],pkRGB(s[1])]),o=new Uint8Array(768);
  for(let i=0;i<256;i++){let j=0;while(j<st.length-2&&i>st[j+1][0])j++;const a=st[j],b=st[j+1],t=(i-a[0])/(b[0]-a[0]);for(let c=0;c<3;c++)o[i*3+c]=a[1][c]+(b[1][c]-a[1][c])*t}
  return PKC.lut={k,o}}
/* layered value noise, 0..1 */
function pkFbm(w,h,fx,fy,seed,oct,gain){const out=new Float32Array(w*h);let amp=1,tot=0;const r=rng(seed);
  for(let o=0;o<oct;o++){const gw=Math.max(2,Math.ceil(fx)+2),gh=Math.max(2,Math.ceil(fy)+2),G=new Float32Array(gw*gh);for(let i=0;i<G.length;i++)G[i]=r();
    for(let y=0;y<h;y++){const v=y/h*fy,yi=v|0,a=v-yi,ty=a*a*(3-2*a),r0=yi*gw,r1=(yi+1)*gw;for(let x=0;x<w;x++){const u=x/w*fx,xi=u|0,b=u-xi,tx=b*b*(3-2*b),p=G[r0+xi],q=G[r0+xi+1],s=G[r1+xi],t=G[r1+xi+1];out[y*w+x]+=amp*(p+(q-p)*tx+((s+(t-s)*tx)-(p+(q-p)*tx))*ty)}}
    tot+=amp;amp*=gain||.5;fx*=2;fy*=2}
  for(let i=0;i<out.length;i++)out[i]/=tot;return out}
/* a full-frame surface: fn(x,y,i) returns brightness 0..255, coloured through the duotone */
function pkSurf(name,w,h,mk){const k=name+'|'+pkPal();const m=PKC.surf||(PKC.surf={});if(m[name]&&m[name].k===k)return m[name].c;const[c,g]=pkCv(w,h),id=g.createImageData(w,h),d=id.data,L=pkLut().o,fn=mk(w,h);
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){let v=fn(x,y,i)|0;v=v<0?0:v>255?255:v;const j=v*3,q=i*4;d[q]=L[j];d[q+1]=L[j+1];d[q+2]=L[j+2];d[q+3]=255}
  g.putImageData(id,0,0);m[name]={k,c};return c}
const PKSURF={
 paper:(w,h)=>{const n=pkFbm(w,h,12,260,11,3),m=pkFbm(w,h,3,5,12,3),r=rng(13);return(x,y,i)=>{const u=x/w,v=y/h;return 236-40*pkS(.27,0,v)*(.6+.4*u)-46*pkS(.74,1,v)*(.65+.35*u)+(n[i]-.5)*15+(m[i]-.5)*12+(r()-.5)*5}},
 cloud:(w,h)=>{const m=pkFbm(w,h,3,5,21,4),r=rng(23);return(x,y,i)=>229+(m[i]-.5)*26+(r()-.5)*3},
 emboss:(w,h)=>{const a=pkFbm(w,h,30,84,31,4,.62),r=rng(33);return(x,y,i)=>{const j=Math.min(a.length-1,i+w+1),v=y/h;return 234-16*pkS(.5,1,v)*(x/w)-(a[j]-a[i])*520+(r()-.5)*4}},
 dark:(w,h)=>{const n=pkFbm(w,h,40,150,41,2),r=rng(43);return(x,y,i)=>13+(n[i]-.5)*7+(r()-.5)*3},
 deep:(w,h)=>{const n=pkFbm(w,h,40,120,45,2),r=rng(47);return(x,y,i)=>6+(n[i]-.5)*5+(r()-.5)*2.4},
 plum:(w,h)=>{const n=pkFbm(w,h,60,160,51,2),m=pkFbm(w,h,2,4,52,2),r=rng(53);return(x,y,i)=>23+(m[i]-.5)*16+(n[i]-.5)*7+(r()-.5)*3},
 fibre:(w,h)=>{const n=pkFbm(w,h,9,120,61,3),m=pkFbm(w,h,3,5,62,3),r=rng(63);return(x,y,i)=>{const v=y/h;return 150+(m[i]-.52)*130+(n[i]-.5)*40+34*pkS(.22,0,v)+(r()-.5)*12}},
 grain:(w,h)=>{const r=rng(73),m=pkFbm(w,h,1.4,4,72,2);return(x,y,i)=>{const v=y/h,e=(m[i]-.5)*.16,l=pkS(.225+e,.02+e*.4,x/w-.035*Math.sin(v*5.2)),q=pkS(.80+e*.7,.985,x/w+.015*Math.sin(v*4+1)),a=Math.max(l,q),n=r();return 13+a*182*(.22+n*1.25)*(.45+.55*a)+(n-.5)*3+9*pkS(0,.3,a)}}};
const pkBg=(g,n)=>{const full=n==='emboss'||n==='grain'||n==='fibre'||n==='paper';g.drawImage(pkSurf(n,full?720:360,full?1280:640,PKSURF[n]),0,0,720,1280)};
/* a photo through the duotone; saturated green keeps its own colour */
function pkDuo(src,w,h,z){const ds=src.__sid||(src.__pk||(src.__pk='p'+(++pkDuo.n))),k=ds+'|'+w+'x'+h+'|'+pkPal(),m=PKC.duo||(PKC.duo=new Map());if(m.has(k)){const c=m.get(k);m.delete(k);m.set(k,c);return c}
  const[c,g]=pkCv(w,h,true);rfImg(g,src,0,0,w,h,z||1,0,0);
  try{const id=g.getImageData(0,0,w,h),d=id.data,L=pkLut().o,[lr,lg,lb]=pkRGB(rfS('pkLime'));
    for(let q=0;q<d.length;q+=4){const R=d[q],G=d[q+1],B=d[q+2],v=(R*.299+G*.587+B*.114)|0,j=v*3,s=G-Math.max(R,B),e=G>40&&B<G*.72?(s-1)/14:0,a=e<=0?0:e>1?1:e;let x=L[j],y=L[j+1],t=L[j+2];
      if(a>0){const f=Math.min(1.12,.24+v/165);x+=(Math.min(255,lr*f)-x)*a;y+=(Math.min(255,lg*f)-y)*a;t+=(Math.min(255,lb*f+(f>1?30*(f-1)*8:0))-t)*a}
      d[q]=x;d[q+1]=y;d[q+2]=t}
    g.putImageData(id,0,0)}catch(e){}
  m.set(k,c);if(m.size>22)m.delete(m.keys().next().value);return c}
pkDuo.n=0;
const PKSL=['n_box','n_pile','n_pile2','n_figure','n_tv','n_tote','n_back','n_sign','n_card','n_neck','n_float'];
const pkGet=n=>{if(!pkGet.on[n]&&!LKI[n]){pkGet.on[n]=1;const im=new Image();im.decoding='async';im.onload=()=>{LKI[n]=im;if(typeof draw==='function')draw();if(typeof galDraw==='function'&&(n==='n_final'||n==='n_float'||n==='r_cloth'))galDraw();if(typeof lkImgsUI==='function')lkImgsUI()};im.src='fx/lk_'+n+'.jpg'}return LKI[n]||null};pkGet.on={};
const pkSrc=(T,n)=>{const k='lk:'+n;if(IMGREC.on)IMGREC.k.push(k);if(imgHid(k))return null;if(SLOT[k])return SLOT[k];if(rfOwn()){const i=T.slots.indexOf(n);if(i>=0)return mi(i)}return pkGet(n)};
const pkOwnImg=key=>!!SLOT['lk:'+key]||(rfOwn()&&PKSL.includes(key));
function pkPhoto(g,T,key,x,y,w,h,sx,z){let s=pkSrc(T,key);if(typeof s==='number'){const M=media[s];if(!M){s=null}else{/* user media: draw through the normal cover path so crop and zoom stay, then colour it */
    const[c,q]=tmp(61,w,h);coverZ(q,s,0,0,w,h,z||1,0,0);const live=M.v||M.kind==='video'||M.type==='video';if(live)return void g.drawImage(pkLive(c,w,h),x,y,w,h);const key2='m'+s+'|'+(M.id||M.name||'')+'|'+JSON.stringify(M.ed||0)+'|'+(M.thumb||'').length+'|'+w+'x'+h;const mm=PKC.usr||(PKC.usr={});if(!mm[key2]||mm[key2].p!==pkPal()){const[cc,cq]=pkCv(w,h);cq.drawImage(c,0,0);mm[key2]={p:pkPal(),c:pkLive(cc,w,h,1)}}
    g.drawImage(mm[key2].c,x,y,w,h);return}}
  if(!s){g.fillStyle=mixHex(rfS('pkPlum'),rfS('pkPink'),.4);g.fillRect(x,y,w,h);return}
  const c=pkDuo(s,sx?720:w,sx?1280:h,1);if(sx)g.drawImage(c,sx[0],sx[1],sx[2],sx[3],x,y,w,h);else if(z&&z!==1){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.drawImage(c,x-(z-1)*w/2,y-(z-1)*h/2,w*z,h*z);g.restore()}else g.drawImage(c,x,y,w,h)}
function pkLive(c,w,h,fresh){const g=c.getContext('2d');try{const id=g.getImageData(0,0,c.width,c.height),d=id.data,L=pkLut().o;for(let q=0;q<d.length;q+=4){const j=((d[q]*.299+d[q+1]*.587+d[q+2]*.114)|0)*3;d[q]=L[j];d[q+1]=L[j+1];d[q+2]=L[j+2]}g.putImageData(id,0,0)}catch(e){}return c}

/* ---------- the logo: ink follows the surface behind it ---------- */
function pkArt(){const R=logoArt('#111111'),K=R?lgArtC.k:'none';if(PKC.art&&PKC.art.k===K)return PKC.art;const src=R?R.c:null,w=src?src.width:200,h=src?src.height:60,[c,g]=pkCv(w,h,true);if(src)CanvasRenderingContext2D.prototype.drawImage.call(g,src,0,0);
  /* letters: columns of the logo split by empty gaps */
  const d=g.getImageData(0,0,w,h).data,col=new Uint8Array(w);for(let x=0;x<w;x++)for(let y=0;y<h;y+=2)if(d[(y*w+x)*4+3]>60){col[x]=1;break}
  const sg=[];let s=-1;for(let x=0;x<=w;x++){const on=x<w&&col[x];if(on&&s<0)s=x;if(!on&&s>=0){sg.push([s/w,x/w]);s=-1}}
  let first=sg[0]||[0,1],i=0;while(i<sg.length-1&&(first[1]-first[0])*w<h*.35){i++;first=[first[0],sg[i][1]]}
  let half=0,bd=.24;for(let j=0;j<sg.length-1;j++){const m=(sg[j][1]+sg[j+1][0])/2,dd=Math.abs(m-.5);if(dd<bd){bd=dd;half=m}}
  return PKC.art={k:K,c,w,h,asp:h/w,first,half}}
const pkW=(w,mh)=>{const a=pkArt();return Math.min(w,mh/a.asp)};
function pkTint(col,part){const A=pkArt(),k='t|'+A.k+'|'+col+'|'+(part||''),m=PKC.tint||(PKC.tint=new Map());if(m.has(k))return m.get(k);const a=part==='first'?A.first[0]:part==='rest'?A.half:0,b=part==='first'?A.first[1]:part==='half'?A.half:1,[c,g]=pkCv((b-a)*A.w,A.h);g.drawImage(A.c,-a*A.w,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);m.set(k,c);if(m.size>60)m.delete(m.keys().next().value);return c}
/* flat logo in one colour */
let pkFlat=function(g,cx,cy,w,col){const h=w*pkArt().asp;g.drawImage(pkTint(lgColOn()?S.lgCol:col),cx-w/2,cy-h/2,w,h)};
/* mode: 'a' decide per region, 'k' dark, 'w' light, 'p' printed on the surface; tx = how much surface shows through */
let pkInk=function(g,cx,cy,w,mode,tx){const h=w*pkArt().asp,m=g.getTransform(),s=Math.hypot(m.a,m.b)||1,p=6,X=Math.floor(m.a*(cx-w/2)+m.e-p),Y=Math.floor(m.d*(cy-h/2)+m.f-p),PW=Math.ceil(w*s+2*p),PH=Math.ceil(h*s+2*p),dk=mixHex(rfS('pkDeep'),rfS('pkPlum'),.92),lt=mixHex(rfS('pkMilk'),'#ffffff',.06);
  if(lgColOn()||PW<4||PH<4||PW>4000){pkFlat0(g,cx,cy,w,mode==='w'?lt:dk);return}
  try{const[c,q]=pkCv(PW,PH,true);CanvasRenderingContext2D.prototype.drawImage.call(q,g.canvas,X,Y,PW,PH,0,0,PW,PH);
    const sw=Math.max(3,Math.round(w/16)),sh=Math.max(2,Math.round(h/16)),[b,bq]=pkCv(sw,sh);bq.imageSmoothingQuality='high';bq.drawImage(c,0,0,sw,sh);const[bb,bbq]=pkCv(PW,PH,true);bbq.imageSmoothingQuality='high';bbq.drawImage(b,0,0,PW,PH);
    const I=q.getImageData(0,0,PW,PH),d=I.data,B=bbq.getImageData(0,0,PW,PH).data,D=pkRGB(dk),Lt=pkRGB(lt),K=tx==null?.5:tx;
    for(let i=0;i<d.length;i+=4){const L=d[i]*.299+d[i+1]*.587+d[i+2]*.114,V=B[i]*.299+B[i+1]*.587+B[i+2]*.114,t=mode==='a'?pkS(112,152,V):mode==='w'?0:1;let f=1+K*(L-V)/Math.max(46,V);f=f<.72?.72:f>1.16?1.16:f;if(mode==='p')f*=.34+.66*pkS(40,205,V);
      for(let j=0;j<3;j++)d[i+j]=Math.min(255,(Lt[j]+(D[j]-Lt[j])*t)*f);d[i+3]=255}
    q.putImageData(I,0,0);q.globalCompositeOperation='destination-in';q.imageSmoothingQuality='high';q.drawImage(pkArt().c,(cx-w/2)*m.a+m.e-X,(cy-h/2)*m.d+m.f-Y,w*m.a,h*m.d);
    g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(c,X,Y);g.restore()}catch(e){pkFlat0(g,cx,cy,w,mode==='w'?lt:dk)}};
const pkFlat0=pkFlat,pkInk0=pkInk;
pkFlat=function(){return lgPrim(this,pkFlat0,arguments,1,pkArt().asp)};
pkInk=function(){return lgPrim(this,pkInk0,arguments,1,pkArt().asp)};
/* the logo is the subject of these reels, so it is drawn even while "Show logo" is off for the other templates */
{const r0=render;render=function(g,W,H,fi,tl,id){const T=TPL[id||S.tpl];if(!T||!T.lock||S.lgShow!==false)return r0.apply(this,arguments);S.lgShow=true;try{return r0.apply(this,arguments)}finally{S.lgShow=false}}}

/* ================= lkPack ================= */
const PK_CUT=[[0,'dieL'],[3,'card'],[5,'emb'],[8,'cons'],[11,'big'],[13,'fade'],[16,'grain'],[19,'info'],[21,'dash'],[24,'half'],[27,'box'],[29,'coll'],[32,'fig'],[35,'tv'],[37,'tote'],[40,'dieD'],[43,'spec'],[45,'pat'],[48,'word'],[50,'back'],[52,'pile'],[54,'sign'],[56,'nut'],[58,'neck'],[60,'float'],
  [64,'dieL'],[67,'card'],[69,'emb'],[72,'cons'],[75,'big'],[77,'fade'],[80,'grain'],[83,'info'],[85,'dash'],[88,'half'],[92,'box'],[96,'coll'],[100,'fig'],[104,'tv'],[108,'tote'],[112,'dieD'],[117,'spec'],[122,'pat'],[128,'word'],[136,'back'],[144,'pile'],[152,'sign'],[160,'nut'],[168,'neck'],[176,'float'],[192,'lime'],[224,'final']];
const PK_N=272,PKPH={box:'n_box',coll:'n_pile2',fig:'n_figure',tv:'n_tv',tote:'n_tote',back:'n_back',pile:'n_pile',sign:'n_sign',nut:'n_card',neck:'n_neck',float:'n_float'};
const PK_TURN={202:-5,203:-12,204:-35,205:-62,206:-95,207:-135,208:-155,209:-172},PK_WOB={211:-2.2,212:-4.6,213:-4.2,214:-3,215:-1.4};
const PK_BOX=[[7,713,17,1255],[50,674,136,1136],[86,636,233,1036],[113,609,310,960],[133,586,369,898],[149,570,410,853],[161,559,441,821],[167,552,462,801],[172,548,473,801],[176,545,483,802]];
const PKN=()=>mixHex(rfS('pkDeep'),rfS('pkPlum'),.8),PKW=()=>mixHex(rfS('pkMilk'),'#ffffff',.05);
const pkT=(g,s,x,y,px,col,al,wt)=>rfTxt(g,s,x,y,px,col,al||'left',wt||500,PKF);
const pkMany=(g,L,x,y,dy,px,col,al,w0,w1)=>L.forEach((s,i)=>pkT(g,s,x,y+i*dy,px,col,al,i?w1||500:w0||500));
function pkDie(g,x0,x1,y0,y1,fx0,fx1,ch,yt,yb,notch,col,lw,dash){g.save();g.strokeStyle=col;g.lineWidth=lw;g.lineJoin='miter';g.beginPath();g.moveTo(0,y0);g.lineTo(x0,y0);g.moveTo(720,y0);g.lineTo(x1,y0);g.moveTo(0,y1);g.lineTo(x0,y1);g.moveTo(720,y1);g.lineTo(x1,y1);
  /* upper flap */g.moveTo(x0,y0);g.lineTo(fx0,y0-ch);if(yt<0){g.lineTo(fx0,-20);g.moveTo(x1,y0);g.lineTo(fx1,y0-ch);g.lineTo(fx1,-20)}else{g.lineTo(fx0,yt+ch*.8);g.lineTo(x0,yt);g.lineTo(x1,yt);g.lineTo(fx1,yt+ch*.8);g.lineTo(fx1,y0-ch);g.lineTo(x1,y0)}
  /* lower flap */g.moveTo(x0,y1);g.lineTo(fx0,y1+ch);g.lineTo(fx0,yb-ch);g.lineTo(x0,yb);if(notch){const[a,b,t]=notch,r=(b-a)/2;g.lineTo(a,yb);g.lineTo(a,t+r);g.arc((a+b)/2,t+r,r,Math.PI,0);g.lineTo(b,yb)}g.lineTo(x1,yb);g.lineTo(fx1,yb-ch);g.lineTo(fx1,y1+ch);g.lineTo(x1,y1);g.stroke();
  if(notch){g.beginPath();g.arc(360,-46,57,.25,Math.PI-.25);g.stroke()}
  g.setLineDash(dash);g.lineWidth=lw*(notch?.5:1);g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y0);g.lineTo(x1,y1);g.lineTo(x0,y1);g.closePath();g.stroke();g.restore()}
const PKS={
 dieL(g){pkBg(g,'paper');pkDie(g,125,595,318,789,59,661,22,-1,1192,[304,417,1098],mixHex(rfS('pkPlum'),rfS('pkPink'),.46),5,[13,10]);g.fillStyle=mixHex(rfS('pkDeep'),rfS('pkPlum'),.92);llRR(g,160,353,400,401,88);g.fill();return['w']},
 card(g){pkBg(g,'cloud');const c=PKN(),L=pkL('pkItem'),A=pkL('pkItemAr');pkT(g,rfS('pkQty'),520,470,20,c,'right',700);pkMany(g,L,200,636,26,19,c,'left',700,500);pkMany(g,A,520,636,26,18,c,'right',600,500);return['k']},
 emb(g){pkBg(g,'emboss');return['k',.9]},
 cons(g){pkBg(g,'paper');const c=PKN();g.strokeStyle=c;g.lineWidth=1.5;g.beginPath();[240.5,324.5].forEach(x=>{g.moveTo(x,0);g.lineTo(x,1280)});[478.5,628,953].forEach(y=>{g.moveTo(0,y);g.lineTo(720,y)});[200,229,251,280.5,284,365].forEach(x=>{g.moveTo(x,628);g.lineTo(x,638)});
  [[40,200],[680,200],[40,1093],[680,1093]].forEach(([x,y])=>{g.moveTo(x-11,y);g.lineTo(x+11,y);g.moveTo(x,y-11);g.lineTo(x,y+11);g.moveTo(x+7,y);g.arc(x,y,7,0,7)});g.stroke();
  pkMany(g,pkL('pkHead'),40,421,28,22.5,c,'left',700,700);pkMany(g,pkL('pkHeadAr'),680,420,31,21,c,'right',500,500);pkMany(g,pkL('pkNote'),40,665,24,17.2,c);pkMany(g,pkL('pkTurn'),100,775,22.7,17.2,c);pkMany(g,pkL('pkClear'),373,867,24,17.2,c);pkMany(g,pkL('pkSize'),373,994,24,17.2,c);
  g.lineWidth=2.6;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(41,797);g.lineTo(41,787);g.arc(58,787,17,Math.PI,0);g.lineTo(75,799);g.moveTo(67,792);g.lineTo(75,800);g.lineTo(83,792);g.stroke();g.lineCap='butt';return['k']},
 big(g){pkBg(g,'dark');const A=pkArt(),fw=(A.first[1]-A.first[0]),as=A.asp/fw,k=Math.min(614,560/as),h=k*as,c=pkSoft('big|'+A.k+'|'+pkPal(),720,1280,14,q=>q.drawImage(pkTint(mixHex(rfS('pkMilk'),rfS('pkPink'),.3),'first'),362-k/2,Math.max(738,1262-h),k,h));g.drawImage(c,0,0,720,1280);return['w']},
 fade(g){pkBg(g,'deep');return['w',.3,1]},
 grain(g){pkBg(g,'grain');const c=PKW();pkMany(g,pkL('pkList1'),360,190,37.4,26.6,c,'center',600,600);pkMany(g,pkL('pkList2'),360,651,37.4,26.6,c,'center',600,600);return['w']},
 info(g){pkBg(g,'dark');const c=PKW(),L=pkL('pkItem'),A=pkL('pkItemAr'),s=pkL('pkSides');pkT(g,L[0]||'',360,364,26.6,c,'center',700);pkT(g,L[1]||'',360,399,20,c,'center');pkT(g,A.join(' '),360,434,19,c,'center');pkT(g,s[0]||'',113,537,23.3,c,'center',600);pkT(g,s[1]||'',113,565,21.5,c,'center');pkT(g,s[2]||'',607,537,23.3,c,'center',600);pkT(g,s[3]||'',607,565,21.5,c,'center');pkT(g,rfS('pkQty'),360,664,26.5,c,'center',700);
  g.strokeStyle=c;g.lineWidth=2;g.lineJoin='round';g.beginPath();g.rect(237,736,50,34);g.moveTo(237,736);g.lineTo(245,727);g.lineTo(279,727);g.lineTo(287,736);g.moveTo(381,749);g.arc(360,749,21,0,7);g.moveTo(360,729);g.bezierCurveTo(348,739,348,760,360,769);g.bezierCurveTo(372,760,372,739,360,729);g.moveTo(360,729);g.bezierCurveTo(355,740,355,759,360,769);g.bezierCurveTo(365,759,365,740,360,729);
  g.moveTo(433,727);g.lineTo(433,770);g.lineTo(484,770);g.lineTo(484,727);g.lineTo(467,727);g.lineTo(467,742);g.arc(458.5,742,8.5,0,Math.PI);g.lineTo(450,727);g.closePath();g.stroke();return['w']},
 dash(g){pkBg(g,'dark');const c=PKW();g.strokeStyle=c;g.lineWidth=2.4;g.beginPath();g.moveTo(0,697);g.lineTo(720,687);g.stroke();g.save();g.lineWidth=2;g.setLineDash([12,8]);[[[155,427],[582,391],[574,674],[165,693],[155,427]],[[155,427],[223,373],[620,347],[582,391]],[[620,347],[612,620],[574,674]]].forEach(P=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()});g.restore();pkMany(g,pkL('pkFold'),155,740,27,18.6,c);return['w']},
 half(g){pkBg(g,'fibre');const c=mixHex(rfS('pkDeep'),rfS('pkPlum'),.92),s=rfS('pkBeside'),lw=pkW(320,98),d=Math.max(0,160-lw/2)*.72;pkT(g,s,157+d,555,106,c,'right',800);pkT(g,s,560-d,555,106,c,'left',800);return['w',.7]},
 box(g,T){pkPhoto(g,T,'n_box',0,0,720,1280);const A=rfS('pkCube');g.save();g.font='600 '+rfFit(g,A,360,40,600,PKF)+'px '+PKF;g.fillStyle=mixHex(rfS('pkDeep'),rfS('pkPlum'),.5);g.textAlign='center';g.textBaseline='middle';g.direction='ltr';g.fillText(A,360,658);g.restore();return[pkOwnImg('n_box')?'a':'p',.4]},
 coll(g,T){pkBg(g,'cloud');const own=pkOwnImg('n_pile2'),R=[[0,157,346,456],[346,74,374,426],[0,613,346,473],[346,500,374,480]];
  if(own){const i=PKSL.indexOf('n_pile2');R.forEach((r,j)=>{if(SLOT['lk:n_pile2'])pkPhoto(g,T,'n_pile2',...r);else{const sv=T.slots;T.slots={includes:()=>true,indexOf:()=>i+j*3};try{pkPhoto(g,T,'n_pile2',...r)}finally{T.slots=sv}}})}
  else{pkPhoto(g,T,'n_pile2',...R[0],[10,130,330,435]);pkPhoto(g,T,'n_pile2',...R[1],[330,60,374,426]);pkPhoto(g,T,'n_pile2',...R[2],[20,700,346,473]);pkPhoto(g,T,'n_pile2',...R[3],[340,640,374,480])}return['a']},
 fig(g,T){if(pkOwnImg('n_figure')||!pkSrc(T,'n_figure'))pkPhoto(g,T,'n_figure',0,0,720,1280);else g.drawImage(pkSoft('fig|'+pkPal(),720,1280,15,q=>pkPhoto(q,T,'n_figure',0,0,720,1280)),-12,-21,744,1322);return['a']},
 tv(g,T){pkPhoto(g,T,'n_tv',0,0,720,1280);return['a']},
 tote(g,T){pkPhoto(g,T,'n_tote',0,0,720,1280);return[pkOwnImg('n_tote')?'a':'k',.8]},
 dieD(g){pkBg(g,'dark');const c=mixHex(rfS('pkMilk'),rfS('pkPink'),.55);pkDie(g,176,544,369,737,123,597,18,51,1055,null,c,2,[10,7]);pkMany(g,pkL('pkFlat'),40,1086,28,19.9,c,'left',700,500);return['w']},
 spec(g){pkBg(g,'deep');const c=PKW();pkMany(g,pkL('pkSpec'),200,280,29.3,20.4,c,'left',700,500);pkMany(g,pkL('pkSpec2'),200,397,29.3,20.4,c);const H=['pkPlum','pkLime','pkPink','pkMilk','pkDeep'];pkL('pkCols').slice(0,5).forEach((s,i)=>{pkT(g,s,200,643+i*29.4,20.3,c);pkT(g,String(rfS(H[i])).toUpperCase(),327,643+i*29.4,20.3,c)});const F=pkL('pkFonts');pkT(g,F[0]||'',200,823,20.6,c,'left',700);pkT(g,F[1]||'',520,823,20.6,c,'right',700);return['w']},
 pat(g){pkBg(g,'plum');const A=pkArt(),as=A.asp/(A.first[1]-A.first[0]),w=Math.min(132,113/as),h=w*as,dim=pkTint(mixHex(rfS('pkPlum'),rfS('pkPink'),.085),'first'),hi=pkTint(mixHex(rfS('pkPlum'),rfS('pkPink'),.27),'first'),HI={'0,0':1,'1,3':1,'3,2':1,'5,1':1,'6,4':1,'7,0':1,'8,3':1};
  for(let r=0;r<10;r++)for(let i=-1;i<6;i++){const o=r%2,cx=52+i*149-(o?75:0),cy=31.5+r*130.6,up=(i+(o?1:0)+10)%2;g.save();g.translate(cx,cy);if(up)g.rotate(Math.PI);g.drawImage(HI[r+','+i]?hi:dim,-w/2,-h/2,w,h);g.restore()}return['w']},
 word(g){pkBg(g,'plum');const c=PKW(),s=rfS('pkWord');rfTxt(g,s,360,800,rfFit(g,s,372,250,700,PKF),c,'center',700,PKF);pkT(g,rfS('pkWordCap'),360,968,rfFit(g,rfS('pkWordCap'),560,21.3,500,PKF),c,'center');return['w']},
 back(g,T){pkPhoto(g,T,'n_back',0,0,720,1280);return[pkOwnImg('n_back')?'a':'w',1.1]},
 pile(g,T){pkPhoto(g,T,'n_pile',0,0,720,1280);return[pkOwnImg('n_pile')?'a':'w',.25]},
 sign(g,T){pkPhoto(g,T,'n_sign',0,0,720,1280);return[pkOwnImg('n_sign')?'a':'w']},
 nut(g,T){pkPhoto(g,T,'n_card',0,0,720,1280);return[pkOwnImg('n_card')?'a':'k']},
 neck(g,T){pkPhoto(g,T,'n_neck',0,0,720,1280);return[pkOwnImg('n_neck')?'a':'k']},
 float(g,T){pkPhoto(g,T,'n_float',0,0,720,1280);return[pkOwnImg('n_float')?'a':'p',.6]},
 lime(g){g.fillStyle=rfS('pkLime');g.fillRect(0,0,720,1280);return null},
 final(g,T,j){const im=pkSrc(T,'n_final');if(im)rfImg(g,im,0,0,720,1280,1,0,0);else{g.fillStyle='#eda2c8';g.fillRect(0,0,720,1280)}
  if(!SLOT['lk:n_final']){const L=pkL('pkBack'),c=mixHex(rfS('pkLime'),'#d9c9a0',.35);g.save();g.transform(.27,-.20,0,1,668,0);L.slice(0,2).forEach((s,i)=>rfTxt(g,s,0,452+i*62,54,c,'left',600,PKF));g.restore();
   const r=PK_BOX[Math.min(PK_BOX.length-1,j)],bl=Math.max(0,9-j)*1.3,lw=r[1]-r[0],lh=r[3]-r[2];g.save();if(bl>0){g.shadowColor=rfS('pkLime');g.shadowBlur=bl*2.4}g.fillStyle=rfS('pkLime');g.fillRect(r[0],r[2],lw,lh);g.restore();if(j>=9){const q=g.createLinearGradient(0,482,0,802);q.addColorStop(0,'rgba(255,255,255,.05)');q.addColorStop(1,'rgba(0,0,0,.035)');g.fillStyle=q;g.fillRect(r[0],r[2],lw,lh)}}return SLOT['lk:n_final']?['a']:null}};
/* a soft (blurred) drawing, cached; works without canvas filters */
function pkSoft(key,w,h,r,fn){const m=PKC.soft||(PKC.soft=new Map());if(m.has(key))return m.get(key);const k=Math.max(2,r*.55),[a,q]=pkCv(w,h),[b,p]=pkCv(w/k,h/k),[c,o]=pkCv(w,h);fn(q);p.imageSmoothingQuality='high';p.drawImage(a,0,0,b.width,b.height);
  /* two small box passes at low size, then a smooth enlargement */
  const[d,e]=pkCv(b.width,b.height);for(let i=0;i<9;i++){e.globalAlpha=1/(i+1);e.drawImage(b,(i%3)-1,(i/3|0)-1)}o.imageSmoothingEnabled=true;o.imageSmoothingQuality='high';o.drawImage(d,0,0,w,h);m.set(key,c);if(m.size>40)m.delete(m.keys().next().value);return c}
function pkStage(g,W,H,fn){const sc=Math.max(W/720,H/1280);g.save();g.textAlign='left';g.direction='ltr';try{g.letterSpacing='0px'}catch(e){}g.imageSmoothingQuality='high';g.translate((W-720*sc)/2,(H-1280*sc)/2);g.scale(sc,sc);g.beginPath();g.rect(0,0,720,1280);g.clip();try{fn()}finally{g.restore()}}
function pkBuild(CUT,N,PH){return function(){const b=Bld();for(let f=0;f<N;f++){const[i,s,j]=pkCut(CUT,f),si=PH[s]?this.slots.indexOf(PH[s]):-1;b.push({ph:'lk'+(i%2),k:i,t:f,j,sx:j===0?(f?'tick':'tap'):null},rfOwn()&&si>=0?[mi(si)]:[])}return b.T}}
TPL.lkPack={fps:30,pv:.72,exact:1,clean:1,sz:'916',lock:1,slots:PKSL,build:pkBuild(PK_CUT,PK_N,PKPH),
 draw(g,W,H,fr){const T=TPL.lkPack;for(const k of [...PKSL,'n_final'])pkGet(k);const [i,s,j]=pkCut(PK_CUT,fr.t),n=(PK_CUT[i+1]?PK_CUT[i+1][0]:PK_N)-PK_CUT[i][0];
  pkStage(g,W,H,()=>{const m=PKS[s](g,T,j,n),w=pkW(320,98),A=pkArt();
   if(m){pkInk(g,360,555,w,m[0],m[1]);if(m[2]){/* the light falls off to the right */const q=g.createLinearGradient(360,0,360+w/2+4,0),c=pkRGB(rfS('pkDeep')).join(',');q.addColorStop(0,'rgba('+c+',0)');q.addColorStop(.45,'rgba('+c+',.12)');q.addColorStop(1,'rgba('+c+',.72)');g.fillStyle=q;g.fillRect(356,480,w/2+14,150)}return}
   const col=mixHex(rfS('pkDeep'),rfS('pkPlum'),.95),a=(PK_TURN[fr.t]||0)*2,wb=PK_WOB[fr.t]||0;
   if(s!=='lime'||(!a&&!wb)){pkFlat(g,360,555,w,col);return}
   /* one part of the logo makes a full turn about its own centre while the rest holds */
   const h=w*A.asp,k=A.half||1,hw=w*k,x0=360-w/2,cx=x0+hw/2,p=A.half?pkTint(col,'half'):pkTint(col);if(A.half)g.drawImage(pkTint(col,'rest'),x0+hw,555-h/2,w-hw,h);
   const pv=(PK_TURN[fr.t-1]||0)*2,sp=a?(a-pv):0,M=a?9:1;for(let q=0;q<M;q++){g.save();g.globalAlpha=1/(q+1);g.translate(cx,555);g.rotate((a+wb-sp*.42*(q/Math.max(1,M-1)))*Math.PI/180);if(q)g.globalAlpha=1/(q+1);g.drawImage(p,-hw/2,-h/2,hw,h);g.restore()}})}};

/* ================= lkDigi ================= */
const AI_CUT=[[0,'phone'],[3,'glow'],[5,'icon'],[7,'rings'],[9,'ask'],[11,'glyph'],[13,'globe'],[15,'dock'],[17,'cols'],[20,'code'],[23,'type'],[26,'cloth'],[30,'lines'],[34,'tabs'],[38,'row'],
  [43,'phone'],[48,'glow'],[54,'icon'],[60,'rings'],[68,'ask'],[76,'glyph'],[85,'globe'],[96,'dock'],[107,'cols'],[121,'code'],[135,'type'],[151,'cloth'],[168,'lines'],[188,'tabs'],[209,'row']];
const AI_N=240,AIW='#f7f7f3',aiEo=x=>{x=x<0?0:x>1?1:x;return 1-Math.pow(1-x,3)};
const aiT=(g,s,x,y,px,col,al,wt,ls)=>rfTxt(g,s,x,y,px,col,al||'left',wt||400,AIF,ls),aiM=(g,s,x,y,px,col,al)=>rfTxt(g,s,x,y,px,col,al||'left',400,AIM);
const aiSh=(g,b,y,a,fn)=>{g.save();g.shadowColor='rgba(0,0,0,'+a+')';g.shadowBlur=b;g.shadowOffsetY=y;fn();g.restore()};
/* two-tone wordmark: the part after | takes the accent colour */
function aiWord(g,x,y,px,c1,c2){const p=String(rfS('aiName')).split('|');g.save();g.font='500 '+px+'px '+AIF;g.textBaseline='middle';g.textAlign='left';g.direction='ltr';try{g.letterSpacing=(-px*.035)+'px'}catch(e){}g.fillStyle=c1;g.fillText(p[0],x,y);const w=g.measureText(p[0]).width;let w2=0;if(p[1]){g.fillStyle=c2;g.fillText(p[1],x+w,y);w2=g.measureText(p[1]).width}g.restore();return w+w2}
const aiRgb=k=>{const h=String(rfS(k)).toUpperCase(),v=pkRGB(h);return['HEX '+h,'RGB '+v.join(' ')]};
function aiTile(g,x,y,s,r,col){aiSh(g,44,22,.2,()=>{g.fillStyle=col;llRR(g,x,y,s,s,r);g.fill()})}
const aiLogo=(g,col,x,y)=>pkFlat(g,x==null?360:x,y==null?640:y,pkW(126,88),col);
const aiLogo0=(g,col,x,y)=>{const w=pkW(126,88),h=w*pkArt().asp;g.drawImage(pkTint(col),x-w/2,y-h/2,w,h)};
/* sweep of the plates from hole to rim, integrated from the measured line angles */
const AISW=(()=>{const T=[[157,17],[175,20],[210,23],[250,27],[300,33],[350,39],[400,45],[450,51],[500,60],[525,74],[541,80]],o=[0];let p=0,k=0;for(let i=1;i<=96;i++){const r=157+(i-.5)*4;while(k<T.length-2&&r>T[k+1][0])k++;const u=(r-T[k][0])/(T[k+1][0]-T[k][0]);p+=Math.tan((T[k][1]+(T[k+1][1]-T[k][1])*u)*Math.PI/180)/r*4;o.push(p)}return o})();
const aiSwp=t=>{const x=Math.max(0,Math.min(96,t*96)),i=Math.min(95,x|0);return AISW[i]+(AISW[i+1]-AISW[i])*(x-i)};
function aiGlowMap(){const k='aig|'+rfS('aiRed');if(PKC.glow&&PKC.glow.k===k)return PKC.glow.c;const w=180,h=320,[c,g]=pkCv(w,h),id=g.createImageData(w,h),d=id.data,R=pkRGB(mixHex(rfS('aiRed'),'#ff2a10',.45)),P=[240,174,148],B=[205,188,165],q=(a,b,t)=>a+(b-a)*t;
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const X=x*4+2,Y=y*4+2,t=pkS(352,548-40*pkS(300,0,Y),X),l=pkS(430,90,X)*pkS(380,640,Y);let v=.52+.48*pkS(0,560,Y);const cx=(X-350)/190,ba=Math.exp(-cx*cx),ed=862+168*ba,br=1-pkS(ed-165-95*ba,ed,Y);v*=br*(1-.12*pkS(690,860,Y));for(let j=0;j<3;j++){let e=q(q(B[j],P[j],l),R[j],t);d[i+j]=e*v}d[i+3]=255}
  g.putImageData(id,0,0);PKC.glow={k,c};return c}
/* contours of drawn text: marching squares on a small raster, returned in frame units */
function aiGlyphs(){const s=rfS('aiGlyph'),k='gl|'+s+'|'+fontsV;if(PKC.gl&&PKC.gl.k===k)return PKC.gl;const Z=.5,w=900,h=1280,[c,g]=pkCv(w*Z,h*Z,true);g.scale(Z,Z);const px=800;g.font='500 '+px+'px '+AIF;g.textBaseline='alphabetic';g.fillStyle='#fff';const m=g.measureText(s[0]||'b');g.fillText(s,9-(-(m.actualBoundingBoxLeft||0)),928);
  const gw=c.width,gh=c.height,d=g.getImageData(0,0,gw,gh).data,A=(x,y)=>x<0||y<0||x>=gw||y>=gh?0:d[(y*gw+x)*4+3];const seen=new Uint8Array((gw+1)*(gh+1)),L=[];
  const on=(x,y)=>A(x,y)>127;
  for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){if(!on(x,y)||on(x-1,y)||seen[y*(gw+1)+x])continue;/* follow the pixel edge */
    let X=x,Y=y,dir=3;const P=[];let n=0;do{P.push([X,Y]);if(dir===3)seen[(Y-1<0?0:Y-1)*(gw+1)+X]|=0;/* dirs 0 right,1 down,2 left,3 up; the shape stays on the right */
      const f=dir===0?[on(X,Y-1),on(X,Y)]:dir===1?[on(X,Y),on(X-1,Y)]:dir===2?[on(X-1,Y),on(X-1,Y-1)]:[on(X-1,Y-1),on(X,Y-1)];
      if(f[0])dir=(dir+3)%4;else if(!f[1])dir=(dir+1)%4;
      if(dir===3)seen[(Y-1)*(gw+1)+X]=1;X+=[1,0,-1,0][dir];Y+=[0,1,0,-1][dir]}while((X!==x||Y!==y)&&++n<9000);seen[y*(gw+1)+x]=1;if(P.length>40)L.push(P)}
  /* smooth the staircase, then find nodes: corners and the extreme points of curves */
  const out=L.map(P=>{const N=P.length,S=6,Q=P.map((_,i)=>{let a=0,b=0;for(let j=-S;j<=S;j++){const p=P[(i+j+N)%N];a+=p[0];b+=p[1]}return[a/(2*S+1)/Z,b/(2*S+1)/Z]});
    const nd=[],D=9,ang=i=>{const a=Q[(i-D+N)%N],b=Q[(i+D)%N];return Math.atan2(b[1]-a[1],b[0]-a[0])};const tn=(i)=>{const a=P[(i-12+N)%N],b=P[i],e=P[(i+12)%N];let t=Math.atan2(e[1]-b[1],e[0]-b[0])-Math.atan2(b[1]-a[1],b[0]-a[0]);t=Math.atan2(Math.sin(t),Math.cos(t));return Math.abs(t)};
    let i=0;while(i<N){const t=tn(i);if(t>.7){let j=i,bi=i,bt=t;while(j<N&&tn(j)>.6){if(tn(j)>bt){bt=tn(j);bi=j}j++}nd.push({p:[P[bi][0]/Z,P[bi][1]/Z],c:1,i:bi});i=j+1}else i++}
    const near=i=>nd.some(o=>Math.min(Math.abs(o.i-i),N-Math.abs(o.i-i))<26);
    [[0,1],[0,-1],[1,1],[1,-1]].forEach(([ax,sg])=>{for(let i=0;i<N;i++){let ok=true;const v=Q[i][ax]*sg;for(let j=1;j<=40&&ok;j++)if(Q[(i+j)%N][ax]*sg>v+1e-4||Q[(i-j+N)%N][ax]*sg>v+1e-4)ok=false;if(!ok)continue;const a=Q[(i+40)%N],b=Q[(i-40+N)%N];if(Math.abs(a[ax]-Q[i][ax])<1.2||Math.abs(b[ax]-Q[i][ax])<1.2)continue;if(!near(i)&&!nd.some(o=>Math.hypot(o.p[0]-Q[i][0],o.p[1]-Q[i][1])<30))nd.push({p:Q[i],t:ax?[1,0]:[0,1],i})}});
    /* corner points replace the rounded ones on the outline */
    const cs=nd.filter(o=>o.c);return{Q:Q.map((q,i)=>{const o=cs.find(o=>Math.min(Math.abs(o.i-i),N-Math.abs(o.i-i))<=S);return o?[P[i][0]/Z,P[i][1]/Z]:q}),nd,len:N}});
  return PKC.gl={k,L:out}}
function aiIcon(g,n,x,y,col){g.save();g.translate(x,y);g.fillStyle=col;const b=(a,b_,w,h,r)=>{llRR(g,a,b_,w,h,r);g.fill()};
  if(n===0){g.beginPath();g.arc(-17,-17,12.5,0,7);g.arc(17,17,12.5,0,7);g.fill();b(5,-29.5,24.5,25,6);b(-29.5,4.5,25,25,6)}
  else if(n===1){[[[0,-31],[29,-15],[0,1],[-29,-15]],[[-30,-10],[-3,6],[-3,32],[-30,17]],[[30,-10],[3,6],[3,32],[30,17]]].forEach(P=>{g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()})}
  else if(n===2){b(-28.5,-29,26,57,6);b(3,-29,25.5,25.5,6);b(3,2.5,25.5,25.5,6)}
  else{g.beginPath();g.moveTo(-28,-24);g.quadraticCurveTo(-26,-33,-17,-29);g.lineTo(26,-5);g.quadraticCurveTo(33,0,26,5);g.lineTo(-17,29);g.quadraticCurveTo(-26,33,-28,24);g.lineTo(-23,4);g.lineTo(0,4);g.lineTo(0,-4);g.lineTo(-23,-4);g.closePath();g.fill()}g.restore()}
const AI_CODE=['import torch','from torch import nn','','class $(nn.Module):','    """Turns photos into motion."""','','    def __init__(self, width=720, cuts=24):','        super().__init__()','        self.embed = nn.Embedding(48_000, width)','        self.cuts = nn.ModuleList(','            Cut(width) for _ in range(cuts)','        )','        self.rest = nn.LayerNorm(width)','','    def forward(self, frames, beat=None):','        x = self.embed(frames)','        for cut in self.cuts:','            x, beat = cut(x, beat)','        return self.rest(x), beat','','class Cut(nn.Module):','    fps = 30','    hold = 2','    blur = False','','    def __init__(self, width):','        super().__init__()','        self.move = Attention(width)','        self.ease = MLP(width)','','    def forward(self, x, beat):','        x = x + self.move(x, beat)','        x = x + self.ease(x)','        return x, beat','','def play(model, photos, steps=240):','    state, beat = encode(photos), None','    for step in range(steps):','        state, beat = model(state, beat)','        if settled(state):','            break','    return decode(state)','','model = $().eval()','print(play(model, "What moves next?"))'];
const AIS={
 phone(g){const q=g.createLinearGradient(0,0,0,1280);q.addColorStop(0,'#141a1b');q.addColorStop(1,'#111718');g.fillStyle=q;g.fillRect(0,0,720,1280);g.fillStyle='#2b3035';llRR(g,112,514,20,167,6);g.fill();llRR(g,112,707,20,167,6);g.fill();
  g.fillStyle='#0a0c0d';llRR(g,124,159,1100,1500,172);g.fill();const e=g.createLinearGradient(0,150,0,1280);e.addColorStop(0,'#565b62');e.addColorStop(.35,'#4a4f56');e.addColorStop(1,'#23272c');g.strokeStyle=e;g.lineWidth=5;g.stroke();g.fillStyle='#000';llRR(g,141,177,1100,1500,156);g.fill();
  g.fillStyle='#12181b';llRR(g,519,224,420,81,40.5);g.fill();const r=g.createRadialGradient(556,262,1,559,265,18);r.addColorStop(0,'#33475a');r.addColorStop(.5,'#141d26');r.addColorStop(1,'#080c10');g.fillStyle=r;g.beginPath();g.arc(559,265,18,0,7);g.fill();
  aiT(g,rfS('aiTime'),310,266,34,AIW);const x=361-pkW(126,88)/2;g.save();const n=String(rfS('aiName')).replace('|',''),px=rfFit(g,n,400,61,500,AIF);aiWord(g,x-2,744,px,AIW,rfS('aiRed'));g.restore();aiM(g,rfS('aiTag'),x,802,rfFit(g,rfS('aiTag'),400,18,400,AIM),'#8d9195');aiT(g,rfS('aiUrl'),x,844,rfFit(g,rfS('aiUrl'),400,28,400,AIF),'#ececec');return AIW},
 glow(g,T,j,n){g.fillStyle='#000';g.fillRect(0,0,720,1280);const e=n>3?aiEo((j+1)/5):1,s=.985+.015*e,wx=18*(1-e);g.save();g.translate(360,0);g.scale(1,s);g.translate(-360,0);g.beginPath();g.moveTo(339,-4);g.bezierCurveTo(320,330,186+wx,565,-4+wx*.3,732);g.lineTo(-4,1290);g.lineTo(724,1290);g.lineTo(724,747);g.bezierCurveTo(532-wx,592,402,330,380,-4);g.closePath();g.clip();g.imageSmoothingQuality='high';g.drawImage(aiGlowMap(),0,0,720,1280);g.restore();return'#050505'},
 icon(g){g.fillStyle=rfS('aiPaper');g.fillRect(0,0,720,1280);aiTile(g,253,533,213,57,rfS('aiInk'));g.fillStyle=rfS('aiRed');const b=rfS('aiBadge');llRR(g,389,517,121,37,18.5);g.fill();aiT(g,b,449.5,536,rfFit(g,b,100,17,500,AIF),'#160a08','center',500);aiM(g,rfS('aiLeft'),64,600,17.1,'#6a6e73');const M=pkL('aiMain'),R=aiRgb('aiInk');aiT(g,M[0]||'',498,600,18.2,'#0c0c0c','left',500);aiT(g,M[1]||'',498,624,18,'#4b4f54');aiT(g,R[0],498,673,17.3,'#4b4f54');aiT(g,R[1],498,697.5,17.3,'#4b4f54');return AIW},
 rings(g,T,j){g.fillStyle='#000';g.fillRect(0,0,720,1280);const N=108,R0=157,R1=541,rot=-j*.0193,K=24,pt=(a,t)=>{const r=R0+(R1-R0)*t,p=a-aiSwp(t);return[360+Math.cos(p)*r,641+Math.sin(p)*r]},st=2*Math.PI/N,red=pkRGB(rfS('aiRed')),or=pkRGB(mixHex(rfS('aiRed'),'#fd7b46',.9));
  g.save();g.lineJoin='round';
  for(let i=0;i<N;i++){const a=i*st+rot,m=pt(a,.6),mb=pt(a,.41),mx=(m[0]-360)/540,my=(m[1]-641)/540,lit=.62+.5*pkS(.4,-.75,mx+my*.75),shade=Math.max(.34,Math.min(1.1,lit)),strip=(f0,f1,t0,t1,col,sk)=>{g.fillStyle=col;g.beginPath();sk=sk||0;for(let q=0;q<=K;q++){const t=t0+(t1-t0)*q/K,p=pt(a+st*f0,t);q?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1])}for(let q=K;q>=0;q--){const t=Math.min(1,t0+sk+(t1-t0)*q/K),p=pt(a+st*f1,t);g.lineTo(p[0],p[1])}g.closePath();g.fill()};
   const rg=(c,k0,k1)=>{const q=g.createRadialGradient(360,641,R0,360,641,R1);[[0,k0],[.3,k0+(k1-k0)*.26],[1,k1]].forEach(([s,k])=>q.addColorStop(s,`rgb(${c.map(v=>Math.round(Math.min(255,v*k))).join(',')})`));return q};
   const d=[205,186,160];strip(0,1,0,1,rg([46,18,17],.2,1.05*shade));strip(0,.72,0,1,rg(d,.05,.50*shade));strip(0,.44,0,1,rg(d,.10,.78*shade));
   /* the bright crescent sits between the plates */
   const ca=pkS(-.82,-.12,Math.cos(Math.atan2(mb[1]-641,mb[0]-360)-.62)),j0=.302+.0*i,j1=.515;const dr=`rgb(${red.map(v=>Math.round(v*.55)).join(',')})`;g.globalAlpha=.16+.55*ca;strip(.46,1.02,j0-.13,j1+.19,dr,.03);if(ca>.02){g.globalAlpha=Math.min(1,ca*1.25);const w=.10*Math.max(0,Math.cos(Math.atan2(mb[1]-641,mb[0]-360)-.7));strip(.10,1.0,j0,j1,`rgb(${or.map(v=>Math.round(v+(250-v)*w)).join(',')})`,.045)}else{g.globalAlpha=.42;strip(.3,1,j0-.02,j1,`rgb(${red.map(v=>Math.round(v*.7)).join(',')})`,.03)}g.globalAlpha=1;
   strip(-.02,.12,0,1,rg([242,230,208],.46,1.02*shade));if(ca>.02){g.globalAlpha=.75*ca;strip(-.02,.075,j0-.01,j1+.01,'rgb(236,196,166)');g.globalAlpha=1}}
  g.fillStyle='#000';g.beginPath();g.arc(360,641,R0+1,0,7);g.fill();g.restore();return AIW},
 ask(g){g.fillStyle=rfS('aiPaper');g.fillRect(0,0,720,1280);aiSh(g,40,16,.13,()=>{g.fillStyle='#d8d8d9';llRR(g,254,535,900,211,62);g.fill()});g.fillStyle='#d6d6d6';g.beginPath();g.arc(329,492,17,0,7);g.fill();g.strokeStyle='#111';g.lineWidth=2;g.beginPath();g.moveTo(321.5,492);g.lineTo(336.5,492);g.moveTo(329,484.5);g.lineTo(329,499.5);g.stroke();aiM(g,rfS('aiFile'),357,492,18.5,'#6a6e73');g.fillStyle=rfS('aiRed');llRR(g,436,612,3.6,56,1.8);g.fill();aiT(g,rfS('aiAsk'),451,641,38,'#6b7078','left',400,-1.2);return'#0b0b0b'},
 glyph(g,T,j,n){g.fillStyle='#000';g.fillRect(0,0,720,1280);const G=aiGlyphs(),e=n>3?aiEo((j-1)/5):1;g.save();g.beginPath();G.L.forEach(o=>{o.Q.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()});g.save();g.clip('evenodd');g.fillStyle='#060707';g.fillRect(0,0,720,1280);g.strokeStyle='rgba(255,255,255,.055)';g.lineWidth=1;g.beginPath();for(let x=-700;x<900;x+=9){g.moveTo(x,960);g.lineTo(x+430,300)}g.stroke();g.restore();
  g.strokeStyle='#8b8b8b';g.lineWidth=1.1;g.lineJoin='miter';g.beginPath();G.L.forEach(o=>{o.Q.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath()});g.stroke();
  g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=1;g.setLineDash([1.5,5]);g.beginPath();[352,531,928].forEach(y=>{g.moveTo(0,y);g.lineTo(720,y)});g.stroke();g.setLineDash([]);
  [['ascender',331],['x-height',511],['baseline',954]].forEach(([s,y])=>aiM(g,s,111,y,15.6,'#8c8c8c'));
  const R=rfS('aiRed');G.L.forEach(o=>{const s=Math.min(60,16+o.len*.022)*e;if(s>1){g.strokeStyle=R;g.lineWidth=1.3;o.nd.forEach(d=>{if(!d.t)return;g.beginPath();[-1,1].forEach(k=>{const x=d.p[0]+d.t[0]*s*k,y=d.p[1]+d.t[1]*s*k;g.moveTo(d.p[0],d.p[1]);g.lineTo(x-d.t[0]*3.4*k,y-d.t[1]*3.4*k);g.moveTo(x+3.4,y);g.arc(x,y,3.4,0,7)});g.stroke()})}
   g.fillStyle='#d9d9d9';o.nd.forEach(d=>g.fillRect(d.p[0]-4,d.p[1]-4,8,8))});g.restore();return AIW},
 globe(g,T,j,n){const P=rfS('aiPaper'),R=rfS('aiRed');g.fillStyle=P;g.fillRect(0,0,720,1280);const cx=360,cy=640,r=333.5;g.save();g.beginPath();g.arc(cx,cy,r,0,7);g.clip();g.fillStyle=mixHex(P,'#ffffff',.12);g.fillRect(0,300,720,700);let q=g.createRadialGradient(230,500,150,230,500,570);{const q2=mixHex(R,'#cfae90',.82);q.addColorStop(0,rfA(q2,0));q.addColorStop(.36,rfA(q2,.10));q.addColorStop(.56,rfA(mixHex(R,'#cfae90',.55),.36));q.addColorStop(.8,rfA(R,.62));q.addColorStop(1,rfA(R,.8))}g.fillStyle=q;g.fillRect(0,300,720,700);q=g.createRadialGradient(285,570,40,285,570,250);q.addColorStop(0,'rgba(250,250,248,.75)');q.addColorStop(1,'rgba(250,250,248,0)');g.fillStyle=q;g.fillRect(0,300,720,700);g.restore();
  g.strokeStyle='rgba(70,60,56,.19)';g.lineWidth=1;[[126.5,333.5,0],[243,333.5,0],[333.5,126.5,0],[333.5,243,0]].forEach(([a,b])=>{g.beginPath();g.ellipse(cx,cy,a,b,0,0,7);g.stroke()});g.beginPath();g.arc(cx,cy,r,Math.PI*.9,Math.PI*1.5);g.stroke();
  g.strokeStyle='rgba(20,20,20,.75)';g.lineWidth=1.3;g.beginPath();g.moveTo(360,506);g.lineTo(360,552);g.moveTo(360,728);g.lineTo(360,973);g.stroke();
  [617.5,640,662.5].forEach(y=>{[[46,272],[674,448]].forEach(([a,b])=>{const w=g.createLinearGradient(a,0,b,0);w.addColorStop(0,'rgba(17,17,17,0)');w.addColorStop(.7,'rgba(17,17,17,.75)');w.addColorStop(1,'#111');g.strokeStyle=w;g.lineWidth=1.4;g.beginPath();g.moveTo(a,y);g.lineTo(b,y);g.stroke()});g.fillStyle='#0a0a0a';g.fillRect(255,y-3.5,24,7);g.fillRect(441,y-3.5,24,7)});
  const f=n>3?j:-1,dot=(x,y)=>{const a=Math.min(1,.12+(x-57)/50)*Math.min(1,Math.max(0,(250-x)/22));if(x<57||a<=0)return;[x,720-x].forEach(q=>{g.fillStyle=rfA(R,a);g.beginPath();g.arc(q,y,4.8,0,7);g.fill()})};
  if(f<0){dot(211.5,617.5);dot(91.5,662.5)}else{dot(59.5+13.05*(f-1),617.5);dot(90+13.05*f,640);dot(57+((77+13.05*f)%207.5),662.5)}
  aiSh(g,26,12,.3,()=>{g.fillStyle='#f6f6f2';g.beginPath();g.arc(cx,cy,88,0,7);g.fill()});g.save();g.beginPath();g.arc(cx,cy,86,0,7);g.clip();g.fillStyle='rgba(0,0,0,.13)';for(let y=565;y<720;y+=11.4)for(let x=280;x<445;x+=11.4)g.fillRect(x,y,1.4,1.4);g.restore();g.strokeStyle='#0a0a0a';g.lineWidth=3.6;g.beginPath();g.arc(cx,cy,88,0,7);g.stroke();
  const L=pkL('aiSteps');[[362.5,41,18,-.9],[421.5,46,20,.6],[489,55,24,2.5]].forEach(([y,h,px,t0],i)=>{const s=L[i];if(!s)return;const t=f<0?9:f-t0;if(t<=0)return;const a=Math.min(1,t*.36),dy=21*(1-aiEo((t+.2)/4.4));px=rfFit(g,s,220,px,500,AIF);g.save();g.globalAlpha=a;g.font='500 '+px+'px '+AIF;const tw=g.measureText(s).width-px*.3,w=tw+px*3.05;aiSh(g,16,6,.09,()=>{g.fillStyle='#fbfbfa';llRR(g,cx-w/2,y+dy-h/2,w,h,h/2);g.fill()});const ix=cx-w/2+px*1.32,iy=y+dy;g.lineWidth=px*.095;g.lineCap='round';g.lineJoin='round';
    if(i<2){g.strokeStyle='#111';g.beginPath();g.moveTo(ix-px*.3,iy+px*.02);g.lineTo(ix-px*.08,iy+px*.24);g.lineTo(ix+px*.32,iy-px*.24);g.stroke()}else{g.lineWidth=px*.13;g.strokeStyle='#d5cfca';g.beginPath();g.arc(ix+px*.05,iy,px*.32,0,7);g.stroke();g.strokeStyle=R;const o=f<0?0:f*.42;g.beginPath();g.arc(ix+px*.05,iy,px*.32,2.4+o,4.9+o);g.stroke()}
    aiT(g,s,ix+px*.72,iy+px*.02,px,'#0d0d0d','left',500,-px*.02);g.restore()});return'#0b0b0b'},
 dock(g,T,j,n){let q=g.createLinearGradient(0,0,0,1280);[[0,'#dadada'],[.13,'#b9bdbb'],[.24,'#9a9ca8'],[.36,'#727f92'],[.5,'#41536a'],[.6,'#34445a'],[.7,'#2a3743'],[.81,'#232735'],[.9,'#1a1f26'],[1,'#101817']].forEach(s=>q.addColorStop(...s));g.fillStyle=q;g.fillRect(0,0,720,1280);
  const o=n>3?-14*(1-aiEo((j+.2)/5)):0;aiSh(g,60,24,.22,()=>{g.fillStyle='rgba(140,155,170,.16)';llRR(g,-300+o,539.5,771.5,201,58);g.fill()});q=g.createLinearGradient(0,540,0,740);q.addColorStop(0,'rgba(190,200,205,.28)');q.addColorStop(1,'rgba(150,165,175,.22)');g.fillStyle=q;llRR(g,-300+o,539.5,771.5,201,58);g.fill();g.strokeStyle='rgba(225,232,238,.4)';g.lineWidth=1.3;g.stroke();
  const x1=99+o,x0=-83+o*1.15;g.fillStyle=rfS('aiRed');llRR(g,x0,560,160,160,42);g.fill();g.save();llRR(g,x0,560,160,160,42);g.clip();g.strokeStyle='#120b0a';g.lineWidth=8;g.lineCap='round';g.beginPath();g.arc(x0+80,675,58,Math.PI,0);g.stroke();g.beginPath();g.moveTo(x0+22,674);g.moveTo(x0+138,674);g.arc(x0+80,638,58,-.02,-Math.PI,true);g.stroke();g.restore();
  q=g.createLinearGradient(0,560,0,720);q.addColorStop(0,'#f1f4ef');q.addColorStop(1,'#cfcfc0');g.fillStyle=q;llRR(g,x1,560,160,160,42);g.fill();g.strokeStyle='#16160f';g.lineWidth=5.6;g.lineCap='round';[[610,97],[640,60],[670,87]].forEach(([y,x])=>{g.beginPath();g.moveTo(x1+38,y);g.lineTo(x1+122,y);g.stroke();g.fillStyle='#e4e4d9';g.beginPath();g.arc(x1+x,y,10.4,0,7);g.fill();g.stroke()});
  g.fillStyle=rfS('aiInk');llRR(g,280,560,160,160,42);g.fill();return AIW},
 cols(g,T,j,n){g.fillStyle=rfS('aiPaper');g.fillRect(0,0,720,1280);const e=n>3?1-Math.exp(-(j+.02)/2.5):1,rx=47+(107-47)*e,lx=701-(701-613)*e,S_=pkL('aiSec');
  aiTile(g,rx-213,261,213,57,rfS('aiRed'));aiLogo0(g,'#0a0505',rx-106.5,367.5);aiTile(g,lx,805,213,57,rfS('aiSlate'));aiLogo0(g,AIW,lx+106.5,912);
  const a=aiRgb('aiRed'),b=aiRgb('aiSlate');[[136,285,'left',S_[1]||'',a],[584,908,'right',S_[2]||'',b]].forEach(([x,y,al,nm,c])=>{aiT(g,S_[0]||'',x,y,18.2,'#0c0c0c',al,500);aiT(g,nm,x,y+24,18,'#4b4f54',al);aiT(g,c[0],x,y+73.5,17.4,'#4b4f54',al);aiT(g,c[1],x,y+97.5,17.4,'#4b4f54',al)});
  aiTile(g,253,533,213,57,rfS('aiInk'));aiSh(g,14,4,.14,()=>{g.fillStyle='#f8f8f5';llRR(g,388,517,113,37,18.5);g.fill()});aiT(g,rfS('aiTog'),402,536,rfFit(g,rfS('aiTog'),44,17.2,500,AIF),'#111','left',500);g.fillStyle=rfS('aiRed');llRR(g,452,523,43,26,13);g.fill();g.fillStyle='#fbfbf8';g.beginPath();g.arc(482,536,9.6,0,7);g.fill();return AIW},
 code(g,T,j,n){g.fillStyle='#000';g.fillRect(0,0,720,1280);const nm=(String(rfS('aiName')).replace(/[^A-Za-z0-9]/g,'')||'Motion').replace(/^\d/,'M$&'),p=n>3?-1.5+j*3.45:44.2;AI_CODE.forEach((s,i)=>{if(!s)return;const d=Math.abs(i-Math.min(44.2,p)),b=Math.max(0,1-d/4.6),v=Math.round(126+122*pkS(0,1,b*1.25));aiM(g,s.replace('$',nm),58,75.5+i*25.72,16.55,`rgb(${v},${v},${v})`)});return AIW},
 type(g,T,j,n){const R=rfS('aiRed');g.fillStyle=R;g.fillRect(0,0,720,1280);const L=pkL('aiWords'),y0=(n>3?111-3.72*j:42)-105.3,[c,q]=tmp(62,720,1280);q.textAlign='left';const k='ty|';L.forEach((s,i)=>{const y=y0+i*105.3;if(y<-90||y>1370)return;const bl=7.5*pkS(560,690,y)*(1-pkS(770,1130,y)),px=rfFit(q,s,486,98.6,500,AIF);
    if(bl<.7)rfTxt(q,s,208,y,px,'#0d0b0a','left',500,AIF,-px*.028);else{const b=Math.max(1,Math.round(bl*2))/2,cc=pkSoft(k+s+'|'+b+'|'+Math.round(px)+'|'+fontsV,540,170,b,z=>rfTxt(z,s,28,85,px,'#0d0b0a','left',500,AIF,-px*.028));q.drawImage(cc,180,y-85)}});
  q.globalCompositeOperation='destination-out';let w=q.createRadialGradient(232,596,30,232,596,300);w.addColorStop(0,'rgba(0,0,0,1)');w.addColorStop(.36,'rgba(0,0,0,.96)');w.addColorStop(.62,'rgba(0,0,0,.6)');w.addColorStop(.85,'rgba(0,0,0,.18)');w.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=w;q.fillRect(0,0,720,1280);w=q.createLinearGradient(0,600,0,1080);w.addColorStop(0,'rgba(0,0,0,0)');w.addColorStop(.22,'rgba(0,0,0,.40)');w.addColorStop(.55,'rgba(0,0,0,.22)');w.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=w;q.fillRect(0,600,720,480);q.globalCompositeOperation='source-over';g.drawImage(c,0,0,720,1280);
  const t=pkL('aiType');aiT(g,t[0]||'',42,69,19.6,'#120a08','left',500);aiT(g,t[1]||'',42,94,19.8,'#120a08');return'#0d0d0b'},
 cloth(g,T,j,n){const s=pkSrc(T,'r_cloth'),z=n>5?1+.00183*j:1.0293;if(s==null){g.fillStyle=rfS('aiRed');g.fillRect(0,0,720,1280)}else rfImg(g,s,0,0,720,1280,z,0,0);return AIW},
 lines(g,T,j,n){g.fillStyle='#000';g.fillRect(0,0,720,1280);const r=n>5?[150,168,190,226,270,335,415,510,620,735,860,1000][j]||2000:2000,w=pkW(126,88),A=pkArt(),h=w*A.asp,x0=360-w/2,x1=360+w/2,y0=640-h/2,y1=640+h/2,ya=(y0+y1)/2;
  g.save();g.beginPath();g.arc(360,640,r,0,7);g.clip();g.lineWidth=1;g.strokeStyle='rgba(150,158,170,.5)';g.beginPath();[x0,x0+w*.125,360,x1-w*.125,x1].forEach(x=>{g.moveTo(x,0);g.lineTo(x,1280)});[y0,y0+h*.25,y0+h*.36,y0+h*.61,y0+h*.74,y1].forEach(y=>{g.moveTo(0,y);g.lineTo(720,y)});
  [-44,-22,22].forEach(o=>{g.moveTo(0,ya+o-.667*360);g.lineTo(720,ya+o+.667*360);g.moveTo(0,ya+o+.667*360);g.lineTo(720,ya+o-.667*360)});g.moveTo(426,640);g.arc(360,640,66,0,7*.9);g.moveTo(435,720);g.arc(360,720,75,0,6.3);g.stroke();g.restore();
  const R=rfS('aiRed'),W2='#d8d8d8',bt=(s,x,y,al)=>{g.save();g.font='400 15.6px '+AIM;const tw=g.measureText(s).width;g.fillStyle='#000';const bx=al==='center'?x-tw/2:al==='right'?x-tw:x;g.fillRect(bx-6,y-10,tw+12,20);g.restore();aiM(g,s,x,y,15.6,W2,al)};g.strokeStyle=R;g.lineWidth=1.4;g.beginPath();g.moveTo(x0,537.5);g.lineTo(x1,537.5);g.moveTo(x0,531);g.lineTo(x0,544);g.moveTo(x1,531);g.lineTo(x1,544);g.moveTo(248,y0);g.lineTo(248,y1);g.moveTo(241,y0);g.lineTo(255,y0);g.moveTo(241,y1);g.lineTo(255,y1);g.moveTo(472,y0);g.lineTo(472,y0+h*.25);g.moveTo(465,y0);g.lineTo(479,y0);g.moveTo(465,y0+h*.25);g.lineTo(479,y0+h*.25);g.moveTo(360,720);g.lineTo(421,764);g.stroke();g.fillStyle=R;g.beginPath();g.arc(360,720,3.6,0,7);g.fill();
  const u=153;bt(String(u),360,510,'center');bt(String(Math.round(u*A.asp)),231,641,'right');bt((u*A.asp*.25).toFixed(1),494,608);bt('r 119.5',450,778);return'out'},
 tabs(g,T,j,n){g.fillStyle=rfS('aiPaper');g.fillRect(0,0,720,1280);g.strokeStyle='rgba(60,62,66,.42)';g.lineWidth=1.3;g.beginPath();g.moveTo(-2,612);g.bezierCurveTo(4,574,30,553,66,553);g.lineTo(722,553);g.moveTo(-2,706);g.lineTo(203,706);g.bezierCurveTo(246,706,275,682,276,634);g.bezierCurveTo(277,602,296,578.5,331,578.5);g.lineTo(722,578.5);g.moveTo(722,702);g.lineTo(393,702);g.arc(393,743.5,41.5,-Math.PI/2,Math.PI/2,true);g.lineTo(722,785);g.moveTo(-2,785);g.lineTo(393,785);g.stroke();
  [rfS('aiRed'),rfS('aiSlate'),'#0c0c0c'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(75+i*58.5,638,18.3,0,7);g.fill()});const px=rfFit(g,String(rfS('aiName')).replace('|',''),268,43.5,500,AIF),p=n>5?Math.min(1,.69+.31*aiEo(j/9.5)):1;g.save();g.beginPath();g.rect(425,590,(n>5&&p<1?178*p*1.02*Math.max(1,0):720),100);if(p<1){g.beginPath();g.rect(425,590,4+p*aiW(g,px),100)}g.clip();aiWord(g,432,639,px,'#0d0d0d',mixHex(rfS('aiRed'),'#8c1a08',.35));g.restore();return'#0b0b0b'},
 row(g,T,j,n){g.fillStyle='#000';g.fillRect(0,0,720,1280);const o=n>5?Math.pow(.5,j)*(j<6?1:0):0,X=[[-9,-1,1],[100,-1,0],[219.5,-1,1],[500,1,2],[620,1,3],[729,1,2]],a=[.12,.24,.44,.44,.24,.12];X.forEach(([x,s,k],i)=>{g.globalAlpha=1;const dx=59.5*o,v=Math.round(255*a[i]);aiIcon(g,k,x+s*dx,640.5,`rgb(${v},${v},${Math.round(v*.96)})`)});
  const L=pkL('aiRow').slice(0,3),B=[1,1,1];if(n>5){B[1]=pkS(6,13,j);B[2]=pkS(19,28,j);B[0]=.75+.25*pkS(0,4,j)}g.save();g.font='500 20.3px '+AIF;const wd=L.map(s=>g.measureText(s).width),gap=26,sl=20,tot=wd.reduce((s,v)=>s+v,0)+(L.length-1)*(gap*2+sl);g.restore();let x=360-tot/2;
  L.forEach((s,i)=>{const v=Math.round(128+124*B[i]);aiT(g,s,x,522,20.3,`rgb(${v},${v},${v})`,'left',500);x+=wd[i];if(i<L.length-1){g.strokeStyle=rfS('aiRed');g.lineWidth=1.5;g.beginPath();for(let q=0;q<3;q++){g.moveTo(x+gap+q*7,528.5);g.lineTo(x+gap+6+q*7,515.5)}g.stroke();x+=gap*2+sl}});return AIW}};
function aiW(g,px){const p=String(rfS('aiName')).replace('|','');g.save();g.font='500 '+px+'px '+AIF;try{g.letterSpacing=(-px*.035)+'px'}catch(e){}const w=g.measureText(p).width;g.restore();return w+4}
TPL.lkDigi={fps:30,pv:.44,exact:1,clean:1,sz:'916',lock:1,slots:['r_cloth'],build:pkBuild(AI_CUT,AI_N,{cloth:'r_cloth'}),
 draw(g,W,H,fr){const T=TPL.lkDigi;pkGet('r_cloth');const [i,s,j]=pkCut(AI_CUT,fr.t),n=(AI_CUT[i+1]?AI_CUT[i+1][0]:AI_N)-AI_CUT[i][0];pkStage(g,W,H,()=>{const ink=AIS[s](g,T,j,n);if(ink==='out'&&!logoImg)aiLogo(g,AIW);else if(ink==='out')rfOutline(g,360,640,pkW(126,88),lgColOn()?S.lgCol:'#ffffff',1.6);else aiLogo(g,ink)})}};

BGD.lkPack='#f8e0eb';BGD.lkDigi='#000000';SUG.lkPack={lib:'lkpack',sfx:'tick'};SUG.lkDigi={lib:'lkdigi',sfx:'tick'};NEED.lkPack=0;NEED.lkDigi=0;
{let at=ORDER.indexOf('llLock');for(const id of ['lkPack','lkDigi']){if(at>=0)ORDER.splice(++at,0,id);else ORDER.push(id)}}
TN.lkPack={en:['Pack Identity','Your logo holds one spot through 27 quick scenes, then a longer second pass: die lines, spec cards, duotone photos, a sign, a tote, and an open box at the end.'],ar:['هوية العبوة','شعارك ثابت في مكانه عبر ٢٧ مشهداً سريعاً ثم جولة أهدأ: خطوط القصّ، بطاقات المواصفات، صور بلونين، لافتة وحقيبة، وينتهي بعلبة مفتوحة.']};
TN.lkDigi={en:['Digital Identity','Your logo locked at the centre while a digital brand runs behind it: phone, app icon, prompt bar, code, colour tiles, construction lines and wordmark.'],ar:['هوية رقمية','شعارك ثابت في المنتصف وخلفه عالم العلامة الرقمية: جوال، أيقونة تطبيق، شريط كتابة، كود، مربعات ألوان، خطوط بناء واسم العلامة.']};
TN.lkpack={en:['Pack Identity',''],ar:['هوية العبوة','']};TN.lkdigi={en:['Digital Identity',''],ar:['هوية رقمية','']};
LIB.push({k:'lkpack',n:'Pack Identity'},{k:'lkdigi',n:'Digital Identity'});
PKKEYS.forEach(k=>FS.push(['brand','editorial',k,'text','lkPack']));AIKEYS.forEach(k=>FS.push(['brand','editorial',k,'text','lkDigi']));PKCOL.forEach(k=>FS.push(['brand','colour',k,'color','lkPack']));AICOL.forEach(k=>FS.push(['brand','colour',k,'color','lkDigi']));FS.push(['finish','tex','lkTex','check','lkPack lkDigi']);
Object.assign(L.en,{f_pkItem:'Here: product name / short line',f_pkItemAr:'Here: product name in Arabic / short line',f_pkQty:'Here: size or quantity',f_pkHead:'Here: heading ( / between lines)',f_pkHeadAr:'Here: Arabic heading ( / between lines)',f_pkNote:'Here: measurements ( / between lines)',f_pkTurn:'Here: note next to the arrow ( / )',f_pkClear:'Here: clear-space note ( / )',f_pkSize:'Here: sizes ( / )',f_pkList1:'Here: lines above the logo ( / between lines)',f_pkList2:'Here: lines below the logo ( / between lines)',f_pkSides:'Here: left 1 / left 2 / right 1 / right 2',f_pkFold:'Here: note under the box ( / )',f_pkBeside:'Here: big word beside the logo',f_pkCube:'Here: line on the box',f_pkFlat:'Here: small caption ( / )',f_pkSpec:'Here: specs, first block ( / )',f_pkSpec2:'Here: specs, second block ( / )',f_pkCols:'Here: colour names ( / )',f_pkFonts:'Here: font names ( / )',f_pkWord:'Here: big Arabic word',f_pkWordCap:'Here: line under the word',f_pkBack:'Here: words on the second box ( / )',
  f_lkTex:'Film and paper texture on this template',f_pkDeep:'Darkest colour',f_pkPlum:'Main dark colour',f_pkPink:'Middle colour',f_pkMilk:'Light colour',f_pkLime:'Accent colour',
  f_aiName:'Here: brand name ( | starts the accent part)',f_aiTag:'Here: tagline',f_aiUrl:'Here: website',f_aiTime:'Here: phone clock',f_aiBadge:'Here: badge on the icon',f_aiLeft:'Here: word left of the icon',f_aiMain:'Here: main colour label / name',f_aiSec:'Here: second colour label / name 1 / name 2',f_aiTog:'Here: word on the switch',f_aiAsk:'Here: prompt bar text',f_aiFile:'Here: word above the bar',f_aiSteps:'Here: three steps ( / )',f_aiType:'Here: type label ( / )',f_aiWords:'Here: big word list ( / )',f_aiGlyph:'Here: two letters to outline',f_aiRow:'Here: three words above the icons ( / )',f_aiInk:'Main colour',f_aiPaper:'Light background',f_aiRed:'Accent colour',f_aiSlate:'Second colour'});
Object.assign(L.ar,{f_pkItem:'هنا اسم المنتج / سطر قصير',f_pkItemAr:'هنا اسم المنتج بالعربي / سطر قصير',f_pkQty:'هنا الحجم أو الكمية',f_pkHead:'هنا العنوان ( / بين السطور)',f_pkHeadAr:'هنا العنوان بالعربي ( / بين السطور)',f_pkNote:'هنا القياسات ( / بين السطور)',f_pkTurn:'هنا الملاحظة بجانب السهم ( / )',f_pkClear:'هنا ملاحظة المساحة الخالية ( / )',f_pkSize:'هنا المقاسات ( / )',f_pkList1:'هنا الأسطر فوق الشعار ( / بين السطور)',f_pkList2:'هنا الأسطر تحت الشعار ( / بين السطور)',f_pkSides:'هنا يسار 1 / يسار 2 / يمين 1 / يمين 2',f_pkFold:'هنا الملاحظة تحت العلبة ( / )',f_pkBeside:'هنا الكلمة الكبيرة بجانب الشعار',f_pkCube:'هنا السطر على العلبة',f_pkFlat:'هنا التعليق الصغير ( / )',f_pkSpec:'هنا المواصفات، الكتلة الأولى ( / )',f_pkSpec2:'هنا المواصفات، الكتلة الثانية ( / )',f_pkCols:'هنا أسماء الألوان ( / )',f_pkFonts:'هنا أسماء الخطوط ( / )',f_pkWord:'هنا الكلمة العربية الكبيرة',f_pkWordCap:'هنا السطر تحت الكلمة',f_pkBack:'هنا الكلام على العلبة الثانية ( / )',
  f_lkTex:'ملمس الفيلم والورق على هذا القالب',f_pkDeep:'أغمق لون',f_pkPlum:'اللون الداكن الأساسي',f_pkPink:'اللون الأوسط',f_pkMilk:'اللون الفاتح',f_pkLime:'اللون المميّز',
  f_aiName:'هنا اسم العلامة ( | يبدأ الجزء الملوّن)',f_aiTag:'هنا الوصف القصير',f_aiUrl:'هنا الموقع',f_aiTime:'هنا ساعة الجوال',f_aiBadge:'هنا الشارة على الأيقونة',f_aiLeft:'هنا الكلمة يسار الأيقونة',f_aiMain:'هنا عنوان اللون الأساسي / اسمه',f_aiSec:'هنا عنوان اللون الثانوي / الاسم 1 / الاسم 2',f_aiTog:'هنا الكلمة على المفتاح',f_aiAsk:'هنا نص شريط الكتابة',f_aiFile:'هنا الكلمة فوق الشريط',f_aiSteps:'هنا ثلاث خطوات ( / )',f_aiType:'هنا اسم الخط ( / )',f_aiWords:'هنا قائمة الكلمات الكبيرة ( / )',f_aiGlyph:'هنا حرفان للرسم المفرّغ',f_aiRow:'هنا ثلاث كلمات فوق الأيقونات ( / )',f_aiInk:'اللون الأساسي',f_aiPaper:'الخلفية الفاتحة',f_aiRed:'اللون المميّز',f_aiSlate:'اللون الثاني'});
