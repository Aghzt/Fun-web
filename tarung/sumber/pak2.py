# pak2.py : kemas dunia (kota, arena, benda) dan tiap petarung jadi berkas terpisah
import numpy as np,json,gzip,glob,os,sys
O='/home/user/Fun-web/tarung/aset/'; WH='../warung/hasil/'; buf=bytearray(); info={'statis':{},'benda':{}}
def tulis(b,B=None):
    B=buf if B is None else B
    while len(B)%4: B.append(0)
    o=len(B); B.extend(b); return o
def idx(I,n,B=None): return (tulis(I.astype('<u2').tobytes(),B),2) if n<65536 else (tulis(I.astype('<u4').tobytes(),B),4)
u8=lambda x:np.clip(np.round(np.nan_to_num(x)*255),0,255).astype(np.uint8); i8=lambda x:np.clip(np.round(np.nan_to_num(x)*127),-127,127).astype(np.int8)
ID=['dimas','laras','bram','nala','sekar','bima','ratih','jo','caca','rani','oyen','biru','doksen','asmara','bulan','boni','silang']
if 'dunia' in sys.argv:
    d=np.load('hasil/kota.npz'); LL=json.load(open('hasil/lampu.json')); L=np.array([q[:7] for q in LL]); LG=[q[7] for q in LL]; NG=json.load(open('hasil/grup.json')); V,N,C,M,U,I,G,A=[d[k] for k in 'VNCMUIGA']; Lb=np.zeros((len(V),3)); gv=np.zeros(len(V),int); [gv.__setitem__(I[:,j],G) for j in range(3)]
    for g,k in NG.items():
        q=np.where(gv==k)[0]; l=L[np.array([x==g for x in LG])] if any(x==g for x in LG) else L[:0]
        if not len(l): continue
        for a in range(0,len(q),20000):
            qq=q[a:a+20000]; P=V[qq]; w=l[None,:,:3]-(P+N[qq]*.03)[:,None]; d2=(w*w).sum(-1); n=np.maximum((w*N[qq][:,None]).sum(-1)/np.sqrt(d2+1e-6),0)*.8+.2; s=l[None,:,6]; w=n*s*.9/(.35+d2*1.6/np.maximum(s,.5))*np.clip(1-d2/(49*s*s),0,1); Lb[qq]=(w[...,None]*l[None,:,3:6]**2.2).sum(1)
    Lb=Lb/(1+Lb)
    for g,k in NG.items():
        J=I[G==k]; u,iv=np.unique(J,return_inverse=True); J=iv.reshape(-1,3); v=V[u]; c0=(v.max(0)+v.min(0))/2; h=(v.max(0)-v.min(0)).max()/2; n=len(u); B=np.zeros(n,dtype=[('p','<i2',3),('m','u1'),('a','u1'),('n','i1',4),('c','u1',4),('l','u1',4),('u','<i2',2)])
        B['p']=np.round((v-c0)/h*32767); B['m']=M[u]; B['a']=u8(A[u]); B['n'][:,:3]=i8(N[u]); B['c'][:,:3]=u8(C[u]); B['l'][:,:3]=u8(Lb[u]); B['u']=np.clip(np.round(U[u]*512),-32768,32767); o=tulis(B.tobytes()); i=idx(J,n); info['statis'][g]=dict(v=o,n=n,i=i[0],b=i[1],ni=J.size,c=[round(float(x),5) for x in c0],h=round(float(h),6))
    BB=[];JJ=[];nv=ni=0; F=sorted(glob.glob('hasil/b_*.npz'))+[WH+f'b_{k}.npz' for k in('ikan','nampan','piring','wajan','cabai','koin','bangku','telurceplok','nasigoreng','tusuksate','pisanggoreng','gelas','mangkok','udang','h_boni','h_bulu','sambal','jeruk','lontong')]
    for f in F:
        if not os.path.exists(f): print('tidak ada',f); continue
        nm=os.path.basename(f)[2:-4]; d=np.load(f); P,N,C,A,I,M=[d[k] for k in 'PNCAIM']; n=len(P); h=float(np.abs(P).max()); B=np.zeros(n,dtype=[('p','<i2',3),('m','u1'),('a','u1'),('n','i1',4),('c','u1',4)]); B['p']=np.round(P/h*32767); B['m']=M[:,0]*16+M[:,1]; B['a']=u8(A); B['n'][:,:3]=i8(N); B['c'][:,:3]=u8(C); assert n<65536; info['benda'][nm]=[ni,int(I.size),nv,round(h,6),[round(float(x),3) for x in P.min(0)],[round(float(x),3) for x in P.max(0)]]; BB.append(B.tobytes()); JJ.append(I.astype('<u2').tobytes()); nv+=n; ni+=int(I.size)
    info['bendaV']=tulis(b''.join(BB)); info['bendaN']=nv; info['bendaI']=tulis(b''.join(JJ)); info['bendaNI']=ni; info['lampu']=[[round(float(x),3) for x in q]+[g] for q,g in zip(L,LG)]
    z=gzip.compress(bytes(buf),9); open(O+'dunia.bin.gz','wb').write(z); info['besar']=len(z); json.dump(info,open(O+'dunia.json','w'),separators=(',',':')); print('dunia',round(len(z)/1e6,2),'MB',{k:v['ni']//3 for k,v in info['statis'].items()},'benda',len(info['benda']),ni//3)
if 'tokoh' in sys.argv:
    T={}; tot=0
    for nm in ID:
        b=bytearray(); q={}
        for ak in('','_r'):
            d=np.load(f'{WH}{nm}{ak}.npz'); P,N,C,A,I,M,W=[d[k] for k in 'PNCAIMW']; n=len(P); B=np.zeros(n,dtype=[('p','<i2',3),('m','u1'),('a','u1'),('n','i1',4),('c','u1',4),('b','u1',4),('w','u1',4)]); B['p']=np.round((P-(0,1,0))/1.25*32767); B['m']=M[:,0]*16+M[:,1]; B['a']=u8(A); B['n'][:,:3]=i8(N); B['c'][:,:3]=u8(C); o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1); w/=w.sum(1,keepdims=True); w=np.round(w*255); w[:,0]+=255-w.sum(1); B['b']=o; B['w']=w; o=tulis(B.tobytes(),b); i=idx(I,n,b); q[ak or 'p']=[o,n,i[0],i[1],int(I.size)]
        z=gzip.compress(bytes(b),9); open(O+nm+'.bin.gz','wb').write(z); T[nm]={**q,'besar':len(z)}; tot+=len(z)
    json.dump(T,open(O+'tokoh.json','w'),separators=(',',':')); print('tokoh',round(tot/1e6,2),'MB',{k:round(v['besar']/1e3) for k,v in T.items()})
