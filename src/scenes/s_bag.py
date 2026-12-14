import sys;sys.path.insert(0,'/home/claude/mx')
from lib import *
import bpy,math,json
from mathutils import Vector
W,H,SPP,OUT=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
sc=reset();res(sc,W,H,SPP);worldcol(sc,(.9,.85,.8),.04)
bgm=noisemat('bg',(.74,.66,.57),(.8,.72,.63),scale=3,rough=.9,bump=.05)
# seamless backdrop: floor + wall with curve approximated by two planes
plane('floor',(0,0,0),(8,8),bgm);plane('back',(0,2.0,2),(8,4),bgm,rot=(math.radians(90),0,0))
# plinth
pl=noisemat('stone',(.83,.8,.76),(.9,.88,.84),scale=7,rough=.7,bump=.12)
bpy.ops.mesh.primitive_cylinder_add(radius=.55,depth=.5,location=(0,.3,.25),vertices=96);p=bpy.context.object;p.data.materials.append(pl)
# bag: box 34 x 14 x 42 cm with slight bevel
bw,bd,bh=.34,.14,.42;by=.28;bz=.5+bh/2
pap=paper('bag',(.86,.84,.8),.8)
b=box('bag',(0,by,bz),(bw,bd,bh),pap);bpy.context.view_layer.objects.active=b
bv=b.modifiers.new('bv','BEVEL');bv.width=.004;bv.segments=2
# handles: two rope tori halves
rope=mat('rope',(.06,.055,.05),.6)
for s in (-1,1):
    bpy.ops.mesh.primitive_torus_add(major_radius=.075,minor_radius=.0055,location=(0,by+s*bd/2*.6,bz+bh/2),rotation=(math.radians(90),0,0));t=bpy.context.object;t.data.materials.append(rope)
# lights: key softbox left, rim right, sun-ish gobo
area((-1.6,-1.2,1.6),(0,.3,.75),40,1.6,(1,.96,.9))
area((1.8,.4,1.4),(0,.3,.75),18,1.0,(.95,.97,1))
sun((48,0,35),3.6,(1,.88,.72),2)
gobo((1.6,-1.6,2.6),(3,3),scale=1.4,thresh=.55,rot=(math.radians(45),0,math.radians(35)))
c=cam((.45,-1.9,.95),(0,by,.73),lens=70)
y0=by-bd/2-.0005;m=.0
corners=[(-bw/2,y0,bz+bh/2),(bw/2,y0,bz+bh/2),(bw/2,y0,bz-bh/2),(-bw/2,y0,bz-bh/2)]
json.dump({'grid':gridpts(sc,corners,4,5),'gw':4,'gh':5,'asp':bw/bh},open(OUT+'.json','w'))
render(sc,OUT+'.jpg')
