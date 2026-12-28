/* ======================================================================
   Smart fit and responsive stage: what makes every template work in every
   frame ratio, with photos of any shape.
   1  smartBox   finds the part of a photo that matters and keeps it in view.
                 When a frame is so unlike the photo that it would be cut, the
                 whole subject stays and the photo's own colours carry on
                 past its edges.
   2  stageTpl   a template built around objects is not stretched over a wide
                 frame: the frame becomes two or three stages side by side,
                 each a full composition with its own photos.
   3  words off  templates draw no texts and no logos unless they are asked to.
   ====================================================================== */
Object.assign(DEF,{fit:'smart',tplWords:true});
for(const k of['fit','tplWords'])if(S[k]===undefined)S[k]=DEF[k];

/* ---------- 1 · photos ---------- */
const FOC=new WeakMap(),FOC0=[.18,.14,.82,.88];
/* the subject: where the picture differs from its own border and has detail, the middle counting a little more */
function focusOf(el,w,h){let r=FOC.get(el);if(r)return r;if(el.tagName==='VIDEO')return FOC0;r=FOC0;
  try{const N=36,c=document.createElement('canvas');c.width=c.height=N;const q=c.getContext('2d',{willReadFrequently:true});q.imageSmoothingQuality='high';q.drawImage(el,0,0,N,N);const d=q.getImageData(0,0,N,N).data,at=(x,y)=>(y*N+x)*4;
    const m=[0,0,0];let n=0;for(let i=0;i<N;i++)for(const p of[at(i,0),at(i,N-1),at(0,i),at(N-1,i)]){for(let j=0;j<3;j++)m[j]+=d[p+j];n++}for(let j=0;j<3;j++)m[j]/=n;
    const E=new Float32Array(N*N);let sum=0;for(let y=1;y<N-1;y++)for(let x=1;x<N-1;x++){const p=at(x,y);let a=0,b=0;for(let j=0;j<3;j++){a+=Math.abs(d[p+j]-m[j]);b+=Math.abs(d[p+j]-d[p+4+j])+Math.abs(d[p+j]-d[p+4*N+j])}
      const u=(x+.5)/N-.5,v=(y+.5)/N-.5,k=Math.exp(-(u*u+v*v)*5),e=Math.pow((a*.6+b)/255,1.6)*k;E[y*N+x]=e;sum+=e}
    if(sum>.5){const cut=ax=>{const s=new Float32Array(N);for(let y=0;y<N;y++)for(let x=0;x<N;x++)s[ax?y:x]+=E[y*N+x];let a=0,i=0;while(i<N&&a+s[i]<sum*.07)a+=s[i++];let b=0,j=N-1;while(j>i&&b+s[j]<sum*.07)b+=s[j--];return[Math.max(0,i/N-.02),Math.min(1,(j+1)/N+.02)]},X=cut(0),Y=cut(1);r=[X[0],Y[0],X[1],Y[1]]}
  }catch(e){}
  FOC.set(el,r);return r}
/* how large the box is in the picture being drawn: small tiles stay tiles, large ones keep their subject whole */
function boxShare(g,w,h){const m=g.getTransform();return Math.abs(m.a*m.d-m.b*m.c)*w*h/(g.canvas.width*g.canvas.height)}
function smartBox(g,el,mw,mh,x,y,w,h){const s0=Math.max(w/mw,h/mh);if(S.fit==='cover')return{s:s0,x:x+w/2,y:y+h/2};
  const wide=w/mw>h/mh,v=wide?h/(mh*s0):w/(mw*s0); /* share of the photo that would show, along the cut side */
  if(v>.985)return{s:s0,x:x+w/2,y:y+h/2};
  const F_=focusOf(el,mw,mh),a=wide?F_[1]:F_[0],b=wide?F_[3]:F_[2],len=b-a,sh=boxShare(g,w,h),big=S.fit==='whole'||S.fit!=='fill'&&v<.64&&(sh>.5||sh>.13&&v<len*.5);
  let s=s0,vis=v;if(big&&(S.fit==='whole'||len>v)){vis=S.fit==='whole'?1:Math.min(1,len);s=s0*v/vis}
  /* the least shift that brings the subject in */
  let c=.5;const half=vis/2;if(len<=vis){if(c-half>a)c=a+half;if(c+half<b)c=b-half}else c=(a+b)/2;c=Math.max(half,Math.min(1-half,c));
  const off=(.5-c)*(wide?mh:mw)*s;return{s,x:x+w/2+(wide?0:off),y:y+h/2+(wide?off:0),ext:s<s0*.985}}
