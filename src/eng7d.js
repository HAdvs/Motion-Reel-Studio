/* ======================================================================
   Logo motion — a separate set. Each piece is timed to its own sound:
   the hit frames below are measured from the sting, so the motion and
   the sound land together.
   ====================================================================== */
const LORDER=['lgReveal','lgLetters','lgStamp','lgTrack','lgShine','lgSplit','lgFlash'];
const lum=hex=>{const m=/^#?([0-9a-f]{6})$/i.exec(hex||'');if(!m)return 0;const v=parseInt(m[1],16);return(.299*(v>>16)+.587*(v>>8&255)+.114*(v&255))/255};
const lgInk=()=>(S.lgColOn&&S.lgCol)||S.lgInk||(lum(bgOf())>.5?'#161616':'#f2efe9');
let lgArtC={k:'',v:null};const lgArtM=new Map();const lgPut=(k,v)=>{if(lgArtM.size>8)lgArtM.delete(lgArtM.keys().next().value);lgArtM.set(k,v);lgArtC={k,v};return v};
function logoArt(ink){
  const key=[S.t1,S.t2,S.f1,S.f2,ink,logoImg?(logoImg.width+'x'+logoImg.height+logoName+(logoImg.__id||'')):0,(S.lgTint||S.lgColOn)?1:0,fontsV].join('|');
  if(lgArtM.has(key)){lgArtC.k=key;return lgArtM.get(key)}
  const CW=1800,CH=700,c=document.createElement('canvas');c.width=CW;c.height=CH;const g=c.getContext('2d');
  if(logoImg){const sc=Math.min(1500/logoImg.width,560/logoImg.height),w=logoImg.width*sc,h=logoImg.height*sc;g.drawImage(logoImg,CW/2-w/2,CH/2-h/2,w,h);
    if(S.lgTint||S.lgColOn){g.globalCompositeOperation='source-in';g.fillStyle=ink;g.fillRect(0,0,CW,CH);g.globalCompositeOperation='source-over'}}
  else logoLine(g,CW/2,CH/2,1500,ink);
  const d=g.getImageData(0,0,CW,CH).data,col=new Uint32Array(CW);let y0=CH,y1=0;
  for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const a=d[(y*CW+x)*4+3];if(a>8){col[x]+=a;if(y<y0)y0=y;if(y>y1)y1=y}}
  let x0=0,x1=CW-1;while(x0<CW&&!col[x0])x0++;while(x1>0&&!col[x1])x1--;
  if(x1<=x0)return lgPut(key,null);
  const p=6,o=document.createElement('canvas');o.width=x1-x0+1+2*p;o.height=y1-y0+1+2*p;o.getContext('2d').drawImage(c,x0-p,y0-p,o.width,o.height,0,0,o.width,o.height);
  let segs=[],s=null;for(let x=x0;x<=x1+1;x++){const on=x<=x1&&col[x]>0;if(on&&s==null)s=x;if(!on&&s!=null){segs.push([s-x0+p,x-x0+p]);s=null}}
  const m=[];segs.forEach(q=>{const l=m[m.length-1];if(l&&q[0]-l[1]<3)l[1]=q[1];else m.push([...q])});segs=m;
  if(segs.length<3){const n=6,w=(o.width-2*p)/n;segs=[...Array(n).keys()].map(k=>[p+k*w,p+(k+1)*w])}
  if(segs.length>28){const k=Math.ceil(segs.length/28),mm=[];for(let i=0;i<segs.length;i+=k)mm.push([segs[i][0],segs[Math.min(segs.length-1,i+k-1)][1]]);segs=mm}
  segs[0][0]=0;segs[segs.length-1][1]=o.width;for(let i=1;i<segs.length;i++){const mid=(segs[i-1][1]+segs[i][0])/2;segs[i-1][1]=mid;segs[i][0]=mid}
  const mp0=logoImg?(()=>{const sc=Math.min(1500/logoImg.width,560/logoImg.height);return{s:sc,ox:CW/2-logoImg.width*sc/2-(x0-p),oy:CH/2-logoImg.height*sc/2-(y0-p)}})():null;
  return lgPut(key,{c:o,w:o.width,h:o.height,segs,map:mp0})}
