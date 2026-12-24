# Alat bergerak: ranjang, tiang infus, monitor, dsb. Koordinat lokal, meter. Kepala ranjang di -z.
from ruang import *; import ruang
def grup(n,f):
    ruang.KOL=n; f(); ruang.KOL='statis'
def rjBawah():
    for x in(-.40,.40): kotak((x,.40,.0),(.05,.06,1.96),'panel',.015)
    for z in(-.80,.80): kotak((0,.40,z),(.80,.05,.06),'panel',.012); kotak((0,.17,z),(.62,.05,.05),'logam',.012); 
    for z in(-.78,.78):
        for x in(-.33,.33): silinder((x,.10,z),(x,.20,z),.016,'krom',10); silinder((x-.017,.065,z),(x+.017,.065,z),.062,'gelap',18); silinder((x-.020,.065,z),(x+.020,.065,z),.028,'abu',12); kotak((x,.125,z),(.052,.05,.05),'gelap',.012)
    kotak((0,.28,0),(.30,.18,1.25),'panel',.03); pipa([(-.12,.30,-.45),(-.12,.40,-.62)],.022,'krom'); pipa([(.12,.30,.35),(.12,.40,.62)],.022,'krom')
    kotak((0,.465,.42),(.86,.045,1.12),'panel',.015); kotak((0,.545,.43),(.84,.125,1.12),'biru',.045,seg=3); kotak((0,.545,.43),(.846,.012,1.126),'gelap',.004)
    # papan kaki
    kotak((0,.66,1.035),(.88,.46,.045),'panel',.045,seg=3); kotak((0,.66,1.062),(.60,.22,.012),'panel2',.03); kotak((0,.79,1.035),(.30,.055,.055),'gelap',.02)
    # pagar samping kaki
    for s in(-1,1): pipa([(s*.455,.50,.02),(s*.455,.80,.06),(s*.455,.82,.14),(s*.455,.82,.50),(s*.455,.80,.58),(s*.455,.50,.62)],.014,'krom'); pipa([(s*.455,.66,.04),(s*.455,.66,.60)],.010,'krom'); kotak((s*.452,.50,.32),(.03,.05,.40),'panel',.01)
def rjKepala(): # engsel di (0,.48,-.12): digambar datar lalu diputar di mesin
    kotak((0,.465,-.60),(.86,.045,.94),'panel',.015); kotak((0,.545,-.60),(.84,.125,.96),'biru',.045,seg=3); kotak((0,.545,-.60),(.846,.012,.966),'gelap',.004)
    for s in(-1,1): pipa([(s*.455,.50,-.30),(s*.455,.80,-.34),(s*.455,.82,-.42),(s*.455,.82,-.74),(s*.455,.80,-.82),(s*.455,.50,-.86)],.014,'krom'); pipa([(s*.455,.66,-.32),(s*.455,.66,-.84)],.010,'krom'); kotak((s*.462,.74,-.58),(.024,.16,.30),'panel',.012); kotak((s*.476,.74,-.58),(.004,.08,.16),'panel2',.002)
    kotak((0,.665,-1.085),(.86,.42,.045),'panel',.045,seg=3)
def bantal():
    n=20; V=[];F=[]
    for sd in(1,-1):
        for i in range(n+1):
            for j in range(n+1):
                u,v=i/n*2-1,j/n*2-1; e=max(0,(1-abs(u)**3.2)*(1-abs(v)**3.2))**.42; pk=.03*(abs(u*v)**3); cek=math.exp(-((u*1.6)**2+(v*1.3+.1)**2))*.030 if sd>0 else 0; V.append((u*.31*(1+pk*2),.655+sd*(.062*e)-cek*e+.002*math.sin(u*19+v*7)*e,-.905+v*.185*(1+pk*2)))
    for q in(0,1):
        for i in range(n):
            for j in range(n): a=q*(n+1)**2+i*(n+1)+j; f=(a,a+1,a+n+2,a+n+1); F.append(f[::-1] if q else f)
    objek('bantal',V,F,'putih',True)
