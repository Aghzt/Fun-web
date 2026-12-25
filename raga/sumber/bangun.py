# olah semua bagian: sederhanakan, normal dari model padat, bayangan celah (AO), serat otot, tendon, lalu kemas
import numpy as np, trimesh, pickle, json, gzip, sys, os, time, fast_simplification as fs
from multiprocessing import Pool
from scipy.spatial import cKDTree
from trimesh.ray.ray_pyembree import RayMeshIntersector
from muat import *; from bagian import *; from buatan import buat, gab
N=nama(); R,_=cocok(N); X0=-.5
RAPAT=dict(tulang=20,gigi=7,rawan=22,otot=42,fasia=70,tendon=25,jantung=9,katup=5,arteri=9,vena=9,trakea=9,paru=24,lendir=20,lambung=26,usus=17,kolon=20,hati=30,empedu=9,pankreas=11,limpa=20,ginjal=14,ureter=9,kandung=16,kelenjar=8,korteks=13,alba=20,likuor=14,inti=9,inti2=8,batang=9,serebelum=8,saraf=7,mata=2.2,kulit=5,adrenal=9,tiroid=6,lidah=9)
MAKS=dict(jantung=11000,arteri=6500,vena=6500,trakea=6500,korteks=2600,usus=6500,kolon=6000,serebelum=5200,alba=5200,otot=3400,fasia=1800,tulang=2600)
def sisi(n): return 'R' if re.search(r'\bright\b',n) else 'L' if re.search(r'\bleft\b',n) else 'M'
def luas(v,f): t=v[f]; return np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1).sum()/2
def tetapkan_kolon(c):
    x,y,z=c.T; s=np.full(len(c),1); s[(x<-52)&(z<1024)&(y>-139)]=0; s[(x>40)&(y>-122)&(z<1064)&(z>=926)]=2; s[(z<926)&(x>-45)]=3; s[(x<-45)&(z<914)]=4; return s
def seg_jantung():
    inv={v:k for k,v in N.items()}; P=lambda n: stl(inv[n])[0]
    sep=np.vstack([P('anterior interventricular branch of left coronary artery, nsn')[::9],P('posterior interventricular branch of right coronary artery, nsn')[::3] if 'posterior interventricular branch of right coronary artery, nsn' in inv else P([n for n in inv if n.startswith('posterior interventricular branch')][0])[::3]]); av=np.vstack([P('trunk of right coronary artery')[::4] if 'trunk of right coronary artery' in inv else P([n for n in inv if n.startswith('trunk of')][0])[::4],P('circumflex branch of left coronary artery')[::3]])
    def bid(p): c=p.mean(0); w,U=np.linalg.eigh((p-c).T@(p-c)); return c,U[:,0]
    mt,tr=P('mitral valve').mean(0),P('tricuspid valve').mean(0); c1,n1=bid(sep); n1*=np.sign(n1@(mt-tr)); c2,n2=bid(av); ap=np.array([70,-150,1190.]); n2*=np.sign(n2@(ap-c2)); return c1,n1,c2,n2,mt,tr
def label_jantung(c,p):
    c1,n1,c2,n2,mt,tr=p; b=((c-c2)@n2)>-1; ki=((c-c1)@n1)>0; m=(mt+tr)/2; na=np.array([.62,.76,-.12]); na/=np.linalg.norm(na); atr=((c-(m+np.array([-3,2,8])))@na)>0; return np.where(b,np.where(ki,3,1),np.where(atr,2,0))
