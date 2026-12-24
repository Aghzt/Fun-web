# Memanggang cahaya: merah = bulan dan langit, hijau = lampu umum, biru = lampu kamar. python panggang.py spp ukuran
from rumah import *; import time; t0=time.time(); SPP,UK=int(sys.argv[1]),int(sys.argv[2])
def siapkan(obs): # keraskan pengubah, hitung UV tekstur per objek (meter), simpan zona
    for o in obs:
        me=o.data
        if 'bev' in o:
            bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(o['bev'][0],.49*min(e.calc_length() for e in bm.edges)),segments=int(o['bev'][1]) if o['bev'][0]>.015 else 1,affect='EDGES',profile=.6,clamp_overlap=True); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.update()
        n=len(me.vertices); P=np.zeros(n*3,np.float32); me.vertices.foreach_get('co',P); P=P.reshape(-1,3); P=np.stack([P[:,0],P[:,2],-P[:,1]],1); nl=len(me.loops); vi=np.zeros(nl,np.int32); me.loops.foreach_get('vertex_index',vi); np_=len(me.polygons); N=np.zeros(np_*3,np.float32); me.polygons.foreach_get('normal',N); N=N.reshape(-1,3); N=np.abs(np.stack([N[:,0],N[:,2],N[:,1]],1)); lt=np.zeros(np_,np.int32); me.polygons.foreach_get('loop_total',lt); f=np.repeat(np.arange(np_),lt); ax=(N+[.0,.02,.01]).argmax(1)[f]; p=P[vi]; lap=PAL[me.materials[0].name.split('.')[0]][1]
        uv=np.where((ax==0)[:,None],p[:,[2,1]],np.where((ax==1)[:,None],p[:,[0,2]],p[:,[0,1]]))
        if lap in(4,9,12,13,14) and n:
            ek=np.ptp(P,axis=0); g=int(ek.argmax()); sb=np.array([[2,1],[0,2],[0,1]])[ax]; tk=sb[:,0]==g; uv=np.where(tk[:,None],uv[:,::-1],uv); h=(abs(hash((round(float(P[:,0].mean()),2),round(float(P[:,1].mean()),2),round(float(P[:,2].mean()),2))))%997)/997; uv=uv-uv.min(0)+[h*3,h*5.3]
        l=me.uv_layers.new(name='teks'); l.data.foreach_set('uv',uv.astype(np.float32).reshape(-1)); a=me.attributes.new('zona','INT','FACE'); a.data.foreach_set('value',[int(o['zona'])]*np_)
def ambil(me): # ke larik per sudut segitiga
    me.calc_loop_triangles(); T=me.loop_triangles; nt=len(T); L=np.zeros(nt*3,np.int32); T.foreach_get('loops',L); mi=np.zeros(nt,np.int32); T.foreach_get('material_index',mi); pi=np.zeros(nt,np.int32); T.foreach_get('polygon_index',pi); vi=np.zeros(len(me.loops),np.int32); me.loops.foreach_get('vertex_index',vi); P=np.zeros(len(me.vertices)*3,np.float32); me.vertices.foreach_get('co',P); P=P.reshape(-1,3)[vi[L]]; N=np.zeros(len(me.loops)*3,np.float32); me.corner_normals.foreach_get('vector',N); N=N.reshape(-1,3)[L]; uv=lambda n:(lambda a:(me.uv_layers[n].data.foreach_get('uv',a),a.reshape(-1,2)[L])[1])(np.zeros(len(me.loops)*2,np.float32)); z=np.zeros(len(me.polygons),np.int32); me.attributes['zona'].data.foreach_get('value',z); nm=[m.name.split('.')[0] for m in me.materials]; r=lambda A:np.stack([A[:,0],A[:,2],-A[:,1]],1); lp=np.array([PAL[n][1] for n in nm])[mi].repeat(3); wr=np.array([[int(PAL[n][0][i:i+2],16) for i in(1,3,5)] for n in nm])[mi].repeat(3,0); return dict(V=r(P),N=r(N),T=uv('teks'),D=uv('dekal'),Z=z[pi].repeat(3),L=lp,C=wr,**({'M':uv('lm')} if 'lm' in me.uv_layers else {}))
def gabung(k):
    bpy.ops.object.select_all(action='DESELECT'); ob=list(bpy.data.collections[k].objects); siapkan(ob)
    for o in ob: o.select_set(True)
    bpy.context.view_layer.objects.active=ob[0]; bpy.ops.object.join(); return bpy.context.view_layer.objects.active
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); bangun(); benda(); s=bpy.context.scene
    for k in SEMUA:
        if k=='hp' or 1: o=gabung(k); np.savez(f'benda_{k}.npz',**ambil(o.data)); bpy.data.objects.remove(o)
    json.dump([[round(float(v),3) for v in q] for q in TABRAK],open('tabrak.json','w')); json.dump({str(k):[float(x) for x in v] for k,v in Zr.items()},open('zona.json','w')); S=gabung('statis'); me=S.data; print('muka',len(me.polygons),round(time.time()-t0),flush=True)
    lm=me.uv_layers.new(name='lm'); me.uv_layers.active=lm; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(50),island_margin=1.6/UK,area_weight=0,correct_aspect=True,scale_to_bounds=False); bpy.ops.object.mode_set(mode='OBJECT'); print('uv',round(time.time()-t0),flush=True)
    np.savez('statis.npz',**ambil(me)); print('simpan geometri',round(time.time()-t0),flush=True)
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,0,0,1); w.node_tree.nodes['Background'].inputs[1].default_value=.22; q=bpy.data.lights.new('m','SUN'); q.energy=2.2; q.angle=.02; q.color=(1,0,0); o=bpy.data.objects.new('m',q); o.rotation_euler=(-gb((-.55,.62,-.42))).to_track_quat('-Z','Y').to_euler(); s.collection.objects.link(o)
    for z,l in LAMPU.items():
        for c in l: p=bpy.data.lights.new('l','POINT'); p.energy={0:40,8:34,16:16,7:26,15:30,9:14}.get(z,36); p.shadow_soft_size=.05; p.color=(0,0,1) if z in KAMAR else (0,1,0); o=bpy.data.objects.new('l',p); o.location=gb((c[0],c[1]-.10,c[2])); s.collection.objects.link(o)
    im=bpy.data.images.new('lm',UK,UK,float_buffer=True)
    for m in me.materials: n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=im; m.node_tree.nodes.active=n
    bpy.ops.object.select_all(action='DESELECT'); S.select_set(True); bpy.context.view_layer.objects.active=S
    s.render.engine='CYCLES'; s.cycles.samples=SPP; s.cycles.max_bounces=5; s.cycles.diffuse_bounces=4; s.cycles.sample_clamp_indirect=4; s.render.bake.margin=4; s.render.bake.use_pass_color=False; bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'}); print('panggang',round(time.time()-t0),flush=True)
    a=np.array(im.pixels[:],np.float32).reshape(UK,UK,4)[...,:3]; np.save('lm.npy',a.astype(np.float16)); print('selesai',round(time.time()-t0),flush=True)
