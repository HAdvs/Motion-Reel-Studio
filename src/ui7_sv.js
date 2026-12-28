/* ======================================================================
   Four templates rebuilt from Haitham's reference reels (30 fps, frame
   numbers are the reference's own).
   svSplit 248  one picture across two offset panels and a glass strip; the
                left and right halves change one after the other
   svDeck  420  seven cards on an upright wheel, one step every 20 frames
   svBar   450  full-frame photos with inset frames, dissolves and colour
                flashes behind a fixed two-rule word bar
   svWave  302  a column of one word whose sizes roll, then five-frame cuts
   ====================================================================== */
Object.assign(DEF,{svBoard:'Mood Board',svDate:'25.12.25',svWords:'Beauty · For · Everyone',svWord:'MONDAY',svTag:'BEAUTY · FOR · EVERYONE'});
for(const k of ['svBoard','svDate','svWords','svWord','svTag'])if(S[k]===undefined)S[k]=DEF[k];
const svS=k=>S[k]==null?DEF[k]:String(S[k]);
const svParts=k=>svS(k).split('·').map(s=>s.trim());
const svFill=(g,W,H,c)=>{g.fillStyle=bgt(c);g.fillRect(0,0,W,H)};
const svExpo=t=>t<=0?0:t>=1?1:t<.5?Math.pow(2,20*t-10)/2:(2-Math.pow(2,10-20*t))/2;

