/* ======================================================================
   Ten templates from Haitham's reference reels, without words or logos.
   Every one lays itself out for the frame (tall, square, wide, very wide)
   and for the shape of the photos: nothing is stretched and no layout is a
   crop of another. Frame numbers follow the references' own rhythm.
   ====================================================================== */
const rvC=(v,a,b)=>Math.max(a==null?0:a,Math.min(b==null?1:b,v)),rvIO=t=>{t=rvC(t);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2},rvIO5=t=>{t=rvC(t);return t<.5?16*t*t*t*t*t:1-Math.pow(-2*t+2,5)/2},rvO=t=>1-Math.pow(1-rvC(t),4),rvIn=t=>Math.pow(rvC(t),3),rvSm=t=>{t=rvC(t);return t*t*(3-2*t)};
const rvM=(i,n)=>((i%n)+n)%n; /* a loop ends on the photo it began with */
const rvAsp=(a,b)=>Math.max(a,Math.min(b,medAsp())),rvBg=(g,W,H,c)=>{g.fillStyle=bgc(c);g.fillRect(0,0,W,H)};
const rvP=(g,i,x,y,w,h,z,r,ox,oy)=>{if(r){g.save();rr(g,x,y,w,h,r);g.clip()}coverZ(g,mi(i),x,y,w,h,z||1,ox||0,oy||0);if(r)g.restore()};
/* one soft shadow per card shape, drawn once and stretched: blurring every card on every frame is slow on phones */
const RVS=new Map();
function rvShadow(g,x,y,w,h,r,b,dy,a){const k=200/Math.max(w,h),W=Math.max(4,Math.round(w*k)),H=Math.max(4,Math.round(h*k)),B=Math.max(1,Math.round(b*k)),P=B*2,key=[W,H,Math.round((r||0)*k),B].join();let c=RVS.get(key);
  if(!c){c=document.createElement('canvas');c.width=W+2*P;c.height=H+2*P;const q=c.getContext('2d');q.shadowColor='#08080e';q.shadowBlur=B;q.shadowOffsetX=c.width*2;q.fillStyle='#000';rr(q,P-c.width*2,P,W,H,(r||0)*k);q.fill();RVS.set(key,c);if(RVS.size>40)RVS.delete(RVS.keys().next().value)}
  g.save();g.globalAlpha*=a;g.drawImage(c,x-P/k,y-P/k+dy,w+2*P/k,h+2*P/k);g.restore()}
/* a scene as wide as the frame: one photo, or two or three whole ones when the frame is much wider than they are */
function rvScene(g,i,x,y,w,h,z,ox,oy,lim){const a=w/h,p=medAsp();let n=1;if(a/p>(lim||1.6)){let d=9;for(let k=1;k<=4;k++){const e=Math.abs(Math.log(a/k/p));if(e<d-.02){d=e;n=k}}}if(n<2){coverZ(g,mi(i),x,y,w,h,z||1,ox||0,oy||0);return}
  g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x+w/2+(ox||0)*w,y+h/2+(oy||0)*h);const c=n>>1;for(let j=0;j<n;j++)coverZ(g,mi(i+(j-c+n)%n*5),-w/2+j*w/n-(j?.4:0),-h/2,w/n+.8,h,z||1,0,0);g.restore()}
/* a long strip: it only divides when it is much longer than the photos */
const rvStrip=(g,i,x,y,w,h,z,ox,oy)=>rvScene(g,i,x,y,w,h,z,ox,oy,3.2);
/* a photo prepared at card size, kept while it stays the same: for cards that are drawn in slices */
const RVK=new Map();
function rvCard(i,w,h){const k0=mi(i),m=media[k0];w=Math.max(8,Math.round(w));h=Math.max(8,Math.round(h));if(!m)return tmp(70,w,h)[0];const live=m.kind==='vid'||m.mb;if(!m.el.__rk)m.el.__rk=Math.random().toString(36).slice(2);
  const key=[live?'v'+k0:m.el.__rk,w,h,S.fit,JSON.stringify(m.ed||0)].join();let c=RVK.get(key);if(c&&!live)return c;if(!c){c=document.createElement('canvas');c.width=w;c.height=h;RVK.set(key,c);if(RVK.size>30)RVK.delete(RVK.keys().next().value)}coverZ(c.getContext('2d'),k0,0,0,w,h,1,0,0);return c}
const rvFace=(g,i,x,y,w,h,r,cw,ch)=>{g.save();rr(g,x,y,w,h,r);g.clip();g.drawImage(rvCard(i,cw,ch),x,y,w,h);g.restore()};
/* n frames; which photos a frame shows is only worked out when there are videos to keep in step */
function rvTpl(id,o){TPL[id]={fps:30,pv:o.pv||.3,exact:1,clean:1,pure:1,resp:1,
  build(){const b=Bld(),vid=media.some(m=>m.kind==='vid'),z=size();let q=null;if(vid){const c=document.createElement('canvas');c.width=Math.round(z.w/40);c.height=Math.round(z.h/40);q=c.getContext('2d')}const r0=[IMGREC.on,IMGREC.k,IMGREC.m,IMGREC.ix];
    for(let t=0;t<o.n;t++){let ids=[];if(vid){IMGREC.on=true;IMGREC.k=[];IMGREC.ix=new Set();const R=RT;RT=id;try{q.save();o.draw(q,q.canvas.width,q.canvas.height,t)}catch(e){}finally{q.restore();RT=R;ids=[...IMGREC.ix];[IMGREC.on,IMGREC.k,IMGREC.m,IMGREC.ix]=r0}}b.push({ph:'rv',t,sx:(o.sfx&&o.sfx(t))||null},ids)}return b.T},
  draw(g,W,H,f){o.draw(g,W,H,f.t)}};
  TN[id]={en:o.en,ar:o.ar};BGD[id]=o.bg;NEED[id]=o.need;SUG[id]={lib:'',sfx:o.snd||'whoosh'};ORDER.push(id)}
/* the scene drawn a few times along its movement: a cheap, even motion blur */
function rvGhost(g,n,fn){for(let i=0;i<n;i++){g.save();g.globalAlpha*=1/(i+1);fn(n<2?0:i/(n-1)-.5);g.restore()}}

