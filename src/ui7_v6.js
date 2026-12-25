/* ======================================================================
   Sixteen templates rebuilt from Haitham's reference loops (Dec 2026).
   Each reference loop is a stepped animation: every pose is held for a set
   number of milliseconds. The tables below replay those poses and holds as
   measured frame by frame. The paper, envelope, folder, wall and puzzle
   artwork is drawn in code, and the user's photos fill every image slot.
   The references are silent, so these templates have no music or effects.
   ====================================================================== */
Object.assign(DEF,{fdText:'Black Friday Sale',fdKraft:'#d8c5a6',ssPink:'#d9b6b2',glBg:'#2b2a2c',glEnv:'#b3c6d4'});
for(const k of ['fdText','fdKraft','ssPink','glBg','glEnv'])if(S[k]===undefined)S[k]=DEF[k];
const V6={},V6FPS=30;
function v6P(D){const st=[];let t=0;for(const d of D){st.push(t);t+=d}return{st,T:t,N:Math.round(t*V6FPS/1000)}}
function v6at(P,f){const ms=(f*1000/V6FPS)%P.T;let i=0;while(i+1<P.st.length&&P.st[i+1]<=ms)i++;return i}
function v6rep(v,n){return Array(n).fill(v)}
function v6cv(w,h){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c}
/* cached textures */
function v6grain(W,H){if(!S.paperFx)return V6.no||(V6.no=v6cv(1,1));const k='gr'+W+'x'+H;if(V6[k])return V6[k];const c=v6cv(W/2,H/2),g=c.getContext('2d'),r=rng(77),id=g.createImageData(c.width,c.height);
  for(let i=0;i<id.data.length;i+=4){const v=128+(r()-.5)*90;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255}g.putImageData(id,0,0);
  /* a woven canvas look: faint cross threads */
  g.globalAlpha=.25;for(let y=0;y<c.height;y+=2){g.fillStyle=r()<.5?'#9a9a9a':'#b4b4b4';g.fillRect(0,y,c.width,1)}for(let x=0;x<c.width;x+=2){g.fillStyle=r()<.5?'#9a9a9a':'#b4b4b4';g.fillRect(x,0,1,c.height)}
  return V6[k]=c}
function v6crumple(w,h,seed){const k='cr'+Math.round(w)+'x'+Math.round(h)+'|'+seed;if(V6[k])return V6[k];const s=.5,c=v6cv(w*s,h*s),g=c.getContext('2d'),r=rng(seed),cw=c.width,ch=c.height;
  g.fillStyle='#808080';g.fillRect(0,0,cw,ch);const n=Math.max(6,Math.round(cw/8)),m=Math.max(6,Math.round(ch/8)),P=[];
  for(let j=0;j<=m;j++){P.push([]);for(let i=0;i<=n;i++)P[j].push([i/n*cw+(i&&i<n?(r()-.5)*cw/n*.9:0),j/m*ch+(j&&j<m?(r()-.5)*ch/m*.9:0)])}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=P[j][i],b=P[j][i+1],cc=P[j+1][i+1],d=P[j+1][i];for(const t of [[a,b,cc],[a,cc,d]]){const v=Math.round(128+(r()-.5)*110);g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.moveTo(t[0][0],t[0][1]);g.lineTo(t[1][0],t[1][1]);g.lineTo(t[2][0],t[2][1]);g.closePath();g.fill()}}
  const o=v6cv(w,h),og=o.getContext('2d');og.filter='blur('+Math.max(.8,w/260)+'px)';og.drawImage(c,0,0,o.width,o.height);return V6[k]=o}
function v6over(g,tex,x,y,w,h,op,a){g.save();g.globalCompositeOperation=op;g.globalAlpha=a;g.drawImage(tex,x,y,w,h);g.restore()}
/* a glossy cut between two panels (glass or paper edge) */
function v6seamH(g,x0,x1,y,s){g.save();g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x0,y,x1-x0,1.6*s);g.fillStyle='rgba(255,255,255,.75)';g.fillRect(x0,y-1.6*s,x1-x0,1.6*s);g.fillStyle='rgba(0,0,0,.08)';g.fillRect(x0,y+1.6*s,x1-x0,3*s);g.restore()}
function v6seamV(g,x,y0,y1,s){g.save();g.fillStyle='rgba(0,0,0,.28)';g.fillRect(x,y0,1.6*s,y1-y0);g.fillStyle='rgba(255,255,255,.7)';g.fillRect(x-1.6*s,y0,1.6*s,y1-y0);g.fillStyle='rgba(0,0,0,.08)';g.fillRect(x+1.6*s,y0,3*s,y1-y0);g.restore()}
function v6clip(g,x,y,w,h,fn){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();fn();g.restore()}
function v6full(g,m,W,H){coverZ(g,m,0,0,W,H,1,0,0)}
function v6reg(id,o){TPL[id]=Object.assign({exact:1,clean:1,fps:V6FPS},o)}
function v6build(P,ids){return function(){const b=Bld();for(let f=0;f<P.N;f++){const k=v6at(P,f);b.push({ph:'v6',t:f,sx:null},ids(k).map(mi))}return b.T}}

/* ---------- 1 Split Flap: one horizontal cut, bottom half leads ---------- */
{const P=v6P(v6rep(170,12)),Y0=432/900;
 v6reg('slFlap',{pv:.05,sz:'45',build:v6build(P,k=>{const a=k>>1;return k&1?[a%6,(a+1)%6]:[a%6]}),
  draw(g,W,H,fr){const k=v6at(P,fr.t),a=(k>>1)%6,b=k&1?(a+1)%6:a,y=H*Y0,s=W/720;
   v6clip(g,0,0,W,y,()=>v6full(g,mi(a),W,H));v6clip(g,0,y,W,H-y,()=>v6full(g,mi(b),W,H));v6seamH(g,0,W,y,s)}})}
