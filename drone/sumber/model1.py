from alat3d import *
K={}; OPSI={k:dict(lod=(.5,.11)) for k in ("tank","lapis","roket","rudal","pengacau","radar","truktangki","trukbarang","jip","penangkis","sorot","meriam")}
def model(f): K[f.__name__.strip('_')]=f; return f
sn,cs=math.sin,math.cos
# ================================================================ DRONE
def baling(m,nama,c,r,w=HITAM,daun=3,tebal=.012,sb='y'):
    m.bagian(nama,c); m.sil(c,r*.13,tebal*3.2,BAJAG,sb,10,.002)
    for i in range(daun):
        a=i/daun*360; bm=bmesh.new(); V=[]
        for t,l,p in ((.10,.10,.5),(.35,.20,.42),(.7,.17,.28),(1.,.06,.16)):
            for s in(-1,1): V.append(bm.verts.new((s*l*r,-s*l*r*p*.6,t*r)))
        for q in range(3): bm.faces.new((V[q*2],V[q*2+1],V[q*2+3],V[q*2+2]))
        g=bmesh.ops.solidify(bm,geom=bm.faces[:],thickness=tebal*.35); R=Matrix.Rotation(math.radians(a),4,'Y')
        if sb=='z': R=Matrix.Rotation(math.pi/2,4,'X')@R
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.transform(Matrix.Translation(Vector(c))@R); m.tempel(bm,w)
    m.bagian('badan')
def quad(m,L,rp,b,w1,muatan,antena=True,kabel=False,peluru=False):
    # L: setengah diagonal, rp: jari baling, b: skala badan
    m.kotak((0,0,0),(.052*b,.007*b,.20*b),KARBON,.002*b); m.kotak((0,.042*b,-.004*b),(.046*b,.006*b,.17*b),KARBON,.002*b)
    for x in(-1,1):
        for z in(-.075,-.025,.03,.078): m.sil((x*.019*b,.021*b,z*b),.0036*b,.036*b,JINGGA,'y',8,.0005)
        for z in(-1,1):
            c=(x*L*.72,.0,z*L*.72); m.pipa([(x*.012*b,-.004*b,z*.03*b),(c[0],-.004*b,c[2])],.0105*b,KARBON,6); m.sil((c[0],.012*b,c[2]),.0155*b,.026*b,w1,'y',16,.003*b); m.sil((c[0],.027*b,c[2]),.0125*b,.006*b,BAJA,'y',14,.001); m.sil((c[0],-.018*b,c[2]),.007*b,.03*b,HITAM,'y',8,.002)
    m.kotak((0,.020*b,-.01*b),(.032*b,.022*b,.05*b),HIJAU,.002*b); m.kotak((0,.0665*b,-.012*b),(.044*b,.036*b,.125*b),HITAM,.006*b); m.kotak((0,.0665*b,-.02*b),(.0452*b,.0372*b,.05*b),w1,.006*b); m.kotak((0,.0668*b,.036*b),(.0456*b,.0376*b,.014*b),KUNING,.006*b)
    with m.di((0,.030*b,.095*b),rx=-28): m.kotak((0,0,0),(.028*b,.028*b,.026*b),HITAM,.005*b); m.sil((0,0,.018*b),.0095*b,.014*b,BAJAG,'z',14,.002*b); m.sil((0,0,.0255*b),.0072*b,.002*b,KACA,'z',14,.0006*b)
    if antena: m.pipa([(0,.045*b,-.09*b),(0,.075*b,-.115*b),(0,.115*b,-.125*b)],.0026*b,HITAM,6); m.bola((0,.123*b,-.127*b),.0115*b,w1,2)
    m.pipa([(.016*b,.02*b,-.095*b),(.035*b,.03*b,-.15*b)],.0016*b,PUTIH,5); m.pipa([(-.016*b,.02*b,-.095*b),(-.035*b,.03*b,-.15*b)],.0016*b,PUTIH,5)
    if muatan: # petasan mainan di perut: bukan bentuk senjata asli
        r=muatan; m.sil((0,-.030*b-r,.0),r,.15*b,MERAH,'z',18,r*.25); m.putar([(r,.075*b),(r*.96,.085*b),(r*.6,.12*b),(0,.135*b)],KUNING,18,(0,-.030*b-r,0),'z'); m.sil((0,-.030*b-r,-.02*b),r*1.03,.022*b,PUTIH,'z',18,.002*b); m.sil((0,-.030*b-r,.03*b),r*1.03,.022*b,PUTIH,'z',18,.002*b)
        for z in(-.045,.05): m.kotak((0,-.014*b-r*.4,z*b),(r*2.1,.03*b+r*.9,.007*b),HITAM,.002*b)
    if kabel: m.sil((0,-.052*b,-.085*b),.058*b,.12*b,PUTIH,'z',26,.012*b); m.sil((0,-.052*b,-.15*b),.034*b,.02*b,HITAM,'z',18,.004*b); m.sil((0,-.052*b,-.085*b),.0592*b,.03*b,w1,'z',26,.002*b)
    for i,(x,z) in enumerate(((1,1),(-1,1),(1,-1),(-1,-1))): baling(m,f'baling{i}',(x*L*.72,.034*b,z*L*.72),rp,(JINGGA if z>0 else HITAM),3 if rp<.1 else 2,.010*b)
