/* ======================================================================
   Five templates rebuilt 1:1 from Haitham's reference reels (Dec 2026).
   Every cut, slot, rectangle and timing below was measured frame by frame from the references.
   No added sound effects, no grain: each one plays its own reference music only.
   ctCut     Center Cuts    230f @30  hard cuts, 2-frame flicker → 4–8 frame → long holds
   psFrame   Night Poster   453f @25  fast photo cuts, slow push-in, then a framed poster on a wall
                                      with a two-line note and a hand-drawn arrow
   imStack   Message Photos 913f @30  a messages photo carousel: 20 slots, one swipe every 45¼ frames
   gdFlick   Grid Flicker   187f @30  3×3 photo grid on light grey; tiles swap, then empty out
   scCollage Taped Collage  239f @24  five fixed card slots stack in turn on navy linen, clear in
                                      three blocks, logo fades in
   ====================================================================== */
Object.assign(DEF,{psLine1:'the moon from your night',psLine2:'get yours',psTitle:'THE NIGHT WE MET',psSub:'LISBON, PORTUGAL / 6th JUNE 2019',psWall:'#2d4560',
  imHead:'iMessage',imTime:'Today 3:20 PM',imCount:'20 Photos',gdBg:'#f1f1f1',scBg:'#2c3c52',scLogo:'#e6eaf0'});
for(const k of ['psLine1','psLine2','psTitle','psSub','psWall','imHead','imTime','imCount','gdBg','scBg','scLogo'])if(S[k]===undefined)S[k]=DEF[k];
const V5={};
function v5rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function v5seg(T,f){let r=T[0];for(const e of T){if(f<e[0])break;r=e}return r}

/* ---------- Center Cuts ---------- */
const CT_N=230,CT_CUT=[[0,0],[4,1],[6,2],[8,3],[10,4],[12,5],[14,6],[16,7],[18,8],[20,9],[22,10],[24,11],[26,12],[28,13],[30,14],[32,15],[34,16],[36,17],[40,18],
  [44,1],[50,3],[58,0],[68,2],[82,4],[96,5],[112,7],[126,6],[142,11],[158,9],[172,8],[186,10],[200,13],[212,16],[214,15]];
TPL.ctCut={fps:30,pv:.3,exact:1,clean:1,sz:'916',
  build(){const b=Bld();for(let f=0;f<CT_N;f++){const c=v5seg(CT_CUT,f);b.push({ph:'ct',t:f,sx:null},[mi(c[1])])}return b.T},
  draw(g,W,H,fr){coverZ(g,mi(v5seg(CT_CUT,fr.t)[1]),0,0,W,H,1,0,0)}};