/* ---------- 2 Split Door: one vertical cut, right half leads ---------- */
{const P=v6P(v6rep(170,12)),X0=352/720;
 v6reg('slDoor',{pv:.05,sz:'45',build:v6build(P,k=>{const a=k>>1;return k&1?[a%6,(a+1)%6]:[a%6]}),
  draw(g,W,H,fr){const k=v6at(P,fr.t),a=(k>>1)%6,b=k&1?(a+1)%6:a,x=W*X0,s=W/720;
   v6clip(g,0,0,x,H,()=>v6full(g,mi(a),W,H));v6clip(g,x,0,W-x,H,()=>v6full(g,mi(b),W,H));v6seamV(g,x,0,H,s)}})}
/* ---------- 3 Ring Binder: pages turn on four rings ---------- */
{const P=v6P(v6rep(170,20)),X0=215/720,RY=[67,325,575,833];
 v6reg('slRing',{pv:.05,sz:'45',build:v6build(P,k=>{const a=k>>1;return k&1?[a%10,(a+1)%10]:[a%10]}),
  draw(g,W,H,fr){const k=v6at(P,fr.t),a=(k>>1)%10,b=k&1?(a+1)%10:a,x=W*X0,s=W/720,Y=H/900;
   v6clip(g,0,0,x,H,()=>v6full(g,mi(a),W,H));v6clip(g,x,0,W-x,H,()=>v6full(g,mi(b),W,H));
   g.save();const sh=g.createLinearGradient(x,0,x+16*s,0);sh.addColorStop(0,'rgba(0,0,0,.22)');sh.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sh;g.fillRect(x,0,16*s,H);
   g.fillStyle='rgba(20,20,22,.85)';g.fillRect(x-1*s,0,2.2*s,H);
   for(const ry of RY){const cy=ry*Y;g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.ellipse(x+11*s,cy,3.6*s,3.6*s,0,0,7);g.fill();
    g.lineWidth=3.4*s;g.strokeStyle='#1d1d20';g.beginPath();g.ellipse(x-4*s,cy,19*s,11*s,0,Math.PI*.15,Math.PI*1.85,false);g.stroke();
    g.lineWidth=1.1*s;g.strokeStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(x-4*s,cy-1.2*s,18*s,10*s,0,Math.PI*1.05,Math.PI*1.6);g.stroke()}
   g.restore()}})}
/* ---------- 4 Glass Slats: four glass strips and a centre cut, cells change in turn ---------- */
{const P=v6P(v6rep(250,24)),RY=[0,125,450,778,900],CX=352,
 T=['00000000','10101010','11111111','11112222','22222222','22222323','33332323','33333333','33333333','33333344','33334444','33444444','44444444','54545555','55555555','55556666','66666666','66666767','76766767','76767777','77777777','77777700','77770000','77000000'];
 v6reg('slSlats',{pv:.0,sz:'45',build:v6build(P,k=>[...new Set(T[k].split('').map(Number))]),
  draw(g,W,H,fr){const k=v6at(P,fr.t),c=T[k],X=W/720,Y=H/900,s=X;
   for(let r=0;r<4;r++)for(let q=0;q<2;q++){const x0=q?CX*X:0,x1=q?W:CX*X,y0=RY[r]*Y,y1=RY[r+1]*Y;v6clip(g,x0,y0,x1-x0,y1-y0,()=>coverZ(g,mi(+c[r*2+q]),0,0,W,H,1,0,0))}
   for(let r=0;r<4;r++)if(c[r*2]!==c[r*2+1])v6seamV(g,CX*X,RY[r]*Y,RY[r+1]*Y,s);
   for(let r=1;r<4;r++)v6seamH(g,0,W,RY[r]*Y,s)}})}
/* ---------- 5 Spiral Pad: a spiral-bound poster whose halves flip ---------- */
{const P=v6P(v6rep(400,6)),ST=[[0,0],[1,0],[1,1],[2,1],[2,2],[0,2]];
 v6reg('slSpiral',{pv:.2,sz:'45',build:v6build(P,k=>[...new Set(ST[k])]),
  draw(g,W,H,fr){const k=v6at(P,fr.t),X=W/720,Y=H/900,s=X,[a,b]=ST[k];g.fillStyle=bgc('#d7d4d0');g.fillRect(0,0,W,H);
   const px=90*X,pw=540*X,py=62*Y,ph=776*Y,sy=450*Y;
   g.save();g.shadowColor='rgba(0,0,0,.18)';g.shadowBlur=10*s;g.shadowOffsetY=3*s;g.fillStyle='#ddd';g.fillRect(px,py,pw,ph);g.restore();
   v6clip(g,px,py,pw,sy-py,()=>coverZ(g,mi(a),px,py,pw,ph,1,0,0));v6clip(g,px,sy+2*Y,pw,py+ph-sy-2*Y,()=>coverZ(g,mi(b),px,py,pw,ph,1,0,0));
   g.fillStyle='rgba(255,255,255,.85)';g.fillRect(px,sy-1*Y,pw,3*Y);
   for(let i=0;i<17;i++){const cx=(105+i*32.5)*X;g.fillStyle='#141416';g.fillRect(cx-3.5*s,sy-17*Y,7*s,6*Y);g.fillRect(cx-3.5*s,sy+12*Y,7*s,6*Y);
    g.lineWidth=3*s;g.strokeStyle='#101012';g.beginPath();g.moveTo(cx-4*s,sy-22*Y);g.bezierCurveTo(cx+7*s,sy-12*Y,cx+7*s,sy+12*Y,cx-2*s,sy+22*Y);g.stroke();
    g.lineWidth=1*s;g.strokeStyle='rgba(255,255,255,.45)';g.beginPath();g.moveTo(cx-3*s,sy-20*Y);g.bezierCurveTo(cx+5*s,sy-11*Y,cx+5*s,sy+6*Y,cx+2*s,sy+12*Y);g.stroke()}}})}
