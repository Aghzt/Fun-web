# model3.py : model Drone Nekat 2. Empat drone baru, musuh baru, kereta, dua bos, dan benda gurun.
from model1 import *
from model1 import K as K1
K={}; OPSI={}
def model(**o):
    def f(g): n=g.__name__.strip('_'); K[n]=g; OPSI[n]=o; return g
    return f
HB=dict(lod=(.6,.13)); UNGU=bahan('#6a4a8a',1,.6); ABU=bahan('#5d6470',1,.5); GADING=bahan('#e9dcc0',9,.08); PASIRT=bahan('#d8b57e',9,.08); PASIRG=bahan('#b98a55',9,.08); PALEM=bahan('#6f9f3f',7,.05); PALEMG=bahan('#4f7f34',7,.05); KAKTUS=bahan('#4f8a4a',7,.08); KAKTUSG=bahan('#3f6f3f',7,.06); BATANGA=bahan('#8a6844',5,.08); BATUM=bahan('#b5744a',9,.06); KARATA=bahan('#8c4b2c',3,.2); PEMB=bahan('#2b2d33',1,.5); TOSKA=bahan('#2f8f86',1,.55)
def petasan_(m,c,r=.055,p=.24,w=MERAH):
    x,y,z=c; m.sil((x,y,z),r,p,w,'z',16,r*.25); m.putar([(r,p*.5),(r*.9,p*.55),(r*.55,p*.72),(0,p*.8)],KUNING,16,(x,y,z),'z'); m.sil((x,y,z-p*.12),r*1.04,p*.13,PUTIH,'z',16,.004); m.kotak((x,y,z-p*.56),(r*2.4,.008,p*.2),HITAM,.002); m.kotak((x,y,z-p*.56),(.008,r*2.4,p*.2),HITAM,.002)
@model(lod=(1.,.35),jauh=1.)
def kelelawar(): # pembom enam baling dengan sayap kelelawar mainan di punggung
    m=Model('kelelawar'); m.putar([(0,.16),(.10,.15),(.19,.09),(.22,.0),(.19,-.07),(.10,-.11),(0,-.115)],PEMB,22); m.sil((0,.02,0),.223,.03,UNGU,'y',22,.006)
    for i in range(6):
        a=math.radians(30+60*i); c=(.52*sn(a),.05,.52*cs(a)); m.pipa([(.14*sn(a),.02,.14*cs(a)),c],[.020,.016],KARBON,8); m.sil((c[0],.075,c[2]),.036,.06,UNGU,'y',14,.008); baling(m,f'baling{i}',(c[0],.118,c[2]),.215,HITAM,2,.012)
    for x in(-1,1):
        m.denah([(x*.03,.02),(x*.13,.10),(x*.16,.02),(x*.12,-.02),(x*.10,-.10),(x*.05,-.05)],.02,UNGU,.004,y=.158); m.pipa([(x*.12,-.05,.13),(x*.17,-.26,.16),(x*.17,-.27,-.16),(x*.12,-.05,-.13)],.011,HITAM,6); m.bola((x*.06,.10,.185),.026,KUNING,2); m.bola((x*.06,.103,.206),.012,HITAM,1); m.prisma([(-.02,.14),(.03,.14),(.0,.215)],.035,PEMB,.006,x=x*.09)
    for x,z in((-.075,.0),(.075,.0),(-.075,-.0),(.075,-.0)): pass
    for x in(-.07,.07):
        for y in(-.15,): petasan_(m,(x,y,.02),.052,.22)
    m.sil((0,-.12,.17),.034,.05,BAJAG,'z',14,.006); m.sil((0,-.12,.20),.024,.012,KACA,'z',14,.002); return m
@model(lod=(1.,.35),jauh=1.)
def hantu(): # pengintai laser: kain hantu putih di atas rangka
    m=Model('hantu'); m.putar([(0,.13),(.06,.125),(.105,.08),(.118,.0),(.125,-.06),(.13,-.085),(.10,-.075),(0,-.07)],PUTIH,20)
    for i in range(6): a=i/6*TAU; m.bola((.118*sn(a),-.085,.118*cs(a)),.026,PUTIH,1)
    for x in(-1,1): m.bola((x*.042,.045,.100),.020,HITAM,2,(.8,1.25,.6)); m.pipa([(x*.09,.0,.07),(x*.21,.02,.20)],.011,KARBON,6); m.pipa([(x*.09,.0,-.07),(x*.21,.02,-.20)],.011,KARBON,6)
    m.sil((0,.0,.118),.018,.014,HITAM,'z',12,.003,r2=.014)
    for i,(x,z) in enumerate(((1,1),(-1,1),(1,-1),(-1,-1))): m.sil((x*.21,.03,z*.20),.021,.04,TOSKA,'y',14,.005); baling(m,f'baling{i}',(x*.21,.058,z*.20),.118,TOSKA if z>0 else PUTIH,2,.009)
    m.bola((0,-.105,.045),.046,BAJAG,3); m.sil((0,-.108,.086),.022,.020,KACA,'z',14,.003); m.sil((.024,-.098,.084),.009,.022,LAMPUM,'z',10,.002); return m
