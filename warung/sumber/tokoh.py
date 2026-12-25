# tokoh.py nama : pahat satu karakter, simpan ke hasil/<nama>.npz
import sys,os,time; from sdf import *; import bpy; from mathutils.bvhtree import BVHTree; from mathutils import Vector
nm=sys.argv[1]; CEP=float(os.environ.get('CEP','1')); PI=np.pi; rs=np.random.RandomState
def W(h): c=np.array([int(h[i:i+2],16) for i in(1,3,5)])/255.; return c
bag=[]
def B(n,f,lo,hi,w,m=1,t=0,b='badan',n_=100,tri=2400,wf=None): bag.append(dict(n=n,f=f,lo=lo,hi=hi,w=W(w),m=m,t=t,b=b,res=int(n_*CEP),tri=tri,wf=wf))
X=lambda p:p[...,0]; Y=lambda p:p[...,1]; Z=lambda p:p[...,2]; cer=lambda p:np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1)
KUL,KAIN,RAM,EMAS,KILAP,KACA=0,1,2,3,4,5
# ------------------------------------------------------------ rangka umum
def kepala(p,l=1.,pipi=1.): return gab([elip(p,(0,1.46,-.01),(.425*l,.42,.41)),elip(cer(p),(.10,1.29,.05),(.27*l*pipi,.235,.31)),elip(p,(0,1.215,.12),(.17,.10,.17))],.16)
def telinga(p,l=1.): q=cer(p); return smaks(elip(q,(.43*l,1.37,-.02),(.055,.105,.085)),-elip(q,(.485*l,1.375,.012),(.030,.062,.045)),.02)
def hidung(p,r=.036): return elip(p,(0,1.335,.408),(r*1.05,r*.86,r))
TOR=lambda p,g=0.: gab([elip(p,(0,.83,0),(.235+g*.5,.24,.165+g*.5)),elip(p,(0,.60,.005),(.215+g,.17,.170+g))],.14)
BH,SK,PG=(.225,.945,-.005),(.365,.755,.015),(.425,.585,.085)
def lengan(p,r1=.080,r2=.062,r3=.052): return ruas(p,[BH,SK,PG],[r1,r2,r3])
def tangan(p,buka=1.):
    c=np.array(PG); L=[elip(p,c+(.014,-.052,.018),(.050,.066,.042))]
    for i,(dx,l) in enumerate(((-.030,.058),(-.006,.070),(.018,.066),(.040,.050))): a=c+(.012+dx*.9,-.090,.022+.006*i); L.append(kapsul(p,a,a+(.004*buka+dx*.18,-l*.72,.016),.0185,.0155))
    a=c+(-.034,-.040,.042); L.append(kapsul(p,a,a+(-.022,-.046,.026),.021,.017)); return gab(L,.016)
def kaki(p,r1=.108,r2=.088): return kapsul(p,(.118,.53,0),(.128,.11,-.005),r1,r2)
def sepatu(p,l=1.): return gab([elip(p,(.135,.075,.045),(.095*l,.078,.150*l)),elip(p,(.130,.115,-.035),(.082*l,.085,.082*l))],.07)
def potongY(d,p,y0,y1,k=.015): return smaks(d,np.maximum(y0-Y(p),Y(p)-y1),k)
def kulit(w,lengan_=1,kaki_=0,l=1.,pipi=1.,rh=.036):
    merah=W('#e4604f')
    def wf(V,c): d=np.sqrt(((np.abs(V[:,0])-.235)/.085)**2+((V[:,1]-1.295)/.055)**2+((V[:,2]-.33)/.15)**2); a=np.clip(1-d,0,1)[:,None]**.8*.42; h=np.clip(1-np.linalg.norm(V-[0,1.335,.43],axis=1)/.055,0,1)[:,None]*.18; t=np.clip((np.abs(V[:,0])-.40*l)/.06,0,1)[:,None]*.20; k=np.maximum(np.maximum(a,h),t); return c*(1-k)+merah*k
    B('kepala',lambda p:gab([kepala(p,l,pipi),telinga(p,l),hidung(p,rh)],.028),(-.56,1.06,-.50),(.56,1.94,.52),w,KUL,0,'kepala',150,5200,wf)
    B('leher',lambda p:kapsul(p,(0,.98,0),(0,1.16,0),.088),(-.13,.92,-.13),(.13,1.24,.13),w,KUL,0,'leher',40,300)
    if lengan_: B('lengan',lambda p:lengan(cer(p)),(-.56,.48,-.12),(.56,1.05,.20),w,KUL,0,'lengan',130,1500)
    B('tangan',lambda p:tangan(cer(p)),(-.56,.36,-.02),(.56,.63,.22),w,KUL,0,'lengan',190,2600)
    if kaki_: B('kaki',lambda p:kaki(cer(p)),(-.28,.02,-.14),(.28,.62,.14),w,KUL,0,'kaki',90,900)
def S(a,th,h): a,th=np.radians(a),np.radians(th); return (np.sin(th)*np.sin(a)*(.43+h),1.46+np.cos(th)*(.42+h),-.01+np.sin(th)*np.cos(a)*(.42+h)) # titik di kulit kepala: azimut, sudut dari puncak, tinggi
def rambut(p,H,dasar,g,k=.030): # dasar: tebal lapisan bawah; g: garis rambut (setengah putaran -> tinggi)
    az=np.abs(np.arctan2(X(p),Z(p)))/PI; d=smaks(kepala(p)-dasar,np.interp(az,g[0],g[1]).astype(f4)-Y(p),.03)
    for P,R in H: d=smin(d,ruas(p,P,R),k)
    return d
# ============================================================ DIMAS: pengusaha muda berkemeja batik
if nm=='dimas':
    kulit('#c88a5e')
    r=rs(4); H=[]
    for i in range(15): a=68+224*i/14; L=r.uniform(-7,7); H.append(halus([S(a-10,34,.03),S(a-4,62,.040),S(a+3,90+L*.6,.022),S(a+9,111+L-14*abs(i-7)/7,.006)],[.075,.088,.064,.010]))
    for i in range(9): a=80+200*i/8+r.uniform(-6,6); H.append(halus([S(a-20,8,.05),S(a-8,32,.095),S(a+4,58,.085),S(a+12,80+r.uniform(-6,8),.050)],[.07,.100,.080,.010]))
    for i,(a,l) in enumerate(((-52,.9),(-33,1.02),(-14,1.10),(5,1.12),(24,1.05),(43,.92))): H.append(halus([S(a-6,57-abs(a)*.10,.012),S(a+4,46,.120*l),S(a+22,28,.205*l),S(a+58,20,.180*l),S(a+88,30,.105)],[.055,.088,.098,.072,.010]))
    for s in(-1,1): H.append(halus([S(s*76,66,.045),S(s*80,86,.040),S(s*78,101,.026)],[.055,.045,.010]))
    ram=lambda p:rambut(p,H,.036,([0,.18,.34,.43,.52,.66,1.],[1.700,1.690,1.600,1.420,1.29,1.17,1.14]))
    B('rambut',ram,(-.66,1.02,-.66),(.66,2.20,.60),'#3b2520',RAM,0,'kepala',170,8200,lambda V,c:c*(1+.6*np.clip((V[:,1:2]-1.75)/.3,0,1)))
    def kaos(p): return smaks(TOR(p,.004)-.010,Y(p)-1.03+.10*np.clip(1-np.abs(X(p))/.14,0,1)*(Z(p)>0),.02)
    B('kaos',kaos,(-.32,.42,-.26),(.32,1.10,.28),'#f6f1e6',KAIN,1,'badan',100,1500)
    def kemejaL(p):
        T=smin(TOR(p,.012),np.minimum(kapsul(cer(p),(.10,.98,-.01),BH,.095,.100),9),.06); return T
    def kemeja(p):
        q=cer(p); T=kemejaL(p); luar=T-.036; sl=ruas(q,[BH,SK],[.118,.112]); sl=smaks(sl,((p-0)[...,1]*0+(np.stack([q[...,0],q[...,1],q[...,2]],-1)-np.array(SK,f4))@np.array((.55,-.82,.1),f4))+.085,.012); d=smin(luar,sl,.05); d=smaks(d,-(lengan(q)-.022+np.clip(-((q-np.array(SK,f4))@np.array((.55,-.82,.1),f4)+.13)*3,0,.3)),.012); bk=.085+.10*np.clip((Y(p)-.72)/.36,0,1)+.07*np.clip((.66-Y(p))/.22,0,1); d=smaks(d,-np.maximum(np.abs(X(p))-bk,-Z(p)),.022); d=smaks(d,.452+.035*np.cos(np.arctan2(X(p),Z(p))*2)-Y(p),.012); return smaks(d,Y(p)-1.075,.02)
    B('kemeja',kemeja,(-.52,.38,-.32),(.52,1.12,.32),'#ffffff',KAIN,2,'badanlengan',170,7200)
    def kerah(p): q=cer(p); d=torus((p-np.array((0,1.045,.012),f4))@Rx(-.35)+np.array((0,1.045,.012),f4),(0,1.045,.012),.128,.030,1,(1,.95)); lid=kotak(q,(.098,.985,.150),(.050,.052,.014),.012,Rx(-.25)@Rz(.55)@Ry(.42)); d=smaks(d,-np.maximum(np.abs(X(p))-.045,-Z(p)),.015); return smin(d,lid,.03)
    B('kerah',kerah,(-.24,.88,-.20),(.24,1.14,.26),'#ffffff',KAIN,2,'badan',90,1600)
    def celana(p): q=cer(p); d=gab([kapsul(q,(.112,.53,0),(.130,.135,0),.132,.112),elip(p,(0,.545,0),(.232,.12,.182))],.06); lp=torus(q,(.130,.135,0),.104,.024,1); return smin(potongY(d,p,.115,.585,.02),lp,.012)
    B('celana',celana,(-.30,.08,-.24),(.30,.64,.24),'#d9bf94',KAIN,1,'kaki',130,3000)
    B('sabuk',lambda p:potongY(np.abs(TOR(p,.012)-.030)-.014,p,.560,.612,.008),(-.30,.52,-.26),(.30,.65,.26),'#6b3d22',KILAP,0,'badan',90,900)
    B('gesper',lambda p:kotak(p,(0,.586,.222),(.040,.034,.012),.010)*1.,(-.07,.53,.18),(.07,.64,.26),'#f2b63c',EMAS,0,'badan',40,300)
    B('sepatu',lambda p:smaks(sepatu(cer(p)),.040-Y(p),.012),(-.28,.01,-.16),(.28,.24,.24),'#f7f3ea',KILAP,0,'kaki',130,2600)
    B('sol',lambda p:potongY(gab([elip(cer(p),(.135,.05,.045),(.108,.2,.165)),elip(cer(p),(.130,.05,-.035),(.095,.2,.095))],.05),p,.002,.050,.014),(-.28,-.02,-.17),(.28,.08,.25),'#e8622c',KILAP,0,'kaki',110,1300)
    B('garissep',lambda p:np.maximum(np.abs(sepatu(cer(p))-.004)-.007,np.abs((cer(p)-np.array((.135,.10,.03),f4))@np.array((0,.55,.83),f4))-.013),(-.28,.03,-.10),(.28,.22,.18),'#e8622c',KILAP,0,'kaki',130,900)
    B('jam',lambda p:smin(torus((p-np.array((.410,.628,.062),f4))@Rz(-.32),(0,0,0),.060,.016,1),silinder(p,(.452,.640,.086),(.478,.632,.100),.036,.008),.008),(.30,.55,-.03),(.52,.72,.16),'#f2b63c',EMAS,0,'lengan',70,900)
