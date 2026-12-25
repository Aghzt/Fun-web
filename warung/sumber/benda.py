# benda.py [bagian/dari] : semua benda kecil (makanan, alat masak, perabot). Satuan sama dengan karakter.
import sys,os,json; from sdf import *; import bpy; from mathutils.bvhtree import BVHTree; from mathutils import Vector
PI=np.pi; X=lambda p:p[...,0]; Y=lambda p:p[...,1]; Z=lambda p:p[...,2]; rs=np.random.RandomState
W=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)])/255.
KUL,KAIN,RAM,EMAS,KILAP,KACA=0,1,2,3,4,5
BD={}
def B(n,f,lo,hi,w,m=4,t=0,res=60,tri=500,wf=None): BD.setdefault(n,[]).append((f,lo,hi,W(w),m,t,res,tri,wf))
R2=lambda p:np.sqrt(X(p)**2+Z(p)**2); mixw=lambda c,w,k:c*(1-k)+W(w)*k; ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def cincin(p,r,y,t): return np.sqrt((R2(p)-r)**2+(Y(p)-y)**2)-t
def cangkang(r_,tb): # benda putar berdinding tipis dari r(y)
    def f(p): return np.abs(R2(p)-r_(Y(p)))-tb
    return f
def derau(p,s,f_=0.): return np.sin(X(p)*s+f_)*np.sin(Y(p)*s*1.1+f_*2+1)*np.sin(Z(p)*s*.95+f_*3+2)
# ---------------------------------------------------------------- wadah
def piringf(R,h=.045,d=.014): return lambda p:smaks(np.abs(Y(p)-h*ss(.45,1.,R2(p)/R)*1.0-.012)*.9-.0085,R2(p)-R,.012)
B('piring',piringf(.300),(-.33,-.02,-.33),(.33,.10,.33),'#fdf6e8',KILAP,13,90,900)
B('piring',lambda p:cincin(p,.15,.006,.010),(-.18,-.02,-.18),(.18,.03,.18),'#efe2cc',KILAP,0,50,300)
def mangkuk(p): r_=np.interp(Y(p),[0,.02,.08,.17,.21],[.10,.135,.205,.262,.275]).astype(f4); d=np.abs(R2(p)-r_)*.86-.010; d=smaks(d,np.maximum(-Y(p)+.004,Y(p)-.205),.012); return smin(d,np.maximum(R2(p)-.13,np.abs(Y(p)-.018)-.010),.02)
B('mangkuk',mangkuk,(-.30,-.02,-.30),(.30,.24,.30),'#fdf6e8',KILAP,14,90,1200)
def mangkok(p): r_=np.interp(Y(p),[0,.02,.06,.11],[.055,.085,.120,.140]).astype(f4); d=smaks(np.abs(R2(p)-r_)*.85-.0085,np.maximum(-Y(p)+.003,Y(p)-.108),.01); return smin(d,np.maximum(R2(p)-.082,np.abs(Y(p)-.014)-.009),.015)
B('mangkok',mangkok,(-.16,-.02,-.16),(.16,.13,.16),'#2f7f8f',KILAP,0,64,560,lambda V,c:mixw(c,'#fdf6e8',np.clip((np.hypot(V[:,0:1],V[:,2:3])<np.interp(V[:,1:2],[0,.02,.06,.11],[.055,.085,.120,.140])),0,1)))
B('nampan',lambda p:smaks(np.abs(Y(p)-.035*ss(.88,1.,R2(p)/.42)-.01)-.010,R2(p)-.42,.014),(-.46,-.02,-.46),(.46,.08,.46),'#b5442c',KILAP,15,90,900)
def gls(R,h,m=.02): return lambda p:smaks(np.abs(R2(p)-(R*(.82+.18*np.clip(Y(p)/h,0,1))))-.006,np.maximum(-Y(p),Y(p)-h),.008)
B('gelas',gls(.098,.300),(-.12,-.02,-.12),(.12,.32,.12),'#dff2f4',KACA,1,70,560); B('gelas',lambda p:np.maximum(R2(p)-.080,np.abs(Y(p)-.012)-.012),(-.10,-.02,-.10),(.10,.04,.10),'#dff2f4',KACA,1,40,160)
B('gelaskecil',gls(.082,.170),(-.10,-.02,-.10),(.10,.20,.10),'#dff2f4',KACA,1,60,480); B('gelaskecil',lambda p:np.maximum(R2(p)-.068,np.abs(Y(p)-.010)-.010),(-.09,-.02,-.09),(.09,.03,.09),'#dff2f4',KACA,1,36,140)
B('isi',lambda p:smaks(R2(p)-.5,np.abs(Y(p)-.5)-.5,.03),(-.54,-.04,-.54),(.54,1.04,.54),'#ffffff',KILAP,0,40,420) # silinder satuan, diwarnai saat dipakai
B('kepingx',lambda p:smaks(np.sqrt(Y(p)**2+Z(p)**2)-.5,np.abs(X(p))-.5,.05),(-.54,-.54,-.54),(.54,.54,.54),'#ffffff',KILAP,6,40,420) # potongan silinder sumbu x
B('kubahx',lambda p:np.maximum(ln(p)-.5,-X(p)-.02),(-.06,-.54,-.54),(.54,.54,.54),'#ffffff',KILAP,6,40,320)
B('bulat',lambda p:ln(p)-.5,(-.54,-.54,-.54),(.54,.54,.54),'#ffffff',KILAP,0,34,300)
# ---------------------------------------------------------------- alat masak
def wajan(p): r=R2(p); d=np.abs(np.sqrt(r*r+(Y(p)-.62)**2)-.62)-.014; return smaks(d,Y(p)-.235,.012)
B('wajan',wajan,(-.52,-.03,-.52),(.52,.27,.52),'#3a3a44',KILAP,0,110,1800); B('wajan',lambda p:cincin(p,.485,.232,.018),(-.53,.19,-.53),(.53,.27,.53),'#4a4a55',KILAP,0,90,700)
for s in(-1,1): B('wajan',lambda p,s=s:torus(p-np.array((s*.535,.235,0),f4),(0,0,0),.070,.018,1,(1,1.2)),(s*.535-.12,.19,-.13),(s*.535+.12,.28,.13),'#8a5a33',KILAP,0,46,320)
def sutil(p): q=(p-np.array((0,0,0),f4)); bl=smaks(np.abs(Y(q)-.06*(Z(q)/.12)**2*(Z(q)<0)-.010-.9*np.clip(X(q)-.10,0,1)*0)-.008,np.maximum(np.abs(Z(q))-(.085+.02*np.clip(-X(q)/.12,-1,1)),np.abs(X(q))-.115),.02); return bl
B('sutil',sutil,(-.15,-.03,-.13),(.15,.09,.13),'#b9bec8',EMAS,0,60,360); B('sutil',lambda p:kapsul(p,(.10,.02,0),(.46,.36,0),.014,.012),(.06,-.02,-.04),(.50,.40,.04),'#b9bec8',EMAS,0,60,160); B('sutil',lambda p:kapsul(p,(.44,.34,0),(.72,.60,0),.026,.030),(.38,.28,-.05),(.78,.66,.05),'#9c5a2c',KILAP,0,46,260)
B('talenan',lambda p:smaks(kotak(p,(0,.03,0),(.62,.03,.34),.022),-(np.sqrt((X(p)-.53)**2+Z(p)**2)-.045),.01),(-.66,-.02,-.38),(.66,.08,.38),'#d9a562',KAIN,6,100,900)
def pisau(p): bl=smaks(np.abs(Z(p))-.006-.004*np.clip((Y(p)-.0)/.1,0,1),np.maximum(np.abs(X(p)+.0)-.24,np.maximum(-Y(p)-.0+.10*np.clip((-X(p)-.12)/.12,0,1)**2,Y(p)-.115)),.004); return bl
B('pisau',pisau,(-.28,-.02,-.03),(.28,.14,.03),'#d5dae2',EMAS,0,80,360); B('pisau',lambda p:kotak(p,(.375,.082,0),(.140,.030,.018),.016),(.21,.03,-.04),(.54,.13,.04),'#6b3a22',KILAP,0,50,260); B('pisau',lambda p:np.minimum(silinder(p,(.31,.082,-.022),(.31,.082,.022),.009,.002),silinder(p,(.43,.082,-.022),(.43,.082,.022),.009,.002)),(.28,.05,-.04),(.46,.11,.04),'#f2c55c',EMAS,0,50,200)
B('kompor',lambda p:kotak(p,(0,.06,0),(.60,.06,.46),.035),(-.64,-.02,-.50),(.64,.15,.50),'#c8ccd4',EMAS,0,80,500); B('kompor',lambda p:np.minimum(cincin(p,.20,.135,.030),cincin(p,.10,.135,.022)),(-.25,.09,-.25),(.25,.18,.25),'#2f3038',KILAP,0,70,700)
def kaki3(p): o=None; 
def kaki3(p):
    o=None
    for k in range(4): a=k*PI/2+PI/4; d=np.minimum(kapsul(p,(.16*np.cos(a),.20,.16*np.sin(a)),(.42*np.cos(a),.24,.42*np.sin(a)),.016),kapsul(p,(.40*np.cos(a),.12,.40*np.sin(a)),(.42*np.cos(a),.25,.42*np.sin(a)),.016)); o=d if o is None else np.minimum(o,d)
    return o
