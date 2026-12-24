from alat3d import *
K={}; OPSI={}
def model(**o):
    def f(g): n=g.__name__.strip('_'); K[n]=g; OPSI[n]=o; return g
    return f
sn,cs=math.sin,math.cos
KRIM=bahan('#efe3c4',9,.08); BATA=bahan('#c2653f',9,.08); BIRUT=bahan('#7fb0c4',9,.08); HIJT=bahan('#8fb07a',9,.08); KUNT=bahan('#e6bd5a',9,.08); ATAPM=bahan('#a9402c',9,.12); ATAPB=bahan('#5b6a78',9,.12); ATAPC=bahan('#6b4a34',9,.1); PINTU=bahan('#3f6f63',5,.3); DAUN=bahan('#5f9a3c',7,.03); DAUNG=bahan('#477f34',7,.03); DAUNK=bahan('#8db648',7,.03); PINUS=bahan('#2f6a45',7,.03); BATANG=bahan('#6a4b32',5,.08); BATANGP=bahan('#d9d4c4',5,.08); SALJU=bahan('#f4f7fb',7,.05); JERAMI=bahan('#d9b655',8,.05); BATU=bahan('#8f8a80',9,.08); SENG=bahan('#9fa9ad',3,.45); KAPAL=bahan('#cfcfcf',0,.5); KAPALG=bahan('#8a8a8a',0,.45); DEK=bahan('#a4a4a4',0,.2); KARAT=bahan('#8c4b2c',3,.2)
# ================================================================ PRAJURIT PLASTIK
def orang(nm,sendi,senapan=None,alas=True,kepala=(0,0),tambah=None):
    """sendi: pinggul,dada,leher, lutut/kaki L R, siku/tangan L R"""
    m=Model(nm); g=sendi; T=TIM
    if alas: m.sil((0,.025,0),.44,.05,T,'y',24,.015); 
    P=lambda a,b,r1,r2: m.pipa([a,tuple((np.array(a)+np.array(b))/2),b],[r1,(r1+r2)/2,r2],T,10)
    pg,dd,lh=(np.array(g[k],float) for k in('pinggul','dada','leher'))
    m.bola(tuple(pg),.155,T,2,(1.05,.85,.85)) if 0 else None
    for r,a,b in((.145,pg,(pg+dd)/2),(.165,(pg+dd)/2,dd)): m.pipa([tuple(a),tuple((a+b)/2),tuple(b)],[r,r*1.02,r*1.05],T,12)
    for c,r in((pg,.15),(dd,.172)): bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=r); bm.transform(Matrix.Translation(Vector(c))); m.tempel(bm,T)
    for s in(-1,1):
        k='L' if s<0 else 'R'; lt,kk=np.array(g['lutut'+k],float),np.array(g['kaki'+k],float); pp=pg+np.array((s*.085,-.05,0)); P(tuple(pp),tuple(lt),.098,.075); P(tuple(lt),tuple(kk+np.array((0,.07,0))),.074,.062)
        for c,r in((pp,.10),(lt,.078)): bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=r); bm.transform(Matrix.Translation(Vector(c))); m.tempel(bm,T)
        ar=g.get('arah'+k,0); 
        with m.di(tuple(kk),ry=ar,rx=g.get('jinjit'+k,0)): m.kotak((0,.05,.05),(.115,.10,.27),T,.04)
        bh=dd+np.array((s*.175,.08,0)); sk,tg=np.array(g['siku'+k],float),np.array(g['tangan'+k],float); P(tuple(bh),tuple(sk),.068,.056); P(tuple(sk),tuple(tg),.056,.045)
        for c,r in((bh,.075),(sk,.058),(tg,.062)): bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=r); bm.transform(Matrix.Translation(Vector(c))); m.tempel(bm,T)
    m.pipa([tuple(dd+np.array((0,.10,0))),tuple(lh+np.array((0,.05,0)))],.062,T,10)
    with m.di(tuple(lh),ry=kepala[0],rx=kepala[1]):
        m.bola((0,.135,.0),.118,T,3,(.92,1.08,1.)); m.putar([(.0,.315),(.075,.30),(.135,.245),(.158,.165),(.180,.125),(.178,.115),(.15,.12),(0,.14)],T,20); m.bola((0,.115,.118),.025,T,1); m.kotak((0,.05,.085),(.07,.012,.05),T,.004)
    with m.di(tuple(pg+(dd-pg)*.55),rx=math.degrees(math.atan2(dd[2]-pg[2],dd[1]-pg[1]))): m.kotak((0,.05,-.19),(.27,.32,.13),T,.04); m.sil((0,.24,-.19),.06,.30,T,'x',10,.02); [m.kotak((x,-.10,.155),(.07,.11,.05),T,.015) for x in(-.09,0,.09)]
    if senapan: a,b=(np.array(v,float) for v in senapan); d=(b-a)/np.linalg.norm(b-a); m.pipa([tuple(a),tuple(a+(b-a)*.32)],[.045,.035],T,8); m.pipa([tuple(a+(b-a)*.28),tuple(b)],[.030,.016],T,8); u=np.array((0,-1,0)); q=a+(b-a)*.42; m.pipa([tuple(q),tuple(q+u*.15+d*.03)],.026,T,6)
    if tambah: tambah(m)
    m.cetak(.0165,4,g.get('tri',1300)); return m