@model(lod=(1.,.3),jauh=1.)
def lebah(): # drone kawanan bergaris kuning hitam
    m=Model('lebah'); m.putar([(0,.115),(.028,.10),(.043,.055),(.046,.0),(.040,-.06),(.022,-.10),(0,-.112)],KUNING,18,sb='z')
    for z in(.035,-.01,-.055): m.sil((0,0,z),.0475 if z>-.05 else .044,.020,HITAM,'z',18,.003)
    m.putar([(.010,0),(0,-.04)],HITAM,8,(0,0,-.110),'z')
    for x in(-1,1): m.bola((x*.020,.016,.088),.014,HITAM,2); m.pipa([(x*.012,.035,.075),(x*.024,.075,.10)],.0024,HITAM,5); m.bola((x*.024,.077,.10),.006,HITAM,1)
    for i,(x,z) in enumerate(((1,1),(-1,1),(1,-1),(-1,-1))): m.pipa([(x*.03,.01,z*.03),(x*.105,.018,z*.095)],.007,HITAM,6); m.sil((x*.105,.025,z*.095),.012,.022,BAJA,'y',12,.003); baling(m,f'baling{i}',(x*.105,.041,z*.095),.056,PUTIH,3,.007)
    m.sil((0,-.045,.0),.020,.10,MERAH,'z',12,.005); return m
@model(lod=(1.,.35),jauh=1.5)
def semut(): # robot darat nekat: badan rendah berantai, kepala semut
    m=Model('semut')
    for x in(-1,1):
        m.rantai(x*.36,.17,-.30,.07,.02,-.72,.70,30) if 0 else None; m.rantai(x*.37,.17,0,-.28,.06,-.66,.66,30)
        for z in(-.44,-.15,.15,.44): m.sil((x*.37,-.13,z),.105,.13,BAJAG,'x',14,.015); m.sil((x*.44,-.13,z),.04,.02,JINGGA,'x',10,.004)
        m.kotak((x*.37,.085,0),(.20,.03,1.10),MERAH,.012)
    m.kotak((0,.02,-.02),(.52,.18,1.05),MERAH,.05,ujung=(.86,.9)); m.kotak((0,.17,-.16),(.40,.16,.62),HITAM,.05,ujung=(.8,.85)); m.sil((0,.20,-.18),.12,.50,KUNING,'z',18,.03); m.sil((0,.20,-.10),.125,.06,PUTIH,'z',18,.006); m.sil((0,.20,-.26),.125,.06,PUTIH,'z',18,.006)
    m.bola((0,.20,.46),.135,MERAH,3,(1,.9,1.05)); 
    for x in(-1,1): m.bola((x*.062,.245,.545),.036,PUTIH,2); m.bola((x*.064,.248,.572),.018,HITAM,1); m.pipa([(x*.05,.31,.47),(x*.10,.48,.52),(x*.17,.52,.60)],.009,HITAM,6); m.bola((x*.17,.52,.60),.022,KUNING,2); m.pipa([(x*.05,.12,.56),(x*.085,.09,.64),(x*.03,.08,.70)],[.018,.014,.006],HITAM,6)
    m.pipa([(-.16,.24,-.42),(-.16,.62,-.46)],.007,HITAM,5); m.bola((-.16,.63,-.46),.020,JINGGA,1); return m
@model(lod=(1.,.35),jauh=1.)
def pemburu(): # drone pemburu Krem: hidung runcing, bulu mata galak
    m=Model('pemburu'); m.putar([(0,.42),(.05,.36),(.095,.20),(.11,.0),(.10,-.20),(.06,-.32),(0,-.33)],TIM,20,sb='z'); m.sil((0,0,.10),.112,.05,MERAH,'z',20,.006); m.sil((0,0,-.14),.107,.04,TIMG,'z',20,.006)
    for x in(-1,1): m.bola((x*.055,.055,.27),.030,PUTIH,2); m.bola((x*.058,.055,.292),.015,HITAM,1); m.kotak((x*.055,.092,.275),(.075,.012,.05),HITAM,.003,rz=x*-24)
    for i in range(6): m.kotak((-.045+i*.018,-.045,.335-.012*abs(i-2.5)),(.012,.03,.012),PUTIH,.002,ujung=(.2,.2),rx=180)
    for i,(x,z) in enumerate(((1,1),(-1,1),(1,-1),(-1,-1))): m.pipa([(x*.06,.02,z*.08),(x*.27,.05,z*.24)],.015,TIMG,7); m.sil((x*.27,.065,z*.24),.028,.05,BAJAG,'y',12,.006); baling(m,f'baling{i}',(x*.27,.10,z*.24),.15,HITAM,2,.012)
    m.kotak((0,.12,-.24),(.012,.16,.14),MERAH,.004,ujung=(1,.5),geser=(0,-.03)); return m
