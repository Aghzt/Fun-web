# paket.py : kemas kota + empat tokoh jadi satu berkas biner
import numpy as np,json,gzip,sys
O='/home/user/Fun-web/kota/aset/'; buf=bytearray(); info={}
def tulis(b): 
    while len(buf)%4: buf.append(0)
    o=len(buf); buf.extend(b); return o
u8=lambda x:np.clip(np.round(np.nan_to_num(x)*255),0,255).astype(np.uint8); i8=lambda x:np.clip(np.round(np.nan_to_num(x)*127),-127,127).astype(np.int8)
d=np.load('hasil/kota.npz'); L=np.array(json.load(open('hasil/lampu.json'))); V,N,C,M,U,I,G,A=[d[k] for k in 'VNCMUIGA']
Lb=np.zeros((len(V),3))
for k in range(0,len(V),20000): # cahaya lampu menempel di permukaan sekitarnya
    P=V[k:k+20000]; q=L[None,:,:3]-(P+N[k:k+20000]*.03)[:,None]; d2=(q*q).sum(-1); n=np.maximum((q*N[k:k+20000,None]).sum(-1)/np.sqrt(d2+1e-6),0)*.8+.2; s=L[None,:,6]; w=n*s*.9/(.35+d2*1.6/np.maximum(s,.5))*np.clip(1-d2/(49*s*s),0,1); Lb[k:k+20000]=(w[...,None]*L[None,:,3:6]**2.2).sum(1)
Lb=Lb/(1+Lb)
for g,nm in enumerate(('kota','panggung','alas','untai')):
    J=I[G==g]; u,iv=np.unique(J,return_inverse=True); J=iv.reshape(-1,3); v=V[u]; c0=(v.max(0)+v.min(0))/2; h=(v.max(0)-v.min(0)).max()/2; n=len(u); B=np.zeros(n,dtype=[('p','<i2',3),('m','u1'),('a','u1'),('n','i1',4),('c','u1',4),('l','u1',4),('u','<i2',2)])
    B['p']=np.round((v-c0)/h*32767); B['m']=M[u]; B['a']=u8(A[u]); B['n'][:,:3]=i8(N[u]); B['c'][:,:3]=u8(C[u]); B['l'][:,:3]=u8(Lb[u]) if g!=2 else 0; B['u']=np.clip(np.round(U[u]*512),-32768,32767)
    info[nm]=dict(v=tulis(B.tobytes()),n=n,i=tulis(J.astype('<u4').tobytes()),ni=J.size,c=[float(x) for x in c0],h=float(h))
for nm in('dimas','laras','bram','nala'):
    for ak in('','_r'):
        d=np.load(f'hasil/{nm}{ak}.npz'); P,N,C,A,I,M,W=[d[k] for k in 'PNCAIMW']; n=len(P); B=np.zeros(n,dtype=[('p','<i2',3),('m','u1'),('a','u1'),('n','i1',4),('c','u1',4),('b','u1',4),('w','u1',4)]); B['p']=np.round((P-(0,1,0))/1.25*32767); B['m']=M[:,0]*16+M[:,1]; B['a']=u8(A); B['n'][:,:3]=i8(N); B['c'][:,:3]=u8(C); o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1); w/=w.sum(1,keepdims=True); w=np.round(w*255); w[:,0]+=255-w.sum(1); B['b']=o; B['w']=w
        info[nm+ak]=dict(v=tulis(B.tobytes()),n=n,i=tulis(I.astype('<u4').tobytes()),ni=I.size)
info['lampu']=[[round(float(x),3) for x in q] for q in L]
open(O+'kota.bin.gz','wb').write(gzip.compress(bytes(buf),9)); json.dump(info,open(O+'kota.json','w'),separators=(',',':')); print('segitiga',{k:v['ni']//3 for k,v in info.items() if k!='lampu'},'ukuran',round(len(buf)/1e6,2),'MB, gz',round(len(gzip.compress(bytes(buf),6))/1e6,2),'MB')