def tiang():
    for k in range(5): a=k/5*6.283; pipa([(0,.10,0),(math.cos(a)*.27,.055,math.sin(a)*.27)],.014,'krom'); silinder((math.cos(a)*.27-.012,.03,math.sin(a)*.27),(math.cos(a)*.27+.012,.03,math.sin(a)*.27),.030,'gelap',12)
    silinder((0,.08,0),(0,1.10,0),.016,'krom',12); silinder((0,1.05,0),(0,2.02,0),.011,'krom',12); silinder((0,1.05,0),(0,1.12,0),.024,'gelap',12)
    for a in(0,1.57,3.14,4.71): c,s=math.cos(a),math.sin(a); pipa([(0,2.02,0),(c*.07,2.03,s*.07),(c*.12,2.00,s*.12),(c*.135,2.035,s*.135)],.006,'krom',6)
def kantong(m='galon'):
    n=10;k=8;V=[];F=[]
    for sd in(1,-1):
        for i in range(n+1):
            for j in range(k+1): u,v=i/n*2-1,j/k; e=max(0,1-u*u)**.5*max(0,1-(2*v-1)**4)**.5; w=.062*(1-.25*max(0,v-.82)*4)*(1-.35*max(0,.16-v)*4); V.append((u*w,-.26*v,sd*.024*e))
    for q in(0,1):
        for i in range(n):
            for j in range(k): a=q*(n+1)*(k+1)+i*(k+1)+j; f=(a,a+1,a+k+2,a+k+1); F.append(f if q else f[::-1])
    objek('kt',V,F,m,True); lempeng([(-.036,-.17,.0255),(.036,-.17,.0255),(.036,-.075,.0255),(-.036,-.075,.0255)],'putih'); silinder((0,-.26,0),(0,-.30,0),.006,'putih',8); silinder((0,-.31,0),(0,-.37,0),.010,'kaca' if m!='merah' else 'merah',10); silinder((0,.0,0),(0,.022,0),.012,'putih',10)
def monitor():
    kotak((0,0,0),(.43,.31,.085),'panel',.022,seg=3); kotak((0,.012,.040),(.395,.255,.012),'hitam',.008); kotak((0,-.132,.044),(.36,.022,.006),'abu',.003)
    for k in range(6): silinder((-.15+k*.06,-.132,.045),(-.15+k*.06,-.132,.052),.007,'kuning' if k==0 else 'putih',10)
    silinder((.17,-.132,.045),(.17,-.132,.060),.012,'gelap',14); kotak((0,.17,.0),(.06,.03,.05),'gelap',.01); pipa([(0,0,-.04),(0,-.02,-.14),(0,-.10,-.30)],.022,'logam')
def wsd():
    kotak((0,.17,0),(.26,.30,.085),'panel',.02); kotak((-.07,.17,.044),(.07,.22,.004),'galon',.002); kotak((.03,.17,.044),(.07,.22,.004),'galon',.002); kotak((.03,.105,.047),(.066,.09,.004),'merah',.002); pipa([(-.05,.32,0),(-.05,.36,0),(.05,.36,0),(.05,.32,0)],.008,'putih'); 
    for s in(-1,1): kotak((s*.09,.012,0),(.05,.024,.17),'abu',.008)
def kursiRoda():
    kotak((0,.48,.02),(.44,.05,.42),'hitam',.02); kotak((0,.74,-.21),(.42,.46,.035),'hitam',.015,rot=(-.10,0,0))
    for s in(-1,1):
        x=s*.27; silinder((x-.012,.30,-.10),(x+.012,.30,-.10),.30,'gelap',36,tutup=False); silinder((x-.010,.30,-.10),(x+.010,.30,-.10),.275,'gelap',36,tutup=False); silinder((x-.02,.30,-.10),(x+.02,.30,-.10),.028,'krom',12); 
        for k in range(10): a=k/10*6.283; pipa([(x,.30,-.10),(x,.30+math.sin(a)*.28,-.10+math.cos(a)*.28)],.0028,'krom',5)
        silinder((x-.012,.08,.34),(x+.012,.08,.34),.08,'gelap',20); pipa([(s*.235,.10,.34),(s*.235,.48,.26),(s*.235,.68,.24),(s*.235,.68,-.20)],.012,'krom'); pipa([(s*.235,.30,-.10),(s*.235,.50,-.18),(s*.235,.98,-.27),(s*.235,1.0,-.38)],.012,'krom'); kotak((s*.235,.70,.05),(.05,.03,.30),'gelap',.012); pipa([(s*.20,.46,.24),(s*.17,.16,.46)],.012,'krom'); kotak((s*.11,.13,.50),(.17,.015,.17),'gelap',.006)
