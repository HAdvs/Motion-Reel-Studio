/* ======================================================================
   llLock — Logo Lock (from Haitham's reference reel, Dec 2026).
   Your logo stays locked in one spot while the world behind it cuts on the beat: your photos in
   black & white, a paper grid, a browser tab with the app icon, a type poster with handwriting,
   a phone home screen, ruler ticks, a scribbled collage, framed photos with crop marks, a colour
   palette, a phone wireframe, crosshairs and an app tile. Stutter cuts jitter a scene frame by frame.
   The logo turns black or white by itself to read on every background.
   ====================================================================== */
Object.assign(DEF,{llName:'MOTION REEL',llHead:'MOTION MAKES ✱ / ITS OWN WAY.',llScript:'We Make / Brands / Move.',llBlue:'Motion, Our / Way.',
  llNotes:'OF COURSE / IT MOVES / THIS IS OUR / WAY AND / IT\'S BEAUTIFUL.',llTime:'11:52',llPaper:'#f2f0ea',llDark:'#141316',llBlue2:'#1a46e0',llMono:true});
for(const k of ['llName','llHead','llScript','llBlue','llNotes','llTime','llPaper','llDark','llBlue2','llMono'])if(S[k]===undefined)S[k]=DEF[k];
const LL_SEQ=[[0,'P',{p:0}],[5,'grid'],[9,'brD'],[16,'P',{p:1,j:1}],[20,'typo'],[23,'P',{p:2}],[30,'P',{p:3,j:1}],[36,'P',{p:4}],[39,'phone'],[45,'ruler'],[51,'P',{p:0}],[57,'collage'],
  [63,'frames',{p:2,q:3,j:1}],[65,'palette'],[69,'wire'],[75,'P',{p:3}],[78,'grid'],[81,'P',{p:2}],[88,'P',{p:1}],[94,'typo'],[100,'brD'],[106,'P',{p:0}],[110,'P',{p:4}],[116,'three',{p:4,q:3,j:1}],
  [120,'grid'],[125,'P',{p:3,j:1}],[134,'phone'],[140,'P',{p:1}],[145,'collage',{j:1}],[148,'frames',{p:2,q:3}],[155,'P',{p:2}],[161,'palette'],[164,'cross'],[170,'brL'],[176,'P',{p:4}],[182,'P',{p:0}],
  [185,'typo'],[188,'crossD'],[191,'P',{p:3}],[194,'phone'],[201,'P',{p:1}],[207,'P',{p:4}],[210,'ruler'],[216,'P',{p:2}],[219,'collage'],[225,'P',{p:0}],[231,'tile'],[238,'three',{p:4,q:3,j:1}],[241,'P',{p:4}],[246,'P',{p:3,j:1}],[250]];
const LL_N=250,LLC={};
function llAt(f){for(let i=LL_SEQ.length-2;i>=0;i--)if(f>=LL_SEQ[i][0])return{i,s:LL_SEQ[i][1],o:LL_SEQ[i][2]||{},j:f-LL_SEQ[i][0],n:LL_SEQ[i+1][0]-LL_SEQ[i][0]};return{i:0,s:'grid',o:{},j:0,n:1}}
/* is the photo light where the logo sits? → black logo; dark → white logo */
function llLight(m){const k='lum'+m+'|'+(media[m]&&media[m].thumb||'')+'|'+(isSample?1:0);if(LLC[k]!=null)return LLC[k];const c=document.createElement('canvas');c.width=18;c.height=32;const g=c.getContext('2d');
  try{coverZ(g,m,0,0,18,32,1.04,0,0);const d=g.getImageData(5,12,8,6).data;let s=0;for(let i=0;i<d.length;i+=4)s+=.299*d[i]+.587*d[i+1]+.114*d[i+2];const v=s/(d.length/4)>135;if(d.some(x=>x>0))LLC[k]=v;return v}catch(e){return true}}