/* ---------- 1 · curve: the row bends open towards the edges ---------- */
rvTpl('rvCurve',{n:384,pv:.16,bg:'#e9eaee',need:8,sfx:t=>t%48===10?'whoosh':null,
  en:['Curved Row','A row of photos opens like a lens towards both edges and glides one photo at a time.'],ar:['الصف المنحني','صف صور ينفتح كالعدسة نحو الحافتين وينزلق صورة بعد صورة.'],
  draw(g,W,H,t){rvBg(g,W,H,'#e9eaee');const a=rvAsp(.62,1.5),k=Math.floor(t/48),e=rvIO5((t%48-6)/24),s=k+e,mv=Math.sin(Math.PI*e),ch=Math.min(H*.52,W*(W>H?.42:.52)/a),cw=ch*a,HF=W/2,top=Math.min(1.8,H*.97/ch),gp=.055;
    const X=u=>{const q=Math.abs(u),o=Math.max(0,q-.5);return Math.sign(u)*cw*(1+.5*mv)*(q+1.15*Math.pow(o,1.55))},flare=x=>{const q=rvC((Math.abs(x)-cw*.55)/(HF-cw*.55));return ch*(1+(top-1)*Math.pow(q,2.1))};
    g.beginPath();for(let j=0;j<=80;j++){const x=-HF+W*j/80;g[j?'lineTo':'moveTo'](HF+x,H/2-flare(x)/2)}for(let j=80;j>=0;j--){const x=-HF+W*j/80;g.lineTo(HF+x,H/2+flare(x)/2)}g.closePath();g.clip();
    const c0=Math.round(s);for(let d=-5;d<=5;d++){const i=c0+d,u0=i-s-.5+gp/2,u1=i-s+.5-gp/2;if(X(u1)<-HF||X(u0)>HF)continue;const c=rvCard(rvM(i,8),cw,ch),N=44;
      for(let j=0;j<N;j++){const x0=X(u0+(u1-u0)*j/N),x1=X(u0+(u1-u0)*(j+1)/N);if(x1<-HF-2||x0>HF+2)continue;const h=Math.max(flare(x0),flare(x1))+1;g.drawImage(c,c.width*j/N,0,c.width/N,c.height,HF+x0,H/2-h/2,x1-x0+(j<N-1?.8:0),h)}}}});

/* ---------- 2 · corridor: two walls of photos in perspective ---------- */
rvTpl('rvHall',{n:420,pv:.3,bg:'#8f0a22',need:8,sfx:t=>t%105===40?'whoosh':null,
  en:['Photo Corridor','The camera walks between two walls of photos over a glossy floor.'],ar:['ممر الصور','الكاميرا تمشي بين جدارين من الصور فوق أرضية لامعة.'],
  draw(g,W,H,t){const b=rgbA(bgc('#8f0a22')),col=(k,a)=>{const m=k<1?b.map(v=>v*k):b.map(v=>v+(255-v)*(k-1));return`rgba(${Math.round(m[0])},${Math.round(m[1])},${Math.round(m[2])},${a==null?1:a})`},cx=W/2,cy=H*.48;
    let q=g.createRadialGradient(cx,cy,0,cx,cy,Math.hypot(W,H)*.56);q.addColorStop(0,col(1.12));q.addColorStop(.45,col(.86));q.addColorStop(1,col(.4));g.fillStyle=q;g.fillRect(0,0,W,H);
    const p=t/420,n=8,cam=n*(p+.028*Math.sin(p*Math.PI*4)),a=rvAsp(.7,1.4),kh=Math.min(1.12,.86*H/W),A=W*.5,pr=z=>A/z; /* z = 1 lands on the edge of the frame */
    const D=1.9*a*kh,gap=.1*D,far=9;const L=[];for(const s of[-1,1])for(let j=-2;j<Math.ceil(far/D)+1;j++){const base=Math.floor(cam/1)+j,z0=(base-cam)*D+.78+(s>0?D*.5:0);if(z0>far||z0+D<.42)continue;L.push([z0,s,base])}
    L.sort((x,y)=>y[0]-x[0]);const ch=Math.min(H*.8,W*1.1),cw=ch*a;
    for(const pass of[0,1]){g.save();if(pass){g.beginPath();for(const m of[-1,1]){g.moveTo(cx,cy);g.lineTo(cx+m*W,cy-kh*W);g.lineTo(cx+m*W,cy+kh*W);g.closePath()}g.clip()}
    for(const[z0,s,base]of L){const c=rvCard(rvM(base,8)*2+(s>0?1:0),cw,ch),N=z0<1.6?30:z0<3.5?12:6,za=z0+gap/2,zb=z0+D-gap/2,dim=rvC((z0-1.5)/6);
      for(let j=0;j<N;j++){const u0=j/N,u1=(j+1)/N,zz0=za+(zb-za)*u0,zz1=za+(zb-za)*u1;if(zz1<.4)continue;const x0=pr(Math.max(.4,zz0)),x1=pr(zz1);if(x1>A*1.02)continue;const h=2*kh*x0+(pass?1:0),l=s<0?cx-x0:cx+x1,w=x0-x1+.8,sx=s<0?u0:1-u1;
        if(!pass){g.save();g.globalAlpha=.2*(1-dim);g.translate(0,cy+h/2);g.scale(1,-1);g.drawImage(c,c.width*sx,c.height*.55,c.width/N,c.height*.45,l,-h*.45-h*.012,w,h*.45);g.restore();continue}
        g.drawImage(c,c.width*sx,0,c.width/N,c.height,l,cy-h/2,w,h);
        if(dim>.02){g.fillStyle=col(.8,dim*.75);g.fillRect(l,cy-h/2,w,h)}}}g.restore()}
    q=g.createLinearGradient(0,cy+H*.1,0,H);q.addColorStop(0,col(.42,0));q.addColorStop(1,col(.36,.9));g.fillStyle=q;g.fillRect(0,cy+H*.1,W,H);
    q=g.createRadialGradient(cx,cy,0,cx,cy,W*.12);q.addColorStop(0,col(1.18,.95));q.addColorStop(.35,col(1.1,.8));q.addColorStop(1,col(1,0));g.fillStyle=q;g.fillRect(cx-W*.12,cy-W*.12,W*.24,W*.24)}});

