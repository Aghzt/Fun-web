# alat.py : alat musik dan alat olah suara, semuanya dari rumus. 44,1 kHz.
import numpy as np, os, subprocess, tempfile, wave
from scipy.signal import butter, sosfilt, lfilter, fftconvolve
SR=44100; PI=np.pi; R=np.random.RandomState(7)
def T(d): return np.arange(int(d*SR))/SR
def _f(j,f,o=2): return butter(o,np.clip(np.array(f)/(SR/2),1e-4,.99),j,output='sos')
lp=lambda x,f,o=2:sosfilt(_f('low',f,o),x); hp=lambda x,f,o=2:sosfilt(_f('high',f,o),x); bp=lambda x,a,b,o=2:sosfilt(_f('band',[a,b],o),x)
def res(x,f,q): w=2*PI*f/SR; r=np.exp(-w/(2*q)); return lfilter([(1-r)*1.2],[1,-2*r*np.cos(w),r*r],x)
def amplop(n,a=.004,d=.0,s=1.,r=.03): # serang, luruh ke s, lepas; dalam detik
    e=np.ones(n)*s; na=max(1,int(a*SR)); nd=int(d*SR); nr=max(1,int(r*SR)); na=min(na,n); e[:na]=np.linspace(0,1,na)
    if nd: m=min(nd,n-na); e[na:na+m]=np.linspace(1,1+(s-1)*m/nd,m)
    elif na<n: e[na:]=1.
    nr=min(nr,n); e[-nr:]*=np.linspace(1,0,nr)**1.3; return e
def dB(x): return 10**(x/20)
NADA={'c':0,'d':2,'e':4,'f':5,'g':7,'a':9,'b':11}
def nada(s):
    n=NADA[s[0]]; i=1
    while s[i] in '#b': n+=1 if s[i]=='#' else -1; i+=1
    return n+12*(int(s[i:])+1)
hz=lambda m:440*2**((m-69)/12)
desis=lambda n:R.randn(n)
def fase(f): return 2*PI*np.cumsum(f)/SR
# ---------------------------------------------------------------- alat musik
def modal(f,d,L,ketuk=.0,bw=(800,6000)): # L: [(nisbah, kuat, luruh)]
    t=T(d); x=sum(a*np.sin(2*PI*f*r*t)*np.exp(-t/q) for r,a,q in L if f*r<18000)
    if ketuk: n=min(len(t),int(.03*SR)); k=bp(desis(n),*bw)*np.exp(-T(.03)[:n]/.006); x[:n]+=k*ketuk
    x*=np.minimum(1,t/.0012); x[-200:]*=np.linspace(1,0,200); return x
marimba=lambda f,d=.7,v=1:modal(f,d,[(1,1,.26),(3.93,.30,.07),(9.2,.12,.03)],.25)*v
gambang=lambda f,d=.5,v=1:modal(f,d,[(1,1,.16),(2.76,.34,.06),(5.4,.20,.03),(8.9,.1,.02)],.5,(1500,8000))*v
tulang=lambda f,d=.4,v=1:modal(f,d,[(1,1,.10),(2.9,.5,.045),(6.3,.3,.022),(10.2,.18,.014)],.7,(2500,9000))*v
bonang=lambda f,d=1.4,v=1:modal(f,d,[(1,1,.55),(1.505,.40,.40),(2.02,.45,.32),(2.74,.26,.20),(3.9,.18,.12),(5.3,.10,.07)],.35)*v
lonceng=lambda f,d=2.,v=1:modal(f,d,[(1,1,.9),(2.0,.5,.7),(3.01,.36,.45),(4.18,.26,.30),(5.43,.18,.2),(6.8,.1,.13)],.15,(3000,9000))*v
kotakm=lambda f,d=1.1,v=1:modal(f,d,[(1,1,.40),(5.9,.22,.10),(12.1,.08,.04)],.12,(3000,9000))*v
def panci(f,d=.8,v=1): t=T(d); x=sum(a*np.sin(2*PI*f*r*t+b*np.exp(-t/.03))*np.exp(-t/q) for r,a,q,b in((1,1,.30,.7),(2.003,.62,.24,.5),(3.01,.30,.14,.3),(4.02,.22,.10,0),(6.03,.08,.05,0))); x*=np.minimum(1,t/.002)*(1+.10*np.sin(2*PI*5.5*t)); x[-200:]*=np.linspace(1,0,200); return x*v
def angklung(f,d=.4,v=1): # bambu digoyang: ketukan rapat dua tabung
    n=int(d*SR); x=np.zeros(n+int(.3*SR)); t0=0.; i=0
    while t0<d: b=modal(f*(1 if i%2 else 2),.22,[(1,1,.045),(2.0,.42,.03),(3.02,.2,.02)],.35,(1200,5000)); j=int(t0*SR); m=min(len(b),len(x)-j); x[j:j+m]+=b[:m]*(.55 if i%2 else .42)*(.8+.4*R.rand()); t0+=.036+.006*R.rand(); i+=1
    e=np.ones(len(x)); e[:int(.02*SR)]=np.linspace(.3,1,int(.02*SR)); e[n:]=np.linspace(1,0,len(x)-n); return x*e*v