@model
def lalat(): m=Model('lalat'); quad(m,.155,.066,1.05,MERAH,.021); return m
@model
def kumbang(): m=Model('kumbang'); quad(m,.30,.130,1.75,JINGGA,.034); return m
@model
def kabel(): m=Model('kabel'); quad(m,.30,.130,1.75,BIRU,.026,antena=False,kabel=True); return m
@model
def tawon():
    m=Model('tawon'); m.putar([(0,.30),(.022,.27),(.044,.20),(.055,.10),(.056,-.05),(.046,-.17),(.03,-.22),(0,-.225)],KUNING,24,sb='z')
    for z in(.045,-.03,-.105): m.sil((0,0,z),.0572,.030,HITAM,'z',24,.004)
    m.bola((0,.004,.278),.022,KACA,2)
    for i,(x,y) in enumerate(((1,1),(-1,1),(1,-1),(-1,-1))):
        m.pipa([(x*.03,y*.03,-.03),(x*.135,y*.135,-.045)],[.014,.010],HITAM,8); m.sil((x*.135,y*.135,-.040),.016,.05,BAJA,'z',14,.005); baling(m,f'baling{i}',(x*.135,y*.135,-.008),.085,PUTIH,3,.010,'z')
        m.denah([(0,0),(.05,-.02),(.05,-.10),(0,-.10)],.004,HITAM,.0015) if 0 else None
    for a in(0,90,180,270):
        with m.di((0,0,-.17),rz=a): m.kotak((0,.085,0),(.006,.09,.085),HITAM,.002,ujung=(1,.55),geser=(0,-.02))
    return m
def sayap(m,P,h,w,b): m.denah(P,h,w,b)
@model
def camar(): # sayap pengintai: dua pasang sayap silang, baling di belakang
    m=Model('camar'); m.putar([(0,.86),(.045,.84),(.075,.77),(.085,.62),(.085,-.45),(.06,-.66),(.035,-.72),(0,-.725)],PUTIH,28,sb='z'); m.sil((0,0,.60),.0865,.05,BIRU,'z',28,.004); m.sil((0,0,-.30),.0865,.09,BIRU,'z',28,.004)
    with m.di((0,-.035,.77)): m.bola((0,0,0),.062,HITAM,3); m.sil((0,-.012,.050),.024,.022,KACA,'z',16,.004)
    for z,l,c in((.30,.78,.20),(-.42,.62,.15)):
        for a in(38,142,218,322):
            with m.di((0,0,z),rz=a): m.denah([(.05,c*.5),(l,c*.18),(l+.012,c*.05),(l,-c*.42),(.05,-c*.5)],.016,PUTIH,.006,y=-.008); m.denah([(l*.72,c*.27),(l*.86,c*.225),(l*.86,-c*.44),(l*.72,-c*.455)],.0175,JINGGA,.004,y=-.0087)
    m.sil((0,0,-.74),.03,.05,BAJAG,'z',14,.006); baling(m,'baling0',(0,0,-.775),.20,HITAM,2,.016,'z'); return m
@model
def rumput(): # sayap jarak jauh bermesin berisik: "Mesin Rumput"
    m=Model('rumput'); P=[(0,1.55),(.10,1.42),(1.22,-.62),(1.25,-.86),(.30,-.98),(.24,-1.05),(-.24,-1.05),(-.30,-.98),(-1.25,-.86),(-1.22,-.62),(-.10,1.42)]
    m.denah(P,.10,TIM,.04,y=-.05,seg=3); m.putar([(0,1.72),(.08,1.68),(.15,1.50),(.19,1.1),(.20,.2),(.19,-.6),(.15,-1.0),(0,-1.02)],TIM,26,(0,.02,0),'z'); m.sil((0,.02,1.28),.178,.06,KUNING,'z',26,.005)
    for x in(-1,1):
        m.kotak((x*1.24,.02,-.72),(.03,.44,.36),TIMG,.012,ujung=(1,.6),geser=(0,-.05)); m.kotak((x*.75,.004,-.80),(.62,.108,.14),TIMG,.012)
        for q in(.35,.55): m.kotak((x*q,.053,-.05),(.09,.004,.42),KUNING if q<.5 else MERAH,.002)
    m.kotak((0,.05,-1.10),(.26,.20,.20),BAJAG,.03); 
    for x in(-1,1): m.sil((x*.19,.06,-1.10),.055,.15,BAJA,'x',12,.01); m.pipa([(x*.12,.0,-1.05),(x*.16,-.09,-1.0),(x*.16,-.10,-.8)],.02,BAJAG,8)
    m.bola((0,.09,1.5),.07,KACA,2,(1,.6,1.3)); baling(m,'baling0',(0,.05,-1.26),.42,KAYU,2,.03,'z'); return m
