# bunyi.py efek | vokal | s-panggung s-atap ... : semua bunyi pendek, teriakan petarung, dan suasana arena Tarung Senja.
# Alatnya milik Balap Senja (alat.py, efek.py). Hasil: aset/fx.mp3, aset/vokal.mp3, aset/s-*.mp3, aset/suara.json
import sys,os,json,importlib.util; sys.dont_write_bytecode=True; SB=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../balap-senja/sumber/suara'); sys.path.insert(0,SB)
from alat import *
_s=importlib.util.spec_from_file_location('efb',os.path.join(SB,'efek.py')); efb=importlib.util.module_from_spec(_s); _s.loader.exec_module(efb); kan,taruh,sapu,letup,ruang,rapi=efb.kan,efb.taruh,efb.sapu,efb.letup,efb.ruang,efb.rapi
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../aset/'); E={}; ef=lambda f:(E.__setitem__(f.__name__.rstrip('_'),f),f)[1]
def ragam(n,k,f): # beberapa ragam bunyi yang sama supaya tidak terdengar diulang
    for i in range(k): E[n+(str(i+1) if i else '')]=(lambda i=i:f(i))
# pukulan disusun berlapis: dentum rendah, daging di tengah, tamparan tajam di depan
def tumbuk(d=.24,f=(170,52),lu=.055,daging=1.,tampar=.8,sub=0.,ker=1.6):
    t=T(d); n=len(t); x=np.sin(fase(f[1]+(f[0]-f[1])*np.exp(-t/.018)))*np.exp(-t/lu)*1.15; x+=bp(desis(n),260,1700)*np.exp(-t/(lu*.48))*1.5*daging; x+=hp(desis(n),2600)*np.exp(-t/.0055)*tampar; x+=bp(desis(n),1500,4200)*np.exp(-t/.014)*.55*tampar
    if sub: x+=np.sin(fase(44+38*np.exp(-t/.05)))*np.exp(-t/(lu*2.4))*sub
    return np.tanh(x*ker)*np.minimum(1,(d-t)/.03)
