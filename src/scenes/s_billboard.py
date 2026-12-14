import sys;sys.path.insert(0,'/home/claude/mx')
from lib import *
import bpy,math,json,random
from mathutils import Vector
W,H,SPP,OUT=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
sc=reset();res(sc,W,H,SPP)
sky(sc,elev=-2.5,rot=200,strength=.9,air=1.2)
random.seed(3)
def winmat(name,scale,lit=.35,seed=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF']
    tc=nt.nodes.new('ShaderNodeTexCoord');sep=nt.nodes.new('ShaderNodeSeparateXYZ');nt.links.new(tc.outputs['Object'],sep.inputs[0]);ad=nt.nodes.new('ShaderNodeMath');ad.operation='ADD';nt.links.new(sep.outputs[0],ad.inputs[0]);nt.links.new(sep.outputs[1],ad.inputs[1]);cmb=nt.nodes.new('ShaderNodeCombineXYZ');nt.links.new(ad.outputs[0],cmb.inputs[0]);nt.links.new(sep.outputs[2],cmb.inputs[1])
    br=nt.nodes.new('ShaderNodeTexBrick');nt.links.new(cmb.outputs[0],br.inputs['Vector'])
    br.inputs['Scale'].default_value=1;br.inputs['Mortar Size'].default_value=.7;br.inputs['Mortar Smooth'].default_value=.02;br.inputs['Brick Width'].default_value=1.7;br.inputs['Row Height'].default_value=scale;br.offset=0;br.inputs['Bias'].default_value=0
    br.inputs['Color1'].default_value=(0.01,0.012,0.016,1);br.inputs['Color2'].default_value=(0.004,0.006,0.01,1);br.inputs['Mortar'].default_value=(.05,.05,.052,1)
    # random lit windows via noise on brick color
    nz=nt.nodes.new('ShaderNodeTexWhiteNoise');nz.noise_dimensions='3D'
    sn=nt.nodes.new('ShaderNodeVectorMath');sn.operation='SNAP';sn.inputs[1].default_value=(1.7,scale,1)
    nt.links.new(cmb.outputs[0],sn.inputs[0]);nt.links.new(sn.outputs[0],nz.inputs['Vector'])
    gt=nt.nodes.new('ShaderNodeMath');gt.operation='LESS_THAN';gt.inputs[1].default_value=lit;nt.links.new(nz.outputs['Value'],gt.inputs[0])
    mo=nt.nodes.new('ShaderNodeMath');mo.operation='SUBTRACT';mo.inputs[0].default_value=1;nt.links.new(br.outputs['Fac'],mo.inputs[1])
    em=nt.nodes.new('ShaderNodeMath');em.operation='MULTIPLY';nt.links.new(gt.outputs[0],em.inputs[0]);nt.links.new(mo.outputs[0],em.inputs[1])
    em2=nt.nodes.new('ShaderNodeMath');em2.operation='MULTIPLY';em2.inputs[1].default_value=0.55;nt.links.new(em.outputs[0],em2.inputs[0])
    nt.links.new(br.outputs['Color'],b.inputs['Base Color']);b.inputs['Emission Color'].default_value=(1,.68,.38,1);nt.links.new(em2.outputs[0],b.inputs['Emission Strength'])
    b.inputs['Roughness'].default_value=.35;return m
asph=noisemat('asph',(.03,.03,.032),(.07,.07,.075),scale=40,rough=.32,bump=.15)
conc=noisemat('conc',(.11,.105,.1),(.2,.19,.18),scale=3,rough=.85,bump=.35,detail=12)
dark=mat('dark',(.025,.025,.028),.4,.6)
panel=mat('panel',(.82,.82,.8),.7)
plane('street',(0,0,0),(120,160),asph)
# sidewalk
box('kerbL',( -9.5,10,0.08),(6,80,0.16),conc);box('kerbR',(9.5,10,0.08),(6,80,0.16),conc)
# main building with blank wall carrying billboard (facing camera, -y)
box('main',(-1,26,17),(16,8,34),conc)
# side towers
for i,(x,y,w,d,h,s) in enumerate([(-14,18,10,12,46,3.2),(13,20,10,14,40,3.0),(-20,40,12,14,60,2.8),(18,44,12,12,52,3.1),(4,50,14,10,70,2.6),(-8,60,12,12,58,2.9)]):
    box('b%d'%i,(x,y,h/2 if False else h/2),(w,d,h),winmat('w%d'%i,s,lit=.3+random.random()*.15))
# billboard panel on main facade (front face y=22)
bw,bh=7.2,10.8;cx,cz=-1,21.5;fy=21.85
plane('board',(cx,fy,cz),(bw,bh),panel,rot=(math.radians(90),0,0))
# frame
fr=.28
box('frT',(cx,fy+.05,cz+bh/2+fr/2),(bw+2*fr,.35,fr),dark);box('frB',(cx,fy+.05,cz-bh/2-fr/2),(bw+2*fr,.35,fr),dark)
box('frL',(cx-bw/2-fr/2,fy+.05,cz),(fr,.35,bh),dark);box('frR',(cx+bw/2+fr/2,fy+.05,cz),(fr,.35,bh),dark)
# catwalk + lamp arms
box('walk',(cx,fy-.55,cz-bh/2-fr-.08),(bw+.6,1.1,.08),dark)
for k in range(5):box('rail%d'%k,(cx-bw/2+k*bw/4,fy-1.05,cz-bh/2-fr+.45),(.04,.04,.9),dark)
box('railT',(cx,fy-1.05,cz-bh/2-fr+.9),(bw+.6,.04,.04),dark)
lamps=[]
for k in range(3):
    x=cx-bw/3+k*bw/3;box('arm%d'%k,(x,fy-.8,cz+bh/2+fr+.05),(.06,1.6,.06),dark);box('lamp%d'%k,(x,fy-1.6,cz+bh/2+fr),(.5,.25,.18),dark);lamps.append([x,fy-1.6,cz+bh/2+fr-.1])
# street lamps
for k,(x,y) in enumerate([(-7,6),(7,14),(-7,30),(7,38)]):
    box('pole%d'%k,(x,y,3.5),(.12,.12,7),dark);pass
    point((x+(.6 if x<0 else -.6),y,6.7),1800,(1,.72,.45),.2)
# fill from street glow
area((0,-5,2),(0,20,10),2500,30,(1,.7,.45))
c=cam((4.0,2.5,1.7),(-0.9,22,20.0),lens=24)
grid=gridpts(sc,[(cx-bw/2,fy-.01,cz+bh/2),(cx+bw/2,fy-.01,cz+bh/2),(cx+bw/2,fy-.01,cz-bh/2),(cx-bw/2,fy-.01,cz-bh/2)],8,12)
json.dump({'grid':grid,'gw':8,'gh':12,'asp':bw/bh,'lamps':[proj(sc,l) for l in lamps]},open(OUT+'.json','w'))
render(sc,OUT+'.jpg')
