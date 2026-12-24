from kulit import *
import bpy
ref=bentuk(dict(g=.55,umur=28,ras=(.15,.75,.1),berat=.5)); U=np.load('uvbaru.npy'); bersih()
tri=[];tt=[]
for f,t,s in zip(F,FT,isl):
    for a,b,c in ((0,1,2),(0,2,3)): tri.append((f[a],f[b],f[c])); tt.append((t[a],t[b],t[c]))
tri=np.array(tri);tt=np.array(tt); o=jala('b',ref,tri,U[tt]); jala('e',ref,segitiga(['helper-l-eye','helper-r-eye'])[:,:,0])
im=bpy.data.images.new('ao',1024,1024,float_buffer=False); m=bpy.data.materials.new('m'); m.use_nodes=True; n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=im; m.node_tree.nodes.active=n; o.data.materials.append(m)
s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.samples=48; w=bpy.data.worlds.new('w'); s.world=w; w.light_settings.distance=.05
bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.bake(type='AO',margin=6); im.filepath_raw='./peta/ao.png'; im.file_format='PNG'; im.save()
