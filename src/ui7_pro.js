/* ======================================================================
   Pro layer — projects saved in the browser, undo/redo, timeline speed
   and trim, a brand kit applied across templates, on-video captions,
   export quality, organised file names and multi-size batch export.
   ====================================================================== */

/* ---------- timeline: speed + trim ---------- */
function retime(T){const n=T.length,a=Math.min(n-1,Math.floor((S.trimIn||0)/100*n)),b=Math.max(a+1,Math.min(n,Math.ceil((S.trimOut==null?100:S.trimOut)/100*n))),sp=(S.speed||100)/100;
  if(sp===1&&a===0&&b===n)return T;const L=Math.max(1,Math.round((b-a)/sp)),out=[];let last=a-1;
  for(let i=0;i<L;i++){const j=Math.min(b-1,a+Math.floor(i*sp+1e-6));let o=T[j];
    if(j===last){if(o.sx)o=Object.assign({},o,{sx:null})}else if(!o.sx){for(let q=last+1;q<j;q++)if(T[q]&&T[q].sx){o=Object.assign({},o,{sx:T[q].sx});break}}
    out.push(o);last=j}return out}
FMT.speed=v=>v+'%';FMT.trimIn=v=>((+v)/100*TLraw/S.fps).toFixed(1)+'s';FMT.trimOut=v=>((+v)/100*TLraw/S.fps).toFixed(1)+'s';FMT.subSz=v=>v+'%';FMT.subFrom=v=>v+'%';FMT.subTo=v=>v+'%';

/* ---------- captions on the video ---------- */
function drawSub(g,W,H,fi,n){if(!S.subOn||!String(S.subTx||'').trim())return;const p=fi/Math.max(1,n-1)*100;if(p<S.subFrom-1e-6||p>S.subTo+1e-6)return;
  const fr=Math.max(1,n*(S.subTo-S.subFrom)/100),k=(p-S.subFrom)/100*n,al=Math.min(1,k/5,(fr-k)/5+.0001);if(al<=0)return;
  const px=W*(S.subSz||4)/100,rtl=/[֐-ࣿ]/.test(S.subTx),fam=rtl?`"IBM Plex Sans Arabic","Inter",${UI}`:`"Inter",${UI}`,font=`600 ${px}px ${fam}`;
  const lines=wrapLines(g,S.subTx,W*.82,font),lh=px*1.32,th=lines.length*lh,cy=S.subPos==='top'?H*.12+th/2:S.subPos==='center'?H/2:H*.86-th/2+lh/2;
  g.save();g.globalAlpha=al;g.font=font;g.textAlign='center';g.textBaseline='middle';g.direction=rtl?'rtl':'ltr';
  lines.forEach((s,i)=>{const y=cy-th/2+lh*(i+.5),w=g.measureText(s).width;
    if(S.subSty==='box'||S.subSty==='light'){g.fillStyle=S.subSty==='box'?'rgba(10,10,12,.72)':'rgba(255,255,255,.92)';const pd=px*.42;g.beginPath();g.roundRect?g.roundRect(W/2-w/2-pd,y-lh/2+px*.06,w+2*pd,lh-px*.12,px*.25):g.rect(W/2-w/2-pd,y-lh/2,w+2*pd,lh);g.fill();g.fillStyle=S.subSty==='box'?'#fff':'#111';g.fillText(s,W/2,y)}
    else if(S.subSty==='outline'){g.lineJoin='round';g.lineWidth=px*.16;g.strokeStyle='rgba(0,0,0,.85)';g.strokeText(s,W/2,y);g.fillStyle='#fff';g.fillText(s,W/2,y)}
    else{g.shadowColor='rgba(0,0,0,.55)';g.shadowBlur=px*.35;g.shadowOffsetY=px*.06;g.fillStyle='#fff';g.fillText(s,W/2,y);g.shadowColor='transparent'}});g.restore()}