/* ---------- 6 Torn Edge: the next photo is torn in over the last ---------- */
{const P=v6P(v6rep(500,16));
 function tear(W,H,seed){const r=rng(seed),pts=[];let x=.47*W;for(let y=0;y<=H+8;y+=H/90){x+=(r()-.5)*W*.018;x+=(.45*W-x)*.04;pts.push([x+(r()-.5)*W*.006,y])}return pts}
 v6reg('slTorn',{pv:.1,sz:'45',build:v6build(P,k=>{const a=k>>1;return k&1?[a%8,(a+1)%8]:[a%8]}),
  draw(g,W,H,fr){const k=v6at(P,fr.t),a=(k>>1)%8,s=W/720;v6full(g,mi(a),W,H);const pts=tear(W,H,31+a*7);
   if(!(k&1)){g.save();g.strokeStyle='rgba(20,20,20,.25)';g.lineWidth=1*s;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.restore();return}
   const b=(a+1)%8,path=(off)=>{g.beginPath();g.moveTo(W,0);pts.forEach(p=>g.lineTo(p[0]+off,p[1]));g.lineTo(W,H+8);g.closePath()};
   g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=10*s;path(-7*s);g.fillStyle='#efede8';g.fill();g.restore();
   g.save();const r=rng(91+a);g.beginPath();g.moveTo(W,0);pts.forEach(p=>g.lineTo(p[0]-(4+r()*6)*s,p[1]));g.lineTo(W,H+8);g.closePath();g.fillStyle='#f4f2ee';g.fill();g.restore();
   g.save();path(0);g.clip();v6full(g,mi(b),W,H);g.restore()}})}
/* ---------- 7 Weave: a 5×9 checkerboard of tiles sweeps through four photos ---------- */
{const P=v6P(v6rep(170,82)),
 E=[[19,33,63,75],[10,36,53,77],[11,33,63,74],[11,38,51,79],[10,33,63,74],[9,35,50,76],[21,32,62,73],[11,37,51,78],[21,32,62,73],[10,39,51,80],[20,31,61,72],[8,36,51,77],[20,31,61,72],[9,38,49,79],[20,31,61,72],[7,36,47,76],[19,30,60,71],[9,37,49,78],[19,30,60,71],[8,39,49,80],[18,29,59,70],[6,36,49,77],[18,29,59,70],[7,38,47,79],[18,29,59,70],[5,35,46,76],[17,28,58,69],[7,37,47,78],[17,28,58,69],[6,39,47,80],[16,27,57,68],[4,36,47,77],[16,27,57,68],[5,38,45,79],[16,27,57,68],[3,35,44,76],[15,26,56,67],[5,37,45,78],[15,26,56,67],[4,39,45,80],[14,26,55,67],[3,36,46,77],[14,26,55,67],[4,38,44,79],[14,26,55,67]];
 const img=(t,k)=>{const e=E[t];let v=0;for(let i=0;i<4;i++)if(k>=e[i])v=(i+1)%4;return v};
 v6reg('slWeave',{pv:.15,sz:'916',build:v6build(P,k=>[...new Set(E.map((e,t)=>img(t,k)))]),
  draw(g,W,H,fr){const k=v6at(P,fr.t),tw=W/5,th=H/9,s=W/540;
   for(let t=0;t<45;t++){const i=t%5,j=(t/5)|0;v6clip(g,i*tw,j*th,tw,th,()=>coverZ(g,mi(img(t,k)),0,0,W,H,1,0,0))}
   g.save();g.fillStyle='rgba(255,255,255,.55)';for(let t=0;t<45;t++){const i=t%5,j=(t/5)|0,v=img(t,k);
    if(i<4&&img(t+1,k)!==v)g.fillRect((i+1)*tw-.6*s,j*th,1.2*s,th);if(j<8&&img(t+5,k)!==v)g.fillRect(i*tw,(j+1)*th-.6*s,tw,1.2*s)}g.restore()}})}
