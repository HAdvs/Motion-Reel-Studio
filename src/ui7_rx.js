/* ======================================================================
   Four more reels from Haitham's references: only the structure and the
   movement, on the sample photos. No words, no names and no logos.
   ====================================================================== */
/* the photo's own shape inside a box given in parts of the frame */
function rxFit(W,H,x,y,w,h,ax,ay){const a=rvAsp(.6,1.8),cw=Math.min(w*W,h*H*a),ch=cw/a;return[x*W+(w*W-cw)*(ax==null?.5:ax),y*H+(h*H-ch)*(ay==null?.5:ay),cw,ch]}
const rxPhoto=(g,i,b,z)=>coverZ(g,mi(i),b[0],b[1],b[2],b[3],z||1,0,0);
/* the same, but a wide box holds two to four photos side by side instead of one lost in the middle */
function rxPut(g,W,H,i,x,y,w,h,ax,ay,z,dx){const a=rvAsp(.6,1.8),q=.03,n=W>H*1.15?Math.max(1,Math.min(4,Math.floor(w*W/(h*H*a)/(1+q)+.12))):1,cw=Math.min(w*W/(n+q*(n-1)),h*H*a),ch=cw/a,tw=cw*(n+q*(n-1)),X=x*W+(w*W-tw)*(ax==null?.5:ax)+(dx||0),Y=y*H+(h*H-ch)*(ay==null?.5:ay);for(let j=0;j<n;j++)coverZ(g,mi(i+j*5),X+j*cw*(1+q),Y,cw,ch,z||1,0,0);return[X,Y,tw,ch]}