/* ---------- brand kit ---------- */
const BKMAP={bkP:['elInk','bbC1'],bkD:['bbC2','elDark','bfInk'],bkL:['bbC3','elCard1','bfLight'],bkA:['bbC4','elCard2']};
function applyKit(){Object.entries(BKMAP).forEach(([k,ts])=>ts.forEach(t=>{S[t]=S[k]}));S.lgInk=S.bkP;Object.keys(MKS).forEach(k=>delete MKS[k]);blurKeyBump();chapters();refresh();galDraw();msg(T_('m_kit'))}
function kitFromLogo(){if(!logoImg){msg(T_('m_kitNo'));return}const c=document.createElement('canvas'),z=Math.min(1,160/Math.max(logoImg.width,logoImg.height));c.width=Math.max(1,logoImg.width*z|0);c.height=Math.max(1,logoImg.height*z|0);const g=c.getContext('2d');g.drawImage(logoImg,0,0,c.width,c.height);
  const d=g.getImageData(0,0,c.width,c.height).data,cnt={};for(let i=0;i<d.length;i+=4){if(d[i+3]<200)continue;const L=(d[i]*.3+d[i+1]*.59+d[i+2]*.11);if(L>235||L<18)continue;const k=(d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4);cnt[k]=(cnt[k]||0)+1}
  const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1]);if(!top.length){msg(T_('m_kitNo'));return}const hex=k=>'#'+k.split(',').map(v=>Math.min(255,v*16+8).toString(16).padStart(2,'0')).join('');
  S.bkP=hex(top[0][0]);const sec=top.find(([k])=>{const a=k.split(',').map(Number),b=top[0][0].split(',').map(Number);return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])>6});if(sec)S.bkA=hex(sec[0]);applyKit()}

/* ---------- names ---------- */
const slugN=s=>String(s||'').trim().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'').slice(0,40)||'motion-studio';
function outName(ext,z){const n=TN[S.tpl]?TN[S.tpl].en[0]:S.tpl,zz=SIZES.find(x=>x.k===S.size);return `${slugN(WMt())}_${slugN(n)}_${(zz?zz.n:'').replace(':','x')}_${Math.min(z.w,z.h)}p.${ext}`}

/* ---------- multi-size batch export → one ZIP ---------- */
async function batchExport(){if(busy)return;const ks=(S.batch||[]).filter(k=>SIZES.some(z=>z.k===k));if(!ks.length){msg(T_('m_batchNone'));return}
  if(!(window.VideoEncoder&&window.Mp4Muxer)){msg(T_('m_nobrowser'));return}
  busy=true;stopAudio();pauseVids();$('bexp').disabled=true;$('exp').disabled=true;const keep=S.size,files=[];
  try{await loadFonts();for(let i=0;i<ks.length;i++){S.size=ks[i];sizeCanvas();buildLayout();buildTL();msg(T_('m_batchN').replace('{i}',i+1).replace('{n}',ks.length)+' · '+SIZES.find(z=>z.k===ks[i]).n);
      const z=outSize(),c=document.createElement('canvas');c.width=z.w;c.height=z.h;const b=await encodeMP4(c,c.getContext('2d'),z);files.push({name:outName('mp4',z),data:new Uint8Array(await b.arrayBuffer())})}
    $('pg').style.width='100%';const zip=zipStore(files);msg(T_('m_ready')+' — '+(zip.size/1048576).toFixed(1)+' MB');await deliver(zip,`${slugN(WMt())}_${slugN(TN[S.tpl]?TN[S.tpl].en[0]:S.tpl)}_all-sizes.zip`)}
  catch(e){console.warn(e);msg(T_('m_nobrowser'))}
  S.size=keep;sizeCanvas();buildLayout();buildTL();draw();busy=false;$('bexp').disabled=false;$('exp').disabled=false;if(playing){playVids();startAudio()}}

/* ---------- undo / redo ---------- */
const HIST={st:[],i:-1,lock:false,t:0};const VOL=['lang','theme','muted','prevSize','szBack','szFrom'];
const snapS=()=>{const o={};for(const k in S)if(!VOL.includes(k))o[k]=S[k];return JSON.stringify(o)};
function histTouch(){if(HIST.lock)return;clearTimeout(HIST.t);HIST.t=setTimeout(()=>{const s=snapS();if(s===HIST.st[HIST.i])return;HIST.st=HIST.st.slice(0,HIST.i+1);HIST.st.push(s);if(HIST.st.length>80)HIST.st.shift();HIST.i=HIST.st.length-1;histUI()},350)}
function histGo(d){const j=HIST.i+d;if(j<0||j>=HIST.st.length)return;clearTimeout(HIST.t);HIST.i=j;HIST.lock=true;const o=JSON.parse(HIST.st[j]);Object.assign(S,o);
  S.tpl=tplAlias(S.tpl);if(S.lib&&!LIB.some(x=>x.k===S.lib))S.lib='';Object.keys(MKS).forEach(k=>delete MKS[k]);sizeCanvas();loadFonts();blurKeyBump();chapters();refresh();galDraw();autoSound();HIST.lock=false;histUI();msg(T_(d<0?'m_undo':'m_redo'))}