ragam('pukul',4,lambda i:tumbuk(.22,(165+22*i,54+4*i),.05,1.+.1*(i%2),.75+.1*(i%3)))
def _berat(i): x=kan(.75); taruh(x,tumbuk(.5,(150-10*i,42),.11,1.1,1.,.9,2.),0,1.); taruh(x,bp(desis(int(.3*SR)),180,900)*np.exp(-T(.3)/.07),.012,.9); taruh(x,sapu(.12,5200,1600,.8,.002),0,.5); return ruang(x,.45,.10,.12)
ragam('berat',3,_berat)
ragam('ayun',4,lambda i:sapu(.20+.02*i,620+130*i,3000+350*i,.8,.05)*1.2+letup(.20+.02*i,260+20*i,620,.10))
@ef
def ayunB(): return sapu(.36,260,1900,.7,.09)*1.5+lp(desis(int(.36*SR)),240)*np.sin(PI*T(.36)/.36)*2.
def _sret(i): x=kan(.42); t=T(.36); taruh(x,sapu(.16,2600,9000,1.4,.008),0,1.2); taruh(x,sum(a*np.sin(2*PI*f*t*(1+.004*i)) for f,a in((3150,.30),(4720,.22),(6310,.15),(7890,.10)))*np.exp(-t/.07)*np.minimum(1,t/.004),.015,.5); taruh(x,bp(desis(int(.12*SR)),1200,5000)*np.exp(-T(.12)/.018),.05,.9); return x
ragam('sret',2,_sret)
@ef
def desau(): return sapu(.42,420,2600,.7,.14)*1.2
@ef
def tahan(): x=kan(.42); taruh(x,tumbuk(.16,(240,110),.035,.6,.9),0,.75); taruh(x,modal(1180,.4,[(1,1,.10),(1.52,.7,.08),(2.63,.45,.05),(4.1,.25,.03)],.6,(2000,9000)),0,.42); return x
ragam('tahan',2,lambda i:(lambda x:(taruh(x,tumbuk(.16,(240+40*i,110),.035,.6,.9),0,.75),taruh(x,modal(1180-130*i,.4,[(1,1,.10),(1.52,.7,.08),(2.63,.45,.05),(4.1,.25,.03)],.6,(2000,9000)),0,.42),x)[2])(kan(.42)))
@ef
def tepat(): x=kan(1.1); taruh(x,modal(1760,1.,[(1,1,.34),(1.5,.8,.28),(2.01,.6,.22),(3.02,.4,.15),(4.5,.2,.09)],.5,(3000,11000)),0,.62); taruh(x,sapu(.35,1200,8000,1.1,.01),0,.7); taruh(x,letup(.25,300,900,.5),0,.6); return ruang(x,.7,.10,.15)
@ef
def jebol(): x=kan(1.); taruh(x,tumbuk(.4,(190,46),.10,1.2,1.,.7,2.2),0,1.); [taruh(x,modal(1500+R.rand()*3600,.35,[(1,1,.05),(2.3,.5,.03)],.5,(3000,12000)),R.rand()**2*.38,.28) for _ in range(20)]; taruh(x,hp(desis(int(.4*SR)),2800)*np.exp(-T(.4)/.08),.01,.7); return x
ragam('logam',2,lambda i:(lambda x:(taruh(x,modal(610+190*i,.9,[(1,1,.26),(1.48,.75,.20),(2.13,.6,.15),(2.96,.4,.10),(4.31,.3,.06)],.9,(2500,11000)),0,.8),taruh(x,tumbuk(.12,(300,120),.02,.4,1.),0,.6),x)[2])(kan(.95)))
@ef
def cring(): x=kan(1.2); [taruh(x,lonceng(hz(nada(n)),1.),i*.035,.34) for i,n in enumerate(('a6','e7','a7'))]; taruh(x,sapu(.3,3000,11000,1.2,.05),0,.3); return x
@ef
def hilang(): x=kan(.62); taruh(x,lp(desis(int(.14*SR)),1000)*np.exp(-T(.14)/.03),0,3.4); taruh(x,hp(desis(int(.5*SR)),900)*np.sin(PI*T(.5)/.5)*np.exp(-T(.5)/.18),.01,1.); taruh(x,letup(.2,900,220,.4),0,.7); return x
@ef
def lompat(): x=kan(.36); taruh(x,sapu(.30,420,2100,.8,.02),0,1.); taruh(x,tumbuk(.12,(150,80),.03,.7,.2),0,.45); return x
@ef
def melesat(): x=kan(.75); taruh(x,sapu(.62,300,4200,.6,.03),0,1.5); taruh(x,tumbuk(.24,(120,46),.08,1.,.3,.5),0,.8); taruh(x,letup(.4,180,760,.22,(1,.4,.2)),0,.8); return x
@ef
def jatuhT(): x=kan(.5); taruh(x,tumbuk(.36,(105,40),.09,1.2,.25,.7),0,1.); taruh(x,bp(desis(int(.35*SR)),500,3600)*np.exp(-T(.35)/.07),.03,.6); taruh(x,tumbuk(.2,(95,45),.05,.8,.2),.17,.42); return x
@ef
def tembak(): x=kan(.34); taruh(x,sapu(.26,900,4600,.9,.012),0,1.); taruh(x,letup(.14,520,240,.4),0,.8); return x
@ef
def jurus(): x=kan(1.); taruh(x,sapu(.7,300,5200,.7,.20),0,1.); taruh(x,tambah(146,.7,saw,lambda t:600+3600*(t/.7),geser=lambda t:1+.5*(t/.7),K=24)*np.minimum(1,T(.7)/.2),0,.34); [taruh(x,lonceng(hz(nada(n)),.6),.42+i*.05,.24) for i,n in enumerate(('d6','a6','d7'))]; return x
@ef
def naik(): d=1.; t=T(d); x=kan(1.15); taruh(x,tambah(110,d,saw,lambda t:500+5500*(t/d)**2,geser=lambda t:2**(1.6*(t/d)),getar=.012,K=30)*np.minimum(1,t/.1),0,.55); taruh(x,sapu(d,260,7000,.7,.5),0,1.1); taruh(x,hp(desis(int(.14*SR)),1800)*np.exp(-T(.14)/.03),d,1.1); return x
@ef
def isi(): d=1.1; t=T(d); return sapu(d,200,1500,.6,.25)*1.1+tambah(73,d,saw,lambda t:300+1300*(t/d),geser=lambda t:1+.35*(t/d),getar=.02,lg=9,K=22)*np.minimum(1,t/.15)*np.minimum(1,(d-t)/.2)*.6
@ef
def tenaga(): d=.5; t=T(d); return (tambah(82,d,saw,lambda t:500+700*np.sin(PI*t/d),getar=.03,lg=14,K=20)*.7+bp(desis(len(t)),300,1800)*.7)*np.sin(PI*t/d)
@ef
def bangkit(): x=kan(1.9); taruh(x,tumbuk(.9,(130,34),.26,1.3,.8,1.2,2.),0,1.); taruh(x,sapu(1.2,240,6000,.6,.02),0,1.2); taruh(x,tambah(98,1.5,saw,lambda t:900+3800*np.exp(-t/.5),geser=lambda t:1+.5*np.minimum(1,t/.3),getar=.01,K=30)*np.exp(-T(1.5)/.6),0,.5); [taruh(x,tiup(hz(nada(n)),.9),.12,.24) for n in('d4','a4','d5')]; return ruang(x,1.,.08,.2)
@ef
def ledak(): x=efb.ledakan()[:int(1.5*SR)]; y=kan(1.6); taruh(y,x,0,.8); taruh(y,tumbuk(.7,(140,32),.2,1.3,1.1,1.3,2.2),0,1.); [taruh(y,bp(desis(int(.05*SR)),700,4200)*np.exp(-T(.05)/.012),.25+R.rand()*.7,.22) for _ in range(12)]; return y
@ef
def petir(): x=efb.petir()[:int(1.5*SR)].copy(); x[-int(.4*SR):]*=np.linspace(1,0,int(.4*SR)); return x
@ef
def guruh(): d=2.6; t=T(d); return lp(desis(len(t)),150)*(1+.8*lp(desis(len(t)),5)*18)*np.minimum(1,t/.25)*np.minimum(1,(d-t)/1.4)*5+bp(desis(len(t)),200,700)*np.exp(-((t-.5)/.4)**2)*.6
@ef
def api(): d=.95; t=T(d); return lp(desis(len(t)),520)*(1+.6*np.sin(2*PI*13*t+3*np.sin(2*PI*3*t)))*np.minimum(1,t/.05)*np.exp(-t/.4)*2.6+sapu(d,1200,3600,.6,.05)*.7
@ef
def ombak(): d=1.7; t=T(d); return bp(desis(len(t)),160,1400)*np.interp(t/d,[0,.22,.4,1],[0,1,.75,0])*1.9+hp(desis(len(t)),2200)*np.interp(t/d,[0,.25,.36,1],[0,.2,1,0])*.8
@ef
def terompet(): x=kan(1.5); [taruh(x,tiup(f,1.25),0,.5) for f in(116.5,146.8,174.6,233.1)]; return ruang(x,1.2,.10,.2)
@ef
def kertas(): x=kan(.4); [taruh(x,hp(desis(int(.06*SR)),1500)*np.sin(PI*T(.06)/.06),i*.05+R.rand()*.02,.7+.3*R.rand()) for i in range(6)]; return x
@ef
def denting(): return lonceng(hz(nada('e6')),.9)*.8+np.pad(kotakm(hz(nada('b6')),.6),(int(.06*SR),int(.24*SR)))[:len(T(.9))]*.4
@ef
def riang(): d=1.1; t=T(d); return sum(modal(f,d,[(1,1,.5),(2.76,.5,.3),(5.4,.3,.15)],0) for f in(2150,2540))*.5*(.35+.65*(np.sin(2*PI*21*t)>0))*np.minimum(1,(d-t)/.1)
@ef
def sayap(): x=kan(.7); [taruh(x,bp(desis(int(.2*SR)),160,1300)*np.sin(PI*T(.2)/.2)**2,i*.2,1.9) for i in range(3)]; return x
@ef
def tusuk(): x=kan(.5); taruh(x,sapu(.10,3000,8000,1.2,.004),0,1.); taruh(x,tumbuk(.3,(210,70),.05,1.2,.9),.05,.9); return x
@ef
def mekar(): x=kan(1.4); [taruh(x,kotakm(hz(nada(n)),1.),i*.07,.4) for i,n in enumerate(('a5','c#6','e6','a6','c#7','e7'))]; taruh(x,sapu(.8,1500,7000,.8,.3),0,.35); return x
@ef
def jatuh(): return efb.jatuh()
@ef
def malam(): x=kan(2.); taruh(x,gong(73,1,1.9),0,.8); taruh(x,sapu(1.6,300,900,.6,.6),0,.6); return x
@ef
def gelembung(): x=kan(.6); [taruh(x,np.sin(fase(320+R.rand()*300+(500+400*R.rand())*(T(.09)/.09)**1.4))*np.sin(PI*T(.09)/.09)**1.3,i*.065+R.rand()*.02,.7) for i in range(7)]; return x
@ef
def jebak(): x=kan(.7); taruh(x,petik(150,.4,1,.6,.985),0,.8); taruh(x,petik(222,.4,1,.6,.985),.02,.6); taruh(x,tumbuk(.3,(160,60),.07,1.,.8),.02,.9); taruh(x,sapu(.3,3000,700,.8,.01),0,.7); return x
@ef
def ambil(): x=kan(.8); [taruh(x,marimba(hz(nada(n)),.4)*.7+np.pad(lonceng(hz(nada(n)+12),.4),(0,0))*.25,i*.06,.7) for i,n in enumerate(('d5','a5','d6','f#6'))]; return x
@ef
def awas(): x=kan(.75); [taruh(x,nadi(f,.13,1,.4)*.8+.4*tiup(f,.13),i*.16,.8) for i,f in enumerate((587,587,784,784))]; return x
@ef
def balik(): x=kan(.9); taruh(x,sapu(.22,5000,700,1.,.01),0,1.); taruh(x,modal(1320,.7,[(1,1,.2),(1.5,.7,.16),(2.4,.5,.1)],.3),.10,.5); taruh(x,tumbuk(.4,(170,48),.09,1.1,.9,.6),.16,1.); return x
@ef
def klik(): return modal(1250,.10,[(1,1,.018),(2.6,.5,.01)],.6)
@ef
def pilih(): x=kan(.5); taruh(x,tung(1,330),0,.7); taruh(x,marimba(hz(nada('a5')),.4),0,.5); taruh(x,marimba(hz(nada('d6')),.4),.07,.6); return x
@ef
def gong_(): return gong(82,1,3.2)+np.pad(tumbuk(.3,(140,60),.08,.6,.3),(0,len(T(3.2))-len(T(.3))))*.4
@ef
def kurang(): x=kan(.3); taruh(x,nadi(196,.1,1,.4),0,.6); taruh(x,nadi(147,.14,1,.4),.11,.6); return x
@ef
def gagal(): x=kan(1.); [taruh(x,tiup(hz(nada(n)),.22 if i<2 else .5),i*.2,.7) for i,n in enumerate(('g4','f#4','f4'))]; return x
@ef
def menang(): 
    x=kan(3.4); [[taruh(x,tiup(hz(nada(n)+o),d*.95),t0,.40) for o in(0,-12)] for t0,d,L in((0,.16,('d5','f#5','a5')),(.18,.16,('d5','f#5','a5')),(.36,.16,('d5','f#5','a5')),(.54,.5,('d5','f#5','a5')),(1.06,.34,('g5','b5','d6')),(1.42,.34,('a5','c#6','e6')),(1.8,1.4,('f#5','a5','d6'))) for n in L]
    [taruh(x,bdr(1),t,.7) for t in(0,.54,1.06,1.42,1.8)]; [taruh(x,snr(1),t,.4) for t in(.18,.36,.9,1.0,1.7)]; taruh(x,simbal(1,1.5),1.8,.6); taruh(x,simbal(1,1.),.54,.4); return ruang(x,.8,.07,.1)
