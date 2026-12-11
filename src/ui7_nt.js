/* ================= New template wizard · slide items · save/reset with confirmation ================= */
Object.assign(L.en,{reseed:'New template',ntT:'New template',ntName:'Name',ntSize:'Size',ntSlides:'Number of slides',ntDir:'Style',ntCreate:'Create template',ntCancel:'Cancel',
  nd_editorial:'Editorial',nd_grid:'Photo wall',nd_product:'Product showcase',nd_minimal:'Minimal',nd_bold:'Bold',
  ntItems:'Texts & photos on this slide',ntAddText:'+ Text',ntAddPhoto:'+ Photo',ntNoItems:'Nothing added yet. Add a text or a photo, then drag it on the preview.',ntText:'Text',ntSz:'Size',ntCol:'Colour',ntX:'Left / right',ntY:'Up / down',ntW:'Width',ntH:'Height',ntNewText:'Your title',
  ntSave:'Save to library',ntSaved:'Template saved to your library',ntPrev:'Preview all slides',ntSizeRow:'Canvas size',ntSlideN:'Slide',
  rstT:'Reset the project?',rstBody:'You have changes that are not saved. Reset will bring everything back to the default state. Your saved templates are not touched.',rstGo:'Reset',rstNo:'Cancel',rstDone2:'Reset done'});
Object.assign(L.ar,{reseed:'قالب جديد',ntT:'قالب جديد',ntName:'الاسم',ntSize:'المقاس',ntSlides:'عدد الشرائح',ntDir:'النمط',ntCreate:'إنشاء القالب',ntCancel:'إلغاء',
  nd_editorial:'تحريري',nd_grid:'جدار صور',nd_product:'عرض منتج',nd_minimal:'بسيط',nd_bold:'جريء',
  ntItems:'النصوص والصور في هذه الشريحة',ntAddText:'+ نص',ntAddPhoto:'+ صورة',ntNoItems:'لم تُضف شيئًا بعد. أضف نصًا أو صورة ثم اسحبها على المعاينة.',ntText:'النص',ntSz:'الحجم',ntCol:'اللون',ntX:'يمين / يسار',ntY:'أعلى / أسفل',ntW:'العرض',ntH:'الارتفاع',ntNewText:'عنوانك هنا',
  ntSave:'حفظ في المكتبة',ntSaved:'تم حفظ القالب في مكتبتك',ntPrev:'معاينة كل الشرائح',ntSizeRow:'مقاس التصميم',ntSlideN:'شريحة',
  rstT:'إعادة ضبط المشروع؟',rstBody:'لديك تعديلات غير محفوظة. ستعيد هذه العملية كل شيء إلى الحالة الافتراضية، ولن تتأثر قوالبك المحفوظة.',rstGo:'إعادة الضبط',rstNo:'إلغاء',rstDone2:'تمت إعادة الضبط'});

/* ---- saved snapshot of a custom template ---- */
const ntCore=c=>JSON.stringify({name:c.name,fps:c.fps,bg:c.bg,music:c.music,size:c.size||'',scenes:c.scenes});
{const _rc=regCustom;regCustom=function(c){if(!c.base)c.base=ntCore(c);const id=_rc.apply(this,arguments);if(c.size&&TPL[id])TPL[id].sz=c.size;return id}}
let ntClean=null;const ntMark=()=>{try{ntClean=snapS()}catch(_){}};setTimeout(ntMark,2500);
const ntDirty=()=>{const c=custDef(S.tpl);if(c&&c.base&&c.base!==ntCore(c))return true;try{return ntClean!==null&&snapS()!==ntClean}catch(_){return false}};

