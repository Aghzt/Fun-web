# kemas model menjadi aset/raga.bin.gz
import numpy as np, pickle, json, gzip, trimesh, struct, sys
from scipy.spatial import cKDTree
import fast_simplification as fs
P,A,B=pickle.load(open('hasil/olahan.pkl','rb')); K=lambda v: np.stack([v[:,0],v[:,2],-v[:,1]],1)/100.
URUT=['rangka','otot','jantung','napas','cerna','kemih','saraf','hormon']; ix=sorted(range(len(P)),key=lambda i:(URUT.index(B[P[i][0]]['sis']),B[P[i][0]]['lapis'],list(B).index(P[i][0]) if P[i][0] in B else 999,P[i][1]))
# cangkang: kepala dirapatkan sebelum disederhanakan
D=np.load('hasil/cangkang_penuh.npz'); v,f=D['v'],D['f']; c=np.array([0,-110,1420.]); s=1+1.5*np.clip((v[:,2]-1395)/70,0,1)*np.clip((-60-v[:,1])/60+.35,.25,1); w=c+(v-c)*s[:,None]; q,g=fs.simplify(w.astype(np.float32),f.astype(np.int32),target_count=30000); _,i=cKDTree(w).query(q); kv=v[i]; kn=np.array(trimesh.Trimesh(v,f,process=False).vertex_normals)[i]; u,j=np.unique(kv.round(4),axis=0,return_inverse=True); 
L=[K(P[i][3]) for i in ix]+[K(kv)]; lo=np.min([a.min(0) for a in L],0)-.05; hi=np.max([a.max(0) for a in L],0)+.05; m=max(abs(lo[0]),abs(hi[0]))+.05; lo[0],hi[0]=-m,m; uk=hi-lo; Q=lambda v: np.clip(np.round((v-lo)/uk*65535),0,65535).astype('<u2'); I8=lambda n: np.clip(np.round(n*127),-127,127).astype('i1')
def rapi(v,f): # urutkan titik menurut pemakaian supaya kompresinya baik
    # urutkan segitiga menurut letak
    c=v[f].mean(1); k=np.lexsort((c[:,0].round(0),c[:,1].round(1))); f=f[k]; o=np.full(len(v),-1); fl=f.ravel(); _,p=np.unique(fl,return_index=True); ur=fl[np.sort(p)]; o[ur]=np.arange(len(ur)); return ur,o[f]
PH=[];PV=[];NV=[];SV=[];FV=[];vo=fo=0
for i in ix:
    id,sd,ba,V,F,nr,se,ct,x0=P[i]; V=K(V); nr=np.nan_to_num(nr); nr=np.stack([nr[:,0],nr[:,2],-nr[:,1]],1); se=np.nan_to_num(np.stack([se[:,0],se[:,2],-se[:,1]],1)); ur,F=rapi(V,F); V,nr,se=V[ur],nr[ur],se[ur]; a=A[i][ur]; ct=np.nan_to_num(ct)[ur]; b=B[id]; h=dict(id=id,i=sd,s=b['sis'],l=b['lapis'],b=ba,nv=len(V),nf=len(F),vo=vo,fo=fo)
    if x0 is not None: h['x0']=round(x0/100,5)
    assert len(V)<65536,id; PH.append(h); PV.append(Q(V)); NV.append(np.hstack([I8(nr),I8(a*2-1)[:,None]])); SV.append(np.hstack([I8(se),I8(ct*2-1)[:,None]])); FV.append(F.astype('<u2')); vo+=len(V); fo+=len(F)
kv=K(kv); kn=np.stack([kn[:,0],kn[:,2],-kn[:,1]],1); ur,g=rapi(kv,g); kv,kn=kv[ur],kn[ur]
H=json.dumps(dict(lo=[round(float(x),5) for x in lo],uk=[round(float(x),5) for x in uk],nv=vo,nf=fo,p=PH,kaca=dict(nv=len(kv),nf=len(g))),separators=(',',':')).encode(); o=struct.pack('<I',len(H))+H
def tambah(o,b): o+=b'\0'*(-len(o)%4); return o+b
o=tambah(o,np.vstack(PV).tobytes()); o=tambah(o,np.vstack(NV).astype('i1').tobytes()); o+=np.vstack(SV).astype('i1').tobytes(); o+=np.vstack(FV).tobytes(); o=tambah(o,Q(kv).tobytes()); o=tambah(o,np.hstack([I8(kn),np.zeros((len(kn),1),'i1')]).astype('i1').tobytes()); o+=g.astype('<u2').tobytes()
z=gzip.compress(o,9,mtime=0); open(sys.argv[1],'wb').write(z); print('bagian',len(PH),'titik',vo,'segitiga',fo,'mentah %.1f MB gz %.2f MB'%(len(o)/1e6,len(z)/1e6))
S={}
for h in PH: S.setdefault(h['s'],[0,0]); S[h['s']][0]+=h['nf']; S[h['s']][1]+=1
print(S); json.dump({h['id']:0 for h in PH},open('hasil/id.json','w'))
