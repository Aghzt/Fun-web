# Model khusus Kos 36: rok gaun (kunti), daster (tuti), rambut panjang menutup wajah, kafan pocong
from gravitasi2 import *; import gzip
SKL=20000.; OUT='/home/user/Fun-web/kos/aset/'; un=lambda v: v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
NRk,NCk=44,84
def siluet(V,ys,tb,geser): # jari-jari badan per sudut di tiap ketinggian
    B=V[:13380]; lg=wl[:13380]<.35; B=B[lg]; ph=np.arange(NCk)/NCk*2*np.pi; R=np.zeros((len(ys),NCk)); cz=float(np.median(B[(B[:,1]>-.05)&(B[:,1]<.1)][:,2]))
    for i,y in enumerate(ys):
        k=np.abs(B[:,1]-y)<.022; q=B[k]; a=np.arctan2(q[:,0],q[:,2]-cz)%(2*np.pi); r=np.hypot(q[:,0],q[:,2]-cz); b=(a/(2*np.pi)*NCk).astype(int)%NCk; np.maximum.at(R[i],b,r)
        for _ in range(10): z=R[i]==0; R[i]=np.where(z,np.maximum(np.roll(R[i],1),np.roll(R[i],-1)),R[i])
    for _ in range(6): R=np.maximum(R,(R+np.roll(R,1,1)+np.roll(R,-1,1))/3)
    for _ in range(4): R=(R+np.roll(R,1,1)+np.roll(R,-1,1))/3
    return R+tb,ph,cz
def rok(n,panjang,mekar,lp):
    V=bentuk(ORANG[n]); V=V-sendi(V)[0]; k=float(np.ptp(V[:13380,1])/1.65); kaki=float(V[:13380,1].min()); J=sendi(V); atas=float(J[3][1]*.55); y1=kaki+panjang; ys=np.linspace(atas,y1,NRk); R,ph,cz=siluet(V,ys,.016*k,0); t=np.linspace(0,1,NRk)
    for i in range(1,NRk): R[i]=np.maximum(R[i],R[i-1]-.0008)
    R=R+(mekar*np.clip((t-.12)/.88,0,1)**1.15)[:,None]*(1+.10*np.cos(ph*9+1)); P=np.stack([np.sin(ph)[None]*R,np.repeat(ys[:,None],NCk,1),cz+np.cos(ph)[None]*R],-1).reshape(-1,3); I=np.array([t for i in range(NRk-1) for j in range(NCk) for t in ((i*NCk+j,(i+1)*NCk+j,i*NCk+(j+1)%NCk),(i*NCk+(j+1)%NCk,(i+1)*NCk+j,(i+1)*NCk+(j+1)%NCk))]); pin=np.clip(1-np.repeat(np.arange(NRk),NCk)/3.,0,1)
    X=simL(V,None,None,P,I,pin,(0,-1,0),kaki if 0 else None,fr=46,tegang=18,geser=6,lipat=.35,longgar=-.0,jarak=.005,massa=.25); d=np.linalg.norm(X-P,axis=1); X[~np.isfinite(X).all(1)|(d>.5)]=P[~np.isfinite(X).all(1)|(d>.5)]; X[:,1]=np.maximum(X[:,1],kaki+.012); G2=X.reshape(NRk,NCk,3)
    for _ in range(2): L=G2.copy(); L[2:-1]=(G2[1:-2]+G2[3:]+np.roll(G2,1,1)[2:-1]+np.roll(G2,-1,1)[2:-1])/4; G2=G2+(L-G2)*.4
    X=G2.reshape(-1,3); W=np.zeros((len(X),len(TUL))); r=np.clip((np.repeat(t,NCk)-.10)/.9,0,1); s=ss(-.10,.10,X[:,0]/k); ix=TUL.index; kn=np.clip((r-.45)/.5,0,1); leg=.62*r**.8
    W[:,ix('root')]=1-leg
    for z,q in(('L',s),('R',1-s)): W[:,ix('upperleg01.'+z)]+=leg*q*(1-kn*.8); W[:,ix('lowerleg01.'+z)]+=leg*q*kn*.8
    print(n,'rok gerak mm',round(1000*float(d.mean()))); return dict(P=X,I=I,W=W,uv=np.stack([np.tile(np.arange(NCk)/NCk,NRk),np.repeat(t,NCk)],1),kaki=kaki)