@model(lod=(1.,.5),jauh=1.)
def petasan(): m=Model('petasan'); petasan_(m,(0,0,0),.075,.32); return m
@model(lod=(1.,.5),jauh=2.)
def paket(): # peti P3K berpayung
    m=Model('paket'); m.kotak((0,0,0),(.42,.34,.42),PUTIH,.03); m.kotak((0,0,.212),(.26,.075,.01),MERAH,.002); m.kotak((0,0,.212),(.075,.26,.01),MERAH,.002); m.kotak((0,.172,0),(.075,.01,.26),MERAH,.002); m.kotak((0,.172,0),(.26,.01,.075),MERAH,.002)
    m.putar([(0,1.55),(.35,1.48),(.62,1.28),(.74,1.02),(.70,1.0),(.58,1.22),(.33,1.41),(0,1.47)],MERAH,16)
    for i in range(8): a=i/8*TAU; m.pipa([(.72*sn(a),1.02,.72*cs(a)),(.17*sn(a),.17,.17*cs(a))],.006,PUTIH,4)
    return m
@model(lod=(1.,.5),jauh=1.)
def jalat(): # jala yang sedang terbang
    m=Model('jalat'); 
    for i in range(7): q=-1.35+i*.45; m.pipa([(q,-1.35,-.25*abs(q)**2*.35),(q,0,.12),(q,1.35,-.25*abs(q)**2*.35)],.022,KAIN,4); m.pipa([(-1.35,q,-.25*abs(q)**2*.35),(0,q,.12),(1.35,q,-.25*abs(q)**2*.35)],.022,KAIN,4)
    for x in(-1,1):
        for y in(-1,1): m.bola((x*1.38,y*1.38,.15),.11,BAJAG,2)
    return m
# ================================================================ musuh
@model(**HB)
def penjaring(): # truk dengan tabung peluncur jaring dan gulungan jaring
    m=Model('penjaring'); truk(m); m.kotak((0,1.12,-1.15),(2.2,.14,3.9),TIMG,.03); 
    for x in(-.62,.62): m.sil((x,1.62,-2.35),.42,.9,KAIN,'x',18,.08)
    m.bagian('menara',(0,1.3,-.9)); m.sil((0,1.42,-.9),.62,.28,TIM,'y',20,.04)
    for x in(-1,1): m.kotak((x*.46,1.95,-.9),(.12,.95,.5),TIM,.04)
    with m.di((0,2.25,-.9),rx=-24):
        for x in(-.24,.24):
            for y in(-.24,.24): m.sil((x,y,.35),.21,1.5,TIM,'z',16,.03); m.sil((x,y,1.10),.225,.10,KUNING,'z',16,.02); m.sil((x,y,1.13),.17,.08,KAIN,'z',12,.03)
    m.bagian('badan'); lambang(m,(1.13,1.3,.2),90,s=.4); lambang(m,(-1.13,1.3,.2),-90,s=.4); return m
def bogi(m,zs,r=.42,x=.76):
    for z in zs:
        m.sil((0,r+.02,z),.07,1.7,BAJAG,'x',10,.01)
        for s in(-1,1): m.sil((s*x,r+.02,z),r,.12,BAJAG,'x',18,.02); m.sil((s*(x+.06),r+.02,z),r*.35,.06,TIMG,'x',10,.01)
@model(**HB)
def lokomotif():
    m=Model('lokomotif'); m.kotak((0,.92,0),(2.3,.28,8.8),TIMG,.05); bogi(m,(-3.3,-2.1,-.8,.4,1.6),.52); bogi(m,(2.9,3.8),.36); m.sil((0,2.10,1.2),.92,5.2,TIM,'z',26,.08); m.sil((0,2.10,3.85),.80,.24,TIMG,'z',24,.05); m.sil((0,2.10,3.99),.20,.10,LAMPU,'z',16,.02)
    for z in(-.9,.6,2.1): m.sil((0,2.10,z),.945,.10,KUNING,'z',26,.02)
    m.sil((0,3.35,3.0),.26,.85,HITAM,'y',18,.03); m.putar([(.26,0),(.42,.30),(.42,.38),(.30,.38)],HITAM,18,(0,3.7,3.0)); m.sil((0,3.12,1.4),.30,.42,TIM,'y',18,.08); m.sil((0,3.08,.2),.20,.36,BAJA,'y',14,.05)
    m.kotak((0,2.35,-2.6),(2.5,2.4,2.4),TIM,.10); m.kotak((0,3.66,-2.6),(2.8,.18,2.9),TIMG,.06); 
    for x in(-1,1): m.kotak((x*1.26,2.75,-2.5),(.04,.75,1.3),KACA,.01); m.kotak((x*.62,2.85,-1.38),(.70,.60,.04),KACA,.01); m.sil((x*.90,.92,-.2),.05,3.2,BAJA,'z',8,.01); lambang(m,(x*1.27,1.7,-2.6),90*x,s=.5)
    m.kotak((0,1.75,-4.05),(2.2,1.5,.9),HITAM,.15); m.prisma([(4.35,.95),(5.15,.22),(4.35,.22)],2.3,MERAH,.04)
    for i in range(5): m.kotak((-.8+i*.4,.62,4.74),(.10,.62,.10),KUNING,.02,rx=-46)
    return m
