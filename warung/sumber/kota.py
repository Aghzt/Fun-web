# kota.py : kota pelabuhan Nusantara waktu senja. Satuan kira-kira meter versi maket.
import numpy as np, sys, os, time, json, math
PI=np.pi; r=np.random.RandomState(7); t0=time.time()
def W(h): return np.array([int(h[i:i+2],16) for i in(1,3,5)])/255.
# bahan: 0 polos 1 jendela rumah 2 genteng 3 menyala 4 emas 5 daun 6 batu 7 lantai batik 8 kain/layar 9 jendela gedung 10 gunung 11 toko
VV,NN,CC,MM,UU,II=[],[],[],[],[],[]; nb=0; lampu=[]; GRUP='kota'; NG={'kota':0}; GG=[]; 
class T: # tumpukan posisi
    M=np.eye(4); st=[]
    @staticmethod
    def masuk(p=(0,0,0),ry=0,s=1.,rx=0,rz=0):
        T.st.append(T.M.copy()); c,q=np.cos(ry),np.sin(ry); A=np.eye(4); A[:3,:3]=np.array([[c,0,q],[0,1,0],[-q,0,c]]); 
        if rx: c,q=np.cos(rx),np.sin(rx); A[:3,:3]=A[:3,:3]@np.array([[1,0,0],[0,c,-q],[0,q,c]])
        if rz: c,q=np.cos(rz),np.sin(rz); A[:3,:3]=A[:3,:3]@np.array([[c,-q,0],[q,c,0],[0,0,1]])
        A[:3,:3]=A[:3,:3]*np.array(s); A[:3,3]=p; T.M=T.M@A
    @staticmethod
    def keluar(): T.M=T.st.pop()
def tambah(V,F,N,c,m=0,uv=None):
    global nb
    V=np.asarray(V,float).reshape(-1,3); F=np.asarray(F,int).reshape(-1,3); N=np.asarray(N,float).reshape(-1,3); A=T.M[:3,:3]; V2=V@A.T+T.M[:3,3]; N2=N@np.linalg.inv(A); N2/=np.maximum(np.linalg.norm(N2,axis=1,keepdims=True),1e-9); c=np.asarray(W(c) if isinstance(c,str) else c,float); c=np.broadcast_to(c,(len(V),3)); uv=np.zeros((len(V),2)) if uv is None else np.asarray(uv,float).reshape(-1,2); VV.append(V2);NN.append(N2);CC.append(c);MM.append(np.full(len(V),m));UU.append(uv);II.append(F+nb);GG.append(np.full(len(F),NG.setdefault(GRUP,len(NG)))); nb+=len(V)
def titik(p): return (T.M@np.array([*p,1.]))[:3]
def cahaya(p,c='#ffb765',s=1.): q=titik(p); lampu.append([*[round(float(x),3) for x in q],*[round(float(x),3) for x in W(c)],s*float(np.linalg.norm(T.M[:3,0])),GRUP])
def kotak(c,s,w,m=0,b=.04,n=(1,1,1),uvs=None,atasw=None):
    c=np.array(c,float); h=np.array(s,float)/2; b=min(b,h.min()*.9); pojok={}
    for ax in range(3):
        a1,a2=[(1,2),(2,0),(0,1)][ax]
        for sg in(-1,1):
            nu,nv=n[a1],n[a2]; P=[];U=[]
            for i in range(nu+1):
                for j in range(nv+1): q=np.zeros(3); q[ax]=sg*h[ax]; q[a1]=(2*i/nu-1)*(h[a1]-b); q[a2]=(2*j/nv-1)*(h[a2]-b); P.append(q+c); U.append((q[a1],q[a2]) if ax==2 else ((q[2]*-sg,q[1]) if ax==0 else (q[0],q[2])))
            F=[]
            for i in range(nu):
                for j in range(nv): k=i*(nv+1)+j; F+=[(k,k+nv+1,k+nv+2),(k,k+nv+2,k+1)]
            N=np.zeros(3); N[ax]=sg; U=np.array(U); mm=m; ww=w
            if m in(1,9,11):
                if ax==1: mm=0; ww=w if atasw is None else atasw
                else: U=np.stack([(U[:,0]+h[a1 if ax==2 else 2])/(uvs[0])+.0,(U[:,1]+h[1])/(uvs[1])],1)
            tambah(P,F if sg>0 else [f[::-1] for f in F],np.tile(N,(len(P),1)),ww,mm,U)
            for i in(0,nu):
                for j in(0,nv): q=P[i*(nv+1)+j]; key=tuple(int(x) for x in np.sign(q-c)); pojok[(key,ax)]=(q,N.copy())
    if b<=0: return
    ww=atasw if (m in(1,9,11) and atasw is not None) else w; V=[];N=[];F=[]
    def Q(L): k=len(V); [V.append(p[0]) or N.append(p[1]) for p in L]; return k
    for ax in range(3): # sisi miring antara dua muka
        a1,a2=[(1,2),(2,0),(0,1)][ax]
        for s1 in(-1,1):
            for s2 in(-1,1):
                K=[]
                for e in(-1,1): k=[0,0,0]; k[ax]=e; k[a1]=s1; k[a2]=s2; K.append(tuple(k))
                k=Q([pojok[(K[0],a1)],pojok[(K[1],a1)],pojok[(K[1],a2)],pojok[(K[0],a2)]]); F+=[(k,k+1,k+2),(k,k+2,k+3)]
    for x in(-1,1):
        for y in(-1,1):
            for z in(-1,1): k=Q([pojok[((x,y,z),a)] for a in range(3)]); F.append((k,k+1,k+2))
    tambah(V,F,N,w if m not in(1,9,11) else ww,0 if m in(1,9,11) else m)
