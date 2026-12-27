# kemas.py tokoh|benda : kemas tokoh baru (dari KERJA/hasil/*.npz) dan benda pinjaman Pulang Kampung ke ../aset/
import numpy as np,json,gzip,glob,os,sys
D=os.path.dirname(os.path.abspath(__file__)); O=os.path.join(D,'../aset/'); K=os.environ.get('KERJA','.'); PK=os.path.join(D,'../../pulang-kampung/aset/')
u8=lambda x:np.clip(np.round(np.nan_to_num(x)*255),0,255).astype(np.uint8); i8=lambda x:np.clip(np.round(np.nan_to_num(x)*127),-127,127).astype(np.int8)
def tulis(b,B):
    while len(B)%4: B.append(0)
    o=len(B); B.extend(b); return o
if 'tokoh' in sys.argv:
    T={}
    for nm in ['bapak','ibu','gita']:
        b=bytearray(); q={}
        for ak in('','_r'):
            d=np.load(f'{K}/hasil/{nm}{ak}.npz'); P,N,C,A,I,M,W=[d[k] for k in 'PNCAIMW']; n=len(P); B=np.zeros(n,dtype=[('p','<i2',3),('m','u1'),('a','u1'),('n','i1',4),('c','u1',4),('b','u1',4),('w','u1',4)]); B['p']=np.round((P-(0,1,0))/1.25*32767); B['m']=M[:,0]*16+M[:,1]; B['a']=u8(A); B['n'][:,:3]=i8(N); B['c'][:,:3]=u8(C); o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1); w/=w.sum(1,keepdims=True); w=np.round(w*255); w[:,0]+=255-w.sum(1); B['b']=o; B['w']=w; o=tulis(B.tobytes(),b); assert n<65536; i=tulis(I.astype('<u2').tobytes(),b); q[ak or 'p']=[o,n,i,2,int(I.size)]
        z=gzip.compress(bytes(b),9); open(O+nm+'.bin.gz','wb').write(z); T[nm]={**q,'besar':len(z)}
    json.dump(T,open(O+'tokoh.json','w'),separators=(',',':')); print('tokoh',{k:v['besar']//1000 for k,v in T.items()},'KB')
if 'benda' in sys.argv: # ambil sebagian benda Pulang Kampung supaya unduhannya kecil
    AMBIL=open(os.path.join(D,'pinjam.txt')).read().split(); J=json.load(open(PK+'benda.json')); b=gzip.open(PK+'benda.bin.gz').read(); V=np.frombuffer(b,np.uint8,J['nv']*16,0).reshape(-1,16); I=np.frombuffer(b,'<u2',J['ni'],J['o']); H={}; VV=[];II=[];nv=ni=0
    for n in AMBIL:
        for k in(n,n+'_r'):
            q=J['benda'].get(k)
            if q is None: 
                if k==n: print('tidak ada',n)
                continue
            i=I[q[0]:q[0]+q[1]]; m=int(i.max())+1; VV.append(V[q[2]:q[2]+m]); II.append(i); H[k]=[ni,q[1],nv]+q[3:]; ni+=len(i); nv+=m
    for f in sorted(glob.glob(f'{K}/benda/*.npz')): # kendaraan dan benda jalan yang baru
        k=os.path.basename(f)[:-4]; d=np.load(f); P,N,C,A,i,M=[d[q] for q in 'PNCAIM']; h=float(np.abs(P).max()); r=np.zeros(len(P),dtype=[('p','<i2',3),('m','u1'),('a','u1'),('n','i1',4),('c','u1',4)]); r['p']=np.round(P/h*32767); r['m']=M; r['a']=u8(A); r['n'][:,:3]=i8(N); r['c'][:,:3]=u8(C); assert len(P)<65536; VV.append(np.frombuffer(r.tobytes(),np.uint8).reshape(-1,16)); II.append(i.reshape(-1).astype('<u2')); H[k]=[ni,int(i.size),nv,round(h,5),[round(float(x),3) for x in P.min(0)],[round(float(x),3) for x in P.max(0)]]; ni+=int(i.size); nv+=len(P)
    v=np.concatenate(VV).tobytes(); x=np.concatenate(II).astype('<u2').tobytes(); pad=b'\0'*((4-len(v)%4)%4); z=gzip.compress(v+pad+x,9); open(O+'benda.bin.gz','wb').write(z); d=np.load(f'{K}/benda/motor.npz'); P,N=d['P'],d['N']; r=np.random.default_rng(4); T=[]
    for i in r.permutation(len(P)): # titik di badan motor untuk lumpur dan busa
        p,n=P[i],N[i]
        if p[1]<.22 or n[1]<-.35 or p[1]>1.02: continue
        if all(np.linalg.norm(p-q[0])>.13 for q in T): T.append((p,n))
        if len(T)>=70: break
    tm=[[round(float(x),3) for x in (*p,*n)] for p,n in T]; json.dump(dict(nv=nv,ni=ni,o=len(v)+len(pad),titikMotor=tm,benda=H),open(O+'benda.json','w'),separators=(',',':')); print('benda',len(H),round(len(z)/1e6,2),'MB')
