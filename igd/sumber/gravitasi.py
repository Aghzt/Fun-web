# Baju jatuh karena gravitasi: simulasi kain Blender di badan tiap orang, posisi berdiri dan berbaring.
from ekspor import *
import bpy,time
def halus(n,I): # tiap segitiga jadi empat; titik baru di tengah rusuk
    E={}; N=[]
    def tg(a,b):
        k=(min(a,b),max(a,b))
        if k not in E: E[k]=n+len(E)
        return E[k]
    for a,b,c in I: x,y,z=tg(a,b),tg(b,c),tg(c,a); N+=[(a,x,z),(x,b,y),(z,y,c),(x,y,z)]
    return np.array(N),np.array(list(E))
def naik(X,E): return np.concatenate([X,(X[E[:,0]]+X[E[:,1]])/2])
def kurva(X,I): # haluskan bentuk hasil bagi supaya tidak patah-patah
    nb=tetangga(len(X),I); d=np.array([len(q) for q in nb]); f=np.concatenate(nb); o=np.repeat(np.arange(len(nb)),d); e={}
    for t in I:
        for i in range(3): k=(min(t[i],t[(i+1)%3]),max(t[i],t[(i+1)%3])); e[k]=e.get(k,0)+1
    bi=np.array([k for k,c in e.items() if c==1]); tp=np.zeros(len(X),bool); tp[bi.reshape(-1)]=True
    def l(X,k):
        m=np.zeros_like(X); np.add.at(m,o,X[f]); m/=d[:,None]; Y=X+(m-X)*k; mb=np.zeros_like(X); c=np.zeros(len(X)); np.add.at(mb,bi[:,0],X[bi[:,1]]); np.add.at(mb,bi[:,1],X[bi[:,0]]); np.add.at(c,bi.reshape(-1),1); Y[tp]=X[tp]+(mb[tp]/c[tp][:,None]-X[tp])*k; return Y
    return l,tp
KE=lambda P: np.stack([P[:,0],-P[:,2],P[:,1]],1); DR=lambda P: np.stack([P[:,0],P[:,2],-P[:,1]],1)
BD=np.array([(f[0],f[i],f[i+1]) for f in F for i in (1,2)])
def sim(V,P,I,pin,arah,longgar,fr=34,lantai=None):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.frame_start=1; s.frame_end=fr; s.render.fps=30
    def mk(n,X,T): m=bpy.data.meshes.new(n); m.from_pydata(KE(X).tolist(),[],T.tolist()); m.update(); o=bpy.data.objects.new(n,m); s.collection.objects.link(o); return o
    r=V[:13380].copy(); NV=normal(r,BD); y=PR[:13380,1]; r+=NV*(.010*ss(ypin+.10,ypin+.02,y))[:,None]; b=mk('badan',r,BD); c=b.modifiers.new('c','COLLISION'); b.collision.thickness_outer=.004; b.collision.thickness_inner=.10; b.collision.cloth_friction=14; b.collision.damping=.6
    if lantai is not None: q=mk('alas',np.array([[-1,-1.2,lantai],[1,-1.2,lantai],[1,1.2,lantai],[-1,1.2,lantai]]),np.array([[0,1,2],[0,2,3]])); q.modifiers.new('c','COLLISION'); q.collision.thickness_outer=.003
    o=mk('kain',P,I); g=o.vertex_groups.new(name='pin'); [g.add([int(i)],float(w),'REPLACE') for i,w in enumerate(pin) if w>.01]; m=o.modifiers.new('kain','CLOTH'); t=m.settings; t.quality=7; t.mass=.22; t.tension_stiffness=t.compression_stiffness=14; t.shear_stiffness=5; t.bending_stiffness=.22; t.tension_damping=t.compression_damping=6; t.bending_damping=.5; t.air_damping=1.4; t.vertex_group_mass='pin'; t.pin_stiffness=1; t.shrink_min=-longgar; k=m.collision_settings; k.use_collision=True; k.distance_min=.004; k.collision_quality=3; k.use_self_collision=False; m.point_cache.frame_start=1; m.point_cache.frame_end=fr; s.gravity=tuple(KE(np.array([arah]))[0]*9.8); dg=bpy.context.evaluated_depsgraph_get()
    for f in range(1,fr+1): s.frame_set(f)
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); X=np.zeros(len(P)*3,np.float32); e.data.vertices.foreach_get('co',X); return DR(X.reshape(-1,3).astype(float))
HAL={}
def topo(lp):
    if lp not in HAL: vid,I=(lpV,lpI) if lp else (bajV,bajI); HAL[lp]=(vid,I,*halus(len(vid),I))
    return HAL[lp]
def jatuh(n,V,lp):
    t0=time.time(); vid,I,I2,E=topo(lp); P=naik(pakaian(V,vid,I,NB['p' if lp else 'b'],'p' if lp else 'b'),E); r=naik(PR[vid],E); l,tp=kurva(P,I2); 
    for _ in range(3): P=l(P,.45)
    a=naik((wl[vid]>.45).astype(float),E); lt=naik(np.where(wl[vid]>.45,lenganT[vid],0.),E); pin=np.clip(ss(yleher-.050,yleher-.022,r[:,1]),0,1)*(a<.5); 
    if lp: pin=np.maximum(pin,((a>.5)&(np.abs(r[:,0])>.39)).astype(float)*.9)
    k=float(np.ptp(V[:13380,1])/1.65); o=[]
    for nm,arah,lg,al in (('d',(0,-1,0),.075,None),('b',(0,-.42,-.91),.060,float(np.percentile(V[:13380][wl[:13380]<.3][:,2],1.5)-.006))):
        X=sim(V,P,I2,pin,arah,lg,lantai=al)
        for _ in range(2): X=l(X,.35)
        d=np.linalg.norm(X-P,axis=1); rusak=~np.isfinite(X).all(1)|(d>.16*k); X[rusak]=P[rusak]
        for _ in range(3): Y=l(X,.6); X[rusak]=Y[rusak]
        o.append(X)
    print(n,'ok',round(time.time()-t0,1),'s rusak',int(rusak.sum()),'gerak rata2 mm',round(1000*float(np.linalg.norm(o[0]-P,axis=1).mean()),1),flush=True); return o
if __name__=='__main__':
    import concurrent.futures as cf; nm=sys.argv[1:] or list(ORANG)
    def _(n): V=bentuk(ORANG[n]); V=V-sendi(V)[0]; from paket import GY; lp=GY[n]=='hijab' or n=='surya'; o=jatuh(n,V,lp); np.savez(f'kain_{n}.npz',d=o[0],b=o[1])
    for n in nm: _(n)