def gerbongD(m): m.kotak((0,.92,0),(2.3,.24,8.6),TIMG,.05); bogi(m,(-3.2,-2.2,2.2,3.2),.40); [m.sil((0,.92,z),.10,.5,BAJAG,'z',10,.02) for z in(-4.5,4.5)]
@model(**HB)
def gerbong(): # gerbong amunisi terbuka
    m=Model('gerbong'); gerbongD(m); 
    for x in(-1,1): m.kotak((x*1.13,1.55,0),(.10,1.0,8.2),TIM,.03); [m.kotak((x*1.20,1.55,z),(.08,1.05,.16),TIMG,.02) for z in(-3.6,-1.8,0,1.8,3.6)]
    for z in(-1,1): m.kotak((0,1.55,z*4.12),(2.3,1.0,.10),TIM,.03)
    for i in range(6):
        for x in(-.55,.55): z=-3.3+i*1.32; m.kotak((x,1.75+(.32 if i%2 else 0),z),(.95,.9,1.1),KAYU,.04); m.kotak((x,2.02+(.32 if i%2 else 0),z),(.97,.10,1.12),KAYUG,.01); m.kotak((x,1.9+(.32 if i%2 else 0),z+.56),(.4,.2,.02),MERAH,.004)
    return m
@model(**HB)
def gerbongtangki():
    m=Model('gerbongtangki'); gerbongD(m); m.sil((0,2.12,0),1.06,7.8,TIM,'z',28,.22); [m.sil((0,2.12,z),1.08,.12,TIMG,'z',28,.02) for z in(-3.2,-1.1,1.1,3.2)]; m.sil((0,3.22,0),.34,.24,TIMG,'y',18,.05); m.kotak((0,2.12,0),(2.14,.34,4.0),KUNING,.03); m.kotak((0,3.18,0),(.6,.06,5.6),BAJAG,.01); return m
@model(lod=(.8,.2),jauh=4.)
def pompa(): # pompa angguk ladang minyak
    m=Model('pompa'); m.kotak((0,.2,0),(1.9,.4,6.2),BETON,.06)
    for x in(-1,1): m.pipa([(x*.8,.3,.9),(0,4.0,.0),(x*.8,.3,-.9)],.11,TIM,8)
    m.kotak((0,.95,-2.1),(1.2,1.1,1.5),TIMG,.10); m.sil((0,1.15,-2.1),.75,.24,HITAM,'x',22,.04) if 0 else None; m.sil((0,.5,2.45),.22,.9,BAJAG,'y',14,.03); m.sil((0,1.0,2.45),.12,.5,MERAH,'y',12,.02)
    m.bagian('angguk',(0,4.05,0)); m.kotak((0,4.15,0),(.34,.42,5.0),TIM,.05); m.prisma([(2.2,4.9),(2.75,4.3),(2.75,3.6),(2.2,3.1),(2.35,4.0)],.42,KUNING,.05); m.kotak((0,3.9,-2.4),(.9,1.1,.8),MERAH,.10); m.pipa([(0,3.7,2.62),(0,1.3,2.46)],.035,BAJA,6); m.bagian('badan'); return m
@model(lod=(.8,.2),jauh=4.)
def menara(): # menara pengawas kayu
    m=Model('menara'); 
    for x in(-1,1):
        for z in(-1,1): m.pipa([(x*1.45,-.2,z*1.45),(x*1.05,6.1,z*1.05)],.12,KAYUG,8)
        for y0,y1 in((.8,3.0),(3.0,5.4)): m.pipa([(x*(1.4-y0*.06),y0,-1.35),(x*(1.4-y1*.06),y1,1.2)],.05,KAYU,6); m.pipa([(-1.35,y0,x*(1.4-y0*.06)),(1.2,y1,x*(1.4-y1*.06))],.05,KAYU,6)
    m.kotak((0,6.15,0),(3.0,.18,3.0),KAYU,.04)
    for x in(-1,1): m.kotak((x*1.4,6.75,0),(.10,1.05,2.9),TIM,.03); m.kotak((0,6.75,x*1.4),(2.9,1.05,.10),TIM,.03); [m.pipa([(x*1.35,6.2,z*1.35),(x*1.35,8.2,z*1.35)],.07,KAYUG,6) for z in(-1,1)]
    m.putar([(2.4,8.1),(1.2,8.75),(0,9.15)],TIMG,4); m.sil((.7,7.45,1.35),.24,.34,HITAM,'z',16,.03); m.sil((.7,7.45,1.54),.20,.05,LAMPU,'z',16,.01); return m