/* ---------- 1 · beat: graphic pages cut at brand-film pace ---------- */
Object.assign(DEF,{rxGold:'#efc35c',rxCream:'#eae1cf'});for(const k of['rxGold','rxCream'])if(S[k]===undefined)S[k]=DEF[k];
/* rows of discs and diamonds, added to the current path; k: 0 disc, 1 diamond */
function rxRow(g,k,x,y,s,n){for(let i=0;i<n;i++){const X=x+i*s;if(k){g.moveTo(X-s/2,y);g.lineTo(X,y-s*.33);g.lineTo(X+s/2,y);g.lineTo(X,y+s*.33);g.closePath()}else{g.moveTo(X+s*.35,y);g.arc(X,y,s*.35,0,7)}}}
const rxDots=(g,c,fn)=>{g.beginPath();fn();g.fillStyle=c;g.fill()};
/* a small woven band: discs, diamonds, discs, repeated */
function rxBand(g,x,y,s,n,rows,up){for(let r=0;r<rows;r++)for(let i=0;i<n;i++){const u=x+(up?r:i)*s,v=y+(up?i:r)*s;if(r%3===1){g.moveTo(u-s*.36,v);g.lineTo(u,v-s*.5);g.lineTo(u+s*.36,v);g.lineTo(u,v+s*.5);g.closePath()}else{g.moveTo(u+s*.36,v);g.arc(u,v,s*.36,0,7)}}}
const RXB=[['a',4],['b',6],['c',6],['d',5],['e',3],['f',4],['g',3],['h',5],['i',5],['j',3],['k',4],['l',5],['m',4],['n',4]],RXBN=61;
const rxBeats=(()=>{const o=[];let t=0;RXB.forEach(([k,n],j)=>{for(let f=0;f<n;f++)o.push([k,f,n,j,t]);t+=n});return o})();
rvTpl('rxBeat',{n:RXBN*3,pv:.44,bg:'#37040f',need:12,snd:'tick',sfx:t=>rxBeats[t%RXBN][1]===0?'tick':null,
  en:['Brand Beat','Graphic pages of colour, discs and diamonds cut around the photos at brand-film pace.'],ar:['إيقاع الهوية','صفحات لونية بدوائر ومعيّنات تتبدّل حول الصور بإيقاع أفلام الهويات.'],
  draw(g,W,H,t){const[k,f,n,j]=rxBeats[t%RXBN],b=Math.floor(t/RXBN)*5+j,dark=bgc('#37040f'),gold=rfS('rxGold'),cream=rfS('rxCream'),U=Math.min(W,H),s=U*.123,all=Math.ceil(W/s)+3,p=n>1?f/(n-1):0,fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x||0,y||0,w||W,h||H)};
    if(k==='a'){fill(dark);const m=Math.max(4,Math.round(W*.42/s));rxDots(g,gold,()=>{rxRow(g,0,s*.1,s*.05,s,m);rxRow(g,1,s*.1,s*1.05,s,m);rxRow(g,0,s*.1,s*2.05,s,m)});rxPut(g,W,H,b,W>H*1.15?.36:.44,.3,W>H*1.15?.58:.5,.64,1,1);rxPhoto(g,b+1,rxFit(W,H,.07,.5,.3,.44,0,1));return}
    if(k==='b'||k==='n'){fill(gold);const y=.6-.17*(k==='n'?p*.8:p);rxPut(g,W,H,b,.12,y-.31,.76,.62);return}
    if(k==='c'){fill(cream);const e=rvO(p),x=(e-1)*s*1.6;rxDots(g,gold,()=>{rxRow(g,1,x-s*.4,s*.38,s,all+2);rxRow(g,0,x-s*.4,s*1.6,s,all+2);rxRow(g,0,x+s*.2,H-s*1.65,s,3);rxRow(g,1,x+s*.2,H-s*.5,s,3)});const y0=(s*2.25)/H,y1=1-s*2.25/H;rxPut(g,W,H,b,.12,y0,.76,y1-y0,.5,.5,1,x*.8);return}
    if(k==='d'){fill(dark);const q=s*1.3;rxDots(g,gold,()=>{for(const r of[0,1]){for(const m of[-1,1]){g.moveTo(W*.5+m*q+s*.4,s*.35+r*q*.95);g.arc(W*.5+m*q,s*.35+r*q*.95,s*.4,0,7)}const y=s*.35+r*q*.95;g.moveTo(W*.5-s*.46,y);g.lineTo(W*.5,y-q*.47);g.lineTo(W*.5+s*.46,y);g.lineTo(W*.5,y+q*.47);g.closePath()}rxBand(g,W*.09,H*.16,U*.026,Math.floor(H*.36/(U*.026)),3,1)});
      const y=s*2.5/H;rxPut(g,W,H,b,W>H*1.15?.36:.44,y,W>H*1.15?.58:.5,.94-y,1,1);rxPhoto(g,b+1,rxFit(W,H,.07,.58,.31,.36,0,1));return}
    if(k==='e'||k==='m'){fill(gold);const up=k==='m'?H*.19*rvO((f+.4)/n):0,h=Math.max(H*.5,H-s*3.9);rvStrip(g,b,0,-up,W,h,1.04,0,0);rxDots(g,cream,()=>{for(let r=0;r<6;r++)rxRow(g,r%2,s*.15,h+s*.85-up+r*s*1.02,s,all)});return}
    if(k==='f'){fill(cream);rvFull(g,W,H,b,1.05-.02*p);fill(cream,W*.19,0,W*.32,H);fill(gold,W*.68,0,W*.32+1,H);const d=U*.034,m=Math.floor(H*.8/d),cols=Math.max(3,Math.floor(W*.2/d));g.save();g.beginPath();rxBand(g,W*.84-(cols-1)*d/2,H/2-(m-1)*d/2,d,m,cols,1);g.clip();rvFull(g,W,H,b,1.05-.02*p);g.restore();rxPhoto(g,b+1,rxFit(W,H,.215,.1,.27,.8));return}
    if(k==='g'){fill(cream);const B=rxPut(g,W,H,b,.14,.08,.72,.8,.5,.5,1.06-.03*p);const d=U*.04,m=Math.ceil(W/d)+1;rxDots(g,gold,()=>rxBand(g,d*.3,B[1]+B[3]*.12,d,m,6));return}
    if(k==='h'){fill(gold);fill(cream,0,H*.515,W,H*.485+1);const z=1+.17*rvO(p);rxPut(g,W,H,b,.2,.05+.02*(1-p),.6,.41);g.save();g.translate(W/2,H*.755);g.scale(z,z);const w=Math.min(W*.66,H*.9),h=H*.115;for(let r=0;r<3;r++){const y=(r-1)*h*1.2-h/2;rvShadow(g,-w/2,y,w,h,0,h*.12,h*.06,.5);rvStrip(g,b+1+r,-w/2,y,w,h,1.03,0,0)}g.restore();return}
    if(k==='i'||k==='k'){fill(gold);const z=k==='i'?1.12-.12*rvO(p):1.06,dy=k==='k'?-H*.13*(1-rvO((f+.3)/n)):0;g.save();g.translate(W/2,H*.47+dy);g.scale(z,z);const h=H*.66;rvStrip(g,b,-W/2-2,-h/2,W+4,h,1.03,0,0);g.restore();const d=U*.026;rxDots(g,dark,()=>{rxBand(g,W*.94-11*d,H*.915+dy*.4,d,12,3);rxBand(g,W*.06,H*.915+dy*.4,d,12,3)});return}
    /* j, l: a page of its own on the dark ground */
    fill(dark);g.save();g.globalAlpha=.8;rxDots(g,'#0c0204',()=>{rxRow(g,1,W/2,0,U*.8,1);rxRow(g,0,W/2,H,U*.72,1)});g.restore();const z=k==='l'?1+.2*rvO(p):1,a=rvAsp(.75,1.7),m=W>H*1.15?Math.max(1,Math.min(4,Math.floor(W*.7/(H*.44*a)))):1,w=Math.min(W*.68,H*.44*a*m),ph=w/a/m,ch=ph*1.5;g.save();g.translate(W/2,H/2);g.scale(z,z);fill(cream,-w/2,-ch/2,w,ch);const d=Math.min(w*.034,ch*.02);g.fillStyle=dark;g.fillRect(-d*8.6,-ch*.44,d*17.2,d*6.6);rxDots(g,gold,()=>rxBand(g,-d*7.5,-ch*.44+d*.8,d,16,6));for(let q=0;q<m;q++)coverZ(g,mi(b+q*5),-w/2+q*w/m-(q?.4:0),-ch/2+ch*.24,w/m+(q?.4:0),ph,1.03,0,0);g.restore()}});
