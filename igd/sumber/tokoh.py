# Dokter jaga (tokoh pemain): badan, rambut pirang berlapis, jas bertudung, scrub, stetoskop, tindik, kuku. Keluaran dokter.bin.gz + dokter.json
from ekspor import *; from cangkang import cangkang,NR,NC; from rambut import permukaan,garisRambut; import gzip,os
OUT='../aset/'; SKL=20000.
DOK=dict(g=0,umur=26,berat=.40,otot=.50,tinggi=.57,proporsi=.85,ras=(.0,.46,.54),detail={'eyes/l-eye-scale-incr':.62,'eyes/l-eye-height2-incr':.42,'eyes/l-eye-height3-incr':.25,'eyes/l-eye-corner2-up':.55,'nose/nose-scale-horiz-incr':-.40,'nose/nose-width1-incr':-.35,'nose/nose-width2-incr':-.35,'nose/nose-width3-incr':-.35,'nose/nose-point-width-incr':-.35,'nose/nose-point-up':.30,'nose/nose-hump-incr':-.35,'nose/nose-scale-vert-incr':-.12,'mouth/mouth-scale-horiz-incr':-.22,'mouth/mouth-upperlip-volume-incr':.45,'mouth/mouth-lowerlip-volume-incr':.55,'mouth/mouth-cupidsbow-incr':.3,'chin/chin-width-incr':-.45,'chin/chin-prominent-incr':.25,'chin/chin-bones-incr':-.25,'cheek/l-cheek-bones-incr':.30,'cheek/l-cheek-volume-incr':-.10,'head/head-oval':.45,'head/head-fat-incr':-.25,'ears/l-ear-scale-incr':-.25,'ears/l-ear-wing-incr':-.3,'eyebrows/eyebrows-angle-up':.35,'neck/neck-scale-horiz-incr':-.25,'forehead/forehead-scale-vert-incr':-.12})
un=lambda v: v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
V=bentuk(DOK); J=sendi(V); asal=J[0].copy(); V=V-asal; J=J-asal; B0=V[:13380]; NbV=Nbody(V); tb=cKDTree(B0)
eL,eR=(V[SK['joints'][f'eye.{s}____head']].mean(0) for s in 'LR'); eye=(eL+eR)/2; sc=(B0[:,1].max()-eye[1])/.115; print('tinggi',np.ptp(B0[:,1]).round(3),'sc',sc.round(3))
baju=pakaian(V,bajV,bajI,NB['b'],'b'); cel=pakaian(V,celV,celI,NB['c'],'c')
# ---------------------------------------------------------------- rambut
hd,Nv=permukaan(V); uid=np.unique(hd); c=eye+np.array([0,.015,-.085])*sc
Hs=V[uid]; q=(Hs-eye)/sc; tel=(np.abs(q[:,0])>.066)&(q[:,1]>-.055)&(q[:,1]<.030)&(q[:,2]<-.055)&(q[:,2]>-.125); Hs=Hs[~tel]; Ds=Hs-c; Rs=np.linalg.norm(Ds,axis=1); Ts=cKDTree(Ds/Rs[:,None])
def muka(d): d=un(np.asarray(d,float)); e,i=Ts.query(d,k=8); w=1/(e+.02)**2; return c+d*((Rs[i]*w).sum(-1)/w.sum(-1))[...,None]
r=np.random.RandomState(12); gumpal=[]; KQ=12
def simpanGumpal(X,S,lebar,tebal,biru,ac=None,ujung=2.4,pangkal=.16):
    n=len(X); t=np.linspace(0,1,n)
    for _ in range(3): X[1:-1]=X[1:-1]*.5+.25*(X[:-2]+X[2:]); S[1:-1]=S[1:-1]*.5+.25*(S[:-2]+S[2:])
    T=np.gradient(X,axis=0); T=un(T); S=un(S-T*(S*T).sum(1,keepdims=True)); W=un(np.cross(T,S)); w=lebar*np.minimum(1,(t/.22+.04))**.75*np.maximum(1-t**ujung,0)**.85; gumpal.append(dict(X=X,T=T,S=S,W=W,w=w,h=tebal*np.minimum(1,t/.12)*np.maximum(1-t**1.6,.0),biru=biru,a=r.rand() if ac is None else ac))