B('kompor',kaki3,(-.36,.08,-.36),(.36,.30,.36),'#2f3038',KILAP,0,80,700); B('kompor',lambda p:np.minimum(silinder(p,(-.30,.055,.44),(-.30,.055,.50),.050,.01),silinder(p,(.30,.055,.44),(.30,.055,.50),.050,.01)),(-.38,-.01,.42),(.38,.12,.53),'#d8402f',KILAP,0,70,400)
B('panggangan',lambda p:smaks(kotak(p,(0,.15,0),(.66,.15,.27),.03),-kotak(p,(0,.26,0),(.62,.17,.23),.02),.012),(-.70,-.02,-.31),(.70,.33,.31),'#4a4650',KILAP,0,100,1300); B('panggangan',lambda p:np.minimum(np.abs(Z(p)-.17)*0+np.sqrt((np.abs(Z(p))-.17)**2+(Y(p)-.305)**2)-.012,np.sqrt((np.abs(Z(p))-.0)**2+(Y(p)-.29)**2)+9)+np.maximum(np.abs(X(p))-.66,0),(-.70,.28,-.20),(.70,.33,.20),'#9aa0aa',EMAS,0,90,360)
B('arang',lambda p:gab([elip((p-np.array((x,.13+.02*np.sin(x*31+z*17),z),f4)),(0,0,0),(.075,.050,.060)) for x in np.linspace(-.54,.54,9) for z in(-.14,0,.14)],.015),(-.64,.05,-.22),(.64,.21,.22),'#ffffff',KAIN,7,100,1500)
def kipasb(p): return smaks(np.abs(Z(p)-.006*np.sin(X(p)*70)*np.sin(Y(p)*70))-.012,kotak(p*np.array((1,1,0),f4),(0,.22,0),(.17,.17,.05),.05),.01)
B('kipasb',kipasb,(-.20,.03,-.04),(.20,.42,.04),'#e2b768',KAIN,8,70,700); B('kipasb',lambda p:kapsul(p,(0,-.22,0),(0,.36,0),.020,.012),(-.04,-.26,-.04),(.04,.40,.04),'#9c5a2c',KILAP,0,60,220)
B('sutet',lambda p:np.abs(R2(p)-.20-.06*np.clip(Y(p)/.3,0,1))-.01,(-.3,0,-.3),(.3,.01,.3),'#ffffff') if 0 else None
def panci(p): d=smaks(np.abs(R2(p)-.40)-.016,np.maximum(-Y(p),Y(p)-.34),.012); return smin(d,np.maximum(R2(p)-.40,np.abs(Y(p)-.02)-.018),.02)
B('panci',panci,(-.45,-.03,-.45),(.45,.38,.45),'#cfd4dc',EMAS,0,90,900); B('panci',lambda p:cincin(p,.405,.34,.022),(-.45,.30,-.45),(.45,.38,.45),'#e6eaf0',EMAS,0,80,560)
for s in(-1,1): B('panci',lambda p,s=s:torus(p,(s*.47,.27,0),.075,.018,1,(.9,1.1)),(s*.47-.12,.23,-.12),(s*.47+.12,.31,.12),'#2f3038',KILAP,0,46,300)
def sendoks(p): return smin(smaks(np.abs(ln((p-np.array((0,.06,0),f4))*np.array((1,1.15,1),f4))-.110)-.009,Y(p)-.075,.008),kapsul(p,(.09,.09,0),(.52,.56,0),.015,.014),.02)
B('irus',sendoks,(-.14,-.08,-.14),(.56,.60,.14),'#d5dae2',EMAS,0,90,900); B('irus',lambda p:kapsul(p,(.44,.47,0),(.60,.65,0),.026,.028),(.38,.40,-.05),(.66,.71,.05),'#9c5a2c',KILAP,0,40,200)
def mug(p): d=smaks(np.abs(R2(p)-.150)-.012,np.maximum(-Y(p),Y(p)-.27),.012); d=smin(d,np.maximum(R2(p)-.15,np.abs(Y(p)-.016)-.015),.02); return smin(d,np.maximum(torus(p,(-.17,.14,0),.080,.018,2,(1,1.05)),X(p)+.145),.02)
B('mug',mug,(-.30,-.03,-.20),(.18,.30,.18),'#d9dee6',EMAS,0,80,1100)
B('teko',lambda p:smin(smin(elip(p,(0,.18,0),(.21,.19,.21)),ruas(p,*halus([(.16,.16,0),(.28,.20,0),(.33,.32,0)],[.050,.036,.026])),.04),np.maximum(torus(p,(0,.34,0),.14,.020,2,(1,.9)),.34-Y(p)),.03),(-.24,-.03,-.24),(.38,.52,.24),'#2f8f6f',KILAP,0,90,1400,lambda V,c:mixw(c,'#fdf6e8',(np.abs(V[:,1:2]-.17)<.016)&(np.hypot(V[:,0:1],V[:,2:3])<.24))); B('teko',lambda p:gab([elip(p,(0,.365,0),(.11,.030,.11)),bola(p,(0,.405,0),.028)],.02),(-.13,.32,-.13),(.13,.45,.13),'#f2b63c',EMAS,0,50,360)
def botol(w,w2,n): 
    B(n,lambda p:(lambda r_:smaks(R2(p)-r_,np.maximum(-Y(p),Y(p)-.42),.014))(np.interp(Y(p),[0,.24,.31,.42],[.078,.078,.034,.030]).astype(f4)),(-.10,-.02,-.10),(.10,.45,.10),w,KILAP,0,80,500,lambda V,c:mixw(c,w2,(V[:,1:2]>.07)&(V[:,1:2]<.20))); B(n,lambda p:silinder(p,(0,.41,0),(0,.465,0),.036,.01),(-.05,.39,-.05),(.05,.49,.05),'#d8402f',KILAP,0,30,140)