/* ---------- 8–9 Paper Slide / Stamp Slide: the next photo slides in from the right ---------- */
{const P=v6P([750,250,250,750,250,250,750,250,250,750,250,250]),BX=[1,.617,.33];
 const slide=(g,k,x,y,w,h,s)=>{const a=(k/3|0)%4,ph=k%3,b=(a+1)%4;coverZ(g,mi(a),x,y,w,h,1,0,0);if(!ph)return;const bx=x+w*BX[ph];
   g.save();const sh=g.createLinearGradient(bx-14*s,0,bx,0);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.25)');g.fillStyle=sh;g.fillRect(bx-14*s,y,14*s,h);g.restore();
   v6clip(g,bx,y,x+w-bx,h,()=>coverZ(g,mi(b),bx,y,w,h,1,0,0))};
 const ids=k=>{const a=(k/3|0)%4;return k%3?[a,(a+1)%4]:[a]};
 v6reg('slPaper',{pv:0,sz:'45',build:v6build(P,ids),
  draw(g,W,H,fr){const k=v6at(P,fr.t),s=W/720;slide(g,k,0,0,W,H,s);v6over(g,v6grain(W,H),0,0,W,H,'overlay',.35)}});
 function stampPath(g,x,y,w,h,r,sp){const nx=Math.round(w/sp),ny=Math.round(h/sp),dx=w/nx,dy=h/ny;g.beginPath();g.moveTo(x,y);
   for(let i=0;i<nx;i++){g.lineTo(x+i*dx+dx/2-r,y);g.arc(x+i*dx+dx/2,y,r,Math.PI,0,true)}g.lineTo(x+w,y);
   for(let i=0;i<ny;i++){g.lineTo(x+w,y+i*dy+dy/2-r);g.arc(x+w,y+i*dy+dy/2,r,-Math.PI/2,Math.PI/2,true)}g.lineTo(x+w,y+h);
   for(let i=nx-1;i>=0;i--){g.lineTo(x+i*dx+dx/2+r,y+h);g.arc(x+i*dx+dx/2,y+h,r,0,Math.PI,true)}g.lineTo(x,y+h);
   for(let i=ny-1;i>=0;i--){g.lineTo(x,y+i*dy+dy/2+r);g.arc(x,y+i*dy+dy/2,r,Math.PI/2,-Math.PI/2,true)}g.closePath()}
 v6reg('slStamp',{pv:0,sz:'45',build:v6build(P,ids),
  draw(g,W,H,fr){const k=v6at(P,fr.t),X=W/720,Y=H/900,s=X;g.fillStyle=bgc('#e4ded6');g.fillRect(0,0,W,H);v6over(g,v6grain(W,H),0,0,W,H,'overlay',.4);
   const x=154*X,y=164*Y,w=412*X,h=562*Y;g.save();g.shadowColor='rgba(60,40,20,.28)';g.shadowBlur=8*s;g.shadowOffsetY=2*s;stampPath(g,x,y,w,h,6*s,19*s);g.fillStyle='#f3efe9';g.fill();g.restore();
   g.save();stampPath(g,x,y,w,h,6*s,19*s);g.clip();slide(g,k,x,y,w,h,s);v6over(g,v6grain(W,H),0,0,W,H,'overlay',.3);g.restore()}})}
/* ---------- 10 Folder Window: a photo strip steps through a die-cut folder window ---------- */
{const P=v6P(v6rep(380,10));
 v6reg('mkFolder',{pv:.1,sz:'45',build:v6build(P,k=>[k%10,(k+9)%10,(k+8)%10]),
  draw(g,W,H,fr){const k=v6at(P,fr.t),X=W/720,Y=H/900,s=X,kr=rfS('fdKraft');
   const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,bgc('#dcdad7'));bg.addColorStop(1,ub()?mixHex(ub(),'#000000',.08):'#cbc8c4');g.fillStyle=bg;g.fillRect(0,0,W,H);
   /* the insert card under the folder */
   g.save();g.shadowColor='rgba(0,0,0,.16)';g.shadowBlur=8*s;g.shadowOffsetY=2*s;g.fillStyle=mixHex(kr,'#ffffff',.06);g.fillRect(-10*X,455*Y,300*X,315*Y);g.restore();
   const card=(m,x)=>{g.fillStyle='#f3f1ee';g.fillRect(x-3*X,494*Y,119*X,228*Y);coverZ(g,m,x,497*Y,113*X,222*Y,1,0,0)};
   card(mi((k+8)%10),0);card(mi((k+9)%10),121*X);
   /* folder */
   g.save();g.shadowColor='rgba(0,0,0,.2)';g.shadowBlur=12*s;g.shadowOffsetY=3*s;
   g.beginPath();g.moveTo(228*X,60*Y);g.lineTo(592*X,60*Y);g.bezierCurveTo(603*X,62*Y,606*X,105*Y,622*X,118*Y);g.quadraticCurveTo(628*X,128*Y,650*X,128*Y);g.lineTo(720*X,128*Y);g.lineTo(720*X,772*Y);g.lineTo(228*X,772*Y);
   g.lineTo(228*X,650*Y);g.arc(228*X,611*Y,39*X,Math.PI/2,-Math.PI/2,true);g.closePath();
   g.rect(293*X,496*Y,115*X,225*Y);g.fillStyle=kr;g.fill('evenodd');g.restore();
   g.save();g.beginPath();g.rect(293*X,496*Y,115*X,225*Y);g.clip();coverZ(g,mi(k%10),293*X,496*Y,115*X,225*Y,1,0,0);
   g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=3*s;g.strokeRect(293*X,496*Y,115*X,225*Y);g.restore();
   v6over(g,v6grain(W,H),228*X,60*Y,492*X,712*Y,'soft-light',.25);
   g.fillStyle='rgba(0,0,0,.07)';g.fillRect(592*X,60*Y,128*X,2*Y);
   const t=String(S.fdText||'');if(t)rfTxt(g,t,262*X,108*Y,rfFit(g,t,330*X,38*X,400,'"Pinyon Script",cursive'),'#2b2520','left',400,'"Pinyon Script",cursive')}})}