@model
def hiu(): # perahu nekat
    m=Model('hiu'); S=[(-2.6,.62,.0),(-2.0,.70,.0),(-.5,.74,.0),(1.0,.64,.03),(2.1,.36,.12),(2.75,.05,.24)]; bm=bmesh.new(); R=[]
    for z,w,k in S: R.append([bm.verts.new(v) for v in((0,-.34+k*1.5,z),(w*.72,-.16+k,z),(w,.10+k*.4,z),(w*.94,.26+k*.4,z),(0,.34+k*.4,z),(-w*.94,.26+k*.4,z),(-w,.10+k*.4,z),(-w*.72,-.16+k,z))])
    for a,b in zip(R,R[1:]):
        for i in range(8): bm.faces.new((a[i],a[(i+1)%8],b[(i+1)%8],b[i]))
    bm.faces.new(R[0]); bm.faces.new(R[-1]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); m.bevel(bm,.03,2); m.tempel(bm,BAJAG)
    for z,w in((-1.6,.70),(-.9,.72),(.9,.62)): m.kotak((0,.315,z),(w*1.6,.05,.42),JINGGA if z>0 else HITAM,.02)
    m.kotak((0,.42,-.35),(.62,.22,.8),BAJAG,.06,ujung=(.8,.75)); m.kotak((0,.62,-.42),(.16,.26,.16),HITAM,.03); m.bola((0,.80,-.40),.105,PUTIH,3); m.sil((0,.80,-.30),.05,.04,KACA,'z',16,.008); m.pipa([(.22,.5,-.7),(.22,1.05,-.74)],.012,HITAM,6); m.pipa([(-.22,.5,-.7),(-.22,.92,-.72)],.012,HITAM,6); m.kotak((0,.5,-.78),(.30,.05,.24),PUTIH,.02)
    for x in(-1,1): # gigi hiu
        m.bola((x*.40,.20,1.72),.10,PUTIH,2,(.35,1,1)); m.bola((x*.435,.20,1.75),.045,HITAM,1,(.4,1,1))
        for i in range(5): z=1.0+i*.24; w=[.68,.64,.56,.47,.38][i]; m.kotak((x*(w-.02),.02+.03*i,z),(.03,.11,.10),PUTIH,.004,ujung=(1,.1),rx=180)
    m.sil((0,-.12,-2.68),.14,.18,HITAM,'z',14,.03); return m
# ================================================================ KENDARAAN KREM
def rodaT(m,x,ys,zs,r,w):
    for z in zs: m.sil((x,ys,z),r,w,TIM,'x',18,.03); m.sil((x+(.5*w if x>0 else -.5*w),ys,z),r*.35,.05,TIMG,'x',10,.01)
def lambang(m,p,ry=0,rx=0,s=.5): # stiker: lingkaran kuning dengan segitiga
    with m.di(p,ry=ry,rx=rx): m.sil((0,0,0),s*.5,.012,KUNING,'z',20,.002); m.sil((0,0,.004),s*.40,.012,PUTIH,'z',20,.002); m.prisma([(-.004,-.22*s),(.012,-.22*s),(.012,.26*s),(-.004,.26*s)],.05*s,MERAH,.001) if 0 else m.kotak((0,0,.01),(.42*s,.12*s,.01),MERAH,.002,rz=45)
