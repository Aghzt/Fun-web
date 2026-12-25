# benda3.py [bagian/dari] | gabung : benda baru Tarung Senja 2 (trisula Lila, kardus Belang, benda jurus kedua, barang, penghuni laut).
# Alat pahatnya milik Balap Senja (pahat.py), tanpa Blender. Hasilnya aset/dunia2.bin.gz, disusun bersama arena karang oleh arena3.py.
import sys,os; sys.dont_write_bytecode=True; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../balap-senja/sumber'))
from pahat import *
KJ=os.environ.get('KERJA','/tmp/tarung-kerja')
# nomor bahan mengikuti F_BENDA di shader.js: jenis*16+tekstur
KULIT,KAIN,PLASTIK,LOGAM,KERAMIK,MEGA,PARANG,NYALA=0*16,1*16,2*16,3*16,4*16,1*16+2,1*16+2,6*16+2
c5=lambda V,k,f=1.:np.sin(V[:,0:1]*k)*np.sin(V[:,1:2]*k*1.1+1)*np.sin(V[:,2:3]*k*.9+2)*f
# trisula: gagang emas pucat berlilit, tiga mata, mutiara
B('trisula',lambda p:kapsul(p,(0,-.92,0),(0,.62,0),.030)-.004*np.sin(np.arctan2(X(p),Z(p))*2+Y(p)*34),(-.06,-.98,-.06),(.06,.68,.06),'#7fd9d2',PLASTIK,150,900,lambda V,c:mixw(c,'#e8fff8',(np.sin(np.arctan2(V[:,0:1],V[:,2:3])*2+V[:,1:2]*34)>.55)*1.))
def garpu(p):
    q=lipat(p); a=ruas(q,*halus([(0,.60,0),(.10,.64,0),(.215,.74,0),(.235,.92,0),(.205,1.10,0)],[.034,.034,.034,.032,.006],6)); b=ruas(p,*halus([(0,.58,0),(0,.90,0),(0,1.26,0)],[.040,.036,.005],6)); kt=kapsul(q,(.205,1.02,0),(.275,.94,0),.016,.004); kb=kapsul(q,(0,1.12,0),(.075,1.02,0),.018,.004); return gab([a,b,kt,kb,kotak(p,(0,.58,0),(.075,.035,.045),.03)],.02)
