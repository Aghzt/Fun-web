# efek.py [efek|mesin|suasana] : semua bunyi pendek dalam satu berkas, putaran mesin, dan suasana tiap arena
import sys,json; sys.dont_write_bytecode=True
from alat import *
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../aset/')
E={}; ef=lambda f:(E.__setitem__(f.__name__.rstrip('_'),f),f)[1]
def kan(d): return np.zeros(int(d*SR))
def taruh(x,y,t,v=1.): i=int(t*SR); m=min(len(y),len(x)-i); x[i:i+m]+=y[:m]*v; return x
def sapu(d,f0,f1,q=1.2,a=.03,k=None): # desis yang nadanya bergeser
    t=T(d); n=len(t); x=desis(n); o=np.zeros(n); L=14
    for i in range(L):
        c=f0*(f1/f0)**((i+.5)/L); w=np.clip(1-np.abs(t/d*L-(i+.5)),0,1); o+=bp(x,c/(1+.5/q),min(c*(1+.5/q),20000))*w
    return o*np.minimum(1,t/a)*np.minimum(1,(d-t)/(d*.45))
def letup(d,f0,f1,v=1,h=(1,.3)): t=T(d); f=f0*(f1/f0)**(t/d); return sum(a*np.sin((k+1)*fase(f)) for k,a in enumerate(h))*np.minimum(1,t/.004)*np.exp(-t/(d*.45))*np.minimum(1,(d-t)/.02)*v
def ruang(x,d=.5,v=.18,ekor=.35): x=np.concatenate([x,np.zeros(int(ekor*SR))]); return x+gema(np.stack([x,x]),d,5000,.01,False).mean(0)*v*6
@ef
def klik(): return modal(1250,.10,[(1,1,.018),(2.6,.5,.01)],.6)
@ef
def hitung(): t=T(.42); return (tiup(hz(nada('a4')),.34)*.8+.5*np.pad(nadi(440,.3,1,.3),(0,int(.04*SR)))[:len(T(.34))])
@ef
def mulai(): x=kan(1.3); [taruh(x,tiup(hz(nada(n)),1.05),0,.55) for n in('a4','c#5','e5','a5')]; taruh(x,simbal(1,1.2),0,.6); taruh(x,bdr(1),0,.8); return x
@ef
def ambil(): # putaran item
    x=kan(1.25); S=['e6','g6','a6','b6','d7']; t=0.; i=0
    while t<1.02: taruh(x,kotakm(hz(nada(S[(i*3)%5])),.25),t,.5); taruh(x,tak(),t,.12); t+=.062+.05*(t/1.02)**2; i+=1
    return x
@ef
def ambil2(): x=kan(.5); [taruh(x,lonceng(hz(nada(n)),.4),i*.05,.35) for i,n in enumerate(('e6','a6','c#7'))]; return x
@ef
def dapat(): x=kan(.9); [taruh(x,lonceng(hz(nada(n)),.7),i*.08,.5) for i,n in enumerate(('a5','e6','a6'))]; taruh(x,sapu(.3,1500,7000),0,.25); return x
@ef
def dorong(): d=1.0; t=T(d); x=sapu(d,420,3400,.8,.02)*1.4+lp(desis(len(t)),190)*np.exp(-t/.35)*2.2; x+=tambah(120,d,saw,lambda t:900+2500*np.minimum(1,t/.25),geser=lambda t:1+1.6*np.minimum(1,t/.35),K=20)*np.exp(-t/.4)*.35; return x
@ef
def sambal(): d=1.9; t=T(d); k=bp(desis(len(t)),900,6000)*(R.rand(len(t))>.9985).astype(float); k=lfilter([1],[1,-.992],k)*2.5; x=sapu(.7,400,3800,.8,.02); x=np.pad(x,(0,len(t)-len(x)))*1.3; r=lp(desis(len(t)),420)*(1+.5*np.sin(2*PI*13*t+3*np.sin(2*PI*3*t)))*1.8+bp(desis(len(t)),500,2600)*.42; return x+(r*np.minimum(1,t/.08)*np.minimum(1,(d-t)/.5)+hp(k,800)*.5)
@ef
def dorongDrift(): d=.65; t=T(d); return sapu(d,700,5200,1.,.008)*1.3+tambah(180,d,saw,lambda t:1200+2800*np.minimum(1,t/.15),geser=lambda t:1+1.5*np.minimum(1,t/.22),K=18)*np.exp(-t/.2)*.32
@ef
def papan(): x=kan(.85); [taruh(x,nadi(hz(nada(n)),.12,1,.3),i*.045,.7) for i,n in enumerate(('a4','c#5','e5','a5','c#6','e6','a6'))]; taruh(x,sapu(.7,600,6000,.9,.02),0,.9); return x
@ef
def kena(): # berputar: peluit turun, decit, per
    x=kan(1.15); t=T(1.0); f=1500*np.exp(-t/.55)*(1+.10*np.sin(2*PI*9*t)); taruh(x,np.sin(fase(f))*np.minimum(1,(1-t)/.2)*.42,0); taruh(x,tom(150,1),0,.8); taruh(x,bp(desis(int(.09*SR)),700,5000)*np.exp(-T(.09)/.02),0,1.2)
    for i in range(4): taruh(x,_decit(.13,900+R.rand()*300)*np.exp(-T(.13)/.07),.10+i*.2,.6)
    return x