def petik(f,d=.6,v=1,cerah=.5,redam=.996,pos=.2): # senar Karplus-Strong
    N=max(2,int(SR/f-.5)); n=int(d*SR); x=np.zeros(n); b=desis(N); b=lfilter([cerah],[1,-(1-cerah)],b); m=int(N*pos)+1; b=b-np.concatenate([np.zeros(m),b])[:N]*.8; x[:N]=b[:n] if n<N else b; a=np.zeros(N+2); a[0]=1; a[N]=-redam*.5; a[N+1]=-redam*.5; y=lfilter([1],a,x); y/=np.abs(y).max()+1e-9; y[-300:]*=np.linspace(1,0,300); return y*v
def tambah(f,d,A,potong,bz=None,a=.005,r=.04,s=1.,dl=0.,getar=0,lg=5.5,geser=None,K=36): # gelombang tambah: A(k) kuat harmonik, potong(t) batas terang
    t=T(d); n=len(t); ff=np.full(n,float(f)) if geser is None else f*geser(t); 
    if getar: ff=ff*(1+getar*np.sin(2*PI*lg*t)*np.clip((t-.12)/.15,0,1))
    p=fase(ff); fc=potong(t); x=np.zeros(n)
    for k in range(1,K+1):
        if k*f>17000: break
        x+=A(k)*np.sin(k*p+(0 if bz is None else bz*k))/(1+(k*f/fc)**4)
    return x*amplop(n,a,dl,s,r)
saw=lambda k:1/k; ktk=lambda k:(1/k if k%2 else 0)
def bas(f,d,v=1,jenis='bulat'):
    if jenis=='petik': return lp(petik(f,d,1,.28,.997,.13)+.5*np.sin(2*PI*f*T(d))*np.exp(-T(d)/.35),1500)*v
    if jenis=='synth': return tambah(f,d,saw,lambda t:180+1500*np.exp(-t/.10),K=30,r=.02)*.9*v
    return tambah(f,d,lambda k:(1,.42,.16,.07,.03)[k-1] if k<6 else 0,lambda t:900+600*np.exp(-t/.08),dl=.25,s=.7,r=.03,K=5)*v
def suling(f,d,v=1,dari=None): # suling bambu: embusan, getar, dan geseran nada
    t=T(d+.05); g=(lambda t:1+(dari/f-1)*np.exp(-t/.022)) if dari else (lambda t:1-.045*np.exp(-t/.025)); x=tambah(f,d+.05,lambda k:(1,.30,.16,.06,.03)[k-1] if k<6 else 0,lambda t:f*4+2000,a=.035,r=.05,getar=.0085,lg=5.8,geser=g,K=5); n=len(x); e=amplop(n,.02,0,1,.05); b=bp(desis(n),f*.9,min(f*2.3,15000))*.10+hp(desis(n),4000)*.018; return (x+b*e*(1+1.6*np.exp(-t[:n]/.03)))*v