botol('#2a1712','#f4d35e','botolkecap'); botol('#b5201c','#fdf6e8','botolsirup'); botol('#fbf3e4','#2f8f6f','botolputih'); botol('#5a2a10','#f4d35e','botolgula')
B('toples',lambda p:smaks(R2(p)-.12,np.maximum(-Y(p),Y(p)-.22),.025),(-.14,-.02,-.14),(.14,.24,.14),'#ffffff',KILAP,0,50,360); B('toples',lambda p:smaks(R2(p)-.128,np.abs(Y(p)-.245)-.032,.012),(-.15,.19,-.15),(.15,.30,.15),'#f2b63c',EMAS,0,40,240)
B('saringan',lambda p:smin(smaks(np.abs(ln((p-np.array((0,.12,0),f4))*np.array((1,1.6,1),f4))-.19)-.008,Y(p)-.115,.006),kapsul(p,(.19,.115,0),(.62,.34,0),.014,.018),.015),(-.22,-.03,-.22),(.68,.40,.22),'#c8ccd4',EMAS,0,90,900)
def tgn(p): # tangan menggenggam gagang (gagang sepanjang sumbu z lokal)
    o=elip(p,(0,.0,0),(.090,.075,.095))
    for i in range(4): o=smin(o,ruas(p,[(.045,.045,-.060+.040*i),(-.050,.075,-.060+.040*i),(-.085,.010,-.060+.040*i)],[.028,.028,.024]),.014)
    o=smin(o,ruas(p,[(.05,.02,.085),(-.03,.05,.105),(-.070,.02,.085)],[.030,.028,.024]),.014); return smin(o,kapsul(p,(.06,-.02,.0),(.34,-.16,.04),.060,.075),.04)
B('tangan',tgn,(-.15,-.28,-.14),(.44,.14,.16),'#ffffff',KUL,0,90,1500); B('lenganbaju',lambda p:kapsul(p,(.30,-.142,.034),(.62,-.30,.07),.092,.110),(.17,-.45,-.10),(.76,.0,.22),'#ffffff',KAIN,9,60,600); B('lenganbaju',lambda p:np.maximum(np.abs(kapsul(p,(.22,-.10,.025),(.62,-.30,.07),.088,.112)-.004)-.014,np.abs((p-np.array((.255,-.118,.029),f4))@np.array((.89,-.44,.10),f4))-.030)-.004,(.12,-.28,-.12),(.42,.06,.18),'#fff3dc',KAIN,1,60,500)
# ---------------------------------------------------------------- bahan dan makanan
B('butir',lambda p:elip(p,(0,0,0),(.0245,.0125,.0125)),(-.03,-.016,-.016),(.03,.016,.016),'#ffffff',KUL,1,18,44)
B('mi',lambda p:ruas(p,*halus([(-.10,0,0),(-.045,.018,.030),(.02,-.006,.0),(.06,.014,-.028),(.105,0,0)],[.0115]*5,2)),(-.12,-.025,-.05),(.12,.04,.05),'#ffffff',KUL,1,46,90)
B('telurorak',lambda p:elip(p,(0,0,0),(.050,.026,.040))-.010*derau(p,70),(-.07,-.05,-.06),(.07,.05,.06),'#ffd257',KUL,1,26,110); B('kacang',lambda p:ln(p)-.021,(-.03,-.03,-.03),(.03,.03,.03),'#7cc04a',KILAP,0,16,60)
B('ayampotong',lambda p:kotak(p,(0,0,0),(.040,.028,.032),.016)-.006*derau(p,60),(-.06,-.05,-.05),(.06,.05,.05),'#ffffff',KUL,1,26,110); B('udang',lambda p:ruas(p,*halus([(-.050,.020,0),(-.045,-.028,0),(.005,-.048,0),(.050,-.020,0),(.055,.030,0)],[.020,.030,.030,.022,.010])),(-.09,-.10,-.04),(.10,.06,.04),'#ff8a5c',KUL,1,40,240,lambda V,c:mixw(c,'#fff0e0',np.clip(np.sin(V[:,0:1]*110)*2,0,1)*.6))
B('telurceplok',lambda p:smin(smaks(np.abs(Y(p)-.010)-.011,R2(p)-(.155+.016*np.sin(np.arctan2(X(p),Z(p))*5+1)+.008*np.sin(np.arctan2(X(p),Z(p))*9)),.012),elip(p,(.012,.014,.01),(.068,.050,.068)),.014),(-.20,-.02,-.20),(.20,.09,.20),'#fffaf0',KUL,1,80,900,lambda V,c:(lambda r,k:mixw(mixw(c,'#e8b06a',np.clip((r-.135)/.03,0,1)*.75),'#ffae1f',k))(np.hypot(V[:,0:1],V[:,2:3]),np.clip((.072-np.hypot(V[:,0:1]-.012,V[:,2:3]-.01))/.006,0,1)))
B('kerupuk',lambda p:(lambda a,r:np.abs(Y(p)-.016*np.sin(a*4+r*24)-.05*(r/.16)**2)*.75-.011-.003*derau(p,60))(np.arctan2(X(p),Z(p)),R2(p))+np.maximum(R2(p)-.160,0)*1.5,(-.19,-.05,-.19),(.19,.11,.19),'#fff0d2',KUL,1,70,900,lambda V,c:c*(.93+.07*np.sin(V[:,0:1]*90)*np.sin(V[:,2:3]*90)))
def gundukan(h,R,a=.012,s=46): return lambda p:smaks((Y(p)-h*np.clip(1-(R2(p)/R)**2,0,1)**.62-a*derau(p,s)*.9)*.72,-Y(p)-.0,.01)
B('nasigoreng',lambda p:np.maximum(gundukan(.135,.215,.010,62)(p),R2(p)-.23),(-.25,-.02,-.25),(.25,.19,.25),'#c9803a',KUL,2,100,2600)
B('nasiputih',lambda p:np.maximum(gundukan(.12,.16,.008,66)(p),R2(p)-.17),(-.19,-.02,-.19),(.19,.16,.19),'#fffaf0',KUL,2,80,1500)
def mie(p):
    o=gundukan(.09,.20,.0,40)(p)+.02; g=rs(4)
    for P,R in MIE: o=smin(o,ruas(p,P,R),.006)
    return o
