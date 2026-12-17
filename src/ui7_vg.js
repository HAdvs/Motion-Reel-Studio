/* ======================================================================
   vgGrid — Vellum Grid (from Haitham's reference reel, Dec 2026).
   A full-bleed photo under two frosted vellum sheets and a taped logo label: the label peels off,
   the sheets curl away; then the frame changes in three ways — the top and bottom halves flip
   through your photos, then four panels swap one by one, then a 3×5 tile grid rebuilds each photo
   tile by tile — and the last photo is the first one again, so the sheets and the label fold back on.
   ====================================================================== */
Object.assign(DEF,{vgLabel:'#2346c8',vgLabInk:'#f4b3e6',vgHaze:'#e6ecf5'});
for(const k of ['vgLabel','vgLabInk','vgHaze'])if(S[k]===undefined)S[k]=DEF[k];
const VG_N=441,VG_SEAM=.47;
const VG_HALF=[73,78,83,88,93,98,105,109,114,119,124,129,134,139,144,149],VG_PAN=[154,161,167,173,179,185,191,197,203],VG_T0=210,VG_TN=15,VG_TS=3;
const VG_REG=[[0,0,.55,.47],[0,.47,.55,.53],[.55,0,.45,.27],[.55,.27,.45,.73]],VG_PORD=[0,3,1,2,0,3,1,2,0];
function vgState(f){
  if(f<69||f>=354)return{m:'cover'};
  if(f<154){let t=1,b=1,k=1;VG_HALF.forEach((e,i)=>{if(f>=e){k++;if(i%2===0)b=k;else t=k}});return{m:'halves',t,b}}
  if(f<VG_T0){let k=1+VG_HALF.length;const top=k,bot=k-1;const reg=[top,bot,top,bot];VG_PAN.forEach((e,i)=>{if(f>=e){k++;reg[VG_PORD[i]]=k}});return{m:'panels',reg}}
  const base=2+VG_HALF.length+VG_PAN.length,per=VG_TN*VG_TS,n=Math.floor((f-VG_T0)/per),j=f-VG_T0-n*per;
  const img=i=>i>=2?0:base+i,prevImg=n===0?base-1:img(n-1);return{m:'tiles',from:prevImg,to:img(n),done:Math.floor(j/VG_TS)+1,seed:n}}
TPL.vgGrid={fps:30,pv:.5,exact:1,clean:1,sz:'916',
  build(){const b=Bld();for(let f=0;f<VG_N;f++){const st=vgState(f),ids=[mi(0)];
      if(st.m==='halves'){ids.push(mi(st.t),mi(st.b))}else if(st.m==='panels'){st.reg.forEach(k=>ids.push(mi(k)))}else if(st.m==='tiles'){ids.push(mi(st.from),mi(st.to))}
      let sx=null;if([12,28,51,357,369,393].includes(f))sx='paper';else if(f===69||VG_HALF.includes(f)||VG_PAN.includes(f))sx='tap';else if(f>=VG_T0&&f<345&&(f-VG_T0)%VG_TS===0)sx='tick';
      b.push({ph:'vg',t:f,sx},[...new Set(ids)])}return b.T},
  draw(g,W,H,fr){const f=fr.t,U=rfU(W,H),SY=H*VG_SEAM,st=vgState(f);
    if(f>=438){g.fillStyle='#000';g.fillRect(0,0,W,H);return}
    const full=(m,z)=>coverZ(g,m,0,0,W,H,z||1.02,0,0);
    const seam=a=>{g.save();g.globalAlpha=a;g.fillStyle='rgba(255,255,255,.85)';g.fillRect(0,SY-U*.0015,W,U*.003);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,SY+U*.0015,W,U*.003);g.restore()};
    if(st.m==='cover'){full(mi(0),1.02);
      const E=(a,b)=>kcE((f-a)/(b-a));let tt,tb,lp;
      if(f<69){lp=f<12?0:f<24?(f-12)/12:1;tt=f<28?0:f<=40?E(28,41):1;tb=f<51?0:f<=59?E(51,60):1}
      else{lp=f<393?1:f<408?1-(f-393)/15:0;tb=f<357?1:f<368?1-E(357,368):0;tt=f<369?1:f<382?1-E(369,382):0}
      const frost=()=>{let c=KCC.vgFrost;if(!c){c=KCC.vgFrost=document.createElement('canvas')}const w=Math.max(40,Math.round(W/6)),h=Math.max(70,Math.round(H/6)),k=w+'x'+h+'|'+mi(0)+'|'+(f>>1);
          if(c.k!==k){c.width=w;c.height=h;let t=KCC.vgTmp;if(!t)t=KCC.vgTmp=document.createElement('canvas');t.width=w;t.height=h;coverZ(t.getContext('2d'),mi(0),0,0,w,h,1.02,0,0);const cg=c.getContext('2d');cg.filter='blur('+Math.max(2,w/28)+'px)';cg.drawImage(t,0,0);cg.filter='none';c.k=k}g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(c,0,0,W,H);g.globalAlpha=.62;g.fillStyle=rfS('vgHaze');g.fillRect(0,0,W,H);g.restore()};
      const topR=[0,0,W,SY],botR=[0,SY,W,H-SY];
      const VC=['rgba(226,232,242,.97)','rgba(250,251,253,.97)','rgba(205,212,224,.96)'];if(tb<1)kdPeel(g,botR,[0,H],[W*1.15,SY-H*.3],tb,frost,U,VC);if(tt<1)kdPeel(g,topR,[0,SY],[W*.85,-H*.55],tt,frost,U,VC);
      if(tt<.02&&tb<.02){g.save();g.fillStyle='rgba(255,255,255,.45)';g.fillRect(0,SY-H*.006,W,H*.012);g.fillStyle='rgba(255,255,255,.7)';g.fillRect(0,SY-H*.006,W,U*.0025);g.restore()}
      vgLabel(g,W,H,U,SY,lp)}
    else if(st.m==='halves'){[[st.t,0,SY],[st.b,SY,H-SY]].forEach(([k,y,h])=>{g.save();g.beginPath();g.rect(0,y,W,h);g.clip();full(mi(k),1.03);g.restore()});seam(1)}
    else if(st.m==='panels'){st.reg.forEach((k,i)=>{const r=VG_REG[i];g.save();g.beginPath();g.rect(W*r[0],H*r[1],W*r[2],H*r[3]);g.clip();full(mi(k),1.03);g.restore()});
      g.save();g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=U*.002;VG_REG.forEach(r=>g.strokeRect(W*r[0],H*r[1],W*r[2],H*r[3]));g.restore()}
    else if(st.m==='tiles'){full(mi(st.from),1.03);const r=rng(911+st.seed*37),ord=[...Array(VG_TN).keys()].sort(()=>r()-.5),cw=W/3,ch=H/5;
      for(let i=0;i<Math.min(VG_TN,st.done);i++){const c=ord[i]%3,rw=Math.floor(ord[i]/3);g.save();g.beginPath();g.rect(c*cw,rw*ch,cw,ch);g.clip();full(mi(st.to),1.03);g.restore()}
      g.save();g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=U*.0018;g.beginPath();for(let c=1;c<3;c++){g.moveTo(c*cw,0);g.lineTo(c*cw,H)}for(let rw=1;rw<5;rw++){g.moveTo(0,rw*ch);g.lineTo(W,rw*ch)}g.stroke();g.restore()}
    kcGrain(g,W,H,f,.1)}};
