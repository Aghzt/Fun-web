# Alat bangun model mainan plastik. Koordinat game: x kanan, y atas, z depan. Satuan meter.
import bpy, bmesh, math, numpy as np, random
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
TAU=math.tau
# jenis bahan: 0 plastik tim (warna dari pasukan) 1 plastik 2 karet 3 logam 4 kaca 5 kayu 6 menyala 7 daun 8 kain 9 tembok 10 karbon
MATS=[] ; IDM={}
def W(h): return tuple(int(h[i:i+2],16) for i in (1,3,5))
def bahan(w,j=1,g=.5):
    k=(w,j,g)
    if k not in IDM: IDM[k]=len(MATS); MATS.append((W(w) if isinstance(w,str) else w,j,g)); m=bpy.data.materials.new(str(len(MATS)-1))
    return IDM[k]
TIM=bahan('#d2d2d2',0,.55); TIMG=bahan('#9c9c9c',0,.5); TIMT=bahan('#f4f4f4',0,.6); KARET=bahan('#26241f',2,.15); BAJA=bahan('#8b8f93',3,.6); BAJAG=bahan('#4a4d52',3,.5); KACA=bahan('#1d2b33',4,.95); KAYU=bahan('#a97c4a',5,.2); KAYUG=bahan('#6e4d2c',5,.2); HITAM=bahan('#1b1b1d',1,.5); KARBON=bahan('#23252a',10,.55); MERAH=bahan('#d8362a',1,.6); KUNING=bahan('#f3b91f',1,.6); PUTIH=bahan('#f1ede2',1,.5); JINGGA=bahan('#ee6f1c',1,.6); BIRU=bahan('#2c6fb3',1,.6); HIJAU=bahan('#4d8a34',1,.6); TANAH=bahan('#7a5b3b',9,.05); KARUNG=bahan('#b59d6c',8,.05); KAIN=bahan('#7d8250',8,.05); BETON=bahan('#b4aea2',9,.08); LAMPU=bahan('#fff2c0',6,.5); LAMPUM=bahan('#ff3b2a',6,.5)
class Model:
    def __init__(s,nama): s.nama=nama; s.bag={}; s.piv={}; s.kini='badan'; s.M=[Matrix.Identity(4)]; s.bag['badan']=bmesh.new(); s.piv['badan']=(0,0,0)
    def bagian(s,n,piv=(0,0,0)): s.kini=n; s.bag.setdefault(n,bmesh.new()); s.piv.setdefault(n,piv); return s
    def di(s,p=(0,0,0),ry=0,rx=0,rz=0,sk=1):
        class C:
            def __enter__(c): s.M.append(s.M[-1]@Matrix.Translation(Vector(p))@Matrix.Rotation(math.radians(ry),4,'Y')@Matrix.Rotation(math.radians(rx),4,'X')@Matrix.Rotation(math.radians(rz),4,'Z')@Matrix.Scale(sk,4))
            def __exit__(c,*a): s.M.pop()
        return C()
    def tempel(s,bm,m,halus=True):
        for f in bm.faces: f.material_index=m; f.smooth=halus
        bm.transform(s.M[-1]); d=bpy.data.meshes.new('t'); bm.to_mesh(d); bm.free(); s.bag[s.kini].from_mesh(d); bpy.data.meshes.remove(d)
    def bevel(s,bm,b,seg):
        if b>0: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if len(e.link_faces)==2 and e.calc_face_angle(0)>.35],offset=b,segments=seg,profile=.5,affect='EDGES',clamp_overlap=True)
    def kotak(s,c,u,m,b=.03,seg=2,ujung=(1,1),geser=(0,0),rx=0,ry=0,rz=0): # ujung: skala sisi atas (x,z)
        bm=bmesh.new(); w,h,d=(v/2 for v in u); V=[bm.verts.new((x*w*(ujung[0] if y>0 else 1)+(geser[0] if y>0 else 0),y*h,z*d*(ujung[1] if y>0 else 1)+(geser[1] if y>0 else 0))) for y in(-1,1) for x,z in((-1,-1),(1,-1),(1,1),(-1,1))]
        for f in((0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)): bm.faces.new([V[i] for i in f])
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces); s.bevel(bm,min(b,min(w,h,d)*.9),seg); bm.transform(Matrix.Translation(Vector(c))@Matrix.Rotation(math.radians(ry),4,'Y')@Matrix.Rotation(math.radians(rx),4,'X')@Matrix.Rotation(math.radians(rz),4,'Z')); s.tempel(bm,m)
    def sil(s,c,r,h,m,sb='y',n=20,b=.02,r2=None,seg=2,miring=None):
        bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=h); s.bevel(bm,min(b,h*.45,r*.8),seg)
        R=Matrix.Rotation(-math.pi/2,4,'X') if sb=='y' else Matrix.Rotation(math.pi/2,4,'Y') if sb=='x' else Matrix.Identity(4)
        if miring: R=Matrix.Rotation(math.radians(miring[0]),4,'X')@Matrix.Rotation(math.radians(miring[1]),4,'Z')@R
        bm.transform(Matrix.Translation(Vector(c))@R); s.tempel(bm,m)
    def prisma(s,P,l,m,b=.03,x=0,seg=2): # P: titik (z,y) penampang samping, ditarik sepanjang x
        bm=bmesh.new(); A=[bm.verts.new((x-l/2,y,z)) for z,y in P]; B=[bm.verts.new((x+l/2,y,z)) for z,y in P]; n=len(P); bm.faces.new(A); bm.faces.new(B[::-1])
        for i in range(n): bm.faces.new((A[i],B[i],B[(i+1)%n],A[(i+1)%n]))
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces); s.bevel(bm,b,seg); s.tempel(bm,m)
    def denah(s,P,h,m,b=.03,y=0,seg=2,ujung=1,rot=None): # P: titik (x,z) dilihat dari atas, ditarik ke atas
        bm=bmesh.new(); A=[bm.verts.new((x,y,z)) for x,z in P]; B=[bm.verts.new((x*ujung,y+h,z*ujung)) for x,z in P]; n=len(P); bm.faces.new(A); bm.faces.new(B[::-1])
        for i in range(n): bm.faces.new((A[i],B[i],B[(i+1)%n],A[(i+1)%n]))
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces); s.bevel(bm,b,seg); s.tempel(bm,m)
    def putar(s,P,m,n=24,c=(0,0,0),sb='y'): # P: (r,y) diputar
        bm=bmesh.new(); R=[]
        for r,y in P: R.append([bm.verts.new((r*math.sin(i/n*TAU),y,r*math.cos(i/n*TAU))) for i in range(n)] if r>1e-4 else [bm.verts.new((0,y,0))])
        for a,b in zip(R,R[1:]):
            for i in range(n):
                j=(i+1)%n
                if len(a)==1 and len(b)>1: bm.faces.new((a[0],b[j],b[i]))
                elif len(b)==1 and len(a)>1: bm.faces.new((a[i],a[j],b[0]))
                elif len(a)>1: bm.faces.new((a[i],a[j],b[j],b[i]))
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces); T=Matrix.Identity(4) if sb=='y' else Matrix.Rotation(math.pi/2,4,'X') if sb=='z' else Matrix.Rotation(-math.pi/2,4,'Z'); bm.transform(Matrix.Translation(Vector(c))@T); s.tempel(bm,m)
    def bola(s,c,r,m,n=2,u=(1,1,1),acak=0,benih=1):
        bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=n,radius=r); rd=random.Random(benih)
        if acak:
            f=[(Vector((rd.gauss(0,1),rd.gauss(0,1),rd.gauss(0,1))).normalized(),rd.uniform(0,6),rd.uniform(2.2,4.5)) for _ in range(7)]
            for v in bm.verts: k=v.co.normalized(); v.co*=1+acak*sum(math.sin(k.dot(a)*q+p) for a,p,q in f)/3
        for v in bm.verts: v.co=Vector((v.co.x*u[0]+c[0],v.co.y*u[1]+c[1],v.co.z*u[2]+c[2]))
        s.tempel(bm,m)
    def pipa(s,P,r,m,n=8,tutup=True): # tabung mengikuti titik; r angka atau daftar
        bm=bmesh.new(); P=[Vector(p) for p in P]; R=[]; up=Vector((0,1,0))
        for i,p in enumerate(P):
            t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized(); a=t.cross(up if abs(t.y)<.95 else Vector((1,0,0))).normalized(); b=t.cross(a); q=r[i] if isinstance(r,(list,tuple)) else r; R.append([bm.verts.new(p+a*q*math.cos(k/n*TAU)+b*q*math.sin(k/n*TAU)) for k in range(n)])
        for a,b in zip(R,R[1:]):
            for i in range(n): bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
        if tutup: bm.faces.new(R[0]); bm.faces.new(R[-1])
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces); s.tempel(bm,m)
    def roda(s,c,r,w,velg=None,n=18):
        s.sil(c,r,w,KARET,'x',n,r*.16,seg=2); g=1 if c[0]>=0 else -1; s.sil((c[0]+g*w*.5,c[1],c[2]),r*.58,w*.12,TIM if velg is None else velg,'x',12,r*.05); s.sil((c[0]+g*w*.57,c[1],c[2]),r*.18,w*.14,TIMG,'x',8,r*.03)
    def rantai(s,x,w,R,y0,y1,z0,z1,n=46): # sabuk rantai tank: bentuk stadion di bidang zy, ruas demi ruas
        rr=(y1-y0)/2; cy=(y0+y1)/2; L=(z1-z0)-2*rr; K=2*L+TAU*rr; bm=bmesh.new()
        def ti(u):
            u=u%K
            if u<L: return (z0+rr+u,y1,0)
            u-=L
            if u<math.pi*rr: a=u/rr; return (z1-rr+rr*math.sin(a),cy+rr*math.cos(a),a)
            u-=math.pi*rr
            if u<L: return (z1-rr-u,y0,math.pi)
            u-=L; a=u/rr; return (z0+rr-rr*math.sin(a),cy-rr*math.cos(a),math.pi+a)
        for i in range(n):
            z,y,a=ti(i/n*K); d=K/n*.86; M=Matrix.Translation(Vector((x,y,z)))@Matrix.Rotation(a,4,'X'); 
            for (u,v,h) in ((w,d,.09),(w*.86,d*.4,.15)):
                b2=bmesh.new(); bmesh.ops.create_cube(b2,size=1); b2.transform(M@Matrix.Diagonal((u,h,v,1))); d2=bpy.data.meshes.new('r'); b2.to_mesh(d2); b2.free(); bm.from_mesh(d2); bpy.data.meshes.remove(d2)
        s.tempel(bm,KARET,False)
    def cetak(s,vox=.02,halus=6,tri=900,mati=None): # lebur jadi satu cetakan plastik (untuk prajurit)
        n=s.kini; me=bpy.data.meshes.new('c'); s.bag[n].to_mesh(me); o=bpy.data.objects.new('c',me); bpy.context.scene.collection.objects.link(o); a=o.modifiers.new('r','REMESH'); a.mode='VOXEL'; a.voxel_size=vox; b=o.modifiers.new('s','SMOOTH'); b.factor=.5; b.iterations=halus; d=o.modifiers.new('d','DECIMATE'); dg=bpy.context.evaluated_depsgraph_get(); k=len(o.evaluated_get(dg).to_mesh().loop_triangles) or 1; me0=o.evaluated_get(dg).to_mesh(); me0.calc_loop_triangles(); k=len(me0.loop_triangles); d.ratio=min(1,tri/k); dg=bpy.context.evaluated_depsgraph_get(); m2=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); bm=bmesh.new(); bm.from_mesh(m2)
        for f in bm.faces: f.material_index=TIM if mati is None else mati; f.smooth=True
        s.bag[n]=bm; bpy.data.objects.remove(o)