/* ---------- 4 · arc: cards on the rim of a big wheel ---------- */
rvTpl('rvArc',{n:320,pv:.02,bg:'#dfe0e2',need:8,snd:'slap',sfx:t=>t%40===12?'slap':null,
  en:['Card Arc','Photo cards ride the rim of a large wheel, one crisp step at a time.'],ar:['قوس البطاقات','بطاقات صور على حافة عجلة كبيرة تتقدم خطوة حادة في كل مرة.'],
  draw(g,W,H,t){rvBg(g,W,H,'#dfe0e2');const wide=W>H*1.1,a=rvAsp(.78,1.62),k=Math.floor(t/40),s=k+rvIO5((t%40-2)/32);
    /* tall frames: the wheel stands at the left; wide frames: it lies below */
    const cw=wide?Math.min(H*.62*a,W*.4):Math.min(W*.66,H*(W/H>.7?.56:.4)*a),ch=cw/a,R=wide?H*1.9:W*1.36,st=(wide?cw*.9:ch*.86)/R,ox=wide?W/2:W*.56-R,oy=wide?H*.5+R:H/2,N=Math.ceil((wide?W:H)/(st*R)/2)+1,r=Math.min(cw,ch)*.035;
    const c0=Math.round(s);for(let d=-N;d<=N;d++){const i=c0+d,q=i-s,an=q*st;g.save();if(wide){g.translate(ox+Math.sin(an)*R,oy-Math.cos(an)*R);g.rotate(an)}else{g.translate(ox+Math.cos(an)*R,oy+Math.sin(an)*R);g.rotate(an)}
      rvShadow(g,-cw/2,-ch/2,cw,ch,r,cw*.09,wide?cw*.02:-cw*.015,.34);rvFace(g,rvM(i,8),-cw/2,-ch/2,cw,ch,r,cw,ch);
      /* the next card's shade falls on this one */
      rr(g,-cw/2,-ch/2,cw,ch,r);g.clip();const m=wide?g.createLinearGradient(cw*.2,0,cw*.5,0):g.createLinearGradient(0,ch*.2,0,ch*.5);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(1,'rgba(0,0,0,.42)');g.fillStyle=m;g.fillRect(-cw/2,-ch/2,cw,ch);g.restore()}
    if(wide)return;const v=g.createLinearGradient(0,H*.72,0,H);v.addColorStop(0,'rgba(20,20,24,0)');v.addColorStop(1,'rgba(20,20,24,.42)');g.fillStyle=v;g.fillRect(0,0,W,H)}});

/* ---------- 5 · bulletin: rows, discs and steps in one strong colour ---------- */
Object.assign(DEF,{rvRed:'#d2001a'});if(S.rvRed===undefined)S.rvRed=DEF.rvRed;
const rvGrey=(g,x,y,w,h)=>mono(g,x,y,w,h),rvTint=(g,x,y,w,h,c,a)=>{rvGrey(g,x,y,w,h);g.save();g.globalAlpha*=a==null?1:a;g.globalCompositeOperation='multiply';g.fillStyle=c;g.fillRect(x,y,w,h);g.globalCompositeOperation='screen';g.globalAlpha*=.3;g.fillRect(x,y,w,h);g.restore()};
function rvRows(g,W,H,t,seed,c){const a=Math.max(1,rvAsp(.8,1.7)),rows=Math.max(3,Math.round(H/(W/(W>H?3:1.9)/a))),h=H/rows,w=h*a;const N=Math.ceil(W/w)+3;for(let r=0;r<rows;r++){const dir=r%2?1:-1,off=((t*w*.021*dir)%w+w)%w-w,sh=Math.floor(t*.021*dir);
    for(let j=0;j<N;j++){const id=((j-sh)*3+r*5+seed)%40+40,kind=[2,1,3,5,4,0,2,3,1,5][(id*7+r*3+(id>>2))%10],x=off+j*w,y=r*h;if(kind===4){g.fillStyle=c;g.fillRect(x,y,w+1,h+1);continue}coverZ(g,mi(id),x,y,w+1,h+1,1.03,0,0);if(kind===1)rvTint(g,x,y,w+1,h+1,c);else if(kind===3||kind===0)rvGrey(g,x,y,w+1,h+1)}}}
function rvMarks(g,W,H,t,n){const r=rng(41);g.save();g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=Math.max(1,Math.min(W,H)*.0022);for(let i=0;i<n;i++){const x=(r()+Math.sin(t*.01+i)*.03)*W,y=(r()+t*.0012*(r()-.5))*H,s=Math.min(W,H)*(.008+.012*r()),on=Math.sin(t*.13+i*2.1);if(on<.1)continue;g.globalAlpha=on*.9;g.beginPath();if(i%3){g.moveTo(x-s,y);g.lineTo(x+s,y);g.moveTo(x,y-s);g.lineTo(x,y+s)}else g.arc(x,y,s*.6,0,7);g.stroke()}g.restore()}
rvTpl('rvNews',{n:312,pv:.02,bg:'#d9d9d9',need:12,sfx:t=>({0:'whoosh',38:'whoosh',54:'thump',98:'whoosh',134:'slap',168:'thump',198:'glitch',206:'glitch',214:'glitch',222:'glitch',232:'whoosh',274:'whoosh'})[t],
  en:['Bulletin','Sliding rows, growing discs and stepped bars in one strong colour, at news pace.'],ar:['النشرة','صفوف منزلقة ودوائر تتسع وأشرطة متدرجة بلون واحد قوي وإيقاع إخباري.'],
  draw(g,W,H,t){if(t>=48)t+=18;const c=rfS('rvRed'),pale=bgc('#d9d9d9'),M=Math.hypot(W,H)/2,U=Math.min(W,H),disc=(r,fn)=>{if(r<=0)return;g.save();g.beginPath();g.arc(W/2,H/2,r,0,7);g.clip();fn();g.restore()},fill=k=>()=>{g.fillStyle=k;g.fillRect(0,0,W,H)};
    const photo=(i,z,md)=>()=>{rvFull(g,W,H,i,z);if(md==='r')rvTint(g,0,0,W,H,c,.82);else if(md==='g')rvGrey(g,0,0,W,H)};
    if(t<48){const e=rvIn((t-36)/12),s=1+e*2.6;g.save();g.translate(W/2,H/2);g.scale(s,s);g.translate(-W/2,-H/2);rvRows(g,W,H,t,3,c);g.restore();if(t>40){g.save();g.globalAlpha=rvSm((t-40)/7);fill(c)();g.restore()}rvMarks(g,W,H,t,7);return}
    if(t<116){ /* colour, then rings that open on a photo */const z=1.12-.07*rvO((t-78)/36);if(t<94)fill(c)();else photo(1,z,'r')();if(t<94){disc(M*rvIO((t-66)/16)*1.05,fill(pale));disc(M*rvIO((t-70)/17)*1.05,fill(c));disc(M*rvIO((t-75)/18)*1.05,photo(1,z,'r'))}rvMarks(g,W,H,t,10);return}
    if(t<186){ /* whip to the next photo beside a panel of colour; steps bring the one after */
      const e=rvO((t-116)/12),wide=W>H*1.1,pw=(wide?W*.16:W*.14)*(1-.45*rvSm((t-116)/70));g.save();g.translate((1-e)*W,0);photo(3,1.1-.04*rvC((t-116)/40),'g')();rvTint(g,W-pw,0,pw,H,c);g.restore();if(e<1){g.save();g.translate(-e*W,0);photo(1,1.05,'r')();g.restore()}
      if(t>=148){const n=wide?5:3,w=W/n;for(let j=0;j<n;j++){const q=rvIO((t-148-j*3.2)/22),y=H*(1-q),b=H*.13*Math.sin(Math.PI*rvC(q));if(q<=0)continue;g.save();g.beginPath();g.rect(j*w-.5,y,w+1,H-y);g.clip();photo(5,1.08-.05*rvC((t-150)/36))();g.restore();g.fillStyle=c;g.fillRect(j*w-.5,y-b,w+1,b)}}rvMarks(g,W,H,t,6);return}
    if(t<216){const z=1.12-.06*rvO((t-192)/26);if(t<206){photo(5,1.03)();disc(M*rvIO((t-184)/14)*1.05,fill(c));disc(M*rvIO((t-188)/14)*1.05,fill(pale));disc(M*rvIO((t-191)/15)*1.05,photo(7,z,0))}else photo(7,z,0)();rvMarks(g,W,H,t,6);return}
    if(t<250){ /* four torn cuts */const j=Math.floor((t-216)/8.5),f=(t-216)%8.5,i=8+j;photo(i,1.08,'g')();if(f<4){const r=rng(t*7+3);for(let k=0;k<9;k++){const y=r()*H,h=H*(.015+.06*r()),d=(r()-.5)*W*.16*(1-f/4);g.save();g.beginPath();g.rect(0,y,W,h);g.clip();g.translate(d,0);photo(i,1.12,k%4===0?'r':'g')();g.restore()}}return}
    if(t<300){const e=rvIn((t-286)/14),s=1+e*2.4;g.save();g.translate(W/2,H/2);g.scale(s,s);g.translate(-W/2,-H/2);rvRows(g,W,H,t,17,c);g.restore();if(t>290){g.save();g.globalAlpha=rvSm((t-290)/9);photo(2,1.1,'r')();g.restore()}rvMarks(g,W,H,t,7);return}
    photo(2,1.1-.05*rvC((t-300)/30),'r')();rvMarks(g,W,H,t,9)}});