def telusur(d0,L,lebar,lift,arah,kibas=0.,biru=0.,tebal=.0045,acak=.16):
    P0=muka(np.array(d0)); X=[P0]; _,j=tb.query(P0); N=NbV[j]; X=[P0+N*lift(0)*sc]; S=[N]; D=None; bel=r.normal(0,acak,3)
    for k in range(1,KQ):
        t=k/(KQ-1); p=X[-1]; dd,j=tb.query(p,k=4); w=1/(dd+.004); N=un((NbV[j]*w[:,None]).sum(0)); v=arah(p,t)+bel; dek=dd[0]<.045*sc
        if dek: v=v-N*(v@N)
        v=un(v); D=v if D is None else un(D*.45+v*.55); kb=kibas*ss(.62,1.,t); D2=un(D+(N*np.array([1,.2,1])+np.array([0,.30,0]))*kb) if kb>0 else D
        p=p+D2*(L*sc/(KQ-1)); dd,j=tb.query(p,k=4); N2=NbV[j]; sd=((p-B0[j])*N2).sum(1); m=lift(t)*sc
        if sd.min()<m and dd[0]<.05*sc: p=p+un(N2.mean(0))*(m-sd.min())
        elif sd.min()>m*1.6 and t<.7: p=p-un(N2.mean(0))*min(sd.min()-m*1.6,.006*sc)
        X.append(p); S.append(un(p-c+np.array([0,.02,0]))*.35+un(N2.mean(0))*.65)
    simpanGumpal(np.array(X)*1.,np.array(S),lebar*sc,tebal*sc,biru)
def belakang(p,t):
    s=ss(-.005,-.075,(p[2]-c[2])/sc); return np.array([0,-.30,-1.])*(1-s)+np.array([0,-1.,-.10])*s
arah0=lambda az,el:(np.sin(np.radians(az))*np.cos(np.radians(el)),np.sin(np.radians(el)),np.cos(np.radians(az))*np.cos(np.radians(el)))
# lapis atas: dari garis rambut depan disapu ke belakang. Dua lapis: dasar yang rapat, lalu gumpal yang lebih menonjol
def garisEl(az): return np.interp(abs(az),[0,14,28,42,55,66,80,98],[37,37,36,30,21,11,5,7])
for lapis,(rapat,lb0,lb1,lf0,kb) in enumerate(((1.5,.015,.009,.0100,.25),(1.0,.020,.013,.0160,.85))):
    for els,L,lf,n0 in ((0,.150,.80,22),(9,.150,.95,22),(19,.148,1.05,20),(30,.142,1.10,18),(42,.138,1.10,14),(54,.135,1.05,10)):
        n=int(n0*rapat)
        for k in range(n):
            az=-98+196*(k+.5+r.uniform(-.35,.35))/n; el=min(84,garisEl(az)+els+r.normal(0,2.2)); bl=1. if r.rand()<(.26 if lapis else .16) else 0.
            telusur(arah0(az,el),L*(.75+.50*r.rand()),lb0+lb1*r.rand(),lambda t,lf=lf0*lf: lf*(.30+.70*np.sin(np.pi*min(1,.10+t*.72))),belakang,kibas=kb*r.rand()*(1 if els<40 else .5),biru=bl*(.6+.4*r.rand()),tebal=.0030 if lapis else .0022,acak=.10+.10*lapis)
# lapis belakang: turun ke tengkuk, ujungnya melenting keluar
for els,n,L,lf in ((56,14,.150,.019),(42,18,.145,.019),(28,22,.140,.018),(14,24,.135,.0165),(2,24,.130,.015),(-10,24,.125,.0125),(-20,20,.115,.010)):
    for k in range(n):
        az=90+180*(k+.5+r.uniform(-.35,.35))/n; bl=1. if r.rand()<.27 else 0.; dl=r.rand()
        telusur(arah0(az,els+r.normal(0,3)),L*(.80+.40*r.rand()),.015+.011*dl,lambda t,lf=lf*(.70+.45*dl): lf*(.50+.50*np.sin(np.pi*min(1,.2+t*.6))),lambda p,t: np.array([(p[0]-c[0])/sc*2.0*ss(.5,1,t),-1.,-.10]),kibas=(.25+.95*r.rand())*(1 if els<30 else .45),biru=bl*(.6+.4*r.rand()),tebal=.0026,acak=.12)
