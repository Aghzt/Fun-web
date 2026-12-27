# tokoh.py nama : pahat tokoh baru Wiraswasta (bapak, ibu, gita). Rumus tubuh dan bajunya meminjam ../../warung/sumber/tokoh.py
# CEP=.8 TRI=.5 python tokoh.py bapak ; versi ringan: CEP=.5 TRI=.16 AKH=_r python tokoh.py bapak
import os,sys
WS=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../warung/sumber'); sys.path.insert(0,WS)
src=open(os.path.join(WS,'tokoh.py')).read(); AWAL_,EKOR_=src.split('# ------------------------------------------------------------ jadikan jaring'); exec(compile(AWAL_,'kepala','exec'))
def badanB(p,tebal=.034,bawah=.45,leher=.0,perut=0.,mekar=.02): # badan baju tanpa lengan; lengannya bagian sendiri supaya tidak ketarik waktu tangan diangkat
    T=torso(p,.006,perut); fl=mekar*np.clip((.66-Y(p))/.20,0,1); d=T-tebal-fl; d=smaks(d,-np.maximum(ln((p-np.array((0,1.075,.06),f4))*np.array((1,1.3,1),f4))-.125-leher,.9-Y(p)),.014); d=smaks(d,bawah-Y(p),.014); d=smaks(d,-(T-.004-fl+np.clip((Y(p)-bawah-.05)*3,0,.3)),.01); return smaks(d,Y(p)-1.075,.02)
def lenganB(p,panjang=0,r=.120,ujung=.0): # lengan pendek (0) atau panjang (1), berongga di ujungnya
    q=cer(p)
    if not panjang: d=smaks(gab([kapsul(q,BH,SK,r,r-.004),bola(q,np.array(BH,f4)+np.array((-.045,.012,0),f4),r*.90)],.04),(q-np.array(SK,f4))@_UL+.070-ujung,.014); return smaks(d,-(lengan(q)-.026+np.clip(-((q-np.array(SK,f4))@_UL+.115-ujung)*3,0,.3)),.01)
    d=smaks(gab([ruas(q,[BH,SK,PG],[r,r-.012,r-.024]),bola(q,np.array(BH,f4)+np.array((-.045,.012,0),f4),r*.92)],.04),(q-np.array(PG,f4))@_UB+.020,.012); return smaks(d,-(ruas(q,[BH,SK,PG],[.09,.080,.078])+np.clip(-((q-np.array(PG,f4))@_UB+.10)*3,0,.3)),.012)
def tasPinggang(w,w2): # tas pinggang pedagang: sabuk melingkar dan kantong di depan
    T=lambda p:torso(p,.006,.02)
    B('sabukT',lambda p:np.maximum(np.abs(T(p)-.046)-.012,np.abs(Y(p)-.575)-.022)-.004,(-.36,.52,-.32),(.36,.63,.36),w2,KILAP,0,'badan',100,900)
    B('tasP',lambda p:kotak(p,(0,.555,.315),(.128,.070,.040),.034),(-.18,.46,.24),(.18,.65,.40),w,KILAP,0,'badan',80,900); B('ritsP',lambda p:np.minimum(kapsul(p,(-.085,.585,.358),(.085,.585,.358),.007),kotak(p,(.092,.568,.360),(.008,.018,.004),.003)),(-.12,.53,.33),(.12,.61,.38),'#f0c24a',EMAS,0,'badan',90,350)