g=rs(4); MIE=[]
for i in range(34):
    a=g.uniform(0,6.28); rr=.205*np.sqrt(g.uniform(.02,1)); h=.105*np.clip(1-(rr/.235)**2,0,1)**.5+.012; c=np.array((rr*np.cos(a),h,rr*np.sin(a))); b=g.uniform(0,6.28); L=g.uniform(.05,.09); P=[c+np.array((L*(k-1.5)*np.cos(b+.5*(k-1.5)),.012*np.sin(k*2.+i)-.020*abs(k-1.5),L*(k-1.5)*np.sin(b+.5*(k-1.5)))) for k in range(4)]; MIE.append(halus(P,[.0125]*4,3))
B('miegoreng',mie,(-.28,-.02,-.28),(.28,.18,.28),'#d08a35',KUL,1,120,4200)
B('daunselada',lambda p:(lambda q:np.abs(Y(q)-.030*np.sin(np.arctan2(X(q),Z(q))*7)*np.clip(R2(q)/.13,0,1)**2-.30*X(q)**2)*.6-.0065+np.maximum(np.sqrt((X(q)*.86)**2+Z(q)**2)-.13-.010*np.sin(np.arctan2(X(q),Z(q))*9),0))(p),(-.18,-.05,-.17),(.18,.08,.17),'#6cbf3f',KUL,1,70,800,lambda V,c:mixw(c,'#cfe89a',np.clip(1-np.abs(V[:,2:3])/.022,0,1)*(np.abs(V[:,0:1])<.12)))
B('daunbawang',lambda p:np.maximum(np.abs(np.sqrt(Y(p)**2+Z(p)**2)-.017)-.0055,np.abs(X(p))-.013),(-.02,-.03,-.03),(.02,.03,.03),'#5fae3a',KUL,1,24,110); B('bawanggoreng',lambda p:np.maximum(np.abs(np.sqrt((Y(p)*1.4)**2+Z(p)**2)-.020)-.0055,np.abs(X(p))-.008),(-.012,-.024,-.03),(.012,.024,.03),'#b5651d',KUL,1,24,90)
B('daging',lambda p:gab([elip((p-np.array((0,.0,z),f4))@Rx(z*3),(0,0,0),(.052,.044,.058)) for z in(-.165,-.055,.055,.165)],.022)-.006*derau(p,48),(-.08,-.07,-.26),(.08,.07,.26),'#ffffff',KUL,3,80,900); B('tusuksate',lambda p:kapsul(p,(0,0,-.27),(0,0,.42),.0085,.0085),(-.02,-.02,-.30),(.02,.02,.45),'#d9b06a',KAIN,1,70,120)
B('lontong',lambda p:smaks(R2(p)-.062,np.abs(Y(p)-.018)-.018,.008),(-.08,-.01,-.08),(.08,.05,.08),'#f7f7e4',KUL,1,30,160,lambda V,c:mixw(c,'#a8c98a',np.clip((np.hypot(V[:,0:1],V[:,2:3])-.052)/.008,0,1)*.8))
B('tetes',lambda p:elip(p,(0,.004,0),(.036,.013,.036)),(-.045,-.012,-.045),(.045,.02,.045),'#ffffff',KILAP,0,24,90)
def pisang(p): return smin(ruas(p,*halus([(-.15,.045,0),(-.06,.030,0),(.05,.030,.01),(.15,.050,.02)],[.040,.052,.052,.036],4)),9+0*X(p),.01)-.010*derau(p,46)-.004*derau(p,110,1)
B('pisanggoreng',pisang,(-.23,-.05,-.10),(.23,.13,.11),'#ffffff',KUL,3,80,900)
B('keju',lambda p:kapsul(p,(-.034,0,0),(.034,.004,.006),.0075),(-.05,-.014,-.014),(.05,.02,.022),'#ffd45c',KUL,1,26,60)
B('es',lambda p:kotak(p,(0,0,0),(.042,.042,.042),.014),(-.055,-.055,-.055),(.055,.055,.055),'#eafaff',KACA,1,22,140); B('cendol',lambda p:ruas(p,*halus([(-.045,.0,0),(-.01,.012,.006),(.04,-.004,0)],[.007,.0125,.008],2)),(-.06,-.02,-.02),(.06,.03,.03),'#ffffff',KILAP,0,30,80)
B('kelapaserut',lambda p:ruas(p,*halus([(-.06,.0,0),(-.01,.016,.012),(.05,-.004,0)],[.012,.016,.010],2)),(-.08,-.02,-.02),(.08,.04,.04),'#ffffff',KUL,1,30,90)
B('sedotan',lambda p:ruas(p,[(0,.02,0),(.03,.36,.0),(.09,.42,0)],[.0115]*3),(-.03,.0,-.03),(.12,.45,.03),'#ff4d6d',KILAP,0,60,160,lambda V,c:mixw(c,'#fff6ea',np.sin(V[:,1:2]*80)>0)); B('payung',lambda p:np.minimum(kapsul(p,(0,.0,0),(.02,.22,0),.0055),(lambda q:np.maximum(np.abs(Y(q)+R2(q)*.45-.02)-.005,R2(q)-.095+.008*np.abs(np.sin(np.arctan2(X(q),Z(q))*4))))((p-np.array((.02,.20,0),f4))@Rz(.25))*.75),(-.12,-.01,-.12),(.15,.26,.12),'#ffb02e',KAIN,1,70,500,lambda V,c:np.where((V[:,1:2]>.13)&((np.floor((np.arctan2(V[:,0:1]-.02,V[:,2:3])+PI)/(PI/4))%2)>0),W('#ff4d6d'),c))
B('jeruk',lambda p:smaks(R2(p)-.056,np.abs(Y(p)-.012)-.012,.006),(-.07,-.01,-.07),(.07,.04,.07),'#8cc63f',KILAP,4,36,220); B('telurrebus',lambda p:np.maximum(elip(p,(0,0,0),(.066,.058,.090)),Y(p)-.004),(-.08,-.07,-.10),(.08,.02,.10),'#fffaf0',KUL,1,50,320); B('telurrebus',lambda p:elip(p,(0,-.004,.008),(.040,.012,.044)),(-.05,-.03,-.05),(.05,.02,.06),'#ffb52e',KUL,1,30,160)
B('suwir',lambda p:ruas(p,*halus([(-.07,.0,0),(-.02,.014,.010),(.03,.004,-.006),(.075,.0,.004)],[.010,.018,.016,.008],2)),(-.09,-.02,-.03),(.10,.04,.03),'#f4d2a0',KUL,1,36,120); B('tauge',lambda p:smin(ruas(p,*halus([(-.06,0,0),(-.01,.012,.010),(.045,.0,0)],[.006,.009,.010],2)),bola(p,(.052,.0,0),.017),.008),(-.08,-.02,-.02),(.08,.03,.03),'#fbf6d8',KUL,1,32,100,lambda V,c:mixw(c,'#e8d25a',V[:,0:1]>.040))
B('sendokmakan',lambda p:smin(smaks(np.abs(elip(p,(-.13,.014,0),(.056,.022,.040)))-.005,Y(p)-.016,.004),kapsul(p,(-.075,.012,0),(.15,.016,0),.0085,.012),.012),(-.20,-.02,-.05),(.18,.04,.05),'#e6eaf0',EMAS,0,64,340); B('garpu',lambda p:smin(gab([kapsul(p,(-.18,.016,z),(-.115,.010,z),.0055) for z in(-.022,0,.022)]+[kotak(p,(-.10,.010,0),(.022,.006,.028),.005)],.006),kapsul(p,(-.08,.012,0),(.15,.016,0),.0080,.012),.012),(-.20,-.02,-.05),(.18,.04,.05),'#e6eaf0',EMAS,0,64,360)
B('koin',lambda p:smaks(R2(p)-.055,np.abs(Y(p)-.008)-.008,.004),(-.065,-.01,-.065),(.065,.03,.065),'#f7c23c',EMAS,0,36,200); B('buku',lambda p:np.minimum(kotak(p,(0,.012,0),(.13,.010,.17),.006),kotak(p,(0,.012,0),(.13,.010,.17),.006)),(-.15,-.01,-.19),(.15,.04,.19),'#d8402f',KAIN,1,50,200); B('buku',lambda p:kotak(p,(0,.020,0),(.085,.006,.11),.004),(-.10,.0,-.13),(.10,.04,.13),'#fdf6e8',KAIN,1,40,120)
B('hati',lambda p:(lambda x,y:np.maximum(np.sqrt(np.minimum((x-.25)**2+(y-.75)**2,1e9))*0+np.where(x+y>1,np.sqrt((x-.25)**2+(y-.75)**2)-.3535,np.sqrt(np.minimum(x**2+(y-1)**2,(x-.5*np.maximum(x+y,0))**2+(y-.5*np.maximum(x+y,0))**2))*np.sign(x-y))*.16,np.abs(Z(p))-.028)-.018)(np.abs(X(p))/.16,(Y(p)+.06)/.16),(-.16,-.12,-.07),(.16,.16,.07),'#ff4d6d',KILAP,0,60,420); B('ikan',lambda p:smin(elip(p,(0,0,0),(.10,.045,.028)),smaks(np.abs(Z(p))-.008,np.maximum(np.abs(Y(p))-(.01+.5*np.clip(-X(p)-.08,0,1)),np.abs(X(p)+.12)-.045),.006),.015),(-.18,-.07,-.05),(.12,.07,.05),'#8fb8d8',KILAP,0,54,320,lambda V,c:mixw(c,'#eef6fa',V[:,1:2]<-.008))
# ---------------------------------------------------------------- perabot
def mejaf(p): o=gab([smaks(R2(p)-.62,np.abs(Y(p)-.735)-.030,.022)],.01); o=np.minimum(o,smin(silinder(p,(0,.05,0),(0,.71,0),.060,.01),smaks(R2(p)-.30+.5*np.clip(Y(p)-.03,0,1),np.abs(Y(p)-.03)-.03,.02),.10)); return o
B('meja',mejaf,(-.66,-.02,-.66),(.66,.80,.66),'#a8622f',KILAP,5,110,1500); B('taplak',lambda p:smaks(np.abs(Y(p)-.785+.19*np.clip((R2(p)-.615)/.085,0,1)**1.3*(1+.22*np.sin(np.arctan2(X(p),Z(p))*10)))*.62-.012,R2(p)-.690,.008),(-.73,.52,-.73),(.73,.83,.73),'#ffffff',KAIN,2,120,2600)
def bangku(p): o=smaks(R2(p)-.235,np.abs(Y(p)-.420)-.026,.020); 
def bangku(p):
    o=smaks(R2(p)-.235,np.abs(Y(p)-.420)-.026,.020)
    for k in range(4): a=k*PI/2+PI/4; o=np.minimum(o,kapsul(p,(.13*np.cos(a),.40,.13*np.sin(a)),(.20*np.cos(a),.02,.20*np.sin(a)),.026,.022))
    return np.minimum(o,cincin(p,.175,.17,.014))
