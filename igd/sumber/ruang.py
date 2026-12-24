# Ruangan IGD. Koordinat game: x kanan, y atas, z ke arah kamera (jauh = -z). Kepala ranjang menempel dinding kiri/kanan.
import bpy, bmesh, math, numpy as np, sys, json
from mathutils import Matrix, Vector
LB,DP,TG=6.3,9.4,3.0
Z0,Z1=-6.4,3.0
RJ=[(-1,-.62),(1,-.62),(-1,-3.55),(1,-3.55)]  # sisi, z tengah ranjang 1..4
def gb(p): return Vector((p[0],-p[2],p[1]))
MAT={}
# nama: warna sRGB, kasar, kode bahan (0 polos 1 lantai 2 dinding 3 langit 4 tirai 5 logam 6 kaca 7 pendar 8 dekal 9 kayu 10 plastik kilap)
PAL={'dkrem':('#efe6d0',.7,2),'dhijau':('#8fc4b4',.6,2),'garis':('#c9a35f',.5,0),'lantai':('#c6cfc9',.25,1),'langit':('#e9ece8',.9,3),'plin':('#4f7d72',.4,0),'panel':('#eef1ee',.35,10),'panel2':('#5d9c90',.4,10),'tirai':('#4a9a92',.85,4),'rel':('#c3cbce',.25,5),'logam':('#b8c2c6',.25,5),'gelap':('#2b333b',.5,0),'putih':('#f3f4f1',.4,10),'biru':('#2f63ad',.45,10),'merah':('#c8372b',.4,10),'kuning':('#e8b52e',.45,10),'hitam':('#1c2024',.45,10),'kayu':('#a9794b',.5,9),'kayu2':('#d8c19a',.45,9),'kaca':('#0d1a34',.08,6),'pendar':('#fffdf2',.5,7),'pendarh':('#ffe2a8',.5,7),'pmerah':('#ff4a38',.5,7),'dekal':('#ffffff',.6,8),'daun':('#4f8a45',.6,0),'tanah':('#6b4a35',.8,0),'krom':('#d6dde0',.12,5),'abu':('#9aa5a8',.5,0),'stain':('#aeb9bd',.22,5),'galon':('#7fb7dd',.15,10),'kht':('#1b1c22',.30,10),'kbr':('#2f55b8',.32,10),'emas':('#e9bd5a',.22,5),'tlm':('#a81e3a',.75,0)}
def srgb(h): c=[int(h[i:i+2],16)/255 for i in(1,3,5)]; return [((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c]
def mat(n):
    if n in MAT: return MAT[n]
    c,r,k=PAL[n]; m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*srgb(c),1); b.inputs['Roughness'].default_value=r
    if k==5: b.inputs['Metallic'].default_value=.0
    if k==7: b.inputs['Emission Color'].default_value=(*srgb(c),1); b.inputs['Emission Strength'].default_value={'pendar':5.2,'pendarh':5.0,'pmerah':3.2}[n]
    MAT[n]=m; return m
KOL='statis'
def kumpul(o): 
    k=bpy.data.collections.get(KOL) or bpy.data.collections.new(KOL)
    if k.name not in [c.name for c in bpy.context.scene.collection.children]: bpy.context.scene.collection.children.link(k)
    for c in list(o.users_collection): c.objects.unlink(o)
    k.objects.link(o); return o
def objek(nm,V,F,m,halus=False,uv=None):
    d=bpy.data.meshes.new(nm); d.from_pydata([gb(v) for v in V],[],F); d.update(); o=bpy.data.objects.new(nm,d); bpy.context.scene.collection.objects.link(o); d.materials.append(mat(m)); l=d.uv_layers.new(name='dekal')
    if uv: 
        for p in d.polygons:
            for i,li in enumerate(p.loop_indices): l.data[li].uv=uv[p.index][i]
    if halus: d.polygons.foreach_set('use_smooth',[True]*len(d.polygons))
    return kumpul(o)
def kotak(c,s,m,bev=0,rot=(0,0,0),seg=2,buang=()):
    x,y,z=[v/2 for v in s]; V=[(sx*x,sy*y,sz*z) for sx in(-1,1) for sy in(-1,1) for sz in(-1,1)]; F=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]; nm=['-x','+x','-y','+y','-z','+z']; F=[f for f,n in zip(F,nm) if n not in buang]
    R=Matrix.Rotation(rot[1],3,'Y')@Matrix.Rotation(rot[0],3,'X')@Matrix.Rotation(rot[2],3,'Z'); V=[tuple(R@Vector(v)+Vector(c)) for v in V]; o=objek('k',V,F,m)
    if bev:
        bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=seg,affect='EDGES',profile=.6,clamp_overlap=True); bm.to_mesh(o.data); bm.free(); o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); mod=o.modifiers.new('n','WEIGHTED_NORMAL'); mod.keep_sharp=False
    return o
