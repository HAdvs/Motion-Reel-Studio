/* ======================================================================
   vgGrid — Vellum Grid, rebuilt 1:1 from Haitham's reference reel (441 frames @30).
   Timeline measured frame by frame from the reference:
   0–68   photo under two frosted vellum sheets + taped logo label; label peels (12–23),
          top sheet curls away (28–40), bottom sheet curls away (51–60)
   69–209 region swaps: halves (bottom then top), thirds, then cards in set rectangles
   212–355 3×4 tile grid rebuilds each photo tile by tile (raster order, one tile / 3 frames);
          the last photo rebuilt is the first photo
   356–437 bottom sheet back (356–366), top sheet back (369–381), label sticks back (393–405)
   438–440 black
   ====================================================================== */
Object.assign(DEF,{vgLabel:'#2346c8',vgLabInk:'#f4b3e6',vgHaze:'#e6ecf5'});
for(const k of ['vgLabel','vgLabInk','vgHaze'])if(S[k]===undefined)S[k]=DEF[k];
const VG_N=441,VG_SEAM=.47;
/* [frame, image, rect x0,y0,x1,y1, mode] — c = photo clipped to the rect, f = photo fitted into the rect */
const VG_EV=[[69,1,0,0,1,1,'c'],[73,2,0,.5,1,1,'c'],[78,2,0,0,1,.5,'c'],[83,3,0,.5,1,1,'c'],[88,3,0,0,1,.5,'c'],[93,4,0,.5,1,1,'c'],[98,4,0,0,1,.5,'c'],
  [105,5,0,0,1,1,'c'],[109,6,0,0,1,.35,'c'],[114,6,0,.35,1,.675,'c'],[119,6,0,.65,1,1,'c'],[124,7,0,0,.92,.35,'c'],[129,7,0,.35,1,.675,'c'],[134,7,.08,.65,1,.97,'c'],
  [139,8,0,0,1,.35,'c'],[144,8,0,.3,1,.675,'c'],[149,8,0,.65,1,1,'c'],[154,9,0,0,1,.35,'c'],[156,10,0,0,1,1,'c'],
  [161,11,0,0,1,.47,'f'],[167,12,.1,.4,1,1,'f'],[173,13,0,.2,.75,.8,'f'],[179,14,.3,.05,1,.5,'f'],[185,15,0,.42,.66,1,'f'],[191,16,0,0,1,.47,'f'],[197,17,.17,.4,1,1,'f'],[203,18,0,.17,.75,.77,'f'],[210,19,0,0,1,1,'c']];
const VG_T0=212,VG_TS=3,VG_TC=3,VG_TR=4,VG_TIMG=[20,21,22,0];
function vgLayers(f){const L=[];if(f<69||f>=356)return L;
  for(const e of VG_EV){if(f<e[0])break;if(e[2]===0&&e[3]===0&&e[4]===1&&e[5]===1)L.length=0;L.push(e)}
  if(f>=VG_T0){const per=VG_TC*VG_TR*VG_TS,n=Math.min(VG_TIMG.length-1,Math.floor((f-VG_T0)/per)),done=Math.floor((f-VG_T0-n*per)/VG_TS)+1,prev=n===0?19:VG_TIMG[n-1];
    L.length=0;L.push([0,prev,0,0,1,1,'c']);for(let t=0;t<Math.min(VG_TC*VG_TR,done);t++){const c=t%VG_TC,r=Math.floor(t/VG_TC);L.push([0,VG_TIMG[n],c/VG_TC,r/VG_TR,(c+1)/VG_TC,(r+1)/VG_TR,'c'])}}
  return L}
