/* ======================================================================
   Three templates rebuilt from Haitham's reference reels (Dec 2026, set 2).
   tiles   Vellum Print (replaces the old "Vellum") — a print under two vellum sheets and a taped
           logo label: the label peels off, the sheets curl away, the print splits and its halves
           flip through your photos, a logo poster and a tagline, then everything folds back.
   pins    Grid Nine   (replaces the old "Pin grid") — a 3×3 grid on paper builds photo by photo
           in a snake order, holds, empties in the same order and builds again.
   caYear  Identity Year (new) — a white calendar page with six two-month slots; for each slot
           project cards flick by in stop motion, then the last one settles into its slot.
   ====================================================================== */
{const drop=id=>{for(let i=FS.length-1;i>=0;i--){const r=FS[i];if(typeof r[4]!=='string')continue;const ids=r[4].split(/\s+/);if(!ids.includes(id))continue;const left=ids.filter(x=>x!==id);if(left.length)r[4]=left.join(' ');else FS.splice(i,1)}};
  drop('tiles');drop('pins');if(typeof IMGMAP!=='undefined'){delete IMGMAP.tiles;delete IMGMAP.pins}}
Object.assign(DEF,{vlTag:'made for motion',vlFoot:'made in riyadh / out now',vlPaper:'#e3dccf',vlInk:'#25224a',vlPoster:'#d9dbe0',
  pnBg:'#e9e7e1',pnNext:false,
  caTitle:'Motion Reel Studio',caYear:'2026',caHandle:'@motionreelstudio',caMonths:'january - february / march - april / may - june / july - august / september - october / november - december',
  caShort:'jan - feb / mar - apr / may - june / july - aug / sept - oct / nov - dec',caBg:'#fbfbfb',caInk:'#1a1a1a'});
for(const k of ['vlTag','vlFoot','vlPaper','vlInk','vlPoster','pnBg','pnNext','caTitle','caYear','caHandle','caMonths','caShort','caBg','caInk'])if(S[k]===undefined)S[k]=DEF[k];

/* ---------- page-curl helpers: clip a convex polygon by a half-plane, reflect across a line ---------- */
function kdClip(poly,M,n,keep){const out=[],side=p=>((p[0]-M[0])*n[0]+(p[1]-M[1])*n[1])*keep;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],sa=side(a),sb=side(b);if(sa>=0)out.push(a);if((sa>=0)!==(sb>=0)){const t=sa/(sa-sb);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return out}
function kdPath(g,P){g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath()}
/* peel a rect sheet: corner c0 travels toward dir by t (0..1). drawSheet(clipPath) draws the sheet face. */
function kdPeel(g,R,c0,to,t,drawSheet,U,cols){const rect=[[R[0],R[1]],[R[0]+R[2],R[1]],[R[0]+R[2],R[1]+R[3]],[R[0],R[1]+R[3]]];
  if(t<=0.001){g.save();kdPath(g,rect);g.clip();drawSheet();g.restore();return}
  const P=[c0[0]+(to[0]-c0[0])*t,c0[1]+(to[1]-c0[1])*t],M=[(c0[0]+P[0])/2,(c0[1]+P[1])/2];let n=[P[0]-c0[0],P[1]-c0[1]];const l=Math.hypot(n[0],n[1])||1;n=[n[0]/l,n[1]/l];
  const kept=kdClip(rect,M,n,1),gone=kdClip(rect,M,n,-1);
  if(kept.length>2){g.save();kdPath(g,kept);g.clip();drawSheet();g.restore()}
  if(gone.length>2){const F=gone.map(p=>{const d=(p[0]-M[0])*n[0]+(p[1]-M[1])*n[1];return[p[0]-2*d*n[0],p[1]-2*d*n[1]]});
    g.save();g.shadowColor='rgba(40,30,20,.28)';g.shadowBlur=U*.05;g.shadowOffsetX=-n[0]*U*.01;g.shadowOffsetY=-n[1]*U*.01;const gr=g.createLinearGradient(M[0],M[1],M[0]+n[0]*l*.5,M[1]+n[1]*l*.5);
    cols=cols||['rgba(232,228,220,.97)','rgba(250,248,244,.97)','rgba(214,208,198,.96)'];gr.addColorStop(0,cols[0]);gr.addColorStop(.25,cols[1]);gr.addColorStop(1,cols[2]);g.fillStyle=gr;kdPath(g,F);g.fill();g.restore()}}

