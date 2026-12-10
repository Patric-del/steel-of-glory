import math,bpy
from lib import *
def M_(M,k):return M[k]
def container(M,x,y,z,rot=0,m=None,L=6.1,W=2.44,H=2.6):
    m=m or M['olive'];ca,sa=math.cos(rot),math.sin(rot)
    def P(u,v):return (x+ca*u-sa*v,y+sa*u+ca*v)
    box((x,y,z),(L,W,H),m,b=.04,rot=rot)
    n=int(L/0.26)
    for side in (-1,1):
        for i in range(1,n):
            u=-L/2+i*L/n;px,py=P(u,side*(W/2+.02));box((px,py,z+.12),(.09,.05,H-.24),m,b=.015,rot=rot)
    for su in (-1,1):
        for sv in (-1,1):
            px,py=P(su*(L/2-.08),sv*(W/2-.08));box((px,py,z),(.18,.18,H+.01),M['dark'],b=.02,rot=rot)
    for su in (-1,1):
        px,py=P(su*(L/2+.03),0);box((px,py,z+.1),(.06,W-.3,H-.2),m,b=.02,rot=rot)
        for k in (-.75,-.25,.25,.75):
            qx,qy=P(su*(L/2+.08),k*W/2.2);cyl((qx,qy,z+.15),.03,H-.3,M['metal'],v=6,b=0)
    for sv in (-1,1):
        px,py=P(0,sv*(W/2-.05));box((px,py,z+H-.08),(L,.1,.1),M['dark'],b=0,rot=rot)
def dish(M,x,y,z,r=1,tilt=40,rot=135):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=(x,y,z),segments=32,ring_count=16);d=bpy.context.object
    bpy.ops.object.mode_set(mode='EDIT');import bmesh;bm=bmesh.from_edit_mesh(d.data);[bm.verts.remove(v) for v in [v for v in bm.verts if v.co.z>r*0.15]];bmesh.update_edit_mesh(d.data);bpy.ops.object.mode_set(mode='OBJECT')
    sol=d.modifiers.new('s','SOLIDIFY');sol.thickness=.04;d.scale=(1,1,.55);d.rotation_euler=(math.radians(180-tilt),0,math.radians(rot));d.data.materials.append(M['white']);bpy.ops.object.shade_smooth()
    cyl((x,y,z-1.2*r),.08*r,1.2*r,M['metal'],v=8,b=0)
def window(M,x,y,z,w,h,face,frames=3):
    if face in('S','N'):
        sgn=-1 if face=='S' else 1;box((x,y,z),(w+.16,.12,h+.16),M['frame'],b=.02);box((x,y+sgn*.04,z+.08),(w,.08,h),M['glass'],b=0)
        for i in range(1,frames):box((x-w/2+i*w/frames,y+sgn*.07,z+.08),(.06,.04,h),M['frame'],b=0)
    else:
        sgn=1 if face=='E' else -1;box((x,y,z),(.12,w+.16,h+.16),M['frame'],b=.02);box((x+sgn*.04,y,z+.08),(.08,w,h),M['glass'],b=0)
        for i in range(1,frames):box((x+sgn*.07,y-w/2+i*w/frames,z+.08),(.04,.06,h),M['frame'],b=0)
def acunit(M,x,y,z):
    box((x,y,z),(1.2,.9,.7),M['white'],b=.05);cyl((x,y,z+.7),.32,.03,M['dark'],v=20,b=0)
def jeep(M,x,y,rot=0,m=None):
    m=m or M['oliveF'];ca,sa=math.cos(rot),math.sin(rot)
    def P(u,v):return (x+ca*u-sa*v,y+sa*u+ca*v)
    box((x,y,.45),(3.6,1.9,.8),m,b=.12,rot=rot);px,py=P(.95,0);box((px,py,1.25),(1.3,1.8,.18),m,b=.06,rot=rot)
    px,py=P(.3,0);box((px,py,1.25),(.08,1.7,.55),M['glass'],b=0,rot=rot)
    px,py=P(-.8,0);box((px,py,1.25),(1.8,1.86,.75),M['canvas'],b=.2,rot=rot)
    for su in (-1.15,1.15):
        for sv in (-1,1):
            px,py=P(su,sv*.95);cyl((px,py,.05),.4,.0,M['rubber'],v=1,b=0) if False else None
            bpy.ops.mesh.primitive_cylinder_add(radius=.42,depth=.32,vertices=20,location=(px,py,.42),rotation=(math.radians(90),0,rot));w=bpy.context.object;w.data.materials.append(M['rubber']);bpy.ops.object.shade_smooth()
def truck(M,x,y,rot=0):
    ca,sa=math.cos(rot),math.sin(rot)
    def P(u,v):return (x+ca*u-sa*v,y+sa*u+ca*v)
    px,py=P(0,0);box((px,py,.6),(6.6,2.3,.4),M['dark'],b=.05,rot=rot)
    px,py=P(2.5,0);box((px,py,1.0),(1.6,2.3,1.7),M['oliveF'],b=.15,rot=rot);qx,qy=P(3.32,0);box((qx,qy,1.9),(.06,2.0,.6),M['glass'],b=0,rot=rot)
    px,py=P(-.9,0);box((px,py,1.0),(4.6,2.4,.5),M['oliveF'],b=.05,rot=rot)
    bpy.ops.mesh.primitive_cylinder_add(radius=1.2,depth=4.6,vertices=24,location=(px,py,1.5),rotation=(0,math.radians(90),rot));c=bpy.context.object;c.scale=(1,1,1);c.data.materials.append(M['canvas']);bpy.ops.object.shade_smooth()
    bpy.ops.object.mode_set(mode='EDIT');import bmesh;bm=bmesh.from_edit_mesh(c.data);[bm.verts.remove(v) for v in [v for v in bm.verts if v.co.x>0.05]];bmesh.update_edit_mesh(c.data);bpy.ops.object.mode_set(mode='OBJECT')
    for su in (-2.4,-1.2,2.4):
        for sv in (-1,1):
            px,py=P(su,sv*1.05);bpy.ops.mesh.primitive_cylinder_add(radius=.5,depth=.4,vertices=20,location=(px,py,.5),rotation=(math.radians(90),0,rot));w=bpy.context.object;w.data.materials.append(M['rubber']);bpy.ops.object.shade_smooth()
