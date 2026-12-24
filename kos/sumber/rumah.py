# Kos Nomor 36: bangunan, perabot, lampu. Zona: 0 depan 1 tamu 2 lorong bawah 3 kamar1 4 kamar2 5 kamar3 6 dapur 7 mandi 8 belakang 9 tangga 10 lorong atas 11 kamar4 12 kamar5 13 kamar6 14 jemuran 15 kamar36 16 gudang
from dasar import *
L1,L2,TG=0.,3.2,3.0
D={'papan':(0,0,4,1),'k1':(4,0),'k2':(5,0),'k3':(6,0),'k4':(7,0),'k5':(0,1),'k6':(1,1),'jam':(2,1),'kalender':(3,1),'keluarga':(4,1,2,1),'koran':(6,1),'aturan':(7,1),'teater':(0,2,1,2),'band':(1,2,1,2),'naskah':(2,2),'resep':(3,2),'suhu':(4,2),'gambar':(5,2),'surat':(6,2),'buku':(7,2),'lbkaset':(2,3),'sampul':(3,3),'peta':(4,3,2,1),'foto2':(6,3),'foto3':(7,3),'garis':(0,4,1,2),'tv':(1,4),'kulkas':(2,4),'gas':(3,4),'galon':(4,4),'radio':(5,4),'cat36':(6,4,1,2),'logbuku':(7,4),'nama35':(1,5,3,1),'noda1':(0,6,2,2),'noda2':(2,6,2,2),'retak':(4,6,2,2),'tangan':(6,6),'jejak':(7,6),'bw':(4,5),'pln':(5,5),'plat12':(6,7),'koin':(7,7),'kaca':(7,5)}
def dk(c,n,w,h,k,miring=0): return dekal(c,n,w,h,D[k],miring)
Zr={}
def zona(i,x0,x1,z0,z1,y): Zr[i]=(x0,x1,z0,z1,y); ZONA[0]=i
def kulit():
    # ---- lantai & plafon
    R=[(1,-5,-1,3.4,7,0,'tegel','plafon'),(2,-1,1,-4.2,7,0,'tegel','plafon'),(3,-5,-1,-.2,3.4,0,'ubinm','plafon'),(6,-5,-1,-4.2,-.2,0,'semen','plafon'),(4,1,5,3.7,7,0,'ubin','plafon'),(5,1,5,.6,3.7,0,'ubin','plafon'),(7,2.2,5,-4.2,-1.6,0,'keramikb','plafon'),(16,1,5,-1.6,.6,0,'semen','semen'),
       (10,-1,1,-4.2,7,L2,'ubin','plafon'),(11,-5,-1,3.4,7,L2,'ubin','plafon'),(12,-5,-1,-.2,3.4,L2,'ubin','plafon'),(13,-5,-1,-4.2,-.2,L2,'ubinm','plafon'),(15,1,5,1.7,7,L2,'tegel','plafon')]
    for i,x0,x1,z0,z1,y,a,b in R: zona(i,x0,x1,z0,z1,y); lantai(x0,x1,z0,z1,y,a); lantai(x0,x1,z0,z1,y+(TG if y==0 else 2.8),b,False)
    zona(9,1,2.2,-4.2,1.7,0); lantai(1,2.2,-4.2,-3.2,0,'tegel'); lantai(1,2.2,.6,1.7,L2,'ubin'); lantai(1,2.2,-4.2,1.7,6.0,'plafon',False); lantai(1,2.2,-1.6,.6,.001,'semen')
    zona(8,-5,5,-12,-4.2,0); lantai(-5,1,-8,-4.2,-.02,'semen'); lantai(1,5,-6.2,-4.2,-.02,'semen'); lantai(1,5,-8,-6.2,-.05,'tanah'); [lantai(*q,-.05,'tanah') for q in((-5,2.55,-12,-8),(3.65,5,-12,-8),(2.55,3.65,-12,-9.75),(2.55,3.65,-8.65,-8))]; lantai(-5,1,-8,-4.2,L2-.2,'semeng',False)
    zona(14,-5,1,-8,-4.2,L2); lantai(-5,1,-8,-4.2,L2,'semen')
    zona(0,-5,5,7,13,0); lantai(-5,5,7,9.2,0,'ubinm'); lantai(-5,5,9.2,13,-.12,'tanah'); kotak((0,-.115,11.1),(1.7,.03,3.8),'semen'); kotak((0,-.05,9.2),(10,.12,.12),'semen'); lantai(-9,9,13,20,-.14,'semeng')
    # ---- dinding bawah. pintu: tinggi 2.62 termasuk angin-angin
    H=2.62; w=dinding
    w('x',-1,3.4,7,0,TG,'krem','krem',[(4.2,6.2,0,2.35)],'hijau','hijau',zA=1,zB=2); w('x',-1,-.2,3.4,0,TG,'merahmuda','krem',[(1.9,2.75,0,H)],None,'hijau',zA=3,zB=2); w('x',-1,-4.2,-.2,0,TG,'abu','krem',[(-2.7,-1.6,0,2.3)],None,'hijau',zA=6,zB=2)
    w('x',1,3.7,7,0,TG,'krem','kuning',[(4.4,5.25,0,H)],'hijau',None,zA=2,zB=4); w('x',1,.6,3.7,0,TG,'krem','biru',[(2.5,3.35,0,H)],'hijau',None,zA=2,zB=5); w('x',1,-4.2,.6,0,TG,'krem','abu',[(-4.2,-3.2,0,2.5),(-.55,.2,0,1.55)],'hijau',None,zA=2,zB=9)
    w('z',3.4,-5,-1,0,TG,'merahmuda','krem',(),None,'hijau',zA=3,zB=1); w('z',-.2,-5,-1,0,TG,'abu','merahmuda',(),None,None,zA=6,zB=3); w('z',3.7,1,5,0,TG,'biru','kuning',(),zA=5,zB=4); w('z',.6,1,5,0,TG,'abu','biru',(),zA=16,zB=5)
    w('x',2.2,-4.2,-1.6,0,TG,'abu','keramik',(),None,'keramik',zA=9,zB=7); w('z',-1.6,2.2,5,0,TG,'keramik','abu',(),zA=7,zB=16)
    w('x',-5,-4.2,7,0,TG,'putihk','abu',[(-2.9,-1.7,1.1,2.2),(1,2.2,1,2.3),(4.6,6,1,2.3)],'abu',None,zA=0,zB=6); w('x',5,-4.2,7,0,TG,'abu','putihk',[(1.5,2.7,1,2.3)],None,'abu',zA=5,zB=0)
    w('z',7,-5,5,0,TG,'krem','putihk',[(-3.9,-2.1,1,2.3),(-.6,.6,0,H),(2.3,3.9,1,2.3)],'hijau','hijau',zA=1,zB=0); w('z',-4.2,-5,5,0,TG,'putihk','abu',[(-.42,.42,0,H),(3.2,3.95,0,H)],'abu',None,zA=8,zB=6)
    # ---- dinding atas
    w('x',-1,3.4,7,L2,6,'kuning','krem',[(4.4,5.25,L2,L2+H)],None,'hijau',zA=11,zB=10); w('x',-1,-.2,3.4,L2,6,'biru','krem',[(1.9,2.75,L2,L2+H)],None,'hijau',zA=12,zB=10); w('x',-1,-4.2,-.2,L2,6,'putihk','krem',[(-2.7,-1.85,L2,L2+H)],None,'hijau',zA=13,zB=10)
    w('x',1,1.7,7,L2,6,'krem','krem',[(4.4,5.25,L2,L2+H)],'hijau',None,zA=10,zB=15); w('x',1,-4.2,.6,L2,L2+.001,'krem','krem') if 0 else None
    w('z',3.4,-5,-1,L2,6,'biru','kuning',(),zA=12,zB=11); w('z',-.2,-5,-1,L2,6,'putihk','biru',(),zA=13,zB=12); w('z',1.7,1,5,L2,6,'krem','krem',(),'hijau',None,zA=9,zB=15); w('x',2.2,-4.2,1.7,L1+3,6,'krem','putihk',(),None,None,zA=9,zB=0)
    w('x',2.2,-3.2,.6,0,3,'abu','abu',[(-1.6,.6,0,2.2)],zA=9,zB=16,tabrak=False); halang(2.13,-4.2,2.27,-1.6,0,3)
    w('x',-5,-4.2,7,L2-.2,6,'putihk','biru',[(-2.8,-1.6,L2+1,L2+2.3),(1,2.2,L2+1,L2+2.3)],None,None,zA=0,zB=12); w('x',5,1.7,7,L2-.2,6,'krem','putihk',(),zA=15,zB=0)
    w('z',7,-5,5,L2-.2,6,'krem','putihk',[(-3.9,-2.1,L2+1,L2+2.3),(-.55,.55,L2+.9,L2+2.3),(2.3,3.9,L2+1,L2+2.3)],None,None,zA=10,zB=0); w('z',-4.2,-5,2.2,L2-.2,6,'putihk','krem',[(-.42,.42,L2,L2+H)],None,None,zA=14,zB=10)
    # tembok pagar
    for a in(('x',-5,-12,-4.2),('x',5,-12,-4.2),('z',-12,-5,5)): w(*a,-.1,2.7,'lumut','lumut',(),'bata','bata',zA=8,zB=8,garis=.9)
    w('x',-5,7,13,-.15,1.7,'lumut','lumut',zA=0,zB=0); w('x',5,7,13,-.15,1.7,'lumut','lumut',zA=0,zB=0); w('z',13,-5,5,-.15,1.7,'lumut','lumut',[(-1.3,1.3,-.15,1.7)],zA=0,zB=0)
    halang(-1.3,12.95,1.3,13.05,-1,2)
    ZONA[0]=8; rn=random.Random(4)
    for i in range(150):
        x=rn.uniform(-4.9,4.9); s=(x,2.7,-12+rn.uniform(-.05,.05)) if i%3 else ((-5 if i%2 else 5)+rn.uniform(-.05,.05),2.7,rn.uniform(-11.8,-4.5)); a=rn.random()*6; h=rn.uniform(.03,.10); lempeng([(s[0]-.03*math.cos(a),s[1],s[2]-.03*math.sin(a)),(s[0]+.03*math.cos(a),s[1],s[2]+.03*math.sin(a)),(s[0]+rn.uniform(-.02,.02),s[1]+h,s[2])],'kaca')
    # parapet jemuran
    for a in(('x',-5,-8,-4.2),('x',1,-8,-4.2),('z',-8,-5,1)): w(*a,L2-.2,L2+.85,'semen','semen',([(-2.2,-1.1,L2+.05,L2+.85)] if a[0]=='z' else ()),zA=8,zB=14); 
    halang(-5,-8.07,1,-7.93,L2,L2+2); 
    # atap
    ZONA[0]=0; e=.7; y=6.05; N=[(-5-e,y,7+e+1.6),(5+e,y,7+e+1.6),(5+e,y,-4.2-e),(-5-e,y,-4.2-e)]; r1,r2=(0,8.6,4.2),(0,8.6,-.6)
    for q in((N[0],N[1],r1),(N[1],N[2],r2,r1),(N[2],N[3],r2),(N[3],N[0],r1,r2)): lempeng(q,'genteng'); 
    lempeng([(-5-e,y-.02,-4.2-e),(5+e,y-.02,-4.2-e),(5+e,y-.02,8.9+e*.0),(-5-e,y-.02,8.9)],'plafon'); 
    for x in(-4.8,-1.5,1.5,4.8): kotak((x,1.42,9.05),(.18,2.84,.18),'putihk',.01); halang(x-.12,8.93,x+.12,9.17,0,3)
    kotak((0,2.92,8.1),(10.3,.12,2.35),'putihk'); lempeng([(-5.2,3.0,9.35),(5.2,3.0,9.35),(5.2,3.45,7.0),(-5.2,3.45,7.0)],'genteng')
    ZONA[0]=8
    for x in(-4.7,-2,.75): kotak((x,1.45,-7.85),(.2,2.95,.2),'semen',.01); halang(x-.13,-8,x+.13,-7.7,0,3)
