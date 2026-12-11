/* ================= Your fonts — upload families in several weights, use them in every template ================= */
Object.assign(L.en,{g_fonts:'Your fonts',ufUp:'Upload fonts',ufNote:'TTF, OTF, WOFF or WOFF2 — pick several files at once to add every weight of a family. Fonts stay in this browser for all projects.',
  f_ufHead:'Headings & wordmark',f_ufHeadW:'Headings weight',f_ufBody:'Body & small text',f_ufBodyW:'Body weight',ufDef:'Template default',ufAuto:'Auto — as designed',ufNone:'No fonts uploaded yet.',ufAdded:'{n} font files added',ufBad:'Could not read {f}',ufDel:'Remove',ufHint:'Headings are large or bold text in each template; body is the rest.',
  w100:'Thin',w200:'Extra Light',w300:'Light',w400:'Regular',w500:'Medium',w600:'Semi Bold',w700:'Bold',w800:'Extra Bold',w900:'Black'});
Object.assign(L.ar,{g_fonts:'خطوطك',ufUp:'رفع خطوط',ufNote:'TTF أو OTF أو WOFF أو WOFF2 — اختر عدة ملفات مرة وحدة عشان تضيف كل أوزان العائلة. الخطوط تبقى في هذا المتصفح لكل المشاريع.',
  f_ufHead:'العناوين والشعار المكتوب',f_ufHeadW:'وزن العناوين',f_ufBody:'النصوص الصغيرة',f_ufBodyW:'وزن النصوص',ufDef:'خط القالب الأصلي',ufAuto:'تلقائي — حسب التصميم',ufNone:'ما رفعت خطوط للحين.',ufAdded:'تمت إضافة {n} ملف خط',ufBad:'تعذّرت قراءة {f}',ufDel:'حذف',ufHint:'العناوين هي النصوص الكبيرة أو العريضة في كل قالب، والباقي نصوص صغيرة.',
  w100:'رفيع جداً',w200:'رفيع',w300:'خفيف',w400:'عادي',w500:'متوسط',w600:'شبه عريض',w700:'عريض',w800:'عريض جداً',w900:'أسود'});
