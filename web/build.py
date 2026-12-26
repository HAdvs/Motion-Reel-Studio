"""Builds the store and the dashboard: dist/store.html, dist/admin.html and the store's preview pictures. Called by src/build.py."""
import os,re,json,shutil
W=os.path.dirname(os.path.abspath(__file__));D=os.path.join(W,'../dist')
FONTS='<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600&family=Inter:wght@400;500;600&family=IBM+Plex+Mono&display=swap" rel="stylesheet">'
def build(fb):
    r=lambda n:open(os.path.join(W,n)).read()
    logos=re.findall(r'<img class="blogo b(day|night)"[^>]*?src="(data:image/svg\+xml;base64,[^"]+)"',open(os.path.join(W,'../src/head7.html')).read());assert len(logos)==2
    logo='<template id="logo">'+''.join(f'<img class="{k}" alt="" src="{s}">' for k,s in logos)+'</template>'
    for n,title,body,robots in [('store','Motion Reel Studio Store','<header class="top"></header><main></main>',''),('admin','Motion Reel Studio Admin','<div class="adm"><nav class="side"></nav><main></main></div>','<meta name="robots" content="noindex">')]:
        js=r('core.js')+r(n+'.js');assert '</script' not in js
        open(os.path.join(D,n+'.html'),'w').write(f'<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n{robots}<link rel="icon" href="data:,">\n<title>{title}</title>\n{FONTS}\n<style>\n{r("ui.css")}</style>\n</head>\n<body>\n{logo}{body}<div id="toast" role="status" hidden></div>\n<script>window.MRS_FB={json.dumps(fb)};</script>\n<script type="module">\n{js}</script>\n</body>\n</html>\n')
    lib=os.path.join(W,'../android/app/src/main/assets/library');out=os.path.join(D,'store');shutil.rmtree(out,ignore_errors=True);shutil.copytree(lib,os.path.join(out,'lib'),ignore=shutil.ignore_patterns('*.json'));shutil.copy(os.path.join(lib,'library.json'),out)
