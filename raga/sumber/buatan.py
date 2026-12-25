# bagian yang tidak ada di data asli, dibuat dengan patokan letak tulang dan organ di sekitarnya
import numpy as np, trimesh
from skimage.measure import marching_cubes
from scipy.interpolate import CubicSpline
from muat import *
def halus(P,n=60):
    P=np.array(P,float); t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; return CubicSpline(t,P)(np.linspace(0,t[-1],n)),np.linspace(0,1,n)
def pipa(P,r,n=60,s=10): # r: angka atau daftar (posisi 0..1, jari)
    C,u=halus(P,n); R=np.full(n,r,float) if np.isscalar(r) else np.interp(u,[a for a,_ in r],[b for _,b in r]); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; a=np.array([0,1.,.01]); N=[]
    x=np.cross(T[0],a); x/=np.linalg.norm(x)
    for i in range(n): x=x-T[i]*(x@T[i]); x/=np.linalg.norm(x); N.append(x.copy())
    N=np.array(N); Bn=np.cross(T,N); th=np.arange(s)*2*np.pi/s; V=(C[:,None]+R[:,None,None]*(np.cos(th)[None,:,None]*N[:,None]+np.sin(th)[None,:,None]*Bn[:,None])).reshape(-1,3); F=[]
    for i in range(n-1):
        for j in range(s): p,q=i*s+j,i*s+(j+1)%s; F+=[(p,q,p+s),(q,q+s,p+s)]
    c0,c1=len(V),len(V)+1; V=np.vstack([V,C[0]-T[0]*R[0]*.6,C[-1]+T[-1]*R[-1]*.6])
    for j in range(s): F+=[(c0,(j+1)%s,j),(c1,(n-1)*s+j,(n-1)*s+(j+1)%s)]
    return V,np.array(F)
def gab(L):
    V=[];F=[];n=0
    for v,f in L: V.append(v);F.append(f+n);n+=len(v)
    return np.vstack(V),np.vstack(F)
def sdf(fn,lo,hi,h=1.):
    g=[np.arange(a,b,h) for a,b in zip(lo,hi)]; X=np.stack(np.meshgrid(*g,indexing='ij'),-1); D=fn(X); v,f,_,_=marching_cubes(D,0,spacing=(h,)*3); v+=lo; m=trimesh.Trimesh(v,f,process=False); 
    if m.volume<0: f=f[:,::-1]
    return v,f
