import bpy,math,json,sys,os
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU'
    sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
    sc.cycles.use_denoising=True
    try: sc.cycles.denoiser='OPENIMAGEDENOISE'
    except: pass
    w=bpy.data.worlds.new('W');sc.world=w;w.use_nodes=True
    return sc
def res(sc,w,h,spp):
    sc.render.resolution_x=w;sc.render.resolution_y=h;sc.render.resolution_percentage=100;sc.cycles.samples=spp
    sc.cycles.max_bounces=6;sc.cycles.diffuse_bounces=3;sc.cycles.glossy_bounces=3;sc.cycles.transmission_bounces=4
    sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=90
def mat(name,col=(0.8,0.8,0.8),rough=.5,metal=0,emit=None,es=0,spec=.5):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if emit:b.inputs['Emission Color'].default_value=(*emit,1);b.inputs['Emission Strength'].default_value=es
    return m
def noisemat(name,c1,c2,scale=8,rough=.8,bump=.3,detail=8):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF']
    tc=nt.nodes.new('ShaderNodeTexCoord');nz=nt.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=scale;nz.inputs['Detail'].default_value=detail
    nt.links.new(tc.outputs['Object'],nz.inputs['Vector'])
    ramp=nt.nodes.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].color=(*c1,1);ramp.color_ramp.elements[1].color=(*c2,1)
    nt.links.new(nz.outputs['Fac'],ramp.inputs['Fac']);nt.links.new(ramp.outputs['Color'],b.inputs['Base Color']);b.inputs['Roughness'].default_value=rough
    bp=nt.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;nt.links.new(nz.outputs['Fac'],bp.inputs['Height']);nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
    return m
def box(name,loc,size,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(location=loc,rotation=rot);o=bpy.context.object;o.name=name;o.scale=(size[0]/2,size[1]/2,size[2]/2)
    bpy.ops.object.transform_apply(scale=True);o.data.materials.append(m);return o
def plane(name,loc,size,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_plane_add(location=loc,rotation=rot);o=bpy.context.object;o.name=name;o.scale=(size[0]/2,size[1]/2,1)
    bpy.ops.object.transform_apply(scale=True);o.data.materials.append(m);return o
def cam(loc,target,lens=35,sensor=36):
    bpy.ops.object.camera_add(location=loc);c=bpy.context.object;c.data.lens=lens;c.data.sensor_width=sensor
    d=Vector(target)-Vector(loc);c.rotation_euler=d.to_track_quat('-Z','Y').to_euler();bpy.context.scene.camera=c;return c
def area(loc,target,power,size,col=(1,1,1),shape='RECTANGLE',sy=None):
    bpy.ops.object.light_add(type='AREA',location=loc);l=bpy.context.object;l.data.energy=power;l.data.color=col;l.data.shape=shape;l.data.size=size
    if sy:l.data.size_y=sy
    d=Vector(target)-Vector(loc);l.rotation_euler=d.to_track_quat('-Z','Y').to_euler();return l
def sun(rot,power,col=(1,.95,.88),angle=1.0):
    bpy.ops.object.light_add(type='SUN');l=bpy.context.object;l.rotation_euler=[math.radians(a) for a in rot];l.data.energy=power;l.data.color=col;l.data.angle=math.radians(angle);return l
def point(loc,power,col=(1,.8,.6),r=.05):
    bpy.ops.object.light_add(type='POINT',location=loc);l=bpy.context.object;l.data.energy=power;l.data.color=col;l.data.shadow_soft_size=r;return l
def sky(sc,elev=20,rot=0,strength=1.0,air=1.0):
    w=sc.world;nt=w.node_tree;bg=nt.nodes['Background'];s=nt.nodes.new('ShaderNodeTexSky')
    try:s.sky_type='NISHITA'
    except: pass
    try:
        s.sun_elevation=math.radians(elev);s.sun_rotation=math.radians(rot);s.air_density=air
    except Exception as e: print('sky',e)
    nt.links.new(s.outputs['Color'],bg.inputs['Color']);bg.inputs['Strength'].default_value=strength
def worldcol(sc,col,strength=1):
    bg=sc.world.node_tree.nodes['Background'];bg.inputs['Color'].default_value=(*col,1);bg.inputs['Strength'].default_value=strength
def gridpts(sc,corners,gw,gh,fn=None):
    """corners: TL,TR,BR,BL world Vectors for a planar surface, or fn(u,v)->Vector for curved."""
    bpy.context.view_layer.update();c=sc.camera;W=sc.render.resolution_x;H=sc.render.resolution_y;pts=[]
    for j in range(gh+1):
        for i in range(gw+1):
            u=i/gw;v=j/gh
            if fn:p=fn(u,v)
            else:
                TL,TR,BR,BL=[Vector(x) for x in corners];top=TL.lerp(TR,u);bot=BL.lerp(BR,u);p=top.lerp(bot,v)
            q=world_to_camera_view(sc,c,p);pts.append([round(q.x,5),round(1-q.y,5)])
    return pts
def proj(sc,p):
    bpy.context.view_layer.update();q=world_to_camera_view(sc,sc.camera,Vector(p));return [round(q.x,5),round(1-q.y,5)]
def render(sc,path):
    sc.render.filepath=path;bpy.ops.render.render(write_still=True)
def gobo(loc,size,scale=3,thresh=.5,rot=(0,0,0)):
    """leafy shadow caster: plane with noise cut-out, invisible to camera."""
    m=bpy.data.materials.new('gobo');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear()
    out=nt.nodes.new('ShaderNodeOutputMaterial');tr=nt.nodes.new('ShaderNodeBsdfTransparent');df=nt.nodes.new('ShaderNodeBsdfDiffuse');df.inputs['Color'].default_value=(0,0,0,1)
    mx=nt.nodes.new('ShaderNodeMixShader');nz=nt.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=scale;nz.inputs['Detail'].default_value=6;nz.inputs['Roughness'].default_value=.65
    tc=nt.nodes.new('ShaderNodeTexCoord');nt.links.new(tc.outputs['Object'],nz.inputs['Vector'])
    gt=nt.nodes.new('ShaderNodeMath');gt.operation='GREATER_THAN';gt.inputs[1].default_value=thresh;nt.links.new(nz.outputs['Fac'],gt.inputs[0])
    nt.links.new(gt.outputs[0],mx.inputs['Fac']);nt.links.new(tr.outputs[0],mx.inputs[1]);nt.links.new(df.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],out.inputs['Surface'])
    o=plane('gobo',loc,size,m,rot);o.visible_camera=False;o.visible_glossy=False;return o
def paper(name,col=(.86,.86,.84),rough=.75):
    return noisemat(name,tuple(c*.97 for c in col),col,scale=140,rough=rough,bump=.04,detail=4)