/* ====================== tiles — Vellum Print ====================== */
const VL_FLIP0=85,VL_EV=24,VL_STEP=6;
const vlSeam=H=>H*.485;
TPL.tiles={fps:30,pv:.42,exact:1,clean:1,sz:'916',
  build(){const b=Bld();for(let f=0;f<304;f++){const ids=[mi(0)];let sx=null;
      if(f===3)sx='paper';else if(f===15||f===34||f===52||f===236||f===248||f===269)sx='paper';else if(f>=VL_FLIP0&&f<VL_FLIP0+VL_EV*VL_STEP&&(f-VL_FLIP0)%VL_STEP===0)sx='tap';
      if(f>=VL_FLIP0){const st=vlState(f);[st.t,st.b].forEach(k=>{if(k>0)ids.push(mi(k))})}
      b.push({ph:'vl',t:f,sx},ids)}return b.T},
  draw(g,W,H,fr){const f=fr.t,U=rfU(W,H),SY=vlSeam(H);
    if(f<3){g.fillStyle='#000';g.fillRect(0,0,W,H);return}
    const PR=[W*.07,H*.175,W*.86,H*.685];
    const paper=(gg,w,h)=>{const c=rfS('vlPaper'),gr=gg.createLinearGradient(0,0,w,h);gr.addColorStop(0,mixHex(c,'#ffffff',.25));gr.addColorStop(.6,c);gr.addColorStop(1,mixHex(c,'#000000',.08));gg.fillStyle=gr;gg.fillRect(0,0,w,h)};
    const print=(gg,w,h,sh)=>{const x=w*.07,y=h*.175,pw=w*.86,ph=h*.685,u=Math.min(w,h*.5625);gg.save();if(sh){gg.shadowColor='rgba(40,30,20,.22)';gg.shadowBlur=u*.025;gg.shadowOffsetY=u*.008}gg.fillStyle='#ece7dd';gg.fillRect(x,y,pw,ph);gg.restore();
      const bd=u*.012;coverZ(gg,mi(0),x+bd,y+bd,pw-bd*2,ph-bd*2,1.02,0,0)};
    const base=()=>{paper(g,W,H);print(g,W,H,true)};
    /* frosted copy of the base scene for the vellum */
    const frost=()=>{const k='vlf'+W+'x'+H+'|'+(fr.t>>1);let c=KCC.vlFrost;if(!c||c.w0!==W||c.h0!==H){c=document.createElement('canvas');c.width=Math.max(40,Math.round(W/6));c.height=Math.max(70,Math.round(H/6));c.w0=W;c.h0=H;KCC.vlFrost=c}
      if(c.k!==k){let t=KCC.vlTmp;if(!t)t=KCC.vlTmp=document.createElement('canvas');t.width=c.width;t.height=c.height;const tg=t.getContext('2d');tg.setTransform(c.width/W,0,0,c.height/H,0,0);paper(tg,W,H);print(tg,W,H,false);tg.setTransform(1,0,0,1,0,0);const cg=c.getContext('2d');cg.filter='blur('+Math.max(2,c.width/28)+'px)';cg.drawImage(t,0,0);cg.filter='none';c.k=k}
      g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(c,0,0,W,H);g.fillStyle='rgba(236,233,226,.6)';g.fillRect(0,0,W,H);g.restore()};
    const sheet=()=>frost();
    const tape=a=>{g.save();g.globalAlpha*=a;g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,SY-H*.007,W,H*.014);g.fillStyle='rgba(255,255,255,.55)';g.fillRect(0,SY-H*.007,W,U*.0025);g.restore()};
    const label=p=>{if(p>=1)return;const cx=W*.5,cy=SY+H*.004,lw=W*.3,lh=H*.05;g.save();g.translate(cx,cy);g.rotate(-.12);
      if(p<.5){const s=1-p*1.8;g.translate(lw/2,0);g.scale(Math.max(.05,s),1);g.translate(-lw/2,0);g.shadowColor='rgba(40,30,20,.25)';g.shadowBlur=U*(.01+p*.04);g.shadowOffsetY=U*(.004+p*.02);
        g.fillStyle='#ece6d8';g.fillRect(-lw/2,-lh/2,lw,lh);g.shadowColor='transparent';kcMark(g,0,0,lw*.78,rfS('vlInk'),1,'',lh*.62);if(p>.05){const gr=g.createLinearGradient(-lw/2,0,lw/2,0);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.4,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(-lw/2,-lh/2,lw,lh)}}
      else{const q=(p-.5)/.5,s=lh*1.1;g.translate(lw*.45+q*W*.12,q*H*.12);g.rotate(q*1.6);g.globalAlpha=1-Math.max(0,q-.6)/.4;g.shadowColor='rgba(40,30,20,.3)';g.shadowBlur=U*.02;g.shadowOffsetY=U*.015;
        const gr=g.createLinearGradient(-s/2,0,s/2,0);gr.addColorStop(0,'#ffffff');gr.addColorStop(1,'#d8d2c6');g.fillStyle=gr;g.beginPath();g.moveTo(-s/2,-s/2);g.quadraticCurveTo(0,-s*.7,s/2,-s/2);g.lineTo(s/2,s/2);g.quadraticCurveTo(0,s*.3,-s/2,s/2);g.closePath();g.fill()}
      g.restore()};
    const topR=[0,0,W,SY],botR=[0,SY,W,H-SY];
    const sheets=(tt,tb)=>{if(tb<1)kdPeel(g,botR,[0,H],[W*1.15,SY-H*.3],tb,sheet,U);if(tt<1)kdPeel(g,topR,[0,SY],[W*.85,-H*.55],tt,sheet,U)};
    const E=(a,b)=>kcE((f-a)/(b-a));
    /* 0: covered, label on */
    if(f<VL_FLIP0||f>=VL_FLIP0+VL_EV*VL_STEP){base();
      let tt,tb,lp;
      if(f<VL_FLIP0){lp=f<15?0:f<27?(f-15)/12:1;tt=f<34?0:f<=40?E(34,41):1;tb=f<52?0:f<=62?E(52,63):1}
      else{lp=f<269?1:f<284?1-(f-269)/15:0;tb=f<236?1:f<248?1-E(236,248):0;tt=f<248?1:f<257?1-E(248,257):0}
      if(tt<1||tb<1)sheets(tt>=1?1:tt,tb>=1?1:tb);
      if(tt<.02&&tb<.02)tape(1);label(lp);
      if(f>=79&&f<VL_FLIP0)vlSeamLine(g,W,H,SY,U,(f-79)/6);
      kcGrain(g,W,H,f,.18);return}
    /* flip phase: halves switch through the photos */
    const st=vlState(f);
    [['t',0,SY],['b',SY,H-SY]].forEach(([h,y,hh])=>{g.save();g.beginPath();g.rect(0,y,W,hh);g.clip();vlFace(g,W,H,U,st[h],base);g.restore()});
    vlSeamLine(g,W,H,SY,U,1);kcGrain(g,W,H,f,.18)}};
