/* ======================================================================
   Template builder — user-made templates built from scenes.
   Each scene is a block of frames with a layout, a photo rhythm (beat),
   an entry transition and a sound cue on its own frames.
   ====================================================================== */
const SCT=['full','split','grid','cards','stack','text','solid'];
const TRS=['cut','fade','slideL','slideU','zoom'];
const SCD={type:'full',dur:36,beat:6,tr:'cut',zoom:'in',mono:false,bg:'#111111',sfx:'tap',sfxBeat:true,cols:3,rows:3,style:'flat',count:5,anim:'rise',cap:''};
if(!Array.isArray(S.custom))S.custom=[];
const CUST=()=>S.custom.map(c=>'c_'+c.id);
const custDef=id=>S.custom.find(c=>'c_'+c.id===id);
const sc=s=>Object.assign({},SCD,s);
function scPhotos(s){s=sc(s);const D=s.dur,nb=Math.ceil(D/Math.max(1,s.beat));
  return s.type==='full'||s.type==='stack'?nb:s.type==='split'?nb+1:s.type==='grid'?s.cols*s.rows:s.type==='cards'?s.count:0}
function regCustom(c){const id='c_'+c.id;BGD[id]=c.bg||'#111111';MAT[id]=f=>{const s=c.scenes[f.si],t=s&&sc(s).type;return t==='full'||t==='split'};SUG[id]={lib:c.music||'',sfx:'tap'};
  TN[id]={en:[c.name||'Untitled',`${c.scenes.length} scenes · made in the builder`],ar:[c.name||'بدون اسم',`${c.scenes.length} مشاهد · مصمَّم في المصمّم`]};
  TPL[id]={fps:+c.fps||25,pv:.35,exact:1,custom:1,
    build(){const b=Bld();let k=0;
      c.scenes.forEach((s0,si)=>{const s=sc(s0),D=Math.max(1,s.dur|0),bt=Math.max(1,s.beat|0),k0=k;k+=scPhotos(s);
        for(let t=0;t<D;t++){let sx=null;if(t===0&&s.sfx!=='none')sx=s.sfx;else if(s.sfxBeat&&s.sfx!=='none'&&t%bt===0&&['full','split','grid','cards','stack'].includes(s.type))sx=s.sfx;
          b.push({ph:'cs',si,t,k0,sx},scIds(s,t,k0))}});
      return b.T},
    draw(g,W,H,f){const s=sc(c.scenes[f.si]||{}),tl=Math.min(8,Math.max(2,Math.round(s.dur/4)));
      if(f.si>0&&s.tr!=='cut'&&f.t<tl){const p=eOut((f.t+1)/(tl+1)),pv=sc(c.scenes[f.si-1]),pk0=f.k0-scPhotos(pv);
        drawScene(g,W,H,pv,Math.max(0,pv.dur-1),pk0,c);const [tc,tg]=tmp(5,W,H);drawScene(tg,W,H,s,f.t,f.k0,c);
        g.save();if(s.tr==='fade')g.globalAlpha=p;else if(s.tr==='slideL')g.translate(W*(1-p),0);else if(s.tr==='slideU')g.translate(0,H*(1-p));else if(s.tr==='zoom'){g.globalAlpha=p;const z=1.15-.15*p;g.translate(W/2,H/2);g.scale(z,z);g.translate(-W/2,-H/2)}
        g.drawImage(tc,0,0,W,H);g.restore();return}
      drawScene(g,W,H,s,f.t,f.k0,c)}};
  return id}
function scIds(s,t,k0){const bt=Math.max(1,s.beat|0),bn=Math.floor(t/bt);
  if(s.type==='full'||s.type==='stack')return[mi(k0+bn)];
  if(s.type==='split')return[mi(k0+2*Math.ceil(bn/2)),mi(k0+1+2*Math.floor(bn/2))];
  if(s.type==='grid')return[...Array(Math.min(s.cols*s.rows,bn+1)).keys()].map(j=>mi(k0+j));
  if(s.type==='cards')return[...Array(Math.min(s.count,bn+1)).keys()].map(j=>mi(k0+j));return[]}