def bubut(pr,w,m=0,seg=16,halus=False,p=(0,0,0),fase=0.,uvs=(1,1),lon=(1,1)): # benda putar dari profil (jari, tinggi)
    pr=np.array(pr,float); dd=np.diff(pr,axis=0); mm_=(pr[1:]+pr[:-1])/2; ar=(dd[:,1]*mm_[:,0]-dd[:,0]*(mm_[:,1]-pr[:,1].mean())).sum() # arah profil: permukaan harus menghadap keluar
    if ar<-1e-9 or (abs(ar)<=1e-9 and dd[:,0].sum()>0): pr=pr[::-1]; w=w[::-1] if isinstance(w,list) else w
    th=np.arange(seg+1)/seg*2*PI+fase; S=np.sin(th)*lon[0]; C=np.cos(th)*lon[1]; d=np.diff(pr,axis=0); n=np.stack([d[:,1],-d[:,0]],1); n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    pn=np.vstack([n[:1],(n[1:]+n[:-1]),n[-1:]]); pn/=np.maximum(np.linalg.norm(pn,axis=1,keepdims=True),1e-9); datar=seg<=8
    for i in range(len(pr)-1):
        n0,n1=(pn[i],pn[i+1]) if halus else (n[i],n[i]); L=0
        if datar:
            for k in range(seg):
                V=[(pr[i,0]*S[k],pr[i,1],pr[i,0]*C[k]),(pr[i,0]*S[k+1],pr[i,1],pr[i,0]*C[k+1]),(pr[i+1,0]*S[k+1],pr[i+1,1],pr[i+1,0]*C[k+1]),(pr[i+1,0]*S[k],pr[i+1,1],pr[i+1,0]*C[k])]; tm=(th[k]+th[k+1])/2; N=[(q[0]*np.sin(tm),q[1],q[0]*np.cos(tm)) for q in(n0,n0,n1,n1)]; lb=2*max(pr[i,0],pr[i+1,0])*np.sin(PI/seg); H=np.hypot(*d[i]); U=[(0,0),(lb*uvs[0],0),(lb*uvs[0],H*uvs[1]),(0,H*uvs[1])]; r0=pr[i,0]/max(pr[i,0],pr[i+1,0],1e-6); r1=pr[i+1,0]/max(pr[i,0],pr[i+1,0],1e-6); U=[(lb*uvs[0]*(.5-.5*r0),0),(lb*uvs[0]*(.5+.5*r0),0),(lb*uvs[0]*(.5+.5*r1),H*uvs[1]),(lb*uvs[0]*(.5-.5*r1),H*uvs[1])]; tambah(np.array(V)+p,[(0,1,2),(0,2,3)],N,w[i] if isinstance(w,list) else w,m,U)
        else:
            V=np.vstack([np.stack([pr[i,0]*S,np.full(seg+1,pr[i,1]),pr[i,0]*C],1),np.stack([pr[i+1,0]*S,np.full(seg+1,pr[i+1,1]),pr[i+1,0]*C],1)])+p; N=np.vstack([np.stack([n0[0]*np.sin(th),np.full(seg+1,n0[1]),n0[0]*np.cos(th)],1),np.stack([n1[0]*np.sin(th),np.full(seg+1,n1[1]),n1[0]*np.cos(th)],1)]); F=[]
            for k in range(seg): F+=[(k,k+1,k+seg+2),(k,k+seg+2,k+seg+1)]
            a=np.arange(seg+1)*uvs[0]*2*PI*max(pr[i])/seg if 0 else np.arange(seg+1)/seg*uvs[0]; U=np.vstack([np.stack([a,np.full(seg+1,pr[i,1]*uvs[1])],1),np.stack([a,np.full(seg+1,pr[i+1,1]*uvs[1])],1)]); tambah(V,F,N,w[i] if isinstance(w,list) else w,m,U)
def lembar(f,nu,nv,w,m=0,uvs=(1,1),fw=None): # permukaan f(u,v), u v 0..1
    u,v=np.meshgrid(np.arange(nu+1)/nu,np.arange(nv+1)/nv,indexing='ij'); P=np.array(f(u,v)); P=np.stack([np.broadcast_to(x,u.shape) for x in P],-1); e=1e-3; D=lambda a,b:np.stack([np.broadcast_to(x,u.shape) for x in f(np.clip(u+a,0,1),np.clip(v+b,0,1))],-1); N=np.cross(D(0,e)-D(0,-e),D(e,0)-D(-e,0)); F=[]
    for i in range(nu):
        for j in range(nv): k=i*(nv+1)+j; F+=[(k,k+1,k+nv+2),(k,k+nv+2,k+nv+1)]
    tambah(P,F,N,w if fw is None else fw(u,v).reshape(-1,3),m,np.stack([u*uvs[0],v*uvs[1]],-1))
def bola(c,rr,w,m=0,s=(1,1,1),a=10,b=7,acak=0.):
    th,ph=np.meshgrid(np.arange(a+1)/a*2*PI,np.arange(b+1)/b*PI,indexing='ij'); N=np.stack([np.sin(ph)*np.sin(th),np.cos(ph),np.sin(ph)*np.cos(th)],-1); g=1.
    if acak: q=r.uniform(0,6,3); g=(1+acak*np.sin(N[...,0]*4+q[0])*np.sin(N[...,1]*5+q[1])*np.sin(N[...,2]*4+q[2]))[...,None]
    F=[]
    for i in range(a):
        for j in range(b): k=i*(b+1)+j; F+=[(k,k+b+2,k+b+1),(k,k+1,k+b+2)]
    ww=np.asarray(W(w)); col=ww*(.72+.36*((N[...,1:2]+1)/2)) if m==5 else ww; tambah(N*rr*g*np.array(s)+np.array(c),F,N/np.array(s),np.broadcast_to(col,N.shape).reshape(-1,3),m,np.stack([th/2/PI,ph/PI],-1))
def tiang(a,b,ra,rb,w,m=0,seg=6): # silinder miring
    a,b=np.array(a,float),np.array(b,float); d=b-a; d/=np.linalg.norm(d); u=np.cross(d,[0,0,1.] if abs(d[2])<.9 else [1.,0,0]); u/=np.linalg.norm(u); v=np.cross(d,u); th=np.arange(seg+1)/seg*2*PI; N=np.cos(th)[:,None]*u+np.sin(th)[:,None]*v; F=[]
    for k in range(seg): F+=[(k,k+1,k+seg+2),(k,k+seg+2,k+seg+1)]
    tambah(np.vstack([a+N*ra,b+N*rb]),F,np.vstack([N,N]),w,m)
ganda=lambda c,k:np.clip((W(c) if isinstance(c,str) else c)*k,0,1)
# ------------------------------------------------------------------ bangunan khas
def tugu():
    bubut([(3.4,0),(3.4,.25),(3.1,.25),(3.1,.5),(0,.5)],'#e9d9c4',6,32); bubut([(2.9,.5),(2.9,.56),(0,.56)],'#c98a6a',7,32)
    for k in range(12): a=k/12*2*PI; bola((3.25*np.sin(a),.62,3.25*np.cos(a)),.17,'#ffd9a0',3,a=8,b=6); cahaya((3.25*np.sin(a),.62,3.25*np.cos(a)),'#ffc27a',.8) if k%2==0 else 0
    pr=[(.95,.56),(.80,1.3),(.95,1.75),(1.55,2.2),(1.75,2.32),(1.75,2.55)]; T.masuk((0,0,0),PI/4); bubut(pr,'#f7f0e2',0,4); bubut([(1.75,2.55),(1.62,2.62),(0,2.62)],'#e0cfb2',0,4); bubut([(1.2,2.62),(.62,3.0),(.40,4.6),(.30,9.6)],'#fffaf0',0,4); bubut([(.30,9.6),(.86,9.85),(.86,10.15),(.70,10.25),(0,10.25)],'#f7f0e2',0,4); T.keluar()
    bubut([(.30,10.2),(.46,10.4),(.50,10.62),(.42,10.9),(.24,11.25),(.10,11.6),(0,11.85)],'#ffc233',4,16,True); bubut([(.2,10.3),(.33,10.55),(.26,10.9),(.02,11.35)],'#ffdf80',4,12,True,(.16,0,.08)); cahaya((0,10.9,0),'#ffc552',2.6)
    for x in(-1,1): kotak((x*2.2,.95,1.7),(.5,.8,.5),'#7fb069',5,.12)