def silinder(a,b,r,m,n=14,r2=None,tutup=True):
    a,b=Vector(a),Vector(b); d=(b-a); L=d.length; q=Vector((0,1,0)).rotation_difference(d.normalized()).to_matrix(); r2=r if r2 is None else r2; V=[];F=[]
    for i in range(n): t=i/n*2*math.pi; V.append(tuple(a+q@Vector((math.cos(t)*r,0,math.sin(t)*r)))); V.append(tuple(a+q@Vector((math.cos(t)*r2,L,math.sin(t)*r2))))
    for i in range(n): j=(i+1)%n; F.append((i*2,i*2+1,j*2+1,j*2))
    o=objek('s',V,F,m,True)
    if tutup:
        k=len(V); objek('t',[V[i*2] for i in range(n)],[tuple(range(n))],m); objek('t',[V[i*2+1] for i in range(n)][::-1],[tuple(range(n))],m)
    return o
def lempeng(P,m,uv=None): return objek('l',P,[tuple(range(len(P)))],m,uv=[uv] if uv else None)
def pipa(tt,r,m,n=8): 
    for a,b in zip(tt[:-1],tt[1:]): silinder(a,b,r,m,n,tutup=False)
def tirai(p0,p1,y0,y1,gel=.05,n=90,m='tirai',fase=0):
    p0,p1=Vector(p0),Vector(p1); d=p1-p0; L=d.length; u=d/L; s=Vector((-u.z,0,u.x)); V=[];F=[]; R=9
    for i in range(n+1):
        t=i/n
        for j in range(R): v=j/(R-1); a=gel*(.45+.55*(1-v)+.25*math.sin(t*7+fase)); w=math.sin(t*L*30+fase+1.1*math.sin(t*11+fase))*a+.012*math.sin(t*L*71+v*3); p=p0+u*(t*L)+s*w; V.append((p.x,y0+(y1-y0)*v,p.z))
    for i in range(n):
        for j in range(R-1): a=i*R+j; F.append((a,a+1,a+R+1,a+R))
    return objek('tirai',V,F,m,True)
def dekal(c,n,w,h,slot): # c titik tengah, n arah hadap ('x+','x-','z+')
    # atlas 4x4
    i,j=slot%4,slot//4; e=.004; u0,u1,v1,v0=i/4+e,(i+1)/4-e,1-j/4-e,1-(j+1)/4+e; r={'x+':Vector((0,0,-1)),'x-':Vector((0,0,1)),'z+':Vector((1,0,0)),'z-':Vector((-1,0,0))}[n]*w/2; y=Vector((0,h/2,0)); c=Vector(c); return lempeng([tuple(c-r-y),tuple(c+r-y),tuple(c+r+y),tuple(c-r+y)],'dekal',[(u0,v0),(u1,v0),(u1,v1),(u0,v1)])