OO=dict(lod=(1.,.30,.09),jauh=1.2)
@model(**OO)
def bidik(): return orang('bidik',dict(pinggul=(0,.93,-.02),dada=(0,1.28,-.03),leher=(0,1.44,-.03),lututL=(-.16,.50,.10),kakiL=(-.20,.05,.14),lututR=(.16,.50,-.08),kakiR=(.20,.05,-.20),arahR=25,sikuL=(-.16,1.40,.26),tanganL=(-.02,1.62,.42),sikuR=(.36,1.32,.06),tanganR=(.10,1.46,.17)),((.10,1.40,-.02),(-.06,1.98,.88)),kepala=(5,-30))
@model(**OO)
def lari(): return orang('lari',dict(pinggul=(0,.92,0),dada=(0,1.26,.12),leher=(0,1.42,.18),lututL=(-.10,.54,.26),kakiL=(-.10,.05,.20),lututR=(.10,.50,-.06),kakiR=(.10,.30,-.46),jinjitR=55,sikuL=(-.34,1.12,-.08),tanganL=(-.26,1.02,.18),sikuR=(.36,1.12,.02),tanganR=(.18,1.08,.28)),((.30,.98,.02),(-.18,1.30,.62)),kepala=(0,-8))
@model(**OO)
def panik(): return orang('panik',dict(pinggul=(0,.92,0),dada=(0,1.27,.05),leher=(0,1.43,.07),lututL=(-.12,.53,.24),kakiL=(-.12,.05,.16),lututR=(.12,.50,-.05),kakiR=(.12,.28,-.42),jinjitR=50,sikuL=(-.42,1.52,.02),tanganL=(-.34,1.84,.06),sikuR=(.42,1.52,.02),tanganR=(.34,1.84,.06)),None,kepala=(14,-14))
@model(**OO)
def jongkok(): return orang('jongkok',dict(pinggul=(0,.52,-.10),dada=(0,.86,-.02),leher=(0,1.01,.02),lututL=(-.15,.52,.30),kakiL=(-.16,.05,.26),lututR=(.18,.12,.16),kakiR=(.17,.08,-.30),jinjitR=50,sikuL=(-.22,.86,.30),tanganL=(-.05,.98,.48),sikuR=(.34,.84,.10),tanganR=(.10,.95,.20)),((.10,.92,.0),(-.02,1.10,.98)))
@model(**OO)
def tunjuk(): return orang('tunjuk',dict(pinggul=(0,.93,0),dada=(0,1.28,.0),leher=(0,1.44,.0),lututL=(-.13,.50,.05),kakiL=(-.16,.05,.05),lututR=(.13,.50,-.02),kakiR=(.18,.05,-.10),arahR=20,sikuL=(-.40,1.10,-.02),tanganL=(-.17,.98,.10),sikuR=(.30,1.50,.24),tanganR=(.30,1.72,.50)),None,kepala=(-8,-20))
@model(**OO)
def operator(): # pilot drone: kacamata FPV dan remote
    def t(m): m.kotak((0,1.575,.13),(.24,.12,.12),TIM,.03); m.kotak((0,1.09,.36),(.26,.05,.17),TIM,.02,rx=-22); [m.pipa([(x,1.10,.34),(x,1.17,.32)],.014,TIM,6) for x in(-.07,.07)]; m.pipa([(.08,1.12,.44),(.09,1.30,.46)],.014,TIM,6)
    return orang('operator',dict(pinggul=(0,.93,0),dada=(0,1.28,-.03),leher=(0,1.44,-.01),lututL=(-.12,.50,.04),kakiL=(-.17,.05,.04),lututR=(.12,.50,.02),kakiR=(.18,.05,-.02),sikuL=(-.27,1.06,.08),tanganL=(-.13,1.09,.32),sikuR=(.27,1.06,.08),tanganR=(.13,1.09,.32)),None,kepala=(0,10),tambah=t)
@model(**OO)
def duduk(): return orang('duduk',dict(pinggul=(0,.42,0),dada=(0,.78,-.04),leher=(0,.94,-.02),lututL=(-.13,.42,.40),kakiL=(-.14,.02,.44),lututR=(.13,.42,.40),kakiR=(.14,.02,.44),sikuL=(-.30,.62,.12),tanganL=(-.13,.70,.36),sikuR=(.30,.62,.12),tanganR=(.13,.70,.36)),None,alas=False)
# ================================================================ BANGUNAN: rumah kartu dan kayu
def jendela(m,p,ry,w=.9,h=1.0,daun=None):
    with m.di(p,ry=ry):
        m.kotak((0,0,0),(w+.22,h+.22,.10),PUTIH,.02); m.kotak((0,0,.045),(w,h,.05),KACA,.005); m.kotak((0,0,.075),(.06,h,.03),PUTIH,.004); m.kotak((0,0,.075),(w,.06,.03),PUTIH,.004); m.kotak((0,-h/2-.15,.10),(w+.36,.08,.18),PUTIH,.02)
        if daun is not None: [m.kotak((s*(w*.5+.33),0,.04),(.40,h+.12,.07),daun,.015) for s in(-1,1)]
def atap(m,w,d,y,t,mt,tr=.5,tb=.16): # pelana sepanjang x
    for s in(-1,1): L=math.hypot(d/2+tr,t*(d/2+tr)/(d/2)); a=math.degrees(math.atan2(t,d/2)); m.kotak((0,y+t-(L/2)*sn(math.radians(a))+tb*.35,s*(L/2)*cs(math.radians(a))),(w+tr*2,tb,L),mt,.04,rx=s*a); [m.kotak((-w/2-tr+(w+2*tr)*(i+.5)/14,y+t-(L/2)*sn(math.radians(a))+tb*.95,s*(L/2)*cs(math.radians(a))),((w+2*tr)/14*.5,.05,L*.985),mt,.015,rx=s*a) for i in range(14)]
    m.sil((0,y+t+tb*.7,0),.13,w+tr*2+.04,mt,'x',10,.03)