@ef
def kalah(): x=kan(2.4); [taruh(x,gesek(hz(nada(n)),.55 if i<3 else 1.2),i*.36,.7) for i,n in enumerate(('a4','g4','f4','d4'))]; [taruh(x,rhodes(hz(nada(n)),.9),i*.36,.4) for i,n in enumerate(('d4','bb3','a3','d3'))]; return x
def _orang(d,n,f,F1,F2,v): # banyak orang bersuara bersamaan
    x=kan(d)
    for i in range(n):
        a=R.rand(); q=d*(.62+.25*R.rand()); k=f(R.rand()); lb=(R.rand()-.5)*.1
        taruh(x,tenggorok(q,lambda t:k*np.interp(t/q,[0,.2,1],[.92,1.06,.84+lb]),[(lambda t:np.interp(t/q,[0,1],F1)*(1+lb),130,1.),(lambda t:np.interp(t/q,[0,1],F2)*(1+lb),190,.55),(lambda t:2800+0*t,330,.2)],.05,.18,20,.006),R.rand()*.09,v*(.6+.4*a))
    return x
@ef
def sorak(): return ruang(_orang(1.2,20,lambda u:120+u*u*260,(480,520),(820,980),.10)+bp(desis(int(1.2*SR)),600,2600)*np.sin(PI*T(1.2)/1.2)*.10,.9,.12,.25) # "oooh"
@ef
def sorak2(): x=kan(2.); taruh(x,_orang(1.5,22,lambda u:140+u*300,(760,820),(1300,1250),.10),0); [taruh(x,tepuk(.5+.5*R.rand()),R.rand()*1.7,.16) for _ in range(46)]; return ruang(x,.9,.12,.25)
@ef
def sorak3(): d=3.; x=kan(d); taruh(x,_orang(2.,26,lambda u:150+u*330,(780,800),(1350,1250),.09),0); taruh(x,_orang(1.8,18,lambda u:150+u*330,(800,760),(1300,1200),.07),.9); [taruh(x,tepuk(.4+.6*R.rand()),R.rand()*2.7,.15) for _ in range(110)]; [taruh(x,np.sin(fase(1900+900*np.sin(PI*T(.35)/.35)))*np.sin(PI*T(.35)/.35)*.10,t0) for t0 in(.3,1.2,1.75)]; return ruang(x,1.,.10,.2)
# ---------------------------------------------------------------- teriakan petarung
# id: (nada dasar, skala rongga mulut, serak, napas)
V={'dimas':(152,1.,.006,.5),'laras':(238,1.16,.004,.5),'bram':(98,.90,.016,.7),'nala':(252,1.18,.005,.6),'sekar':(228,1.15,.004,.5),'bima':(134,.97,.008,.6),'ratih':(196,1.06,.020,.8),'jo':(142,1.,.008,.6),'caca':(336,1.34,.004,.5),'rani':(232,1.15,.004,.5),'biru':(124,.96,.006,.5),'doksen':(110,.94,.010,.6),'asmara':(262,1.19,.003,.8),'bulan':(212,1.12,.006,.6),'boni':(430,1.52,.003,.4),'silang':(86,.86,.024,.9),'lila':(276,1.21,.003,.5)}
VOK={'a':(830,1320,2650),'i':(310,2250,3000),'o':(520,880,2500),'e':(540,1780,2600),'u':(350,760,2300)}
def vokal(id,d,nd,hr,nap=1.,ker=1.7,awal=.03): # nd: [(waktu 0..1, kali nada)], hr: urutan vokal
    f0,sk,sr,bn=V[id]; t=T(d); n=len(t); xs=np.linspace(0,1,len(hr)); g=lambda t:f0*np.interp(t/d,[a for a,_ in nd],[b for _,b in nd]); F=[((lambda i:(lambda t:np.interp(t/d,xs,[VOK[h][i] for h in hr])*sk))(i),(105,150,260)[i]*sk,(1.,.62,.30)[i]) for i in range(3)]
    x=tenggorok(d,g,F,awal,.07,min(40,int(9000/f0)),sr); x=np.tanh(x/(np.abs(x).max()+1e-9)*ker); h=bp(desis(n),1000*sk,5200)*np.exp(-t/.045)*bn*nap+bp(desis(n),700*sk,4200)*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.08)*bn*.13; return x*.8+h*.8
