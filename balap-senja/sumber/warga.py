# warga.py lila|belang [ringan] [tegak] | gabung | gabung tarung : Lila dan Belang untuk Balap Senja dan Tarung Senja. 'tegak' membuat Lila berekor lurus ke bawah untuk Tarung. Alat pahatnya dipinjam dari tokoh.py milik Warung Senja, tanpa Blender.
import sys,os,types,json,gzip,time; sys.dont_write_bytecode=True
SW=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../warung/sumber/'); sys.path.insert(0,SW); nm=sys.argv[1]
for q in('bpy','mathutils','mathutils.bvhtree'): sys.modules[q]=types.ModuleType(q)
sys.modules['mathutils.bvhtree'].BVHTree=sys.modules['mathutils'].Vector=None
exec(compile(open(SW+'tokoh.py').read().split('t0=time.time(); G=[]')[0],'tokoh.py','exec'),globals())
KJ=os.environ.get('KERJA','/tmp/balap-kerja'); O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../aset/'); LB=[]; KASAR='_r' if 'ringan' in sys.argv else ''; TEGAK='T' if 'tegak' in sys.argv else ''
mx=lambda c,w,k:c*(1-k)+(W(w) if isinstance(w,str) else w)*k; kol=lambda a:a[:,None]
def lembar(f,nu,nv,w,m,t,b,tebal=.007): LB.append((f,nu,nv,w,m,t,b,tebal)) # sirip tipis: f(u,v) -> titik, w(u,v) -> warna
def nr(a): a=np.array(a,float); return a/np.linalg.norm(a)
# ============================================================ LILA: putri duyung berekor ungu
PV={}
if nm=='lila':
    kulit('#f3cba8',l=.965,rh=.027); r=rs(61); H=[]
    # rambut panjang bergelombang, belah pinggir
    for s in(-1,1):
        H.append(halus([S(9,38,.02),S(s*20+4,50,.070),S(s*42,68,.066),S(s*60,92,.050),S(s*66,116,.034),(s*.335,1.02,.215),(s*.345,.90,.225),(s*.300,.79,.235)],[.050,.078,.074,.058,.050,.052,.044,.006]))
        H.append(halus([S(9,40,.015),S(s*13+6,56,.056),S(s*25+4,72,.036)],[.044,.056,.007])); H.append(halus([S(6,30,.03),S(s*50,46,.075),S(s*78,72,.070),S(s*84,100,.058),(s*.440,1.08,.075),(s*.445,.94,.070),(s*.400,.80,.085),(s*.420,.70,.075)],[.06,.088,.084,.070,.066,.062,.048,.006]))
    for i in range(13):
        a=104+152*i/12; g=.034*(1 if i%2 else -1); sa,ca=np.sin(np.radians(a)),np.cos(np.radians(a)); T_=lambda y,R,d:(np.sin(np.radians(a+d))*R,y,np.cos(np.radians(a+d))*R-.02); yb=.60+.05*(i%3)+r.uniform(-.02,.02)
        H.append(halus([S(a,22,.03),S(a,52,.072),S(a,82,.078),T_(1.22,.505,3*g/.034),T_(1.06,.490+g,-5*g/.034),T_(.90,.455-g,5*g/.034),T_(.75,.425+g,-4*g/.034),T_(yb,.385,2*g/.034)],[.075,.098,.094,.086,.084,.076,.056,.007]))
    ram=lambda p:rambut(p,H,.030,([0,.10,.2,.36,.46,.55,.7,1],[1.735,1.725,1.690,1.50,1.30,1.20,1.14,1.12]),.020)
    def wr(V,c): y=V[:,1:2]; c=mx(W('#0f8f9c')[None],'#35c9c6',ss(1.86,1.45,y)); c=mx(c,'#86ecdf',ss(1.42,1.08,y)*.9); return mx(c,'#b98cff',ss(1.10,.74,y))
    def bR(V): w=np.zeros((len(V),13)); k=ss(1.22,.80,V[:,1])*.55; w[:,2]=1-k; w[:,1]=k; return w
    B('rambut',ram,(-.68,.50,-.66),(.68,2.06,.56),'#35c9c6',RAM,0,bR,205,11500,wr)
    # mahkota kecil, mutiara, bintang laut
    MK=lambda p:(p-np.array((-.02,1.935,.035),f4))@Rx(-.16)@Rz(-.10)
    def mahkota(p): q=MK(p); a=np.arctan2(q[...,0],q[...,2]); rr=np.sqrt(q[...,0]**2+q[...,2]**2); at=.042+.085*np.abs(np.cos(a*2.5))**1.6; d=np.maximum(np.abs(rr-.148-.16*np.clip(q[...,1],0,1))-.011,np.maximum(-q[...,1]-.030,q[...,1]-at)); return smin(d*.8,np.sqrt((rr-.150)**2+(q[...,1]+.018)**2)-.021,.012)
    B('mahkota',mahkota,(-.26,1.84,-.20),(.24,2.14,.30),'#f2b63c',EMAS,0,'kepala',120,3000)
    ujung=[np.array((np.sin(k*PI/2.5)*.171,.134,np.cos(k*PI/2.5)*.171)) for k in range(5)]; B('mutiaraM',lambda p:np.minimum.reduce([bola(MK(p),c,.026) for c in ujung]),(-.28,1.86,-.24),(.26,2.16,.34),'#fff8f2',KILAP,0,'kepala',110,900); B('permata',lambda p:elip(MK(p),(0,.034,.166),(.030,.036,.020)),(-.10,1.88,.12),(.08,2.06,.28),'#a04af0',KACA,0,'kepala',60,260)
    C_=np.array(S(47,54,.125),f4); n_=nr(C_-np.array((0,1.46,-.01))); e1=nr(np.cross((0,1,0),n_)); e2=np.cross(n_,e1)
    def bintang(p):
        q=p-C_; u,v,w=q@e1.astype(f4),q@e2.astype(f4),q@n_.astype(f4); a=np.arctan2(u,v); rr=np.sqrt(u*u+v*v); a=np.abs((a+PI/5)%(PI/2.5)-PI/5); x,y=rr*np.cos(a),rr*np.sin(a); h=np.clip(x/.125,0,1); return (np.sqrt(np.maximum(x-.125,0)**2+(y*1.0)**2+(w*1.25)**2)-(.046-.032*h))*.8
    B('bintang',bintang,(.12,1.50,.10),(.62,1.98,.62),'#ff8f6e',KAIN,11,'kepala',110,1300,lambda V,c:c*(.86+.30*np.clip(1-ln((V-C_).astype(f4))[:,None]/.13,0,1)))
    # telinga sirip
    for s in(-1,1):
        def tf(u,v,s=s): g=np.radians(-34+112*u); L=(.13+.13*np.sin(u*PI)**.8)*(1-.10*np.abs(np.cos(u*PI*4))*v); R_=v*L; return np.stack([s*(.425+R_*np.cos(g)),1.40+R_*np.sin(g),-.03-.34*R_+.012*np.sin(u*PI*8)*v],-1)
        lembar(tf,33,10,lambda u,v:np.stack([u*.62+.19,v,np.ones_like(u)],-1),KILAP,15,'kepala')
    # badan: baju kerang ungu muda, kerah gelombang, kalung mutiara
    B('dada',lambda p:potongY(torso(p,-.006),p,.62,1.04,.02),(-.40,.58,-.26),(.40,1.08,.28),'#f3cba8',KUL,0,'badanlengan',110,1500)
    B('baju',lambda p:potongY(TOR(p,.012)-.020,p,.50,.945,.02),(-.34,.46,-.28),(.34,.98,.30),'#b48cf2',KILAP,1,'badan',110,1700,lambda V,c:mx(c,'#f0c6ff',ss(.62,.94,V[:,1:2])*.55))
    def kerah(p): a=np.arctan2(X(p),Z(p)); q=cer(p); T=smin(TOR(p,.004),kapsul(q,(.10,.965,-.01),(.285,.905,.0),.092,.108),.06); return smaks(np.abs(T-.040-.30*np.clip(.965-Y(p),0,.1)-.011*np.sin(a*17))-.0105,np.maximum(.868+.012*np.sin(a*17+1.3)-Y(p),Y(p)-.968),.012)*.85
    B('kerah',kerah,(-.50,.82,-.32),(.50,1.02,.36),'#f6e2ff',KAIN,1,'badan',160,3400,lambda V,c:mx(c,'#d9a6f7',ss(.93,.86,V[:,1:2])*.8))
    KL=lambda p:(p-np.array((0,.985,.045),f4))@Rx(-.62); tt=np.linspace(0,2*PI,25)[:-1]; B('kalung',lambda p:np.minimum.reduce([bola(KL(p),(np.sin(a)*.160,0,np.cos(a)*.168),.0165) for a in tt]),(-.22,.78,-.18),(.22,1.14,.28),'#fff6ee',KILAP,0,'badan',150,2600)
    def kerangB(p): q=(p-np.array((0,.835,.232),f4))@Rx(-.10); a=np.arctan2(q[...,0],q[...,1]+.045); rr=np.sqrt(q[...,0]**2+(q[...,1]+.045)**2); return smaks(np.maximum(rr-.088-.006*np.cos(a*9),np.abs(a)*rr-1.05*rr),np.abs(q[...,2]-.02*np.cos(rr*18))-.014-.006*np.cos(a*9),.012)*.8
    B('kerangB',kerangB,(-.12,.74,.16),(.12,.94,.31),'#f2b63c',EMAS,0,'badan',90,900)
    B('gelang',lambda p:(lambda q:np.minimum.reduce([bola(q,tuple(np.array(PG)-_UB*.050+.064*(np.cos(a)*nr(np.cross(_UB,(0,1,0)))+np.sin(a)*np.cross(_UB,nr(np.cross(_UB,(0,1,0)))))),.0155) for a in np.linspace(0,2*PI,12)[:-1]]))(cer(p)),(-.54,.52,-.02),(.54,.72,.20),'#fff6ee',KILAP,0,'lengan',190,2000)
    # ekor: melengkung keluar dari air. Di sini ujungnya tegak; pose duduk di pembalap.js merebahkannya ke luar bak
    JP=np.array([(0,.66,-.005),(0,.535,.10),(.02,.500,.42),(.08,.690,.72),(.21,.985,.90),(.36,1.225,.93),(.46,1.430,.84)]); JR=[.215,.222,.182,.166,.136,.100,.064]
    if TEGAK: JP=np.array([(0,.66,-.005),(0,.50,.055),(0,.31,.075),(0,.13,.0),(0,.035,-.14)]); JR=[.215,.222,.182,.130,.078]
    HP,HR=halus(JP,JR,10); HP=HP.astype(float); pj=np.r_[0,np.cumsum(np.linalg.norm(np.diff(HP,axis=0),axis=1))]; pj/=pj[-1]
    TG=np.gradient(HP,axis=0); TG/=np.linalg.norm(TG,axis=1,keepdims=True); ACU=np.array((0,-.15,1.) if TEGAK else (0,1.,.35)); UP=np.array([nr(ACU-t*np.dot(ACU,t)) for t in TG]); SD=np.cross(UP,TG)
    def param(V): # letak sepanjang ekor dan sudut keliling
        bd=np.full(len(V),9.); S_=np.zeros(len(V)); A_=np.zeros(len(V))
        for i in range(len(HP)-1):
            a,b=HP[i],HP[i+1]; e=b-a; h=np.clip(((V-a)@e)/(e@e),0,1); d=np.linalg.norm(V-a-h[:,None]*e,axis=1); m=d<bd; q=V-a-h[:,None]*e; S_=np.where(m,pj[i]+(pj[i+1]-pj[i])*h,S_); A_=np.where(m,np.arctan2(q@SD[i],q@UP[i]),A_); bd=np.where(m,d,bd)
        return S_,np.abs(A_)/PI
    def bE(V): s,_=param(V); return rantai(s)
    def rantai(s,sirip=None): w=np.zeros((len(s),13)); a,b_,c=ss(.10,.30,s),ss(.40,.60,s),ss(.68,.86,s); d=np.zeros(len(s)) if sirip is None else ss(.0,.45,sirip); w[:,0]=1-a; w[:,7]=a-a*b_; w[:,8]=a*b_*(1-c); w[:,11]=a*b_*c*(1-d); w[:,12]=a*b_*c*d; return w
    def wE(V,c): s,a=param(V); return np.stack([s,a,np.zeros(len(s))],-1)
    B('ekor',lambda p:smaks(ruas(p,HP.astype(f4),HR),-np.maximum(.70-Y(p),Z(p)-.30),.02),*(((-.30,-.08,-.30),(.30,.74,.36)) if TEGAK else ((-.30,.24,-.30),(.66,1.56,1.12))),'#7a3ff0',KILAP,15,bE,190,6200,wE)
    # sirip ekor: dua cuping besar seperti kipas
    F0=HP[-1]; u0=nr((0,-.36,-.93) if TEGAK else (.24,.96,-.14)); w0=np.array((0,1.,-.2) if TEGAK else (.30,.02,1.)); w0=nr(w0-u0*(w0@u0)); v0=np.cross(w0,u0)
    def kipas(bs,geserz,sebar):
        def f(u,v): g=(u*2-1); ph=np.radians(sebar)*g; ag=np.abs(g); L=bs*(.34+.40*np.sin(np.clip(ag/.74,0,1)*PI/2)**1.5-.20*ss(.76,1.,ag))*(1-.035*np.abs(np.cos(u*PI*13))*v**3); R_=v*L; ph=ph+np.sign(g)*.30*v**2*ag; Q=F0+R_[...,None]*(np.cos(ph)[...,None]*u0+np.sin(ph)[...,None]*v0); return Q+(geserz+.035*np.sin(u*PI*9)*v**1.3-.10*v**2*bs)[...,None]*w0
        return f
    lembar(kipas(.76 if TEGAK else .84,0.,60),67,22,lambda u,v:np.stack([u,v,np.ones_like(u)],-1),KILAP,15,lambda V,v:rantai(np.ones(len(V)),v)); lembar(kipas(.58,.022,48),49,14,lambda u,v:np.stack([u,v*.75+.25,np.ones_like(u)],-1),KILAP,15,lambda V,v:rantai(np.ones(len(V)),v))
    # rumbai di pinggang
    def rum(u,v): a=u*2*PI; k=1+.05*np.sin(a*11)*v; return np.stack([np.sin(a)*(.238+.115*v)*k,.625-.115*v+.012*np.sin(a*11+1)*v,.01+np.cos(a)*(.200+.115*v)*k],-1)
    lembar(rum,89,7,lambda u,v:np.stack([0*u+.5+.45*np.sin(u*2*PI*11),v*.6+.35,np.ones_like(u)],-1),KILAP,15,'badan')
    B('sabuk',lambda p:np.sqrt((TOR(p,.012)-.030)**2+(Y(p)-.632)**2)-.017,(-.32,.58,-.28),(.32,.69,.30),'#f2b63c',EMAS,0,'badan',110,1100)
    PV={7:HP[int(.17*len(HP))],8:HP[int(.47*len(HP))],11:HP[int(.76*len(HP))],12:F0}