def _decit(d,f=1000): t=T(d); w=fase(f*(1+.03*np.sin(2*PI*23*t)+.02*lp(desis(len(t)),60)*8)); return (np.sin(w)+.6*np.sin(2.01*w+1)+.45*np.sin(3.02*w)+.2*np.sin(4.03*w))*.35+bp(desis(len(t)),f*.8,f*4)*.35
@ef
def tangkis(): x=kan(.9); taruh(x,modal(2100,.8,[(1,1,.22),(1.51,.7,.17),(2.4,.5,.12),(3.7,.3,.07)],.4),0,.5); taruh(x,tung(1,330),0,.6); taruh(x,sapu(.2,5000,1500),0,.4); return x
@ef
def durian(): x=kan(.6); taruh(x,tom(135,1),.0,.7); taruh(x,tung(1,520),0,.8); taruh(x,bp(desis(int(.25*SR)),1200,7000)*np.exp(-T(.25)/.03)*(1+np.sign(np.sin(2*PI*62*T(.25))))*.5,.01,.9); taruh(x,ket(),.12,1.3); taruh(x,ket(),.19,.9); return x
@ef
def sandal(): d=.62; t=T(d); return bp(desis(len(t)),500,3600)*np.clip(np.sin(2*PI*17*t),0,1)**.6*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.35)*1.5+letup(d,300,620,.12)
@ef
def klakson(): # tiga terompet udara
    M=[('d5',0,.13),('g5',.14,.13),('d5',.28,.13),('a5',.42,.17),('g5',.60,.14),('d5',.75,.14),('b5',.90,.19),('a5',1.10,.42)]; x=kan(1.7)
    for n,t0,d in M:
        for s,v in((0,1),(4,.8),(7,.75)): f=hz(nada(n)-5+s); taruh(x,sum(tambah(f*u,d,lambda k:1/k**.55,lambda t:3400+2200*np.minimum(1,t/.02),a=.012,r=.03,K=22) for u in(1,1.006))*.16,t0,v)
    return ruang(x,.7,.10)
@ef
def payung(): x=kan(.7); taruh(x,lp(desis(int(.16*SR)),900)*np.sin(PI*T(.16)/.16)**2,0,3.); taruh(x,sapu(.25,700,2600),.03,.7); [taruh(x,lonceng(hz(nada(n)),.5),.14+i*.07,.3) for i,n in enumerate(('d6','a6'))]; return x
@ef
def asap(): d=1.4; t=T(d); k=(R.rand(len(t))>.9975).astype(float)*R.rand(len(t)); k=lfilter([1],[1,-.985],k*bp(desis(len(t)),1500,9000)*4); return (hp(desis(len(t)),3200)*.42+k*1.6+bp(desis(len(t)),300,900)*.3)*np.minimum(1,t/.06)*np.minimum(1,(d-t)/.8)
@ef
def oyen(): # meong
    d=.95; g=lambda t:np.interp(t/d,[0,.14,.38,.75,1],[430,700,760,560,380]); return tenggorok(d,g,[(lambda t:np.interp(t/d,[0,.2,.5,1],[600,1100,950,520]),170,1.),(lambda t:np.interp(t/d,[0,.2,.5,1],[2300,2000,1500,1000]),230,.7),(lambda t:3300+0*t,420,.35)],.05,.22,26,.006)*.5
@ef
def petir(): d=2.4; t=T(d); x=hp(desis(len(t)),600)*(np.exp(-t/.05)+.6*np.where(t>.09,np.exp(-(t-.09)/.05),0)+.4*np.where(t>.17,np.exp(-(t-.17)/.08),0))*1.5; g=lp(desis(len(t)),150)*np.minimum(1,t/.05)*np.exp(-t/.8)*(1+.6*lp(desis(len(t)),6)*20)*5; return np.tanh(x+g+bp(desis(len(t)),150,700)*np.exp(-t/.45)*1.2)
@ef
def jaring(): x=kan(.6); taruh(x,sapu(.42,900,2800,.8),0,1.1); taruh(x,petik(170,.4,1,.5,.99),.18,.5); return x
@ef
def pancing(): # gulungan pancing lalu tarikan
    d=.75; t=T(d); f=46+60*t; x=bp((np.sin(fase(f))>.86).astype(float),900,6000)*2.2*np.minimum(1,(d-t)/.1); return x+sapu(d,500,2600,.9)*.6
@ef
def tukar(): d=.9; t=T(d); f=np.where(t<d/2,300*(5)**(t/(d/2)),1500*(1/4.)**((t-d/2)/(d/2))); w=fase(f); x=(np.sin(w)+.5*np.sin(1.505*w)+.3*np.sin(2.01*w))*np.sin(PI*t/d)**.6*.4; [taruh(x,lonceng(hz(nada(n)),.4),.1+i*.13,.18) for i,n in enumerate(('d6','g6','d7','g6'))]; return x+sapu(d,800,5000)*.4
@ef
def minyak():
    x=kan(.95)
    for i in range(5): q=.10; t=T(q); f=260+330*t/q+40*i; taruh(x,np.sin(fase(f))*np.sin(PI*t/q)**.7,i*.105,.7)
    taruh(x,lp(desis(int(.3*SR)),1600)*np.exp(-T(.3)/.06),.55,1.3); return x
