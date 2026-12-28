/* direct manipulation: every text on the preview (and the logo) can be selected and moved with the mouse */
Object.assign(L.en,{f_elEdit:'Direct editing on preview',elMove:'Move',elBigger:'Bigger',elSmaller:'Smaller',elReset:'Reset this element',elResetAll:'Reset all elements',elCH:'Centre horizontally',elCV:'Centre vertically',elDone:'Done',elEdit:'Edit elements with the mouse',elEditTx:'Edit text (double-click)',elHint:'Click a text on the preview to move it, double-click to rewrite it. Arrow keys nudge (Shift = bigger steps).',g_els:'Direct editing'});
Object.assign(L.ar,{f_elEdit:'التحرير المباشر على المعاينة',elMove:'تحريك',elBigger:'تكبير',elSmaller:'تصغير',elReset:'إعادة هذا العنصر',elResetAll:'إعادة كل العناصر',elCH:'توسيط أفقي',elCV:'توسيط عمودي',elDone:'تم',elEdit:'تحرير العناصر بالماوس',elEditTx:'تعديل النص (نقر مزدوج)',elHint:'اضغط على أي نص في المعاينة لتحريكه، ونقرتان لتعديل كلماته. أسهم لوحة المفاتيح للدفع الدقيق (Shift لخطوة أكبر).',g_els:'التحرير المباشر'});
FS.push(['brand','els','elEdit','check']);
let ELH=[],RDW=0,ELMAIN=false,ELON=false,SELK=null;
const elKey=t=>S.tpl+'|'+String(t).trim();
{const FT=CanvasRenderingContext2D.prototype.fillText,ST=CanvasRenderingContext2D.prototype.strokeText;
 const wrap=(orig,rec)=>function(text,x,y,mw){if(TXOFF)return;
  if(!ELON||!RDW||this.canvas.width!==RDW||typeof text!=='string'||!text.trim())return orig.apply(this,arguments);
  const key=elKey(text),o=S.elo&&S.elo[key],edit=ELMAIN&&S.elEdit!==false,rep=S.elt&&S.elt[key],T2=rep||text,AR=rep?[rep,x,y,mw]:arguments;
  if(!o&&!edit&&!rep)return orig.apply(this,AR);
  const M=this.getTransform();let bx=0,by=0,bw=0,bh=0;
  if(edit||o){const m=this.measureText(T2),w=m.width,asc=m.actualBoundingBoxAscent||parseFloat(this.font)||20,dsc=m.actualBoundingBoxDescent||0,al=this.textAlign,x0=al==='center'?x-w/2:al==='right'||(al==='end'&&this.direction!=='rtl')||(al==='start'&&this.direction==='rtl')?x-w:x,y0=y-asc;
   const P=[[x0,y0],[x0+w,y0],[x0,y0+asc+dsc],[x0+w,y0+asc+dsc]].map(([a,b])=>[M.a*a+M.c*b+M.e,M.b*a+M.d*b+M.f]);
   const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);bx=Math.min(...xs);by=Math.min(...ys);bw=Math.max(...xs)-bx;bh=Math.max(...ys)-by}
  const W=this.canvas.width,H=this.canvas.height,dx=o?(o.x||0)*W:0,dy=o?(o.y||0)*H:0,s=o&&o.s?o.s:1;
  if(edit&&rec&&bw>4&&bh>4&&bx<W&&by<H&&bx+bw>0&&by+bh>0){const cx=bx+bw/2+dx,cy=by+bh/2+dy,ww=bw*s,hh=bh*s;ELH.push({key,text:T2.trim(),orig:text.trim(),x:cx-ww/2,y:cy-hh/2,w:ww,h:hh,bx,by,bw,bh})}
  if(!o||(!dx&&!dy&&s===1))return orig.apply(this,AR);
  const cx=bx+bw/2,cy=by+bh/2;this.save();try{this.setTransform(new DOMMatrix().translate(cx+dx,cy+dy).scale(s).translate(-cx,-cy).multiply(M));return orig.apply(this,AR)}finally{this.restore()}};
 CanvasRenderingContext2D.prototype.fillText=wrap(FT,true);CanvasRenderingContext2D.prototype.strokeText=wrap(ST,true)}
{const _r=render;render=function(g,W,H,fi,tl,id){const pr=[RDW,ELON,ELMAIN];RDW=g.canvas.width;ELON=(id||S.tpl)===S.tpl;ELMAIN=g.canvas===cv;if(ELMAIN)ELH=[];try{return _r.apply(this,arguments)}finally{RDW=pr[0];ELON=pr[1];ELMAIN=pr[2]}}}
/* selection outline + toolbar */
{const _d=draw;draw=function(){_d.apply(this,arguments);elOverlay()}}
function elSel(){return SELK&&ELH.slice().reverse().find(h=>h.key===SELK)}
function elOverlay(){const h=elSel();if(!h||S.elEdit===false){elBarShow(false);return}
  cx.save();cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;cx.strokeStyle='#2f6bff';cx.lineWidth=Math.max(1.5,cv.width/540);cx.setLineDash([cv.width/90,cv.width/120]);const p=cv.width/180;cx.strokeRect(h.x-p,h.y-p,h.w+p*2,h.h+p*2);cx.restore();elBarShow(true)}