/* ---------- split board ---------- */
const SVS_SEQ=[0,1,2,3,4,5,6,7,6,8];
const SVS_EV=[...Array(19)].map((_,n)=>[Math.round(13+n*12.4),(n%4===0||n%4===3)?0:1,Math.floor(n/2)+1]);
function svHalves(f){const h=[0,0];for(const e of SVS_EV){if(f<e[0])break;h[e[1]]=e[2]%SVS_SEQ.length}return h.map(i=>SVS_SEQ[i])}
TPL.svSplit={fps:30,pv:.14,exact:1,clean:1,sz:'916',
  build(){const b=Bld();for(let f=0;f<248;f++){const h=svHalves(f);b.push({ph:'sv',t:f,sx:SVS_EV.some(e=>e[0]===f)?'tap':null},h.map(k=>mi(k)))}return b.T},
  draw(g,W,H,fr){const f=fr.t,h=svHalves(f),U=W/720,V=H/1280;svFill(g,W,H,'#1f1f1f');kcGrain(g,W,H,f,.07);
    const P=[[81,181,217,996],[298,130,342,996]];
    P.forEach(([x,y,w,hh],k)=>{g.save();g.beginPath();g.rect(x*U,y*V,w*U,hh*V);g.clip();coverZ(g,mi(h[k]),81*U,y*V,559*U,hh*V,1,0,0);
      g.fillStyle='rgba(20,14,12,.07)';g.fillRect(x*U,y*V,w*U,hh*V);g.restore();
      g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=Math.max(1,1.4*U);g.strokeRect(x*U,y*V,w*U,hh*V)});
    /* the glass strip */
    const X=p=>p*U,Y=p=>p*V;g.save();
    g.beginPath();g.moveTo(X(256),Y(124));g.lineTo(X(290),Y(105));g.lineTo(X(352),Y(103));g.lineTo(X(352),Y(1152));g.lineTo(X(300),Y(1177));g.lineTo(X(256),Y(1137));g.closePath();
    g.fillStyle='rgba(255,255,255,.085)';g.fill();g.clip();
    const gr=g.createLinearGradient(X(256),0,X(352),0);gr.addColorStop(0,'rgba(255,255,255,.10)');gr.addColorStop(.18,'rgba(255,255,255,0)');gr.addColorStop(.8,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(255,255,255,.09)');g.fillStyle=gr;g.fillRect(X(256),Y(100),X(96),Y(1090));
    const sw=Math.sin(f/248*Math.PI*4)*6;g.lineCap='round';
    [[[268,192],[262,250],[300,285],[296,350],7,.5],[[300,330],[292,420],[356,470],[318,560],11,.42],[[318,470],[346,540],[282,590],[292,650],6,.55],[[262,455],[272,500],[330,520],[340,600],3,.35],[[262,1040],[280,1070],[318,1092],[340,1140],3,.4]].forEach(([a,b,c,d,lw,al])=>{
      g.strokeStyle=`rgba(255,255,255,${al})`;g.lineWidth=lw*U;g.beginPath();g.moveTo(X(a[0]),Y(a[1]));g.bezierCurveTo(X(b[0]+sw),Y(b[1]),X(c[0]-sw),Y(c[1]),X(d[0]),Y(d[1]));g.stroke()});
    g.restore();
    g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=Math.max(1,U);g.beginPath();g.moveTo(X(256),Y(124));g.lineTo(X(256),Y(1137));g.lineTo(X(300),Y(1177));g.moveTo(X(352),Y(103));g.lineTo(X(352),Y(1152));g.stroke();
    tx(g,svS('svBoard'),X(465),Y(678),32*U,'#f4f1ee','center',500,'"Cormorant Garamond",serif');
    tx(g,svS('svDate'),X(640),Y(1161),27*U,'rgba(236,232,228,.85)','right',500,'"Caveat",cursive')}};

/* ---------- card wheel ---------- */
const SVD_S=[1,.8,.6,.5,.44],SVD_Y=[0,134,289,431,500],SVD_D=[0,.06,.14,.2,.25];
const svAt=(a,o)=>{const i=Math.min(a.length-2,Math.floor(o)),t=o-i;return a[i]+(a[i+1]-a[i])*t};
const svPos=f=>{const k=Math.floor((f-6.5)/20),t=(f-(6.5+k*20))/6;return k+svExpo(t)};
TPL.svDeck={fps:30,pv:.05,exact:1,clean:1,sz:'916',
  build(){const b=Bld();for(let f=0;f<420;f++){b.push({ph:'sv',t:f,sx:(f-9)%20===0?'whoosh':null},[...Array(7)].map((_,i)=>mi(i)))}return b.T},
  draw(g,W,H,fr){const f=fr.t,U=W/720,V=H/1280,pos=svPos(f),vel=Math.abs(svPos(f+1)-svPos(f-1))/2;svFill(g,W,H,'#050204');
    const card=(i,o,al)=>{const a=Math.abs(o),s=svAt(SVD_S,a),w=540*s*U,h=720*s*V,cy=(628+Math.sign(o)*svAt(SVD_Y,a))*V;
      g.save();g.globalAlpha*=al*Math.max(0,Math.min(1,(3.55-a)*2.4));coverZ(g,mi(i),360*U-w/2,cy-h/2,w,h,1,0,0);
      const d=svAt(SVD_D,a);if(d>0){g.fillStyle=`rgba(0,0,0,${d})`;g.fillRect(360*U-w/2,cy-h/2,w,h)}g.restore()};
    const paint=(p,al)=>{const list=[...Array(7)].map((_,i)=>{let o=((i-p)%7+7)%7;if(o>3.5)o-=7;return[i,o]}).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));list.forEach(([i,o])=>card(i,o,al))};
    paint(pos,1);if(vel>.04){const d=Math.min(.09,vel*.3);paint(pos-d,.26);paint(pos+d*.5,.2);paint(pos-d*.5,.24)}}};

/* ---------- word bar over full-frame photos ----------
   photos: 0 view, 1 portrait, 2 landscape, 3 dark object, 4 product.  K = black.
   [from, photo, overlays:[photo, opacity, rect], colour for a difference flash] */