# helai pembingkai wajah: titik relatif mata, satuan kepala
def lengkungan(P,lebar,biru,n=KQ,min_=.006,tebal=.004,ujung=2.4,tempel=True):
    P=np.array(P,float); from scipy.interpolate import CubicSpline
    u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; X=CubicSpline(u/u[-1],P)(np.linspace(0,1,n))*sc+eye; S=[]
    for i in range(n):
        dd,j=tb.query(X[i],k=5); N=un(NbV[j].mean(0)); sd=((X[i]-B0[j])*NbV[j]).sum(1).min()
        if tempel and sd<min_*sc: X[i]+=N*(min_*sc-sd)
        S.append(un(X[i]-c)*.6+N*.4)
    X[1:-1]=X[1:-1]*.5+.25*(X[:-2]+X[2:]); simpanGumpal(X,np.array(S),lebar*sc,tebal*sc,biru,ujung=ujung)
for P,w,b in (
    ([(-.010,.074,.016),(-.034,.076,.020),(-.060,.056,.016),(-.075,.022,.008),(-.080,-.020,.012),(-.076,-.062,.024),(-.060,-.094,.036)],.021,.0),
    ([(-.014,.074,.012),(-.044,.072,.012),(-.069,.045,.004),(-.081,.005,-.004),(-.083,-.035,.002),(-.078,-.072,.014),(-.070,-.088,.022)],.016,.8),
    ([(-.008,.075,.018),(-.026,.074,.026),(-.048,.055,.026),(-.062,.026,.020),(-.066,-.006,.020),(-.062,-.030,.026)],.010,.2),
    ([(.006,.074,.016),(.034,.076,.018),(.060,.056,.010),(.076,.022,.000),(.083,-.016,.000),(.080,-.050,.010),(.070,-.074,.020)],.021,.0),
    ([(.010,.074,.012),(.044,.073,.008),(.070,.045,-.004),(.084,.008,-.014),(.090,-.022,-.018),(.088,-.046,-.008)],.018,.9),
    ([(.004,.075,.018),(.024,.075,.024),(.046,.058,.022),(.062,.032,.014),(.070,.004,.010),(.070,-.020,.014)],.009,.3),
    ([(.082,.012,-.030),(.090,-.010,-.028),(.090,-.036,-.022),(.084,-.058,-.012),(.076,-.070,-.002)],.012,.0),
    ([(-.082,.012,-.030),(-.090,-.012,-.028),(-.090,-.040,-.022),(-.084,-.064,-.010)],.012,.7)): lengkungan(P,w,b)
for P in ([(-.004,.088,.006),(-.012,.112,.010),(-.022,.122,.028),(-.030,.112,.046),(-.030,.092,.048)],[(-.002,.090,.000),(-.004,.118,.004),(-.012,.130,.022),(-.020,.122,.042)],[(.004,.092,-.010),(.012,.116,-.012),(.026,.124,-.004),(.040,.118,.002)]): lengkungan(P,.0045,.9,tempel=False,tebal=.0016,ujung=3)
print('gumpal',len(gumpal))
gx=np.linspace(-1,1,5); RP=[];RN=[];RT=[];RC=[];RU=[];RI=[]
for g in gumpal:
    n=len(g['X']); b=sum(len(x) for x in RP); t=np.linspace(0,1,n)
    P=g['X'][:,None]+g['W'][:,None]*gx[None,:,None]*(g['w']*.5)[:,None,None]+g['S'][:,None]*((1-gx**2)[None]*g['h'][:,None])[...,None]; N=un(g['S'][:,None]+g['W'][:,None]*gx[None,:,None]*.75)
    RP.append(P.reshape(-1,3)); RN.append(N.reshape(-1,3)); RT.append(np.repeat(g['T'],5,0)); RU.append(np.stack([np.tile(gx*.5+.5,n),np.repeat(t,5)],1)); RC.append(np.stack([np.repeat(.35+.65*ss(.0,.45,t),5),np.full(n*5,g['biru']),np.full(n*5,g['a']),np.full(n*5,1.)],1))
    for i in range(n-1):
        for k in range(4): a=b+i*5+k; RI+=[(a,a+5,a+1),(a+1,a+5,a+6)]
kepala=np.zeros((1,len(TUL)),np.float32); kepala[0,TUL.index('head')]=1
# ---------------------------------------------------------------- jas: baju lengan panjang yang dilonggarkan, terbuka di depan, keliman sampai paha
jb=pakaian(V,lpV,lpI,NB['p'],'p'); nj=normal(jb,lpI); r0=PR[lpV]-JR[0]; a=wl[lpV]>.45
jb=jb+nj*np.where(a,.006,.010)[:,None]; d,i=cKDTree(baju).query(jb,k=4); nbj=normal(baju,bajI); sd=((jb[:,None]-baju[i])*nbj[i]).sum(-1).max(1); jb=jb+nbj[i[:,0]]*np.clip(.0075-sd,0,.02)[:,None]; wj=WM[lpV].copy()
e={}
for t in lpI:
    for k in range(3): u,v=t[k],t[(k+1)%3]; e[(min(u,v),max(u,v))]=e.get((min(u,v),max(u,v)),0)+1
