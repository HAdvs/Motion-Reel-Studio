/* ======================================================================
   Logo artwork helpers shared by the templates: the uploaded logo (or the
   built-in mark) as a 1024 px mask with its visible bounds, tinted copies,
   fitting the visible part into a box, and an ink with enough contrast.
   ====================================================================== */
const LGM={};let YML=null;{const im=new Image();im.onload=()=>{YML=im;if(typeof blurKeyBump==='function')blurKeyBump();if(typeof draw==='function'){draw();if(typeof galDraw==='function')galDraw()}};im.src='fx/ym_logo.png'}
let YMBK=null;{const im=new Image();im.onload=()=>{YMBK=im;if(typeof blurKeyBump==='function')blurKeyBump();if(typeof draw==='function')draw()};im.src='fx/ym_logo_b.png'}
function logoMask(){const key=logoImg?(logoImg.__id||logoName||'l'):(YML?'ym':'d');if(LGM[key])return LGM[key];const ks=Object.keys(LGM);if(ks.length>3)delete LGM[ks[0]];const N=1024,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let o=null;
  if(logoImg){const k=Math.min(N*.94/logoImg.width,N*.94/logoImg.height),w=logoImg.width*k,h=logoImg.height*k;o=document.createElement('canvas');o.width=o.height=N;o.getContext('2d').drawImage(logoImg,(N-w)/2,(N-h)/2,w,h);g.drawImage(o,0,0)}
  else if(YML){const k=Math.min(N*.94/YML.width,N*.94/YML.height),w=YML.width*k,h=YML.height*k;o=document.createElement('canvas');o.width=o.height=N;o.getContext('2d').drawImage(YML,(N-w)/2,(N-h)/2,w,h);g.drawImage(o,0,0)}
  else g.drawImage(markMask('ring').c,0,0,N,N);
  g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,N,N);
  let x0=N,y0=N,x1=0,y1=0;const d=g.getImageData(0,0,N,N).data;for(let y=0;y<N;y+=2)for(let x=0;x<N;x+=2)if(d[(y*N+x)*4+3]>24){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<x0){x0=y0=N*.3;x1=y1=N*.7}
  const ol=document.createElement('canvas');ol.width=ol.height=N;const og=ol.getContext('2d'),r=Math.max(6,Math.round((x1-x0)*.018));for(let i=0;i<16;i++){const a=i/16*Math.PI*2;og.drawImage(c,Math.cos(a)*r,Math.sin(a)*r)}og.globalCompositeOperation='destination-out';og.drawImage(c,0,0);
  return LGM[key]={k:key,c,o,ol,bb:[x0/N,y0/N,(x1+2)/N,(y1+2)/N],tint:{}}}
function logoTinted(M,src,col){const k=src+col;if(M.tint[k])return M.tint[k];const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');g.drawImage(src==='ol'?M.ol:M.c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,1024,1024);
  const ks=Object.keys(M.tint);if(ks.length>40)delete M.tint[ks[0]];return M.tint[k]=c}
/* place the 1024 mask so its visible box fits w×h centred on cx,cy → returns dest rect of the full square */
function logoFit(M,cx,cy,w,h){const bw=M.bb[2]-M.bb[0],bh=M.bb[3]-M.bb[1],s=Math.min(w/bw,h/bh),D=s;return{x:cx-(M.bb[0]+bw/2)*D,y:cy-(M.bb[1]+bh/2)*D,D,vw:bw*D,vh:bh*D}}
const hexOk=v=>/^#[0-9a-f]{6}$/i.test(v||'');
function logoContrast(bg,cands){let best=cands[0],bd=-1;cands.forEach(c=>{const d=Math.abs(lum(c)-lum(bg));if(d>bd+.02){bd=d;best=c}});return bd<.28?(lum(bg)>.5?'#111111':'#ffffff'):best}