def gadang():
    kotak((0,.35,0),(6.2,.12,2.7),'#6b3a22',0,.03)
    for i in range(7):
        for z in(-1.1,1.1): kotak((-2.7+i*.9,.0,z),(.16,.7,.16),'#4a2817',0,.02)
    kotak((0,1.12,0),(5.9,1.42,2.3),'#b5442c',1,.04,(4,2,2),(.74,1.42)); kotak((0,1.86,0),(6.15,.10,2.55),'#f0b542',4,.03); kotak((0,.47,0),(6.05,.10,2.45),'#f0b542',4,.03)
    def atap(L,wz,y0,h,nx=26):
        for s in(-1,1):
            def f(u,v): a=u*2-1; q=np.abs(a); rid=y0+h*.42+h*1.05*q**2.6; ww=wz*(1-.62*q**2.2); x=a*L*(1+.10*v*(1-q)); y=rid*(1-v)+(y0+.30*q**2)*v-(.20*h)*np.sin(v*PI)*(1-.4*q); return (x*(1-.12*v*q),y,s*ww*(v**.85))
            lembar(f if s>0 else (lambda u,v:f(1-u,v)),nx,7,'#5a2f28',2,(L*5,5))
        for s in(-1,1): tiang((s*L*.985,y0+h*1.40,0),(s*L*1.03,y0+h*1.40+.85,0),.075,.012,'#f7c548',4)
        lembar(lambda u,v:((u*2-1)*L,y0+h*.42+h*1.05*np.abs(u*2-1)**2.6+.05,(v-.5)*.12),nx,1,'#f0b542',4)
    atap(3.7,1.75,1.95,1.55); atap(2.45,1.45,2.62,1.55); T.masuk((0,0,1.35),PI/2); atap(1.1,.95,1.75,1.0,14); T.keluar()
    kotak((0,.95,1.55),(1.3,1.5,.7),'#b5442c',1,.04,(1,1,1),(1.3,1.5)); [kotak((0,.12+.13*i,2.35-.17*i),(1.1,.13,.2),'#d9b98f',6,.02) for i in range(5)]; cahaya((0,1.2,2.1),'#ffb765',1.4)
def joglo():
    kotak((0,.15,0),(5.2,.3,5.2),'#d8c3a5',6,.05); [kotak((x,.95,z),(.17,1.5,.17),'#7a4526',0,.02) for x in(-2.1,-.8,.8,2.1) for z in(-2.1,-.8,.8,2.1)]
    kotak((0,.95,-.3),(3.0,1.35,2.6),'#c97b3d',1,.04,(1,1,1),(1.0,1.35)); T.masuk((0,0,0),PI/4); bubut([(4.25,1.62),(3.95,1.66),(2.05,2.42),(1.75,2.52),(.72,3.95),(.70,4.05)],'#a8452e',2,4,uvs=(4,4)); bubut([(4.25,1.62),(4.2,1.5),(3.8,1.55)],'#f0b542',4,4); T.keluar(); kotak((0,4.08,0),(1.25,.16,.35),'#6b2b1e',0,.05); [cahaya((x,1.35,2.2),'#ffb765',.9) or bola((x,1.35,2.2),.13,'#ffd9a0',3,a=8,b=6) for x in(-1.45,0,1.45)]
def meru(n=5,s0=1.55):
    kotak((0,.3,0),(3.4,.6,3.4),'#b0543c',6,.06); kotak((0,.75,0),(2.6,.35,2.6),'#d9b98f',6,.05); y=.9
    for i in range(n): w=s0*(1-.13*i); h=.62-.05*i; kotak((0,y+h/2,0),(w*.82,h,w*.82),'#c4502f',1,.02,(1,1,1),(w*.41,h)); T.masuk((0,y+h,0),PI/4); bubut([(w*1.36,0),(w*1.30,.06),(w*.86,.34),(w*.50,.62)],'#3d2c34',2,4,uvs=(5,5)); bubut([(w*1.36,0),(w*1.25,-.05)],'#f0b542',4,4); T.keluar(); y+=h+.46
    bubut([(.16,0),(.22,.18),(.09,.34),(.13,.5),(0,.95)],'#f7c548',4,10,True,(0,y-.05,0)); cahaya((0,1.3,1.6),'#ffb765',1.)
def candi():
    for i in range(5): w=8.2-1.35*i; kotak((0,.36+.72*i,0),(w,.72,w),ganda('#9a8d94',1-.02*i),6,.07,(3,1,3)); kotak((0,.72*(i+1)-.02,0),(w+.16,.12,w+.16),'#b9a9a6',6,.03)
    stp=lambda s:bubut([(.62*s,0),(.62*s,.12*s),(.52*s,.14*s),(.55*s,.42*s),(.44*s,.78*s),(.22*s,.98*s),(.17*s,1.0*s),(.17*s,1.12*s),(.07*s,1.2*s),(0,1.9*s)],'#a89a9c',6,14,True)
    for i in range(3):
        w=8.2-1.35*(i+.42); 
        for k in range(-2,3):
            for ax in(0,1):
                for sg in(-1,1): T.masuk(((k*w*.21,.72*(i+1),sg*w*.47) if ax==0 else (sg*w*.47,.72*(i+1),k*w*.21))); stp(.42); T.keluar()
    for k in range(8): a=k/8*2*PI; T.masuk((1.05*np.sin(a),3.6,1.05*np.cos(a))); stp(.5); T.keluar()
    T.masuk((0,3.6,0)); stp(1.55); T.keluar(); cahaya((0,.9,4.6),'#ffa85a',1.6); cahaya((-3.4,.9,4.4),'#ffa85a',1.); cahaya((3.4,.9,4.4),'#ffa85a',1.)
def pinisi(cl='#7a3f24',lay='#fff3dc'):
    def lam(s): 
        def f(u,v): a=u*2-1; w=1.05*(1-np.abs(a)**2.6*.98)*(1-.22*(v)); sheer=1.25+.95*np.abs(a)**2.6+(a>0)*.5*np.abs(a)**3; y=-.3+(sheer+.3)*(1-v)**.9; return (a*(3.9+.55*(1-v))+.0*v,y,s*w*np.sqrt(np.clip(1-v**2.2*.96,0,1)))
        return f if s>0 else (lambda u,v:f(1-u,v))
    fw=lambda u,v:np.where((v[...,None]<.14),W('#fff3dc'),np.where(v[...,None]<.24,W('#1f7a86'),W(cl)))
    for s in(-1,1): lembar(lam(s),26,8,cl,0,fw=fw)
    lembar(lambda u,v:((u*2-1)*4.1,1.12+.55*np.abs(u*2-1)**2.6,(v*2-1)*1.0*(1-np.abs(u*2-1)**2.6*.98)),16,2,'#c99a63',0); kotak((-1.7,1.75,0),(1.9,.95,1.15),'#fff3dc',1,.05,(1,1,1),(.63,.95)); kotak((-1.7,2.28,0),(2.2,.10,1.4),'#d6552f',0,.03)
    tiang((4.2,2.4,0),(6.9,3.5,0),.09,.03,'#8a5a33')
    for x,h in((1.7,7.6),(-1.0,6.6)): tiang((x,1.2,0),(x,h,0),.10,.05,'#8a5a33',seg=8); tiang((x,2.75,0),(x-2.4,3.0,0),.05,.04,'#8a5a33')
    def layar(A,B,C,D,g,w=lay): A,B,C,D=[np.array(q,float) for q in(A,B,C,D)]; lembar(lambda u,v:tuple(np.moveaxis((A[None,None]*(1-u[...,None])+B[None,None]*u[...,None])*(1-v[...,None])+(D[None,None]*(1-u[...,None])+C[None,None]*u[...,None])*v[...,None]+np.stack([0*u,0*u,g*np.sin(u*PI)*np.sin(v*PI)],-1),-1,0)),10,10,w,8,(4,6))
    layar((1.62,2.9,0),(-.6,3.1,0),(.2,6.4,0),(1.64,5.9,0),.55); layar((-1.08,2.9,0),(-3.3,3.1,0),(-2.5,5.6,0),(-1.06,5.2,0),.50); layar((1.62,6.0,0),(.25,6.5,0),(1.4,7.4,0),(1.62,7.4,0),.2)
    for x0,x1,y in((6.7,1.75,7.3),(5.7,1.75,6.4),(4.8,1.75,5.5)): layar((x0,3.4-.35*(6.7-x0),0),(x0-1.7,2.5,0),(x1+.05,y-.3,0),(x1+.05,y,0),.38)
    for i in range(9): t_=i/8; x=-3.6+7.4*t_; bola((x,1.95+.75*abs(t_*2-1)**2.4,1.02*(1-abs(t_*2-1)**2.6)+.02),.085,'#ffd08a',3,a=6,b=5); cahaya((x,1.95+.75*abs(t_*2-1)**2.4,1.05*(1-abs(t_*2-1)**2.6)),'#ffb765',.6) if i%2==0 else 0