/* ---------- Night Poster ---------- */
const PS_N=453,PS_CUT=[[0,0],[2,1],[3,2],[4,3],[5,4],[6,5],[7,6],[8,7],[10,8],[11,9],[12,5],[14,10],[15,11],[16,7],[18,6],[19,3],[20,7],[22,2],[23,1],[24,12],[25,7],[26,11],[27,13],[30,0],[33,14],[36,15],[41,16],[45,10],[47,5],[50,17],[54,18],[60,19],[66,15],[74,20],[82,18],[90,21],[98,22],[106,23],[114,24],[120,25],[124,26],[129,27],[133,28],[137,29],[141,30],[145,31],[149,32],[151,33],[154,9],[156,8],[158,13],[160,15],[162,14],[165,7],[166,16],[168,17],[169,18],[170,34],[172,20],[173,18],[174,21],[175,22],[176,35],[177,24],[178,25],[179,26],[180,27],[182,28],[183,29],[185,36],[186,32],[187,5],[189,2],[190,6],[191,7],[193,4],[194,3],[195,7],[197,10],[198,8],[199,12],[200,19],[201,0],[202,14],[203,15],[204,17],[205,18],[206,33],[207,18],[208,16],[210,7],[211,27],[213,13],[214,34],[215,37],[219,38],[222,39],[225,40],[230,41],[234,15],[238,21],[240,22],[242,42],[247,43],[253,44],[260,45],[267,46],[275,47],[284,48],[294,49],[298,50],[307,51],[315,52],[324,53],[330,54],[334,55],[339,56],[343,57],[347,58],[351,59],[355,37],[357,60],[360,61],[364,40],[365,41],[368,62],[370,39],[372,15],[374,42],[375,43],[376,44],[377,45],[378,46],[380,48],[381,49],[382,50],[384,51],[385,53],[386,54],[388,55],[389,56],[390,58],[392,59],[394,63],[395,64],[396,65]];
const PS_POST=427,PS_IMG=66;
TPL.psFrame={fps:25,pv:.95,exact:1,clean:1,sz:'916',
  build(){const b=Bld();for(let f=0;f<PS_N;f++)b.push({ph:'ps',t:f,sx:null},[mi(f>=PS_POST?PS_IMG:v5seg(PS_CUT,f)[1])]);return b.T},
  draw(g,W,H,fr){const f=fr.t,X=W/720,Y=H/1280;
    if(f<PS_POST){const m=mi(v5seg(PS_CUT,f)[1]);
      if(f<396){coverZ(g,m,0,0,W,H,1,0,0);return}
      /* last shot: slow push-in, then a fast bright push into the poster */
      const z=f<=424?1+.085*(f-396)/28:f===425?1.15:1.27,br=f<=424?0:f===425?.12:.32;
      coverZ(g,m,0,0,W,H,z,0,0);if(br){g.save();g.globalAlpha=br;g.fillStyle='#fff';g.fillRect(0,0,W,H);g.restore()}return}
    const k=f===427?1.42:f===428?1.18:f===429?1.05:1,fl=f===427?.28:f===428?.11:f===429?.03:0;
    g.save();if(f<429)g.filter='blur('+(f===427?3:1.4)*X+'px)';
    g.translate(W/2,H*.515);g.scale(k,k);g.translate(-W/2,-H*.515);
    /* wall */
    const wl=g.createLinearGradient(0,0,W,0);wl.addColorStop(0,mixHex(rfS('psWall'),'#ffffff',.08));wl.addColorStop(1,mixHex(rfS('psWall'),'#000000',.33));g.fillStyle=wl;g.fillRect(-W,-H,W*3,H*3);
    const wt=g.createLinearGradient(0,0,0,H);wt.addColorStop(0,'rgba(10,14,24,.22)');wt.addColorStop(.4,'rgba(10,14,24,0)');wt.addColorStop(1,'rgba(10,14,24,0)');g.fillStyle=wt;g.fillRect(-W,-H,W*3,H*3);
    const gl=g.createRadialGradient(360*X,1300*Y,0,360*X,1300*Y,330*X);gl.addColorStop(0,'rgba(236,150,92,.95)');gl.addColorStop(.35,'rgba(200,128,96,.5)');gl.addColorStop(1,'rgba(150,110,120,0)');g.fillStyle=gl;g.fillRect(-W,0,W*3,H*2);
    /* frame */
    g.save();g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=26*X;g.shadowOffsetY=10*Y;g.fillStyle='#1d2029';g.fillRect(27*X,210*Y,667*X,898*Y);g.restore();
    g.strokeStyle='rgba(255,255,255,.07)';g.lineWidth=2*X;g.strokeRect(28*X,211*Y,665*X,896*Y);
    coverZ(g,mi(PS_IMG),46*X,229*Y,629*X,861*Y,1,0,0);
    g.save();g.strokeStyle='rgba(212,180,120,.75)';g.lineWidth=Math.max(1,1.3*X);g.strokeRect(59.5*X,252.5*Y,603*X,816*Y);g.restore();
    const T=String(S.psTitle||'');if(T)rfTxt(g,T,360*X,870*Y,rfFit(g,T,520*X,23*X,500,'"Cormorant Garamond",serif',1.2*X),'#dcc495','center',500,'"Cormorant Garamond",serif',1.2*X);
    rfList('psSub','/').slice(0,2).forEach((s,i)=>rfTxt(g,s,360*X,(1018+i*11)*Y,8.6*X,'rgba(236,236,240,.92)','center',500,'"Inter",'+UI,.6*X));
    if(fl){g.globalAlpha=fl;g.fillStyle='#fff';g.fillRect(-W,-H,W*3,H*3);g.globalAlpha=1}
    g.restore();
    /* the note and the arrow (screen space) */
    if(f>=431){const ta=f===431?.35:1,IT='italic 500 ';
      g.save();g.globalAlpha=ta;g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=6*X;
      const l1=String(S.psLine1||''),l2=String(S.psLine2||'');
      if(l1)rfTxt(g,l1,360*X,125*Y,rfFit(g,l1,600*X,27*X,'italic 500','"Cormorant Garamond",serif'),bgi('#ffffff','#2d4560'),'center','italic 500','"Cormorant Garamond",serif');
      if(l2)rfTxt(g,l2,360*X,166*Y,rfFit(g,l2,420*X,43*X,'italic 500','"Cormorant Garamond",serif'),bgi('#ffffff','#2d4560'),'center','italic 500','"Cormorant Garamond",serif');
      g.restore()}
    const wi=bgi('#ffffff','#2d4560');
    /* on a light wall the arrow is dark, and turns white where it crosses the poster */
    if(f>=433)for(const pass of wi==='#ffffff'?[0]:[1,2]){const p=Math.min(1,(f-432)/5);g.save();if(pass){g.beginPath();g.rect(27*X,210*Y,667*X,898*Y);if(pass===1)g.rect(0,0,W,H);g.clip('evenodd')}g.strokeStyle=pass===2?'#ffffff':wi;g.lineWidth=3.6*X;g.lineCap='round';g.lineJoin='round';
      const P=[];for(let i=0;i<=60;i++){const t=i/60;let x,y;
        if(t<.62){const u=t/.62;x=cb(460,560,650,652,u);y=cb(177,170,232,380,u)}else{const u=(t-.62)/.38;x=cb(652,652,632,603,u);y=cb(380,468,520,548,u)}P.push([x*X,y*Y])}
      const n=Math.max(1,Math.round(60*p));g.beginPath();g.moveTo(P[0][0],P[0][1]);for(let i=1;i<=n;i++)g.lineTo(P[i][0],P[i][1]);g.stroke();
      if(f>=437){g.beginPath();g.moveTo(612*X,522*Y);g.lineTo(603*X,548*Y);g.lineTo(631*X,551*Y);g.stroke()}
      g.restore()}
    function cb(a,b,c,d,t){const s=1-t;return s*s*s*a+3*s*s*t*b+3*s*t*t*c+t*t*t*d}}};