const clamp01=x=>Math.max(0,Math.min(1,x));
function lgBox(W,H,a){const w=Math.min(W*.7,H*.22*a.w/a.h),h=w*a.h/a.w;return{w,h,x:W/2-w/2,y:H*.47-h/2}}
function lgTag(g,W,H,b,al,dy,col){if(!S.lgTag||al<=0)return;g.save();g.globalAlpha*=al;tx(g,String(S.lgTag).toUpperCase(),W/2,b.y+b.h+H*.05+(dy||0),Math.max(7,W*.024),col,'center',500,`"Inter",${UI}`,W*.008);g.restore()}
function lgBg(g,W,H,tex){if(hasBg()){bgFill(g,W,H,tex);return}g.fillStyle=bgOf();g.fillRect(0,0,W,H);if(tex&&S.paperFx){const pt=fx('paper');if(pt){g.save();g.globalCompositeOperation='multiply';g.globalAlpha=.55;drawCoverImg(g,pt,0,0,W,H);g.restore()}}}
const tmpC=[];function tmp(i,w,h){let c=tmpC[i];if(!c){c=tmpC[i]=document.createElement('canvas')}if(c.width!==Math.ceil(w)||c.height!==Math.ceil(h)){c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h))}const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,c.width,c.height);return[c,g]}
function lgFrames(n,hits,extra){const b=Bld();for(let f=0;f<n;f++){const o={ph:'lg',t:f,sx:hits[f]||null};if(extra)extra(o,f);b.push(o,o.ids||[])}return b.T}
const outFade=(f,n,k)=>clamp01((n-f)/(k||12));

/* L1 — Soft wipe: logo revealed by a feathered wipe that lands on the chime */
TPL.lgReveal={fps:30,pv:.6,exact:1,logo:1,
  build(){return lgFrames(120,{13:'chime'})},
  draw(g,W,H,f){lgBg(g,W,H,false);const ink=lgInk(),a=logoArt(ink);if(!a)return;const t=f.t,b=lgBox(W,H,a),al=outFade(t,120);
    const p=eOut(clamp01((t-4)/9)),s=1.035-.035*eOut(clamp01((t-13)/50)),bw=b.w*s,bh=b.h*s,bx=W/2-bw/2,by=b.y+(b.h-bh)/2;
    const [c,cg]=tmp(0,bw,bh);cg.drawImage(a.c,0,0,bw,bh);cg.globalCompositeOperation='destination-in';const e=bw*.18,gx=-e+(bw+e)*p,gr=cg.createLinearGradient(gx,0,gx+e,0);gr.addColorStop(0,'#000');gr.addColorStop(1,'rgba(0,0,0,0)');cg.fillStyle=gr;cg.fillRect(0,0,bw,bh);
    g.save();g.globalAlpha=al;g.drawImage(c,bx,by);
    const lw=b.w*.34*eOut(clamp01((t-17)/18));g.fillStyle=ink;g.globalAlpha=al*.8;g.fillRect(W/2-lw/2,b.y+b.h+H*.018,lw,Math.max(1,H*.0012));g.globalAlpha=al;
    lgTag(g,W,H,b,clamp01((t-26)/16),(1-eOut(clamp01((t-26)/16)))*H*.008,ink);g.restore()}};

/* L2 — Letters fall in groups on the five soft ticks, the bell settles them */
const LT=[2,10,17,24,31],LBELL=45;
TPL.lgLetters={fps:30,pv:.6,exact:1,logo:1,
  build(){const h={};LT.forEach(x=>h[x]='tap');h[LBELL]='chime';return lgFrames(120,h)},
  draw(g,W,H,f){lgBg(g,W,H,false);const ink=lgInk(),a=logoArt(ink);if(!a)return;const t=f.t,b=lgBox(W,H,a),sc=b.w/a.w,n=a.segs.length,al=outFade(t,120);
    g.save();g.globalAlpha=al;
    a.segs.forEach(([s0,s1],i)=>{const k=Math.min(4,Math.floor(i*5/n)),T=LT[k],p=clamp01((t-(T-5))/5);if(p<=0)return;const e=eOut(p),dy=-(1-e)*b.h*.45,sw=s1-s0;
      g.save();g.globalAlpha=al*Math.min(1,p*1.4);g.drawImage(a.c,s0,0,sw,a.h,b.x+s0*sc,b.y+dy,sw*sc,b.h);g.restore()});
    const q=clamp01((t-LBELL)/16);lgTag(g,W,H,b,q,(1-eOut(q))*H*.008,ink);g.restore()}};