def olah(a):
    id,sd,bahan,L,nmaks=a; Vh=[];Fh=[];Nh=[];V=[];F=[];n=0; k=RAPAT.get(bahan,15); tot=sum(luas(v,f) for v,f in L)/k; mx=nmaks or MAKS.get(bahan,2600); sk=min(1,mx/max(tot,1))
    for v,f in L:
        v=v.astype(np.float64); t=int(max(60 if bahan in('tulang','gigi') else 40,luas(v,f)/k*sk)); m=trimesh.Trimesh(v,f,process=False); nh=np.array(m.vertex_normals)
        if len(f)>t*1.05:
            c=v.mean(0); q,g=fs.simplify((v-c).astype(np.float32),f.astype(np.int32),target_count=t); q=q.astype(np.float64)+c
        else: q,g=v.copy(),f.copy()
        # rapikan: buang segitiga cacat dan titik lepas
        g=g[(g[:,0]!=g[:,1])&(g[:,1]!=g[:,2])&(g[:,0]!=g[:,2])]; u,i=np.unique(g,return_inverse=True); q=q[u]; g=i.reshape(-1,3)
        V.append(q);F.append(g+n);n+=len(q);Vh.append(v);Nh.append(nh);Fh.append(f)
    V=np.vstack(V);F=np.vstack(F);Vh=np.vstack(Vh);Nh=np.vstack(Nh); tr=cKDTree(Vh); K=min(6,len(Vh)); d,i=tr.query(V,k=K); m=trimesh.Trimesh(V,F,process=False); nk=np.array(m.vertex_normals); w=1/(d+.4); nn=Nh[i]; nn=nn*np.sign((nn*nk[:,None]).sum(-1,keepdims=True)+1e-6); nr=(nn*w[...,None]).sum(1)+nk*.25*w.sum(1)[:,None]; nr/=np.linalg.norm(nr,axis=1)[:,None]+1e-9
    # serat dan tendon
    se=np.zeros((len(V),3)); ct=np.zeros(len(V))
    if bahan in('otot','tendon','fasia'):
        c=Vh.mean(0); w_,U=np.linalg.eigh(np.cov((Vh-c).T)); ax=U[:,2]; se[:]=ax
        KK=min(48,len(Vh)); st=max(1,len(Vh)//60000); trs=cKDTree(Vh[::st]); Ns=Nh[::st]; Vs=Vh[::st]; d,i=trs.query(V,k=KK); D=Vs[i]-V[:,None]; T=Ns[i]-nr[:,None]; A=np.einsum('nki,nkj->nij',D,D)+np.eye(3)*2.; Bm=np.einsum('nki,nkj->nij',D,T); J=np.linalg.solve(A,Bm); G=np.einsum('nij,nkj->nik',J,J) # G: perubahan normal menurut arah
        P=np.eye(3)-np.einsum('ni,nj->nij',nr,nr); Q=P@G@P+np.einsum('ni,nj->nij',nr,nr)*1e3; ev,Ev=np.linalg.eigh(Q); s=Ev[:,:,0]; at=np.einsum('nij,j->ni',P,ax); at/=np.linalg.norm(at,axis=1)[:,None]+1e-6; s*=np.sign((s*at).sum(1)+1e-9)[:,None]; r=np.clip(1-ev[:,0]/(ev[:,1]+1e-9),0,1)*np.clip((s*at).sum(1),0,1)**1; el=np.clip((w_[2]/w_[1]-2)/6,0,1); s=s*(r*(1-.75*el))[:,None]+at*(.25+.9*el); s/=np.linalg.norm(s,axis=1)[:,None]+1e-9
        e=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); 
        for _ in range(6): a=np.zeros_like(s); np.add.at(a,e[:,0],s[e[:,1]]); np.add.at(a,e[:,1],s[e[:,0]]); s=s*1.5+a*.5; s-=nr*(s*nr).sum(1)[:,None]; s/=np.linalg.norm(s,axis=1)[:,None]+1e-9
        se=s; ri=RayMeshIntersector(m); O=V-nr*.15; loc,ir,_=ri.intersects_location(O,-nr,multiple_hits=False); tb=np.full(len(V),30.); tb[ir]=np.linalg.norm(loc-O[ir],axis=1); 
        for _ in range(3): a=tb.copy(); c2=np.ones(len(V)); np.add.at(a,e[:,0],tb[e[:,1]]); np.add.at(a,e[:,1],tb[e[:,0]]); np.add.at(c2,e[:,0],1); np.add.at(c2,e[:,1],1); tb=a/c2
        u=(V-c)@ax; u=(u-u.min())/(np.ptp(u)+1e-6); uj=np.clip((abs(u-.5)-.27)/.2,0,1); tp=np.clip((np.median(tb)*.62-tb)/(np.median(tb)*.35+.3),0,1); ct=np.clip(tp*uj*1.25,0,1) if bahan=='otot' else np.ones(len(V))
    return id,sd,bahan,V,F,nr,se,ct
def ao(a):
    kel,Q,SV,SF,mxd=a; V=np.vstack([q[1] for q in Q]).astype(np.float32); Nr=np.nan_to_num(np.vstack([q[2] for q in Q])).astype(np.float32); Nr/=np.linalg.norm(Nr,axis=1)[:,None]+1e-9; T=trimesh.Trimesh(SV,SF,process=False); I=RayMeshIntersector(T); K=40; k=(np.arange(K)+.5)/K; ph=np.pi*(1+5**.5)*np.arange(K); r=np.sqrt(k); D=np.stack([r*np.cos(ph),r*np.sin(ph),np.sqrt(1-k)],1); up=np.where(abs(Nr[:,2:3])<.9,[[0,0,1.]],[[1.,0,0]]); t=np.cross(up,Nr); t/=np.linalg.norm(t,axis=1)[:,None]+1e-9; b=np.cross(Nr,t); o=np.zeros(len(V)); O=V+Nr*.6; S=I._scene
    for d in D:
        w=(t*d[0]+b*d[1]+Nr*d[2]).astype(np.float32); q=S.run(O.astype(np.float32),w,query='DISTANCE')/I._scale; o+=np.where(q<mxd,np.clip(1-q/mxd,0,1)**.6,0)
    o=1-o/K; R=[]; n=0
    for q in Q: R.append((q[0],o[n:n+len(q[1])])); n+=len(q[1])
    return R