function histUI(){const u=$('undoB'),r=$('redoB');if(u)u.disabled=HIST.i<=0;if(r)r.disabled=HIST.i>=HIST.st.length-1}

/* ---------- projects in IndexedDB ---------- */
let PDBp=null,curPid=null,projT=0,projBusy=false;
const pdb=()=>PDBp||(PDBp=new Promise((res,rej)=>{try{const r=indexedDB.open('atelier-projects',1);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('p'))d.createObjectStore('p',{keyPath:'id'})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}}));
const pTx=async(mode,fn)=>{const d=await pdb();return new Promise((res,rej)=>{const t=d.transaction('p',mode),st=t.objectStore('p');let out;const q=fn(st);if(q)q.onsuccess=()=>{out=q.result};t.oncomplete=()=>res(out);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})};
const pPut=r=>pTx('readwrite',s=>s.put(r)),pGet=id=>pTx('readonly',s=>s.get(id)),pAll=()=>pTx('readonly',s=>s.getAll()),pDel=id=>pTx('readwrite',s=>s.delete(id));
const newPid=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function projThumb(){try{const c=document.createElement('canvas'),k=200/Math.max(cv.width,cv.height);c.width=Math.round(cv.width*k);c.height=Math.round(cv.height*k);c.getContext('2d').drawImage(cv,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.7)}catch(e){return''}}
function projRecord(name){return{id:curPid,name:name||(S.projName||T_('untitledP')),updated:Date.now(),thumb:projThumb(),state:JSON.parse(snapS()),sample:isSample,
  media:isSample?[]:media.map(m=>({file:m.file||null,mb:!!m.mb})).filter(m=>m.file),logo:logoFile||null,slots:Object.assign({},SLOT_F),audio:audFile||null}}
async function projSave(){if(projBusy)return;try{if(!curPid){curPid=newPid();try{localStorage.setItem('atelier-cur',curPid)}catch(e){}}const old=await pGet(curPid);const r=projRecord(old&&old.name);await pPut(r);const st=$('projSt');if(st)st.textContent=T_('p_saved')}catch(e){console.warn('save',e)}}
function proTouch(){histTouch();if(projBusy)return;clearTimeout(projT);const st=$('projSt');if(st)st.textContent=T_('p_saving');projT=setTimeout(projSave,1200)}
async function projOpen(id,silent){let r;try{r=await pGet(id)}catch(e){return}if(!r)return;projBusy=true;curPid=id;try{localStorage.setItem('atelier-cur',id)}catch(e){}
  try{pauseVids();{const lib=S.custom;Object.assign(S,r.state);if(!(r.state&&r.state.sfxOffV))S.sfx=false;S.sfxOffV=1;if(Array.isArray(lib))S.custom=lib}S.projName=r.name;S.tpl=tplAlias(S.tpl);if(S.lib&&!LIB.some(x=>x.k===S.lib))S.lib='';
    if(r.sample||!r.media.length){isSample=true;loadSamples()}else{media=[];isSample=false;for(const it of r.media){let m=null;try{m=isVid(it.file)?await loadVideo(it.file):await loadImage(it.file)}catch(e){}if(m){m.file=it.file;m.mb=it.mb;media.push(m)}}}
    logoImg=null;logoName='';logoFile=null;if(r.logo){const c=await loadImage(r.logo);if(c){const el=keyLogo(c.el);el.__id=Date.now().toString(36);logoImg=el;logoName=r.logo.name||'logo';logoFile=r.logo}}
    Object.keys(SLOT).forEach(k=>delete SLOT[k]);Object.keys(SLOT_F).forEach(k=>delete SLOT_F[k]);Object.keys(PHO).forEach(k=>delete PHO[k]);for(const[k,f] of Object.entries(r.slots||{})){if(!f)continue;const c=await loadImage(f);if(c){if(k.startsWith('ph:'))PHO[k.slice(3)]=c;else{c.el.__sid=Date.now().toString(36)+k;SLOT[k]=c.el}SLOT_F[k]=f}}if(isSample)loadSamples();
    Object.keys(MKS).forEach(k=>delete MKS[k]);
    if(r.audio){try{const b=await decodeAudio(await r.audio.arrayBuffer());aud=b;audFile=r.audio;audName=r.audio.name||'audio';S.sndMode='own'}catch(e){}}
    sizeCanvas();loadFonts();blurKeyBump();chapters();refresh();galDraw();if(!r.audio)autoSound();if(typeof lsLogoUI==='function')lsLogoUI();if(!silent)msg(T_('m_opened')+' '+r.name)}
  finally{projBusy=false;HIST.st=[snapS()];HIST.i=0;histUI()}}