/* ---------- 11 Glassine Envelope: four photos drop into a see-through envelope ---------- */
{const P=v6P([...v6rep(200,24),1000]),
 C=[{e:1,r:[97,303,296,450],a:-1.5,o:1},{e:9,r:[385,205,220,530],a:2,o:2},{e:5,r:[303,333,287,400],a:-2,o:3},{e:13,r:[140,185,272,340],a:-3,o:4}];
 const pose=(c,k)=>{const d=k-c.e;if(d<0)return null;if(d===0)return{dy:-c.r[1]-c.r[3]*.55,da:7};if(d===1)return{dy:-120,da:-2};return{dy:0,da:0}};
 v6reg('mkGlassine',{pv:.6,sz:'45',build:v6build(P,k=>C.filter(c=>k>=c.e).map(c=>c.o-1)),
  draw(g,W,H,fr){const k=v6at(P,fr.t),X=W/720,Y=H/900,s=X,env=rfS('glEnv');g.fillStyle=rfS('glBg');g.fillRect(0,0,W,H);v6over(g,v6grain(W,H),0,0,W,H,'overlay',.25);
   const L=78*X,R=641*X,T=400*Y,B=805*Y;
   /* back panel and open flap */
   g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=14*s;g.fillStyle=mixHex(env,'#5f7890',.28);g.beginPath();g.moveTo(L,B);g.lineTo(L,T);g.lineTo(330*X,112*Y);g.quadraticCurveTo(350*X,98*Y,370*X,112*Y);g.lineTo(R,T);g.lineTo(R,B);g.closePath();g.fill();g.restore();
   v6over(g,v6crumple(W,H,5),0,0,W,H,'soft-light',.18);
   /* photos, then the translucent front over the part inside the pocket */
   const drawCard=(c,p)=>{const[x,y,w,h]=c.r;g.save();g.translate((x+w/2)*X,(y+h/2+p.dy)*Y);g.rotate((c.a+p.da)*Math.PI/180);g.shadowColor='rgba(0,0,0,.25)';g.shadowBlur=6*s;g.fillStyle='#eee';g.fillRect(-w/2*X,-h/2*Y,w*X,h*Y);g.shadowColor='transparent';coverZ(g,mi(c.o-1),-w/2*X,-h/2*Y,w*X,h*Y,1,0,0);g.restore()};
   const ord=[0,1,2,3];ord.forEach(i=>{const p=pose(C[i],k);if(p)drawCard(C[i],p)});
   g.save();g.globalAlpha=.78;g.fillStyle=env;g.beginPath();g.moveTo(L,T);g.lineTo(L,B);g.lineTo(R,B);g.lineTo(R,T);g.lineTo(R-6*X,T);g.lineTo(412*X,560*Y);g.lineTo(308*X,560*Y);g.lineTo(L+6*X,T);g.closePath();g.fill();g.restore();
   g.save();g.globalAlpha=.42;g.fillStyle=env;g.fillRect(L,T,R-L,B-T);g.restore();
   g.save();g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=9*s;g.lineCap='round';g.beginPath();g.moveTo(L+8*X,T+6*Y);g.lineTo(300*X,575*Y);g.lineTo(L+8*X,B-8*Y);g.moveTo(R-8*X,T+6*Y);g.lineTo(420*X,575*Y);g.lineTo(R-8*X,B-8*Y);g.moveTo(300*X,575*Y);g.lineTo(420*X,575*Y);g.stroke();g.restore();
   v6over(g,v6crumple(W,H,8),L,T,R-L,B-T,'soft-light',.22)}})}
/* ---------- 12 String Envelope: the string unwinds, the flap opens, the photos come out ---------- */
const MKSP=v6P([300,400,400,400,500,400,300,400,300,700,300,300,300,300,300,300,300,1000]);
{const P=MKSP,
 STR=[[[318,435,300,560,200,700,175,900]],[[318,300,250,150,160,250,195,330],[195,330,230,420,300,520,330,610]],[[320,425,150,560,80,700,250,760],[250,760,400,800,560,760,640,850]],[[320,425,220,250,140,120,200,190],[200,190,240,250,210,400,232,520]]];
 v6reg('mkString',{pv:.55,sz:'45',build:v6build(P,k=>k<8?[]:k<13?[0]:[k-12]),
  draw(g,W,H,fr){const k=v6at(P,fr.t),X=W/720,Y=H/900,s=X,pk=rfS('ssPink');
   if(k>=11){const z=k===11?1:k===12?1.1:1;coverZ(g,mi(k<13?0:k-12),0,0,W,H,z,0,0);v6over(g,v6grain(W,H),0,0,W,H,'overlay',.18);return}
   if(k>=9){g.fillStyle=bgc(k===9?pk:'#e9e6e1');g.fillRect(0,0,W,H);const r=k===9?[15,75,645,825]:[20,30,630,870];g.save();g.shadowColor='rgba(0,0,0,.2)';g.shadowBlur=10*s;g.fillStyle='#f2efea';g.fillRect(r[0]*X,r[1]*Y,r[2]*X,r[3]*Y);g.restore();
    coverZ(g,mi(0),(r[0]+22)*X,(r[1]+22)*Y,(r[2]-44)*X,(r[3]-22)*Y,1,0,0);v6over(g,v6crumple(W,H,12),r[0]*X,r[1]*Y,r[2]*X,r[3]*Y,'soft-light',.25);return}
   g.fillStyle=bgc(k>=5?mixHex(pk,'#000000',.04):'#d9d5d0');g.fillRect(0,0,W,H);
   if(k===6||k===7||k===8){}
   if(k===6){g.fillStyle='#ece9e4';g.fillRect(30*X,0,638*X,190*Y)}
   const top=k>=7?-1:160*Y;
   if(k<7){g.save();g.shadowColor='rgba(0,0,0,.18)';g.shadowBlur=8*s;g.fillStyle=pk;g.fillRect(0,top,W,H-top);g.restore();
    if(k<5){g.fillStyle=mixHex(pk,'#ffffff',.04);g.fillRect(0,top,W,190*Y);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,350*Y,W,2*Y)}
    else{g.fillStyle='#f0ece7';g.beginPath();g.moveTo(275*X,top+16*Y);g.lineTo(445*X,top+16*Y);g.lineTo(360*X,top+55*Y);g.closePath();g.fill()}
    const btn=(cx,cy)=>{g.save();g.shadowColor='rgba(0,0,0,.18)';g.shadowBlur=3*s;g.fillStyle=mixHex(pk,'#ffffff',.08);g.beginPath();g.arc(cx*X,cy*Y,28*X,0,7);g.fill();g.restore();g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.arc(cx*X,cy*Y,4*X,0,7);g.fill()};
    if(k<5)btn(314,300);btn(320,420);
    if(k<4){g.save();g.strokeStyle='rgba(245,242,238,.95)';g.lineWidth=2*s;g.beginPath();for(const c of STR[k]){g.moveTo(c[0]*X,c[1]*Y);g.bezierCurveTo(c[2]*X,c[3]*Y,c[4]*X,c[5]*Y,c[6]*X,c[7]*Y)}
     if(k===0){g.moveTo(314*X,300*Y);g.lineTo(326*X,425*Y);g.moveTo(326*X,300*Y);g.lineTo(312*X,425*Y)}g.stroke();g.restore()}}
   else{g.fillStyle=bgc(pk);g.fillRect(0,0,W,H);g.fillStyle='#efebe6';const y0=k===7?537:500;g.fillRect(33*X,y0*Y,642*X,(900-y0)*Y);if(k===8)coverZ(g,mi(0),60*X,862*Y,600*X,60*Y,1,0,0)}
   v6over(g,v6grain(W,H),0,0,W,H,'overlay',.2)}})}
