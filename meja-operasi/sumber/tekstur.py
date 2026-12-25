# tekstur ubin jaringan: warna + tinggi (lalu normal). Semua berulang mulus di tepinya.
import numpy as np, sys, os
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, map_coordinates
from PIL import Image
from multiprocessing import Pool
N=1024; O=512
def G(a,s): return gaussian_filter(a,s,mode='wrap')
def rs(k): return np.random.default_rng(k)
def nois(k,s,ax=1.0):  # noise mulus berulang, skala s piksel, ax = kelonjongan arah x
    a=rs(k).standard_normal((N,N)); a=gaussian_filter(a,(s,s*ax),mode='wrap'); return (a-a.mean())/a.std()
def fb(k,s,n=4,ax=1.0,p=.5):
    t=np.zeros((N,N)); w=1
    for i in range(n): t+=w*nois(k*17+i,max(.6,s/2**i),ax); w*=p
    return (t-t.mean())/t.std()
def s01(a,lo,hi): t=np.clip((a-lo)/(hi-lo),0,1); return t*t*(3-2*t)
Y,X=np.mgrid[0:N,0:N].astype(float)
def warp(a,dx,dy): return map_coordinates(a,[(Y+dy)%N,(X+dx)%N],order=1,mode='grid-wrap')
def vor(k,n,ax=1.0,jit=None):  # jarak ke titik terdekat 1 & 2, nomor sel
    r=rs(k); p=r.random((n,2))*N; q=np.c_[X.ravel(),Y.ravel()]
    if jit is not None: q=q+np.c_[jit[0].ravel(),jit[1].ravel()]
    q=q%N; p2=p.copy(); p2[:,0]/=ax; q2=q.copy(); q2[:,0]/=ax
    t=cKDTree(p2,boxsize=[N/ax,N]); d,i=t.query(q2,k=2); return d[:,0].reshape(N,N),d[:,1].reshape(N,N),i[:,0].reshape(N,N)
def mix(a,b,t): t=np.asarray(t); t=t[...,None] if t.ndim==2 else t; return np.asarray(a)*(1-t)+np.asarray(b)*t
def C(h): return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)])
def pembuluh(k,nakar,leb,pj,cab=.02,lurus=.12,arah=None):  # jaringan pembuluh bercabang, peta tebal 0..1
    from PIL import ImageDraw
    r=rs(k); S=2; im=Image.new('L',(N*S,N*S),0); d=ImageDraw.Draw(im); st=[]; sisa=26000
    for _ in range(nakar): st.append([r.random()*N,r.random()*N,r.random()*6.283 if arah is None else arah+r.normal()*.3,leb,pj])
    while st and sisa>0:
        x,y,a,w,l=st.pop(0); da=0; n=int(l); sisa-=n; rr=r.normal(size=n)*lurus*.055; ac=r.random(n)
        for i in range(n):
            da=da*.9+rr[i]; a+=da; x+=np.cos(a); y+=np.sin(a); ww=max(.45,w*(1-.55*i/l)); t=int(255*min(1,.45+ww/3)); R=ww*S
            for ox in ((0,) if 6<x%N<N-6 else (0,-N,N)):
                for oy in ((0,) if 6<y%N<N-6 else (0,-N,N)): X0=(x%N+ox)*S; Y0=(y%N+oy)*S; d.ellipse([X0-R,Y0-R,X0+R,Y0+R],fill=t)
            if w>.6 and ac[i]<cab*.75: st.append([x,y,a+(.5+r.random()*.6)*(1 if r.random()<.5 else -1),w*(.55+.2*r.random()),l*(.4+.25*r.random())])
    return np.asarray(im.resize((N,N),Image.BOX)).astype(float)/255
def simpan(n,w,h,kasar,kuat):
    w=np.clip(w,0,1); g=1/2.2
    h=G(h,.5); dx=(np.roll(h,-1,1)-np.roll(h,1,1))*kuat; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*kuat
    nn=np.dstack([-dx,-dy,np.ones_like(h)]); nn/=np.linalg.norm(nn,axis=2,keepdims=True)
    ns=np.dstack([nn[...,0]*.5+.5,nn[...,1]*.5+.5,np.broadcast_to(kasar,h.shape)])
    f=lambda a: Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).resize((O,O),Image.LANCZOS)
    hh=(h-h.min())/(np.ptp(h)+1e-9); a=np.clip(w,0,1); f1=Image.fromarray((a*255+.5).astype('u1')).resize((O,O),Image.LANCZOS)
    f1.save(f'tex/{n}_w.png'); f(ns).save(f'tex/{n}_n.png')