async function projNew(){await projSave();curPid=newPid();S.projName=T_('untitledP');try{localStorage.setItem('atelier-cur',curPid)}catch(e){}
  pauseVids();isSample=true;loadSamples();logoImg=null;logoName='';logoFile=null;Object.keys(SLOT).forEach(k=>delete SLOT[k]);Object.keys(SLOT_F).forEach(k=>delete SLOT_F[k]);Object.keys(PHO).forEach(k=>delete PHO[k]);if(isSample)loadSamples();audFile=null;
  if(typeof lsLogoUI==='function')lsLogoUI();chapters();refresh();galDraw();autoSound(true);await projSave();projList()}
async function projDup(id){const r=await pGet(id);if(!r)return;r.id=newPid();r.name=r.name+' '+T_('p_copy');r.updated=Date.now();await pPut(r);projList()}

/* project file: a ZIP with project.json and the original files */
async function projExport(){await projSave();const r=await pGet(curPid);if(!r)return;const files=[],enc=new TextEncoder(),meta={v:1,app:'atelier',name:r.name,state:r.state,sample:r.sample,media:[],slots:{},logo:null,audio:null};
  const add=async(f,base)=>{const ext=(String(f.name||'').match(/\.[a-z0-9]+$/i)||[''])[0],nm=base+ext;files.push({name:'files/'+nm,data:new Uint8Array(await f.arrayBuffer())});return{n:nm,type:f.type||'',orig:f.name||nm}};
  for(let i=0;i<r.media.length;i++){const o=await add(r.media[i].file,'media-'+String(i+1).padStart(2,'0'));o.mb=r.media[i].mb;meta.media.push(o)}
  if(r.logo)meta.logo=await add(r.logo,'logo');if(r.audio)meta.audio=await add(r.audio,'audio');for(const[k,f] of Object.entries(r.slots||{}))if(f)meta.slots[k]=await add(f,'slot-'+k);
  files.unshift({name:'project.json',data:enc.encode(JSON.stringify(meta))});await deliver(zipStore(files),slugN(r.name)+'.atelier.zip')}
function unzipStore(buf){const v=new DataView(buf),out={};let p=0;while(p+30<=buf.byteLength&&v.getUint32(p,true)===0x04034b50){const m=v.getUint16(p+8,true),sz=v.getUint32(p+18,true),nl=v.getUint16(p+26,true),xl=v.getUint16(p+28,true),nm=new TextDecoder().decode(new Uint8Array(buf,p+30,nl));
  if(m!==0)throw new Error('compressed');out[nm]=new Uint8Array(buf,p+30+nl+xl,sz);p+=30+nl+xl+sz}return out}
async function projImport(f){try{const z=unzipStore(await f.arrayBuffer()),meta=JSON.parse(new TextDecoder().decode(z['project.json']));const mk=o=>o&&z['files/'+o.n]?new File([z['files/'+o.n]],o.orig||o.n,{type:o.type||''}):null;
    const r={id:newPid(),name:meta.name||f.name.replace(/\.atelier\.zip$|\.zip$/,''),updated:Date.now(),thumb:'',state:meta.state||{},sample:!!meta.sample,media:(meta.media||[]).map(o=>({file:mk(o),mb:!!o.mb})).filter(x=>x.file),logo:mk(meta.logo),audio:mk(meta.audio),slots:{}};
    for(const[k,o] of Object.entries(meta.slots||{}))r.slots[k]=mk(o);await pPut(r);await projOpen(r.id);projList()}catch(e){console.warn(e);msg(T_('m_projBad'))}}

