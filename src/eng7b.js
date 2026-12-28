
/* ================= media in ================= */
const isVid=f=>(f.type||'').startsWith('video/')||/\.(mp4|mov|m4v|webm|3gp)$/i.test(f.name||'');
const isAud=f=>(f.type||'').startsWith('audio/')||/\.(mp3|m4a|aac|wav|ogg|oga|flac|opus)$/i.test(f.name||'');
function loadVideo(f){return new Promise(res=>{
  const url=URL.createObjectURL(f),v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.playsInline=true;v.loop=true;v.preload='auto';v.setAttribute('playsinline','');v.setAttribute('muted','');
  const m={kind:'vid',el:v,w:0,h:0,dur:0,thumb:'',name:f.name};let fin=false;const end=ok=>{if(fin)return;fin=true;res(ok?m:null)};
  setTimeout(()=>end(m.w>0),30000);
  v.onloadeddata=()=>{m.w=v.videoWidth;m.h=v.videoHeight;m.dur=isFinite(v.duration)&&v.duration>0?v.duration:1;
    seek(v,Math.min(.5,m.dur/2)).then(()=>{try{const c=document.createElement('canvas');c.width=160;c.height=200;blit(c.getContext('2d'),v,m.w,m.h,0,0,160,200);m.thumb=c.toDataURL('image/jpeg',.75)}catch(e){}const p=v.play();p&&p.catch(()=>{});end(true)})};
  v.onerror=()=>end(false);v.src=url;v.load();const p=v.play();p&&p.catch(()=>{});
})}
function toCanvas(src,w,h){const sc=Math.min(1,2000/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*sc));c.height=Math.max(1,Math.round(h*sc));const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(src,0,0,c.width,c.height);return c}
function viaImg(f){return new Promise(res=>{const url=URL.createObjectURL(f),im=new Image();let fin=false;const end=c=>{if(fin)return;fin=true;res(c)};
  setTimeout(()=>end(null),25000);im.onload=()=>{try{end(toCanvas(im,im.naturalWidth||im.width,im.naturalHeight||im.height))}catch(e){end(null)}};im.onerror=()=>end(null);im.decoding='async';im.src=url})}
function svgCanvas(f,side){return new Promise(async res=>{try{
  const txt=await f.text(),doc=new DOMParser().parseFromString(txt,'image/svg+xml'),sv=doc.documentElement;if(!sv||sv.nodeName.toLowerCase()!=='svg')return res(null);
  const vb=(sv.getAttribute('viewBox')||'').trim().split(/[\s,]+/).map(Number),pw=v=>{const n=parseFloat(v);return /%/.test(v||'')||!isFinite(n)?0:n};
  let w=pw(sv.getAttribute('width')),h=pw(sv.getAttribute('height'));if(vb.length===4&&vb[2]>0&&vb[3]>0){if(!w||!h){w=vb[2];h=vb[3]}}else if(w&&h)sv.setAttribute('viewBox',`0 0 ${w} ${h}`);if(!w||!h){w=h=1000}
  const sc=side/Math.max(w,h),W=Math.max(1,Math.round(w*sc)),H=Math.max(1,Math.round(h*sc));sv.setAttribute('width',W);sv.setAttribute('height',H);sv.setAttribute('preserveAspectRatio','xMidYMid meet');
  const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(sv)],{type:'image/svg+xml'})),im=new Image();
  im.onload=()=>{try{const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(im,0,0,W,H);URL.revokeObjectURL(url);c.__vec=typeof svgVec==='function'?svgVec(sv,W,H):null;res(c)}catch(e){res(null)}};im.onerror=()=>res(null);im.src=url}catch(e){res(null)}})}
