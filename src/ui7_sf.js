/* ======================================================================
   sfFolder 360  rebuilt from Haitham's reference reel (30 fps, 720 x 1280,
   frame numbers are the reference's own): a glass folder slides in, opens
   into a fan of five photos, then twelve photos jump out one by one, fill
   the page for a moment and drop back in. No words and no logo, as asked.
   ====================================================================== */
const SF_K=(a,f)=>{if(f<=a[0][0])return a[0].slice(1);const n=a.length;if(f>=a[n-1][0])return a[n-1].slice(1);let i=0;while(f>=a[i+1][0])i++;const p=a[i],q=a[i+1],t=(f-p[0])/(q[0]-p[0]);return p.slice(1).map((v,k)=>v+(q[k+1]-v)*t)};
/* the folder: top of the front, and how far the back stands above it */
const SF_TOP=[1141,1141,1141,1141,1083,952,839,742,660,593,538,495,463,440,425,418,416,420,427,436,447,459,470,477,482,484,485];
const SF_BACK=[[21,0],[22,9],[23,14],[24,20],[25,26],[26,30],[27,34],[28,37],[29,39],[30,41],[32,43],[34,45]];
const SF_SWELL=[[36,1],[38,1.012],[41,1.024],[44,1.03],[47,1.024],[50,1.01],[53,1]];
const SF_RING=[[6,0],[7,53],[8,105],[9,150],[10,187],[11,219],[12,253],[13,282],[14,302],[15,322],[16,337],[17,348],[18,356],[20,372]];
const SF_PILL=[[31,0],[32,.07],[33,.42],[34,.64],[35,.8],[36,.92],[37,1],[38,1.05],[40,1.04],[43,1]];
/* the first opening of the fan: photo -> frame, x, y, scale, angle */
const SF_OPEN={
  7:[[33,360,690,.29,0],[34,350,655,.31,-1],[35,326,628,.335,-2.6],[36,291,597,.352,-5],[37,255,564,.376,-8.3],[38,225,536,.392,-10.5],[39,201,513,.402,-12.4],[40,180,494,.405,-13.6],[41,165,482,.407,-14.8],[42,156,475,.41,-15.8],[43,150,472,.411,-16.3],[44,149,474,.411,-16.4],[45,149,480,.411,-16.4],[46,152,489,.41,-16.1],[47,157,500,.409,-15.8],[48,162,514,.409,-15.4],[49,168,529,.409,-15],[50,172,545,.41,-14.7],[51,176,558,.412,-14.5],[54,178,558,.414,-14.3]],
  10:[[35,360,690,.29,0],[36,374,664,.31,.8],[37,400,636,.33,2.4],[38,434,604,.352,4.7],[39,469,572,.372,7.1],[40,500,542,.393,9.9],[41,526,519,.406,11.7],[42,546,501,.414,13.2],[43,561,488,.42,14.4],[44,571,481,.424,15.2],[45,576,477,.427,15.7],[46,577,477,.427,15.9],[47,576,481,.426,15.9],[48,573,489,.424,15.8],[49,568,500,.421,15.5],[50,563,513,.418,15.2],[51,557,529,.416,14.8],[52,553,545,.415,14.5],[53,551,560,.415,14.4]],
  6:[[37,360,690,.29,0],[38,352,664,.305,0],[39,335,636,.32,-.4],[40,315,608,.335,-1.1],[41,296,580,.35,-1.9],[42,281,555,.362,-2.8],[43,267,536,.372,-3.5],[44,257,521,.38,-4.1],[45,250,510,.386,-4.5],[46,246,503,.388,-4.8],[47,244,500,.388,-5],[48,244,500,.387,-5.1],[49,246,504,.385,-4.9],[50,248,511,.383,-4.8],[51,250,522,.381,-4.6],[52,253,535,.379,-4.4],[53,255,551,.377,-4.2],[54,256,566,.376,-4.1],[55,257,578,.375,-4],[56,257,582,.375,-4]],
  8:[[38,360,690,.29,0],[39,364,684,.3,0],[40,371,664,.316,0],[41,384,641,.329,.6],[42,406,611,.338,1.8],[43,424,584,.343,3.2],[44,438,561,.346,4.3],[45,449,542,.349,5],[46,458,527,.352,5.5],[47,464,516,.356,5.6],[48,468,509,.359,5.6],[49,471,506,.362,5.6],[50,471,507,.363,5.6],[51,470,513,.364,5.6],[52,468,522,.363,5.5],[53,465,534,.362,5.3],[54,463,548,.362,5.3],[55,461,564,.361,5.2],[56,460,582,.361,5.2],[57,460,594,.36,5.2]],
  11:[[41,360,690,.29,0],[42,360,655,.33,1],[43,360,618,.36,1.1],[44,361,580,.383,1.1],[45,361,544,.4,1.1],[46,362,512,.41,1],[47,363,485,.418,1],[48,364,464,.424,.8],[49,364,448,.426,.7],[50,364,438,.427,.7],[51,364,433,.427,.7],[52,364,434,.425,.7],[53,364,441,.423,.6],[54,364,452,.421,.6],[55,364,466,.419,.6],[56,364,483,.417,.6],[57,364,501,.415,.6],[58,364,519,.414,.5],[59,364,528,.414,.5]]};