def katana(): # sumbu y ke arah gagang, titik nol di tsuba; z lokal = arah jatuhnya tali
    lk=lambda y: -.10*(y+.05)**2 # lengkung bilah
    def oval(y0,y1,rx,rz,m,n=16,baris=1,puntir=0,sektor=None):
        for bag in ([(m,None)] if sektor is None else sektor):
            V=[];F=[]
            for i in range(baris+1):
                y=y0+(y1-y0)*i/baris
                for j in range(n): a=j/n*2*math.pi+i*puntir; V.append((math.cos(a)*rx,y,math.sin(a)*rz+lk(y)))
            for i in range(baris):
                for j in range(n):
                    if bag[1] is not None and j not in bag[1]: continue
                    k=(j+1)%n; F.append((i*n+j,(i+1)*n+j,(i+1)*n+k,i*n+k))
            pk=sorted({v for f in F for v in f}); ix={v:i for i,v in enumerate(pk)}; objek('kt',[V[v] for v in pk],[tuple(ix[v] for v in f) for f in F],bag[0],True)
    def tutup(y,rx,rz,m,arah): n=16; T=[(math.cos(j/n*6.28318)*rx,y,math.sin(j/n*6.28318)*rz+lk(y)) for j in range(n)]; objek('kc',T,[tuple(range(n))[::arah]],m)
    oval(-.735,-.028,.0195,.0150,None,18,88,.30,[('kbr',set(range(0,8))),('kht',set(range(8,18)))]); oval(-.750,-.735,.0200,.0155,'emas'); tutup(-.750,.0200,.0155,'emas',1); oval(-.030,-.004,.0215,.0168,'emas')
    for y0,y1,rx,rz in ((-.004,.0015,.043,.040),): oval(y0,y1,rx,rz,'emas',28)
    for y,ar in ((-.004,1),(.0015,-1)): n=28; objek('ts',[(math.cos(j/n*6.28318)*.043,y,math.sin(j/n*6.28318)*.040+lk(y)) for j in range(n)],[tuple(range(n))[::ar]],'emas')
    oval(.0015,.024,.0195,.0165,'emas'); oval(.024,.262,.0180,.0148,'kht',16,8); oval(.262,.280,.0188,.0155,'emas'); tutup(.280,.0188,.0155,'emas',-1)
    for sd in(-1,1):
        for k in range(5): y=.048+k*.039; z=lk(y)+sd*.0156; T=[(0,y-.0165,z-sd*.0002),(.0088,y,z-sd*.0022),(0,y+.0165,z-sd*.0002),(-.0088,y,z-sd*.0022)]; objek('bl',T,[(0,1,2,3) if sd>0 else (3,2,1,0)],'kbr'); x=sd*.0188; y+=.0195; T=[(x-sd*.0002,y-.0165,lk(y)),(x-sd*.0020,y,lk(y)-.0080),(x-sd*.0002,y+.0165,lk(y)),(x-sd*.0020,y,lk(y)+.0080)]; objek('bl',T,[(0,1,2,3) if sd>0 else (3,2,1,0)],'kbr')
    y=.034; pipa([(math.cos(a)*.0195,y,math.sin(a)*.0165+lk(y)) for a in [i/14*6.28318 for i in range(15)]],.0034,'tlm',7); g0=(0,-.62,.78); z=lk(y)+.020
    kn=(0,y,z); silinder((0,y-.007,z),(0,y+.007,z+.003),.0085,'tlm',10,.0085)
    def helai(T): 
        from mathutils import geometry; pipa(T,.0030,'tlm',7)
    for sx in(-1,1):
        L=[]; 
        for i in range(13): f=i/12; a=f*2*math.pi; r1=.030*math.sin(a/2)**1.0; L.append((sx*(.004+.024*math.sin(math.pi*f)),y+g0[1]*(.052*math.sin(math.pi*f*1.0)+.004)+.010*math.sin(a),z+g0[2]*(.052*math.sin(math.pi*f)+.004)+.008*math.sin(a)))
        helai(L); T=[]
        for i in range(11): f=i/10; l=(.150 if sx>0 else .115)*f; T.append((sx*(.003+.012*f+.006*math.sin(f*7)),y+g0[1]*l+.004*math.sin(f*6),z+g0[2]*l)); 
        helai(T)