@ef
def polisi(): x=kan(.75); taruh(x,tom(150,1),0,.8); taruh(x,tom(130,1),.13,.7); taruh(x,ket(),0,1.8); taruh(x,ket(),.13,1.5); taruh(x,tung(1,390),0,.5); taruh(x,tung(1,350),.13,.4); taruh(x,letup(.35,240,120,.5,(1,.5,.3)),.0); taruh(x,_decit(.12,1300)*np.exp(-T(.12)/.05),.1,.4); taruh(x,ket(),.02,.8); return x
@ef
def petasan(): d=.95; t=T(d); return hp(desis(len(t)),2500)*(.5+.5*(R.rand(len(t))>.4))*.55*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.05)+np.sin(fase(1100+1500*t/d))*.18*np.minimum(1,t/.1)
@ef
def ledakan(): d=1.6; t=T(d); x=desis(len(t)); y=lp(x,260)*np.exp(-t/.34)*5+bp(x,260,1800)*np.exp(-t/.14)*1.9+hp(x,1800)*np.exp(-t/.05)*1.4+np.sin(fase(46+90*np.exp(-t/.05)))*np.exp(-t/.28)*1.3; [taruh(y,bp(desis(int(.06*SR)),600,5000)*np.exp(-T(.06)/.012),.25+R.rand()*.8,.35*R.rand()) for _ in range(12)]; return np.tanh(y*1.2)
@ef
def hantu(): d=1.5; g=lambda t:np.interp(t/d,[0,.25,.6,1],[330,520,470,250]); x=tenggorok(d,g,[(lambda t:420+0*t,150,1.),(lambda t:900+0*t,200,.35)],.22,.5,14)*.42; t=T(d); return ruang(x*(1+.3*np.sin(2*PI*6*t))+bp(desis(len(t)),700,2600)*np.sin(PI*t/d)**2*.28,1.1,.12,.5)
@ef
def jamu(): x=kan(1.35); [taruh(x,np.sin(fase(170+140*T(.12)/.12))*np.sin(PI*T(.12)/.12),i*.15,.8) for i in range(3)]; [taruh(x,tiup(hz(nada(n)),.16 if i<4 else .45),.46+i*.085,.5) for i,n in enumerate(('d4','f#4','a4','d5','f#5'))]; taruh(x,letup(.7,70,130,.9,(1,.6,.4)),.46); return x
@ef
def tawon(): d=1.7; t=T(d); return np.minimum(1,t/.15)*np.minimum(1,(d-t)/.4)*sum(tambah(f*(1+0*0),d,lambda k:1/k**.8,lambda t:4200,geser=lambda t,f=f:1+.05*np.sin(2*PI*(2+f/90)*t+f),K=24) for f in(182,205,231,249))*.17
@ef
def layangan(): x=kan(1.2); t=T(1.1); taruh(x,bp(desis(len(t)),400,2400)*np.clip(np.sin(2*PI*11*t),0,1)*np.sin(PI*t/1.1),0,.9); taruh(x,sapu(.8,500,2500),0,.8); [taruh(x,suling(hz(nada(n)),.13),i*.10,.35) for i,n in enumerate(('d5','g5','a5','d6','g6'))]; return x
@ef
def plak(): x=kan(.32); taruh(x,bp(desis(int(.2*SR)),700,6500)*np.exp(-T(.2)/.016),0,1.9); taruh(x,tung(1,420),0,.55); return x
@ef
def pecah(): x=kan(.5); [taruh(x,bp(desis(int(.05*SR)),1000+R.rand()*1500,7000)*np.exp(-T(.05)/.009),R.rand()**2*.28,.9) for _ in range(13)]; taruh(x,tom(130,1),0,.5); return x
@ef
def jatuh(): d=1.35; t=T(d); return np.sin(fase(1500*(.16)**(t/d)*(1+.012*np.sin(2*PI*8*t))))*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.25)*.42+sapu(d,2600,500)*.35
@ef
def lompat(): x=kan(.6); taruh(x,sapu(.5,500,2600,.9,.01),0,1.); taruh(x,letup(.38,210,620,.45,(1,.35,.15)),0); return x
@ef
def semprot(): d=.9; t=T(d); return hp(desis(len(t)),900)*np.minimum(1,t/.01)*np.exp(-t/.28)*1.2+lp(desis(len(t)),300)*np.exp(-t/.1)*2.5
@ef
def trik(): x=kan(.75); [taruh(x,lonceng(hz(nada(n)),.45),i*.06,.36) for i,n in enumerate(('e6','a6','c#7','e7'))]; taruh(x,sapu(.4,900,5000,1.1),0,.8); return x
@ef
def mendarat(): x=kan(.45); taruh(x,bdr(1,62,.3,.2),0,.7); taruh(x,bp(desis(int(.2*SR)),420,3200)*np.exp(-T(.2)/.04),0,1.9); taruh(x,tom(210,1,.2),0,.5); taruh(x,_decit(.09,1500)*np.exp(-T(.09)/.04),.03,.6); taruh(x,ket(),.09,.4); return x
@ef
def senggol(): x=kan(.3); taruh(x,tom(190,1,.25),0,.9); taruh(x,bp(desis(int(.06*SR)),700,4200)*np.exp(-T(.06)/.012),0,1.); return x
@ef
def dinding(): x=kan(.5); taruh(x,tom(85,1),0,1.); t=T(.42); taruh(x,bp(desis(len(t)),500,3800)*np.exp(-t/.11)*(1+.7*np.sin(2*PI*47*t)),0,.95); return x
@ef
def pental(): x=kan(.6); t=T(.5); taruh(x,np.sin(fase(210+260*np.exp(-((t-.08)/.07)**2)+70*np.sin(2*PI*17*t)*np.exp(-t/.2)))*np.exp(-t/.17),0,1.); taruh(x,tung(1,180),0,.6); return x
@ef
def ombak(): d=1.1; t=T(d); return bp(desis(len(t)),250,5200)*np.interp(t/d,[0,.18,.4,1],[0,1,.6,0])*1.4
@ef
def mengecil(): x=kan(.75); t=T(.65); taruh(x,(np.sin(fase(900*(.28)**(t/.65)))+.4*np.sign(np.sin(fase(450*(.28)**(t/.65)))))*np.minimum(1,(.65-t)/.1)*(1+.5*np.sign(np.sin(2*PI*16*t)))*.4,0); return x
@ef
def licin(): d=.8; t=T(d); return _decit(d,1250)*np.sin(PI*t/d)*.7+np.sin(fase(700+500*np.sin(2*PI*2.2*t)))*.22*np.minimum(1,(d-t)/.2)
@ef
def jerat(): x=kan(.6); [taruh(x,petik(f,.4,1,.6,.986),i*.05,.5) for i,f in enumerate((140,187,163,210))]; taruh(x,sapu(.25,2600,700),0,.7); return x
def _tawa(n=5,f=620,d=.13): 
    x=kan(n*d+.35)
    for i in range(n): g=lambda t,i=i:f*(1.12-.075*i)*(1+.10*np.sin(PI*np.clip(t/.1,0,1))); taruh(x,tenggorok(.10+.03*(i==n-1)*3,g,[(lambda t:420+0*t,120,.9),(lambda t:2500+0*t,320,.75),(lambda t:3400+0*t,420,.35)],.012,.03,18),i*d,.5); taruh(x,bp(desis(int(.05*SR)),2000,6000)*np.exp(-T(.05)/.02),i*d,.10)
    return x
