import os
HERE=os.path.dirname(os.path.abspath(__file__));os.chdir(HERE)
head=open('head7.html').read().replace('</style>\n</head>','\n'+open('glass.css').read()+'</style>\n</head>',1);assert 'LIQUID GLASS' in head
lib=open('../vendor/mp4-muxer.js').read()
gif=open('../vendor/gifenc.js').read()
js=open('eng7.js').read()+open('eng7m.js').read()+open('eng7c.js').read()+open('eng7g.js').read()+open('eng7h.js').read()+open('eng7i.js').read()+open('eng7logo.js').read()+open('eng7k.js').read()+open('eng7s.js').read()+open('eng7l.js').read()+open('eng7d.js').read()+open('eng7e.js').read()+open('eng7v.js').read()+open('eng7f.js').read()+open('eng7b.js').read()+open('imgmap.js').read()+open('ui7_head.js').read()+open('ui7_body.js').read()+open('ui7_pro.js').read()+open('ui7_font.js').read()+open('ui7_rf.js').read()+open('ui7_lib.js').read()+open('ui7_ted.js').read()+open('ui7_edit.js').read()+open('ui7_els.js').read()+open('ui7_nt.js').read()+open('ui7_kc.js').read()+open('ui7_kd.js').read()+open('ui7_ll.js').read()+open('ui7_vg.js').read()+open('ui7_v5.js').read()+open('ui7_v6.js').read()+open('ui7_pk.js').read()+open('ui7_sv.js').read()+open('ui7_sf.js').read()+open('ui7_gx.js').read()+open('ui7_rv.js').read()+open('ui7_rx.js').read()+open('catalog.js').read()+open('ui7_cloud.js').read()+open('ui7_plus.js').read()+open('ui7_native.js').read()+"""
S.custom.forEach(c=>{try{regCustom(c)}catch(e){}});S.tpl=tplAlias(S.tpl);if(S.lib&&!LIB.some(x=>x.k===S.lib))S.lib='';if(!L[S.lang])S.lang='en';
applyTheme();loadSamples();sizeCanvas();buildLayout();buildTL();applyLang();$('play').classList.toggle('paused',!playing);draw();loadFonts();
loadFX().then(()=>{blurKeyBump();draw();galDraw();filmSoon()});if(S.sndMode==='auto')autoSound();else if(S.sndMode==='lib'&&S.lib)libLoad(S.lib,true);
requestAnimationFrame(t=>{last=t;tick(t)});proUI();proBoot();
"""
import os,json
# Firebase web config: FIREBASE_WEB_CONFIG (JSON, e.g. a CI secret) wins over src/firebase.web.json.
# These are public client identifiers; data access is decided by firebase/firestore.rules.
_fb=json.loads(os.environ.get('FIREBASE_WEB_CONFIG') or open('firebase.web.json').read())
if os.environ.get('FIREBASE_EMULATOR'):_fb['emulator']={'host':'127.0.0.1','auth':'http://127.0.0.1:9099','firestore':8080,'storage':9199}
if os.environ.get('MRS_PAY_FORM') and _fb.get('emulator'):_fb['emulator']['payForm']=os.environ['MRS_PAY_FORM']
fbcfg="<script>window.MRS_FB="+json.dumps(_fb)+";</script>\n"
page=head+fbcfg+"<script>/* mp4-muxer 5.2.2, MIT */\n"+lib+"\n</script>\n<script>/* gifenc 1.0.3, MIT (c) Matt DesLauriers */\nvar GIFENC=(function(){var exports={};\n"+gif+"\nreturn exports})();\n</script>\n<script>\n{\n"+js+"\n}\n</script>\n</body>\n</html>\n"
open('../dist/index.html','w').write(page)
print(len(page))


# one version for the site and both apps: 1.0, 1.1 … 2.0. Its build number is 100 for 1.0, 101 for 1.1, 200 for 2.0.
# minApp keeps apps from before 1.0, which fetched templates on their own, to the one update there is now.
import json
v=json.load(open('version.json'));a,b=map(int,v['version'].split('.'));assert b<100
json.dump({**v,'minApp':a*100+b,'notes':[]},open('../dist/version.json','w'))
# test build only (emulator runs): the same page with an evaluation hook for the end-to-end tests
if os.environ.get('FIREBASE_EMULATOR'):open('../dist/test.html','w').write(page.replace("requestAnimationFrame(t=>{last=t;tick(t)});","requestAnimationFrame(t=>{last=t;tick(t)});window.__ev=c=>eval(c);"))

# the store and the dashboard
import importlib.util as _u;_s=_u.spec_from_file_location('web_build',os.path.join(HERE,'../web/build.py'));_m=_u.module_from_spec(_s);_s.loader.exec_module(_m);_m.build(_fb)