# ============================================================ LARAS: pemilik toko batik berkebaya
if nm=='laras':
    kulit('#dba273',l=.97,rh=.031)
    r=rs(5); H=[]
    for s in(-1,1):
        for i in range(6): t_=i/5; a=14+s*(4+66*t_); H.append(halus([S(a,50+13*t_,.004),S(a+s*(26-10*t_),38+22*t_,.052),S(s*(98+10*t_),46+22*t_,.060),S(s*(142+6*t_),58+16*t_,.050),S(s*176,72,.055)],[.035,.075,.085,.075,.030]))
        for i in range(4): a=s*(98+24*i); H.append(halus([S(a,108-2*i,.010),S(a+s*14,92,.040),S(s*174,74+4*i,.055)],[.030,.066,.040]))
        H.append(halus([S(s*66,60,.030),S(s*78,80,.040),S(s*74,102,.030),S(s*66,116,.030)],[.028,.032,.020,.004]))
    ram=lambda p:rambut(p,H,.026,([0,.10,.2,.36,.46,.55,.7,1],[1.735,1.725,1.695,1.585,1.44,1.33,1.26,1.23]),.024)
    B('rambut',ram,(-.62,1.02,-.62),(.62,2.04,.50),'#2c1a1a',RAM,0,'kepala',165,7400,lambda V,c:c*(1+.5*np.clip((V[:,1:2]-1.7)/.2,0,1)))
    def sanggul(p): c=np.array((0,1.60,-.52),f4); q=(p-c)@Rx(.35); a=np.arctan2(q[...,1],q[...,0]); d=np.sqrt((q[...,0]/1.18)**2+q[...,1]**2); return np.sqrt((d-.105)**2+(q[...,2]*1.05)**2)-.098-.007*np.sin(a*7+d*46)
    B('sanggul',sanggul,(-.32,1.34,-.72),(.32,1.86,-.32),'#2b1a18',RAM,0,'kepala',110,3400)
    def konde(p):
        o=None
        for s,a in((-1,.62),(0,.12),(1,-.42)): b=np.array((.02+s*.10,1.76,-.50),f4); e=b+np.array((s*.13,.20-.03*abs(s),.02),f4); d=smin(kapsul(p,b,e,.010),gab([bola(p,e,.036),bola(p,e+np.array((0,.045,0),f4),.022)],.02),.01); o=d if o is None else np.minimum(o,d)
        return o
    B('konde',konde,(-.32,1.66,-.62),(.34,2.10,-.38),'#f5bb3a',EMAS,0,'kepala',90,1500)
    def melati(p):
        o=None
        for i in range(9): a=-.2+i*.33; c=(-.205-.045*np.cos(a),1.60+.17*np.sin(a-1.1),-.49+.03*np.cos(a)); d=bola(p,c,.030); o=d if o is None else smin(o,d,.012)
        for i in range(4): o=np.minimum(o,bola(p,(-.275+.012*i,1.40-.052*i,-.44+.045*i),.027-.002*i))
        return o
    B('melati',melati,(-.36,1.15,-.58),(-.10,1.84,-.22),'#fffaf0',KAIN,0,'kepala',90,2200)
    B('anting',lambda p:np.minimum(bola(cer(p),(.432,1.262,.012),.021),gab([kapsul(cer(p),(.432,1.24,.012),(.432,1.20,.014),.006),elip(cer(p),(.432,1.165,.014),(.024,.038,.024))],.01)),(-.48,1.10,-.04),(.48,1.30,.06),'#f5bb3a',EMAS,0,'kepala',150,900)
    TL=lambda p:gab([elip(p,(0,.86,.0),(.205,.20,.150)),elip(p,(0,.80,.075),(.165,.085,.110)),elip(p,(0,.655,0),(.158,.16,.128)),elip(p,(0,.555,0),(.225,.10,.185))],.09)
    def kebaya(p):
        q=cer(p); T=smin(TL(p),kapsul(q,(.08,.96,-.01),BH,.085,.082),.06); lip=.006*np.cos(np.arctan2(X(p),Z(p))*9)*np.clip((.62-Y(p))/.15,0,1); luar=T-.024-.045*np.clip((.60-Y(p))/.18,0,1)-lip; sl=ruas(q,[BH,SK,PG],[.098,.082,.088]); arah=np.array(PG,f4)-np.array(SK,f4); arah/=np.linalg.norm(arah); sl=smaks(sl,(q-np.array(PG,f4))@arah+.030,.010); sl=smaks(sl,-(ruas(q,[BH,SK,PG],[.05,.05,.068])+np.clip(-((q-np.array(PG,f4))@arah+.06)*3,0,.2)),.01); d=smin(luar,sl,.045); d=smaks(d,.445+.03*np.cos(np.arctan2(X(p),Z(p)))-Y(p),.010); v=np.abs(X(p))-.095*np.clip((Y(p)-.845)/.20,0,1); d=smaks(d,-np.maximum(np.maximum(v,-Z(p)),.85-Y(p)),.016); return smaks(d,Y(p)-1.045,.02)
    B('kebaya',kebaya,(-.55,.38,-.34),(.55,1.10,.34),'#0f8f70',KAIN,3,'badanlengan',175,7600,lambda V,c:c*(.9+.22*np.clip((V[:,1:2]-.45)/.5,0,1)))
    B('kemben',lambda p:potongY(TL(p)-.012,p,.76,.985,.015),(-.27,.72,-.22),(.27,1.02,.26),'#c2185b',KAIN,1,'badan',80,900)
    def renda(p): # sulaman emas di tepi bukaan, ujung lengan, dan bawah
        q=cer(p); T=smin(TL(p),kapsul(q,(.08,.96,-.01),BH,.085,.082),.06); v=.095*np.clip((Y(p)-.845)/.20,0,1); a=np.maximum(np.maximum(np.abs(np.abs(X(p))-v-.016)-.016,np.abs(T-.028)-.011),np.maximum(-Z(p),np.maximum(.50-Y(p),Y(p)-1.04))); lp=T-.030-.045*np.clip((.60-Y(p))/.18,0,1)-.006*np.cos(np.arctan2(X(p),Z(p))*9); b=np.maximum(np.abs(lp)-.012,np.abs(Y(p)-.462-.03*np.cos(np.arctan2(X(p),Z(p))))-.016); u=(np.array(PG,f4)-np.array(SK,f4)); u/=np.linalg.norm(u); h=(q-np.array(PG,f4))@u+.040; c=np.maximum(np.abs(ruas(q,[SK,PG],[.082,.088])-.004)-.010,np.abs(h)-.016); return np.minimum(np.minimum(a,b),c)-.004
    B('renda',renda,(-.56,.40,-.36),(.56,1.08,.36),'#f7c548',EMAS,0,'badanlengan',190,5200)
    B('bros',lambda p:gab([bola(p,(0,.842,.222),.027)]+[bola(p,(.038*np.cos(a),.842+.038*np.sin(a),.214),.016) for a in np.arange(6)*PI/3],.008),(-.08,.77,.16),(.08,.92,.27),'#f7c548',EMAS,0,'badan',60,900)
    def kain(p): a=np.arctan2(X(p),Z(p)); y=Y(p); r_=np.interp(y,[.05,.12,.30,.50,.60],[.215,.205,.200,.215,.20]).astype(f4); lipat=.012*np.abs(np.sin(a*3.2+.4))*np.clip((.5-y)/.3,0,1)*(Z(p)>0)+.022*np.exp(-((X(p)-.075)/.028)**2)*(Z(p)>0)*np.clip((.52-y)/.1,0,1); d=np.sqrt(X(p)**2+(Z(p)*1.12)**2)-r_-lipat; return smaks(d*.9,np.maximum(.045-y,y-.60),.022)
    B('kain',kain,(-.30,.0,-.28),(.30,.66,.28),'#ffffff',KAIN,4,'rok',130,3600)
    B('selop',lambda p:smaks(gab([elip(cer(p),(.095,.045,.115),(.082,.055,.120))],.05),.006-Y(p),.01),(-.20,-.02,-.03),(.20,.12,.26),'#f5bb3a',EMAS,0,'rok',90,900)
    def kipas(p): c=np.array((-.455,.50,.13),f4); q=(p-c)@Rz(.30)@Rx(-.10); a=np.arctan2(q[...,0],-q[...,1]); r_=np.sqrt(q[...,0]**2+q[...,1]**2); a2=np.arctan2(q[...,0],q[...,1]); d=np.maximum(np.maximum(r_-.30,.045-r_),(np.abs(a2)-1.12)*np.maximum(r_,.05)); return np.maximum(d,np.abs(q[...,2]-.010*np.sign(np.sin(a2*17))*np.abs(np.sin(a2*17))**.4)-.006)*.7
    B('kipas',kipas,(-.82,.40,.00),(-.14,.86,.24),'#e8356d',KAIN,5,'tanganR',150,4200)