def aoVertex(P,N,bvh,n=40,jauh=3.,lantai=None):
    rd=np.random.RandomState(3); D=rd.randn(n,3); D/=np.linalg.norm(D,axis=1,keepdims=True); o=np.zeros(len(P))
    for i in range(len(P)):
        nn=N[i]; h=0.; t=0.
        for d in D:
            c=d@nn
            if c<0: d=-d; c=-c
            t+=c; p=P[i]+nn*.012+d*.004; hit=bvh.ray_cast(Vector(p),Vector(d),jauh)
            if hit[0] is not None: h+=c*(1-hit[3]/jauh*.75)
            elif lantai is not None and d[1]<-1e-3:
                q=(lantai-p[1])/d[1]
                if 0<q<jauh: h+=c*(1-q/jauh)*.6
        o[i]=1-h/max(t,1e-6)
    return o
def keluarkan(M,lod=(1.,.22),lantai=0.,ao=True,sudut=38,jauh=3.):
    """hasil: daftar bagian {nama,piv,lod:[(P,N,C,X,I)]}; X=(ao,jenis,kilap,0)"""
    hasil=[]; semua=bmesh.new()
    for n,bm in M.bag.items():
        d=bpy.data.meshes.new('a'); bm.to_mesh(d); semua.from_mesh(d); bpy.data.meshes.remove(d)
    bvh=BVHTree.FromBMesh(semua) if ao else None
    for n,bm in M.bag.items():
        if not bm.faces: continue
        L=[]
        for r in lod:
            me=bpy.data.meshes.new('e'); bm.to_mesh(me)
            for m in bpy.data.materials: me.materials.append(m)
            me.set_sharp_from_angle(angle=math.radians(sudut)); o=bpy.data.objects.new('e',me); bpy.context.scene.collection.objects.link(o)
            if r<1: k=o.modifiers.new('d','DECIMATE'); k.ratio=r; k.use_collapse_triangulate=True
            w=o.modifiers.new('w','WEIGHTED_NORMAL'); w.keep_sharp=True; w.weight=60; dg=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(dg).to_mesh(); e.calc_loop_triangles(); nt=len(e.loop_triangles); lt=np.zeros(nt*3,np.int32); e.loop_triangles.foreach_get('loops',lt); mi=np.zeros(nt,np.int32); e.loop_triangles.foreach_get('material_index',mi); lv=np.zeros(len(e.loops),np.int32); e.loops.foreach_get('vertex_index',lv); V=np.zeros(len(e.vertices)*3,np.float32); e.vertices.foreach_get('co',V); V=V.reshape(-1,3); CN=np.zeros(len(e.loops)*3,np.float32); e.corner_normals.foreach_get('vector',CN); CN=np.nan_to_num(CN.reshape(-1,3),nan=0.); CN[np.abs(CN).sum(1)<.1]=(0,1,0)
            P=V[lv[lt]]; N=CN[lt]; mt=np.repeat(mi,3); key=np.concatenate([np.round(P*2000).astype(np.int64),np.round(N*60).astype(np.int64),mt[:,None]],1); _,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); P,N,mt=P[ix],N[ix],mt[ix]; I=inv.reshape(-1,3); I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])]; T=np.array([(*MATS[k][0],MATS[k][1],int(MATS[k][2]*255)) for k in range(len(MATS))]); A=aoVertex(P,N,bvh,jauh=jauh,lantai=lantai) if ao else np.ones(len(P)); L.append((P,N,T[mt][:,:3],np.stack([np.clip(A*255,0,255),T[mt][:,3],T[mt][:,4],np.zeros(len(P))],1).astype(np.uint8),I)); bpy.data.objects.remove(o)
        hasil.append(dict(nama=n,piv=M.piv[n],lod=L))
    return hasil