TPL.vgGrid={fps:30,pv:.5,exact:1,clean:1,sz:'916',
  build(){const b=Bld();for(let f=0;f<VG_N;f++){const ids=new Set([mi(0)]);vgLayers(f).forEach(e=>ids.add(mi(e[1])));b.push({ph:'vg',t:f,sx:null},[...ids])}return b.T},
  draw(g,W,H,fr){const f=fr.t,U=rfU(W,H),SY=H*VG_SEAM;
    if(f>=438){g.fillStyle=bgt('#000');g.fillRect(0,0,W,H);return}
    const full=(m)=>coverZ(g,m,0,0,W,H,1.02,0,0);
    if(f>=69&&f<356){full(mi(0));vgLayers(f).forEach(e=>{const x=W*e[2],y=H*e[3],w=W*(e[4]-e[2]),h=H*(e[5]-e[3]);g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
        if(e[6]==='f')coverZ(g,mi(e[1]),x,y,w,h,1.02,0,0);else full(mi(e[1]));g.restore()});
      if(f>=VG_T0){g.save();g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=U*.0016;g.beginPath();for(let c=1;c<VG_TC;c++){g.moveTo(W*c/VG_TC,0);g.lineTo(W*c/VG_TC,H)}for(let r=1;r<VG_TR;r++){g.moveTo(0,H*r/VG_TR);g.lineTo(W,H*r/VG_TR)}g.stroke();g.restore()}
      return}
    full(mi(0));
    const E=(a,b)=>kcE((f-a)/(b-a));let tt,tb,lp;
    if(f<69){lp=f<12?0:f<24?(f-12)/12:1;tt=f<28?0:f<=40?E(28,41):1;tb=f<51?0:f<=59?E(51,60):1}
    else{lp=f<393?1:f<406?1-(f-393)/13:0;tb=f<356?1:f<367?1-E(356,367):0;tt=f<369?1:f<382?1-E(369,382):0}
    const frost=()=>{let c=KCC.vgFrost;if(!c){c=KCC.vgFrost=document.createElement('canvas')}const w=Math.max(40,Math.round(W/6)),h=Math.max(70,Math.round(H/6)),k=w+'x'+h+'|'+mi(0)+'|'+(f>>1);
        if(c.k!==k){c.width=w;c.height=h;let t=KCC.vgTmp;if(!t)t=KCC.vgTmp=document.createElement('canvas');t.width=w;t.height=h;coverZ(t.getContext('2d'),mi(0),0,0,w,h,1.02,0,0);const cg=c.getContext('2d');cg.filter='blur('+Math.max(2,w/28)+'px)';cg.drawImage(t,0,0);cg.filter='none';c.k=k}
        g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(c,0,0,W,H);g.globalAlpha=ub()?.74:.62;g.fillStyle=rfS('vgHaze');g.fillRect(0,0,W,H);g.restore()};
    const VC=ub()?[rfA(bgl(Math.min(1,lum(ub())+.18)),.97),rfA(bgl(Math.min(1,lum(ub())+.34)),.97),rfA(bgl(Math.max(0,lum(ub())-.06)),.96)]:['rgba(226,232,242,.97)','rgba(250,251,253,.97)','rgba(205,212,224,.96)'],topR=[0,0,W,SY],botR=[0,SY,W,H-SY];
    if(tb<1)vgPeel(g,botR,[0,H],[W*1.15,SY-H*.3],tb,frost,U,VC);if(tt<1)vgPeel(g,topR,[0,SY],[W*.85,-H*.55],tt,frost,U,VC);
    if(tt<.02&&tb<.02){g.save();g.fillStyle='rgba(255,255,255,.4)';g.fillRect(0,SY-H*.005,W,H*.01);g.fillStyle='rgba(255,255,255,.7)';g.fillRect(0,SY-H*.005,W,U*.0025);g.restore()}
    vgLabel(g,W,H,U,SY,lp)}};
function vgPeel(g,R,c0,to,t,drawSheet,U,cols){const rect=[[R[0],R[1]],[R[0]+R[2],R[1]],[R[0]+R[2],R[1]+R[3]],[R[0],R[1]+R[3]]];
  if(t<=0.001){g.save();kdPath(g,rect);g.clip();drawSheet();g.restore();return}
  const P=[c0[0]+(to[0]-c0[0])*t,c0[1]+(to[1]-c0[1])*t],M=[(c0[0]+P[0])/2,(c0[1]+P[1])/2];let n=[P[0]-c0[0],P[1]-c0[1]];const l=Math.hypot(n[0],n[1])||1;n=[n[0]/l,n[1]/l];
  const kept=kdClip(rect,M,n,1),gone=kdClip(rect,M,n,-1);
  if(kept.length>2){g.save();kdPath(g,kept);g.clip();drawSheet();g.restore()}
  if(gone.length>2){const F=gone.map(p=>{const d=(p[0]-M[0])*n[0]+(p[1]-M[1])*n[1];return[p[0]-2*d*n[0],p[1]-2*d*n[1]]});
    g.save();g.shadowColor='rgba(40,30,20,.28)';g.shadowBlur=U*.05;g.shadowOffsetX=-n[0]*U*.01;g.shadowOffsetY=-n[1]*U*.01;const gr=g.createLinearGradient(M[0],M[1],M[0]+n[0]*l*.5,M[1]+n[1]*l*.5);
    gr.addColorStop(0,cols[0]);gr.addColorStop(.25,cols[1]);gr.addColorStop(1,cols[2]);g.fillStyle=gr;kdPath(g,F);g.fill();g.restore()}}