if __name__=='__main__':
    t0=time.time(); H=buat(); PJ=seg_jantung(); K=[]
    for id,b in B.items():
        G={}
        for k in R[id]: G.setdefault(sisi(N[k]) if id not in('g_orbital',) else 'M',[]).append(k)
        if id in('a_koroner_ka','a_lad','a_lcx','papilaris','v_jantung','v_mesenterika','a_seliaka','a_brakiosefalika') or id.startswith('paru'): G={'M':R[id]}
        for s,ks in G.items(): K.append((id,s,b['bahan'],[stl(k) for k in ks],b['n']))
    for id,(sis,bahan,lap,L) in H.items():
        B[id]=dict(sis=sis,bahan=bahan,lapis=lap,n=None)
        for s,m in L: K.append((id,s,bahan,[m],None))
    print('muat',len(K),round(time.time()-t0)); K.sort(key=lambda a:-sum(len(f) for _,f in a[3]))
    with Pool(4) as p: H1=p.map(olah,K,chunksize=1)
    print('olah',round(time.time()-t0)); 
    # pecah kolon, jantung, aorta, mata
    O=[]
    def pecah(h,lab,nm):
        id,sd,ba,V,F,nr,se,ct=h
        for j,(q,b2) in enumerate(nm):
            g=F[lab==j]
            if len(g)==0: print('kosong',q); continue
            u,i=np.unique(g,return_inverse=True); O.append((q,sd,b2 or ba,V[u],i.reshape(-1,3),nr[u],se[u],ct[u])); B.setdefault(q,dict(B[id])); 
    for h in H1:
        c=h[3][h[4]].mean(1)
        if h[0]=='kolon': pecah(h,tetapkan_kolon(c),[('kolon_asc',0),('kolon_trans',0),('kolon_desc',0),('sigmoid',0),('sekum',0)])
        elif h[0]=='jantung': pecah(h,label_jantung(c,PJ),[('atrium_ka',0),('ventrikel_ka',0),('atrium_ki',0),('ventrikel_ki',0)])
        elif h[0]=='aorta_desc': pecah(h,(c[:,2]<1118).astype(int),[('aorta_tor',0),('aorta_abd',0)])
        elif h[0]=='diafragma': O.append(h)
        else: O.append(h)
    # pasangan cermin
    D={}; 
    for h in O: D.setdefault(h[0],{})[h[1]]=h
    P=[]; 
    for id,g in D.items():
        if set(g)=={'R','L'}:
            r,l=g['R'],g['L']; w=l[3].copy(); x0=(r[3][:,0].mean()+l[3][:,0].mean())/2; w[:,0]=2*x0-w[:,0]; d=np.concatenate([cKDTree(r[3]).query(w)[0],cKDTree(w).query(r[3])[0]]); e=np.sqrt(luas(r[3],r[4])/len(r[4]))
            if d.mean()<e*.62 or B[id]['sis'] in('rangka','otot'): P.append((*r,x0)); continue
            print('tidak simetris',id,round(d.mean(),2),round(e,2))
        for s in g: P.append((*g[s],None))
    kel=lambda id: 'rangka' if B[id]['sis']=='rangka' else 'otot1' if B[id]['sis']=='otot' and B[id]['lapis']==1 else 'otot2' if B[id]['sis']=='otot' else 'korteks' if B[id]['bahan']=='korteks' else 'otak' if B[id]['sis']=='saraf' else 'jtg' if id[:6] in('atrium','ventri') and id!='ventrikel_lat' and id!='ventrikel_34' else id
    G={}
    for i,h in enumerate(P): G.setdefault(kel(h[0]),[]).append(i)
    def geo(i):
        h=P[i]; v,f=h[3],h[4]
        if h[8] is not None: w=v.copy(); w[:,0]=2*h[8]-w[:,0]; f=np.vstack([f,f[:,::-1]+len(v)]); v=np.vstack([v,w])
        return v,f
    print('tahap1',round(time.time()-t0)); kerja=[]
    for k,L in G.items():
        SL=[geo(i) for i in L]+([geo(i) for i in G['rangka']] if k in('otot1','otot2') else []); SV,SF=gab(SL); kerja.append((k,[(i,P[i][3],P[i][5]) for i in L],SV,SF,22 if k=='jtg' else 45 if 'otot' in k or k=='rangka' else 26))
    kerja.sort(key=lambda a:-len(a[3])*sum(len(q[1]) for q in a[1]))
    with Pool(4) as p: A={i:a for L in p.imap_unordered(ao,kerja,chunksize=1) for i,a in L}
    print('ao',round(time.time()-t0)); pickle.dump((P,A,B),open('hasil/olahan.pkl','wb')); nt=sum(len(h[4]) for h in P); nv=sum(len(h[3]) for h in P); print('segitiga',nt,'titik',nv,'penuh',sum(len(h[4])*(2 if h[8] is not None else 1) for h in P)); 
    S={}
    for h in P: S.setdefault(B[h[0]]['sis'],[0,0]); S[B[h[0]]['sis']][0]+=len(h[4]); S[B[h[0]]['sis']][1]+=1
    print(S)
