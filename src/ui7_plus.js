/* ======================================================================
   Pro: everyone can try everything in the editor; saving a video that
   uses something marked Pro needs a plan (the way CapCut works).
   What is Pro is chosen in the dashboard (Firestore: config/pro). Until
   the owner turns it on nothing here shows and nothing is locked.
   In the Android app the app itself asks, so this file stays out.
   ====================================================================== */
Object.assign(L.en,{p_title:'This design uses Pro',p_why:'You can keep editing it for free. To save it, subscribe or try Pro.',p_tpl:'Template',p_hd:'Quality above 1080p',p_try:'Try free for {n}',p_plans:'See the plans',p_month:'a month',p_year:'a year',p_1080:'Save in 1080p for free',p_wait:'Your design is saved. Once you subscribe, come back here and it unlocks by itself.',p_open:'Pro is on. You can save now.',p_close:'Close'});
Object.assign(L.ar,{p_title:'هذا التصميم يستخدم Pro',p_why:'يمكنك متابعة التعديل مجاناً. لحفظه اشترك أو جرّب Pro.',p_tpl:'قالب',p_hd:'جودة أعلى من 1080p',p_try:'جرّب مجاناً {n}',p_plans:'شاهد الباقات',p_month:'في الشهر',p_year:'في السنة',p_1080:'احفظ بجودة 1080p مجاناً',p_wait:'تصميمك محفوظ. بعد الاشتراك ارجع إلى هنا وسيُفتح وحده.',p_open:'تم تفعيل Pro. يمكنك الحفظ الآن.',p_close:'إغلاق'});
const PRO={cfg:null,ent:null,sub:null,plans:[],off:null,again:null};
try{PRO.cfg=JSON.parse(localStorage.getItem('mrs-pro')||'null')}catch(e){}
const proHas=()=>!!(PRO.ent&&PRO.ent.rank>0&&PRO.ent.validUntil>Date.now());
const proTpl=id=>!!(PRO.cfg&&PRO.cfg.on&&(PRO.cfg.templates||[]).includes(id));
/* the reasons this save needs Pro, or nothing */
function proNeeds(kind){if(MRSN||!PRO.cfg||!PRO.cfg.on||!proPaid().length||proHas())return[];const r=[];if(proTpl(S.tpl))r.push('tpl');if(PRO.cfg.hd&&(kind==='mp4'||kind==='batch')&&(+S.res||1080)>1080)r.push('hd');return r}
const proEsc=s=>String(s||'').replace(/[<&"]/g,c=>({'<':'&lt;','&':'&amp;','"':'&quot;'}[c]));
const proPaid=()=>PRO.plans.filter(p=>p.id!=='free'&&(p.monthly||p.yearly)).sort((a,b)=>a.rank-b.rank);
const proDays=n=>S.lang==='ar'?({1:'يوماً واحداً',2:'يومين'}[n]||n+(n%100>=3&&n%100<=10?' أيام':n%100>=11?' يوماً':' يوم')):n===1?'1 day':n+' days';
function proMarks(){for(const c of document.querySelectorAll('canvas[data-tp]')){const t=c.closest('.tc');if(!t)continue;const on=proTpl(c.dataset.tp),b=t.querySelector('.probd');if(on&&!b){const s=document.createElement('span');s.className='probd';s.textContent='Pro';c.parentElement.style.position='relative';c.parentElement.append(s)}else if(!on&&b)b.remove()}}
function proWall(kind,why){let d=document.getElementById('proDlg');if(d)d.remove();d=document.createElement('dialog');d.id='proDlg';d.className='prodlg';d.dir=S.lang==='ar'?'rtl':'ltr';
  const P=proPaid(),T=!PRO.sub&&P.find(p=>p.trialDays>0),nm=o=>(o&&(o[S.lang]||o.ar||o.en))||'';
  const mon=n=>S.lang==='ar'?new Intl.NumberFormat('en').format(n/100)+' ريال':'SAR '+new Intl.NumberFormat('en').format(n/100);
  d.innerHTML=`<h2>${T_('p_title')}</h2><ul>${why.map(w=>`<li><span class="probd in">Pro</span>${w==='tpl'?T_('p_tpl')+': '+proEsc(TN[S.tpl]?TN[S.tpl][S.lang][0]:S.tpl):T_('p_hd')}</li>`).join('')}</ul><p>${T_('p_why')}</p>
   ${T?`<a class="pbtn acc" target="_blank" rel="noopener" href="store.html#/plans">${T_('p_try').replace('{n}',proDays(T.trialDays))}</a>`:''}
   ${P.map(p=>`<a class="pbtn" target="_blank" rel="noopener" href="store.html#/buy/plan/${encodeURIComponent(p.id)}/${p.monthly?'monthly':'yearly'}"><b>${proEsc(nm(p.name))}</b><span>${p.monthly?mon(p.monthly)+' '+T_('p_month'):mon(p.yearly)+' '+T_('p_year')}</span></a>`).join('')}
   ${why.length===1&&why[0]==='hd'?`<button type="button" class="pbtn" data-p="1080">${T_('p_1080')}</button>`:''}<p class="s">${T_('p_wait')}</p><button type="button" class="lnk" data-p="x">${T_('p_close')}</button>`;
  d.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(e.target===d||b&&b.dataset.p==='x')d.close();else if(b&&b.dataset.p==='1080'){d.close();setK('res','1080');const r=$('res');if(r)r.value='1080';$(kind==='batch'?'bexp':'exp').click()}});
  d.addEventListener('close',()=>{PRO.again=null;d.remove()});document.body.append(d);PRO.again=kind;try{projSave()}catch(e){}d.showModal()}
