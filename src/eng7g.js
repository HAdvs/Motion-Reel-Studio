/* ======================================================================
   Ten editorial templates, each cut to its own soundtrack. BEAT holds the
   measured beat length of every track (seconds); cuts, drops and sound
   events sit on that grid, so picture and music land together.
   ====================================================================== */
const NWID=['gallery','film','polaroid','cover','blinds','iris','contact','window','diptych','cinema'];
const BEAT={gallery:.7139,film:.6775,polaroid:.6246,cover:.5128,blinds:.5085,iris:.5998,contact:.6518,window:.6316,diptych:.5444,cinema:.8335};
const SER='"Cormorant Garamond",Georgia,serif';
const c01=x=>Math.max(0,Math.min(1,x)),E3=x=>1-Math.pow(1-c01(x),3),EIO=x=>{x=c01(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
const BK=x=>{x=c01(x);const a=1.6;return 1+(a+1)*Math.pow(x-1,3)+a*Math.pow(x-1,2)};
const nwT=()=>String(S.nwT||'').trim()||WMt();
const nwL=k=>{const a=String(S.nwL||'').split('·').map(s=>s.trim()).filter(Boolean);return a.length?a[((k%a.length)+a.length)%a.length]:''};
const yr=()=>new Date().getFullYear();
const roman=n=>['I','II','III','IV','V','VI','VII','VIII'][n]||String(n+1);
function nwTpl(id,o){BGD[id]=o.bg;SUG[id]={lib:id,sfx:o.sfx};
  TPL[id]={fps:30,pv:o.pv,exact:1,cool:o.cool?1:0,nw:1,
    build(){const b=Bld(),P=BEAT[id]*30,N=Math.round(o.beats*P),ev={};(o.hits||[]).forEach(([bt,k])=>{ev[Math.round(bt*P)]=k});
      for(let f=0;f<N;f++){const bt=f/P;b.push({ph:'nw',t:f,bt,n:N,sx:ev[f]||null},o.ids(bt).map(mi))}return b.T},
    draw(g,W,H,f){o.draw(g,W,H,f.bt,f)}}}
function shadowBox(g,x,y,w,h,blur,dy,al){g.save();g.shadowColor=`rgba(0,0,0,${al})`;g.shadowBlur=blur;g.shadowOffsetY=dy;g.fillStyle='#000';g.fillRect(x,y,w,h);g.restore()}
const inkOn=bg=>lum(bg)>.5?'#141414':'#f3f0ea';

/* 1 — Gallery: framed prints on a lit wall, the camera walks frame to frame */
nwTpl('gallery',{beats:16,bg:'#e9e4dc',sfx:'tap',pv:.12,hits:[[0,'tap'],[4,'tap'],[8,'tap'],[12,'tap'],[14,'chime']],
  ids:bt=>{const j=Math.min(3,Math.floor((bt+1)/4));return[j-1,j,j+1].filter(x=>x>=0&&x<4)},
  draw(g,W,H,bt){const bg=bgOf(),ink=inkOn(bg),U=Math.min(W,H*.62);g.fillStyle=bg;g.fillRect(0,0,W,H);
    const D=W*.98,cam=[0,1,2,3].reduce((s,j)=>s+EIO((bt-(4*j-1))/1)*(j?1:0),0),fw=Math.min(W*.72,H*(W>H?.6:.46)/1.26),fh=fw*1.26,cy=H*.43;
    for(let j=0;j<4;j++){const x=W/2+(j-cam)*D;if(x<-fw||x>W+fw)continue;const x0=x-fw/2,y0=cy-fh/2,intro=j===0?E3(bt/.9):1;
      g.save();g.globalAlpha=intro;g.translate(0,(1-intro)*H*.02);
      const lg=g.createRadialGradient(x,y0-fh*.05,fw*.05,x,y0+fh*.2,fw*1.1);lg.addColorStop(0,'rgba(255,248,232,.55)');lg.addColorStop(1,'rgba(255,248,232,0)');g.fillStyle=lg;g.fillRect(x-fw*1.2,y0-fh*.3,fw*2.4,fh*1.2);
      g.fillStyle='#2b2620';g.fillRect(x-fw*.13,y0-fh*.16,fw*.26,fh*.022);
      shadowBox(g,x0,y0,fw,fh,fw*.09,fw*.045,.32);const fr=fw*.032;g.fillStyle='#16130f';g.fillRect(x0,y0,fw,fh);g.fillStyle='#fbfaf6';g.fillRect(x0+fr,y0+fr,fw-2*fr,fh-2*fr);
      const m=fw*.12,hold=c01((bt-4*j)/4);coverZ(g,mi(j),x0+m,y0+m,fw-2*m,fh-2*m,1.08-.05*hold,0,0);
      g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=Math.max(1,fw*.003);g.strokeRect(x0+m-fw*.006,y0+m-fw*.006,fw-2*m+fw*.012,fh-2*m+fw*.012);
      const end=j===3?c01((bt-12.6)/.9):0,ly=y0+fh+H*.045,lw=fw*.5,lh=fw*.15;g.fillStyle='#fbfaf6';shadowBox(g,x0,ly,lw,lh,fw*.02,fw*.006,.12);g.fillStyle='#fbfaf6';g.fillRect(x0,ly,lw,lh);
      g.globalAlpha=intro*(1-end);tx(g,nwL(j)||nwT(),x0+lw*.08,ly+lh*.36,fw*.04,'#1a1712','left','italic 500',SER);tx(g,'Nº 0'+(j+1)+' — '+yr(),x0+lw*.08,ly+lh*.72,fw*.022,'#77706a','left',500);
      g.globalAlpha=intro*end;wmFit(g,x0+lw/2,ly+lh/2,lw*.72,'#1a1712');g.restore()}
    const e=c01((bt-14)/1.2);if(e>0){g.save();g.globalAlpha=e;tx(g,nwT().toUpperCase(),W/2,H*.9,U*.03,ink,'center',500,undefined,U*.012);g.restore()}}});

/* 2 — 35 mm: a contact strip that advances one frame every two beats, then the lens pushes in */
nwTpl('film',{beats:16,bg:'#111111',sfx:'tick',pv:.3,cool:1,hits:[[0,'tick'],[2,'tick'],[4,'tick'],[6,'tick'],[8,'tick'],[10,'tick'],[12,'whoosh'],[14,'tick']],
  ids:bt=>{const s=Math.floor(bt/2);return[s-1,s,s+1,s+2]},
  draw(g,W,H,bt){const bg=bgOf();g.fillStyle=bg;g.fillRect(0,0,W,H);
    const k=Math.min(6,Math.floor(bt/2)),s=bt<12?k-1+E3((bt-2*k)/.42):5,
      sw=Math.min(W*.8,H*.5),iw=sw*.74,ih=iw/1.5,cell=ih+sw*.07,zoom=EIO((bt-12)/1.1),zs=1+zoom*(Math.max(W/iw,H/ih)*1.02-1),cx=W/2,cy=H*.48;
    g.save();g.translate(cx,cy);g.scale(zs,zs);g.translate(-cx,-cy);
    const top=cy-ih/2-(s+1)*cell;g.fillStyle='#1d1813';g.fillRect(cx-sw/2,0,sw,H*3);
    const hole=sw*.045,hw=sw*.05;for(let y=(top%(cell/4))-cell;y<H+cell;y+=cell/4){[cx-sw/2+sw*.035,cx+sw/2-sw*.035-hw].forEach(x=>{g.fillStyle=bg;g.beginPath();g.roundRect?g.roundRect(x,y,hw,hole,hole*.25):g.rect(x,y,hw,hole);g.fill()})}
    for(let i=-1;i<9;i++){const y=top+(i+1)*cell;if(y>H+cell||y+ih<-cell)continue;const act=1-Math.min(1,Math.abs(i-s));
      coverZ(g,mi(i),cx-iw/2,y,iw,ih,1.02,0,0);g.fillStyle=`rgba(17,14,10,${.5*(1-act)*(1-zoom)})`;g.fillRect(cx-iw/2,y,iw,ih);
      g.save();g.translate(cx+sw/2-sw*.115,y+ih/2);g.rotate(Math.PI/2);tx(g,(24+i)+'  ▸  '+(24+i)+'A',0,0,sw*.03,'#e5893a','center',600);g.restore();
      g.save();g.translate(cx-sw/2+sw*.115,y+ih/2);g.rotate(-Math.PI/2);tx(g,'ATELIER 400',0,0,sw*.026,'#e5893a','center',600,undefined,sw*.006);g.restore()}
    g.restore();
    const mvp=bt<12?Math.sin(Math.PI*c01((bt%2)/.42)):0,lk=mvp*.5+(bt>=12?Math.sin(Math.PI*c01((bt-12)/1.2))*.35:0);
    if(lk>0){g.save();g.globalCompositeOperation='screen';const lg=g.createRadialGradient(W*.92,H*.2,0,W*.92,H*.2,Math.max(W,H)*.7);lg.addColorStop(0,`rgba(255,120,40,${lk})`);lg.addColorStop(1,'rgba(255,120,40,0)');g.fillStyle=lg;g.fillRect(0,0,W,H);g.restore()}
    const e=c01((bt-13.6)/1);if(e>0){g.save();g.globalAlpha=e;const gr=g.createLinearGradient(0,H*.62,0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=gr;g.fillRect(0,H*.62,W,H*.38);
      wmFit(g,W/2,H*.86,Math.min(W,H)*.46,'#f4efe6');tx(g,(nwL(0)||'').toUpperCase(),W/2,H*.93,Math.min(W,H)*.022,'#e5893a','center',600,undefined,W*.006);g.restore()}}});

/* 3 — Instant: prints drop on the table every two beats and develop */
const POL=(()=>{const r=rng(77);return[...Array(7)].map((_,i)=>({x:(r()-.5)*.34,y:(r()-.5)*.26,rot:(r()-.5)*.32,r0:(r()-.5)*.9}))})();
nwTpl('polaroid',{beats:16,bg:'#d9d3c9',sfx:'shutter',pv:.55,hits:[0,1,2,3,4,5,6].map(i=>[2*i+.45,'shutter']).concat([[14,'paper']]),
  ids:bt=>[...Array(Math.min(7,Math.floor(bt/2)+1)).keys()],
  draw(g,W,H,bt){const bg=bgOf(),U=Math.min(W,H*.66);g.fillStyle=bg;g.fillRect(0,0,W,H);
    const vg=g.createRadialGradient(W/2,H*.45,U*.2,W/2,H*.5,Math.hypot(W,H)*.6);vg.addColorStop(0,'rgba(255,255,255,.12)');vg.addColorStop(1,'rgba(0,0,0,.18)');g.fillStyle=vg;g.fillRect(0,0,W,H);
    const pw=U*.62,ph=pw*1.2,m=pw*.06;
    for(let i=0;i<7;i++){const t=bt-2*i;if(t<0)break;const P0=POL[i],d=BK(t/.5),x=W/2+P0.x*W,y=H*.46+P0.y*H,yy=-ph+(y+ph)*d,rot=P0.rot+P0.r0*(1-d),
        dev=c01((t-.45)/2.6),land=c01((t-.35)/.2);
      g.save();g.translate(x,yy);g.rotate(rot);g.shadowColor=`rgba(0,0,0,${.18+.12*land})`;g.shadowBlur=pw*(.03+.05*(1-land));g.shadowOffsetY=pw*(.015+.05*(1-land));
      g.fillStyle='#f7f5ef';g.fillRect(-pw/2,-ph/2,pw,ph);g.shadowColor='transparent';
      const ix=-pw/2+m,iy=-ph/2+m,iw=pw-2*m;g.fillStyle='#22262a';g.fillRect(ix,iy,iw,iw);g.save();g.globalAlpha=E3(dev*1.2);coverZ(g,mi(i),ix,iy,iw,iw,1.04,0,0);g.restore();
      g.fillStyle=`rgba(236,233,224,${(1-dev)*.92})`;g.fillRect(ix,iy,iw,iw);g.fillStyle=`rgba(64,88,96,${Math.sin(Math.PI*dev)*.22})`;g.fillRect(ix,iy,iw,iw);
      g.fillStyle='rgba(0,0,0,.05)';g.fillRect(ix,iy+iw,iw,pw*.004);
      if(i===6){const c=c01((bt-13.8)/1.2);if(c>0){g.save();g.beginPath();g.rect(ix,iy+iw,iw*c,ph-iw-m);g.clip();tx(g,nwT(),0,iy+iw+(ph-iw-m)/2,pw*.085,'#2a2622','center','italic 500',SER);g.restore()}}
      else if(i<6){tx(g,'0'+(i+1),ix+iw-pw*.02,iy+iw+(ph-iw-m)*.55,pw*.035,'rgba(40,36,32,.55)','right','italic 500',SER)}
      g.restore()}}});

/* 4 — Cover story: a magazine cover recut every two beats, cover lines typed on */
nwTpl('cover',{beats:24,bg:'#ece6dd',sfx:'tick',pv:.35,hits:[[0,'slap']].concat([...Array(11)].map((_,i)=>[2*(i+1),'tick'])),
  ids:bt=>[Math.floor(bt/2)],
  draw(g,W,H,bt){const k=Math.floor(bt/2),t=bt-2*k,U=Math.min(W,H*.62);coverZ(g,mi(k),0,0,W,H,1.1-.05*E3(t/1.2)-.03*(t/2),0,0);
    const sh=g.createLinearGradient(0,0,0,H*.3);sh.addColorStop(0,'rgba(0,0,0,.42)');sh.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sh;g.fillRect(0,0,W,H*.3);
    const sb=g.createLinearGradient(0,H*.55,0,H);sb.addColorStop(0,'rgba(0,0,0,0)');sb.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=sb;g.fillRect(0,H*.55,W,H*.45);
    const inv=Math.floor(bt/8)%2===1,mc=inv?bgOf():'#ffffff';
    if(logoImg)wmFit(g,W/2,H*.11,W*.8,mc);else{const s=WMt().toUpperCase();g.save();g.font=`700 100px ${SER}`;const mw=g.measureText(s).width,px=Math.min(H*.16,100*W*.9/Math.max(1,mw));tx(g,s,W/2,H*.115,px,mc,'center',700,SER,-px*.02);g.restore()}
    tx(g,'Nº '+String(k+1).padStart(2,'0'),W*.05,H*.035,U*.024,'#fff','left',600);tx(g,(nwL(2)||'').toUpperCase()+'  ·  '+yr(),W*.95,H*.035,U*.022,'#fff','right',500,undefined,U*.004);
    const lines=[nwL(0),nwL(1),nwT()];lines.forEach((s,i)=>{const st=4+i*4;if(bt<st||!s)return;const n=Math.ceil(c01((bt-st)/.9)*s.length),y=H*(.6+i*.075);
      g.fillStyle='#fff';g.fillRect(W*.05,y-U*.03,U*.006,U*.06);tx(g,s.slice(0,n),W*.075,y,U*(i===2?.062:.042),'#fff','left',i===2?'italic 600':'600',i===2?SER:undefined)});
    const bx=W*.8,by=H*.89,bw=W*.15,bh=H*.05;g.fillStyle='#fff';g.fillRect(bx,by,bw,bh);const r=rng(9);let x=bx+bw*.06;g.fillStyle='#111';while(x<bx+bw*.94){const w=bw*(.008+r()*.02);g.fillRect(x,by+bh*.1,w,bh*.62);x+=w+bw*(.008+r()*.018)}
    tx(g,'9 771234 567003',bx+bw/2,by+bh*.86,bh*.14,'#111','center',500);
    if(t<.12){g.fillStyle=`rgba(255,255,255,${(1-t/.12)*.35})`;g.fillRect(0,0,W,H)}}});

/* 5 — Blinds: horizontal slats turn over to reveal the next photo */
nwTpl('blinds',{beats:24,bg:'#111111',sfx:'whoosh',pv:.2,cool:1,hits:[1,2,3,4,5].map(k=>[4*k,'whoosh']).concat([[22,'whoosh']]),
  ids:bt=>{const k=Math.min(5,Math.floor(bt/4));return[k,k+1]},
  draw(g,W,H,bt){const bg=bgOf(),k=Math.min(5,Math.floor(bt/4)),U=Math.min(W,H*.62),n=14,sh=H/n;
    const push=i=>1.12-.07*c01((bt-4*i)/4.5);coverZ(g,mi(k),0,0,W,H,push(k),.01*Math.sin(bt*.3),0);
    const tr=bt>=4*k+3&&k<5?bt-(4*k+3):-1,cl2=bt>=21?bt-21:-1;
    if(tr>=0||cl2>=0){const p=tr>=0?tr:cl2,nx=tr>=0?k+1:-1;for(let j=0;j<n;j++){const q=EIO((p-j/n*.45)/.55);if(q<=0)continue;const y=j*sh,h=sh*q,yy=y+(sh-h)/2;
        g.save();g.beginPath();g.rect(0,yy,W,h);g.clip();if(nx>=0)coverZ(g,mi(nx),0,0,W,H,push(nx),0,0);else{g.fillStyle=bg;g.fillRect(0,0,W,H)}g.restore();
        if(q<1){g.fillStyle=`rgba(0,0,0,${.35*(1-q)})`;g.fillRect(0,yy,W,Math.max(1,h*.08));g.fillStyle=`rgba(255,255,255,${.12*(1-q)})`;g.fillRect(0,yy+h-Math.max(1,h*.06),W,Math.max(1,h*.06))}}}
    const ta=1-c01((bt-21)/1);if(ta>0){g.save();g.globalAlpha=ta;const gr=g.createLinearGradient(0,H*.7,0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=gr;g.fillRect(0,H*.7,W,H*.3);
      const kk=Math.min(5,Math.floor((bt+.5)/4));tx(g,String(kk+1).padStart(2,'0')+' — 06',W*.06,H*.9,U*.03,'#fff','left',600);tx(g,(nwL(kk)||'').toUpperCase(),W*.06,H*.935,U*.022,'rgba(255,255,255,.8)','left',500,undefined,U*.006);
      wmFit(g,W*.82,H*.06,U*.24,'#fff');g.restore()}
    const e=c01((bt-22.2)/1);if(e>0){g.save();g.globalAlpha=e;wmFit(g,W/2,H*.47,U*.55,inkOn(bg));tx(g,(nwT()).toUpperCase(),W/2,H*.55,U*.024,inkOn(bg),'center',500,undefined,U*.01);g.restore()}}});

/* 6 — Iris: a round window breathes on the beat, opens to full frame, then closes on the mark */
nwTpl('iris',{beats:16,bg:'#0e0e0e',sfx:'tick',pv:.3,cool:1,hits:[[0,'whoosh'],[2,'tick'],[4,'tick'],[6,'tick'],[8,'whoosh'],[10,'whoosh'],[12,'tick'],[14,'whoosh']],
  ids:bt=>[Math.floor(bt/2)],
  draw(g,W,H,bt){const bg=bgOf(),ink=inkOn(bg),U=Math.min(W,H*.62),cx=W/2,cy=H*.46,r0=U*.36,k=Math.floor(bt/2),t=bt-2*k;g.fillStyle=bg;g.fillRect(0,0,W,H);
    const full=Math.hypot(W,H)/2+4,op=E3(bt/1),ex=EIO((bt-8)/1)-EIO((bt-10.2)/1),sh=EIO((bt-14)/1),pulse=bt>1.2?Math.exp(-t*5)*.05:0;
    let r=r0*op*(1-pulse)*(1-sh);r=r+(full-r)*ex;
    if(r>1){g.save();g.beginPath();g.arc(cx,cy,r,0,7);g.clip();coverZ(g,mi(k),0,0,W,H,1.16-.06*c01(t/2)+(1-op)*.1,0,0);g.restore()}
    const ra=(1-ex)*(1-sh)*op;if(ra>0){g.save();g.globalAlpha=ra;g.strokeStyle=ink;g.globalAlpha=ra*.35;g.lineWidth=Math.max(1,U*.002);g.beginPath();g.arc(cx,cy,r0*1.07,0,7);g.stroke();g.globalAlpha=ra;
      const txt=(nwT()+'  ·  '+nwL(0)+'  ·  '+nwL(1)+'  ·  ').toUpperCase(),R=r0*1.17,fs=U*.026,rot=bt*.09;g.font=`600 ${fs}px "Inter",${UI}`;g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';
      const cw=[...txt].map(c=>g.measureText(c).width+fs*.28),tot=cw.reduce((a,b)=>a+b,0),sc=Math.PI*2*R/tot;let a=rot-Math.PI/2;
      [...txt].forEach((c,i)=>{const aw=cw[i]*sc/R;a+=aw/2;g.save();g.translate(cx+Math.cos(a)*R,cy+Math.sin(a)*R);g.rotate(a+Math.PI/2);g.fillText(c,0,0);g.restore();a+=aw/2});
      tx(g,String(k+1).padStart(2,'0'),cx,cy+r0*1.42,U*.03,ink,'center',600);g.restore()}
    const e=c01((bt-14.5)/1);if(e>0){g.save();g.globalAlpha=e;wmFit(g,cx,cy,U*.5,ink);tx(g,(nwL(2)||String(yr())).toUpperCase(),cx,cy+U*.12,U*.024,ink,'center',500,undefined,U*.01);g.restore()}}});

/* 7 — Contact sheet: a grease pencil picks a frame, the loupe dives in */
const CSEL=[4,9,1];
nwTpl('contact',{beats:16,bg:'#efebe4',sfx:'shutter',pv:.08,hits:[[.5,'paper'],[1.5,'shutter'],[4.5,'paper'],[5.5,'paper'],[6.5,'shutter'],[9.5,'paper'],[10.5,'paper'],[11.5,'shutter'],[14.2,'tick']],
  ids:bt=>[...Array(12).keys()],
  draw(g,W,H,bt){const bg=bgOf(),ink=inkOn(bg),U=Math.min(W,H*.62);
    const gp=W*.012,cw=Math.min((W*.88-2*gp)/3,H*.8/3.52),mx=(W-3*cw-2*gp)/2,ch=cw*.68,rh=ch+cw*.2,gh=rh*4,y0=(H-gh)/2+H*.02,cell=i=>{const r=Math.floor(i/3),c=i%3;return[mx+c*(cw+gp),y0+r*rh+cw*.1,cw,ch]};
    const cyc=[0,1,2].map(c=>{const b=.5+5*c;return{c,b,zi:EIO((bt-b-1)/1),zo:c<2?EIO((bt-b-3.5)/.9):0,mk:c01((bt-b)/.9)}}),act=cyc.reduce((m,o)=>o.zi-o.zo>m.v?{v:o.zi-o.zo,o}:m,{v:0,o:cyc[0]});
    const z=act.v,R=cell(CSEL[act.o.c]),sc=1+z*(Math.max(W/R[2],H/R[3])-1),fx=R[0]+R[2]/2,fy=R[1]+R[3]/2;
    g.fillStyle=bg;g.fillRect(0,0,W,H);g.save();g.translate(W/2,H/2);g.scale(sc,sc);g.translate(-(W/2+(fx-W/2)*z),-(H/2+(fy-H/2)*z));
    tx(g,'CONTACT SHEET — '+nwT().toUpperCase(),mx,y0-H*.03,U*.022,ink,'left',600,undefined,U*.006);tx(g,String(yr()),W-mx,y0-H*.03,U*.022,ink,'right',600);
    for(let r=0;r<4;r++){g.fillStyle='#161411';g.fillRect(mx-gp,y0+r*rh,W-2*mx+2*gp,rh*.98);for(let c=0;c<3;c++){const i=r*3+c,[x,y,w,h]=cell(i);coverZ(g,mi(i),x,y,w,h,1,0,0);mono(g,x,y,w,h);
      tx(g,String(i+12)+'A',x+w*.04,y+h+cw*.05,cw*.05,'#d9822b','left',600)}}
    g.strokeStyle='#d0312d';g.lineCap='round';g.lineWidth=U*.007/sc;g.globalAlpha=1-c01((z-.2)/.4);
    [[7,.25],[2,3.8],[11,8.8]].forEach(([i,b])=>{const p=c01((bt-b)/.35);if(p<=0)return;const[x,y,w,h]=cell(i);g.beginPath();g.moveTo(x+w*.25,y+h*.2);g.lineTo(x+w*.25+w*.5*Math.min(1,p*2),y+h*.2+h*.6*Math.min(1,p*2));if(p>.5){g.moveTo(x+w*.75,y+h*.2);g.lineTo(x+w*.75-w*.5*(p-.5)*2,y+h*.2+h*.6*(p-.5)*2)}g.stroke()});
    cyc.forEach(o=>{if(o.mk<=0)return;const[x,y,w,h]=cell(CSEL[o.c]);g.beginPath();const n=60,m=Math.ceil(n*o.mk*1.08);for(let s=0;s<=m;s++){const a=-Math.PI*.6+s/n*Math.PI*2.1,rr=1+.04*Math.sin(s*.5+o.c);const px=x+w/2+Math.cos(a)*w*.6*rr,py=y+h/2+Math.sin(a)*h*.66*rr;s?g.lineTo(px,py):g.moveTo(px,py)}g.stroke()});
    g.restore();
    const e=c01((bt-14)/1);if(e>0&&z>.9){g.save();g.globalAlpha=e;const gr=g.createLinearGradient(0,H*.7,0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=gr;g.fillRect(0,H*.7,W,H*.3);
      wmFit(g,W*.3,H*.9,U*.36,'#fff');tx(g,'FRAME '+(CSEL[2]+12)+'A',W*.94,H*.9,U*.026,'#d9822b','right',600);g.restore()}}});

/* 8 — Type window: photos live inside the letters, the camera flies through a stroke */
let winC={k:'',m:null,pt:null};
nwTpl('window',{beats:16,bg:'#ebe8e1',sfx:'tap',pv:.25,hits:[[0,'thump']].concat([1,2,3,4,5,6,7].map(b=>[b,'tap'])).concat([[8,'whoosh'],[10,'tap'],[11,'tap'],[12,'tap'],[13,'whoosh'],[14,'thump']]),
  ids:bt=>[Math.floor(bt)],
  draw(g,W,H,bt){const bg=bgOf(),ink=inkOn(bg),U=Math.min(W,H*.62),word=nwT().toUpperCase();g.fillStyle=bg;g.fillRect(0,0,W,H);
    const key=[word,W,H,fontsV].join('|');if(winC.k!==key){const[c,cg]=tmp(8,W,H);cg.clearRect(0,0,W,H);const words=word.split(/\s+/).filter(Boolean),lines=words.length>1&&W<H?words:[word];
      cg.font=`800 100px "Inter",${UI}`;try{cg.letterSpacing='-4px'}catch(e){}const mw=Math.max(...lines.map(l=>cg.measureText(l).width)),px=Math.min(H*.8/lines.length/.92,100*W*.9/Math.max(1,mw));
      cg.font=`800 ${px}px "Inter",${UI}`;try{cg.letterSpacing=(-px*.04)+'px'}catch(e){}cg.fillStyle='#000';cg.textAlign='center';cg.textBaseline='middle';lines.forEach((l,i)=>cg.fillText(l,W/2,H*.46+(i-(lines.length-1)/2)*px*.9));
      const m=document.createElement('canvas');m.width=W;m.height=H;m.getContext('2d').drawImage(c,0,0);const d=m.getContext('2d').getImageData(0,0,W,H).data;let pt=[W/2,H*.46],best=1e9;
      for(let y=0;y<H;y+=4)for(let x=0;x<W;x+=4){if(d[(y*W+x)*4+3]<250)continue;let ok=1;for(const[dx,dy]of[[6,0],[-6,0],[0,6],[0,-6]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H||d[(yy*W+xx)*4+3]<250){ok=0;break}}if(!ok)continue;const dd=Math.hypot(x-W/2,y-H*.46);if(dd<best){best=dd;pt=[x,y]}}
      winC={k:key,m,pt}}
    const zin=EIO((bt-8)/1.4),zout=EIO((bt-13)/1),z=zin*(1-zout),Z=Math.exp(z*Math.log(60)),[px,py]=winC.pt,intro=E3(bt/.8),solid=c01((bt-14)/.6);
    const[c,cg]=tmp(9,W,H);cg.globalCompositeOperation='source-over';cg.clearRect(0,0,W,H);coverZ(cg,mi(Math.floor(bt)),0,0,W,H,1.08-.05*(bt%1),0,0);
    if(z<.995){cg.globalCompositeOperation='destination-in';cg.save();cg.translate(px,py);cg.scale(Z,Z);cg.translate(-px,-py);cg.translate(W/2,H*.46);cg.scale(.94+.06*intro,.94+.06*intro);cg.translate(-W/2,-H*.46);cg.drawImage(winC.m,0,0);cg.restore();cg.globalCompositeOperation='source-over'}
    g.save();g.globalAlpha=intro;g.drawImage(c,0,0);g.restore();
    if(solid>0){g.save();g.globalAlpha=solid;g.fillStyle=bg;g.fillRect(0,0,W,H);const[c2,c2g]=tmp(10,W,H);c2g.globalCompositeOperation='source-over';c2g.clearRect(0,0,W,H);c2g.fillStyle=ink;c2g.fillRect(0,0,W,H);c2g.globalCompositeOperation='destination-in';c2g.drawImage(winC.m,0,0);c2g.globalCompositeOperation='source-over';g.drawImage(c2,0,0);g.restore()}
    const lab2=z<.05?1-solid*0:0;if(lab2>0){tx(g,(nwL(0)||'').toUpperCase(),W*.06,H*.06,U*.024,ink,'left',600,undefined,U*.006);tx(g,String(Math.floor(bt)%10+1).padStart(2,'0')+' / 10',W*.94,H*.06,U*.024,ink,'right',600)}
    const e=c01((bt-14.4)/1);if(e>0){g.save();g.globalAlpha=e;wmFit(g,W/2,H*.9,U*.3,ink);g.restore()}}});

/* 9 — Diptych: two panels glide in opposite directions, then join into one frame */
nwTpl('diptych',{beats:24,bg:'#f2eee7',sfx:'whoosh',pv:.3,hits:[2,4,6,8,10,12,14].map(b=>[b,'whoosh']).concat([[16,'whoosh'],[21,'chime']]),
  ids:bt=>{const k=Math.floor(bt/2);return[2*k-2,2*k-1,2*k,2*k+1,16]},
  draw(g,W,H,bt){const bg=bgOf(),ink=inkOn(bg),U=Math.min(W,H*.62);g.fillStyle=bg;g.fillRect(0,0,W,H);
    const mg=EIO((bt-16)/1.2),out=c01((bt-21)/1.2),m=W*.07*(1-mg),gap=W*.024*(1-mg),pw=(W-2*m-gap)/2,ph0=Math.min(H*.64,pw*2.3),ph=ph0+(H-ph0)*mg,y0=(H-ph0)/2-H*.02,y=y0*(1-mg);
    const intro=E3(bt/1);
    const panel=(side,x)=>{const k=Math.floor(bt/2),t=bt-2*k,p=k>=1&&k<8?EIO(t/.6):1,cur=side?2*k+1:2*k,prev=side?2*k-1:2*k-2,dir=side?1:-1;
      g.save();g.beginPath();g.rect(x,y,pw,ph);g.clip();
      if(p<1&&k>=1){coverZ(g,mi(prev),x,y+dir*ph*p,pw,ph,1.06,0,0);coverZ(g,mi(cur),x,y-dir*ph*(1-p),pw,ph,1.06,0,0)}else coverZ(g,mi(cur),x,y,pw,ph,1.06-.03*c01(t/2),0,0);g.restore()};
    if(bt<16){g.save();g.globalAlpha=intro;g.translate(0,(1-intro)*H*.03);panel(0,m);panel(1,m+pw+gap);g.restore()}
    else{g.save();g.globalAlpha=1-out;const X=m,Wd=W-2*m;g.beginPath();g.rect(X,y,Wd,ph);g.clip();coverZ(g,mi(16),X,y,Wd,ph,1.12-.07*c01((bt-16)/5),0,0);g.fillStyle=bg;g.fillRect(W/2-gap/2,y,gap,ph);g.restore()}
    const ta=(1-mg)*intro;if(ta>0){g.save();g.globalAlpha=ta;tx(g,(nwL(0)||'COLLECTION').toUpperCase(),W*.07,y0-H*.03,U*.022,ink,'left',600,undefined,U*.008);
      tx(g,'Nº '+String(Math.floor(bt/2)+1).padStart(2,'0'),W*.93,y0-H*.03,U*.022,ink,'right',600);g.fillStyle=ink;g.globalAlpha=ta*.5;g.fillRect(W*.07,y0+ph0+H*.03,W*.86,Math.max(1,U*.0015));g.globalAlpha=ta;
      tx(g,nwT(),W/2,y0+ph0+H*.075,U*.07,ink,'center','italic 500',SER);g.restore()}
    if(out>0){g.save();g.globalAlpha=out;g.fillStyle=bg;g.fillRect(0,0,W,H);wmFit(g,W/2,H*.46,U*.52,ink);g.globalAlpha=out*.5;g.fillStyle=ink;g.fillRect(W*.3,H*.52,W*.4,Math.max(1,U*.0015));g.globalAlpha=out;
      tx(g,nwT(),W/2,H*.56,U*.05,ink,'center','italic 500',SER);g.restore()}}});

/* 10 — Cinema: a title card, letterboxed shots that dissolve on the beat, subtitles, end title */
nwTpl('cinema',{beats:12,bg:'#000000',sfx:'tap',pv:.45,cool:1,hits:[[0,'thump'],[2,'tap'],[4,'tap'],[6,'tap'],[8,'tap'],[10,'chime']],
  ids:bt=>{const k=Math.max(0,Math.floor((bt-2)/2));return[k,k+1]},
  draw(g,W,H,bt){const bg=bgOf(),U=Math.min(W,H*.62);g.fillStyle=bg;g.fillRect(0,0,W,H);
    const bh=Math.min(H*.86,Math.max(W/2.39,Math.min(W*1.05,H*.62))),by=(H-bh)/2,ti=c01(bt/.8)*(1-c01((bt-1.5)/.5)),en=c01((bt-10)/.8);
    if(bt>=1.6&&bt<10.6){const shot=t=>Math.max(0,Math.min(3,Math.floor((t-2)/2))),k=shot(bt),t=bt-2-2*k,dis=k<3?c01((t-1.75)/.35):0,ap=c01((bt-1.6)/.5)*(1-c01((bt-10)/.6));
      const draw1=(i,a,tt)=>{if(a<=0)return;g.save();g.globalAlpha=a*ap;g.beginPath();g.rect(0,by,W,bh);g.clip();coverZ(g,mi(i),0,by,W,bh,1.04+.06*c01(tt/2.4),(i%2?1:-1)*.025*c01(tt/2.4),0);g.restore()};
      draw1(k,1,t);draw1(k+1,dis,t-2);
      const sa=c01((t-.35)/.3)*(1-c01((t-1.6)/.3))*ap;if(sa>0){g.save();g.globalAlpha=sa;g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=U*.02;tx(g,nwL(k)||nwT(),W/2,by+bh*.9,U*.034,'#fff','center',500);g.restore()}
      const ca=c01((t-.1)/.3)*(1-c01((t-1.2)/.3))*ap;if(ca>0){g.save();g.globalAlpha=ca*.85;tx(g,'CHAPTER '+roman(k),W*.05,by+bh*.07,U*.02,'#fff','left',600,undefined,U*.008);g.restore()}}
    g.fillStyle='#000';g.fillRect(0,0,W,by);g.fillRect(0,by+bh,W,H-by-bh);
    if(ti>0){g.save();g.globalAlpha=ti;tx(g,nwT().toUpperCase(),W/2,H*.48,U*.04,'#f2efe9','center',300,undefined,U*.03);tx(g,'A FILM BY '+WMt().toUpperCase(),W/2,H*.53,U*.018,'rgba(242,239,233,.6)','center',500,undefined,U*.01);g.restore()}
    if(en>0){g.save();g.globalAlpha=en;wmFit(g,W/2,H*.47,U*.46,'#f2efe9');tx(g,String(yr()),W/2,H*.54,U*.02,'rgba(242,239,233,.6)','center',500,undefined,U*.01);g.restore()}}});

ORDER.push(...NWID);