def rumahK(nm,w,d,h,t,dd,at,dn,lantai=1,cer=True,pin=PINTU):
    m=Model(nm); H=h*lantai; m.prisma([(-d/2,0),(d/2,0),(d/2,H),(0,H+t),(-d/2,H)],w,dd,.04); m.kotak((0,.22,0),(w+.16,.44,d+.16),BETON,.04); atap(m,w,d,H,t,at)
    n=max(2,int(w/2.6))
    for l in range(lantai):
        y=1.55+l*h
        for i in range(n):
            x=-w/2+w*(i+.5)/n
            if not(l==0 and i==n//2): jendela(m,(x,y,d/2+.02),0,daun=dn)
            jendela(m,(x,y,-d/2-.02),180,daun=dn)
        for s in(-1,1): jendela(m,(s*(w/2+.02),y,0),s*90,daun=None)
    x=-w/2+w*(n//2+.5)/n; m.kotak((x,1.18,d/2+.03),(1.15,2.3,.14),PUTIH,.03); m.kotak((x,1.12,d/2+.09),(.9,2.1,.08),pin,.02); m.bola((x+.32,1.1,d/2+.16),.05,KUNING,1); m.kotak((x,.12,d/2+.6),(1.7,.24,1.),BETON,.04); m.kotak((x,2.62,d/2+.55),(1.9,.10,1.1),at,.03,rx=14)
    if cer: m.kotak((w*.28,H+t*.95,-d*.16),(.7,1.7,.7),BATA,.04); m.kotak((w*.28,H+t*.95+.85,-d*.16),(.86,.16,.86),BETON,.03)
    return m
B=dict(lod=(.52,.10),jauh=5.)
@model(**B)
def rumah1(): return rumahK('rumah1',8.4,6.6,2.9,2.7,KRIM,ATAPM,PINTU)
@model(**B)
def rumah2(): return rumahK('rumah2',7.2,6.2,2.8,3.0,BIRUT,ATAPC,PUTIH)
@model(**B)
def rumah3(): return rumahK('rumah3',10.5,7.6,2.8,2.8,KUNT,ATAPB,PINTU,2)
@model(**B)
def balai(): # balai desa dengan menara jam
    m=rumahK('balai',15,9,3.4,3.2,KRIM,ATAPM,None,2,False); m.kotak((0,6.5,3.0),(3.6,13,3.6),KRIM,.06); m.kotak((0,13.1,3.0),(4.1,.3,4.1),BETON,.05); m.putar([(2.3,0),(1.1,2.2),(.25,4.2),(0,4.4)],ATAPM,4,(0,13.2,3.0)); m.sil((0,10.9,4.85),1.05,.12,PUTIH,'z',26,.03); m.kotak((0,11.25,4.94),(.10,.75,.05),HITAM,.01); m.kotak((.27,10.9,4.94),(.55,.10,.05),HITAM,.01); m.kotak((0,1.5,4.86),(2.0,2.9,.16),PINTU,.04); m.pipa([(0,17.4,3.0),(0,19.6,3.0)],.05,BAJA,6); m.kotak((0.65,19.1,3.0),(1.3,.8,.04),MERAH,.01); return m
@model(**B)
def sekolah():
    m=rumahK('sekolah',19,8,3.4,2.4,BATA,ATAPB,None,1,False); m.kotak((0,4.3,4.1),(6,.9,.12),PUTIH,.03); [m.kotak((-2.1+i*.7,4.3,4.18),(.42,.5,.05),BIRU if i%2 else MERAH,.02) for i in range(7)]; m.pipa([(12,0,5),(12,6,5)],.06,BAJA,8); m.kotak((12.8,5.5,5),(1.5,.9,.04),BIRU,.01)
    for s in(-1,1): m.pipa([(-14,0,7+s*1.2),(-14,2.6,7)],.07,MERAH,8) # ayunan
    m.pipa([(-14,2.6,7),(-10.5,2.6,7)],.07,MERAH,8); [m.pipa([(-10.5,0,7+s*1.2),(-10.5,2.6,7)],.07,MERAH,8) for s in(-1,1)]
    for x in(-13,-11.6): m.pipa([(x-.2,2.6,7),(x-.2,.7,7)],.02,HITAM,4); m.pipa([(x+.2,2.6,7),(x+.2,.7,7)],.02,HITAM,4); m.kotak((x,.68,7),(.5,.05,.26),KUNING,.01)
    return m
@model(**B)
def lumbung():
    m=Model('lumbung'); P=[(-5,0),(5,0),(5,4.2),(3.3,6.9),(0,8.4),(-3.3,6.9),(-5,4.2)]; m.prisma(P,14,ATAPM,.05); 
    for s in(-1,1):
        m.kotak((0,5.72,s*4.32),(15,.18,3.5),ATAPB,.05,rx=s*57.8); m.kotak((0,7.82,s*1.72),(15,.18,3.9),ATAPB,.05,rx=s*24.5); m.kotak((s*7.04,2.0,0),(.12,4.0,4.4),PUTIH,.03); m.kotak((s*7.08,2.0,0),(.12,3.6,4.0),KAYUG,.03); [m.kotak((s*7.13,2.0,0),(.08,.24,5.2),PUTIH,.02,rx=a) for a in(42,-42)]; m.kotak((s*7.04,5.9,0),(.12,1.3,1.3),PUTIH,.03); m.kotak((s*7.08,5.9,0),(.12,1.0,1.0),KACA,.02)
        for i in range(17): m.kotak((-6.8+i*.85,2.1,s*5.03),(.10,4.1,.08),KAYUG,.02)
    return m
@model(**B)
def silo(): m=Model('silo'); m.sil((0,5,0),2.2,10,SENG,'y',28,.08); [m.sil((0,1+i*1.3,0),2.25,.12,BAJA,'y',28,.03) for i in range(7)]; m.putar([(2.3,10),(1.5,11.2),(.4,11.9),(0,12)],SENG,28); m.pipa([(2.5,0,0),(2.5,10.4,0)],.08,BAJAG,6); return m
@model(**B)
def menaraair():
    m=Model('menaraair'); 
    for a in range(4): x,z=cs(a*TAU/4+.78)*2.1,sn(a*TAU/4+.78)*2.1; m.pipa([(x*1.35,0,z*1.35),(x,11,z)],.16,BAJA,8)
    for y in(3.5,7.2):
        k=1.35-.35*y/11; Q=[(cs(a*TAU/4+.78)*2.1*k,y,sn(a*TAU/4+.78)*2.1*k) for a in range(5)]; m.pipa(Q,.08,BAJA,6)
    m.sil((0,13,0),2.7,4.2,BIRUT,'y',30,.12); m.putar([(2.9,15.1),(1.4,16.3),(0,16.7)],ATAPM,30); m.sil((0,11,0),3.1,.2,KAYU,'y',30,.05); m.sil((0,12.9,0),2.74,.9,PUTIH,'y',30,.02); m.sil((0,5.5,0),.18,11,BAJAG,'y',10,.02); return m
@model(**B)
def kincir():
    m=Model('kincir'); m.putar([(3.1,0),(2.2,8.6),(2.5,8.7),(2.4,9.2),(1.7,10.6),(0,11.2)],KRIM,8); m.kotak((0,1.2,2.95),(1.2,2.4,.3),PINTU,.04); jendela(m,(0,5.4,2.52),0,.7,.8); m.sil((0,9.6,2.5),.22,1.4,KAYUG,'z',12,.04)
    m.bagian('baling0',(0,9.6,3.1)); m.sil((0,9.6,3.15),.4,.35,KAYUG,'z',14,.06)
    for a in range(4):
        with m.di((0,9.6,3.2),rz=a*90+20): m.kotak((0,3.0,0),(.16,6.0,.12),KAYUG,.02); m.kotak((.55,3.4,-.02),(1.1,4.6,.03),PUTIH,.01); [m.kotak((.55,1.2+i*.73,.02),(1.15,.07,.06),KAYUG,.01) for i in range(7)]; m.kotak((1.1,3.4,.02),(.07,4.6,.06),KAYUG,.01)
    m.bagian('badan'); return m
@model(**B)
def hangar(): # gudang lengkung dengan pintu terbuka di depan (+z)
    m=Model('hangar'); P=[(7*cs(a),6.4*sn(a)) for a in np.linspace(0,math.pi,15)]; bm=bmesh.new(); R=[[bm.verts.new((x,y,z)) for x,y in P] for z in np.linspace(-10,9,13)]
    for a,b in zip(R,R[1:]):
        for i in range(14): bm.faces.new((a[i],b[i],b[i+1],a[i+1]))
    bmesh.ops.solidify(bm,geom=bm.faces[:],thickness=.25); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); m.tempel(bm,TIM)
    for z in np.linspace(-9.6,8.6,8): m.pipa([(7.12*cs(a),6.52*sn(a),z) for a in np.linspace(0,math.pi,15)],.14,TIMG,6)
    Q=[(0,0)]; bm=bmesh.new(); V=[bm.verts.new((x,y,-9.8)) for x,y in P]; bm.faces.new(V); bmesh.ops.solidify(bm,geom=bm.faces[:],thickness=.3); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); m.tempel(bm,TIMG)
    for s in(-1,1): m.kotak((s*5.05,2.2,9.15),(3.2,4.4,.22),TIM,.04); m.kotak((s*3.4,2.2,9.2),(.3,4.6,.4),KUNING,.04)
    m.kotak((0,4.95,9.1),(7.2,1.0,.24),TIM,.05); m.kotak((0,5.0,9.26),(3.6,.62,.06),KUNING,.02); m.kotak((0,.06,0),(13,.12,18.5),BETON,.02); return m