/* every way to save passes here first; the buttons keep their own work */
const PRO_BTN={exp:'mp4',gif:'gif',png:'png',bexp:'batch'};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||busy)return;const k=PRO_BTN[b.id];if(!k)return;const w=proNeeds(k);if(!w.length)return;e.preventDefault();e.stopImmediatePropagation();proWall(k,w)},true);
if(!MRSN){const css=document.createElement('style');css.textContent='.probd{position:absolute;inset-inline-start:7px;top:7px;padding:1px 8px;border-radius:99px;background:#17181b;color:#fff;font:600 11px/18px Inter,sans-serif;pointer-events:none;z-index:2}.probd.in{position:static;display:inline-block}.prodlg{border:0;border-radius:24px;padding:24px;width:min(400px,calc(100vw - 24px));background:var(--panel,#fff);background:Canvas;color:CanvasText}.prodlg::backdrop{background:rgba(12,13,16,.55)}.prodlg[open]{display:grid;gap:12px}.prodlg h2{margin:0;font-size:19px;font-weight:600}.prodlg p{margin:0;font-size:14px;line-height:1.7}.prodlg .s{font-size:12px;opacity:.75}.prodlg ul{list-style:none;margin:0;padding:0;display:grid;gap:8px;font-size:14px}.prodlg li{display:flex;gap:8px;align-items:center}.prodlg .pbtn{display:flex;justify-content:center;gap:10px;align-items:center;min-height:44px;text-decoration:none;font-size:14px}.prodlg .lnk{min-height:40px}';document.head.append(css);
  const mo=new MutationObserver(()=>proMarks());for(const k of['tlist','lglist'])if($(k))mo.observe($(k),{childList:true,subtree:true});
  const _cb=clBoot;clBoot=async function(){await _cb.apply(this,arguments);if(!CL.on)return;const {F}=CL.fb;
    F.onSnapshot(F.doc(CL.db,'config','pro'),s=>{PRO.cfg=s.exists()?s.data():null;try{localStorage.setItem('mrs-pro',JSON.stringify(PRO.cfg))}catch(e){}proMarks()},()=>{});
    F.onSnapshot(F.query(F.collection(CL.db,'plans'),F.where('active','==',true)),s=>{PRO.plans=s.docs.map(d=>Object.assign({id:d.id},d.data()))},()=>{})};
  const _cu=clUser;clUser=async function(u){if(PRO.off)PRO.off();PRO.off=null;PRO.ent=PRO.sub=null;if(u){const {F}=CL.fb;const a=F.onSnapshot(F.doc(CL.db,'entitlements',u.uid),s=>{const was=proHas();PRO.ent=s.exists()?s.data():null;if(!was&&proHas()&&PRO.again){const d=document.getElementById('proDlg');if(d)d.close();msg(T_('p_open'))}},()=>{}),b=F.onSnapshot(F.doc(CL.db,'subscriptions',u.uid),s=>{PRO.sub=s.exists()?s.data():null},()=>{});PRO.off=()=>{a();b()}}
    return _cu.apply(this,arguments)};
  setTimeout(proMarks,600)}
