/* ================= template-image editor: tone, colour, blur, flip, rotate, zoom — baked into the image ================= */
Object.assign(L.en,{tedT:'Edit image',tedB:'Brightness',tedC:'Contrast',tedS:'Saturation',tedH:'Hue',tedBl:'Blur',tedZ:'Zoom',tedBW:'Black & white',tedFl:'Flip',tedRot:'Rotate 90°',tedApply:'Apply',tedAll:'Apply to all template images',tedRst:'Original',tedClose:'Close',tedDone:'Edited',tedAria:'Edit'});
Object.assign(L.ar,{tedT:'تحرير الصورة',tedB:'السطوع',tedC:'التباين',tedS:'التشبع',tedH:'درجة اللون',tedBl:'التمويه',tedZ:'التكبير',tedBW:'أبيض وأسود',tedFl:'قلب',tedRot:'تدوير 90°',tedApply:'تطبيق',tedAll:'تطبيق على كل صور القالب',tedRst:'الأصلية',tedClose:'إغلاق',tedDone:'تم التحرير',tedAria:'تحرير'});
const TED0={b:100,c:100,s:100,h:0,bl:0,z:100,x:0,y:0,bw:false,fl:false,r:0};
const SLOT_ORIG={},SLOT_ED={};let tedK=null,tedP=Object.assign({},TED0),tedSrc=null,tedEl=null;
function tedSource(k){if(SLOT_ORIG[k])return SLOT_ORIG[k];const nm=k.slice(3);return SLOT[k]||(k.startsWith('lk:')?(typeof LKI!=='undefined'&&LKI[nm]):(typeof RFI!=='undefined'&&RFI[nm]))||null}
function tedPaint(cv,src,p,maxS){const sw=src.naturalWidth||src.width,sh=src.naturalHeight||src.height;if(!sw)return;const rot=p.r%2===1,ow=rot?sh:sw,oh=rot?sw:sh,k=Math.min(1,maxS/Math.max(ow,oh));cv.width=Math.max(1,Math.round(ow*k));cv.height=Math.max(1,Math.round(oh*k));
  const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);g.save();g.filter=`brightness(${p.b}%) contrast(${p.c}%) saturate(${p.bw?0:p.s}%) hue-rotate(${p.h}deg)`+(p.bl?` blur(${p.bl*k}px)`:'');
  g.translate(cv.width/2,cv.height/2);g.rotate(p.r*Math.PI/2);if(p.fl)g.scale(-1,1);const z=p.z/100;g.scale(z,z);/* pan moves the photo along the screen and stops at its edge, so the frame stays full */
  const ax=-(p.x||0)/100*(z-1)/2/z*cv.width,ay=-(p.y||0)/100*(z-1)/2/z*cv.height,[ux,uy]=[[ax,ay],[ay,-ax],[-ax,-ay],[-ay,ax]][p.r%4];g.translate(p.fl?-ux:ux,uy);g.drawImage(src,-sw*k/2,-sh*k/2,sw*k,sh*k);g.restore()}