B('bangku',bangku,(-.27,-.02,-.27),(.27,.46,.27),'#c23b32',KILAP,5,80,1100); B('bantal',lambda p:elip(p,(0,.455,0),(.225,.045,.225)),(-.25,.39,-.25),(.25,.52,.25),'#ffffff',KAIN,2,50,420)
def bar(p):
    o=smaks(R2(p)-.215,np.abs(Y(p)-.62)-.028,.020)
    for k in range(4): a=k*PI/2+PI/4; o=np.minimum(o,kapsul(p,(.12*np.cos(a),.60,.12*np.sin(a)),(.22*np.cos(a),.02,.22*np.sin(a)),.026,.022))
    return np.minimum(o,cincin(p,.180,.24,.015))
B('bangkutinggi',bar,(-.27,-.02,-.27),(.27,.67,.27),'#1f7f78',KILAP,5,90,1200)
B('tempattisu',lambda p:np.minimum(kotak(p,(0,.05,0),(.075,.05,.055),.014),9.),(-.09,-.01,-.07),(.09,.12,.07),'#1f9e8a',KILAP,0,40,220); B('tempattisu',lambda p:smaks(np.abs(X(p)+.012*np.sin(Y(p)*60))-.004,np.maximum(np.abs(Z(p))-.035,np.abs(Y(p)-.13)-.035),.004),(-.03,.08,-.05),(.03,.18,.05),'#ffffff',KAIN,1,40,160)
B('sambal',lambda p:smaks(R2(p)-.055,np.maximum(-Y(p),Y(p)-.10),.014),(-.07,-.01,-.07),(.07,.12,.07),'#d8322f',KILAP,0,36,200); B('sambal',lambda p:silinder(p,(0,.10,0),(0,.13,0),.050,.01),(-.07,.08,-.07),(.07,.15,.07),'#fdf6e8',KILAP,0,30,140)
# ---------------------------------------------------------------- hadiah tamu dan pajangan
B('h_kapal',lambda p:np.minimum(smaks(elip(p,(0,.16,0),(.30,.13,.085)),Y(p)-.16,.02),np.minimum(kapsul(p,(.02,.12,0),(.02,.56,0),.010),np.minimum(kapsul(p,(-.12,.12,0),(-.12,.46,0),.009),kotak(p,(0,.015,0),(.20,.015,.08),.010)))),(-.33,-.02,-.11),(.33,.60,.11),'#8a4a28',KILAP,0,100,1300); B('h_kapal',lambda p:np.minimum((lambda q:np.maximum(np.abs(Z(q)-.05*np.sin(np.clip(Y(q)*6-.9,0,3.1)))-.006,np.maximum(.20-Y(q),np.maximum(X(q)-.30+.60*(Y(q)-.20),-X(q)+.03))))(p),(lambda q:np.maximum(np.abs(Z(q)-.05*np.sin(np.clip(Y(q)*6-.9,0,3.1)))-.006,np.maximum(.20-Y(q),np.maximum(X(q)+.0,-X(q)-.30+.90*(Y(q)-.20)))))(p)),(-.32,.18,-.02),(.32,.62,.10),'#fff3dc',KAIN,1,90,700)
B('h_lonceng',lambda p:smin((lambda r_:smaks(np.abs(R2(p)-r_)-.012,np.maximum(-Y(p),Y(p)-.20),.01))(np.interp(Y(p),[0,.03,.12,.20],[.150,.125,.095,.02]).astype(f4)),bola(p,(0,.23,0),.030),.02),(-.18,-.02,-.18),(.18,.28,.18),'#f7c23c',EMAS,0,70,900); B('h_lonceng',lambda p:bola(p,(0,.0,0),.035),(-.05,-.05,-.05),(.05,.05,.05),'#c98a2c',EMAS,0,24,120)
B('h_tengkorak',lambda p:np.minimum(smaks(gab([elip(p,(0,.34,0),(.115,.110,.120)),kotak(p,(0,.245,.035),(.060,.040,.060),.024)],.03),-np.minimum(elip(cer(p),(.045,.330,.115),(.030,.032,.040)),elip(p,(0,.275,.125),(.012,.018,.03))),.008),np.minimum(kotak(p,(0,.02,0),(.14,.02,.12),.014),silinder(p,(0,.02,0),(0,.23,0),.014,.002))) if 0 else smaks(gab([elip(p,(0,.34,0),(.115,.110,.120)),kotak(p,(0,.245,.035),(.060,.040,.060),.024)],.03),-np.minimum(elip(np.stack([np.abs(X(p)),Y(p),Z(p)],-1),(.045,.330,.115),(.030,.032,.040)),elip(p,(0,.275,.125),(.012,.018,.03))),.008),(-.15,.18,-.15),(.15,.48,.18),'#fdf6e8',KILAP,0,70,1000); B('h_tengkorak',lambda p:gab([np.minimum(kotak(p,(0,.02,0),(.14,.02,.12),.014),silinder(p,(0,.02,0),(0,.20,0),.012,.002))]+[torus(p,(0,.06+.035*k,.01),.060-.006*abs(k-1),.010,1,(1,.7)) for k in range(4)],.006),(-.17,-.02,-.15),(.17,.24,.15),'#fdf6e8',KILAP,0,70,900)
def lampujala(p): r=R2(p); d=np.abs(ln(p-np.array((0,.22,0),f4))-.20)-.007; a=np.arctan2(X(p),Z(p)); j=np.minimum(np.abs(np.sin(a*6+Y(p)*16)),np.abs(np.sin(a*6-Y(p)*16)))*.05-.012; return np.maximum(d,j)
B('h_jala',lampujala,(-.23,-.01,-.23),(.23,.45,.23),'#d9b98f',KAIN,1,110,3000); B('h_jala',lambda p:ln(p-np.array((0,.22,0),f4))-.105,(-.13,.09,-.13),(.13,.35,.13),'#ffd48a',KACA,2,40,300)
B('h_gambar',lambda p:kotak(p,(0,.26,0),(.26,.20,.012),.010),(-.29,.04,-.03),(.29,.49,.03),'#ffffff',KAIN,5,50,300); B('h_gambar',lambda p:smaks(kotak(p,(0,.26,0),(.30,.24,.022),.014),-kotak(p,(0,.26,.02),(.25,.19,.05),.004),.004),(-.33,.0,-.05),(.33,.53,.05),'#c98a3c',KILAP,0,80,700)
B('h_radio',lambda p:np.minimum(kotak(p,(0,.13,0),(.24,.13,.085),.035),kapsul(p,(.18,.25,-.04),(.30,.52,-.04),.007)),(-.27,-.01,-.11),(.33,.55,.11),'#e0563c',KILAP,0,90,900); B('h_radio',lambda p:np.minimum(silinder(p,(-.11,.13,.08),(-.11,.13,.096),.078,.006),kotak(p,(.11,.165,.086),(.085,.035,.008),.006)),(-.21,.03,.06),(.21,.23,.12),'#fdf0d2',KILAP,0,60,400); B('h_radio',lambda p:np.minimum(silinder(p,(.07,.075,.08),(.07,.075,.115),.026,.006),silinder(p,(.15,.075,.08),(.15,.075,.115),.026,.006)),(.02,.03,.06),(.20,.12,.13),'#f2b63c',EMAS,0,40,260)
B('h_kaktus',lambda p:gab([elip(p,(0,.28,0),(.085,.15,.085)),kapsul(p,(.07,.26,0),(.14,.30,0),.032),kapsul(p,(.14,.30,0),(.14,.37,0),.032),kapsul(p,(-.07,.30,0),(-.13,.34,0),.028),kapsul(p,(-.13,.34,0),(-.13,.40,0),.028)],.03)-.006*np.cos(np.arctan2(X(p),Z(p))*10),(-.20,.10,-.12),(.20,.46,.12),'#5cae58',KUL,1,70,1000); B('h_kaktus',lambda p:(lambda r_:smaks(R2(p)-r_,np.maximum(-Y(p),Y(p)-.15),.012))(np.interp(Y(p),[0,.12,.15],[.080,.115,.125]).astype(f4)),(-.15,-.01,-.15),(.15,.18,.15),'#e8704a',KILAP,0,44,300); B('h_kaktus',lambda p:gab([bola(p,(.03*np.cos(a),.435,.03*np.sin(a)),.022) for a in np.arange(5)*1.2566],.008),(-.07,.39,-.07),(.07,.48,.07),'#ff6fa3',KILAP,0,36,260)
# ---------------------------------------------------------------- hadiah tamu baru
def kt(p,x0,x1,r,k=1.3): return smaks(np.sqrt((Y(p)-.20-.045*np.clip((X(p)+.45)/.9,0,1)*np.clip(1-(X(p)+.45)/.9,0,1)*4)**2+(Z(p)*k)**2)-r,np.abs(X(p)-(x0+x1)/2)-(x1-x0)/2,.006)
B('h_katana',lambda p:kt(p,-.50,.16,.026),(-.54,.14,-.05),(.20,.30,.05),'#b9793f',KAIN,6,110,700); B('h_katana',lambda p:kt(p,.19,.50,.024)-.003*np.abs(np.sin(X(p)*80)),(.16,.14,-.05),(.54,.30,.05),'#6b3a22',KAIN,1,80,500); B('h_katana',lambda p:np.minimum(smaks(np.sqrt((Y(p)-.232)**2+Z(p)**2)-.052,np.abs(X(p)-.175)-.009,.005),kapsul(p,(.490,.208,0),(.512,.206,0),.027)),(.10,.14,-.08),(.56,.31,.08),'#f0bd45',EMAS,0,80,500)
B('h_katana',lambda p:gab([kotak(p,(0,.02,0),(.30,.02,.085),.014)]+[kapsul(p,(s*.22,.02,0),(s*.22,.185,-.0),.020) for s in(-1,1)]+[torus(p,(s*.22,.215,0),.034,.012,0) for s in(-1,1)],.012),(-.34,-.02,-.11),(.34,.27,.11),'#3a2420',KILAP,0,90,1100); B('h_katana',lambda p:gab([bola(p,(.255,.225,.036),.020),torus(p,(.225,.200,.040),.026,.008,2,(.7,1.1)),torus(p,(.285,.200,.040),.026,.008,2,(.7,1.1)),kapsul(p,(.25,.22,.04),(.232,.10,.045),.008),kapsul(p,(.26,.22,.04),(.285,.12,.045),.008)],.008),(.18,.08,.0),(.33,.26,.07),'#d8323c',KAIN,1,70,500)
B('h_lampu',lambda p:gab([smaks(R2(p)-.115,np.abs(Y(p)-.018)-.018,.010),ruas(p,[(0,.03,0),(-.09,.24,-.02),(.05,.42,0)],[.014,.014,.014]),bola(p,(-.09,.24,-.02),.026)],.012),(-.16,-.02,-.14),(.16,.48,.14),'#2c7a8f',KILAP,0,90,900); B('h_lampu',lambda p:(lambda q:np.maximum(np.abs(np.sqrt(X(q)**2+Z(q)**2)-(.045+.075*np.clip(-Y(q)/.11,0,1)))-.008,np.maximum(Y(q)-.02,-Y(q)-.11)))((p-np.array((.06,.43,.0),f4))@Rz(-.45)),(-.12,.26,-.16),(.24,.50,.16),'#2c7a8f',KILAP,0,80,800); B('h_lampu',lambda p:bola(p,(.030,.365,0),.050),(-.04,.29,-.08),(.10,.44,.08),'#ffe3a8',KACA,2,40,260)
def htf(p,c,s): x=np.abs(X(p)-c[0])/s; y=(Y(p)-c[1])/s+.42; q=np.where(x+y>1,np.sqrt((x-.25)**2+(y-.75)**2)-.3535,np.sqrt(np.minimum(x**2+(y-1)**2,(x-.5*np.maximum(x+y,0))**2+(y-.5*np.maximum(x+y,0))**2))*np.sign(x-y))*s; return np.maximum(q,np.abs(Z(p)-c[2])-.030)-.026
B('h_hati',lambda p:htf(p,(0,.27,0),.24),(-.20,.08,-.09),(.20,.48,.09),'#ff7a9a',KACA,2,80,900); B('h_hati',lambda p:gab([smaks(R2(p)-.115,np.abs(Y(p)-.018)-.018,.010),kapsul(p,(0,.03,0),(0,.13,0),.020)],.02),(-.15,-.02,-.15),(.15,.17,.15),'#f0bd45',EMAS,0,60,500); B('h_hati',lambda p:gab([(lambda q:ruas(np.stack([X(q),Y(q),Z(q)*2.6],-1),*halus([(s*.13,.24,0),(s*.25,.30,0),(s*.32,.25,0)],[.030,.034,.008])))(p) for s in(-1,1)]+[(lambda q:ruas(np.stack([X(q),Y(q),Z(q)*2.6],-1),*halus([(s*.13,.20,0),(s*.23,.22,0),(s*.28,.17,0)],[.026,.028,.007])))(p) for s in(-1,1)],.008)*.6,(-.36,.10,-.05),(.36,.36,.05),'#ffffff',KAIN,1,100,1000)
B('h_bulan',lambda p:smaks(ln((p-np.array((0,.27,0),f4))*np.array((1,1,1.7),f4))-.20,-(np.sqrt((X(p)-.095)**2+(Y(p)-.315)**2)-.170),.012)*.7,(-.23,.05,-.14),(.23,.50,.14),'#e8f7ff',KACA,2,90,1100); B('h_bulan',lambda p:gab([smaks(R2(p)-.115,np.abs(Y(p)-.018)-.018,.010),kapsul(p,(-.03,.03,0),(-.05,.10,0),.020)],.02),(-.15,-.02,-.15),(.15,.14,.15),'#2b3f6b',KILAP,0,60,500); B('h_bulan',lambda p:np.minimum(np.minimum(bola(p,(.115,.36,0),.022),kapsul(p,(.115,.36,0),(.10,.44,0),.004)),bola(p,(.17,.25,0),.016)),(.06,.20,-.04),(.22,.46,.04),'#ffd86a',KACA,2,60,300)
def bk(p): return gab([elip(p,(0,.30,0),(.120,.108,.100)),elip(np.stack([np.abs(X(p)),Y(p),Z(p)],-1),(.128,.290,0),(.026,.032,.022))],.012)
B('h_boni',bk,(-.18,.16,-.13),(.18,.44,.13),'#ecc49c',KAIN,16 if 0 else 1,70,700); B('h_boni',lambda p:gab([bola(p,(.118*np.sin(t_)*np.cos(a),.315+.105*np.cos(t_),.100*np.sin(t_)*np.sin(a)-.012),.040) for t_,m_ in((.15,1),(.62,6),(1.10,9),(1.5,8)) for a in [k*2*PI/m_+t_*3 for k in range(m_)] if not(t_>1. and np.sin(a)>.25)],.010),(-.20,.24,-.18),(.20,.50,.16),'#33251f',KAIN,1,80,1100)
B('h_boni',lambda p:np.minimum.reduce([elip(np.stack([np.abs(X(p)),Y(p),Z(p)],-1),(.045,.292,.094),(.0115,.0125,.010))]),(-.07,.27,.07),(.07,.32,.12),'#1d1412',KILAP,0,60,200); B('h_boni',lambda p:elip(np.stack([np.abs(X(p)),Y(p),Z(p)],-1),(.070,.262,.082),(.015,.011,.010)),(-.10,.24,.06),(.10,.29,.11),'#f0806c',KAIN,1,50,200); B('h_boni',lambda p:ruas(p,*halus([(-.016,.262,.100),(0,.254,.103),(.016,.262,.100)],[.0035]*3,3)),(-.03,.24,.08),(.03,.28,.12),'#7a3a2a',KAIN,1,44,120)
B('h_boni',lambda p:gab([elip(p,(0,.115,0),(.085,.095,.070))]+[ruas(p,[(s*.06,.165,0),(s*.115,.095,.02)],[.034,.030]) for s in(-1,1)],.02),(-.17,-.01,-.10),(.17,.24,.10),'#f4f1fa',KAIN,1,60,600); B('h_boni',lambda p:np.maximum(elip(p,(0,.115,.004),(.086,.096,.072)),np.abs(X(p))-.018-.10*np.clip(Y(p)-.13,0,1)),(-.05,.01,.0),(.05,.23,.09),'#ffffff',KAIN,1,44,200); B('h_boni',lambda p:gab([ruas(p,[(s*.04,.045,.02),(s*.062,.032,.10)],[.036,.034]) for s in(-1,1)]+[bola(p,(s*.128,.075,.028),.026) for s in(-1,1)],.004),(-.17,-.01,-.03),(.17,.12,.15),'#ecc49c',KAIN,1,56,500)
B('h_bulu',lambda p:smaks(np.abs(R2(p)-np.interp(Y(p),[0,.02,.28,.33,.40],[.085,.098,.098,.052,.050]).astype(f4))-.007,np.maximum(-Y(p),Y(p)-.40),.006),(-.12,-.02,-.12),(.12,.42,.12),'#e6f2f4',KACA,1,70,700); B('h_bulu',lambda p:smaks(R2(p)-.050,np.abs(Y(p)-.415)-.030,.008),(-.07,.36,-.07),(.07,.47,.07),'#b98a5a',KAIN,1,36,200)
def blu(p): u=np.clip((Y(p)-.05)/.28,0,1); xx=X(p)-.020*np.sin(u*2.4)+.01; return np.maximum(np.maximum(np.abs(xx)-(.006+.040*np.maximum(np.sin(np.clip(u*1.08,0,1)*PI),0)**.6+.003*np.sin(Y(p)*150)),np.abs(Z(p)-.05*xx)-.0045),np.maximum(.03-Y(p),Y(p)-.335))*.8
B('h_bulu',blu,(-.07,.02,-.03),(.07,.35,.03),'#f2f2f2',KAIN,1,90,700,lambda V,c:c*(1-.62*np.clip((V[:,1:2]-.10)/.22,0,1)))
# ---------------------------------------------------------------- jadikan jaring
def kerja(nm):
    b=0;V=[];F=[];N=[];C=[];M=[]
    for f,lo,hi,w,m,t,res,tri,wf in BD[nm]:
        v,i,n=jaring(f,lo,hi,res,tri); c=np.repeat(w[None],len(v),0) if wf is None else wf(v,w[None]); V.append(v);F.append(i+b);N.append(n);C.append(np.clip(np.broadcast_to(c,(len(v),3)),0,1));M.append(np.tile((m,t),(len(v),1))); b+=len(v)
    V,F,N,C,M=[np.concatenate(x) for x in(V,F,N,C,M)]; A=np.ones(len(V))
    if np.ptp(V,0).max()>.09:
        h=float(np.ptp(V,0).max()); bv=BVHTree.FromPolygons(V.tolist(),F.tolist()); D=rs(1).randn(24,3); D/=np.linalg.norm(D,axis=1,keepdims=True); L=min(h*.6,.5)
        for i in range(len(V)):
            o=V[i]+N[i]*h*.006; a=t=0.
            for d in D:
                k=d@N[i]
                if k<0: d=-d; k=-k
                t+=k; r=bv.ray_cast(Vector(o),Vector(d),L)
                if r[0] is not None: a+=k*(1-r[3]/L)
            A[i]=1-a/max(t,1e-6)
    return dict(P=V,N=N,C=C,A=np.nan_to_num(A,nan=1.),I=F,M=M)
if __name__=='__main__':
    i,n=[int(x) for x in(sys.argv[1] if len(sys.argv)>1 else '0/1').split('/')]; cari=sys.argv[2:] or None; L=[k for k in BD if (cari is None or k in cari)][i::n]; tot=0
    for k in L:
        try: d=kerja(k); np.savez(f'hasil/b_{k}.npz',**d); tot+=len(d['I'])
        except Exception as e: print('GAGAL',k,repr(e)[:160],flush=True)
    print('bagian',i,'benda',len(L),'segitiga',tot,flush=True)
