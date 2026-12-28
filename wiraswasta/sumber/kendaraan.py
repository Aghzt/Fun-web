# kendaraan.py : skutik, mobil kecil, taksi, truk boks, helm, galon, paket, keranjang, dan benda jalan. Semua menghadap +z.
import sys,os; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../balap-senja/sumber')); sys.dont_write_bytecode=True
from pahat import *
BD.clear()
def ban(p,Zs,R,lb,x=0.,y=None): # ban berputar pada sumbu x
    o=None; y=R if y is None else y
    for z in Zs: r=np.sqrt((Y(p)-y)**2+(Z(p)-z)**2); d=np.sqrt(np.maximum(np.abs(r-R*.80)-R*.10,0)**2+np.maximum(np.abs(np.abs(X(p))-x)-lb*.55,0)**2)-R*.10-lb*.12; o=d if o is None else np.minimum(o,d)
    return o
def velg(p,Zs,R,lb,x=0.,n=5,y=None):
    o=None; y=R if y is None else y
    for z in Zs: a=np.arctan2(Y(p)-y,Z(p)-z); r=np.sqrt((Y(p)-y)**2+(Z(p)-z)**2); jr=np.maximum(np.abs(np.sin(a*n/2.))*r-R*.13,r-R*.72); d=np.maximum(np.minimum(np.minimum(jr,np.abs(r-R*.72)-R*.08),r-R*.20),np.abs(np.abs(X(p))-x)-lb*.45)-.008; o=d if o is None else np.minimum(o,d)
    return o
# ------------------------------------------------------------ skutik
def bodiBelakang(p): q=lipat(p); d=gab([elip(p,(0,.55,-.42),(.175,.175,.42)),elip(p,(0,.60,-.70),(.115,.095,.24)),elip(p,(0,.47,-.12),(.165,.13,.20))],.09); return smaks(d,Y(p)-.665,.03)
def tameng(p):
    z0=.44+.16*np.clip((Y(p)-.30)/.6,0,1)*0-.20*np.clip((Y(p)-.34)/.62,0,1); lb=np.interp(Y(p),[.24,.40,.62,.86,.98],[.13,.215,.225,.165,.09]).astype(f4); d=np.maximum(np.abs(Z(p)-z0-.10*np.cos(X(p)*4.4))-.040,np.abs(X(p))-lb); return smaks(d,np.maximum(.24-Y(p),Y(p)-.97),.03)*.75
