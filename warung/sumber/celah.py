import bpy
import sys,numpy as np; from mathutils.bvhtree import BVHTree; from mathutils import Vector
i,n=int(sys.argv[1]),int(sys.argv[2]); d=np.load('hasil/kota_mentah.npz'); V,N,I=d['V'],d['N'],d['I']; b=BVHTree.FromPolygons(V.tolist(),I.tolist()); D=np.random.RandomState(1).randn(18,3); D/=np.linalg.norm(D,axis=1,keepdims=True); o=[]
for p,m in zip(V[i::n],N[i::n]):
    R=1.8 if p[2]>-58 else 5.; q=Vector(p+m*.02); K=D@m; h=0.; t=0.
    for k in range(18):
        s=K[k]; t+=abs(s); r=b.ray_cast(q,Vector(D[k] if s>0 else -D[k]),R)
        if r[0] is not None: h+=abs(s)*(1-r[3]/R)
    o.append(1-h/max(t,1e-6))
np.save(f'hasil/ao{i}.npy',np.nan_to_num(np.array(o),nan=1.))