def jembatan(L=62,X=11):
    kotak((0,2.2,0),(L,.35,1.9),'#c23b32',0,.05,(1,1,24)); kotak((0,2.42,.98),(L,.14,.06),'#f4c35a',4,.01); [kotak((x,.2,0),(.9,3.8,1.4),'#d9c6b4',6,.08) for x in(-28,-19,-3.5,3.5,19,28)]
    for s in(-1,1):
        for z in(-.9,.9): kotak((s*X,5.0,z),(.62,10.0,.42),'#d8443a',0,.06,(1,6,1))
        for y in(3.6,6.4,9.3): kotak((s*X,y,0),(.55,.42,1.8),'#d8443a',0,.05)
        kotak((s*X,10.1,0),(1.0,.35,2.5),'#f0b542',4,.06); cahaya((s*X,10.4,.9),'#ff6a4a',1.6)
        for q in(-1,1):
            for z in(.9,):
                P=[]
                for i in range(15): t_=i/14; x=s*X+q*t_*(X if q*s<0 else 17); y=9.8-(7.2 if q*s<0 else 7.2)*(1-(1-t_)**2); P.append((x,y,z))
                for i in range(14): tiang(P[i],P[i+1],.06,.06,'#f0dcc0',seg=5)
                for i in range(1,14): tiang(P[i],(P[i][0],2.4,z),.022,.022,'#f0dcc0',seg=4); bola(P[i],.13,'#ffe0a8',3,a=6,b=5); cahaya(P[i],'#ffc27a',.55) if i%2 else 0
    for i in range(22): x=-L/2+1.4+i*(L-2.8)/21; tiang((x,2.4,.9),(x,3.3,.9),.03,.03,'#3a3346',seg=4); bola((x,3.36,.9),.11,'#ffd9a0',3,a=6,b=5)
WR=['#e8604c','#f2a541','#2a9d8f','#f4e3c1','#7b6bd6','#e889a8','#4d9de0','#f0c95a','#d95d79','#59b38c']
def ruko(w,h,cl,i,d=2.4):
    fl=max(1,round((h-1.1)/.95)); kotak((0,.55,0),(w,1.1,d),ganda(cl,.82),11,.03,(1,1,1),(w,1.1)); kotak((0,1.1+(h-1.1)/2,0),(w,h-1.1,d),cl,1,.04,(1,2,1),(w/max(2,round(w/.62)),(h-1.1)/fl)); kotak((0,1.13,0),(w+.08,.12,d+.14),ganda(cl,1.25),0,.03); kotak((0,h,0),(w+.14,.16,d+.16),'#fff1d6',0,.04)
    g=i%4
    if g==0: 
        for s in(-1,1): lembar((lambda s:(lambda u,v:((u*2-1)*(w/2+.15)*s,h+.95*(1-v)-.05*np.sin(v*PI),s*v*(d/2+.28))))(s),6,3,'#b8492f',2,(w*4,5))
        for s in(-1,1): tambah([(s*w/2,h,-d/2),(s*w/2,h,d/2),(s*w/2,h+.9,0)],[(0,1,2)],np.tile((s,0,0),(3,1)),ganda(cl,.95))
    elif g==1: kotak((0,h+.35,d/2-.1),(w*.62,.7,.16),ganda(cl,1.12),0,.05); bubut([(w*.22,0),(w*.22,.12),(0,.12)],'#fff1d6',0,14,p=(0,h+.62,d/2-.1)); 
    elif g==2: T.masuk((0,h,0),PI/4); bubut([(w*.74,0.05),(w*.50,.35),(w*.30,.85),(0,1.35)],'#3f7d7a',2,4,uvs=(4,4)); T.keluar()
    else: [kotak((x,h+.3,d/2-.06),(.09,.45,.09),'#fff1d6',0,.02) for x in np.linspace(-w/2+.1,w/2-.1,6)]; kotak((0,h+.55,d/2-.06),(w,.09,.14),'#fff1d6',0,.02); kotak((w*.2,h+.4,-.3),(.6,.7,.6),'#cfd6dd',0,.06)
    a,b=W(['#e8433f','#1f9e8a','#f0a330','#5b5bd6'][i%4]),W('#fff6e4'); n=max(4,round(w/.26)); 
    for k in range(n): x0=-w/2+.04+(w-.08)*k/n; x1=-w/2+.04+(w-.08)*(k+1)/n; lembar(lambda u,v:(x0+(x1-x0)*u,1.12-.32*v-.05*v*v,d/2+.62*v),1,3,a if k%2 else b,0)
    cahaya((0,.7,d/2+.5),'#ffbe72',1.3); tn=['#ff5d73','#ffd45c','#54e0c7','#ff9f43'][(i*7)%4]
    if i%3==0: kotak((w/2-.15,h*.62,d/2+.24),(.09,.95,.34),tn,3,.02); cahaya((w/2-.15,h*.62,d/2+.4),tn,.7)
def deret(x0,z0,x1,z1,seed,ry):
    global r
    q=np.random.RandomState(seed); L=np.hypot(x1-x0,z1-z0); s=0; i=seed
    while s<L-1: w=q.uniform(1.7,2.5); t_=(s+w/2)/L; T.masuk((x0+(x1-x0)*t_,-1.2,z0+(z1-z0)*t_),ry); ruko(w,q.choice([2.1,3.0,3.9,4.8],p=[.2,.4,.28,.12]),WR[(i*3+seed)%10],i+seed); T.keluar(); s+=w+.05; i+=1
def pohon(s=1.,j=0):
    tiang((0,0,0),(.05,1.0,0),.12,.07,'#6b4630',seg=6); cl=['#4f9d4a','#3f8f5a','#e8623f','#74b043'][j%4]
    for q in((0,1.55,0,.72),(-.48,1.25,.12,.48),(.46,1.32,-.1,.50),(.1,1.25,.45,.46),(-.05,1.95,-.05,.46)): bola(q[:3],q[3],cl,5,a=12,b=8,acak=.10)