def rambutkunti(n='nisa',faktor=2.5):
    V=bentuk(ORANG[n]); V=V-sendi(V)[0]; k=float(np.ptp(V[:13380,1])/1.65); eye=(V[SK['joints']['eye.L____head']].mean(0)+V[SK['joints']['eye.R____head']].mean(0))/2; P0,e=cangkang(V,'panjang',benih=7)[0]; H=V[:13380]; qd=np.load(f'kain_{n}.npz')['d']; _,_,I2,_=topo(False); BB=np.concatenate([H,qd]); NN=np.concatenate([normal(H,BD),normal(qd,I2)]); tb2=cKDTree(BB); D=P0.copy(); r=np.random.RandomState(9); ha=np.repeat(r.rand(NC//3),3); hb=r.rand(NC); c0=eye+np.array([0,.01,-.085])*k; uv=lambda v: v/max(np.linalg.norm(v),1e-9); G=np.array([0,-1.,0])
    for m in range(NC):
        az=np.arctan2(P0[9,m,0]-c0[0],P0[9,m,2]-c0[2]); y=P0[:,m,1]; bt=eye[1]+(.045 if abs(az)<1.0 else .0)*k; w=np.where(y<bt)[0]; a=max(3,w[0] if len(w) else 6); p=D[a-1,m].copy(); t=uv(D[a-1,m]-D[a-2,m]); muka=abs(az)<1.15; tb=.007+.016*ha[m]+.005*hb[m]; tarik=np.array([-np.sign(p[0]-eye[0])*(.34 if (m//3)%3 else .12)*muka,0,.10*muka])
        for z in range(a,NR):
            ds=np.linalg.norm(P0[z,m]-P0[z-1,m])*faktor*(.8+.5*ha[m])
            for u in range(6):
                d,ii=tb2.query(p,k=5); N=uv((NN[ii]*(1/(d+.004))[:,None]).sum(0)); f=G+tarik*(1 if p[1]>eye[1]-.14*k else -.15)
                if d[0]<.030: f=f-N*min(f@N,0)
                t=uv(t*.74+uv(f)*.26); p=p+t*ds/6; d,ii=tb2.query(p,k=4); sd=((p-BB[ii])*NN[ii]).sum(1).max()
                if d[0]<.035 and sd<tb: p=p+NN[ii[0]]*min(tb-sd,.012)
            D[z,m]=p
    for _ in range(2): L=D.copy(); L[2:-1]=(D[1:-2]+D[3:]+np.roll(D,1,1)[2:-1]+np.roll(D,-1,1)[2:-1])/4; D=D+(L-D)*.25
    print('rambut kunti panjang',round(float(eye[1]-D[-1,:,1].min()),2)); return D,e
def rambutbasah(n='nisa',jml=62,KR=22): # untaian basah yang menutupi muka: pita melengkung 5 titik per baris
    V=bentuk(ORANG[n]); V=V-sendi(V)[0]; k=float(np.ptp(V[:13380,1])/1.65); eye=(V[SK['joints']['eye.L____head']].mean(0)+V[SK['joints']['eye.R____head']].mean(0))/2; P0,_=cangkang(V,'panjang',benih=7)[0]; H=V[:13380]; qd=np.load(f'kain_{n}.npz')['d']; _,_,I2,_=topo(False); BB=np.concatenate([H,qd]); NN=np.concatenate([normal(H,BD),normal(qd,I2)]); tb2=cKDTree(BB); r=np.random.RandomState(41); u1=lambda v: v/max(np.linalg.norm(v),1e-9); az=np.arctan2(P0[8,:,0]-eye[0],P0[8,:,2]-(eye[2]-.085*k)); dp=np.where(np.abs(az)<1.25)[0]; J=sendi(V); yl,yd=J[TUL.index('neck02')][1],J[TUL.index('spine01')][1]+.02; O=dict(P=[],N=[],T=[],U=[],C=[],W=[],I=[])
    for s in range(jml):
        m=dp[r.randint(len(dp))]; a=r.randint(3,9); p=P0[a,m]+r.randn(3)*.003*k; t=u1(P0[a+1,m]-P0[a,m]); L=(.17+.36*r.rand()**1.2)*k; ds=L/(KR-1); X=[p.copy()]; f0=r.rand(3)*6; off=.0055+.016*r.rand(); tengah=r.rand()<.30; x0=(P0[a,m,0]-eye[0])/k; xt=(np.clip(x0*1.05+r.randn()*.007,-.10,.10) if tengah or abs(x0)>.052 else np.sign(x0+.012)*(.046+.045*r.rand()))*k+eye[0]; lebar=(.0009+.0014*r.rand() if tengah else .0018+.0042*r.rand()**2)*k
        for q in range(1,KR):
            for h in range(5):
                d,ii=tb2.query(p,k=5); N=u1((NN[ii]*(1/(d+.004))[:,None]).sum(0)); g=np.array([(xt-p[0])*7.5,-1.,.34 if p[1]>eye[1]+.035*k else -.10]); g=g+.13*np.array([np.sin(q*.55+f0[0]),0,np.sin(q*.43+f0[1])])
                if d[0]<.022: g=g-N*min(g@N,0)
                t=u1(t*.66+u1(g)*.34); p=p+t*ds/5; d,ii=tb2.query(p,k=4); sd=((p-BB[ii])*NN[ii]).sum(1).max()
                if d[0]<.035 and sd<off: p=p+NN[ii[0]]*min(off-sd,.010)
            X.append(p.copy())
        X=np.array(X)
        for _ in range(2): X[1:-1]=X[1:-1]*.5+.25*(X[:-2]+X[2:])
        T=np.gradient(X,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); d,ii=tb2.query(X); Nr=NN[ii]; Nr=Nr-T*(Nr*T).sum(1,keepdims=True); Nr/=np.linalg.norm(Nr,axis=1,keepdims=True)+1e-9; B=np.cross(T,Nr); tt=np.linspace(0,1,KR); w=lebar*np.minimum(1,(tt+.05)/.15)**.6*np.maximum(1-tt**3.2,.03); b0=sum(len(x) for x in O['P']); ac=r.rand()
        for q in range(KR):
            sp=np.clip((yl-X[q,1])/(yl-yd),0,1)*.85; wt=np.zeros(len(TUL)); wt[TUL.index('head')]=1-sp; wt[TUL.index('spine01')]=sp
            for c in range(5): e=c/4*2-1; O['P'].append((X[q]+B[q]*e*w[q]+Nr[q]*(1-e*e)*w[q]*.45)[None]); n1=Nr[q]+B[q]*e*.75; O['N'].append((n1/np.linalg.norm(n1))[None]); O['T'].append(T[q][None]); O['U'].append([[c/4,tt[q]]]); O['C'].append([[.55+.45*r.rand()*0+.35*tt[q],0,ac,1]]); O['W'].append(wt[None])
        for q in range(KR-1):
            for c in range(4): i=b0+q*5+c; O['I']+=[(i,i+5,i+1),(i+1,i+5,i+6)]
    return {k2:np.concatenate(v) if k2!='I' else np.array(v) for k2,v in O.items()},KR
def kafan(n='yohanes'):
    V=bentuk(ORANG[n]); V=V-sendi(V)[0]; B=V[:13380]; k=float(np.ptp(B[:,1])/1.65); kaki=float(B[:,1].min()); top=float(B[:,1].max()); eye=(V[SK['joints']['eye.L____head']].mean(0)+V[SK['joints']['eye.R____head']].mean(0))/2; J=sendi(V); nk=float(J[7][1]); NRw,NCw=120,96; ys=np.linspace(kaki+.004,top+.17*k,NRw); ph=np.arange(NCw)/NCw*2*np.pi; r=np.random.RandomState(3)
    A=lambda y: np.interp((y-kaki)/k,[0,.05,.12,.30,.45,.60,.78,.90,1.02,1.15,1.28,1.37,1.42,1.47,1.53,1.60,1.66,1.70,1.74,1.82],[.105,.115,.10,.125,.135,.150,.182,.185,.180,.195,.212,.195,.135,.092,.098,.097,.082,.045,.028,.075]); C=lambda y: np.interp((y-kaki)/k,[0,.05,.12,.30,.45,.60,.78,.90,1.02,1.15,1.28,1.37,1.42,1.47,1.53,1.60,1.66,1.70,1.74,1.82],[.155,.150,.10,.112,.120,.130,.142,.135,.128,.140,.140,.130,.110,.094,.114,.116,.094,.045,.028,.070]); cz=lambda y: np.interp((y-kaki)/k,[0,.1,.5,.85,1.3,1.45,1.6,1.82],[.05,.02,.0,-.0,-.015,.0,.015,.0])
    ikat=[.115,.52,.98,1.455,1.735]; P=np.zeros((NRw,NCw,3))
    for i,y in enumerate(ys):
        h=(y-kaki)/k; j=min(abs(h-q) for q in ikat); cg=1-.12*np.exp(-(j/.018)**2); lp=.010*(.35+.65*np.exp(-(j/.09)**2)); f=1+0*ph; w=lp*(np.sin(ph*13+h*7)+.6*np.sin(ph*23-h*11+1)+.5*np.sin(ph*7+h*19)); a,b=A(y)*cg,C(y)*cg; P[i]=np.stack([(a+w)*np.sin(ph)*k,np.full(NCw,y),(cz(y)+(b+w)*np.cos(ph))*k+.0],1)
        if h>1.745: P[i,:,1]+=.02*np.sin(ph*5+1); 
    # bukaan wajah: tepi kain di sekitar muka
    q=P.reshape(-1,3); u=(q[:,0])/(.054*k); v=(q[:,1]-(eye[1]-.026*k))/(.078*k); dm=np.hypot(u,v); dp=q[:,2]>eye[2]-.05*k; ex=np.where(dp,dm,9.); 
    for _ in range(3): L=P.copy(); L[1:-1]=(P[:-2]+P[2:]+np.roll(P,1,1)[1:-1]+np.roll(P,-1,1)[1:-1])/4; P=P+(L-P)*.35
    q=P.reshape(-1,3); I=np.array([t for i in range(NRw-1) for j in range(NCw) for t in ((i*NCw+j,i*NCw+(j+1)%NCw,(i+1)*NCw+j),(i*NCw+(j+1)%NCw,(i+1)*NCw+(j+1)%NCw,(i+1)*NCw+j))]); I=I[~(ex[I]<1).all(1)]; W=np.zeros((len(q),len(TUL))); hb=['root','spine05','spine04','spine03','spine02','spine01','neck01','neck02','head']; yb=[J[TUL.index(b)][1] for b in hb]
    for i,y in enumerate(q[:,1]): f=np.interp(y,yb,range(9)); a=int(f); b=min(8,a+1); W[i,TUL.index(hb[a])]+=1-(f-a); W[i,TUL.index(hb[b])]+=f-a
    tl=[(kaki+h*k) for h in ikat]; print('kafan',len(q),len(I)); return dict(P=q,I=I,W=W,uv=np.stack([np.tile(ph/6.2832,NRw),np.clip((q[:,1]-kaki)/(top-kaki+.17*k),0,1)],1),ikat=[float((y-kaki)/(top-kaki+.17*k)) for y in tl])
if __name__=='__main__':
    buf=bytearray(); H={}
    def tulis(a,t):
        while len(buf)%4: buf.append(0)
        o=len(buf); a=np.ascontiguousarray(a,dtype=t); buf.extend(a.tobytes()); return [o,int(a.size),{'<u2':'u16','<i2':'i16','u1':'u8'}[t],1]
    def tulis8(a):
        o=tulis(np.round(np.clip(a,-1,1)*127).astype(np.int8).view(np.uint8),'u1'); o[2]='i8'; return o
    def bag(d): b,w=empat(d['W']); return dict(n=len(d['P']),p=tulis(np.clip(np.round(d['P']*SKL),-32767,32767),'<i2'),i=tulis(d['I'],'<u2'),b=tulis(b,'u1'),w=tulis(w,'u1'),uv=tulis(np.round(np.clip(d['uv'],0,1)*65535),'<u2'))
    H['kunti']=dict(dasar='nisa',rok=bag(rok('nisa',.05,.15,False))); D,e=rambutkunti(); H['kunti']['rambut']=dict(nr=NR,nc=NC,g=[dict(p=tulis(np.round(D*SKL),'<i2'),e=tulis(np.maximum(e,.0)*255,'u1'))]); q,KR=rambutbasah(); bw=empat(q['W']); H['kunti']['basah']=dict(n=len(q['P']),kr=KR,p=tulis(np.round(q['P']*SKL),'<i2'),nr=tulis8(q['N']),t=tulis8(q['T']),uv=tulis(np.round(q['U']*255),'u1'),c=tulis(np.round(np.clip(q['C'],0,1)*255),'u1'),b=tulis(bw[0],'u1'),w=tulis(bw[1],'u1'),i=tulis(q['I'],'<u2')); print('rambut basah',len(q['P']),len(q['I'])); H['lastri']=dict(dasar='tuti',rok=bag(rok('tuti',.24,.07,False))); q=kafan(); H['pocong']=dict(dasar='yohanes',kafan=bag(q),ikat=q['ikat'])
    os.makedirs(OUT,exist_ok=True) if 'os' in globals() else None; open(OUT+'hantu.bin.gz','wb').write(gzip.compress(bytes(buf),9,mtime=0)); json.dump(H,open(OUT+'hantu.json','w'),separators=(',',':')); print('KB',len(buf)//1024)
    np.savez('hantu_lihat.npz',r=np.concatenate([D.reshape(-1,3)]),k=q['P'],ki=q['I'])