def troliEKG(): pass
SEMUA={'rjBawah':rjBawah,'rjKepala':rjKepala,'bantal':bantal,'tiang':tiang,'infus':lambda:kantong('galon'),'darah':lambda:kantong('merah'),'monitor':monitor,'wsd':wsd,'kursiRoda':kursiRoda,'katana':katana}
def gabung(kol,nm):
    c=bpy.data.collections[kol]; dg=bpy.context.evaluated_depsgraph_get(); V=[];N=[];C=[];U=[];K=[];I=[]
    for o in c.objects:
        e=o.evaluated_get(dg); m=e.to_mesh(); m.calc_loop_triangles(); mn=o.data.materials[0].name; col=srgb(PAL[mn][0]); uv=m.uv_layers.get('dekal'); cn=m.corner_normals; M=o.matrix_world
        for t in m.loop_triangles:
            for li in t.loops: v=M@m.vertices[m.loops[li].vertex_index].co; n=cn[li].vector; V.append((v.x,v.z,-v.y)); N.append((n.x,n.z,-n.y)); C.append((*[min(1,x)**(1/2.2) for x in col],PAL[mn][1])); K.append(PAL[mn][2]); U.append(tuple(uv.data[li].uv) if uv else (0,0))
        e.to_mesh_clear()
    return [np.array(a) for a in (V,N,C,K,U)]
def unik(cols):
    q=np.concatenate([np.round(c.reshape(len(c),-1)*s) for c,s in cols],1).astype(np.int64); _,i,inv=np.unique(q,axis=0,return_index=True,return_inverse=True); return i,inv.reshape(-1)
def aoTitik(V,N,I,jarak=.5,n=72,lantai=True,lain=None):
    from mathutils.bvhtree import BVHTree
    P=[Vector(v) for v in V]; T=[tuple(t) for t in I.reshape(-1,3)]
    if lain is not None: b=len(P); P+= [Vector(v) for v in lain[0]]; T+=[tuple(int(x)+b for x in t) for t in lain[1]]
    B=BVHTree.FromPolygons(P,T); r=np.random.RandomState(1); g=[]; 
    for k in range(n): z=math.sqrt((k+.5)/n); a=k*2.39996; s=math.sqrt(1-z*z); g.append((math.cos(a)*s,math.sin(a)*s,z))
    o=np.zeros(len(V))
    for i,(p,nn) in enumerate(zip(V,N)):
        nn=Vector(nn); nn.normalize(); t=nn.orthogonal().normalized(); b=nn.cross(t); p=Vector(p)+nn*.004; h=0
        for x,y,z in g:
            d=t*x+b*y+nn*z; hit=B.ray_cast(p,d,jarak)
            if hit[0] is not None: h+=1-(hit[3]/jarak)*.8
            elif lantai and d.y<0 and p.y>0 and p.y/-d.y<jarak: h+=1-(p.y/-d.y/jarak)*.8
        o[i]=1-h/n
    return o
if __name__=='__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); bangun()
    for k,f in SEMUA.items(): grup(k,f)
    s=bpy.context.scene; sys.argv.append('lihat')
    # salinan ranjang sebagai penghalang cahaya
    import copy
    rb=[o for k in('rjBawah','rjKepala','bantal') for o in bpy.data.collections[k].objects]
    k2=bpy.data.collections.new('hantu'); s.collection.children.link(k2)
    for sd,zc in RJ:
        R=Matrix.Translation(gb((sd*(LB/2-1.22),0,zc)))@Matrix.Rotation(math.radians(-90 if sd>0 else 90),4,'Z')
        for o in rb: q=o.copy(); 
        for o in rb:
            q=o.copy(); M=Matrix.Identity(4)
            if o.users_collection and o.users_collection[0].name!='rjBawah': h=gb((0,.48,-.12)); M=Matrix.Translation(h)@Matrix.Rotation(math.radians(-32),4,'X')@Matrix.Translation(-h)
            q.matrix_world=R@M; k2.objects.link(q)
    for k in SEMUA: 
        for o in bpy.data.collections[k].objects: o.hide_render=True
    bpy.ops.wm.save_as_mainfile(filepath='./ruang.blend')
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[1].default_value=.0
    from lihat import kamera,simpan; import lihat
    c=bpy.data.cameras.new('k'); c.angle=math.radians(74); o=bpy.data.objects.new('k',c); s.collection.objects.link(o); o.location=gb((0,2.75,2.75)); o.rotation_euler=(gb((0,.55,-2.6))-o.location).to_track_quat('-Z','Y').to_euler(); s.camera=o; s.render.engine='CYCLES'; s.cycles.samples=40; s.cycles.use_denoising=True; s.render.resolution_x=520; s.render.resolution_y=1000; s.view_settings.view_transform='AgX'; simpan('./ruang.png')