be=[k for k,x in e.items() if x==1]; ymin=r0[:,1].min(); bw=[k for k in be if r0[k[0],1]<ymin+.10 and r0[k[1],1]<ymin+.10 and not a[k[0]]]
nb={}; [nb.setdefault(x,[]).append(y) or nb.setdefault(y,[]).append(x) for x,y in bw]; ur=[bw[0][0]]; seb=None
while True:
    nx=[x for x in nb[ur[-1]] if x!=seb]; seb=ur[-1]
    if not nx or nx[0]==ur[0]: break
    ur.append(nx[0])
    if len(ur)>400: break
ur=np.array(ur); print('keliman',len(ur),'dari',len(nb)); Lp=jb[ur].copy(); Lp[:,1]=Lp[:,1]*.25+Lp[:,1].mean()*.75; ct=Lp.mean(0); BR=7; jp=[jb];jr=[r0];jw=[wj]; jI=[lpI]; off=len(jb); seb=ur.copy()
hip=np.zeros(len(TUL),np.float32); hip[TUL.index('root')]=1; m=len(ur)
for k in range(1,BR+1):
    P=Lp.copy(); P[:,1]-=.050*k; ar=un((Lp-ct)*np.array([1,0,1])); P+=ar*(.004*k+.010*ss(0,3,k))+ar*(.004*np.sin(np.arange(m)/m*2*np.pi*7+.8)*k/3)[:,None]
    dd,j=tb.query(P,k=6); sd=((P[:,None]-B0[j])*NbV[j]).sum(-1).min(1); P+=ar*np.clip(.022-sd,0,.05)[:,None]
    rr=r0[ur].copy(); rr[:,1]=ymin-.050*k; w=np.repeat(hip[None],m,0); fl=.62*ss(0,BR,k)*.95; kr=ss(-.07,.07,P[:,0]); w*=(1-fl); w[:,TUL.index('upperleg01.L')]+=fl*kr; w[:,TUL.index('upperleg01.R')]+=fl*(1-kr); jp.append(P); jr.append(rr); jw.append(w.astype(np.float32)); now=off+np.arange(m)+(k-1)*m
    for q in range(m): u,v=seb[q],seb[(q+1)%m]; x,y=now[q],now[(q+1)%m]; jI.append(np.array([(u,x,v),(v,x,y)]))
    seb=now
# arah segitiga keliman harus keluar
P=np.concatenate(jp); I=np.concatenate(jI); Rf=np.concatenate(jr)
# haluskan sambungan keliman supaya jasnya jatuh lurus dari pinggang
kr=set(ur.tolist()); lunak=np.exp(-((Rf[:,1]-(ymin-.01))/.055)**2)*(np.abs(Rf[:,0])<.30); lunak[:len(jb)]*=(~a); tt=np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]); 
for _ in range(40):
    m2=np.zeros_like(P); ct2=np.zeros(len(P)); np.add.at(m2,tt[:,0],P[tt[:,1]]); np.add.at(m2,tt[:,1],P[tt[:,0]]); np.add.at(ct2,tt.reshape(-1),1); P=P+(m2/ct2[:,None]-P)*(.5*lunak)[:,None]
dd,j=tb.query(P,k=4); sd=((P[:,None]-B0[j])*NbV[j]).sum(-1).max(1); P=P+NbV[j[:,0]]*(np.clip(.019-sd,0,.03)*(lunak>.2))[:,None]
for lap,ix in ((cel,celI),(baju,bajI)):
    nl=normal(lap,ix); tl0=cKDTree(lap); zona=(Rf[:,1]<.12)&(np.abs(Rf[:,0])<.30)&(Rf[:,1]>-.34); zona[:len(jb)]&=~a
    for _ in range(3): dd,j=tl0.query(P,k=5); sd=((P[:,None]-lap[j])*nl[j]).sum(-1).max(1); P=P+nl[j[:,0]]*(np.clip(.009-sd,0,.03)*zona)[:,None]