def kulit():
    d1,d2,i=vor(1,2600,1.5,(fb(3,14)*3,fb(4,14)*3)); e=s01(d2-d1,0,5); lip=e*.7+.3*G(e,2); pori=np.zeros((N,N)); r=rs(5)
    for _ in range(420): pori[r.integers(N),r.integers(N)]=1
    pori=G(pori,2.2); pori/=pori.max(); n=fb(6,60); n2=fb(7,9)
    w=mix(C('b98563'),C('caa07c'),s01(n,-1.6,1.6)); w=mix(w,C('b5735c'),s01(fb(8,26),.5,2.2)*.35); w=w*(.90+.10*lip[...,None])*(1+.025*n2[...,None]); w=mix(w,C('7d5039'),np.clip(pori,0,1)*.45)
    simpan('kulit',w,lip*1.0-pori*1.3+n2*.12,.52-.06*lip,1.1)
def lemak():
    jx,jy=fb(11,46)*9,fb(12,46)*9; d1,d2,i=vor(13,300,1.0,(jx,jy)); r=rs(14).random(300); e=G(d2-d1,2.2); dome=np.sqrt(np.clip(e/34,0,1)); q1,q2,j=vor(15,2300,1.0,(jx*.5,jy*.5)); rr=rs(16).random(2300); e2=G(q2-q1,.9); do2=np.sqrt(np.clip(e2/13,0,1)); br=G(r[i],2.5); br2=G(rr[j],1.2)
    w=mix(C('ebb84a'),C('fbe08e'),.2+.65*br); w=w*(.93+.12*br2)[...,None]*(.80+.23*dome)[...,None]*(.94+.08*do2)[...,None]; sep=1-s01(e,.6,6); w=mix(w,C('d9925a'),sep*.38); w=mix(w,C('f6ead0'),sep*.5*(rs(17).random(300)[i]>.6)); v=pembuluh(18,8,2.0,620,.018,.16); w=mix(w,C('a8281e'),np.clip(v,0,1)*.60); w=mix(w,C('dd9150'),s01(fb(19,50),.6,2.2)*.24)
    simpan('lemak',w,G(dome,1.5)*9+do2*1.9+v*.8,.24+.08*sep,.62)
def aponeurosis():
    f=nois(21,1.0,90)*.6+nois(22,2.2,120)*.6+nois(23,.7,40)*.35; f2=warp(f,0,fb(24,90)*7); k=nois(25,3,150); k=warp(k,0,fb(24,90)*7); sil=warp(nois(26,1.2,70).T,fb(27,80)*6,0)
    w=mix(C('cdbfae'),C('f4efe6'),s01(f2,-1.4,1.3)); w=mix(w,C('e3b7a2'),s01(-k,.5,2.0)*.5); w=mix(w,C('fffdf8'),s01(sil,1.1,2.4)*.28); w=mix(w,C('c06a58'),s01(fb(28,34),1.2,2.6)*.25)
    simpan('aponeurosis',w,f2*.75+k*.5+sil*.22,.24-.04*s01(f2,-1,1),.95)
def otot():
    wx=fb(31,120)*9; jx=np.zeros((N,N)); d1,d2,i=vor(32,340,14.0,(jx,wx)); r=rs(33).random(340); e=d2-d1; ber=np.sqrt(np.clip(e/22,0,1)); f=warp(nois(34,1.0,70)*.6+nois(35,1.9,110)*.5,0,wx); ser=warp(nois(36,.8,8),0,wx)
    w=mix(C('8a2420'),C('b8453a'),.15+.7*r[i]); w=w*(.60+.44*ber)[...,None]*(1+.10*f)[...,None]*(1+.03*ser)[...,None]; per=1-s01(e,.6,4.5); w=mix(w,C('dba08c'),per*.38*(rs(37).random(340)[i])); w=mix(w,C('eccd9a'),s01(warp(nois(38,3,60),0,wx),1.7,2.7)*.5)
    simpan('otot',w,ber*4.2+f*.55+ser*.12,.30+.06*per,.72)
def peritoneum():
    n=fb(41,70); v=pembuluh(42,8,1.7,620,.03,.14); v2=pembuluh(43,20,.8,260,.03,.2); f=warp(nois(44,1.2,30),0,fb(45,60)*10)
    w=mix(C('d99a86'),C('ecc3b0'),s01(n,-1.5,1.5)); w=mix(w,C('f0d9a0'),s01(fb(46,46),.5,1.8)*.55); w=mix(w,C('b0342c'),np.clip(v,0,1)*.62); w=mix(w,C('c4544a'),np.clip(v2,0,1)*.45); w=w*(1+.02*f)[...,None]
    simpan('peritoneum',w,n*.6+f*.22+v*1.1,np.full((N,N),.17),.8)