def siul(f,d,v=1,dari=None): t=T(d); g=(lambda t:1+(dari/f-1)*np.exp(-t/.03)) if dari else None; return (tambah(f,d,lambda k:(1,.04)[k-1] if k<3 else 0,lambda t:9000,a=.03,r=.05,getar=.010,lg=6,geser=g,K=2)+bp(desis(len(t)),f*.8,min(16000,f*1.5))*.035*amplop(len(t),.03,0,1,.05))*v
def teremin(f,d,v=1,dari=None): g=(lambda t:1+(dari/f-1)*np.exp(-t/.055)) if dari else None; return tambah(f,d+.04,lambda k:(1,.34,.18,.09,.05,.02)[k-1] if k<7 else 0,lambda t:2600,a=.05,r=.07,getar=.017,lg=5.6,geser=g,K=6)*v
def tiup(f,d,v=1): return sum(tambah(f*u,d,lambda k:1/k**.75,lambda t:500+f*1.1+(2900)*np.minimum(1,t/.045)*np.exp(-t/.9),a=.018,r=.05,dl=.12,s=.8,getar=.003,K=24) for u in(1,1.004))*.32*v
def orgen(f,d,v=1): t=T(d); w=1+.006*np.sin(2*PI*6.4*t); p=fase(f*w); x=sum(a*np.sin(p*k) for k,a in((.5,.5),(1,1),(1.5,.35),(2,.65),(3,.42),(4,.3),(6,.12),(8,.12)) if f*k<16000); return x*.3*amplop(len(t),.004,0,1,.025)*(1+.12*np.sin(2*PI*6.4*t))*v
def rhodes(f,d,v=1): t=T(d+.4); x=np.sin(2*PI*f*t+1.6*np.exp(-t/.25)*np.sin(2*PI*f*t))+.22*np.sin(2*PI*f*14*t)*np.exp(-t/.05)+.35*np.sin(2*PI*f*2*t)*np.exp(-t/.4); return x*np.exp(-t/.9)*amplop(len(t),.003,0,1,.35)*(1+.16*np.sin(2*PI*4.6*t))*.6*v
def supersaw(f,d,v=1,fc=3200,a=.01): return sum(tambah(f*u,d,saw,lambda t:fc*(.55+.45*np.exp(-t/.35)),bz=R.rand()*6,a=a,r=.06,K=30) for u in(.992,.997,1.,1.0035,1.0085))*.24*v
def gesek(f,d,v=1,a=.09): return sum(tambah(f*u,d+.12,lambda k:1/k**1.1,lambda t:2600,bz=R.rand()*6,a=a,r=.14,getar=.004,lg=5+R.rand(),K=24) for u in(.996,1.,1.0045))*.36*v
def paduan(f,d,v=1,F=((700,130,1),(1150,170,.6),(2700,260,.25)),a=.12): # paduan suara 'aa'
    o=0
    for u in(.994,1.,1.006): A=lambda k,u=u:sum(g/(1+((k*f-c)/b)**2) for c,b,g in F)+.05/k; o=o+tambah(f*u,d+.2,A,lambda t:5200,bz=R.rand()*6,a=a,r=.2,getar=.007,lg=5+R.rand()*1.2,K=30)
    return o*.42*v
def gitar(L,d,v=1,bisu=0): # akor gitar berdistorsi; bisu = telapak menutup senar
    x=sum(petik(f*u,d,1,.75,.90 if bisu else .9985,.12) for f in L for u in(1,1.003)); x=np.tanh(x*(5 if bisu else 7)); x=lp(hp(x,85),4300,3)+.4*bp(x,1700,3200); return x*amplop(len(x),.002,0,1,.03)*.42*v