def elip(X,c,r,ax=None):
    d=X-np.array(c,float); 
    if ax is not None: d=d@np.array(ax).T
    r=np.array(r,float); k=np.linalg.norm(d/r,axis=-1); return (k-1)*r.min()
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
def cermin(m,x0=-.5): v,f=m; v=v.copy(); v[:,0]=2*x0-v[:,0]; return v,f[:,::-1]
def buat():
    N=nama(); inv={v:k for k,v in N.items()}; S=lambda n: stl(inv[n]); H={}
    # tiroid: dua lobus mengapit trakea atas dan bawah rawan tiroid, itsmus di cincin 2-4
    tv,_=S('trachea'); cx=lambda z: tv[abs(tv[:,2]-z)<4].mean(0)
    def tir(X):
        d=1e9*np.ones(X.shape[:-1])
        for s in(1,-1): d=np.minimum(d,elip(X,(-.7+s*17.5,-106,1392),(9,11.5,25),[[1,0,.10*s],[0,1,.10],[-.10*s,-.10,1]]))
        c=cx(1384); d=smin(d,elip(X,(c[0],c[1]-14,1383),(17,4.2,8.5)),7); z=X[...,2]; pusat=np.stack([np.interp(z,[1340,1384,1417],[cx(1340)[0],cx(1384)[0],cx(1412)[0]]),np.interp(z,[1340,1384,1417],[cx(1340)[1],cx(1384)[1],cx(1412)[1]])],-1); r=np.hypot(X[...,0]-pusat[...,0],X[...,1]-pusat[...,1]); return np.maximum(d,11.8-r)+.5*np.sin(X[...,0]*.9)*np.sin(z*.8)*np.sin(X[...,1]*.9)*.5
    H['tiroid']=('hormon','tiroid',0,[('M',sdf(tir,(-34,-130,1360),(34,-85,1424),1.1))])
    H['paratiroid']=('hormon','kelenjar',0,[('M',gab([sdf(lambda X,c=c: elip(X,c,(2.6,2.2,4.2)),np.array(c)-6,np.array(c)+6,.8) for c in [(-18,-93,1404),(16.6,-93,1404),(-18.5,-94,1380),(17.1,-94,1380)]]))])
    # medula spinalis: di dalam kanalis vertebralis, berakhir di L1-L2
    def kanal(n):
        v,f=S(n); b=v[abs(v[:,0]+.7)<2.2]; y=np.sort(b[:,1]); z=np.median(b[:,2]); q=b[abs(b[:,2]-z)<6]; ys=np.sort(np.unique(q[:,1].round(1))); d=np.diff(ys); i=np.argmax(d); return np.array([-.7,(ys[i]+ys[i+1])/2,z]),d[i]
    ur=[o+' cervical vertebra' for o in ['third','fourth','fifth','sixth','seventh']]+[o+' thoracic vertebra' for o in 'first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth'.split()]+[o+' lumbar vertebra' for o in 'first second third fourth fifth'.split()]
    K=[kanal(n) for n in ur]; print('lebar kanal',[round(k[1],1) for k in K]); P=np.array([k[0] for k in K]); ok=np.array([8<k[1]<20 for k in K]); P[:,1]=np.interp(-P[:,2],-P[ok,2],P[ok,1]); P[1:-1,1]=(P[:-2,1]+2*P[1:-1,1]+P[2:,1])/4
    atas=[(-.7,-69,1480),(-.7,-64,1466)]; jalan=atas+[tuple(p) for p in P[:18]]; con=tuple(P[17]*.55+P[18]*.45); jalan[-1]=con; H['medula_sp']=('saraf','saraf',2,[('M',gab([pipa(jalan,[(0,6.2),(.10,6.6),(.22,7),(.34,5.4),(.72,5.2),(.86,6.0),(.95,4.2),(1,1.2)],90,14)]+[pipa([con,tuple(P[18]+[dx,2,0]),tuple(P[20]+[dx*1.5,2,0]),tuple(P[21]+[dx*1.7,4,0]),(dx*2.2-.7,-30,908),(dx*4,-20,872)],1.0,30,5) for dx in(-3.2,-1.6,0,1.6,3.2)]))])
    # nervus iskiadikus: foramen iskiadikum mayor, bawah piriformis, belakang paha, bercabang di atas fosa poplitea
    isk=[(-24,-40,880),(-46,-34,852),(-72,-32,822),(-86,-34,780),(-88,-40,700),(-86,-42,600),(-83,-41,500)]; tib=[(-83,-41,500),(-80,-38,440),(-79,-38,390),(-80,-44,330),(-76,-42,240),(-66,-40,150),(-57,-40,85),(-58,-46,52)]; fib=[(-83,-41,500),(-96,-37,455),(-108,-38,408),(-118,-50,380),(-117,-68,362),(-108,-78,330)]
    kn=gab([pipa(isk,[(0,5),(.2,5.5),(1,4.6)],50,10),pipa(tib,[(0,3.6),(1,2)],60,8),pipa(fib,[(0,3),(1,1.8)],40,8)]); H['n_iskiadikus']=('saraf','saraf',2,[('R',kn),('L',cermin(kn))])
    # arteri lengan dan tungkai, dari ujung pembuluh yang ada di data
    ak=[(-81,-105,1346),(-118,-92,1330),(-146,-82,1296),(-160,-82,1240),(-176,-84,1160),(-196,-94,1080),(-207,-102,1040)]; rad=[(-207,-102,1040),(-222,-108,1010),(-243,-114,950),(-262,-119,880),(-271,-125,830),(-272,-127,808)]; uln=[(-207,-102,1040),(-212,-100,1010),(-220,-104,950),(-232,-112,880),(-243,-120,830),(-247,-124,806)]
    br=pipa(ak,[(0,4.2),(1,3)],50,10); H['a_brakialis']=('jantung','arteri',0,[('R',br),('L',cermin(br))]); r_=pipa(rad,[(0,2.4),(1,1.8)],40,8); u_=pipa(uln,[(0,2.5),(1,1.8)],40,8); H['a_radialis']=('jantung','arteri',0,[('R',r_),('L',cermin(r_))]); H['a_ulnaris']=('jantung','arteri',0,[('R',u_),('L',cermin(u_))])
    fe=[(-52,-157,830),(-58,-158,800),(-62,-146,740),(-62,-128,660),(-60,-104,570),(-66,-74,490),(-78,-52,450)]; po=[(-78,-52,450),(-80,-46,410),(-79,-47,370),(-80,-50,335)]; tp=[(-80,-50,335),(-76,-46,250),(-65,-43,150),(-56,-44,85),(-57,-52,52),(-62,-66,30)]; ta=[(-80,-50,335),(-88,-66,328),(-92,-76,300),(-88,-84,200),(-80,-92,110),(-76,-103,72)]; dp=[(-76,-103,72),(-74,-118,58),(-73,-138,42)]
    for id,p,r in(('a_femoralis',fe,[(0,4.6),(1,3.6)]),('a_poplitea',po,[(0,3.5),(1,3.1)]),('a_tib_post',tp,[(0,2.6),(1,1.6)]),('a_dorsalis_p',None,0)):
        m=pipa(p,r,50,9) if p else gab([pipa(ta,[(0,2.4),(1,1.7)],50,8),pipa(dp,[(0,1.7),(1,1.2)],20,8)]); H[id]=('jantung','arteri',0,[('R',m),('L',cermin(m))])
    vf=[(-44,-150,828),(-48,-150,798),(-53,-138,740),(-54,-118,660),(-54,-94,570),(-62,-65,490),(-73,-44,450),(-74,-39,400),(-74,-41,340)]; sf=[(-50,-160,785),(-40,-160,740),(-28,-140,640),(-26,-108,520),(-30,-84,420),(-40,-94,330),(-46,-86,220),(-50,-82,120),(-52,-92,64),(-62,-118,46)]
    v_=pipa(vf,[(0,5),(1,3.6)],60,10); s_=pipa(sf,[(0,2.7),(1,1.5)],80,8); H['v_femoralis']=('jantung','vena',0,[('R',v_),('L',cermin(v_))]); H['v_safena']=('jantung','vena',0,[('R',s_),('L',cermin(s_))])
    H['v_porta']=('jantung','vena',0,[('M',gab([pipa([(-3,-133,1066),(-14,-128,1082),(-28,-122,1100),(-40,-116,1118)],[(0,5.6),(1,5.4)],24,12),pipa([(-40,-116,1118),(-58,-118,1128),(-74,-122,1132)],[(0,4.2),(1,2.4)],14,9),pipa([(-40,-116,1118),(-24,-124,1130),(-4,-136,1138),(18,-146,1144)],[(0,4),(1,2)],20,9)]))])
    # katup aorta: salinan katup pulmonal, dipasang di pangkal aorta asendens
    pv,pf=S('pulmonary valve'); av,_=S('ascending aorta'); dasar=av[av[:,2]<1260]; c=dasar.mean(0); atas_=av[(av[:,2]>1272)&(av[:,2]<1282)].mean(0); ax=(atas_-c)/np.linalg.norm(atas_-c); q=pv-pv.mean(0); w,U=np.linalg.eigh(q.T@q); an=U[:,0]*np.sign(U[2,0]); ro=np.cross(an,ax); s=np.linalg.norm(ro); co=an@ax; Kx=np.array([[0,-ro[2],ro[1]],[ro[2],0,-ro[0]],[-ro[1],ro[0],0]]); Rm=np.eye(3)+Kx+Kx@Kx*((1-co)/max(s*s,1e-9)); print('pangkal aorta',c.round(1),'sumbu',ax.round(2)); H['k_aorta']=('jantung','katup',0,[('M',((q*.86)@Rm.T+c+ax*1.0,pf))])
    # lidah dan epiglotis
    def lid(X):
        d=smin(elip(X,(-.7,-146,1472),(19,27,9.5),[[1,0,0],[0,1,.12],[0,-.12,1]]),elip(X,(-.7,-122,1458),(16,15,18)),12); return smin(d,elip(X,(-.7,-134,1455),(9,16,14)),10)+1.6*np.exp(-(X[...,0]+.7)**2/5)*(X[...,2]>1470)
    H['lidah']=('cerna','lidah',0,[('M',sdf(lid,(-28,-182,1432),(28,-98,1490),1.4))])
    def epi(X):
        x=X[...,0]+.7; z=X[...,2]-1448; y=X[...,1]+107-(-.18*z)-.035*x*x; w=9.5*np.sqrt(np.clip(1-((z-3)/17)**2,0,1)); return np.maximum(abs(y)-1.3,np.maximum(abs(x)-w,np.maximum(z-20,-14-z)))
    H['epiglotis']=('napas','rawan',0,[('M',sdf(epi,(-16,-125,1430),(16,-90,1472),.9))])
    return H