# ============================================================ OM BRAM: juragan pantai
if nm=='bram':
    kulit('#a96a43',l=1.06,pipi=1.10,kaki_=1,rh=.050)
    PR=lambda p,g=0.: gab([TOR(p,.03+g),elip(p,(0,.665,.060),(.300+g,.240,.262+g))],.13)
    def kemejaT(p): return smin(PR(p),kapsul(cer(p),(.10,.98,-.01),BH,.105,.112),.07)
    def kemeja(p):
        q=cer(p); T=kemejaT(p); sl=ruas(q,[BH,SK],[.132,.128]); u=np.array(SK,f4)-np.array(BH,f4); u/=np.linalg.norm(u); sl=smaks(sl,(q-np.array(SK,f4))@u+.085,.012); d=smin(T-.026-.075*np.clip((.66-Y(p))/.24,0,1),sl,.05); d=smaks(d,-(lengan(q)-.028+np.clip(-((q-np.array(SK,f4))@u+.12)*3,0,.3)),.01); d=smaks(d,-(T-.004-.055*np.clip((.60-Y(p))/.18,0,1)+np.clip((Y(p)-.50)*3,0,.3)),.01); v=np.abs(X(p))-.11*np.clip((Y(p)-.88)/.17,0,1); d=smaks(d,-np.maximum(np.maximum(v,-Z(p)),.885-Y(p)),.018); d=smaks(d,.405+.02*np.cos(np.arctan2(X(p),Z(p))*3)-Y(p),.012); return smaks(d,Y(p)-1.075,.02)
    B('kemeja',kemeja,(-.54,.34,-.36),(.54,1.12,.44),'#ffffff',KAIN,6,'badanlengan',175,7400)
    B('dada',lambda p:potongY(PR(p)-.004,p,.80,1.04,.02),(-.30,.76,-.26),(.30,1.08,.36),'#a96a43',KUL,0,'badan',80,900)
    def kerah(p): q=cer(p); d=torus((p-np.array((0,1.045,.0),f4))@Rx(-.45),(0,0,0),.142,.032,1,(1,.95)); d=smaks(d,-np.maximum(np.abs(X(p))-.075,-Z(p)),.015); lid=kotak(q,(.128,.985,.175),(.056,.066,.014),.012,Rx(-.30)@Rz(.62)@Ry(.50)); return smin(d,lid,.03)
    B('kerah',kerah,(-.27,.86,-.22),(.27,1.16,.30),'#ffffff',KAIN,6,'badan',90,1700)
    B('kancing',lambda p:np.minimum(np.minimum(bola(p,(0,.82,.300),.017),bola(p,(0,.70,.352),.017)),np.minimum(bola(p,(0,.58,.348),.017),bola(p,(0,.47,.300),.017))),(-.04,.44,.27),(.04,.85,.38),'#f8efd8',KILAP,0,'badan',70,500)
    def rantai(p): o=None; 
    def rantai(p):
        o=None
        for i in range(17): a=-1.35+2.7*i/16; c=(.135*np.sin(a),1.035-.155*np.cos(a)**2*1.,.075+.150*np.cos(a)); d=bola(p,c,.0175); o=d if o is None else np.minimum(o,d)
        return smin(o,gab([silinder(p,(0,.835,.238),(0,.833,.262),.040,.008)],.01),.008)
    B('rantai',rantai,(-.19,.77,.02),(.19,1.08,.30),'#f7c23c',EMAS,0,'badan',100,2400)
    def celana(p): q=cer(p); d=gab([kapsul(q,(.125,.50,0),(.145,.30,0),.150,.150),elip(p,(0,.50,.015),(.262,.12,.215))],.06); return smaks(smaks(potongY(d,p,.285,.56,.015),-(kaki(q)-.018+np.clip((Y(p)-.34)*3,0,.3)),.01),-9+0*Y(p),.01)
    B('celana',celana,(-.34,.24,-.26),(.34,.60,.30),'#f3ead6',KAIN,1,'kaki',120,2400)
    B('sandalA',lambda p:potongY(gab([elip(cer(p),(.135,.03,.055),(.098,.2,.155)),elip(cer(p),(.130,.03,-.045),(.080,.2,.085))],.05),p,.002,.036,.012),(-.28,-.02,-.17),(.28,.07,.25),'#7a4a2a',KILAP,0,'kaki',110,1200)
    B('kakiB',lambda p:smaks(gab([elip(cer(p),(.133,.075,.055),(.075,.055,.125)),elip(cer(p),(.130,.10,-.025),(.070,.075,.070))]+[bola(cer(p),(.085+.028*i,.060,.168-.008*abs(i-1.2)),.023) for i in range(5)],.022),.034-Y(p),.01),(-.27,.0,-.13),(.27,.22,.22),'#a96a43',KUL,0,'kaki',130,2200)
    B('sandalT',lambda p:np.maximum(np.abs(gab([elip(cer(p),(.133,.075,.055),(.075,.055,.125))],.02)-.010)-.010,np.minimum(np.abs(Z(p)-.075-.25*(cer(p)[...,0]-.133))-.020,np.abs(Z(p)-.075+.25*(cer(p)[...,0]-.133))-.020)),(-.25,.03,.0),(.25,.17,.16),'#c9803f',KILAP,0,'kaki',120,1300)
    r=rs(6); H=[]
    for i in range(17): a=74+212*i/16; H.append(halus([S(a-6,52,.05),S(a+r.uniform(-4,4),78,.085),S(a+r.uniform(-3,7),102,.075),S(a+r.uniform(2,14),117+r.uniform(-6,6)-10*abs(i-8)/8,.095)],[.070,.090,.075,.014]))
    for s in(-1,1): H.append(halus([S(s*70,74,.050),S(s*70,92,.045),S(s*67,108,.032)],[.040,.040,.012]))
    ram=lambda p:rambut(p,H,.055,([0,.36,.42,.50,.6,1],[1.9,1.9,1.40,1.30,1.20,1.16]))
    B('rambut',ram,(-.68,1.00,-.68),(.68,1.80,.34),'#e4dfd6',RAM,0,'kepala',150,5200)
    def kumis(p):
        q=cer(p); o=ruas(q,[(.0,1.290,.432),(.075,1.282,.430),(.155,1.245,.395),(.215,1.262,.345),(.238,1.300,.320)],[.036,.050,.040,.024,.006])
        for i in range(4): o=smin(o,ruas(q,[(.01+.012*i,1.30-.012*i,.450),(.09,1.283-.018*i,.452-.004*i),(.170+.01*i,1.250-.006*i,.400)],[.016,.021,.006]),.010)
        return o
    B('kumis',kumis,(-.28,1.16,.24),(.28,1.36,.52),'#ece7de',RAM,0,'kepala',120,3000)
    B('alis',lambda p:ruas(cer(p),[(.070,1.574,.428),(.150,1.592,.404),(.240,1.532,.350)],[.018,.027,.008]),(-.28,1.50,.30),(.28,1.62,.48),'#e2dcd2',RAM,0,'kepala',90,700)
    KM=lambda q:(q-np.array((.150,1.425,.405),f4))@Ry(-.33)@Rx(.05)
    def lensaA(q): u=KM(q); return np.maximum(np.sqrt((u[...,0]/1.12)**2+((u[...,1]+.010)/(.92+.10*np.clip(u[...,1]/.1,-1,1)))**2)-.108,np.abs(u[...,2]+.25*(u[...,0]**2+u[...,1]**2)*3)-.012)
    B('lensa',lambda p:lensaA(cer(p))-.003,(-.32,1.28,.28),(.32,1.56,.48),'#1d1a2c',KACA,0,'kepala',150,2200)
    def bingkai(p): q=cer(p); u=KM(q); d=np.sqrt((u[...,0]/1.12)**2+((u[...,1]+.010)/(.92+.10*np.clip(u[...,1]/.1,-1,1)))**2)-.112; a=np.sqrt(d*d+(u[...,2]+.75*(u[...,0]**2+u[...,1]**2))**2)-.0125; return gab([a,ruas(q,[(0,1.470,.448),(.045,1.465,.440)],[.011,.011]),ruas(q,[(.262,1.455,.335),(.400,1.440,.190),(.462,1.425,.02)],[.012,.012,.012])],.012)
    B('bingkai',bingkai,(-.50,1.27,-.02),(.50,1.57,.50),'#f2b63c',EMAS,0,'kepala',170,3600)
    def topi(p): q=(p-np.array((0,1.735,-.03),f4))@Rx(-.10); r_=np.sqrt(q[...,0]**2+(q[...,2]*1.04)**2); a=np.arctan2(q[...,0],q[...,2]); br=np.maximum(np.abs(q[...,1]-.10*(r_/.62)**3+.035*np.cos(a*2)*(r_/.6)**2)-.016,r_-.625-.010*np.sin(a*5)); kp=smaks(np.sqrt(q[...,0]**2+(q[...,2]*1.04)**2)-(.405-.10*np.clip(q[...,1]/.30,0,1)),np.maximum(-q[...,1]-.01,q[...,1]-.265+.06*np.exp(-(q[...,0]/.10)**2)),.05); d=smin(br,kp,.045); return smaks(d,-(kepala(p,1.06)-.012),.02)
    B('topi',topi,(-.70,1.56,-.72),(.70,2.10,.66),'#efcf88',KAIN,7,'kepala',170,5600)
    def pita(p): q=(p-np.array((0,1.735,-.03),f4))@Rx(-.10); r_=np.sqrt(q[...,0]**2+(q[...,2]*1.04)**2); return np.maximum(np.abs(r_-(.405-.10*np.clip(q[...,1]/.30,0,1))-.004)-.014,np.abs(q[...,1]-.068)-.040)-.003
    B('pita',pita,(-.48,1.70,-.50),(.48,1.92,.44),'#d6352c',KAIN,1,'kepala',120,1500)
    def kelapa(p): c=np.array((.475,.525,.185),f4); q=(p-c)@Rx(.12); d=elip(q,(0,0,0),(.128,.128,.128)); d=smaks(d,q[...,1]-.088,.012); return smaks(d,-elip(q,(0,.095,0),(.082,.045,.082)),.010)
    B('kelapa',kelapa,(.31,.37,.02),(.64,.68,.35),'#6fae3e',KILAP,0,'tanganL',90,1700,lambda V,c:np.where((V[:,1:2]>.603),W('#f7f2df'),c*(.85+.35*np.clip((V[:,1:2]-.40)/.2,0,1))))
    B('sedotan',lambda p:np.minimum(ruas(p,[(.485,.56,.19),(.455,.745,.150),(.405,.790,.140)],[.0135]*3),ruas(p,[(.525,.59,.215),(.585,.80,.225)],[.007,.006])),(.37,.52,.10),(.62,.84,.26),'#ff5a7a',KILAP,0,'tanganL',90,600)
    def payung(p): c=np.array((.585,.80,.225),f4); q=(p-c)@Rz(.28); r_=np.sqrt(q[...,0]**2+q[...,2]**2); a=np.arctan2(q[...,0],q[...,2]); return np.maximum(np.abs(q[...,1]+r_*.45-.02)-.005,r_-.112+.008*np.abs(np.sin(a*4)))*.75
    B('payung',payung,(.44,.68,.08),(.74,.86,.37),'#ffb02e',KAIN,1,'tanganL',90,1200,lambda V,c:np.where((np.floor((np.arctan2(V[:,0:1]-.585,V[:,2:3]-.225)+PI)/(PI/4))%2)>0,W('#ff4d6d'),W('#ffd34d')))