/* ---------- projects dialog ---------- */
function projDlg(open){let d=$('projDlg');if(!d){d=document.createElement('div');d.id='projDlg';d.className='pdlg';d.hidden=true;d.innerHTML=`<div class="pbox" role="dialog" aria-modal="true" aria-labelledby="projH"><div class="phd"><b id="projH"></b><button type="button" class="lsx" id="projX" aria-label="Close">×</button></div>
    <div class="pnm"><label for="projName" id="projNameL"></label><input class="pill" id="projName" type="text" autocomplete="off"><span id="projSt"></span></div>
    <div class="pact"><button type="button" class="pbtn acc" id="projNew"></button><span class="pbtn"><span id="projImpL"></span><input type="file" id="projImp" accept=".zip,.atelier,application/zip"></span><button type="button" class="pbtn" id="projExp"></button></div>
    <div class="plist" id="projList"></div><p class="note" id="projNote"></p></div>`;document.body.appendChild(d);
    d.addEventListener('click',async e=>{if(e.target===d||e.target.closest('#projX')){d.hidden=true;return}
      if(e.target.closest('#projNew')){await projNew();return}if(e.target.closest('#projExp')){projExport();return}
      const b=e.target.closest('[data-pa]');if(!b)return;const id=b.dataset.id,a=b.dataset.pa;
      if(a==='open'){await projSave();await projOpen(id);projList();d.hidden=true}
      if(a==='dup')projDup(id);
      if(a==='del'){if(b.dataset.arm!=='1'){b.dataset.arm='1';b.textContent=T_('p_sure');setTimeout(()=>{b.dataset.arm='';b.textContent=T_('p_del')},2500);return}if(id===curPid)return;await pDel(id);projList()}});
    d.querySelector('#projImp').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(f)projImport(f);setTimeout(()=>{try{e.target.value=''}catch(_){}},0)});
    d.querySelector('#projName').addEventListener('input',e=>{S.projName=e.target.value;proTouch();clearTimeout(d._t);d._t=setTimeout(async()=>{const r=await pGet(curPid);if(r){r.name=S.projName||T_('untitledP');await pPut(r);projList()}},500)});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!d.hidden)d.hidden=true})}
  ['projH:projTitle','projNameL:projNameL','projNew:projNew','projImpL:projImp','projExp:projExp','projNote:projNote'].forEach(x=>{const[a,b]=x.split(':');$(a).textContent=T_(b)});
  $('projName').value=S.projName||T_('untitledP');if(open){d.hidden=false;projSave().then(projList)}}
async function projList(){const el=$('projList');if(!el)return;let L=[];try{L=await pAll()}catch(e){el.innerHTML=`<p class="note">${T_('m_noIdb')}</p>`;return}L.sort((a,b)=>b.updated-a.updated);
  const loc=S.lang==='ar'?'ar':'en';el.innerHTML=L.map(r=>`<div class="pcard${r.id===curPid?' cur':''}"><div class="pth">${r.thumb?`<img alt="" src="${r.thumb}">`:''}</div><div class="pin"><b>${String(r.name||'').replace(/</g,'&lt;')}</b><i>${new Date(r.updated).toLocaleString(loc,{dateStyle:'medium',timeStyle:'short'})} · ${(TN[r.state&&r.state.tpl]||{})[S.lang]?TN[r.state.tpl][S.lang][0]:''}</i>
    <div class="pbt">${r.id===curPid?`<span class="pcur">${T_('p_cur')}</span>`:`<button type="button" data-pa="open" data-id="${r.id}">${T_('p_open')}</button>`}<button type="button" data-pa="dup" data-id="${r.id}">${T_('p_dup')}</button>${r.id===curPid?'':`<button type="button" data-pa="del" data-id="${r.id}">${T_('p_del')}</button>`}</div></div></div>`).join('')||`<p class="note">${T_('p_none')}</p>`}

/* ---------- wiring ---------- */
document.addEventListener('click',e=>{if(e.target.closest('#undoB')){histGo(-1);return}if(e.target.closest('#redoB')){histGo(1);return}if(e.target.closest('#projB')){projDlg(true);return}
  if(e.target.closest('#bexp')){batchExport();return}if(e.target.closest('#kitApply')){applyKit();return}if(e.target.closest('#kitLogo')){kitFromLogo();return}
  const bz=e.target.closest('[data-bz]');if(bz){const k=bz.dataset.bz,s=new Set(S.batch||[]);s.has(k)?s.delete(k):s.add(k);S.batch=SIZES.map(z=>z.k).filter(x=>s.has(x));save();document.querySelectorAll('[data-bz]').forEach(b=>b.setAttribute('aria-pressed',S.batch.includes(b.dataset.bz)));return}});