def badanTank(m):
    m.prisma([(-3.25,.95),(-3.05,.50),(2.55,.42),(3.35,.95),(2.35,1.42),(-3.1,1.42)],2.05,TIM,.05)
    for x in(-1,1):
        m.rantai(x*1.38,.56,0,.03,1.04,-3.3,3.22); rodaT(m,x*1.38,.42,[-2.35,-1.5,-.65,.2,1.05,1.9],.37,.40); m.sil((x*1.38,.60,2.78),.30,.36,TIM,'x',14,.03); m.sil((x*1.38,.62,-2.86),.32,.36,TIMG,'x',12,.03)
        m.kotak((x*1.38,1.16,-.05),(.76,.07,6.5),TIM,.03); m.kotak((x*1.745,.98,-.35),(.05,.34,5.2),TIM,.02); m.kotak((x*1.42,1.32,-1.9),(.60,.26,1.5),TIM,.05); m.kotak((x*1.42,1.32,.1),(.60,.24,1.3),TIM,.05); m.kotak((x*1.36,1.30,2.55),(.30,.20,.16),TIMG,.04); m.sil((x*1.36,1.31,2.65),.075,.05,LAMPU,'z',12,.01)
        m.sil((x*.85,1.28,-3.38),.24,1.0,TIMG,'x',14,.03)
    m.kotak((0,1.44,-2.15),(1.9,.05,1.5),TIMG,.02)
    for i in range(7): m.kotak((0,1.475,-2.72+i*.19),(1.6,.03,.09),TIM,.008)
    m.kotak((.0,1.45,1.75),(.62,.07,.46),TIMG,.03); 
    for x in(-.6,0,.6):
        for i in range(2): m.kotak((x,1.30-.19*i,2.52+.34*i),(.52,.09,.34),TIM,.025,rx=28)
    lambang(m,(1.775,.98,.6),ry=90,s=.42); lambang(m,(-1.775,.98,.6),ry=-90,s=.42)
def kubahTank(m,z=.15,laras=4.3):
    m.bagian('menara',(0,1.45,z)); m.putar([(0,.78),(.55,.74),(1.02,.55),(1.28,.26),(1.30,.10),(1.12,.0),(0,.0)],TIM,28,(0,1.46,z)); 
    for x in(-1,1):
        for i in range(3):
            with m.di((0,1.50,z),ry=x*(24+i*22)): m.kotak((0,.30,1.30-.06*i),(.44,.36,.16),TIM,.03,rx=-22)
    m.kotak((0,1.74,z-1.35),(1.7,.46,.62),TIM,.06); m.sil((.42,2.24,z-.1),.34,.12,TIM,'y',20,.03); m.sil((.42,2.32,z-.1),.27,.06,TIMG,'y',20,.02); m.sil((-.45,2.20,z-.05),.27,.10,TIM,'y',18,.03); m.kotak((-.42,2.12,z+.62),(.24,.20,.24),TIM,.04); m.kotak((-.42,2.12,z+.75),(.16,.11,.02),KACA,.004)
    m.pipa([(.42,2.36,z+.05),(.42,2.52,z+.10)],.03,TIMG,6); m.kotak((.42,2.58,z+.25),(.09,.11,.60),TIMG,.02); m.pipa([(.42,2.59,z+.5),(.42,2.60,z+1.25)],.025,TIMG,6); m.pipa([(-.75,2.0,z-1.1),(-.80,3.6,z-1.25)],.012,HITAM,5); m.bola((-.80,3.62,z-1.25),.03,HITAM,1)
    m.bagian('laras',(0,1.80,z+1.1)); m.sil((0,1.80,z+1.22),.20,.40,TIMG,'z',16,.05); m.sil((0,1.80,z+1.1+laras*.5),.082,laras,TIM,'z',14,.01); m.sil((0,1.80,z+1.1+laras*.55),.125,.7,TIM,'z',14,.03); m.sil((0,1.80,z+1.1+laras),.10,.18,TIMG,'z',14,.02); m.sil((0,1.80,z+1.1+laras+.085),.06,.02,HITAM,'z',12,0); m.bagian('badan')
@model
def tank(): m=Model('tank'); badanTank(m); kubahTank(m); return m
@model
def kandang(): # kandang ayam penahan drone di atas tank: ada celah di belakang bawah
    m=Model('kandang'); r=.035; y0,y1=2.0,3.35; X,Z0,Z1=1.95,-2.3,2.5
    for x in(-X,0,X): m.pipa([(x,y1-(.0 if x==0 else .25),Z0),(x,y1-(.0 if x==0 else .25),Z1)],r,BAJA,6)
    for z in(Z0,-.7,.9,Z1): m.pipa([(-X,y0,z),(-X,y1-.25,z),(0,y1,z),(X,y1-.25,z),(X,y0,z)],r,BAJA,6)
    for x in(-X,X):
        m.pipa([(x,y0,Z0),(x,y0,Z1)],r,BAJA,6)
        for z in(-1.8,1.9): m.pipa([(x*.86,1.2,z),(x,y0,z)],r,BAJAG,6)
    for i in range(1,12): z=Z0+(Z1-Z0)*i/12; m.pipa([(-X,y1-.25,z),(0,y1,z),(X,y1-.25,z)],.012,BAJA,4)
    for i in range(1,8):
        for s in(-1,1): x=s*X*i/8; m.pipa([(x,y1-.25*i/8,Z0),(x,y1-.25*i/8,Z1)],.012,BAJA,4)
    for s in(-1,1):
        for i in range(1,12): z=Z0+(Z1-Z0)*i/12; m.pipa([(s*X,y0,z),(s*X,y1-.25,z)],.012,BAJA,4)
        for i in range(1,4): y=y0+(y1-.25-y0)*i/4; m.pipa([(s*X,y,Z0),(s*X,y,Z1)],.012,BAJA,4)
    for i in range(1,4): y=y0+(y1-.25-y0)*i/4; m.pipa([(-X,y,Z1),(X,y,Z1)],.012,BAJA,4)
    m.bola((1.2,3.44,-1.6),.16,PUTIH,2,(1,.9,1.2)); m.bola((1.2,3.60,-1.46),.09,PUTIH,2); m.kotak((1.2,3.59,-1.36),(.03,.03,.07),JINGGA,.005); m.kotak((1.2,3.70,-1.46),(.02,.05,.08),MERAH,.005) # ayamnya
    return m
