# Kerudung dan rambut panjang jatuh karena gravitasi: berdiri (d) dan berbaring di bantal (b).
from gravitasi import *; from cangkang import cangkang,NR,NC; from paket import GY
def simL(V,B,BI,P,I,pin,arah,z0=None,fr=40,tegang=16,geser=4,lipat=.12,longgar=0,jarak=.003,massa=.15):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.frame_start=1; s.frame_end=fr; s.render.fps=30
    def mk(n,X,T): m=bpy.data.meshes.new(n); m.from_pydata(KE(X).tolist(),[],np.asarray(T).tolist()); m.update(); o=bpy.data.objects.new(n,m); s.collection.objects.link(o); return o
    def tubruk(o,luar): o.modifiers.new('c','COLLISION'); o.collision.thickness_outer=luar; o.collision.thickness_inner=.06; o.collision.cloth_friction=20; o.collision.damping=.7
    tubruk(mk('badan',V[:13380],BD),.003)
    if B is not None: tubruk(mk('baju',B,BI),.003)
    if z0 is not None: tubruk(mk('alas',np.array([[-1,-1.2,z0],[1,-1.2,z0],[1,1.2,z0],[-1,1.2,z0]]),[[0,1,2],[0,2,3]]),.003)
    o=mk('kain',P,I); g=o.vertex_groups.new(name='pin'); [g.add([int(i)],float(w),'REPLACE') for i,w in enumerate(pin) if w>.01]; m=o.modifiers.new('kain','CLOTH'); t=m.settings; t.quality=8; t.mass=massa; t.tension_stiffness=t.compression_stiffness=tegang; t.shear_stiffness=geser; t.bending_stiffness=lipat; t.tension_damping=t.compression_damping=6; t.bending_damping=.5; t.air_damping=1.6; t.vertex_group_mass='pin'; t.pin_stiffness=1; t.shrink_min=-longgar; k=m.collision_settings; k.use_collision=True; k.distance_min=jarak; k.collision_quality=3; k.use_self_collision=False; m.point_cache.frame_start=1; m.point_cache.frame_end=fr; s.gravity=tuple(KE(np.array([arah]))[0]*9.8)
    for f in range(1,fr+1): s.frame_set(f)
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); X=np.zeros(len(P)*3,np.float32); e.data.vertices.foreach_get('co',X); return DR(X.reshape(-1,3).astype(float))
def rapikan(V,B,BI,X,P0,pin): # haluskan kerut kecil, sisakan lipatan besar, lalu dorong keluar dari baju. Tepi wajah dikunci
    p=pin.reshape(HB,HK); lw=np.maximum(1-p,.5)[...,None].copy(); atas=p[:,0]>.5; jr=np.minimum(np.arange(HK),HK-1-np.arange(HK)); kc=np.clip((jr-1)/4,0,1); lw[atas]*=kc[None,:,None]; lw[:2]=0
    def hal(G2,n,f):
        for _ in range(n):
            L=G2.copy(); kr=np.roll(G2,1,1); kn=np.roll(G2,-1,1); kr[~atas,0]=G2[~atas,HK-2]; kn[~atas,HK-1]=G2[~atas,1]; L[1:-1]=(G2[:-2]+G2[2:]+kr[1:-1]+kn[1:-1])/4; L[-1]=(kr[-1]+kn[-1]+G2[-2]*.4)/2.4; G2=G2+(L-G2)*f*lw
        return G2
    X=hal(X.reshape(HB,HK,3).copy(),7,.5).reshape(-1,3); tb=cKDTree(B); nb=normal(B,BI); td=cKDTree(V[:13380]); nd=normal(V[:13380],BD); m=(lw.reshape(-1)>.2)
    for _ in range(4):
        for t,Q,N,j in ((tb,B,nb,.007),(td,V[:13380],nd,.006)): d,i=t.query(X[m],k=4); s=((X[m][:,None]-Q[i])*N[i]).sum(-1).max(1); a=np.clip(j-s,0,.03)*(d[:,0]<.05); X[m]+=N[i[:,0]]*a[:,None]
    return hal(X.reshape(HB,HK,3),3,.4).reshape(-1,3)