# ============================================================ NALA: kurir kilat
if nm=='nala':
    kulit('#d49566',lengan_=0,l=.98,rh=.031)
    H=[]; r=rs(9)
    for i in range(14): a=58+244*i/13; L=r.uniform(-4,5); H.append(halus([S(a-4,40,.03),S(a,70,.072),S(a+2,98,.095),S(a+(5 if i%2 else -3),119+L,.118),S(a+(9 if i%2 else -7),133+L,.075)],[.080,.098,.094,.066,.010]))
    for i,(a,l) in enumerate(((-56,82),(-38,73),(-20,77),(-3,70),(14,76),(32,72),(50,81))): H.append(halus([S(a*.8,34,.035),S(a*.95,54,.062),S(a+3,66,.056),S(a+8,l+2,.030)],[.070,.080,.060,.009]))
    ram=lambda p:smaks(rambut(p,H,.040,([0,.2,.34,.42,.55,.7,1],[1.69,1.66,1.50,1.27,1.19,1.17,1.16])),-np.maximum(elip(p,(0,1.615,-.035),(.500,.420,.505))-.10,1.655-Y(p)),.02)
    B('rambut',ram,(-.70,.98,-.70),(.70,1.92,.58),'#2c2248',RAM,0,'kepala',170,8800,lambda V,c:c*(1-(k:=np.clip((1.34-V[:,1:2])/.18,0,1)))+W('#ec4899')*k)
    HL=lambda p:elip(p,(0,1.615,-.035),(.500,.420,.505))
    def helm(p): d=smaks(HL(p),1.665+.10*np.clip(-Z(p)/.5,-1,1)*-1.0-Y(p),.012); d=smaks(d,-(HL(p)+.045),.01); vis=kotak(p,(0,1.735,.470),(.255,.018,.085),.016,Rx(.20)); vis=smaks(vis,np.sqrt(X(p)**2+((Z(p)-.18)*.86)**2)-.335,.02); return smin(d,vis,.03)
    B('helm',helm,(-.58,1.50,-.62),(.58,2.08,.62),'#ffc22e',KILAP,0,'kepala',170,5200)
    B('garishelm',lambda p:np.maximum(np.abs(HL(p)-.006)-.009,np.maximum(np.abs(X(p))-.055,1.79-Y(p))),(-.10,1.70,-.60),(.10,2.08,.52),'#1c8f96',KILAP,0,'kepala',120,1500)
    B('bibirhelm',lambda p:np.maximum(np.abs(HL(p)+.012)-.022,np.abs(Y(p)-1.672-.10*np.clip(Z(p)/.5,-1,1))-.018)-.006,(-.56,1.52,-.60),(.56,1.82,.52),'#23262e',KILAP,0,'kepala',150,2200)
    GQ=lambda q:(q-np.array((.135,1.845,.400),f4))@Ry(-.30)@Rx(-.55)
    B('kacaG',lambda p:(lambda u:np.maximum(np.sqrt(u[...,0]**2+u[...,1]**2)-.088,np.abs(u[...,2])-.030))(GQ(cer(p)))-.006,(-.28,1.72,.28),(.28,1.97,.50),'#ff8a3c',KACA,0,'kepala',110,1400)
    B('bingkaiG',lambda p:(lambda q,u:gab([np.sqrt((np.sqrt(u[...,0]**2+u[...,1]**2)-.100)**2+(u[...,2]*.7)**2)-.024,ruas(q,[(0,1.855,.448),(.05,1.850,.440)],[.018,.018])],.012))(cer(p),GQ(cer(p))),(-.30,1.68,.24),(.30,2.0,.54),'#2d3140',KILAP,0,'kepala',130,2600)
    B('taliG',lambda p:np.maximum(np.abs(HL(p)-.008)-.011,np.maximum(np.abs(Y(p)-1.835-.07*np.clip(Z(p)/.4,-1,1))-.030,.0+np.sqrt(np.minimum(X(p)**2,1))*0+(Z(p)-.33)))-.003,(-.56,1.70,-.60),(.56,1.97,.38),'#2d3140',KAIN,1,'kepala',140,1900)
    def jaketT(p): return gab([TOR(p,.008),kapsul(cer(p),(.09,.97,-.01),BH,.100,.098)],.06)
    def jaket(p):
        q=cer(p); T=jaketT(p); lp=.008*np.sin(Y(p)*62)*np.clip((.60-Y(p))/.1,0,1); d=T-.040-lp-.012*np.clip((.66-Y(p))/.1,0,1); u=np.array(PG,f4)-np.array(SK,f4); u/=np.linalg.norm(u); sl=ruas(q,[BH,SK,PG],[.116,.106,.094])-.005*np.sin(((q-np.array(SK,f4))@u)*70)*np.clip(((q-np.array(SK,f4))@u+.02)/.08,0,1); sl=smaks(sl,(q-np.array(PG,f4))@u+.018,.012); d=smin(d,sl,.05); b=.028+.075*np.clip((Y(p)-.84)/.22,0,1); d=smaks(d,-np.maximum(np.abs(X(p))-b,-Z(p)),.018); d=smaks(d,-(T-.010),.01) if 0 else d; return smaks(smaks(d,.500-Y(p),.014),Y(p)-1.065,.02)
    B('jaket',jaket,(-.58,.44,-.32),(.58,1.12,.32),'#17a3a6',KAIN,8,'badanlengan',180,8000)
    B('kaosN',lambda p:potongY(jaketT(p)-.022,p,.50,1.03,.02),(-.30,.46,-.28),(.30,1.08,.28),'#262430',KAIN,1,'badan',90,1200)
    def kerah(p): d=torus((p-np.array((0,1.075,.0),f4))@Rx(-.22),(0,0,0),.150,.036,1,(1,1)); d=np.minimum(d,torus((p-np.array((0,1.120,-.008),f4))@Rx(-.22),(0,0,0),.158,.032,1,(1,1))); e=torus((p-np.array((0,1.075,.0),f4))@Rx(-.22),(0,0,0),.150,.036,1); d=smin(d,e,.05); return smaks(d,-np.maximum(np.abs(X(p))-.10,-Z(p)),.02)
    B('kerah',kerah,(-.23,.98,-.23),(.23,1.20,.24),'#12868c',KAIN,1,'badan',90,1700)
    def pantul(p): q=cer(p); T=jaketT(p); a=np.maximum(np.abs(T-.046)-.008,np.abs(Y(p)-.725)-.024); a=smaks(a,-np.maximum(np.abs(X(p))-.035,-Z(p)),.006); u=np.array(SK,f4)-np.array(BH,f4); L=np.linalg.norm(u); u/=L; h=(q-np.array(BH,f4))@u; b=np.maximum(np.abs(kapsul(q,BH,SK,.116,.106)-.003)-.008,np.abs(h-L*.62)-.022); return np.minimum(a,b)-.003
    B('pantul',pantul,(-.52,.66,-.30),(.52,.98,.30),'#ffe9a8',KILAP,0,'badanlengan',170,2600)
    B('resleting',lambda p:np.maximum(np.abs(np.abs(X(p))-.034-.075*np.clip((Y(p)-.84)/.22,0,1))-.007,np.maximum(np.abs(jaketT(p)-.044)-.010,np.maximum(-Z(p),np.maximum(.51-Y(p),Y(p)-1.03)))),(-.16,.48,.10),(.16,1.06,.30),'#f0b43a',EMAS,0,'badan',110,1200)
    def celana(p): q=cer(p); d=gab([kapsul(q,(.114,.52,0),(.132,.17,0),.130,.112),elip(p,(0,.535,0),(.232,.11,.185))],.06)-.006*np.sin(Y(p)*48+X(p)*9)*np.clip((.36-Y(p))/.1,0,1); sk=kotak(q,(.232,.385,.0),(.030,.066,.066),.018); return smin(potongY(d,p,.15,.565,.02),sk,.015)
    B('celana',celana,(-.32,.10,-.25),(.32,.62,.25),'#3a3f55',KAIN,1,'kaki',130,3000)
    B('lutut',lambda p:np.maximum(np.abs(kapsul(cer(p),(.114,.52,0),(.132,.17,0),.130,.112)-.008)-.014,np.maximum(np.sqrt(((cer(p)[...,0]-.124)/.9)**2+(Y(p)-.325)**2)-.066,-Z(p)))-.004,(-.24,.22,.04),(.24,.42,.20),'#ff7a2f',KILAP,0,'kaki',100,1100)
    B('bot',lambda p:smaks(gab([sepatu(cer(p),1.08),kapsul(cer(p),(.131,.10,-.01),(.131,.215,-.005),.112,.114)],.05),np.maximum(.040-Y(p),Y(p)-.215),.016),(-.30,.01,-.19),(.30,.26,.26),'#ff7a2f',KILAP,0,'kaki',130,2800)
    B('solbot',lambda p:potongY(gab([elip(cer(p),(.135,.05,.045),(.116,.2,.178)),elip(cer(p),(.130,.05,-.035),(.104,.2,.105))],.05)-.004*np.sign(np.sin(Z(p)*110)),p,.002,.052,.012),(-.30,-.02,-.19),(.30,.09,.27),'#23262e',KILAP,0,'kaki',120,1700)
    def ransel(p): return kotak(p,(0,.86,-.385),(.255,.290,.175),.045)
    B('ransel',ransel,(-.32,.52,-.62),(.32,1.20,-.17),'#ff7a2f',KAIN,1,'badan',90,1500)
    B('tutupR',lambda p:np.maximum(np.abs(kotak(p,(0,.86,-.385),(.255,.290,.175),.045)-.006)-.012,np.abs(Y(p)-1.045)-.030)-.004,(-.32,.98,-.62),(.32,1.12,-.17),'#ffe9a8',KILAP,0,'badan',110,1500)
    def kilat(p): q=p-np.array((0,.80,-.572),f4); P=[(-.02,.13),(.055,.13),(.022,.030),(.078,.030),(-.040,-.135),(-.004,-.012),(-.062,-.012)]; o=np.full(q.shape[:-1],1e9,f4); s=np.ones(q.shape[:-1],f4); x,y=q[...,0]*1.1,q[...,1]; n=len(P)
    def kilat(p):
        x,y=p[...,0]/1.35,(p[...,1]-.80)/1.35; P=[(-.02,.13),(.055,.13),(.022,.030),(.078,.030),(-.040,-.135),(-.004,-.012),(-.062,-.012)]; d=np.full(x.shape,1e9,f4); s=np.ones(x.shape,f4)
        for i in range(7):
            a,b=np.array(P[i]),np.array(P[i-1]); ex,ey=b-a; wx,wy=x-a[0],y-a[1]; t=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1); d=np.minimum(d,(wx-ex*t)**2+(wy-ey*t)**2); c1,c2,c3=y>=a[1],y<b[1],ex*wy>ey*wx; s=np.where((c1&c2&c3)|(~c1&~c2&~c3),-s,s)
        return np.maximum(s*np.sqrt(d)*1.35,np.abs(p[...,2]+.562)-.014)-.004
    B('kilat',kilat,(-.15,.58,-.60),(.15,1.0,-.53),'#fff4d0',KILAP,0,'badan',90,900)
    B('taliR',lambda p:np.maximum(np.abs(jaketT(p)-.050)-.011,np.maximum(np.abs(np.abs(X(p))-.150-.02*np.sin(Y(p)*6))-.030,np.maximum(.64-Y(p),Y(p)-1.10)))-.004,(-.24,.60,-.30),(.24,1.14,.30),'#2d3140',KAIN,1,'badan',120,1900)
    B('sarung',lambda p:smaks(tangan(cer(p))-.012,-(cer(p)[...,1]*-1+.495),.008)*1. if 0 else np.maximum(tangan(cer(p))-.011,.492-Y(p)),(-.56,.46,-.02),(.56,.64,.20),'#2d3140',KAIN,1,'lengan',170,1500)