/* ---------- Message Photos ---------- */
const IM_N=913,IM_SLOTS=20,IM_EMPTY=[13,14,15,16,17,18],IM_MID0=23,IM_PER=45.25,
  IM_P=[0,0,0,0,0,.002,.013,.019,.034,.042,.06,.073,.095,.117,.146,.176,.213,.252,.307,.355,.426,.485,.558,.615,.679,.721,.771,.804,.84,.866,.892,.91,.93,.942,.956,.965,.976,.981,.987,.992,.996,.998,1,1,1,1];
function imStep(d){const i=d+22;if(i<=0)return 0;if(i>=IM_P.length-1)return 1;const a=Math.floor(i),t=i-a;return IM_P[a]+(IM_P[a+1]-IM_P[a])*t}
function imOff(f){let s=0;for(let k=0;k<IM_SLOTS;k++)s+=imStep(f-(IM_MID0+IM_PER*k));return s}
function imImg(k){k=((k%IM_SLOTS)+IM_SLOTS)%IM_SLOTS;if(IM_EMPTY.includes(k))return -1;return k<13?k:13}
TPL.imStack={fps:30,pv:.02,exact:1,clean:1,sz:'916',
  build(){const b=Bld();for(let f=0;f<IM_N;f++){const s=imOff(f),c=Math.round(s),ids=[];for(let d=-1;d<=1;d++){const m=imImg(c+d);if(m>=0)ids.push(mi(m))}b.push({ph:'im',t:f,sx:null},ids)}return b.T},
  draw(g,W,H,fr){const f=fr.t,X=W/720,Y=H/1280,s=imOff(f),K=c=>bgi(c,'#000000');g.fillStyle=bgc('#000');g.fillRect(0,0,W,H);
    const base=Math.floor(s);
    for(let k=base-2;k<=base+3;k++){const m=imImg(k);if(m<0)continue;const d=k-s,a=Math.min(1,Math.abs(d)),sc=1-.05*a,cx=(360-d*592)*X,w=590*sc*X,h=786*sc*Y;
      if(cx+w/2<0||cx-w/2>W)continue;g.save();v5rr(g,cx-w/2,684*Y-h/2,w,h,26*X);g.clip();coverZ(g,mi(m),cx-w/2,684*Y-h/2,w,h,1,0,0);g.restore()}
    const SF='"Inter",'+UI;
    rfTxt(g,String(S.imHead||''),344*X,152*Y,22*X,K('#7c7c80'),'center',600,SF);
    rfTxt(g,String(S.imTime||''),343*X,182*Y,22*X,K('#7c7c80'),'center',500,SF);
    const ct=TXOFF?'':String(S.imCount||'');if(ct){g.save();g.font='600 '+20*X+'px '+SF;const tw=g.measureText(ct).width;g.restore();const rx=666*X,ix=rx-tw-21*X,iy=229*Y,q=6.6*X;
      g.fillStyle=K('#4d7fd1');[[0,0],[1,0],[0,1],[1,1]].forEach(([a,b])=>{v5rr(g,ix+a*(q+1.6*X),iy-q-.8*X+b*(q+1.6*X),q,q,1.4*X);g.fill()});
      rfTxt(g,ct,rx,iy,20*X,K('#4d7fd1'),'right',600,SF)}}};

