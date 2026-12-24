# Mengemas rumah: rumah.bin.gz + rumah.json + 3 lightmap abu-abu
import numpy as np, json, gzip, os, sys
sys.path.insert(0,'/tmp/claude-0/s/855556886586/scratchpad/igd3')
from scipy.ndimage import distance_transform_edt
from PIL import Image
OUT='/home/user/Fun-web/kos/aset/'; os.makedirs(OUT,exist_ok=True); buf=bytearray(); H={'zona':json.load(open('zona.json')),'benda':{}}; NZ=17
def tulis(a,t):
    while len(buf)%4: buf.append(0)
    o=len(buf); a=np.ascontiguousarray(a,dtype=t); buf.extend(a.tobytes()); return [o,int(a.size),{'<u2':'u16','<i2':'i16','u1':'u8','i1':'i8','<u4':'u32'}[t]]
def paket(d,ao=None):
    V,N,L=d['V'],d['N'],d['L']; uv=np.where((L==34)[:,None],d['D']*30000,d['T']*1500); uv=np.where((L==34)[:,None],uv,(uv+30000)%60000-30000) if 0 else uv
    # koordinat tekstur bahan diperkecil ke rentang i16 (kelipatan 6 m aman untuk semua ubin)
    T=d['T'].reshape(-1,3,2); g=np.floor(T.min(1,keepdims=True)/36)*36; T=(T-g).reshape(-1,2); uv=np.where((L==34)[:,None],d['D']*30000,np.clip((T-18)*1500,-32000,32000))
    q=[np.round(V*1500),np.round(N*100),np.round(uv),d['Z'][:,None],L[:,None],d['C']]+([np.round(d['M']*65535)] if 'M' in d else []); k=np.concatenate(q,1).astype(np.int64); _,i,inv=np.unique(k,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1)
    # urutkan titik menurut pemakaian pertama supaya padat
    urut=np.full(len(i),-1); _,fi=np.unique(inv,return_index=True); r=np.argsort(fi); baru=np.empty(len(i),int); baru[r]=np.arange(len(i)); inv=baru[inv]; i=i[r]
    o=dict(n=len(i),p=tulis(np.round(V[i]*1500),'<i2'),nr=tulis(np.round(N[i]*127),'i1'),uv=tulis(np.round(uv[i]),'<i2'),z=tulis(d['Z'][i],'u1'),l=tulis(L[i],'u1'),c=tulis(d['C'][i],'u1'),i=tulis(inv,'<u4' if len(i)>65535 else '<u2'))
    if 'M' in d: o['lm']=tulis(np.round(np.clip(d['M'][i],0,1)*65535),'<u2')
    if ao is not None: o['ao']=tulis(np.round(ao(V[i],N[i],inv)*255),'u1')
    return o,i,inv
s=np.load('statis.npz'); s={k:s[k] for k in s.files}; z=s['Z'].reshape(-1,3)[:,0]; tr=(s['L'].reshape(-1,3)[:,0]==32); kunci=np.where(tr,NZ+z,z); o=np.argsort(kunci,kind='stable'); s={k:v.reshape(-1,3,*v.shape[1:])[o].reshape(v.shape) for k,v in s.items()}; kunci=kunci[o]
H['statis'],i,inv=paket(s); H['statis']['bagian']=[[int(np.searchsorted(kunci,k)*3),int((kunci==k).sum()*3)] for k in range(NZ*2)]; Vt=s['V'].reshape(-1,3,3); H['statis']['kotak']=[[round(float(x),2) for x in (*Vt[kunci%NZ==k].reshape(-1,3).min(0),*Vt[kunci%NZ==k].reshape(-1,3).max(0))] for k in range(NZ)]
print('titik',H['statis']['n'],'segitiga',len(kunci),'zona',[int((kunci==k).sum()) for k in range(NZ)])
import bpy; from mathutils import Vector; import math; from alat import aoTitik
for f in sorted(os.listdir('.')):
    if f.startswith('benda_') and f.endswith('.npz'): d=np.load(f); d={k:d[k] for k in d.files}; H['benda'][f[6:-4]],_,_=paket(d,lambda V,N,I:aoTitik(V,N,I,jarak=.25,n=32,lantai=False))
H['tabrak']=json.load(open('tabrak.json'))
# lightmap
a=np.load('lm.npy').astype(np.float32); UK=a.shape[0]; isi=a.max(-1)>1e-7; from pemulus import halus; a=halus(a,isi.astype(np.float32),3,.20); idx=distance_transform_edt(~isi,return_distances=False,return_indices=True); a=a[idx[0],idx[1]]; mx=[float(np.percentile(a[...,c][isi],99.3)) for c in range(3)]; H['maks']=[round(m,4) for m in mx]; r=np.random.RandomState(0)
for c,n in enumerate('mun'): # m bulan, u umum, n kamar
    q=np.sqrt(np.clip(a[...,c]/mx[c],0,1)); q=q+(r.rand(UK,UK)-.5)/255; Image.fromarray((np.clip(q[::-1],0,1)*255+.5).astype(np.uint8),'L').save(OUT+f'cahaya_{n}.jpg',quality=86,optimize=True)
# titik cahaya (probe): rata-rata lightmap permukaan sekitar, 0.5 m, dua lantai
pus=s['V'].reshape(-1,3,3).mean(1); lt=s['M'].reshape(-1,3,2).mean(1); L3=a[np.clip((lt[:,1]*UK).astype(int),0,UK-1),np.clip((lt[:,0]*UK).astype(int),0,UK-1)]; e1=s['V'].reshape(-1,3,3); ar=np.linalg.norm(np.cross(e1[:,1]-e1[:,0],e1[:,2]-e1[:,0]),axis=1)/2; ok=(ar>.0004)&~tr[o]; 
# segitiga besar diambil beberapa titik
P=[];C=[];B=[]; rr=np.random.RandomState(1)
for t in np.where(ok)[0]:
    k=int(min(60,max(1,ar[t]/.06))); w=rr.dirichlet((1,1,1),k); p=w@e1[t]; m=w@s['M'].reshape(-1,3,2)[t]; P.append(p); C.append(a[np.clip((m[:,1]*UK).astype(int),0,UK-1),np.clip((m[:,0]*UK).astype(int),0,UK-1)]); B.append(np.full(k,ar[t]/k))
P=np.concatenate(P);C=np.concatenate(C);B=np.concatenate(B); from scipy.spatial import cKDTree; tk=cKDTree(P); nx,nz=21,53; G=np.zeros((2,nz,nx,3))
for l,y in enumerate((1.1,4.3)):
    for j in range(nz):
        for i2 in range(nx):
            p=np.array([-5+i2*.5,y,-12.5+j*.5]); p[0]=np.clip(p[0],-4.7,4.7); k=tk.query_ball_point(p,1.5)
            if k: d=np.linalg.norm(P[k]-p,axis=1); w=B[k]/(.15+d*d); G[l,j,i2]=(C[k]*w[:,None]).sum(0)/w.sum()
H['probe']=dict(nx=nx,nz=nz,d=tulis(np.round(np.sqrt(np.clip(G/np.array(mx),0,1))*255),'u1'))
open(OUT+'rumah.bin.gz','wb').write(gzip.compress(bytes(buf),9,mtime=0)); json.dump(H,open(OUT+'rumah.json','w'),separators=(',',':')); print({f:os.path.getsize(OUT+f)//1024 for f in sorted(os.listdir(OUT))},'maks',mx)