t=I[len(lpI):]; n=np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]]); 
if ((n*(P[t].mean(1)-ct))*np.array([1,0,1])).sum()<0: I[len(lpI):]=I[len(lpI):][:,[0,2,1]]
# tudung yang terlipat di tengkuk
nk=J[TUL.index('neck01')]; HT,HP=44,12; th=np.linspace(-2.55,2.55,HT); H=np.zeros((HT,HP,3)); tj=cKDTree(P[:len(jb)]); nJ=normal(P[:len(jb)],lpI)
for i,a0 in enumerate(th):
    bk=(np.cos(a0)*.5+.5)**1.2; rx,rz=.068+.022*bk,.060+.048*bk; cc=np.array([np.sin(a0)*rx,nk[1]+.026-.030*bk-.060*ss(1.6,2.55,abs(a0)),nk[2]-.012-np.cos(a0)*rz]); out=un(np.array([np.sin(a0),0,-np.cos(a0)])); A,Bv=.012+.022*bk,.013+.042*bk; tr=min(1,(1-abs(a0)/2.55)*6+.12)
    for k in range(HP): f=k/HP*2*np.pi; H[i,k]=cc+out*np.cos(f)*A*tr*(1+.10*np.sin(a0*9+k))+np.array([0,1,0])*np.sin(f)*Bv*tr-out*np.sin(f)*.010*bk
dd,j=tj.query(H.reshape(-1,3),k=4); sd=((H.reshape(-1,3)[:,None]-P[j])*nJ[j]).sum(-1).max(1); geser=np.clip(.004-sd.reshape(HT,HP).min(1),0,.03); H+=(np.array([np.sin(th),np.zeros(HT),-np.cos(th)]).T*geser[:,None]*.6+np.array([0,1,0])*geser[:,None]*.6)[:,None]
b=len(P); wH=np.zeros((HT*HP,len(TUL)),np.float32); wH[:,TUL.index('spine01')]=.75; wH[:,TUL.index('neck01')]=.25; hi=[]
for i in range(HT-1):
    for k in range(HP): x,y=b+i*HP+k,b+i*HP+(k+1)%HP; hi+=[(x,x+HP,y),(y,x+HP,y+HP)]
hi=np.array(hi); hv=H.reshape(-1,3); n=np.cross(hv[hi[:,1]-b]-hv[hi[:,0]-b],hv[hi[:,2]-b]-hv[hi[:,0]-b]); tg=np.repeat(H.mean(1),HP,0)
if (n*(hv[hi[:,0]-b]-tg[hi[:,0]-b])).sum()<0: hi=hi[:,[0,2,1]]
JP=np.concatenate([P,hv]); JI=np.concatenate([I,hi]); JRf=np.concatenate([np.concatenate(jr),hv+np.array([0,0,-1.])]); JW=np.concatenate(jw+[wH]); print('jas',len(JP),len(JI))
# ---------------------------------------------------------------- aksesori: stetoskop, tindik, kuku
AP=[];AN=[];AC=[];AK=[];AW=[];AI=[]
def tambahJ(p,n,col,kd,w,i): b=sum(len(x) for x in AP); AP.append(np.asarray(p,float)); AN.append(np.asarray(n,float)); AC.append(np.repeat([col],len(p),0)); AK.append(np.full(len(p),kd)); AW.append(np.asarray(w,np.float32)); AI.append(np.asarray(i)+b)
LUAR=np.concatenate([JP,baju]); Wl=np.concatenate([JW,WM[bajV]]); rL=np.concatenate([JRf,PR[bajV]-JR[0]]); buka=lambda y: np.interp(y,[-.40,-.10,.10,.30,.44],[.105,.080,.060,.052,.062]); ada=~((rL[:len(JP),2]>.0)&(np.abs(rL[:len(JP),0])<buka(rL[:len(JP),1]))); ada=np.r_[ada,np.ones(len(baju),bool)]; LU,WL=LUAR[ada],Wl[ada]; tl=cKDTree(LU)
def bobot(p): d,i=tl.query(p,k=6); w=1/(d+.006); return (WL[i]*w[...,None]).sum(1)/w.sum(1)[:,None]
def tabung(T,rad,col,kd,W=None,n=9,tutup=False):
    T=np.asarray(T,float); m=len(T); D=un(np.gradient(T,axis=0)); u=np.array([0,0,1.]) if abs(D[0][2])<.9 else np.array([1.,0,0]); P=[];N=[]; rad=np.broadcast_to(rad,(m,))
    for i in range(m):
        u=un(u-D[i]*(u@D[i])); v=np.cross(D[i],u)
        for k in range(n): f=k/n*2*np.pi; q=u*np.cos(f)+v*np.sin(f); P.append(T[i]+q*rad[i]); N.append(q)
    I=[(i*n+k,(i+1)*n+k,i*n+(k+1)%n) for i in range(m-1) for k in range(n)]+[(i*n+(k+1)%n,(i+1)*n+k,(i+1)*n+(k+1)%n) for i in range(m-1) for k in range(n)]; I=[(a,c2,b2) for a,b2,c2 in I]
    tambahJ(P,N,col,kd,np.repeat(bobot(T),n,0) if W is None else np.repeat(W,m*n,0),I)