@model(**B)
def bunker(): # lubang perlindungan: karung pasir dan atap gelondong
    m=Model('bunker'); r=random.Random(5)
    for l in range(5):
        for s in(-1,1): [m.kotak((s*(2.7-l*.05),.16+l*.27,-2.6+i*.62+(l%2)*.3),(.42,.26,.60),KARUNG,.10,ry=r.uniform(-5,5)) for i in range(9)]
        [m.kotak((-2.4+i*.62+(l%2)*.3,.16+l*.27,-2.75),(.60,.26,.42),KARUNG,.10,ry=r.uniform(-5,5)) for i in range(8)]; [m.kotak((x,.16+l*.27,2.75),(.60,.26,.42),KARUNG,.10) for x in(-2.4,-1.8,-1.2,1.2,1.8,2.4)]
    for i in range(12): m.sil((0,1.62,-2.75+i*.50),.23,6.2,KAYUG,'x',10,.03)
    m.bola((0,1.35,0),3.4,TANAH,3,(1.,.34,.98),.10,4); [m.sil((s*.82,.75,2.95),.12,1.5,KAYU,'y',10,.02) for s in(-1,1)]; m.kotak((0,1.48,2.95),(2.0,.20,.24),KAYU,.03); m.kotak((0,.7,2.4),(1.5,1.4,.1),HITAM,.01); m.pipa([(1.5,2.2,-1),(1.5,3.0,-1)],.12,SENG,10); return m
@model(**B)
def markas(): # tenda komando dengan antena
    m=Model('markas'); m.prisma([(-3.2,0),(3.2,0),(3.0,2.0),(0,3.4),(-3.0,2.0)],9,TIM,.10); m.kotak((4.52,1.1,0),(.08,2.1,1.8),TIMG,.02); [m.sil((x,1.9,0),.06,3.9,KAYU,'y',8,.01) for x in(-4.7,4.7)]
    for x in(-4,-1.4,1.4,4): [m.pipa([(x,2.0,s*3.0),(x,.05,s*5.0)],.025,PUTIH,5) for s in(-1,1)]
    m.pipa([(-5.6,0,1.6),(-5.6,9.5,1.6)],[.10,.05],BAJA,8); [m.pipa([(-5.6,y,1.6-l),(-5.6,y,1.6+l)],.035,BAJA,6) for y,l in((9.2,.7),(8.5,1.0),(7.8,1.3))]; m.sil((-5.6,6.4,2.1),.75,.16,PUTIH,'z',20,.05); m.kotak((6.0,.5,2.4),(1.2,1.0,1.8),TIMG,.08); m.kotak((0,2.9,1.45),(2.4,.9,.05),KUNING,.01,rx=-25) if 0 else m.sil((0,2.72,1.52),.62,.06,KUNING,'z',20,.01,miring=(-65,0)); return m
@model(**B)
def pos(): # pos peluncuran pasukan hijau
    m=Model('pos'); m.kotak((0,.05,0),(3.4,.10,3.4),KAYU,.03); m.sil((0,.115,0),1.35,.03,PUTIH,'y',30,.005); m.sil((0,.12,0),1.15,.035,JINGGA,'y',30,.005); m.kotak((0,.14,0),(.28,.03,1.3),PUTIH,.004); m.kotak((-.36,.14,0),(.24,.03,1.3),PUTIH,.004) if 0 else None
    m.kotak((-3.4,.45,.6),(1.2,.9,.8),TIM,.05); m.kotak((-3.4,1.05,.6),(.9,.35,.6),HITAM,.04); m.kotak((-3.4,1.25,.35),(.75,.5,.05),KACA,.02,rx=-12); m.pipa([(-4.3,0,-.6),(-4.3,5.2,-.6)],[.06,.035],BAJA,8); m.kotak((-4.3,5.2,-.45),(.5,.5,.08),PUTIH,.03); m.sil((-4.3,4.4,-.6),.05,.7,JINGGA,'y',10,.01)
    m.prisma([(-4.4,0),(-2.0,0),(-2.2,1.6),(-3.2,2.3),(-4.2,1.6)],3.6,TIM,.06,x=1.2); m.kotak((3.3,.3,-1.2),(1.1,.6,.7),KAYU,.03); m.kotak((3.4,.85,-1.2),(.9,.5,.6),KAYU,.03,ry=12); return m
@model(**B)
def peti():
    m=Model('peti'); r=random.Random(2)
    for i,(x,y,z,a) in enumerate(((-.9,0,0,4),(.6,0,.1,-6),(-.1,0,-1.2,2),(-.3,.62,-.1,9),(-1.6,0,-1.1,14))):
        with m.di((x,y,z),ry=a): m.kotak((0,.31,0),(1.35,.60,.85),KAYU,.02); [m.kotak((q,.31,0),(.10,.64,.89),KAYUG,.01) for q in(-.5,.5)]; m.kotak((0,.34,.435),(.5,.24,.02),KUNING,.004)
    m.sil((1.7,.45,-.9),.32,.9,MERAH,'y',18,.03); m.sil((1.3,.45,-1.6),.32,.9,MERAH,'y',18,.03); return m
@model(**B)
def amunisi(): # tumpukan amunisi besar di bawah jaring
    m=Model('amunisi'); 
    for i in range(6):
        for j in range(3):
            for k in range(2 if (i+j)%3 else 3): m.kotak((-4+i*1.55,.35+k*.68,-2+j*1.6),(1.4,.64,1.3),KAYU if (i+j+k)%3 else TIMG,.03); m.kotak((-4+i*1.55,.35+k*.68,-1.34+j*1.6),(.6,.28,.02),MERAH if (i+k)%2 else KUNING,.004)
    for x in(-5.6,5.6): [m.sil((x,1.8,z),.08,3.6,KAYUG,'y',8,.01) for z in(-3.4,3.4)]
    bm=bmesh.new(); R=[[bm.verts.new((x,3.55-.5*sn((x+5.8)/11.6*math.pi)*sn((z+3.6)/7.2*math.pi)+.1*sn(x*2+z),z)) for z in np.linspace(-3.6,3.6,8)] for x in np.linspace(-5.8,5.8,12)]
    for a,b in zip(R,R[1:]):
        for i in range(7):
            if (R.index(a)*3+i*5)%4: bm.faces.new((a[i],b[i],b[i+1],a[i+1]))
    bmesh.ops.solidify(bm,geom=bm.faces[:],thickness=.05); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); m.tempel(bm,TIMG); return m
@model(**B)
def tangkibbm():
    m=Model('tangkibbm'); m.sil((0,4.2,0),7,8.4,PUTIH,'y',44,.15); [m.sil((0,y,0),7.06,.16,BAJA,'y',44,.04) for y in(.3,2.8,5.6,8.2)]; m.putar([(7.1,8.4),(3.5,9.3),(0,9.6)],BAJA,44); m.sil((0,4.2,0),7.04,1.5,MERAH,'y',44,.02)
    for i in range(18): a=i*.14; m.kotak((7.5*sn(a),.5+i*.46,7.5*cs(a)),(1.0,.08,.42),BAJAG,.01,ry=math.degrees(a)+90)
    m.pipa([(0,.5,7),(0,.5,10)],.28,BAJA,10); m.sil((0,.9,9),.35,.08,MERAH,'y',14,.02); m.sil((0,.25,0),8.4,.5,BETON,'y',44,.05); return m