def meong(d,nd,F1,F2,sr=.004,ker=1.2): g=lambda t:np.interp(t/d,[a for a,_ in nd],[b for _,b in nd]); q=np.linspace(0,1,len(F1)); return np.tanh(tenggorok(d,g,[(lambda t:np.interp(t/d,q,F1),180,1.),(lambda t:np.interp(t/d,q,F2),240,.7),(lambda t:3400+0*t,420,.35)],.03,.09,24,sr)*ker)
def semua_vokal():
    K={}
    for id in V:
        w=R.rand()*.06; K[id+'_j']=lambda id=id,w=w:vokal(id,.58,[(0,.88),(.16,1.42+w),(.55,1.30),(1,.95)],'iaa' if V[id][0]>180 else 'uaa'); K[id+'_b']=lambda id=id,w=w:vokal(id,.27,[(0,1.32+w),(.3,1.22),(1,.86)],'ae' if V[id][0]>180 else 'ao',1.5,2.,.012); K[id+'_b2']=lambda id=id,w=w:vokal(id,.23,[(0,1.15+w),(.25,1.36),(1,.98)],'ia',1.3,2.,.012); K[id+'_s']=lambda id=id,w=w:vokal(id,.25,[(0,1.5+w),(.35,1.25),(1,.78)],'ea',1.1,1.8,.008); K[id+'_s2']=lambda id=id,w=w:vokal(id,.21,[(0,1.28+w),(.4,1.1),(1,.72)],'uo',1.2,1.8,.008); K[id+'_p']=lambda id=id,w=w:vokal(id,.98,[(0,.85),(.12,1.30),(.6,1.62+w),(.85,1.55),(1,1.1)],'iaaa' if V[id][0]>180 else 'uoaa',1.,2.4)
    K['belang_j']=lambda:meong(.62,[(0,420),(.2,820),(.6,880),(1,520)],(520,1050,980,560),(1900,2000,1500,1000),.02,2.2); K['belang_b']=lambda:hp(desis(int(.30*SR)),1700)*np.minimum(1,T(.30)/.02)*np.exp(-T(.30)/.10)*1.2+meong(.30,[(0,300),(1,220)],(700,500),(1500,1200),.05)*.3; K['belang_b2']=lambda:meong(.22,[(0,700),(.4,980),(1,640)],(700,1000,600),(1900,1700,1200),.01,1.8); K['belang_s']=lambda:meong(.26,[(0,1050),(.3,1200),(1,560)],(900,1000,500),(2200,1800,1100),.012,1.8); K['belang_s2']=lambda:meong(.20,[(0,820),(.4,900),(1,420)],(800,700,450),(1900,1500,1000),.012,1.6); K['belang_p']=lambda:meong(1.15,[(0,380),(.15,620),(.45,860),(.7,820),(1,430)],(420,700,1100,950,480),(1900,2050,1650,1350,900),.012,1.5); return K