B('motor',bodiBelakang,(-.24,.30,-.98),(.24,.74,.12),'#ffffff',WARNA,92,1500)
B('motor',lambda p:gab([tameng(p),elip(p,(0,.985,.235),(.135,.085,.125)),kapsul(p,(0,.36,.40),(0,.30,.18),.085,.10)],.05),(-.30,.16,.02),(.30,1.12,.64),'#ffffff',WARNA,92,1500)
B('motor',lambda p:gab([kotak(p,(0,.265,.14),(.155,.040,.215),.035),kotak(p,(0,.30,-.08),(.12,.05,.12),.04)],.05),(-.20,.16,-.26),(.20,.40,.42),'#2b2d38',KARET,64,420)
B('motor',lambda p:gab([elip(p,(0,.675,-.28),(.150,.062,.30)),elip(p,(0,.700,-.56),(.140,.060,.24))],.06),(-.20,.58,-.86),(.20,.80,.06),'#23252e',KARET,70,620)
B('motor',lambda p:gab([elip(p,(0,.40,.655),(.085,.135,.250)),kapsul(p,(0,.42,.50),(0,.46,.62),.05)],.05)-0.,(-.13,.24,.36),(.13,.58,.94),'#ffffff',WARNA,70,520)
B('motor',lambda p:np.minimum(ban(p,(-.60,.665),.265,.062),0*X(p)+9),(-.12,-.02,-.92),(.12,.56,.98),'#22232b',KARET,110,1300)
B('motor',lambda p:velg(p,(-.60,.665),.265,.055),(-.10,.03,-.85),(.10,.50,.92),'#d5d9e2',BESI,110,1000)
B('motor',lambda p:np.minimum.reduce([ruas(lipat(p),*halus([(0,1.02,.20),(.12,1.045,.17),(.27,1.03,.075)],[.020,.020,.019])),kapsul(p,(0,.92,.26),(0,1.03,.19),.030),kapsul(lipat(p),(.055,.27,.665),(.060,.52,.56),.022)]),(-.32,.22,-.02),(.32,1.10,.72),'#c9ced8',BESI,90,620)
B('motor',lambda p:kapsul(lipat(p),(.19,1.037,.12),(.31,1.022,.055),.031),(-.36,.96,-.02),(.36,1.10,.18),'#22232b',KARET,80,300)
B('motor',lambda p:np.minimum(kapsul(lipat(p),(.16,1.04,.155),(.225,1.20,.12),.009),elip(lipat(p),(.255,1.225,.115),(.062,.043,.016))),(-.34,1.0,.06),(.34,1.30,.20),'#23252e',KARET,90,420)
B('motor',lambda p:elip(p,(0,.985,.335),(.085,.052,.050)),(-.11,.92,.27),(.11,1.05,.40),'#fff3c8',NYALA,48,200); B('motor',lambda p:elip(p,(0,.60,-.925),(.080,.038,.030)),(-.11,.55,-.97),(.11,.65,-.88),'#ff4a3a',NYALA,48,160)
B('motor',lambda p:np.minimum(kapsul(p,(.155,.25,-.18),(.170,.30,-.74),.030,.052),kapsul(p,(-.09,.26,-.20),(-.10,.28,-.60),.075,.050)),(-.18,.14,-.84),(.26,.40,-.08),'#8b8f9a',BESI,76,520)
B('motor',lambda p:np.maximum(np.abs(np.abs(X(p))-.172)-.014,np.abs(Y(p)-.555-.10*(Z(p)+.42)-.02*np.sin(Z(p)*9))-.016)+np.maximum(np.abs(Z(p)+.42)-.30,0),(-.21,.46,-.78),(.21,.68,-.06),'#fff6e2',CAT,96,260)
# ------------------------------------------------------------ motor bebek: roda besar, sayap kecil, lampu di setang, boncengan belakang
def bebekBodi(p): q=lipat(p); d=gab([kapsul(p,(0,.86,.30),(0,.50,.08),.070,.085),kapsul(p,(0,.50,.08),(0,.56,-.30),.085,.105),elip(p,(0,.60,-.52),(.125,.105,.36)),elip(p,(0,.70,-.86),(.075,.050,.13))],.07); return smaks(d,Y(p)-.715,.02)
def bebekSayap(p): # pelindung kaki
    lb=np.interp(Y(p),[.30,.44,.70,.86],[.10,.205,.190,.06]).astype(f4); z0=.33-.16*np.clip((Y(p)-.34)/.5,0,1)-.10*np.clip(np.abs(X(p))-.06,0,1); d=np.maximum(np.abs(Z(p)-z0)-.018,np.abs(X(p))-lb); return smaks(d,np.maximum(.30-Y(p),Y(p)-.86),.03)*.75
