import json,os
from PIL import Image
D={}
for n in ['billboard','store','poster','bag','cup','cards']:
    p='/home/claude/mx/out_%s'%n
    if not os.path.exists(p+'.jpg'):continue
    Image.open(p+'.jpg').convert('RGB').save('/home/claude/fx/out/mx_%s.jpg'%n,quality=86)
    d=json.load(open(p+'.json'));D[n]=d
open('/home/claude/chk/mxdata.js','w').write('const MXD='+json.dumps(D,separators=(',',':'))+';\n')
print(list(D))