def usus():
    n=fb(51,60); v=pembuluh(52,10,2.0,560,.035,.16); v2=pembuluh(53,46,.85,230,.04,.25); f=nois(54,1.1,18)
    w=mix(C('d18f7f'),C('e8b7a4'),s01(n,-1.5,1.5)); w=mix(w,C('a32c2c'),np.clip(v,0,1)*.60); w=mix(w,C('b8463f'),np.clip(v2,0,1)*.50); w=mix(w,C('dcae97'),s01(fb(55,24),.8,2)*.3); w=w*(1+.018*f)[...,None]
    simpan('usus',w,n*.5+f*.25+v*1.0+v2*.35,np.full((N,N),.16),.75)
def radang():
    n=fb(61,50); v=pembuluh(62,22,2.1,520,.05,.18); v2=pembuluh(63,110,.95,220,.05,.28); vk=G(np.clip(v2+v,0,1),7); 
    w=mix(C('b04438'),C('cf6b58'),s01(n,-1.4,1.4)); w=mix(w,C('8c1a1e'),np.clip(v,0,1)*.75); w=mix(w,C('9a2326'),np.clip(v2,0,1)*.62); w=mix(w,C('7c2430'),s01(fb(64,40),.7,2)*.5); fi=s01(fb(65,20,5),.9,2.0)*s01(fb(66,60),-.2,1.4); w=mix(w,C('e9dca6'),fi*.72)
    simpan('radang',w,n*.6+v*1.2+v2*.4+fi*3.2,.17+.20*fi,.75)
def mesenter():
    jx,jy=fb(71,50)*18,fb(72,50)*18; d1,d2,i=vor(73,120,1.0,(jx,jy)); e=d2-d1; dome=np.sqrt(np.clip(e/70,0,1)); v=pembuluh(74,7,3.0,640,.03,.13); v2=pembuluh(75,24,1.1,320,.04,.2); r=rs(76).random(120)
    w=mix(C('e2ac52'),C('f3d38c'),.3*r[i]+.6*dome); w=w*(.84+.18*dome)[...,None]; w=mix(w,C('e6b99a'),s01(fb(77,40),.4,2)*.4); w=mix(w,C('a2262a'),np.clip(v,0,1)*.66); w=mix(w,C('b23c38'),np.clip(v2,0,1)*.5)
    simpan('mesenter',w,dome*7+v*2.0,np.full((N,N),.20),.55)
def hati():
    d1,d2,i=vor(81,5200); e=s01(d2-d1,0,5); n=fb(82,80); r=rs(83).random(5200); w=mix(C('6b2a22'),C('8a3b2c'),s01(n,-1.6,1.6)); w=w*(.86+.14*e)[...,None]*(.95+.1*r[i])[...,None]; w=mix(w,C('a0543c'),s01(fb(84,22),1.0,2.3)*.35)
    simpan('hati',w,e*.5+n*.35+fb(85,7)*.22,.16+.02*e,.75)
def empedu():
    n=fb(91,70); v=pembuluh(92,9,1.9,560,.035,.16); v2=pembuluh(93,34,.85,240,.04,.25); w=mix(C('6f8f7c'),C('9fb79a'),s01(n,-1.5,1.5)); w=mix(w,C('c7b98a'),s01(fb(94,46),.3,1.9)*.55); w=mix(w,C('9a3230'),np.clip(v,0,1)*.60); w=mix(w,C('a8504a'),np.clip(v2,0,1)*.42)
    simpan('empedu',w,n*.5+v*1.0+v2*.35+nois(95,1.2,14)*.2,np.full((N,N),.15),.75)