def sandalJepit(w,wt): # sandal karet dan kaki telanjang
    B('kakiB',lambda p:smaks(gab([elip(cer(p),(.133,.078,.055),(.075,.055,.125)),elip(cer(p),(.130,.10,-.025),(.070,.075,.070))]+[bola(cer(p),(.085+.028*i,.063,.168-.008*abs(i-1.2)),.023) for i in range(5)],.022),.036-Y(p),.01),(-.27,.0,-.13),(.27,.22,.22),KKL,KUL,0,'kaki',120,1700)
    B('sandalA',lambda p:potongY(gab([elip(cer(p),(.135,.03,.055),(.098,.2,.155)),elip(cer(p),(.130,.03,-.045),(.080,.2,.085))],.05),p,.002,.038,.012),(-.28,-.02,-.17),(.28,.07,.25),w,KILAP,0,'kaki',100,900)
    B('sandalT',lambda p:np.minimum(ruas(cer(p),[(.128,.045,.150),(.128,.118,.112),(.080,.105,.030),(.068,.045,-.01)],[.014,.015,.014,.012]),ruas(cer(p),[(.128,.118,.112),(.180,.105,.030),(.200,.045,-.01)],[.015,.014,.012])),(-.25,.02,-.05),(.25,.16,.19),wt,KILAP,0,'kaki',120,1000)
