import sys;sys.path.insert(0,'/home/claude/mx')
from lib import *
import bpy,math,json
from mathutils import Vector
W,H,SPP,OUT=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
sc=reset();res(sc,W,H,SPP);worldcol(sc,(.85,.82,.78),.05)
tab=noisemat('table',(.30,.22,.15),(.46,.35,.25),scale=1.2,rough=.45,bump=.08,detail=12)
plane('table',(0,0,0),(4,4),tab)
wall=noisemat('wall',(.8,.76,.7),(.86,.82,.76),scale=2,rough=.9,bump=.1)
plane('wall',(0,1.2,1),(4,2),wall,rot=(math.radians(90),0,0))
# paper cup: tapered cylinder (cone), rim, lid
R1,R0,Hc=.045,.034,.115;cy=.1
cupm=paper('cup',(.9,.89,.86),.6)
bpy.ops.mesh.primitive_cone_add(radius1=R0,radius2=R1,depth=Hc,location=(0,cy,Hc/2),vertices=128,end_fill_type='NOTHING');cu=bpy.context.object;cu.data.materials.append(cupm)
sh=cu.modifiers.new('s','SOLIDIFY');sh.thickness=.0015
lid=mat('lid',(.92,.92,.9),.35)
bpy.ops.mesh.primitive_cylinder_add(radius=R1+.003,depth=.012,location=(0,cy,Hc+.004),vertices=128);bpy.context.object.data.materials.append(lid)
bpy.ops.mesh.primitive_cylinder_add(radius=R1-.006,depth=.01,location=(0,cy,Hc+.014),vertices=128);bpy.context.object.data.materials.append(lid)
# saucer-less; a croissant-ish blob? keep a linen napkin
nap=noisemat('linen',(.78,.76,.72),(.84,.82,.78),scale=200,rough=.95,bump=.05)

sun((55,0,-40),4.2,(1,.9,.76),1.5)
gobo((-1.1,-1.0,1.9),(2.5,2.5),scale=3,thresh=.55,rot=(math.radians(55),0,math.radians(-40)))
area((1.2,-1,.6),(0,cy,.06),25,1.2,(.9,.95,1))
c=cam((0.03,-.5,.19),(0,cy,.064),lens=75)
# printable band: front 110 degrees of the cone, from 15% to 85% height
def fn(u,v):
    a=math.radians(-55+110*u)-math.pi/2   # centered toward camera (-y)
    h=Hc*(.86-.7*v);r=R0+(R1-R0)*(h/Hc)+.0016
    return Vector((r*math.cos(a+math.pi)*-1 if False else r*math.cos(a), cy+r*math.sin(a), h))
grid=gridpts(sc,None,12,4,fn)
arc=math.radians(110)*(R0+R1)/2;json.dump({'grid':grid,'gw':12,'gh':4,'asp':arc/(Hc*.7)},open(OUT+'.json','w'))
render(sc,OUT+'.jpg')