@model(lod=(.8,.2),jauh=4.)
def pemancar(): # sarang drone pemburu: tenda kendali dan antena
    m=Model('pemancar'); m.kotak((0,1.0,0),(3.0,1.9,3.0),TIM,.14); m.kotak((0,2.05,0),(3.2,.18,3.2),TIMG,.05); m.kotak((0,.95,1.52),(1.0,1.6,.05),HITAM,.02); lambang(m,(1.52,1.2,0),90,s=.7); lambang(m,(-1.52,1.2,0),-90,s=.7); m.pipa([(0,2.1,0),(0,8.6,0)],[.13,.05],BAJAG,8)
    for y in(4,5.6,7.2): m.pipa([(-.7,y,0),(.7,y,0)],.03,BAJA,6); m.pipa([(0,y,-.7),(0,y,.7)],.03,BAJA,6)
    m.bola((0,8.7,0),.14,LAMPUM,2); m.bagian('menara',(1.0,2.2,-1.0)); m.sil((1.0,2.35,-1.0),.14,.4,TIMG,'y',12,.02); m.putar([(0,0),(.55,.10),(.85,.36),(.80,.38),(.5,.16),(0,.06)],TIMT,20,(1.0,2.75,-.95),'z'); m.bagian('badan'); return m
# ================================================================ bos
@model(lod=(1.,.2),jauh=6.)
def balonudara():
    m=Model('balonudara'); m.putar([(0,23.),(1.6,22.5),(3.4,20.2),(4.7,16.),(5.4,9.),(5.5,1.),(5.2,-7.),(4.2,-14.),(2.4,-20.),(.8,-22.6),(0,-23.)],TIM,30,sb='z')
    for z in(17,9,1,-7,-15): r={17:4.45,9:5.42,1:5.52,-7:5.22,-15:4.0}[z]; m.sil((0,0,z),r,.30,KUNING if z in(9,-7) else TIMG,'z',30,.05)
    for a in(0,90,180,270):
        with m.di((0,0,-17.5),rz=a): m.denah([(0,3.2),(6.4,.2),(6.8,-3.6),(5.8,-4.2),(0,-3.4)],.30,MERAH if a in(0,180) else TIM,.08,y=-.15)
    for x in(-1,1): 
        with m.di((x*5.52,.4,1),ry=x*90): m.sil((0,0,0),2.3,.16,KUNING,'z',28,.03); m.sil((0,0,.05),1.9,.16,PUTIH,'z',28,.03); m.bola((-.62,.35,.12),.32,HITAM,2,(1,1.3,.4)); m.bola((.62,.35,.12),.32,HITAM,2,(1,1.3,.4)); m.pipa([(-.9,-.55,.16),(-.35,-.30,.18),(0,-.45,.18),(.35,-.30,.18),(.9,-.55,.16)],.16,HITAM,8)
        for z in(6,-7): m.pipa([(x*4.4,-2.4,z),(x*7.0,-2.5,z)],.20,TIMG,8)
    m.pipa([(0,-5.0,6.5),(0,-6.1,6.0)],.12,BAJAG,6); m.pipa([(0,-5.2,-2.5),(0,-6.1,-1.8)],.12,BAJAG,6); return m
@model(lod=(1.,.3),jauh=2.)
def mesinbalon():
    m=Model('mesinbalon'); m.putar([(0,1.5),(.55,1.35),(.82,.8),(.88,-.2),(.70,-1.2),(.35,-1.5),(0,-1.52)],TIMG,20,sb='z'); m.sil((0,0,.9),.84,.16,MERAH,'z',20,.03); [m.pipa([(.7*sn(a),.7*cs(a),-.6),(.95*sn(a),.95*cs(a),-1.2)],.07,BAJA,6) for a in np.linspace(0,TAU,9)[:-1]]; baling(m,'baling0',(0,0,1.72),1.7,KAYU,3,.09,'z'); return m
@model(lod=(1.,.3),jauh=3.)
def kabin():
    m=Model('kabin'); m.kotak((0,0,0),(3.1,2.1,7.4),TIM,.45,seg=3); m.kotak((0,1.0,0),(2.2,.5,6.0),TIMG,.10); 
    for x in(-1,1): [m.kotak((x*1.56,.25,z),(.05,.75,.95),KACA,.02) for z in(-2.3,-.9,.5,1.9)]; m.sil((x*.9,-1.1,1.8),.10,.5,BAJAG,'y',10,.02)
    m.kotak((0,.25,3.70),(2.2,.8,.06),KACA,.03); m.kotak((0,-.55,3.72),(1.6,.35,.05),KUNING,.02); m.kotak((0,-1.05,-.2),(1.4,.16,4.6),TIMG,.04); lambang(m,(0,-.4,-3.72),180,s=.9); return m