# ============================================================ BELANG: kucing cokelat, jingga, dan putih
if nm=='belang':
    DSR,TUA,JNG,PTH=W('#a5825c'),W('#59402f'),W('#d28a47'),W('#fbf5ea')
    def acak3(V,f,g=0.): x,y,z=V[:,0]*f,V[:,1]*f,V[:,2]*f; return (np.sin(x+1.7*np.sin(y*.8+g)+g)+np.sin(y*1.1+1.3*np.sin(z*.9+g*2))+np.sin(z*1.05+1.5*np.sin(x*.7+g*3)))/3
    def loreng(V,fase,kuat=1.): k=ss(.15,.62,np.sin(fase+.9*acak3(V,9.)))*kuat; return k
    def bulu(V,lr,jg,pt): c=np.repeat(DSR[None],len(V),0)*(1+.10*acak3(V,26.)[:,None]); c=mx(c,JNG,kol(np.clip(jg,0,1))); c=mx(c,TUA,kol(np.clip(lr,0,1)*(1-.55*np.clip(jg,0,1)))); return mx(c,PTH,kol(np.clip(pt,0,1)))
    def KB(p): q=cer(p); return gab([elip(p,(0,1.465,-.01),(.455,.395,.405)),elip(q,(.17,1.33,.05),(.275,.215,.300)),elip(q,(.062,1.292,.335),(.100,.074,.088)),elip(p,(0,1.225,.285),(.085,.055,.080)),elip(p,(0,1.375,.375),(.060,.075,.060))],.11)
    def wK(V,c):
        x,y,z=np.abs(V[:,0]),V[:,1],V[:,2]; dp=ss(-.05,.16,z); lr=loreng(V,V[:,0]*30+1.57,.85)*ss(1.60,1.72,y)+loreng(V,y*34-x*9,.80)*ss(.26,.40,x)*ss(1.78,1.66,y); lr=np.maximum(lr,loreng(V,y*30,.75)*ss(.05,-.20,z)*ss(1.80,1.60,y)); jg=ss(.10,.55,acak3(V,6.,.6)+.25*(V[:,0]>0))*.8+.75*ss(.17,.05,np.hypot(x-.30,(y-1.42)*.9))*dp
        pt=np.maximum(ss(.155,.095,np.hypot(x*.82,(y-1.265)*1.05))*dp,ss(1.24,1.15,y)*ss(-.12,.06,z)); return bulu(V,lr,jg,pt*1.)
    B('kepala',KB,(-.56,1.06,-.50),(.56,1.94,.52),'#a5825c',KAIN,11,'kepala',165,9000,wK)
    KZ=np.array((1,1,1.55),f4)
    def kuping(p): q=cer(p); u=q*KZ; return smaks(ruas(u,[(.245,1.700,-.06),(.300,1.850,-.065),(.365,2.030,-.07)],[.165,.110,.020])*.72,-elip(q,(.300,1.835,.068),(.078,.135,.055)),.018)
    def wT(V,c): x,y,z=np.abs(V[:,0]),V[:,1],V[:,2]; dl=ss(.095,.060,np.hypot((x-.300),(y-1.835)*.58))*ss(-.020,.012,z); c=bulu(V,ss(1.93,2.02,y)*.9,.55+.4*acak3(V,7.),0*y); return mx(c,'#f0bda6',kol(dl))
    B('kuping',kuping,(-.60,1.56,-.20),(.60,2.10,.14),'#a5825c',KAIN,11,'kepala',190,3400,wT)
    B('hidung',lambda p:gab([elip(cer(p),(.016,1.368,.432),(.024,.018,.020)),elip(p,(0,1.352,.434),(.016,.018,.018))],.02),(-.07,1.31,.38),(.07,1.41,.48),'#c9705f',KILAP,0,'kepala',56,300)
    # badan gempal, dada putih berbulu
    BB=lambda p:gab([elip(p,(0,.86,-.005),(.250,.250,.195)),elip(p,(0,.62,.01),(.300,.215,.255)),kapsul(cer(p),(.08,.96,-.01),BH,.100,.108),kapsul(p,(0,.98,0),(0,1.16,.0),.150)],.13); RB=[halus(q,[.062,.054,.006]) for q in([(0,1.04,.14),(0,.93,.215),(0,.80,.262)],[(.07,1.03,.12),(.085,.93,.195),(.075,.83,.240)],[(-.07,1.03,.12),(-.085,.93,.195),(-.075,.83,.240)],[(.13,1.02,.07),(.155,.94,.140),(.150,.86,.185)],[(-.13,1.02,.07),(-.155,.94,.140),(-.150,.86,.185)])]
    def badan(p):
        d=BB(p)
        for P,R in RB: d=smin(d,ruas(p,P,R),.022)
        return d
    def wB(V,c): x,y,z=np.abs(V[:,0]),V[:,1],V[:,2]; pt=ss(.215,.150,x+.10*np.clip(.74-y,0,1))*ss(.02,.10,z); lr=loreng(V,y*36+x*7,.85); jg=ss(.05,.5,acak3(V,5.4,2.1)); return bulu(V,lr,jg*.9,pt)
    B('badan',badan,(-.44,.36,-.34),(.44,1.20,.38),'#a5825c',KAIN,11,'badanlengan',130,5200,wB)
    def wL(V,c): x=np.abs(V[:,0]); q=np.c_[x,V[:,1],V[:,2]]; h=(q-np.array(SK))@_UB; L=np.linalg.norm(np.array(PG)-np.array(SK)); kiri=V[:,0]>0; pt=np.where(kiri,ss(-.02,.05,h),ss(L*.55,L*.80,h)); up=(q-np.array(BH))@_UL; return bulu(V,loreng(V,(up+np.maximum(h,0))*44,.85),.35+.4*acak3(V,8.,1.),pt)
    B('lengan',lambda p:lengan(cer(p),.092,.080,.074),(-.58,.44,-.14),(.58,1.08,.24),'#a5825c',KAIN,11,'lengan',150,2400,wL)
    def tapak(p): q=cer(p); c=np.array(PG); return gab([elip(q,c+(.014,-.050,.022),(.086,.082,.080)),bola(q,c+(-.034,-.100,.062),.036),bola(q,c+(.010,-.112,.072),.038),bola(q,c+(.054,-.104,.060),.036)],.022)
    B('tapak',tapak,(-.58,.40,-.02),(.58,.68,.26),'#fbf5ea',KAIN,11,'lengan',170,2000)
    B('kaki',lambda p:gab([kapsul(cer(p),(.135,.52,.0),(.140,.13,0),.150,.105),elip(cer(p),(.142,.075,.055),(.105,.078,.150))],.06),(-.32,-.02,-.20),(.32,.68,.26),'#a5825c',KAIN,11,'kaki',120,2600,lambda V,c:bulu(V,loreng(V,V[:,1]*40,.8),.45+.4*acak3(V,6.),ss(.20,.13,V[:,1])))
    # ekor berdiri dengan ujung gelap
    EP,ER=halus([(0,.52,-.16),(.0,.58,-.36),(.03,.80,-.52),(.11,1.06,-.555),(.20,1.30,-.52),(.23,1.50,-.565),(.17,1.64,-.64)],[.060,.070,.070,.068,.064,.058,.030],8); EP=EP.astype(float); pe=np.r_[0,np.cumsum(np.linalg.norm(np.diff(EP,axis=0),axis=1))]; pe/=pe[-1]
    def se(V):
        bd=np.full(len(V),9.); S_=np.zeros(len(V))
        for i in range(len(EP)-1): a,b=EP[i],EP[i+1]; e=b-a; h=np.clip(((V-a)@e)/(e@e),0,1); d=np.linalg.norm(V-a-h[:,None]*e,axis=1); m=d<bd; S_=np.where(m,pe[i]+(pe[i+1]-pe[i])*h,S_); bd=np.where(m,d,bd)
        return S_
    def bT(V): s=se(V); w=np.zeros((len(V),13)); a,b_=ss(.06,.30,s),ss(.42,.68,s); w[:,0]=1-a; w[:,11]=a*(1-b_); w[:,12]=a*b_; return w
    B('ekor',lambda p:ruas(p,EP.astype(f4),ER),(-.12,.42,-.76),(.36,1.76,-.06),'#a5825c',KAIN,11,bT,150,2600,lambda V,c:(lambda s:bulu(V,np.maximum(ss(.1,.5,np.sin(s*52)),ss(.86,.93,s)),.35+.35*acak3(V,6.),0*s))(se(V)))
    # kalung merah dan lonceng
    B('kalung',lambda p:torus((p-np.array((0,1.085,.012),f4))@Rx(-.22),(0,0,0),.172,.030,1,(1.02,.98)),(-.26,.98,-.26),(.26,1.20,.28),'#e23b34',KILAP,1,'leher',110,1500)
    B('lonceng',lambda p:smin(bola(p,(0,1.015,.232),.044),torus(p,(0,1.015,.232),.044,.008,1),.006),(-.07,.95,.16),(.07,1.08,.30),'#f2b63c',EMAS,0,'badan',60,600)
    PV={11:np.array((0,.56,-.24)),12:EP[int(.52*len(EP))]}
