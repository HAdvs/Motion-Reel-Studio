/* ======================================================================
   Cloud: the account, sync and the Android app bridge.

   Projects stay in this browser's IndexedDB as before; the cloud is
   added on top of them, it does not replace them:
   - signed in (Google or email), every project is mirrored to Firestore
     at users/{uid}/projects/{id}, and its photos, videos, logo and audio
     to Storage at users/{uid}/media/{sha256} (same file = one upload);
   - changes from any device arrive within seconds; edits made offline
     are kept here and sent when the connection is back;
   - when two devices change the same project before syncing, both
     versions are kept: this one is saved as a conflict copy;
   - display preferences follow the account; devices are listed and can
     be signed out remotely.
   Inside the Android app (window.MRSNative) the app does the cloud work
   and this page only hands it saves and exports.
   ====================================================================== */
const MRSN=(typeof window!=='undefined'&&window.MRSNative)?window.MRSNative:null;
Object.assign(L.en,{c_title:'Cloud',c_google:'Continue with Google',c_or:'or with email',c_email:'Email',c_pass:'Password',c_in:'Sign in',c_up:'Create account',c_out:'Sign out',c_outAll:'Sign out of all devices',c_outAllSure:'Tap again to sign out everywhere',
  c_local:'Projects are saved in this browser only. Sign in to keep them in the cloud and open them on any device.',c_unavail:'Cloud sync is not available in this view. Open the tool at hadvs.github.io/Motion-Reel-Studio to sign in.',
  c_synced:'Synced',c_syncing:'Syncing…',c_offline:'Offline — changes are kept here and sent when you are back online',c_error:'Sync paused — retrying',c_last:'Last sync',c_devices:'Devices',c_this:'this device',c_revoke:'Sign out',
  c_conflict:'conflict copy',c_conflictMsg:'Edited on two devices — both versions were kept',c_ended:'This session was ended from another device.',c_noMedia:'Photos and videos stay on this device until cloud storage is turned on.',
  c_err_pop:'The sign-in window was blocked. Allow pop-ups and try again.',c_err:'Sign-in did not work. Check the email and password.',c_moved:'Projects moved to the cloud',c_pulled:'Updated from another device'});
Object.assign(L.ar,{c_title:'السحابة',c_google:'المتابعة بحساب Google',c_or:'أو بالبريد الإلكتروني',c_email:'البريد',c_pass:'كلمة المرور',c_in:'دخول',c_up:'إنشاء حساب',c_out:'تسجيل الخروج',c_outAll:'الخروج من كل الأجهزة',c_outAllSure:'اضغط مرة أخرى للخروج من كل الأجهزة',
  c_local:'المشاريع محفوظة في هذا المتصفح فقط. سجّل الدخول لحفظها في السحابة وفتحها من أي جهاز.',c_unavail:'مزامنة السحابة غير متاحة في هذه النسخة. افتح الأداة على hadvs.github.io/Motion-Reel-Studio لتسجيل الدخول.',
  c_synced:'متزامن',c_syncing:'جارٍ المزامنة…',c_offline:'بدون اتصال — التعديلات محفوظة هنا وتُرسل عند عودة الاتصال',c_error:'المزامنة متوقفة مؤقتاً — جارٍ إعادة المحاولة',c_last:'آخر مزامنة',c_devices:'الأجهزة',c_this:'هذا الجهاز',c_revoke:'إخراج',
  c_conflict:'نسخة متعارضة',c_conflictMsg:'عُدّل المشروع من جهازين — تم حفظ النسختين',c_ended:'تم إنهاء هذه الجلسة من جهاز آخر.',c_noMedia:'الصور والفيديو تبقى على هذا الجهاز حتى يتم تفعيل التخزين السحابي.',
  c_err_pop:'نافذة الدخول محجوبة. اسمح بالنوافذ المنبثقة وحاول مرة أخرى.',c_err:'لم ينجح الدخول. تحقق من البريد وكلمة المرور.',c_moved:'تم نقل المشاريع إلى السحابة',c_pulled:'تم التحديث من جهاز آخر'});

