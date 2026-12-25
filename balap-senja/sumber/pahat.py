# pahat.py : alat bantu memahat benda dengan rumus jarak. Memakai sdf.py milik Warung Senja, tanpa Blender.
import sys,os,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../warung/sumber'))
from sdf import *
PI=np.pi; X=lambda p:p[...,0]; Y=lambda p:p[...,1]; Z=lambda p:p[...,2]
W=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)])/255.
CAT,KAIN,BESI,EMAS,NYALA,WARNA,KARET,KACA,ANYAM,JALA=0,1,2,3,4,5,6,7,8,9 # WARNA: diwarnai saat dipakai
BD={}
def B(n,f,lo,hi,w,m=CAT,res=60,tri=500,wf=None): BD.setdefault(n,[]).append((f,lo,hi,W(w),m,res,tri,wf))
mixw=lambda c,w,k:c*(1-k)+W(w)*k
def lipat(p): q=p.copy(); q[...,0]=np.abs(q[...,0]); return q
def geser(p,a): return p-np.array(a,f4)
R2=lambda p:np.sqrt(X(p)**2+Z(p)**2)
def derau(p,s,f_=0.): return np.sin(X(p)*s+f_)*np.sin(Y(p)*s*1.1+f_*2+1)*np.sin(Z(p)*s*.95+f_*3+2)
def potong(a,b,k=.03): return smaks(a,-b,k)
def kerja(n):
    P,N,C,A,I,M=[],[],[],[],[],[]; o=0; L=BD[n]; semua=lambda p:np.minimum.reduce([q[0](p) for q in L])
    for f,lo,hi,w,m,res,tri,wf in L:
        V,F,Nn=jaring(f,lo,hi,res,tri); c=np.repeat(w[None],len(V),0); c=wf(V,c) if wf else c; uk=max(hi[i]-lo[i] for i in range(3)); a=np.zeros(len(V))
        for j,h in enumerate((.03,.07,.14,.25,.40)): a+=np.clip((h-semua((V+Nn*h).astype(f4)))/h,0,1)*.5**j
        a=np.clip(1-a*.62,.12,1); P.append(V);N.append(Nn);C.append(np.clip(c,0,1));A.append(a);M.append(np.full(len(V),m)); I.append(F+o); o+=len(V)
    return [np.concatenate(q) for q in(P,N,C,A,I,M)]