const isSvg=f=>/svg/i.test(f.type||'')||/\.svg$/i.test(f.name||'');
async function loadImage(f){
  let c=null;if(isSvg(f))c=await svgCanvas(f,2400);
  if(!c&&window.createImageBitmap){try{const bm=await createImageBitmap(f,{imageOrientation:'from-image'});c=toCanvas(bm,bm.width,bm.height);bm.close&&bm.close()}catch(e){c=null}}
  if(!c)c=await viaImg(f);
  if(!c)return null;
  let thumb='';try{const t=document.createElement('canvas');t.width=160;t.height=200;blit(t.getContext('2d'),c,c.width,c.height,0,0,160,200);thumb=t.toDataURL('image/jpeg',.8)}catch(e){}
  return {kind:'img',el:c,w:c.width,h:c.height,dur:0,thumb,name:f.name,mb:false};
}
let loading=Promise.resolve();
function addFiles(list){
  const all=[...(list||[])].filter(Boolean),au=all.filter(isAud),fs=all.filter(f=>!isAud(f)&&!/^(text|application\/(?!octet))/.test(f.type||''));
  if(au.length)addAudio(au[0]);
  if(!fs.length){if(!au.length)msg(T_('m_none'));return}
  msg(T_('m_got')+' '+fs.length+' — '+T_('m_loading'));
  loading=loading.then(async()=>{
    const bad=[];let ok=0,dup=0;
    {const sg=f=>(f.name||'')+'|'+f.size+'|'+(f.lastModified||0),have=new Set(media.map(m=>m.file&&sg(m.file)).filter(Boolean));for(let i=fs.length-1;i>=0;i--){const s=sg(fs[i]);if(have.has(s)){dup++;fs.splice(i,1)}else have.add(s)}}
    for(let k=0;k<fs.length;k++){const f=fs[k];msg(T_('m_loading')+' '+(k+1)+' / '+fs.length);
      let m=null;try{m=isVid(f)?await loadVideo(f):await loadImage(f)}catch(e){m=null}
      if(!m){bad.push(f.name||'file');continue}
      if(isSample){pauseVids();media=[];isSample=false}
      m.file=f;media.push(m);ok++;refresh();
    }
    msg((ok?T_('m_added')+' '+ok+' · '+T_('m_total')+' '+media.length+'.':'')+(dup?' '+T_('m_dup').replace('{n}',dup):'')+(bad.length?' '+T_('m_failed')+' '+bad.join(', ')+(bad.some(x=>/heic|heif/i.test(x))?' — '+T_('m_heic'):''):''));
    galDraw();
  });
}
async function addAudio(f){
  if(!f)return;msg(T_('a_loading'));
  try{const buf=await f.arrayBuffer();const b=await decodeAudio(buf);aud=b;audFile=f;audName=f.name||'audio';S.lib='';S.sndMode='own';if(S.aStart>aud.duration-1)S.aStart=0;msg(T_('a_ready'));syncSound();save();if(playing)startAudio()}
  catch(e){msg(T_('a_fail'))}
}