const SF_W=(f,p,t)=>Math.cos(2*Math.PI*(f-t)/p);
/* where each fan photo rests, breathing very slightly */
const SF_REST={11:f=>[364,527+3*SF_W(f,108,82),.414,.3+.4*SF_W(f,121,58)],7:f=>[178,558.5-3.5*SF_W(f,108,75),.4145,-14.35+.65*SF_W(f,140,146)],10:f=>[550,563+3.5*SF_W(f,108,105),.4145,14.45+.7*SF_W(f,122,94)],6:f=>[257,582.5-3*SF_W(f,108,75),.376,-4.4+.3*SF_W(f,140,146)],8:f=>[460,594+3*SF_W(f,108,88),.36,5.4+.4*SF_W(f,112,85)]};
const SF_Z=[11,7,10,6,8];
/* one photo's jump, counted from its first frame above the folder; odd photos leave to the other side */
const SF_JUMP=[[-5,360,690,.33,0],[-4,360,645,.335,0],[-3,360,575,.343,0],[-2,360,475,.352,0],[-1,360,359,.365,0],[0,360,247,.383,0],[1,360,372,.615,0],[2,360,512,.847,0],[3,360,576,.953,0],[4,360,598,.989,0],[5,360,602,.997,0],[7,360,602,.999,0],[8,360,602,1,0],[14,360,602,1.008,0],[15,356,593,.992,-.2],[16,327,528,.879,-1.9],[17,284,430,.706,-4.4],[18,239,330,.531,-7],[19,208,261,.409,-8.9],[20,204,253,.384,-9]];
const SF_FALL=[[20,0],[21,.17],[22,.445],[23,.73],[24,.945],[25,1]];
const SF_N=12,SF_T=k=>74+18*k;
/* the fan gives a little each time a photo lands */
function sfGive(f){let v=0;for(let k=0;k<SF_N;k++){const r=f-SF_T(k);if(r>23&&r<33)v=Math.max(v,Math.min(1,(r-23)/2,(33-r)/3))}return v}
function sfSlot(i,f){const o=SF_OPEN[i];if(f<o[0][0])return null;if(f<o[o.length-1][0])return SF_K(o,f);const p=SF_REST[i](f),v=sfGive(f);if(v)p[0]+=(p[0]<340?-3:p[0]>380?3:0)*v,p[2]-=.003*v;return p}
function sfBig(k,f){const r=f-SF_T(k),m=k%2?-1:1;if(r<=-5)return null;
  if(r<=20){const p=SF_K(SF_JUMP,r);return[360+(p[0]-360)*m,p[1],p[2],p[3]*m]}
  const end=SF_OPEN[k]?sfSlot(k,f):[360,667,.33,0];if(r>=25)return SF_OPEN[k]?end:null;
  const a=[m>0?204:516,253,.384,-9*m],t=SF_K(SF_FALL,r)[0];return a.map((v,i)=>v+(end[i]-v)*t)}