FS.push(['brand','colour','rvRed','color','rvNews']);L.en.f_rvRed='Main colour';L.ar.f_rvRed='اللون الرئيسي';

/* ---------- 6 · diagonal deck ---------- */
rvTpl('rvPlates',{n:280,pv:.02,bg:'#ffffff',need:10,snd:'paper',sfx:t=>t%28===12?'paper':null,
  en:['Diagonal Deck','Cards rise from the lower corner to the front, then fall in line behind on the other side.'],ar:['الرزمة المائلة','بطاقات تصعد من الزاوية السفلى إلى المقدمة ثم تصطف خلفها في الجهة الأخرى.'],
  draw(g,W,H,t){rvBg(g,W,H,'#ffffff');const a=rvAsp(.66,1.5),k=Math.floor(t/28),s=k+rvIO5((t%28-3)/22),ch=Math.min(H*.68,W*.64/a),cw=ch*a,r=Math.min(cw,ch)*.028,dx=Math.max(W*.105,Math.min(W*.17,(W-cw)*.17)),dy=Math.min(H*.075,ch*.12);
    const c0=Math.round(s),L=[];for(let d=-4;d<=4;d++){const q=c0+d-s,o=Math.abs(q);if(o>4)continue;L.push([o+(q>0?.001:0),q,c0+d])}L.sort((x,y)=>y[0]-x[0]);
    for(const[o,q,i]of L){const m=Math.min(4,o),z=1-.105*m+.004*m*m,x=W/2+Math.sign(q)*dx*(m*.98+.02*m*m),y=H/2+Math.sign(q)*dy*(m*1.05+.09*m*m),al=rvC(4-o);g.save();g.globalAlpha=al;rvShadow(g,x-cw*z/2,y-ch*z/2,cw*z,ch*z,r,cw*.045,cw*.012,.13);rvFace(g,rvM(i,10),x-cw*z/2,y-ch*z/2,cw*z,ch*z,r,cw,ch);g.restore()}}});

/* ---------- 7 & 9 · journeys: bands, full scenes, then a wall of memories ---------- */
/* three bands: rows in a tall frame, columns in a wide one */
const rvBand=(W,H,j)=>W>H*1.1?[j*W/3,0,W/3,H]:[0,j*H/3,W,H/3];
function rvInBand(g,W,H,j,p,from,fn){if(p<=0)return;const[x,y,w,h]=rvBand(W,H,j),wide=W>H*1.1;g.save();g.beginPath();if(p>=1)g.rect(x-.4,y-.4,w+.8,h+.8);else if(wide)g.rect(x,from>0?y+h*(1-p):y,w,h*p);else g.rect(from>0?x+w*(1-p):x,y,w*p,h);g.clip();fn(x,y,w,h);g.restore()}
/* the last scene shrinks into one tile of a wall */
function rvWall(g,W,H,e,main,z,tilt,drift){rvBg(g,W,H,'#ffffff');const wide=W>H*1.1,cols=wide?5.2:W/H>.9?4.9:4.6,g0=.07,end=1/(cols+g0*cols),s=Math.exp(Math.log(end)*e),A=H/W,r=.075,PA=1/rvAsp(.66,1.5),R=rng(11);
  g.save();g.translate(W/2,H/2);g.rotate(tilt*e);g.scale(W*s,W*s);g.translate(drift*e*.25,-drift*e*.2);const vis=.5/s*1.25+.6,vy=vis*A+.4;
  for(let c=-Math.ceil(vis);c<=Math.ceil(vis);c++){const hs=[...Array(7)].map(()=>[PA,PA*.72,PA*1.12,PA*.86][Math.floor(R()*4)]),x=c*(1+g0)-.5;const put=(i,y,h)=>{if(y>vy||y+h<-vy||Math.abs(c)>vis+.6)return;if(i<0){g.save();rr(g,x,y,1,h,r*Math.min(1,e*5+.001));g.clip();rvScene(g,main,x,y,1,h,z);g.restore()}else rvP(g,i,x,y,1,h,1,r)};
    const h0=c?hs[0]:A,y0=-h0/2+(c?(R()-.5)*.8:0);put(c?Math.abs(c*7)%12+20+c:-1,y0,h0);let y=y0-g0;for(let k=1;y>-vy&&k<16;k++){const h=hs[k%7];y-=h;put(c*5+k*3+60,y,h);y-=g0}y=y0+h0+g0;for(let k=1;y<vy&&k<16;k++){const h=hs[(k+3)%7];put(c*5+k*4+91,y,h);y+=h+g0}}g.restore()}