def palem(h=3.,seed=0):
    q=np.random.RandomState(seed); mir=q.uniform(-.5,.5); P=[(mir*(t_**2),h*t_,0) for t_ in np.linspace(0,1,6)]; [tiang(P[i],P[i+1],.13-.015*i,.12-.015*i,'#8a6547',seg=7) for i in range(5)]; top=np.array(P[-1])
    for k in range(10):
        a=k/10*2*PI+q.uniform(-.2,.2); L=q.uniform(1.25,1.6); nk=q.uniform(.25,.7); ca,sa=np.cos(a),np.sin(a)
        def f(u,v): w=.26*np.sin(np.clip(u*1.06,0,1)*PI)**.7*(v*2-1); x=L*u; y=nk*np.sin(u*2.0)-1.15*u*u-np.abs(v*2-1)*.13*np.sin(u*PI); return (top[0]+ca*x-sa*w,top[1]+y,top[2]+sa*x+ca*w)
        lembar(f,8,2,'#4fa04d',5,fw=lambda u,v:W('#3c8a48')*(1-u[...,None]*.0)*(.8+.5*u[...,None]))
    for k in range(3): bola(top+(.12*np.cos(k*2.1),-.12,.12*np.sin(k*2.1)),.10,'#b8763c',0,a=8,b=6)
def lampujalan(h=1.5):
    bubut([(.12,0),(.12,.08),(.05,.14),(.04,h)],'#2d2a40',0,8,True); bola((0,h+.1,0),.14,'#ffe1ad',3,a=10,b=7); cahaya((0,h+.1,0),'#ffb765',1.1)
def gedung(w,d,h,cl,g):
    kotak((0,h/2,0),(w,h,d),cl,9,.05,(1,4,1),(w/max(2,round(w/.72)),.92),ganda(cl,.8))
    if g==0: kotak((0,h+.6,0),(w*.62,1.2,d*.62),cl,9,.05,(1,1,1),(.40,.52),ganda(cl,.8)); tiang((0,h+1.2,0),(0,h+3.4,0),.07,.02,'#d8c8d8'); cahaya((0,h+3.4,0),'#ff5a4a',.9)
    elif g==1: bubut([(w*.5,0),(w*.46,.5),(w*.30,1.2),(0,1.6)],'#f0b04c',4,16,True,(0,h,0))
    elif g==2: T.masuk((0,h,0),PI/4); bubut([(w*.69,0),(w*.40,1.6),(0,3.4)],ganda(cl,1.1),0,4); T.keluar()
    else: [kotak((s*w*.28,h+.5+.5*(s>0),0),(w*.34,1.+1.*(s>0),d*.8),ganda(cl,1.05),0,.05) for s in(-1,1)]
def balon(c1,c2,s=1.):
    P=[(.12,-1.35),(.30,-1.15),(.72,-.62),(1.0,-.05),(1.02,.35),(.80,.85),(.42,1.16),(0,1.25)]; seg=24
    pr=np.array(P); th=np.arange(seg)/seg*2*PI
    for k in range(12): cl=W(c1 if k%2 else c2); lembar((lambda k:(lambda u,v:(np.interp(v*7,np.arange(8),pr[:,0])*np.sin((k+u)/12*2*PI),np.interp(v*7,np.arange(8),pr[:,1]),np.interp(v*7,np.arange(8),pr[:,0])*np.cos((k+u)/12*2*PI)))) (k),2,14,cl,8)
    kotak((0,-1.85,0),(.34,.28,.34),'#8a5a33',0,.04); [tiang((x*.15,-1.72,z*.15),(x*.22,-1.2,z*.22),.012,.012,'#4a2f22',seg=4) for x in(-1,1) for z in(-1,1)]; cahaya((0,-1.25,0),'#ffb04a',1.5)
# ------------------------------------------------------------------ susun kota
TG=-1.2
def dermaga(x0,x1,z0,z1): kotak(((x0+x1)/2,TG-.75,(z0+z1)/2),(x1-x0,1.5,z1-z0),'#c9a58c',6,.08,(8,1,8)); kotak(((x0+x1)/2,TG+.03,(z0+z1)/2),(x1-x0-.5,.06,z1-z0-.5),'#b98a78',6,.02,(8,1,8))
dermaga(9.5,46,-38,-9); dermaga(-46,-10,-38,-9)
T.masuk((-5.2,TG-.4,-31),.0,1.12); bubut([(4.4,-.6),(4.4,.0),(4.2,.1),(0,.1)],'#7fae62',5,32); T.masuk((0,.1,0)); tugu(); T.keluar(); T.keluar()
T.masuk((16.2,TG,-20.5),-.42,1.12); gadang(); T.keluar(); T.masuk((-15.4,TG,-19),.42,1.05); joglo(); T.keluar(); T.masuk((25.5,TG,-27),-.3,1.25); meru(6,1.7); T.keluar(); T.masuk((21.7,TG,-31.5),-.3,1.05); meru(4,1.5); T.keluar(); T.masuk((-25.5,TG,-29.5),.35,1.05); candi(); T.keluar()
T.masuk((5.6,-1.72,-20.5),PI+.32,.80); pinisi(); T.keluar(); T.masuk((-12.5,-1.72,-41),.25,.72); pinisi('#2f5d6b','#ffd9b8'); T.keluar(); T.masuk((13,-1.72,-43),PI-.5,.55); pinisi('#8a3a3a'); T.keluar()
T.masuk((0,-1.7,-52)); jembatan(); T.keluar()
deret(11.4,-12.2,27,-17.5,3,-.33); deret(28,-13,42,-20,5,-.46); deret(20.5,-37,34,-37,8,-.2); deret(-11.6,-12.2,-26,-16.5,4,.30); deret(-28,-14,-42,-21,9,.46); deret(-13,-36,-20,-37,2,.15); deret(11,-34,18,-36,6,-.1)
q=np.random.RandomState(5)
for x,z,s,j in((12.3,-16.6,1.1,0),(20.8,-15.8+-3.4,1.2,2),(-11.7,-15.2,1.05,1),(-19.7,-17.0-2.8,1.15,2),(-10.9,-24.5,1.2,3),(11.4,-26.5,1.2,1),(-19.5,-25,1.3,0),(19.2,-27.4,1.2,3),(30,-24,1.5,0),(-32,-25,1.5,1),(-2.6,-29.4,.7,0),(-7.9,-29.6,.7,2)): T.masuk((x,TG,z),q.uniform(0,6),s); pohon(1,j); T.keluar()
for i,(x,z,h) in enumerate(((10.4,-10.6,3.4),(10.1,-14.2,2.8),(-10.7,-10.8,3.6),(-10.9,-19.6,3.0),(10.3,-21.5,3.2),(-2.0,-33.0,2.6),(-8.6,-33.2,2.8),(28,-11.5,3.8),(-28.5,-12.0,3.8),(10.6,-31,3.2),(-11,-31,3.2))): T.masuk((x,TG,z),q.uniform(0,6)); palem(h,i); T.keluar()
for i in range(12): T.masuk((9.9,TG+.06,-10-2.4*i)); lampujalan(); T.keluar(); T.masuk((-10.4,TG+.06,-10-2.4*i)); lampujalan(); T.keluar()
for i in range(9): T.masuk((12+3.4*i,TG+.06,-9.5)); lampujalan(); T.keluar(); T.masuk((-12.5-3.4*i,TG+.06,-9.5)); lampujalan(); T.keluar()
for x,h,z,cl in((9.65,3.2,-12.4,'#e8433f'),(9.65,3.2,-17.2,'#ffc233'),(9.65,3.2,-22,'#2bb3a3'),(-10.15,3.2,-12.4,'#ffc233'),(-10.15,3.2,-17.2,'#e8433f'),(-10.15,3.2,-22,'#7b6bd6')): tiang((x,TG,z),(x+.1,TG+h,z),.035,.02,'#d8b98a'); lembar((lambda x,h,z:(lambda u,v:(x+.10+.55*u*(1-.55*v),TG+h*(.35+.62*v)+.0*u,z+.10*np.sin(v*7+u*2))))(x,h,z),5,14,cl,8)
def jukung(cl): lembar(lambda u,v:((u*2-1)*1.3,.05+.42*np.abs(u*2-1)**2.4+(1-np.abs(v*2-1)**2)*-.28,(v*2-1)*.26*(1-np.abs(u*2-1)**2.5)),14,6,cl,0); [tiang((-.7,.12,z),(.7,.12,z),.035,.035,'#f0dcc0',seg=5) for z in(-.85,.85)]; [tiang((x,.22,-.85),(x,.22,.85),.022,.022,'#f0dcc0',seg=4) for x in(-.45,.45)]; tiang((0,.1,0),(0,1.7,0),.025,.015,'#d8b98a',seg=4); lembar(lambda u,v:(.05+.95*u*(1-v),.35+1.25*v+.2*u,.12*np.sin(u*PI)*(1-v)),6,6,'#ffb547',8); cahaya((0,.5,0),'#ffb765',.5)
for x,z,ry,cl in((-6.8,-15.5,.5,'#e8433f'),(-3.4,-22.5,2.6,'#2bb3a3'),(7.8,-14.6,2.2,'#ffffff'),(1.6,-36,.2,'#e8433f')): T.masuk((x,-1.62,z),ry,.95); jukung(cl); T.keluar()
q=np.random.RandomState(12); GC=['#6a5a94','#8a6aa0','#5c5f9c','#a8748f','#7a6fae','#4f5a8c']
for i in range(46):
    x=-62+124*i/45+q.uniform(-1,1); z=-66-q.uniform(0,20); c0=np.exp(-((x+9)/9.)**2)*.62+np.exp(-((x-10)/7.)**2)*.35; h=q.uniform(6,19)*(1-c0)+3; T.masuk((x,-1.5,z),q.uniform(-.25,.25)); gedung(q.uniform(2.2,3.8),q.uniform(2.2,3.2),h,GC[q.randint(6)],q.randint(4)); T.keluar()