if nm=='bapak': # pemilik toko: polo garis, handuk di leher, kumis, pulpen di telinga
    KKL='#b87a50'; kulit(KKL,l=1.04,pipi=1.08,rh=.046); r=rs(31); H=[]
    for i in range(17): a=62+236*i/16; L=r.uniform(-5,5); H.append(halus([S(a-6,44,.012),S(a-2,66,.026),S(a+3,92+L*.5,.018),S(a+6,108+L-12*abs(i-8)/8,.004)],[.060,.066,.052,.012]))
    for i,(a,l) in enumerate(((-62,.8),(-44,.95),(-26,1.05),(-8,1.08),(10,1.05),(28,.98),(46,.88),(64,.78))): H.append(halus([S(a-14,52-abs(a)*.06,.006),S(a+6,40,.070*l),S(a+34,26,.092*l),S(a+80,24,.075*l),S(a+116,40,.055)],[.040,.062,.066,.056,.012]))
    ram=lambda p:rambut(p,H,.022,([0,.16,.30,.40,.52,.66,1.],[1.745,1.735,1.63,1.42,1.30,1.20,1.17]),.020)
    def uban(V,c): k=np.clip(1-np.abs(np.abs(V[:,0:1])-.42)/.12,0,1)*np.clip((1.62-V[:,1:2])/.18,0,1)*.62; return c*(1+.45*np.clip((V[:,1:2]-1.75)/.2,0,1))*(1-k)+W('#b9b2aa')*k
    B('rambut',ram,(-.62,1.04,-.62),(.62,2.04,.56),'#2c211e',RAM,0,'kepala',165,6800,uban)
    B('kumis',lambda p:gab([ruas(cer(p),*halus([(.004,1.268,.418),(.055,1.272,.408),(.105,1.252,.378),(.138,1.232,.345)],[.024,.030,.024,.008]))],.01)-.004*np.sin(X(p)*160),(-.18,1.19,.28),(.18,1.32,.47),'#2a1f1c',RAM,0,'kepala',90,900)
    B('alisB',lambda p:ruas(cer(p),*halus([(.085,1.560,.352),(.150,1.588,.330),(.222,1.562,.285)],[.016,.022,.010])),(-.27,1.51,.24),(.27,1.63,.40),'#2a1f1c',RAM,0,'kepala',90,700)
    B('pulpen',lambda p:np.minimum(np.minimum(kapsul(p,(-.478,1.468,-.13),(-.418,1.505,.225),.0155),kapsul(p,(-.418,1.505,.225),(-.411,1.509,.262),.007)),kapsul(p,(-.466,1.490,-.10),(-.446,1.500,.02),.006)),(-.51,1.43,-.17),(-.38,1.54,.29),'#2456c4',KILAP,0,'kepala',90,500)
    B('polo',lambda p:smaks(badanB(p,.034,.455,-.01,.040,.020),-np.maximum(np.maximum(np.abs(X(p))-.040*np.clip((Y(p)-.86)/.20,0,1),-Z(p)),.86-Y(p)),.010),(-.38,.40,-.38),(.38,1.12,.40),'#ffffff',KAIN,8,'badan',170,5200)
    B('lenganP',lambda p:lenganB(p,0,.122),(-.54,.72,-.17),(.54,1.10,.17),'#ffffff',KAIN,8,'lengan',150,2600)
    B('mansetP',lambda p:np.maximum(np.abs(ruas(cer(p),[BH,SK],[.122,.118])-.003)-.011,np.abs((cer(p)-np.array(SK,f4))@_UL+.082)-.017)-.003,(-.54,.72,-.17),(.54,1.0,.17),'#1f7f86',KAIN,1,'lengan',130,1100)
    B('kerahP',lambda p:smin(smaks(torus((p-np.array((0,1.048,.004),f4))@Rx(-.34),(0,0,0),.140,.030,1,(1,.98)),-np.maximum(np.abs(X(p))-.045,-Z(p)),.012),kotak(cer(p),(.102,.975,.178),(.048,.050,.012),.010,Rx(-.28)@Rz(.48)@Ry(.42)),.02),(-.25,.86,-.20),(.25,1.13,.29),'#1f7f86',KAIN,1,'badan',95,1500)
    HD=halus([(-.150,.80,.262),(-.165,.92,.225),(-.178,1.035,.085),(-.120,1.075,-.105),(0,1.085,-.165),(.120,1.075,-.105),(.178,1.035,.085),(.160,.90,.232),(.140,.74,.275)],[.052,.054,.056,.056,.056,.056,.056,.054,.052],5)
    def handuk(p): # handuk pipih: rantai kapsul yang digepengkan menjauhi badan
        o=None
        for i in range(len(HD[0])-1):
            a,b=HD[0][i],HD[0][i+1]; ba=b-a; pa=p-a; h=np.clip((pa@ba)/max(float(ba@ba),1e-9),0,1); q=pa-h[...,None]*ba; m=(a+b)/2; n=np.array((m[0],.55 if m[1]>1.0 else .05,m[2]+.02),f4); n/=np.linalg.norm(n); t=np.abs(q@n); s=np.sqrt(np.maximum((q*q).sum(-1)-t*t,0)); d=np.sqrt(np.maximum(s-.040,0)**2+t*t)-.019; o=d if o is None else np.minimum(o,d)
        return o
    def strip(V,c): y=V[:,1:2]; k=(((np.abs(y-.80)<.014)|(np.abs(y-.835)<.008))&(V[:,2:3]>.15)).astype(float); return c*(1-k)+W('#d7352b')*k
    B('handuk',handuk,(-.28,.66,-.26),(.28,1.18,.36),'#fbf7ee',KAIN,1,'badan',150,3400,strip)
    B('celana',lambda p:potongY(gab([kapsul(cer(p),(.118,.53,0),(.136,.27,0),.142,.140),elip(p,(0,.545,.012),(.260,.12,.205))],.06),p,.265,.565,.016),(-.34,.22,-.26),(.34,.62,.28),'#6f5a45',KAIN,1,'kaki',110,1900); B('betis',lambda p:kapsul(cer(p),(.124,.34,0),(.128,.10,-.005),.078,.062),(-.24,.04,-.10),(.24,.40,.10),KKL,KUL,0,'kaki',60,700); tasPinggang('#2b2f3a','#20242e'); sandalJepit('#f2efe6','#2f6fd0')