/* L3 — Stamp: the logo presses into paper on the first thud, the line on the second */
TPL.lgStamp={fps:30,pv:.8,exact:1,logo:1,
  build(){return lgFrames(90,{26:'slap',57:'slap'})},
  draw(g,W,H,f){lgBg(g,W,H,true);const ink=(S.lgColOn&&S.lgCol)||S.lgInk||(lum(bgOf())>.5?'#2a2622':'#efe9de'),a=logoArt(ink);if(!a)return;const t=f.t,b=lgBox(W,H,a);
    const stamp=(img,sw,sh,cx0,cy,t0,t1,seed)=>{if(t<t0)return;const p=clamp01((t-t0)/(t1-t0)),s=1.3-.3*eOut(p),hit=t>=t1,sh2=hit&&t<t1+3?(t1+3-t)*W*.0008:0;
      const [c,cg]=tmp(1,sw*s,sh*s);cg.drawImage(img,0,0,sw*s,sh*s);
      if(hit){cg.globalCompositeOperation='destination-out';const r=rng(seed),n=Math.round(c.width*c.height/260);for(let k=0;k<n;k++){cg.globalAlpha=.25+r()*.4;const z=.6+r()*1.2;cg.fillRect(r()*c.width,r()*c.height,z,z)}}
      g.save();if(!hit){g.globalAlpha=.25+.55*p;g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=W*.02*(1-p);g.shadowOffsetY=W*.02*(1-p)}else{g.globalAlpha=.92;g.globalCompositeOperation='multiply'}
      g.drawImage(c,cx0-c.width/2+sh2,cy-c.height/2);g.restore()};
    stamp(a.c,b.w,b.h,W/2,H*.47,18,26,7);
    if(S.lgTag){const s=String(S.lgTag).toUpperCase(),px=Math.max(6,W*.02),[c,cg]=tmp(2,W*.9,px*2);cg.font=`600 ${px}px "Inter",${UI}`;try{cg.letterSpacing=(W*.007)+'px'}catch(e){}cg.fillStyle=ink;cg.textAlign='center';cg.textBaseline='middle';cg.fillText(s,c.width/2,c.height/2);
      const cc=document.createElement('canvas');cc.width=c.width;cc.height=c.height;cc.getContext('2d').drawImage(c,0,0);stamp(cc,cc.width,cc.height,W/2,b.y+b.h+H*.05,50,57,11)}}};

/* L4 — Tracking: wide letter-spacing tightens into the swell, landing on its peak */
TPL.lgTrack={fps:30,pv:.7,exact:1,logo:1,
  build(){return lgFrames(120,{51:'chime'})},
  draw(g,W,H,f){lgBg(g,W,H,false);const ink=lgInk(),a=logoArt(ink);if(!a)return;const t=f.t,b=lgBox(W,H,a),sc=b.w/a.w,al=outFade(t,120);
    const p=eOut(clamp01(t/51)),sp=1+1.1*(1-p),A=clamp01(t/26);g.save();g.globalAlpha=al*A;
    a.segs.forEach(([s0,s1])=>{const cx0=(s0+s1)/2*sc,dx=(cx0-b.w/2)*(sp-1),sw=s1-s0;g.drawImage(a.c,s0,0,sw,a.h,b.x+s0*sc+dx,b.y,sw*sc,b.h)});
    g.globalAlpha=al;const q=clamp01((t-54)/16);lgTag(g,W,H,b,q,0,ink);g.restore()}};