const rvFull=(g,W,H,i,z,ox,oy)=>rvScene(g,i,0,0,W,H,z,ox,oy);
rvTpl('rvTrip',{n:300,pv:.18,bg:'#ffffff',need:12,sfx:t=>({23:'whoosh',61:'whoosh',124:'tap',160:'whoosh',194:'whoosh',238:'whoosh'})[t],
  en:['Journey','One scene opens into three bands, then full scenes, and ends in a wall of memories.'],ar:['الرحلة','مشهد ينقسم إلى ثلاثة أشرطة ثم مشاهد كاملة، وينتهي بجدار ذكريات.'],
  draw(g,W,H,t){const push=(a,n)=>1.1-.07*rvC((t-a)/n);
    if(t<74){rvFull(g,W,H,0,1.03+.05*rvC(t/70));rvInBand(g,W,H,0,rvIO((t-23)/12),-1,(x,y,w,h)=>rvStrip(g,1,x,y,w,h,1.08-.05*rvC((t-23)/44),0,0));rvInBand(g,W,H,2,rvIO((t-26)/12),1,(x,y,w,h)=>rvStrip(g,2,x,y,w,h,1.08-.05*rvC((t-26)/44),0,0));
      if(t>=60)[[0,1,60],[2,-1,61],[1,-1,63]].forEach(([j,f,a])=>rvInBand(g,W,H,j,rvIO((t-a)/11),f,()=>rvFull(g,W,H,3,push(60,64))));return}
    if(t<124){rvFull(g,W,H,3,push(60,64));return}
    if(t<166){rvFull(g,W,H,4,1.02+.06*rvC((t-124)/42));if(t>=158){const p=rvIO((t-158)/8);rvFull(g,W,H,4,1.08);g.save();g.beginPath();g.rect(0,H*(1-p),W,H*p);g.clip();rvFull(g,W,H,5,push(158,40));g.restore()}return}
    if(t<206){rvFull(g,W,H,5,push(158,40));if(t>=193){const p=rvIO((t-193)/12);[[0,0],[1,1],[1,0],[0,1]].forEach(([a,b],k)=>{const q=rvIO((t-193-k*1.3)/9);if(q<=0)return;const w=W/2*q,h=H/2*q;g.save();g.beginPath();g.rect(a?W-w-.5:0,b?H-h-.5:0,w+1,h+1);g.clip();rvFull(g,W,H,6,1.09-.05*p);g.restore()})}return}
    if(t<238){rvFull(g,W,H,6,1.04-.03*rvC((t-206)/32));return}
    rvWall(g,W,H,rvIO5((t-238)/34),6,1.01,0,rvC((t-262)/38))}});
rvTpl('rvEscape',{n:300,pv:.17,bg:'#ffffff',need:12,sfx:t=>({22:'whoosh',42:'tap',66:'whoosh',112:'tap',166:'whoosh',214:'tap',244:'whoosh'})[t],
  en:['Getaway','Bands swap one by one with soft edges, then a tilted wall of photos.'],ar:['مشاهد السفر','أشرطة تتبدّل واحداً بعد الآخر بحواف ناعمة، ثم جدار صور مائل.'],
  draw(g,W,H,t){const wide=W>H*1.1,soft=(i,z,p)=>{ /* a wide soft edge crosses the frame */const[c,q]=tmp(72,W,H);rvScene(q,i,0,0,W,H,z);q.globalCompositeOperation='destination-in';const e=-.35+1.7*p,l=wide?q.createLinearGradient(0,0,W,H*.3):q.createLinearGradient(0,0,W*.3,H);l.addColorStop(rvC(e-.32),'#000');l.addColorStop(rvC(e),'rgba(0,0,0,0)');q.fillStyle=l;q.fillRect(0,0,W,H);q.globalCompositeOperation='source-over';g.drawImage(c,0,0)};
    const z=(a,n)=>1.1-.07*rvC((t-a)/n);
    if(t<84){rvFull(g,W,H,0,1.02+.05*rvC(t/70));
      const band=(j,i,a,f)=>rvInBand(g,W,H,j,rvIO((t-a)/9),f,(x,y,w,h)=>rvStrip(g,i,x,y,w,h,1.1-.07*rvC((t-a)/40),0,0));band(0,1,22,-1);band(2,2,25,1);if(t>=42)band(1,3,42,-1);
      if(t>=66)soft(4,z(66,46),rvSm((t-66)/16));return}
    if(t<112){rvFull(g,W,H,4,z(66,46));return}
    if(t<180){rvFull(g,W,H,5,z(112,54));if(t>=164)soft(6,z(164,50),rvSm((t-164)/15));return}
    if(t<214){rvFull(g,W,H,6,z(164,50));return}
    if(t<244){rvFull(g,W,H,7,1.05-.04*rvC((t-214)/30));return}
    rvWall(g,W,H,rvIO5((t-244)/34),7,1.01,-.13,rvC((t-266)/34))}});

/* ---------- 8 & 11 · grids that fill cell by cell ---------- */
/* the grid follows the frame and the photos: 3 × 3, 4 × 2, 5 × 2 ... */
function rvGrid(W,H){const a=rvAsp(.6,1.7);let b=null;for(let c=1;c<=6;c++)for(let r=1;r<=6;r++){const n=c*r;if(n<8||n>12)continue;const e=Math.abs(Math.log(W/c/(H/r)/a))+(n>9?.12*(n-9):0);if(!b||e<b[2]-.001)b=[c,r,e]}return b}
rvTpl('rvRecap',{n:450,pv:.27,bg:'#000000',need:12,sfx:t=>t<126?(t%14===0?'shutter':null):t===150||t===166||t===182?'slap':t>=202&&(t-202)%31===0?'whoosh':null,
  en:['Recap Grid','A black frame fills cell by cell, turns into bands, then full scenes with burst cuts.'],ar:['شبكة الحصاد','إطار أسود يمتلئ خانة بعد خانة ثم يصبح أشرطة ثم مشاهد كاملة بانتقالات اندفاعية.'],
  draw(g,W,H,t){rvBg(g,W,H,'#000000');const gp=Math.max(1,Math.min(W,H)*.005);
    if(t<150){const[c,r]=rvGrid(W,H),n=c*r,st=126/n,w=W/c,h=H/r;for(let i=0;i<n;i++){const a=t-i*st;if(a<0)break;const p=rvO(a/7),x=(i%c)*w,y=Math.floor(i/c)*h;g.save();g.beginPath();g.rect(x+(i%c?gp/2:0),y+(i>=c?gp/2:0),w-gp*.7,h-gp*.7);g.clip();coverZ(g,mi(i),x,y,w,h,1.22-.16*p-.03*rvC(a/90),0,0);if(p<1){g.fillStyle=`rgba(255,255,255,${.35*(1-p)})`;g.fillRect(x,y,w,h)}g.restore()}return}
    if(t<202){for(let j=0;j<3;j++){const a=t-150-16*j,[x,y,w,h]=rvBand(W,H,j);if(a<0)continue;const p=rvO(a/9);rvInBand(g,W,H,j,1,1,()=>rvStrip(g,9+j,x,y,w,h,1.2-.13*p-.02*rvC(a/50),(1-p)*(W>H*1.1?0:.18),(1-p)*(W>H*1.1?.18:0)));g.fillStyle=bgc('#000000');if(j){if(W>H*1.1)g.fillRect(x-gp/2,0,gp,H);else g.fillRect(0,y-gp/2,W,gp)}}return}
    const k=Math.floor((t-202)/31),f=(t-202)%31,md=k%4,i=k+1,z=k%2?1.02+.05*f/31:1.09-.05*f/31;
    if(md===0||md===3){ /* burst: many scales melt into one */const p=rvO(f/9);if(p<1)rvGhost(g,7,u=>rvFull(g,W,H,i,z*(1+(1-p)*(.55+u*.7))));else rvFull(g,W,H,i,z)}
    else if(md===1){rvFull(g,W,H,i,z);const p=1-rvSm(f/13);if(p>0){g.save();g.globalCompositeOperation='screen';g.fillStyle=`rgba(255,104,62,${p*.85})`;g.fillRect(0,0,W,H);g.restore()}}
    else{const p=rvO(f/10),d=1-p;if(d>.004){rvGhost(g,5,u=>{const o=d+u*d*.35;rvFull(g,W,H,i-1,1.03,-(1-o));g.save();g.beginPath();g.rect(W*o,0,W,H);g.clip();g.translate(W*o,0);rvFull(g,W,H,i,z);g.restore()})}else rvFull(g,W,H,i,z)}}});