def bukaan():
    H=2.62
    for z,s0,s1,y in((2,1.9,2.75,0),(2,4.4,5.25,0),(2,2.5,3.35,0),(10,4.4,5.25,L2),(10,1.9,2.75,L2),(10,-2.7,-1.85,L2)):
        ZONA[0]=z; x=1 if (z==2 and s0>2) else -1; kusen('x',x,s0,s1,y,H)
    ZONA[0]=2; kusen('z',7,-.6,.6,0,H,'catkayu'); kusen('z',-4.2,-.42,.42,0,H,'catkayu'); ZONA[0]=8; kusen('z',-4.2,3.2,3.95,0,H,'catkayu'); ZONA[0]=10; kusen('z',-4.2,-.42,.42,L2,H,'catkayu')
    for zn,a in((1,('z',7,-3.9,-2.1,1,2.3,1)),(4,('z',7,2.3,3.9,1,2.3,1)),(6,('x',-5,-2.9,-1.7,1.1,2.2,-1)),(3,('x',-5,1,2.2,1,2.3,-1)),(1,('x',-5,4.6,6,1,2.3,-1)),(5,('x',5,1.5,2.7,1,2.3,1)),(13,('x',-5,-2.8,-1.6,L2+1,L2+2.3,-1)),(12,('x',-5,1,2.2,L2+1,L2+2.3,-1)),(11,('z',7,-3.9,-2.1,L2+1,L2+2.3,1)),(10,('z',7,-.55,.55,L2+.9,L2+2.3,1)),(15,('z',7,2.3,3.9,L2+1,L2+2.3,1))): ZONA[0]=zn; jendela(*a)
def tangga():
    ZONA[0]=9; n=16
    for i in range(n): z=-3.2+i*.2375; y=(i+1)*.2; kotak((1.6,y-.02,z+.12),(1.2,.04,.28),'jati',.006); kotak((1.6,y-.12,z+.01),(1.2,.18,.02),'tua')
    lempeng([(1,-.02,-3.2),(2.2,-.02,-3.2),(2.2,3.10,.6),(1,3.10,.6)],'tua')
    pipa([(1.05,.95,-3.25),(1.05,4.15,.55)],.03,'jati',10)
    for i in range(0,n,1): z=-3.2+i*.2375+.12; silinder((1.05,(i+1)*.2,z),(1.05,(i+1)*.2+.86,z),.012,'tua',6,tutup=False)
    silinder((1.05,0,-3.3),(1.05,1.15,-3.3),.05,'jati',12); putar((1.05,1.15,-3.3),[(.05,0),(.065,.03),(.05,.08),(0,.10)],'jati',12)
    ZONA[0]=10; pipa([(1.0,L2+.95,-4.12),(1.0,L2+.95,.6)],.03,'jati',10); kotak((1.0,L2+.06,-1.78),(.06,.05,4.7),'jati')
    for i in range(36): z=-4.05+i*.131; silinder((1.0,L2+.06,z),(1.0,L2+.94,z),.011,'tua',6,tutup=False)
    halang(.95,-4.2,1.05,.6,L2,L2+1)
    # lampu gantung kecil dan pintu kolong