FS.push(['brand','colour','rxGold','color','rxBeat'],['brand','colour','rxCream','color','rxBeat']);Object.assign(L.en,{f_rxGold:'Pattern colour',f_rxCream:'Page colour'});Object.assign(L.ar,{f_rxGold:'لون الزخرفة',f_rxCream:'لون الصفحة'});

/* ---------- 2 · peel: vellum peels off, a collage builds, prints pile up, halves flip ---------- */
/* the part of a sheet (x,y,w,h) past the line n·p = d is folded back over the rest; n points at the lifted side */
function rxFold(g,x,y,w,h,nx,ny,d,len,back,paint,sh){sh=sh||len;const B=(w+h)*3,half=(a,b)=>{const px=-ny,py=nx;g.beginPath();g.moveTo(nx*a+px*B,ny*a+py*B);g.lineTo(nx*a-px*B,ny*a-py*B);g.lineTo(nx*b-px*B,ny*b-py*B);g.lineTo(nx*b+px*B,ny*b+py*B);g.closePath()},rect=()=>{g.beginPath();g.rect(x,y,w,h)};
  /* the shade under the lifted part */
  g.save();half(d,d+sh*1.5);g.clip();const s=g.createLinearGradient(nx*d,ny*d,nx*(d+sh*1.4),ny*(d+sh*1.4));s.addColorStop(0,'rgba(40,30,30,.42)');s.addColorStop(.35,'rgba(40,30,30,.16)');s.addColorStop(1,'rgba(40,30,30,0)');g.fillStyle=s;rect();g.fill();g.restore();
  g.save();rect();g.clip();half(-B,d);g.clip();paint();g.restore();
  g.save();g.transform(1-2*nx*nx,-2*nx*ny,-2*nx*ny,1-2*ny*ny,2*d*nx,2*d*ny);rect();g.clip();half(d,d+len);g.clip();g.fillStyle=back;rect();g.fill();const gl=Math.min(len,sh*2),q=g.createLinearGradient(nx*d,ny*d,nx*(d+gl),ny*(d+gl));q.addColorStop(0,'rgba(60,60,50,.46)');q.addColorStop(.16,'rgba(60,60,50,.16)');q.addColorStop(.42,'rgba(255,255,255,.55)');q.addColorStop(.8,'rgba(255,255,255,.1)');q.addColorStop(1,sh<len?'rgba(60,60,50,.03)':'rgba(60,60,50,.18)');g.fillStyle=q;rect();g.fill();g.restore()}