def depan(x,y,ang=.007):
    k=(np.abs(LU[:,0]-x)<.022)&(np.abs(LU[:,1]-y)<.022); z=LU[k][:,2].max() if k.any() else .1; return np.array([x,y,z+ang])
from scipy.interpolate import CubicSpline
def halus(P,n): P=np.array(P); u=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; return CubicSpline(u/u[-1],P)(np.linspace(0,1,n))
yb=J[TUL.index('spine01')][1]; yk=J[TUL.index('spine02')][1]; HITAM=(.16,.16,.18); BAJA=(.62,.64,.68)
lingkar=[H[int(np.argmin(np.abs(th-a0)))][:].max(0)*np.array([0,1,0])+np.array([H[int(np.argmin(np.abs(th-a0)))][:,0].mean(),0,H[int(np.argmin(np.abs(th-a0)))][:,2].mean()])+np.array([0,.0045,0]) for a0 in (-1.9,-1.3,-.7,0,.7,1.3,1.9)]
kiri=[depan(.074,yb+.050),depan(.070,yb-.005),depan(.062,yb-.060)]; kanan=[depan(-.074,yb+.050),depan(-.072,yb-.02),depan(-.066,yb-.09),depan(-.058,yb-.15)]
T=halus(kanan[::-1]+lingkar+kiri,64) if lingkar[0][0]<0 else halus(kanan[::-1]+lingkar[::-1]+kiri,64); tabung(T,.0052,HITAM,10)
Y=T[-1]; 
for s in(-1,1): tabung(halus([Y,Y+[s*.016,-.030,.006],depan(.062+s*.030,yb-.125,.010),depan(.062+s*.026,yb-.175,.010),depan(.062+s*.010,yb-.196,.014)],22),.0030,BAJA,5)
for s in(-1,1): q=depan(.062+s*.010,yb-.196,.014); tabung([q,q+[-s*.004,-.004,0],q+[-s*.010,-.007,0]],[.0035,.0058,.0030],(.10,.10,.11),10)
q=T[0]; dn=depan(-.058,yb-.185,.004)
def cakram(p,n0,R,t,col,kd):
    n0=un(np.array(n0)); u=un(np.cross(n0,[0,1,0])); v=np.cross(n0,u); prof=[(0,0),(R,0),(R*1.02,t*.35),(R*.94,t*.8),(R*.80,t),(R*.72,t*.90),(0,t*.90)]; P=[];N=[];m=len(prof); K=26
    for i,(a1,b1) in enumerate(prof):
        a2,b2=prof[min(m-1,i+1)]; a3,b3=prof[max(0,i-1)]; tn=np.array([a2-a3,b2-b3]); nn=np.array([-tn[1],tn[0]])*(-1); nn=nn/max(np.linalg.norm(nn),1e-9); nn=-nn if (i>=3 and nn[1]<0) else nn
        for k in range(K): f=k/K*2*np.pi; ra=u*np.cos(f)+v*np.sin(f); P.append(p+ra*a1+n0*b1); N.append(un(ra*nn[0]+n0*nn[1]+1e-6))
    I=[t2 for i in range(m-1) for k in range(K) for t2 in ((i*K+k,i*K+(k+1)%K,(i+1)*K+k),(i*K+(k+1)%K,(i+1)*K+(k+1)%K,(i+1)*K+k))]; tambahJ(P,N,col,kd,np.repeat(bobot(p[None]),len(P),0),I)