B('bebek',bebekBodi,(-.20,.36,-1.02),(.20,.94,.42),'#ffffff',WARNA,96,1400); B('bebek',bebekSayap,(-.24,.26,.06),(.24,.90,.42),'#ffffff',WARNA,90,700)
B('bebek',lambda p:gab([elip(p,(0,.985,.235),(.105,.075,.095)),elip(p,(0,.90,.27),(.07,.09,.06))],.04),(-.16,.78,.10),(.16,1.10,.36),'#ffffff',WARNA,72,500)
B('bebek',lambda p:gab([elip(p,(0,.735,-.30),(.125,.050,.26)),elip(p,(0,.755,-.68),(.115,.046,.22))],.06),(-.18,.66,-.94),(.18,.84,.0),'#23252e',KARET,72,520)
B('bebek',lambda p:elip(p,(0,.47,.70),(.070,.150,.260)),(-.11,.30,.40),(.11,.66,1.0),'#ffffff',WARNA,70,420)
B('bebek',lambda p:ban(p,(-.66,.70),.300,.044),(-.11,-.02,-1.02),(.11,.64,1.06),'#22232b',KARET,120,1300); B('bebek',lambda p:velg(p,(-.66,.70),.300,.040,0.,9),(-.09,.03,-.96),(.09,.58,1.0),'#d5d9e2',BESI,120,1200)
B('bebek',lambda p:np.minimum.reduce([ruas(lipat(p),*halus([(0,1.03,.18),(.13,1.05,.14),(.28,1.03,.03)],[.019,.019,.018])),kapsul(lipat(p),(.055,.30,.70),(.058,.90,.30),.024),kapsul(lipat(p),(.10,.30,-.64),(.115,.62,-.56),.026)]),(-.34,.24,-.70),(.34,1.12,.76),'#c9ced8',BESI,100,900)
B('bebek',lambda p:kapsul(lipat(p),(.20,1.040,.09),(.32,1.022,.005),.030),(-.38,.96,-.06),(.38,1.10,.14),'#22232b',KARET,80,280); B('bebek',lambda p:np.minimum(kapsul(lipat(p),(.16,1.05,.12),(.24,1.22,.10),.009),elip(lipat(p),(.265,1.245,.095),(.058,.044,.016))),(-.36,1.0,.04),(.36,1.32,.18),'#23252e',KARET,90,380)
B('bebek',lambda p:elip(p,(0,.985,.325),(.075,.055,.035)),(-.11,.90,.27),(.11,1.06,.38),'#fff3c8',NYALA,48,180); B('bebek',lambda p:elip(p,(0,.655,-.965),(.065,.036,.028)),(-.10,.60,-1.02),(.10,.71,-.91),'#ff4a3a',NYALA,48,150)
B('bebek',lambda p:gab([elip(p,(0,.36,.02),(.105,.110,.170)),kapsul(p,(0,.36,-.12),(0,.34,-.26),.07)],.05),(-.16,.20,-.36),(.16,.52,.24),'#9aa0ac',BESI,76,560); B('bebek',lambda p:np.minimum(kapsul(p,(.125,.28,.05),(.150,.27,-.34),.022,.040),kapsul(p,(.150,.27,-.34),(.160,.33,-.80),.044,.050)),(.05,.18,-.92),(.26,.42,.12),'#c9ced8',BESI,80,420)
B('bebek',lambda p:np.minimum.reduce([ruas(lipat(p),*halus([(.115,.79,-.60),(.12,.83,-.86),(.06,.84,-1.00)],[.012,.012,.012])),kapsul(p,(-.11,.83,-.84),(.11,.83,-.84),.011),kapsul(p,(-.11,.82,-.74),(.11,.82,-.74),.011)]),(-.16,.74,-1.06),(.16,.88,-.56),'#c9ced8',BESI,96,420); B('bebek',lambda p:kapsul(lipat(p),(.13,.30,-.10),(.26,.30,-.10),.020),(-.30,.24,-.16),(.30,.36,-.04),'#2b2d38',KARET,60,160)
B('bebek',lambda p:np.maximum(np.abs(np.abs(X(p))-.118)-.012,np.abs(Y(p)-.600-.08*(Z(p)+.5))-.014)+np.maximum(np.abs(Z(p)+.52)-.28,0),(-.16,.52,-.86),(.16,.70,-.18),'#fff6e2',CAT,96,240)
# ------------------------------------------------------------ matik besar: gendut, berkaca, jok bertingkat
def matikDepan(p): q=lipat(p); d=gab([elip(p,(0,.70,.52),(.225,.270,.190)),elip(p,(0,.92,.42),(.165,.110,.150)),elip(p,(0,.44,.46),(.19,.16,.15))],.10); return smaks(d,-(Z(p)-.30+.35*np.clip(Y(p)-.80,0,1)),.05)
def matikBelakang(p): d=gab([elip(p,(0,.56,-.46),(.215,.190,.46)),elip(p,(0,.66,-.80),(.145,.105,.24)),kotak(p,(0,.42,-.06),(.145,.14,.14),.10)],.10); return smaks(d,Y(p)-.70-.05*np.clip(-Z(p)-.45,0,1),.03)
B('matik',matikDepan,(-.30,.24,.20),(.30,1.10,.80),'#ffffff',WARNA,100,1700); B('matik',matikBelakang,(-.28,.26,-1.10),(.28,.84,.16),'#ffffff',WARNA,100,1600)
B('matik',lambda p:gab([kotak(p,(0,.285,.16),(.185,.045,.26),.035),kapsul(p,(0,.30,-.05),(0,.45,-.05),.10)],.05),(-.24,.18,-.20),(.24,.56,.48),'#2b2d38',KARET,70,480)
B('matik',lambda p:gab([elip(p,(0,.715,-.24),(.175,.070,.27)),elip(p,(0,.800,-.66),(.155,.068,.28)),elip(p,(0,.80,-.42),(.150,.075,.06))],.05),(-.24,.60,-1.0),(.24,.92,.08),'#23252e',KARET,80,720)
B('matik',lambda p:np.maximum(np.abs(elip(p,(0,.98,.36),(.185,.340,.175)))-.010,np.maximum(1.00-Y(p),.38-Z(p))),(-.22,.96,.32),(.22,1.36,.58),'#bcd8e6',KACA,90,420)
B('matik',lambda p:ban(p,(-.64,.70),.275,.078),(-.14,-.02,-.96),(.14,.58,1.02),'#22232b',KARET,120,1300); B('matik',lambda p:velg(p,(-.64,.70),.275,.074,0.,6),(-.12,.03,-.90),(.12,.54,.96),'#3a3d48',BESI,120,1000)
B('matik',lambda p:gab([elip(p,(0,.46,.71),(.105,.120,.230)),kapsul(p,(0,.46,.60),(0,.56,.56),.06)],.05),(-.15,.30,.42),(.15,.62,.98),'#ffffff',WARNA,72,420)
B('matik',lambda p:np.minimum(ruas(lipat(p),*halus([(0,1.05,.27),(.14,1.09,.22),(.31,1.06,.10)],[.021,.021,.020])),kapsul(lipat(p),(.075,.28,.70),(.080,.58,.55),.028)),(-.36,.24,.04),(.36,1.16,.78),'#c9ced8',BESI,96,560); B('matik',lambda p:kapsul(lipat(p),(.22,1.080,.165),(.35,1.052,.075),.033),(-.40,.98,.0),(.40,1.14,.22),'#22232b',KARET,80,300)
B('matik',lambda p:np.minimum(kapsul(lipat(p),(.18,1.08,.24),(.27,1.24,.22),.010),elip(lipat(p),(.295,1.265,.215),(.070,.048,.018))),(-.40,1.02,.15),(.40,1.34,.30),'#23252e',KARET,90,400)
B('matik',lambda p:elip(lipat(p),(.095,.80,.690),(.075,.034,.035)),(-.20,.74,.62),(.20,.86,.75),'#fff3c8',NYALA,64,260); B('matik',lambda p:elip(p,(0,.70,-1.030),(.115,.030,.030)),(-.15,.65,-1.08),(.15,.75,-.97),'#ff4a3a',NYALA,64,190)
B('matik',lambda p:np.minimum(kapsul(p,(.185,.27,-.16),(.205,.34,-.82),.034,.066),kapsul(p,(-.12,.28,-.22),(-.13,.30,-.64),.085,.060)),(-.24,.16,-.94),(.32,.46,-.06),'#5a5e6a',BESI,80,560); B('matik',lambda p:np.maximum(np.abs(np.abs(X(p))-.212)-.014,np.abs(Y(p)-.55-.16*(Z(p)+.5))-.018)+np.maximum(np.abs(Z(p)+.52)-.34,0),(-.26,.44,-.90),(.26,.68,-.14),'#ffe36b',CAT,96,300)
# ------------------------------------------------------------ motor sport: tangki, fairing, buntut naik
def sportTangki(p): return smaks(gab([elip(p,(0,.84,.04),(.165,.135,.265)),elip(p,(0,.78,-.16),(.10,.09,.16))],.06),.70-Y(p),.03)
def sportFairing(p): q=lipat(p); d=gab([elip(p,(0,.86,.46),(.150,.120,.170)),elip(p,(0,.62,.40),(.170,.200,.200)),elip(p,(0,.38,.24),(.155,.130,.290))],.09); d=smaks(d,-(np.sqrt((Y(p)-.33)**2+(Z(p)-.70)**2)-.355),.04); return d
def sportBuntut(p): return smaks(gab([elip(p,(0,.86,-.62),(.105,.070,.26)),elip(p,(0,.76,-.42),(.105,.075,.18)),elip(p,(0,.96,-.90),(.060,.040,.14))],.06),-.0*Y(p)-9,.01)
B('sport',sportTangki,(-.22,.64,-.38),(.22,1.02,.36),'#ffffff',WARNA,90,900); B('sport',sportFairing,(-.24,.18,-.12),(.24,1.02,.68),'#ffffff',WARNA,110,1900); B('sport',sportBuntut,(-.16,.64,-1.10),(.16,1.04,-.20),'#ffffff',WARNA,96,900)
B('sport',lambda p:np.maximum(np.abs(elip(p,(0,.90,.42),(.135,.230,.200)))-.009,np.maximum(.965-Y(p),.36-Z(p))),(-.18,.92,.30),(.18,1.18,.66),'#9cc4d8',KACA,84,360)
B('sport',lambda p:gab([elip(p,(0,.835,-.30),(.110,.042,.17)),elip(p,(0,.935,-.66),(.085,.034,.16))],.05),(-.16,.76,-.88),(.16,1.0,-.08),'#23252e',KARET,80,520)
B('sport',lambda p:ban(p,(-.70,.72),.305,.080),(-.15,-.02,-1.06),(.15,.66,1.08),'#22232b',KARET,130,1400); B('sport',lambda p:velg(p,(-.70,.72),.305,.074,0.,6),(-.12,.03,-1.02),(.12,.60,1.04),'#d8a02c',BESI,120,1100)
B('sport',lambda p:elip(p,(0,.55,.74),(.085,.090,.230)),(-.12,.44,.46),(.12,.68,1.0),'#ffffff',WARNA,70,380)
B('sport',lambda p:np.minimum.reduce([kapsul(lipat(p),(.085,.31,.72),(.080,.86,.42),.030),kapsul(lipat(p),(.075,.93,.38),(.28,.92,.24),.019),kapsul(lipat(p),(.105,.31,-.70),(.080,.44,-.12),.032)]),(-.32,.24,-.76),(.32,1.0,.78),'#c9ced8',BESI,110,900); B('sport',lambda p:kapsul(lipat(p),(.17,.925,.31),(.29,.918,.235),.030),(-.34,.86,.18),(.34,.99,.36),'#22232b',KARET,80,280)
B('sport',lambda p:np.minimum(kapsul(lipat(p),(.13,.97,.50),(.25,1.07,.44),.010),elip(lipat(p),(.285,1.085,.43),(.062,.036,.018))),(-.38,.93,.36),(.38,1.16,.56),'#23252e',KARET,90,340)
B('sport',lambda p:elip(lipat(p),(.075,.84,.590),(.058,.024,.040)),(-.16,.78,.52),(.16,.90,.66),'#fff3c8',NYALA,64,240); B('sport',lambda p:elip(p,(0,.955,-1.020),(.055,.022,.026)),(-.10,.91,-1.07),(.10,1.0,-.97),'#ff4a3a',NYALA,56,150)
B('sport',lambda p:gab([kotak(p,(0,.45,.02),(.10,.13,.18),.06),kotak(p,(0,.36,-.12),(.09,.09,.10),.05)],.05),(-.16,.20,-.30),(.16,.64,.26),'#4a4e5a',BESI,76,520); B('sport',lambda p:np.minimum(kapsul(p,(.10,.26,.10),(.13,.30,-.36),.028,.034),kapsul(p,(.13,.32,-.36),(.175,.56,-.78),.044,.058)),(.02,.18,-.90),(.28,.66,.20),'#8b8f9a',BESI,90,520); B('sport',lambda p:kapsul(lipat(p),(.10,.40,-.26),(.21,.40,-.28),.018),(-.26,.34,-.34),(.26,.46,-.20),'#2b2d38',KARET,60,150)
B('sport',lambda p:np.maximum(np.abs(np.abs(X(p))-.172)-.010,np.abs(Y(p)-.60-.34*(Z(p)-.30))-.024)+np.maximum(np.abs(Z(p)-.34)-.16,0),(-.22,.44,.10),(.22,.76,.60),'#fff6e2',CAT,90,240)
# ------------------------------------------------------------ mobil
def bodi(p,L,lb,y0,y1,k=.16): return smaks(kotak(p,(0,(y0+y1)/2,0),(lb,(y1-y0)/2,L),k),np.abs(X(p))-lb+.10*np.clip((Y(p)-y1+.18)/.18,0,1)**2,.05)
def lubangRoda(d,p,Zs,R): 
    for z in Zs: d=smaks(d,-np.maximum(np.sqrt((Y(p)-R+.02)**2+(Z(p)-z)**2)-R-.055,.35-np.abs(X(p))),.03)
    return d