# ============================================================ jadikan jaring
if nm!='gabung':
    t0=time.time(); G=[]; kc,kt=(.56,.15) if KASAR else (1.,.62); D=[q['f'] for q in bag]; semua=lambda p:np.minimum.reduce([f(p) for f in D])
    for q in bag:
        if KASAR and q['n'] in('kalung','gelang','permata','mutiaraM') and nm=='lila': continue # terlalu kecil dari jauh
        V,F,N=jaring(q['f'],q['lo'],q['hi'],max(24,int(q['res']*kc)),max(40,int(q['tri']*kt))); c=np.repeat(q['w'][None],len(V),0) if q['wf'] is None else q['wf'](V,q['w'][None]); a=np.zeros(len(V))
        for j,h in enumerate((.02,.05,.10,.18,.30)): a+=np.clip((h-semua((V+N*h).astype(f4)))/h,0,1)*.5**j
        a=np.clip(1-a*.50,.18,1); w=q['b'](V) if callable(q['b']) else bobot(q['b'],V); G.append((V,F,N,np.clip(np.broadcast_to(c,(len(V),3)),0,1),a,w,q['m'],q['t']))
    for f,nu,nv,wf,m,t,b,tb in LB:
        if KASAR: nu,nv=nu//2+1,nv//2+1
        u,v=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv),indexing='ij'); P=f(u,v); e=1e-3; du=f(np.clip(u+e,0,1),v)-f(np.clip(u-e,0,1),v); v2=np.maximum(v,.02); dv=f(u,np.clip(v2+e,0,1))-f(u,np.clip(v2-e,0,1)); u2=f(np.clip(u+e,0,1),v2)-f(np.clip(u-e,0,1),v2); n=np.cross(u2,dv); n/=np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-12); g=np.arange(nu*nv).reshape(nu,nv); I=np.concatenate([np.stack([g[:-1,:-1],g[1:,:-1],g[1:,1:]],-1).reshape(-1,3),np.stack([g[:-1,:-1],g[1:,1:],g[:-1,1:]],-1).reshape(-1,3)]); P,n,vv,cc=P.reshape(-1,3),n.reshape(-1,3),v.reshape(-1),wf(u,v).reshape(-1,3); x=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]); 
        if (x*n[I].mean(1)).sum()<0: I=I[:,::-1]
        for s in(1,-1): V=P+n*s*tb*.5*(1-.7*vv[:,None]); w=b(V,vv) if callable(b) else bobot(b,V); G.append((V,I if s>0 else I[:,::-1],n*s,cc,np.full(len(V),.92)*(.72+.28*vv**.5),w,m,t))
    o=0; Fs=[]
    for g in G: Fs.append(g[1]+o); o+=len(g[0])
    ct=lambda i:np.concatenate([g[i] for g in G]); M=np.concatenate([np.tile([g[6],g[7]],(len(g[0]),1)) for g in G]); os.makedirs(KJ,exist_ok=True); np.savez(f'{KJ}/w_{nm}{TEGAK}{KASAR}.npz',P=ct(0),I=np.concatenate(Fs),N=ct(2),C=ct(3),A=ct(4),W=ct(5),M=M,PVK=np.array(list(PV.keys())),PVV=np.array(list(PV.values()))); print({q['n']:len(g[1]) for q,g in zip([q for q in bag if not(KASAR and nm=='lila' and q['n'] in('kalung','gelang','permata','mutiaraM'))],G)}) if 'rinci' in sys.argv else 0; print(nm,KASAR,'bagian',len(G),'titik',o,'segitiga',sum(len(f) for f in Fs),'batas',ct(0).min(0).round(2),ct(0).max(0).round(2),round(time.time()-t0,1),'dtk',flush=True)