@model
def balon(): # perlengkapan tank balon: katup, tali, jahitan
    m=Model('balon'); m.sil((0,1.25,-3.5),.13,.20,KUNING,'z',14,.02); m.sil((0,1.25,-3.62),.08,.12,HITAM,'z',12,.02)
    for x in(-1,1):
        for z in(-2.9,2.9): m.pipa([(x*1.7,1.1,z),(x*2.9,.02,z*1.18)],.018,PUTIH,5); m.sil((x*2.9,.05,z*1.18),.04,.22,JINGGA,'y',8,.005)
    for z in(-1.6,0,1.6): m.pipa([(-1.80,.55,z),(-1.79,1.20,z),(-1.70,1.47,z),(-1.0,1.47,z)],.022,PUTIH,5); m.pipa([(1.80,.55,z),(1.79,1.20,z),(1.70,1.47,z),(1.0,1.47,z)],.022,PUTIH,5)
    return m
@model
def lapis(): # pengangkut lapis baja
    m=Model('lapis'); m.prisma([(-3.1,.75),(-2.9,.45),(2.3,.45),(3.2,1.0),(2.5,1.45),(1.4,1.95),(-3.05,1.95)],2.1,TIM,.06)
    for x in(-1,1):
        m.rantai(x*1.25,.42,0,.03,.92,-3.05,2.95,42); rodaT(m,x*1.25,.38,[-2.1,-1.25,-.4,.45,1.3,2.05],.33,.30); m.kotak((x*1.25,1.45,-.8),(.44,.95,4.4),TIM,.08,ujung=(.55,1),geser=(-x*.10,0)); m.kotak((x*1.2,1.05,2.2),(.4,.1,1.4),TIM,.03); m.sil((x*.9,1.28,2.82),.08,.06,LAMPU,'z',12,.01)
        for z in(-2,-1.1,-.2): m.sil((x*1.49,1.55,z),.07,.05,TIMG,'x',10,.01)
    m.kotak((0,1.28,-3.10),(1.5,1.1,.08),TIMG,.03); m.kotak((0,1.98,-1.8),(1.5,.06,1.5),TIMG,.02); lambang(m,(1.50,1.35,-2.3),90,s=.4); lambang(m,(-1.50,1.35,-2.3),-90,s=.4)
    m.bagian('menara',(0,1.95,.2)); m.putar([(0,.62),(.55,.60),(.80,.42),(.92,.12),(.92,0),(0,0)],TIM,24,(0,1.95,.2)); m.sil((.25,2.58,.1),.24,.08,TIMG,'y',16,.02); m.kotak((-.5,2.55,.45),(.2,.2,.3),TIM,.04); m.kotak((.75,2.5,.3),(.16,.18,1.1),TIMG,.04)
    m.bagian('laras',(0,2.28,.95)); m.sil((0,2.28,1.05),.13,.24,TIMG,'z',14,.03); m.sil((0,2.28,2.0),.05,1.9,TIM,'z',12,.006); m.sil((0,2.28,2.95),.07,.2,TIMG,'z',12,.01); return m