@model(**B)
def pembangkit(): # pembangkit listrik yang dijaga
    m=Model('pembangkit'); m.kotak((0,6,0),(26,12,16),KRIM,.15); m.kotak((0,12.3,0),(27,.6,17),ATAPB,.1); [m.kotak((-10.5+i*3.5,6.6,8.05),(2.0,7,.16),KACA,.03) for i in range(7)]; [m.kotak((-8.75+i*3.5,6,8.1),(.6,12,.3),BATA,.04) for i in range(6)]; m.kotak((17,4,2),(9,8,11),BATA,.12); m.kotak((17,8.2,2),(9.6,.5,11.6),ATAPB,.08)
    for x in(-7,1): m.putar([(1.9,12),(1.5,30),(1.65,31),(1.2,31),(1.1,30)],PUTIH,26,(x,0,-3)); [m.sil((x,y,-3),1.72-(y-22)*.02,1.4,MERAH,'y',26,.02) for y in(24,28)]
    m.putar([(9,0),(7.4,8),(6.2,17),(6.4,23),(6.9,26),(6.5,26),(5.8,18),(5.8,16.),(0,16)],BETON,40,(-26,0,0)); [m.pipa([(22+i*4,0,-7),(22+i*4,7,-7)],.12,BAJA,6) for i in range(3)]; m.pipa([(22,7,-7),(30,7,-7)],.10,BAJA,6); [m.kotak((23+i*4,1.6,-7),(2,3.2,2.4),TIMG if 0 else SENG,.08) for i in range(2)]; return m
@model(**B)
def gudang(): m=Model('gudang'); m.kotak((0,3.5,0),(22,7,12),SENG,.08); m.prisma([(-6.4,7),(6.4,7),(0,9.6)],22.8,ATAPB,.08); [m.kotak((x,2.4,6.05),(4.2,4.8,.16),PINTU,.03) for x in(-6.5,0,6.5)]; [m.kotak((x,2.4+j*.55-1.1,6.15),(4.0,.08,.06),SENG,.01) for x in(-6.5,0,6.5) for j in range(6)]; return m
@model(**B)
def antena():
    m=Model('antena'); N=9
    for i in range(N):
        y0,y1=i*3.6,(i+1)*3.6; r0,r1=1.4-i*.12,1.4-(i+1)*.12; Q=lambda r,y,k: (r*cs(k*TAU/3),y,r*sn(k*TAU/3)); mt=MERAH if i%2 else PUTIH
        for k in range(3): m.pipa([Q(r0,y0,k),Q(r1,y1,k)],.08,mt,6); m.pipa([Q(r0,y0,k),Q(r1,y1,k+1)],.04,mt,5); m.pipa([Q(r1,y1,k),Q(r1,y1,k+1)],.05,mt,5)
    m.pipa([(0,32.4,0),(0,37,0)],.07,BAJA,6); m.sil((0,37,0),.2,.3,LAMPUM,'y',12,.05); [m.sil((cs(a)*1.0,24+a,sn(a)*1.0),1.0,.35,PUTIH,'z',22,.1) for a in(0.5,2.6)]; return m
@model(**B)
def bengkel(): m=rumahK('bengkel',9,7,3.4,1.6,HIJT,ATAPB,None,1,False); m.kotak((2.4,1.6,3.56),(3,3.1,.1),SENG,.03); return m
# ================================================================ JALAN, JARING, JEMBATAN
@model(lod=(1.,.3),jauh=2.)
def tiang(): m=Model('tiang'); m.pipa([(0,0,0),(0,8.2,0)],[.15,.10],KAYUG,8); m.kotak((0,7.6,0),(2.4,.14,.16),KAYUG,.02); [m.sil((x,7.8,0),.07,.22,PUTIH,'y',10,.02) for x in(-1.05,0,1.05)]; return m
@model(lod=(1.,.3),jauh=2.)
def jaring(): # gawang jaring anti-drone sepanjang 8 m di atas jalan
    m=Model('jaring'); 
    for z in(-4,4): [m.pipa([(s*4.6,0,z),(s*4.2,5.2,z)],.10,KAYU,8) for s in(-1,1)]; m.pipa([(-4.2,5.2,z),(0,5.6,z),(4.2,5.2,z)],.05,BAJA,6)
    for i in range(1,10): x=-4.2+8.4*i/10; y=5.6-.4*abs(x)/4.2-.28*(1-abs(x)/4.2); m.pipa([(x,y+.25,-4),(x,y,0),(x,y+.25,4)],.018,PUTIH,4,False)
    for i in range(0,9): z=-4+i; d=.25*(z/4)**2; m.pipa([(-4.2,5.2,z),(-2,5.25+d,z),(0,5.32+d,z),(2,5.25+d,z),(4.2,5.2,z)],.018,PUTIH,4,False)
    for s in(-1,1):
        for i in range(0,9): z=-4+i; m.pipa([(s*4.2,5.2,z),(s*4.52,1.0,z)],.016,PUTIH,4,False)
        for j in range(1,5): y=5.2-j*.9; m.pipa([(s*(4.2+.075*(5.2-y)),y,-4),(s*(4.2+.075*(5.2-y)),y,4)],.016,PUTIH,4,False)
    return m
@model(**B)
def jembatan(): # satu bentang 20 m, dek di y=0
    m=Model('jembatan'); m.kotak((0,-.35,0),(8.4,.7,20.05),BETON,.06); [m.kotak((x,-1.0,0),(.6,1.0,20),BAJAG,.04) for x in(-3,0,3)]
    for s in(-1,1):
        m.kotak((s*4.1,.25,0),(.3,.5,20.05),BETON,.04); Q=[(s*4.1,.4,-10),(s*4.1,4.2,-6),(s*4.1,4.6,0),(s*4.1,4.2,6),(s*4.1,.4,10)]; m.pipa(Q,.18,BAJA,8); [m.pipa([(s*4.1,.4,z),(s*4.1,4.6-.4*(abs(z)>5),z)],.10,BAJA,6) for z in(-6,-3,0,3,6)]; [m.pipa([(s*4.1,.4,z),(s*4.1,4.4,z+3)],.07,BAJA,5) for z in(-6,-3,0,3)]
    return m
@model(**B)
def pilar(): m=Model('pilar'); m.kotak((0,-1.9,0),(8.2,.9,2.4),BETON,.10); [m.sil((x,-8,0),.85,12,BETON,'y',20,.06) for x in(-2.6,2.6)]; m.kotak((0,-13,0),(9,2.4,4),BETON,.2); return m
@model(lod=(1.,.3),jauh=2.)
def pagar(): m=Model('pagar'); [m.kotak((x,.55,0),(.12,1.1,.12),KAYU,.02) for x in(-2,-.7,.7,2)]; [m.kotak((0,y,.07),(4.2,.12,.05),KAYU,.015) for y in(.45,.85)]; return m
@model(lod=(1.,.35),jauh=2.)
def karung(): # dinding karung pasir melengkung
    m=Model('karung'); r=random.Random(3)
    for l in range(4):
        for i in range(9-l%2): a=(i-(8-l%2)/2)*.24; R=3.0; m.kotak((R*sn(a),.15+l*.25,R*cs(a)-3.0),(.68,.25,.40),KARUNG,.10,ry=math.degrees(a)+r.uniform(-4,4))
    return m
