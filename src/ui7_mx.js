/* ======================================================================
   Brand Mockups — original 3D scenes (rendered in Blender for this tool) where your logo or photo is
   printed onto a real surface: it follows the surface's perspective and curvature (mesh warp) and
   picks up the scene's light, shadows and paper texture (multiply). Lit scenes (the city billboard)
   switch from OFF to ON with a flicker, glow and light spill. Every mockup is a short video with a
   slow camera push, and its last frame is the still photo.
   ====================================================================== */
Object.assign(DEF,{mxSrc:'logo',mxFill:'#ffffff',mxPad:58,mxLit:true,mxMove:true,mxTint:false,mxInk:'#111111'});
for(const k of ['mxSrc','mxFill','mxPad','mxLit','mxMove','mxTint','mxInk'])if(S[k]===undefined)S[k]=DEF[k];
const MXC={},MXI={};
function mxImg(id){if(MXI[id])return MXI[id].ok?MXI[id]:null;const im=new Image();MXI[id]=im;im.onload=()=>{im.ok=1;if(typeof draw==='function'){draw();if(typeof galDraw==='function')galDraw()}};im.src='fx/mx_'+id+'.jpg';return null}
/* the artwork that gets printed: fill colour + logo (contained) or a photo (cover) */
function mxArt(sc,fr){const asp=sc.asp,aw=1200,ah=Math.max(120,Math.min(2400,Math.round(aw/asp)));
  const src=S.mxSrc==='photo'?'p'+fr.m:'l';const lg=src==='l'?mxLogo():null;
  const key=[aw,ah,src,S.mxFill,S.mxPad,S.mxTint,S.mxInk,lg?(lg.__k||(lg.__k=Math.random().toString(36).slice(2))):'',S.mxSrc==='photo'&&typeof tAt==='function'?'':''].join('|');
  let c=MXC['art|'+sc.id];if(!c){c=document.createElement('canvas');MXC['art|'+sc.id]=c}
  if(c.k===key&&S.mxSrc!=='photo')return c;c.width=aw;c.height=ah;const g=c.getContext('2d');g.fillStyle=rfS('mxFill');g.fillRect(0,0,aw,ah);
  if(S.mxSrc==='photo'){coverZ(g,fr.m,0,0,aw,ah,1,0,0)}
  else if(lg){const p=Math.max(.1,Math.min(1,(+S.mxPad||58)/100)),bw=aw*p,bh=ah*p,iw=lg.naturalWidth||lg.width,ih=lg.naturalHeight||lg.height,k=Math.min(bw/iw,bh/ih);
    let src2=lg;if(S.mxTint){const t=document.createElement('canvas');t.width=iw;t.height=ih;const tg=t.getContext('2d');tg.drawImage(lg,0,0);tg.globalCompositeOperation='source-in';tg.fillStyle=rfS('mxInk');tg.fillRect(0,0,iw,ih);src2=t}
    g.drawImage(src2,(aw-iw*k)/2,(ah-ih*k)/2,iw*k,ih*k)}
  c.k=key;return c}
/* logo source: uploaded logo, the default mark (black on light fills, white on dark), or the text wordmark */
function mxLogo(){const light=(()=>{const h=rfS('mxFill'),r=parseInt(h.slice(1,3),16),g2=parseInt(h.slice(3,5),16),b=parseInt(h.slice(5,7),16);return .299*r+.587*g2+.114*b>140})();
  if(logoImg&&isDefLogo())return light?(YMBK||logoImg):(YML||logoImg);if(logoImg)return logoImg;const a=logoArt(light?'#111111':'#ffffff');return a?a.c:null}
/* affine-textured triangle */
function mxTri(g,img,s0,s1,s2,d0,d1,d2){const den=(s1[0]-s0[0])*(s2[1]-s0[1])-(s2[0]-s0[0])*(s1[1]-s0[1]);if(Math.abs(den)<1e-9)return;
  const cx=(d0[0]+d1[0]+d2[0])/3,cy=(d0[1]+d1[1]+d2[1])/3,ex=p=>{const dx=p[0]-cx,dy=p[1]-cy,l=Math.hypot(dx,dy)||1;return[p[0]+dx/l*1.2,p[1]+dy/l*1.2]};const D0=ex(d0),D1=ex(d1),D2=ex(d2);
  g.save();g.beginPath();g.moveTo(D0[0],D0[1]);g.lineTo(D1[0],D1[1]);g.lineTo(D2[0],D2[1]);g.closePath();g.clip();
  const a=((d1[0]-d0[0])*(s2[1]-s0[1])-(d2[0]-d0[0])*(s1[1]-s0[1]))/den,b=((d1[1]-d0[1])*(s2[1]-s0[1])-(d2[1]-d0[1])*(s1[1]-s0[1]))/den,
    c=((d2[0]-d0[0])*(s1[0]-s0[0])-(d1[0]-d0[0])*(s2[0]-s0[0]))/den,d=((d2[1]-d0[1])*(s1[0]-s0[0])-(d1[1]-d0[1])*(s2[0]-s0[0]))/den;
  g.transform(a,b,c,d,d0[0]-a*s0[0]-c*s0[1],d0[1]-b*s0[0]-d*s0[1]);g.drawImage(img,0,0);g.restore()}
