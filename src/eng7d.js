/* the user's logo, or the typed wordmark, prepared once per size and colour */
const lum=hex=>{const m=/^#?([0-9a-f]{6})$/i.exec(hex||'');if(!m)return 0;const v=parseInt(m[1],16);return(.299*(v>>16)+.587*(v>>8&255)+.114*(v&255))/255};
let lgArtC={k:'',v:null};const lgArtM=new Map();const lgPut=(k,v)=>{if(lgArtM.size>8)lgArtM.delete(lgArtM.keys().next().value);lgArtM.set(k,v);lgArtC={k,v};return v};
function logoArt(ink){if(TXOFF&&S.lgShow===false)return null;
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
const tmpC=[];function tmp(i,w,h){let c=tmpC[i];if(!c){c=tmpC[i]=document.createElement('canvas')}if(c.width!==Math.ceil(w)||c.height!==Math.ceil(h)){c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h))}const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,c.width,c.height);return[c,g]}