def kain():
    p=N/128; u=(X/p)%1; v=(Y/p)%1; ix=(X//p).astype(int); iy=(Y//p).astype(int); atas=((ix+iy)%2==0); hx=np.sin(np.pi*u)*1.0; hy=np.sin(np.pi*v)*1.0; h=np.where(atas,hx*(.6+.4*hy),hy*(.6+.4*hx)); r=rs(101); lx=r.normal(size=(128,))[ix%128]; ly=r.normal(size=(128,))[iy%128]; b=np.where(atas,lx,ly)
    w=mix(C('0d5a50'),C('1c7a6b'),s01(h,.1,1)); w=w*(1+.05*b+.05*fb(102,50))[...,None]; simpan('kain',w,h*1.8,np.full((N,N),.86),.7)
def kasa():
    m=36; p=N/m; wx=fb(111,60)*3.0; wy=fb(112,60)*3.0; u=((X+wx)/p)%1; v=((Y+wy)/p)%1; ix=((X+wx)//p).astype(int); iy=((Y+wy)//p).astype(int); bx=np.exp(-((u-.5)/.17)**2); by=np.exp(-((v-.5)/.17)**2); a=np.maximum(bx,by); se=nois(113,.9,5)*.12; h=np.maximum(bx*(1+.35*((ix+iy)%2)),by*(1+.35*((ix+iy+1)%2)))+se*a
    w=np.ones((N,N,3))*C('f4f2ea')*(.80+.20*np.clip(h,0,1.2))[...,None]
    w=np.clip(w,0,1); h2=np.clip(a*1.15,0,1); G0=h*3; dx=(np.roll(G0,-1,1)-np.roll(G0,1,1))*.7; dy=(np.roll(G0,-1,0)-np.roll(G0,1,0))*.7; nn=np.dstack([-dx,-dy,np.ones_like(h)]); nn/=np.linalg.norm(nn,axis=2,keepdims=True)
    Image.fromarray((np.dstack([w,h2])*255+.5).astype('u1'),'RGBA').resize((O,O),Image.LANCZOS).save('tex/kasa_w.png'); Image.fromarray((np.clip(np.dstack([nn[...,0]*.5+.5,nn[...,1]*.5+.5,np.full((N,N),.92)]),0,1)*255+.5).astype('u1')).resize((O,O),Image.LANCZOS).save('tex/kasa_n.png')
def dermis():
    n=fb(121,18); f=warp(nois(122,1.0,18)+nois(123,1.6,26)*.6,0,fb(124,30)*9); v=np.zeros((N,N)); r=rs(125)
    for _ in range(120): v[r.integers(N),r.integers(N)]=1
    v=G(v,3.0); v/=v.max(); w=mix(C('d9a79a'),C('f3dcd2'),s01(f+n*.5,-1.4,1.6)); w=mix(w,C('b22824'),np.clip(v*1.4,0,1)*.7); simpan('dermis',w,f*.7+n*.5,np.full((N,N),.34),.7)
def ikat():
    t=np.zeros((N,N)); 
    for k in range(7):
        a=rs(130+k).random()*np.pi; u=np.cos(a)*X+np.sin(a)*Y; b=nois(140+k,1.0,46); t=np.maximum(t,s01(warp(b if k%2 else b.T,fb(150+k,50)*12,fb(160+k,50)*12),1.0,2.4)*(.5+.5*rs(170+k).random()))
    n=fb(181,40); v=pembuluh(182,10,1.3,420,.03,.2); w=mix(C('d8a78a'),C('eccab0'),s01(n,-1.4,1.4)); w=mix(w,C('fbf3e8'),t*.62); w=mix(w,C('b0302a'),np.clip(v,0,1)*.6); w=mix(w,C('f0cf80'),s01(fb(183,30),1.0,2.0)*.5); simpan('ikat',w,t*2.4+n*.4+v*.6,np.full((N,N),.19),.8)
def jala():
    m=22; p=N/m; u=(X/p)%1-.5; v=(Y/p)%1-.5; d=np.abs(np.hypot(u,v)-.36); a1=np.exp(-(d/.085)**2); u2=((X/p+.5)%1)-.5; v2=((Y/p+.5)%1)-.5; d2=np.abs(np.hypot(u2,v2)-.36); a=np.maximum(a1,np.exp(-(d2/.085)**2)); a=np.clip(a*1.2,0,1); w=np.ones((N,N,3))*C('e9eef2')*(.75+.25*a)[...,None]; h=a*3; dx=(np.roll(h,-1,1)-np.roll(h,1,1))*.7; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*.7; nn=np.dstack([-dx,-dy,np.ones_like(h)]); nn/=np.linalg.norm(nn,axis=2,keepdims=True)
    Image.fromarray((np.dstack([w,a])*255+.5).astype('u1'),'RGBA').resize((O,O),Image.LANCZOS).save('tex/jala_w.png'); Image.fromarray((np.clip(np.dstack([nn[...,0]*.5+.5,nn[...,1]*.5+.5,np.full((N,N),.35)]),0,1)*255+.5).astype('u1')).resize((O,O),Image.LANCZOS).save('tex/jala_n.png')
DAFTAR=[kulit,lemak,aponeurosis,otot,peritoneum,usus,radang,mesenter,hati,empedu,kain,kasa,dermis,ikat,jala]
def jalan(i): DAFTAR[i]()
if __name__=='__main__':
    p=sys.argv[1:]; idx=[i for i,f in enumerate(DAFTAR) if not p or f.__name__ in p]
    with Pool(4) as q: q.map(jalan,idx,chunksize=1)