def lampu(c,z,kabel=.35,m='pendar'):
    ZONA[0]=z; x,y,k=c; silinder((x,y+.05,k),(x,y+kabel,k),.004,'hitam',5,tutup=False); silinder((x,y+.03,k),(x,y+.10,k),.017,'hitam',10); putar((x,y,k),[(0,-.045),(.025,-.038),(.034,-.015),(.032,.008),(.018,.032),(.016,.04)],m,14)
def ranjang(m='kbiru',bt=1,kasur=True,l=.95):
    p=1.95
    for x in(-l/2+.03,l/2-.03):
        for z in(-p/2+.03,p/2-.03): kotak((x,.21 if z>0 else .42,z),(.06,.42 if z>0 else .84,.06),'tua',.008)
    kotak((0,.27,0),(l,.10,p),'jati',.01); kotak((0,.60,-p/2+.03),(l-.1,.34,.03),'jati',.01); halang(-l/2,-p/2,l/2,p/2,0,.6)
    if kasur: bantalan((0,.41,.02),(l-.04,.20,p-.08),m,.18)
    for i in range(bt): bantalan(((i-(bt-1)/2)*.42,.55,-p/2+.27),(.46,.13,.32),'kputih',.42,rot=.12)
def lemari(l=.95,t=1.85,d=.52,m='jati',cer=False,buka=False):
    kotak((0,t/2,-d/2+.012),(l,t,.024),m); kotak((-l/2+.012,t/2,0),(.024,t,d),m); kotak((l/2-.012,t/2,0),(.024,t,d),m); kotak((0,t-.012,0),(l,.024,d),m); kotak((0,.05,0),(l,.10,d),m); kotak((0,t+.03,0),(l+.06,.05,d+.05),'tua',.012); halang(-l/2,-d/2,l/2,d/2,0,t)
    if not buka:
        for s in(-1,1):
            kotak((s*l/4,t/2+.03,d/2+.008),(l/2-.012,t-.14,.02),m,.004)
            if cer and s>0: lempeng([(.05,.35,d/2+.021),(l/2-.05,.35,d/2+.021),(l/2-.05,t-.2,d/2+.021),(.05,t-.2,d/2+.021)],'cermin')
            else:
                for i in range(9): kotak((s*l/4,t*.52+i*.075,d/2+.02),(l/2-.14,.018,.012),'tua',0,rot=(.5,0,0))
            silinder((s*.035,t*.48,d/2+.02),(s*.035,t*.48,d/2+.05),.012,'krom',8)
    else: silinder((-l/2,t-.2,0),(l/2,t-.2,0),.012,'krom',8)
def meja(l=.9,d=.5,t=.74,m='jati',laci=False):
    kotak((0,t-.015,0),(l,.03,d),m,.006); halang(-l/2,-d/2,l/2,d/2,0,t)
    for x in(-l/2+.04,l/2-.04):
        for z in(-d/2+.04,d/2-.04): kotak((x,t/2-.015,z),(.045,t-.03,.045),'tua',.005)
    kotak((0,t-.07,0),(l-.1,.08,d-.08),m)
    if laci: kotak((l/4,t-.12,d/2-.02),(l/2-.12,.12,.02),'muda',.004); silinder((l/4,t-.12,d/2),(l/4,t-.12,d/2+.02),.012,'krom',8)
def kursi(m='merahl',t=.45):
    kotak((0,t,0),(.40,.03,.40),m,.012)
    for x in(-.17,.17):
        for z in(-.17,.17): silinder((x*1.12,0,z*1.12),(x,t,z),.016,m,8)
    for x in(-.16,.16): kotak((x,t+.22,-.185),(.03,.42,.025),m,.006)
    for y in(.14,.24,.36): kotak((0,t+y,-.19),(.34,.05,.02),m,.006)
    halang(-.2,-.2,.2,.2,0,.6)
def kursirotan(l=.72):
    kotak((0,.33,0),(l,.05,.6),'rotan',.02); bantalan((0,.41,.02),(l-.08,.12,.54),'kmerah',.3); 
    for s in(-1,1): pipa([(s*l/2,0,.28),(s*l/2,.60,.28),(s*l/2,.62,-.22),(s*l/2,.98,-.32)],.022,'rotan',8); silinder((s*l/2,0,-.27),(s*l/2,.62,-.22),.02,'rotan',8)
    lempeng([(-l/2,.36,-.25),(l/2,.36,-.25),(l/2,.96,-.33),(-l/2,.96,-.33)],'rotan'); pipa([(-l/2,.98,-.32),(l/2,.98,-.32)],.022,'rotan',8); bantalan((0,.62,-.22),(l-.12,.36,.10),'kmerah',.4); halang(-l/2,-.33,l/2,.3,0,.6)
def ember(m='birul',r=.15,t=.27): putar((0,0,0),[(0,.004),(r*.78,.004),(r*.8,.0),(r,t),(r*1.05,t),(r*1.04,t-.02),(r*.96,t-.02),(r*.77,.02),(0,.02)],m,18)
def galon(): putar((0,0,0),[(0,0),(.125,0),(.135,.02),(.135,.10),(.128,.12),(.135,.14),(.135,.24),(.128,.26),(.135,.28),(.12,.34),(.035,.39),(.03,.44),(.0,.44)],'birul',18)
def pot(r=.16,t=.24,daun=7,tinggi=.6,bd=1):
    putar((0,0,0),[(0,0),(r*.7,0),(r,t),(r*1.08,t),(r*1.08,t-.03),(r*.92,t-.03),(r*.9,t-.05),(0,t-.05)],'genteng',16); rn=random.Random(bd)
    for i in range(daun): helai((0,t-.05,0),i/daun*6.28+rn.random(),tinggi*rn.uniform(.7,1.1),.045,rn.uniform(.5,1.1))
def helai(p,a,L,w,lengkung,m='daun',n=8,robek=0):
    V=[];F=[]; ca,sa=math.cos(a),math.sin(a); rn=random.Random(int(a*100)); x=y=0; th=1.35; ds=L/n
    for i in range(n+1):
        t=i/n; b=w*math.sin(min(1,t*1.25+.12)*math.pi)**.6*(1-t**6)
        for s,h in((-1,.25),(0,0),(1,.25)): V.append((p[0]+ca*x-sa*b*s,p[1]+y+abs(s)*b*h*(1-robek*2*t),p[2]+sa*x+ca*b*s))
        x+=math.cos(th)*ds; y+=math.sin(th)*ds; th-=lengkung*2.2/n*(1+t)
    for i in range(n):
        for j in range(2): q=i*3+j; F.append((q,q+1,q+4,q+3))
    return objek('d',V,F,m,True)
def pisang(x,z,t=2.4,bd=1):
    rn=random.Random(bd); zz=ZONA[0]
    for i in range(6): putar((x+.02*math.sin(i),i*t/6,z),[(.13-.012*i,0),(.118-.012*i,t/6)],'batang',12)
    for i in range(9): helai((x,t,z),i*2.4+rn.random()*.5,rn.uniform(1.5,2.1),.27,rn.uniform(.75,1.35),n=14,robek=.8 if i%3==0 else .2)
    halang(x-.14,z-.14,x+.14,z+.14,0,2.2)