/* ---------- 13 Jigsaw: puzzle pieces drop into place until the photo is whole ---------- */
{const P=v6P([300,70,70,70,70,70,70,70,70,70,70,70,70,70,70,70,130,70,130,70,70,200,130,70,70,70,340,70,70,70,1570]),
 A=[[26,30,29,27,28],[25,22,16,20,19],[13,0,9,10,24],[8,0,0,0,3],[2,17,7,5,14],[6,1,0,12,18],[21,4,11,15,23]],X0=-39,PW=157,Y0=-95,PH=155;
 const r=rng(404),HT=[],VT=[];for(let j=0;j<8;j++){HT.push([]);VT.push([]);for(let i=0;i<6;i++){HT[j].push(r()<.5?1:-1);VT[j].push(r()<.5?1:-1)}}
 function edge(g,x0,y0,x1,y1,t,s){if(!t){g.lineTo(x1,y1);return}const dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx=-uy*t,ny=ux*t,p=(a,b)=>[x0+ux*a*L+nx*b*L,y0+uy*a*L+ny*b*L];
  const q=[p(.36,0),p(.40,.02),p(.38,.12),p(.36,.2),p(.42,.28),p(.5,.28),p(.58,.28),p(.64,.2),p(.62,.12),p(.6,.02),p(.64,0)];
  g.lineTo(q[0][0],q[0][1]);g.bezierCurveTo(q[1][0],q[1][1],q[2][0],q[2][1],q[3][0],q[3][1]);g.bezierCurveTo(q[4][0],q[4][1],q[5][0],q[5][1],q[6][0],q[6][1]);
  g.bezierCurveTo(q[7][0],q[7][1],q[8][0],q[8][1],q[9][0],q[9][1]);g.quadraticCurveTo(q[9][0],q[9][1],q[10][0],q[10][1]);g.lineTo(x1,y1)}
 function piece(g,i,j,X,Y){const x=(X0+i*PW)*X,y=(Y0+j*PH)*Y,w=PW*X,h=PH*Y;g.beginPath();g.moveTo(x,y);
  edge(g,x,y,x+w,y,j>0?-HT[j][i]:0);edge(g,x+w,y,x+w,y+h,i<4?VT[j][i+1]:0);edge(g,x+w,y+h,x,y+h,j<6?HT[j+1][i]:0);edge(g,x,y+h,x,y,i>0?-VT[j][i]:0);g.closePath()}
 v6reg('mkJigsaw',{pv:1,sz:'45',build:v6build(P,k=>[0]),
  draw(g,W,H,fr){const k=v6at(P,fr.t),X=W/720,Y=H/900,s=X;g.fillStyle=bgc('#ffffff');g.fillRect(0,0,W,H);
   for(let j=0;j<7;j++)for(let i=0;i<5;i++)if(A[j][i]<=k){g.save();piece(g,i,j,X,Y);g.clip();v6full(g,mi(0),W,H);g.restore()}
   g.save();g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1.3*s;for(let j=0;j<7;j++)for(let i=0;i<5;i++)if(A[j][i]<=k){piece(g,i,j,X,Y);g.stroke()}g.restore()}})}
/* ---------- 14 Pinned Grid: nine pinned photos swing up one by one, then come down ---------- */
{const P=v6P([170,170,170,170,130,170,170,170,170,130,170,170,170,170,130,170,170,170,170,130,170,170,170,170,130,170,170,170]),
 CX=[[82,262],[272,452],[458,645]],CY=[[33,295],[317,579],[589,844]],ON=[0,1,2,5,4,3,6,7,8],OFF=[20,21,22,25,24,23,26,27,99],SW=[-2.2,-1.1,-.45];
 v6reg('mkPins',{pv:.35,sz:'45',build:v6build(P,k=>ON.map((a,i)=>k>=a&&k<OFF[i]?i:-1).filter(i=>i>=0)),
  draw(g,W,H,fr){const k=v6at(P,fr.t),X=W/720,Y=H/900,s=X;g.fillStyle=bgc('#e8e8e0');g.fillRect(0,0,W,H);v6over(g,v6grain(W,H),0,0,W,H,'overlay',.18);
   for(let i=0;i<9;i++){if(k<ON[i]||k>=OFF[i])continue;const c=CX[i%3],r=CY[(i/3)|0],w=(c[1]-c[0])*X,h=(r[1]-r[0])*Y,d=k-ON[i],a=(d<3?SW[d]:0)*Math.PI/180;
    g.save();g.translate((c[0]+c[1])/2*X,r[0]*Y+4*Y);g.rotate(a);g.shadowColor='rgba(0,0,0,.18)';g.shadowBlur=5*s;g.shadowOffsetY=2*s;g.fillStyle='#ddd';g.fillRect(-w/2,-4*Y,w,h);g.shadowColor='transparent';
    coverZ(g,mi(i),-w/2,-4*Y,w,h,1,0,0);g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(0,2*Y,2.6*s,0,7);g.fill();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.arc(-.7*s,1.3*Y,1*s,0,7);g.fill();g.restore()}}})}
