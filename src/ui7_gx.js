/* ======================================================================
   Four glass templates of the studio's own design. One flat background
   colour, no pattern and no words; the glass takes a colour of its own.
   gxLens   a lens crosses the photo, showing the next one, and opens it
   gxFlute  a slab of ribbed glass slides over and changes the photo
   gxCaps   four capsules; one opens clear while the others stay frosted
   gxStack  thick frosted plates in depth, the front one lifts away
   Drawn in 720 x 1280 units. No canvas filters: every phone looks alike.
   ====================================================================== */
Object.assign(DEF,{gxTint:'#ffffff'});if(S.gxTint===undefined)S.gxTint=DEF.gxTint;
const gxIO=t=>t<=0?0:t>=1?1:t<.5?8*t*t*t*t:1-Math.pow(-2*t+2,4)/2,gxO=t=>t<=0?0:t>=1?1:1-Math.pow(1-t,4),gxC=(v,a,b)=>Math.max(a,Math.min(b,v));
const gxT=a=>{const c=rgbA(rfS('gxTint'));return`rgba(${c[0]},${c[1]},${c[2]},${a})`};
let GXS=1;
function gxBegin(g,W,H,bg){g.fillStyle=bgc(bg);g.fillRect(0,0,W,H);const s=Math.min(W/720,H/1150);GXS=s;g.save();g.translate(W/2-360*s,H/2-640*s);g.scale(s,s)}
function gxShade(g,path,blur,dy,a){g.save();g.shadowColor=`rgba(12,14,20,${a})`;g.shadowBlur=blur*GXS;g.shadowOffsetY=dy*GXS;g.fillStyle='#777';path();g.fill();g.restore()}
/* a soft copy of a photo, filling the box; a still photo is softened once and kept */
const GXM=new WeakMap();
function gxSoft(g,im,x,y,w,h,z,q){const m=media[im],still=m&&m.kind==='img'&&!m.mb,key=still?[w,h,z,q,JSON.stringify(m.ed||0)].join():'';let c=null;if(still){const e=GXM.get(m);if(e&&e.el===m.el)c=e.k[key]||null;else GXM.set(m,{el:m.el,k:{}})}
  if(!c){let src=null;const step=(n,d)=>{let t,tg;if(n===54&&still){t=document.createElement('canvas');t.width=Math.ceil(w/d);t.height=Math.ceil(h/d);tg=t.getContext('2d')}else[t,tg]=tmp(n,w/d,h/d);tg.imageSmoothingEnabled=true;tg.imageSmoothingQuality='high';
      if(!src)coverZ(tg,im,0,0,t.width,t.height,z,0,0);else{tg.drawImage(src,0,0,t.width,t.height);[[1,0],[-1,0],[0,1],[0,-1]].forEach(([dx,dy],i)=>{tg.globalAlpha=1/(i+2);tg.drawImage(src,dx,dy,t.width,t.height)});tg.globalAlpha=1}src=t};
    step(50,q);step(51,q*2);step(52,q*2.6);step(53,q*1.6);step(54,q*.8);c=src;if(still)GXM.get(m).k[key]=c}
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(c,x,y,w,h)}
/* the lit edge of a piece of glass: bright at two corners, thin inside line */
function gxRim(g,path,x,y,w,h,t,a){g.save();path();g.clip();let q=g.createLinearGradient(x,y,x+w,y+h);q.addColorStop(0,`rgba(255,255,255,${.95*a})`);q.addColorStop(.28,`rgba(255,255,255,${.22*a})`);q.addColorStop(.62,`rgba(255,255,255,${.1*a})`);q.addColorStop(1,`rgba(255,255,255,${.75*a})`);
  g.strokeStyle=q;g.lineWidth=t;path();g.stroke();g.strokeStyle=`rgba(255,255,255,${.1*a})`;g.lineWidth=t*4;path();g.stroke();g.strokeStyle=`rgba(255,255,255,${.06*a})`;g.lineWidth=t*9;path();g.stroke();g.restore()}
const gxRR=(g,x,y,w,h,r)=>()=>rr(g,x,y,w,h,r);
const gxSteps=(n,d,sx,ids)=>{const b=Bld();for(let f=0;f<n*d;f++){const k=Math.floor(f/d);b.push({ph:'gx',t:f,sx:f%d===sx?'whoosh':null},ids(k).map(i=>mi(i)))}return b.T};