for i in range(34): x=-50+100*i/33; T.masuk((x,-1.4,-60-q.uniform(0,3)),0,q.uniform(1.3,2.1)); pohon(1,[0,1,3][q.randint(3)]); T.keluar()
kotak((0,-1.9,-74),(150,1.0,32),'#7d6a86',0,.05)
for x,y,z,s,a,b in((-11.5,10.5,-40,1.5,'#e8433f','#ffd45c'),(10.5,12.5,-48,1.7,'#2bb3a3','#fff3dc'),(-1.2,15.5,-66,1.5,'#7b6bd6','#ffb547'),(22,10,-44,1.4,'#ff7a5c','#fff3dc'),(-25,13,-52,1.5,'#4d9de0','#ffd45c')): T.masuk((x,y,z),q.uniform(0,3),s); balon(a,b); T.keluar()
def gunung(cx,cz,rr,h,cl,kw=0,sd=0):
    qq=np.random.RandomState(sd); ph=qq.uniform(0,6,6); lembar(lambda u,v:(cx+rr*v*np.cos(u*PI),-2+h*((1-np.maximum(v,kw))**1.75*(1+.10*np.sin(u*17+ph[0]+v*4)*v+.06*np.sin(u*41+ph[1])*v))-(v<kw)*h*.05,cz+rr*v*np.sin(u*PI)*.5),70,16,cl,10)
gunung(24,-150,68,44,'#5b4a8a',.07,1); gunung(-52,-160,60,27,'#6a5596',0,2); gunung(74,-170,64,30,'#6a5596',0,3); gunung(-8,-185,80,15,'#7c62a0',0,4)
# ------------------------------------------------------------------ warung di atas air
q=np.random.RandomState(3)
GRUP='warung'
def lantai(x0,x1,z0,z1,y): # papan kayu memanjang ke arah laut; uv = nomor papan, panjang
    nx,nz=int((x1-x0)/.55),int((z1-z0)/.5); lembar(lambda u,v:(x0+(x1-x0)*u,y+0*u,z0+(z1-z0)*v),nx,nz,'#a8693a',15,((x1-x0)/.40,(z1-z0)/.40))
lantai(-5.2,5.2,-6.6,4.8,0.)
for z in(-6.6,): kotak((0,-.12,z-.05),(10.5,.24,.12),'#7a4526',0,.03,(12,1,1))
for x in(-5.2,5.2): kotak((x,-.12,-.9),(.12,.24,11.5),'#7a4526',0,.03,(1,1,12))
for x in np.linspace(-5,5,6):
    for z in(-6.4,-3.0,.4): bubut([(.13,-2.6),(.13,-.1),(0,-.1)],'#5a3420',0,10,True,(x,0,z))
def pagar(a,b,n):
    a,b=np.array(a,float),np.array(b,float); d=b-a; L=np.hypot(d[0],d[2]); ry=np.arctan2(-d[2],d[0])
    for i in range(n+1): p=a+d*i/n; bubut([(.075,0),(.075,.07),(.045,.12),(.062,.30),(.045,.50),(.075,.56),(.075,.62),(0,.62)],'#fdf0dc',0,10,True,tuple(p))
    T.masuk(tuple((a+b)/2),ry); kotak((0,.66,0),(L+.10,.075,.15),'#c8783c',0,.025,(max(2,int(L/.7)),1,1)); kotak((0,.12,0),(L,.05,.06),'#c8783c',0,.02); T.keluar()
pagar((-5.05,0,-6.4),(5.05,0,-6.4),18); pagar((-5.05,0,-6.4),(-5.05,0,2.6),16); pagar((5.05,0,-6.4),(5.05,0,-3.6),5); pagar((5.05,0,-1.4),(5.05,0,2.6),7)
def tiangb(x,z,h): kotak((x,h/2,z),(.17,h,.17),'#8a4f2a',0,.03,(1,8,1)); kotak((x,.12,z),(.26,.24,.26),'#f2b544',4,.03); kotak((x,h-.10,z),(.24,.12,.24),'#f2b544',4,.03)
for x in(-4.95,4.95):
    tiangb(x,-6.35,3.9); tiangb(x,2.62,5.5)