def truk(m,L=6.6,w=TIM):
    z1=L/2; m.kotak((0,.78,0),(.95,.22,L-.4),TIMG,.03)
    for x in(-1,1):
        for z in(z1-1.05,-z1+2.15,-z1+.95): m.roda((x*1.02,.52,z),.52,.36)
        m.kotak((x*.98,1.13,z1-1.05),(.46,.10,1.35),TIM,.05); m.sil((x*.78,1.12,z1-.03),.13,.08,LAMPU,'z',14,.02); m.pipa([(x*1.02,1.75,z1-1.3),(x*1.32,1.85,z1-1.25)],.02,HITAM,5); m.kotak((x*1.35,1.80,z1-1.25),(.05,.36,.2),HITAM,.01)
    m.kotak((0,1.28,z1-.62),(1.45,.62,1.15),TIM,.10); m.kotak((0,1.24,z1-.03),(1.1,.42,.06),HITAM,.02)
    for i in range(6): m.kotak((-.42+i*.168,1.24,z1+.0),(.05,.36,.06),TIM,.01)
    m.kotak((0,.72,z1+.06),(2.1,.24,.16),TIMG,.04); m.kotak((0,1.82,z1-1.95),(2.1,1.62,1.45),TIM,.12,ujung=(.88,.86)); m.kotak((0,2.12,z1-1.28),(1.62,.56,.05),KACA,.02,rx=-7)
    for x in(-1,1): m.kotak((x*1.005,2.12,z1-1.95),(.05,.50,.80),KACA,.02,rz=x*4); m.kotak((x*1.05,1.45,z1-1.95),(.03,.5,.75),TIMG,.02)
@model
def trukbarang():
    m=Model('trukbarang'); truk(m); m.kotak((0,1.12,-1.15),(2.25,.14,3.9),TIMG,.03)
    for x in(-1,1): m.kotak((x*1.11,1.42,-1.15),(.06,.5,3.9),TIM,.02)
    m.kotak((0,1.42,-3.08),(2.25,.5,.06),TIM,.02); P=[(cs(a)*1.12,1.62+max(0,sn(a))*1.25) for a in np.linspace(0,math.pi,11)]; bm=bmesh.new(); R=[]
    for i,z in enumerate(np.linspace(-3.05,.72,11)): R.append([bm.verts.new((x*(1-(.02 if i%2 else 0)),y-(.045 if i%2 else 0)*(y>1.8),z)) for x,y in P])
    for a,b in zip(R,R[1:]):
        for i in range(10): bm.faces.new((a[i],b[i],b[i+1],a[i+1]))
    bm.faces.new(R[-1]); bmesh.ops.solidify(bm,geom=bm.faces[:],thickness=.03); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); m.tempel(bm,KAIN); m.kotak((0,1.75,-2.6),(1.6,.9,.6),KAYU,.03); return m
@model
def truktangki():
    m=Model('truktangki'); truk(m); m.sil((0,1.98,-1.2),.98,3.9,TIM,'z',28,.16)
    for z in(-2.9,-1.2,.5): m.sil((0,1.98,z),1.0,.09,TIMG,'z',28,.02)
    m.kotak((0,3.0,-1.2),(.5,.08,3.0),TIMG,.02); m.sil((0,3.05,-.6),.26,.14,TIMG,'y',16,.03); m.kotak((0,1.98,-1.2),(1.99,.32,2.4),KUNING,.02); lambang(m,(1.01,1.98,.1),90,s=.5); lambang(m,(-1.01,1.98,.1),-90,s=.5); return m
@model
def jip():
    m=Model('jip'); 
    for x in(-1,1):
        for z in(-1.25,1.25): m.roda((x*.82,.42,z),.42,.28)
        m.kotak((x*.80,.92,1.25),(.36,.08,1.05),TIM,.04); m.kotak((x*.80,.92,-1.25),(.36,.08,1.05),TIM,.04); m.sil((x*.45,.92,2.0),.11,.06,LAMPU,'z',12,.02)
    m.kotak((0,.62,0),(1.25,.34,3.8),TIM,.06); m.kotak((0,.95,1.4),(1.2,.36,1.2),TIM,.07); m.kotak((0,.92,2.0),(.6,.3,.05),HITAM,.01); m.kotak((0,1.35,.72),(1.25,.62,.05),KACA,.02,rx=-14); m.pipa([(-.65,1.02,.80),(-.65,1.68,.62),(.65,1.68,.62),(.65,1.02,.80)],.035,TIMG,8); m.kotak((0,.92,-1.55),(1.3,.4,.8),TIM,.05)
    for x in(-.33,.33): m.kotak((x,.92,-.1),(.45,.16,.45),KAIN,.05); m.kotak((x,1.18,-.36),(.45,.5,.12),KAIN,.05,rx=8)
    m.pipa([(-.65,.95,-.62),(-.65,1.85,-.72),(.65,1.85,-.72),(.65,.95,-.62)],.035,TIMG,8); m.roda((0.0001,.98,-2.05),.36,.2) if 0 else m.sil((0,.98,-2.05),.37,.22,KARET,'z',16,.06); return m