/* ---------- Grid Flicker ---------- */
const GD_N=187,GD_X=[[0,230],[245,474],[491,720]],GD_Y=[[158,467],[486,792],[812,1119]],
  GD_EV=[[[0,0],[18,8],[41,0],[64,6],[88,9],[111,4],[172,-1]],[[0,1],[23,3],[46,4],[69,1],[93,0],[116,-1]],[[0,2],[21,7],[44,8],[66,0],[90,4],[113,6],[129,-1]],
    [[0,3],[6,10],[28,1],[51,2],[74,3],[96,-1]],[[0,4],[9,6],[32,11],[53,6],[78,5],[99,-1],[101,2],[120,11],[141,-1]],[[0,5],[4,9],[26,10],[48,3],[71,2],[94,-1]],
    [[0,6],[16,1],[39,9],[62,8],[86,7],[108,3],[142,0],[166,-1]],[[0,7],[14,2],[36,8],[58,9],[83,11],[106,10],[135,1],[158,-1]],[[0,8],[11,11],[34,4],[56,5],[81,10],[104,5],[126,8],[150,-1]]];
TPL.gdFlick={fps:30,pv:.12,exact:1,clean:1,sz:'916',
  build(){const b=Bld();for(let f=0;f<GD_N;f++){const ids=new Set();GD_EV.forEach(T=>{const m=v5seg(T,f)[1];if(m>=0)ids.add(mi(m))});b.push({ph:'gd',t:f,sx:null},[...ids])}return b.T},
  draw(g,W,H,fr){const f=fr.t,X=W/720,Y=H/1280;g.fillStyle=rfS('gdBg');g.fillRect(0,0,W,H);
    GD_EV.forEach((T,i)=>{const m=v5seg(T,f)[1];if(m<0)return;const c=GD_X[i%3],r=GD_Y[Math.floor(i/3)];coverZ(g,mi(m),c[0]*X,r[0]*Y,(c[1]-c[0])*X,(r[1]-r[0])*Y,1,0,0)})}};

/* ---------- Taped Collage ---------- */
const SC_N=239,SC_SLOT=[[110,530,720,1280],[0,306,516,1009],[225,65,720,672],[0,566,464,1280],[0,0,720,594]],
  SC_EV=[0,5,9,13,18,23,28,33,37,42,47,52,56,60,65,70,75,80,84,89,94,99,103,107,112,117,122,127,131,136,141,146,150,154,159,164,169,174,178,183,188],
  SC_CLR=[[193,226,0,720,586],[198,0,518,720,1280],[203,0,0,227,527]];