@model(**B)
def parit(): # ruas parit 8 m: gundukan tanah dan papan
    m=Model('parit'); r=random.Random(8)
    for s in(-1,1):
        P=[(s*1.1,-.2),(s*1.25,1.15),(s*2.0,1.45),(s*3.4,.6),(s*4.6,-.3)]; bm=bmesh.new(); R=[[bm.verts.new((x+.12*sn(z*1.7+x),y+(.12*sn(z*2.3+x*2) if i in(1,2,3) else 0),z)) for i,(x,y) in enumerate(P)] for z in np.linspace(-4,4,9)]
        for a,b in zip(R,R[1:]): [bm.faces.new((a[i],a[i+1],b[i+1],b[i])) for i in range(4)]
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces); [f.normal_flip() for f in bm.faces] if bm.faces[4].normal.y<0 else None; m.tempel(bm,TANAH); [m.kotak((s*1.08,.45,-3.6+i*.8),(.08,1.5,.72),KAYU,.02) for i in range(10)]; [m.kotak((s*1.55,1.42,-3.6+i*.72),(.42,.24,.66),KARUNG,.10,ry=r.uniform(-8,8)) for i in range(11)]
    m.kotak((0,.03,0),(2.1,.06,8),KAYUG,.01); return m
# ================================================================ WARGA
def mobilK(nm,w,pj=4.2,tg=1.45):
    m=Model(nm); [m.roda((x*.78,.34,z),.34,.22,SENG) for x in(-1,1) for z in(-pj*.31,pj*.31)]; m.kotak((0,.62,0),(1.72,.56,pj),w,.16,3); m.kotak((0,1.1,-.15),(1.5,.56,pj*.52),w,.16,ujung=(.82,.72),seg=3); m.kotak((0,1.12,-.15),(1.56,.36,pj*.40),KACA,.06,ujung=(.86,.8)); m.kotak((0,1.10,-.15),(1.36,.36,pj*.545),KACA,.06,ujung=(.86,.74)); [m.sil((x*.58,.66,pj/2),.13,.06,LAMPU,'z',12,.02) for x in(-1,1)]; [m.kotak((x*.6,.68,-pj/2),(.24,.14,.05),MERAH,.02) for x in(-1,1)]; m.kotak((0,.46,pj/2+.02),(1.6,.16,.12),SENG,.04); m.kotak((0,.46,-pj/2-.02),(1.6,.16,.12),SENG,.04); return m
@model(lod=(1.,.25),jauh=2.)
def mobil(): return mobilK('mobil',BIRU)
@model(lod=(1.,.25),jauh=2.)
def mobil2(): return mobilK('mobil2',MERAH,3.6)
@model(lod=(1.,.25),jauh=2.)
def bus():
    m=Model('bus'); [m.roda((x*1.08,.5,z),.5,.3,SENG) for x in(-1,1) for z in(-2.9,2.9)]; m.kotak((0,1.75,0),(2.4,2.5,9.4),KUNING,.22,3); [m.kotak((0,2.2,-3.6+i*1.2),(2.46,.8,1.0),KACA,.04) for i in range(7)]; m.kotak((0,2.1,4.7),(2.0,1.1,.06),KACA,.03); m.kotak((0,1.35,0),(2.45,.14,9.2),HITAM,.02); [m.sil((x*.85,1.0,4.72),.16,.06,LAMPU,'z',12,.02) for x in(-1,1)]; return m
@model(lod=(1.,.25),jauh=2.)
def traktor():
    m=Model('traktor'); [m.roda((x*.85,.85,-.8),.85,.45,KUNING,24) for x in(-1,1)]; [m.roda((x*.7,.42,1.35),.42,.25,KUNING) for x in(-1,1)]; m.kotak((0,1.1,.95),(.75,.7,1.7),MERAH,.08); m.kotak((0,1.05,-.6),(1.0,.6,1.3),MERAH,.08); [m.pipa([(x*.52,1.3,z),(x*.48,2.5,z)],.04,HITAM,6) for x in(-1,1) for z in(-1.2,.15)]; m.kotak((0,2.55,-.5),(1.3,.10,1.7),MERAH,.04); m.pipa([(.25,1.4,1.3),(.25,2.2,1.3)],.05,HITAM,8); m.kotak((0,1.45,-.75),(.5,.12,.5),HITAM,.04); return m
@model(lod=(1.,.3),jauh=1.5)
def sapi():
    m=Model('sapi'); m.bola((0,1.05,0),.42,PUTIH,3,(.95,.9,1.75)); [m.pipa([(x*.22,.9,z),(x*.24,.02,z)],[.10,.08],PUTIH,8) for x in(-1,1) for z in(-.48,.5)]; m.bola((0,1.32,.92),.21,PUTIH,2,(.9,1,1.3)); m.bola((0,1.22,1.16),.12,bahan('#e8a59a',1,.4),2,(1.1,.8,.9)); [m.bola(c,r,HITAM,2,u) for c,r,u in(((.24,1.25,.1),.26,(.7,.9,1.2)),((-.26,1.0,-.35),.24,(.6,1.1,1.1)),((.1,1.38,-.5),.2,(1.2,.5,1.1)))]; [m.kotak((x*.24,1.42,.85),(.20,.07,.10),HITAM,.03,rz=-x*15) for x in(-1,1)]; [m.pipa([(x*.10,1.5,.88),(x*.20,1.64,.90)],[.03,.012],KRIM,6) for x in(-1,1)]; m.pipa([(0,1.3,-.72),(0,.75,-.86)],[.03,.05],PUTIH,6); return m
