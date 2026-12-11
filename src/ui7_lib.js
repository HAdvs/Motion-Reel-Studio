/* ================= unified photo library: samples + template scenes =================
   One gallery (modal) with multi-select, "add selected", "add all" and duplicate protection:
   every library photo has a fixed file name, so addFiles() skips anything already in Media. */
const PLIB=[...Array(LIBF.ph)].map((_,i)=>{const n=String(i+1).padStart(2,'0');return{k:'ph:'+(i+1),g:'ph',u:'ph/p'+n+'.jpg',n:'lib_ph_p'+n+'.jpg'}})
  .concat(LIBF.rf.map(n=>({k:'rf:'+n,g:'rf',u:'fx/rf_'+n+'.jpg',n:'lib_rf_'+n+'.jpg'})),LIBF.lk.map(n=>({k:'lk:'+n,g:'lk',u:'fx/lk_'+n+'.jpg',n:'lib_lk_'+n+'.jpg'})));
const libSel=new Set();let libFilter='all',libLast=-1,libEl=null;
Object.assign(L.en,{bbUpload:'Upload your own logo (the blue logo is used for now)',noPhotos:'This template draws no photos',ownOnly:'This template uses its own {n} images — your photos are not needed',needN:'needs {n}',usesN:'this template uses the first {n}',libBtn:'Photo library',libTitle:'Photo library',libAll:'All',libPh:'Samples',libRf:'Reference scenes',libLk:'Template scenes',libThis:'This template',
  libSel:'{n} selected',libSelAll:'Select all',libClear:'Clear',libAddSel:'Add selected ({n})',libAddAll:'Add all ({n})',libAdded:'In media',libHint:'Tap to select several photos. Photos already in Media are skipped — no duplicates.',libClose:'Close',libNone:'Nothing here yet.',
  m_dup:'{n} duplicate(s) skipped.',libDone:'Added from the library:'});
Object.assign(L.ar,{bbUpload:'ارفع شعارك (يُستخدم الشعار الأزرق مؤقتاً)',noPhotos:'هذا القالب لا يستخدم صوراً',ownOnly:'هذا القالب يستخدم صوره الخاصة ({n}) — لا يحتاج صورك',needN:'يحتاج {n}',usesN:'القالب يستخدم أول {n} فقط',libBtn:'مكتبة الصور',libTitle:'مكتبة الصور',libAll:'الكل',libPh:'تجريبية',libRf:'مشاهد مرجعية',libLk:'مشاهد القوالب',libThis:'هذا القالب',
  libSel:'{n} محددة',libSelAll:'تحديد الكل',libClear:'مسح',libAddSel:'إضافة المحدد ({n})',libAddAll:'إضافة الكل ({n})',libAdded:'مضافة',libHint:'اضغط لتحديد عدة صور. الصور الموجودة في الوسائط تُتجاهل — بدون تكرار.',libClose:'إغلاق',libNone:'لا شيء هنا بعد.',
  m_dup:'تم تجاهل {n} صورة مكررة.',libDone:'تمت الإضافة من المكتبة:'});
const libHave=it=>media.some(m=>m.file&&m.file.name===it.n);
function libVisible(){if(libFilter==='this'){const ks=new Set(IMGMAP[S.tpl]||[]);return PLIB.filter(it=>ks.has(it.k))}return libFilter==='all'?PLIB:PLIB.filter(it=>it.g===libFilter)}
function libBuild(){
  if(!libEl){libEl=document.createElement('div');libEl.id='libM';libEl.hidden=true;document.body.appendChild(libEl);
    libEl.addEventListener('click',e=>{
      if(e.target===libEl||e.target.closest('[data-lx]')){libClose();return}
      const f=e.target.closest('[data-lf]');if(f){libFilter=f.dataset.lf;libLast=-1;libRender();return}
      const t=e.target.closest('[data-lk]');if(t){const vis=libVisible(),i=vis.findIndex(x=>x.k===t.dataset.lk),it=vis[i];if(!it||libHave(it))return;
        if(e.shiftKey&&libLast>=0&&libLast<vis.length){const a=Math.min(i,libLast),b=Math.max(i,libLast);for(let j=a;j<=b;j++)if(!libHave(vis[j]))libSel.add(vis[j].k)}
        else{libSel.has(it.k)?libSel.delete(it.k):libSel.add(it.k)}libLast=i;libRender();return}
      if(e.target.closest('[data-lsa]')){libVisible().forEach(it=>{if(!libHave(it))libSel.add(it.k)});libRender();return}
      if(e.target.closest('[data-lcl]')){libSel.clear();libRender();return}
      if(e.target.closest('[data-las]')){libAdd([...libSel]);return}
      if(e.target.closest('[data-laa]')){libAdd(libVisible().filter(it=>!libHave(it)).map(it=>it.k));return}
    });
    document.addEventListener('keydown',e=>{if(!libEl||libEl.hidden)return;if(e.key==='Escape')libClose();else if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('libt')){e.preventDefault();e.target.click()}})}
  return libEl}