@model(lod=(1.,.2),jauh=5.)
def kura(): # kapal darat berbentuk kura-kura
    m=Model('kura')
    for x in(-1,1):
        for z0,z1 in((-9.0,-.4),(.4,9.0)): m.rantai(x*4.6,1.5,0,.05,2.5,z0,z1,40); [m.sil((x*4.6,.95,z),.80,1.3,TIMG,'x',18,.08) for z in np.linspace(z0+1.4,z1-1.4,4)]
        m.kotak((x*4.6,2.75,0),(2.0,.20,18.6),TIM,.06); m.kotak((x*5.55,2.1,0),(.12,1.0,17.0),TIM,.05); [m.sil((x*5.63,2.1,z),.30,.06,KUNING,'x',16,.01) for z in(-6,-2,2,6)]
    m.kotak((0,2.0,0),(7.4,1.8,18.2),TIMG,.25); m.kotak((0,3.0,-.2),(8.6,.5,17.4),TIM,.20)
    m.putar([(5.0,0),(4.7,.7),(3.9,1.25),(2.4,1.65),(0,1.8)],TIM,30,(0,3.2,0)) if 0 else None
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=28,v_segments=14,radius=1); [setattr(v,'co',Vector((v.co.x*4.5,max(0,v.co.y)*1.75+3.1,v.co.z*8.7))) for v in bm.verts]; bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.02); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); m.tempel(bm,TIM)
    for x,z,r in((0,3,1.5),(0,-1,1.5),(-2.3,1.1,1.2),(2.3,1.1,1.2),(-2.3,-3.0,1.2),(2.3,-3.0,1.2)): y=3.1+1.75*math.sqrt(max(0,1-(x/4.5)**2-(z/8.7)**2)); m.sil((x,y-.05,z),r,.26,TIMG,'y',6,.08,miring=(z/8.7*22,-x/4.5*24))
    m.kotak((0,2.7,9.9),(2.6,1.7,2.4),TIM,.55,seg=3); m.sil((0,1.9,9.0),.9,2.0,TIMG,'z',18,.15) # kepala
    for x in(-1,1): m.bola((x*.72,3.25,10.95),.34,PUTIH,2); m.bola((x*.74,3.27,11.22),.17,HITAM,2); m.kotak((x*.70,3.66,10.95),(.9,.14,.6),HITAM,.03,rz=-18*x)
    m.kotak((0,2.15,11.05),(1.9,.16,.25),HITAM,.04); m.kotak((0,2.3,-9.3),(3.6,2.6,.5),TIMG,.10); m.pipa([(0,2.6,-9.2),(0,2.5,-10.2),(0,2.9,-10.8)],[.4,.28,.08],TIM,10); return m
@model(lod=(1.,.25),jauh=2.5)
def kuramenara():
    m=Model('kuramenara'); m.sil((0,.10,0),1.45,.30,TIMG,'y',24,.05); m.bagian('menara',(0,.2,0)); m.putar([(0,1.55),(.7,1.45),(1.25,1.0),(1.40,.4),(1.30,.18),(0,.18)],TIM,24); m.sil((.4,1.58,-.2),.32,.14,TIMG,'y',16,.03); m.bagian('laras',(0,.95,1.1)); m.sil((0,.95,1.2),.30,.5,TIMG,'z',16,.06); m.sil((-.16,.95,2.4),.10,2.4,TIM,'z',12,.02); m.sil((.16,.95,2.4),.10,2.4,TIM,'z',12,.02); m.sil((-.16,.95,3.5),.14,.3,HITAM,'z',12,.02); m.sil((.16,.95,3.5),.14,.3,HITAM,'z',12,.02); m.bagian('badan'); return m