def kabin(p,z0,z1,lb,y0,y1,k=.20): c=(z0+z1)/2; h=(z1-z0)/2; s=np.clip((Y(p)-y0)/(y1-y0),0,1); q=np.stack([X(p)/(1-.14*s),Y(p),c+(Z(p)-c-.04*s)/(1-.20*s)],-1); return kotak(q,(0,(y0+y1)/2,c),(lb,(y1-y0)/2+.10,h),k)*.85
def mobil(n,L,lb,y1,ka,kb,yk,Zs,R,taksi=0,kotakBelakang=0):
    b=lambda p:lubangRoda(gab([bodi(p,L,lb,.20,y1)],.05),p,Zs,R); kc=lambda p:kabin(p,ka,kb,lb-.06,y1-.08,yk)
    B(n,lambda p:smin(b(p),smaks(kc(p),-(np.maximum(y1+.03-Y(p),Y(p)-yk+.13)),.02) if 0 else np.minimum(9,smaks(kc(p),yk-.125-Y(p),.02)),.02),(-lb-.06,.10,-L-.06),(lb+.06,yk+.14,L+.06),'#ffffff',WARNA,120,3000)
    B(n,lambda p:smaks(kc(p)+.022,Y(p)-yk+.10,.01),(-lb,y1-.16,ka-.1),(lb,yk+.02,kb+.1),'#26324a',KACA,96,900)
    def tiang(p): # tiang pintu di sela kaca
        o=None
        for z in((ka+kb)/2-.02,): o=np.abs(Z(p)-z)-.035
        s=np.maximum(np.abs(kc(p))-.012,o); s=np.maximum(s,.30-np.abs(X(p))); u=np.maximum(np.abs(kc(p))-.012,np.maximum(np.abs(np.abs(X(p))/(lb-.06)+0*X(p)-.86)-.05,-(np.abs(Z(p)-(ka+kb)/2)-(kb-ka)/2+.10))); return np.maximum(np.minimum(s,u),Y(p)-yk+.09)-.004
    B(n,tiang,(-lb-.02,y1-.12,ka-.06),(lb+.02,yk+.02,kb+.10),'#ffffff',WARNA,120,900)
    B(n,lambda p:ban(p,Zs,R,.095,lb-.10),(-lb-.08,-.02,-L),(lb+.08,R*2+.06,L),'#22232b',KARET,130,1300); B(n,lambda p:velg(p,Zs,R,.10,lb-.075,5),(-lb-.08,.02,-L),(lb+.08,R*2,L),'#dfe3ea',BESI,130,900)
    B(n,lambda p:elip(lipat(p),(lb-.19,(y1+.20)/2+.10,L-.015),(.125,.075,.040)),(-lb,.30,L-.10),(lb,y1+.05,L+.06),'#fff6d8',NYALA,80,320); B(n,lambda p:elip(lipat(p),(lb-.13,(y1+.20)/2+.12,-L+.01),(.085,.085,.040)),(-lb,.30,-L-.06),(lb,y1+.08,-L+.09),'#e8332a',NYALA,80,300)
    B(n,lambda p:np.minimum(kotak(p,(0,.30,L-.01),(lb-.10,.055,.050),.04),kotak(p,(0,.30,-L+.01),(lb-.10,.055,.050),.04)),(-lb,.2,-L-.1),(lb,.40,L+.1),'#3a3d48',KARET,100,500); B(n,lambda p:kotak(p,(0,.42,L+.03),(.17,.050,.022),.012),(-.2,.34,L-.02),(.2,.50,L+.08),'#1c1e26',CAT,40,60); B(n,lambda p:kotak(p,(0,.46,-L-.03),(.17,.050,.022),.012),(-.2,.38,-L-.08),(.2,.54,-L+.02),'#1c1e26',CAT,40,60)
    B(n,lambda p:elip(lipat(p),(lb+.055,y1+.06,kb-.26),(.055,.050,.035)),(-lb-.13,y1-.02,kb-.33),(lb+.13,y1+.14,kb-.20),'#ffffff',WARNA,70,200)
    if taksi: B(n,lambda p:kotak(p,(0,yk+.10,(ka+kb)/2),(.21,.055,.075),.03),(-.25,yk,(ka+kb)/2-.12),(.25,yk+.2,(ka+kb)/2+.12),'#fff0b8',NYALA,50,160); B(n,lambda p:np.maximum(np.abs(np.abs(X(p))-lb-.004)-.010,np.maximum(np.abs(Y(p)-.60)-.045,np.abs(Z(p))-1.05)),(-lb-.03,.52,-1.1),(lb+.03,.68,1.1),'#fff6e2',CAT,110,240)
