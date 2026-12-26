/* ======================================================================
   Native shell. The Android app draws its whole interface itself; in it
   this page is only the artboard. The page tells the app what it can
   change (state, the controls of the open tool, media, export progress)
   through MRSNative.emit(type, json), and the app answers through NAT.*.
   Nothing here runs in the browser version.
   ====================================================================== */
const NATIVE=!!(MRSN&&typeof MRSN.emit==='function');
/* the template catalogue, also used at build time for the app's library */
function natCatalog(){const it=[...CUST().map(id=>[id,'mine']),...CATS.flatMap(c=>inCat(c[0]).filter(id=>TPL[id]).map(id=>[id,c[0]]))];
  return{cats:CATS.map(c=>({k:c[0],en:c[1],ar:c[2]})),sizes:SIZES.filter(z=>z.k!=='149').map(z=>({k:z.k,n:z.n,w:z.w,h:z.h})),
    dirs:Object.keys(ND).map(k=>({k,en:L.en['nd_'+k],ar:L.ar['nd_'+k]})),
    items:it.map(([id,k])=>{const T=TPL[id],z=SIZES.find(x=>x.k===(T.sec?'149':T.sz||'916'))||SIZES[0],n=tplNeed(id);
      return{id,c:k,en:TN[id].en,ar:TN[id].ar,r:z.n,w:z.w,h:z.h,need:n,scene:!!IMGMAP[id]&&n===0,logo:!!(T.logo||T.ls)}})}}