const rxPaper=(g,W,H)=>{rvBg(g,W,H,'#e6e5dc');g.fillStyle='rgba(60,60,40,.09)';g.fillRect(0,H/2-H*.0012,W,Math.max(1,H*.0024))};
/* a tiny picture enlarged without squares: many light copies side by side */
function rxSoft(q,s,a,b){const[m,v]=tmp(75,Math.max(8,a/2),Math.max(8,b/2)),e=m.width/s.width,f=e*1.3;v.imageSmoothingEnabled=q.imageSmoothingEnabled=true;v.imageSmoothingQuality=q.imageSmoothingQuality='high';let n=0;for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){v.globalAlpha=1/++n;v.drawImage(s,x*e*.55-f,y*e*.55-f,m.width+2*f,m.height+2*f)}q.drawImage(m,0,0,a,b)}
/* the photo behind vellum: soft and pale */
function rxVeil(g,W,H,i){const c=gfKept('v'+media.length+bgc(''),i,W/3,H/3,(q,a,b)=>{const[s,u]=tmp(74,a/8,b/8);rvScene(u,i,0,0,s.width,s.height,1.03);rxSoft(q,s,a,b);q.globalAlpha=.62;q.fillStyle=bgc('#e6e5dc');q.fillRect(0,0,a,b);q.globalAlpha=1});g.drawImage(c,0,0,W,H);g.fillStyle='rgba(50,40,40,.2)';g.fillRect(0,H/2-H*.0012,W,Math.max(1,H*.0024))}
function rxLabel(g,W,H,t){if(t>=18)return;const w=Math.min(W*.46,H*.62),h=w*.3,go=Math.max(0,t-8)/9,u=(w/2+W*.36)*Math.pow(go,1.7);g.save();g.translate(W/2,H/2);g.rotate(-.13);const face=()=>rvStrip(g,1,-w/2,-h/2,w,h,1.03,0,0);
  if(u<=0){rvShadow(g,-w/2,-h/2,w,h,0,h*.08,h*.04,.3);face()}else{const T=.155,nx=-Math.cos(T),ny=-Math.sin(T);/* the back throws a loose shadow */const d=w/2*Math.cos(T)-u;g.save();g.globalAlpha=.2;g.translate(w*.03,h*.22);g.transform(1-2*nx*nx,-2*nx*ny,-2*nx*ny,1-2*ny*ny,2*d*nx,2*d*ny);g.beginPath();g.moveTo(-w/2,-h/2);g.lineTo(Math.min(w/2,-d+Math.tan(T)*h/2),-h/2);g.lineTo(Math.min(w/2,-d-Math.tan(T)*h/2),h/2);g.lineTo(-w/2,h/2);g.closePath();g.fillStyle='#28201c';g.fill();g.restore();rxFold(g,-w/2,-h/2,w,h,nx,ny,d,w*1.3,'#f8f2e8',face,h*.35)}g.restore()}
