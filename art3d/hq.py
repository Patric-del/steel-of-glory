import sys,math,bpy;sys.path.insert(0,'/home/claude/sog3d')
from lib import *
from parts import *
stage=int(sys.argv[sys.argv.index('--')+1]);out=sys.argv[sys.argv.index('--')+2]
sc=reset()
OL=(0.17,0.22,0.07);SAND=(0.55,0.42,0.22)
M=dict(conc=mat('conc',(0.5,0.47,0.41),.9,noise=.14,bump=.08,scale=3),concD=mat('concD',(0.33,0.32,0.3),.9,noise=.12,scale=3),
 olive=mat('olive',OL,.55,noise=.18,bump=.1),oliveF=mat('oliveF',OL,.6,noise=.2),tan=mat('tan',(0.48,0.34,0.15),.6,noise=.2),
 sand=mat('sand',SAND,1,noise=.18,bump=.4,scale=12),glass=mat('glass',(0.04,0.1,0.14),.06,metal=.4,noise=.05,bump=0),
 metal=mat('metal',(0.5,0.52,0.55),.4,metal=.8,noise=.1),dark=mat('dark',(0.06,0.06,0.06),.6),white=mat('white',(0.82,0.83,0.82),.35,noise=.05),
 red=mat('red',(0.6,0.03,0.02),.4,emit=(1,0.1,0.05,8)),gold=mat('gold',(0.85,0.62,0.18),.3,metal=.9),flag=mat('flag',(0.08,0.2,0.08),.8,noise=.1),
 net=mat('net',(0.2,0.25,0.12),.95,noise=.45,bump=.6,scale=14),hesco=mat('hesco',(0.58,0.5,0.34),1,noise=.25,bump=.5,scale=8),
 lamp=mat('lamp',(1,0.9,0.6),.3,emit=(1,0.85,0.5,6)),rubber=mat('rubber',(0.03,0.03,0.03),.8),frame=mat('frame',(0.2,0.21,0.22),.5,metal=.5),
 canvas=mat('canvas',(0.3,0.31,0.17),.95,noise=.25,bump=.3,scale=10),stripe=mat('stripe',(0.9,0.7,0.1),.5),mesh=mat('mesh',(0.35,0.35,0.33),.5,metal=.6))
def flag(x,y,h=7):
    cyl((x,y,0),.06,h,M['metal'],v=8);sphere((x,y,h+.08),.12,M['gold'])
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=16,y_subdivisions=8,size=1,location=(x+.9,y,h-.6),rotation=(math.radians(90),0,0));f=bpy.context.object;f.scale=(1.8,1.1,1);f.data.materials.append(M['flag'])
    w=f.modifiers.new('w','WAVE');w.height=.1;w.width=.7;w.speed=0;w.use_normal=False;w.use_y=False
def mast(x,y,h,z=0):
    for dx,dy in ((-.35,-.35),(.35,-.35),(.35,.35),(-.35,.35)): cyl((x+dx,y+dy,z),.05,h,M['metal'],v=6,b=0)
    for k in range(1,int(h),2):
        box((x,y,z+k),(.8,.8,.05),M['metal'],b=0)
    cyl((x,y,z+h),.03,2.2,M['metal'],v=6,b=0);sphere((x,y,z+h+2.3),.13,M['red'])
    for k in range(2): cyl((x+.45,y-.45,z+h-1-k*1.2),.07,.9,M['white'],v=8,b=0)