@model(lod=(1.,.3),jauh=2.)
def cerobong(): m=Model('cerobong'); m.putar([(.95,0),(.90,.3),(.62,.55),(.55,1.6),(.72,1.95),(.72,2.25),(.48,2.25),(.46,1.5)],BAJAG,20); m.sil((0,1.0,0),.60,.22,KUNING,'y',20,.02); m.sil((0,1.45,0),.585,.18,MERAH,'y',20,.02); m.sil((0,1.95,0),.45,.04,LAMPUM,'y',16,.01); return m
@model(lod=(1.,.3),jauh=2.)
def intikura(): m=Model('intikura'); m.kotak((0,.8,0),(3.2,2.0,.5),TIMG,.10); m.sil((0,.8,-.26),.80,.16,BAJA,'z',22,.03); m.sil((0,.8,-.33),.62,.10,LAMPUM,'z',22,.02); [m.kotak((x,.8,-.26),(.22,1.7,.14),KUNING,.03) for x in(-1.3,1.3)]; [m.pipa([(x,1.6,-.2),(x*1.3,1.75,-.55),(x*1.3,.2,-.55),(x,.05,-.2)],.09,BAJAG,8) for x in(-.9,.9)]; return m
# ================================================================ gurun
@model(lod=(1.,.25),jauh=4.)
def rumahgurun():
    m=Model('rumahgurun'); m.kotak((0,1.7,0),(8,3.4,7),GADING,.14); m.kotak((0,3.5,0),(8.3,.30,7.3),PASIRT,.08); [m.kotak((x,3.85,z),(.7,.5,.5),GADING,.06) for x in(-3.6,-1.2,1.2,3.6) for z in(-3.2,3.2)]; m.kotak((1.9,4.6,-1.4),(3.4,2.0,3.2),GADING,.12); m.kotak((1.9,5.7,-1.4),(3.7,.22,3.5),PASIRT,.06)
    m.kotak((-1.0,1.05,3.52),(1.2,2.1,.08),TOSKA,.03); m.putar([(0,.62),(.44,.44),(.62,0),(0,0)],TOSKA,16,(-1.0,2.1,3.5)) if 0 else None
    for x in(-3.0,1.2,3.0): m.kotak((x,2.0,3.52),(.9,1.0,.06),KACA,.02); m.kotak((x,1.42,3.58),(1.1,.10,.16),KAYU,.02)
    for z in(-1.6,1.4): m.kotak((4.02,2.0,z),(.06,1.0,.9),KACA,.02); m.kotak((-4.02,2.0,z),(.06,1.0,.9),KACA,.02)
    for i in range(6): m.pipa([(-3.4+i*1.35,3.12,3.3),(-3.4+i*1.35,3.12,3.85)],.08,KAYUG,6)
    m.pipa([(2.4,3.0,3.5),(2.4,2.75,5.3)],.05,KAYU,6); m.pipa([(4.0,3.0,3.5),(4.0,2.75,5.3)],.05,KAYU,6); m.kotak((3.2,2.95,4.4),(2.0,.05,1.9),MERAH,.01,rx=8); [m.pipa([(x,0,5.25),(x,2.8,5.25)],.05,KAYU,6) for x in(2.4,4.0)]; return m
@model(lod=(1.,.25),jauh=4.)
def tandair():
    m=Model('tandair'); [m.pipa([(x*1.5,0,z*1.5),(x*1.1,6.6,z*1.1)],.12,KAYUG,6) for x in(-1,1) for z in(-1,1)]; [m.pipa([(-1.3,y,z),(1.3,y,z)],.06,KAYU,5) for y in(2.2,4.4) for z in(-1.3,1.3)]; m.sil((0,8.0,0),1.75,2.8,KAYU,'y',22,.08); [m.sil((0,y,0),1.78,.10,BAJA,'y',22,.02) for y in(7.0,8.0,9.0)]; m.putar([(1.95,0),(0,1.0)],KARATA,22,(0,9.4,0)); return m
@model(lod=(1.,.25),jauh=3.)
def tenda(): m=Model('tenda'); m.prisma([(-2.2,0),(2.2,0),(0,2.6)],5.0,JINGGA,.03); m.prisma([(-2.24,.02),(2.24,.02),(0,2.65)],1.0,PUTIH,.03); m.kotak((2.52,.7,0),(.04,1.4,1.2),HITAM,.01); m.sil((3.6,.18,1.4),.5,.14,BATU if 0 else BETON,'y',10,.05); m.bola((3.6,.32,1.4),.18,LAMPU,1); return m
@model(lod=(1.,.35),jauh=1.5)
def rel(): # ruas rel 8 m
    m=Model('rel'); m.prisma([(-1.0,0),(1.0,0),(.7,.22),(-.7,.22)],0.01,BETON,0) if 0 else None; m.kotak((0,.02,0),(2.9,.20,8.0),BETON,.05); [m.kotak((0,.16,-3.6+i*.8),(2.3,.14,.26),KAYUG,.02) for i in range(10)]; [m.kotak((x,.29,0),(.10,.16,8.0),BAJA,.015) for x in(-.76,.76)]; return m
