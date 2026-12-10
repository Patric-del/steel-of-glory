import bpy, math, random
from mathutils import Vector
R=random.Random(7)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=40;sc.cycles.use_denoising=True
    try: sc.cycles.denoiser='OPENIMAGEDENOISE'
    except: pass
    sc.render.film_transparent=True;sc.cycles.max_bounces=4;sc.cycles.diffuse_bounces=2;sc.cycles.glossy_bounces=2;sc.cycles.transmission_bounces=2
    sc.view_settings.view_transform='Standard'
    for lk in ('Medium High Contrast','Standard - Medium High Contrast'):
        try: sc.view_settings.look=lk;break
        except Exception: pass
    sc.render.use_freestyle=True;sc.render.line_thickness_mode='ABSOLUTE';sc.render.line_thickness=1.1
    vl=sc.view_layers[0];vl.use_freestyle=True;fs=vl.freestyle_settings;ls=fs.linesets[0] if fs.linesets else fs.linesets.new('L')
    ls.select_by_visibility=True;ls.select_by_edge_types=True;ls.select_silhouette=True;ls.select_border=True;ls.select_crease=True
    ls.linestyle=ls.linestyle or bpy.data.linestyles.new('LS');ls.linestyle.color=(0.08,0.07,0.05);ls.linestyle.alpha=.55;ls.linestyle.thickness=1.1
    w=bpy.data.worlds.new('W');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(0.55,0.68,0.9,1);bg.inputs[1].default_value=0.42
    return sc
def mat(name,col,rough=.6,metal=0.,noise=.15,bump=.15,scale=6.,emit=None,wave=None,alpha=None):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;N=nt.nodes;L=nt.links;b=N['Principled BSDF']
    b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    tc=N.new('ShaderNodeTexCoord');nz=N.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=scale;nz.inputs['Detail'].default_value=6
    L.new(tc.outputs['Object'],nz.inputs['Vector'])
    ramp=N.new('ShaderNodeValToRGB');L.new(nz.outputs['Fac'],ramp.inputs['Fac'])
    c=Vector(col[:3]);d=c*(1-noise);l=Vector([min(1,v*(1+noise*.6)) for v in c])
    ramp.color_ramp.elements[0].color=(*d,1);ramp.color_ramp.elements[1].color=(*l,1);ramp.color_ramp.elements[0].position=.35;ramp.color_ramp.elements[1].position=.7
    gm=N.new('ShaderNodeNewGeometry');sep=N.new('ShaderNodeSeparateXYZ');L.new(gm.outputs['Position'],sep.inputs[0])
    mr=N.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=0;mr.inputs['From Max'].default_value=1.1;mr.inputs['To Min'].default_value=.62;mr.inputs['To Max'].default_value=1;L.new(sep.outputs['Z'],mr.inputs['Value'])
    dm=N.new('ShaderNodeMix');dm.data_type='RGBA';dm.blend_type='MULTIPLY';dm.inputs[0].default_value=1
    L.new(ramp.outputs['Color'],dm.inputs[6]);cr=N.new('ShaderNodeCombineColor');L.new(mr.outputs[0],cr.inputs[0]);L.new(mr.outputs[0],cr.inputs[1]);L.new(mr.outputs[0],cr.inputs[2]);L.new(cr.outputs[0],dm.inputs[7])
    L.new(dm.outputs[2],b.inputs['Base Color']);ramp=dm
    bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump
    if wave:
        wv=N.new('ShaderNodeTexWave');wv.inputs['Scale'].default_value=wave;wv.wave_profile='SIN';wv.inputs['Distortion'].default_value=0
        try: wv.bands_direction='X'
        except: pass
        L.new(tc.outputs['Object'],wv.inputs['Vector']);L.new(wv.outputs['Fac'],bp.inputs['Height']);bp.inputs['Strength'].default_value=.9
        mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=.35
        L.new(ramp.outputs[2],mx.inputs[6]);L.new(wv.outputs['Color'],mx.inputs[7]);L.new(mx.outputs[2],b.inputs['Base Color'])
    else: L.new(nz.outputs['Fac'],bp.inputs['Height'])
    L.new(bp.outputs['Normal'],b.inputs['Normal'])
    if emit:
        b.inputs['Emission Color'].default_value=(*emit[:3],1);b.inputs['Emission Strength'].default_value=emit[3]
    return m
def bev(o,w=.06,seg=2):
    md=o.modifiers.new('b','BEVEL');md.width=w;md.segments=seg;md.limit_method='ANGLE'
    return o
def box(loc,size,m,b=.06,rot=0,name='box'):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(loc[0],loc[1],loc[2]+size[2]/2));o=bpy.context.object;o.scale=size;o.rotation_euler[2]=rot
    bpy.ops.object.transform_apply(scale=True);o.data.materials.append(m)
    if b: bev(o,b)
    return o
def cyl(loc,r,h,m,v=24,rot=(0,0,0),b=0.03):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=v,location=(loc[0],loc[1],loc[2]+h/2),rotation=rot);o=bpy.context.object;o.data.materials.append(m)
    if b: bev(o,b)
    bpy.ops.object.shade_smooth();return o
def sphere(loc,r,m,half=False):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=loc,segments=32,ring_count=16);o=bpy.context.object;o.data.materials.append(m);bpy.ops.object.shade_smooth();return o
def cone(loc,r1,r2,h,m,v=16):
    bpy.ops.mesh.primitive_cone_add(radius1=r1,radius2=r2,depth=h,vertices=v,location=(loc[0],loc[1],loc[2]+h/2));o=bpy.context.object;o.data.materials.append(m);return o
def sandbags(p0,p1,m,rows=2,z=0):
    p0=Vector(p0);p1=Vector(p1);L=(p1-p0).length;n=max(1,int(L/0.62));ang=math.atan2(p1.y-p0.y,p1.x-p0.x)
    for r in range(rows):
        off=.31 if r%2 else 0
        for i in range(n- (1 if r%2 else 0)):
            t=(i*.62+off+.31)/L;p=p0+(p1-p0)*t
            o=box((p.x,p.y,z+r*.24),(0.6,0.36,0.25),m,b=.1,rot=ang+R.uniform(-.06,.06))
def camera_and_light(sc,scale,res=(900,900),target=(0,0,0),sun_dir=(1,-.35,-1.15),sun=4.3):
    cam=bpy.data.cameras.new('C');cam.type='ORTHO';cam.ortho_scale=scale;co=bpy.data.objects.new('C',cam);sc.collection.objects.link(co);sc.camera=co
    co.rotation_euler=(math.radians(60),0,math.radians(45));d=Vector((0,0,1));d.rotate(co.rotation_euler);co.location=Vector(target)+d*80
    ld=bpy.data.lights.new('S','SUN');ld.energy=sun;ld.color=(1,0.93,0.82);ld.angle=math.radians(3);lo=bpy.data.objects.new('S',ld);sc.collection.objects.link(lo)
    lo.rotation_euler=Vector(sun_dir).normalized().to_track_quat('-Z','Y').to_euler()
    sc.render.resolution_x,sc.render.resolution_y=res;sc.render.resolution_percentage=100
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,0));g=bpy.context.object;g.is_shadow_catcher=True
    return co