/* ---------- 15–16 Poster Stack: a new folded poster lands on top each beat ---------- */
{const P=v6P(v6rep(330,7));
 const poster=(g,m,cx,cy,w,h,a,X,Y,s,seed)=>{g.save();g.translate(cx,cy);g.rotate(a*Math.PI/180);g.shadowColor='rgba(0,0,0,.22)';g.shadowBlur=9*s;g.shadowOffsetY=2*s;g.fillStyle='#efede9';g.fillRect(-w/2,-h/2,w,h);g.shadowColor='transparent';
   coverZ(g,m,-w/2,-h/2,w,h,1,0,0);v6over(g,v6crumple(w,h,seed),-w/2,-h/2,w,h,'soft-light',.45);
   g.fillStyle='rgba(255,255,255,.28)';g.fillRect(-w/2,-1*Y,w,2*Y);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(-w/2,1*Y,w,1.5*Y);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(-1*X,-h/2,2*X,h);g.restore()};
 const mk=(id,BASE,OFF,pv)=>v6reg(id,{pv,sz:'45',build:v6build(P,k=>[k%7,(k+6)%7,(k+5)%7]),
  draw(g,W,H,fr){const k=v6at(P,fr.t),X=W/720,Y=H/900,s=X;g.fillStyle=bgc('#d3d0cc');g.fillRect(0,0,W,H);
   for(let d=OFF.length-1;d>=0;d--){const o=OFF[d],b=BASE[(k-d+70)%7],ix=(k-d+70)%7;poster(g,mi(ix),(b[0]+o[0])*X,(b[1]+o[1])*Y,b[2]*X,b[3]*Y,b[4]+o[2],X,Y,s,20+ix)}}});
 mk('mkStack',v6rep([372,465,539,736,0],7),[[0,0,0],[-14,-22,-.6],[10,-30,.5],[-24,-12,1]],.3);}
/* ---------- 17 Paper Wall: sixteen crumpled sheets on a concrete wall turn into one photo ---------- */
{const P=v6P([350,...v6rep(80,15),1500]);
 function concrete(W,H){const k='cc'+W+'x'+H+ub()+(S.paperFx?'':'n');if(V6[k])return V6[k];const c=v6cv(W,H),g=c.getContext('2d'),r=rng(66);g.fillStyle=bgc('#8b8a7a');g.fillRect(0,0,W,H);
  for(let i=0;i<260;i++){g.fillStyle=`rgba(${r()<.5?'40,40,30':'200,200,185'},${r()*.08})`;g.beginPath();g.arc(r()*W,r()*H,(10+r()*80)*W/506,0,7);g.fill()}
  for(let i=0;i<70;i++){const x=r()*W;g.fillStyle=`rgba(40,40,30,${.04+r()*.08})`;g.fillRect(x,0,(1+r()*6)*W/506,H)}
  g.globalCompositeOperation='overlay';g.globalAlpha=.5;g.drawImage(v6grain(W,H),0,0,W,H);return V6[k]=c}
 v6reg('mkWall',{pv:1,sz:'916',build:v6build(P,k=>[0]),
  draw(g,W,H,fr){const k=v6at(P,fr.t),X=W/506,Y=H/900,s=X;g.drawImage(concrete(W,H),0,0);
   const gx=51*X,gy=168*Y,cw=99.25*X,ch=139.75*Y;g.save();g.shadowColor='rgba(0,0,0,.3)';g.shadowBlur=10*s;g.fillStyle='#e9e9e6';g.fillRect(gx,gy,cw*4,ch*4);g.restore();
   for(let n=0;n<16;n++){const i=n%4,j=(n/4)|0,x=gx+i*cw+.8*s,y=gy+j*ch+.8*s,w=cw-1.6*s,h=ch-1.6*s;
    if(k>=n+1)v6clip(g,x,y,w,h,()=>coverZ(g,mi(0),gx,gy,cw*4,ch*4,1,0,0));else{g.fillStyle='#f6f6f4';g.fillRect(x,y,w,h)}
    {const t=v6crumple(w,h,100+n);v6over(g,t,x,y,w,h,'multiply',k>=n+1?.38:.6);v6over(g,t,x,y,w,h,k>=n+1?'soft-light':'screen',k>=n+1?.8:.4)}}}})}