/* ---- slide items (free text / photo) drawn on top of a scene ---- */
function ntItemsDraw(g,W,H,s,t,k0){const its=s&&s.items;if(!its||!its.length)return;
  its.forEach(it=>{const a=Math.min(1,(t+1)/6);g.save();g.globalAlpha*=a;
    if(it.k==='photo'){const w=(it.w||.5)*W,h=(it.h||.4)*H,x=(it.x==null?.5:it.x)*W-w/2,y=(it.y==null?.5:it.y)*H-h/2;
      const key=S.tpl+'|#imgI'+(it.id||'0'),o=S.elo&&S.elo[key],M=g.getTransform();
      const P=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([p,q])=>[M.a*p+M.c*q+M.e,M.b*p+M.d*q+M.f]),xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),bx=Math.min(...xs),by=Math.min(...ys),bw=Math.max(...xs)-bx,bh=Math.max(...ys)-by,CW=g.canvas.width,CH=g.canvas.height,dx=o?(o.x||0)*CW:0,dy=o?(o.y||0)*CH:0,sc2=o&&o.s?o.s:1;
      if(ELON&&ELMAIN&&RDW&&CW===RDW&&S.elEdit!==false&&bw>8&&bh>8){const cx=bx+bw/2+dx,cy=by+bh/2+dy;ELH.push({key,text:T_('elPhoto'),x:cx-bw*sc2/2,y:cy-bh*sc2/2,w:bw*sc2,h:bh*sc2,bx,by,bw,bh})}
      if(o&&(dx||dy||sc2!==1)){const cx=bx+bw/2,cy=by+bh/2;g.setTransform(new DOMMatrix().translate(cx+dx,cy+dy).scale(sc2).translate(-cx,-cy).multiply(M))}
      g.save();g.shadowColor='rgba(0,0,0,.28)';g.shadowBlur=W*.02;g.fillStyle='#fff';g.fillRect(x-W*.008,y-W*.008,w+W*.016,h+W*.016);g.restore();
      const eo=ELON;ELON=false;try{g.save();g.beginPath();g.rect(x,y,w,h);g.clip();coverZ(g,mi((k0||0)+(it.n|0)),x,y,w,h,1,0,0);g.restore()}finally{ELON=eo}}
    else{tx(g,it.t||'',(it.x==null?.5:it.x)*W,(it.y==null?.5:it.y)*H,(it.sz||.07)*W,it.col||'#ffffff','center',it.wt||700)}
    g.restore()})}
{const _ds=drawScene;drawScene=function(g,W,H,s,t,k0,c){_ds.apply(this,arguments);ntItemsDraw(g,W,H,s,t,k0)}}

/* ---- builder additions ---- */
function ntExtra(c){const s=sc(c.scenes[selScene]||c.scenes[0]||{}),its=s.items||[];
  const rg=(i,f,mn,mx,st,v)=>`<input type="range" data-it="${i}" data-if="${f}" min="${mn}" max="${mx}" step="${st}" value="${v}">`;
  const rowI=(lab,ctl)=>`<div class="row"><label>${lab}</label><div class="ctl">${ctl}</div></div>`;
  const list=its.map((it,i)=>`<div class="ntit" data-iti="${i}"><div class="bar2"><b>${it.k==='photo'?T_('ntAddPhoto').replace('+ ',''):T_('ntText')} ${i+1}</b><button type="button" class="lnk" data-itdel="${i}">✕</button></div>`+
    (it.k==='photo'?rowI(T_('ntW'),rg(i,'w',.15,1,.01,it.w||.5))+rowI(T_('ntH'),rg(i,'h',.1,1,.01,it.h||.4)):
      rowI(T_('ntText'),`<input class="pill" type="text" data-it="${i}" data-if="t" value="${String(it.t||'').replace(/"/g,'&quot;')}" autocomplete="off">`)+rowI(T_('ntSz'),rg(i,'sz',.02,.2,.005,it.sz||.07))+rowI(T_('ntCol'),`<span class="sw"><input type="color" data-it="${i}" data-if="col" value="${it.col||'#ffffff'}"></span>`))+
    rowI(T_('ntX'),rg(i,'x',0,1,.01,it.x==null?.5:it.x))+rowI(T_('ntY'),rg(i,'y',0,1,.01,it.y==null?.5:it.y))+`</div>`).join('');
  const sz=`<select class="pill" id="ntSizeSel">${SIZES.filter(z=>z.k!=='149').map(z=>opt(z.k,c.size||S.size,z.n)).join('')}</select>`;
  return section('ntx',T_('ntItems'),rowI(T_('ntSizeRow'),sz)+`<div class="lab2">${T_('ntSlideN')} ${selScene+1}</div>`+(list||`<p class="note">${T_('ntNoItems')}</p>`)+
    `<div class="two"><button type="button" class="pbtn acc" id="ntAddT">${T_('ntAddText')}</button><button type="button" class="pbtn acc" id="ntAddP">${T_('ntAddPhoto')}</button></div>`+
    `<div class="two"><button type="button" class="pbtn" id="ntPrev">▷ ${T_('ntPrev')}</button><button type="button" class="pbtn acc" id="ntSave">${T_('ntSave')}</button></div>`)}
{const _bh=builderHTML;builderHTML=function(c){return _bh.apply(this,arguments)+ntExtra(c)}}
document.addEventListener('click',e=>{const c=custDef(S.tpl);if(!c)return;const t=e.target;
  const add=k=>{const s=c.scenes[selScene];if(!s)return;(s.items=s.items||[]).push(k==='photo'?{k:'photo',id:Date.now().toString(36),n:0,x:.5,y:.5,w:.5,h:.4}:{k:'text',t:T_('ntNewText'),x:.5,y:.5,sz:.07,col:s.type==='solid'||s.bg==='#111111'||!s.bg&&c.bg==='#111111'?'#ffffff':'#111111'});custChanged(true)};
  if(t.closest('#ntAddT')){add('text');return}if(t.closest('#ntAddP')){add('photo');return}
  const d=t.closest('[data-itdel]');if(d){const s=c.scenes[selScene];s.items.splice(+d.dataset.itdel,1);custChanged(true);return}
  if(t.closest('#ntPrev')){frame=0;setPlay(true);return}
  if(t.closest('#ntSave')){c.base=ntCore(c);save();msg(T_('ntSaved'));return}});