else: # kemas seperti tarung/aset: satu berkas tiap tokoh
    T={}; u8=lambda x:np.clip(np.round(np.nan_to_num(x)*255),0,255).astype(np.uint8); i8=lambda x:np.clip(np.round(np.nan_to_num(x)*127),-127,127).astype(np.int8)
    def tulis(b,B):
        while len(B)%4: B.append(0)
        k=len(B); B.extend(b); return k
    KT='tarung' in sys.argv; O=os.path.join(O,'../../tarung/aset/') if KT else O
    for n_ in('lila','belang'):
        b=bytearray(); q={}
        for ak in('','_r'):
            d=np.load(f'{KJ}/w_{n_}{"T" if KT and n_=="lila" else ""}{ak}.npz'); P,N,C,A,I,M,W_=[d[k] for k in 'PNCAIMW']; n=len(P); Q=(P-(0,1,0))/1.25; assert np.abs(Q).max()<=1,(n_,np.abs(Q).max(0)); B_=np.zeros(n,dtype=[('p','<i2',3),('m','u1'),('a','u1'),('n','i1',4),('c','u1',4),('b','u1',4),('w','u1',4)]); B_['p']=np.round(Q*32767); B_['m']=M[:,0]*16+M[:,1]; B_['a']=u8(A); B_['n'][:,:3]=i8(N); B_['c'][:,:3]=u8(C); o=np.argsort(-W_,1)[:,:4]; w=np.take_along_axis(W_,o,1); w/=w.sum(1,keepdims=True); w=np.round(w*255); w[:,0]+=255-w.sum(1); B_['b']=o; B_['w']=w; assert n<65536; o=tulis(B_.tobytes(),b); q[ak or 'p']=[o,n,tulis(I.astype('<u2').tobytes(),b),2,int(I.size)]
            if not ak: q['sendi']={int(k):[round(float(x),4) for x in v] for k,v in zip(d['PVK'],d['PVV'])}
        z=gzip.compress(bytes(b),9); open(O+n_+'.bin.gz','wb').write(z); T[n_]={**q,'besar':len(z)}
    if KT: L=json.load(open(O+'tokoh.json')); L.update(T); json.dump(L,open(O+'tokoh.json','w'),separators=(',',':'))
    else: json.dump(T,open(O+'warga.json','w'),separators=(',',':'))
    print({k:(v['besar'],v['p'][4]//3,v['_r'][4]//3,v['sendi']) for k,v in T.items()})