function scBg(g,W,H,s,c){const col=ub()||s.bg||c.bg||'#111111';if(ub()&&s.style==='pinned'&&s.type==='grid'){bgFill(g,W,H,true);return}if(s.style==='pinned'&&s.type==='grid'){concrete(g,W,H);return}g.fillStyle=col;g.fillRect(0,0,W,H)}
function drawScene(g,W,H,s,t,k0,c){
  const bt=Math.max(1,s.beat|0),bn=Math.floor(t/bt),p=s.dur>1?t/(s.dur-1):1;
  if(s.type==='full'){const z=s.zoom==='in'?1+.08*p:s.zoom==='out'?1.08-.08*p:1;g.fillStyle='#000';g.fillRect(0,0,W,H);coverZ(g,mi(k0+bn),0,0,W,H,z,0,0);if(s.mono)mono(g,0,0,W,H)}
  else if(s.type==='split'){const a=mi(k0+2*Math.ceil(bn/2)),b=mi(k0+1+2*Math.floor(bn/2));
    g.save();g.beginPath();g.rect(0,0,W,H/2);g.clip();coverZ(g,a,0,0,W,H,1.04,0,0);g.restore();g.save();g.beginPath();g.rect(0,H/2,W,H/2);g.clip();coverZ(g,b,0,0,W,H,1.04,0,0);g.restore();if(s.mono)mono(g,0,0,W,H)}
  else if(s.type==='grid'){scBg(g,W,H,s,c);const C=s.cols|0||3,R=s.rows|0||3,n=Math.min(C*R,bn+1),pin=s.style==='pinned';
    const cw=Math.min(W*.82/C,H*.7/R*.78),ch=pin?cw/.775:cw*(s.style==='square'?1:1.25),gx=cw*.1,gy=ch*.06,x0=W/2-(C*cw+(C-1)*gx)/2,y0=H*.5-(R*ch+(R-1)*gy)/2;
    for(let j=0;j<C*R;j++){const x=x0+(j%C)*(cw+gx),y=y0+Math.floor(j/C)*(ch+gy);
      if(pin){g.save();g.shadowColor='rgba(0,0,0,.35)';g.shadowBlur=cw*.06;g.shadowOffsetY=cw*.03;g.fillStyle='#dcd8d3';g.fillRect(x,y,cw,ch);g.restore()}
      if(j<n){coverZ(g,mi(k0+j),x,y,cw,ch,1,0,0);if(s.mono)mono(g,x,y,cw,ch)}else if(!pin){g.fillStyle='rgba(255,255,255,.06)';g.fillRect(x,y,cw,ch)}
      if(pin)metalPin(g,x+cw/2,y+ch*.012,cw*.028)}}
  else if(s.type==='cards'){scBg(g,W,H,s,c);const n=Math.min(s.count,bn+1),r=rng(k0*31+7+(s.count|0));
    for(let j=0;j<n;j++){const i=mi(k0+j),asp=aspOf(i),w=Math.min(W*.58,H*.36*asp),h=w/asp,cx0=W*(.5+(r()-.5)*.28),cy=H*(.5+(r()-.5)*.22),rot=(r()-.5)*.2;
      print(g,i,cx0,cy,w+W*.04,h+W*.12,rot,.035,W/40,1,'#f7f6f3');if(s.mono)mono(g,0,0,W,H)}}
  else if(s.type==='stack'){scBg(g,W,H,s,c);const w=W*.62,h=Math.min(H*.6,w*1.3);for(let d=2;d>0;d--){const i=mi(k0+bn-d);if(bn-d<0)continue;print(g,i,W/2+d*W*.012,H/2-d*W*.012,w,h,0,.03,W/60,.9-d*.2)}
    const zz=1+.04*eOut(Math.min(1,(t%bt)/bt));print(g,mi(k0+bn),W/2,H/2,w*zz,h*zz,0,.03,W/40,1);if(s.mono)mono(g,0,0,W,H)}
  else if(s.type==='text'||s.type==='solid'){const b0=ub()||s.bg||c.bg||'#111111';g.fillStyle=b0;g.fillRect(0,0,W,H);
    if(s.type==='text'){const ink=lum(b0)>.5?'#161616':'#f2efe9',a=logoArt(ink);if(a){const b=lgBox(W,H,a),e=eOut(Math.min(1,t/Math.max(6,s.dur*.4)));
      g.save();if(s.anim==='fade')g.globalAlpha=e;else if(s.anim==='rise'){g.globalAlpha=e;g.translate(0,(1-e)*H*.04)}else if(s.anim==='zoom'){g.globalAlpha=e;const z=1.12-.12*e;g.translate(W/2,H*.47);g.scale(z,z);g.translate(-W/2,-H*.47)}
      if(s.anim==='wipe'){g.beginPath();g.rect(b.x,b.y-H*.1,b.w*e,b.h+H*.2);g.clip()}
      g.drawImage(a.c,b.x,b.y,b.w,b.h);if(s.cap)tx(g,String(s.cap).toUpperCase(),W/2,b.y+b.h+H*.05,Math.max(7,W*.024),ink,'center',500,`"Inter",${UI}`,W*.008);g.restore()}}
    else if(s.cap){const ink=lum(ub()||s.bg||'#111111')>.5?'#161616':'#f2efe9';tx(g,s.cap,W/2,H/2,Math.max(7,W*.03),ink,'center',500)}}
  if(s.cap&&s.type!=='text'&&s.type!=='solid')tx(g,s.cap,W/2,H*.92,Math.max(7,W*.026),'#fff','center',600,`"Inter",${UI}`,W*.004);
}
const PRESET=()=>({id:Date.now().toString(36),name:'',fps:25,bg:'#111111',music:'',
  scenes:[{type:'text',dur:30,anim:'rise',bg:'#f3f1ec',sfx:'chime',cap:''},{type:'full',dur:48,beat:6,zoom:'in',tr:'fade',sfx:'tap'},{type:'grid',dur:42,beat:3,cols:3,rows:3,style:'pinned',tr:'cut',sfx:'tap'},{type:'cards',dur:40,beat:7,count:5,bg:'#bdbdbf',tr:'slideU',sfx:'slap'},{type:'text',dur:36,anim:'wipe',bg:'#111111',tr:'fade',sfx:'thump',cap:'Creative studio'}]});