@model(lod=(1.,.3),jauh=2.)
def jerami(): m=Model('jerami'); m.sil((0,.75,0),.75,1.3,JERAMI,'x',26,.06); [m.sil((x,.75,0),.76,.05,KRIM,'x',26,.01) for x in(-.35,.35)]; return m
# ================================================================ LAUT
@model(lod=(.8,.2),jauh=5.)
def kapal(): # kapal pendarat besar
    m=Model('kapal'); L=[(-34,6.2,0),(-20,6.8,0),(8,6.8,0),(20,5.6,.4),(28,3.2,1.2),(34,.3,2.4)]; bm=bmesh.new(); R=[[bm.verts.new(v) for v in((0,-2.6,z*.96),(w*.75,-2.2,z*.98),(w*.95,1.0,z),(w,4.6+k,z),(-w,4.6+k,z),(-w*.95,1.0,z),(-w*.75,-2.2,z*.98))] for z,w,k in L]
    for a,b in zip(R,R[1:]): [bm.faces.new((a[i],a[(i+1)%7],b[(i+1)%7],b[i])) for i in range(7)]
    bm.faces.new(R[0]); bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); m.bevel(bm,.15,2); m.tempel(bm,KAPAL)
    m.kotak((0,4.7,-6),(12.6,.2,50),DEK,.05); m.kotak((0,-.2,-3),(13.9,.9,58),MERAH,.05) if 0 else None
    m.kotak((0,7.2,-19),(11,5,15),KAPAL,.3); m.kotak((0,11.2,-17.5),(9,3.2,10),KAPAL,.3,ujung=(.94,.9)); m.kotak((0,11.6,-12.5),(8.2,1.1,.2),KACA,.05); [m.kotak((s*4.45,11.6,-16),(.2,1.0,5),KACA,.04) for s in(-1,1)]; m.kotak((0,14,-19),(4.6,2.6,4.2),KAPALG,.3,ujung=(.8,.8)); m.sil((0,15.6,-23),1.5,3.4,KAPALG,'y',22,.2); m.sil((0,17.3,-23),1.35,.3,HITAM,'y',22,.05); m.pipa([(0,15,-17.5),(0,23,-17.5)],[.28,.12],BAJA,8); [m.kotak((0,y,-17.5),(l,.16,.16),BAJA,.03) for y,l in((18,5),(20,3.6),(21.6,2.2))]; m.kotak((0,19,-16.9),(3.2,.9,.24),PUTIH,.06)
    m.sil((0,5.2,17),1.7,1.0,KAPALG,'y',22,.15); m.kotak((0,6.4,17),(2.6,1.6,3.2),KAPAL,.3,ujung=(.8,.7)); [m.sil((x,6.7,20),.16,4.2,KAPALG,'z',12,.03) for x in(-.4,.4)]
    for i,(x,z) in enumerate(((-3.4,8),(0,8),(3.4,8),(-3.4,1),(0,1),(3.4,1),(-3.4,-6),(3.4,-6))): m.kotak((x,6.0,z),(2.5,2.5,6),[MERAH,BIRU,KUNING,HIJAU][i%4],.08); [m.kotak((x,6.0,z-2.6+j*.75),(2.54,2.2,.10),HITAM if 0 else TIMG,.02) for j in range(8)]
    [m.pipa([(s*6.6,4.7,-30+i*4),(s*6.6,5.8,-30+i*4)],.05,BAJA,5) for s in(-1,1) for i in range(13)]; [m.pipa([(s*6.6,y,-30),(s*6.6,y,18)],.04,BAJA,5) for s in(-1,1) for y in(5.3,5.8)]; m.sil((6.86,3.2,-22),1.1,.06,KUNING,'x',22,.01); m.sil((-6.86,3.2,-22),1.1,.06,KUNING,'x',22,.01); return m
@model(lod=(.8,.2),jauh=3.)
def patroli():
    m=Model('patroli'); L=[(-10,2.5,0),(-2,2.7,0),(5,2.2,.3),(9,1.0,.9),(11,.15,1.4)]; bm=bmesh.new(); R=[[bm.verts.new(v) for v in((0,-1.2,z*.95),(w*.7,-.9,z),(w,1.5+k,z),(-w,1.5+k,z),(-w*.7,-.9,z))] for z,w,k in L]
    for a,b in zip(R,R[1:]): [bm.faces.new((a[i],a[(i+1)%5],b[(i+1)%5],b[i])) for i in range(5)]
    bm.faces.new(R[0]); bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); m.bevel(bm,.08,2); m.tempel(bm,KAPAL); m.kotak((0,1.56,-2.5),(4.8,.1,14),DEK,.03); m.kotak((0,2.7,-1.5),(3.4,2.2,6),KAPAL,.2,ujung=(.88,.8)); m.kotak((0,3.0,1.35),(2.9,.8,.1),KACA,.03,rx=-15); m.pipa([(0,3.8,-2.5),(0,7.4,-2.5)],[.12,.06],BAJA,8); m.kotak((0,5.8,-2.4),(1.8,.4,.15),PUTIH,.04); m.sil((0,2.0,5.4),.6,.7,KAPALG,'y',16,.08); [m.sil((x,2.5,6.6),.07,2.2,KAPALG,'z',10,.02) for x in(-.22,.22)]; m.sil((1.72,2.6,-3),.45,.05,KUNING,'x',18,.01); m.sil((-1.72,2.6,-3),.45,.05,KUNING,'x',18,.01); return m
@model(**B)
def dermaga(): m=Model('dermaga'); m.kotak((0,1.6,0),(12,.7,30),KAYU,.05); [m.kotak((0,1.98,-14.5+i*1.2),(12.1,.08,1.0),KAYUG if i%2 else KAYU,.02) for i in range(25)]; [m.sil((x,-1.5,z),.35,7,KAYUG,'y',12,.04) for x in(-5.4,5.4) for z in(-13,-6.5,0,6.5,13)]; [m.sil((x,2.3,z),.25,.7,HITAM,'y',12,.06) for x in(-5.4,5.4) for z in(-10,0,10)]; return m
@model(**B)
def derek():
    m=Model('derek'); [m.pipa([(x*4,0,z*4),(x*2.6,17,z*2.6)],.35,KUNING,8) for x in(-1,1) for z in(-1,1)]; [m.pipa([(x*(4-.08*y),y,-(4-.08*y)),(-x*(4-.08*(y+5)),y+5,-(4-.08*(y+5)))],.16,KUNING,6) for x in(-1,1) for y in(1,6,11)]; [m.pipa([(x*(4-.08*y),y,(4-.08*y)),(-x*(4-.08*(y+5)),y+5,(4-.08*(y+5)))],.16,KUNING,6) for x in(-1,1) for y in(1,6,11)]; m.kotak((0,18,0),(6.4,1.8,6.4),KUNING,.12); m.kotak((0,20.2,-1.5),(3.4,2.8,4),PUTIH,.15); m.kotak((0,20.4,.55),(2.8,1.4,.1),KACA,.04); m.pipa([(0,19.5,1),(0,28,22)],[.6,.25],KUNING,6); m.pipa([(0,22,-3),(0,28,22)],.06,HITAM,5); m.pipa([(0,28,22),(0,14,22)],.05,HITAM,5); m.kotak((0,13.6,22),(.7,.9,.5),MERAH,.1); return m
@model(lod=(1.,.3),jauh=3.)
def kontainer(): m=Model('kontainer'); [ (m.kotak((x,y,z),(2.5,2.5,6),c,.08), [m.kotak((x,y,z-2.6+j*.75),(2.54,2.2,.10),c,.02) for j in range(8)]) for x,y,z,c in((0,1.28,0,MERAH),(2.7,1.28,.2,BIRU),(-2.7,1.28,-.1,KUNING),(1.2,3.8,.1,HIJAU),(-1.5,3.8,0,JINGGA))]; return m
@model(lod=(1.,.35),jauh=2.)
def pelampung(): # ruas pagar apung pelabuhan 10 m
    m=Model('pelampung'); [m.sil((0,.1,-4.5+i*1.8),.55,1.35,JINGGA,'z',16,.15) for i in range(6)]; m.pipa([(0,.1,-5),(0,.1,5)],.08,BAJAG,6); [m.pipa([(0,.5,z),(0,2.0,z)],.06,BAJA,6) for z in(-4.5,0,4.5)]; [m.pipa([(0,y,-5),(0,y,5)],.03,BAJA,5) for y in(1.1,1.6,2.0)]; return m