def crates(x,y,n=4):
    for i in range(n): box((x+(i%2)*1.05,y+(i//2)*1.05,0),(1,1,.9),M['tan'],b=.05,rot=R.uniform(-.1,.1))
    box((x+.5,y+.5,.9),(1,1,.9),M['tan'],b=.05,rot=.2)
def barrels(x,y,n=5,z=0):
    for i in range(n):
        o=cyl((x+(i%3)*.62,y+(i//3)*.62,z),.29,.88,mat('bar%d'%i,(0.1,0.22,0.32) if i%2 else (0.45,0.1,0.04),.45,metal=.5),v=16)
        cyl((x+(i%3)*.62,y+(i//3)*.62,z+.3),.3,.04,M['dark'],v=16,b=0)
def hesco(p0,p1,h=1.4,z=0):
    p0=Vector(p0);p1=Vector(p1);L=(p1-p0).length;n=max(1,int(L/1.05));ang=math.atan2(p1.y-p0.y,p1.x-p0.x)
    for i in range(n):
        p=p0+(p1-p0)*((i+.5)/n);box((p.x,p.y,z),(1.0,1.0,h),M['mesh'],b=.02,rot=ang);box((p.x,p.y,z+h-.02),(.94,.94,.08),M['sand'],b=.03,rot=ang)
        box((p.x,p.y,z),(.98,1.02,h-.06),M['hesco'],b=.03,rot=ang)
def lightpole(x,y,h=6):
    cyl((x,y,0),.08,h,M['metal'],v=8);box((x,y,h),(.7,.3,.25),M['dark'],b=.02);box((x,y-.16,h-.02),(.6,.02,.18),M['lamp'],b=0)
def hpad(x,y,z,r=3.2):
    cyl((x,y,z),r,.12,M['concD'],v=40);cyl((x,y,z+.12),r*.92,.02,M['white'],v=40,b=0);cyl((x,y,z+.13),r*.84,.02,M['concD'],v=40,b=0)
    for bx,by,sx,sy in ((-0.7,0,.3,2.0),(0.7,0,.3,2.0),(0,0,1.2,.3)): box((x+bx,y+by,z+.14),(sx,sy,.02),M['white'],b=0)
def building(x,y,z,w,d,h,m,floors=1,winS=3,winE=2,parapet=True):
    box((x,y,z),(w,d,h),m,b=.08)
    for k in range(1,int(h/1.2)):
        box((x,y,z+k*1.2),(w+.04,d+.04,.04),M['concD'],b=0)
    fh=h/floors
    for f in range(floors):
        zz=z+f*fh+fh*.32
        for i in range(winS): window(M,x-w/2+(i+.5)*w/winS,y-d/2-.02,zz,w/winS*.62,fh*.42,'S')
        for i in range(winE): window(M,x+w/2+.02,y-d/2+(i+.5)*d/winE,zz,d/winE*.62,fh*.42,'E')
    if parapet:
        for (cx,cy,sx,sy) in ((x,y-d/2+.1,w,.2),(x,y+d/2-.1,w,.2),(x-w/2+.1,y,.2,d),(x+w/2-.1,y,.2,d)): box((cx,cy,z+h),(sx,sy,.45),m,b=.04)
def road_bits():pass
if stage==1:
    box((0,0,0),(11,9,.3),M['conc'],b=.08)
    container(M,-1.2,0.8,.3);container(M,1.7,-1.0,.3,rot=math.pi/2,m=M['tan']);container(M,-1.2,0.8,2.9)
    for i in range(14): box((-4.1+i*.43,-.52,5.5),(.4,3.0,.08),M['net'],b=0)
    sandbags((-5,-3.6),(1.2,-4.2),M['sand'],rows=3,z=.3);sandbags((-5,-3.6),(-5,3.5),M['sand'],rows=3,z=.3)
    for px,py in ((2.6,2.2),(5.2,2.2),(2.6,4.2),(5.2,4.2)): cyl((px,py,.3),.06,2.6,M['metal'],v=6,b=0)
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=14,y_subdivisions=10,size=1,location=(3.9,3.2,2.85));n=bpy.context.object;n.scale=(3.6,2.6,1);n.data.materials.append(M['net']);d=n.modifiers.new('d','DISPLACE');tx=bpy.data.textures.new('t','CLOUDS');tx.noise_scale=.6;d.texture=tx;d.strength=.35
    crates(3,2.6,4);mast(-4,2.6,8,.3);dish(M,-1.8,0.4,6.7,.8);flag(1.4,3.4,6.5);barrels(3.6,-3.4,4,.3);jeep(M,4.4,-1.2,math.pi/2)
    box((-3.2,-2.4,.3),(1.4,.9,1.0),M['oliveF'],b=.06);cyl((-3.2,-2.4,1.3),.1,.4,M['dark'],v=8)
elif stage==2:
    box((0,0,0),(14,11.5,.35),M['conc'],b=.08)
    building(-.8,.6,.35,9,6.2,6.4,M['conc'],floors=2,winS=4,winE=3)
    for i in range(3): acunit(M,-3.6+i*2.4,1.8,6.75)
    for i in range(2): box((-2.6+i*4,-2.62,2.2),(1.0,.5,.6),M['white'],b=.04)
    box((-.8,-2.95,.35),(1.6,.5,2.4),M['frame'],b=.04);box((-.8,-3.3,2.75),(2.4,1.2,.12),M['concD'],b=.03)
    mast(-4.4,2.6,6,6.75);dish(M,1.6,2.0,8.2,1.0)
    container(M,5.3,-1.0,.35,rot=math.pi/2);container(M,5.3,-1.0,2.95,rot=math.pi/2,m=M['tan'])
    hesco((-6.6,-5.2),(2.4,-5.2));hesco((-6.6,-5.2),(-6.6,4.8))
    sandbags((3.3,-5.0),(6.6,-5.0),M['sand'],rows=3,z=.35)
    jeep(M,1.5,-4.0,0);flag(6.3,4.7,8);flag(4.4,5.0,7);crates(-5.8,3.8,4);lightpole(6.4,-4.2);barrels(3.3,3.8,5,.35)
else:
    box((0,0,0),(17.5,14.5,.4),M['conc'],b=.1)
    building(-.5,.8,.4,12.5,8.6,4.4,M['concD'],floors=1,winS=5,winE=3,parapet=False);box((-.5,.8,4.8),(12.9,9.0,.35),M['conc'],b=.08)
    building(-1.4,1.4,5.15,7.6,5.6,3.4,M['conc'],floors=1,winS=1,winE=1,parapet=False)
    box((-1.4,-1.42,5.9),(7.0,.08,1.9),M['glass'],b=0);box((2.42,1.4,5.9),(.08,5.0,1.9),M['glass'],b=0)
    for i in range(1,6): box((-1.4-3.5+i*7/6,-1.48,5.9),(.08,.06,1.9),M['frame'],b=0)
    box((-1.4,1.4,8.55),(8.0,6.0,.35),M['concD'],b=.05);hpad(-1.4,1.4,8.9,2.6)
    for i in range(3): acunit(M,3.0+i*0*1.4,-2.0+i*1.6,5.15)
    cyl((6.2,4.4,4.8),1.1,2.6,M['conc'],v=24);sphere((6.2,4.4,8.3),1.7,M['white']);cyl((6.2,4.4,7.3),1.75,.12,M['dark'],v=32,b=0)
    mast(-6.3,4.4,11,4.8);dish(M,4.3,-1.2,6.6,1.3);dish(M,-5.6,-1.6,6.0,.9,35,-20)
    hesco((-8.2,-6.8),(4.6,-6.8),1.6);hesco((-8.2,-6.8),(-8.2,6.4),1.6);hesco((6.0,-6.8),(8.4,-6.8),1.6)
    box((-.5,-3.62,.4),(2.2,.4,2.6),M['frame'],b=.04);box((-.5,-4.2,3.0),(3.4,1.6,.15),M['concD'],b=.03)
    for i in range(2): box((-1.5+i*2,-4.3,.4),(.25,.25,2.6),M['concD'],b=.03)
    jeep(M,4.0,-4.9,0);jeep(M,6.6,-4.6,0.1);jeep(M,-4.4,-4.9,0)
    flag(7.8,6.4,9);flag(5.9,6.7,8);flag(4.0,7.0,7);lightpole(7.9,-5.6,7);lightpole(-7.6,-5.9,7);barrels(-7.3,4.6,6,.4);container(M,7.3,1.0,.4,rot=math.pi/2)
co=camera_and_light(sc,34,res=(1100,1100),target=(0,0,4))
from bpy_extras.object_utils import world_to_camera_view as w2c
p=w2c(sc,co,Vector((0,0,0.0)));print('ORIGIN',p.x*1100,(1-p.y)*1100)
sc.render.filepath=out;bpy.ops.render.render(write_still=True)