/* which picture each half shows: 0 = the print on paper; events alternate bottom, top */
function vlState(f){let t=0,b=0;const n=Math.min(VL_EV,Math.floor((f-VL_FLIP0)/VL_STEP)+1);for(let i=0;i<n;i++){const k=i>=VL_EV-2?0:Math.floor(i/2)+1;if(i%2===0)b=k;else t=k}return{t,b}}
function vlSeamLine(g,W,H,SY,U,a){g.save();g.globalAlpha=Math.max(0,Math.min(1,a));g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,SY,W,U*.005);g.fillStyle='rgba(255,255,255,.75)';g.fillRect(0,SY-U*.002,W,U*.0025);g.restore()}
function vlFace(g,W,H,U,k,base){if(k===0){base();return}
  if(k===3){g.fillStyle=rfS('vlPoster');g.fillRect(0,0,W,H);g.save();g.translate(W*.5,H*.5);g.rotate(-Math.PI/2);kcMark(g,0,0,H*.78,rfS('vlInk'),1,'',W*.42);g.restore();return}
  coverZ(g,mi(k),0,0,W,H,1.03,0,0);
  if(k===6)rfTxt(g,rfS('vlTag'),W/2,H*.86,U*.032,'#f3efe6','center',400,'"Instrument Serif",serif');
  if(k===10){const L=rfList('vlFoot','/');rfTxt(g,L[0]||'',W*.3,H*.78,U*.022,'#e9e3d6','center',400,'"Instrument Serif",serif');rfTxt(g,L[1]||'',W*.7,H*.78,U*.022,'#e9e3d6','center',400,'"Instrument Serif",serif')}}
BGD.tiles='#e3dccf';SUG.tiles={lib:'vellum',sfx:'paper'};NEED.tiles=11;