B('trisula',garpu,(-.30,.50,-.07),(.30,1.30,.07),'#f2b63c',LOGAM,130,1700); B('trisula',lambda p:np.minimum(bola(p,(0,.70,.045),.052),bola(p,(0,-.96,0),.058)),(-.08,-1.04,-.08),(.08,.78,.12),'#fff4ee',KERAMIK,130,500)
# kerang kipas untuk lemparan Lila
def kerang(p): a=np.arctan2(X(p),Y(p)+.14); r=np.sqrt(X(p)**2+(Y(p)+.14)**2); t=.055*np.clip(1-(r/.36)**2,0,1)**.5; return smaks(np.maximum(r-.33-.014*np.cos(a*13),np.abs(a)*r-1.12*r),np.abs(np.abs(Z(p))-t*.6)-.020-.010*np.cos(a*13),.015)*.7
B('kerang',kerang,(-.36,-.18,-.12),(.36,.24,.12),'#ffb48f',KERAMIK,90,1100,lambda V,c:mixw(c,'#fff0e2',.5+.5*np.sin(np.sqrt(V[:,0:1]**2+(V[:,1:2]+.14)**2)*46)))
# bola benang Belang
def benang(p): d=bola(p,(0,0,0),.20); return d-.010*np.abs(np.sin((X(p)*.8+Y(p)*.9+Z(p)*.3)*58))-.008*np.abs(np.sin((X(p)*.9-Y(p)*.5+Z(p)*.8)*52))
B('benang',benang,(-.24,-.24,-.24),(.24,.24,.24),'#ff5f8a',KAIN+8,110,1500); B('benang',lambda p:ruas(p,*halus([(.12,-.14,.08),(.22,-.20,.14),(.30,-.19,.02),(.42,-.20,.10)],[.014]*4,6)),(.08,-.25,-.05),(.46,-.10,.18),'#ff5f8a',KAIN,70,260)
# kardus: kotak terbuka di bawah, cukup besar untuk seekor kucing. Titik nolnya di lantai
def kardus(p): d=kotak(p,(0,.50,0),(.56,.50,.50),.02); return smaks(d,-kotak(p,(0,.44,0),(.53,.50,.47),.01),.01)
B('kardus',kardus,(-.60,-.02,-.54),(.60,1.04,.54),'#c79458',KAIN,84,900); B('kardus',lambda p:np.minimum(kotak(p,(0,1.003,0),(.565,.006,.07),.004),kotak(p,(0,.80,0),(.566,.20,.07),.004)),(-.60,.56,-.10),(.60,1.03,.10),'#efdcb0',KAIN,120,300); B('kardus',lambda p:(lambda q:np.minimum.reduce([kotak(q,(.16,.50,.503),(.018,.16,.006),.004),kotak(q,(.16,.36,.503),(.09,.018,.006),.004),kapsul(q,(.16,.68,.503),(.08,.58,.503),.016),kapsul(q,(.16,.68,.503),(.24,.58,.503),.016)]))(lipat(p)),(-.30,.30,.48),(.30,.74,.52),'#5a3420',KAIN,130,500); B('kardus',lambda p:np.minimum(kotak(geser(p,(.70,1.02,0))@np.array(Rz(.35),f4),(0,0,0),(.17,.010,.48),.008),kotak(geser(p,(-.68,.96,0))@np.array(Rz(-.75),f4),(0,0,0),(.17,.010,.48),.008)),(-.90,.78,-.52),(.92,1.12,.52),'#d3a267',KAIN,120,360)
# kain batik terhampar sebagai jebakan
B('kain',lambda p:np.maximum(np.abs(Y(p)-.05-.022*np.sin(X(p)*7+1)*np.sin(Z(p)*6)-.03*np.exp(-((X(p)-Z(p))*5)**2))-.012,np.sqrt(X(p)**2+Z(p)**2)*(1+.10*np.cos(np.arctan2(X(p),Z(p))*4))-.92)*.7,(-1.05,-.02,-1.05),(1.05,.16,1.05),'#e8a13a',KAIN,110,1600,lambda V,c:mixw(mixw(c,'#7a1f34',(np.sin(V[:,0:1]*16)*np.sin(V[:,2:3]*16)>.15)*1.),'#2a1230',(np.sqrt(V[:,0:1]**2+V[:,2:3]**2)>.72)*1.))
# paus: tamu pamungkas Lila
def pbadan(p): return gab([elip(p,(0,0,.35),(.86,.74,1.35)),elip(p,(0,.02,-.75),(.58,.50,1.25)),ruas(p,*halus([(0,.05,-1.5),(0,.16,-2.1),(0,.40,-2.65)],[.34,.20,.10],5))],.30)
B('paus',pbadan,(-.95,-.85,-2.85),(.95,.85,1.80),'#4f7fd6',PLASTIK,120,4200,lambda V,c:mixw(mixw(c,'#eaf4ff',np.clip((-.10-V[:,1:2]+.10*np.sin(V[:,2:3]*2))*9,0,1)*np.clip((V[:,2:3]+1.9)*2,0,1)),'#2f55a8',np.clip((V[:,1:2]-.38)*4,0,1)*.6)*(1-.10*((np.sin(V[:,0:1]*30)>.6)&(V[:,1:2]<-.28)&(V[:,2:3]>0))))
B('paus',lambda p:(lambda q:np.minimum.reduce([smaks(elip(geser(q,(.52,.62,-2.95))@np.array(Ry(.75),f4),(0,0,0),(.62,.055,.26)),-X(q)+.02,.02),elip(geser(q,(1.02,-.36,.40))@np.array(Rz(-.45),f4),(0,0,0),(.55,.06,.24))]))(lipat(p)),(-1.6,-.80,-3.5),(1.6,.90,.80),'#3f6cc4',PLASTIK,130,1500)
B('paus',lambda p:bola(lipat(p),(.70,.10,1.05),.085),(-.82,-.02,.92),(.82,.22,1.18),'#171225',KERAMIK,90,240); B('paus',lambda p:bola(lipat(p),(.745,.135,1.105),.028),(-.80,.08,1.05),(.80,.18,1.16),'#ffffff',KERAMIK,120,100); B('paus',lambda p:elip(lipat(p),(.66,-.10,1.13),(.11,.07,.06)),(-.80,-.2,1.0),(.80,.0,1.24),'#ff9fb8',PLASTIK,80,160)
# vas dan jam beker: pamungkas Belang
from scipy.interpolate import PchipInterpolator as _pc
_pv=_pc([-.2,0,.06,.20,.34,.46,.52,.58,.8],[.09,.10,.135,.20,.185,.10,.085,.125,.20])
def vas(p): y=Y(p); r=_pv(np.clip(y,-.2,.8)).astype(f4); return smaks(np.abs(R2(p)-r+.012)-.012,np.maximum(-y,y-.58),.012)*.7
B('vas',vas,(-.24,-.02,-.24),(.24,.62,.24),'#f3f6fb',KERAMIK,120,7000,lambda V,c:mixw(c,'#2b58c4',((np.sin(np.arctan2(V[:,0:1],V[:,2:3])*5+np.sin(V[:,1:2]*30)*1.2)>.45)&(V[:,1:2]>.10)&(V[:,1:2]<.38))|(np.abs(V[:,1:2]-.42)<.014)|(np.abs(V[:,1:2]-.07)<.012))); B('vas',lambda p:np.minimum.reduce([ruas(p,*halus([(0,.10,0),(x*.4,.62,z*.4),(x,.86,z)],[.012,.012,.010],4)) for x,z in((.12,.04),(-.10,.08),(.0,-.12))]),(-.16,.08,-.18),(.18,.90,.14),'#4d9a42',KAIN,90,360); B('vas',lambda p:np.minimum.reduce([elip(p,(x,.90,z),(.085,.07,.085))-.012*np.cos(np.arctan2(X(p)-x,Z(p)-z)*6) for x,z in((.12,.04),(-.10,.08),(.0,-.12))]),(-.24,.80,-.26),(.26,1.0,.20),'#ff7fa6',KAIN,70,500)
B('jam',lambda p:smaks(np.sqrt(X(p)**2+(Y(p)-.30)**2)-.25,np.abs(Z(p))-.10,.05),(-.30,.0,-.14),(.30,.60,.14),'#e8352f',PLASTIK,60,600); B('jam',lambda p:smaks(np.sqrt(X(p)**2+(Y(p)-.30)**2)-.205,np.abs(Z(p)-.10)-.012,.008),(-.23,.07,.07),(.23,.53,.13),'#fffdf2',KAIN,70,300)
B('jam',lambda p:np.minimum.reduce([kapsul(p,(0,.30,.118),(.11,.30,.118),.016),kapsul(p,(0,.30,.120),(0,.46,.120),.010)]+[bola(p,(np.sin(k*PI/6)*.17,.30+np.cos(k*PI/6)*.17,.112),.014 if k%3 else .021) for k in range(12)]),(-.21,.09,.09),(.21,.51,.14),'#1b1426',KAIN,110,700); B('jam',lambda p:(lambda q:np.minimum.reduce([smaks(bola(q,(.13,.56,0),.10),-(Y(q)-.54),.02),kapsul(q,(.12,.08,0),(.18,-.0,0),.025,.018),torus(p,(0,.62,0),.10,.016,2)]))(lipat(p)),(-.26,-.03,-.12),(.26,.76,.12),'#f2bd4a',LOGAM,90,800)
# penghuni laut dan bahaya
B('ubur',lambda p:smaks(elip(p,(0,.0,0),(.30,.26,.30)),-elip(p,(0,-.12,0),(.26,.20,.26)),.03)-.010*np.cos(np.arctan2(X(p),Z(p))*10),(-.34,-.16,-.34),(.34,.30,.34),'#ff9fd8',KULIT,60,800,lambda V,c:mixw(c,'#fff0ff',np.clip(V[:,1:2]*3.2,0,1)*.7)); B('ubur',lambda p:np.minimum.reduce([ruas(p,*halus([(np.sin(a)*.19,-.04,np.cos(a)*.19),(np.sin(a)*.22,-.26,np.cos(a)*.20+.04),(np.sin(a+.4)*.17,-.52,np.cos(a+.4)*.17),(np.sin(a+.2)*.21,-.78,np.cos(a+.2)*.20)],[.022,.018,.014,.005],4)) for a in np.linspace(0,2*PI,8)[:-1]]),(-.28,-.84,-.28),(.28,.0,.28),'#ffc4ea',KULIT,90,1100)
B('lampionb',lambda p:elip(p,(0,0,0),(.36,.30,.36))-.012*np.abs(np.sin(np.arctan2(X(p),Z(p))*6)),(-.40,-.34,-.40),(.40,.34,.40),'#ff6a3a',NYALA,50,500); B('lampionb',lambda p:np.minimum.reduce([smaks(R2(p)-.15,np.abs(np.abs(Y(p))-.29)-.03,.01),kapsul(p,(0,-.30,0),(0,-.60,0),.03,.05)]),(-.18,-.66,-.18),(.18,.34,.18),'#f2bd4a',LOGAM,60,300)
def kerja_semua(i,n):
    L=list(BD)[i::n]
    for k in L:
        P,N,C,A,I,M=kerja(k); np.savez(f'{KJ}/b3_{k}.npz',P=P,N=N,C=C,A=A,I=I,M=M); print(k,len(I),P.min(0).round(2),P.max(0).round(2),flush=True)
if __name__=='__main__' and len(sys.argv)>1: os.makedirs(KJ,exist_ok=True); i,n=map(int,sys.argv[1].split('/')); kerja_semua(i,n)