document.addEventListener('keydown',e=>{const t=e.target;if(t&&(t.tagName==='INPUT'&&t.type==='text'||t.tagName==='TEXTAREA'||t.isContentEditable))return;const m=e.metaKey||e.ctrlKey;if(!m)return;const k=e.key.toLowerCase();
  if(k==='z'&&!e.shiftKey){e.preventDefault();histGo(-1)}else if((k==='z'&&e.shiftKey)||k==='y'){e.preventDefault();histGo(1)}else if(k==='s'){e.preventDefault();projSave().then(()=>msg(T_('p_saved')))}});
function proUI(){const u=$('undoB');if(u){u.setAttribute('aria-label',T_('undo'));u.title=T_('undo')+' (Ctrl+Z)';$('redoB').setAttribute('aria-label',T_('redo'));$('redoB').title=T_('redo')+' (Ctrl+Shift+Z)';$('projBl').textContent=T_('projects');const rs=$('resetB');if(rs){rs.setAttribute('aria-label',T_('rst'));rs.title=T_('rst')}}
  document.querySelectorAll('[data-bz]').forEach(b=>b.setAttribute('aria-pressed',(S.batch||[]).includes(b.dataset.bz)));histUI();if($('projDlg')&&!$('projDlg').hidden)projDlg(false)}
/* index.html#tpl=<id>: the store opens a template here. A project already on this device stays saved; the template opens as a new one. */
function tplFromLink(){const id=(/^#tpl=(\w+)$/.exec(location.hash)||[])[1];return id&&TPL[id]?id:''}
async function proBoot(){const lk=tplFromLink();if(lk){history.replaceState(null,'',location.pathname+location.search);curPid=null;S.projName=T_('untitledP');pick(lk);HIST.st=[snapS()];HIST.i=0;histUI();return}
  setTimeout(()=>{HIST.st=[snapS()];HIST.i=0;histUI()},1500);let id=null;try{id=localStorage.getItem('atelier-cur')}catch(e){}
  if(id){try{const r=await pGet(id);if(r){await projOpen(id,true);return}}catch(e){}}
  curPid=null;HIST.st=[snapS()];HIST.i=0;histUI()}

/* ---------- reset all settings to defaults ---------- */
Object.assign(L.en,{rst:'Reset all settings to default',rstArm:'Tap again to reset every setting to default',rstDone:'All settings reset to default — Ctrl+Z to undo'});
Object.assign(L.ar,{rst:'إعادة ضبط كل الإعدادات إلى الافتراضي',rstArm:'اضغط مرة أخرى لإعادة كل الإعدادات إلى الافتراضي',rstDone:'تمت إعادة كل الإعدادات إلى الافتراضي — Ctrl+Z للتراجع'});
let rstT=0;
function resetAll(){
  clearTimeout(HIST.t);const cur=snapS();if(cur!==HIST.st[HIST.i]){HIST.st=HIST.st.slice(0,HIST.i+1);HIST.st.push(cur);HIST.i=HIST.st.length-1}
  HIST.lock=true;
  const keep={};['lang','theme','muted','projName','v','custom'].forEach(k=>{if(k in S)keep[k]=S[k]});
  Object.keys(S).forEach(k=>delete S[k]);
  Object.assign(S,JSON.parse(JSON.stringify(DEF)),keep);S.ls=JSON.parse(JSON.stringify(LSD));
  Object.keys(MKS).forEach(k=>delete MKS[k]);
  try{pauseVids()}catch(e){}
  sizeCanvas();loadFonts();blurKeyBump();chapters();refresh();galDraw();autoSound(true);
  if(typeof ufChanged==='function')ufChanged();
  HIST.lock=false;
  const s=snapS();HIST.st=HIST.st.slice(0,HIST.i+1);HIST.st.push(s);HIST.i=HIST.st.length-1;histUI();
  msg(T_('rstDone'))}
document.addEventListener('click',e=>{const b=e.target.closest('#resetB');if(!b)return;
  if(b.dataset.arm!=='1'){b.dataset.arm='1';b.classList.add('armed');msg(T_('rstArm'));clearTimeout(rstT);rstT=setTimeout(()=>{b.dataset.arm='';b.classList.remove('armed')},3500);return}
  clearTimeout(rstT);b.dataset.arm='';b.classList.remove('armed');resetAll()});