if nm=='ibu': # pemilik toko: daster kembang, jepitan badai, tas pinggang
    KKL='#d29b6e'; kulit(KKL,l=.99,pipi=1.04,rh=.034); r=rs(32); H=[]
    for s in(-1,1):
        for i in range(6): t_=i/5; a=-12+s*(5+68*t_); H.append(halus([S(a,50+13*t_,.006),S(a+s*(26-10*t_),40+22*t_,.056),S(s*(98+10*t_),50+20*t_,.060),S(s*(142+6*t_),50+14*t_,.056),S(s*176,60,.055)],[.036,.076,.084,.074,.030]))
        for i in range(4): a=s*(98+24*i); H.append(halus([S(a,108,.010),S(a+s*14,88,.044),S(s*174,66+4*i,.055)],[.032,.068,.042]))
        H.append(halus([S(s*62,58,.034),S(s*76,80,.050),S(s*74,104,.040),S(s*66,124,.040)],[.032,.036,.024,.005]))
    H.append(halus([S(-4,36,.05),S(18,50,.085),S(40,68,.050)],[.05,.058,.010]))
    ram=lambda p:rambut(p,H,.026,([0,.10,.2,.36,.46,.55,.7,1],[1.735,1.725,1.695,1.585,1.44,1.33,1.26,1.23]),.022); B('rambut',ram,(-.62,1.02,-.62),(.62,2.04,.54),'#3a2119',RAM,0,'kepala',160,6200,lambda V,c:c*(1+.5*np.clip((V[:,1:2]-1.7)/.2,0,1)))
    def cepol(p):
        c=np.array((0,1.70,-.50),f4); o=elip(p,c,(.165,.150,.125))
        for k in range(6): a=k*1.05; o=smin(o,ruas(p,*halus([c+np.array((.13*np.cos(a),.12*np.sin(a),.03),f4),c+np.array((.15*np.cos(a+.7),.14*np.sin(a+.7),-.05),f4),c+np.array((.08*np.cos(a+1.6),.08*np.sin(a+1.6),-.11),f4)],[.050,.052,.020])),.02)
        for s in(-1,1): o=smin(o,ruas(p,*halus([c+np.array((s*.05,.12,0),f4),c+np.array((s*.11,.24,.02),f4),c+np.array((s*.19,.27,.05),f4)],[.04,.034,.006])),.015)
        return o
    B('cepol',cepol,(-.32,1.44,-.76),(.32,2.04,-.32),'#3a2119',RAM,0,'kepala',110,2800)
    def jedai(p): # jepitan badai: dua rahang bergigi menjepit cepol
        q=cer(p); o=ruas(q,[(.018,1.835,-.625),(.105,1.80,-.640),(.182,1.70,-.600)],[.022,.024,.020])
        for i in range(4): a=.35+i*.36; c=np.array((.182*np.sin(a+.25),1.70+.150*np.cos(a+.1),-.630+.02*i),f4); o=smin(o,kapsul(q,c,c+np.array((-.03,-.05,.075),f4),.015,.008),.008)
        return o
    B('jedai',jedai,(-.26,1.54,-.72),(.26,1.92,-.44),'#d8354f',KILAP,0,'kepala',110,1900)
    B('anting',lambda p:np.minimum(torus((cer(p)-np.array((.432,1.215,.012),f4)),(0,0,0),.030,.008,2),bola(cer(p),(.432,1.262,.012),.014)),(-.49,1.15,-.03),(.49,1.30,.06),'#f5bb3a',EMAS,0,'kepala',150,900)
    def daster(p):
        a=np.arctan2(X(p),Z(p)); d=badanB(p,.036,.44,.030,0.,.03); r_=np.interp(Y(p),[.27,.40,.58,.74,.84],[.352,.322,.274,.240,.222]).astype(f4)+.012*np.sin(a*9+.6)*np.clip((.62-Y(p))/.25,0,1); rk=np.sqrt(X(p)**2+(Z(p)*1.10)**2)-r_; rk=smaks(rk*.9,Y(p)-.80,.03); rk=smaks(rk,-(np.sqrt(X(p)**2+(Z(p)*1.10)**2)-r_+.028+np.clip((Y(p)-.36)*3,0,.3)),.01); rk=smaks(rk,.285+.010*np.sin(a*9)-Y(p),.014); return smin(d,rk,.05)
    B('daster',daster,(-.44,.24,-.42),(.44,1.12,.42),'#ffffff',KAIN,6,'badan',180,6600); B('lenganD',lambda p:lenganB(p,0,.138),(-.56,.72,-.19),(.56,1.12,.19),'#ffffff',KAIN,6,'lengan',150,2600); B('rendaL',lambda p:np.maximum(np.abs(ruas(cer(p),[BH,SK],[.138,.134])-.002-.006*np.sin(np.arctan2(Z(p),(cer(p)-np.array(SK,f4))@np.array((.75,.55,0),f4))*9))-.012,np.abs((cer(p)-np.array(SK,f4))@_UL+.080)-.018)-.003,(-.56,.70,-.20),(.56,1.0,.20),'#fff4e2',KAIN,1,'lengan',140,1500)
    def renda(p): a=np.arctan2(X(p),Z(p)); r_=.352-(.0)+.012*np.sin(a*9+.6); k=np.sqrt(X(p)**2+(Z(p)*1.10)**2)-r_; d=np.maximum(np.abs(k)-.016,np.abs(Y(p)-.283-.012*np.sin(a*9)-.008*np.sin(a*36))-.022); L=np.maximum(np.abs(ln((p-np.array((0,1.075,.06),f4))*np.array((1,1.3,1),f4))-.160)-.016,np.abs(torso(p,.006)-.034)-.014); return np.minimum(d,L)-.003
    B('renda',renda,(-.42,.22,-.40),(.42,1.12,.42),'#fff4e2',KAIN,1,'badan',165,4200)
    B('betis',lambda p:kapsul(cer(p),(.118,.42,0),(.128,.10,-.005),.082,.060),(-.24,.04,-.10),(.24,.50,.10),KKL,KUL,0,'kaki',60,800); tasPinggang('#c23a3a','#8f2626'); sandalJepit('#ffd1dc','#e0446a')