document.addEventListener('input',e=>{const el=e.target;if(el.id==='ntSizeSel'||!el.dataset||el.dataset.it==null)return;const c=custDef(S.tpl);if(!c)return;const s=c.scenes[selScene],it=s&&s.items&&s.items[+el.dataset.it];if(!it)return;
  const f=el.dataset.if;it[f]=el.type==='range'?+el.value:el.value;custChanged(false)});
document.addEventListener('change',e=>{if(e.target.id!=='ntSizeSel')return;const c=custDef(S.tpl);if(!c)return;c.size=e.target.value;S.size=c.size;sizeCanvas();regCustom(c);custChanged(true)});

/* ---- new template wizard ---- */
const ND={editorial:['text','full','split','cards','full','text'],grid:['grid','cards','full','grid','text'],product:['full','stack','cards','full','text'],minimal:['full','text','full','solid'],bold:['solid','full','grid','full','text']};
const NDBG={editorial:'#f3f1ec',grid:'#bdbdbf',product:'#e9e5dd',minimal:'#ffffff',bold:'#111111'};
function ntScene(type,dir,i){const dark=dir==='bold',bg=NDBG[dir];
  const base={full:{type:'full',dur:36,beat:6,zoom:'in',tr:i?'fade':'cut',sfx:'tap'},split:{type:'split',dur:36,beat:6,tr:'slideU',sfx:'tap'},grid:{type:'grid',dur:36,beat:3,cols:3,rows:3,style:'flat',tr:'cut',sfx:'tap',bg},
    cards:{type:'cards',dur:36,beat:7,count:4,bg,tr:'slideU',sfx:'slap'},stack:{type:'stack',dur:36,beat:6,bg,tr:'fade',sfx:'tap'},text:{type:'text',dur:30,anim:'rise',bg,tr:i?'fade':'cut',sfx:'chime',cap:''},solid:{type:'solid',dur:30,bg,tr:'fade',sfx:'thump'}}[type];
  const s=Object.assign({},base);if(type==='solid'||type==='text')s.items=type==='solid'?[{k:'text',t:T_('ntNewText'),x:.5,y:.5,sz:.09,col:dark?'#ffffff':'#111111'}]:[];return s}
function ntBuild(name,size,n,dir){const pat=ND[dir]||ND.editorial,scenes=[];for(let i=0;i<n;i++)scenes.push(ntScene(pat[i%pat.length],dir,i));
  return{id:Date.now().toString(36),name,fps:25,bg:dir==='bold'?'#111111':NDBG[dir],music:'',size,scenes}}
function ntOpen(){let d=$('ntDlg');if(!d){d=document.createElement('div');d.id='ntDlg';d.className='ntdlg';d.hidden=true;document.body.appendChild(d)}
  const sizes=SIZES.filter(z=>z.k!=='149');
  d.innerHTML=`<div class="ntbox" role="dialog" aria-modal="true"><h3>${T_('ntT')}</h3>
   <div class="tedr"><label>${T_('ntName')}</label><input class="pill" type="text" id="ntN" value="${T_('untitled')} ${S.custom.length+1}" autocomplete="off" style="flex:1"></div>
   <div class="tedr"><label>${T_('ntSize')}</label><div class="seg" id="ntSz" style="flex:1">${sizes.map(z=>`<button type="button" data-ntz="${z.k}" aria-pressed="${z.k===S.size}">${z.n}</button>`).join('')}</div></div>
   <div class="tedr"><label>${T_('ntSlides')}</label><input type="range" id="ntC" min="1" max="12" step="1" value="5"><output id="ntCo">5</output></div>
   <div class="tedr"><label>${T_('ntDir')}</label><div class="seg wrapseg" id="ntD" style="flex:1">${Object.keys(ND).map((k,i)=>`<button type="button" data-ntd="${k}" aria-pressed="${i===0}">${T_('nd_'+k)}</button>`).join('')}</div></div>
   <div class="tedf"><button type="button" class="pbtn acc" id="ntGo">${T_('ntCreate')}</button><button type="button" class="pbtn" id="ntNo">${T_('ntCancel')}</button></div></div>`;
  d.hidden=false;d._z=S.size;d._d='editorial';setTimeout(()=>{const i=$('ntN');if(i){i.focus();i.select()}},30)}