rvTpl('rvStory',{n:394,pv:.17,bg:'#000000',need:12,snd:'tap',sfx:t=>t<118?(t%13===0?'tap':null):t>=130&&(t-130)%22===0?'tick':null,
  en:['Story Grid','Scenes light up here and there on black, then play full frame in steady cuts.'],ar:['شبكة الحكاية','مشاهد تضيء هنا وهناك على السواد ثم تُعرض كاملة بقطع منتظم.'],
  draw(g,W,H,t){rvBg(g,W,H,'#000000');if(t<130){const[c,r]=rvGrid(W,H),n=c*r,w=W/c,h=H/r,R=rng(23),o=[...Array(n).keys()].map(i=>[i,R()]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]),st=117/n;
      o.forEach((i,k)=>{const a=t-k*st;if(a<0)return;const p=rvSm((a+2)/6),x=(i%c)*w,y=Math.floor(i/c)*h;g.save();g.globalAlpha=p;coverZ(g,mi(i),x-.3,y-.3,w+.6,h+.6,1.02+.1*rvC(a/130),0,0);g.restore()});return}
    const k=Math.floor((t-130)/22),f=(t-130)%22,z=k%2?1.09-.06*rvO(f/22):1.02+.06*rvSm(f/22);rvFull(g,W,H,k,z,k%3===2?.012*(f/22-.5):0,0)}});

/* ---------- 10 · issue: a wall of prints, whips, a page, a board and a pile ---------- */
function rvPrint(g,i,x,y,w,h,b,bw){g.fillStyle='#fbfbf9';g.fillRect(x,y,w,h);coverZ(g,mi(i),x+b,y+b,w-2*b,h-2*b,1.02,0,0);if(bw)rvGrey(g,x+b,y+b,w-2*b,h-2*b)}
function rvPrints(g,W,H,s,rot,ctr,seed){const a=rvAsp(.68,1.45),ch=Math.min(H*.98,W*.98/a),cw=ch*a,gp=cw*.035,b=cw*.055,V=Math.hypot(W,H)/2/s;g.save();g.translate(W/2,H/2);g.rotate(rot);g.scale(s,s);const nx=Math.ceil(V/(cw+gp)),ny=Math.ceil(V/(ch+gp));
  for(let c=-nx;c<=nx;c++)for(let r=-ny;r<=ny;r++){const me=!c&&!r,x=c*(cw+gp)-cw/2,y=(r+(c%2?.18:0))*(ch+gp)-ch/2;rvPrint(g,me?ctr:Math.abs(c*5+r*3+seed)%12+12,x,y,cw,ch,me?b*.4:b,(c+r*2+seed)%4===0&&!me)}g.restore()}