def botol(x,y,z,r=.03,t=.22,m='hijaul'): putar((x,y,z),[(0,0),(r,0),(r,t*.6),(r*.4,t*.78),(r*.4,t),(0,t)],m,12)
def gelas(x,y,z,m='kaca'): putar((x,y,z),[(0,.004),(.028,.004),(.034,.11),(.031,.11),(.026,.01),(0,.01)],m,14)
def piring(x,y,z,r=.11,m='putihl'): putar((x,y,z),[(0,.004),(r*.6,.004),(r,.022),(r*.98,.026),(r*.6,.010),(0,.010)],m,18)
def sandal(x,y,z,a,m): 
    with di(x,y,z,a):
        for s in(-1,1): bantalan((s*.055,.012,0),(.09,.022,.25),m,.25,n=6); pipa([(s*.055-.035,.022,.02),(s*.055,.045,-.06),(s*.055+.035,.022,.02)],.006,'hitam',5)
def kipas(): silinder((0,0,0),(0,.02,0),.15,'putihl',18); silinder((0,.02,0),(0,.95,0),.016,'krom',8); putar((0,.95,-.02),[(.05,-.05),(.07,0),(.05,.05)],'birul',12); [pipa([(math.cos(a)*.2,1+math.sin(a)*.2,.08),(math.cos(a+.35)*.2,1+math.sin(a+.35)*.2,.08)],.004,'krom',4) for a in np.arange(0,6.28,.35)]; [pipa([(0,1,.10),(math.cos(a)*.2,1+math.sin(a)*.2,.08)],.0025,'krom',4) for a in np.arange(0,6.28,.35)]; [lempeng([(0,1,.05),(math.cos(a)*.17,1+math.sin(a)*.17,.03),(math.cos(a+.8)*.16,1+math.sin(a+.8)*.16,.07)],'birul') for a in(0,2.1,4.2)]
def tamu():
    ZONA[0]=1
    with di(-4.45,0,5.6,90): kursirotan(1.5)
    with di(-3.1,0,3.95,0): kursirotan(.75)
    with di(-3.2,0,5.4,0): meja(.9,.5,.42,'jati'); piring(.1,.42,0); gelas(-.2,.42,.08); gelas(-.05,.42,-.12); dk((.28,.425,.05),'y+',.2,.28,'koran',.3)
    with di(-1.95,0,3.72,0): meja(.95,.42,.62,'tua'); kotak((0,.85,0),(.62,.46,.38),'hitam',.03); dk((-.05,.87,.194),'z+',.44,.33,'tv'); silinder((.22,.96,.19),(.22,.96,.21),.018,'krom',10); silinder((.22,.90,.19),(.22,.90,.21),.018,'krom',10); pipa([(0,1.08,0),(-.25,1.45,-.05)],.003,'krom',5); pipa([(0,1.08,0),(.22,1.5,-.05)],.003,'krom',5)
    dk((-3.9,1.75,3.475),'z+',.9,.6,'keluarga'); kotak((-3.9,1.75,3.472),(.98,.68,.02),'tua'); dk((-3.9,1.75,3.485),'z+',.9,.6,'keluarga')
    with di(-1.35,0,6.65,180): kotak((0,1.05,0),(.42,.03,.5),'tua',.005) if 0 else None
    with di(-1.32,0,3.95,0): pass
    ZONA[0]=1; kain((-3.95,0,6.86),(-3.3,0,6.86),.8,2.4,'kcoklat',.035); kain((-2.7,0,6.86),(-2.05,0,6.86),.8,2.4,'kcoklat',.035,fase=2); silinder((-4.05,2.42,6.86),(-1.95,2.42,6.86),.012,'tua',8); kain((-4.86,0,4.5),(-4.86,0,5.0),.8,2.4,'kcoklat',.03); silinder((-4.86,2.42,4.4),(-4.86,2.42,6.1),.012,'tua',8)
    with di(-1.25,0,6.72,0): pot(.17,.3,9,.85,3)
    lempeng([(-4,.006,4.9),(-4,.006,6.2),(-2.3,.006,6.2),(-2.3,.006,4.9)],'kmerah')