# ---------------------------------------------------------------- suasana arena, 12 detik berputar
def suasana(nm):
    d=12.; p=Pita(d); N=p.n; o=np.zeros((2,N)); st=lambda f:np.stack([efb.bulat(np.concatenate([f(),f()])[:N+int(.4*SR)],N) for _ in(0,1)]); acak=lambda n,f,v:[p.t('o',f(),R.rand()*d,v*(.5+.5*R.rand()),R.rand()*1.8-.9) for _ in range(n)]; ns=lambda lo,hi,m=.5,l=.6:st(lambda:bp(desis(N),lo,hi)*(1+m*np.clip(lp(desis(N),l)*50,-1,1)))
    gumam=lambda n,v:acak(n,lambda:(lambda f,q,a,b:tenggorok(q,lambda t:f*np.interp(t/q,[0,.5,1],[1,1.1,.92]),[(lambda t:a+0*t,110,1.),(lambda t:b+0*t,160,.6)],.02,.05,16))(100+R.rand()*160,.10+R.rand()*.2,350+R.rand()*450,900+R.rand()*1100),v)
    kicau=lambda:(lambda f,q:np.sin(fase(f*(1+.18*np.sin(2*PI*(9+R.rand()*8)*T(q)))))*np.sin(PI*T(q)/q)**1.2*.8)(2600+R.rand()*2200,.12+R.rand()*.25)
    if nm=='panggung': gumam(150,.05); o+=ns(160,700)*.12; acak(3,E['sorak'],.09); acak(12,lambda:tepuk(.6),.03); o+=ns(300,1100,.8,.3)*.06
    if nm=='atap': o+=ns(60,260,.4,.4)*.34; o+=ns(300,1400,.8,.5)*.13; acak(3,lambda:lp(sapu(2.2,240,420,.4,.9),700),.20); acak(2,lambda:tambah(330,.5,saw,lambda t:900,K=6)*np.sin(PI*T(.5)/.5),.03); o+=np.stack([np.sin(2*PI*round(120*d)/d*np.arange(N)/SR)]*2)*.02
    if nm=='candi': o+=ns(300,1800,.6,.4)*.10; acak(34,kicau,.05); f=5200; e=np.clip(np.sin(2*PI*round(14*d)/d*np.arange(N)/SR),0,1); o+=np.stack([np.sin(2*PI*round(f*d)/d*np.arange(N)/SR)*e]*2)*.012; acak(3,lambda:bonang(hz(nada(['d5','g5','a5'][R.randint(3)])),1.3),.03)
    if nm=='karang': o+=ns(40,220,.6,.3)*.62; o+=ns(200,520,.8,.4)*.12; acak(46,lambda:np.sin(fase(260+R.rand()*420+700*(T(.10)/.10)**1.5))*np.sin(PI*T(.10)/.10)**1.4,.07); acak(3,lambda:np.sin(fase(np.interp(T(2.2)/2.2,[0,.4,1],[210,330,150])))*np.sin(PI*T(2.2)/2.2)**1.5,.07); acak(5,lambda:lonceng(hz(nada(['a5','d6','f#6'][R.randint(3)])),1.4),.02)
    if nm=='badai': o+=st(lambda:hp(desis(N),1800))*.13; o+=ns(400,2600,.3,.8)*.22; o+=ns(60,300,.9,.3)*.40; acak(80,lambda:bp(desis(int(.03*SR)),1200,6000)*np.exp(-T(.03)/.006),.14); acak(2,E['guruh'],.12)
    if nm=='purnama':
        o+=ns(220,900,.6,.3)*.09
        for f,g in((4100,17),(4650,21),(5150,13)): e=np.clip(np.sin(2*PI*round(g*d)/d*np.arange(N)/SR),0,1)*np.clip(np.sin(2*PI*round(.42*d+f/2500)/d*np.arange(N)/SR+f)*1.6,0,1); x=np.sin(2*PI*round(f*d)/d*np.arange(N)/SR)*e*.034; o+=np.stack([x*(f!=4100),x*(f!=5150)])
        acak(4,lambda:np.concatenate([tenggorok(.28,lambda t:330+0*t,[(lambda t:360+0*t,90,1.)],.05,.12,5),kan(.14),tenggorok(.55,lambda t:320-20*t,[(lambda t:360+0*t,90,1.)],.06,.3,5)]),.08)
    if nm=='subuh': o+=ns(240,1200,.7,.4)*.12; o+=ns(60,240,.4,.4)*.16; acak(46,kicau,.055); acak(2,efb.ayam,.05)
    if 'o' in p.B: o=o+p.B['o']+gema(p.B['o'],{'karang':3.,'candi':1.8,'purnama':2.2}.get(nm,1.2))*.5
    return beres(o,-25,.6)