/* ---------- Android app bridge ---------- */
let MRS_REV=-1,MRS_CREATED=0,MRS_T=0;
function mrsRecord(){let bytes=0;try{for(const m of media)if(m.file&&m.file.size)bytes+=m.file.size}catch(e){}
  return JSON.stringify({id:curPid,name:S.projName||T_('untitledP'),tpl:S.tpl,tplName:TN[S.tpl]?TN[S.tpl].en[0]:S.tpl,thumb:projThumb(),state:snapS(),baseRev:MRS_REV,created:MRS_CREATED||Date.now(),bytes})}
function mrsPush(){if(!MRSN||!curPid)return;clearTimeout(MRS_T);MRS_T=setTimeout(()=>{try{MRSN.saveProject(mrsRecord());if(MRS_REV>=0)MRS_REV++}catch(e){console.warn('cloud save',e)}},400)}
async function cFileFrom(o){if(!o||!o.u)return null;try{const r=await fetch(o.u);if(!r.ok)return null;const b=await r.blob();return new File([b],o.n||'file',{type:o.t||b.type})}catch(e){return null}}
async function cRecordFromFiles(base,files){const r=Object.assign({media:[],logo:null,slots:{},audio:null},base);if(!files)return r;
  const med=[];for(const o of files.media||[]){const f=await cFileFrom(o);if(f)med.push({file:f,mb:!!o.mb})}if(med.length){r.media=med;r.sample=false}
  if(files.logo){const f=await cFileFrom(files.logo);if(f)r.logo=f}if(files.audio){const f=await cFileFrom(files.audio);if(f)r.audio=f}
  for(const[k,o] of Object.entries(files.slots||{})){const f=await cFileFrom(o);if(f)r.slots[k]=f}return r}
if(MRSN){
  document.documentElement.classList.add('in-app');
  const _ps=projSave;projSave=async function(){await _ps();mrsPush()};
  const _pb=proBoot;proBoot=async function(){
    let o=null;try{const j=MRSN.openProject();o=j?JSON.parse(j):null}catch(e){}
    if(o&&o.id){
      MRS_REV=+o.rev||0;MRS_CREATED=Date.now();let st={};try{st=JSON.parse(o.state||'{}')}catch(e){}
      try{const old=await pGet(o.id);let files=null;try{files=o.files?(typeof o.files==='string'?JSON.parse(o.files):o.files):null}catch(e){}
        let r=Object.assign({media:[],logo:null,slots:{},audio:null,sample:true,thumb:''},old||{},{id:o.id,name:o.name||'',updated:Date.now(),state:st});
        if(files&&(!old||!old.media||!old.media.length))r=await cRecordFromFiles(r,files);await pPut(r)}catch(e){}
      await projOpen(o.id,true);return}
    /* a new reel from the app: start a fresh project instead of reopening the last one */
    MRS_REV=0;MRS_CREATED=Date.now();curPid=newPid();try{localStorage.setItem('atelier-cur',curPid)}catch(e){}
    S.projName='';HIST.st=[snapS()];HIST.i=0;histUI();setTimeout(()=>{projSave()},800)};
  const _dl=deliver;deliver=async function(blob,name){
    try{const mime=blob.type||(name.endsWith('.gif')?'image/gif':name.endsWith('.png')?'image/png':name.endsWith('.zip')?'application/zip':'video/mp4');
      if(!MRSN.fileBegin(name))throw 0;const buf=new Uint8Array(await blob.arrayBuffer()),CH=393216;
      for(let i=0;i<buf.length;i+=CH){const sub=buf.subarray(i,i+CH);let s='';for(let j=0;j<sub.length;j+=8192)s+=String.fromCharCode.apply(null,sub.subarray(j,j+8192));if(!MRSN.fileChunk(btoa(s)))throw 0}
      MRSN.fileEnd(mime);msg(T_('m_saved')+' '+name)}
    catch(e){console.warn('export to phone',e);return _dl(blob,name)}};
}

/* ---------- web cloud ---------- */
const CL={on:false,fb:null,app:null,auth:null,db:null,st:null,user:null,unsub:[],docs:new Map(),ready:false,busy:false,again:false,phase:'off',last:0,err:'',
  dev:'',signedAt:0,noStorage:false,devices:[],outArm:0,settingsAt:0,baseSeen:false};
