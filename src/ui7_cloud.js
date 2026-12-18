/* ======================================================================
   Cloud bridge. Inside the Motion Reel Studio Android app the page has
   window.MRSNative. Project saves go to the account's cloud through the
   app, the project picked in the app opens here, and exports are handed
   to the phone (saved to Downloads and offered to share). In a normal
   browser nothing below runs and the tool works exactly as before.
   ====================================================================== */
const MRSN=(typeof window!=='undefined'&&window.MRSNative)?window.MRSNative:null;
let MRS_REV=-1,MRS_CREATED=0,MRS_T=0;
function mrsRecord(){let bytes=0;try{for(const m of media)if(m.file&&m.file.size)bytes+=m.file.size}catch(e){}
  return JSON.stringify({id:curPid,name:S.projName||T_('untitledP'),tpl:S.tpl,tplName:TN[S.tpl]?TN[S.tpl].en[0]:S.tpl,thumb:projThumb(),state:snapS(),baseRev:MRS_REV,created:MRS_CREATED||Date.now(),bytes})}
function mrsPush(){if(!MRSN||!curPid)return;clearTimeout(MRS_T);MRS_T=setTimeout(()=>{try{MRSN.saveProject(mrsRecord());if(MRS_REV>=0)MRS_REV++}catch(e){console.warn('cloud save',e)}},400)}
if(MRSN){
  document.documentElement.classList.add('in-app');
  const _ps=projSave;projSave=async function(){await _ps();mrsPush()};
  const _pb=proBoot;proBoot=async function(){
    let o=null;try{const j=MRSN.openProject();o=j?JSON.parse(j):null}catch(e){}
    if(o&&o.id){
      MRS_REV=+o.rev||0;MRS_CREATED=Date.now();let st={};try{st=JSON.parse(o.state||'{}')}catch(e){}
      try{const old=await pGet(o.id);await pPut(Object.assign({media:[],logo:null,slots:{},audio:null,sample:true,thumb:''},old||{},{id:o.id,name:o.name||'',updated:Date.now(),state:st}))}catch(e){}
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