@ef
def curi(): x=kan(1.); [taruh(x,petik(hz(nada(n)),.2,1,.4,.98),i*.1,.6) for i,n in enumerate(('c4','eb4','f#4','a4'))]; taruh(x,_tawa(3,700,.11),.42,.7); return x
@ef
def akhir(): x=kan(1.5); [taruh(x,tiup(hz(nada(n)),.11 if i<3 else .6),i*.13,.7) for i,n in enumerate(('e5','e5','e5','a5'))]; [taruh(x,lonceng(hz(nada(n)),.6),i*.13,.35) for i,n in enumerate(('e6','e6','e6','a6'))]; taruh(x,simbal(1,1.),.39,.5); return x
@ef
def putaran(): x=kan(1.1); [taruh(x,marimba(hz(nada(n)),.6)*.5+lonceng(hz(nada(n)+12),.6)*.18,i*.11) for i,n in enumerate(('a4','c#5','e5','a5'))]; return x
@ef
def masuk(): x=kan(.6); [taruh(x,marimba(hz(nada(n)),.5),i*.1,.6) for i,n in enumerate(('e5','a5'))]; return x
@ef
def keluar(): x=kan(.6); [taruh(x,marimba(hz(nada(n)),.5),i*.1,.6) for i,n in enumerate(('a5','d5'))]; return x
def _sorak(d,v=1): # banyak orang bersorak
    x=kan(d+.3)
    for i in range(26): f=130+R.rand()*260; q=.5+R.rand()*(d*.6); g=lambda t,f=f,q=q:f*np.interp(t/q,[0,.3,1],[1,1.35,1.05]); taruh(x,tenggorok(q,g,[(lambda t:750+0*t,140,1.),(lambda t:1250+0*t,180,.6),(lambda t:2700+0*t,300,.3)],.06,.2,22),R.rand()*(d*.35),.09)
    t=T(d+.3)[:len(x)]; return x*v+bp(desis(len(x)),900,5000)*np.sin(PI*np.clip(t/(d+.3),0,1))**.7*.14*v
@ef
def juara():
    x=kan(4.4); M=[('c5',0,.14),('c5',.16,.14),('c5',.32,.14),('f5',.48,.5),('eb5',1.0,.24),('f5',1.26,.24),('g5',1.52,.5),('f5',2.04,.14),('g5',2.2,.14),('a5',2.36,1.5)]
    for n,t0,d in M: [taruh(x,tiup(hz(nada(n)+s),d),t0,.42) for s in((0,-5,-8) if n!='a5' else (0,-4,-9,3))]
    for t0 in(0,.16,.32,.48,1.,1.52,2.04,2.2,2.36): taruh(x,bdr(1),t0,.5); taruh(x,snr(1),t0,.28)
    taruh(x,simbal(1,2.),.48,.35); taruh(x,simbal(1,2.4),2.36,.5); [taruh(x,lonceng(hz(nada(n)),1.),2.4+i*.09,.22) for i,n in enumerate(('f6','a6','c7','f7'))]; taruh(x,_sorak(2.2),1.7,.8); return x