mobil('mobil',1.42,.72,.74,-1.12,.62,1.34,(-.88,.90),.27)
mobil('taksi',1.66,.74,.72,-1.02,.70,1.28,(-1.02,1.04),.27,1)
# truk boks kecil
B('truk',lambda p:lubangRoda(gab([kotak(p,(0,.82,1.62),(.78,.56,.52),.16),kotak(p,(0,.38,.0),(.70,.12,2.05),.05)],.04),p,(-1.30,1.36),.32),(-.86,.20,-2.12),(.86,1.46,2.22),'#ffffff',WARNA,120,1700)
B('truk',lambda p:np.minimum(kotak(p,(0,1.10,2.09),(.63,.20,.06),.05),kotak(lipat(p),(.76,1.10,1.66),(.035,.18,.27),.03)),(-.84,.86,1.34),(.84,1.34,2.20),'#26324a',KACA,96,420)
B('truk',lambda p:kotak(p,(0,1.40,-.56),(.88,.92,1.52),.05),(-.94,.44,-2.12),(.94,2.36,1.0),'#fbf7ee',CAT,90,500,lambda V,c:mixw(c,'#2f8f6b',((np.abs(V[:,1:2]-.80)<.10)&(np.abs(V[:,0:1])>.84))*1.))
B('truk',lambda p:ban(p,(-1.30,1.36),.32,.11,.68),(-.90,-.02,-1.70),(.90,.70,1.76),'#22232b',KARET,120,1100); B('truk',lambda p:velg(p,(-1.30,1.36),.32,.11,.71,6),(-.88,.02,-1.66),(.88,.66,1.72),'#dfe3ea',BESI,120,700)
B('truk',lambda p:elip(lipat(p),(.56,.62,2.13),(.13,.09,.05)),(-.72,.5,2.04),(.72,.74,2.20),'#fff6d8',NYALA,70,240); B('truk',lambda p:kotak(lipat(p),(.70,.40,-2.10),(.09,.055,.03),.02),(-.82,.32,-2.16),(.82,.48,-2.05),'#e8332a',NYALA,70,160); B('truk',lambda p:kotak(p,(0,.34,2.14),(.74,.09,.05),.04),(-.8,.22,2.04),(.8,.46,2.22),'#3a3d48',KARET,70,200)
# ------------------------------------------------------------ benda kecil
def helmf(p): d=np.abs(elip(p,(0,0,0),(.500,.475,.505)))-.022; d=smaks(d,-.17-Y(p)+.10*np.clip(-Z(p),0,1),.02); return smaks(d,-kotak(p,(0,-.045,.46),(.335,.185,.30),.09),.02)
B('helm',helmf,(-.56,-.34,-.56),(.56,.54,.56),'#ffffff',WARNA,110,1700); B('helm',lambda p:np.maximum(np.abs(elip(p,(0,0,0),(.508,.483,.513)))-.010,np.abs(X(p))-.055)+np.maximum(.12-Y(p),0)*.5,(-.1,.05,-.56),(.1,.52,.54),'#fff6e2',CAT,90,360); B('helm',lambda p:gab([kotak(p,(0,.205,.520),(.29,.020,.095),.016,Rx(.22))],.01),(-.36,.10,.36),(.36,.34,.70),'#23252e',KARET,80,300)
B('galon',lambda p:smin(smaks(np.sqrt(X(p)**2+Z(p)**2)-.190+.010*np.cos(Y(p)*58)*np.clip((.34-np.abs(Y(p)-.22))*8,0,1),np.abs(Y(p)-.225)-.215,.05),smaks(np.sqrt(X(p)**2+Z(p)**2)-.055,np.abs(Y(p)-.50)-.055,.015),.07),(-.24,-.02,-.24),(.24,.58,.24),'#7cc0ea',KACA,86,900); B('galon',lambda p:smaks(np.sqrt(X(p)**2+Z(p)**2)-.066,np.abs(Y(p)-.555)-.030,.015),(-.1,.5,-.1),(.1,.61,.1),'#2f6fd0',CAT,44,180)
B('paket',lambda p:kotak(p,(0,.20,0),(.27,.20,.22),.025),(-.31,-.02,-.26),(.31,.44,.26),'#c79257',CAT,64,360,lambda V,c:mixw(c,'#ecd3a4',((np.abs(V[:,0:1])<.040)&((V[:,1:2]>.38)|(V[:,1:2]>.27)))*1.)); B('paket',lambda p:kotak(p,(.13,.402,.06),(.085,.004,.065),.003),(.02,.38,-.03),(.24,.42,.15),'#ffffff',CAT,44,60)
def krj(p): # keranjang belanja plastik
    b=np.clip(Y(p)/.26,0,1); L=.165+.035*b; M=.105+.028*b; lu=kotak(p*np.array((1,1,1),f4),(0,.13,0),(.200,.13,.133),.03); lu=np.maximum(np.maximum(np.abs(X(p))-L,np.abs(Z(p))-M),np.abs(Y(p)-.13)-.13); d=np.maximum(lu,-(np.maximum(np.maximum(np.abs(X(p))-L+.012,np.abs(Z(p))-M+.012),.014-Y(p)))); g=np.minimum(np.abs(np.sin(X(p)*78)),1); lb=np.maximum(np.maximum(np.abs(np.abs(Y(p)-.13)-.045)-.026,.018-np.abs(((X(p)*22+Z(p)*22)%1)-.5)*.10+0*g),-9); return np.maximum(d,-np.maximum(np.abs(Y(p)-.13)-.075,.012-np.abs((((X(p)+Z(p))*15)%1)-.5)*.066))