/* ====================== pins — Grid Nine ====================== */
const PN_ORD=[0,1,2,5,4,3,6,7,8],PN_T=[0,6,10,14,20,24,30,34,38];
TPL.pins={fps:30,pv:.3,exact:1,clean:1,sz:'916',
  build(){const b=Bld();for(let f=0;f<192;f++){const st=pnState(f),ids=[];st.on.forEach((on,i)=>{if(on)ids.push(mi(st.set*9+i))});
      const ev=PN_T.some(t=>t===f||t+96===f||t+134===f);b.push({ph:'pn',t:f,sx:ev?'tap':null},ids)}return b.T},
  draw(g,W,H,fr){const st=pnState(fr.t),U=rfU(W,H);g.fillStyle=rfS('pnBg');g.fillRect(0,0,W,H);
    const x0=W*84/720,cw=W*179/720,gx=W*8/720,y0=H*287/1280,ch=H*233/1280,gy=H*6/1280;
    st.on.forEach((on,i)=>{if(!on)return;const c=i%3,r=Math.floor(i/3);coverZ(g,mi(st.set*9+i),x0+c*(cw+gx),y0+r*(ch+gy),cw,ch,1.02,0,0)});kcGrain(g,W,H,fr.t,.12)}};
function pnState(f){const on=Array(9).fill(false);let set=0;const add=(t0)=>PN_ORD.forEach((cell,k)=>{if(f>=t0+PN_T[k])on[cell]=true});
  if(f<96)add(0);else if(f<134){PN_ORD.forEach((cell,k)=>{on[cell]=f<96+PN_T[k]})}else{add(134);if(S.pnNext)set=1}return{on,set}}
BGD.pins='#e9e7e1';SUG.pins={lib:'grid9',sfx:'tap'};NEED.pins=9;

/* ====================== caYear — Identity Year ====================== */
const CA_ST=[0,67,142,218,272,323,410];
TPL.caYear={fps:30,pv:.97,exact:1,clean:1,sz:'916',
  build(){const b=Bld();for(let f=0;f<424;f++){const st=caState(f),ids=[];st.done.forEach(p=>ids.push(mi(p)));if(st.card)ids.push(st.card.m);
      b.push({ph:'ca',t:f,sx:st.card&&st.card.j0?(st.card.last?'thump':'tick'):null},ids)}return b.T},
  draw(g,W,H,fr){const st=caState(fr.t),U=rfU(W,H),ink=rfS('caInk'),MONO='"IBM Plex Mono",monospace',X=v=>W*v/720,Y=v=>H*v/1280;
    g.fillStyle=rfS('caBg');g.fillRect(0,0,W,H);
    rfTxt(g,rfS('caTitle'),X(54),Y(172),U*.0225,ink,'left',400,MONO);rfTxt(g,rfS('caHandle'),X(627),Y(189),U*.0225,ink,'right',400,MONO);rfTxt(g,rfS('caYear'),X(301),Y(215),U*.0225,ink,'center',400,MONO);
    const M=rfList('caMonths','/');for(let p=0;p<6;p++){const c=caCell(p,W,H);rfTxt(g,M[p]||'',c[0],c[1]-Y(15),U*.0195,ink,'left',400,MONO)}
    st.done.forEach(p=>{const c=caCell(p,W,H);coverZ(g,mi(p),c[0],c[1],c[2],c[3],1.02,0,0)});
    if(st.card){const r=st.card.r(W,H);coverZ(g,st.card.m,r[0],r[1],r[2],r[3],1.02,0,0);
      if(!st.card.last){const S2=rfList('caShort','/');g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=U*.012;rfTxt(g,S2[st.card.p]||'',r[0]+r[2]/2,r[1]+r[3]/2,U*.03,'#ffffff','center',300,'"Inter",'+UI);g.restore()}}
    kcGrain(g,W,H,fr.t,.06)}};
function caCell(p,W,H){const c=p%2,r=Math.floor(p/2);return[W*(c?385:54)/720,H*(281+r*320)/1280,W*281/720,H*210/1280]}
function caState(f){const done=[];let card=null;
  for(let p=0;p<6;p++){const a=CA_ST[p],z=CA_ST[p+1];if(f>=z){done.push(p);continue}if(f<a)break;
    const n=Math.max(2,Math.floor((z-a)/4)),j=Math.min(n-1,Math.floor((f-a)/4)),last=j===n-1;
    if(last){done.push(p);card={p,j,last:true,j0:(f-a)%4===0&&f-a===j*4,m:mi(p),r:(W,H)=>caCell(p,W,H)};card=null;
      if(f-a===j*4)card={p,j,last:true,j0:true,m:mi(p),r:(W,H)=>caCell(p,W,H)};break}
    const r=rng(p*97+j*13+5),rr=[r(),r(),r(),r(),r()];
    card={p,j,last:false,j0:(f-a)%4===0,m:mi(6+((p*5+j*7)%23)),r:(W,H)=>{const c=caCell(p,W,H);let w=W*(.42+rr[0]*.5),h=w*(.62+rr[1]*.7);if(h>H*.42){h=H*.42;w=Math.min(w,h/.62)}
      let cx=c[0]+c[2]/2+(rr[2]-.5)*W*.3,cy=c[1]+c[3]/2+(rr[3]-.5)*H*.1;cx=Math.max(w*.35,Math.min(W-w*.35,cx));return[cx-w/2,cy-h/2,w,h]}};break}
  return{done,card}}