/* the taped logo label: peels from the left, curls into a scrap and falls; reversed to stick back */
function vgLabel(g,W,H,U,SY,p){if(p>=1)return;const cx=W*.44,cy=SY+H*.005,lw=W*.34,lh=H*.06;g.save();g.translate(cx,cy);g.rotate(-.1);
  if(p<.5){const s=1-p*1.8;g.translate(lw/2,0);g.scale(Math.max(.05,s),1);g.translate(-lw/2,0);g.shadowColor='rgba(20,30,60,.3)';g.shadowBlur=U*(.01+p*.04);g.shadowOffsetY=U*(.004+p*.02);
    g.fillStyle=rfS('vgLabel');g.fillRect(-lw/2,-lh/2,lw,lh);g.shadowColor='transparent';kcMark(g,-lw*.06,0,lw*.6,rfS('vgLabInk'),1,'',lh*.62);
    g.fillStyle='#f2c230';g.beginPath();g.arc(lw*.37,lh*.1,lh*.24,0,7);g.fill();g.strokeStyle=rfS('vgLabel');g.lineWidth=U*.002;g.beginPath();g.arc(lw*.37,lh*.1,lh*.16,0,7);g.stroke();
    if(p>.05){const gr=g.createLinearGradient(-lw/2,0,lw/2,0);gr.addColorStop(0,'rgba(255,255,255,.95)');gr.addColorStop(.45,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(-lw/2,-lh/2,lw,lh)}}
  else{const q=(p-.5)/.5,s=lh*1.1;g.translate(lw*.45+q*W*.1,q*H*.1);g.rotate(q*1.6);g.globalAlpha=1-Math.max(0,q-.6)/.4;g.shadowColor='rgba(20,30,60,.3)';g.shadowBlur=U*.02;g.shadowOffsetY=U*.015;
    const gr=g.createLinearGradient(-s/2,0,s/2,0);gr.addColorStop(0,'#ffffff');gr.addColorStop(1,'#d9dce4');g.fillStyle=gr;g.beginPath();g.moveTo(-s/2,-s/2);g.quadraticCurveTo(0,-s*.7,s/2,-s/2);g.lineTo(s/2,s/2);g.quadraticCurveTo(0,s*.3,-s/2,s/2);g.closePath();g.fill();
    g.fillStyle=rfS('vgLabel');g.fillRect(s*.1,-s*.45,s*.35,s*.5)}
  g.restore()}
BGP.vgGrid='vgHaze';BGK.vgGrid={vgHaze:['c']};MAT.vgGrid=1;BGD.vgGrid='#2346c8';SUG.vgGrid={lib:'vggrid',sfx:'tap'};NEED.vgGrid=23;
{const i=ORDER.indexOf('tiles');if(i>=0)ORDER.splice(i+1,0,'vgGrid');else ORDER.push('vgGrid')}
TN.vgGrid={en:['Vellum Grid','A photo under frosted vellum and a taped logo label: the label peels, the sheets curl away, the photos swap in halves, thirds and cards, a tile grid rebuilds them, and it all folds back on.'],
  ar:['شبكة الورق الشفاف','صورة تحت ورق شفاف وملصق شعار: الملصق ينتزع والورق ينطوي، ثم تتبدّل الصور بالأنصاف والأثلاث والبطاقات، وتبنيها شبكة مربعات، ثم يعود كل شيء مكانه.']};
TN.vggrid={en:['Vellum Grid',''],ar:['شبكة الورق الشفاف','']};LIB.push({k:'vggrid',n:'Vellum Grid'});
FS.push(['brand','colour','vgLabel','color','vgGrid'],['brand','colour','vgLabInk','color','vgGrid'],['brand','colour','vgHaze','color','vgGrid']);
Object.assign(L.en,{f_vgLabel:'Label',f_vgLabInk:'Logo on the label',f_vgHaze:'Vellum tint'});
Object.assign(L.ar,{f_vgLabel:'لون الملصق',f_vgLabInk:'لون الشعار على الملصق',f_vgHaze:'لون الورق الشفاف'});