# ============================================================ warga Warung Senja
def torso(p,tebal=0.,perut=0.): return smin(gab([TOR(p,tebal+perut*.3),elip(p,(0,.66,.045),(.225+perut,.235,.19+perut))],.12) if perut else TOR(p,tebal),kapsul(cer(p),(.10,.98,-.01),BH,.098,.104),.06)
_UL=np.array(SK,f4)-np.array(BH,f4); _UL/=np.linalg.norm(_UL); _UB=np.array(PG,f4)-np.array(SK,f4); _UB/=np.linalg.norm(_UB)
def atasan(p,tebal=.030,len_='pendek',bawah=.44,leher=.055,perut=0.,gembung=0.,mekar=.012): # baju dalam satu cangkang; leher: lebar kerah
    q=cer(p); T=torso(p,.006,perut); fl=mekar*np.clip((.66-Y(p))/.20,0,1); d=T-tebal-fl
    if len_=='pendek': sl=smaks(ruas(q,[BH,SK],[.120+gembung,.114+gembung]),(q-np.array(SK,f4))@_UL+.070,.014); sl=smaks(sl,-(lengan(q)-.026+np.clip(-((q-np.array(SK,f4))@_UL+.115)*3,0,.3)),.01)
    elif len_=='gulung': sl=smaks(ruas(q,[BH,SK,PG],[.112,.100,.095]),(q-np.array(SK,f4))@_UB-.030,.014)
    else: sl=smaks(ruas(q,[BH,SK,PG],[.112,.098,.086]),(q-np.array(PG,f4))@_UB+.022,.012)
    d=smin(d,sl,.05); d=smaks(d,-np.maximum(ln((p-np.array((0,1.075,.06),f4))*np.array((1,1.3,1),f4))-.125-leher,.9-Y(p)),.014); d=smaks(d,bawah-Y(p),.014); d=smaks(d,-(T-.004-fl+np.clip((Y(p)-bawah-.05)*3,0,.3)),.01); return smaks(d,Y(p)-1.075,.02)
def celanaP(p,atas=.565,bwh=.115,r1=.132,r2=.112,perut=0.): q=cer(p); d=gab([kapsul(q,(.112,.53,0),(.130,.135,0),r1,r2)-.004*np.sin(Y(p)*44+X(p)*7),elip(p,(0,.545,.012*(perut>0)),(.232+perut,.12,.182+perut))],.06); return potongY(d,p,bwh,atas,.018)
def sepatuP(w,solw,h=1.): 
    B('sepatu',lambda p:smaks(sepatu(cer(p),h),.040-Y(p),.012),(-.28,.01,-.17),(.28,.24,.25),w,KILAP,0,'kaki',120,2000); B('sol',lambda p:potongY(gab([elip(cer(p),(.135,.05,.045),(.108*h,.2,.165*h)),elip(cer(p),(.130,.05,-.035),(.095*h,.2,.095*h))],.05),p,.002,.050,.014),(-.29,-.02,-.18),(.29,.08,.26),solw,KILAP,0,'kaki',100,1000)
def celemek(w,w2,dada=1): # celemek melilit depan, bertali di belakang
    T=lambda p:torso(p,.006)
    def f(p):
        az=np.arctan2(X(p),Z(p)); rok=np.sqrt(X(p)**2+(Z(p)*1.10)**2)-np.interp(Y(p),[.24,.40,.60,.72],[.292,.285,.262,.250]).astype(f4); d=np.where(Y(p)>.66,T(p)-.046,smin(T(p)-.050,rok,.03)); d=np.abs(d)-.010; lebar=np.interp(Y(p),[.24,.30,.56,.66,.74,.98],[.95,1.18,1.42,1.30,.80,.62]).astype(f4) if dada else np.interp(Y(p),[.24,.30,.56],[.95,1.18,1.42]).astype(f4); d=smaks(d,(np.abs(az)-lebar)*.22,.012); return smaks(d,np.maximum(.265+.02*np.cos(az*2.2)-Y(p),Y(p)-(.965 if dada else .60)),.016)*.85
    B('celemek',f,(-.36,.20,-.12),(.36,1.02,.36),w,KAIN,1,'badan',140,2600)
    B('saku',lambda p:np.maximum(np.abs(np.sqrt(X(p)**2+(Z(p)*1.10)**2)-np.interp(Y(p),[.24,.40,.60,.72],[.292,.285,.262,.250]).astype(f4)-.016)-.010,np.maximum(np.abs(X(p))-.115,np.abs(Y(p)-.44)-.070))-.006,(-.16,.34,.18),(.16,.54,.36),w2,KAIN,1,'badan',90,900)
    B('tali',lambda p:np.minimum(np.maximum(np.abs(T(p)-.050)-.010,np.abs(Y(p)-.592)-.022),np.maximum(np.maximum(np.abs(T(p)-.046)-.010,np.abs(np.abs(X(p))-.128+.10*np.clip((Y(p)-.95)/.12,0,1))-.020),np.maximum(.93-Y(p),Y(p)-1.09)) if dada else 9.)-.004,(-.34,.54,-.30),(.34,1.10,.32),w2,KAIN,1,'badan',130,2000)
    def pita(p): o=gab([torus((np.abs(X(p))[...,None]*np.array((1,0,0),f4)+p*np.array((0,1,1),f4)),(.070,.600,-.262),.052,.018,2,(1,.72)),bola(p,(0,.598,-.262),.030)],.02); return gab([o,ruas(cer(p),[(.01,.59,-.265),(.05,.50,-.285),(.075,.41,-.275)],[.018,.022,.020])],.015)
    B('pita',pita,(-.18,.36,-.32),(.18,.68,-.20),w2,KAIN,1,'badan',90,1400)
def kacamata(w='#f2b63c',R=.098,y=1.425): # bingkai bundar tanpa lensa supaya matanya kelihatan
    KM=lambda q:(q-np.array((.150,y,.446),f4))@Ry(-.30)@Rx(.05)
    def f(p): q=cer(p); u=KM(q); d=np.sqrt(u[...,0]**2+u[...,1]**2)-R; a=np.sqrt(d*d+(u[...,2]+.35*(u[...,0]**2+u[...,1]**2))**2)-.0115; return gab([a,ruas(q,[(0,y+.030,.474),(.055,y+.028,.468)],[.010,.010]),ruas(q,[(.245,y+.02,.405),(.395,y+.01,.190),(.455,y,.02)],[.011,.011,.011])],.012)
    B('bingkai',f,(-.50,y-.16,-.02),(.50,y+.14,.50),w,EMAS,0,'kepala',165,2800)
if nm in('sekar','bima'): # dua pelayan: lurik dan celemek
    kulit('#d39c6c' if nm=='sekar' else '#b77a4e',l=.98 if nm=='sekar' else 1.,rh=.032); r=rs(11); H=[]
    if nm=='sekar':
        for s in(-1,1):
            for i in range(5): t_=i/4; a=-8+s*(3+62*t_); H.append(halus([S(a,52+12*t_,.006),S(a+s*(24-10*t_),40+22*t_,.056),S(s*(96+10*t_),48+20*t_,.058),S(s*(146+6*t_),46+14*t_,.050),S(s*178,50,.06)],[.034,.074,.080,.070,.034]))
            for i in range(3): a=s*(100+27*i); H.append(halus([S(a,106,.010),S(a+s*12,82,.042),S(s*176,56+4*i,.055)],[.032,.066,.045]))
            H.append(halus([S(s*60,58,.030),S(s*74,78,.044),S(s*72,100,.040),S(s*62,121,.044)],[.030,.036,.026,.005]))
        for i,(a,l) in enumerate(((-30,69),(-14,72),(4,67))): H.append(halus([S(a*.8-6,40,.035),S(a,54,.055),S(a+4,l,.030)],[.05,.058,.009]))
        ram=lambda p:rambut(p,H,.028,([0,.10,.2,.36,.46,.55,.7,1],[1.735,1.725,1.695,1.585,1.44,1.33,1.25,1.22]),.024)
        B('rambut',ram,(-.62,1.02,-.62),(.62,2.06,.52),'#46271c',RAM,0,'kepala',160,6200,lambda V,c:c*(1+.55*np.clip((V[:,1:2]-1.7)/.2,0,1)))
        K_=[halus([(x,1.83,-.36),(x*1.6+.02,1.90,-.55),(x*2.0+.03,1.72-.02*k,-.70),(x*1.7+.05,1.45-.03*k,-.68),(x*.9+.10,1.24-.03*(k%3),-.58)],[.05,.085,.098,.075,.010]) for k,x in enumerate((-.07,0,.07,-.035,.035))]
        def kuncir(p): o=None; 
        def kuncir(p):
            o=None
            for P,R in K_: d=ruas(p,P,R); o=d if o is None else smin(o,d,.024)
            return o
        B('kuncir',kuncir,(-.34,1.08,-.88),(.40,2.06,-.28),'#46271c',RAM,0,'kepala',120,3000)
    else:
        KRT=[]; g=rs(5)
        for i in range(118):
            y_=1-2*(i+.5)/118; w_=np.sqrt(1-y_*y_); v=np.array((w_*np.cos(i*2.39996),y_,w_*np.sin(i*2.39996))); a=np.degrees(np.arctan2(v[0],v[2])); th=np.degrees(np.arccos(v[1])); lim=np.interp(abs(a)/180,[0,.2,.36,.45,.6,1],[52,56,66,86,112,118])
            if th<lim: KRT.append((S(a,th,.040+.030*(th<50)),.074+g.uniform(-.010,.012)))
        for a in range(-60,61,20): KRT.append((S(a,50-abs(a)*.02,.050),.082))
        def ram(p):
            d=smaks(kepala(p)-.050,np.interp(np.abs(np.arctan2(X(p),Z(p)))/PI,[0,.18,.34,.43,.52,.66,1.],[1.735,1.72,1.62,1.43,1.29,1.19,1.16]).astype(f4)-Y(p),.03)
            for c,rr in KRT: d=smin(d,bola(p,c,rr),.022)
            return d
        B('rambut',ram,(-.66,1.04,-.66),(.66,2.14,.60),'#2e1d19',RAM,0,'kepala',165,8200,lambda V,c:c*(1+.6*np.clip((V[:,1:2]-1.75)/.3,0,1)))
        B('sideburn',lambda p:ruas(cer(p),[S(76,64,.04),S(80,84,.036),S(78,99,.020)],[.05,.042,.008]),(-.56,1.28,-.02),(.56,1.72,.22),'#2e1d19',RAM,0,'kepala',90,700)
    # ikat kepala batik
    BD=lambda p:(p-np.array((0,1.715,-.02),f4))@Rx(.16 if nm=='sekar' else -.10)
    def ikat(p): q=BD(p); return np.maximum(np.abs(elip(p,(0,1.50,-.01),(.505,.475,.505) if nm=='sekar' else (.535,.52,.535)))-.016,np.abs(q[...,1]-.03*np.cos(np.arctan2(q[...,0],q[...,2])))-.052)-.006
    B('ikat',ikat,(-.60,1.50,-.62),(.60,1.98,.60),'#ffffff',KAIN,2,'kepala',160,2600)
    if nm=='sekar': 
        def simpul(p): q=(p-np.array((.16,1.93,.26),f4))@Rz(.35)@Rx(.5); qa=np.stack([np.abs(q[...,0]),q[...,1],q[...,2]],-1); return gab([elip((qa-np.array((.085,.02,0),f4))@Rz(-.5),(0,0,0),(.088,.050,.030)),bola(q,(0,0,0),.036)],.02)
        B('simpul',simpul,(-.06,1.78,.12),(.40,2.10,.42),'#ffffff',KAIN,2,'kepala',80,1100)
    else:
        B('simpul',lambda p:gab([bola(p,(.30,1.70,-.46),.042),ruas(p,[(.31,1.70,-.47),(.42,1.60,-.52),(.46,1.47,-.50)],[.020,.036,.020]),ruas(p,[(.31,1.69,-.47),(.36,1.54,-.55),(.34,1.42,-.56)],[.020,.034,.018])],.02),(.22,1.36,-.62),(.54,1.78,-.38),'#ffffff',KAIN,2,'kepala',80,1100)
    B('baju',lambda p:atasan(p,.030,'gulung' if nm=='bima' else 'pendek',.44,gembung=.012 if nm=='sekar' else 0),(-.58,.40,-.34),(.58,1.12,.34),'#ffffff',KAIN,9,'badanlengan',165,5600)
    B('manset',lambda p:smin(np.maximum(np.abs(ruas(cer(p),[BH,SK,PG],[.112,.100,.095])-.004)-.012,np.abs((cer(p)-np.array(SK,f4))@_UB-.016)-.022)-.004 if nm=='bima' else np.maximum(np.abs(ruas(cer(p),[BH,SK],[.132,.126])-.002)-.010,np.abs((cer(p)-np.array(SK,f4))@_UL+.082)-.016)-.004,9.,.01),(-.54,.60,-.16),(.54,.92,.18),'#fff3dc',KAIN,1,'badanlengan',150,1700)
    def kerah(p): q=cer(p); d=torus((p-np.array((0,1.045,.012),f4))@Rx(-.35),(0,0,0),.130,.030,1,(1,.95)); d=smaks(d,-np.maximum(np.abs(X(p))-.035,-Z(p)),.015); lid=kotak(q,(.088,.990,.155),(.046,.044,.013),.012,Rx(-.25)@Rz(.55)@Ry(.42)); return smin(d,lid,.03)
    B('kerah',kerah,(-.24,.88,-.20),(.24,1.14,.26),'#fff3dc',KAIN,1,'badan',90,1400)
    celemek('#16756f' if nm=='sekar' else '#a8322f','#f1b33c'); B('celana',lambda p:celanaP(p),(-.30,.08,-.24),(.30,.64,.24),'#3a3450' if nm=='sekar' else '#4a3a30',KAIN,1,'kaki',120,2400); sepatuP('#f7f3ea' if nm=='sekar' else '#e9b44a','#e8622c' if nm=='sekar' else '#fff3dc')
