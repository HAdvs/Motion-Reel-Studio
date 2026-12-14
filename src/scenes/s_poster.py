import sys;sys.path.insert(0,'/home/claude/mx')
from lib import *
import bpy,math,json
W,H,SPP,OUT=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
sc=reset();res(sc,W,H,SPP);worldcol(sc,(.55,.6,.68),.12)
wall=noisemat('plaster',(.66,.61,.55),(.75,.71,.65),scale=2.5,rough=.9,bump=.25,detail=14)
floor=noisemat('floor',(.32,.27,.22),(.42,.36,.3),scale=1.5,rough=.6,bump=.1)
plane('wall',(0,0,1.5),(6,4),wall,rot=(math.radians(90),0,0))
plane('floor',(0,-1.5,0),(6,3),floor)
# poster 50x70 cm hung with two black clips, slight offset from wall
pw,ph=.6,.84;px,pz=0,1.32;py=-.004
pap=paper('poster',(.88,.88,.86),.55)
plane('poster',(px,py,pz),(pw,ph),pap,rot=(math.radians(90),0,0))
clip=mat('clip',(.02,.02,.02),.3,.5)
for x in (-pw/2+.06,pw/2-.06):box('clip%.2f'%x,(x,py-.008,pz+ph/2-.012),(.05,.012,.03),clip)
box('rail',(0,-.01,pz+ph/2+.004),(pw+.02,.008,.008),mat('wood',(.35,.25,.16),.5))
# sun through window + leaf gobo
sun((52,0,-28),7,(1,.9,.76),1.2)
gobo((-1.0,-2.0,3.0),(3.5,3.5),scale=1.6,thresh=.5,rot=(math.radians(50),0,math.radians(-28)))
area((-2.5,-3,1.6),(0,0,1.3),120,2.5,(.75,.82,1))
c=cam((.35,-2.35,1.22),(0,0,1.32),lens=50)
corners=[(px-pw/2,py-.001,pz+ph/2),(px+pw/2,py-.001,pz+ph/2),(px+pw/2,py-.001,pz-ph/2),(px-pw/2,py-.001,pz-ph/2)]
json.dump({'grid':gridpts(sc,corners,4,6),'gw':4,'gh':6,'asp':pw/ph},open(OUT+'.json','w'))
render(sc,OUT+'.jpg')