tiangb(4.95,-3.5,3.1); tiangb(4.95,-1.5,3.1); kotak((4.95,3.02,-2.5),(.16,.16,2.5),'#8a4f2a',0,.03,(1,1,4))
# jembatan kecil ke dermaga, jalan masuk tamu
lembar(lambda u,v:(5.2+4.4*u,-.02-1.12*u,-3.4+1.8*v),10,4,'#a8693a',15,(4.4/.40,1.8/.40)); 
for z in(-3.42,-1.58):
    for i in range(5): x=5.4+1.0*i; bubut([(.05,-.05),(.05,.55),(0,.60)],'#fdf0dc',0,8,True,(x,-.02-1.12*(x-5.2)/4.4,z))
    tiang((5.4,.50,z),(9.4,.50-1.02,z),.030,.030,'#c8783c',0,8)
# papan BUKA di gerbang
kotak((4.95,2.55,-2.5),(.07,.52,1.25),'#6b3a22',0,.03); T.masuk((4.90,2.55,-2.5),-PI/2); lembar(lambda u,v:((u-.5)*1.12,(.5-v)*.42,0*u),2,2,'#ffffff',13,(1,1)); T.keluar(); [tiang((4.95,2.94,z),(4.95,2.80,z),.012,.012,'#3a2350') for z in(-2.95,-2.05)]
# meja dapur
kotak((0,.44,3.36),(5.0,.80,.62),'#1f8a80',0,.04,(14,3,2)); [kotak((x,.44,3.03),(.78,.60,.05),'#2aa497',0,.03) for x in np.linspace(-2.0,2.0,5)]; [kotak((x,.44,3.69),(.78,.60,.05),'#2aa497',0,.03) for x in np.linspace(-2.0,2.0,5)]; [bola((x+.28,.52,3.73),.028,'#f2b544',4,a=8,b=6) for x in np.linspace(-2.0,2.0,5)]
kotak((0,.03,3.36),(5.04,.10,.66),'#5a3420',0,.02); lembar(lambda u,v:(-2.62+5.24*u,.9245+0*u,2.92+.90*v),24,5,'#f3e6cf',16,(5.24/.30,.90/.30)); kotak((0,.885,3.37),(5.26,.075,.92),'#c8783c',0,.03,(18,1,3))
# balai kecil di atas meja: rak gantung
for x in(-2.55,2.55): tiang((x,.92,3.10),(x,2.35,3.10),.035,.035,'#8a4f2a',0,8)
# rak samping dapur (kiri) dan gerobak es (kanan belakang)
T.masuk((-4.15,0,3.5),PI/2)
for y in(.45,1.0,1.55): kotak((0,y,0),(1.5,.06,.42),'#a8622f',0,.02,(4,1,1))
for x in(-.72,.72): kotak((x,.85,0),(.07,1.7,.42),'#7a4526',0,.02,(1,4,1))
W_=['#e8604c','#f2a541','#2a9d8f','#7b6bd6','#fdf0dc','#d95d79']
for y in(.48,1.03,1.58):
    for i in range(5): x=-.56+.28*i; h=q.uniform(.18,.30); bubut([(.085,0),(.10,.03),(.10,h-.04),(.07,h),(0,h)],W_[q.randint(6)],0,14,True,(x,y,0)); bubut([(.075,h),(.075,h+.045),(0,h+.055)],'#f2b544',4,12,p=(x,y,0))
T.keluar()
T.masuk((-3.95,0,-5.0),.55) # gerobak kopi keliling jadi pajangan
kotak((0,.62,0),(1.45,.62,.72),'#e0563c',0,.05,(3,2,2)); kotak((0,.96,0),(1.6,.07,.86),'#fdf0dc',0,.03); [kotak((x,1.45,z),(.05,.95,.05),'#fdf0dc',0,.015) for x in(-.70,.70) for z in(-.34,.34)]
n=9
for k in range(n):
    x0=-.86+1.72*k/n; x1=-.86+1.72*(k+1)/n; lembar(lambda u,v:(x0+(x1-x0)*u,2.05-.22*np.abs(v*2-1)**1.6-.03*np.sin(v*PI)*0,(v-.5)*1.15),1,8,'#fdf0dc' if k%2 else '#1f9e8a',8)
for s in(-1,1): bubut([(.27,-.05),(.30,-.04),(.30,.04),(.27,.05),(.05,.05),(.05,.07),(0,.07)],'#3a2a34',0,20,False,(0,0,0)) if 0 else None
for x in(-.48,.48): T.masuk((x,.30,.40),0,1.,PI/2); bubut([(.29,-.03),(.31,0),(.29,.03),(.24,.03),(.24,-.03)],'#3a2a34',0,22); bubut([(.24,-.012),(.24,.012),(.06,.02),(.05,.05),(0,.05)],'#f2b544',4,14); T.keluar()
for i,x in enumerate((-.45,-.15,.15,.45)): bubut([(.10,0),(.11,.02),(.11,.24),(.085,.27),(0,.27)],W_[i],0,14,True,(x,.99,.05))
cahaya((0,1.75,.1),'#ffb765',1.1); bola((0,1.78,0),.07,'#ffe1ad',3,a=10,b=7); T.keluar()
# papan menu berdiri dekat gerbang
T.masuk((3.85,0,-4.65),-.75); kotak((0,.72,.0),(.96,1.30,.07),'#8a4f2a',0,.03); lembar(lambda u,v:((u-.5)*.82,.72+(.5-v)*1.14,.040+0*u),2,3,'#ffffff',17,(1,1)); tiang((-.36,.12,-.02),(-.36,.02,-.42),.03,.03,'#8a4f2a'); tiang((.36,.12,-.02),(.36,.02,-.42),.03,.03,'#8a4f2a'); [kotak((x,.05,0),(.08,.10,.12),'#8a4f2a',0,.02) for x in(-.40,.40)]; T.keluar()
# pot bunga bawaan
def potbunga(x,z,s,cl,wp): 
    T.masuk((x,0,z),0,s); bubut([(.16,0),(.24,.06),(.28,.26),(.24,.40),(.27,.45),(.22,.45),(.18,.40),(0,.40)],wp,0,18,True); g=np.random.RandomState(int(abs(x*31+z*17)*10)%999); [bola((g.uniform(-.17,.17),.48+g.uniform(0,.22),g.uniform(-.17,.17)),.14,'#4f9d4a',5,a=9,b=6,acak=.1) for _ in range(6)]
    for _ in range(13): p=g.randn(3); p/=np.linalg.norm(p); p[1]=abs(p[1]); bola((p[0]*.28,.55+p[1]*.25,p[2]*.28),.060,cl,0,a=7,b=5)
    T.keluar()
potbunga(-4.6,1.9,1.05,'#ff5d8f','#2f7f8f'); potbunga(4.55,1.9,1.05,'#ffb547','#d8503c'); potbunga(4.5,-6.0,.95,'#ff7a5c','#7b6bd6'); potbunga(-4.6,-2.2,.9,'#ffd45c','#d8503c')
# tenda di atas dapur: rumbai bergaris
n=26
for k in range(n):
    x0=-5.2+10.4*k/n; x1=-5.2+10.4*(k+1)/n; cl='#fdf0dc' if k%2 else '#d8402f'; lembar(lambda u,v:(x0+(x1-x0)*u,5.52-v*(.30+.20*np.sqrt(np.clip(1-(u*2-1)**2,0,1))),2.52+.06*v),10,4,cl,8,(0,0))