/* the taped logo label: peels from the left, curls into a little scrap and falls; reversed to stick back */
function vgLabel(g,W,H,U,SY,p){if(p>=1)return;const cx=W*.42,cy=SY,lw=W*.36,lh=H*.052;g.save();g.translate(cx,cy);g.rotate(-.08);
  if(p<.5){const s=1-p*1.8;g.translate(lw/2,0);g.scale(Math.max(.05,s),1);g.translate(-lw/2,0);g.shadowColor='rgba(20,30,60,.3)';g.shadowBlur=U*(.01+p*.04);g.shadowOffsetY=U*(.004+p*.02);
    g.fillStyle=rfS('vgLabel');g.fillRect(-lw/2,-lh/2,lw,lh);g.shadowColor='transparent';kcMark(g,-lw*.06,0,lw*.6,rfS('vgLabInk'),1,'',lh*.62);
    g.fillStyle='#f2c230';g.beginPath();g.arc(lw*.36,lh*.08,lh*.26,0,7);g.fill();g.strokeStyle=rfS('vgLabel');g.lineWidth=U*.002;g.beginPath();g.arc(lw*.36,lh*.08,lh*.18,0,7);g.stroke();
    if(p>.05){const gr=g.createLinearGradient(-lw/2,0,lw/2,0);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.4,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(-lw/2,-lh/2,lw,lh)}}
  else{const q=(p-.5)/.5,s=lh*1.1;g.translate(lw*.45+q*W*.12,q*H*.12);g.rotate(q*1.6);g.globalAlpha=1-Math.max(0,q-.6)/.4;g.shadowColor='rgba(20,30,60,.3)';g.shadowBlur=U*.02;g.shadowOffsetY=U*.015;
    const gr=g.createLinearGradient(-s/2,0,s/2,0);gr.addColorStop(0,'#ffffff');gr.addColorStop(1,'#d9dce4');g.fillStyle=gr;g.beginPath();g.moveTo(-s/2,-s/2);g.quadraticCurveTo(0,-s*.7,s/2,-s/2);g.lineTo(s/2,s/2);g.quadraticCurveTo(0,s*.3,-s/2,s/2);g.closePath();g.fill();
    g.fillStyle=rfS('vgLabel');g.fillRect(s*.1,-s*.45,s*.35,s*.5)}
  g.restore()}
BGD.vgGrid='#2346c8';SUG.vgGrid={lib:'vggrid',sfx:'paper'};NEED.vgGrid=12;
{const i=ORDER.indexOf('tiles');if(i>=0)ORDER.splice(i+1,0,'vgGrid');else ORDER.push('vgGrid')}
TN.vgGrid={en:['Vellum Grid','A photo under frosted vellum and a taped logo label: the label peels, the sheets curl away, then the halves flip, four panels swap and a tile grid rebuilds each photo — and it all folds back on.'],
  ar:['شبكة الورق الشفاف','صورة تحت ورق شفاف وملصق شعار: الملصق ينتزع والورق ينطوي، ثم يتقلّب النصفان، وتتبدّل أربع لوحات، وتبني شبكة مربعات كل صورة مربعًا مربعًا — ثم يعود الورق والملصق.']};
TN.vggrid={en:['Vellum Grid',''],ar:['شبكة الورق الشفاف','']};LIB.push({k:'vggrid',n:'Vellum Grid'});
FS.push(['brand','colour','vgLabel','color','vgGrid'],['brand','colour','vgLabInk','color','vgGrid'],['brand','colour','vgHaze','color','vgGrid']);
Object.assign(L.en,{f_vgLabel:'Label',f_vgLabInk:'Logo on the label',f_vgHaze:'Vellum tint'});
Object.assign(L.ar,{f_vgLabel:'لون الملصق',f_vgLabInk:'لون الشعار على الملصق',f_vgHaze:'لون الورق الشفاف'});