/* which photos are behind the folder's front, back to front, and which are above it */
function sfScene(f){const back=[],fan=[],top=[];
  for(let k=0;k<SF_N;k++){const r=f-SF_T(k),p=r>-5&&r<25?sfBig(k,f):null;if(p){if(r>=1&&r<20)top.push([k,p]);else if(r<1||!SF_OPEN[k])back.push([k,p])}}
  for(const i of SF_Z){const r=f-SF_T(i);if(r>-5&&r<20)continue;const p=r>=20&&r<25?sfBig(i,f):sfSlot(i,f);if(p)fan.push([i,p])}
  top.sort((a,b)=>a[0]===b[0]?0:(f-SF_T(a[0])>=15?1:0)-(f-SF_T(b[0])>=15?1:0));
  return{back:back.concat(fan),top}}
function sfCard(g,U,V,k,p,plain){const w=558*p[2]*U,h=752*p[2]*V;g.save();g.translate(p[0]*U,(p[1]+2.5*p[2])*V);g.rotate(p[3]*Math.PI/180);
  if(!plain){g.save();g.shadowColor='rgba(30,14,34,.24)';g.shadowBlur=26*U;g.shadowOffsetY=9*U;g.fillStyle='#8c8790';rr(g,-w/2+1,-h/2+1,w-2,h-2,25*U);g.fill();g.restore()}
  rr(g,-w/2,-h/2,w,h,25*U);g.clip();coverZ(g,mi(k),-w/2,-h/2,w,h,1,0,0);g.restore()}
/* one colour drives the whole folder: every shade keeps its distance from the reference's purple */
Object.assign(DEF,{sfCol:'#582c60',sfBack:'#421c49',sfIcon:'#cdb868'});for(const k of['sfCol','sfBack','sfIcon'])if(S[k]===undefined)S[k]=DEF[k];
const SF_C0=[88,44,96];let SF_C=SF_C0,SF_BK='#421c49';
const sfT=(r,g,b,a)=>{let c=[r,g,b];if(SF_C!==SF_C0){const l=lumA(c)/lumA(SF_C0);c=l<1?SF_C.map(v=>v*(l>.5?1-(1-l)*(1-.55*lumA(SF_C)):l)):SF_C.map(v=>v+(255-v)*Math.min(1,(lumA([r,g,b])-lumA(SF_C0))/(1-lumA(SF_C0))))}return`rgba(${c.map(v=>Math.round(v))},${a==null?1:a})`};
function sfPaint(){const k=String(rfS('sfCol')).toLowerCase();SF_C=k===DEF.sfCol?SF_C0:rgbA(k).slice(0,3);SF_BK=rfS('sfBack')===DEF.sfBack?sfT(66,28,73):rfS('sfBack')}
function sfFront(g){g.beginPath();g.moveTo(148,521);g.bezierCurveTo(148,500,164,485,184,485);g.lineTo(312,485);g.bezierCurveTo(328,485,336,494,343,507);g.lineTo(355,529);g.bezierCurveTo(364,547,375,562,396,562);g.lineTo(536,562);g.bezierCurveTo(557,562,573,578,573,598);g.lineTo(573,762);g.bezierCurveTo(573,783,557,799,536,799);g.lineTo(184,799);g.bezierCurveTo(164,799,148,783,148,762);g.closePath()}
function sfPlate(g,bk){const y=485-bk;g.fillStyle=SF_BK;rr(g,162,y,396,799-y-20,34);g.fill()}
/* frosted glass without canvas filters, so every phone draws the same thing */
function sfGlass(g,sc,f,bk,sw){const q=4,X=130,Y=440,w=460,h=380,[a,ag]=tmp(41,w/q,h/q);ag.setTransform(1,0,0,1,0,0);ag.globalAlpha=1;ag.fillStyle='#f0ebe2';ag.fillRect(0,0,w/q,h/q);ag.setTransform(1/q,0,0,1/q,-X/q,-Y/q);sfPlate(ag,bk);
  ag.translate(360,642);ag.scale(1/sw,1/sw);ag.translate(-360,-642);sc.forEach(([k,p])=>sfCard(ag,1,1,k,p,1));ag.setTransform(1,0,0,1,0,0);
  let src=a,sW=w/q,sH=h/q;const step=(n,d)=>{const[c,cg]=tmp(n,w/d,h/d);cg.setTransform(1,0,0,1,0,0);cg.imageSmoothingEnabled=true;cg.imageSmoothingQuality='high';cg.globalAlpha=1;cg.drawImage(src,0,0,sW,sH,0,0,c.width,c.height);
    for(const[i,x,y]of[[2,1,0],[3,-1,0],[4,0,1],[5,0,-1]]){cg.globalAlpha=1/i;cg.drawImage(src,0,0,sW,sH,x,y,c.width,c.height)}cg.globalAlpha=1;src=c;sW=c.width;sH=c.height};
  step(42,8);step(43,10);step(44,8);step(45,4);step(46,2);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(src,X,Y,w,h)}