B('keranjangB',krj,(-.23,-.01,-.16),(.23,.28,.16),'#ffffff',WARNA,110,1900); B('keranjangB',lambda p:ruas(p,*halus([(-.195,.255,0),(-.15,.40,0),(0,.45,0),(.15,.40,0),(.195,.255,0)],[.012]*5)),(-.23,.22,-.03),(.23,.48,.03),'#23252e',KARET,60,260)
B('kerucut',lambda p:np.minimum(smaks(np.sqrt(X(p)**2+Z(p)**2)-np.interp(Y(p),[0,.62],[.17,.028]).astype(f4),np.abs(Y(p)-.33)-.30,.02)*.95,kotak(p,(0,.025,0),(.23,.025,.23),.02)),(-.26,-.01,-.26),(.26,.66,.26),'#f2622c',CAT,72,420,lambda V,c:mixw(c,'#fff8ea',((np.abs(V[:,1:2]-.26)<.055)|(np.abs(V[:,1:2]-.45)<.04))*1.))
B('mesinrumput',lambda p:gab([kotak(p,(0,.17,.10),(.27,.075,.30),.05),elip(p,(0,.30,.08),(.14,.11,.15))],.05),(-.32,.05,-.26),(.32,.44,.46),'#e2452f',CAT,70,520); B('mesinrumput',lambda p:np.minimum(ban(p,(-.12,.34),.11,.045,.29),0*X(p)+9),(-.36,-.01,-.28),(.36,.26,.50),'#23252e',KARET,84,520); B('mesinrumput',lambda p:np.minimum(ruas(lipat(p),[(.20,.22,-.12),(.20,.86,-.72)],[.017,.017]),kapsul(p,(-.21,.87,-.73),(.21,.87,-.73),.021)),(-.26,.16,-.80),(.26,.94,-.06),'#c9ced8',BESI,86,420)
B('jangkir',lambda p:np.minimum(np.maximum(np.abs(smaks(np.sqrt(X(p)**2+Z(p)**2)-.055,np.abs(Y(p)-.06)-.055,.012))-.007,Y(p)-.105),torus(p,(.066,.06,0),.030,.009,2)),(-.08,-.01,-.08),(.12,.13,.08),'#fff6e2',CAT,60,420); B('jangkir',lambda p:np.maximum(np.sqrt(X(p)**2+Z(p)**2)-.050,np.abs(Y(p)-.085)-.006),(-.07,.06,-.07),(.07,.10,.07),'#3a1f12',KACA,40,80)
for k in ('motor','bebek','matik','sport','mobil','taksi','truk','helm','galon'): BD[k+'_r']=[(f,lo,hi,w,m,max(36,int(res*.55)),max(24,int(tri*.20)),wf) for f,lo,hi,w,m,res,tri,wf in BD[k] if tri>=280]
if __name__=='__main__':
    KJ=os.environ.get('KERJA','.')+'/benda'; os.makedirs(KJ,exist_ok=True); i,n=map(int,sys.argv[1].split('/')); L=[k for k in BD if len(sys.argv)<3 or k in sys.argv[2:] or k[:-2] in sys.argv[2:]][i::n]
    for k in L:
        try: P,N,C,A,I,M=kerja(k); np.savez(f'{KJ}/{k}.npz',P=P,N=N,C=C,A=A,I=I,M=M); print(k,len(I),end=' ',flush=True)
        except Exception as e: import traceback; print('GAGAL',k,traceback.format_exc()[-400:],flush=True)
    print()