T=dict(lod=(1.,.35,.12,.05),jauh=4.,sudut=70)
@model(**T)
def palem():
    m=Model('palem'); P=[(0,-.4,0),(.12,1.6,.05),(.45,3.6,.1),(1.0,5.6,.15),(1.45,7.0,.2)]; m.pipa(P,[.30,.24,.20,.17,.15],BATANGA,8); [m.sil((P[1][0]+(P[3][0]-P[1][0])*t,1.6+4*t,.1),.235-.05*t,.10,KAYUG,'y',8,.01) for t in np.linspace(0,1,6)]
    for i in range(10):
        a=i/10*TAU; L=2.6 if i%2 else 2.2; y=.75 if i%2 else 1.15; q=[(0,0),(.35*L,y*.62),(.72*L,y*.42),(L,-.75)]; bm=bmesh.new(); R=[]
        for j,(r,h) in enumerate(q): w=[.16,.42,.38,.05][j]; c=Vector((1.45+r*sn(a),7.0+h,.2+r*cs(a))); s=Vector((cs(a),0,-sn(a)))*w; R.append([bm.verts.new(c-s-Vector((0,.12*w*3,0))),bm.verts.new(c),bm.verts.new(c+s-Vector((0,.12*w*3,0)))])
        for u,v in zip(R,R[1:]): bm.faces.new((u[0],u[1],v[1],v[0])); bm.faces.new((u[1],u[2],v[2],v[1]))
        bmesh.ops.solidify(bm,geom=bm.faces[:],thickness=.05); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); m.tempel(bm,PALEM if i%2 else PALEMG)
    [m.bola((1.45+.22*sn(a),6.78,.2+.22*cs(a)),.15,KAYUG,1) for a in(0,2.1,4.2)]; return m
@model(**T)
def kaktus():
    m=Model('kaktus'); m.pipa([(0,-.3,0),(0,2.6,0),(0,3.6,0),(0,3.9,0)],[.42,.44,.36,.12],KAKTUS,10); m.pipa([(.3,1.4,0),(1.0,1.45,0),(1.15,1.8,0),(1.15,2.8,0),(1.15,3.0,0)],[.24,.26,.28,.24,.08],KAKTUSG,9); m.pipa([(-.3,1.9,0),(-.9,1.95,.1),(-1.05,2.2,.1),(-1.05,2.9,.1),(-1.05,3.05,.1)],[.22,.23,.24,.20,.07],KAKTUS,9); m.bola((0,3.95,0),.16,MERAH,1); m.bola((1.15,3.05,0),.12,KUNING,1); return m
@model(**T)
def batugurun(): m=Model('batugurun'); m.bola((0,.5,0),1.2,BATUM,2,(1.3,.8,1),.35,4); m.bola((1.2,.2,.6),.6,BATUM,2,(1,.7,1.1),.35,9); m.bola((-.2,1.3,-.1),.7,PASIRG,2,(1.2,.5,1),.3,12); return m
@model(lod=(1.,.4),jauh=2.)
def gelangudara(): # gelang balap: tanpa kaki, dibawa empat drone kecil
    m=Model('gelangudara')
    for i in range(8):
        bm=bmesh.new(); R=[[bm.verts.new(((2.6+.15*cs(b))*cs(a),2.9+(2.6+.15*cs(b))*sn(a),.15*sn(b))) for b in np.linspace(0,TAU,11)[:-1]] for a in np.linspace(i/8*TAU,(i+1)/8*TAU,6)]
        for u,v in zip(R,R[1:]): [bm.faces.new((u[j],v[j],v[(j+1)%10],u[(j+1)%10])) for j in range(10)]
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces); m.tempel(bm,JINGGA if i%2 else PUTIH)
    for i in range(8): a=(i+.5)/8*TAU; m.sil((2.6*cs(a),2.9+2.6*sn(a),.13),.07,.06,LAMPU,'z',10,.01); m.sil((2.6*cs(a),2.9+2.6*sn(a),-.13),.07,.06,LAMPU,'z',10,.01)
    for s in(-1,1):
        x=s*2.0; y=2.9+2.6*sn(math.acos(2.0/2.6)); m.kotak((x,y+.22,0),(.42,.16,.42),HITAM,.04); m.pipa([(x,y,0),(x,y+.2,0)],.05,HITAM,6)
        for dx in(-.42,.42): m.pipa([(x,y+.24,0),(x+dx,y+.30,0)],.035,KARBON,6); m.sil((x+dx,y+.36,0),.34,.02,HITAM,'y',18,.004); m.sil((x+dx,y+.33,0),.06,.10,JINGGA,'y',10,.01)
    return m
LEMC=bahan('#b4f5b9',2,.55)
@model(lod=(1.,.35),jauh=1.5)
def lemtumpah(): # genangan lem super di kolong kendaraan
    m=Model('lemtumpah'); R=np.random.RandomState(5)
    for x,z,r in((0,0,1.5),(-1.0,1.9,.9),(1.05,1.7,.85),(-1.0,-1.7,.95),(1.0,-2.0,.9),(1.7,.2,.6),(-1.8,-.4,.55),(.3,3.0,.55)): m.bola((x,.0,z),r,LEMC,3,(1,.13,1),.10,int(R.randint(99)))
    for x,z in((-1.0,2.0),(1.0,2.0),(-1.0,-1.6),(1.0,-1.6),(-1.0,-2.3),(1.0,-2.3)): m.bola((x,.12,z),.34,LEMC,2,(1,.75,1.2),.12,int(R.randint(99))); m.pipa([(x*.9,.5,z),(x*1.02,.25,z+.1),(x*1.08,.02,z+.14)],[.05,.07,.12],LEMC,6)
    return m