const SVR={F:[0,0,1,1],I:[.056,.0625,1,1],C:[.24,.25,.76,.76],P1:[.09,.15,.79,.87],P2:[.392,.34,.961,.91],M:[0,.15,.79,1],U:[0,0,.78,.78],X:[.056,.2,1,1]};
const svF=a=>[[1,a,'I']],svC=a=>[[3,a,'C']],svT=a=>[[4,a,'F']],svP=a=>[[1,a,'F']];
const SVB=[[0,0],[1,0,svF(.75)],[2,0,svF(.35)],[5,0],[6,0,svF(.4)],[7,0,svF(.2)],[10,0],[11,2,svF(1)],[16,2,svC(1)],[18,2,svC(.45)],[19,2],[24,2,svC(.45)],[25,2,svC(1)],[27,2,svF(1)],
  [32,2,[[1,1,'I'],[0,1,'P1']]],[38,2,[[1,1,'I'],[0,1,'P2']]],[61,2,svF(1)],[68,2,[[1,1,'M']]],[71,2,svF(1)],[80,2,[[1,1,'U']]],[82,1],[94,0],[97,0,svT(.35)],[98,0,svT(.65)],[99,0,svT(.85)],[100,0,svP(.6)],[101,0,svP(.25)],
  [102,0,[[3,.3,'F']]],[103,0,[[2,.35,'F']]],[104,0],[105,0,[[2,.3,'F']]],[106,0],[110,2,[[3,.6,'F']]],[111,3],[114,1],[117,1,svT(.5)],[118,4],[119,0],[123,0,svT(.45)],[124,0,svT(.8)],[125,0,svP(.45)],
  [126,0,[[1,.5,'F'],[3,.3,'F']]],[127,0],[128,0,[[1,.6,'F'],[3,.3,'F']]],[129,0,[[3,.3,'F']]],[132,0],[133,0,[[3,.25,'F']]],[134,0,[[3,.15,'F']]],[135,0,[[3,.6,'F']]],[136,3],[139,3,svP(.35)],[140,1],[143,4],
  [148,3],[181,3,null,'#04303f'],[182,3,null,'#0a6b8c'],[183,3,null,'#0884ac'],[185,3,null,'#b4690a'],[186,3,null,'#0aa6ab'],[187,3,null,'#7a0aae'],[188,3],[195,3,null,'#0aa6ab'],[196,3],
  [225,2],[229,0],[232,4],[236,1],[240,2],[270,0],[273,0,[[1,.35,'X']]],[274,0,svF(.6)],[275,'K',svF(1)],[276,0,svF(.8)],[277,0,svF(.35)],[280,0],[281,0,svF(.45)],[282,0],[284,1],[300,4],[308,4,null,'#ffffff'],[311,4],
  [328,0,svT(.55)],[330,0],[331,0,svT(.55)],[332,0,svT(.3)],[335,0],[336,0,svT(.25)],[337,0,svT(.15)],[338,0,svT(.5)],[339,4],[341,3,[[1,1,'X']]],[343,3,[[1,.45,'X']]],[344,3],[346,2],[352,3],[354,3,[[1,.45,'X']]],[355,4],[356,0],[390,4],
  [392,3,[[1,1,'X']]],[395,1],[420,3],[430,2,[[3,.45,'F']]],[432,3],[434,0],[438,0,svT(.45)],[440,0,svP(.35)],[442,0]];
const svbAt=f=>{let e=SVB[0];for(const x of SVB){if(f<x[0])break;e=x}return e};
TPL.svBar={fps:30,pv:.09,exact:1,clean:1,sz:'916',
  build(){const b=Bld();for(let f=0;f<450;f++){const e=svbAt(f),ids=new Set();if(e[1]!=='K')ids.add(mi(e[1]));(e[2]||[]).forEach(o=>ids.add(mi(o[0])));b.push({ph:'sv',t:f,sx:e[0]===f&&!e[2]?'tick':null},[...ids])}return b.T},
  draw(g,W,H,fr){const e=svbAt(fr.t),U=W/720;
    if(e[1]==='K')svFill(g,W,H,'#000000');else coverZ(g,mi(e[1]),0,0,W,H,1,0,0);
    (e[2]||[]).forEach(([i,a,r])=>{const q=SVR[r];g.save();g.globalAlpha*=a;coverZ(g,mi(i),q[0]*W,q[1]*H,(q[2]-q[0])*W,(q[3]-q[1])*H,1,0,0);g.restore()});
    if(e[3]){g.save();g.globalCompositeOperation='difference';g.fillStyle=e[3];g.fillRect(0,0,W,H);g.restore()}
    if(!TXOFF){g.fillStyle='rgba(0,0,0,.33)';g.fillRect(0,0,W,H)}
    const y0=H*.479,y1=H*.5203,lw=Math.max(1,1.3*U);if(TXOFF)return;g.fillStyle='rgba(255,255,255,.72)';g.fillRect(13*U,y0,694*U,lw);g.fillRect(13*U,y1,694*U,lw);
    const w=svParts('svWords'),px=26*U,col='#ffffff',fam='"Inter",'+UI;
    tx(g,w[0]||'',12*U,H*.5,px,col,'left',400,fam);tx(g,w[1]||'',213*U,H*.5,px,col,'left',400,fam);tx(g,w[2]||'',414*U,H*.5,px,col,'left',400,fam);
    tx(g,w[3]||WMt()+'™',708*U,H*.5,w[3]?px:Math.min(px,px*11/Math.max(11,WMt().length+1)),col,'right',400,fam)}};