if nm=='ratih': # Nenek Ratih
    kulit('#d6a47c',l=1.0,pipi=1.08,rh=.040); r=rs(5); H=[]
    for s in(-1,1):
        for i in range(6): t_=i/5; a=s*(3+72*t_); H.append(halus([S(a,53+12*t_,.004),S(a+s*(24-10*t_),40+22*t_,.055),S(s*(98+10*t_),46+20*t_,.060),S(s*(142+6*t_),44+12*t_,.050),S(s*176,38,.05)],[.034,.074,.082,.070,.030]))
        for i in range(3): a=s*(100+27*i); H.append(halus([S(a,106,.010),S(a+s*12,82,.045),S(s*176,50+4*i,.055)],[.032,.068,.045]))
    ram=lambda p:rambut(p,H,.026,([0,.10,.2,.36,.46,.55,.7,1],[1.74,1.73,1.70,1.59,1.44,1.33,1.26,1.23]),.022)
    B('rambut',ram,(-.62,1.02,-.62),(.62,2.04,.50),'#e2dcd6',RAM,0,'kepala',160,6000)
    def sanggul(p): c=np.array((0,1.955,-.20),f4); q=(p-c)@Rx(1.25); a=np.arctan2(q[...,1],q[...,0]); d=np.sqrt(q[...,0]**2+q[...,1]**2); return np.sqrt((d-.075)**2+(q[...,2]*1.0)**2)-.092-.006*np.sin(a*6+d*46)
    B('sanggul',sanggul,(-.24,1.78,-.44),(.24,2.16,.06),'#d6cfc9',RAM,0,'kepala',95,2600)
    B('tusuk',lambda p:np.minimum(kapsul(p,(-.22,1.92,-.20),(.24,2.03,-.18),.011),bola(p,(.255,2.033,-.18),.030)),(-.26,1.86,-.26),(.32,2.10,-.12),'#e4406a',KILAP,0,'kepala',80,600)
    kacamata('#e8b04a',.104,1.418); B('alis',lambda p:ruas(cer(p),[(.085,1.570,.430),(.150,1.588,.410),(.222,1.560,.362)],[.010,.014,.006]),(-.26,1.53,.32),(.26,1.62,.46),'#d6cfc9',RAM,0,'kepala',80,500)
    B('anting',lambda p:np.minimum(bola(cer(p),(.432,1.262,.012),.026),bola(cer(p),(.432,1.215,.012),.020)),(-.48,1.17,-.04),(.48,1.30,.06),'#fff6ea',KILAP,0,'kepala',120,500)
    B('baju',lambda p:atasan(p,.028,'panjang',.40,leher=.02,perut=.012),(-.58,.36,-.36),(.58,1.12,.36),'#c77bb0',KAIN,3,'badanlengan',165,5600)
    def selendang(p): T=torso(p,.006,.012); q=p; az=np.arctan2(X(p),Z(p)); h=Y(p)-(.905-.05*np.cos(az)+.02*np.abs(np.sin(az))); d=np.maximum(np.abs(smin(T,ruas(cer(p),[BH,SK],[.112,.100]),.04)-.050-.010*np.sin(h*60))-.014,np.abs(h)-.085); d=smaks(d,-np.maximum(np.abs(X(p))-.03,-Z(p)),.02); uj=np.minimum(ruas(p,[(.04,.86,.235),(.075,.70,.268),(.07,.52,.282)],[.05,.052,.055]),ruas(p,[(-.04,.86,.235),(-.085,.72,.266),(-.09,.58,.280)],[.05,.052,.055])); uj=np.maximum(uj,np.abs(Z(p)-(.262+.02*np.sin(X(p)*70)))-.018); return smin(d,uj,.03)
    B('selendang',selendang,(-.46,.42,-.32),(.46,1.06,.36),'#ffffff',KAIN,2,'badanlengan',150,3800); B('simpul',lambda p:gab([bola(p,(0,.868,.262),.038)],.01),(-.06,.80,.20),(.06,.92,.32),'#f7c548',EMAS,0,'badan',50,300)
    def kain(p): a=np.arctan2(X(p),Z(p)); y=Y(p); r_=np.interp(y,[.05,.12,.30,.50,.60],[.225,.215,.212,.222,.20]).astype(f4); lipat=.012*np.abs(np.sin(a*3.2+.4))*np.clip((.5-y)/.3,0,1)*(Z(p)>0); d=np.sqrt(X(p)**2+(Z(p)*1.12)**2)-r_-lipat; return smaks(d*.9,np.maximum(.045-y,y-.60),.022)
    B('kain',kain,(-.30,.0,-.28),(.30,.66,.28),'#ffffff',KAIN,4,'rok',120,2800); B('selop',lambda p:smaks(gab([elip(cer(p),(.095,.045,.115),(.082,.055,.120))],.05),.006-Y(p),.01),(-.20,-.02,-.03),(.20,.12,.26),'#8a3f5f',KILAP,0,'rok',80,700)
if nm=='jo': # Bang Jo, nelayan
    kulit('#9a5e3b',l=1.03,pipi=1.04,kaki_=1,rh=.042); r=rs(8); H=[]
    for i in range(15): a=70+220*i/14; H.append(halus([S(a-6,56,.03),S(a,78,.048),S(a+4,98,.036),S(a+8,112+r.uniform(-6,6),.014)],[.060,.070,.056,.009]))
    ram=lambda p:rambut(p,H,.036,([0,.2,.34,.43,.52,.66,1.],[1.70,1.69,1.60,1.40,1.29,1.19,1.16])); B('rambut',ram,(-.60,1.04,-.60),(.60,1.80,.52),'#231a1c',RAM,0,'kepala',145,4400)
    BK=lambda p:(p-np.array((0,1.70,-.02),f4))@Rx(-.05)
    def topi(p): q=BK(p); r_=np.sqrt(q[...,0]**2+(q[...,2]*1.03)**2); a=np.arctan2(q[...,0],q[...,2]); atas=smaks(r_-(.470-.16*np.clip(q[...,1]/.34,0,1)),np.maximum(-q[...,1]-.01,q[...,1]-.300),.07); pg=np.maximum(np.abs(q[...,1]+.42*(r_-.44)-.012+.018*np.sin(a*3))*.88-.017,np.maximum(r_-.640,.38-r_)); return smaks(smin(atas,pg,.03),-(kepala(p,1.03)-.030),.02)
    B('topi',topi,(-.72,1.50,-.72),(.72,2.10,.70),'#2c4f82',KAIN,1,'kepala',165,4800,lambda V,c:np.where((np.abs(V[:,1:2]-1.775)<.028),W('#f4ead2'),c))
    B('baju',lambda p:atasan(p,.028,'pendek',.47,leher=.03,perut=.02),(-.58,.38,-.38),(.58,1.12,.40),'#ffffff',KAIN,10,'badanlengan',165,5200)
    def rompi(p): T=torso(p,.006,.02); d=np.abs(T-.062)-.026; d=smaks(d,-(ruas(cer(p),[BH,SK],[.150,.150])+np.clip((Y(p)-1.02)*2,0,.2)),.03); d=smaks(d,-np.maximum(np.abs(X(p))-(.032+.10*np.clip((Y(p)-.86)/.2,0,1)),-Z(p)),.02); return smaks(d,np.maximum(.50-Y(p),Y(p)-1.06),.03)
    B('rompi',rompi,(-.42,.44,-.38),(.42,1.12,.42),'#ff7a2f',KILAP,1,'badan',140,4200)
    B('gesper',lambda p:np.minimum(kotak(p,(0,.80,.312),(.060,.022,.016),.008),kotak(p,(0,.64,.342),(.060,.022,.016),.008)),(-.08,.60,.27),(.08,.84,.38),'#2d3140',KILAP,0,'badan',70,500); B('pantul',lambda p:np.maximum(np.maximum(np.abs(torso(p,.006,.02)-.090)-.007,np.abs(Y(p)-.725)-.022),-np.maximum(np.abs(X(p))-.075,-Z(p)))-.002,(-.40,.68,-.38),(.40,.78,.40),'#fff0c2',KILAP,0,'badan',130,1500)
    B('celana',lambda p:celanaP(p,.56,.27,.142,.140,.02),(-.32,.24,-.26),(.32,.62,.28),'#5a6b4e',KAIN,1,'kaki',110,2000)
    B('bot',lambda p:smaks(gab([sepatu(cer(p),1.08),kapsul(cer(p),(.131,.10,-.01),(.129,.255,-.005),.108,.112)],.05),np.maximum(.040-Y(p),Y(p)-.250),.016),(-.30,.01,-.19),(.30,.30,.26),'#e8b52c',KILAP,0,'kaki',120,2200); B('solbot',lambda p:potongY(gab([elip(cer(p),(.135,.05,.045),(.116,.2,.178)),elip(cer(p),(.130,.05,-.035),(.104,.2,.105))],.05),p,.002,.052,.012),(-.30,-.02,-.19),(.30,.09,.27),'#4a3220',KILAP,0,'kaki',100,900)
    B('handuk',lambda p:np.maximum(torus((p-np.array((0,1.035,.01),f4))@Rx(-.30),(0,0,0),.172,.045,1,(1,.98)),-9.),(-.26,.88,-.24),(.26,1.16,.26),'#f4ead2',KAIN,1,'badan',85,1300)