const RXC=[[49,2,0,.345,.425,.49],[49,3,.385,.52,.615,.48],[49,4,.3,.04,.485,.485],[53,5,.395,.57,.605,.375],[58,6,0,0,.525,.495],[63,7,.07,.415,.44,.44],[68,8,.45,.18,.55,.58],[73,9,.35,.018,.27,.685],[78,10,0,.605,.5,.395],[83,11,0,.09,.455,.485],[88,3,.405,0,.595,.605]];
/* time, photo, size, x, y, turn */
const RXP=[[93,1,1,0,0,0],[97,2,1.01,.01,0,.02],[101,4,1.01,0,0,-.004],[105,3,1.02,.005,0,.012],[109,6,.66,-.2,-.2,0],[113,7,.62,.16,.12,.012],[118,5,1.01,-.005,.005,-.012],[122,10,1.02,0,.01,.014],[126,8,.64,-.18,-.2,-.03]];
/* halves flip one after the other: the lower half first, then the upper */
const RXH=[[129,2],[132,3],[141,8],[149,-1],[156,4],[162,1]];
rvTpl('rxPeel',{n:175,pv:.45,bg:'#e6e5dc',need:12,snd:'paper',sfx:t=>t===9||t===23||t===36?'whoosh':RXC.some((c,i)=>i>2&&c[0]===t)||t===49||RXP.some(c=>c[0]===t)?'paper':[129,132,137,141,145,149,153,156,159,162,165,172].includes(t)?'slap':null,
  en:['Paper Reveal','A label and two vellum halves peel off the photo, then a collage builds, prints pile up and halves flip.'],ar:['كشف الورقة','ملصق ونصفا ورق شفاف تتقشّر عن الصورة، ثم كولاج يُبنى ورزمة تتراكم وأنصاف تتقلّب.'],
  draw(g,W,H,t){
    if(t<49){const top=t<33,low=t<45;if(t>=22)rvFull(g,W,H,0,1.03);if(t<22)rxVeil(g,W,H,0);else{const D=Math.hypot(W,H),len=H*.24;
        if(low){const p=Math.max(0,(t-35)/8.5);g.save();if(p<=0){g.beginPath();g.rect(0,H/2,W,H/2);g.clip();rxVeil(g,W,H,0)}else{g.beginPath();g.rect(-W,H/2-1,W*3,H);g.clip();const T=.1+.3*p,nx=-Math.sin(T),ny=-Math.cos(T),d0=-Math.cos(T)*H/2,d1=-(Math.sin(T)*W+Math.cos(T)*H)-len*.6;rxFold(g,0,H/2,W,H/2,nx,ny,d0+(d1-d0)*Math.pow(p,1.35),len,bgc('#e6e5dc'),()=>rxVeil(g,W,H,0))}g.restore()}
        if(top){const p=Math.max(0,(t-22)/9.5);g.save();if(p<=0){g.beginPath();g.rect(0,0,W,H/2);g.clip();rxVeil(g,W,H,0)}else{g.beginPath();g.rect(-W,-H,W*3,H*1.5+1);g.clip();const T=.05+.36*Math.min(1,p*1.5),nx=Math.sin(T),ny=Math.cos(T),d0=nx*W+ny*H/2,d1=-len*.7;rxFold(g,0,0,W,H/2,nx,ny,d0+(d1-d0)*Math.pow(p,1.3),len,bgc('#e6e5dc'),()=>rxVeil(g,W,H,0))}g.restore()}}
      rxLabel(g,W,H,t);return}
    if(t<93){rvFull(g,W,H,1,1.03);const U=Math.min(W,H);for(const[a,i,x,y,w,h]of RXC){if(t<a)break;rvShadow(g,x*W,y*H,w*W,h*H,0,U*.018,U*.004,.34);rvStrip(g,i,x*W,y*H,w*W,h*H,1.03,0,0)}return}
    if(t<129){rxPaper(g,W,H);const a=rvAsp(.66,1.5),h=Math.min(H*.5,W*.62/a),w=h*a;for(const[q,i,z,x,y,r]of RXP){if(t<q)break;g.save();g.translate(W/2+x*w,H*.5+y*h);g.rotate(r);rvShadow(g,-w*z/2,-h*z/2,w*z,h*z,0,w*.035,w*.012,.36);coverZ(g,mi(i),-w*z/2,-h*z/2,w*z,h*z,1.02,0,0);g.restore()}return}
    const page=i=>{if(i>=0){rvFull(g,W,H,i,1.03);return}/* four photos on the darkest tone */g.fillStyle='#380a10';g.fillRect(0,0,W,H);const m=Math.min(W,H)*.05,q=m*.45,w=(W-2*m-q)/2,h=(H/2-m-q/2);[9,10,11,5].forEach((k,j)=>rvStrip(g,k,m+(j%2)*(w+q),(j>1?H/2+q/2:m),w,h,1.02,0,0))};
    let k=0;while(k<5&&t>=RXH[k+1][0])k++;const up=[0,137,145,153,159,165][k];if(k&&t<up){page(RXH[k-1][1]);g.save();g.beginPath();g.rect(0,H/2,W,H/2+1);g.clip();page(RXH[k][1]);g.restore()}else page(RXH[k][1]);
    if(t>=172){g.save();g.beginPath();g.rect(0,H/2,W,H/2+1);g.clip();rxVeil(g,W,H,0);rxLabel(g,W,H,0);g.restore()}
    g.fillStyle='rgba(0,0,0,.16)';g.fillRect(0,H/2-H*.0008,W,Math.max(1,H*.0016))}});