/* ---------- word wave and cuts ---------- */
const SVW_A={y:[25,64,103,148,199,252,312,387,477,578,695,824,963,1117],h:[29,31,35,41,44,48,57,69,80,91,104,115,126,135]};
const SVW_B={y:[22,175,320,452,577,686,784,873,948,1010,1067,1121,1172,1220],h:[135,126,114,103,91,81,69,57,49,44,40,34,31,29]};
const SVW_E={y:[26,69,127,196,278,378,481,587,741,849,958,1048,1128,1204],h:[34,46,57,69,80,91,103,135,103,92,80,69,58,47]};
const svW=(s,r)=>({y:s.y,h:s.h,a:s.y.map((_,i)=>r===2?(i>7?1:0):r)});
const SVW_K=[svW(SVW_A,0),svW(SVW_B,0),svW(SVW_A,1),svW(SVW_B,1),svW(SVW_E,2),svW(SVW_A,0)],SVW_T=[9,31,55,78,101];
function svWaveAt(f){let p=0;SVW_T.forEach(t=>{p+=svExpo((f-(t-7))/14)});const i=Math.min(SVW_K.length-2,Math.floor(p)),t=p-i,A=SVW_K[i],B=SVW_K[i+1],m=(a,b)=>a+(b-a)*t;
  return A.y.map((_,r)=>[m(A.y[r],B.y[r]),m(A.h[r],B.h[r]),m(A.a[r],B.a[r])])}
/* [from, photo] — -1 is a black frame */
const SVW_C=[[128,0],[133,1],[138,2],[143,3],[148,4],[153,5],[158,6],[163,7],[168,8],[174,3],[179,4],[183,1],[186,6],[191,7],[196,8],[201,1],[206,2],[211,3],[216,0],[221,5],[226,6],[231,7],[236,8],[246,0],[251,1],[256,2],[261,3],[266,4],[271,5],[276,6],[284,-1],[287,4],[290,1],[293,0],[296,5],[299,-1]];
const svwCut=f=>{let e=null;for(const x of SVW_C){if(f<x[0])break;e=x}return e};
function svRows(g,W,H,f,al){const U=W/720,V=H/1280,word=svS('svWord')||' ',base=100;g.save();g.globalAlpha*=al;g.fillStyle='#c8c8c8';g.textAlign='left';g.textBaseline='alphabetic';g.direction='ltr';
  g.font=`400 ${base}px "Inter",${UI}`;try{g.letterSpacing='-2px'}catch(e){}
  const m=g.measureText(word),cap=g.measureText('H').actualBoundingBoxAscent||72;
  if(TXOFF){/* no word: every row is a strip of a photo, on the same wave */svWaveAt(f).forEach(([y,h,a],i)=>{const w=(170+h*3.6)*U,x=16*U+a*(688*U-w);g.save();rr(g,x,y*V,w,h*V,7*U);g.clip();coverZ(g,mi(i%9),x,y*V,w,h*V,1,0,0);g.restore()});g.restore();return}
  svWaveAt(f).forEach(([y,h,a])=>{const sy=h/cap,sx=Math.min(sy,686/m.width),w=m.width*sx*U,x=16*U+a*(686*U-w);g.save();g.translate(x,(y+h)*V);g.scale(sx*U,sy*V);g.fillText(word,0,0);g.restore()});g.restore()}
