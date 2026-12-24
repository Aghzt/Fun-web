from alat import *
import time; t0=time.time(); SPP=int(sys.argv[1]) if len(sys.argv)>1 else 24; UK=int(sys.argv[2]) if len(sys.argv)>2 else 1024
bpy.ops.wm.read_factory_settings(use_empty=True); bangun(); 
for k,f in SEMUA.items(): grup(k,f)
s=bpy.context.scene; rb=[(o,k) for k in('rjBawah','rjKepala','bantal') for o in bpy.data.collections[k].objects]; k2=bpy.data.collections.new('hantu'); s.collection.children.link(k2)
for sd,zc in RJ:
    R=Matrix.Translation(gb((sd*(LB/2-1.22),0,zc)))@Matrix.Rotation(math.radians(-90 if sd>0 else 90),4,'Z')
    for o,k in rb:
        q=o.copy(); M=Matrix.Identity(4)
        if k!='rjBawah': h=gb((0,.48,-.12)); M=Matrix.Translation(h)@Matrix.Rotation(math.radians(-32),4,'X')@Matrix.Translation(-h)
        q.matrix_world=R@M; k2.objects.link(q)
for k in SEMUA:
    for o in bpy.data.collections[k].objects: o.hide_render=True
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[1].default_value=0
# gabung statis
bpy.ops.object.select_all(action='DESELECT'); ob=[o for o in bpy.data.collections['statis'].objects]
for o in ob:
    o.select_set(True)
bpy.context.view_layer.objects.active=ob[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); S=bpy.context.view_layer.objects.active; me=S.data; print('muka',len(me.polygons),round(time.time()-t0))
lm=me.uv_layers.new(name='lm'); me.uv_layers.active=lm; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(50),island_margin=.0016,area_weight=0,correct_aspect=True,scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT'); print('uv',round(time.time()-t0))
im=bpy.data.images.new('lm',UK,UK,float_buffer=True)
for m in me.materials: n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=im; m.node_tree.nodes.active=n
s.render.engine='CYCLES'; s.cycles.samples=SPP; s.cycles.max_bounces=5; s.cycles.diffuse_bounces=4; s.render.bake.margin=5; s.render.bake.use_pass_direct=True; s.render.bake.use_pass_indirect=True; s.render.bake.use_pass_color=False; bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'}); print('panggang',round(time.time()-t0))
a=np.array(im.pixels[:],np.float32).reshape(UK,UK,4)[...,:3]; np.save('lm.npy',a); 
# geometri
me.calc_loop_triangles(); cn=me.corner_normals; uvd=me.uv_layers['dekal'].data; uvl=me.uv_layers['lm'].data; V=[];N=[];C=[];K=[];U=[];L=[]; nm=[m.name.split('.')[0] for m in me.materials]
for t in me.loop_triangles:
    n0=nm[t.material_index]; col=[min(1,x)**(1/2.2) for x in srgb(PAL[n0][0])]
    for li in t.loops: v=me.vertices[me.loops[li].vertex_index].co; n=cn[li].vector; V.append((v.x,v.z,-v.y)); N.append((n.x,n.z,-n.y)); C.append((*col,PAL[n0][1])); K.append(PAL[n0][2]); U.append(tuple(uvd[li].uv)); L.append(tuple(uvl[li].uv))
np.savez('statis.npz',V=np.array(V),N=np.array(N),C=np.array(C),K=np.array(K),U=np.array(U),L=np.array(L)); print('selesai',len(V)//3,'segitiga',round(time.time()-t0))
for k in SEMUA: 
    d=gabung(k,k); np.savez(f'alat_{k}.npz',V=d[0],N=d[1],C=d[2],K=d[3],U=d[4])
