"""Bundles the template fonts in the app, so templates look the same without a connection.
Usage: npm i the @fontsource packages listed below somewhere, then
       python3 android/tools/engine_fonts.py <node_modules dir>
Writes android/app/src/main/assets/fonts/ (woff2 + fonts.css). All families are SIL OFL 1.1."""
import os,re,shutil,sys
NM=sys.argv[1];HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(HERE,'../app/src/main/assets/fonts')
HEAD=open(os.path.join(HERE,'../../src/head7.html')).read();q=re.search(r'fonts\.googleapis\.com/css2\?([^"]+)"',HEAD).group(1).replace('&amp;','&')
U={'latin':'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD',
   'latin-ext':'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+1E00-1E9F,U+20A0-20AB,U+2113','arabic':'U+0600-06FF,U+0750-077F,U+0870-088E,U+0890-0891,U+0897-08E1,U+08E3-08FF,U+200C-200E,U+2010-2011,U+204F,U+2E41,U+FB50-FDFF,U+FE70-FE74,U+FE76-FEFC'}
shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT);css='';n=0;miss=[]
for fam in re.findall(r'family=([^&]+)',q):
    name,_,ax=fam.partition(':');name=name.replace('+',' ');slug=name.lower().replace(' ','-');v=[]
    if not ax:v=[('normal',400)]
    else:
        keys,vals=ax.split('@');keys=keys.split(',')
        for t in vals.split(';'):
            d=dict(zip(keys,t.split(',')));v.append(('italic' if d.get('ital')=='1' else 'normal',int(d.get('wght','400'))))
    for style,w in v:
        for sub in U:
            f=f'{slug}-{sub}-{w}-{style}.woff2';p=os.path.join(NM,'@fontsource',slug,'files',f)
            if not os.path.exists(p):
                if sub=='latin':miss.append(f)
                continue
            shutil.copy(p,OUT);n+=1
            css+=f"@font-face{{font-family:'{name}';font-style:{style};font-weight:{w};font-display:swap;src:url(https://appassets.androidplatform.net/fonts/{f}) format('woff2');unicode-range:{U[sub]}}}\n"
open(os.path.join(OUT,'fonts.css'),'w').write(css);print(n,'files; missing latin:',miss)