/* a small, softened copy, used to carry the photo on past its edges */
const SOFTC=new WeakMap();let softV=null;
function softCopy(el,mw,mh){let c=SOFTC.get(el);if(c)return c;const vid=el.tagName==='VIDEO',W=Math.max(8,Math.round(mw>mh?44:44*mw/mh)),H=Math.max(8,Math.round(mw>mh?44*mh/mw:44));
  c=vid&&softV||document.createElement('canvas');if(vid)softV=c;const t=softCopy.t||(softCopy.t=document.createElement('canvas'));c.width=t.width=W;c.height=t.height=H;const q=c.getContext('2d'),p=t.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(el,0,0,W,H);
  for(let r=0;r<3;r++)for(const[a,b,i,j]of[[t,c,1,0],[c,t,0,1]]){const z=a.getContext('2d');z.globalAlpha=1;z.drawImage(b,0,0);for(let k=1;k<=3;k++){z.globalAlpha=1/(2*k);z.drawImage(b,k*i,k*j);z.globalAlpha=1/(2*k+1);z.drawImage(b,-k*i,-k*j)}z.globalAlpha=1}
  if(!vid)SOFTC.set(el,c);return c}
/* the photo with two edges that fade, so no line shows where it ends */
const FEAT=new Map();
function featherOf(el,mw,mh,ax){const vid=el.tagName==='VIDEO';if(!vid&&!el.__fk)el.__fk=Math.random().toString(36).slice(2);const k=vid?'':el.__fk+ax;let c=k&&FEAT.get(k);if(c){FEAT.delete(k);FEAT.set(k,c);return c}
  const z=Math.min(1,1100/Math.max(mw,mh)),W=Math.round(mw*z),H=Math.round(mh*z);c=vid?(featherOf.v||(featherOf.v=document.createElement('canvas'))):document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(el,0,0,W,H);
  q.globalCompositeOperation='destination-in';const l=ax?q.createLinearGradient(0,0,0,H):q.createLinearGradient(0,0,W,0);for(const[p,a]of[[0,0],[.03,.12],[.07,.5],[.11,.88],[.15,1],[.85,1],[.89,.88],[.93,.5],[.97,.12],[1,0]])l.addColorStop(p,`rgba(0,0,0,${a})`);q.fillStyle=l;q.fillRect(0,0,W,H);q.globalCompositeOperation='source-over';
  if(k){FEAT.set(k,c);if(FEAT.size>14)FEAT.delete(FEAT.keys().next().value)}return c}
/* inside a clip to the box: the soft continuation, mirrored so that colours meet at the edges */
function softFill(g,el,mw,mh,q,x,y,w,h){const c=softCopy(el,mw,mh),dw=mw*q.s,dh=mh*q.s,ax=dw>=w-.5?1:0,x0=q.x-dw/2,y0=q.y-dh/2;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  const N=5;for(let i=-N;i<=N;i++){const px=ax?x0:x0+i*dw,py=ax?y0+i*dh:y0;if(px>x+w||px+dw<x||py>y+h||py+dh<y)continue;g.save();g.translate(px+dw/2,py+dh/2);if(i&1)g.scale(ax?1:-1,ax?-1:1);g.drawImage(c,.5,.5,c.width-1,c.height-1,-dw/2-.6,-dh/2-.6,dw+1.2,dh+1.2);g.restore()}
  return ax}
function smartDraw(g,el,mw,mh,x,y,w,h,q){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();const dw=mw*q.s,dh=mh*q.s;if(q.ext){const ax=softFill(g,el,mw,mh,q,x,y,w,h);g.drawImage(featherOf(el,mw,mh,ax),q.x-dw/2,q.y-dh/2,dw,dh)}else g.drawImage(el,q.x-dw/2,q.y-dh/2,dw,dh);g.restore()}