kotak((0,5.54,2.55),(10.6,.10,.14),'#8a4f2a',0,.03,(10,1,1))
def untai(a,b,turun,n,WC=('#ffcf7a',),r_=.052):
    a,b=np.array(a,float),np.array(b,float); P=[a+(b-a)*t_-np.array((0,turun*4*t_*(1-t_),0)) for t_ in np.linspace(0,1,n+1)]; [tiang(P[i],P[i+1],.010,.010,'#2a1c3a',seg=4) for i in range(n)]
    for i in range(1,n): bola(P[i]+(0,-.06,0),r_,WC[i%len(WC)],3,a=8,b=6); cahaya(P[i]+(0,-.06,0),WC[i%len(WC)],.42)
untai((-4.95,3.8,-6.35),(4.95,3.8,-6.35),.45,18); untai((-4.95,3.8,-6.35),(-4.95,5.1,2.6),.75,15); untai((4.95,3.8,-6.35),(4.95,5.1,2.6),.75,15)
# ---------- dekorasi yang dibeli
GRUP='d_lampion'
for x,y,z,cl in((-1.9,3.0,-1.2,'#ff6a3d'),(1.95,3.15,-2.6,'#ffb52e'),(-1.6,3.2,-4.4,'#e8436b'),(1.7,3.05,.3,'#2bb3a3')):
    tiang((x,y+.02,z),(x,3.95,z),.008,.008,'#2a1c3a',seg=4); bubut([(.05,-.62),(.16,-.56),(.24,-.31),(.16,-.06),(.05,0)],cl,12,18,True,(x,y,z),uvs=(12,1)); bubut([(.07,-.02),(.07,.03),(0,.03)],'#f2b544',4,10,p=(x,y,z)); bubut([(.0,-.66),(.07,-.66),(.07,-.60)],'#f2b544',4,10,p=(x,y,z)); tiang((x,y-.66,z),(x,y-.92,z),.024,.034,'#ffcf5a',seg=5); cahaya((x,y-.3,z),cl,1.6)
untai((-4.95,4.0,-1.8),(4.95,4.0,-1.8),.12,12,('#ffcf7a',),.03)
GRUP='d_tanaman'
def gantung(x,z,y):
    tiang((x,y,z),(x,3.75,z),.008,.008,'#d9b98f',seg=4); [tiang((x,y+.0,z),(x+.17*np.cos(a),y-.42,z+.17*np.sin(a)),.007,.007,'#d9b98f',seg=4) for a in(0,2.1,4.2)]; bubut([(.0,-.62),(.12,-.61),(.19,-.50),(.19,-.40),(.15,-.40),(0,-.42)],'#e8704a',0,14,True,(x,y,z)); g=np.random.RandomState(int(x*7+z*13)+90)
    for k in range(11):
        a=k/11*2*PI; L=g.uniform(.45,.95); w=.05; ca,sa=np.cos(a),np.sin(a); lembar(lambda u,v:(x+ca*(.15+.16*np.sin(u*1.7))-sa*w*(v*2-1)*np.sin(np.clip(u*1.05,0,1)*PI)**.6,y-.36+.10*np.sin(u*2.4)-L*u**1.5,z+sa*(.15+.16*np.sin(u*1.7))+ca*w*(v*2-1)*np.sin(np.clip(u*1.05,0,1)*PI)**.6),7,2,'#5aad4c' if k%2 else '#7cc257',5)
    [bola((x+g.uniform(-.13,.13),y-.36+g.uniform(0,.12),z+g.uniform(-.13,.13)),.09,'#4f9d4a',5,a=8,b=6,acak=.1) for _ in range(6)]
gantung(-4.5,-3.6,3.3); gantung(-4.5,.4,3.2); gantung(4.4,-.4,3.2); gantung(4.4,-5.2,3.3)
T.masuk((-4.5,0,-6.0),.4,.62); bubut([(.42,0),(.52,.10),(.56,.55),(.50,.60),(0,.55)],'#2f7f8f',0,18,True); T.masuk((0,.5,0)); palem(2.1,3); T.keluar(); T.keluar()
GRUP='d_payung'
for x,z in((-1.55,-3.0-.55),): pass
def payungb(x,z,a_,b_):
    tiang((x,0,z),(x,2.75,z),.035,.030,'#fdf0dc',seg=8); bubut([(.30,0),(.30,.07),(.10,.12),(0,.12)],'#8a4f2a',0,16,False,(x,0,z))
    for k in range(8):
        cl=a_ if k%2 else b_; lembar((lambda k:(lambda u,v:(x+1.25*v*np.sin((k+u)/8*2*PI),2.80-.62*v**1.35+.05*np.sin(u*PI)*v,z+1.25*v*np.cos((k+u)/8*2*PI))))(k),6,6,cl,8); lembar((lambda k:(lambda u,v:(x+1.25*np.sin((k+u)/8*2*PI),2.18+.05*np.sin(u*PI)-.14*v*(.6+.4*np.sin(u*PI)),z+1.25*np.cos((k+u)/8*2*PI))))(k),6,1,cl,8)
    bola((x,2.84,z),.05,'#f2b544',4,a=8,b=6)
payungb(-2.75,-5.35,'#fdf0dc','#e8604c'); payungb(2.95,-5.5,'#fdf0dc','#2a9d8f')
GRUP='d_pagar'
for i in range(13): x=-4.8+.8*i; bubut([(.09,0),(.09,.03),(.07,.05),(.07,.22),(.085,.24),(.03,.32),(0,.33)],'#f2b544',4,10,True,(x,.70,-6.4)); bola((x,.835,-6.4),.066,'#ffd48a',3,a=8,b=6); cahaya((x,.85,-6.4),'#ffb04a',.7)
GRUP='d_tikar'
lembar(lambda u,v:((u-.5)*1.5,.012+0*u,-6.0+8.2*v),6,30,'#ffffff',18,(1.5/.5,8.2/.5))
GRUP='spanduk'
lembar(lambda u,v:((u-.5)*8.6,5.20-4.30*v,2.66+0*u),44,44,'#ffffff',19,(1,1))
# ------------------------------------------------------------------ gelap di celah, lalu simpan
V=np.concatenate(VV);N=np.concatenate(NN);C=np.concatenate(CC);M=np.concatenate(MM);U=np.concatenate(UU);I=np.concatenate(II);G=np.concatenate(GG); print('titik',len(V),'segitiga',len(I),'lampu',len(lampu),round(time.time()-t0,1),flush=True); np.savez('hasil/kota_mentah.npz',V=V,N=N,I=I); json.dump(lampu,open('hasil/lampu.json','w')); json.dump(NG,open('hasil/grup.json','w'))
BAG=int(os.environ.get('BAG','4')); import subprocess
P_=[subprocess.Popen([sys.executable,'celah.py',str(i),str(BAG)]) for i in range(BAG)]; [p.wait() for p in P_]; A=np.zeros(len(V))
for i in range(BAG): A[i::BAG]=np.load(f'hasil/ao{i}.npy')
np.savez('hasil/kota.npz',V=V,N=N,C=np.clip(C,0,1),M=M,U=U,I=I,G=G,A=A); print('selesai',round(time.time()-t0,1))