@ef
def finis():
    x=kan(3.); M=[('g4',0,.16),('c5',.18,.16),('e5',.36,.16),('g5',.54,.34),('e5',.90,.16),('g5',1.08,.9)]
    for n,t0,d in M: [taruh(x,tiup(hz(nada(n)+s),d),t0,.45) for s in(0,-5,-8)]
    [taruh(x,bdr(1),t0,.5) for t0 in(0,.36,.54,1.08)]; taruh(x,simbal(1,1.6),1.08,.4); taruh(x,_sorak(1.3),1.1,.6); return x
@ef
def sorak(): return _sorak(2.2,1.3)
@ef
def kereta(): # klakson dua nada lalu deru gerbong
    d=5.; x=kan(d); 
    for f in(311,370,466,554): taruh(x,sum(tambah(f*u,1.5,lambda k:1/k**.7,lambda t:2300,a=.06,r=.25,K=16) for u in(1,1.004))*.15,0); taruh(x,tambah(f,.5,lambda k:1/k**.7,lambda t:2300,a=.04,r=.2,K=16)*.26,1.65)
    t=T(d); e=np.interp(t,[0,.6,1.6,3.4,5],[0,.4,1,.9,0]); x+=(lp(desis(len(t)),240)*3.4+bp(desis(len(t)),400,2400)*.45)*e
    for i in range(18): q=.7+i*.24; [taruh(x,modal(330,.12,[(1,1,.03),(2.7,.6,.02),(5.2,.4,.012)],.6),q+o_,.55*np.interp(q,[.6,1.6,3.4,5],[.3,1,.9,.1])) for o_ in(0,.075)]
    return x
@ef
def moo(): d=1.5; g=lambda t:np.interp(t/d,[0,.12,.6,1],[105,150,142,92]); return tenggorok(d,g,[(lambda t:np.interp(t/d,[0,.25,1],[260,560,420]),110,1.),(lambda t:np.interp(t/d,[0,.25,1],[700,1050,800]),160,.5),(lambda t:2300+0*t,300,.15)],.08,.3,30,.008)*.5
@ef
def ayam(): 
    x=kan(1.1)
    for i,(t0,f,d) in enumerate(((0,620,.09),(.15,660,.09),(.29,640,.08),(.44,900,.32))): g=lambda t,f=f,d=d:f*np.interp(t/d,[0,.4,1],[.85,1.15,.8]); taruh(x,tenggorok(d,g,[(lambda t:1100+0*t,220,1.),(lambda t:2100+0*t,300,.8),(lambda t:3600+0*t,500,.4)],.008,.04,14,.02),t0,.55)
    return x
@ef
def kikik(): return ruang(_tawa(8,760,.135),1.6,.16,.9)
# ------------------------------------------------ putaran (disimpan sedikit lebih panjang supaya bisa disambung di mana saja)
LP={}; lup=lambda d:(lambda f:(LP.__setitem__(f.__name__,(f,d)),f)[1])
def bulat(x,n): # jadikan berkala sepanjang n: ujungnya dilebur ke awal
    m=len(x)-n; w=np.linspace(0,1,m); y=x[:n].copy(); y[:m]=x[:m]*np.sqrt(w)+x[n:]*np.sqrt(1-w); return y
@lup(1.2)
def decit(d): return bulat(_decit(d+.25,980)*.8,int(d*SR))
@lup(1.)
def kerikil(d): n=int((d+.25)*SR); x=bp(desis(n),350,3200)*(1+.5*lp(desis(n),30)*12)+.9*lfilter([1],[1,-.97],(R.rand(n)>.996)*bp(desis(n),800,6000)*2.4); return bulat(x,int(d*SR))
@lup(1.)
def lumpur(d): n=int((d+.25)*SR); x=lp(desis(n),700)*(1+.8*np.sin(2*PI*7*np.arange(n)/SR))*1.6; [taruh(x,np.sin(fase(150+300*T(.07)/.07))*np.sin(PI*T(.07)/.07),R.rand()*d,.6) for _ in range(9)]; return bulat(x,int(d*SR))
@lup(1.6)
def deru(d): n=int((d+.4)*SR); x=bp(desis(n),260,1700)*(1+.25*lp(desis(n),5)*22); return bulat(x,int(d*SR))
@lup(1.)
def palang(d): x=np.zeros((2,int(d*SR))); p=Pita(d); [p.t('a',modal(f,.6,[(1,1,.16),(2.76,.6,.09),(5.4,.35,.05)],.3),t0,.6) for t0,f in((0,880),(.5,740))]; return p.B['a'].mean(0)
@lup(1.4)
def api(d): n=int((d+.3)*SR); t=np.arange(n)/SR; return bulat(lp(desis(n),380)*(1+.5*np.sin(2*PI*11*t+2*np.sin(2*PI*2.4*t)))*2.4+bp(desis(n),500,3000)*.5,int(d*SR))
def mesin(f,n,L,noi=.35,ragam=(1,.84,.95,.78),geser=0.,keras=2.2,lpf=5200,gosok=.05,w=.0): # n letupan per putaran; L: [(frekuensi, kuat, luruh)]
    d=n/f; p=Pita(d); 
    for i in range(n):
        v=ragam[i%len(ragam)]; t=T(min(.10,4/f+.03)); x=sum(a*np.sin(2*PI*q*t+i)*np.exp(-t/z) for q,a,z in L)+noi*bp(desis(len(t)),400,4500)*np.exp(-t/.010); p.t('a',x*np.minimum(1,t/.0006),(i+geser*(i%2))*d/n,v)
    x=p.B['a'].mean(0); x=np.tanh(x/np.abs(x).max()*keras); m=len(x); x=np.tile(x,3); x=lp(hp(x,45),lpf)[m:2*m]; g=bulat(bp(desis(m+int(.12*SR)),700,3800),m)*gosok if m>int(.13*SR) else 0; return x+g
