import sys;sys.path.insert(0,'/home/claude/mx')
from lib import *
import bpy,math,json
W,H,SPP,OUT=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
sc=reset();res(sc,W,H,SPP);sky(sc,elev=32,rot=210,strength=.3);sc.view_settings.exposure=-1.6
plaster=noisemat('plaster',(.07,.075,.07),(.12,.125,.12),scale=1.8,rough=.9,bump=.2,detail=14)
pave=noisemat('pave',(.42,.4,.37),(.55,.52,.48),scale=5,rough=.8,bump=.3)
dark=mat('frame',(.03,.03,.03),.35,.4)
glass=bpy.data.materials.new('glass');glass.use_nodes=True;gb=glass.node_tree.nodes['Principled BSDF'];gb.inputs['Base Color'].default_value=(.02,.025,.03,1);gb.inputs['Roughness'].default_value=.05;gb.inputs['Metallic'].default_value=.0;gb.inputs['Specular IOR Level'].default_value=1
interior=mat('int',(.18,.14,.1),.8,emit=(1,.8,.6),es=.35)
plane('ground',(0,-3,0),(20,12),pave)
box('facade',(0,.25,3),(9,.5,6),plaster)
# shop opening
sw,shh=5.2,2.9
box('win',(-.6,0.0,1.5+.05),(sw,.02,shh),glass);box('interior',(-.6,.45,1.5),(sw,.02,shh),interior)
for x in (-.6-sw/2,-.6+sw/2,.9):box('mull%.1f'%x,(x,-.02,1.5),(.08,.06,shh+.1),dark)
box('sill',(-.6,-.05,.03),(sw+.2,.12,.06),dark);box('head',(-.6,-.03,1.5+shh/2+.03),(sw+.16,.08,.08),dark)
# fascia sign board (printable)
fw,fh=3.6,.72;fx,fz=-.6,3.75;fy=-.06
sign=mat('sign',(.86,.85,.82),.55)
box('signbox',(fx,fy+.03,fz),(fw,.1,fh),sign)
box('signedge',(fx,fy+.035,fz),(fw+.06,.08,fh+.06),dark)
# planter + plant blobs, bench
box('opp',(0,-16,6),(30,2,12),noisemat('opp',(.5,.45,.4),(.62,.56,.5),scale=.8));box('planter',(2.6,-.45,.3),(.9,.5,.6),mat('pl',(.15,.14,.13),.7))
sun((52,0,32),3.0,(1,.9,.78),.8)
gobo((3.2,-4.6,6.4),(14,14),scale=.45,thresh=.55,rot=(math.radians(38),0,math.radians(32)))
c=cam((1.9,-6.2,1.55),(-.4,0,2.55),lens=32)
y=fy-.021
corners=[(fx-fw/2,y,fz+fh/2),(fx+fw/2,y,fz+fh/2),(fx+fw/2,y,fz-fh/2),(fx-fw/2,y,fz-fh/2)]
json.dump({'grid':gridpts(sc,corners,6,2),'gw':6,'gh':2,'asp':fw/fh},open(OUT+'.json','w'))
render(sc,OUT+'.jpg')