const UF=[];let ufDB=null,ufEpoch=0;
function ufOpen(){if(ufDB)return ufDB;ufDB=new Promise((res,rej)=>{const r=indexedDB.open('atelier-fonts',1);r.onupgradeneeded=()=>r.result.createObjectStore('f',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return ufDB}
const ufTx=(mode,fn)=>ufOpen().then(db=>new Promise((res,rej)=>{const t=db.transaction('f',mode),st=t.objectStore('f'),q=fn(st);t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error)}));
const WKEY=[[/hairline|thin/i,100],[/extra[\s-]?light|ultra[\s-]?light/i,200],[/light/i,300],[/semi[\s-]?bold|demi/i,600],[/extra[\s-]?bold|ultra[\s-]?bold/i,800],[/black|heavy/i,900],[/bold/i,700],[/medium/i,500],[/regular|book|normal|roman/i,400]];
const ufWName=n=>{const d=/(?:^|[-_ ])([1-9]00)(?=[-_ ]|$)/.exec(n);if(d)return +d[1];for(const[r,w]of WKEY)if(r.test(n))return w;return 400};
async function ufSfnt(buf){let dv=new DataView(buf);const sig=dv.getUint32(0);let tables={};
  if(sig===0x774F4646){const n=dv.getUint16(12);for(let i=0;i<n;i++){const o=44+i*20,tag=String.fromCharCode(...new Uint8Array(buf,o,4)),off=dv.getUint32(o+4),comp=dv.getUint32(o+8),orig=dv.getUint32(o+12);
      if(tag!=='name'&&tag!=='OS/2')continue;let data=buf.slice(off,off+comp);if(comp<orig){const ds=new DecompressionStream('deflate');data=await new Response(new Blob([data]).stream().pipeThrough(ds)).arrayBuffer()}tables[tag]=new DataView(data)}}
  else if(sig===0x00010000||sig===0x4F54544F||sig===0x74727565){const n=dv.getUint16(4);for(let i=0;i<n;i++){const o=12+i*16,tag=String.fromCharCode(...new Uint8Array(buf,o,4)),off=dv.getUint32(o+8),len=dv.getUint32(o+12);if(tag==='name'||tag==='OS/2')tables[tag]=new DataView(buf,off,len)}}
  else return null;
  const r={};const os=tables['OS/2'];if(os&&os.byteLength>=64){r.w=os.getUint16(4);r.it=!!(os.getUint16(62)&1)}
  const nm=tables.name;if(nm){const cnt=nm.getUint16(2),so=nm.getUint16(4),got={};for(let i=0;i<cnt;i++){const o=6+i*12,pid=nm.getUint16(o),eid=nm.getUint16(o+2),lid=nm.getUint16(o+4),id=nm.getUint16(o+6),len=nm.getUint16(o+8),off=nm.getUint16(o+10);
      if(![1,2,4,16,17].includes(id))continue;let s='';if(pid===3||pid===0){for(let j=0;j<len;j+=2)s+=String.fromCharCode(nm.getUint16(so+off+j))}else if(pid===1){for(let j=0;j<len;j++)s+=String.fromCharCode(nm.getUint8(so+off+j))}else continue;
      const pr=(pid===3&&lid===0x409)?3:pid===3?2:1;if(!got[id]||got[id][0]<pr)got[id]=[pr,s.trim()]}
    r.fam=(got[16]||got[1]||[])[1];r.sub=(got[17]||got[2]||[])[1];if(!got[16]&&r.fam)r.fam=r.fam.replace(/\s+(thin|hairline|extra ?light|ultra ?light|light|regular|book|medium|semi ?bold|demi ?bold|bold|extra ?bold|ultra ?bold|black|heavy)$/i,'')}
  return r}
async function ufRegister(rec){try{const ff=new FontFace(rec.fam,rec.buf,{weight:String(rec.w),style:rec.it?'italic':'normal'});await ff.load();document.fonts.add(ff);rec.ff=ff;return true}catch(e){return false}}
async function ufAddFiles(files){let ok=0;for(const f of files){try{const buf=await f.arrayBuffer();let m=null;try{m=await ufSfnt(buf)}catch(_){}
      const base=f.name.replace(/\.(ttf|otf|woff2?|ttc)$/i,''),fam=(m&&m.fam)||base.replace(/[-_ ]+(thin|hairline|extra ?light|ultra ?light|light|regular|book|medium|semi ?bold|demi ?bold|bold|extra ?bold|ultra ?bold|black|heavy)(\s*italic)?$/i,'').replace(/[-_]+/g,' ').replace(/\b([1-9]00|normal|italic|oblique|latin|latin ext|cyrillic|greek|vietnamese|arabic|subset|variable|vf|webfont)\b/gi,'').replace(/\s+/g,' ').trim().replace(/\b[a-z]/g,c=>c.toUpperCase())||base;
      const w=(m&&m.w>=100&&m.w<=1000)?Math.round(m.w/100)*100:ufWName((m&&m.sub)||base),it=m&&m.it!=null?m.it:/italic|oblique/i.test(base);
      const rec={id:fam+'|'+w+'|'+(it?'i':'n')+'|'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),fam,w:Math.min(900,Math.max(100,w)),it,name:f.name,buf};
      UF.filter(x=>x.fam===rec.fam&&x.w===rec.w&&x.it===rec.it).forEach(x=>ufDel(x.id,true));
      if(await ufRegister(rec)){UF.push(rec);try{await ufTx('readwrite',st=>st.put({id:rec.id,fam:rec.fam,w:rec.w,it:rec.it,name:rec.name,buf:rec.buf}))}catch(_){}ok++}else msg(T_('ufBad').replace('{f}',f.name))}catch(e){msg(T_('ufBad').replace('{f}',f.name))}}
  if(ok){if(!S.ufHead){S.ufHead=UF[UF.length-1].fam;save()}msg(T_('ufAdded').replace('{n}',ok))}ufChanged()}
function ufDel(id,quiet){const i=UF.findIndex(x=>x.id===id);if(i<0)return;const r=UF[i];try{document.fonts.delete(r.ff)}catch(_){}UF.splice(i,1);ufTx('readwrite',st=>st.delete(id)).catch(()=>{});
  if(!quiet){const fams=new Set(UF.map(x=>x.fam));if(S.ufHead&&!fams.has(S.ufHead))S.ufHead='';if(S.ufBody&&!fams.has(S.ufBody))S.ufBody='';save();ufChanged()}}
function ufBoot(){ufTx('readonly',st=>st.getAll()).then(async all=>{for(const r of(all||[]))if(await ufRegister(r))UF.push(r);ufChanged()}).catch(()=>{})}
function ufChanged(){ufEpoch++;try{Object.keys(MKS).forEach(k=>delete MKS[k])}catch(_){}try{blurKeyBump()}catch(_){}ufUI();draw();galDraw()}
/* every canvas text call goes through ctx.font — swap the family (and weight if chosen) there */
function ufMap(v,ctx){if(!(S.ufHead||S.ufBody)||(ctx&&ctx.canvas&&ctx.canvas.__noUF))return v;
  const m=/^\s*((?:italic|oblique|normal)\s+)?((?:small-caps)\s+)?(\d{3}|bold|normal|lighter|bolder)?\s*(\d*\.?\d+)px\s+(.+)$/i.exec(v);if(!m)return v;
  let wt=m[3]||'400';const wn=wt==='bold'?700:wt==='normal'?400:+wt||400,px=+m[4],c=ctx&&ctx.canvas,md=c?Math.min(c.width,c.height):1080,head=wn>=600||px>=md*.042;
  const fam=head?(S.ufHead||''):(S.ufBody||'');if(!fam)return v;const ow=head?S.ufHeadW:S.ufBodyW;if(ow&&ow!=='auto')wt=ow;
  return `${m[1]||''}${m[2]||''}${wt} ${m[4]}px "${fam}",${m[5]}`}
(function(){[window.CanvasRenderingContext2D,window.OffscreenCanvasRenderingContext2D].forEach(C=>{if(!C)return;const P=C.prototype,d=Object.getOwnPropertyDescriptor(P,'font');if(!d||!d.set)return;
  Object.defineProperty(P,'font',{configurable:true,enumerable:d.enumerable,get:d.get,set(v){d.set.call(this,ufMap(v,this))}})})})();
function ufFams(){const m={};UF.forEach(r=>{(m[r.fam]=m[r.fam]||[]).push(r)});return m}
function ufWeights(fam){return[...new Set(UF.filter(r=>r.fam===fam).map(r=>r.w))].sort((a,b)=>a-b)}
function fontsHTML(){return section('fonts',T_('g_fonts'),`<div id="ufBox">${ufInner()}</div>`)}
function ufUI(){const box=$('ufBox');if(box)box.innerHTML=ufInner()}
function ufInner(){const F=ufFams(),fams=Object.keys(F).sort(),opt=(cur)=>`<option value="">${T_('ufDef')}</option>`+fams.map(f=>`<option value="${f.replace(/"/g,'&quot;')}"${f===cur?' selected':''}>${f}</option>`).join(''),
    wopt=(fam,cur)=>`<option value="auto">${T_('ufAuto')}</option>`+(fam?ufWeights(fam):[100,200,300,400,500,600,700,800,900]).map(w=>`<option value="${w}"${String(cur)===String(w)?' selected':''}>${w} · ${T_('w'+w)}</option>`).join('');
  return `<div class="row"><label>${T_('ufUp')}</label><div class="ctl"><span class="pbtn acc">${T_('upload')}<input type="file" id="ufFile" multiple accept=".ttf,.otf,.woff,.woff2,font/ttf,font/otf,font/woff,font/woff2"></span></div></div><p class="note">${T_('ufNote')}</p>
   <div class="uflist">${fams.length?fams.map(f=>`<div class="uff"><b style="font-family:&quot;${f}&quot;,sans-serif">${f}</b><div class="ufw">${F[f].sort((a,b)=>a.w-b.w||a.it-b.it).map(r=>`<span title="${r.name}" style="font-family:&quot;${f}&quot;;font-weight:${r.w};font-style:${r.it?'italic':'normal'}">${r.w}${r.it?' i':''} <button type="button" data-ufdel="${r.id}" aria-label="${T_('ufDel')}">×</button></span>`).join('')}</div></div>`).join(''):`<p class="note">${T_('ufNone')}</p>`}</div>
   ${row('ufHead',T_('f_ufHead'),`<select class="pill" id="ufHead">${opt(S.ufHead)}</select>`)}${row('ufHeadW',T_('f_ufHeadW'),`<select class="pill" id="ufHeadW">${wopt(S.ufHead,S.ufHeadW)}</select>`)}
   ${row('ufBody',T_('f_ufBody'),`<select class="pill" id="ufBody">${opt(S.ufBody)}</select>`)}${row('ufBodyW',T_('f_ufBodyW'),`<select class="pill" id="ufBodyW">${wopt(S.ufBody,S.ufBodyW)}</select>`)}<p class="note">${T_('ufHint')}</p>`}
document.addEventListener('change',e=>{const el=e.target;if(!el)return;if(el.id==='ufFile'){const fs=[...(el.files||[])];if(fs.length)ufAddFiles(fs);setTimeout(()=>{try{el.value=''}catch(_){}},0);return}
  if(['ufHead','ufHeadW','ufBody','ufBodyW'].includes(el.id)){S[el.id]=el.value;if(el.id==='ufHead'&&S.ufHeadW!=='auto'&&!ufWeights(el.value).includes(+S.ufHeadW))S.ufHeadW='auto';if(el.id==='ufBody'&&S.ufBodyW!=='auto'&&!ufWeights(el.value).includes(+S.ufBodyW))S.ufBodyW='auto';save();ufChanged()}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ufdel]');if(b){ufDel(b.dataset.ufdel)}});

setTimeout(ufBoot,0);