/* ---------- 2 · the stage ---------- */
/* filled by one photo at a time: the number of stages follows the shape of the photos, so a wide photo keeps the whole frame */
/* one title for the whole frame: with their words on, these stay a single scene */
const STGT=new Set('window svWave svBar brandfolio kcMint slik brandbook rfMono rfShield llLock lkPack lkDigi mkFolder'.split(' '));
const STG1=new Set('tiles vgGrid ctCut psFrame slFlap slDoor slRing slSlats slTorn slWeave slPaper blinds cover slik cut pieces cinema mosaic flash svBar svWave kcMint mkJigsaw mkString svSplit'.split(' '));
let STGROT=0;const STGC=[];
const medAsp=()=>{const a=media.slice(0,Math.max(1,medCap())).filter(m=>m&&m.w).map(m=>m.w/m.h).sort((x,y)=>x-y);return a.length?a[a.length>>1]:.75};
function stgN(id,W,H){const T=TPL[id];if(!T||T.resp||(typeof custDef==='function'&&custDef(id)))return 1;const a=W/H;if(a<1.1)return 1;if(S.tplWords&&STGT.has(id))return 1;if(!STG1.has(id)){let n=1;while(a/n>.82&&n<4)n++;return n}
  const p=medAsp();let n=1,d=9;for(let k=1;k<=4;k++){const e=Math.abs(Math.log(a/k/p));if(e<d-.02){d=e;n=k}}return n}
/* one photo set, started at another photo */
function rotMedia(k,fn){const full=media,L=medCap();if(!k||L<2)return fn();media=full.slice(0,L).map((_,i)=>full[(i+k)%L]).concat(full.slice(L));STGROT=k;try{return fn()}finally{media=full;STGROT=0}}
const stgOwn=id=>tplNeed(id)===0||(typeof IMGMAP!=='undefined'&&!!IMGMAP[id])||!!(TPL[id]&&TPL[id].lock);
function stgTL(id,k){const c=stgTL.c||(stgTL.c={});const key=id+'|'+k;if(!c[key])c[key]=rotMedia(k,()=>{const t=capBuild(TPL[id]);return typeof retime==='function'&&id===S.tpl?retime(t):t});return c[key]}
const stgStep=n=>Math.max(1,Math.round(medCap()/n));
function stageTpl(g,W,H,f,fi,tl,own){const id=RT;let n=stgN(id,W,H);const slots=stgOwn(id);if(!slots&&medCap()<2)n=1;if(n<2)return drawTpl(g,W,H,f);
  const A=tl||TL,len=A.length;for(let k=0;k<n;k++){const x0=Math.round(k*W/n),x1=Math.round((k+1)*W/n),w=x1-x0;let c=STGC[0];if(!c)c=STGC[0]=document.createElement('canvas');if(c.width!==w||c.height!==H){c.width=w;c.height=H}const q=c.getContext('2d');q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.globalCompositeOperation='source-over';q.clearRect(0,0,w,H);q.save();const L0=LGF,R0=RDW;if(L0){LGF=c;RDW=w}
    try{if(slots)drawTpl(q,w,H,A[(fi+Math.round(k*len/n))%len]);else{const r=(k*stgStep(n))%medCap(),t=own?stgTL(id,r):A;rotMedia(own?r:0,()=>drawTpl(q,w,H,t[Math.min(fi,t.length-1)]||f))}}finally{q.restore();LGF=L0;RDW=R0}
    g.drawImage(c,x0,0)}}
/* video frames needed by the other stages */
function stgUses(){stgTL.c={};const z=size(),n=stgN(S.tpl,z.w,z.h);if(n<2||stgOwn(S.tpl)||!media.some(m=>m.kind==='vid'))return;const L=medCap();
  for(let k=1;k<n;k++){const r=(k*stgStep(n))%L,t=stgTL(S.tpl,r);TL=TL.map((f,i)=>{const e=(t[i]&&t[i].uses||[]).map(u=>({i:(u.i+r)%L,t:u.t})).filter(u=>!(f.uses||[]).some(v=>v.i===u.i));return e.length?Object.assign({},f,{uses:(f.uses||[]).concat(e)}):f})}}

/* ---------- 3 · words and logos ---------- */
let TXOFF=false;
{const P=CanvasRenderingContext2D.prototype;for(const k of['fillText','strokeText']){const o=P[k];P[k]=function(){if(!TXOFF)return o.apply(this,arguments)}}}
/* scenes that held nothing but words are left out while words are off; their sound moves to the next frame */
function skipScenes(T,t){const o=[];let sx=null;t.forEach((f,i)=>{if(T.skip.some(([a,b])=>i>=a&&i<=b)){sx=sx||f.sx;return}o.push(sx&&!f.sx?Object.assign({},f,{sx}):f);sx=null});return o.length>10?o:t}