function scLinen(W,H){const k='scl|'+W+'x'+H+'|'+rfS('scBg');if(V5.lin&&V5.lin.k===k)return V5.lin;const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),r=rng(911);
  g.fillStyle=rfS('scBg');g.fillRect(0,0,W,H);const s=Math.max(1,W/720);
  for(let y=0;y<H;y+=2*s){g.fillStyle='rgba('+(r()<.5?'255,255,255':'0,0,0')+','+(.008+r()*.02)+')';g.fillRect(0,y,W,s)}
  for(let x=0;x<W;x+=2*s){g.fillStyle='rgba('+(r()<.5?'255,255,255':'0,0,0')+','+(.007+r()*.018)+')';g.fillRect(x,0,s,H)}
  for(let i=0;i<W*H/900;i++){g.fillStyle='rgba(255,255,255,'+(r()*.05)+')';g.fillRect(r()*W,r()*H,s*(1+r()*3),s)}
  c.k=k;V5.lin=c;return c}
TPL.scCollage={fps:24,pv:.4,exact:1,clean:1,sz:'916',
  build(){const b=Bld();for(let f=0;f<SC_N;f++){const ids=[];SC_EV.forEach((e,k)=>{if(e<=f&&k>=SC_EV.filter(x=>x<=f).length-5)ids.push(mi(k))});b.push({ph:'sc',t:f,sx:null},f<203?ids:[])}return b.T},
  draw(g,W,H,fr){const f=fr.t,X=W/720,Y=H/1280,lin=scLinen(W,H);g.drawImage(lin,0,0);
    if(f<203){let n=0;SC_EV.forEach(e=>{if(e<=f)n++});
      for(let k=Math.max(0,n-5);k<n;k++){const R=SC_SLOT[k%5],x=R[0]*X,y=R[1]*Y,w=(R[2]-R[0])*X,h=(R[3]-R[1])*Y;coverZ(g,mi(k),x,y,w,h,1,0,0);
        if(k%5===1){g.save();g.translate(246*X,292*Y);g.fillStyle='rgba(206,198,178,.88)';g.fillRect(-138*X,-42*Y,276*X,84*Y);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(-138*X,-42*Y,276*X,10*Y);g.restore()}}
      SC_CLR.forEach(c=>{if(f>=c[0]){g.save();g.beginPath();g.rect(c[1]*X,c[2]*Y,(c[3]-c[1])*X,(c[4]-c[2])*Y);g.clip();g.drawImage(lin,0,0);g.restore()}})}
    if(f>=208){const a=Math.min(1,(f-207)/11);kcMark(g,W/2,H*.5,W*.46,rfS('scLogo'),a,'',H*.07)}}};

BGP.psFrame='psWall';BGP.gdFlick='gdBg';BGP.scCollage='scBg';BGK.psFrame={psWall:['c']};BGK.gdFlick={gdBg:['c']};BGK.scCollage={scBg:['c'],scLogo:['i','#2c3c52']};MAT.ctCut=1;MAT.scCollage=f=>f.t<203;MAT.psFrame=f=>f.t<PS_POST;BGD.ctCut='#0b1a3a';BGD.psFrame='#2d4560';BGD.imStack='#000000';BGD.gdFlick='#f1f1f1';BGD.scCollage='#2c3c52';
SUG.ctCut={lib:'ctcut',sfx:'tap'};SUG.psFrame={lib:'psframe',sfx:'tap'};SUG.imStack={lib:'imstack',sfx:'tap'};SUG.gdFlick={lib:'gdflick',sfx:'tap'};SUG.scCollage={lib:'sccollage',sfx:'tap'};
NEED.ctCut=19;NEED.psFrame=67;NEED.imStack=14;NEED.gdFlick=12;NEED.scCollage=10;
{let at=ORDER.indexOf('vgGrid');for(const id of ['ctCut','psFrame','imStack','gdFlick','scCollage']){if(at>=0){ORDER.splice(++at,0,id)}else ORDER.push(id)}}
TN.ctCut={en:['Center Cuts','Hard cuts on the beat: a two-frame flicker through your photos, a few quick holds, then longer looks at each one.'],
  ar:['قطع المركز','قطعات حادة على الإيقاع: وميض سريع بين صورك كل إطارين، ثم وقفات قصيرة، ثم نظرة أطول على كل صورة.']};