const LIB=[{k:'stack',n:'Krispy'},{k:'tiles',n:'Melt'},{k:'cut',n:'Showreel'},{k:'pile',n:'Kamakura'},{k:'envelope',n:'Holiday Sale'},{k:'scrap',n:'Scrapbook'},{k:'split',n:'Between'},{k:'pins',n:'Barro'},{k:'collage',n:'SeedWeed'},{k:'slik',n:'SLIK'},{k:'mood',n:'Essa'},{k:'gallery',n:'Gallery Piano'},{k:'polaroid',n:'Sunny Indie'},{k:'cover',n:'French Cover'},{k:'blinds',n:'Night House'},{k:'iris',n:'Pulse'},{k:'contact',n:'Studio Guitar'},{k:'window',n:'Bold Groove'},{k:'diptych',n:'Runway Strings'},{k:'cinema',n:'Title Sequence'},{k:'mosaic',n:'Mosaic',ref:1},{k:'brandbook',n:'Construction',ref:1},{k:'brandfolio',n:'Brandfolio',ref:1}];
const libBuf={};
async function libLoad(k,quiet){
  if(!k){S.lib='';stopAudio();aud=null;audName='';syncSound();save();return}
  const it=LIB.find(x=>x.k===k);if(!it)return;if(!quiet)msg(T_('a_loading'));
  try{if(!libBuf[k]){const r=await fetch('snd/'+k+'.mp3');if(!r.ok)throw 0;libBuf[k]=await decodeAudio(await r.arrayBuffer())}
    if(S.sndMode==='none')return;aud=libBuf[k];audFile=null;audName=(k.startsWith('lg')?'':T_('libRef')+' · ')+it.n;S.lib=k;if(S.aStart>aud.duration-1)S.aStart=0;save();syncSound();if(typeof sync==='function')sync();if(!quiet)msg(T_('a_ready'));if(playing)startAudio()}
  catch(e){if(!quiet)msg(T_('a_fail'))}
}
/* ================= export ================= */
let dl;
async function getDL(){if(dl!==undefined)return dl;try{dl=window.claude?await window.claude.use('downloads'):null}catch(e){dl=null}return dl}
async function deliver(blob,name){
  const d=await getDL();
  if(d){try{await d.save({filename:name,data:blob});msg(T_('m_saved')+' '+name);return}catch(e){if(e&&e.code==='declined'){msg(T_('m_declined'));return}if(e&&e.code==='host_unavailable'){msg(T_('m_host'));return}}}
  /* on the studio's own site the browser saves the file; inside a frame it may not */
  if(!window.claude&&window.top===window&&/\.(png|json|zip)$/.test(name)){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);msg(T_('m_saved')+' '+name);return}
  if(name.endsWith('.png')||name.endsWith('.json')||name.endsWith('.zip')){msg(T_('m_nosave'));return}
  const u=URL.createObjectURL(blob);
  if(name.endsWith('.gif')){const im=$('outi');im.src=u;im.style.display='block';msg(T_('m_below'));return}
  const v=$('outv');v.src=u;v.style.display='block';msg(T_('m_below'));
}
$('png').onclick=async()=>{await loadFonts();pauseVids();await seekFor(frame);const z=outSize(),c=document.createElement('canvas');c.width=z.w;c.height=z.h;render(c.getContext('2d'),z.w,z.h,frame);if(playing)playVids();c.toBlob(b=>deliver(b,'motion-reel-'+S.tpl+'-'+(frame+1)+'.png'),'image/png')};
async function audioCfg(){
  if(!hasAudio()||!window.AudioEncoder)return null;
  for(const [codec,mux] of [['mp4a.40.2','aac'],['opus','opus']]){for(const sr of [48000,44100]){const c={codec,sampleRate:sr,numberOfChannels:2,bitrate:192000};try{if((await AudioEncoder.isConfigSupported(c)).supported)return{c,mux,sr}}catch(e){}}}
  return null;
}
async function encodeMP4(c,g,z){
  let cfg=null;
  const px=z.w*z.h,big=px>2.2e6,QB={std:1,high:1.6,max:2.6}[S.qual]||1,br=Math.round(Math.min(90e6,Math.max(6e6,14e6*QB*px/2073600)));
  const list=big?['avc1.640034','avc1.640033','avc1.4d0034','avc1.4d0033','avc1.42E034']:['avc1.640028','avc1.4d0028','avc1.42E028','avc1.640033'];
  for(const codec of list){const t={codec,width:z.w,height:z.h,bitrate:br,framerate:S.fps,avc:{format:'avc'}};try{if((await VideoEncoder.isConfigSupported(t)).supported){cfg=t;break}}catch(e){}}
  if(!cfg)throw new Error('codec');
  const ac=await audioCfg();if(hasAudio()&&!ac)throw new Error('noaudioenc');
  const opt={target:new Mp4Muxer.ArrayBufferTarget(),video:{codec:'avc',width:z.w,height:z.h,frameRate:S.fps},fastStart:'in-memory'};
  if(ac)opt.audio={codec:ac.mux,sampleRate:ac.sr,numberOfChannels:2};
  const mux=new Mp4Muxer.Muxer(opt);
  let err=null;const enc=new VideoEncoder({output:(ch,meta)=>mux.addVideoChunk(ch,meta),error:e=>{err=e}});enc.configure(cfg);
  const dur=1e6/S.fps;
  for(let i=0;i<TL.length;i++){
    if(err)throw err;await seekFor(i);render(g,z.w,z.h,i);
    const vf=new VideoFrame(c,{timestamp:Math.round(i*dur),duration:Math.round(dur)});enc.encode(vf,{keyFrame:i%(S.fps*2)===0});vf.close();
    while(enc.encodeQueueSize>6)await new Promise(r=>setTimeout(r,4));
    if(i%4===0){$('pg').style.width=(90*i/TL.length)+'%';await new Promise(r=>setTimeout(r,0))}
  }
  await enc.flush();enc.close();if(err)throw err;
  if(ac){msg(T_('a_mix'));
    const mixed=await mixAudio(TL.length/S.fps,ac.sr),ch0=mixed.getChannelData(0),ch1=mixed.numberOfChannels>1?mixed.getChannelData(1):ch0;
    let aerr=null;const ae=new AudioEncoder({output:(ch,meta)=>mux.addAudioChunk(ch,meta),error:e=>{aerr=e}});ae.configure(ac.c);
    const N=1024;for(let i=0;i<ch0.length;i+=N){const n=Math.min(N,ch0.length-i),d=new Float32Array(n*2);d.set(ch0.subarray(i,i+n),0);d.set(ch1.subarray(i,i+n),n);
      const ad=new AudioData({format:'f32-planar',sampleRate:ac.sr,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(i/ac.sr*1e6),data:d});ae.encode(ad);ad.close();
      if(ae.encodeQueueSize>20)await new Promise(r=>setTimeout(r,2))}
    await ae.flush();ae.close();if(aerr)throw aerr;
  }
  mux.finalize();return new Blob([mux.target.buffer],{type:'video/mp4'});
}
async function recordFallback(c,g,z){
  const st=c.captureStream(0),tr=st.getVideoTracks()[0];let asrc=null;
  let xsrc=null;
  if(hasAudio()){const ac=ensureAC();if(ac){const dest=ac.createMediaStreamDestination();
    if(aud){const gn=ac.createGain();gn.gain.value=S.aVol/100;asrc=ac.createBufferSource();asrc.buffer=aud;asrc.connect(gn).connect(dest)}
    if(sfxOn()){const gx=ac.createGain();gx.gain.value=S.sfxVol/100;xsrc=ac.createBufferSource();xsrc.buffer=sfxBuffer(ac,ac.sampleRate);xsrc.connect(gx).connect(dest)}
    dest.stream.getAudioTracks().forEach(t=>st.addTrack(t))}}
  const mt=['video/mp4;codecs=avc1,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t));
  if(!mt)throw new Error('rec');
  const rec=new MediaRecorder(st,{mimeType:mt,videoBitsPerSecond:12e6}),parts=[];rec.ondataavailable=e=>e.data.size&&parts.push(e.data);
  const done=new Promise(r=>rec.onstop=r);rec.start();if(asrc)asrc.start(0,aOff());if(xsrc)xsrc.start(0);
  const t0=performance.now();
  for(let i=0;i<TL.length;i++){await seekFor(i);render(g,z.w,z.h,i);tr.requestFrame&&tr.requestFrame();$('pg').style.width=(100*i/TL.length)+'%';
    const due=t0+(i+1)*1000/S.fps;await new Promise(r=>setTimeout(r,Math.max(0,due-performance.now())))}
  for(const x of [asrc,xsrc])if(x){try{x.stop()}catch(e){}}
  rec.stop();await done;return {blob:new Blob(parts,{type:mt}),ext:mt.includes('mp4')?'mp4':'webm'};
}
$('exp').onclick=async()=>{
  if(busy)return;busy=true;stopAudio();$('exp').disabled=true;$('outv').style.display='none';$('outi').style.display='none';msg(T_('m_exporting'));pauseVids();
  try{
    await loadFonts();const z=outSize(),c=document.createElement('canvas');c.width=z.w;c.height=z.h;const g=c.getContext('2d');
    let blob=null,ext='mp4';
    if(window.VideoEncoder&&window.Mp4Muxer){try{blob=await encodeMP4(c,g,z)}catch(e){if(e&&e.message==='cancel')throw e;console.warn(e);blob=null}}
    if(!blob){msg(T_('m_rec'));const r=await recordFallback(c,g,z);blob=r.blob;ext=r.ext}
    $('pg').style.width='100%';msg(T_('m_ready')+' — '+(blob.size/1048576).toFixed(1)+' MB');
    await deliver(blob,outName(ext,z));
  }catch(e){console.warn(e);msg(T_('m_nobrowser'))}
  busy=false;$('exp').disabled=false;if(playing){playVids();startAudio()}
};

/* ================= GIF ================= */
async function exportGif(){
  if(busy)return;busy=true;stopAudio();const btn=$('gif');btn.disabled=true;$('outv').style.display='none';$('outi').style.display='none';msg(T_('m_gif'));pauseVids();
  try{
    await loadFonts();const z=size(),w=Math.round((+S.gifW||480)/2)*2,h=Math.round(w*z.h/z.w/2)*2,c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d',{willReadFrequently:true}),gf=+S.gifFps||12,dur=TL.length/S.fps,n=Math.max(1,Math.round(dur*gf)),enc=GIFENC.GIFEncoder(),dl=Math.round(1000/gf);
    for(let j=0;j<n;j++){const fi=Math.min(TL.length-1,Math.floor(j*S.fps/gf));await seekFor(fi);render(g,w,h,fi);
      const d=g.getImageData(0,0,w,h).data,pal=GIFENC.quantize(d,256,{format:'rgb565'}),idx=GIFENC.applyPalette(d,pal,'rgb565');
      enc.writeFrame(idx,w,h,{palette:pal,delay:dl,repeat:0});
      if(j%2===0){$('pg').style.width=(100*j/n)+'%';await new Promise(r=>setTimeout(r,0))}}
    enc.finish();const blob=new Blob([enc.bytes()],{type:'image/gif'});$('pg').style.width='100%';
    msg(T_('m_ready')+' — '+(blob.size/1048576).toFixed(1)+' MB');await deliver(blob,`motion-studio-${S.tpl}-${w}x${h}.gif`);
  }catch(e){console.warn(e);msg(T_('m_gifFail'))}
  busy=false;btn.disabled=false;if(playing){playVids();startAudio()}
}
$('gif').onclick=exportGif;
