import sys;sys.path.insert(0,'/home/claude/mx')
from lib import *
import bpy,math,json
from mathutils import Vector,Matrix
W,H,SPP,OUT=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
sc=reset();res(sc,W,H,SPP);worldcol(sc,(.8,.82,.86),.06)
stone=noisemat('stone',(.09,.09,.095),(.2,.2,.21),scale=9,rough=.7,bump=.4,detail=14)
plane('stone',(0,0,0),(3,3),stone)
card=paper('card',(.9,.89,.87),.7)
cw,ch,ct=.085,.055,.0007
# stack of 6 cards under, top card rotated
for k in range(6):box('st%d'%k,(.012,-.03,ct/2+.0003+k*ct),(cw,ch,ct),card,rot=(0,0,math.radians(-12+ k*.6)))
top=box('top',(-.006,.035,ct/2+.0003),(cw,ch,ct),card,rot=(0,0,math.radians(8)))
sun((40,0,130),6,(1,.9,.75),.8)
gobo((.9,.6,1.2),(2,2),scale=4,thresh=.56,rot=(math.radians(40),0,math.radians(130)))
area((-.8,-.8,.9),(0,0,0),20,1.2,(.85,.9,1))
c=cam((.0,-.16,.42),(0,.0,0),lens=50)
# top card (the single card lying on stone) printable face
o=top;z=ct+.0002
loc=[(-cw/2,ch/2,z/2),(cw/2,ch/2,z/2),(cw/2,-ch/2,z/2),(-cw/2,-ch/2,z/2)]
R=Matrix.Rotation(math.radians(8),3,'Z');C=Vector((-.006,.035,ct/2+.0003))
corners=[C+R@Vector((x,y,ct/2+.0001)) for x,y,_ in loc]
json.dump({'grid':gridpts(sc,corners,4,3),'gw':4,'gh':3,'asp':cw/ch},open(OUT+'.json','w'))
render(sc,OUT+'.jpg')