function libRender(){const el=libBuild(),vis=libVisible(),nAdd=vis.filter(it=>!libHave(it)).length,sel=[...libSel].filter(k=>{const it=PLIB.find(x=>x.k===k);return it&&!libHave(it)});
  const cnt=g=>g==='all'?PLIB.length:g==='this'?(IMGMAP[S.tpl]||[]).length:PLIB.filter(it=>it.g===g).length;
  const chips=['all','ph','rf','lk'].concat((IMGMAP[S.tpl]||[]).length?['this']:[]);
  el.innerHTML=`<div class="libbox" role="dialog" aria-modal="true" aria-label="${T_('libTitle')}"><div class="libh"><b>${T_('libTitle')}</b><span class="note" style="margin:0">${T_('libHint')}</span><button type="button" class="lsx" data-lx aria-label="${T_('libClose')}">×</button></div>
    <div class="libchips">${chips.map(g=>`<button type="button" data-lf="${g}" aria-pressed="${libFilter===g}">${T_(g==='all'?'libAll':g==='this'?'libThis':'lib'+g[0].toUpperCase()+g.slice(1))} <small>${cnt(g)}</small></button>`).join('')}</div>
    <div class="libgrid">${vis.length?vis.map(it=>{const h=libHave(it),s=libSel.has(it.k);return`<div role="button" tabindex="0" class="libt${s?' sel':''}${h?' have':''}" data-lk="${it.k}" aria-pressed="${s}" ${h?'aria-disabled="true"':''}><img loading="lazy" decoding="async" alt="" src="${it.u}">${s?'<i class="ck">✓</i>':''}${h?`<em>${T_('libAdded')}</em>`:''}</div>`}).join(''):`<p class="note">${T_('libNone')}</p>`}</div>
    <div class="libf"><span class="note" style="margin:0">${T_('libSel').replace('{n}',sel.length)}</span><span class="libfb"><button type="button" class="lnk" data-lsa>${T_('libSelAll')}</button><button type="button" class="lnk" data-lcl>${T_('libClear')}</button><button type="button" class="pbtn" data-laa ${nAdd?'':'disabled'}>${T_('libAddAll').replace('{n}',nAdd)}</button><button type="button" class="pbtn acc" data-las ${sel.length?'':'disabled'}>${T_('libAddSel').replace('{n}',sel.length)}</button></span></div></div>`;
  const g=el.querySelector('.libgrid');if(g&&libRender.sc!=null){g.scrollTop=libRender.sc}libRender.sc=null}
function libOpen(){libBuild();libFilter=(IMGMAP[S.tpl]||[]).length?'this':'all';libSel.clear();libLast=-1;libRender();libEl.hidden=false;document.body.classList.add('libopen');const b=libEl.querySelector('.libt:not(.have),[data-lf]');if(b)b.focus()}
function libClose(){if(libEl)libEl.hidden=true;document.body.classList.remove('libopen')}
async function libAdd(keys){const its=keys.map(k=>PLIB.find(x=>x.k===k)).filter(it=>it&&!libHave(it));if(!its.length)return;
  msg(T_('m_loading')+' '+its.length);const sc=libEl.querySelector('.libgrid');libRender.sc=sc?sc.scrollTop:null;
  const fl=(await Promise.all(its.map(async it=>{try{const r=await fetch(it.u);if(!r.ok)return null;return new File([await r.blob()],it.n,{type:'image/jpeg',lastModified:0})}catch(e){return null}}))).filter(Boolean);
  libSel.clear();if(!fl.length){libRender();return}
  addFiles(fl);try{await loading}catch(e){}libRender();msg(T_('libDone')+' '+fl.length)}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#libOpen'))libOpen()});
/* keep the badges right after any media change (called from thumbs()) */
function libRefresh(){if(libEl&&!libEl.hidden){const sc=libEl.querySelector('.libgrid');libRender.sc=sc?sc.scrollTop:null;libRender()}}
