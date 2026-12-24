# Rambut sebagai cangkang: tiap kolom adalah helai penuntun yang tumbuh dari belahan/pusaran lalu mengikuti kepala.
from rambut import *
NR,NC=26,96
def cangkang(V,gaya,benih=3):
    r=np.random.RandomState(benih); eL,eR=(V[SK['joints'][f'eye.{s}____head']].mean(0) for s in 'LR'); eye=(eL+eR)/2; hd,Nv=permukaan(V); uid=np.unique(hd); sc=(V[:13380,1].max()-eye[1])/.115; c=eye+np.array([0,.015,-.085])*sc
    H=V[uid]; q=(H-eye)/sc; tel=(np.abs(q[:,0])>.066)&(q[:,1]>-.055)&(q[:,1]<.030)&(q[:,2]<-.055)&(q[:,2]>-.125); H=H[~tel]; D=H-c; R=np.linalg.norm(D,axis=1); T=cKDTree(D/R[:,None])
    def muka(d): e,i=T.query(d,k=8); w=1/(e+.02)**2; return c+d*((R[i]*w).sum(-1)/w.sum(-1))[...,None]
    un=lambda v: v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
    a=np.arange(NC)/NC*2*np.pi; M=140; f=np.linspace(0,1,M); hel=np.interp(np.arange(NC),np.arange(0,NC,3),r.rand(len(range(0,NC,3))),period=NC); hal=r.rand(NC)*.55+hel*.45
    panj=gaya in('panjang','bob','anakP')
    pole={'serigala':(-.10,.55,-1.),'sanggul':(0,.30,-1.),'samping':(.36,1.,.10),'cepak':(.10,1.,-.42),'ikal':(.05,1.,-.35),'botak':(0,1.,-.30),'anakL':(.08,1.,-.42)}.get(gaya,(0,1.,-.10)); L={'samping':.62,'panjang':.66,'bob':.55,'anakP':.55,'ikal':.12}.get(gaya,0.); p=un(np.array(pole)); z=np.array([0,0,1.]); t1=un(z-p*(z@p)) if gaya not in('sanggul','serigala') else un(np.array([0,1.,0])-p*p[1]); t2=np.cross(p,t1); fm=np.pi*(.92 if not panj else .52)
    ph=f[:,None]*fm; pp=un(p+t1*(L*np.cos(a)[None,:,None]*(1-f[:,None,None])**1.3)); d=un(np.cos(ph)[...,None]*pp+np.sin(ph)[...,None]*(np.cos(a)[None,:,None]*t1+np.sin(a)[None,:,None]*t2)); S=muka(d)
    if panj:
        poni=gaya!='panjang'
        for _ in range(3):
            y=(S[...,1]-eye[1])/sc; psi=np.arctan2(d[...,0],d[...,2]); O=np.radians(np.interp(y,[-.10,-.02,.008,.036,.055,.066,.074],[66,74,70,56,40,14,0])); ap=np.abs(psi); b=np.radians(44) if poni else 0
            bg=(ap<b); tgt=O+(np.pi-O)*np.clip((ap-(b*.0))/np.pi,0,1); tgt=np.where(bg&poni,ap,np.maximum(tgt,ap)); s=np.where(psi>=0,1,-1); hz=np.sqrt(np.maximum(1-d[...,1]**2,0)); d2=np.stack([np.sin(tgt)*s*hz,d[...,1],np.cos(tgt)*hz],-1); S=muka(d2)
        d=d2; jat={'panjang':.235,'bob':.062,'anakP':.050}[gaya]*sc; n2=60; ujung=S[-1]; arah=un(ujung-c); arah[:,1]=0; arah=un(arah); tb0=np.array([.010,.012,.011][['panjang','bob','anakP'].index(gaya)])*sc; J=[S]; 
        tail=np.zeros((n2,NC,3)); 
        for k in range(n2): u=(k+1)/n2; tail[k]=ujung-np.array([0,1,0])*jat*u*(.93+.14*hal[:,None])+arah*(.004*np.sin(u*3.1)-(.014*u**1.5 if gaya!='panjang' else .012*u))*sc
        S=np.concatenate([S,tail]); d=np.concatenate([d,np.repeat(arah[None],n2,0)])
    d0,az,x,y,zz=garisRambut(S,eye,sc); n=len(S); jr=np.concatenate([np.zeros((1,NC)),np.cumsum(np.linalg.norm(np.diff(S,axis=0),axis=-1),0)])
    if panj:
        psi0=np.abs(np.arctan2(d[0 if False else M//2,:,0],d[M//2,:,2])); akhir=jr[-1].copy()
        if gaya!='panjang':
            for k in range(NC):
                if abs(np.arctan2(d[M-1,k,0],d[M-1,k,2]))<np.radians(44): i=np.argmax(y[:,k]<.024+.004*hal[k]); akhir[k]=jr[i,k]
    else:
        akhir=np.zeros(NC); lbh={'serigala':.030,'ikal':.012,'anakL':.016,'cepak':0.,'samping':.002}.get(gaya,0.)
        for k in range(NC): w=np.where(d0[:,k]<-.001)[0]; w=w[w>4]; i=w[0] if len(w) else n-1; akhir[k]=jr[i,k]+lbh*sc*(.6+.8*hal[k])*((1 if zz[i,k]+.085>.03 else .25) if gaya!='serigala' else (.06 if zz[i,k]+.085>.0 else 1.))
    akhir=(akhir*2+np.roll(akhir,1)+np.roll(akhir,-1))/4 if gaya in('sanggul','samping','cepak') else akhir
    P=np.zeros((NR,NC,3)); N0=np.zeros((NR,NC,3)); vv=np.linspace(0,1,NR)**.92
    for k in range(NC):
        s=vv*akhir[k]
        for m in range(3): P[:,k,m]=np.interp(s,jr[:,k],S[:,k,m]); N0[:,k,m]=np.interp(s,jr[:,k],d[:,k,m])
    N0=un(N0); d0,az,x,y,zz=garisRambut(P,eye,sc); bawah=(1-vv)[:,None]*akhir[None]/sc; tepi=np.clip(bawah/.011,0,1); at=ss(.035,.085,y); blk=ss(-.03,-.10,zz)
    dl=np.clip(d0/.018,0,1) if not panj else np.ones_like(d0)
    vol={'serigala':.0028+.0045*at,'sanggul':.0055+0*at,'samping':.0045+.013*at+.004*ss(.0,.06,zz+.085)*at,'cepak':.0022+.0032*at,'ikal':.007+.014*at,'botak':.0024+0*at,'anakL':.005+.008*at,'panjang':.008+.007*at,'bob':.011+.007*at,'anakP':.009+.006*at}[gaya]
    gu=({'serigala':.0012,'samping':.0022,'ikal':.0050,'panjang':.0016,'bob':.0016,'anakP':.0014,'anakL':.0024,'sanggul':.0009,'cepak':.0004,'botak':.0003}[gaya])*(hal-.5)[None]*2*np.sin(np.pi*np.clip(vv,0,1))[:,None]**.5
    if gaya=='ikal': gu=gu+.0036*np.sin(np.arange(NC)[None]*1.9+vv[:,None]*21+hel[None]*9)*np.sin(np.pi*vv)[:,None]
    bl=np.ones((NR,1)); 
    if L or panj: bl=(.30+.70*ss(0,.16,vv))[:,None]
    th=(vol*bl*(.12+.88*(dl if not panj else 1))*(.10+.90*np.clip(bawah/.026,0,1) if not panj else (.55+.45*np.clip(bawah/.05,0,1)))+gu+.0006)*sc
    if gaya!='panjang' and panj: th=np.where((np.abs(np.arctan2(N0[...,0],N0[...,2]))<np.radians(46))&(y<.075),np.minimum(th,.0075*sc),th)
    P=P+N0*th[...,None]
    if panj: # jangan menembus leher/bahu
        bd=cKDTree(V[:13380]); 
        for _ in range(3): dd,j=bd.query(P); Nn=Nv[j]; sd=((P-V[j])*Nn).sum(-1); P=P+Nn*np.clip(.010*sc-sd,0,.03*sc)[...,None]
        for _ in range(2): P[1:-1]=P[1:-1]*.6+.2*(P[:-2]+P[2:]); P=(P*2+np.roll(P,1,1)+np.roll(P,-1,1))/4
    e=tepi.copy()
    if gaya=='botak': e=e*ss(58,70,az)*ss(.056,.040,y)
    out=[(P,e)]
    if gaya=='sanggul':
        b=muka(p[None])[0]+p*.026*sc; g=np.zeros((NR,NC,3)); el=np.linspace(.02,np.pi*.80,NR); rr=.034*sc*(1+.05*np.sin(np.arange(NC)*2*np.pi/NC*7+el[:,None]*3.2))
        for i in range(NR): aa=a+el[i]*1.5; g[i]=b+(p*np.cos(el[i])*.72+(np.cos(aa)[:,None]*t1+np.sin(aa)[:,None]*t2)*np.sin(el[i]))*rr[i][:,None]
        out.append((g,np.ones((NR,NC))))
    return out