if nm=='gita': # anak kuliah arsitektur: jas almamater, tabung gambar di punggung
    KKL='#cd9466'; kulit(KKL,l=.97,rh=.031); r=rs(33); H=[]
    for i in range(20): a=54+252*i/19; L=r.uniform(-4,4); H.append(halus([S(a-10,26,.05),S(a-4,54,.085),S(a+2,86,.090),S(a+4,116,.080),S(a+(8 if a>180 else -8),139+L,.050)],[.070,.090,.088,.070,.012]))
    for i,(a,l) in enumerate(((-50,72),(-38,66),(-27,69),(-16,64),(-5,67),(6,63),(17,67),(28,64),(39,69),(50,74))): H.append(halus([S(a*.6,18,.045),S(a*.85,42,.080),S(a,l,.038)],[.066,.064,.010]))
    for a in range(0,360,45): H.append(halus([S(a,2,.05),S(a+5,22,.072),S(a+10,46,.070)],[.070,.090,.055]))
    ram=lambda p:rambut(p,H,.040,([0,.2,.32,.40,.52,.7,1],[1.76,1.72,1.52,1.26,1.14,1.08,1.06]),.018); B('rambut',ram,(-.66,.94,-.66),(.66,2.10,.60),'#33201c',RAM,0,'kepala',170,7600,lambda V,c:c*(1+.55*np.clip((V[:,1:2]-1.72)/.2,0,1)))
    B('jepit',lambda p:np.minimum(ruas(p,[S(48,46,.120),S(56,58,.125)],[.018,.018]),ruas(p,[S(44,52,.118),S(52,64,.122)],[.018,.018])),(.20,1.50,.10),(.55,1.95,.50),'#ffcf3a',KILAP,0,'kepala',90,500)
    B('kaus',lambda p:smaks(torso(p,.004)-.012,Y(p)-1.035,.02),(-.34,.42,-.28),(.34,1.10,.30),'#fbf6ea',KAIN,1,'badan',90,1300)
    def jaket(p):
        T=torso(p,.006); d=T-.046-.022*np.clip((.66-Y(p))/.22,0,1); d=smaks(d,-(T-.016-.020*np.clip((.60-Y(p))/.18,0,1)),.012); bk=.070+.060*np.clip((Y(p)-.74)/.32,0,1)+.035*np.clip((.62-Y(p))/.20,0,1); d=smaks(d,-np.maximum(np.abs(X(p))-bk,-Z(p)),.020); d=smaks(d,.445-Y(p),.014); return smaks(d,Y(p)-1.078,.02)
    B('jas',jaket,(-.40,.38,-.36),(.40,1.12,.38),'#e0a92e',KAIN,1,'badan',165,5200); B('lenganJ',lambda p:lenganB(p,1,.124),(-.60,.50,-.18),(.60,1.10,.24),'#e0a92e',KAIN,1,'lengan',165,3600)
    B('karetJ',lambda p:np.minimum(np.maximum(np.abs(torso(p,.006)-.060)-.016,np.maximum(np.abs(Y(p)-.455)-.022,-(np.maximum(np.abs(X(p))-.088,-Z(p))))),np.maximum(np.abs(ruas(cer(p),[SK,PG],[.112,.100])-.002)-.011,np.abs((cer(p)-np.array(PG,f4))@_UB+.036)-.018))-.004,(-.60,.40,-.36),(.60,.72,.36),'#1f4f8f',KAIN,1,'badanlengan',170,2600)
    B('kerahJ',lambda p:smin(smaks(torus((p-np.array((0,1.052,.004),f4))@Rx(-.32),(0,0,0),.146,.032,1,(1,.98)),-np.maximum(np.abs(X(p))-.060,-Z(p)),.012),kotak(cer(p),(.120,.930,.200),(.040,.085,.012),.010,Rx(-.22)@Rz(.30)@Ry(.42)),.02),(-.26,.80,-.20),(.26,1.14,.31),'#1f4f8f',KAIN,1,'badan',100,1700)
    B('lambang',lambda p:np.maximum(ln((p-np.array((.145,.795,.200),f4))*np.array((1,1,0.),f4))-.032,np.maximum(np.abs(torso(p,.006)-.050)-.007,-Z(p))),(.09,.74,.10),(.20,.85,.34),'#fff6dc',KILAP,0,'badan',70,400)
    B('celana',lambda p:celanaP(p,bwh=.150),(-.30,.10,-.24),(.30,.64,.24),'#35507c',KAIN,1,'kaki',120,2200); B('lipatC',lambda p:potongY(np.abs(kapsul(cer(p),(.112,.53,0),(.130,.135,0),.132,.112))-.014,p,.142,.186,.008),(-.28,.12,-.16),(.28,.21,.16),'#8fa6c4',KAIN,1,'kaki',90,800); sepatuP('#f4f1ea','#d7352b')
    A0,B0=np.array((.30,.52,-.300),f4),np.array((-.26,1.13,-.330),f4); u=(B0-A0)/np.linalg.norm(B0-A0)
    B('tabung',lambda p:silinder(p,A0,B0,.066,.012),(-.40,.40,-.46),(.44,1.26,-.20),'#2f7d6b',KILAP,0,'badan',100,900); B('tutupT',lambda p:np.minimum(silinder(p,A0-u*.012,A0+u*.055,.074,.010),silinder(p,B0-u*.055,B0+u*.012,.074,.010)),(-.42,.38,-.48),(.46,1.28,-.18),'#20242e',KILAP,0,'badan',110,900)
    TL=halus([tuple(A0+u*.10),(.300,.66,-.05),(.215,.80,.235),(.02,.93,.268),(-.150,1.035,.100),(-.170,1.06,-.10),tuple(B0-u*.14)],[.015]*7,5); B('talit',lambda p:ruas(p,*TL),(-.34,.52,-.40),(.40,1.16,.34),'#20242e',KILAP,0,'badan',130,1500)
exec(compile('#'+EKOR_,'jaring','exec'))