BGP.mkGlassine='glBg';BGK.mkGlassine={glBg:['c']};['slFlap','slDoor','slRing','slSlats','slTorn','slWeave','slPaper','mkJigsaw'].forEach(k=>{MAT[k]=1});MAT.mkString=f=>v6at(MKSP,f.t)>=11;
const V6IDS=['slFlap','slDoor','slRing','slSlats','slSpiral','slTorn','slWeave','slPaper','slStamp','mkFolder','mkGlassine','mkString','mkJigsaw','mkPins','mkStack','mkWall'];
{let at=ORDER.indexOf('scCollage');for(const id of V6IDS){if(at>=0)ORDER.splice(++at,0,id);else ORDER.push(id)}}
for(const id of V6IDS){SUG[id]={lib:'',sfx:'tap'};BGD[id]='#d6d3cf'}
Object.assign(NEED,{flash:6,slFlap:6,slDoor:6,slRing:10,slSlats:8,slSpiral:3,slTorn:8,slWeave:4,slPaper:4,slStamp:4,mkFolder:10,mkGlassine:4,mkString:6,mkJigsaw:1,mkPins:9,mkStack:7,mkWall:1});
const V6TN={slFlap:[['Split Flap','One horizontal cut: the bottom half turns to the next photo first, then the top follows.'],['قلّاب أفقي','قطع أفقي واحد: النصف السفلي يتحول للصورة التالية أولاً ثم يلحقه العلوي.']],
 slDoor:[['Split Door','One vertical cut: the right half opens on the next photo, then the left follows.'],['باب منقسم','قطع عمودي واحد: النصف الأيمن يفتح على الصورة التالية ثم يلحقه الأيسر.']],
 slRing:[['Ring Binder','Pages turn on four binder rings, one photo per page.'],['ملف الحلقات','صفحات تُقلب على أربع حلقات، صورة لكل صفحة.']],
 slSlats:[['Glass Slats','Glass strips and a centre cut: each strip changes to the next photo in turn.'],['شرائح زجاجية','شرائح زجاجية وقطع في المنتصف: كل شريحة تتحول للصورة التالية بالدور.']],
 slSpiral:[['Spiral Pad','A spiral-bound poster whose top and bottom halves flip separately.'],['دفتر سلك','بوستر بسلك حلزوني يتقلب نصفه العلوي والسفلي كلٌّ على حدة.']],
 slTorn:[['Torn Edge','The next photo is torn in over the last along a paper edge.'],['حافة ممزقة','الصورة التالية تدخل فوق السابقة بحافة ورق ممزق.']],
 slWeave:[['Weave','A checkerboard of tiles sweeps through four photos.'],['نسيج المربعات','رقعة مربعات تتبدل وتعبر بين أربع صور.']],
 slPaper:[['Paper Slide','The next photo slides in from the right in two steps, on a paper texture.'],['انزلاق ورقي','الصورة التالية تنزلق من اليمين على خطوتين بملمس ورق.']],
 slStamp:[['Stamp Slide','A postage stamp on paper; the next photo slides in from the right in two steps.'],['انزلاق الطابع','طابع بريد على ورق، والصورة التالية تنزلق داخله من اليمين على خطوتين.']],
 mkFolder:[['Folder Window','A strip of photos steps through the window of a kraft folder, with a script title.'],['نافذة الملف','شريط صور يتقدم خلف نافذة ملف كرتوني مع عنوان بخط يدوي.']],
 mkGlassine:[['Glassine Envelope','Four photos drop one by one into a see-through envelope.'],['ظرف شفاف','أربع صور تسقط واحدة تلو الأخرى داخل ظرف شفاف.']],
 mkString:[['String Envelope','The string unwinds, the flap opens, a photo card comes out and the photos follow.'],['ظرف الخيط','الخيط ينفك والغطاء ينفتح وتخرج بطاقة الصورة ثم تتوالى الصور.']],
 mkJigsaw:[['Jigsaw','Puzzle pieces drop into place until your photo is whole.'],['أحجية','قطع الأحجية تنزل في أماكنها حتى تكتمل صورتك.']],
 mkPins:[['Pinned Grid','Nine pinned photos swing up one by one in a 3×3 grid, then come down.'],['شبكة الدبابيس','تسع صور مثبتة بدبابيس تظهر واحدة تلو الأخرى في شبكة ٣×٣ ثم تختفي.']],
 mkStack:[['Poster Stack','A new folded poster lands neatly on top of the stack every beat.'],['رزمة بوسترات','بوستر مطوي جديد يستقر فوق الرزمة مع كل نبضة.']],
 mkWall:[['Paper Wall','Sixteen crumpled sheets on a concrete wall turn, one by one, into your photo.'],['جدار الورق','ست عشرة ورقة مجعدة على جدار خرساني تتحول واحدة تلو الأخرى إلى صورتك.']]};
for(const id in V6TN)TN[id]={en:V6TN[id][0],ar:V6TN[id][1]};
FS.push(['brand','editorial','fdText','text','mkFolder'],['brand','colour','fdKraft','color','mkFolder'],['brand','colour','ssPink','color','mkString'],['brand','colour','glBg','color','mkGlassine'],['brand','colour','glEnv','color','mkGlassine']);
Object.assign(L.en,{f_fdText:'Here: folder title',f_fdKraft:'Folder',f_ssPink:'Envelope',f_glBg:'Background',f_glEnv:'Envelope'});
Object.assign(L.ar,{f_fdText:'هنا عنوان الملف',f_fdKraft:'لون الملف',f_ssPink:'لون الظرف',f_glBg:'الخلفية',f_glEnv:'لون الظرف'});

/* sample photos: one click brings every replaced sample back */
Object.assign(L.en,{phRes:'Restore samples'});Object.assign(L.ar,{phRes:'استعادة الصور التجريبية'});
{const _mc=$('mcount');if(_mc){const b=document.createElement('button');b.type='button';b.className='lnk';b.id='phRes';b.hidden=true;$('shuf').after(b);
  b.addEventListener('click',()=>{Object.keys(PHO).forEach(k=>{delete PHO[k];delete SLOT_F['ph:'+k]});S.phEd={};if(isSample)loadSamples();blurKeyBump();refresh();galDraw()})}
 const _th=thumbs;thumbs=function(){const r=_th.apply(this,arguments),b=$('phRes');if(b){b.textContent=T_('phRes');$('demo').hidden=isSample;b.hidden=!(isSample&&(Object.keys(PHO).length||Object.keys(S.phEd||{}).length))}return r}}