/* ---------- 3 · letter: two photo cards rise out of a clear envelope ---------- */
/* measured every five frames: the cards' height over the envelope and their turn in degrees */
const RXL={w:[488,480,466,444,435,407,381,350,331,294,262,243,210,176,161,132,103,78,68,49,36,32,30,31,34],wa:[-1.2,-1,-1.2,-1.4,-1.7,-.8,-.4,.3,-.4,-.4,0,.8,1,1.2,.8,1.2,1.7,2.1,1.8,1.8,2.2,2.2,2.5,2.5,2.2],d:[566,566,566,566,566,558,544,526,518,504,482,476,452,432,419,397,374,356,346,328,316,307,297,290,290],da:[1.4,1.4,1.4,1.3,.8,.9,1,1.2,.9,.1,0,-.4,0,0,-.8,-.9,-1.7,-1.4,-1.6,-1,-1.7,-1.8,-2.6,-2.3,-2.2]};
const rxAt=(k,t)=>{const v=RXL[k],u=rvC(t/5,0,v.length-1),i=Math.min(v.length-2,Math.floor(u));return v[i]+(v[i+1]-v[i])*(u-i)},RXLN=150;
rvTpl('rxLetter',{n:RXLN*3,pv:.24,bg:'#651c28',need:6,snd:'paper',sfx:t=>t%RXLN===12||t%RXLN===50?'paper':null,
  en:['Clear Envelope','Two photo cards rise slowly out of a translucent envelope.'],ar:['الظرف الشفاف','بطاقتا صور ترتفعان بهدوء من ظرف شفاف.'],
  draw(g,W,H,t){rvBg(g,W,H,'#651c28');const a=rvAsp(1.1,1.62),ch=Math.min(H*.322,W*.62/a),cw=ch*a,ew=cw*1.075,eh=ch*1.165,wide=Math.max(1,Math.min(5,Math.floor((W*.96+cw*.2)/(ew*1.2)))),N=wide>1&&wide%2===0&&W<H*1.2?1:wide,rd=Math.floor(t/RXLN),f=t%RXLN;
    for(let n=0;n<N;n++){const pit=Math.min(W/N,ew*1.55),cx=W/2+(n-(N-1)/2)*pit,by=H/2+ch*1.47,u=ch/290,i0=(rd+n)*2;
      const Y=v=>by-(864-v)*u,x0=cx-ew/2,x1=cx+ew/2,ty=by-eh,in1=ew*.105,r=ew*.045;
      const flap=()=>{const fh=ch*.68;g.beginPath();g.moveTo(x0,ty);g.lineTo(x0+ew*.055,ty-fh+r);g.quadraticCurveTo(x0+ew*.065,ty-fh,x0+ew*.065+r,ty-fh);g.lineTo(x1-ew*.065-r,ty-fh);g.quadraticCurveTo(x1-ew*.065,ty-fh,x1-ew*.055,ty-fh+r);g.lineTo(x1,ty);g.lineTo(x1,by);g.lineTo(x0,by);g.closePath()};
      const side=m=>{const X=v=>m<0?x0+v:x1-v,q=ew*.205;g.moveTo(X(0),ty);g.lineTo(X(q*.68),ty+eh*.1);g.quadraticCurveTo(X(q),ty+eh*.16,X(q),ty+eh*.34);g.lineTo(X(q),by);g.lineTo(X(0),by);g.closePath()};
      const front=()=>{const fy=by-eh*.735;g.moveTo(x0,by);g.lineTo(x0+in1*.72,fy+r);g.quadraticCurveTo(x0+in1*.8,fy,x0+in1*.8+r,fy);g.lineTo(x1-in1*.8-r,fy);g.quadraticCurveTo(x1-in1*.8,fy,x1-in1*.72,fy+r);g.lineTo(x1,by);g.closePath()};
      rvShadow(g,x0,ty,ew,eh,0,ew*.03,ew*.012,.5);
      flap();g.fillStyle='rgba(172,170,182,.86)';g.fill();
      const cards=soft=>{for(const[k,ak,dx,i]of[['w','wa',.02+.012*rvC(f/110),i0],['d','da',.012-.04*rvC(f/110),i0+1]]){const y=Y(rxAt(k,f)),an=rxAt(ak,f)*Math.PI/180;g.save();g.translate(cx+dx*cw,y+ch/2);g.rotate(an);if(soft){const c=gfKept('l',i,cw/3,ch/3,(q,w,h)=>{const[c,u]=tmp(74,w/3.2,h/3.2);coverZ(u,mi(i),0,0,c.width,c.height,1,0,0);rxSoft(q,c,w,h)});g.drawImage(c,-cw/2,-ch/2,cw,ch)}else{rvShadow(g,-cw/2,-ch/2,cw,ch,0,cw*.022,cw*.008,.42);rxPhoto(g,i,[-cw/2,-ch/2,cw,ch])}g.restore()}};
      cards(0);
      /* everything behind the pocket is seen through vellum */
const panes=[()=>side(-1),()=>side(1),front];for(const p of panes){g.save();g.beginPath();p();g.clip();cards(1);g.restore()}
      for(const p of panes){g.beginPath();p();g.fillStyle='rgba(176,210,218,.4)';g.fill();g.strokeStyle='rgba(238,250,252,.5)';g.lineWidth=Math.max(1,ew*.0028);g.stroke()}}}});