def nadi(f,d,v=1,g=.25): t=T(d); p=(fase(np.full(len(t),f))/(2*PI))%1; x=np.where(p<g,1.,-1.); return lp(x,7000)*.3*amplop(len(t),.002,d*.6,.35,.02)*v
# ---------------------------------------------------------------- perkusi
def bdr(v=1,f=48,d=.32,klik=.35): t=T(d); return (np.sin(fase(f+105*np.exp(-t/.022)+60*np.exp(-t/.006)))*np.exp(-t/.13)+klik*hp(desis(len(t)),2000)*np.exp(-t/.004))*np.minimum(1,(d-t)/.02)*v
def snr(v=1,f=190,d=.22,w=.09): t=T(d); return (.55*np.sin(fase(f+70*np.exp(-t/.012)))*np.exp(-t/.05)+.35*np.sin(2*PI*f*1.7*t)*np.exp(-t/.03)+.62*bp(desis(len(t)),900,9000)*np.exp(-t/w))*np.minimum(1,(d-t)/.02)*v
def tepuk(v=1): t=T(.22); e=sum(np.where(t>=q,np.exp(-(t-q)/.006),0) for q in(0,.011,.021))+np.where(t>.03,np.exp(-(t-.03)/.07),0)*.8; return bp(desis(len(t)),900,3800)*e*1.1*v
def topi(v=1,d=.045): t=T(d+.05); m=sum(np.sign(np.sin(2*PI*q*t)) for q in(3120,4570,5210,6890,8130))*.10; return hp(desis(len(t))*.7+m,7200,3)*np.exp(-t/d)*v
def simbal(v=1,d=1.5): t=T(d); m=sum(np.sin(2*PI*q*t+R.rand()*6) for q in(3111,4203,5407,6121,7919,9203,10567))*.12; return hp(desis(len(t))+m,3800)*np.exp(-t/(d*.28))*np.minimum(1,t/.002)*.55*v
def tom(f=110,v=1,d=.35): t=T(d); return (np.sin(fase(f+f*.7*np.exp(-t/.03)))*np.exp(-t/.13)+.12*bp(desis(len(t)),300,3000)*np.exp(-t/.02))*v
def kocok(v=1,d=.06): t=T(d); return bp(desis(len(t)),4500,12000)*np.sin(PI*np.minimum(1,t/d))**1.6*.6*v
# kendang: dut (berat, nadanya melengkung naik), tung, tak, ket, ting
def dut(v=1,naik=1.): t=T(.42); f=62+46*naik*(1-np.exp(-t/.10)); return (np.sin(fase(f))*np.exp(-t/.17)+.34*np.sin(fase(f*1.62))*np.exp(-t/.07)+.10*bp(desis(len(t)),200,1500)*np.exp(-t/.01))*np.minimum(1,(.42-t)/.03)*1.15*v
def tung(v=1,f=236): t=T(.30); return (np.sin(fase(f*(1+.06*np.exp(-t/.02))))*np.exp(-t/.085)+.5*np.sin(2*PI*f*1.59*t)*np.exp(-t/.05)+.24*np.sin(2*PI*f*2.14*t)*np.exp(-t/.035))*.8*v
def tak(v=1): t=T(.13); return (bp(desis(len(t)),1100,6500)*np.exp(-t/.013)*1.1+.6*np.sin(2*PI*610*t)*np.exp(-t/.016)+.3*np.sin(2*PI*1130*t)*np.exp(-t/.011))*v
def ket(v=1): t=T(.07); return (bp(desis(len(t)),500,2400)*np.exp(-t/.009)+.5*np.sin(2*PI*340*t)*np.exp(-t/.012))*.8*v
def gong(f=58,v=1,d=4.): t=T(d); return sum(a*np.sin(2*PI*f*r*t+.8*np.sin(2*PI*2.1*t)*.2)*np.exp(-t/q) for r,a,q in((1,1,1.9),(1.48,.5,1.1),(2.03,.42,1.),(2.7,.25,.6),(3.4,.18,.4),(4.9,.1,.22)))*np.minimum(1,t/.012)*np.minimum(1,(d-t)/.4)*.8*v
# ---------------------------------------------------------------- suara bertenggorokan: kucing, kerbau, tawa
def tenggorok(d,f0,F,a=.02,r=.06,K=40,serak=0.,luruh=.0): # f0(t) nada, F: [(pusat(t), lebar, kuat)]
    t=T(d); n=len(t); f=f0(t); 
    if serak: f=f*(1+serak*lp(desis(n),40)*6)
    p=fase(f); x=np.zeros(n)
    for k in range(1,K+1):
        q=k*f; 
        if q.min()>12000: break
        A=sum(g/(1+((q-c(t))/b)**2) for c,b,g in F); x+=np.sin(k*p)*A/k**.35*(q<15000)
    return x*amplop(n,a,0,1,r)*np.exp(-t*luruh)