let ELBAR=null;
function elBar(){if(ELBAR)return ELBAR;const d=document.createElement('div');d.id='elBar';d.hidden=true;
  d.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:60;display:flex;gap:6px;align-items:center;padding:6px 8px;border-radius:12px;background:var(--panel);backdrop-filter:blur(12px);box-shadow:0 6px 24px rgba(0,0,0,.18);font:500 12px Inter,sans-serif;color:var(--t1)';
  const B=(a,l,t)=>`<button type="button" class="pbtn" data-el="${a}" title="${t||''}" style="min-width:30px;height:30px;padding:0 8px">${l}</button>`;
  d.innerHTML=`<span id="elName" style="max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.7"></span>`+B('l','◀')+B('u','▲')+B('d','▼')+B('r','▶')+B('sm','A−')+B('bg','A+')+B('ch','↔')+B('cv','↕')+B('ed','✎')+B('rs','⟲')+B('x','✕');
  d.addEventListener('click',e=>{const b=e.target.closest('[data-el]');if(!b)return;e.stopPropagation();elAct(b.dataset.el,e.shiftKey)});document.body.appendChild(d);return ELBAR=d}
function elBarShow(on){const d=elBar();d.hidden=!on;if(on){const h=elSel();$('elName').textContent=h?h.text:'';const t=T_;d.querySelectorAll('[data-el]').forEach(b=>{b.title={l:t('elMove'),u:t('elMove'),d:t('elMove'),r:t('elMove'),sm:t('elSmaller'),bg:t('elBigger'),ch:t('elCH'),cv:t('elCV'),ed:t('elEditTx'),rs:t('elReset'),x:t('elDone')}[b.dataset.el]||''})}}
function elSet(k,f){const o=S.elo[k]||(S.elo[k]={x:0,y:0,s:1});f(o);if(!o.x&&!o.y&&(o.s||1)===1)delete S.elo[k];save();draw();clearTimeout(galT);galT=setTimeout(galDraw,300)}
function elAct(a,big){const h=elSel();if(!h)return;const st=big?.02:.004;
  if(a==='x'){SELK=null;draw();return}
  if(a==='ed'){elEditText(h);return}
  if(a==='rs'){delete S.elo[SELK];if(S.elt)delete S.elt[SELK];save();draw();return}
  elSet(SELK,o=>{if(a==='l')o.x=(o.x||0)-st;if(a==='r')o.x=(o.x||0)+st;if(a==='u')o.y=(o.y||0)-st;if(a==='d')o.y=(o.y||0)+st;
    if(a==='bg')o.s=Math.min(4,(o.s||1)*1.08);if(a==='sm')o.s=Math.max(.2,(o.s||1)/1.08);
    if(a==='ch')o.x=(cv.width/2-(h.bx+h.bw/2))/cv.width;if(a==='cv')o.y=(cv.height/2-(h.by+h.bh/2))/cv.height})}
{let drag=null;const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
 const hit=(x,y)=>ELH.slice().reverse().find(h=>x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h);
 const overLogo=(x,y)=>{const h=LGHIT;return h&&x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h};
 cv.addEventListener('pointerdown',e=>{if(S.elEdit===false)return;const[x,y]=pt(e);if(overLogo(x,y))return;const h=hit(x,y);
   if(!h){if(SELK){SELK=null;draw()}return}
   e.preventDefault();e.stopPropagation();if(playing){setPlay(false)}SELK=h.key;const o=S.elo[h.key]||{x:0,y:0,s:1};drag={x,y,X:o.x||0,Y:o.y||0,k:h.key};try{cv.setPointerCapture(e.pointerId)}catch(_){}cv.style.cursor='grabbing';draw()},true);
 cv.addEventListener('pointermove',e=>{const[x,y]=pt(e);if(!drag){cv.style.cursor=S.elEdit!==false&&!overLogo(x,y)&&hit(x,y)?'move':cv.style.cursor==='move'?'':cv.style.cursor;return}
   const nx=drag.X+(x-drag.x)/cv.width,ny=drag.Y+(y-drag.y)/cv.height;const o=S.elo[drag.k]||(S.elo[drag.k]={x:0,y:0,s:1});o.x=nx;o.y=ny;draw()});
 const up=()=>{if(!drag)return;const o=S.elo[drag.k];if(o&&!o.x&&!o.y&&(o.s||1)===1)delete S.elo[drag.k];drag=null;cv.style.cursor='';save();clearTimeout(galT);galT=setTimeout(galDraw,300)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 document.addEventListener('keydown',e=>{if(!SELK||S.elEdit===false)return;const t=e.target;if(t&&(/INPUT|TEXTAREA|SELECT/.test(t.tagName)||t.isContentEditable))return;
   const m={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d'}[e.key];if(m){e.preventDefault();elAct(m,e.shiftKey)}else if(e.key==='Escape'){SELK=null;draw()}else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();elAct('rs')}})}
document.addEventListener('click',e=>{if(e.target.closest('#elResetAll')){S.elo={};S.elt={};SELK=null;save();draw();galDraw()}});
/* photos are elements too: each media slot can be moved and scaled with the same tools */
Object.assign(L.en,{elPhoto:'Photo'});Object.assign(L.ar,{elPhoto:'صورة'});
{const _cv=cover;cover=function(g,m,x,y,w,h){
  if(!ELON||!RDW||!g.canvas||g.canvas.width!==RDW||!m||!(w>0)||!(h>0))return _cv.apply(this,arguments);
  const i=media.indexOf(m);if(i<0)return _cv.apply(this,arguments);
  const key=S.tpl+'|#img'+i,o=S.elo&&S.elo[key],edit=ELMAIN&&S.elEdit!==false;if(!o&&!edit)return _cv.apply(this,arguments);
  const M=g.getTransform(),P=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([a,b])=>[M.a*a+M.c*b+M.e,M.b*a+M.d*b+M.f]),xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),bx=Math.min(...xs),by=Math.min(...ys),bw=Math.max(...xs)-bx,bh=Math.max(...ys)-by,W=g.canvas.width,H=g.canvas.height,dx=o?(o.x||0)*W:0,dy=o?(o.y||0)*H:0,s=o&&o.s?o.s:1;
  if(edit&&bw>8&&bh>8&&bw*bh<W*H*.9&&bx<W&&by<H&&bx+bw>0&&by+bh>0){const cx=bx+bw/2+dx,cy=by+bh/2+dy;ELH.push({key,text:T_('elPhoto')+' '+(i+1),x:cx-bw*s/2,y:cy-bh*s/2,w:bw*s,h:bh*s,bx,by,bw,bh})}
  if(!o||(!dx&&!dy&&s===1))return _cv.apply(this,arguments);
  const cx=bx+bw/2,cy=by+bh/2;g.save();try{g.setTransform(new DOMMatrix().translate(cx+dx,cy+dy).scale(s).translate(-cx,-cy).multiply(M));return _cv.apply(this,arguments)}finally{g.restore()}}}

/* rewrite a text in place: double-click it (or use the pencil) */
function elEditText(h){if(!h||h.key.includes('#img'))return;const r=cv.getBoundingClientRect(),k=r.width/cv.width;document.querySelectorAll('.elInp').forEach(n=>n.remove());
  const i=document.createElement('input');i.className='elInp';i.type='text';i.value=h.text;i.dir='auto';
  const fs=Math.max(13,Math.min(40,h.h*k*.8));
  i.style.cssText=`position:fixed;z-index:70;left:${Math.max(4,r.left+h.x*k-6)}px;top:${r.top+h.y*k-4}px;min-width:${Math.max(120,h.w*k+24)}px;height:${h.h*k+8}px;padding:0 8px;font:600 ${fs}px Inter,sans-serif;border:2px solid #2f6bff;border-radius:8px;background:#fff;color:#111;box-shadow:0 6px 24px rgba(0,0,0,.25);outline:none`;
  let done=false;const fin=ok=>{if(done)return;done=true;const v=i.value;i.remove();if(!ok)return;if(!S.elt)S.elt={};if(!v.trim()||v.trim()===h.orig)delete S.elt[h.key];else S.elt[h.key]=v;save();draw();clearTimeout(galT);galT=setTimeout(galDraw,300)};
  i.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter')fin(true);else if(e.key==='Escape')fin(false)});i.addEventListener('blur',()=>fin(true));
  document.body.appendChild(i);i.focus();i.select()}
cv.addEventListener('dblclick',e=>{if(S.elEdit===false)return;const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*cv.width/r.width,y=(e.clientY-r.top)*cv.height/r.height;
  const h=ELH.slice().reverse().find(h=>!h.key.includes('#img')&&x>=h.x&&x<=h.x+h.w&&y>=h.y&&y<=h.y+h.h);if(h){SELK=h.key;draw();elEditText(h)}});