/* ---------- 4 · sway: a board of cards, each one rocking on its own ---------- */
/* measured every twelve frames, in degrees; the last stretch leads back to the first frame */
const RXS=[[-5,-3.6,-2.7,-2,-2,-2.1,-2.1,-2.1,-2,-2.5,-3,-3,-5.9,-7.2,-9.1,-10,-12],[4.4,5.3,6.4,7.2,9.1,10.6,12.2,12.5,12.8,12.6,10.7,9.5,7.7,4.9,4.7,2.8,2.5],[-1.1,-1.2,-3.5,-4.9,-5.8,-6.3,-7.3,-7.7,-8.4,-9,-9.8,-9.6,-9.5,-8.7,-8.7,-4.9,-3.2],[-5.7,-5.6,-3.8,-3,-2.7,-1.4,-.4,0,0,0,-1.3,-1.9,-3.8,-6.4,-8.8,-8.7,-11],[.9,1.2,.6,0,-3.1,-4.3,-6.2,-8.5,-9.9,-11.1,-10.7,-10.4,-9.7,-8.6,-6.2,-6,-5],[2.1,2.1,5.4,6.8,8.1,8.8,8.5,8.4,7.9,6.8,6.4,5.8,4.4,3.9,3.3,1.8,.4],[5.5,4.4,3,2.6,1.5,.7,0,0,-.8,-.9,0,.6,2.3,3.4,5.9,7.7,8.6],[-6.6,-6.3,-6.3,-5.9,-4.9,-3.8,-3,-1.4,-.7,.4,1.6,1.5,3.1,4,4.9,5.2,4.4],[12.2,11.8,9.9,8.7,7.7,5.5,3.5,2.1,1.1,1.3,1.6,.6,1.7,2.9,2.7,3.5,4.6],[7.3,6.5,5.1,3.7,1.1,0,-1.3,-3.3,-2.7,-3.1,-2.6,-1.9,0,2.6,4.3,4.7,7],[4.3,3.9,1.9,1.8,0,-2.8,-5.2,-6.3,-6.7,-6.7,-7,-7.1,-6.8,-6.4,-5.3,-5.6,-4.2]];
rvTpl('rxSway',{n:240,pv:.1,bg:'#000000',need:11,snd:'',sfx:()=>null,
  en:['Swaying Cards','Eleven photo cards rock gently on a plain ground, each at its own pace.'],ar:['بطاقات متمايلة','إحدى عشرة بطاقة صور تتمايل بهدوء، كل واحدة بإيقاعها.'],
  draw(g,W,H,t){rvBg(g,W,H,'#000000');const a=rvAsp(.66,1.6);let b=null;for(let c=2;c<=11;c++){const r=Math.ceil(11/c),w=Math.min(W*.94/(c*1.18),H*.9/(r*1.24)*a);if(!b||w>b[2]*1.02)b=[c,r,w]}const[c,r,cw]=b,ch=cw/a,px=Math.min(cw*1.32,W*.94/c),py=Math.min(ch*1.4,H*.9/r);
    for(let i=0;i<11;i++){const v=RXS[i],y=Math.floor(i/c),m=Math.min(c,11-y*c),u=t/12,k=Math.floor(u),A=j=>v[j]==null?null:v[j];let an;if(k<16)an=A(k)+(A(k+1)-A(k))*rvC(u-k);else an=A(16)+(A(0)-A(16))*rvSm((t-192)/48);
      const last=m<c?1.18:1,p=t/240*Math.PI*2,x=W/2+(i-y*c-(m-1)/2)*px*(m<c&&m<4?last:1)+Math.sin(p+i*1.9)*cw*.04,yy=H/2+(y-(r-1)/2)*py+Math.cos(p+i*2.7)*ch*.045;g.save();g.translate(x,yy);g.rotate(an*Math.PI/180);rxPhoto(g,i,[-cw/2,-ch/2,cw,ch]);g.restore()}}});
{const e=FS.find(x=>x[2]==='lkTex');if(e)e[4]+=' rxBeat rxPeel rxLetter rxSway'}