if nm=='caca': # Caca, anak SD
    kulit('#d79f70',l=1.02,pipi=1.10,kaki_=1,rh=.032); r=rs(9); H=[]
    for s in(-1,1):
        for i in range(5): t_=i/4; a=s*(2+66*t_); H.append(halus([S(a,50+14*t_,.006),S(a+s*(26-10*t_),46+20*t_,.045),S(s*(92+6*t_),62+16*t_,.045)],[.034,.070,.040]))
        for i in range(4): a=s*(176-24*i); H.append(halus([S(a,34,.03),S(a-s*14,66,.045),S(s*100,86,.040)],[.055,.072,.040]))
    for i,(a,l) in enumerate(((-38,72),(-20,76),(-2,72),(16,77),(35,71))): H.append(halus([S(a*.7,34,.035),S(a*.9,52,.058),S(a+2,l,.030)],[.062,.072,.012]))
    ram=lambda p:rambut(p,H,.034,([0,.2,.34,.42,.55,.7,1],[1.71,1.69,1.57,1.40,1.27,1.20,1.18]),.026); B('rambut',ram,(-.60,1.04,-.60),(.60,2.02,.56),'#2a1a1c',RAM,0,'kepala',160,5800)
    def kuncir(p): 
        q=cer(p); o=None
        for k in range(4): a=k*1.57; P,R=halus([(.46,1.50,-.10),(.62+.03*np.cos(a),1.50+.03*np.sin(a),-.12),(.70+.04*np.cos(a),1.34,-.10+.04*np.sin(a)),(.66+.02*np.cos(a),1.14-.02*k,-.06+.03*np.sin(a))],[.045,.068,.062,.008]); d=ruas(q,P,R); o=d if o is None else smin(o,d,.02)
        return o
    B('kuncir',kuncir,(-.84,1.04,-.26),(.84,1.64,.06),'#2a1a1c',RAM,0,'kepala',170,3000)
    B('pita',lambda p:(lambda q:gab([torus(q,(.50,1.505,-.105),.052,.026,0),elip(q,(.53,1.60,-.105),(.030,.062,.060)),elip(q,(.53,1.415,-.105),(.026,.050,.052))],.02))(cer(p)),(-.62,1.34,-.22),(.62,1.70,.02),'#e8433f',KAIN,1,'kepala',150,2000)
    B('baju',lambda p:atasan(p,.030,'pendek',.46,leher=.03),(-.58,.42,-.32),(.58,1.12,.32),'#fbf7ee',KAIN,1,'badanlengan',150,4400)
    def kerah(p): q=cer(p); d=torus((p-np.array((0,1.045,.012),f4))@Rx(-.35),(0,0,0),.130,.030,1,(1,.95)); lid=kotak(q,(.095,.990,.155),(.050,.048,.013),.012,Rx(-.25)@Rz(.55)@Ry(.42)); return smin(smaks(d,-np.maximum(np.abs(X(p))-.02,-Z(p)),.015),lid,.03)
    B('kerah',kerah,(-.24,.88,-.20),(.24,1.14,.26),'#fbf7ee',KAIN,1,'badan',90,1300)
    B('dasi',lambda p:np.maximum(np.abs(Z(p)-.232+.10*(Y(p)-.80)**2*0+.20*np.clip(Y(p)-.86,0,1))-.014,np.maximum(np.abs(X(p))-np.interp(Y(p),[.58,.64,.90,.94,.985],[.0,.056,.030,.036,.044]).astype(f4),np.maximum(.585-Y(p),Y(p)-.985)))-.005,(-.08,.55,.15),(.08,1.01,.28),'#d8322f',KAIN,1,'badan',90,700)
    def rok(p): a=np.arctan2(X(p),Z(p)); r_=np.interp(Y(p),[.26,.40,.58],[.345,.295,.225]).astype(f4)+.014*np.sin(a*14)*np.clip((.58-Y(p))/.2,0,1); d=np.sqrt(X(p)**2+(Z(p)*1.10)**2)-r_; d=smaks(d*.85,np.maximum(.275-Y(p),Y(p)-.60),.015); return smaks(d,-(np.sqrt(X(p)**2+(Z(p)*1.10)**2)-r_+.03+np.clip((Y(p)-.32)*3,0,.3)),.01)
    B('rok',rok,(-.40,.24,-.38),(.40,.64,.38),'#d8322f',KAIN,1,'rok',130,3200); B('kaus',lambda p:potongY(kaki(cer(p),.112,.094),p,.10,.24,.012),(-.27,.06,-.13),(.27,.28,.13),'#fbf7ee',KAIN,1,'kaki',80,700); sepatuP('#2b2733','#fbf7ee')
    B('tas',lambda p:gab([kotak(p,(0,.80,-.315),(.200,.215,.105),.06),kotak(p,(0,.72,-.425),(.140,.095,.040),.03)],.02),(-.26,.52,-.50),(.26,1.06,-.16),'#ffc233',KILAP,1,'badan',85,1400); B('taliT',lambda p:np.maximum(np.abs(torso(p,.006)-.050)-.012,np.maximum(np.abs(np.abs(X(p))-.150)-.026,np.maximum(.66-Y(p),Y(p)-1.10)))-.004,(-.24,.62,-.30),(.24,1.14,.30),'#e8622c',KAIN,1,'badan',110,1500)
if nm=='rani': # Dokter Rani, habis jaga malam
    kulit('#dda97e',l=.97,rh=.031); r=rs(13); H=[]
    for s in(-1,1):
        for i in range(6): t_=i/5; a=16+s*(4+62*t_); H.append(halus([S(a,50+13*t_,.004),S(a+s*(26-10*t_),40+22*t_,.055),S(s*(98+10*t_),50+20*t_,.055),S(s*(142+6*t_),40+12*t_,.050),S(s*176,30,.05)],[.034,.074,.080,.070,.030]))
        for i in range(3): a=s*(100+27*i); H.append(halus([S(a,108,.010),S(a+s*12,82,.045),S(s*176,48+4*i,.055)],[.032,.068,.045]))
        H.append(halus([S(s*58,56,.034),S(s*72,76,.052),S(s*70,98,.046),S(s*60,122,.055)],[.032,.036,.024,.005]))
    H.append(halus([S(10,36,.05),S(-14,52,.075),S(-34,70,.045)],[.05,.055,.008])); H.append(halus([S(20,38,.05),S(36,54,.070),S(50,74,.050)],[.045,.045,.008]))
    ram=lambda p:rambut(p,H,.026,([0,.10,.2,.36,.46,.55,.7,1],[1.735,1.725,1.695,1.585,1.44,1.33,1.26,1.23]),.022); B('rambut',ram,(-.62,1.02,-.62),(.62,2.06,.52),'#5a3422',RAM,0,'kepala',160,6200,lambda V,c:c*(1+.5*np.clip((V[:,1:2]-1.7)/.2,0,1)))
    def cepol(p): c=np.array((0,2.00,-.14),f4); o=bola(p,c,.125)-.012*np.sin(X(p)*38+Y(p)*30)*np.sin(Z(p)*36); 
    def cepol(p):
        c=np.array((0,1.985,-.16),f4); o=bola(p,c,.128)
        for k in range(7): a=k*.9; o=smin(o,ruas(p,*halus([c+np.array((.10*np.cos(a),.02,.10*np.sin(a)),f4),c+np.array((.13*np.cos(a+.8),.09,.13*np.sin(a+.8)),f4),c+np.array((.20*np.cos(a+1.3),.13+.03*(k%3),.20*np.sin(a+1.3)),f4)],[.05,.045,.006])),.02)
        return o
    B('cepol',cepol,(-.30,1.80,-.44),(.30,2.26,.12),'#5a3422',RAM,0,'kepala',100,2600); B('karet',lambda p:torus(p,(0,1.885,-.15),.105,.024,1),(-.16,1.84,-.30),(.16,1.93,.0),'#ff7a8a',KAIN,1,'kepala',60,500); B('pulpen',lambda p:np.minimum(kapsul(p,(-.20,1.99,-.10),(.20,2.05,-.20),.013),kapsul(p,(.20,2.05,-.20),(.235,2.055,-.208),.018)),(-.24,1.94,-.26),(.28,2.10,-.06),'#3f7fd1',KILAP,0,'kepala',80,400)
    def scrub(p): d=atasan(p,.034,'pendek',.41,leher=.0,mekar=.055); return smaks(d,-np.maximum(np.maximum(np.abs(X(p))-.105*np.clip((Y(p)-.845)/.21,0,1),-Z(p)),.845-Y(p)),.012)
    B('baju',scrub,(-.58,.38,-.34),(.58,1.12,.34),'#2a9d92',KAIN,1,'badanlengan',160,5200); B('dalam',lambda p:potongY(torso(p,.002),p,.78,1.00,.02),(-.30,.74,-.24),(.30,1.04,.28),'#f4efe6',KAIN,1,'badan',80,700)
    B('sakuD',lambda p:np.maximum(np.abs(torso(p,.006)-.036)-.008,np.maximum(np.abs(X(p)-.115)-.048,np.maximum(np.abs(Y(p)-.80)-.050,-Z(p))))-.004,(.05,.73,.10),(.19,.87,.28),'#23877d',KAIN,1,'badan',60,500); B('lencana',lambda p:kotak(p,(.118,.835,.252),(.030,.022,.008),.005,Ry(-.45)),(.07,.79,.20),(.17,.88,.29),'#fff6ea',KILAP,0,'badan',50,200)
    ST=halus([(-.150,1.035,-.10),(-.165,1.030,.06),(-.125,.93,.205),(-.06,.80,.262),(-.02,.72,.272),(.02,.73,.272)],[.017]*6,5); S2=halus([(-.150,1.035,-.10),(0,1.075,-.165),(.150,1.035,-.10),(.165,1.030,.06),(.130,.93,.205),(.085,.80,.255),(.02,.73,.272)],[.017]*7,5)
    B('stetoskop',lambda p:np.minimum(ruas(p,*ST),ruas(p,*S2)),(-.22,.68,-.22),(.22,1.12,.32),'#2b2f4a',KILAP,0,'badan',120,2400); B('cakram',lambda p:gab([silinder(p,(0,.668,.272),(0,.664,.300),.040,.010),kapsul(p,(0,.73,.272),(0,.69,.278),.012)],.01),(-.06,.60,.22),(.06,.77,.33),'#dfe4ea',EMAS,0,'badan',60,600)
    B('celana',lambda p:celanaP(p),(-.30,.08,-.24),(.30,.64,.24),'#2a9d92',KAIN,1,'kaki',120,2200); sepatuP('#fff6ea','#ff8fa3')