def bangun():
    X=LB/2
    # lantai dan langit
    lempeng([(-X,0,Z1),(X,0,Z1),(X,0,Z0),(-X,0,Z0)],'lantai'); lempeng([(-X,TG,Z0),(X,TG,Z0),(X,TG,Z1),(-X,TG,Z1)],'langit')
    for s in(-1,1):
        x=s*X; q=lambda y0,y1,m,dx=0: lempeng([(x-s*dx,y0,Z0),(x-s*dx,y0,Z1),(x-s*dx,y1,Z1),(x-s*dx,y1,Z0)][::s if s<0 else 1] if s>0 else [(x-s*dx,y0,Z1),(x-s*dx,y0,Z0),(x-s*dx,y1,Z0),(x-s*dx,y1,Z1)],m)
        q(0,1.18,'dhijau'); q(1.24,TG,'dkrem'); kotak((x-s*.012,1.21,(Z0+Z1)/2),(.03,.07,DP),'garis'); kotak((x-s*.01,.05,(Z0+Z1)/2),(.024,.10,DP),'plin')
    # dinding jauh dengan pintu kaca
    pw=1.25; ph=2.25; z=Z0
    for a,b in((-X,-pw),(pw,X)): lempeng([(a,0,z),(b,0,z),(b,1.18,z),(a,1.18,z)],'dhijau'); lempeng([(a,1.24,z),(b,1.24,z),(b,TG,z),(a,TG,z)],'dkrem'); kotak(((a+b)/2,1.21,z+.012),(b-a,.07,.03),'garis'); kotak(((a+b)/2,.05,z+.01),(b-a,.10,.024),'plin')
    lempeng([(-pw,ph,z),(pw,ph,z),(pw,TG,z),(-pw,TG,z)],'dkrem')
    for x in(-pw,pw,0): kotak((x,ph/2,z+.0),(.07,ph,.10),'logam',.008)
    kotak((0,ph+.03,z),(pw*2+.1,.09,.12),'logam',.01); kotak((0,ph+.17,z+.07),(1.5,.20,.10),'panel',.012)
    for s in(-1,1): lempeng([(s*.62-.59,.02,z-.01),(s*.62+.59,.02,z-.01),(s*.62+.59,ph,z-.01),(s*.62-.59,ph,z-.01)],'kaca'); silinder((s*.16,.85,z+.07),(s*.16,1.45,z+.07),.014,'krom')
    dekal((0,ph+.17,z+.125),'z+',.80,.20,12)
    # jendela malam kiri kanan pintu
    for s in(-1,1): 
        cx=s*2.18; kotak((cx,1.95,z+.02),(1.20,.92,.06),'putih',.01); lempeng([(cx-.54,1.55,z+.055),(cx+.54,1.55,z+.055),(cx+.54,2.35,z+.055),(cx-.54,2.35,z+.055)],'kaca'); kotak((cx,1.95,z+.06),(.035,.82,.03),'putih')
    # dinding dekat (di belakang kamera)
    lempeng([(X,0,Z1),(-X,0,Z1),(-X,TG,Z1),(X,TG,Z1)],'dkrem')
    # lampu langit-langit
    for zz in(1.35,-.62,-2.1,-3.55,-5.35):
        for x in((-1.95,1.95) if zz in(-.62,-3.55) else (0,)): kotak((x,TG-.012,zz),(1.24,.03,.64),'putih',.008,buang=()); lempeng([(x-.56,TG-.03,zz-.26),(x+.56,TG-.03,zz-.26),(x+.56,TG-.03,zz+.26),(x-.56,TG-.03,zz+.26)][::-1],'pendar')
    # garis kisi langit-langit
    # bilik: panel kepala, tirai, rel
    for i,(s,zc) in enumerate(RJ):
        xw=s*X; kotak((xw-s*.045,1.50,zc),(.09,.30,2.05),'panel',.02); kotak((xw-s*.095,1.50,zc),(.012,.05,1.95),'panel2')
        for k,c in enumerate(('hijau','kuning','biru','putih')): 
            zz=zc-.62+k*.12; silinder((xw-s*.09,1.57,zz),(xw-s*.115,1.57,zz),.030,{'hijau':'panel2'}.get(c,c),12); silinder((xw-s*.115,1.57,zz),(xw-s*.14,1.57,zz),.014,'krom',10)
        kotak((xw-s*.10,1.43,zc+.45),(.02,.09,.34),'putih',.008); 
        for k in range(3): kotak((xw-s*.115,1.43,zc+.35+k*.10),(.012,.05,.055),'merah' if k==0 else 'gelap')
        # lampu baca
        kotak((xw-s*.10,1.93,zc),(.13,.07,.95),'putih',.02); lempeng([(xw-s*.045,1.893,zc-.42),(xw-s*.155,1.893,zc-.42),(xw-s*.155,1.893,zc+.42),(xw-s*.045,1.893,zc+.42)][::-s],'pendarh')
        dekal((xw-s*.012,2.36,zc),'x+' if s<0 else 'x-',.30,.30,8+i)
        # oksigen flowmeter dan tabung suction
        silinder((xw-s*.16,1.44,zc-.50),(xw-s*.16,1.62,zc-.50),.018,'kaca',10); silinder((xw-s*.16,1.36,zc-.50),(xw-s*.16,1.44,zc-.50),.032,'galon',12); silinder((xw-s*.17,1.20,zc-.74),(xw-s*.17,1.38,zc-.74),.055,'galon',14)
        # nakas
        kotak((s*(X-.32),.41,zc+1.02),(.46,.78,.44),'kayu2',.015); kotak((s*(X-.32),.815,zc+1.02),(.50,.03,.48),'putih',.01); 
        for yy in(.60,.30): kotak((s*(X-.557),yy,zc+1.02),(.012,.22,.36),'panel',.006); silinder((s*(X-.575),yy,zc+.96),(s*(X-.575),yy,zc+1.08),.008,'krom',8)
    for zc in(-.62,-3.55):
        for s in(-1,1):
            for e in(-1.46,1.46):
                if zc<-3 and e>0: continue
                zz=zc+e; pipa([(s*(X-.02),2.42,zz),(s*(X-2.55),2.42,zz)],.014,'rel'); tirai((s*(X-.06),0,zz),(s*(X-(.50 if e<0 else .42)),0,zz),.32,2.40,.055,84,fase=zz*3+s)
                for q in(.6,2.5): silinder((s*(X-q),2.42,zz),(s*(X-q),TG,zz),.008,'rel',6)
            pipa([(s*(X-2.55),2.42,zc-1.46),(s*(X-2.55),2.42,zc+1.46)],.014,'rel')
    # kursi tunggu biru di dinding jauh
    for s,nk in((-1,2),(1,2)):
        for k in range(nk):
            cx=s*(1.72+k*.56); kotak((cx,.44,Z0+.36),(.48,.05,.44),'biru',.022); kotak((cx,.74,Z0+.135),(.48,.50,.045),'biru',.022,rot=(-.13,0,0)); 
        c0=s*1.5; c1=s*(1.72+(nk-1)*.56+.24); pipa([(c0,.36,Z0+.34),(c1,.36,Z0+.34)],.02,'logam')
        for cx in(c0+s*.12,c1-s*.10): pipa([(cx,.36,Z0+.34),(cx,.02,Z0+.34)],.018,'logam'); kotak((cx,.02,Z0+.36),(.05,.03,.46),'logam',.008)
    # troli emergensi merah
    tx,tz=-1.62,-2.08; kotak((tx-1.35,.52,tz),(.50,.80,.62),'merah',.02); kotak((tx-1.35,.935,tz),(.54,.03,.66),'stain',.008)
    for k in range(5): kotak((tx-1.095,.82-k*.15,tz),(.015,.12,.56),'putih',.006); silinder((tx-1.08,.82-k*.15,tz-.10),(tx-1.08,.82-k*.15,tz+.10),.007,'krom',8)
    kotak((tx-1.36,1.06,tz-.08),(.30,.22,.34),'gelap',.02); kotak((tx-1.205,1.09,tz-.08),(.01,.12,.20),'kaca'); kotak((tx-1.205,.985,tz-.08),(.012,.04,.22),'kuning')
    for a in(-.2,.2):
        for b in(-.26,.26): silinder((tx-1.35+a,.05,tz+b-.02),(tx-1.35+a,.05,tz+b+.02),.05,'hitam',12)
    # lemari alat & wastafel di kanan tengah
    kotak((X-.30,.46,-2.08),(.58,.86,.72),'kayu2',.012); kotak((X-.30,.905,-2.08),(.62,.035,.76),'putih',.01); kotak((X-.32,.90,-2.08),(.36,.06,.42),'stain',.03); pipa([(X-.10,.92,-2.08),(X-.10,1.16,-2.08),(X-.24,1.18,-2.08),(X-.28,1.12,-2.08)],.013,'krom'); kotak((X-.06,1.42,-2.30),(.10,.22,.11),'putih',.015); kotak((X-.06,1.40,-1.88),(.11,.30,.22),'putih',.02); dekal((X-.012,1.95,-2.08),'x-',.52,.52,0)
    kotak((-X+.02,1.75,-2.08),(.04,.62,.84),'putih',.01); dekal((-X+.045,1.75,-2.08),'x+',.78,.56,1)
    # tempat sampah
    for x,z,m in((X-.28,-1.52,'kuning'),(X-.28,-2.62,'hitam')): kotak((x,.27,z),(.32,.50,.30),m,.035); kotak((x,.545,z),(.34,.05,.32),m,.02)
    # jam, poster, kalender, apar, dispenser, tanaman
    silinder((-X+1.02,2.62,Z0+.01),(-X+1.02,2.62,Z0+.05),.17,'hitam',28); dekal((-X+1.02,2.62,Z0+.053),'z+',.30,.30,2); dekal((X-1.02,2.62,Z0+.012),'z+',.34,.42,3)
    kotak((X-.36,.62,Z0+.34),(.36,1.05,.36),'putih',.03); silinder((X-.36,1.15,Z0+.34),(X-.36,1.50,Z0+.34),.135,'galon',20); kotak((X-.36,.80,Z0+.53),(.24,.24,.02),'gelap',.01); silinder((X-.42,.86,Z0+.545),(X-.42,.86,Z0+.58),.012,'biru',8); silinder((X-.30,.86,Z0+.545),(X-.30,.86,Z0+.58),.012,'merah',8)
    px,pz=-X+.32,Z0+.36; silinder((px,.0,pz),(px,.34,pz),.13,'putih',20,.17); silinder((px,.33,pz),(px,.335,pz),.15,'tanah',18)
    r=np.random.RandomState(3)
    for k in range(26):
        a=r.rand()*6.28; L=.45+.45*r.rand(); t=.25+.75*r.rand(); V=[];F=[]
        for i in range(7): u=i/6; rr=u*L*t*.8; h=.34+L*1.15*u-.55*t*u*u*L; w=.045*math.sin(math.pi*min(1,u*.92+.06)); c=(px+math.cos(a)*rr,h,pz+math.sin(a)*rr*.8); V+=[(c[0]-math.sin(a)*w,h,c[2]+math.cos(a)*w),(c[0]+math.sin(a)*w,h,c[2]-math.cos(a)*w)]
        for i in range(6): F.append((i*2,i*2+1,i*2+3,i*2+2))
        objek('daun',V,F,'daun',True)
    silinder((X-.10,.72,-5.0),(X-.10,1.12,-5.0),.065,'merah',16); silinder((X-.10,1.12,-5.0),(X-.10,1.19,-5.0),.03,'hitam',10); dekal((X-.012,1.52,-5.0),'x-',.26,.32,4); dekal((-X+.012,1.78,-5.35),'x+',.50,.70,5); dekal((X-.012,1.90,-5.62),'x-',.50,.70,6)
    # meja perawat di dekat kamera
    kotak((-X+.95,.50,1.95),(1.7,.98,.10),'panel2',.012); kotak((-X+.95,1.02,2.12),(1.86,.05,.52),'kayu2',.015); kotak((-X+1.75,.50,2.45),(.10,.98,.95),'panel2',.012); kotak((-X+.95,.76,2.42),(1.6,.04,.62),'putih',.01); kotak((-X+.85,1.02,2.30),(.05,.10,.10),'gelap',.01); kotak((-X+.85,1.28,2.28),(.56,.36,.03),'gelap',.01,rot=(.08,.15,0)); kotak((-X+1.32,1.075,2.10),(.24,.06,.32),'kuning',.006,rot=(0,.2,0)); kotak((-X+1.30,1.12,2.10),(.23,.03,.31),'merah',.006,rot=(0,-.1,0)); silinder((-X+.42,1.05,2.10),(-X+.42,1.14,2.10),.042,'putih',14); kotak((-X+.62,1.055,2.14),(.13,.02,.20),'gelap',.006)
    # kereta alat kanan depan: baki stainless
    kotak((X-.62,.82,1.75),(.62,.03,.44),'stain',.008); kotak((X-.62,.30,1.75),(.62,.03,.44),'stain',.008)
    for a in(-.29,.29):
        for b in(-.20,.20): pipa([(X-.62+a,.06,1.75+b),(X-.62+a,.95,1.75+b)],.012,'krom')
    kotak((X-.74,.86,1.70),(.22,.05,.14),'panel2',.01); silinder((X-.48,.835,1.80),(X-.48,.95,1.80),.04,'putih',14); silinder((X-.58,.835,1.86),(X-.58,.92,1.86),.032,'biru',14); kotak((X-.62,.40,1.75),(.40,.16,.30),'putih',.012)
def ranjang(i,kol): # alat gerak: untuk panggang bayangan dan diekspor terpisah di koordinat lokal
    pass