function ntClose(){const d=$('ntDlg');if(d)d.hidden=true}
document.addEventListener('click',e=>{const t=e.target;
  if(t.closest&&t.closest('#seed')){e.stopImmediatePropagation();e.preventDefault();ntOpen();return}
  if(t.closest&&t.closest('#newTpl')){e.stopImmediatePropagation();e.preventDefault();ntOpen();return}
  const d=$('ntDlg');if(!d||d.hidden)return;
  if(t===d||t.id==='ntNo'){ntClose();return}
  const z=t.closest('[data-ntz]');if(z){d._z=z.dataset.ntz;d.querySelectorAll('[data-ntz]').forEach(b=>b.setAttribute('aria-pressed',b===z));return}
  const q=t.closest('[data-ntd]');if(q){d._d=q.dataset.ntd;d.querySelectorAll('[data-ntd]').forEach(b=>b.setAttribute('aria-pressed',b===q));return}
  if(t.id==='ntGo'){const name=($('ntN').value||'').trim()||(T_('untitled')+' '+(S.custom.length+1)),n=+$('ntC').value||5;ntClose();newCustom(ntBuild(name,d._z,n,d._d))}},true);
document.addEventListener('input',e=>{if(e.target.id==='ntC'){const o=$('ntCo');if(o)o.textContent=e.target.value}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){ntClose();rstClose()}});

/* ---- reset with confirmation (only when there are unsaved changes) ---- */
function rstClose(){const d=$('rstDlg');if(d)d.hidden=true}
function rstDo(){const c=custDef(S.tpl);let base=null;if(c&&c.base){try{base=JSON.parse(c.base)}catch(_){}}
  const tid=c?S.tpl:null;resetAll();
  if(c&&base){Object.assign(c,base);if(!c.size)delete c.size;regCustom(c);selScene=0;S.tpl='';pick(tid);custChanged(true)}
  selScene=Math.min(selScene,Math.max(0,(c?c.scenes.length:1)-1));S.elo={};S.elt={};try{elSelClear&&elSelClear()}catch(_){ }draw();ntMark();msg(T_('rstDone2'))}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#resetB');if(!b){const d=$('rstDlg');if(d&&!d.hidden){const t=e.target;if(t===d||t.id==='rstNo')rstClose();else if(t.id==='rstGo'){rstClose();rstDo()}}return}
  e.stopImmediatePropagation();e.preventDefault();
  if(!ntDirty()){rstDo();return}
  let d=$('rstDlg');if(!d){d=document.createElement('div');d.id='rstDlg';d.className='ntdlg';document.body.appendChild(d)}
  d.innerHTML=`<div class="ntbox" role="alertdialog" aria-modal="true"><h3>${T_('rstT')}</h3><p class="note" style="margin:0">${T_('rstBody')}</p><div class="tedf"><button type="button" class="pbtn acc" id="rstGo">${T_('rstGo')}</button><button type="button" class="pbtn" id="rstNo">${T_('rstNo')}</button></div></div>`;d.hidden=false},true);

/* ---- template images: replace / delete / restore ---- */
Object.assign(L.en,{tRep:'Replace image',tDel:'Delete from template',tRes:'Restore',tOff:'Deleted',lkImgsHint:'Numbered in order of appearance. ↻ replace · ✕ delete from the template · ↺ restore.'});
Object.assign(L.ar,{tRep:'استبدال الصورة',tDel:'حذف من القالب',tRes:'استعادة',tOff:'محذوفة',lkImgsHint:'مرقّمة حسب ترتيب ظهورها. ↻ استبدال · ✕ حذف من القالب · ↺ استعادة.'});
