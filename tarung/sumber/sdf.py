# Memahat dengan rumus jarak (SDF): bentuk lembut seperti mainan vinil, lalu dijadikan jaring segitiga
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification as fs
f4=np.float32
def ln(v): return np.sqrt((v*v).sum(-1))
def elip(p,c,r): r=np.array(r,f4); q=(p-np.array(c,f4)); k0=ln(q/r); k1=ln(q/(r*r)); return k0*(k0-1)/np.maximum(k1,1e-6)
def bola(p,c,r): return ln(p-np.array(c,f4))-r
def kapsul(p,a,b,r1,r2=None):
    a,b=np.array(a,f4),np.array(b,f4); ba=b-a; pa=p-a; h=np.clip((pa@ba)/max(float(ba@ba),1e-9),0,1); d=ln(pa-h[...,None]*ba); return d-(r1 if r2 is None else r1+(r2-r1)*h)
def kotak(p,c,h,r=.02,R=None): q=p-np.array(c,f4); q=q@np.array(R,f4) if R is not None else q; q=np.abs(q)-np.array(h,f4)+r; return ln(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
def torus(p,c,R,r,sb=1,sk=(1,1)): # sb: sumbu lubang; sk: lonjong
    q=p-np.array(c,f4); a=[0,1,2]; a.remove(sb); d=np.sqrt((q[...,a[0]]/sk[0])**2+(q[...,a[1]]/sk[1])**2)-R; return np.sqrt(d*d+q[...,sb]**2)-r
def silinder(p,a,b,r,k=.01): a,b=np.array(a,f4),np.array(b,f4); ba=b-a; L=np.linalg.norm(ba); u=ba/L; pa=p-a; h=pa@u; d=ln(pa-h[...,None]*u)-r; e=np.abs(h-L/2)-L/2; return smaks(d,e,k)
def smin(a,b,k): h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*k*.25
def smaks(a,b,k): return -smin(-a,-b,k)
def gab(L,k=.03): 
    o=L[0]
    for x in L[1:]: o=smin(o,x,k)
    return o
def Rx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]],f4)
def Ry(a): c,s=np.cos(a),np.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]],f4)
def Rz(a): c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]],f4)
def ruas(p,P,R,pipih=None): # rantai kapsul mengikuti titik P dengan jari R (rambut, lengan)
    o=None
    for i in range(len(P)-1): d=kapsul(p,P[i],P[i+1],R[i],R[i+1]); o=d if o is None else np.minimum(o,d)
    return o
def halus(P,R,n=4): # Catmull-Rom supaya helai melengkung mulus
    P=np.array(P,float); R=np.array(R,float); E=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); O=[];Q=[]
    for i in range(1,len(E)-2):
        for j in range(n): t=j/n; O.append(.5*((2*E[i])+(E[i+1]-E[i-1])*t+(2*E[i-1]-5*E[i]+4*E[i+1]-E[i+2])*t*t+(3*E[i]-E[i-1]-3*E[i+1]+E[i+2])*t**3)); Q.append(R[i-1]+(R[i]-R[i-1])*t)
    O.append(P[-1]); Q.append(R[-1]); return np.array(O,f4),[float(x) for x in Q]
def jaring(f,lo,hi,n=110,tri=2400):
    from scipy.ndimage import zoom
    lo,hi=np.array(lo,float),np.array(hi,float); h=(hi-lo).max()/n; K=4; Nc=np.maximum(np.ceil((hi-lo)/(h*K)).astype(int)+1,3); N=(Nc-1)*K+1
    kis=lambda M,st:np.stack(np.meshgrid(*[lo[i]+np.arange(M[i])*st for i in range(3)],indexing='ij'),-1).astype(f4)
    c=f(kis(Nc,h*K)); D=c
    for ax in range(3): # naikkan resolusi secara linear
        x=np.arange(N[ax])/K; i0=np.minimum(x.astype(int),Nc[ax]-2); t=(x-i0).reshape([-1 if q==ax else 1 for q in range(3)]); D=np.take(D,i0,ax)*(1-t)+np.take(D,i0+1,ax)*t
    m=np.abs(D)<h*K*2.2; g=kis(N,h); q=g[m]; D=D.astype(f4); D[m]=np.concatenate([f(q[i:i+60000]) for i in range(0,len(q),60000)])
    if D.min()>0 or D.max()<0: raise ValueError('kosong')
    D=np.pad(D,1,constant_values=h*2); V,F,_,_=marching_cubes(D,0.); V=(V-1)*h+lo; F=F[:,::-1]
    for ag in(3,5,7):
        if len(F)>tri*1.05:
            V2,F2=fs.simplify(V.astype(f4),F.astype(np.int32),1-tri/len(F),agg=ag); lu=lambda V,F:np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1).sum()
            if np.abs(V2.min(0)-V.min(0)).max()>h*2.5 or np.abs(V2.max(0)-V.max(0)).max()>h*2.5 or not .93<lu(V2,F2)/lu(V,F)<1.05: break # bentuknya rusak: pakai yang sebelumnya
            V,F=V2,F2
    for _ in range(2):
        d=np.clip(f(V.astype(f4)),-h,h); N_=grad(f,V,h*.5); V=V-N_*d[:,None]
    N_=grad(f,V,h*.45); e=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    if (e*N_[F].mean(1)).sum()<0: F=F[:,::-1]; e=-e
    # normal permukaan yang berlawanan dengan muka diganti rata-rata muka (tepi tipis)
    A=np.zeros_like(V); [np.add.at(A,F[:,i],e) for i in range(3)]; A/=np.maximum(np.linalg.norm(A,axis=1,keepdims=True),1e-12); b=(A*N_).sum(1)<.35; N_[b]=A[b]
    return V.astype(f4),F.astype(np.int32),N_.astype(f4)
def grad(f,V,e):
    P=V.astype(f4); G=np.stack([f(P+np.array(d,f4)*e)-f(P-np.array(d,f4)*e) for d in((1,0,0),(0,1,0),(0,0,1))],-1); return G/np.maximum(np.linalg.norm(G,axis=1,keepdims=True),1e-9)