def alasKepala(V): h=V[:13380]; return float(h[h[:,1]>h[:,1].max()-.16*np.ptp(h[:,1])/1.65][:,2].min())
def kerjakan(n):
    t0=time.time(); V=bentuk(ORANG[n]); V=V-sendi(V)[0]; gy=GY[n]; k=float(np.ptp(V[:13380,1])/1.65); q=np.load(f'kain_{n}.npz'); lp=gy=='hijab'; vid,I,I2,E=topo(lp); eye=(V[SK['joints']['eye.L____head']].mean(0)+V[SK['joints']['eye.R____head']].mean(0))/2; z0=alasKepala(V)-.004; o={}
    if gy=='hijab':
        P0=kerudung(V,(naik(pakaian(V,vid,I,NB['p'],'p'),E)[:len(vid)],vid,I),len(n)+3); y=P0[:,1]; # kolom pertama dan terakhir dijahit
        a=np.arange(HB)*HK; peta=np.arange(HB*HK); peta[a+HK-1]=a; bawah=y<eye[1]-.17*k; T=np.array([[peta[i] if bawah[i] else i for i in t] for t in HI]); pin=np.clip(ss(eye[1]-.155*k,eye[1]-.115*k,y),0,1)
        for nm,arah,al in (('d',(0,-1,0),None),('b',(0,-.55,-.83),z0)):
            X=simL(V,q[nm],I2,P0,T,pin,arah,al,longgar=.0,lipat=1.6,tegang=20,geser=9,massa=.2); X[a+HK-1]=np.where(bawah[a+HK-1][:,None],X[a],X[a+HK-1]); X=rapikan(V,q[nm],I2,X,P0,pin); rt=(X[a]+X[a+HK-1])/2; w=bawah[a][:,None]; X[a]=np.where(w,rt,X[a]); X[a+HK-1]=np.where(w,rt,X[a+HK-1]); d=np.linalg.norm(X-P0,axis=1); r=~np.isfinite(X).all(1)|(d>.25); X[r]=P0[r]; o[nm]=X; print(n,'kerudung',nm,'gerak mm',round(1000*float(d[pin<.5].mean()),1),'rusak',int(r.sum()),flush=True)
    else:
        P0,e=cangkang(V,gy,benih=sum(map(ord,n)))[0]; H=V[:13380]; hd=H[(H[:,1]>eye[1]-.16*k)]; nh=normal(H,BD)[(H[:,1]>eye[1]-.16*k)]; td=cKDTree(hd); r=np.random.RandomState(5); ha=np.repeat(r.rand(NC//4),4); ha=(ha*2+np.roll(ha,1)+np.roll(ha,-1))/4; hb=r.rand(NC); X=P0.copy(); G=np.array([0,-.44,-.90]); c0=np.array([eye[0],eye[1]+.01*k,eye[2]-.085*k]); z1=z0; bantal=lambda q: z1-np.tan(.15)*(q[1]-c0[1])*1.0+.037*(1-np.exp(-((q[0]-c0[0])**2+(q[1]-c0[1])**2)/.0095)); un=lambda v: v/max(np.linalg.norm(v),1e-9)
        for m in range(NC):
            y=P0[:,m,1]; psi=abs(np.arctan2(P0[NR//3,m,0]-eye[0],P0[NR//3,m,2]-c0[2])); poni=gy!='panjang' and y.min()>eye[1]-.01*k; bt=eye[1]+(.030 if psi<1.2 else .010)*k; w=np.where(y<bt)[0]
            if poni or not len(w) or w[0]<2: continue
            a=w[0]; p=X[a-1,m].copy(); t=un(X[a-1,m]-X[a-2,m]); sx=np.sign(p[0]-eye[0]) or 1; tb=.0065+.010*ha[m]+.004*hb[m]
            for q in range(a,NR):
                ds=np.linalg.norm(P0[q,m]-P0[q-1,m])
                for u in range(4):
                    d,ii=td.query(p,k=5); N=un((nh[ii]*(1/(d+.004))[:,None]).sum(0)); zb=bantal(p); alas=p[2]<zb+tb+.004; f=G.copy()
                    if alas: f=np.array([sx*(.30+.75*ha[m])*(1 if abs(p[0]-eye[0])<.16*k else .2),-.80-.2*hb[m],0.])
                    elif d[0]<.02: f=f-N*min(f@N,0)
                    t=un(t*(.86 if alas else .70)+un(f)*(.14 if alas else .30)); p=p+t*ds/4; d,ii=td.query(p,k=4); sd=((p-hd[ii])*nh[ii]).sum(1).max()
                    if d[0]<.03 and sd<tb: p=p+nh[ii[0]]*(tb-sd)
                    zb=bantal(p)
                    if p[2]<zb+tb: p[2]=zb+tb; t[2]=max(t[2],0)
                X[q,m]=p
        for _ in range(3): L=X.copy(); L[2:-1]=(X[1:-2]+X[3:]+np.roll(X,1,1)[2:-1]+np.roll(X,-1,1)[2:-1])/4; X=X+(L-X)*.35
        qd=np.load(f'kain_{n}.npz')['d']
        if gy=='panjang': # duduk/berdiri: helai jatuh lurus, tersangkut bahu, lalu turun di dada atau punggung
            BB=np.concatenate([H,qd]); NN=np.concatenate([normal(H,BD),normal(qd,I2)]); tb2=cKDTree(BB); D=P0.copy(); G=np.array([0,-1.,0])
            for m in range(NC):
                w=np.where(P0[:,m,1]<eye[1]-.012*k)[0]; a=w[0]; p=D[a-1,m].copy(); t=un(D[a-1,m]-D[a-2,m]); az=np.arctan2(p[0]-eye[0],p[2]-c0[2]); lr=np.array([np.sin(az)*.10,0,(np.cos(az)*.10-.05)]); tb=.007+.012*ha[m]+.004*hb[m]
                for z in range(a,NR):
                    ds=np.linalg.norm(P0[z,m]-P0[z-1,m])
                    for u in range(4):
                        d,ii=tb2.query(p,k=5); N=un((NN[ii]*(1/(d+.004))[:,None]).sum(0)); f=G+lr
                        if d[0]<.028: f=f-N*min(f@N,0); f=f+np.array([np.sign(p[0]-eye[0])*.25,0,-.20 if p[2]<c0[2]+.055*k else .30])
                        if abs(p[0]-eye[0])<.062*k and p[2]>c0[2]+.02*k: f=f+np.array([(np.sign(p[0]-eye[0]) or 1)*.9,0,0])
                        t=un(t*.72+un(f)*.28); p=p+t*ds/4; d,ii=tb2.query(p,k=4); sd=((p-BB[ii])*NN[ii]).sum(1).max()
                        if d[0]<.035 and sd<tb: p=p+NN[ii[0]]*min(tb-sd,.012)
                    D[z,m]=p
            for _ in range(3): L=D.copy(); L[2:-1]=(D[1:-2]+D[3:]+np.roll(D,1,1)[2:-1]+np.roll(D,-1,1)[2:-1])/4; D=D+(L-D)*.35
            o['d']=D; print(n,'rambut d',int((~np.isfinite(D)).sum()))
        o['a']=o.get('d',P0); o['b']=X; print(n,'rambut b gerak mm',round(1000*float(np.linalg.norm(X-P0,axis=-1).mean()),1),'nan',int((~np.isfinite(X)).sum()),flush=True)
    np.savez(f'jatuh_{n}.npz',**o); print(n,'selesai',round(time.time()-t0,1),'s',flush=True)
if __name__=='__main__':
    for n in sys.argv[1:]: kerjakan(n)