@model
def meriam(): # meriam tarik
    m=Model('meriam'); 
    for x in(-1,1): m.roda((x*.98,.55,0),.55,.30); m.pipa([(x*.25,.52,-.2),(x*1.35,.18,-3.4)],[.12,.09],TIM,8); m.kotak((x*1.38,.22,-3.5),(.30,.42,.16),TIMG,.03)
    m.sil((0,.55,0),.10,1.9,TIMG,'x',12,.02); m.kotak((0,.85,.0),(.7,.6,.7),TIM,.08); m.kotak((-.72,1.32,.46),(.82,1.05,.05),TIM,.03,rx=-12); m.kotak((.72,1.32,.46),(.82,1.05,.05),TIM,.03,rx=-12)
    m.bagian('laras',(0,1.15,0)); 
    m.sil((0,1.15,2.1),.105,4.4,TIM,'z',16,.01); m.sil((0,1.15,.4),.17,1.6,TIM,'z',16,.04); m.sil((0,1.38,.55),.075,1.8,TIMG,'z',12,.02); m.sil((0,.95,.55),.075,1.5,TIMG,'z',12,.02); m.kotak((0,1.15,-.55),(.36,.42,.5),TIMG,.05); m.kotak((0,1.15,4.35),(.34,.17,.32),TIMG,.04); m.sil((0,1.15,4.53),.07,.02,HITAM,'z',12,0); return m
@model
def roket(): # truk peluncur roket
    m=Model('roket'); truk(m); m.kotak((0,1.10,-1.2),(2.0,.16,3.7),TIMG,.03); m.sil((0,1.28,-1.7),.62,.24,TIM,'y',20,.04)
    m.bagian('menara',(0,1.4,-1.9)); 
    with m.di((0,1.62,-2.2),rx=-24):
        m.kotak((0,.42,.9),(1.9,.86,2.9),TIM,.04)
        for i in range(8):
            for j in range(4): m.sil((-.80+i*.228,.11+j*.205,2.36),.085,.10,TIMG,'z',12,.01); m.sil((-.80+i*.228,.11+j*.205,2.40),.065,.05,MERAH if (i+j)%5 else KUNING,'z',10,.02,r2=.02)
    m.bagian('badan'); return m
@model
def radar():
    m=Model('radar'); truk(m); m.kotak((0,1.85,-1.35),(2.2,1.4,3.4),TIM,.08); m.kotak((1.12,1.9,-1.4),(.03,.7,.6),TIMG,.02); lambang(m,(1.12,1.9,-.4),90,s=.5); lambang(m,(-1.12,1.9,-.4),-90,s=.5)
    for z in(-2.4,-.4): m.sil((.6,2.6,z),.16,.12,TIMG,'y',12,.02)
    m.bagian('menara',(0,2.6,-1.6)); m.sil((0,3.0,-1.6),.14,.9,TIMG,'y',14,.02); m.kotak((0,3.45,-1.6),(.5,.3,.3),TIMG,.05); bm=bmesh.new(); n=13; R=[]
    for i in range(n):
        x=-2.2+4.4*i/(n-1); R.append([bm.verts.new((x,3.55+y,-1.05-(x*x)*.10-((y-.55)**2)*.35)) for y in np.linspace(0,1.25,6)])
    for a,b in zip(R,R[1:]):
        for i in range(5): bm.faces.new((a[i],b[i],b[i+1],a[i+1]))
    bmesh.ops.solidify(bm,geom=bm.faces[:],thickness=.05); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); m.tempel(bm,TIMT)
    for y in(3.7,4.6): m.pipa([(-2.0,y,-1.52),(0,y,-1.28),(2.0,y,-1.52)],.03,TIMG,6)
    m.pipa([(0,3.4,-1.5),(0,3.7,-.2),(0,4.15,-.05)],.03,TIMG,6); m.kotak((0,4.2,-.05),(.6,.12,.12),MERAH,.02); m.bagian('badan'); return m