function tedBuild(){let d=$('tedDlg');if(d)return d;d=document.createElement('div');d.id='tedDlg';d.hidden=true;
  const rg=(k,mn,mx)=>`<div class="tedr"><label data-t="ted${k[0].toUpperCase()+k.slice(1)}"></label><input type="range" data-te="${k}" min="${mn}" max="${mx}" step="1"><output data-tv="${k}"></output></div>`;
  d.innerHTML=`<div class="tedbox"><div class="tedpv"><canvas id="tedCv"></canvas></div><div class="tedctl"><h3 data-t="tedT"></h3>${rg('z',100,300)}${rg('x',-100,100)}${rg('y',-100,100)}${rg('b',20,200)}${rg('c',20,200)}${rg('s',0,250)}${rg('h',-180,180)}${rg('bl',0,20)}
  <div class="tedr"><label><input type="checkbox" data-te="bw"> <span data-t="tedBW"></span></label><label><input type="checkbox" data-te="fl"> <span data-t="tedFl"></span></label><button type="button" class="pbtn" id="tedRot" data-t="tedRot"></button></div>
  <div class="tedf"><button type="button" class="pbtn acc" id="tedOk" data-t="tedApply"></button><button type="button" class="pbtn" id="tedAll" data-t="tedAll"></button><button type="button" class="pbtn" id="tedRst" data-t="tedRst"></button><button type="button" class="pbtn" id="tedX" data-t="tedClose"></button></div></div></div>`;
  document.body.appendChild(d);
  const sync=()=>{d.querySelectorAll('[data-te]').forEach(el=>{const k=el.dataset.te;if(el.type==='checkbox')el.checked=!!tedP[k];else{el.value=tedP[k];const o=d.querySelector(`[data-tv="${k}"]`);if(o)o.textContent=tedP[k]}})};d._sync=sync;
  d.addEventListener('input',e=>{const k=e.target.dataset.te;if(!k)return;tedP[k]=e.target.type==='checkbox'?e.target.checked:+e.target.value;sync();tedPrev()});
  d.addEventListener('click',async e=>{const t=e.target;if(t===d||t.id==='tedX'){tedClose();return}
    if(t.id==='tedRot'){tedP.r=(tedP.r+1)%4;tedPrev();return}
    if(t.id==='tedRst'){tedP=Object.assign({},TED0);if(tedK){const o=SLOT_ORIG[tedK];if(o){const nm=tedK.slice(3),lib=tedK.startsWith('lk:')?(typeof LKI!=='undefined'&&LKI[nm]):(typeof RFI!=='undefined'&&RFI[nm]);if(o===lib)delete SLOT[tedK];else SLOT[tedK]=o;delete SLOT_ORIG[tedK];delete SLOT_ED[tedK];delete SLOT_F[tedK];if(typeof blurKeyBump==='function')blurKeyBump();slotUI();refresh();galDraw()}}d._sync();tedPrev();return}
    if(t.id==='tedOk'){await tedBake(tedK,tedP);tedClose();msg(T_('tedDone'));return}
    if(t.id==='tedAll'){const ks=imgItems().map(x=>x.k).filter(k=>/^(lk|rf):/.test(k));for(const k of ks)await tedBake(k,tedP);tedClose();msg(T_('tedDone')+' '+ks.length);return}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!d.hidden)tedClose()});return d}
function tedPrev(){const cv=$('tedCv');if(cv&&tedSrc)tedPaint(cv,tedSrc,tedP,720)}
async function tedBake(k,p){const src=tedSource(k);if(!src)return;if(!SLOT_ORIG[k])SLOT_ORIG[k]=src;const o=SLOT_ORIG[k],cv=document.createElement('canvas');tedPaint(cv,o,p,1600);
  const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',.92));if(!blob)return;const f=new File([blob],'ted_'+k.replace(':','_')+'.jpg',{type:'image/jpeg'}),c=await loadImage(f);if(!c)return;c.el.__sid=Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  SLOT[k]=c.el;SLOT_F[k]=f;SLOT_ED[k]=Object.assign({},p);if(typeof blurKeyBump==='function')blurKeyBump();slotUI();refresh();galDraw()}
function tedOpen(k){if(k.startsWith('m:')){const i=+k.slice(2);if(media[i]&&typeof edDlg==='function')edDlg(i);return}
  tedSrc=tedSource(k);if(!tedSrc){msg('…');return}tedK=k;tedP=Object.assign({},TED0,SLOT_ED[k]||{});const d=tedBuild();d.hidden=false;d.querySelectorAll('[data-t]').forEach(el=>el.textContent=T_(el.dataset.t));d._sync();tedPrev()}
function tedClose(){const d=$('tedDlg');if(d)d.hidden=true;tedK=null;tedSrc=null}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ted]');if(!b)return;e.preventDefault();e.stopPropagation();tedOpen(b.dataset.ted)},true);
{const _ss=setSlot;setSlot=async function(k,f){delete SLOT_ORIG[k];delete SLOT_ED[k];return _ss.apply(this,arguments)}}
