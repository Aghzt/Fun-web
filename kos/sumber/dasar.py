# Alat bangun rumah kos. Koordinat game: x kanan, y atas, z ke depan (jalan di +z). Satuan meter.
import bpy, bmesh, math, numpy as np, sys, json, random
from mathutils import Matrix, Vector
def gb(p): return Vector((p[0],-p[2],p[1]))
# nama: warna, lapisan tekstur. Lapisan: 0 plester 1 cat mengelupas 2 tegel kunci 3 ubin 4 kayu 5 plafon 6 keramik 7 semen 8 genteng 9 kain 10 bata 11 tanah 12 rotan 13 logam 14 kertas 15 daun | 32 kaca 33 pendar 34 dekal 35 air 36 cermin
PAL={'krem':('#d8cba6',0),'hijau':('#6f9a86',1),'biru':('#7c9fb4',1),'merahmuda':('#c98f86',1),'kuning':('#cfae5e',1),'putihk':('#cfcabd',0),'abu':('#a7a499',0),'tegel':('#ffffff',2),'ubin':('#d9c9a8',3),'ubinm':('#b5695a',3),'jati':('#9a6a42',4),'tua':('#5d3c28',4),'muda':('#c49a68',4),'catkayu':('#5f8f84',4),'plafon':('#d9d2bf',5),'keramik':('#e6e9e4',6),'keramikb':('#8fb7c4',6),'semen':('#a39d92',7),'semeng':('#77736b',7),'genteng':('#a4553a',8),'seng':('#8d8f8c',13),'kputih':('#e8e2d2',9),'kmerah':('#8e3b37',9),'kbiru':('#46607e',9),'khijau':('#54705a',9),'kcoklat':('#8a6b4e',9),'kabu':('#87857f',9),'bata':('#9c5a45',10),'lumut':('#7d8266',10),'tanah':('#6f6047',11),'rotan':('#b98f55',12),'besi':('#4b4a48',13),'karat':('#8a5a3c',13),'krom':('#b9bdbd',13),'putihl':('#e3e0d6',13),'hijaul':('#4f8f55',13),'merahl':('#a8352c',13),'birul':('#3f6ea0',13),'oranye':('#c9702c',13),'hitam':('#1d1c1c',13),'kertas':('#d9cba6',14),'kardus':('#a98253',14),'daun':('#5a7f3d',15),'batang':('#8b9160',15),'kaca':('#9fb4b8',32),'pendar':('#ffe2a8',33),'dekal':('#ffffff',34),'air':('#1c2a2a',35),'cermin':('#c8d2d2',36)}
def srgb(h): c=[int(h[i:i+2],16)/255 for i in(1,3,5)]; return [((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c]
RATA={0:.80,1:.75,2:.42,3:.70,4:.62,5:.80,6:.85,7:.72,8:.65,9:.80,10:.70,11:.55,12:.65,13:.80,14:.85,15:.70}
MAT={}
def mat(n):
    if n in MAT: return MAT[n]
    c,l=PAL[n]; m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; L=float(np.dot(srgb(c),(.3,.55,.15)))*RATA.get(l,.5); b.inputs['Base Color'].default_value=(L,L,L,1); b.inputs['Roughness'].default_value=.9; b.inputs['Specular IOR Level'].default_value=.1
    if l==32: b.inputs['Alpha'].default_value=.12
    MAT[n]=m; return m
KOL=['statis']; ZONA=[0]; XF=[Matrix.Identity(4)]
class di: # letakkan perabot: with di(x,y,z,derajat)
    def __init__(s,x,y,z,r=0): s.M=Matrix.Translation(Vector((x,y,z)))@Matrix.Rotation(math.radians(r),4,'Y')
    def __enter__(s): s.o=XF[0]; XF[0]=XF[0]@s.M
    def __exit__(s,*a): XF[0]=s.o
def kumpul(o):
    k=bpy.data.collections.get(KOL[0]) or bpy.data.collections.new(KOL[0])
    if k.name not in [c.name for c in bpy.context.scene.collection.children]: bpy.context.scene.collection.children.link(k)
    for c in list(o.users_collection): c.objects.unlink(o)
    k.objects.link(o); o['zona']=ZONA[0]; return o
def objek(nm,V,F,m,halus=False,uv=None):
    d=bpy.data.meshes.new(nm); d.from_pydata([gb(XF[0]@Vector(v)) for v in V],[],F); d.update(); o=bpy.data.objects.new(nm,d); bpy.context.scene.collection.objects.link(o); d.materials.append(mat(m)); l=d.uv_layers.new(name='dekal')
    if uv:
        for p in d.polygons:
            for i,li in enumerate(p.loop_indices): l.data[li].uv=uv[p.index][i]
    if halus: d.polygons.foreach_set('use_smooth',[True]*len(d.polygons))
    return kumpul(o)
def kotak(c,s,m,bev=0,rot=(0,0,0),seg=2,buang=()):
    x,y,z=[v/2 for v in s]; V=[(sx*x,sy*y,sz*z) for sx in(-1,1) for sy in(-1,1) for sz in(-1,1)]; F=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]; nm=['-x','+x','-y','+y','-z','+z']; F=[f for f,n in zip(F,nm) if n not in buang]
    R=Matrix.Rotation(rot[1],3,'Y')@Matrix.Rotation(rot[0],3,'X')@Matrix.Rotation(rot[2],3,'Z'); V=[tuple(R@Vector(v)+Vector(c)) for v in V]; o=objek('k',V,F,m)
    if bev: o['bev']=(bev,seg)
    return o
def silinder(a,b,r,m,n=14,r2=None,tutup=True):
    a,b=Vector(a),Vector(b); d=(b-a); L=d.length; q=Vector((0,1,0)).rotation_difference(d.normalized()).to_matrix(); r2=r if r2 is None else r2; V=[];F=[]
    for i in range(n): t=i/n*2*math.pi; V.append(tuple(a+q@Vector((math.cos(t)*r,0,math.sin(t)*r)))); V.append(tuple(a+q@Vector((math.cos(t)*r2,L,math.sin(t)*r2))))
    for i in range(n): j=(i+1)%n; F.append((i*2,i*2+1,j*2+1,j*2))
    o=objek('s',V,F,m,True)
    if tutup: objek('t',[V[i*2] for i in range(n)],[tuple(range(n))],m); objek('t',[V[i*2+1] for i in range(n)][::-1],[tuple(range(n))],m)
    return o
def putar(c,P,m,n=20): # bentuk bubut: P=[(r,y)...]
    V=[(c[0]+math.cos(i/n*2*math.pi)*r,c[1]+y,c[2]+math.sin(i/n*2*math.pi)*r) for r,y in P for i in range(n)]; F=[(k*n+i,(k+1)*n+i,(k+1)*n+(i+1)%n,k*n+(i+1)%n) for k in range(len(P)-1) for i in range(n)]; return objek('p',V,F,m,True)
def lempeng(P,m,uv=None): return objek('l',P,[tuple(range(len(P)))],m,uv=[uv] if uv else None)
def pipa(tt,r,m,n=8):
    for a,b in zip(tt[:-1],tt[1:]): silinder(a,b,r,m,n,tutup=False)
ATL=8
def dekal(c,n,w,h,s,miring=0): # atlas 8x8; s = (kolom,baris,lebar,tinggi) dalam petak
    i,j,sw,sh=(*s,1,1)[:4]; e=.0015; u0,u1,v1,v0=i/ATL+e,(i+sw)/ATL-e,1-j/ATL-e,1-(j+sh)/ATL+e; r={'x+':Vector((0,0,-1)),'x-':Vector((0,0,1)),'z+':Vector((1,0,0)),'z-':Vector((-1,0,0)),'y+':Vector((1,0,0))}[n]; y=Vector((0,0,-1)) if n=='y+' else Vector((0,1,0)); cs,sn=math.cos(miring),math.sin(miring); r,y=r*cs+y*sn,y*cs-r*sn; r=r*w/2; y=y*h/2; c=Vector(c); return lempeng([tuple(c-r-y),tuple(c+r-y),tuple(c+r+y),tuple(c-r+y)],'dekal',[(u0,v0),(u1,v0),(u1,v1),(u0,v1)])
# ---- dinding dengan bukaan
TB=.14; TABRAK=[]  # (x0,z0,x1,z1,y0,y1)
def dinding(sb,k,a,b,y0,y1,mA,mB,buka=(),ma2=None,mb2=None,garis=1.12,zA=0,zB=0,tabrak=True,tebal=TB):
    """sb 'x': dinding pada x=k membentang z a..b (A sisi x-, B sisi x+). sb 'z': pada z=k membentang x a..b (A sisi z-, B sisi z+)."""
    S=sorted({a,b,*[v for q in buka for v in q[:2]]}); Y=sorted({y0,y1,y0+garis,*[v for q in buka for v in q[2:4]]}); t=tebal/2
    P=(lambda s,y,o:(k+o,y,s)) if sb=='x' else (lambda s,y,o:(s,y,k+o)); isi=lambda s,y: any(q[0]<s<q[1] and q[2]<y<q[3] for q in buka)
    for i in range(len(S)-1):
        for j in range(len(Y)-1):
            if isi((S[i]+S[i+1])/2,(Y[j]+Y[j+1])/2): continue
            bw=Y[j]<y0+garis-.01
            for sd,m,m2,zn in((-1,mA,ma2,zA),(1,mB,mb2,zB)):
                if m is None: continue
                q=[P(S[i],Y[j],sd*t),P(S[i+1],Y[j],sd*t),P(S[i+1],Y[j+1],sd*t),P(S[i],Y[j+1],sd*t)]; bal=(sd>0) if sb=='x' else (sd<0)
                ZONA[0]=zn; lempeng(q[::-1] if bal else q,(m2 if (bw and m2) else m))
    for s0,s1,h0,h1 in [q[:4] for q in buka]:
        ZONA[0]=zB or zA
        for c,sz in (((s0,(h0+h1)/2),(0,h1-h0)),((s1,(h0+h1)/2),(0,h1-h0))): 
            q=[P(c[0],h0,-t),P(c[0],h0,t),P(c[0],h1,t),P(c[0],h1,-t)]; b2=(c[0]==s0); b2=b2 if sb=='x' else not b2; lempeng(q[::-1] if b2 else q,mB or mA)
        q=[P(s0,h1,-t),P(s1,h1,-t),P(s1,h1,t),P(s0,h1,t)]; lempeng(q if sb=='x' else q[::-1],mB or mA)
        if h0>y0+.01: q=[P(s0,h0,-t),P(s1,h0,-t),P(s1,h0,t),P(s0,h0,t)]; lempeng(q[::-1] if sb=='x' else q,mB or mA)
    if tabrak:
        s=a; bk=sorted([q for q in buka if q[2]<y0+.5])
        for q in bk+[(b,b,0,0)]:
            if q[0]-s>.02: TABRAK.append((k-t,s,k+t,q[0],y0,y1) if sb=='x' else (s,k-t,q[0],k+t,y0,y1))
            s=q[1]
def lantai(x0,x1,z0,z1,y,m,atas=True): q=[(x0,y,z0),(x0,y,z1),(x1,y,z1),(x1,y,z0)]; return lempeng(q if atas else q[::-1],m)
def halang(x0,z0,x1,z1,y0,y1):
    q=[XF[0]@Vector((x,y0,z)) for x in(x0,x1) for z in(z0,z1)]; h=y1-y0; x0,x1,z0,z1,y0=min(v.x for v in q),max(v.x for v in q),min(v.z for v in q),max(v.z for v in q),q[0].y; y1=y0+h; TABRAK.append((min(x0,x1),min(z0,z1),max(x0,x1),max(z0,z1),y0,y1))
def kusen(sb,k,s0,s1,y0,h,m='tua',vent=True): # bingkai pintu
    P=(lambda s,y:(k,y,s)) if sb=='x' else (lambda s,y:(s,y,k)); D=(lambda a,b:(.17,b,a)) if sb=='x' else (lambda a,b:(a,b,.17)); g=.055
    for s in(s0+g/2,s1-g/2): kotak(P(s,y0+h/2),D(g,h),m,.006)
    kotak(P((s0+s1)/2,y0+2.08),D(s1-s0,g),m,.006)
    if vent:
        kotak(P((s0+s1)/2,y0+h-g/2),D(s1-s0,g),m,.006)
        for i in range(4): c=P((s0+s1)/2,y0+2.15+i*(h-2.20)/4+.02); kotak(c,((.10,.012,s1-s0-.1) if sb=='x' else (s1-s0-.1,.012,.10)),m,0,rot=((0,0,.6) if sb=='x' else (-.6,0,0)))
def jendela(sb,k,s0,s1,y0,y1,luar,m='catkayu'): # kusen, kaca, teralis di sisi luar (+1/-1)
    P=(lambda s,y,o=0:(k+o,y,s)) if sb=='x' else (lambda s,y,o=0:(s,y,k+o)); D=(lambda a,b,t=.12:(t,b,a)) if sb=='x' else (lambda a,b,t=.12:(a,b,t)); g=.05; sm=(s0+s1)/2; ym=(y0+y1)/2
    for s in(s0+g/2,s1-g/2,sm): kotak(P(s,ym),D(g,y1-y0),m,.005)
    for y in(y0+g/2,y1-g/2): kotak(P(sm,y),D(s1-s0,g),m,.005)
    kotak(P(sm,y0-.02,-luar*.06),D(s1-s0+.12,.035,.20),m,.006)
    lempeng([P(s0,y0),P(s1,y0),P(s1,y1),P(s0,y1)],'kaca')
    n=int((s1-s0)/.13)
    for i in range(1,n): s=s0+(s1-s0)*i/n; silinder(P(s,y0,luar*.075),P(s,y1,luar*.075),.006,'besi',6,tutup=False)
    for y in(y0+.12,ym,y1-.12): kotak(P(sm,y,luar*.075),D(s1-s0,.018,.006),'besi')
def kain(p0,p1,y0,y1,m,gel=.045,n=60,fase=0,bawah=.0,lipat=26): # tirai / seprai jemuran
    p0,p1=Vector(p0),Vector(p1); d=p1-p0; L=d.length; u=d/L; s=Vector((-u.z,0,u.x)); V=[];F=[]; R=14
    for i in range(n+1):
        t=i/n
        for j in range(R): v=j/(R-1); a=gel*(.35+.65*(1-v))*(.7+.4*math.sin(t*5+fase)); w=math.sin(t*L*lipat+fase+1.2*math.sin(t*9+fase))*a+.01*math.sin(t*L*61+v*4); p=p0+u*(t*L)+s*w; V.append((p.x,y0+(y1-y0)*v+bawah*math.sin(t*6.3+fase)*(1-v),p.z))
    for i in range(n):
        for j in range(R-1): a=i*R+j; F.append((a,a+1,a+R+1,a+R))
    return objek('tirai',V,F,m,True)
def bantalan(c,s,m,tb=.35,rot=0,n=14): # kasur, bantal, jok empuk
    V=[];F=[]; cs,sn=math.cos(rot),math.sin(rot)
    for sd in(1,-1):
        for i in range(n+1):
            for j in range(n+1):
                u,v=i/n*2-1,j/n*2-1; e=max(0,(1-abs(u)**5)*(1-abs(v)**5))**tb; x,z=u*s[0]/2,v*s[2]/2; V.append((c[0]+x*cs+z*sn,c[1]+sd*e*s[1]/2+.003*math.sin(u*13+v*9),c[2]-x*sn+z*cs))
    for q in(0,1):
        for i in range(n):
            for j in range(n): a=q*(n+1)**2+i*(n+1)+j; f=(a,a+1,a+n+2,a+n+1); F.append(f[::-1] if q else f)
    return objek('b',V,F,m,True)