def lorong1():
    ZONA[0]=2
    # rak kunci 36 kait
    kotak((-.915,1.55,3.0),(.02,.62,.62),'tua',.006); kotak((-.90,1.55,3.0),(.012,.56,.56),'khijau')
    for i in range(36): y=1.79-(i//6)*.095; z=2.76+(i%6)*.095; silinder((-.895,y,z),(-.872,y+.006,z),.003,'krom',5)
    # meja buku tamu
    with di(-.70,0,6.35,90): meja(.7,.42,.78,'jati',True); lempeng([(-.16,.786,-.10),(-.16,.786,.12),(.16,.786,.12),(.16,.786,-.10)],'kertas'); 
    dk((-.915,1.55,6.35),'x+',.36,.46,'aturan',.02)
    with di(.86,0,6.2,-90): kotak((0,.30,0),(.9,.60,.22),'muda',.004); [kotak((0,.12+.17*i,.02),(.84,.012,.24),'tua') for i in range(3)]; halang(-.45,-.12,.45,.12,0,.6)
    for i,(x,z,a,m) in enumerate(((.55,6.0,80,'birul'),(.5,6.35,100,'hijaul'),(.86,.0,0,'merahl'))[:2]): sandal(x,0,z,a,m)
    for i,m in enumerate(('merahl','hitam','kcoklat','birul','hijaul','oranye')): 
        with di(.84,.14+.17*(i//2)+.0,5.95+(i%2)*.42,90): 
            for s in(-1,1): bantalan((s*.055,.012,0),(.09,.03,.22),m,.25,n=5)
    dk((.915,1.70,2.0),'x-',.34,.34,'jam'); dk((-.915,1.5,-.9),'x+',.36,.48,'kalender',-.03); dk((-.915,1.7,.6),'x+',.42,.42,'foto2'); dk((.915,1.6,3.95),'x-',.3,.4,'pln',.04)
    dk((-.918,1.4,-3.4),'x+',1.1,1.3,'noda1'); dk((.918,2.2,-1.4),'x-',1.6,1.4,'noda2'); dk((-.918,2.3,1.2),'x+',1.4,1.1,'retak')
    with di(.80,0,-2.0,0) if 0 else di(.78,0,1.3,0): pot(.13,.22,6,.5,8)
    for x,z,k in((1-.075,4.82,'k2'),(1-.075,2.92,'k3')): pass
def kamar1(): # Bu Lastri
    ZONA[0]=3
    with di(-3.9,0,1.3,0): ranjang('kputih',2,l=1.45); 
    for x in(-4.6,-3.2):
        for z in(.35,2.25): silinder((x,.4,z),(x,2.05,z),.02,'tua',8)
    pipa([(-4.6,2.05,.35),(-3.2,2.05,.35),(-3.2,2.05,2.25),(-4.6,2.05,2.25),(-4.6,2.05,.35)],.016,'tua',8); kain((-4.6,0,.33),(-3.2,0,.33),.45,2.05,'kputih',.03); kain((-4.62,0,.4),(-4.62,0,2.2),.45,2.05,'kputih',.03,fase=1); kain((-3.18,0,.4),(-3.18,0,.75),.45,2.05,'kputih',.05,fase=2)
    with di(-1.75,0,.12,0): lemari(1.1,2.0,.55,'tua',True)
    with di(-2.7,0,3.08,180): meja(1.0,.42,.72,'tua',True); lempeng([(.38,.80,-.18),(-.38,.80,-.18),(-.38,1.55,-.16),(.38,1.55,-.16)][::-1],'cermin'); kotak((0,1.18,-.195),(.84,.82,.02),'tua',.01); botol(.3,.72,.05,.018,.10,'merahl'); botol(.36,.72,-.02,.02,.08,'krom'); dk((-.25,.725,.05),'y+',.16,.20,'surat',.3)
    with di(-1.45,0,3.0,200): kursi('tua')
    dk((-4.9,1.8,.6) if 0 else (-2.0,1.75,-.12),'z+',.36,.44,'foto3'); kain((-4.86,0,.9),(-4.86,0,1.4),.8,2.4,'kmerah',.03); kain((-4.86,0,1.8),(-4.86,0,2.3),.8,2.4,'kmerah',.03,fase=3)
def kamar2(): # Wening
    ZONA[0]=4
    with di(4.35,0,5.9,0): ranjang('kabu',0)
    with di(2.0,0,3.98,0): lemari(.9,1.8,.5,'muda')
    with di(3.4,0,4.02,0): meja(1.1,.5,.74,'jati'); kotak((-.15,.83,0),(.36,.15,.24),'hitam',.012); [silinder((-.15+s*.09,.83,.12),(-.15+s*.09,.83,.128),.045,'krom',16) for s in(-1,1)]; [kotak((.25+.012*i,.765+.018*i,-.02),(.11,.016,.07),('kputih','kmerah','kbiru')[i%3],.002,rot=(0,.1*i,0)) for i in range(5)]; dk((.3,.745,.14),'y+',.2,.28,'naskah',.2); silinder((.48,.74,-.12),(.48,1.1,-.12),.008,'krom',6); silinder((.48,1.1,-.12),(.42,1.16,-.05),.022,'hitam',10)
    with di(3.35,0,4.6,190): kursi('birul')
    dk((4.92,1.55,4.6),'x-',.6,.85,'teater'); dk((1.08,1.6,6.2),'x+',.5,.7,'band',.03); dk((1.078,1.2,5.8),'x+',1.3,1.5,'noda2'); kain((2.25,0,6.86),(2.75,0,6.86),.8,2.4,'khijau',.03); 
    with di(1.45,0,6.6,0): [bantalan((.02*i,.10+.14*i,.01*i),(.42,.16,.34),m,.35,rot=.2*i) for i,m in enumerate(('kputih','kcoklat','kputih'))]
def kamar3(): # Sari
    ZONA[0]=5
    with di(4.3,0,1.75,0): ranjang('kmerah',1)
    with di(2.2,0,.92,0): lemari(.85,1.75,.5,'putihl')
    with di(2.6,0,3.38,180): meja(1.0,.5,.74,'muda',True); [kotak((-.36+.035*i,.84,-.12),(.03,.20+.02*(i%3),.15),('kmerah','kbiru','khijau','kcoklat')[i%4]) for i in range(8)]; kotak((.15,.75,.05),(.32,.02,.22),'abu' if 0 else 'krom',.005); lempeng([(-.01,.76,-.06),(.31,.76,-.06),(.31,.97,-.10),(-.01,.97,-.10)],'hitam')
    with di(2.55,0,2.8,10): kursi('oranye')
    with di(4.6,0,3.3,200): kipas()
    dk((3.6,1.7,3.62),'z-',.5,.7,'band'); kain((4.86,0,1.4),(4.86,0,1.9),.8,2.4,'kmerah',.03); kain((4.86,0,2.35),(4.86,0,2.8),.8,2.4,'kmerah',.03,fase=1); dk((1.08,1.5,1.4),'x+',.42,.42,'foto2')
def dapur():
    ZONA[0]=6
    kotak((-4.68,.42,-2.3),(.60,.84,3.2),'keramik'); halang(-5,-3.9,-4.38,-.7,0,.9); kotak((-4.68,.86,-2.3),(.64,.05,3.24),'semen',.008)
    with di(-4.65,.885,-1.35,90): kotak((0,.06,0),(.66,.10,.36),'krom',.012); [putar((s*.17,.11,0),[(.05,0),(.05,.012),(.035,.02),(0,.02)],'hitam',14) for s in(-1,1)]; [silinder((s*.17,.05,.18),(s*.17,.05,.20),.018,'hitam',10) for s in(-1,1)]
    putar((-4.65,1.02,-1.18),[(0,0),(.09,.01),(.15,.06),(.17,.09),(.165,.09),(.14,.06),(0,.02)],'hitam',18)
    with di(-4.72,.885,-2.9,90): kotak((0,-.03,0),(.5,.10,.4),'krom',.01)
    pipa([(-4.93,.95,-2.9),(-4.93,1.18,-2.9),(-4.75,1.18,-2.9)],.012,'krom',8)
    with di(-4.7,0,-.45,90): putar((0,0,0),[(0,0),(.13,0),(.14,.03),(.14,.20),(.10,.26),(.05,.28),(.05,.34),(0,.34)],'hijaul',18)
    kotak((-4.88,1.75,-3.3),(.22,.03,1.2),'tua'); [piring(-4.88,1.77+.02*i,-3.55) for i in range(5)]; [gelas(-4.88,1.765,-3.1+.09*i) for i in range(4)]
    with di(-1.42,0,-.55,-90): kotak((0,.62,0),(.55,1.24,.55),'putihl',.03); kotak((0,.80,.28),(.53,.82,.03),'putihl',.012); kotak((0,.20,.28),(.53,.36,.03),'putihl',.012); dk((0,.9,.298),'z+',.3,.3,'kulkas'); kotak((-.22,.75,.31),(.02,.24,.025),'krom',.005); halang(-.28,-.28,.28,.3,0,1.2)
    with di(-2.9,0,-2.3,0): meja(1.3,.75,.75,'jati'); piring(-.3,.75,.1); piring(.3,.75,-.1); gelas(.1,.75,.15); lempeng([(-.66,.757,-.38),(-.66,.757,.38),(.66,.757,.38),(.66,.757,-.38)],'kmerah')
    with di(-2.9,0,-1.65,180): kursi('hijaul')
    with di(-3.3,0,-2.95,8): kursi('hijaul')
    with di(-1.3,0,-3.75,0): galon()
    with di(-1.65,0,-3.8,0): galon()
    with di(-4.1,0,-3.85,0): ember('merahl')
    dk((-2.9,1.6,-4.12),'z+',.5,.5,'koran',.03); dk((-3.8,1.9,-4.118),'z+',1.4,1.4,'noda1'); kotak((-1.12,1.45,-3.5),(.05,.04,.9),'tua'); [silinder((-1.17,1.12,-3.8+.17*i),(-1.15,1.44,-3.8+.17*i),.012,'krom',6) for i in range(4)]
    dk((-2.1,.9,-4.118),'z+',.9,1.6,'bw')
def mandi():
    ZONA[0]=7
    kotak((4.45,.40,-3.55),(1.0,.80,1.2),'keramikb',buang=('+y',)); kotak((4.45,.62,-3.55),(.82,.02,1.02),'air'); [kotak((4.45+a,.78,-3.55+b),(c,.05,d),'keramik') for a,b,c,d in((0,-.555,1.0,.09),(0,.555,1.0,.09),(-.455,0,.09,1.2),(.455,0,.09,1.2))]; halang(3.95,-4.15,5,-2.95,0,.8)
    pipa([(4.9,1.35,-3.6),(4.72,1.35,-3.6),(4.72,1.25,-3.6)],.014,'krom',8); kotak((3.0,.06,-2.0),(.55,.12,.75),'putihl',.05); kotak((3.0,.121,-1.95),(.22,.01,.38),'hitam',.004)
    with di(3.7,0,-2.2,0): ember('merahl')
    with di(4.05,.78,-3.0,30): putar((0,.02,0),[(0,0),(.06,0),(.075,.11),(.07,.11),(.055,.01),(0,.01)],'merahl',14); pipa([(.07,.10,0),(.22,.12,0)],.012,'merahl',6)
    lempeng([(2.28,1.25,-3.6),(2.28,1.25,-3.1),(2.28,1.75,-3.1),(2.28,1.75,-3.6)][::-1],'cermin'); kotak((2.36,1.2,-3.35),(.14,.02,.5),'putihl'); dk((3.4,1.6,-1.675),'z-',1.3,1.3,'noda2'); dk((4.92,2.1,-2.5),'x-',1.4,1.2,'noda1')
def gudang():
    ZONA[0]=16
    with di(4.45,0,-.1,0): ranjang('kcoklat',1,l=.85)
    with di(2.75,0,.32,180): lemari(.8,1.6,.45,'tua',buka=True)
    with di(3.55,0,-1.32,0): meja(.8,.42,.7,'tua'); 
    for i,(x,z,s) in enumerate(((2.55,-1.3,.36),(2.6,-.95,.32),(4.7,-1.3,.4))): kotak((x,s/2,z),(s,s,s*.9),'kardus',.004,rot=(0,.2*i,0))
    kotak((2.58,.36+.14,-1.28),(.30,.28,.28),'kardus',.004,rot=(0,.4,0)); halang(2.35,-1.55,2.8,-.75,0,.6)
    dk((4.92,1.4,-.1),'x-',.6,.9,'garis') if 0 else None; dk((1.08,1.05,-1.0) if 0 else (2.128,1.0,.32),'x-',.5,.9,'garis') if 0 else None
    ZONA[0]=9; dk((1.78,1.0,.525),'z-',.5,1.0,'garis'); ZONA[0]=16
    kotak((4.93,1.5,-.9),(.05,.5,.36),'karat',.006); [kotak((4.89,1.62-.12*i,-.9),(.03,.07,.20),'hitam',.004) for i in range(3)]
    with di(3.3,0,.3,0): bantalan((0,.12,0),(.5,.22,.36),'kcoklat',.4)
def belakang():
    ZONA[0]=8
    c=(3.1,0,-9.2); n=28; [kotak((c[0]+math.cos(a)*.72,.36,c[2]+math.sin(a)*.72),(.17,.82,.17),'bata',.02,rot=(0,-a,0)) for a in np.arange(0,6.28,6.2832/n)]; putar((c[0],.76,c[2]),[(.58,0),(.58,.06),(.86,.06),(.86,0)],'semen',28); putar((c[0],-3.4,c[2]),[(.62,4.2),(.62,0)],'bata',24); silinder((c[0],-2.6,c[2]),(c[0],-2.58,c[2]),.62,'air',24); halang(c[0]-.85,c[2]-.85,c[0]+.85,c[2]+.85,0,1.2)
    for s in(-1,1): kotak((c[0]+s*.86,1.05,c[2]),(.12,2.1,.12),'tua',.01)
    silinder((c[0]-.95,2.0,c[2]),(c[0]+.95,2.0,c[2]),.05,'tua',10); putar((c[0],1.86,c[2]) if 0 else (c[0],1.90,c[2]),[(.02,0),(.02,.02)],'besi',8); silinder((c[0],2.0,c[2]),(c[0],1.3,c[2]),.008,'kcoklat',5)
    with di(c[0],1.05,c[2],0): ember('karat',.13,.24)
    pisang(-3.9,-10.9,2.5,1); pisang(-3.1,-11.4,2.0,2); pisang(4.3,-11.2,2.6,3); pisang(-4.5,-9.9,1.8,4); pisang(1.0,-11.5,2.3,5); rn=random.Random(7)
    for i in range(110):
        x,z=rn.uniform(-4.8,4.8),rn.uniform(-11.8,-8.1)
        if math.hypot(x-3.1,z+9.2)<1.1: continue
        for k in range(3): helai((x+rn.uniform(-.05,.05),-.05,z+rn.uniform(-.05,.05)),rn.random()*6.3,rn.uniform(.15,.38),.012,rn.uniform(.3,1.2),n=4)
    kotak((-4.45,.36,-6.4),(.9,.10,1.6),'semen',.01); [kotak((-4.45,.16,z),(.8,.32,.12),'semen') for z in(-7.0,-5.8)]; halang(-4.95,-7.25,-3.95,-5.55,0,.5)
    with di(-4.45,.41,-6.0,0): putar((0,0,0),[(0,.0),(.25,0),(.32,.16),(.30,.16),(.24,.02),(0,.02)],'hijaul',20)
    with di(-3.6,0,-5.3,0): ember('birul',.18,.30)
    pipa([(-4.9,.6,-6.8),(-4.9,1.0,-6.8),(-4.7,1.0,-6.8)],.014,'karat',8)
    silinder((-2.6,1.7,-7.8),(.7,1.7,-7.8),.004,'hitam',4); kain((-1.9,0,-7.8),(-1.1,0,-7.8),.9,1.7,'kabu',.02)
    with di(1.7,0,-4.6,0): kotak((0,.5,0),(.7,1.0,.35),'karat',.01) ; halang(1.35,-4.8,2.05,-4.4,0,1)
    # kentongan
    silinder((.62,1.35,-7.72),(.62,1.95,-7.72),.07,'muda',14); kotak((.62,1.65,-7.645),(.022,.38,.03),'hitam')
    lempeng([(-.6,.0,-4.9),(-.6,.0,-4.4),(.6,.0,-4.4),(.6,.0,-4.9)],'rotan')
def jemuran():
    ZONA[0]=14; y=L2
    for x in(-4.4,-1.6,.6):
        for z in(-7.2,-5.0): silinder((x,y,z),(x,y+1.95,z),.025,'karat',8)
    for z in(-7.2,-5.0): kotak((-1.9,y+1.95,z),(5.1,.04,.04),'karat')
    for z in(-6.9,-6.3,-5.7,-5.2): silinder((-4.4,y+1.93,z),(.6,y+1.93,z),.003,'hitam',4)
    for i,(x0,x1,z,h,m) in enumerate(((-4.1,-2.6,-6.9,1.45,'kputih'),(-2.3,-1.3,-6.9,.75,'kbiru'),(-.9,.3,-6.3,1.35,'kputih'),(-3.6,-2.9,-6.3,.7,'kmerah'),(-4.2,-3.3,-5.7,.9,'kabu'),(-1.7,-.6,-5.7,1.0,'kcoklat'))): kain((x0,0,z),(x1,0,z),y+1.93-h,y+1.93,m,.035,n=40,fase=i*1.7,bawah=.03,lipat=15)
    kotak((-4.3,y+.45,-4.75) if 0 else (.35,y+.5,-7.4),(.9,1.0,.9),'besi',buang=()) if 0 else None
    for a in(-.4,.4):
        for b in(-.4,.4): silinder((-4.35+a,y,-7.35+b) if 0 else (.35+a*.9,y,-7.35+b*.9),(.35+a*.9,y+.9,-7.35+b*.9),.025,'karat',6)
    putar((.35,y+.9,-7.35),[(0,0),(.42,0),(.44,.05),(.44,.25),(.425,.28),(.44,.31),(.44,.55),(.425,.58),(.44,.61),(.44,.85),(.30,1.0),(.16,1.04),(.16,1.10),(0,1.10)],'oranye',24); halang(-.1,-7.8,.8,-6.9,y,y+2)
    with di(-3.6,y,-4.7,0): ember('hijaul',.2,.22)
    kotak((-1.9,y+.02,-7.8),(.5,.03,.12),'semen',0,rot=(0,.4,.2)); kotak((-1.4,y+.03,-7.6),(.14,.09,.10),'semen',0,rot=(.3,.9,.2)); kotak((-2.1,y+.03,-7.55),(.10,.07,.12),'semen',0,rot=(.1,.3,.5))
def lorong2():
    ZONA[0]=10; dk((-.918,L2+1.5,.6),'x+',.5,.5,'foto2',.02); dk((.918,L2+1.45,3.0),'x-',.3,.42,'kalender'); dk((-.918,L2+2.0,-3.2),'x+',1.2,1.0,'noda1'); dk((-.918,L2+1.9,3.4),'x+',1.4,1.3,'retak')
    with di(-.72,L2,6.6,0): pot(.14,.24,7,.55,11)
    with di(.72,L2,6.55,-90): kursi('tua')
    kain((-.62,0,6.86),(-.2,0,6.86),L2+.8,L2+2.4,'kputih',.03); kain((.2,0,6.86),(.62,0,6.86),L2+.8,L2+2.4,'kputih',.03,fase=2)
    with di(-.8,L2,-3.6,0): galon()
def kamar4(): # Togar
    ZONA[0]=11; y=L2
    with di(-4.35,y,5.9,0): ranjang('kbiru',1)
    with di(-2.2,y,3.68,0): lemari(.95,1.85,.52,'jati')
    with di(-3.6,y,3.72,0): meja(1.0,.5,.74,'tua'); kotak((0,.86,-.05),(.42,.22,.16),'hitam',.01); dk((0,.86,.031),'z+',.40,.20,'radio'); botol(.35,.74,.05); botol(.42,.74,-.04,.03,.24,'kcoklat')
    with di(-1.5,y,6.5,220): kipas()
    dk((-4.92,1.6+y,4.5),'x+',.5,.7,'band'); dk((-1.08,1.6+y,6.2),'x-',.5,.7,'teater'); kotak((-3.0,y+.12,6.6),(.5,.24,.35),'kardus',.004); [kain((-4.0+.9*k,0,6.86),(-3.6+.9*k,0,6.86),y+.8,y+2.4,'kbiru',.03,fase=k) for k in(0,2)]
def kamar5(): # kamar pemain
    ZONA[0]=12; y=L2
    with di(-4.35,y,.95,0): ranjang('khijau',1)
    with di(-2.0,y,.10,0): lemari(.95,1.85,.52,'jati')
    with di(-3.0,y,3.12,180): meja(1.1,.5,.74,'jati',True); dk((.3,.745,.05),'y+',.2,.28,'logbuku',-.2); gelas(-.35,.74,.0); kotak((-.05,.75,.08),(.24,.018,.17),'kbiru',.003,rot=(0,.3,0))
    with di(-3.05,y,2.55,175): kursi('birul')
    kotak((-1.5,y+.22,3.05),(.55,.44,.34),'kcoklat',.05); kotak((-1.5,y+.47,3.05),(.18,.04,.04),'hitam',.01); halang(-1.8,2.85,-1.2,3.25,y,y+.5)
    kain((-4.86,0,.9),(-4.86,0,1.35),y+.8,y+2.4,'khijau',.03); kain((-4.86,0,1.85),(-4.86,0,2.3),y+.8,y+2.4,'khijau',.03,fase=1); dk((-3.9,1.7+y,-.118),'z+',.36,.48,'kalender'); dk((-1.08,y+1.9,.6),'x-',1.2,1.2,'noda2')
def kamar6(): # Yohanes
    ZONA[0]=13; y=L2
    with di(-4.35,y,-2.2,0): ranjang('kputih',2)
    bantalan((-4.3,y+.56,-1.9),(1.0,.10,1.5),'kputih',.5,rot=.1)
    with di(-3.5,y,-2.95,0): meja(.5,.4,.55,'tua'); gelas(-.1,.55,.05); botol(.08,.55,-.06,.022,.09,'kcoklat'); botol(.15,.55,.02,.022,.08,'putihl'); dk((.02,.556,.12),'y+',.14,.18,'suhu',.2)
    with di(-2.2,y,-3.88,0): lemari(.95,1.85,.52,'tua')
    with di(-3.55,y,-1.3,0): ember('merahl',.16,.26)
    with di(-1.7,y,-.5,180): meja(.8,.42,.72,'jati'); dk((.1,.725,.02),'y+',.22,.16,'surat',-.3); dk((-.2,.726,-.04),'y+',.16,.22,'resep',.2)
    dk((-3.2,y+1.6,-.28),'z-',.9,.45,'peta',.02); kain((-4.86,0,-2.9),(-4.86,0,-2.35),y+.8,y+2.4,'kcoklat',.03); kain((-4.86,0,-2.2),(-4.86,0,-1.5),y+.8,y+2.4,'kcoklat',.03,fase=1); dk((-4.92,y+.9,-3.4),'x+',1.2,1.4,'noda1')
def kamar36():
    ZONA[0]=15; y=L2
    with di(4.2,y,3.0,0): ranjang('kmerah',1)
    with di(3.0,y,1.98,0): lemari(1.0,1.9,.52,'putihl',True)
    with di(3.1,y,4.6,0): meja(1.0,.6,.74,'tua'); lempeng([(-.22,.748,-.15),(-.22,.748,.17),(.22,.748,.17),(.22,.748,-.15)],'kertas'); silinder((-.38,.74,-.15),(-.38,.86,-.15),.018,'kputih',10); putar((-.38,.74,-.15),[(0,0),(.05,.0),(.055,.01),(0,.01)],'krom',12)
    dk((4.92,y+1.5,5.2),'x-',2.7,.9,'nama35'); rn=random.Random(3); ws=('merahl','hitam','kcoklat','birul','hijaul','oranye','putihl','kabu')
    for i in range(35): sandal(1.35+(i%12)*.27 if i<12 else (1.35+(i%12)*.27),y,6.6-(i//12)*.38,rn.uniform(-14,14)+180,rn.choice(ws))
    kain((2.25,0,6.86),(2.9,0,6.86),y+.8,y+2.4,'kputih',.03); kain((3.3,0,6.86),(3.95,0,6.86),y+.8,y+2.4,'kputih',.03,fase=2); dk((1.6,y+1.7,1.78),'z+',.5,.5,'gambar')
def depan():
    ZONA[0]=0
    kotak((0,3.72,7.12),(2.7,.62,.06),'tua',.01); dk((0,3.72,7.155),'z+',2.5,.5,'papan')
    with di(-3.0,0,8.0,0): kotak((0,.42,0),(1.6,.05,.42),'jati',.008); [kotak((x,.2,0),(.06,.40,.36),'tua') for x in(-.65,.65)]; halang(-.8,-.22,.8,.22,0,.45)
    for i,(x,z) in enumerate(((-4.5,8.7),(-4.0,8.85),(4.5,8.7),(3.9,8.8),(4.6,8.0),(1.0,8.85))): 
        with di(x,0,z,0): pot(.15,.24,8,.6,20+i)
    for s in(-1,1):
        kotak((s*1.36,.95,13),(.24,2.2,.24),'semen',.01)
        for i in range(8): silinder((s*(.08+.155*i),-.05,13),(s*(.08+.155*i),1.65,13),.012,'besi',6)
        for h in(.1,.9,1.6): kotak((s*.62,h,13),(1.22,.035,.03),'besi')
    kotak((2.2,1.0,12.9),(.3,.22,.18),'merahl',.01); silinder((2.2,-.1,12.9),(2.2,.9,12.9),.025,'besi',8); rn=random.Random(9)
    for i in range(70):
        x,z=rn.choice((-1,1))*rn.uniform(1.2,4.8),rn.uniform(9.5,12.7)
        for k in range(3): helai((x+rn.uniform(-.05,.05),-.12,z+rn.uniform(-.05,.05)),rn.random()*6.3,rn.uniform(.12,.3),.011,rn.uniform(.3,1.2),n=4)
    pisang(4.2,11.6,2.2,31)
    silinder((-6.5,-.1,15),(-6.5,6,15),.07,'besi',10); pipa([(-6.5,6,15),(-5.4,6.3,15)],.04,'besi',8)
LAMPU={9:[(1.6,L2+2.45,1.15)],2:[(0,2.62,4.9),(0,2.62,-1.6)],1:[(-3,2.55,5.3)],6:[(-2.9,2.5,-2.2)],7:[(3.5,2.5,-2.7)],8:[(-1.6,2.55,-6.0)],10:[(0,L2+2.42,4.2),(0,L2+2.42,-2.2)],0:[(0,2.55,8.2)],16:[(3.6,2.5,-.5)],3:[(-2.9,2.55,1.8)],4:[(3.0,2.55,5.3)],5:[(3.0,2.55,2.2)],11:[(-3,L2+2.35,5.2)],12:[(-3,L2+2.35,1.7)],13:[(-3,L2+2.35,-2.2)],15:[(3.0,L2+2.35,4.6)]}
KAMAR={3,4,5,11,12,13,15}
# ---- benda bergerak
def pintu(): # engsel di x=0, daun ke +x, tinggi 2.05, lebar .75
    kotak((.375,1.025,0),(.74,2.04,.04),'jati',.004)
    for y,h in((.48,.62),(1.40,.90)):
        for s in(-1,1): kotak((.375,y,s*.021),(.52,h,.012),'tua',.006); kotak((.375,y,s*.026),(.44,h-.08,.012),'jati',.008)
    for s in(-1,1): silinder((.67,1.0,s*.02),(.67,1.0,s*.06),.012,'krom',8); kotak((.63,1.0,s*.065),(.11,.018,.014),'krom',.004); kotak((.67,.97,s*.022),(.04,.16,.006),'krom',.002)
def pintucat():
    kotak((.375,1.025,0),(.74,2.04,.035),'catkayu',.004); [kotak((.375,.18+.24*i,s*.02),(.66,.02,.01),'catkayu') for i in range(9) for s in(-1,1)]; [silinder((.67,1.0,s*.02),(.67,1.0,s*.06),.016,'karat',8) for s in(-1,1)]
def pintukecil(): kotak((.36,.76,0),(.71,1.50,.03),'muda',.004); [kotak((.36,y,.02),(.62,.05,.015),'tua',.004) for y in(.25,1.25)]; silinder((.64,.8,.015),(.64,.8,.05),.014,'krom',8)
def radio(): # tape perekam
    kotak((0,.075,0),(.36,.15,.10),'hitam',.012); [silinder((s*.10,.07,.05),(s*.10,.07,.056),.05,'krom',18) for s in(-1,1)]; kotak((0,.10,.052),(.11,.05,.006),'kaca'); [kotak((-.04+.02*i,.157,.02),(.016,.01,.03),'putihl') for i in range(5)]; pipa([(-.15,.15,0),(-.15,.20,0),(.15,.20,0),(.15,.15,0)],.007,'krom',6)
def kaset(): kotak((0,.006,0),(.10,.012,.064),'putihl',.002); dk((0,.0125,0),'y+',.092,.056,'lbkaset')
def kertas(): lempeng([(-.10,.002,-.14),(-.10,.002,.14),(.10,.002,.14),(.10,.002,-.14)],'kertas')
def toples(): putar((0,0,0),[(0,0),(.055,0),(.06,.02),(.06,.13),(.048,.15),(.048,.17),(0,.17)],'kaca',16); [silinder((.02*math.cos(i*2.4),.006+.006*i,.02*math.sin(i*2.4)),(.02*math.cos(i*2.4),.010+.006*i,.02*math.sin(i*2.4)),.016,'krom' if i%2 else 'karat',10) for i in range(12)]
def gelasair(): gelas(0,0,0); silinder((0,.012,0),(0,.085,0),.027,'air',14)
def kunci(): silinder((0,.004,0),(0,.008,0),.018,'krom',12); kotak((.045,.006,0),(.06,.004,.008),'krom'); kotak((.066,.006,.008),(.006,.004,.012),'krom'); kotak((-.05,.006,0),(.05,.006,.03),'merahl',.004)
def plat(): kotak((0,0,0),(.42,.30,.02),'birul',.012); dk((0,0,.0112),'z+',.38,.26,'plat12')
def lilin(): silinder((0,0,0),(0,.13,0),.018,'kputih',12); putar((0,0,0),[(0,0),(.05,0),(.056,.012),(0,.012)],'krom',14); silinder((0,.13,0),(0,.145,0),.002,'hitam',4)
def api(): putar((0,0,0),[(0,-.012),(.008,-.004),(.010,.008),(.005,.026),(0,.042)],'pendar',10)
def senter(): silinder((0,0,0),(0,0,.16),.018,'hitam',12); silinder((0,0,.16),(0,0,.20),.018,'hitam',12,r2=.028)
def bolabekel(): putar((0,.03,0),[(0,-.03),(.02,-.022),(.03,0),(.02,.022),(0,.03)],'merahl',14)
def hp(): kotak((0,0,0),(.072,.15,.009),'hitam',.004); lempeng([(-.032,-.068,.0052),(.032,-.068,.0052),(.032,.068,.0052),(-.032,.068,.0052)],'dekal',[(D['kaca'][0]/8+.002,1-(D['kaca'][1]+1)/8+.002),((D['kaca'][0]+1)/8-.002,1-(D['kaca'][1]+1)/8+.002),((D['kaca'][0]+1)/8-.002,1-D['kaca'][1]/8-.002),(D['kaca'][0]/8+.002,1-D['kaca'][1]/8-.002)])
def ubi(): [bantalan((.05*i-.05,.03,.02*(i%2)),(.11,.05,.05),'kcoklat',.6,rot=.5*i,n=6) for i in range(3)]; piring(0,0,0,.12,'hijaul')
def seprai(): kain((-.55,0,0),(.55,0,0),-1.45,0,'kputih',.04,n=40,fase=.6,bawah=.04,lipat=13)
def kursitamu(): kursi('tua')
def tutupsumur(): silinder((0,0,0),(0,.03,0),.72,'tua',20); kotak((0,.045,0),(1.2,.03,.09),'tua')
def tembok36(): # bekas pintu yang ditembok, titik asal di tengah bawah, menghadap -x
    kotak((0,.56,0),(.15,1.12,.86),'hijau'); kotak((0,1.87,0),(.15,1.50,.86),'krem'); dk((-.078,1.10,0),'x-',1.02,2.28,'cat36')
def kusen36(): kusen('x',0,-.425,.425,0,2.62)
def saklar(): kotak((0,0,0),(.08,.12,.015),'putihl',.004); kotak((0,.01,.01),(.03,.045,.012),'putihk' if 0 else 'krom',.003)
SEMUA={'pintu':pintu,'pintucat':pintucat,'pintukecil':pintukecil,'radio':radio,'kaset':kaset,'kertas':kertas,'toples':toples,'gelasair':gelasair,'kunci':kunci,'plat':plat,'lilin':lilin,'api':api,'senter':senter,'bolabekel':bolabekel,'hp':hp,'ubi':ubi,'seprai':seprai,'tutupsumur':tutupsumur,'tembok36':tembok36,'kusen36':kusen36}
def bangun():
    kulit(); bukaan(); tangga()
    for f in(tamu,lorong1,kamar1,kamar2,kamar3,dapur,mandi,gudang,belakang,jemuran,lorong2,kamar4,kamar5,kamar6,kamar36,depan): f()
    for z,l in LAMPU.items():
        for c in l: lampu(c,z)
def benda():
    for k,f in SEMUA.items(): KOL[0]=k; ZONA[0]=0; f()
    KOL[0]='statis'