tabung([q,q+[.002,-.016,.002],dn+[0,.020,.008]],.0042,BAJA,5); cakram(dn,(0,.12,1),.0215,.011,BAJA,5); cakram(dn+np.array([0,.0012,.0098]),(0,.12,1),.0150,.0012,(.13,.13,.15),10)
# tindik di cuping kedua telinga
W1=kepala
for s in(-1,1):
    k=(B0[:,0]*s>.055*sc)&(np.abs(B0[:,1]-(eye[1]-.034*sc))<.030*sc)&(B0[:,2]<eye[2]-.05*sc)&(B0[:,2]>eye[2]-.12*sc); E=B0[k]; E=E[np.argsort(E[:,0]*s)[-60:]]; lb=E[np.argmin(E[:,1])]; print('cuping',s,((lb-eye)/sc).round(3))
    def cincin(p,R,rr,col,n=20): tabung([p+np.array([0.0,np.cos(f)*R-R*.72,np.sin(f)*R]) for f in np.linspace(0,2*np.pi,n)],rr,col,10,W1,n=8)
    cincin(lb+np.array([-s*.0015,.0035,.000])*sc,.0072*sc,.0018*sc,(.07,.07,.09)); 
    hl=E[np.argsort(np.linalg.norm((E-lb)/sc-np.array([s*.004,.022,-.010]),axis=1))[0]]; tabung([hl+np.array([s*np.cos(f)*.0040,0,np.sin(f)*.0040])*sc for f in np.linspace(0,2*np.pi,14)],.0014*sc,(.07,.07,.09),10,W1,n=7)
# kuku hitam mengikuti ujung jari
def kuku():
    for s in 'LR':
        jw2=J[TUL.index(f'wrist.{s}')]; a1,a2=J[TUL.index(f'finger2-1.{s}')],J[TUL.index(f'finger5-1.{s}')]; pg=un(np.cross(a2-a1,J[TUL.index(f'finger3-1.{s}')]-jw2)); pg=pg if pg[1]>0 else -pg
        for f in range(1,6):
            t=TUL.index(f'finger{f}-3.{s}'); A,Bk=J[TUL.index(f'finger{f}-2.{s}')],J[t]; d=un(Bk-A); k=np.where(WM[:13380,t]>.5)[0]; P=B0[k]; l=((P-Bk)@d); Lm=l.max(); 
            if f==1: pj=un(a1-J[TUL.index(f'finger1-1.{s}')]); n0=un(np.cross(np.cross(d,pj),d)); n0=un(-n0*.55+pg*.83)
            else: n0=pg
            n0=un(n0-d*(n0@d)); u=np.cross(d,n0); ujg=P[l>Lm*.45]; pusat=Bk+d*((ujg-Bk)@d).mean(); hw=np.ptp((ujg-Bk)@u)/2; mu=((ujg-Bk)@u); ou=(mu.max()+mu.min())/2; hn=((ujg-Bk)@n0).max(); G=[];N=[]; nu,nt=7,6
            for i in range(nt):
                x=i/(nt-1); lt=Lm*(.50+.56*x)
                for j in range(nu): y=j/(nu-1)*2-1; lb2=hw*.80*(1-.55*max(0,x-.62)**1.6*6*abs(y)**2*.35); an=y*.95; tp=hn*(1.02-.30*x**2.2); G.append(Bk+d*(lt-abs(y)**2.4*Lm*.10*(x>.5))+u*(ou+np.sin(an)/np.sin(.95)*lb2)+n0*(tp-(1-np.cos(an))*hw*.85+.0008)); N.append(un(n0*np.cos(an)+u*np.sin(an)+d*.25*x))
            I=[t2 for i in range(nt-1) for j in range(nu-1) for t2 in ((i*nu+j,(i+1)*nu+j,i*nu+j+1),(i*nu+j+1,(i+1)*nu+j,(i+1)*nu+j+1))]; w=np.zeros((1,len(TUL)),np.float32); w[0,t]=1; tambahJ(G,N,(.055,.055,.065),11,np.repeat(w,len(G),0),I)
