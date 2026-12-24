# foto.py keluaran w h azimut elevasi jarak tint nama [bidik] : foto produk mainan, latar tembus
import sys,os,math; import bpy,numpy as np; from mathutils import Vector
out,w,h,az,el,js,tint,nm=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]),float(sys.argv[5]),float(sys.argv[6]),sys.argv[7],sys.argv[8]; bd=[float(v) for v in sys.argv[9].split(',')] if len(sys.argv)>9 else None
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; S.cycles.samples=48; S.cycles.use_denoising=True; S.cycles.device='CPU'; S.cycles.max_bounces=4; S.view_settings.view_transform='AgX' if 0 else 'Standard'; S.render.film_transparent=True
TINT=np.array([int(tint[i:i+2],16)/255 for i in(0,2,4)]); d=np.load(f'hasil/{nm}.npz'); P=[];C=[];X=[];I=[];b=0
for i in range(len(d['nama'])): P.append(d[f'P{i}_0']); C.append(d[f'C{i}_0']); X.append(d[f'X{i}_0']); I.append(d[f'I{i}_0']+b); b+=len(P[-1])
P,C,X,I=map(np.concatenate,(P,C,X,I)); lo,hi=P.min(0),P.max(0); c=(lo+hi)/2 if bd is None else np.array(bd); R=np.linalg.norm(hi-lo)/2 if bd is None else 1; s=1/R; V=(P-c)*s; V=np.stack([V[:,0],-V[:,2],V[:,1]],1); me=bpy.data.meshes.new(nm); me.from_pydata(V.tolist(),[],I.tolist()); lin=((C/255.+.055)/1.055)**2.4; lin=np.where((X[:,1]==0)[:,None],lin*(((TINT+.055)/1.055)**2.4)/.64,lin); at=me.color_attributes.new('c','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.c_[lin,np.ones(len(lin))].ravel().astype(np.float32)); M={}
for f,t in zip(me.polygons,I[:,0]):
    j,g=int(X[t,1]),int(X[t,2]); k=(j,g//16)
    if k not in M:
        m=bpy.data.materials.new('m'); m.use_nodes=True; nt=m.node_tree; B=nt.nodes['Principled BSDF']; a=nt.nodes.new('ShaderNodeVertexColor'); a.layer_name='c'; nt.links.new(a.outputs[0],B.inputs['Base Color']); B.inputs['Roughness'].default_value=max(.10,.72-g/255*.75); B.inputs['Metallic'].default_value=.8 if j==3 else 0; B.inputs['Subsurface Weight'].default_value=.12 if j in(0,1) else 0; B.inputs['Subsurface Radius'].default_value=(.03,.03,.03); B.inputs['Coat Weight'].default_value=.35 if j in(0,1) else 0
        if j==6: nt.links.new(a.outputs[0],B.inputs['Emission Color']); B.inputs['Emission Strength'].default_value=2
        M[k]=len(me.materials); me.materials.append(m)
    f.material_index=M[k]
me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.set_sharp_from_angle(angle=.65); o=bpy.data.objects.new(nm,me); S.collection.objects.link(o)
cam=bpy.data.cameras.new('c'); cam.lens=70; co=bpy.data.objects.new('c',cam); a,e=math.radians(az),math.radians(el); dr=Vector((math.sin(a)*math.cos(e),-math.cos(a)*math.cos(e),math.sin(e))); co.location=dr*js; co.rotation_euler=dr.to_track_quat('Z','Y').to_euler(); S.collection.objects.link(co); S.camera=co
def area(p,sz,en,col): L=bpy.data.lights.new('l','AREA'); L.size=sz; L.energy=en; L.color=col; q=bpy.data.objects.new('l',L); q.location=p; q.rotation_euler=Vector(p).to_track_quat('Z','Y').to_euler(); S.collection.objects.link(q)
area((-3,-3,4),2.5,420,(1,.96,.9)); area((4,-1.5,2),2,160,(.8,.9,1)); area((1,4,3),2,260,(1,.95,.85)); w_=bpy.data.worlds.new('w'); S.world=w_; w_.use_nodes=True; w_.node_tree.nodes['Background'].inputs[0].default_value=(.75,.8,.85,1); w_.node_tree.nodes['Background'].inputs[1].default_value=.55
S.render.resolution_x=w; S.render.resolution_y=h; S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'; S.render.filepath=os.path.abspath(out); bpy.ops.render.render(write_still=True)