BGD.caYear='#fbfbfb';SUG.caYear={lib:'year',sfx:'tick'};NEED.caYear=12;
{const i=ORDER.indexOf('rfPad');if(i>=0)ORDER.splice(i+1,0,'caYear');else ORDER.push('caYear')}

TN.tiles={en:['Vellum Print','A print under two vellum sheets and a taped logo label: the label peels off, the sheets curl away, the halves flip through your photos, a logo poster and a tagline, then everything folds back.'],
  ar:['طبعة الورق الشفاف','طبعة تحت ورقتين شفافتين وملصق شعار: الملصق ينتزع، الورقتان تنطويان، ثم يتقلّب نصفا الصورة بين صورك وملصق الشعار وعبارتك، ويعود كل شيء مكانه.']};
TN.pins={en:['Grid Nine','A 3×3 grid on paper builds photo by photo, holds, empties in the same order and builds again.'],ar:['شبكة التسعة','شبكة 3×3 على الورق تُبنى صورةً صورة، تثبت، ثم تُفكّ بنفس الترتيب وتُبنى من جديد.']};
TN.caYear={en:['Identity Year','A white calendar page with six two-month slots: project cards flick by in stop motion, then the last one settles into its slot.'],ar:['سنة الهوية','صفحة تقويم بيضاء بستة خانات لكل شهرين: بطاقات المشاريع تتقلّب بحركة إيقافية ثم تستقر آخرها في خانتها.']};
TN.vellum={en:['Vellum',''],ar:['الورق الشفاف','']};TN.grid9={en:['Grid Nine',''],ar:['شبكة التسعة','']};TN.year={en:['Identity Year',''],ar:['سنة الهوية','']};
LIB.push({k:'vellum',n:'Vellum'},{k:'grid9',n:'Grid Nine'},{k:'year',n:'Identity Year'});
FS.push(['brand','editorial','vlTag','text','tiles'],['brand','editorial','vlFoot','text','tiles'],['brand','colour','vlPaper','color','tiles'],['brand','colour','vlInk','color','tiles'],['brand','colour','vlPoster','color','tiles'],
  ['brand','colour','pnBg','color','pins'],['brand','colour','pnNext','check','pins'],
  ['brand','editorial','caTitle','text','caYear'],['brand','editorial','caYear','text','caYear'],['brand','editorial','caHandle','text','caYear'],['brand','editorial','caMonths','text','caYear'],['brand','editorial','caShort','text','caYear'],
  ['brand','colour','caBg','color','caYear'],['brand','colour','caInk','color','caYear']);
Object.assign(L.en,{f_vlTag:'Here: tagline on a photo',f_vlFoot:'Here: two small lines ( / between)',f_vlPaper:'Paper',f_vlInk:'Logo ink',f_vlPoster:'Logo poster',f_pnBg:'Paper',f_pnNext:'Second build uses the next nine photos',
  f_caTitle:'Here: title',f_caYear:'Here: year',f_caHandle:'Here: handle',f_caMonths:'Here: six slot labels ( / between)',f_caShort:'Here: short labels on the cards ( / between)',f_caBg:'Page',f_caInk:'Ink'});
Object.assign(L.ar,{f_vlTag:'هنا العبارة على الصورة',f_vlFoot:'هنا سطران صغيران ( / بينهما)',f_vlPaper:'الورق',f_vlInk:'لون الشعار',f_vlPoster:'خلفية ملصق الشعار',f_pnBg:'الورق',f_pnNext:'البناء الثاني بالصور التسع التالية',
  f_caTitle:'هنا العنوان',f_caYear:'هنا السنة',f_caHandle:'هنا الحساب',f_caMonths:'هنا عناوين الخانات الست ( / بينها)',f_caShort:'هنا العناوين القصيرة على البطاقات ( / بينها)',f_caBg:'الصفحة',f_caInk:'لون الحبر'});
