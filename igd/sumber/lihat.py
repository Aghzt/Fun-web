import sys,bpy,numpy as np,math
from orang import *
def bersih(): bpy.ops.wm.read_factory_settings(use_empty=True)
def jala(nama,V,tri,uv=None,halus=True):
    m=bpy.data.meshes.new(nama); P=np.stack([V[:,0],-V[:,2],V[:,1]],1); used,inv=np.unique(tri,return_inverse=True); m.from_pydata(P[used].tolist(),[],inv.reshape(-1,3).tolist()); m.update()
    if uv is not None:
        l=m.uv_layers.new(); l.data.foreach_set('uv',uv.reshape(-1))
    if halus: m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
    o=bpy.data.objects.new(nama,m); bpy.context.collection.objects.link(o); return o
def bahan(n,c,rough=.5,sss=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=rough
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.02,.008,.004)
    return m
def kamera(p,t,fov=30,w=1200,h=700,spp=32):
    s=bpy.context.scene; c=bpy.data.cameras.new('k'); c.angle=math.radians(fov); o=bpy.data.objects.new('k',c); s.collection.objects.link(o); from mathutils import Vector; o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); s.camera=o; s.render.engine='CYCLES'; s.cycles.samples=spp; s.cycles.use_denoising=True; s.render.resolution_x=w; s.render.resolution_y=h; s.render.threads_mode='AUTO'; s.view_settings.view_transform='AgX'
def lampu(p,e,uk=1,c=(1,1,1),t=(0,0,1)):
    from mathutils import Vector
    l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=uk; l.color=c; o=bpy.data.objects.new('l',l); o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.collection.objects.link(o)
def simpan(p): bpy.context.scene.render.filepath=p; bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    bersih(); kul=bahan('k',(.55,.33,.22),.5,.15); mt=bahan('m',(.9,.9,.88),.2); x=0
    names=sys.argv[1].split(',') if len(sys.argv)>1 else list(ORANG)
    for n in names:
        V=bentuk(ORANG[n]); V=V-[0,V[:13380,1].min(),0]; V=V+[x,0,0]; o=jala(n,V,segitiga('body')[:,:,0]); o.data.materials.append(kul); e=jala(n+'e',V,segitiga(['helper-l-eye','helper-r-eye'])[:,:,0]); e.data.materials.append(mt); x+=.95 if len(sys.argv)<3 else .34; print(n,'tinggi',round(V[:13380,1].max(),2))
    if len(sys.argv)>2: kamera((x/2-.17,-2.6,1.5),(x/2-.17,0,1.52),24 if len(names)>4 else 18,1400,420,24)
    else: kamera((x/2-.45,-11,1.3),(x/2-.45,0,.85),64,1500,360,16)
    lampu((x/2-2,-4,4),300,2,t=(x/2,0,1)); lampu((x/2+4,-2,3),120,2,(.8,.9,1),t=(x/2,0,1)); w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.5,.55,.6,1); w.node_tree.nodes['Background'].inputs[1].default_value=.5
    simpan('./lihat.png')
