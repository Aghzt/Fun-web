# paket.py : satukan model dan medan ke drone/aset
import numpy as np, gzip, json, glob, os, shutil
O='/home/user/Fun-web/drone/aset/'; os.makedirs(O,exist_ok=True); buf=bytearray(); J={}; tt=0; tv=0
def taruh(a):
    global buf
    while len(buf)%4: buf+=b'\0'
    o=len(buf); buf+=a.tobytes(); return o
for f in sorted(glob.glob('hasil/*.npz')):
    d=np.load(f); nm=os.path.basename(f)[:-4]; n=len(d['nama']); mx=max(np.abs(d[f'P{i}_0']).max() for i in range(n)); sk=float(mx/32700); lo=np.min([d[f'P{i}_0'].min(0) for i in range(n)],0); hi=np.max([d[f'P{i}_0'].max(0) for i in range(n)],0); L=[]
    for i in range(n):
        b=dict(n=str(d['nama'][i]),p=[round(float(v),4) for v in d[f'piv{i}']],l=[])
        for l in range(int(d[f'nl{i}'])):
            P,N,C,X,I=(d[f'{k}{i}_{l}'] for k in 'PNCXI'); 
            if len(I)==0: b['l'].append(b['l'][-1]); continue
            v=np.zeros(len(P),dtype=[('p','<i2',3),('q','<i2'),('n','i1',4),('c','u1',4),('m','u1',4)]); v['p']=np.clip(np.round(P/sk),-32767,32767); v['n'][:,:3]=np.round(np.clip(np.nan_to_num(N),-1,1)*31)*4; v['c'][:,:3]=C; v['c'][:,3]=X[:,0]; v['m'][:,0]=X[:,1]; v['m'][:,1]=X[:,2]
            # urutkan titik sesuai pemakaian agar padat saat dikompres
            u,ix=np.unique(I.ravel(),return_index=True); ur=u[np.argsort(ix)]; mp=np.zeros(len(P),int); mp[ur]=np.arange(len(ur)); v=v[ur]; I2=mp[I].astype('<u2'); assert len(v)<65536; b['l'].append([taruh(v),len(v),taruh(I2),int(I2.size)]); tt+=len(I2) if l==0 else 0; tv+=len(v)
        L.append(b)
    J[nm]=dict(s=sk,b=[[round(float(x),3) for x in lo],[round(float(x),3) for x in hi]],g=L)
z=gzip.compress(bytes(buf),9); open(O+'model.bin.gz','wb').write(z); json.dump(J,open(O+'model.json','w'),separators=(',',':')); print('model',len(J),'segitiga',tt,'titik',tv,'KB',len(buf)//1024,'->',len(z)//1024,'json',os.path.getsize(O+'model.json')//1024)
for nm in('ladang','gunung','pesisir','gurun'):
    if not os.path.exists(f'medan/{nm}.npz'): continue
    d=np.load(f'medan/{nm}.npz'); z=gzip.compress(d['hi'].tobytes()+d['lo'].tobytes()+d['pohon'].tobytes(),9); open(O+f'{nm}.bin.gz','wb').write(z); [shutil.copy(f'medan/{nm}{x}',O) for x in('.json','_warna.webp','_topeng.webp')]; print(nm,'KB',len(z)//1024)