@model
def rudal(): # peluncur rudal antipesawat
    m=Model('rudal'); m.prisma([(-3.0,.8),(-2.8,.45),(2.2,.45),(3.0,.95),(2.6,1.5),(-3.0,1.5)],2.0,TIM,.06)
    for x in(-1,1): m.rantai(x*1.25,.45,0,.03,.95,-3.05,2.9,42); rodaT(m,x*1.25,.38,[-2.1,-1.2,-.3,.6,1.5],.34,.30); m.kotak((x*1.25,1.12,-.1),(.6,.10,6.0),TIM,.03)
    m.kotak((0,1.75,1.7),(1.6,.55,1.3),TIM,.10,ujung=(.85,.8)); m.kotak((0,1.86,2.26),(1.1,.22,.05),KACA,.01,rx=-20); lambang(m,(0,1.52,2.9),rx=-60,s=.5)
    m.bagian('menara',(0,1.55,-1.0)); m.sil((0,1.68,-1.0),.7,.26,TIMG,'y',22,.04)
    with m.di((0,2.05,-1.1),rx=-32):
        m.kotak((0,0,0),(1.9,.16,1.8),TIM,.04)
        for x in(-.72,-.24,.24,.72):
            m.sil((x,.26,.3),.155,3.5,PUTIH,'z',18,.02); m.putar([(.155,2.05),(.14,2.25),(.08,2.6),(0,2.75)],MERAH,18,(x,.26,0),'z'); m.sil((x,.26,1.7),.158,.12,HITAM,'z',18,.01)
            for a in(45,135,225,315):
                with m.di((x,.26,-1.15),rz=a): m.kotak((0,.21,0),(.02,.16,.42),TIMG,.005,ujung=(1,.5),geser=(0,-.08))
    m.bagian('badan'); return m
@model
def pengacau(): # mobil pengacau sinyal
    m=Model('pengacau'); truk(m,6.2); m.kotak((0,1.95,-1.3),(2.2,1.6,3.3),TIM,.08); m.kotak((1.12,1.75,-1.5),(.03,1.1,.7),TIMG,.02)
    for x,z in((-.8,-2.6),(.8,-2.6),(-.8,-.1),(.8,-.1)): m.pipa([(x,2.7,z),(x,4.4,z)],.045,HITAM,8); m.sil((x,3.4,z),.09,.35,PUTIH,'y',12,.02); m.sil((x,4.4,z),.07,.12,MERAH,'y',10,.02)
    m.sil((0,3.2,-1.35),.09,1.1,TIMG,'y',12,.02)
    m.bagian('menara',(0,3.7,-1.35))
    for a in(0,120,240):
        with m.di((0,3.9,-1.35),ry=a): m.kotak((0,0,.42),(.72,1.15,.12),PUTIH,.03); m.kotak((0,0,.49),(.60,1.0,.02),KUNING,.01); [m.kotak((0,y,.505),(.44,.05,.02),HITAM,.004) for y in(-.35,-.15,.05,.25)]
    m.bagian('badan'); m.sil((.9,2.82,-1.35),.07,.14,LAMPUM,'y',12,.02); return m
@model
def penangkis(): # senapan mesin antiudara dua laras
    m=Model('penangkis'); 
    for a in(45,135,225,315):
        with m.di((0,0,0),ry=a): m.pipa([(0,.42,.25),(0,.08,1.45)],.075,TIM,8); m.sil((0,.05,1.5),.22,.08,TIMG,'y',14,.02)
    m.sil((0,.42,0),.36,.5,TIM,'y',18,.05); m.bagian('menara',(0,.7,0)); m.sil((0,.75,0),.46,.16,TIMG,'y',20,.03); m.kotak((0,1.0,-.1),(.8,.4,.7),TIM,.06); m.kotak((0,.95,-.75),(.45,.1,.45),KAIN,.04); m.kotak((0,1.2,-.98),(.45,.45,.08),KAIN,.03)
    for x in(-1,1): m.kotak((x*.62,1.55,.30),(.62,.95,.05),TIM,.03,rx=-10,ry=-x*10); m.kotak((x*.55,1.05,-.15),(.26,.42,.5),TIMG,.05)
    m.bagian('laras',(0,1.35,.1)); 
    for x in(-.2,.2): m.kotak((x,1.35,.05),(.16,.2,.9),TIMG,.03); m.sil((x,1.35,1.35),.038,1.9,TIM,'z',10,.005); m.sil((x,1.35,2.28),.065,.24,TIMG,'z',12,.01,r2=.045); m.sil((x,1.35,.75),.065,.6,TIMG,'z',10,.01)
    m.bagian('badan'); return m
@model
def sorot(): # lampu sorot
    m=Model('sorot'); m.kotak((0,.5,0),(1.5,.5,2.2),TIM,.06)
    for x in(-1,1):
        for z in(-.6,.6): m.roda((x*.8,.34,z),.34,.2)
    m.bagian('menara',(0,.8,0)); m.sil((0,.9,0),.4,.2,TIMG,'y',18,.03); m.kotak((-.62,1.5,0),(.08,1.2,.3),TIMG,.02); m.kotak((.62,1.5,0),(.08,1.2,.3),TIMG,.02); m.bagian('laras',(0,1.75,0)); m.sil((0,1.75,0),.55,.6,TIM,'z',26,.06); m.sil((0,1.75,.30),.49,.04,LAMPU,'z',26,.01); m.bagian('badan'); return m