TPL.svWave={fps:30,pv:.02,exact:1,clean:1,sz:'916',
  build(){const b=Bld();for(let f=0;f<302;f++){const c=svwCut(f);b.push({ph:'sv',t:f,sx:c?(c[0]===f&&c[1]>=0?'shutter':null):(SVW_T.includes(f)?'whoosh':null)},c?c[1]>=0?[mi(c[1])]:[]:[0,1,2,3,4,5,6,7,8].map(mi))}return b.T},
  draw(g,W,H,fr){const f=fr.t,c=svwCut(f),U=W/720;
    if(c){if(c[1]<0)svFill(g,W,H,'#030303');else coverZ(g,mi(c[1]),0,0,W,H,1,0,0)}
    else{svFill(g,W,H,'#030303');const moving=SVW_T.some(t=>Math.abs(f-t)<4);if(moving){svRows(g,W,H,f,1);svRows(g,W,H,f-.35,.3);svRows(g,W,H,f+.35,.3)}else svRows(g,W,H,f,1)}
    const w=svParts('svTag'),px=13*U;g.save();g.globalCompositeOperation='difference';
    [H*.0085,H*.5,H*.9915].forEach(y=>{tx(g,w[0]||'',16*U,y,px,'#bdbdbd','left',500);tx(g,w[1]||'',360*U,y,px,'#bdbdbd','center',500);tx(g,w[2]||'',704*U,y,px,'#bdbdbd','right',500)});g.restore()}};

const SVI={svSplit:{ui:['svBoard','svDate'],bg:'#1f1f1f',need:9,sug:'tap',
    en:['Glass Split','One picture across two offset panels and a glass strip; its halves change one after the other.'],ar:['اللوحة الزجاجية','صورة واحدة على لوحتين متزاحتين وشريط زجاجي، ونصفاها يتبدّلان بالتتابع.']},
  svDeck:{ui:[],bg:'#050204',need:7,sug:'whoosh',en:['Card Wheel','Seven cards turn on an upright wheel, one crisp step at a time.'],ar:['عجلة البطاقات','سبع بطاقات تدور على عجلة رأسية بخطوات حادة متتالية.']},
  svBar:{ui:['svWords'],bg:'#000000',need:5,sug:'tick',en:['Word Bar','Full-frame photos, inset frames and colour flashes behind a fixed bar of words.'],ar:['شريط الكلمات','صور كاملة وإطارات متداخلة وومضات لونية خلف شريط كلمات ثابت.']},
  svWave:{ui:['svWord','svTag'],bg:'#030303',need:9,sug:'shutter',en:['Word Wave','A column of one word whose sizes roll like a wave, then rapid photo cuts.'],ar:['موجة الكلمة','عمود من كلمة واحدة تتموّج أحجامها، ثم قطع سريع بين الصور.']}};
for(const id in SVI){const c=SVI[id];TN[id]={en:c.en,ar:c.ar};BGD[id]=c.bg;MAT[id]=1;NEED[id]=c.need;SUG[id]={lib:'',sfx:c.sug};ORDER.push(id);c.ui.forEach(k=>FS.push(['brand','editorial',k,'text',id]))}
Object.assign(L.en,{f_svBoard:'Title on the picture',f_svDate:'Date',f_svWords:'Bar words (·)',f_svWord:'The repeated word',f_svTag:'Three small words (·)'});
Object.assign(L.ar,{f_svBoard:'العنوان على الصورة',f_svDate:'التاريخ',f_svWords:'كلمات الشريط (·)',f_svWord:'الكلمة المتكررة',f_svTag:'الكلمات الصغيرة الثلاث (·)'});