if(NATIVE){
  const H=document.documentElement;H.classList.add('nat');
  {const st=document.createElement('style');st.textContent=`html.nat,html.nat body{background:transparent!important;overflow:hidden!important;height:100%;margin:0;touch-action:none;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
html.nat body>*:not(.app){display:none!important}
html.nat .app{position:fixed;inset:0;display:block!important;padding:0!important;height:auto!important}
html.nat .app>*:not(.center),html.nat .center>*:not(.art),html.nat .art>*:not(.stage),html.nat #empty{display:none!important}
html.nat .center,html.nat .art,html.nat .stage{position:absolute!important;inset:0!important;margin:0!important;padding:0!important;width:auto!important;height:auto!important;display:block!important;background:none!important;box-shadow:none!important}
html.nat #cv{position:absolute;inset:0;margin:auto;max-width:none;max-height:none;border-radius:14px;touch-action:none}`;document.head.appendChild(st)}
  /* wording for a phone, not a browser */
  Object.assign(L.ar,{elHint:'اضغط على أي نص أو صورة في المعاينة ثم اسحبها. الحجم والكلمات من الشريط الذي يظهر تحتها.',builderHelp:'اختر مشهداً لتعديله. المعاينة تتحدّث مباشرة، والقوالب تُحفظ على هذا الجهاز.',ufNote:'TTF أو OTF أو WOFF — اختر عدة ملفات معاً لإضافة كل أوزان العائلة. الخطوط تبقى على هذا الجهاز لكل المشاريع.',outNote:'فيديو H.264 مع صوت AAC عند تشغيل الصوت.',m_gifFail:'تعذّر تصدير GIF.',m_nobrowser:'تعذّر تصدير الفيديو على هذا الجهاز.',rstDone:'تمت إعادة كل الإعدادات إلى الافتراضي.'});
  Object.assign(L.en,{elHint:'Tap a text or photo on the preview, then drag it. Size and wording are in the bar that appears below.',builderHelp:'Pick a scene to edit it. The preview updates as you go; templates are saved on this device.',ufNote:'TTF, OTF or WOFF — pick several files at once to add every weight. Fonts stay on this device for all projects.',outNote:'H.264 video with AAC sound when sound is on.',m_gifFail:'GIF export failed.',m_nobrowser:'The video could not be exported on this device.',rstDone:'All settings are back to default.'});
  const emit=(t,o)=>{try{MRSN.emit(t,o===undefined?'':typeof o==='string'?o:JSON.stringify(o))}catch(e){}};
  const N={tool:'',sent:{},dirty:0,t:0,sheet:null,exp:null,done:false,cancel:false,base:'',fresh:false,ready:false,sel:''};
  const once=(k,o)=>{const j=JSON.stringify(o);if(N.sent[k]===j)return;N.sent[k]=j;emit(k,j)};

  /* ---------- the artboard fills the view ---------- */
  const fit=()=>{const w=innerWidth,h=innerHeight;if(!w||!h||!cv.width)return;const k=Math.min(w/cv.width,h/cv.height);cv.style.width=Math.floor(cv.width*k)+'px';cv.style.height=Math.floor(cv.height*k)+'px'};
  addEventListener('resize',fit);{const _s=sizeCanvas;sizeCanvas=function(){_s.apply(this,arguments);fit()}}

  /* ---------- a stable address for every control ---------- */
  const attrSel=el=>{if(el.id)return'#'+el.id;const a=[...el.attributes].filter(x=>/^data-/.test(x.name)&&!/^data-(t|tpl|ph|sig)$/.test(x.name)).map(x=>`[${x.name}="${x.value.replace(/["\\]/g,'\\$&')}"]`).join('');return a||''};
  let nrN=0;
  const ref=el=>{let s=attrSel(el);if(s&&document.querySelectorAll(s).length===1)return s;
    for(let p=el.parentElement;p&&s;p=p.parentElement){const q=attrSel(p);if(q){const r=q+' '+s;if(document.querySelectorAll(r).length===1)return r}}
    if(!el.dataset.nr)el.dataset.nr=++nrN;return`[data-nr="${el.dataset.nr}"]`};
  const at=r=>{try{return document.querySelector(r)}catch(e){return null}};
  const on=el=>el.getAttribute('aria-pressed')==='true';
  const txt=el=>(el?el.textContent:'').replace(/\s+/g,' ').trim();
  const hid=(el,root)=>{for(let p=el;p&&p!==root;p=p.parentElement)if(p.hidden&&!(p.classList&&p.classList.contains('sb')))return true;return false};
  const jpg=(c,q)=>{try{return c&&c.width?c.toDataURL('image/jpeg',q||.72):''}catch(e){return''}};
  const png=c=>{try{return c&&c.width?c.toDataURL('image/png'):''}catch(e){return''}};

  /* ---------- controls -> plain data ---------- */
  const btn=b=>({r:ref(b),l:txt(b)||b.getAttribute('aria-label')||b.title||'',on:on(b),acc:b.classList.contains('acc'),off:!!b.disabled});
  function ctl(el,lab,hint){ /* one control (el is an input, a select or a group) */
    const base=o=>Object.assign({l:lab||''},hint&&hint.length>1?{hint}:{},o);
    if(el.matches('.sw')){const i=el.querySelector('input[type=color]');return base({y:'color',r:ref(i),v:i.value,tx:txt(el.querySelector('code'))})}
    if(el.matches('.seg')){const b=[...el.querySelectorAll('button')];if(b.length===2&&(b[0].dataset.ck||b[0].dataset.ek)&&b[0].dataset.v==='1'&&b[1].dataset.v==='0')return base({y:'toggle',r:ref(b[0]),x:ref(b[1]),on:on(b[0])})}
    if(el.matches('.seg,.chips'))return base({y:el.matches('.chips')?'chips':'seg',o:[...el.querySelectorAll('button')].filter(b=>!b.hidden).map(btn)});
    if(el.matches('.bzs'))return base({y:'chips',o:[...el.querySelectorAll('button')].map(btn)});
    if(el.matches('.sws'))return base({y:'sw',o:[...el.querySelectorAll('button')].map(b=>({r:ref(b),c:b.dataset.bgc,on:on(b)}))});
    if(el.matches('.lkimgs'))return{y:'imgs'};
    if(el.matches('.slotw')){const i=el.querySelector('input[type=file]'),x=el.querySelector('[data-slotx]');return base({y:'file',r:ref(i),acc:i.accept||'',b:txt(i.closest('.pbtn')),th:png(el.querySelector('canvas')),x:x&&!x.hidden?ref(x):''})}
    if(el.matches('input[type=range]')){const o=el.parentElement.querySelector('.val,output');return base({y:'range',r:ref(el),v:+el.value,min:+el.min,max:+el.max,st:+el.step||1,tx:txt(o)||el.value})}
    if(el.matches('input[type=color]'))return base({y:'color',r:ref(el),v:el.value,tx:el.value});
    if(el.matches('input[type=checkbox]'))return base({y:'check',r:ref(el),on:el.checked});
    if(el.matches('input[type=text],input[type=search]'))return base({y:'text',r:ref(el),v:el.value,ph:el.placeholder||''});
    if(el.matches('select')){const o=[...el.options].map(x=>[x.value,x.textContent]);return base({y:'select',r:ref(el),v:el.value,o})}
    if(el.matches('input[type=file]'))return base({y:'file',r:ref(el),acc:el.accept||'',multi:el.multiple,b:txt(el.closest('.pbtn')),pri:!!el.closest('.acc')});
    if(el.matches('button'))return base(Object.assign({y:el.classList.contains('lnk')?'link':'btn'},btn(el),lab?{b:txt(el),l:lab}:{b:txt(el)}));
    return null}
  const ATOM='.sw,.seg,.chips,.bzs,.sws,.lkimgs,.slotw,input,select,button';
  function row(el,out){const lb=el.querySelector('label'),i=lb&&lb.querySelector('i'),hint=i?txt(i):'',inl=lb&&lb.querySelector('input[type=checkbox]');
    let lab=lb?txt(lb):'';if(hint)lab=lab.slice(0,lab.length-hint.length).trim();
    if(inl){[...el.querySelectorAll('label')].forEach(l=>{const c=l.querySelector('input');if(c)out.push({y:'check',r:ref(c),l:txt(l),on:c.checked})});el.querySelectorAll(':scope>button').forEach(b=>out.push(ctl(b)));return}
    const list=[];const walk=n=>{for(const c of n.children){if(c.hidden||c===lb)continue;if(c.matches(ATOM)){const o=ctl(c,list.length?'':lab,list.length?'':hint);if(o)list.push(o)}else walk(c)}};walk(el);
    out.push(...list)}
  function nodes(box,out){for(const el of box.children){if(el.hidden)continue;
      if(el.matches('.row,.tedr')){row(el,out);continue}
      if(el.matches('p.note,.note')){const b=[...el.querySelectorAll('button')].filter(x=>!x.hidden),c=el.cloneNode(true);c.querySelectorAll('button').forEach(x=>x.remove());const t=txt(c);if(t)out.push({y:'note',l:t});b.forEach(x=>out.push(ctl(x)));continue}
      if(el.matches('.ratios')){out.push({y:'ratio',o:[...el.querySelectorAll('button')].map(b=>{const z=SIZES.find(s=>s.k===b.dataset.k);return{r:ref(b),l:z.n,on:on(b),w:z.w,h:z.h}})});continue}
      if(el.matches('.two,.tedf')){const o=[...el.children].filter(x=>!x.hidden);if(o.some(x=>x.querySelector('input[type=file]')))o.forEach(x=>out.push(ctl(x.querySelector('input[type=file]')||x)));else out.push({y:'btns',o:o.filter(x=>x.matches('button')).map(btn)});continue}
      if(el.matches('.lab2')){out.push({y:'head',l:txt(el)});continue}
      if(el.matches('.snd')){if(txt(el.children[0]))out.push({y:'snd',l:txt(el.children[0]),tx:txt(el.children[1])});continue}
      if(el.matches('.sug')){const b=el.querySelector('button');out.push({y:'sug',l:txt(el.children[0]),r:ref(b),b:txt(b)});continue}
      if(el.matches('.libs')){out.push({y:'libs',o:[...el.children].map(b=>({r:ref(b),l:txt(b.querySelector('b')),s:txt(b.querySelector('i')),on:on(b),sg:!!b.querySelector('.sg')}))});continue}
      if(el.matches('.stats')){out.push({y:'stats',o:[...el.children].map(d=>({v:txt(d.querySelector('b')),l:txt(d.querySelector('span'))}))});continue}
      if(el.matches('.scns')){out.push({y:'scenes',o:[...el.children].map(s=>({r:ref(s),l:txt(s.querySelector('span')),s:txt(s.querySelector('i')),on:on(s),a:[...s.querySelectorAll('[data-sa]')].map(b=>({k:b.dataset.sa,r:ref(b)}))}))});continue}
      if(el.matches('.bbl')){out.push({y:'boards',o:[...el.children].map(s=>({r:ref(s),l:txt(s.querySelector('span')),cur:s.getAttribute('aria-current')==='true',t:ref(s.querySelector('[data-bbt]')),on:on(s.querySelector('[data-bbt]')),up:ref(s.querySelector('[data-bbm=up]')),dn:ref(s.querySelector('[data-bbm=down]'))}))});continue}
      if(el.matches('.uflist')){if(!el.querySelector('.uff')){nodes(el,out);continue}out.push({y:'fonts',o:[...el.querySelectorAll('.uff')].map(f=>({l:txt(f.querySelector('b')),w:[...f.querySelectorAll('.ufw>span')].map(s=>({l:txt(s).replace('×','').trim(),x:ref(s.querySelector('button'))}))}))});continue}
      if(el.matches('.bar2')){const b=el.querySelector('button');out.push({y:'head',l:txt(el.children[0]),r:b&&!b.hidden?ref(b):'',b:b?txt(b):''});continue}
      if(el.matches('span.pbtn')){const f=el.querySelector('input[type=file]');if(f)out.push(ctl(f));continue}
      if(el.matches(ATOM)){const o=ctl(el);if(o)out.push(o);continue}
      if(el.matches('canvas,h3,.phd,video,img'))continue;
      if(el.children.length>1&&[...el.children].every(b=>b.matches('button'))){out.push({y:'acts',o:[...el.children].filter(b=>!b.hidden).map(btn)});continue}
      if(el.children.length)nodes(el,out);else{const t=txt(el);if(t)out.push({y:'note',l:t})}}
    return out}
  const toolOf=s=>{const k=s.querySelector('[data-sec]').dataset.sec,p=s.closest('#rcomp,#ranim,#rout').id;
    if(p==='rout')return'out';if(p==='ranim')return/^(sound|lib|sfx)/.test(k)?'sound':'motion';
    if(k==='bg'||/^brand_(colour|kit)$/.test(k))return'color';if(/^brand_(slots|lgplace|lgfx)$/.test(k))return'logo';if(k==='fonts')return'text';
    if(/^(tpl|ratio|builder|ntx|ls|finish)/.test(k)||k==='brand_els')return'scene';return'text'};
  const secsAll=()=>['rcomp','ranim','rout'].flatMap(i=>{const b=$(i);return b?[...b.querySelectorAll('section.sec')].filter(s=>!hid(s,b)):[]});
  const tools=()=>{const t={};secsAll().forEach(s=>{t[toolOf(s)]=1});t.logo=1;return Object.keys(t)};
  function panel(tool){const secs=secsAll().filter(s=>toolOf(s)===tool).map(s=>{const h=s.querySelector('.sh'),k=h.dataset.sec;return{k,t:txt(h),open:!closed.has(k),n:nodes(s.querySelector('.sb'),[])}}).filter(s=>s.n.length&&s.k!=='tpl'&&!(isLg(S.tpl)&&tool==='sound'));
    if(tool==='logo'){const th=document.querySelector('#lsLogo .lgth canvas');secs.unshift({k:'logo_file',t:T_('f_logo'),open:true,n:[{y:'logo',l:txt(document.querySelector('#lsLogo .lst b')),s:txt(document.querySelector('#lsLogo .lst small')),th:png(th),r:'#lsLogoFile',b:T_('lsUpBtn'),x:$('lsLogoX')&&!$('lsLogoX').hidden?'#lsLogoX':''}]})}
    return{tool,lg:isLg(S.tpl)?T_('lgSilent'):'',secs}}

  /* ---------- state ---------- */
  function state(){const n=TN[S.tpl]?TN[S.tpl][S.lang]:[S.tpl,''],z=size();
    return{id:curPid||'',name:S.projName||'',tpl:S.tpl,tn:n[0],td:n[1]||'',cust:!!custDef(S.tpl),playing,n:TL.length,fps:S.fps,r:z.n,w:z.w,h:z.h,muted:!!S.muted,lg:isLg(S.tpl),undo:HIST.i>0,redo:HIST.i<HIST.st.length-1,
      need:tplNeed(S.tpl),own:tplOwn(S.tpl),cnt:media.length,sample:!!isSample,info:txt($('mcount')),edit:S.elEdit!==false,tools:tools(),lang:S.lang,res:+S.res||1080,qual:S.qual||'std',batch:S.batch||[]}}
  const mediaOut=()=>({sample:!!isSample,cap:medCap(),items:media.map((m,i)=>({i,th:m.thumb||'',vid:m.kind==='vid',mb:!!m.mb}))});
  function imgsOut(){const box=$('lkImgs');if(!box||!imgItems().length)return[];return[...box.querySelectorAll('.lkt')].map(t=>{const k=t.dataset.k,im=t.querySelector('img');return{k,th:im?im.getAttribute('src')||'':jpg(t.querySelector('canvas'),.7),own:t.classList.contains('own'),off:t.classList.contains('off'),m:k.startsWith('m:')?+k.slice(2):-1}})}
  function sheetOut(){const k=N.sheet;if(!k)return null;const med=k==='media',d=$(med?'edDlg':'tedDlg');if(!d||d.hidden)return null;if(med&&$('edCv')&&$('edCv').width!==432){$('edCv').width=432;edPrev()}const box=med?d.querySelector('.pbox'):d.querySelector('.tedctl');
    const hide=new Set(['#tedOk','#tedX','[data-ex]']);const o=nodes(box,[]).map(x=>x.y==='btns'?Object.assign(x,{o:x.o.filter(b=>!hide.has(b.r)&&!/data-ex/.test(b.r))}):x).filter(x=>!hide.has(x.r)&&!(x.y==='btns'&&!x.o.length));
    return{kind:k,t:T_(med?'ed_t':'tedT'),n:o,pv:med?jpg($('edCv'),.75):jpg($('tedCv'),.75)}}
  const mark=b=>{N.dirty|=b;if(!N.t&&N.ready)N.t=setTimeout(flush,50)};
  function flush(){N.t=0;const d=N.dirty;N.dirty=0;try{
    if(d&1)once('state',state());if(d&2)once('media',mediaOut());if(d&8)once('imgs',imgsOut());
    if((d&4)&&N.tool)once('panel',panel(N.tool));if((d&16)&&N.sheet)once('sheet',sheetOut())}catch(e){console.warn('native',e)}}
  const after=(f,b)=>function(){const r=f.apply(this,arguments);mark(b);return r};
  sync=after(sync,13);thumbs=after(thumbs,11);slotUI=after(slotUI,13);chapters=after(chapters,5);updMeta=after(updMeta,1);syncSound=after(syncSound,5);histUI=after(histUI,1);setPlay=after(setPlay,1);
  ufUI=after(ufUI,4);edPrev=after(edPrev,16);tedPrev=after(tedPrev,16);lsLogoUI=after(lsLogoUI,4);lsChanged=after(lsChanged,4);custChanged=after(custChanged,5);
  msg=function(t){const el=$('msg');if(el)el.textContent=t;if(t)emit('msg',{t:String(t)})};
  {let lt0=0;const _o=onDraw;onDraw=function(){_o();const t=performance.now();if(playing&&t-lt0<70)return;lt0=t;emit('f',frame+'/'+TL.length)}}

  /* ---------- smooth playback on slower phones ----------
     Frame rate is measured while playing. A template the phone can't draw at its own rate plays on a
     smaller canvas; paused frames and every export keep the full size. */
  {const Q=[1,.72,.55,.42],LV={};let n=0,t0=0,tl=0,key='';
   const id=()=>S.tpl+'|'+S.size;
   const apply=()=>{const z=size(),q=playing&&!busy?Q[LV[id()]||0]:1,w=Math.round(z.w/2*q),h=Math.round(z.h/2*q);if(cv.width===w&&cv.height===h)return false;cv.width=w;cv.height=h;fit();return true};
   const _d=draw;draw=function(){
     if(!busy)apply();_d.apply(this,arguments);
     if(!playing||busy){n=0;return}
     const t=performance.now();
     if(key!==id()||t-tl>700){key=id();n=0;t0=t+400}tl=t;   /* skip the first moment: pictures and caches are loading */
     if(t<t0)return;
     if(!n){t0=t;n=1;return}n++;
     if(t-t0<900)return;
     const rate=(n-1)*1000/(t-t0);n=0;
     if(rate<S.fps*.85&&(LV[key]||0)<Q.length-1)LV[key]=(LV[key]||0)+(rate<S.fps*.5&&(LV[key]||0)<Q.length-2?2:1)};
   const _p=setPlay;setPlay=function(){const r=_p.apply(this,arguments);if(!busy&&apply())draw();return r}}

  /* ---------- on-canvas editing: the app shows the tools ---------- */
  elBarShow=function(show){const h=show?elSel():null,j=h?JSON.stringify({key:h.key,t:h.text,img:h.key.includes('#img')}):'';if(j===N.sel)return;N.sel=j;emit('sel',j||'{}')};
  elEditText=function(h){if(!h||h.key.includes('#img'))return;emit('edit',{key:h.key,t:h.text,orig:h.orig||h.text})};

  /* ---------- export ---------- */
  new MutationObserver(()=>{if(N.exp)emit('prog',{p:parseFloat($('pg').style.width)||0})}).observe($('pg'),{attributes:true,attributeFilter:['style']});
  {const _d=deliver;deliver=async function(b,n){N.done=true;return _d.apply(this,arguments)};
   const _k=seekFor;seekFor=async function(i){if(N.cancel&&busy)throw new Error('cancel');return _k.apply(this,arguments)}}

  /* ---------- video: the page's own encoder when the phone gives it one, else the phone's encoder through the app ---------- */
  if(!window.VideoEncoder)window.VideoEncoder={isConfigSupported:async()=>({supported:false})};
  const b64=async b=>{const u=await new Promise((r,x)=>{const f=new FileReader();f.onload=()=>r(f.result);f.onerror=x;f.readAsDataURL(b)});return u.slice(u.indexOf(',')+1)};
  async function phoneMP4(c,g,z){const QB={std:1,high:1.6,max:2.6}[S.qual]||1,br=Math.round(Math.min(60e6,Math.max(6e6,14e6*QB*z.w*z.h/2073600)));
    if(!MRSN.encBegin||!MRSN.encBegin(z.w,z.h,S.fps,br))throw new Error('codec');
    try{if(hasAudio()){const mx=await mixAudio(TL.length/S.fps,48000),a=mx.getChannelData(0),b=mx.numberOfChannels>1?mx.getChannelData(1):a,n=a.length,CH=48000;
        for(let i=0;i<n;i+=CH){const m=Math.min(CH,n-i),p=new Int16Array(m*2);for(let j=0;j<m;j++){p[j*2]=Math.max(-1,Math.min(1,a[i+j]))*32767;p[j*2+1]=Math.max(-1,Math.min(1,b[i+j]))*32767}if(!MRSN.encAudio(await b64(new Blob([p.buffer]))))throw new Error('audio')}}
      for(let i=0;i<TL.length;i++){await seekFor(i);render(g,z.w,z.h,i);const j=await new Promise(r=>c.toBlob(r,'image/jpeg',.96));if(!MRSN.encFrame(await b64(j)))throw new Error('frame');
        $('pg').style.width=(96*(i+1)/TL.length)+'%';await new Promise(r=>setTimeout(r,0))}
      const u=MRSN.encEnd();if(!u)throw new Error('mux');const r=await fetch(u);return new Blob([await r.arrayBuffer()],{type:'video/mp4'})}
    catch(e){try{MRSN.encAbort()}catch(_){}throw e}}
  {const _e=encodeMP4;encodeMP4=async function(c,g,z){try{return await _e.apply(this,arguments)}catch(e){if(e&&e.message==='cancel')throw e;console.warn('phone encoder',e&&e.message);return phoneMP4(c,g,z)}}}

  /* ---------- files handed over by the app ---------- */
  const files=async l=>(await Promise.all((l||[]).map(cFileFrom))).filter(Boolean);

  /* ---------- projects ---------- */
  /* the sound a template brings along is not an edit */
  const sig=()=>{const o=JSON.parse(snapS());if(o.sndMode!=='lib'){delete o.lib;delete o.aStart}return JSON.stringify(o)};
  const userMade=()=>!isSample||!!logoFile||!!audFile||Object.keys(SLOT_F).length>0||sig()!==N.base;
  {const _ps=projSave;projSave=async function(){if(!N.opened||N.fresh&&!userMade())return;N.fresh=false;return _ps.apply(this,arguments)}}
  const flushSave=async()=>{if(!curPid)return;clearTimeout(projT);if(!N.fresh||userMade()){await projSave();clearTimeout(MRS_T);try{MRSN.saveProject(mrsRecord());if(MRS_REV>=0)MRS_REV++}catch(e){}}};
  function blank(o){projBusy=true;try{const keep={};['lang','theme','muted','v','custom','sfxOffV'].forEach(k=>{if(k in S)keep[k]=S[k]});pauseVids();stopAudio();
      Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,JSON.parse(JSON.stringify(DEF)),keep);S.ls=JSON.parse(JSON.stringify(LSD));S.projName=o.name||(TN[o.tpl]?TN[o.tpl][S.lang][0]:'');
      Object.keys(MKS).forEach(k=>delete MKS[k]);Object.keys(SLOT).forEach(k=>delete SLOT[k]);Object.keys(SLOT_F).forEach(k=>delete SLOT_F[k]);Object.keys(PHO).forEach(k=>delete PHO[k]);
      SELK=null;isSample=true;aud=null;audFile=null;audName='';logoImg=null;logoName='';logoFile=null;curPid=newPid();MRS_REV=0;MRS_CREATED=Date.now();
      const id=TPL[o.tpl]?o.tpl:S.tpl;if(S.tpl===id)S.tpl=Object.keys(TPL).find(k=>k!==id);loadSamples();sizeCanvas();blurKeyBump();pick(id);chapters();refresh();lsLogoUI();frame=0;
    }finally{projBusy=false;clearTimeout(HIST.t);HIST.st=[snapS()];HIST.i=0;histUI();N.base=sig();N.fresh=true}}

  /* iPhone: files kept as Blobs in IndexedDB could not be read after the app was reopened,
     so their bytes are stored instead and turned back into files when a project is read */
  if(MRSN.platform&&MRSN.platform()==='ios'){
    const walk=async(v,fn)=>{if(Array.isArray(v))return Promise.all(v.map(x=>walk(x,fn)));const h=await fn(v);if(h!==undefined)return h;
      if(v&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype){const o={};for(const k in v)o[k]=await walk(v[k],fn);return o}return v};
    const put=pPut,get=pGet,bytes=new WeakMap();   /* each photo is read once, not on every save */
    const read=v=>{let b=bytes.get(v);if(!b){b=v.arrayBuffer();bytes.set(v,b)}return b};
    pPut=async r=>put(await walk(r,async v=>v instanceof Blob?{__file:1,n:v.name||'file',t:v.type,b:await read(v)}:undefined));
    pGet=async id=>walk(await get(id),async v=>{if(!v||!v.__file)return;const f=new File([v.b],v.n,{type:v.t});bytes.set(f,Promise.resolve(v.b));return f})}

  const NAT=window.NAT={
    catalog:()=>JSON.stringify(natCatalog()),
    async open(o){N.sent={};N.sel='';N.sheet=null;if(N.opened)await flushSave();N.opened=true;
      if(o.id){MRS_REV=+o.rev||0;MRS_CREATED=Date.now();let st={};try{st=JSON.parse(o.state||'{}')}catch(e){}
        try{const old=await pGet(o.id);let fl=null;try{fl=o.files?(typeof o.files==='string'?JSON.parse(o.files):o.files):null}catch(e){}
          let r=Object.assign({media:[],logo:null,slots:{},audio:null,sample:true,thumb:''},old||{},{id:o.id,name:o.name||'',updated:Date.now()},o.state?{state:st}:{state:(old&&old.state)||{}});
          if(fl&&(!old||!old.media||!old.media.length))r=await cRecordFromFiles(r,fl);await pPut(r)}catch(e){console.warn(e)}
        SELK=null;N.fresh=false;await projOpen(o.id,true)}
      else{blank(o);if(o.media&&o.media.length){addFiles(await files(o.media));try{await loading}catch(e){}}}
      syncSound();setPlay(true);fit();N.dirty=15;flush();emit('opened',{id:curPid});
      if(!o.id)setTimeout(()=>{if(N.fresh&&!userMade()){clearTimeout(HIST.t);HIST.st=[snapS()];HIST.i=0;histUI()}},900)},
    async close(){setPlay(false);SELK=null;draw();await flushSave();emit('closed',{id:curPid})},
    save:()=>flushSave(),
    tool(t){N.tool=t;delete N.sent.panel;mark(5)},
    /* a project still named after its template takes the new template's name */
    pick(id){SELK=null;const nm=TN[S.tpl]?TN[S.tpl][S.lang][0]:'',own=S.projName&&S.projName!==nm;pick(id);if(!own&&TN[id]){S.projName=TN[id][S.lang][0];save()}if(!playing)setPlay(true);mark(15)},
    input(r,v){const el=at(r);if(!el)return;if(el.type==='checkbox')el.checked=!!v;else el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));if(el.tagName==='SELECT'||el.type==='color')el.dispatchEvent(new Event('change',{bubbles:true}));mark(21)},
    click(r){const el=at(r);if(el)el.click();mark(31)},
    fold(k,o){o?closed.delete(k):closed.add(k);const h=document.querySelector(`[data-sec="${k}"]`);if(h){h.setAttribute('aria-expanded',o);h.nextElementSibling.hidden=!o}mark(4)},
    async files(r,l){const el=at(r);if(!el)return;const dt=new DataTransfer();(await files(l)).forEach(f=>dt.items.add(f));if(!dt.files.length)return;el.files=dt.files;el.dispatchEvent(new Event('change',{bubbles:true}));setTimeout(()=>mark(31),300)},
    play(p){if(p)ensureAC();setPlay(!!p)},
    async seek(f){if(playing)setPlay(false);frame=Math.max(0,Math.min(TL.length-1,f|0));await seekFor(frame);draw()},
    mute(m){ensureAC();S.muted=!!m;save();sync();if(S.muted)stopAudio();else startAudio()},
    undo:()=>{SELK=null;histGo(-1)},redo:()=>{SELK=null;histGo(1)},reset:()=>{SELK=null;resetAll()},
    lang(l){if(!L[l]||S.lang===l)return;S.lang=l;save();applyLang();mark(15)},
    rename(n){S.projName=n;N.fresh=false;(async()=>{const r=await pGet(curPid);if(r){r.name=n||T_('untitledP');await pPut(r)}await flushSave();mark(1)})()},
    /* media */
    async addMedia(l){addFiles(await files(l))},
    async repMedia(i,l){const f=(await files(l))[0];if(f)await repMedia(i,f);mark(3)},
    async setImg(k,l){const f=(await files(l))[0];if(!f)return;if(k.startsWith('m:'))await repMedia(+k.slice(2),f);else await setSlot(k,f);galDraw();mark(9)},
    imgOff(k){imgSetOff(k,true);delete SLOT[k];delete SLOT_F[k];blurKeyBump();slotUI();refresh()},
    imgBack(k){if(imgHid(k))imgSetOff(k,false);else{delete SLOT[k];delete SLOT_F[k]}blurKeyBump();slotUI();refresh()},
    act(a,i){const b=at(`#thumbs [data-a="${a}"][data-i="${i}"]`);if(b)b.click();mark(3)},
    move(a,b){if(a===b||!media[a]||!media[b])return;const[m]=media.splice(a,1);media.splice(b,0,m);refresh();mark(3)},
    clearMedia(){const b=$('clear');if(b)b.click();mark(15)},demo(){const b=$('demo');if(b)b.click();mark(15)},shuffle(){const b=$('shuf');if(b)b.click();mark(3)},
    lib(){libBuild();return JSON.stringify(PLIB.map(it=>({k:it.k,g:it.g,u:it.u,have:!!libHave(it)})))},
    libThis:()=>JSON.stringify(IMGMAP[S.tpl]||[]),
    async libAdd(ks){libBuild();await libAdd(ks);mark(3)},
    /* editors opened as native sheets */
    sheet(k,a){N.sent.sheet='';if(!k){N.sheet=null;['edDlg','tedDlg'].forEach(i=>{const d=$(i);if(d)d.hidden=true});return}
      N.sheet=k==='media'||String(a).startsWith('m:')?'media':'image';if(N.sheet==='media'){edDlg(k==='media'?+a:+String(a).slice(2));const c=$('edCv');if(c){c.width=432;edPrev()}}else tedOpen(a);mark(16)},
    async sheetDone(){if(N.sheet==='image'&&tedK)await tedBake(tedK,tedP);NAT.sheet('');mark(15)},
    /* on-canvas element */
    el(a,big){elAct(a,!!big)},
    elText(k,v,orig){if(!S.elt)S.elt={};if(!v.trim()||v.trim()===orig)delete S.elt[k];else S.elt[k]=v;save();draw()},
    newTpl(name,sz,n,dir){newCustom(ntBuild(name||T_('untitled')+' '+(S.custom.length+1),sz,n,dir));emit('catalog',natCatalog());mark(15)},
    /* projects kept in the engine's own store */
    async projDel(id){try{await pDel(id)}catch(e){}},
    async projDup(a,b,name){try{const r=await pGet(a);if(r){r.id=b;r.name=name;r.updated=Date.now();await pPut(r)}}catch(e){}},
    projExport:()=>projExport(),
    async projImport(l){const f=(await files(l))[0];if(!f)return;if(N.opened)await flushSave();N.opened=true;N.sent={};MRS_REV=0;MRS_CREATED=Date.now();N.fresh=false;const was=curPid;await projImport(f);if(curPid!==was){await flushSave();N.dirty=15;flush();emit('opened',{id:curPid})}else emit('failed',{t:T_('m_projBad')})},
    /* output */
    set(k,v){setK(k,v);mark(5)},
    async export(k){if(busy)return;N.exp=k;N.done=false;N.cancel=false;SELK=null;const was=playing;setPlay(false);emit('export',{s:'start',k});
      try{if(k==='mp4')await $('exp').onclick();else if(k==='gif')await exportGif();else if(k==='batch')await batchExport();else if(k==='png'){await $('png').onclick();await new Promise(r=>setTimeout(r,1500))}}catch(e){console.warn(e)}
      N.exp=null;if(!N.done)emit('export',{s:N.cancel?'cancel':'fail',m:txt($('msg'))});N.cancel=false;$('pg').style.width='0%';if(was)setPlay(true)},
    cancel(){N.cancel=true},
  };
  proBoot=async function(){HIST.st=[snapS()];HIST.i=0;setPlay(false);projBusy=false;const l=(()=>{try{return MRSN.lang()}catch(e){return''}})();if(l&&L[l]&&l!==S.lang){S.lang=l;applyLang()}
    N.ready=true;fit();emit('catalog',natCatalog());emit('ready',{})};
}