TPL.sfFolder={fps:30,pv:.19,exact:1,clean:1,pure:1,sz:'916',
  build(){const b=Bld();for(let f=0;f<360;f++){const s=sfScene(f),ids=new Set();s.back.concat(s.top).forEach(x=>ids.add(mi(x[0])));const j=(f-74)%18===0&&f>=74&&f<74+18*SF_N;b.push({ph:'sf',t:f,sx:f===4||f===35||j?'whoosh':null},[...ids])}return b.T},
  draw(g,W,H,fr){sfPaint();const f=fr.t,U=W/720,V=H/1280;const bgr=bgc('#f2eee4'),dk=lumA(rgbA(bgr))<.45;g.fillStyle=bgr;g.fillRect(0,0,W,H);
    /* the two pairs of rings draw themselves outwards */
    const rg=SF_K(SF_RING,f)[0];if(rg>0){g.save();g.scale(U,V);g.lineWidth=1.2;g.strokeStyle=dk?'rgba(255,255,255,.16)':'rgba(60,48,66,.17)';
      for(const[y,R,s]of[[313,426,-1],[451,517,-1],[974,512,1],[1113,430,1]]){const h=Math.asin(Math.min(1,rg*1.02/R)),c=y+s*R,m=s<0?Math.PI/2:-Math.PI/2;g.beginPath();g.arc(360,c,R,m-h,m+h);g.stroke()}g.restore()}
    const dy=(f<SF_TOP.length?SF_TOP[Math.floor(f)]:485)-485,bk=SF_K(SF_BACK,f)[0],sw=SF_K(SF_SWELL,f)[0],sc=sfScene(f);
    const hid=sc.top.some(([k])=>{const r=f-SF_T(k);return r>=4&&r<=15});
    const folder=fn=>{g.save();g.scale(U,V);g.translate(360,642+dy);g.scale(sw,sw);g.translate(-360,-642);fn();g.restore()};
    if(!hid)folder(()=>{const a=Math.max(0,Math.min(1,(f-21)/8));if(a>0){const c=a=>dk?`rgba(255,255,255,${a})`:sfT(92,48,100,a),k=dk?.05:.08,q=g.createLinearGradient(0,442-bk,0,830);q.addColorStop(0,c(k*a));q.addColorStop(.72,c(k*a));q.addColorStop(1,c(0));g.fillStyle=q;rr(g,131,442-bk,457,388+bk,50);g.fill()}
      g.save();g.shadowColor=sfT(66,22,72,.5);g.shadowBlur=34*U;g.shadowOffsetY=17*U;g.fillStyle=sfT(59,21,65);rr(g,156,600,409,196,36);g.fill();g.restore();sfPlate(g,bk)});
    sc.back.forEach(([k,p])=>sfCard(g,U,V,k,p));
    if(!hid)folder(()=>{
      g.save();sfFront(g);g.clip();sfGlass(g,sc.back,f,bk,sw);
      let q=g.createLinearGradient(0,485,0,800);q.addColorStop(0,sfT(178,134,190,.22));q.addColorStop(.62,sfT(150,96,160,.2));q.addColorStop(1,sfT(120,70,130,0));g.fillStyle=q;g.fillRect(140,480,440,325);
      q=g.createLinearGradient(0,485,0,800);[[0,'94,50,102',.1],[.2,'92,48,100',.24],[.38,'89,45,97',.52],[.5,'86,42,94',.74],[.58,'90,46,98',.95],[.64,'82,41,91',1],[.7,'78,37,85',1],[.81,'67,29,74',1],[1,'56,19,62',1]].forEach(([s,c,a])=>q.addColorStop(s,sfT(...c.split(',').map(Number),a)));g.fillStyle=q;g.fillRect(140,480,440,325);
      /* light caught by the two sides */
      {const[c,cg]=tmp(47,42,200);for(const s of[0,1]){cg.globalCompositeOperation='source-over';cg.clearRect(0,0,42,200);let t=cg.createLinearGradient(s?42:0,0,s?0:42,0);[[0,.36],[.2,.27],[.45,.13],[.7,.04],[1,0]].forEach(([p,a])=>t.addColorStop(p,`rgba(255,226,250,${a})`));cg.fillStyle=t;cg.fillRect(0,0,42,200);
        cg.globalCompositeOperation='destination-in';t=cg.createLinearGradient(0,0,0,200);t.addColorStop(0,'rgba(0,0,0,.8)');t.addColorStop(.55,'#000');t.addColorStop(.8,'rgba(0,0,0,.55)');t.addColorStop(1,'rgba(0,0,0,0)');cg.fillStyle=t;cg.fillRect(0,0,42,200);g.drawImage(c,s?531:148,s?562:485,42,s?122:199)}}
      /* the slow glint */
      const gx=(((f-57+62.75)%125.5+125.5)%125.5-62.75)*29+360;if(f>44&&gx>60&&gx<680){g.save();g.transform(1,0,-.32,1,0,0);const x=gx+.32*690;q=g.createLinearGradient(x-55,0,x+55,0);q.addColorStop(0,'rgba(255,224,196,0)');q.addColorStop(.5,'rgba(255,224,196,.17)');q.addColorStop(1,'rgba(255,224,196,0)');g.fillStyle=q;g.fillRect(x-55,480,110,330);g.restore()}
      sfFront(g);g.lineWidth=10;g.strokeStyle='rgba(255,214,250,.085)';g.stroke();g.restore();
      sfFront(g);g.lineWidth=1.5;q=g.createLinearGradient(148,485,573,799);q.addColorStop(0,'rgba(240,222,238,.8)');q.addColorStop(.3,'rgba(186,142,150,.7)');q.addColorStop(1,'rgba(176,130,92,.75)');g.strokeStyle=q;g.stroke();
      const s=SF_K(SF_PILL,f)[0];if(s>0){g.save();g.translate(487.5,746.5);g.scale(s,s);g.fillStyle=sfT(27,7,34);rr(g,-54.5,-17.5,109,35,17.5);g.fill();g.fillStyle=rfS('sfIcon');
        g.beginPath();g.moveTo(-39.5,-7.5);g.lineTo(-28.5,-7.5);g.lineTo(-28.5,8);g.lineTo(-34,3.6);g.lineTo(-39.5,8);g.closePath();g.fill();
        g.beginPath();g.arc(-11.5,-.4,7.6,0,Math.PI*2);g.fill();g.beginPath();g.moveTo(-18.8,-1);g.lineTo(-19.4,8);g.lineTo(-10,7);g.closePath();g.fill();
        g.beginPath();g.moveTo(11.8,8.2);g.bezierCurveTo(1,1,1.5,-7,7.5,-7);g.bezierCurveTo(10,-7,11.8,-5,11.8,-3.6);g.bezierCurveTo(11.8,-5,13.6,-7,16.1,-7);g.bezierCurveTo(22.1,-7,22.6,1,11.8,8.2);g.closePath();g.fill();
        g.beginPath();g.moveTo(43.5,-7.5);g.lineTo(28.5,-1);g.lineTo(35,1.2);g.lineTo(37.4,8);g.closePath();g.fill();g.restore()}});
    sc.top.forEach(([k,p])=>sfCard(g,U,V,k,p))}};
TN.sfFolder={en:['Glass Folder','A glass folder opens into a fan of photos, then each one jumps out to fill the page and drops back in.'],ar:['المجلد الزجاجي','مجلد زجاجي ينفتح على مروحة صور، ثم تقفز كل صورة لتملأ الشاشة وتعود إلى داخله.']};
BGD.sfFolder='#f2eee4';NEED.sfFolder=12;SUG.sfFolder={lib:'',sfx:'whoosh'};ORDER.push('sfFolder');{const e=FS.find(x=>x[2]==='lkTex');if(e)e[4]+=' sfFolder gxLens gxFlute gxCaps gxStack'}
['sfCol','sfBack','sfIcon'].forEach(k=>FS.push(['brand','colour',k,'color','sfFolder']));
Object.assign(L.en,{f_sfCol:'Folder',f_sfBack:'Inside of the folder',f_sfIcon:'Icons'});Object.assign(L.ar,{f_sfCol:'لون المجلد',f_sfBack:'داخل المجلد',f_sfIcon:'لون الأيقونات'});