TN.psFrame={en:['Night Poster','Fast cuts through your photos, a slow push-in, then a framed poster on a wall with a two-line note and a hand-drawn arrow.'],
  ar:['بوستر الليل','قطعات سريعة بين صورك، ثم اقتراب بطيء، وينتهي ببوستر في إطار على الجدار مع سطرين وسهم مرسوم باليد.']};
TN.imStack={en:['Message Photos','Your photos as a messages photo carousel: one swipe at a time across 20 slots, under the chat header.'],
  ar:['صور الرسائل','صورك كألبوم صور في محادثة رسائل: سحبة بعد سحبة عبر ٢٠ خانة تحت ترويسة المحادثة.']};
TN.gdFlick={en:['Grid Flicker','A 3×3 grid of your photos on light grey: tiles swap one by one, then empty out.'],
  ar:['شبكة الوميض','شبكة ٣×٣ من صورك على خلفية رمادية فاتحة: المربعات تتبدّل واحداً تلو الآخر ثم تختفي.']};
TN.scCollage={en:['Taped Collage','Photo cards stack in five set spots on navy linen, one taped, then clear away in three blocks and your logo fades in.'],
  ar:['كولاج مُلصق','بطاقات صور تتراكم في خمسة أماكن ثابتة على قماش كحلي، إحداها بشريط لاصق، ثم تُزال على ثلاث دفعات ويظهر شعارك.']};
TN.ctcut={en:['Center Cuts',''],ar:['قطع المركز','']};TN.psframe={en:['Night Poster',''],ar:['بوستر الليل','']};TN.imstack={en:['Message Photos',''],ar:['صور الرسائل','']};
TN.gdflick={en:['Grid Flicker',''],ar:['شبكة الوميض','']};TN.sccollage={en:['Taped Collage',''],ar:['كولاج مُلصق','']};
LIB.push({k:'ctcut',n:'Center Cuts'},{k:'psframe',n:'Night Poster'},{k:'imstack',n:'Message Photos'},{k:'gdflick',n:'Grid Flicker'},{k:'sccollage',n:'Taped Collage'});
FS.push(['brand','editorial','psLine1','text','psFrame'],['brand','editorial','psLine2','text','psFrame'],['brand','editorial','psTitle','text','psFrame'],['brand','editorial','psSub','text','psFrame'],['brand','colour','psWall','color','psFrame'],
  ['brand','editorial','imHead','text','imStack'],['brand','editorial','imTime','text','imStack'],['brand','editorial','imCount','text','imStack'],
  ['brand','colour','gdBg','color','gdFlick'],['brand','colour','scBg','color','scCollage'],['brand','colour','scLogo','color','scCollage']);
Object.assign(L.en,{f_psLine1:'Here: small line above the poster',f_psLine2:'Here: big line above the poster',f_psTitle:'Here: poster title',f_psSub:'Here: poster small print ( / between lines)',f_psWall:'Wall',
  f_imHead:'Here: chat name',f_imTime:'Here: chat time',f_imCount:'Here: photo count',f_gdBg:'Background',f_scBg:'Linen',f_scLogo:'Logo'});
Object.assign(L.ar,{f_psLine1:'هنا السطر الصغير فوق البوستر',f_psLine2:'هنا السطر الكبير فوق البوستر',f_psTitle:'هنا عنوان البوستر',f_psSub:'هنا النص الصغير في البوستر ( / بين السطور)',f_psWall:'لون الجدار',
  f_imHead:'هنا اسم المحادثة',f_imTime:'هنا وقت المحادثة',f_imCount:'هنا عدد الصور',f_gdBg:'الخلفية',f_scBg:'لون القماش',f_scLogo:'لون الشعار'});