if nm=='oyen': # kucing oren
    KC=lambda p:gab([elip(p,(0,.50,.36),(.185,.165,.165)),elip(cer(p),(.075,.455,.43),(.095,.075,.080))],.06)
    def belang(V,c): 
        s=np.sin(V[:,2:3]*30+np.abs(V[:,0:1])*6)*np.clip((V[:,1:2]-.26)/.12,0,1); k=np.clip((s-.25)*3,0,1); c=c*(1-k)+W('#c9591c')*k; put=np.clip((.30-V[:,1:2])/.06,0,1)*(V[:,2:3]>-.30); return c*(1-put)+W('#fff1de')*put
    def belangK(V,c): s=np.sin(V[:,0:1]*46+1.57)*np.clip((V[:,1:2]-.55)/.05,0,1); k=np.clip((s-.2)*3,0,1); c=c*(1-k)+W('#c9591c')*k; m=np.clip(1-np.sqrt((V[:,0:1]/.115)**2+((V[:,1:2]-.435)/.075)**2+((V[:,2:3]-.53)/.10)**2),0,1); m=np.clip(m*5,0,1); return c*(1-m)+W('#fff1de')*m
    B('kepala',lambda p:gab([KC(p),elip(p,(0,.462,.515),(.022,.016,.016))],.012),(-.24,.28,.14),(.24,.72,.58),'#f2913a',RAM,0,'kepala',110,2600,belangK); B('hidung',lambda p:elip(p,(0,.468,.530),(.020,.014,.012)),(-.04,.44,.50),(.04,.50,.56),'#ff8a94',KILAP,0,'kepala',40,200)
    B('telinga',lambda p:(lambda q:smaks(gab([ruas(q,[(.115,.60,.33),(.150,.715,.325)],[.062,.014])],.01),-elip(q,(.135,.655,.385),(.030,.055,.030)),.012))(cer(p)),(-.24,.54,.24),(.24,.76,.44),'#f2913a',RAM,0,'kepala',100,1100)
    B('badan',lambda p:gab([elip(p,(0,.315,.10),(.165,.150,.20)),elip(p,(0,.315,-.16),(.180,.165,.20))],.12),(-.24,.10,-.42),(.24,.52,.36),'#f2913a',RAM,0,'badanK',110,2600,belang)
    B('kakiD',lambda p:(lambda q:gab([kapsul(q,(.085,.27,.19),(.088,.06,.20),.058,.045),elip(q,(.088,.040,.225),(.050,.038,.062))],.03))(cer(p)),(-.18,.0,.08),(.18,.36,.32),'#f2913a',RAM,0,'kakiD',90,1200,lambda V,c:np.where(V[:,1:2]<.085,W('#fff1de'),c)); B('kakiB',lambda p:(lambda q:gab([elip(q,(.105,.25,-.20),(.075,.115,.105)),kapsul(q,(.105,.16,-.22),(.105,.055,-.21),.052,.044),elip(q,(.105,.040,-.185),(.050,.038,.065))],.04))(cer(p)),(-.22,.0,-.36),(.22,.40,-.06),'#f2913a',RAM,0,'kakiB',90,1300,lambda V,c:np.where(V[:,1:2]<.085,W('#fff1de'),c))
    B('ekor',lambda p:ruas(p,*halus([(0,.40,-.32),(0,.50,-.46),(0,.66,-.50),(0,.80,-.44),(0,.86,-.36)],[.042,.044,.044,.040,.022])),(-.08,.32,-.58),(.08,.92,-.28),'#f2913a',RAM,0,'ekor',90,900,lambda V,c:np.where(np.sin(V[:,1:2]*46)>.3,W('#c9591c'),c)); B('kalung',lambda p:np.minimum(torus((p-np.array((0,.395,.265),f4))@Rx(1.05),(0,0,0),.128,.020,1),bola(p,(0,.315,.395),.030)),(-.18,.24,.10),(.18,.50,.44),'#1f9e8a',KAIN,1,'kepala',90,1000,lambda V,c:np.where((V[:,1:2]<.343)&(V[:,2:3]>.35),W('#f7c548'),c))
# ------------------------------------------------------------ jadikan jaring, bobot tulang, bayangan celah
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def bobot(b,V): # tulang: 0 pinggul 1 dada 2 kepala 3 lenganL 4 siku L 5 lenganR 6 siku R 7 kaki L 8 kaki R (L = x positif)
    n=len(V); w=np.zeros((n,11)); x,y=V[:,0],V[:,1]; k=ss(.56,.80,y)
    def lg(w,batas=1.):
        s=x>0; ax=np.abs(x); u=np.array(SK)-np.array(BH); L1=np.linalg.norm(u); u/=L1; q=np.c_[ax,y,V[:,2]]; h=(q-np.array(BH))@u; xl=np.where(y<.86,.235+(.86-y)*dict(bram=.75,laras=.27,nala=.29,ratih=.27,bima=.30,jo=.55).get(nm,.36),.235-(y-.86)*1.6); pis=1. if b=='lengan' else ss(-.018,.018,ax-xl); a=ss(-.055,.075,h)*ss(.115,.215,ax)*batas*pis; u2=np.array(PG)-np.array(SK); u2/=np.linalg.norm(u2); e=ss(-.055,.055,(q-np.array(SK))@(u+u2)/np.linalg.norm(u+u2)); w*=(1-a)[:,None]
        g_=ss(-.020,.030,(q-np.array(PG))@u2)
        for i in range(2): m=s if i==0 else ~s; w[m,3+2*i]+=(a*(1-e))[m]; w[m,4+2*i]+=(a*e*(1-g_))[m]; w[m,9+i]+=(a*e*g_)[m]
        return w
    if b=='kepala': w[:,2]=1
    elif b=='leher': t=ss(1.0,1.14,y); w[:,1]=1-t; w[:,2]=t
    elif b in('badan','badanlengan'): w[:,0]=1-k; w[:,1]=k; w=lg(w) if b=='badanlengan' else w
    elif b=='lengan': w[:,1]=1; w=lg(w)
    elif b=='tanganL': w[:,9]=1
    elif b=='tanganR': w[:,10]=1
    elif b=='kaki': t=ss(.58,.44,y); s=ss(-.03,.03,x); w[:,0]=1-t; w[:,7]=t*s; w[:,8]=t*(1-s)
    elif b=='badanK': w[:,0]=1
    elif b=='kakiD': t=ss(.32,.20,y); s=ss(-.02,.02,x); w[:,0]=1-t; w[:,3]=t*s; w[:,5]=t*(1-s)
    elif b=='kakiB': t=ss(.34,.18,y); s=ss(-.02,.02,x); w[:,0]=1-t; w[:,7]=t*s; w[:,8]=t*(1-s)
    elif b=='ekor': t=ss(.38,.46,y); u=ss(.58,.72,y); w[:,0]=1-t; w[:,9]=t*(1-u); w[:,10]=t*u
    elif b=='rok': t=ss(.55,.25,y)*.55; s=ss(-.12,.12,x); w[:,0]=1-t; w[:,7]=t*s; w[:,8]=t*(1-s)
    return w
t0=time.time(); G=[]
for q in bag:
    V,F,N=jaring(q['f'],q['lo'],q['hi'],q['res'],int(q['tri']*float(os.environ.get('TRI','1.25')))); c=np.repeat(q['w'][None],len(V),0) if q['wf'] is None else q['wf'](V,q['w'][None]); G.append((q,V,F,N,np.clip(np.broadcast_to(c,(len(V),3)),0,1)))
b=0; VV=[];FF=[]
for q,V,F,N,c in G: VV.append(V); FF.append(F+b); b+=len(V)
P=np.concatenate(VV); I=np.concatenate(FF); N=np.concatenate([g[3] for g in G]); C=np.concatenate([g[4] for g in G]); bvh=BVHTree.FromPolygons(P.tolist(),I.tolist()); D=rs(1).randn(28,3); D/=np.linalg.norm(D,axis=1,keepdims=True); A=np.ones(len(P))
if CEP>=1 or 1:
    for i in range(len(P)):
        nn=N[i]; h=t=0.; o=P[i]+nn*.006
        for d in D:
            k=d@nn
            if k<0: d=-d; k=-k
            t+=k; r=bvh.ray_cast(Vector(o),Vector(d),.45)
            if r[0] is not None: h+=k*(1-r[3]/.45)
        A[i]=1-h/t
MT=np.concatenate([np.tile([q['m'],q['t']],(len(V),1)) for q,V,*_ in G]); WW=np.concatenate([bobot(q['b'],V) for q,V,*_ in G]); os.makedirs('hasil',exist_ok=True); np.savez(f'hasil/{nm}{os.environ.get("AKH","")}.npz',P=P,N=N,C=C,A=A,I=I,M=MT,W=WW); print(nm,'bagian',len(G),'titik',len(P),'segitiga',len(I),round(time.time()-t0,1),'dtk',flush=True)