MS={ # (putaran rendah, putaran tinggi)
 'bensin':(lambda:mesin(52,32,[(148,1,.016),(330,.7,.010),(820,.36,.006),(1750,.18,.003)],.35),lambda:mesin(148,96,[(190,1,.010),(450,.8,.007),(1050,.5,.004),(2300,.28,.002)],.30,(1,.9,.97,.86),keras=2.6,lpf=6500)),
 'v8':(lambda:mesin(38,24,[(88,1,.028),(205,.9,.016),(470,.45,.009),(1100,.2,.005)],.30,(1,.7,.92,.6,.98,.8,.66,.88),.16,3.),lambda:mesin(112,72,[(120,1,.016),(280,.9,.010),(640,.55,.006),(1500,.28,.003)],.28,(1,.8,.95,.72,.98,.86,.76,.9),.10,3.2,5600)),
 'motor':(lambda:mesin(23,16,[(118,1,.030),(262,.8,.016),(640,.5,.008),(1450,.3,.005)],.5,(1,.62,.94,.70),.0,2.4),lambda:mesin(74,48,[(150,1,.018),(330,.8,.011),(760,.55,.006),(1800,.32,.003)],.42,(1,.78,.95,.82),.05,2.6,6000)),
 'diesel':(lambda:mesin(13,10,[(82,1,.045),(410,.55,.018),(980,.55,.010),(2150,.35,.006)],.55,(1,.8,.93,.76),.0,2.4),lambda:mesin(34,24,[(96,1,.030),(430,.6,.014),(1020,.55,.008),(2300,.36,.004)],.5,(1,.84,.95,.8),.04,2.6)),
}
def dengkur(f,n,naik=1.): # dengkuran kucing: getaran rendah yang tiap denyutnya berdesis, tarik napas lalu buang
    d=n/f; p=Pita(d)
    for i in range(n):
        u=i/n; k=.72+.28*np.sin(2*PI*u); t=T(min(.9/f,.05)); q=np.sin(PI*np.clip(t/t[-1],0,1))**.8; x=(bp(desis(len(t)),130,620)*1.1+bp(desis(len(t)),500,1900)*.55*(1+.5*np.sin(2*PI*u+1))+.7*np.sin(2*PI*(92+18*np.sin(2*PI*u))*naik*t+i))*q; p.t('a',x,i*d/n,k)
    return np.tanh(p.B['a'].mean(0)*1.4)
def _nada_lup(d,F): p=Pita(d); t=np.arange(p.n)/SR; return sum(a*np.sin(2*PI*round(f*d)/d*t+f) for f,a in F)
MS['listrik']=(lambda:_nada_lup(.8,[(110,.8),(220,.7),(440,.35),(880,.22),(1320,.10),(1765,.12)])*.5+bulat(bp(desis(int(1.0*SR)),900,3000),int(.8*SR))*.08,lambda:_nada_lup(.8,[(220,.6),(440,.8),(660,.2),(880,.5),(1760,.35),(2640,.18),(3520,.10)])*.42+bulat(bp(desis(int(1.0*SR)),1500,5000),int(.8*SR))*.10)
MS['jet']=(lambda:_nada_lup(1.2,[(520,.20),(783,.10),(1040,.07)])+bulat(lp(desis(int(1.5*SR)),420),int(1.2*SR))*2.2+bulat(bp(desis(int(1.5*SR)),500,2500),int(1.2*SR))*.45,lambda:_nada_lup(1.2,[(1180,.22),(1770,.14),(2360,.10),(3540,.05)])+bulat(lp(desis(int(1.5*SR)),620),int(1.2*SR))*1.7+bulat(bp(desis(int(1.5*SR)),700,4800),int(1.2*SR))*.8)
MS['angin']=(lambda:_nada_lup(1.6,[(147,.35),(220,.30),(294,.22),(440,.16),(587,.08)])*(1+.2*np.sin(2*PI*2.5*np.arange(int(1.6*SR))/SR))+bulat(bp(desis(int(2.*SR)),300,1100),int(1.6*SR))*.5,lambda:_nada_lup(1.6,[(220,.28),(330,.25),(440,.25),(660,.18),(880,.12),(1320,.06)])*(1+.2*np.sin(2*PI*5*np.arange(int(1.6*SR))/SR))+bulat(bp(desis(int(2.*SR)),500,2600),int(1.6*SR))*.6)
def _dokar(c):
    d=c*4; p=Pita(d)
    for i in range(4): f=(620,520,680,480)[i]; p.t('a',modal(f,.14,[(1,1,.022),(1.9,.6,.014),(3.3,.35,.008)],.8,(500,2600)),i*c+(.018 if i%2 else 0),1.); p.t('a',modal(f*.86,.1,[(1,1,.018),(2.1,.5,.01)],.5,(400,2000)),i*c+.045,.5)
    for i in range(8): p.t('a',modal(3100+R.rand()*900,.3,[(1,1,.07),(1.5,.6,.05),(2.3,.4,.03)],0),i*c/2+R.rand()*.02,.13)
    x=p.B['a'].mean(0); return x+bulat(bp(desis(len(x)+int(.2*SR)),150,900),len(x))*.10
