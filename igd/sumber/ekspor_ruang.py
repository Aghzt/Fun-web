import numpy as np, json, gzip, os
from scipy.ndimage import gaussian_filter, distance_transform_edt
from PIL import Image
from alat import aoTitik, unik, SEMUA
OUT='../aset/'; buf=bytearray(); H={'statis':{},'alat':{}}
def tulis(a,t):
    while len(buf)%4: buf.append(0)
    o=len(buf); a=np.ascontiguousarray(a,dtype=t); buf.extend(a.tobytes()); return [o,int(a.size),{'<u2':'u16','<i2':'i16','u1':'u8','i1':'i8','<u4':'u32'}[t]]
def paket(V,N,C,K,U,L=None,ao=False):
    cols=[(V,4000),(N,100),(C,255),(K[:,None],1),(U,4000)]+([(L,20000)] if L is not None else []); i,inv=unik(cols); V,N,C,K,U=V[i],N[i],C[i],K[i],U[i]; d=dict(n=len(V),p=tulis(np.round(V*4000),'<i2'),nr=tulis(np.round(N*127),'i1'),c=tulis(np.round(np.clip(C,0,1)*255),'u1'),k=tulis(K,'u1'),uv=tulis(np.round(np.clip(U,0,1)*65535),'<u2'),i=tulis(inv,'<u4' if len(V)>65535 else '<u2'))
    if L is not None: d['lm']=tulis(np.round(np.clip(L[i],0,1)*65535),'<u2')
    if ao: d['ao']=tulis(np.round(aoTitik(V,N,inv,jarak=.35,n=48)*255),'u1')
    return d
s=np.load('statis.npz'); s={k:s[k] for k in s.files}; T=s['V'].reshape(-1,3,3); kt=s['K'].reshape(-1,3)[:,0]; ct=s['C'].reshape(-1,3,4)[:,0]; daun=np.abs(ct[:,:3]-np.array([0x4f,0x8a,0x45])/255).max(1)<.02; logam=(kt==5); atas=(T[...,1].min(1)>2.95)|(logam&(T[...,1].min(1)>2.401)); g=np.where(atas,2,np.where((kt==4)|daun,1,0)); o=np.argsort(g,kind='stable'); s={k:v.reshape(-1,3,*v.shape[1:])[o].reshape(v.shape) for k,v in s.items()}
H['statis']=paket(s['V'],s['N'],s['C'],s['K'],s['U'],s['L']); H['statis']['bagian']=[int((g==i).sum()*3) for i in range(3)]
for k in SEMUA: d=np.load(f'alat_{k}.npz'); H['alat'][k]=paket(d['V'],d['N'],d['C'],d['K'],d['U'],ao=True); print(k,H['alat'][k]['n'],H['alat'][k]['i'][1]//3)
from pemulus import halus
a=np.load('lm.npy').astype(np.float32); isi=a.max(-1)>1e-6; a=halus(a,isi.astype(np.float32),4); idx=distance_transform_edt(~isi,return_distances=False,return_indices=True); a=a[idx[0],idx[1]]; print('persentil',[round(float(np.percentile(a[isi],q)),3) for q in(5,25,50,75,90,97)]); mx=float(np.percentile(a[isi],96)); H['lmMaks']=mx; q=np.sqrt(np.clip(a/mx,0,1)); r=np.random.RandomState(0); q=q+(r.rand(*q.shape[:2],1)-.5)/255; Image.fromarray((np.clip(q[::-1],0,1)*255+.5).astype(np.uint8)).save(OUT+'cahaya.jpg',quality=91,subsampling=0,optimize=True); print('lm KB',os.path.getsize(OUT+'cahaya.jpg')//1024,'maks',mx)
open(OUT+'ruang.bin.gz','wb').write(gzip.compress(bytes(buf),9,mtime=0)); json.dump(H,open(OUT+'ruang.json','w'),separators=(',',':')); print('ruang KB',os.path.getsize(OUT+'ruang.bin.gz')//1024,'v',H['statis']['n'])