const CL_SDK='https://www.gstatic.com/firebasejs/11.0.2/';
const CL_PREF=['lang','theme','muted','sfxVol','lgShow','lgOver'];
function clMeta(){try{return JSON.parse(localStorage.getItem('mrs-sync-'+(CL.user?CL.user.uid:''))||'{}')}catch(e){return{}}}
function clMetaSet(m){try{localStorage.setItem('mrs-sync-'+(CL.user?CL.user.uid:''),JSON.stringify(m))}catch(e){}}
function clDev(){let d='';try{d=localStorage.getItem('mrs-device')||''}catch(e){}if(!d){d='w'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);try{localStorage.setItem('mrs-device',d)}catch(e){}}return d}
function clBrowser(){const u=navigator.userAgent;const b=/Edg\//.test(u)?'Edge':/Chrome\//.test(u)?'Chrome':/Firefox\//.test(u)?'Firefox':/Safari\//.test(u)?'Safari':'Browser';const o=/Windows/.test(u)?'Windows':/Mac OS/.test(u)?'macOS':/Android/.test(u)?'Android':/iPhone|iPad/.test(u)?'iOS':/Linux/.test(u)?'Linux':'';return b+(o?' · '+o:'')}
function clSetPhase(p,e){CL.phase=p;if(e)CL.err=String(e);if(p==='synced')CL.last=Date.now();clPaint()}

async function clBoot(){
  const cfg=window.MRS_FB;if(MRSN||!cfg||!cfg.apiKey||!cfg.projectId){CL.on=false;clPaint();return}
  try{
    const [A,U,F,ST]=await Promise.all(['firebase-app.js','firebase-auth.js','firebase-firestore.js','firebase-storage.js'].map(f=>import(CL_SDK+f)));
    CL.fb={A,U,F,ST};const c=Object.assign({},cfg);delete c.emulator;
    CL.app=A.initializeApp(c,'mrs');CL.auth=U.initializeAuth(CL.app,{persistence:[U.browserLocalPersistence,U.indexedDBLocalPersistence,U.browserSessionPersistence],popupRedirectResolver:U.browserPopupRedirectResolver});
    try{CL.db=F.initializeFirestore(CL.app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch(e){CL.db=F.getFirestore(CL.app)}
    try{CL.st=ST.getStorage(CL.app)}catch(e){CL.st=null}
    if(cfg.emulator){U.connectAuthEmulator(CL.auth,cfg.emulator.auth,{disableWarnings:true});F.connectFirestoreEmulator(CL.db,cfg.emulator.host,cfg.emulator.firestore);if(CL.st)ST.connectStorageEmulator(CL.st,cfg.emulator.host,cfg.emulator.storage)}
    CL.on=true;CL.dev=clDev();
    U.onAuthStateChanged(CL.auth,u=>clUser(u));
    U.getRedirectResult(CL.auth).catch(()=>{});
    addEventListener('online',()=>{clSetPhase('syncing');clSync()});addEventListener('offline',()=>clSetPhase('offline'));
    setInterval(()=>{if(CL.user)clSync()},30000);setInterval(clPrefPush,5000);
  }catch(e){console.warn('cloud unavailable',e);CL.on=false;CL.err=String(e)}
  clPaint()}

async function clUser(u){
  CL.unsub.forEach(f=>{try{f()}catch(e){}});CL.unsub=[];CL.docs.clear();CL.ready=false;CL.baseSeen=false;CL_PREF_LAST='';CL.devices=[];CL.user=u||null;
  if(!u){clSetPhase('off');return}
  const {F}=CL.fb,db=CL.db,base=F.doc(db,'users',u.uid);
  CL.signedAt=+(localStorage.getItem('mrs-signed-'+u.uid)||0);if(!CL.signedAt){CL.signedAt=Date.now();try{localStorage.setItem('mrs-signed-'+u.uid,String(CL.signedAt))}catch(e){}}
  clSetPhase(navigator.onLine?'syncing':'offline');
  /* projects */
  CL.unsub.push(F.onSnapshot(F.collection(db,'users',u.uid,'projects'),{includeMetadataChanges:true},snap=>{
    snap.docChanges().forEach(ch=>{if(ch.type==='removed')CL.docs.delete(ch.doc.id);else CL.docs.set(ch.doc.id,Object.assign({id:ch.doc.id,_pending:ch.doc.metadata.hasPendingWrites},ch.doc.data()))});
    snap.docs.forEach(d=>{const o=CL.docs.get(d.id);if(o)o._pending=d.metadata.hasPendingWrites});
    const first=!CL.ready;CL.ready=true;
    if(snap.metadata.hasPendingWrites||snap.metadata.fromCache)clSetPhase(navigator.onLine?'syncing':'offline');else if(!CL.busy)clSetPhase('synced');
    clSync(first)},e=>{console.warn('projects listener',e);clSetPhase('error',e.code||e)}));
  /* devices and remote sign-out */
  const dref=F.doc(db,'users',u.uid,'devices',CL.dev);
  try{const ex=await F.getDoc(dref).then(s=>s.exists()).catch(()=>true);const m={platform:'web',model:clBrowser(),appVersion:'web',lastSeen:F.serverTimestamp(),revoked:false};if(!ex)m.createdAt=F.serverTimestamp();
    await F.setDoc(dref,m,{merge:true});if(!ex)clLog('device_new',clBrowser())}catch(e){console.warn('device',e)}
  CL.unsub.push(F.onSnapshot(F.collection(db,'users',u.uid,'devices'),s=>{CL.devices=s.docs.map(d=>Object.assign({id:d.id},d.data()));
    const me=CL.devices.find(d=>d.id===CL.dev);if(me&&me.revoked)clEnded();clPaint()},()=>{}));
  CL.unsub.push(F.onSnapshot(base,s=>{const d=s.data()||{};CL.baseSeen=true;const at=d.signOutAllAt&&d.signOutAllAt.toMillis?d.signOutAllAt.toMillis():0;if(at>CL.signedAt)return clEnded();
    if(d.settings&&d.settingsAt&&d.settingsAt>CL.settingsAt){CL.settingsAt=d.settingsAt;clPrefApply(d.settings)}},()=>{}));
  clLog('signin','web');clPaint()}

async function clEnded(){if(!CL.user)return;const uid=CL.user.uid;try{localStorage.removeItem('mrs-signed-'+uid)}catch(e){}try{await CL.fb.U.signOut(CL.auth)}catch(e){}msg(T_('c_ended'))}
function clLog(type,detail){if(!CL.user)return;const {F}=CL.fb;F.addDoc(F.collection(CL.db,'users',CL.user.uid,'activity'),{type,detail:String(detail||''),device:clBrowser(),at:F.serverTimestamp()}).catch(()=>{})}

/* ---------- display preferences follow the account ---------- */
function clPrefSnap(){const o={};for(const k of CL_PREF)if(S[k]!==undefined)o[k]=S[k];return JSON.stringify(o)}
let CL_PREF_LAST='';
function clPrefPush(){if(!CL.user||!CL.ready||!CL.baseSeen)return;const s=clPrefSnap();if(s===CL_PREF_LAST)return;const first=!CL_PREF_LAST;CL_PREF_LAST=s;if(first&&CL.settingsAt)return;
  const {F}=CL.fb;CL.settingsAt=Date.now();F.setDoc(F.doc(CL.db,'users',CL.user.uid),{settings:JSON.parse(s),settingsAt:CL.settingsAt},{merge:true}).catch(()=>{})}
function clPrefApply(o){let ch=false;for(const k of CL_PREF)if(k in o&&S[k]!==o[k]){S[k]=o[k];ch=true}CL_PREF_LAST=clPrefSnap();if(!ch)return;try{save();applyTheme();applyLang();refresh();galDraw()}catch(e){}}

/* ---------- media in Storage, content-addressed ---------- */
async function clHash(f){const b=await crypto.subtle.digest('SHA-256',await f.arrayBuffer());return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('')}
const CL_URLS=(()=>{try{return JSON.parse(localStorage.getItem('mrs-media-urls')||'{}')}catch(e){return{}}})();
async function clUp(f){if(!f)return null;const h=await clHash(f),o={h,n:f.name||'file',t:f.type||'application/octet-stream',s:f.size||0,u:''};
  if(CL_URLS[h]){o.u=CL_URLS[h];return o}if(!CL.st||CL.noStorage)return o;
  const {ST}=CL.fb,r=ST.ref(CL.st,'users/'+CL.user.uid+'/media/'+h);
  try{o.u=await ST.getDownloadURL(r)}catch(e){try{await ST.uploadBytes(r,f,{contentType:/^(image|video|audio)\//.test(o.t)?o.t:'application/octet-stream'});o.u=await ST.getDownloadURL(r)}catch(e2){console.warn('storage',e2);CL.noStorage=true;return o}}
  CL_URLS[h]=o.u;try{localStorage.setItem('mrs-media-urls',JSON.stringify(CL_URLS))}catch(e){}return o}
async function clFiles(r){const files={media:[],logo:null,slots:{},audio:null};let bytes=0;
  for(const m of r.media||[]){const o=await clUp(m.file);if(o){o.mb=!!m.mb;files.media.push(o);bytes+=o.s}}
  if(r.logo){files.logo=await clUp(r.logo);if(files.logo)bytes+=files.logo.s}if(r.audio){files.audio=await clUp(r.audio);if(files.audio)bytes+=files.audio.s}
  for(const[k,f] of Object.entries(r.slots||{})){if(f){const o=await clUp(f);if(o){files.slots[k]=o;bytes+=o.s}}}return{files,bytes}}

/* ---------- the sync pass: compare this browser with the cloud, move what changed ---------- */
function clSync(first){if(!CL.user||!CL.ready)return;if(CL.busy){CL.again=true;return}CL.busy=true;clSyncRun(first).catch(e=>{console.warn('sync',e);clSetPhase(navigator.onLine?'error':'offline',e&&e.code||e)}).finally(()=>{CL.busy=false;if(CL.again){CL.again=false;setTimeout(clSync,300)}else if(navigator.onLine&&CL.phase!=='error'&&![...CL.docs.values()].some(d=>d._pending))clSetPhase('synced');clPaint()})}
async function clSyncRun(first){
  const meta=clMeta(),L=await pAll(),local=new Map(L.map(r=>[r.id,r]));let moved=0,pulled=0;
  for(const r of L){const m=meta[r.id],c=CL.docs.get(r.id),dirty=!m||r.updated>(m.su||0);
    if(!c){if(dirty){await clPush(r,meta,null);moved++}continue}
    if(c.deleted){if(dirty&&m&&r.updated>(m.su||0)&&(c.updated||0)<r.updated){await clConflict(r,meta)}if(r.id!==curPid){await pDel(r.id)}delete meta[r.id];continue}
    const crev=+c.rev||0,mrev=m?+m.rev||0:0;
    if(crev>mrev&&c.device!==CL.dev){if(dirty&&m)await clConflict(r,meta);await clPull(c,meta,r);pulled++;continue}
    if(dirty){await clPush(r,meta,c);moved++}}
  for(const c of CL.docs.values())if(!c.deleted&&!local.has(c.id)){await clPull(c,meta,null);pulled++}
  clMetaSet(meta);
  if(moved&&first)msg(T_('c_moved'));if(pulled&&!first)msg(T_('c_pulled'));
  if(pulled||moved)projList()}
async function clPush(r,meta,c){if(!navigator.onLine)return;const {F}=CL.fb,ref=F.doc(CL.db,'users',CL.user.uid,'projects',r.id);
  const {files,bytes}=await clFiles(r),m=meta[r.id];
  const body={name:String(r.name||'').slice(0,200),tpl:(r.state&&r.state.tpl)||'',tplName:(TN[r.state&&r.state.tpl]||{en:['']}).en[0],updated:r.updated||Date.now(),created:(c&&c.created)||r.updated||Date.now(),
    thumb:r.thumb&&r.thumb.length<120000?r.thumb:'',state:JSON.stringify(r.state||{}),sample:!!r.sample,bytes,files,device:CL.dev,deleted:false};
  let out=0;
  await F.runTransaction(CL.db,async tx=>{const s=await tx.get(ref);const cur=s.exists()?s.data():null,crev=cur?+cur.rev||0:0;
    if(cur&&crev>(m?+m.rev||0:0)&&cur.device!==CL.dev){out=-1;return}
    out=crev+1;tx.set(ref,Object.assign(body,{rev:out}))});
  if(out>0)meta[r.id]={rev:out,su:r.updated}}
async function clConflict(r,meta){const id=newPid(),copy=Object.assign({},r,{id,name:(r.name||'')+' ('+T_('c_conflict')+')',updated:Date.now()});await pPut(copy);await clPush(copy,meta,null);msg(T_('c_conflictMsg'));clLog('sync_conflict',r.name||'')}
async function clPull(c,meta,old){let st={};try{st=JSON.parse(c.state||'{}')}catch(e){}
  let r={id:c.id,name:c.name||'',updated:+c.updated||Date.now(),thumb:c.thumb||'',state:st,sample:c.sample!==false&&!(c.files&&c.files.media&&c.files.media.length),media:[],logo:null,slots:{},audio:null};
  const keepOld=old&&old.media&&old.media.length&&c.files&&c.files.media&&old.media.length===c.files.media.length&&!c.files.media.some(o=>!o.u);
  if(keepOld){r.media=old.media;r.logo=old.logo;r.slots=old.slots||{};r.audio=old.audio;r.sample=false}else r=await cRecordFromFiles(r,c.files);
  if(!r.media.length&&old&&old.media&&old.media.length&&c.files&&c.files.media&&c.files.media.length){r.media=old.media;r.sample=false}
  await pPut(r);meta[c.id]={rev:+c.rev||0,su:r.updated};
  if(c.id===curPid&&!projBusy)await projOpen(c.id,true)}
/* local deletes from the projects dialog go to the cloud too */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#projDlg [data-pa="del"]');if(!b||b.dataset.arm!=='1'||!CL.user)return;const id=b.dataset.id;if(id===curPid)return;
  const {F}=CL.fb;F.setDoc(F.doc(CL.db,'users',CL.user.uid,'projects',id),{deleted:true,updated:Date.now(),device:CL.dev,rev:F.increment(1)},{merge:true}).catch(()=>{});
  const m=clMeta();delete m[id];clMetaSet(m);clLog('project_deleted',id)},true);
if(!MRSN){const _ps2=projSave;projSave=async function(){await _ps2();if(CL.user)setTimeout(clSync,200)}}

/* ---------- account and sync status in the projects dialog ---------- */
function clStyle(){if(document.getElementById('clCss'))return;const s=document.createElement('style');s.id='clCss';s.textContent=`
.cbox{display:grid;gap:10px;padding:12px 14px;border-radius:14px;background:var(--canvas);font-size:12px;color:var(--t2)}
.cbox .crow{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.cbox b{color:var(--t1);font-weight:600;font-size:13px}
.cbox img.cav{width:28px;height:28px;border-radius:50%;object-fit:cover}.cbox .cgrow{flex:1;min-width:0}
.cbox input{height:30px;border:0;border-radius:10px;padding:0 10px;background:var(--panel);color:var(--t1);font-size:12px;min-width:0;flex:1}
.cbox .pbtn{width:auto}.cbox .cdev{display:flex;justify-content:space-between;gap:8px;color:var(--t3)}.cbox .cdev button{border:0;background:none;color:var(--t2);font-size:11px;text-decoration:underline;cursor:pointer}
.cdot{width:7px;height:7px;border-radius:50%;display:inline-block;background:var(--t3);flex:none}.cdot.synced{background:#3fbf7f}.cdot.syncing{background:#5aa8ff;animation:cpulse 1s infinite alternate}.cdot.offline{background:#e0a030}.cdot.error{background:#e0505a}
@keyframes cpulse{to{opacity:.3}}`;document.head.appendChild(s)}
function clPaint(){clStyle();const pb=document.getElementById('projB');if(pb&&!document.getElementById('cDot')){const d=document.createElement('span');d.id='cDot';d.className='cdot';pb.appendChild(d)}
  const dot=document.getElementById('cDot');if(dot){dot.className='cdot '+(CL.user?(navigator.onLine?CL.phase:'offline'):'');dot.hidden=!CL.user;dot.title=CL.user?T_('c_'+(navigator.onLine?CL.phase:'offline')):''}
  const box=document.getElementById('cloudBox');if(!box)return;const esc=s=>String(s||'').replace(/[<&"]/g,c=>({'<':'&lt;','&':'&amp;','"':'&quot;'}[c]));
  if(MRSN){box.hidden=true;return}
  if(!CL.on){box.innerHTML=`<div class="crow"><b>${T_('c_title')}</b></div><div>${T_(window.MRS_FB?'c_unavail':'c_local')}</div>`;return}
  if(!CL.user){box.innerHTML=`<div class="crow"><b>${T_('c_title')}</b></div><div>${T_('c_local')}</div>
    <div class="crow"><button type="button" class="pbtn acc" id="cGoogle">${T_('c_google')}</button></div>
    <div class="crow" style="color:var(--t3)">${T_('c_or')}</div>
    <div class="crow"><input id="cEmail" type="email" autocomplete="username" placeholder="${T_('c_email')}"><input id="cPass" type="password" autocomplete="current-password" placeholder="${T_('c_pass')}"></div>
    <div class="crow"><button type="button" class="pbtn" id="cIn">${T_('c_in')}</button><button type="button" class="pbtn" id="cUp">${T_('c_up')}</button><span id="cMsg" style="color:#e0505a"></span></div>`;return}
  const u=CL.user,ph=navigator.onLine?CL.phase:'offline',loc=S.lang==='ar'?'ar':'en';
  box.innerHTML=`<div class="crow">${u.photoURL?`<img class="cav" alt="" src="${esc(u.photoURL)}">`:''}<div class="cgrow"><b>${esc(u.displayName||u.email||'')}</b><div>${esc(u.email||'')}</div></div><span class="cdot ${ph}"></span><span>${T_('c_'+ph)}</span></div>
    ${CL.last?`<div style="color:var(--t3)">${T_('c_last')}: ${new Date(CL.last).toLocaleTimeString(loc,{timeStyle:'short'})}</div>`:''}${CL.noStorage?`<div style="color:var(--t3)">${T_('c_noMedia')}</div>`:''}
    <div><b style="font-size:12px">${T_('c_devices')}</b></div>${CL.devices.filter(d=>!d.revoked).map(d=>`<div class="cdev"><span>${esc(d.model||d.platform)}${d.id===CL.dev?' · '+T_('c_this'):''}</span>${d.id===CL.dev?'':`<button type="button" data-crev="${esc(d.id)}">${T_('c_revoke')}</button>`}</div>`).join('')}
    <div class="crow"><button type="button" class="pbtn" id="cOut">${T_('c_out')}</button><button type="button" class="pbtn" id="cOutAll">${T_(CL.outArm?'c_outAllSure':'c_outAll')}</button></div>`}
document.addEventListener('click',async e=>{const t=e.target;if(!t.closest||!t.closest('#cloudBox'))return;if(!CL.on)return;const {U,F}=CL.fb;const mm=s=>{const el=document.getElementById('cMsg');if(el)el.textContent=s};
  if(t.closest('#cGoogle')){const p=new U.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});try{await U.signInWithPopup(CL.auth,p)}catch(err){if(err&&/popup/.test(err.code||'')){try{await U.signInWithRedirect(CL.auth,p)}catch(e2){mm(T_('c_err_pop'))}}else if(err&&err.code!=='auth/cancelled-popup-request')mm(T_('c_err'))}return}
  if(t.closest('#cIn')||t.closest('#cUp')){const em=(document.getElementById('cEmail')||{}).value||'',pw=(document.getElementById('cPass')||{}).value||'';
    try{if(t.closest('#cUp'))await U.createUserWithEmailAndPassword(CL.auth,em.trim(),pw);else await U.signInWithEmailAndPassword(CL.auth,em.trim(),pw)}catch(err){mm(T_('c_err'))}return}
  if(t.closest('#cOut')){clLog('signout','web');try{localStorage.removeItem('mrs-signed-'+CL.user.uid)}catch(e){}await U.signOut(CL.auth);return}
  if(t.closest('#cOutAll')){if(!CL.outArm){CL.outArm=1;clPaint();setTimeout(()=>{CL.outArm=0;clPaint()},3000);return}CL.outArm=0;clLog('signout_all','web');
    await F.setDoc(F.doc(CL.db,'users',CL.user.uid),{signOutAllAt:F.serverTimestamp()},{merge:true}).catch(()=>{});return}
  const rv=t.closest('[data-crev]');if(rv){await F.setDoc(F.doc(CL.db,'users',CL.user.uid,'devices',rv.dataset.crev),{revoked:true},{merge:true}).catch(()=>{});clLog('device_revoked',rv.dataset.crev)}});
{const _pd=projDlg;projDlg=function(open){const r=_pd(open);const d=document.getElementById('projDlg');if(d&&!document.getElementById('cloudBox')){const b=document.createElement('div');b.id='cloudBox';b.className='cbox';const hd=d.querySelector('.phd');if(hd)hd.after(b)}clPaint();return r}}
setTimeout(()=>clBoot(),0);