rvTpl('rvIssue',{n:264,pv:.13,bg:'#070707',need:12,snd:'shutter',sfx:t=>t<62&&t%5===0?'shutter':({62:'whoosh',76:'whoosh',112:'whoosh',125:'whoosh',138:'whoosh',150:'paper',182:'slap',214:'whoosh'})[t]||(t>=214&&t<244&&(t-214)%5===0?'slap':null),
  en:['The Issue','A magazine in motion: a wall of prints, whip pans, a clean page, a dark board and a final pile.'],ar:['العدد','مجلة تتحرك: جدار مطبوعات وحركات خاطفة وصفحة نظيفة ولوح داكن ثم رزمة ختامية.'],
  draw(g,W,H,t){rvBg(g,W,H,'#070707');const wide=W>H*1.1,a=rvAsp(.68,1.45);
    if(t<76){const p=rvO(t/58),s0=1.12-.5*p,q=rvIn((t-62)/14),n=t>=66?4:1;rvGhost(g,n,u=>rvPrints(g,W,H,s0*(1+q*.55),-q*1.25+(n>1?u*q*.28:0),Math.floor(t/5),2));return}
    if(t<112){const p=rvO((t-76)/20),n=t<83?4:1;rvGhost(g,n,u=>rvPrints(g,W,H,.78-.12*p,(1-p)*1.1+(n>1?u*(1-p)*.3:0),Math.floor(t/5)+3,7));return}
    if(t<150){ /* whip pans between full scenes */const k=Math.floor((t-112)/13),f=(t-112)%13,d=1-rvO(f/8),i=k+4,pan=o=>{if(o>0)rvFull(g,W,H,i-1,1.04,-(1-o));g.save();g.beginPath();g.rect(W*o,0,W,H);g.clip();g.translate(W*o,0);rvFull(g,W,H,i,1.07-.04*f/13);g.restore()};if(d>.01)rvGhost(g,5,u=>pan(rvC(d+u*d*.4)));else pan(0);return}
    if(t<182){ /* a page: one large photo, one or two small */const e=rvO((t-150)/14),dr=(t-150)/32,U=Math.min(W,H),m=U*.07;g.save();g.translate(wide?(1-e)*W*.5:0,wide?0:(1-e)*H*.5);g.fillStyle='#f7f7f4';g.fillRect(-W,-H,3*W,3*H);
      if(wide){const h=H-2*m,w=Math.min(W*.52,h*a),x=W*.5-w*.12;coverZ(g,mi(8),x,m-dr*m*.3,w,h,1.08-.05*dr,0,0);const h2=h*.5,w2=Math.min(x-2.4*m,h2*a);coverZ(g,mi(9),x-m-w2,H-m-h2,w2,h2,1.05,0,0);const rx=x+w+m,rw=W-m-rx;if(rw>W*.08)coverZ(g,mi(10),rx,m,rw,Math.min(h*.46,rw/a),1.05,0,0)}
      else{const w=W*.78,h=Math.min(H*.56,w/a);coverZ(g,mi(8),W-w,m-dr*m*.6,w,h,1.08-.05*dr,0,0);const y=m+h+m,w2=W*.4,h2=Math.min(H-y-m,w2/a);coverZ(g,mi(9),m,y+m*.3,w2,h2,1.05,0,0);coverZ(g,mi(10),m+w2+m*.7,y+m*.3,Math.min(w2,W-2*m-w2-m*.7),h2,1.05,0,0)}g.restore();return}
    if(t<214){ /* a dark board of loose cards, drifting */const f=t-182,cw=(wide?H*.42*a:W*.36),ch=cw/a,R=rng(5),nx=Math.ceil(W/(cw*1.14))+1,ny=Math.ceil(H/(ch*1.16))+2;for(let c=0;c<nx;c++)for(let r=0;r<ny;r++){const an=(R()-.5)*.16,jx=(R()-.5)*cw*.12,at=f-((c*2+r*3)%7)*1.4,k=rvO(at/6);if(k<=0){R();continue}R();g.save();g.translate((c+.42)*cw*1.14+jx,(r+.3+(c%2)*.42)*ch*1.16-f*H*.0042*(c%2?1:-.6));g.rotate(an+(1-k)*.2);g.globalAlpha=Math.min(1,k*1.4);const z=1.12-.12*k;g.scale(z,z);rvShadow(g,-cw/2,-ch/2,cw,ch,0,cw*.06,cw*.03,.5);rvPrint(g,c*4+r*3+24,-cw/2,-ch/2,cw,ch,cw*.05);g.restore()}return}
    const f=t-214,s=1.16-.2*rvO(f/44),ch=Math.min(H*.7,W*.74/a),cw=ch*a,R=rng(9);g.save();g.translate(W/2,H/2);g.scale(s,s);
    if(wide)for(const d of[-1,1])for(let k=0;k<3;k++){const p=rvO((f-6-k*5)/8),an=(R()-.5)*.5;if(p<=0)continue;g.save();g.globalAlpha=Math.min(1,p*1.5);g.translate(d*(cw*.72+k*cw*.5+(1-p)*W*.3),(R()-.5)*H*.2);g.rotate(an);rvShadow(g,-cw*.42,-ch*.42,cw*.84,ch*.84,0,cw*.08,cw*.03,.45);rvPrint(g,k*2+(d>0?1:0)+30,-cw*.42,-ch*.42,cw*.84,ch*.84,cw*.03,k===1);g.restore()}
    for(let k=0;k<7;k++){const p=rvO((f-k*5)/7),an=k===6?-.05:(R()-.5)*1.1,z=1.02-.075*k;if(f<k*5)break;g.save();g.rotate(an+(1-p)*.5);const q=z*(1.5-.5*p);g.globalAlpha=Math.min(1,p*2);g.scale(q,q);rvShadow(g,-cw/2,-ch/2,cw,ch,0,cw*.08,cw*.03,.45);rvPrint(g,k+1,-cw/2,-ch/2,cw,ch,cw*.035,k===2);g.restore()}g.restore()}});
{const e=FS.find(x=>x[2]==='lkTex');if(e)e[4]+=' rvCurve rvHall rvArc rvNews rvPlates rvTrip rvEscape rvRecap rvStory rvIssue gxFlow'}
/* ---------- glass flow: a pile of photo cards on living glass ---------- */
/* The frame behind is the photo itself, melted into frosted glass. It changes on the same frame, along the same
   wave and with the same drift as the card, so colour and movement always belong to the photo. No words at all. */
const GFT=[0,5,10,16,23,31,41,54],GFA=76,GFS=48,GFK=5,GFE=26,GFN=GFA+GFS*GFK+GFE;
/* prepared pictures, kept while a photo stays the same: the frosted sheet at a quarter size, and the framed card */
const GFC=new Map();
function gfKept(kind,i,w,h,paint){const k0=mi(i),m=media[k0];w=Math.max(4,Math.round(w));h=Math.max(4,Math.round(h));if(!m)return tmp(71,w,h)[0];const live=m.kind==='vid'||m.mb;if(!m.el.__rk)m.el.__rk=Math.random().toString(36).slice(2);const key=[kind,live?'v'+k0:m.el.__rk,w,h,S.fit,JSON.stringify(m.ed||0)].join();
  let c=GFC.get(key);if(c&&!live)return c;if(!c){c=document.createElement('canvas');c.width=w;c.height=h;GFC.set(key,c);if(GFC.size>34)GFC.delete(GFC.keys().next().value)}const q=c.getContext('2d');q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.clearRect(0,0,w,h);paint(q,w,h);return c}
function gfGlass(g,W,H,i,dx,dy,z){const w=W*1.34*z,h=H*1.34*z,c=gfKept('g',i,W*1.34/4,H*1.34/4,(q,a,b)=>gxSoft(q,mi(i),0,0,a,b,1,Math.max(2,Math.min(a,b)/30)));g.drawImage(c,W/2-w/2+dx,H/2-h/2+dy,w,h)}
/* everything below a wave that rises over the whole frame, q 0..1; a card passes its own place and scale, so the
   line runs straight through the card and the glass behind it */