/* ---------- lens ---------- */
const GXL={x:80,y:215,w:560,h:850,r:46,d:66,n:6};
TPL.gxLens={fps:30,pv:.075,exact:1,clean:1,pure:1,sz:'916',build:()=>gxSteps(GXL.n,GXL.d,40,k=>[k%6,(k+1)%6]),
  draw(g,W,H,fr){const{x,y,w,h,r,d,n}=GXL,bg='#e4e0d9';gxBegin(g,W,H,bg);const k=Math.floor(fr.t/d),f=fr.t-k*d,A=mi(k%n),B=mi((k+1)%n),m=k%2?-1:1;
    const zA=1.05-.05*Math.min(1,(f+24)/90),box=gxRR(g,x,y,w,h,r);
    gxShade(g,box,54,26,.26);g.save();box();g.clip();coverZ(g,A,x,y,w,h,zA,0,0);g.restore();
    /* path of the lens: in from one side, a slow curve over the photo, then it opens */
    const tI=gxO(f/22),p=gxC(f/44,0,1),e=p*p*(3-2*p),op=gxIO((f-38)/26);
    let cx=360+m*(255-330*e+Math.sin(p*Math.PI)*-20),cy=415+400*e;cx+=(360-cx)*op;cy+=(640-cy)*op;const R=(146*tI)+(600)*op;if(R<2){g.restore();return}
    const circ=q=>()=>{g.beginPath();g.arc(cx,cy,q,0,Math.PI*2)},fade=1-gxC((op-.35)/.5,0,1),mag=1+.2*(1-op);
    const seen=z=>{g.save();g.translate(cx,cy);g.scale(z,z);g.translate(-cx,-cy);g.fillStyle=bgc(bg);g.fillRect(-900,-900,2600,3000);rr(g,x,y,w,h,r);g.clip();coverZ(g,B,x,y,w,h,1.05-.05*Math.min(1,24/90*op),0,0);g.restore()};
    if(op<.6){g.save();g.globalAlpha=fade;gxShade(g,circ(R),44,24,.34);g.restore()}
    g.save();if(op>.02){const gx=Math.pow(1-op,3)*200;rr(g,x-gx,y-gx,w+2*gx,h+2*gx,r+gx);g.clip()}
    circ(R)();g.clip();seen(mag);
    /* the rim bends the picture harder and harder */
    const N=9,band=Math.min(46,R*.3)*(1-op);if(band>1)for(let i=0;i<N;i++){const q=R-band*(1-i/N);g.save();g.beginPath();g.arc(cx,cy,R+1,0,Math.PI*2);g.arc(cx,cy,q,0,Math.PI*2,true);g.clip();seen(mag*(1-.055*Math.pow((i+1)/N,1.6)*(i+1)));g.restore()}
    if(fade>0){g.globalAlpha=fade;g.fillStyle=gxT(.07);g.fillRect(cx-R,cy-R,2*R,2*R);let q=g.createRadialGradient(cx-R*.35,cy-R*.5,0,cx-R*.35,cy-R*.5,R*1.1);q.addColorStop(0,'rgba(255,255,255,.26)');q.addColorStop(.5,'rgba(255,255,255,.03)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(cx-R,cy-R,2*R,2*R);
      q=g.createRadialGradient(cx,cy,R*.8,cx,cy,R);q.addColorStop(0,'rgba(10,14,24,0)');q.addColorStop(1,'rgba(10,14,24,.2)');g.fillStyle=q;g.fillRect(cx-R,cy-R,2*R,2*R);gxRim(g,circ(R),cx-R,cy-R,2*R,2*R,3.4,1)}
    g.restore();g.restore()}};

/* ---------- ribbed slab ---------- */
const GXF={x:70,y:190,w:580,h:900,r:44,d:60,n:6,sw:300,rib:37.5};
TPL.gxFlute={fps:30,pv:.04,exact:1,clean:1,pure:1,sz:'916',build:()=>gxSteps(GXF.n,GXF.d,24,k=>[k%6,(k+1)%6]),
  draw(g,W,H,fr){const{x,y,w,h,r,d,n,sw,rib}=GXF;gxBegin(g,W,H,'#1f2a27');const k=Math.floor(fr.t/d),f=fr.t-k*d,A=mi(k%n),B=mi((k+1)%n),m=k%2,t=gxIO((f-16)/42);
    /* the slab rests over one side, then crosses to the other */
    const L=x-34,Rr=x+w+34-sw,sx=m?Rr+(L-Rr)*t:L+(Rr-L)*t,sy=y-46,sh=h+92;
    
    /* the change happens under the glass: a line hidden inside the slab */
    const cut=m?sx+sw*(1-t):sx+sw*t,box=gxRR(g,x,y,w,h,r);
    const pic=(z,sg)=>{sg.save();sg.beginPath();if(m)sg.rect(cut,y-9,2000,h+18);else sg.rect(cut-2000,y-9,2000,h+18);sg.clip();coverZ(sg,B,x,y,w,h,1.045,0,0);sg.restore();sg.save();sg.beginPath();if(m)sg.rect(cut-2000,y-9,2000,h+18);else sg.rect(cut,y-9,2000,h+18);sg.clip();coverZ(sg,A,x,y,w,h,1.045,0,0);sg.restore()};
    gxShade(g,box,60,30,.42);g.save();box();g.clip();pic(1,g);g.restore();
    const slab=gxRR(g,sx,sy,sw,sh,30);g.save();gxShade(g,slab,50,22,.34);slab();g.clip();
    g.fillStyle=bgc('#1f2a27');g.fillRect(sx,sy,sw,sh);
    const nR=Math.round(sw/rib);for(let i=0;i<nR;i++){const rx=sx+i*rib,c=rx+rib/2;g.save();g.beginPath();g.rect(rx-.3,sy,rib+.6,sh);g.clip();
      /* each rib gathers a slice three times its own width */
      g.translate(c,0);g.scale(1/2.7,1);g.translate(-c,0);box();g.clip();pic(1,g);g.restore();
      let q=g.createLinearGradient(rx,0,rx+rib,0);q.addColorStop(0,'rgba(0,0,0,.30)');q.addColorStop(.16,'rgba(0,0,0,.04)');q.addColorStop(.34,'rgba(255,255,255,.26)');q.addColorStop(.5,'rgba(255,255,255,.05)');q.addColorStop(.84,'rgba(0,0,0,.05)');q.addColorStop(.95,'rgba(255,255,255,.2)');q.addColorStop(1,'rgba(0,0,0,.24)');g.fillStyle=q;g.fillRect(rx,sy,rib+.5,sh)}
    g.fillStyle=gxT(.075);g.fillRect(sx,sy,sw,sh);
    let q=g.createLinearGradient(0,sy,0,sy+sh);q.addColorStop(0,'rgba(255,255,255,.22)');q.addColorStop(.12,'rgba(255,255,255,0)');q.addColorStop(.88,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.2)');g.fillStyle=q;g.fillRect(sx,sy,sw,sh);
    gxRim(g,slab,sx,sy,sw,sh,3,1);g.restore();g.restore()}};

/* ---------- capsules ---------- */
const GXP={n:4,y:180,h:920,gap:16,small:84,x0:34,x1:686,d:58};
TPL.gxCaps={fps:30,pv:.1,exact:1,clean:1,pure:1,sz:'916',build:()=>gxSteps(GXP.n,GXP.d,34,()=>[0,1,2,3]),
  draw(g,W,H,fr){const{n,y,h,gap,small,x0,x1,d}=GXP;gxBegin(g,W,H,'#d5dae0');const k=Math.floor(fr.t/d),f=fr.t-k*d,seq=[0,2,1,3],a=seq[k%n],b=seq[(k+1)%n],tt=gxC((f-26)/30,0,1),t=gxIO(tt),pop=Math.sin(tt*Math.PI)*.035;
    const o=[...Array(n)].map((_,i)=>(i===a?1-t:0)+(i===b?t:0)),big=x1-x0-gap*(n-1)-small*(n-1);let x=x0;
    for(let i=0;i<n;i++){const w=small+(big-small)*o[i],q=o[i],ins=(1-q)*54+pop*h*.4,yy=y+ins,hh=h-2*ins,R=Math.min(w/2,42+20*q),path=gxRR(g,x,yy,w,hh,R),im=mi(i),fr0=1-gxC(q*1.5,0,1);
      gxShade(g,path,38,20,.2+.08*q);g.save();path();g.clip();
      const pw=470,ph=h,px=x+w/2-pw/2,z=1.14-.12*q;
      if(fr0<1)coverZ(g,im,px,y,pw,ph,z,0,0);
      if(fr0>0){g.save();g.globalAlpha*=fr0;gxSoft(g,im,px,y,pw,ph,1.14,14);g.fillStyle=gxT(.2);g.fillRect(x,yy,w,hh);g.restore()}
      let s=g.createLinearGradient(x,0,x+w,0);const e=Math.min(.45,16/w);s.addColorStop(0,`rgba(255,255,255,${.42-.2*q})`);s.addColorStop(e,'rgba(255,255,255,.03)');s.addColorStop(1-e,'rgba(0,0,0,.02)');s.addColorStop(1,`rgba(0,0,0,${.2-.08*q})`);g.fillStyle=s;g.fillRect(x,yy,w,hh);
      if(fr0>0){s=g.createLinearGradient(x,0,x+w,0);s.addColorStop(.18,'rgba(255,255,255,0)');s.addColorStop(.3,`rgba(255,255,255,${.34*fr0})`);s.addColorStop(.4,'rgba(255,255,255,0)');g.fillStyle=s;g.fillRect(x,yy+34,w,hh-68)}
      gxRim(g,path,x,yy,w,hh,3,1);g.restore();x+=w+gap}
    g.restore()}};

/* ---------- plates ---------- */
const GXK={n:6,d:54,w:540,h:800,b:38,r:66};
/* depth 0 is the front plate; -1 has left over the top */
const gxPose=o=>{if(o<0){const t=-o;return{x:360+120*t*t,y:690-1150*t*t-40*t,s:1+.05*t,r:9*t*t,a:1}}return{x:360,y:690-o*92,s:1-o*.105,r:0,a:gxC(3.6-o,0,1)}};
function gxPlate(g,i,o){const{w,h,b,r}=GXK,p=gxPose(o),im=mi(i);g.save();g.globalAlpha*=p.a;g.translate(p.x,p.y);g.rotate(p.r*Math.PI/180);g.scale(p.s,p.s);const path=gxRR(g,-w/2,-h/2,w,h,r);
  if(o>=1){g.beginPath();g.rect(-w,-h/2-90,2*w,300);g.clip()} /* only its top edge shows */
  gxShade(g,path,60,30,.3);g.save();path();g.clip();gxSoft(g,im,-w/2,-h/2,w,h,1.06,16);
  g.fillStyle=gxT(.3);g.fillRect(-w/2,-h/2,w,h);let q=g.createLinearGradient(-w/2,-h/2,w/2,h/2);q.addColorStop(0,'rgba(255,255,255,.4)');q.addColorStop(.35,'rgba(255,255,255,.04)');q.addColorStop(.7,'rgba(255,255,255,.02)');q.addColorStop(1,'rgba(255,255,255,.26)');g.fillStyle=q;g.fillRect(-w/2,-h/2,w,h);
  const inn=gxRR(g,-w/2+b,-h/2+b,w-2*b,h-2*b,r-b+6);g.save();inn();g.clip();coverZ(g,im,-w/2+b,-h/2+b,w-2*b,h-2*b,1.02+.05*gxC(o,0,1),0,0);if(o>0){g.fillStyle=`rgba(20,26,36,${.06*Math.min(3,o)})`;g.fillRect(-w/2,-h/2,w,h)}g.restore();
  g.save();g.shadowColor='rgba(16,20,30,.35)';g.shadowBlur=12*GXS;inn();g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=1.8;g.stroke();g.restore();gxRim(g,path,-w/2,-h/2,w,h,3.6,1);g.restore();g.restore()}
TPL.gxStack={fps:30,pv:.02,exact:1,clean:1,pure:1,sz:'916',build:()=>gxSteps(GXK.n,GXK.d,24,k=>[0,1,2,3,4].map(i=>(k+i)%6)),
  draw(g,W,H,fr){const{n,d}=GXK,bg='#aab7c4';gxBegin(g,W,H,bg);const k=Math.floor(fr.t/d),f=fr.t-k*d,t=gxIO((f-18)/34),L=[];for(let i=4;i>=0;i--){const o=i-t;if(o<3.6)L.push([(k+i)%n,o])}
    L.forEach(([i,o])=>gxPlate(g,i,o));g.restore()}};

const GXI={gxLens:['#e4e0d9',6,['Glass Lens','A glass lens glides over the photo, bends it, and opens the next one.'],['العدسة الزجاجية','عدسة زجاجية تعبر فوق الصورة وتثنيها ثم تنفتح على التالية.']],
  gxFlute:['#1f2a27',6,['Fluted Glass','A slab of ribbed glass slides across and leaves the next photo behind it.'],['الزجاج المضلّع','لوح زجاج مضلّع ينزلق فوق الصورة ويترك التالية خلفه.']],
  gxCaps:['#d5dae0',4,['Glass Capsules','Four glass capsules; one opens clear while the others stay frosted.'],['كبسولات زجاجية','أربع كبسولات زجاجية، تنفتح واحدة صافية وتبقى الأخرى ضبابية.']],
  gxStack:['#aab7c4',6,['Glass Plates','Thick frosted plates in depth; the front one lifts away and the next steps forward.'],['ألواح زجاجية','ألواح زجاج ضبابي متتالية، يرتفع الأمامي ويتقدّم الذي خلفه.']]};
for(const id in GXI){const c=GXI[id];TN[id]={en:c[2],ar:c[3]};BGD[id]=c[0];NEED[id]=c[1];SUG[id]={lib:'',sfx:'whoosh'};ORDER.push(id)}
FS.push(['brand','colour','gxTint','color',Object.keys(GXI).join(' ')]);Object.assign(L.en,{f_gxTint:'Glass colour'});Object.assign(L.ar,{f_gxTint:'لون الزجاج'});
