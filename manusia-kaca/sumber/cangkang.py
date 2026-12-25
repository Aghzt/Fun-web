# cangkang kaca: permukaan luar kulit, dihaluskan jadi manekin polos
import numpy as np, trimesh, fast_simplification as fs
from scipy import ndimage as nd
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
from muat import *; from lihat import *
v,f=stl('FMA7163'); h=3.; lo=v.min(0)-33; hi=v.max(0)+33; g=np.ceil((hi-lo)/h).astype(int); O=np.zeros(g,bool)
T=v[f]; # sampel permukaan
for a in np.linspace(0,1,4):
    for b in np.linspace(0,1-a,4): p=T[:,0]*a+T[:,1]*b+T[:,2]*(1-a-b); i=((p-lo)/h).astype(int); O[i[:,0],i[:,1],i[:,2]]=1
O1=nd.binary_dilation(O,iterations=1); L1,_=nd.label(~O1); halus_=nd.binary_erosion(L1!=L1[0,0,0],iterations=1)
S3=nd.generate_binary_structure(3,1); O4=nd.distance_transform_edt(~O)<4.2; L,n=nd.label(~O4); D=L!=L[0,0,0]; D=nd.distance_transform_edt(D)>4.2-.6; D=nd.binary_fill_holes(D)
X=lambda ax,n: lo[ax]+(np.arange(n)+.5)*h
x,y,z=np.meshgrid(X(0,g[0]),X(1,g[1]),X(2,g[2]),indexing='ij')
tangan=((abs(x+.5)>212)&(z<905))|((z<48)&(y<-140))|((abs(x+.5)>74)&(z>1475)&(z<1552)); D=np.where(tangan,D&halus_,D)
zs=X(2,g[2]); ax=X(0,g[0]); ys=X(1,g[1]); sam=(abs(abs(ax+.5)-54)<6); yf=np.array([np.median([ys[np.argmax(D[i,:,k])] if D[i,:,k].any() else np.nan for i in np.where(sam)[0]]) for k in range(g[2])]); yf=nd.gaussian_filter1d(np.nan_to_num(yf,nan=0),4)
YF=yf[None,None,:]; bul=74-np.sqrt(np.clip(74**2-(np.clip(68-abs(x+.5),0,68))**2,0,None)); w=np.clip((806-z)/52,0,1); w=w*w*(3-2*w); garis=YF+(4*np.clip(1-abs(x+.5)/50,0,1)+3)*(1-w)+bul*w; D&=~((abs(x+.5)<52)&(z>640)&(z<858)&(y<garis)); D&=~((abs(x+.5)<3.2)&(z>520)&(z<748))
P=nd.gaussian_filter(D.astype(np.float32),1.15); V,F,_,_=marching_cubes(P,.5); V=V*h+lo+h/2
m=trimesh.Trimesh(V,F,process=False); c=m.split(only_watertight=False); m=max(c,key=lambda q:len(q.faces)); V,F=np.array(m.vertices),np.array(m.faces); print('mc',len(V),len(F))
# tempelkan ke kulit asli kecuali pangkal paha dan dada
tr=cKDTree(v); d,i=tr.query(V,k=1); N=trimesh.Trimesh(v,f,process=False).vertex_normals; lepas=((abs(V[:,0]+.5)<62)&(V[:,2]>650)&(V[:,2]<885)&(V[:,1]<-40)); 
nip=np.array([[s*92-.5,0,1238] for s in(1,-1)]); 
Vm=trimesh.Trimesh(V,F,process=False).vertex_normals; q=v[i]; kepala=V[:,2]>1430; muka=kepala&(V[:,1]<-118)&(V[:,2]<1562)&(abs(V[:,0])<62); ok=(d<7)&~lepas&(~kepala|muka)&((N[i]*Vm).sum(1)>.35); sj=np.where(ok,np.clip(((q-V)*Vm).sum(1),-4.5,4.5),0)
import scipy.sparse as sp
E=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); E=np.vstack([E,E[:,::-1]]); A=sp.csr_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(len(V),)*2); A.data[:]=1; W=sp.diags(1/np.maximum(1,np.asarray(A.sum(1)).ravel()))@A

for k in range(5): sj=.4*sj+.6*(W@sj)
V2=V+Vm*sj[:,None]
kep=(kepala&(V[:,1]<-128)&(V[:,2]<1556)&(abs(V[:,0])<56))|(V2[:,2]<40); tg=(abs(V2[:,0])>215)
for k in range(44):
    lam=np.where(lepas,.55,np.where(kep,.12 if k<6 else 0,np.where(tg,.4 if k<10 else 0,.55)))[:,None]; V2=V2+lam*(W@V2-V2); V2=V2-lam*.93*(W@V2-V2)
for k in range(60): 
    lam=np.where(lepas,.6,0)[:,None]; V2=V2+lam*(W@V2-V2)
ch=(abs(abs(V2[:,0]+.5)-92)<22)&(V2[:,2]>1205)&(V2[:,2]<1262)&(V2[:,1]<-130)
for k in range(70): V2=V2+np.where(ch,.6,0)[:,None]*(W@V2-V2)
np.savez('hasil/cangkang_penuh.npz',v=V2,f=F); vs,fc=fs.simplify(V2.astype(np.float32),F.astype(np.int32),target_count=30000); np.savez('hasil/cangkang.npz',v=vs,f=fc); print('kaca',len(vs),len(fc))
M=[(vs,fc,(.6,.8,.85)),(*stl('FMA52780'),(.7,.85,.9))]; jajar([foto(M,'depan',800),foto(M,'kanan',800),foto(M,'belakang',800),foto(M,'depan',500,((-110,1420),(110,1650))),foto(M,'depan',500,((-130,650),(130,900)))],'p9.jpg',800)