function mxWarp(g,art,pts,gw,gh){const aw=art.width,ah=art.height,P=(i,j)=>pts[j*(gw+1)+i],A=(i,j)=>[i/gw*aw,j/gh*ah];
  for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){mxTri(g,art,A(i,j),A(i+1,j),A(i+1,j+1),P(i,j),P(i+1,j),P(i+1,j+1));mxTri(g,art,A(i,j),A(i+1,j+1),A(i,j+1),P(i,j),P(i+1,j+1),P(i,j+1))}}
function mxLayer(W,H){let c=MXC.layer;if(!c){c=MXC.layer=document.createElement('canvas')}if(c.width!==W||c.height!==H){c.width=W;c.height=H}const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);return c}
const MX_N=150,MX_ON=55,MX_FL=[45,47,49,52];
function mxMake(sc){TPL[sc.id]={fps:30,pv:.995,exact:1,clean:1,sz:'916',
  build(){const b=Bld();for(let f=0;f<MX_N;f++){const sx=sc.lit&&S.mxLit!==false?(f===MX_ON?'thump':MX_FL.includes(f)?'tick':null):(f===0?'whoosh':null);b.push({ph:'mx',t:f,m:mi(0),sx},S.mxSrc==='photo'?[mi(0)]:[])}return b.T},
  draw(g,W,H,fr){const im=mxImg(sc.file),U=rfU(W,H);g.fillStyle=sc.bg;g.fillRect(0,0,W,H);if(!im){return}
    const iw=im.naturalWidth,ih=im.naturalHeight,t=fr.t/(MX_N-1),k=S.mxMove===false?0:kcE(t)*.9,z0=sc.z0||1,z=z0+((sc.z1||1.13)-z0)*k,kf=Math.max(k,sc.z0?1:0);
    const s=Math.max(W/iw,H/ih)*z;let cxs=0,cys=0;sc.grid.forEach(p=>{cxs+=p[0];cys+=p[1]});cxs/=sc.grid.length;cys/=sc.grid.length;
    let fx=.5+(cxs-.5)*kf*.8,fy=.5+(cys-.5)*kf*.8;const mnx=W/(2*iw*s),mny=H/(2*ih*s);fx=Math.max(mnx,Math.min(1-mnx,fx));fy=Math.max(mny,Math.min(1-mny,fy));
    const X=u=>(u*iw-fx*iw)*s+W/2,Y=v=>(v*ih-fy*ih)*s+H/2;
    g.drawImage(im,X(0),Y(0),iw*s,ih*s);
    const pts=sc.grid.map(p=>[X(p[0]),Y(p[1])]),art=mxArt(sc,fr);
    const lit=sc.lit&&S.mxLit!==false,on=lit&&(fr.t>=MX_ON||(fr.t>=MX_FL[0]&&[45,46,49,50,51].includes(fr.t)));
    const L=mxLayer(W,H),lg=L.getContext('2d');mxWarp(lg,art,pts,sc.gw,sc.gh);
    if(!on){g.save();g.globalCompositeOperation='multiply';g.drawImage(L,0,0);g.restore();if(sc.lit){g.save();g.globalCompositeOperation='multiply';g.globalAlpha=.35;g.drawImage(L,0,0);g.restore()}}
    else{/* emissive panel + bloom + spill + lamps */
      g.save();g.globalAlpha=.97;g.drawImage(L,0,0);g.restore();
      let sm=MXC.small;if(!sm){sm=MXC.small=document.createElement('canvas')}sm.width=Math.max(16,W>>4);sm.height=Math.max(16,H>>4);const sg=sm.getContext('2d');sg.drawImage(L,0,0,sm.width,sm.height);
      g.save();g.globalCompositeOperation='screen';g.globalAlpha=.3;g.imageSmoothingQuality='high';g.drawImage(sm,0,0,W,H);g.globalAlpha=.22;g.drawImage(sm,-W*.04,-H*.04,W*1.08,H*1.08);g.restore();
      const bx=pts.reduce((a,p)=>a+p[0],0)/pts.length,by=Math.max(...pts.map(p=>p[1])),bw=Math.max(...pts.map(p=>p[0]))-Math.min(...pts.map(p=>p[0]));
      g.save();g.globalCompositeOperation='screen';const gr=g.createRadialGradient(bx,by,0,bx,by,bw*1.1);gr.addColorStop(0,'rgba(255,240,220,.28)');gr.addColorStop(1,'rgba(255,240,220,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);
      (sc.lamps||[]).forEach(l=>{const x=X(l[0]),y=Y(l[1]),r=U*.05,lg2=g.createRadialGradient(x,y,0,x,y,r);lg2.addColorStop(0,'rgba(255,255,245,1)');lg2.addColorStop(.15,'rgba(255,245,220,.8)');lg2.addColorStop(1,'rgba(255,230,190,0)');g.fillStyle=lg2;g.fillRect(x-r,y-r,r*2,r*2)});g.restore()}
    kcGrain(g,W,H,fr.t,.08)}};
  BGD[sc.id]=sc.bg;SUG[sc.id]={lib:sc.lit?'kcedit':'vellum',sfx:sc.lit?'thump':'whoosh'};NEED[sc.id]=1}
const MX_SC=[
  {id:'mxBillboard',file:'billboard',bg:'#1b2236',lit:1,z0:1.45,z1:1.7,en:['City Billboard','A vertical billboard on a city building at blue hour: your logo is printed on it, then the lights flicker on with glow and light spill.'],ar:['لوحة المدينة','لوحة إعلانية عمودية على مبنى في المدينة وقت الغروب: شعارك عليها، ثم تومض الإضاءة وتشتعل مع توهّج وانعكاس ضوء.']},
  {id:'mxStore',file:'store',bg:'#3b3d3c',en:['Storefront Sign','A shop fascia sign on a charcoal facade with tree shadows in the sun.'],ar:['لافتة المتجر','لافتة متجر على واجهة فحمية مع ظلال الشجر تحت الشمس.']},
  {id:'mxPoster',file:'poster',bg:'#cfc8bd',en:['Wall Poster','A poster hung with clips on a plaster wall, dappled leaf shadows.'],ar:['بوستر الجدار','بوستر معلّق بمشابك على جدار جبسي مع ظلال أوراق الشجر.']},
  {id:'mxBag',file:'bag',bg:'#cbbba7',en:['Paper Bag','A paper shopping bag with rope handles on a stone plinth.'],ar:['كيس التسوّق','كيس تسوّق ورقي بمقابض حبل على قاعدة حجرية.']},
  {id:'mxCup',file:'cup',bg:'#b49a7f',en:['Coffee Cup','A takeaway paper cup on a wooden table — the print wraps around the curve.'],ar:['كوب القهوة','كوب قهوة ورقي على طاولة خشبية — الطباعة تلتف مع انحناء الكوب.']},
  {id:'mxCards',file:'cards',bg:'#5b5b5d',en:['Business Cards','Business cards on stone in hard sunlight with leaf shadows.'],ar:['بطاقات العمل','بطاقات عمل على حجر تحت شمس قوية مع ظلال الأوراق.']}];
MX_SC.forEach(sc=>{const d=MXD[sc.file];if(!d)return;Object.assign(sc,d);mxMake(sc);ORDER.push(sc.id);TN[sc.id]={en:sc.en,ar:sc.ar}});
FS.push(['brand','editorial','mxSrc','sel',MX_SC.map(s=>s.id).join(' '),'logo,photo'],['brand','colour','mxFill','color',MX_SC.map(s=>s.id).join(' ')],['brand','colour','mxPad','range',MX_SC.map(s=>s.id).join(' '),10,100,1],
  ['brand','colour','mxTint','check',MX_SC.map(s=>s.id).join(' ')],['brand','colour','mxInk','color',MX_SC.map(s=>s.id).join(' ')],['brand','colour','mxLit','check','mxBillboard'],['brand','colour','mxMove','check',MX_SC.map(s=>s.id).join(' ')]);
Object.assign(L.en,{f_mxSrc:'Print on the mockup',o_mxSrc_logo:'My logo',o_mxSrc_photo:'First photo',f_mxFill:'Surface colour',f_mxPad:'Logo size %',f_mxTint:'One-colour logo',f_mxInk:'Logo colour',f_mxLit:'Turn the billboard lights on',f_mxMove:'Slow camera push'});
Object.assign(L.ar,{f_mxSrc:'ما يُطبع على الموكب',o_mxSrc_logo:'شعاري',o_mxSrc_photo:'أول صورة',f_mxFill:'لون السطح',f_mxPad:'حجم الشعار ٪',f_mxTint:'شعار بلون واحد',f_mxInk:'لون الشعار',f_mxLit:'تشغيل إضاءة اللوحة',f_mxMove:'حركة كاميرا بطيئة'});
