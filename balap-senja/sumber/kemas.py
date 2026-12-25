# kemas.py [bagian/dari] | gabung : pahat semua benda (bagian, dijalankan bersamaan) lalu kemas jadi satu berkas
import sys,os,json,gzip; sys.dont_write_bytecode=True; from pahat import *; import kart; KARTS=[k for k in BD if k not in('setir','tiang','pipa')]; import perabot,perabot2
# versi ringan kart dan roda untuk jarak jauh dan bayangan
for k in list(BD):
    if k in KARTS: BD[k+'_r']=[(f,lo,hi,w,m,max(26,int(res*.62)),max(24,int(tri*.24)),wf) for i,(f,lo,hi,w,m,res,tri,wf) in enumerate(BD[k]) if (k,i) not in kart.DEKAT]
KJ=os.environ.get('KERJA','/tmp/balap-kerja'); os.makedirs(KJ,exist_ok=True); O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../aset/')
if sys.argv[1]!='gabung':
    i,n=map(int,sys.argv[1].split('/')); L=[k for k in BD if len(sys.argv)<3 or k in sys.argv[2:]][i::n]; tot=0
    for k in L:
        try: P,N,C,A,I,M=kerja(k); np.savez(f'{KJ}/{k}.npz',P=P,N=N,C=C,A=A,I=I,M=M); tot+=len(I)
        except Exception as e: import traceback; print('GAGAL',k,traceback.format_exc()[-500:],flush=True)
    print('bagian',i,len(L),'benda',tot,'segitiga',flush=True)
else:
    V=[];J=[];info={};nv=ni=0
    for k in BD:
        d=np.load(f'{KJ}/{k}.npz'); P,N,C,A,I,M=[d[q] for q in 'PNCAIM']; n=len(P); h=float(np.abs(P).max()); B_=np.zeros(n,dtype=[('p','<i2',3),('m','u1'),('a','u1'),('n','i1',4),('c','u1',4)]); B_['p']=np.round(P/h*32767); B_['m']=M; B_['a']=np.round(A*255); B_['n'][:,:3]=np.round(N*127); B_['c'][:,:3]=np.round(C*255); V.append(B_.tobytes()); J.append(I.astype('<u2').tobytes()); info[k]=[ni,int(I.size),nv,round(h,5)]; nv+=n; ni+=I.size; assert n<65536
    b=b''.join(V); o=len(b); b+=b''.join(J); z=gzip.compress(b,9); open(O+'benda.bin.gz','wb').write(z); json.dump(dict(benda=info,nv=nv,ni=ni,o=o),open(O+'benda.json','w'),separators=(',',':')); print(len(info),'benda',ni//3,'segitiga',round(len(z)/1e3),'KB')