function gfWave(g,W,H,q,t,x0,y0,k){const amp=H*.045,y=H+amp-(H+2*amp)*q;x0=x0||0;y0=y0||0;k=k||1;const X=v=>(v-x0)/k,Y=v=>(v-y0)/k;g.beginPath();g.moveTo(X(-2),Y(H*1.5));g.lineTo(X(-2),Y(y));for(let i=0;i<=48;i++){const x=W*i/48;g.lineTo(X(x),Y(y+Math.sin(i*.21+t*.12)*amp*.62+Math.sin(i*.09-t*.07+1)*amp*.38))}g.lineTo(X(W+2),Y(H*1.5));g.closePath()}
rvTpl('gxFlow',{n:GFN,pv:.47,bg:'#cfd9dc',need:12,snd:'whoosh',sfx:t=>GFT.includes(t)?'paper':t>=GFA&&t<GFN-GFE&&(t-GFA)%GFS===6?'whoosh':t===GFN-GFE+2?'whoosh':null,
  en:['Glass Flow','Photo cards land on a pile, then each photo pours into the next while the glass behind takes its colour.'],ar:['انسياب زجاجي','بطاقات صور تتراكم، ثم تنساب كل صورة في التالية ويأخذ الزجاج خلفها لونها.'],
  draw(g,W,H,t){const U=Math.min(W,H),wide=W>H*1.1,a=rvAsp(.72,1.5),ch=Math.min(H*(wide?.62:.6),W*(wide?.5:.7)/a),cw=ch*a,r=Math.min(cw,ch)*.055,n=W*.97>=cw*3.36?3:1,cy=H*.5,last=8+GFK-1,L=GFT.length;
    /* what is on show: photo A, photo B pouring in by q, and the drift both layers share */
    let A,B=-1,q=0,k=0,s=0,drift=0;
    if(t<GFA){for(let i=0;i<L;i++)if(t>=GFT[i])k=i;const e=rvO((t-GFT[k]+1)/9);A=k?k-1:last;B=k;q=e;drift=1-e}
    else if(t<GFN-GFE){k=Math.floor((t-GFA)/GFS);s=(t-GFA)%GFS;A=k?8+k-1:L-1;B=8+k;q=rvIO((s-6)/26)}
    else A=last;
    const pour=t>=GFA&&q>0&&q<1,out=t>=GFN-GFE?rvIn((t-(GFN-GFE))/(GFE-4)):0,ph=t/GFN*Math.PI*2,ox=Math.sin(ph*2)*W*.045,oy=Math.cos(ph*2)*H*.03+drift*H*.13-out*H*.13,bz=1+.07*(t<GFA?0:Math.sin(Math.PI*rvC(s/GFS)));
    /* glass behind */
    gfGlass(g,W,H,A,ox,oy,bz);if(B>=0&&q>0){g.save();if(pour){gfWave(g,W,H,q,t);g.clip()}else if(t<GFA)g.globalAlpha=q;gfGlass(g,W,H,B,ox,oy,bz);g.restore();if(pour){gfWave(g,W,H,q,t);g.strokeStyle='rgba(255,255,255,.3)';g.lineWidth=Math.max(1,U*.0035);g.stroke()}}
    const own=S.bgs&&S.bgs[RT];if(own){g.save();g.globalAlpha=.5;g.fillStyle=own;g.fillRect(0,0,W,H);g.restore()}
    g.fillStyle=gxT(.1);g.fillRect(0,0,W,H);
    let l=g.createRadialGradient(W*.18+ox,H*.06+oy,0,W*.18+ox,H*.06+oy,Math.hypot(W,H)*.62);l.addColorStop(0,'rgba(255,255,255,.34)');l.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=l;g.fillRect(0,0,W,H);
    l=g.createLinearGradient(0,H*.6,0,H);l.addColorStop(0,'rgba(10,14,22,0)');l.addColorStop(1,'rgba(10,14,22,.2)');g.fillStyle=l;g.fillRect(0,0,W,H);
    /* a band of light crosses the glass with every new photo */
    const sw=t<GFA?-1:t<GFN-GFE?(s-4)/36:-1;if(sw>0&&sw<1){const x=-W*.5+W*2*rvSm(sw);l=g.createLinearGradient(x-W*.3,0,x+W*.3,H*.22);l.addColorStop(0,'rgba(255,255,255,0)');l.addColorStop(.5,'rgba(255,255,255,.2)');l.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=l;g.fillRect(0,0,W,H)}
    /* cards */
    const b=cw*.032;
    /* the card as one picture: frosted frame, photo, lit edge */
    const fw=cw+2*b,fh=ch+2*b,sheet=i=>gfKept('c',i,fw,fh,(c,cwx,chx)=>{const p=gxRR(c,0,0,cwx,chx,r+b);c.save();p();c.clip();gxSoft(c,mi(i),0,0,cwx,chx,1.1,Math.max(3,U/40));c.fillStyle='rgba(255,255,255,.42)';c.fillRect(0,0,cwx,chx);c.restore();
      c.save();rr(c,b,b,cwx-2*b,chx-2*b,r);c.clip();coverZ(c,mi(i),b,b,cwx-2*b,chx-2*b,1,0,0);c.restore();gxRim(c,p,0,0,cwx,chx,Math.max(1.2,U*.0042),1)});
    const card=(i,x,y,rot,sc,j,qq)=>{if(j!=null&&qq>=1){i=j;j=null}g.save();g.translate(x,y);g.rotate(rot);g.scale(sc,sc);rvShadow(g,-fw/2,-fh/2,fw,fh,r+b,U*.055,U*.022,.36);g.drawImage(sheet(i),-fw/2,-fh/2,fw,fh);
      if(j!=null&&qq>0){g.save();rr(g,-fw/2,-fh/2,fw,fh,r+b);g.clip();gfWave(g,W,H,qq,t,x,y,sc);g.save();g.clip();g.drawImage(sheet(j),-fw/2,-fh/2,fw,fh);g.restore();
        g.strokeStyle='rgba(255,255,255,.75)';g.lineWidth=Math.max(1,U*.0035);g.stroke();g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=U*.022;g.stroke();g.restore()}
      g.restore()};
    const rest=i=>[Math.sin(i*2.3)*U*.016,Math.cos(i*1.9)*U*.01,Math.sin(i*1.7+.4)*.075];
    for(const c of n>1?[-1,1,0]:[0]){const of=c?(c<0?4:8):0,x0=W/2+c*cw*1.24,ix=i=>rvM(i+of,12+0),sc0=c?.86:1,dl=c?2:0,tt=t-dl,up=out*(H*.5+ch);
      if(t<GFA){let kk=-1;for(let i=0;i<L;i++)if(tt>=GFT[i])kk=i;for(let i=Math.max(0,kk-3);i<=kk;i++){const e=rvO((tt-GFT[i]+1)/9),[dx,dy,ro]=rest(i),m=i%2?1:-1;card(ix(i),x0+dx*sc0+(1-e)*m*W*.16,cy+dy*sc0+(1-e)*(H*.5+ch*.6),ro*(i===L-1?.0:1)+(1-e)*m*.42,sc0*(1+.06*(1-e)))}}
      else{for(let i=L-4;i<L-1;i++){const[dx,dy,ro]=rest(i),d=L-1-i,u=rvIn((t-(GFN-GFE)-d*1.6)/(GFE-6));card(ix(i),x0+dx*sc0,cy+dy*sc0-u*(H*.5+ch),ro*(1+u*2),sc0)}
        const[dx,dy]=rest(L-1),br=1+.025*Math.sin(Math.PI*rvC(q));const u=rvIn((t-(GFN-GFE))/(GFE-6));
        card(ix(A),x0+dx*sc0,cy+dy*sc0-u*(H*.5+ch),Math.sin(ph*3)*.012+u*.12,sc0*br,B>=0?ix(B):null,B>=0?q:0)}}}});
FS.find(x=>x[2]==='gxTint')[4]+=' gxFlow';
/* two switches for every template: the words it can carry, and how photos meet their frames */
FS.unshift(['brand','words','tplWords','check']);FS.push(['finish','fit','fit','sel','','smart,cover,whole']);
Object.assign(L.en,{g_words:'Words',f_tplWords:'Show the template’s words',g_fit:'Photo fit',f_fit:'Fit photos',o_fit_smart:'Smart',o_fit_cover:'Fill',o_fit_whole:'Whole photo'});
Object.assign(L.ar,{g_words:'النصوص',f_tplWords:'إظهار نصوص القالب',g_fit:'ملاءمة الصور',f_fit:'طريقة الملاءمة',o_fit_smart:'ذكية',o_fit_cover:'ملء الإطار',o_fit_whole:'الصورة كاملة'});