function llPhoto(g,m,x,y,w,h,z,ox,oy){coverZ(g,m,x,y,w,h,z,ox,oy);if(S.llMono!==false){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.globalCompositeOperation='saturation';g.fillStyle='#808080';g.fillRect(x,y,w,h);g.restore()}}
function llRR(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function llCorners(g,x,y,w,h,U,col){g.fillStyle=col;const a=U*.006;[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].forEach(([px,py])=>g.fillRect(px-a/2,py-a/2,a,a))}
TPL.llLock={fps:25,pv:.06,exact:1,clean:1,sz:'916',
  build(){const b=Bld();for(let f=0;f<LL_N;f++){const a=llAt(f),ids=[];if(a.o.p!=null)ids.push(mi(a.o.p));if(a.o.q!=null)ids.push(mi(a.o.q));
      b.push({ph:'ll',t:f,sx:a.j===0?(a.o.j?'tick':'tap'):(a.o.j?'tick':null)},ids)}return b.T},
  draw(g,W,H,fr){const a=llAt(fr.t),s=a.s,o=a.o,U=rfU(W,H),P=rfS('llPaper'),D=rfS('llDark'),BL0=rfS('llBlue2'),K=c=>bgi(c,'#f2f0ea'),BL=K(BL0),cx=W/2,cy=H*.49,MONO='"IBM Plex Mono",monospace',SANS='"Inter",'+UI;
    const jt=o.j?rng(fr.t*31+7):null,jz=jt?1+jt()*.05:1,jx=jt?(jt()-.5)*.03:0,jy=jt?(jt()-.5)*.03:0;
    const LW=W*.28,LH=H*.068;let ink=K('#111111'),tile=false,tileBg='#f4f3ef';
    const paper=()=>{g.fillStyle=P;g.fillRect(0,0,W,H)},dark=()=>{g.fillStyle=D;g.fillRect(0,0,W,H)};
    const micro=(t,x,y,col,al,px)=>rfTxt(g,String(t),x,y,px||U*.011,col,al||'left',500,SANS);
    const name=rfS('llName');
    if(s==='P'){const m=mi(o.p);llPhoto(g,m,0,0,W,H,1.04*jz,jx,jy);ink=llLight(m)?'#111111':'#ffffff'}
    else if(s==='grid'){paper();g.strokeStyle=K('rgba(0,0,0,.08)');g.lineWidth=U*.0015;g.beginPath();g.moveTo(cx,0);g.lineTo(cx,H);g.moveTo(0,cy);g.lineTo(W,cy);[.22,.78].forEach(x=>{g.moveTo(W*x,0);g.lineTo(W*x,H)});g.stroke()}
    else if(s==='brD'||s==='brL'){const dk=s==='brD',bg=dk?D:P,ln=dk?'rgba(255,255,255,.55)':K('rgba(0,0,0,.55)'),tx=dk?'#f2f2f2':K('#151515');g.fillStyle=bg;g.fillRect(0,0,W,H);
      const x0=W*.06,y0=H*.33,y1=H*.83,tx0=W*.24,r=U*.06;g.strokeStyle=ln;g.lineWidth=U*.003;g.beginPath();g.moveTo(W*1.1,y0);g.lineTo(tx0+r,y0);g.arcTo(tx0,y0,tx0,y0+r,r);g.lineTo(tx0,H*.4-r);g.arcTo(tx0,H*.4,tx0-r,H*.4,r);g.lineTo(x0+r,H*.4);g.arcTo(x0,H*.4,x0,H*.4+r,r);g.lineTo(x0,y1-r);g.arcTo(x0,y1,x0+r,y1,r);g.lineTo(W*1.1,y1);g.stroke();
      g.beginPath();g.moveTo(x0,H*.6);g.lineTo(W*1.1,H*.6);g.stroke();
      g.fillStyle=dk?'rgba(255,255,255,.45)':K('rgba(0,0,0,.45)');for(let i=0;i<3;i++){g.beginPath();g.arc(W*.1+i*U*.03,cy,U*.008,0,7);g.fill()}
      rfTxt(g,name,W*.725,cy,Math.min(U*.024,rfFit(g,name,W*.27,U*.024,500,SANS)),tx,'left',500,SANS);
      const iy=H*.7,ic=(x,fn)=>{g.save();g.translate(x,iy);g.strokeStyle=tx;g.lineWidth=U*.004;g.lineCap='round';g.lineJoin='round';g.beginPath();fn();g.stroke();g.restore()},q=U*.022;
      ic(W*.17,()=>{g.moveTo(q,0);g.lineTo(-q,0);g.moveTo(-q*.4,-q*.6);g.lineTo(-q,0);g.lineTo(-q*.4,q*.6)});ic(W*.31,()=>{g.moveTo(-q,0);g.lineTo(q,0);g.moveTo(q*.4,-q*.6);g.lineTo(q,0);g.lineTo(q*.4,q*.6)});
      ic(W*.45,()=>{g.arc(0,0,q*.8,-.3,Math.PI*1.6);g.moveTo(q*.8,-q*.6);g.lineTo(q*.82,-q*.05)});ic(W*.59,()=>{g.moveTo(-q*.8,-q*.1);g.lineTo(0,-q*.8);g.lineTo(q*.8,-q*.1);g.moveTo(-q*.55,-q*.25);g.lineTo(-q*.55,q*.7);g.lineTo(q*.55,q*.7);g.lineTo(q*.55,-q*.25)});
      g.strokeStyle=tx;g.lineWidth=U*.003;llRR(g,W*.68,iy-U*.035,W*.5,U*.07,U*.035);g.stroke();g.fillStyle=tx;g.fillRect(W*.725,iy-U*.006,U*.018,U*.016);g.strokeStyle=tx;g.lineWidth=U*.003;g.beginPath();g.arc(W*.725+U*.009,iy-U*.008,U*.007,Math.PI,0);g.stroke();
      tile=true;tileBg=dk?'#f4f3ef':'#ffffff'}
    else if(s==='typo'){paper();const L=rfList('llHead','/');L.forEach((t,i)=>rfTxt(g,t.toUpperCase(),cx,H*.035+U*.03+i*U*.036,U*.034,K('#111'),'center',800,SANS));
      rfTxt(g,rfList('llScript','/').join(' '),cx-U*.02,H*.035+U*.03+L.length*U*.036+U*.005,U*.016,BL,'center',400,'"Mrs Saint Delafield",cursive');
      rfList('llScript','/').forEach((t,i)=>rfTxt(g,t,W*.03,H*.76+i*U*.085,U*.12,K('#111'),'left',400,'"Mrs Saint Delafield",cursive'));
      rfList('llBlue','/').forEach((t,i)=>rfTxt(g,t,W*.4,H*.885+i*U*.028,U*.028,BL,'left',500,'"Caveat",cursive'))}
    else if(s==='phone'){const gr=g.createLinearGradient(0,0,W,H);gr.addColorStop(0,bgt('#2a2a2e'));gr.addColorStop(1,ub()?bgt('#060607',-.5):'#060607');g.fillStyle=gr;g.fillRect(0,0,W,H);
      g.fillStyle='#0a0a0b';llRR(g,W*.04,H*.06,W*1.3,H*1.2,W*.16);g.fill();g.strokeStyle='#3c3c42';g.lineWidth=U*.012;g.stroke();g.strokeStyle='#121214';g.lineWidth=U*.004;llRR(g,W*.065,H*.075,W*1.28,H*1.2,W*.14);g.stroke();
      g.fillStyle='#000';llRR(g,W*.84,H*.11,W*.3,U*.07,U*.035);g.fill();
      rfTxt(g,rfS('llTime'),W*.25,H*.135,U*.04,'#fff','center',700,SANS);
      rfTxt(g,name,cx,cy+W*.2,U*.022,'#fff','center',500,SANS);
      g.fillStyle='#e9e9ee';llRR(g,W*.92,cy-W*.165,W*.33,W*.33,W*.08);g.fill();rfTxt(g,'F',W*.97,cy-W*.07,U*.05,'#2a5bd7','left',600,SANS);rfTxt(g,'2',W*.95,cy+W*.02,U*.08,'#111','left',500,SANS);
      const cyc=H*.75;g.fillStyle='#e9e9ee';llRR(g,cx-W*.165,cyc-W*.165,W*.33,W*.33,W*.08);g.fill();g.fillStyle='#1c1c1e';llRR(g,cx-W*.1,cyc-W*.065,W*.2,W*.14,W*.025);g.fill();g.fillStyle='#e9e9ee';g.beginPath();g.arc(cx,cyc+W*.005,W*.05,0,7);g.fill();g.fillStyle='#1c1c1e';g.beginPath();g.arc(cx,cyc+W*.005,W*.035,0,7);g.fill();
      rfTxt(g,'Camera',cx,cyc+W*.21,U*.022,'#fff','center',500,SANS);tile=true;tileBg='#f4f3ef'}
    else if(s==='ruler'){paper();g.strokeStyle=K('rgba(0,0,0,.35)');g.lineWidth=U*.0015;[H*.335,H*.61].forEach((y,k)=>{g.beginPath();g.moveTo(0,y);g.lineTo(W,y);for(let i=0;i<=24;i++){const x=W*i/24,big=i%6===0;g.moveTo(x,y-(big?U*.012:U*.005));g.lineTo(x,y+(big?U*.012:U*.005))}g.stroke();g.fillStyle=K('#222');g.fillRect(cx-U*.002,y-U*.02,U*.004,U*.04)})}
    else if(s==='collage'){paper();rfList('llScript','/').forEach((t,i)=>rfTxt(g,t,W*.1+i*U*.02,H*.05+i*U*.028,U*.032,K('#222'),'left',400,'"Mrs Saint Delafield",cursive'));
      g.strokeStyle=K('rgba(0,0,0,.6)');g.lineWidth=U*.0025;g.beginPath();g.ellipse(W*.28,H*.085,W*.2,H*.045,-.1,0,6.1);g.stroke();
      g.strokeStyle=K('#111');g.lineWidth=U*.003;g.beginPath();g.moveTo(0,H*.72);g.lineTo(W*.12,H*.64);g.lineTo(W*.07,H*.86);g.lineTo(W*.16,H*.8);g.lineTo(W*.1,H);g.stroke();
      const r=rng(77);g.save();g.strokeStyle=K('#111');g.lineCap='round';g.lineJoin='round';[[.2,.62],[.14,.69],[.5,.9],[.6,.95]].forEach(([x0,y0])=>{g.lineWidth=U*.006;g.beginPath();let x=W*x0,y=H*y0;g.moveTo(x,y);for(let k=0;k<14;k++){x+=W*.012;y+=(k%2?-1:1)*H*(.008+r()*.006);g.lineTo(x,y)}g.stroke()});g.restore();
      rfList('llNotes','/').forEach((t,i)=>rfTxt(g,t,W*.52+(i%2)*U*.02,H*.64+i*U*.032,U*.026,K('#111'),'left',400,'"Rock Salt",cursive'));
      rfList('llBlue','/').forEach((t,i)=>rfTxt(g,t,W*.27,H*.74+i*U*.024,U*.024,BL,'left',500,'"Caveat",cursive'))}
    else if(s==='frames'||s==='three'){paper();const f2=s==='frames',r1=f2?[W*.31,H*.035,W*.34,H*.33]:[W*.05,H*.045,W*.36,H*.27],r2=f2?[W*.57,H*.64,W*.32,H*.32]:[W*.62,H*.67,W*.33,H*.3];
      llPhoto(g,mi(o.p),r1[0]+jx*W,r1[1],r1[2],r1[3],1.05*jz,0,0);llPhoto(g,mi(o.q),r2[0],r2[1]+jy*H,r2[2],r2[3],1.05,0,0);
      if(f2){llCorners(g,...r1,U,K('#111'));llCorners(g,r2[0],r2[1]+jy*H,r2[2],r2[3],U,K('#111'));micro('01 / 2',r1[0]+r1[2]+U*.02,r1[1]+U*.01,K('#555'));micro('02 / 2',r2[0]-U*.01,r2[1]-U*.015+jy*H,K('#555'),'right')}}
    else if(s==='palette'){paper();const sw=[[W*.08,'#111111'],[W*.37,'#ffffff'],[W*.66,BL0]];sw.forEach(([x,c],i)=>{g.fillStyle=c;g.fillRect(x,H*.31,W*.26,H*.032);if(i===1){g.strokeStyle=K('rgba(0,0,0,.25)');g.lineWidth=U*.0015;g.strokeRect(x,H*.31,W*.26,H*.032);g.fillStyle=K('#111');g.fillRect(x,H*.296,W*.26,U*.002)}micro(c.toUpperCase(),x,H*.355,K('#666'),'left',U*.009)});
      for(let i=0;i<40;i++){const v=Math.round(225-i*5.4);g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(W*.08+i*W*.84/40,H*.73,W*.84/40+.5,H*.03)}micro('0%',W*.08,H*.775,K('#888'),'left',U*.009);micro('100%',W*.92,H*.775,K('#888'),'right',U*.009)}
    else if(s==='wire'){paper();g.strokeStyle=K('#222');g.lineWidth=U*.0035;llRR(g,W*.1,H*.07,W*.8,H*.86,W*.13);g.stroke();g.fillStyle=K('#111');llRR(g,cx-W*.12,H*.09,W*.24,U*.045,U*.0225);g.fill();
      micro('9:41',W*.19,H*.1,K('#111'),'left',U*.014);g.fillStyle=K('#111');g.fillRect(W*.74,H*.096,U*.02,U*.009);g.fillRect(W*.77,H*.096,U*.016,U*.009);
      rfTxt(g,name,cx,H*.63,U*.016,K('#111'),'center',500,SANS);g.fillStyle=K('rgba(0,0,0,.1)');g.fillRect(cx-W*.08,H*.66,W*.16,U*.004);g.fillStyle=BL;g.fillRect(cx-W*.08,H*.66,W*.16*Math.min(1,(a.j+1)/a.n),U*.004);
      g.fillStyle=K('#222');llRR(g,cx-W*.14,H*.905,W*.28,U*.006,U*.003);g.fill()}
    else if(s==='cross'||s==='crossD'){const dk=s==='crossD';dk?dark():paper();const ln=dk?'rgba(255,255,255,.18)':K('rgba(40,60,160,.45)');g.strokeStyle=ln;g.lineWidth=U*.0018;g.beginPath();
      if(dk){g.moveTo(cx,0);g.lineTo(cx,H);g.moveTo(0,cy);g.lineTo(W,cy);g.moveTo(cx-W*.4,cy+W*.4);g.lineTo(cx+W*.4,cy-W*.4);g.moveTo(W*.35,0);g.lineTo(W*.35,H);g.moveTo(W*.65,0);g.lineTo(W*.65,H)}
      else{g.moveTo(cx,H*.34);g.lineTo(cx,H*.62);g.moveTo(W*.3,cy+H*.015);g.lineTo(W*.7,cy+H*.015)}g.stroke();
      if(!dk){g.fillStyle=BL;[[cx,H*.34],[cx,H*.62],[W*.3,cy+H*.015],[W*.7,cy+H*.015]].forEach(([x,y])=>{g.beginPath();g.arc(x,y,U*.005,0,7);g.fill()});
        ['GRID','01','2026'].forEach((t,i)=>micro(t,W*(.07+i*.3),H*.055,K('#777')));micro(name,W*.93,H*.055,K('#777'),'right');micro('CONSTRUCTION',W*.07,H*.94,K('#777'));micro('© '+name,W*.93,H*.94,K('#777'),'right')}
      if(dk)ink='#ffffff'}
    else if(s==='tile'){paper();tile=true;tileBg='#ffffff'}
    if(tile){const ts=W*.38;g.save();g.shadowColor='rgba(0,0,0,.12)';g.shadowBlur=U*.03;g.shadowOffsetY=U*.008;g.fillStyle=tileBg;llRR(g,cx-ts/2,cy-ts/2,ts,ts,ts*.22);g.fill();g.restore();ink='#111111'}
    else if(s==='brD'||s==='crossD')ink='#ffffff';
    kcMark(g,cx,cy,tile?W*.24:LW,ink,1,'',tile?H*.05:LH);
    kcGrain(g,W,H,fr.t,.08)}};
BGP.llLock='llPaper';BGK.llLock={llPaper:['c'],llDark:['t']};MAT.llLock=1;BGD.llLock='#f2f0ea';SUG.llLock={lib:'lllock',sfx:'tick'};NEED.llLock=5;
{const i=ORDER.indexOf('rfMono');if(i>=0)ORDER.splice(i+1,0,'llLock');else ORDER.push('llLock')}
TN.llLock={en:['Logo Lock','Your logo stays locked while the world behind it cuts on the beat — your photos in black & white, a browser tab, a type poster, a phone home screen, rulers, a collage, framed photos, a palette, a wireframe and an app tile.'],
  ar:['قفل الشعار','شعارك ثابت في مكانه والعالم خلفه يتقطّع على الإيقاع — صورك بالأبيض والأسود، تبويب متصفح، بوستر تايبوغرافي، شاشة جوال، مسطرة، كولاج، صور بإطار، ألوان الهوية، مخطط جوال وأيقونة تطبيق.']};
TN.lllock={en:['Logo Lock',''],ar:['قفل الشعار','']};LIB.push({k:'lllock',n:'Logo Lock'});
FS.push(['brand','editorial','llName','text','llLock'],['brand','editorial','llHead','text','llLock'],['brand','editorial','llScript','text','llLock'],['brand','editorial','llBlue','text','llLock'],['brand','editorial','llNotes','text','llLock'],['brand','editorial','llTime','text','llLock'],
  ['brand','colour','llPaper','color','llLock'],['brand','colour','llDark','color','llLock'],['brand','colour','llBlue2','color','llLock'],['brand','colour','llMono','check','llLock']);
Object.assign(L.en,{f_llName:'Here: brand name',f_llHead:'Here: poster headline ( / between lines)',f_llScript:'Here: handwritten line ( / between lines)',f_llBlue:'Here: blue note ( / between lines)',f_llNotes:'Here: collage scribbles ( / between lines)',f_llTime:'Here: phone clock',
  f_llPaper:'Paper',f_llDark:'Dark',f_llBlue2:'Accent',f_llMono:'Photos in black & white'});
Object.assign(L.ar,{f_llName:'هنا اسم العلامة',f_llHead:'هنا عنوان البوستر ( / بين السطور)',f_llScript:'هنا السطر بخط اليد ( / بين السطور)',f_llBlue:'هنا الملاحظة الزرقاء ( / بين السطور)',f_llNotes:'هنا خربشات الكولاج ( / بين السطور)',f_llTime:'هنا ساعة الجوال',
  f_llPaper:'الورق',f_llDark:'الداكن',f_llBlue2:'لون التمييز',f_llMono:'الصور بالأبيض والأسود'});