/* L5 — Shine: a soft light sweep crosses the logo at the top of the shimmer */
TPL.lgShine={fps:30,pv:.27,exact:1,logo:1,
  build(){return lgFrames(120,{32:'chime'})},
  draw(g,W,H,f){lgBg(g,W,H,false);const ink=lgInk(),a=logoArt(ink);if(!a)return;const t=f.t,b=lgBox(W,H,a),al=outFade(t,120)*eOut(clamp01(t/18));
    const p=clamp01((t-18)/28);g.save();g.globalAlpha=al*.82;g.drawImage(a.c,b.x,b.y,b.w,b.h);g.restore();
    if(p>0&&p<1){const [c,cg]=tmp(3,b.w,b.h);cg.drawImage(a.c,0,0,b.w,b.h);const x=-b.w*.4+b.w*1.8*p,gr=cg.createLinearGradient(x-b.w*.16,0,x+b.w*.16,b.h*.35);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');
      cg.globalCompositeOperation='source-in';cg.fillStyle=gr;cg.fillRect(0,0,b.w,b.h);g.save();g.globalCompositeOperation=lum(bgOf())>.5?'source-over':'lighter';g.globalAlpha=al*(lum(bgOf())>.5?.55:.9);g.shadowColor='rgba(255,255,255,.8)';g.shadowBlur=W*.012;g.drawImage(c,b.x,b.y);g.restore()}
    g.save();g.globalAlpha=al;
    const q=clamp01((t-30)/12);if(q>0&&q<1){const sx0=b.x+b.w*.98,sy0=b.y-b.h*.08,r=W*.022*Math.sin(Math.PI*q);g.fillStyle=lum(bgOf())>.5?'#222':'#fff';g.beginPath();g.moveTo(sx0,sy0-r);g.quadraticCurveTo(sx0,sy0,sx0+r,sy0);g.quadraticCurveTo(sx0,sy0,sx0,sy0+r);g.quadraticCurveTo(sx0,sy0,sx0-r,sy0);g.quadraticCurveTo(sx0,sy0,sx0,sy0-r);g.fill()}
    lgTag(g,W,H,b,clamp01((t-40)/16),0,ink);g.restore()}};

/* L6 — Split: two halves glide in from opposite sides and meet on the hit */
TPL.lgSplit={fps:30,pv:.6,exact:1,logo:1,
  build(){return lgFrames(96,{23:'tap'})},
  draw(g,W,H,f){lgBg(g,W,H,false);const ink=lgInk(),a=logoArt(ink);if(!a)return;const t=f.t,b=lgBox(W,H,a),al=outFade(t,96);
    const p=eOut(clamp01((t-5)/18)),off=(1-p)*W*.7,hh=a.h/2;g.save();g.globalAlpha=al;
    const half=(sy,dx)=>{g.drawImage(a.c,0,sy,a.w,hh,b.x+dx,b.y+sy*b.h/a.h,b.w,b.h/2);if(p<1){g.globalAlpha=al*.25;g.drawImage(a.c,0,sy,a.w,hh,b.x+dx*1.15,b.y+sy*b.h/a.h,b.w,b.h/2);g.globalAlpha=al}};
    half(0,-off);half(hh,off);
    if(t>=23&&t<31){g.globalAlpha=al*(1-(t-23)/8)*.6;g.fillStyle=ink;g.fillRect(b.x-b.w*.05,b.y+b.h/2-Math.max(1,H*.0008),b.w*1.1,Math.max(1,H*.0016));g.globalAlpha=al}
    lgTag(g,W,H,b,clamp01((t-30)/14),0,ink);g.restore()}};

/* L7 — Flash: photos flicker every three frames, the logo cuts in on the low boom */
TPL.lgFlash={fps:30,pv:.75,exact:1,logo:1,
  build(){const h={44:'thump'};for(let f=0;f<44;f+=3)h[f]='tick';return lgFrames(120,h,(o,f)=>{if(f<44)o.ids=[mi(Math.floor(f/3))]})},
  draw(g,W,H,f){const t=f.t;if(t<44){const u=f.uses[0];g.fillStyle='#000';g.fillRect(0,0,W,H);if(u)coverZ(g,u.i,0,0,W,H,1.06-(t%3)*.01,0,0);return}
    lgBg(g,W,H,false);const ink=lgInk(),a=logoArt(ink);if(!a)return;const b=lgBox(W,H,a),al=outFade(t,120),s=1.06-.06*eOut(clamp01((t-44)/36));
    g.save();g.globalAlpha=al;g.drawImage(a.c,W/2-b.w*s/2,b.y+b.h/2-b.h*s/2,b.w*s,b.h*s);lgTag(g,W,H,b,clamp01((t-56)/14),0,ink);g.restore()}};
MAT.lgFlash=f=>f.t<44;
Object.assign(BGD,{lgReveal:'#f3f1ec',lgLetters:'#e9e5dd',lgStamp:'#ece6da',lgTrack:'#121212',lgShine:'#0d0d0f',lgSplit:'#1b1b1b',lgFlash:'#f3f1ec'});
['lgReveal','lgLetters','lgStamp','lgTrack','lgShine','lgSplit','lgFlash'].forEach(k=>SUG[k]={lib:'',sfx:'tap'});