MS['dengkur']=(lambda:dengkur(24,24),lambda:dengkur(48,48,1.5)*.75+.45*np.resize(mesin(96,48,[(210,1,.014),(480,.7,.008),(1150,.4,.005)],.25,lpf=4200),int(SR)))
MS['dokar']=(lambda:_dokar(.21),lambda:_dokar(.125))
# ------------------------------------------------ suasana 12 detik, stereo, berkala
def suasana(nm):
    d=12.; p=Pita(d); n=p.n; N=int((d+1)*SR); st=lambda f:np.stack([bulat(f(),n),bulat(f(),n)]); o=np.zeros((2,n))
    def orang(k,v,lo=110,hi=260):
        for _ in range(k): f=lo+R.rand()*(hi-lo); q=.12+R.rand()*.22; c1=350+R.rand()*500; c2=900+R.rand()*1200; g=lambda t,f=f,q=q:f*np.interp(t/q,[0,.5,1],[1,1.1,.92]); p.t('o',tenggorok(q,g,[(lambda t:c1+0*t,110,1.),(lambda t:c2+0*t,160,.6)],.02,.05,16),R.rand()*d,v*(.5+.5*R.rand()),R.rand()*1.8-.9)
    def acak(k,f,v,lb=.9): [p.t('o',f(),R.rand()*d,v*(.5+.5*R.rand()),R.rand()*2*lb-lb) for _ in range(k)]
    burung=lambda:sum((lambda f,t0:taruh(kan(.5),np.sin(fase(f*(1+.22*np.sin(PI*T(.07)/.07))))*np.sin(PI*T(.07)/.07),t0))(2600+R.rand()*1800,i*.1) for i in range(3))
    if nm=='pasar': orang(170,.05); acak(5,lambda:_tawa(3,300,.13),.03); acak(7,lambda:modal(1900,.4,[(1,1,.12),(2.7,.5,.07)],.2),.05); o+=st(lambda:bp(desis(N),200,1500))*.035; acak(3,lambda:lp(E['klakson']()[:int(.4*SR)],1200),.03)
    if nm=='pantai':
        for i in range(3): e=np.interp((np.arange(n)/SR-i*4)%d,[0,1.6,2.6,5,12],[0,1,.7,.08,0]); q=st(lambda:bp(desis(N),220,4200)); o+=q*e*np.array([[1.],[.75]] if i%2 else [[.75],[1.]])*.30
        def camar(): q=.32; g=lambda t:np.interp(t/q,[0,.3,1],[1500,2100,1300]); return tenggorok(q,g,[(lambda t:2000+0*t,500,1.),(lambda t:3600+0*t,700,.5)],.02,.08,6)
        acak(9,camar,.07)
    if nm=='malam': o+=st(lambda:lp(desis(N),260))*.35+st(lambda:bp(desis(N),300,1400))*.05; acak(7,lambda:sapu(2.2,300,800,.7,1.)*np.sin(PI*T(2.2)/2.2),.16); acak(3,lambda:lp(tiup(330,.35)+tiup(415,.35),1500),.03); o+=np.tile(_nada_lup(d,[(100,.02),(200,.012),(400,.006)]),(2,1))
    if nm=='sawah': acak(22,burung,.06); o+=st(lambda:bp(desis(N),1500,5200)*(1+.4*np.sin(2*PI*.5*np.arange(N)/SR)))*.03; acak(20,lambda:tenggorok(.16,lambda t:260+0*t,[(lambda t:600+0*t,120,1.),(lambda t:1500+0*t,200,.6)],.01,.05,16,.02)*np.clip(np.sin(2*PI*38*T(.16)),0,1),.09); acak(3,E['ayam'],.05); acak(8,lambda:gambang(hz(nada(['c5','g5','e5'][R.randint(3)])),.5),.03)
    if nm=='geni': o+=st(lambda:lp(desis(N),120)*(1+.5*lp(desis(N),2)*26))*1.6; o+=st(lambda:bp(desis(N),180,700))*.12; acak(26,lambda:np.sin(fase(90+130*T(.13)/.13))*np.sin(PI*T(.13)/.13),.30); acak(90,lambda:bp(desis(int(.04*SR)),900,6000)*np.exp(-T(.04)/.007),.12); acak(3,lambda:lp(E['ledakan'](),500),.35)
    if nm=='hutan':
        for f in(4100,4550,5050): e=np.clip(np.sin(2*PI*(12+f/1000)*np.arange(n)/SR),0,1)*np.clip(np.sin(2*PI*round(d*.42)/d*np.arange(n)/SR+f),0,1); x=np.sin(2*PI*round(f*d)/d*np.arange(n)/SR)*e*.035; o+=np.stack([x*(f!=4100),x*(f!=5050)])
        hu=lambda:np.concatenate([tenggorok(.28,lambda t:340+0*t,[(lambda t:360+0*t,90,1.)],.05,.12,5),kan(.14),tenggorok(.6,lambda t:330-20*t,[(lambda t:360+0*t,90,1.)],.06,.3,5)]); acak(4,hu,.10); o+=st(lambda:bp(desis(N),200,800)*(1+.6*lp(desis(N),.8)*50))*.10; acak(2,E['hantu'],.07); acak(6,lambda:_decit(.4,420)*np.sin(PI*T(.4)/.4),.02)
    if nm=='meja': [p.t('o',modal(2400 if i%2 else 1900,.09,[(1,1,.012),(2.3,.6,.008)],.8),i*.5,.13,.5) for i in range(24)]; o+=st(lambda:lp(desis(N),300))*.10; acak(50,lambda:modal(1400+R.rand()*500,.06,[(1,1,.007)],1.),.05); acak(2,lambda:sapu(1.8,500,1100,.7,.7)*np.sin(PI*T(1.8)/1.8),.08)
    if nm=='awan': o+=st(lambda:bp(desis(N),260,1500)*(1+.6*lp(desis(N),.7)*52))*.16; acak(20,lambda:lonceng(hz(nada(['d6','e6','f#6','a6','b6'][R.randint(5)])),1.6),.035); g=lambda t:np.interp(t/2.4,[0,.3,.7,1],[180,260,330,210]); acak(3,lambda:tenggorok(2.4,g,[(lambda t:400+0*t,200,1.)],.5,.8,5),.06)
    if 'o' in p.B: o=o+p.B['o']+gema(p.B['o'],{'hutan':2.8,'geni':2.,'malam':2.}.get(nm,1.2))*.5
    return beres(o,-25,.6)