def rangkai(nm,K,kb): # semua potongan dalam satu berkas, dengan penanda di awal untuk mengukur geseran peramban
    pt=[np.zeros(int(.05*SR)),np.ones(8)*.95,np.zeros(int(.10*SR))]; pos=sum(map(len,pt)); I={}
    for n,f in K.items(): x=rapi(f()); q=int(.012*SR); x[-q:]*=np.linspace(1,0,q); r=np.sqrt((x**2).mean()); I[n]=[round(pos/SR,4),round(len(x)/SR,3),round(float(np.clip(.17/r,.45,1.6)),2)]; pt+=[x,np.zeros(int(.08*SR))]; pos+=len(x)+int(.08*SR)
    z=simpan(O+nm+'.mp3',np.concatenate(pt),kb); print(nm,len(I),'bunyi',round(pos/SR,1),'dtk',round(z/1e3),'KB',flush=True); return I
def catat(k,v):
    import fcntl; f=open(O+'suara.json','a+'); fcntl.flock(f,2); f.seek(0); t=f.read(); L=json.loads(t) if t.strip() else {}; L[k]=v; f.seek(0); f.truncate(); f.write(json.dumps(L,separators=(',',':')))
if __name__=='__main__':
    for a in sys.argv[1:]:
        if a=='efek': R.seed(3); catat('fx',rangkai('fx',E,88))
        elif a=='vokal': R.seed(11); catat('vokal',rangkai('vokal',semua_vokal(),72))
        else: R.seed(len(a)*7); x=suasana(a[2:]); g=int(.16*SR); z=simpan(O+a+'.mp3',np.concatenate([x[:,-g:],x,x[:,:g]],1),72); print(a,round(z/1e3),'KB',flush=True)
