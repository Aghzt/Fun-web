# Melukis peta kulit di atlas UV baru: wajah diperbesar supaya tajam dari dekat.
import numpy as np, os, pickle
from PIL import Image
from cincin2 import *
N=2048
def warp(t,k): a=np.abs(t); return np.sign(t)*a*(1+k)/(1+k*a)
def uvbaru():
    U=T.copy(); px=U*1400; X=px[:,0]; Y=1400-px[:,1]; out=np.zeros_like(U); out[:]=-1
    isT=lambda s: np.unique(FT[isl==s])
    k=isT(KEP); t=(Y[k]-722)/470; s=(X[k]-897)/494; c=.645; sy=np.where(s>c,.5+.5*warp((s-c)/.355,.6),.5-.5*warp((c-s)/.645,2.2)); out[k,0]=.5+.495*warp(t,2.167); out[k,1]=1-.75*(sy*.985+.0075)
    def kotak(s,x0,y0,x1,y1,rot=False):
        k=isT(s); u=U[k]; a=u.min(0); b=u.max(0); q=(u-a)/(b-a); q=q[:,::-1] if rot else q; out[k]=np.array([x0,y0])+q*np.array([x1-x0,y1-y0])
    kotak(4453,.005,.005,.235,.24); kotak(11685,.245,.005,.475,.24); kotak(7308,.485,.005,.68,.115); kotak(14504,.485,.125,.68,.24); kotak(MUL,.69,.005,.80,.115); kotak(ER,.69,.125,.735,.24); kotak(EL,.75,.125,.80,.24)
    k=isT(14515); kotak(14515,.81,.005,.995,.24); return out
def raster(tri_uv,attr,n=N):
    o=np.zeros((n,n,attr.shape[-1]),np.float32); m=np.zeros((n,n),bool); p=tri_uv*n
    for q,a in zip(p,attr):
        x0,y0=np.floor(q.min(0)-1).astype(int); x1,y1=np.ceil(q.max(0)+1).astype(int); x0=max(x0,0);y0=max(y0,0);x1=min(x1,n-1);y1=min(y1,n-1)
        if x1<x0 or y1<y0: continue
        X,Y=np.meshgrid(np.arange(x0,x1+1)+.5,np.arange(y0,y1+1)+.5); d=(q[1,1]-q[2,1])*(q[0,0]-q[2,0])+(q[2,0]-q[1,0])*(q[0,1]-q[2,1])
        if abs(d)<1e-9: continue
        l0=((q[1,1]-q[2,1])*(X-q[2,0])+(q[2,0]-q[1,0])*(Y-q[2,1]))/d; l1=((q[2,1]-q[0,1])*(X-q[2,0])+(q[0,0]-q[2,0])*(Y-q[2,1]))/d; l2=1-l0-l1; e=-.35/max(np.sqrt(abs(d)),1); k=(l0>=e-.02)&(l1>=e-.02)&(l2>=e-.02); sub=o[y0:y1+1,x0:x1+1]; ms=m[y0:y1+1,x0:x1+1]; w=np.stack([l0,l1,l2],-1)@a; inside=(l0>=0)&(l1>=0)&(l2>=0); k=k&(inside|~ms); sub[k]=w[k]; ms[k]=True
    return o,m
_r=np.random.RandomState(7); LAT=_r.rand(64,64,64).astype(np.float32)
def noise(p,f,s=0):
    q=p*f+s*7.31; i=np.floor(q).astype(int); w=(q-i); w=w*w*(3-2*w); r=0
    for dx in (0,1):
        for dy in (0,1):
            for dz in (0,1): r=r+LAT[(i[...,0]+dx)&63,(i[...,1]+dy)&63,(i[...,2]+dz)&63]*(w[...,0] if dx else 1-w[...,0])*(w[...,1] if dy else 1-w[...,1])*(w[...,2] if dz else 1-w[...,2])
    return r
def fbm(p,f,o=4,s=0): return sum(noise(p,f*2**i,s+i)*.5**i for i in range(o))/sum(.5**i for i in range(o))
ss=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def dilat(img,m,n=10):
    from numpy import roll
    img=img.copy(); m=m.copy()
    for _ in range(n):
        for ax,d in ((0,1),(0,-1),(1,1),(1,-1)):
            r=roll(m,d,ax)&~m; img[r]=roll(img,d,ax)[r]; m|=r
    return img
if __name__=='__main__':
    ref=bentuk(dict(g=.55,umur=28,ras=(.15,.75,.1),berat=.5)); U=uvbaru(); np.save('uvbaru.npy',U)
    m,r,l=daerah(); BIG=40.; ring=np.full((19158,3),BIG)
    for j,d in enumerate((m,r,l)):
        for v,k in d.items(): ring[v,j]=k
    tri=[];tt=[];isle=[]
    for f,t,s in zip(F,FT,isl):
        for a,b,c in ((0,1,2),(0,2,3)): tri.append((f[a],f[b],f[c])); tt.append((t[a],t[b],t[c])); isle.append(s)
    tri=np.array(tri);tt=np.array(tt);isle=np.array(isle); Nn=normal(ref,tri)
    keep=(isle!=14515); A=np.concatenate([ref[tri],Nn[tri],ring[tri],np.repeat(isle[:,None,None]==KEP,3,1).astype(float),np.repeat(((isle==4453)|(isle==11685))[:,None,None],3,1).astype(float),np.repeat((isle==MUL)[:,None,None],3,1).astype(float)],-1)[keep]
    R,M=raster(U[tt[keep]],A); np.save('ras.npy',R.astype(np.float32)); np.save('rasm.npy',M); print('raster',M.mean().round(2))