@model(**B)
def mercusuar(): m=Model('mercusuar'); m.putar([(3.4,0),(2.2,18),(2.9,18.2),(2.9,18.8),(1.5,18.9),(1.5,21.8)],PUTIH,28); [m.sil((0,y,0),3.42-y*.066,2.2,MERAH,'y',28,.02,r2=3.42-(y+1)*.066) for y in(3,8,13)]; m.sil((0,20.3,0),1.55,2.4,KACA,'y',20,.05); m.sil((0,20.3,0),.6,1.4,LAMPU,'y',14,.05); m.putar([(1.9,21.8),(.9,23.2),(.1,24),(0,24)],MERAH,28); return m
@model(lod=(1.,.3),jauh=2.)
def perahu(): m=Model('perahu'); L=[(-3,.9,0),(0,1.1,0),(2.2,.7,.25),(3.4,.08,.6)]; bm=bmesh.new(); R=[[bm.verts.new(v) for v in((0,-.4,z),(w,.6+k,z),(w*.85,.55+k,z),(-w*.85,.55+k,z),(-w,.6+k,z))] for z,w,k in L]; [bm.faces.new((a[i],a[(i+1)%5],b[(i+1)%5],b[i])) for a,b in zip(R,R[1:]) for i in range(5)]; bm.faces.new(R[0]); bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); m.tempel(bm,BIRUT); m.kotak((0,1.2,-1.2),(1.2,1.2,1.4),PUTIH,.08); m.kotak((0,1.35,-.48),(1.,.5,.05),KACA,.02); m.pipa([(0,1.2,.6),(0,3.6,.5)],.05,KAYU,6); return m
# ================================================================ TANAMAN: busa maket kereta
def gumpal(m,L,mt,n=3,a=.16):
    for i,(x,y,z,r) in enumerate(L): m.bola((x,y,z),r,mt if not isinstance(mt,tuple) else mt[i%len(mt)],n,(1,.92,1),a,i*7+3)
T=dict(lod=(1.,.28,.07,.024),jauh=4.,sudut=70)
@model(**T)
def pohon1(): m=Model('pohon1'); m.pipa([(0,-.4,0),(.05,1.4,0),(-.1,3.2,.1)],[.32,.24,.16],BATANG,8); m.pipa([(0,2,0),(1.1,3.4,.3)],[.14,.08],BATANG,6); m.pipa([(0,2.2,0),(-.9,3.6,-.5)],[.14,.08],BATANG,6); gumpal(m,[(0,5.2,0,2.0),(1.4,4.2,.5,1.35),(-1.3,4.4,-.6,1.45),(.2,4.1,-1.5,1.2),(-.4,4.0,1.4,1.25),(.5,6.4,.2,1.2)],(DAUN,DAUNG,DAUN)); return m
@model(**T)
def pohon2(): m=Model('pohon2'); m.pipa([(0,-.4,0),(0,2,0),(.1,7,0)],[.24,.18,.08],BATANGP,8); gumpal(m,[(0,3.6,0,1.05),(.1,5.2,.1,1.25),(0,7.0,0,1.15),(-.1,8.6,.1,.95),(0,9.9,0,.62)],(DAUNK,DAUN)); return m
@model(**T)
def pohon3(): m=Model('pohon3'); m.pipa([(0,-.4,0),(.15,1.6,.1),(.05,2.6,0)],[.26,.18,.12],BATANG,8); gumpal(m,[(0,3.6,0,1.65),(1.0,3.0,.5,1.0),(-.9,3.1,.6,1.05),(-.1,3.0,-1.1,1.0)],(DAUNG,DAUN,DAUNK)); return m
def pin(nm,h,w,mt,sal=False):
    m=Model(nm); m.pipa([(0,-.4,0),(0,h*.5,0)],[.24,.12],BATANG,8); N=5
    for i in range(N): y=h*(.16+.80*i/N); r=w*(1-i/N)**.85; t=h*.30; m.putar([(0,y+t),(r*.35,y+t*.55),(r*.80,y+t*.12),(r,y),(r*.86,y-.06*t),(0,y+t*.10)],mt,14); 
    if sal:
        for i in range(N): y=h*(.16+.80*i/N); r=w*(1-i/N)**.85; t=h*.30; m.putar([(0,y+t+.05),(r*.35,y+t*.55+.08),(r*.72,y+t*.20+.05),(r*.66,y+t*.16),(0,y+t*.5)],SALJU,14)
    return m
@model(**T)
def pinus(): return pin('pinus',9.5,2.1,PINUS)
@model(**T)
def pinussalju(): return pin('pinussalju',9.5,2.1,PINUS,True)
@model(**T)
def semak(): m=Model('semak'); gumpal(m,[(0,.5,0,.85),(.7,.35,.2,.6),(-.6,.4,-.3,.62)],(DAUNG,DAUN),2,.2); return m
@model(**T)
def batu(): m=Model('batu'); m.bola((0,.35,0),.9,BATU,2,(1.2,.7,1),.35,4); m.bola((.9,.15,.5),.45,BATU,2,(1,.7,1),.35,9); return m
@model(lod=(1.,.4),jauh=2.)
def gelang(): # gerbang latihan terbang
    m=Model('gelang'); P=[(2.6*cs(a),2.9+2.6*sn(a),0) for a in np.linspace(0,TAU,29)]
    for i in range(7): m.pipa(P[i*4:i*4+5],.17,JINGGA if i%2 else PUTIH,10)
    [m.pipa([(x,0,0),(x*1.05,1.6,0)],.08,HITAM,8) for x in(-1.9,1.9)]; [m.kotak((x,.05,0),(.5,.1,1.4),HITAM,.03) for x in(-1.9,1.9)]; return m
@model(lod=(1.,.4),jauh=2.)
def sasaran(): m=Model('sasaran'); [m.sil((0,1.9,.02*i),1.5-.36*i,.10,(MERAH if i%2==0 else PUTIH),'z',32,.02) for i in range(4)]; [m.pipa([(x*.9,2.2,-.05),(x*1.3,0,-.6)],.07,KAYU,8) for x in(-1,1)]; m.pipa([(0,2.4,-.05),(0,0,-1.2)],.07,KAYU,8); return m
@model(lod=(1.,.5),jauh=1.)
def serpih(): m=Model('serpih'); m.denah([(-.22,-.16),(.10,-.22),(.26,.02),(.05,.24),(-.18,.12)],.07,TIM,.02); return m
@model(lod=(1.,.4),jauh=1.)
def rodalepas(): m=Model('rodalepas'); m.sil((0,0,0),.5,.34,KARET,'x',18,.08); m.sil((.19,0,0),.29,.05,TIM,'x',12,.02); m.sil((-.19,0,0),.29,.05,TIM,'x',12,.02); return m
@model(lod=(1.,.5),jauh=1.)
def bendera(): m=Model('bendera'); m.pipa([(0,0,0),(0,2.4,0)],.03,KAYU,6); m.kotak((.55,2.0,0),(1.1,.7,.03),PUTIH,.01); return m