def rapi(x,puncak=.9): x=np.nan_to_num(np.asarray(x,float)); x=hp(np.concatenate([np.zeros(200),x]),45)[200:]; x=x/(np.abs(x).max()+1e-9); return np.tanh(x*1.25)/np.tanh(1.25)*puncak
if __name__=='__main__':
    J=json.load(open(O+'suara.json')) if os.path.exists(O+'suara.json') else {}
    if 'efek' in sys.argv:
        R.seed(3); pt=[np.zeros(int(.05*SR)),np.ones(8)*.95,np.zeros(int(.10*SR))]; pos=sum(map(len,pt)); I={}; K={}
        for n,f in E.items(): x=rapi(f()); x[-int(.012*SR):]*=np.linspace(1,0,int(.012*SR)); r=np.sqrt((x**2).mean()); I[n]=[round(pos/SR,4),round(len(x)/SR,3),round(float(np.clip(.17/r,.45,1.6)),2)]; pt+=[x,np.zeros(int(.09*SR))]; pos+=len(x)+int(.09*SR)
        for n,(f,d) in LP.items(): x=rapi(f(d)); g=int(.12*SR); y=np.concatenate([x[-g:],x,x[:g]]); K[n]=[round((pos+g)/SR,5),round(len(x)/SR,5),round(float(np.clip(.17/np.sqrt((x**2).mean()),.4,1.5)),2)]; pt+=[y,np.zeros(int(.09*SR))]; pos+=len(y)+int(.09*SR)
        z=simpan(O+'fx.mp3',np.concatenate(pt),88); J['fx']=I; J['lup']=K; print('efek',len(I),'putaran',len(K),round(pos/SR,1),'dtk',round(z/1e3),'KB')
    if 'mesin' in sys.argv:
        R.seed(5); pt=[np.zeros(int(.05*SR)),np.ones(8)*.95,np.zeros(int(.10*SR))]; pos=sum(map(len,pt)); I={}
        for n,(a,b) in MS.items():
            q=[]
            for f in(a,b): x=rapi(f(),.85); g=int(.12*SR); y=np.take(x,np.arange(-g,len(x)+g),mode='wrap'); q.append([round((pos+g)/SR,5),round(len(x)/SR,6),round(float(np.clip(.2/np.sqrt((x**2).mean()),.4,1.6)),2)]); pt+=[y,np.zeros(int(.09*SR))]; pos+=len(y)+int(.09*SR)
            I[n]=q
        z=simpan(O+'mesin.mp3',np.concatenate(pt),96); J['mesin']=I; print('mesin',len(I),round(pos/SR,1),'dtk',round(z/1e3),'KB')
    for n in [a for a in sys.argv[1:] if a.startswith('s-')]: R.seed(len(n)); x=suasana(n[2:]); g=int(.16*SR); z=simpan(O+n+'.mp3',np.concatenate([x[:,-g:],x,x[:,:g]],1),72); print(n,round(z/1e3),'KB')
    if len({'efek','mesin'}&set(sys.argv)): 
        import fcntl; f=open(O+'suara.json','a+'); fcntl.flock(f,2); f.seek(0); t=f.read(); L=json.loads(t) if t.strip() else {}; L.update({k:v for k,v in J.items() if k in(('fx','lup') if 'efek' in sys.argv else ())+(('mesin',) if 'mesin' in sys.argv else ())}); f.seek(0); f.truncate(); f.write(json.dumps(L,separators=(',',':')))