kuku()
# sepatu bot: selubung cembung di sekitar kaki, dihaluskan
def bot():
    from scipy.spatial import ConvexHull
    for s in 'LR':
        t=TUL.index(f'foot.{s}'); P0=B0[(WM[:13380,t]>.35)&(B0[:,1]<J[t][1]+.10)]; c0=P0.mean(0); ys=np.linspace(P0[:,1].min()-.004,min(P0[:,1].max()-.012,J[t][1]+.045),16); K=28; G=[];Q0=P0[:,[0,2]]
        for y in ys:
            k=np.abs(P0[:,1]-y)<.016; R0=P0[k][:,[0,2]] if k.sum()>8 else Q0; h=ConvexHull(R0); v=R0[h.vertices]; m=(v.max(0)+v.min(0))/2; ring=[]
            for q in range(K):
                f=q/K*2*np.pi; d=np.array([np.cos(f),np.sin(f)]); l=max((v-m)@d); ring.append(np.r_[m+d*(l+.0055),y][[0,2,1]])
            G.append(ring)
        G=np.array(G)
        for _ in range(3): G=(G*2+np.roll(G,1,1)+np.roll(G,-1,1))/4; G[1:-1]=G[1:-1]*.6+.2*(G[:-2]+G[2:])
        n,K2=G.shape[:2]; Pp=G.reshape(-1,3); I=[t2 for i in range(n-1) for q in range(K2) for t2 in ((i*K2+q,i*K2+(q+1)%K2,(i+1)*K2+q),(i*K2+(q+1)%K2,(i+1)*K2+(q+1)%K2,(i+1)*K2+q))]; I=np.array(I); N=normal(Pp,I); N=N*np.sign(((Pp-G.mean(1).repeat(K2,0))*N).sum(1).mean()); w=np.zeros((1,len(TUL)),np.float32); w[0,t]=1; tambahJ(Pp,N,(.085,.085,.10),10,np.repeat(w,len(Pp),0),I); AC[-1]=np.where((np.repeat(np.arange(n),K2)<2)[:,None],(.80,.81,.84),AC[-1])
        tambahJ(np.r_[G[-1],[G[-1].mean(0)]],np.repeat([[0,1.,0]],K2+1,0),(.03,.03,.035),0,np.repeat(w,K2+1,0),[(q,(q+1)%K2,K2) for q in range(K2)])
bot()
AP=np.concatenate(AP);AN=np.concatenate(AN);AC=np.concatenate(AC);AK=np.concatenate(AK);AW=np.concatenate(AW);AI=np.concatenate(AI); print('aksesori',len(AP),len(AI))
# ---------------------------------------------------------------- tulis
if __name__=='__main__':
    buf=bytearray()
    def tulis(a,t):
        while len(buf)%4: buf.append(0)
        o=len(buf); a=np.ascontiguousarray(a,dtype=t); buf.extend(a.tobytes()); return [o,int(a.size),{'<u2':'u16','<i2':'i16','u1':'u8','i1':'i8','<f4':'f32'}[t]]
    DAS=np.unique(np.concatenate([kulV,gigV,bulV])); mt=[]
    for s in 'LR': g='helper-l-eye' if s=='L' else 'helper-r-eye'; e=V[sorted({v for f in G[g] for v,_ in f})] if isinstance(G,dict) else None; c0=(e.max(0)+e.min(0))/2; mt.append(np.r_[c0,np.ptp(e,0).max()/2].round(5).tolist())
    o=dict(sendi=tulis(J,'<f4'),p=tulis(V[DAS]*SKL,'<i2'),baju=tulis(baju*SKL,'<i2'),celana=tulis(cel*SKL,'<i2'),lp=False,mata=mt,tinggi=round(float(np.ptp(B0[:,1])),3),kaki=round(float(B0[:,1].min()),4),umur=26,g=0,gaya='serigala')
    o['rambut']=dict(nr=NR,nc=NC,g=[dict(p=tulis(P*SKL,'<i2'),e=tulis(e*255,'u1')) for P,e in cangkang(V,'serigala',benih=5)])
    RP,RN,RT,RU,RC=(np.concatenate(x) for x in (RP,RN,RT,RU,RC)); o['gumpal']=dict(n=len(RP),p=tulis(RP*SKL,'<i2'),nr=tulis(RN*127,'i1'),t=tulis(RT*127,'i1'),uv=tulis(np.clip(RU,0,1)*255,'u1'),c=tulis(np.clip(RC,0,1)*255,'u1'),i=tulis(np.array(RI),'<u2'))
    b,w=empat(JW); o['jas']=dict(n=len(JP),p=tulis(JP*SKL,'<i2'),r=tulis(np.clip(JRf,-1.6,1.6)*SKL,'<i2'),b=tulis(b,'u1'),w=tulis(w,'u1'),i=tulis(JI,'<u2'))
    b,w=empat(AW); o['akses']=dict(n=len(AP),p=tulis(AP*SKL,'<i2'),nr=tulis(np.clip(AN,-1,1)*127,'i1'),c=tulis(np.c_[AC,AK/16]*255,'u1'),b=tulis(b,'u1'),w=tulis(w,'u1'),i=tulis(AI,'<u2'))
    open(OUT+'dokter.bin.gz','wb').write(gzip.compress(bytes(buf),9,mtime=0)); json.dump(o,open(OUT+'dokter.json','w'),separators=(',',':')); print('dokter KB',os.path.getsize(OUT+'dokter.bin.gz')//1024)