# ---------------------------------------------------------------- campuran
class Pita:
    def __init__(s,dtk,putar=True): s.n=int(round(dtk*SR)); s.L=np.zeros((2,s.n)); s.B={}; s.putar=putar
    def bus(s,nm): 
        if nm not in s.B: s.B[nm]=np.zeros((2,s.n))
        return s.B[nm]
    def t(s,nm,x,dtk,v=1.,p=0.): # taruh di bus; ekornya berputar ke awal supaya sambungannya mulus
        b=s.bus(nm); i=int(round(dtk*SR)); x=np.asarray(x); l,r=np.cos((p+1)*PI/4)*1.41*v,np.sin((p+1)*PI/4)*1.41*v
        if s.putar:
            i%=s.n; k=0
            while k<len(x): m=min(len(x)-k,s.n-i); b[0,i:i+m]+=x[k:k+m]*l; b[1,i:i+m]+=x[k:k+m]*r; k+=m; i=0
        else: m=min(len(x),s.n-i); b[0,i:i+m]+=x[:m]*l; b[1,i:i+m]+=x[:m]*r
def gema(x,d=1.6,cerah=5200,tunda=.018,putar=True,lebar=1.):
    n=int(d*SR*1.2); q=R.randn(2,n)*np.exp(-np.arange(n)/SR/(d/4.6)); q=np.stack([hp(lp(c,cerah),220) for c in q]); k=int(tunda*SR); q=np.concatenate([np.zeros((2,k)),q],1); q/=np.sqrt((q**2).sum(1,keepdims=True)); N=x.shape[1]
    if not putar: return np.stack([fftconvolve(x[c],q[c])[:N] for c in(0,1)])
    if q.shape[1]>N: z=np.zeros((2,N)); [z.__setitem__((slice(None),slice(0,q[:,i:i+N].shape[1])),z[:,:q[:,i:i+N].shape[1]]+q[:,i:i+N]) for i in range(0,q.shape[1],N)]; q=z
    return np.fft.irfft(np.fft.rfft(x,axis=1)*np.fft.rfft(q,N,axis=1),N,axis=1)
def pantulan(x,dtk,v=.35,ub=.45,n=4,fc=3200):
    o=np.zeros_like(x); k=int(round(dtk*SR)); g=v
    for i in range(1,n+1): z=np.roll(x,k*i,axis=1)[::-1 if i%2 else 1]; o+=np.stack([lp(c,fc) for c in z])*g; g*=ub
    return o
def tekan(x,batas=-14,nisbah=3.,lepas=.12,naik=0): # kompresor sederhana
    e=np.abs(x).max(0); a=np.exp(-1/(lepas*SR)); e=np.maximum(lfilter([1-a],[1,-a],np.concatenate([e,e]))[len(e):],lfilter([.02],[1,-.98],e)); d=20*np.log10(e+1e-6); g=np.minimum(0,(batas-d)*(1-1/nisbah)); return x*dB(g+naik)
def beres(x,rms=-15.5,puncak=.89): # keraskan ke tingkat yang sama lalu batasi puncaknya
    x=x-x.mean(-1,keepdims=True); k=dB(rms)/(np.sqrt((x**2).mean())+1e-9); x=x*k; return np.tanh(x*1.05/puncak)*puncak
def simpan(nm,x,kbps=112,mono=False):
    x=np.atleast_2d(x); 
    if mono and x.shape[0]==2: x=x.mean(0,keepdims=True)
    y=(np.clip(x.T,-1,1)*32767).astype('<i2'); f=tempfile.mktemp('.wav'); w=wave.open(f,'wb'); w.setnchannels(x.shape[0]); w.setsampwidth(2); w.setframerate(SR); w.writeframes(y.tobytes()); w.close(); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f,'-c:a','libmp3lame','-b:a',f'{kbps}k','-map_metadata','-1',nm],check=True); os.remove(f); return os.path.getsize(nm)
