# medan.py nama : tinggi tanah (768², 4 m), warna (2048², 1,5 m), topeng, pohon, benda, titik bernama. Koordinat x,z ∈ [-1536,1536]
import numpy as np, sys, json, math
from scipy.ndimage import gaussian_filter as gf, map_coordinates, zoom
from scipy.spatial import cKDTree
from PIL import Image
N=768; C=2048; S=3072.; nm=sys.argv[1]; R=np.random.RandomState({'ladang':11,'gunung':23,'pesisir':37,'gurun':51}[nm]); sm=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); mix=lambda a,b,t:a*(1-t)+b*t
ax=(np.arange(N)+.5)/N*S-S/2; X,Z=np.meshgrid(ax,ax); cx=(np.arange(C)+.5)/C*S-S/2; CX,CZ=np.meshgrid(cx,cx)
def bising(sk,benih,okt=5,g=.5): # fbm gradien-halus
    r=np.random.RandomState(benih); o=np.zeros((N,N)); a=1; t=0
    for k in range(okt):
        n=max(2,int(S/sk*2**k)); q=r.rand(n+3,n+3)*2-1; u=(np.arange(N)+.5)/N*n; o+=a*map_coordinates(q,np.meshgrid(u,u,indexing='ij'),order=3,mode='nearest'); t+=a; a*=g
    return o/t
def garis(P,jr=3.): # Catmull-Rom, titik tiap jr meter
    P=np.array(P,float); Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); O=[]
    for i in range(1,len(Q)-2):
        n=max(2,int(np.linalg.norm(Q[i+1]-Q[i])/jr)); t=np.linspace(0,1,n,endpoint=False)[:,None]; O.append(.5*((2*Q[i])+(-Q[i-1]+Q[i+1])*t+(2*Q[i-1]-5*Q[i]+4*Q[i+1]-Q[i+2])*t*t+(-Q[i-1]+3*Q[i]-3*Q[i+1]+Q[i+2])*t**3))
    return np.vstack(O+[P[-1:]])
def jarak(L,res='N'): T=cKDTree(L); G=np.c_[X.ravel(),Z.ravel()] if res=='N' else np.c_[CX.ravel(),CZ.ravel()]; d,i=T.query(G,workers=-1); n=N if res=='N' else C; return d.reshape(n,n),i.reshape(n,n)
def di(H,x,z):
    if np.ndim(x)==0:
        u=min(max((x+S/2)/S*N-.5,0),N-1.001); v=min(max((z+S/2)/S*N-.5,0),N-1.001); i,j=int(u),int(v); f,g=u-i,v-j; return float((H[j,i]*(1-f)+H[j,i+1]*f)*(1-g)+(H[j+1,i]*(1-f)+H[j+1,i+1]*f)*g)
    return map_coordinates(H,[(np.asarray(z)+S/2)/S*N-.5,(np.asarray(x)+S/2)/S*N-.5],order=1,mode='nearest')
def hx(h): return np.array([int(h[i:i+2],16)/255 for i in(1,3,5)])
jalan={}; benda=[]; titik={}; pohon=[]; larang=[] # larang: (x,z,r) tidak boleh ada pohon
def B(m,x,z,h=0,s=1.): benda.append([m,round(float(x),1),round(float(z),1),round(float(h)%360,1),round(float(s),2)])
def ratakan(H,x,z,r,tepi=20): y=float(di(gf(H,3),x,z)); d=np.hypot(X-x,Z-z); return mix(np.full_like(H,y),H,sm(r,r+tepi,d))
def pasangJalan(H,nm_,P,lebar,halus=26):
    L=garis(P); jalan[nm_]=dict(L=L,w=lebar); h=di(gf(H,1.5),L[:,0],L[:,1]); from scipy.ndimage import gaussian_filter1d as g1; h=g1(h,halus,mode='nearest'); d,i=jarak(L); jalan[nm_]['h']=h; return mix(h[i],H,sm(lebar*.5+2.5,lebar*.5+16,d)),d
def pecah(kotak,mn,mx): # bagi ladang
    x0,z0,x1,z1=kotak; w,d=x1-x0,z1-z0
    if max(w,d)<mx and (R.rand()<.55 or max(w,d)<mn*1.6): return [kotak]
    if w>d: c=x0+w*R.uniform(.38,.62); return pecah((x0,z0,c,z1),mn,mx)+pecah((c,z0,x1,z1),mn,mx)
    c=z0+d*R.uniform(.38,.62); return pecah((x0,z0,x1,c),mn,mx)+pecah((x0,c,x1,z1),mn,mx)
def rumah2(x,z,h,js=('rumah1','rumah2','rumah3')): B(js[R.randint(len(js))],x,z,h); larang.append((x,z,11))
TJ=dict(pohon1=0,pohon2=1,pohon3=2,pinus=3,pinussalju=4,semak=5,batu=6,palem=7,kaktus=8,batugurun=9)
def tanam(j,x,z,s): pohon.append((TJ[j],x,z,s))
if nm=='ladang':
    H=bising(1100,1,3)*17+bising(260,2,4)*4.5+12; sung=garis([(-1700,-150),(-1250,-260),(-900,-80),(-560,60),(-250,-60),(60,-230),(380,-200),(640,20),(980,120),(1300,-20),(1700,60)]); ds,_=jarak(sung); lb=26+9*bising(300,5,2); H=mix(np.minimum(H,5.),H,sm(60,260,ds)); H=np.maximum(H,2.2*sm(lb*.9,lb*1.6,ds)); H=mix(-3.8+0*H,H,sm(lb*.35,lb*1.25,ds))
    P1=[(-1536,520),(-1100,430),(-700,470),(-330,420),(0,250),(40,60),(60,-120),(60,-233),(62,-340),(110,-520),(300,-700),(520,-900),(700,-1200),(760,-1536)]; P2=[(-330,420),(-420,640),(-380,860),(-200,1060),(20,1250),(300,1536)]; P3=[(110,-520),(-200,-620),(-520,-560),(-860,-660),(-1200,-900),(-1536,-960)]; P4=[(300,-700),(700,-640),(1050,-760),(1536,-700)]; P5=[(-200,1060),(400,900),(800,760),(1200,820),(1536,760)]
    for k,p,w in(('utama',P1,8),('selatan',P2,6),('barat',P3,6),('timur',P4,6),('ladang',P5,5)): H,_=pasangJalan(H,k,p,w)
    # jembatan di (60,-233)
    d=np.hypot(X-60,(Z+233)); lz=(np.abs(X-60)<9)&(np.abs(Z+233)<34); H=np.where(lz,-3.8,H); H=np.where((np.abs(X-60)<11)&(np.abs(Z+233)>=34)&(np.abs(Z+233)<70),mix(5.2,H,sm(34,70,np.abs(Z+233))),H); titik['jembatan']=[60,-233,5.6]
    for i in(-1.5,-.5,.5,1.5): B('jembatan',60,-233+i*20,0); 
    for i in(-1,0,1): B('pilar',60,-233+i*20,0)
    a=math.radians(14); petak=pecah((-2300,-2300,2300,2300),150,430); U=CX*math.cos(a)+CZ*math.sin(a); V=-CX*math.sin(a)+CZ*math.cos(a)
    tnm=[('#c9a94a',.35,1.),('#86a83c',.8,.2),('#6f9a3a',1.,0),('#8a6a45',.05,0),('#b8bd55',.7,.55),('#e0bc3a',.35,1.),('#7a5d3e',.04,0),('#94b04a',.95,0)]
    desa=[(-330,470)]; biome='ladang'
elif nm=='gunung':
    lem=garis([(-1700,900),(-1200,820),(-760,560),(-480,220),(-120,40),(260,-60),(560,-330),(760,-700),(1000,-1100),(1200,-1700)]); dl,_=jarak(lem); g=sm(90,760,dl); rd=gf(1-np.abs(bising(840,5,3,.40))*2.4,2.); H=9+g*(64+210*np.clip(rd,0,1)**1.5)+g*bising(300,4,3,.4)*20+bising(500,6,3)*9*(1-g)+bising(110,8,2)*1.1; H=np.maximum(H,2.5); sung=garis([(-1700,820),(-1240,760),(-800,480),(-520,150),(-160,-40),(220,-140),(500,-400),(690,-740),(930,-1130),(1120,-1700)]); ds,_=jarak(sung); H=mix(np.minimum(H,6.),H,sm(30,170,ds)); H=mix(-2.6+0*H,H,sm(5,17,ds))
    P1=[(-1536,960),(-1150,890),(-720,640),(-420,300),(-100,120),(280,40),(620,-240),(830,-640),(1080,-1040),(1260,-1536)]; P2=[(-420,300),(-560,520),(-420,760),(-120,860),(160,1010),(420,1180),(560,1536)]; P3=[(280,40),(430,240),(700,330),(960,220),(1180,330)]; P4=[(830,-640),(560,-820),(300,-760),(60,-860)]
    for k,p,w in(('utama',P1,7),('selatan',P2,5),('timur',P3,5),('barat',P4,5)): H,_=pasangJalan(H,k,p,w,34)
    petak=[]; desa=[(-560,520)]; biome='gunung'
elif nm=='gurun':
    ng=garis([(-1700,-1050),(-1250,-900),(-900,-560),(-640,-120),(-300,120),(120,90),(480,260),(760,620),(1050,900),(1300,1300),(1500,1700)]); ds,_=jarak(ng); sung=ng
    H=9+bising(620,1,3)*7+bising(150,2,3)*2.2; bukit=1-np.abs(np.sin((X*.0085+Z*.0135)+bising(420,3,3)*4.2)); H+=bukit**2.2*5.5*sm(40,240,ds) # gelombang pasir
    mj=bising(560,7,3); tepi=sm(900,1480,np.maximum(np.abs(X),np.abs(Z))); mk=mj+tepi*.62-.55*np.exp(-((X+420)**2+(Z-420)**2)/(420**2))-.45*np.exp(-((X-560)**2+(Z+620)**2)/(440**2))-.35*np.exp(-(X**2+(Z+380)**2)/(360**2)); m1=sm(.26,.33,mk+bising(90,8,3)*.05); m2=sm(.44,.50,mk+bising(90,9,3)*.05); m3=sm(.66,.71,mk+bising(80,10,3)*.05); H+=m1*34+m2*38+m3*46 # bukit meja bertingkat
    lb=34+12*bising(260,5,2); din=sm(lb*2.6,lb*1.5,ds); H=mix(H,np.minimum(H,1.6+.02*ds),din); H=mix(-1.6+0*H,H,sm(5,15,ds)); H=np.maximum(H,-1.6)
    oas=np.hypot(X+640,(Z-560)*1.15)+bising(90,6,3)*16; H=mix(-2.4+0*H,H,sm(40,86,oas)); H=ratakan(H,-420,420,170,120); H=ratakan(H,560,-620,230,140); H=ratakan(H,0,-390,90,90); H=ratakan(H,-960,900,60,60); H=ratakan(H,960,-160,60,70); H=mix(-2.4+0*H,H,sm(30,74,oas))
    P1=[(-1536,300),(-1150,360),(-780,380),(-420,360),(-160,330),(140,360),(420,560),(700,900),(820,1180),(900,1536)]; P2=[(-420,360),(-380,40),(-250,-240),(0,-330),(300,-420),(560,-560),(820,-820),(1000,-1200),(1060,-1536)]; P3=[(-1536,-620),(-1150,-600),(-800,-520),(-420,-430),(0,-400),(380,-300),(760,-200),(1140,-260),(1536,-420)]
    for k,p,w,hl in(('utama',P1,7,34),('timur',P2,6,34),('rel',P3,5,70)): H,_=pasangJalan(H,k,p,w,hl)
    petak=[]; a=0; tnm=[]; desa=[(-420,420)]; biome='gurun'
else:
    pn=garis([(-1700,560),(-1300,420),(-980,520),(-700,300),(-430,120),(-230,260),(40,420),(330,380),(520,160),(820,100),(1100,260),(1380,200),(1700,340)]); dp,ip=jarak(pn); darat=np.where(Z<pn[ip,1],1,-1)*dp; H=mix(-14*sm(0,420,-darat)-1.2,2.2+sm(20,900,darat)*48+bising(520,3,4)*30*sm(60,520,darat),sm(-16,30,darat)); H+=bising(130,4,3)*3*sm(30,200,darat)
    for x,z,r,t in((-820,980,150,34),(620,900,210,46),(1180,860,90,20),(-240,1220,110,24)): d=np.hypot(X-x,(Z-z)*1.25)+bising(120,9,3)*34; H=np.maximum(H,mix(-14.,t*(1-(d/r)**2)+bising(60,10,3)*5,sm(r*1.25,r*.7,d)))
    lem=garis([(640,-1700),(560,-1250),(700,-820),(480,-460),(520,-140),(520,160)]); dl,_=jarak(lem); lbh=mix(60,150,sm(-1500,100,Z)); H=mix(np.minimum(H,4.+.02*dl),H,sm(lbh,lbh+240,dl)); H=mix(-3.2+0*H,H,sm(10,30,dl)); sung=lem; ds=dl
    H=ratakan(H,-300,60,150,90); H=ratakan(H,-960,180,130,90); H=ratakan(H,980,-90,150,90)
    P1=[(-1536,40),(-1200,60),(-960,40),(-620,-20),(-300,-60),(60,-20),(380,-120),(520,-176),(700,-210),(980,-250),(1300,-120),(1536,-160)]; P2=[(-300,-60),(-360,-380),(-180,-720),(-320,-1100),(-260,-1536)]; P3=[(980,-250),(1060,-560),(900,-900),(1040,-1250),(980,-1536)]; P4=[(-300,-60),(-300,60),(-240,170)]
    for k,p,w in(('utama',P1,8),('selatan',P2,6),('timur',P3,6),('pelabuhan',P4,7)): H,_=pasangJalan(H,k,p,w)
    lz=(np.abs(X-520)<32)&(np.abs(Z+176)<9); H=np.where(lz,-3.2,H); titik['jembatan']=[520,-176,5.]
    for i in(-1.5,-.5,.5,1.5): B('jembatan',520+i*20*math.cos(math.radians(14)),-176-i*20*math.sin(math.radians(14)),104)
    for i in(-1,0,1): B('pilar',520+i*20*math.cos(math.radians(14)),-176-i*20*math.sin(math.radians(14)),104)
    a=math.radians(-9); petak=pecah((-2300,-2300,2300,2300),170,420); U=CX*math.cos(a)+CZ*math.sin(a); V=-CX*math.sin(a)+CZ*math.cos(a); tnm=[('#b9b05a',.6,.4),('#7fa446',.95,0),('#92b255',.9,0),('#a08355',.08,0),('#cdb65c',.35,1.)]; desa=[(-300,60)]; biome='pesisir'
# ------------------------------------------------ warna
Hc=zoom(H,C/N,order=1); gy,gx=np.gradient(gf(H,.8),S/N); lereng=zoom(np.hypot(gx,gy),C/N,order=1); n1,n2,n3=(zoom(bising(k,b,o),C/N,order=1) for k,b,o in((180,21,4),(34,22,4),(700,23,3))); nh=gf(R.rand(C,C),.7); nh=(nh-nh.mean())/nh.std()
col=np.zeros((C,C,3)); rumput=np.ones((C,C)); kebun=np.zeros((C,C)); tanah=np.zeros((C,C)); tepiL=[]
if biome=='gurun':
    col[:]=hx('#d9b06f'); col=mix(col,hx('#e8c88d'),sm(-.4,.6,n1)[...,None]*.8); rp=.5+.5*np.sin((CX*.42+CZ*.66)+n2*9+n1*22); col*=(1-.055*rp*sm(.5,.15,lereng))[...,None]; st=.5+.5*np.sin(Hc*.95+n2*1.2); st2=.5+.5*np.sin(Hc*.31+n1*2); tb=mix(mix(hx('#b5663c'),hx('#d18a55'),st[...,None]),hx('#8e4a30'),(st2*.45)[...,None]); bt=sm(.42,.78,lereng+n2*.14); col=mix(col,tb,bt[...,None]); atas_=sm(38,46,Hc)*sm(.35,.15,lereng); col=mix(col,hx('#c98b55'),(atas_*.55)[...,None]); rumput=np.zeros((C,C))+.02; tanah=np.maximum(bt,.55)
    oasC=zoom(oas,C/N,order=1); hj=sm(190,88,oasC+n2*30); hs=sm(24,6,zoom(ds,C/N,order=1)+n2*6)*.55; hj=np.maximum(hj,hs); col=mix(col,mix(hx('#7f9a45'),hx('#a5a75a'),sm(-.5,.6,n2)[...,None]),(hj*.85)[...,None]); rumput=np.maximum(rumput,hj*.95); tanah*=1-hj
elif biome=='gunung':
    col[:]=hx('#eef3f8'); col=mix(col,hx('#d3e0ec'),sm(-.2,.8,n1)[...,None]*.6); bt=sm(.62,.95,lereng+n2*.16); col=mix(col,mix(hx('#8a8580'),hx('#6b6764'),sm(-.5,.5,n2)[...,None]),bt[...,None]); rumput=(1-bt)*sm(.1,.55,n1)*.22; tanah=bt
else:
    col[:]=hx('#7da343'); k=(math.cos(a),math.sin(a))
    for q,(x0,z0,x1,z1) in enumerate(petak):
        w,g_,kb=tnm[R.randint(len(tnm))]; M=(U>=x0)&(U<x1)&(V>=z0)&(V<z1)
        if not M.any(): continue
        arah=(x1-x0)>(z1-z0); t=(V-z0 if arah else U-x0)[M]; c=hx(w)*R.uniform(.92,1.08); st=.5+.5*np.sin(t*TAU/ (4.5 if g_<.1 else 6.) ) if (TAU:=math.tau) else 0; lj=(np.abs((t%24)-12)<.9); cc=c[None]*(1+.10*(st[:,None]-.5)*(2.2 if g_<.1 else 1)); cc[lj]*=.80; e=np.minimum(np.minimum(U[M]-x0,x1-U[M]),np.minimum(V[M]-z0,z1-V[M])); tp=sm(5,2,e)[:,None]; cc=mix(cc,hx('#7d9a48')[None],tp); col[M]=cc; rumput[M]=mix(g_,1.,tp[:,0]); kebun[M]=kb*(1-tp[:,0]); tanah[M]=(g_<.1)*(1-tp[:,0])*.9
        tepiL.append((x0,z0,x1,z1,arah))
    pad=sm(.18,.42,n3+n1*.35); col=mix(col,mix(hx('#79a03e'),hx('#a3b85a'),sm(-.5,.6,n2)[...,None]),pad[...,None]); rumput=mix(rumput,1.,pad); kebun*=1-pad; tanah*=1-pad
    if biome=='pesisir': bk=np.maximum(sm(.16,.34,lereng),sm(18,34,Hc)*.8); col=mix(col,mix(hx('#86a352'),hx('#b7ad6a'),sm(-.6,.6,n2)[...,None]),bk[...,None]); kebun*=1-bk; rumput=mix(rumput,.9,bk); tanah*=1-bk
    bt=sm(.55,.85,lereng+n2*.12); col=mix(col,mix(hx('#a39480'),hx('#7f7365'),sm(-.4,.4,n2)[...,None]),bt[...,None]); rumput*=1-bt; tanah=np.maximum(tanah,bt)
col*=(1+n2[...,None]*.13+n1[...,None]*.10+nh[...,None]*.028)
ps=sm(2.4,1.0,Hc) if biome!='gunung' else sm(1.6,.4,Hc)*.8; col=mix(col,hx({'ladang':'#b79a68','gunung':'#7f7a74','pesisir':'#e6cf96','gurun':'#c9a266'}[biome])*(1+n2[...,None]*.12),ps[...,None]); rumput*=1-sm(.2,.7,ps); kebun*=1-ps; tanah=np.maximum(tanah,ps)
dasar=sm(-.2,-3.,Hc); col=mix(col,hx({'ladang':'#5d6b45','gunung':'#56666c','pesisir':'#7fa58f','gurun':'#6f8a62'}[biome]),dasar[...,None])
semuaJ=np.vstack([np.c_[j['L'],np.full(len(j['L']),j['w'])] for j in jalan.values()]); dj,ij=jarak(semuaJ[:,:2],'C'); wj=semuaJ[ij,2]; pj=sm(.8,-.6,dj-wj*.5+n2*.8); bhu=sm(4.5,.5,dj-wj*.5+n2*1.8); cj=hx({'ladang':'#a58a64','gunung':'#b9b3ab','pesisir':'#8d8a84','gurun':'#b08a5c'}[biome]); bj=hx({'ladang':'#93804f','gunung':'#cfd2d3','pesisir':'#b3a273','gurun':'#c39a63'}[biome]); col=mix(col,bj,(bhu*.75)[...,None]); jl=cj*(1+.07*n2[...,None]+.05*nh[...,None]); bekas=np.exp(-((dj-wj*.22)/.75)**2); jl=jl*(1-.16*bekas[...,None]) 
if biome=='pesisir': jl=jl*.62; mar=(dj<.30); jl[mar]=hx('#e8e2cf')
col=mix(col,jl,pj[...,None]); rumput*=1-bhu; kebun*=1-bhu; tanah=np.maximum(tanah,bhu*.9)
# ------------------------------------------------ desa, benda, pohon
jd=lambda x,z: float(di(zoom(dj,N/C,order=1),x,z))
def dekatJalan(nmj,s,sisi,lj): L=jalan[nmj]['L']; i=int(np.clip(s,1,len(L)-2)); t=L[i+1]-L[i-1]; t/=np.linalg.norm(t); n=np.array([-t[1],t[0]])*sisi; return L[i]+n*lj,math.degrees(math.atan2(-n[0],-n[1])),t
def desaJalan(nmj,i0,i1,lgk,js,lj=17,pagar=True):
    for i in range(i0,i1,lgk):
        for s in(-1,1):
            if R.rand()<.86:
                p,h,t=dekatJalan(nmj,i+R.randint(-3,4),s,lj+R.uniform(-2,4))
                if di(H,*p)<2 or any(math.hypot(p[0]-b[1],p[1]-b[2])<19 for b in benda): continue
                rumah2(p[0],p[1],h+R.uniform(-5,5),js); q,_,_=dekatJalan(nmj,i,s,lj-10); pagar and B('pagar',q[0]+t[0]*6,q[1]+t[1]*6,h); pagar and B('pagar',q[0]-t[0]*6,q[1]-t[1]*6,h)
def cari(nmj,x,z): L=jalan[nmj]['L']; return int(np.argmin(np.hypot(L[:,0]-x,L[:,1]-z)))
def taruh(m,x,z,h=0,r=12,s=1.): B(m,x,z,h,s); larang.append((x,z,r))
def tiangListrik(nmj,i0,i1,lj=8):
    for i in range(i0,i1,15): p,h,t=dekatJalan(nmj,i,1,jalan[nmj]['w']*.5+lj); B('tiang',p[0],p[1],math.degrees(math.atan2(t[0],t[1])))
if nm=='ladang':
    a0=cari('utama',-520,450); a1=cari('utama',-170,340); desaJalan('utama',a0,a1,9,('rumah1','rumah2','rumah3','rumah1')); b0=cari('selatan',-360,480); desaJalan('selatan',b0+4,b0+60,9,('rumah1','rumah2','bengkel')); taruh('balai',-300,475,180,14); taruh('sekolah',-505,560,20,18); taruh('menaraair',-240,480,0,8); taruh('kincir',-690,560,150,8); taruh('lumbung',-640,400,90,14); taruh('silo',-622,415,0,5); taruh('silo',-617,409,0,5)
    for x,z,h in((830,700,30),(1130,900,-40),(-1150,520,10),(-900,360,60)): rumah2(x,z,h); taruh('lumbung',x+34,z+18,h+90,14); taruh('silo',x+20,z+30,0,5)
    taruh('pos',0,1235,180,16); titik['pos']=[0,1235]; titik['desa']=[-300,440]
    for i in range(26): x=-760+i*62; z=-430+40*math.sin(i*.7)+(-60 if x>-40 and x<200 else 0); titik.setdefault('parit',[]).append([round(x),round(z)])
    titik['kebun_artileri']=[[-880,-790],[-300,-860],[460,-1010],[980,-900]]; titik['hangar']=[-560,-700]; tiangListrik('utama',a0-120,a1+30); tiangListrik('barat',20,300)
    tnpa=[(60,-233,48)]
elif nm=='gunung':
    a0=cari('selatan',-520,470); desaJalan('selatan',a0-26,a0+66,9,('rumah1','rumah2','rumah3')); taruh('balai',-500,610,70,15); taruh('lumbung',-640,480,30,14); H=ratakan(H,60,-860,60,60); H=ratakan(H,1180,330,60,70); H=ratakan(H,420,1180,46,60); H=ratakan(H,-1150,820,50,50)
    titik.update(pos=[-1150,820],hangar=[60,-860],hangar2=[1180,330],depot=[300,-760],puncak=[430,560],desa=[-520,560]); taruh('pos',-1150,820,-60,16); tiangListrik('utama',60,900); tnpa=[]
elif nm=='gurun':
    a0=cari('utama',-640,370); a1=cari('utama',-210,340); desaJalan('utama',a0,a1,8,('rumahgurun',),17,False); taruh('tandair',-430,470,0,8); taruh('tandair',-560,310,20,8); taruh('balai',-330,470,190,15); taruh('menaraair',60,-470,0,8); taruh('gudang',-70,-452,3,16); taruh('gudang',120,-448,-6,16)
    for x,z,h in((-520,455,10),(-470,500,60),(-380,520,-20),(-290,300,170)): rumah2(x,z,h,('rumahgurun',))
    for x,z,h in((760,1040,40),(1000,-900,0),(-1000,470,-30)): rumah2(x,z,h,('rumahgurun',)); taruh('tandair',x+16,z+14,h,8)
    L=jalan['rel']['L']; hr=jalan['rel']['h']; q=np.r_[0,np.cumsum(np.hypot(*np.diff(L,axis=0).T))]
    for sj in np.arange(4,q[-1]-4,8.0): i=int(np.searchsorted(q,sj)); i=min(max(i,1),len(L)-1); t=(sj-q[i-1])/max(q[i]-q[i-1],1e-6); p=L[i-1]*(1-t)+L[i]*t; d_=L[min(i+1,len(L)-1)]-L[max(i-2,0)]; B('rel',p[0],p[1],math.degrees(math.atan2(d_[0],d_[1])))
    titik.update(pos=[-960,900],desa=[-420,420],stasiun=[0,-400],oasis=[-640,560],pos2=[960,-160],menara=[[-250,-350],[250,-470],[420,-480]]); titik['ladangminyak']=[[470,-690],[540,-740],[620,-700],[690,-640],[640,-560],[500,-540],[430,-600],[720,-730]]
    for x,z in titik['ladangminyak']: larang.append((x,z,14))
    larang.append((0,-400,70)); larang.append((-640,560,60)); taruh('pos',-960,900,-70,16); tiangListrik('timur',40,300,9); tnpa=[]
else:
    desaJalan('utama',cari('utama',-640,-20),cari('utama',60,-20),9,('rumah1','rumah2','rumah3','rumah3')); desaJalan('selatan',6,60,9,('rumah1','rumah2')); taruh('balai',-330,-100,0,15); taruh('mercusuar',-1020,560,0,8) if di(H,-1020,560)>1 else taruh('mercusuar',-980,470,0,8)
    for x,z,h in((-210,150,90),(-300,175,0),(-390,130,0)): taruh('gudang',x,z,h,16)
    taruh('pembangkit',-960,170,180,34); titik['pembangkit']=[-960,170]
    for i,(x,z) in enumerate(((930,-130),(955,-108),(980,-130),(1005,-108),(1030,-130),(980,-70),(1010,-62),(945,-66))): titik.setdefault('kilang',[]).append([x,z])
    larang.append((980,-95,80)); taruh('gudang',1060,-50,90,16); titik.update(pos=[-1290,130],posluar=[880,760],pelabuhan=[-250,330],desa=[-300,-40]); taruh('pos',-1290,130,-30,16)
    for x,z,h in((-330,250,0),(-250,272,0),(-160,296,0)): B('dermaga',x,z,h)
    for x,z in((-290,215),(-120,250)): taruh('derek',x,z,0,8)
    for x,z in((-240,190),(-262,205),(-180,205),(-420,170)): taruh('kontainer',x,z,R.uniform(0,30),6)
    tiangListrik('utama',40,1000); tnpa=[(520,-176,48)]
larang+=tnpa; LT=np.array(larang) if larang else np.zeros((0,3)); LK=cKDTree(LT[:,:2]) if len(LT) else None
lrN=zoom(lereng,N/C,order=1); djN=zoom(dj,N/C,order=1); wjN=zoom(wj,N/C,order=0)
def boleh(x,z,jj=5.): return abs(x)<1530 and abs(z)<1530 and di(H,x,z)>2.3 and di(djN,x,z)>di(wjN,x,z)*.5+jj and di(lrN,x,z)<.75 and all(math.hypot(x-LT[i,0],z-LT[i,1])>LT[i,2]+3 for i in LK.query_ball_point((x,z),48))
gel=np.zeros((N,N)) # bayangan lantai hutan
def T(j,x,z,s,jj=5.):
    if boleh(x,z,jj): tanam(j,x,z,s); return True
hutN=bising(330,51,4)
if biome=='gurun':
    for _ in range(1500):
        t=R.uniform(0,math.tau); q=84+abs(R.randn())*52; x,z=-640+math.sin(t)*q,560+math.cos(t)*q/1.15; T('palem' if R.rand()<.75 else 'semak',x,z,R.uniform(.75,1.25),3) if len(pohon)<330 else None
    for i in range(6,len(sung),3):
        for s in(-1,1): x,z=sung[i]+R.randn(2)*6+np.array([0,s*26]); R.rand()<.42 and T(('palem','semak','semak')[R.randint(3)],x,z,R.uniform(.7,1.15),3)
    for b in list(benda):
        if b[0]=='rumahgurun' and R.rand()<.8: T('palem',b[1]+R.uniform(9,14)*(1 if R.rand()<.5 else -1),b[2]+R.uniform(-9,9),R.uniform(.7,1.05),2)
    for _ in range(9000):
        x,z=R.uniform(-1530,1530,2); h=di(hutN,x,z)
        if len(pohon)<4200 and R.rand()<.35+h*.9: T('kaktus' if R.rand()<.62 else 'batugurun' if R.rand()<.6 else 'semak',x,z,R.uniform(.7,1.7),3)
    for _ in range(3000): x,z=R.uniform(-1530,1530,2); .30<di(lrN,x,z)<.75 and T('batugurun',x,z,R.uniform(1.,3.2),3)
elif biome!='gunung':
    ca,sa=math.cos(a),math.sin(a)
    for x0,z0,x1,z1,arah in tepiL: # barisan pohon penahan angin di tepi ladang
        for sisi in(0,1):
            if R.rand()>(.40 if biome=='ladang' else .22): continue
            pj_=(x1-x0) if arah else (z1-z0); j=('pohon1','pohon2','pohon3')[R.randint(3)]; 
            for t in np.arange(0,pj_,6.5):
                if R.rand()<.10: continue
                u,v=(x0+t,z1 if sisi else z0) if arah else (x1 if sisi else x0,z0+t); u+=R.randn()*1.2; v+=R.randn()*1.2; x,z=u*ca-v*sa,u*sa+v*ca; jj=j if R.rand()<.8 else 'pohon1'; T(jj,x,z,R.uniform(.8,1.3)); R.rand()<.6 and T('semak',x+R.randn()*2.5,z+R.randn()*2.5,R.uniform(.8,1.5),3)
    for _ in range(26000):
        x,z=R.uniform(-1530,1530,2); h=di(hutN,x,z)
        if h>.30+(.0 if biome=='ladang' else -.05) and len(pohon)<9500: T(('pohon1','pohon3','pohon1','pohon2')[R.randint(4)],x,z,R.uniform(.8,1.45))
    for _ in range(900): x,z=R.uniform(-1530,1530,2); T('semak' if R.rand()<.8 else 'pohon1',x,z,R.uniform(.8,1.4),3) if R.rand()<.5 else None
    for i in range(0,len(sung),4): # tepi sungai
        for s in(-1,1): x,z=sung[i]+R.randn(2)*7+np.array([0,s*46]); R.rand()<.5 and T('pohon3' if R.rand()<.5 else 'semak',x,z,R.uniform(.7,1.2),3)
else:
    for _ in range(42000):
        x,z=R.uniform(-1530,1530,2); y=di(H,x,z); h=di(hutN,x,z)+.12
        if h>.02+max(0,(y-150)/260) and len(pohon)<9500: T('pinussalju' if R.rand()<.6+.4*sm(60,150,y) else 'pinus',x,z,R.uniform(.65,1.45))
    for _ in range(1500): x,z=R.uniform(-1530,1530,2); di(lrN,x,z)>.4 and T('batu',x,z,R.uniform(.8,2.6),2)
PT=np.array(pohon); K=np.zeros((C,C),np.float32); iz=((PT[:,2]+S/2)/S*C).astype(int); ixx=((PT[:,1]+S/2)/S*C).astype(int); np.add.at(K,(iz,ixx),np.where((PT[:,0]<5)|(PT[:,0]==7),PT[:,3],.35*(PT[:,0]==5))); K=np.clip(gf(K,2.4)*24,0,1); lt=hx({'ladang':'#5c6b33','gunung':'#c9d4de','pesisir':'#6d7a3e','gurun':'#a98a4f'}[biome]); col=mix(col,lt,(K*.62)[...,None]); rumput*=1-.55*K
for b in benda: 
    if b[0] in('rumah1','rumah2','rumah3','balai','sekolah','lumbung','bengkel','gudang','pembangkit','kincir','rumahgurun'): i,j=int((b[2]+S/2)/S*C),int((b[1]+S/2)/S*C); r=20 if b[0]=='pembangkit' else 9; yy,xx=np.mgrid[max(0,i-r-6):min(C,i+r+6),max(0,j-r-6):min(C,j+r+6)]; w=sm(r+4,r-3,np.hypot(yy-i,xx-j)); col[yy,xx]=mix(col[yy,xx],hx('#a8946a') if biome!='gunung' else hx('#cfd3d4'),(w*.55)[...,None]); rumput[yy,xx]*=1-w*.8; kebun[yy,xx]*=1-w
lap=gf(H,5)-H; ao=np.clip(1-np.clip(lap,0,6)*.07,.62,1); col*=zoom(ao,C/N,order=1)[...,None]
col=np.clip(col,0,1); Image.fromarray((col*255).astype(np.uint8)).save(f'medan/{nm}_warna.webp',quality=80,method=6); mk=np.stack([rumput,tanah,kebun],-1); Image.fromarray((np.clip(zoom(mk,(.5,.5,1),order=1),0,1)*255).astype(np.uint8)).save(f'medan/{nm}_topeng.webp',quality=82,method=6)
q=np.round((H+40)*50).astype(np.int64); assert q.min()>=0 and q.max()<65536,(q.min(),q.max()); d=q.copy(); d[:,1:]-=q[:,:-1]; e=d.copy(); e[1:,1:]-=d[:-1,1:]; e[1:,0]=q[1:,0]-q[:-1,0]; e=e.astype(np.int16) if abs(e).max()<32768 else e; z=((e.astype(np.int64)<<1)^(e.astype(np.int64)>>63)).astype(np.uint16) # zigzag
pb=np.zeros(len(PT),dtype=[('x','<u2'),('z','<u2'),('s','u1'),('t','u1')]); pb['x']=np.round((PT[:,1]+S/2)/S*65535); pb['z']=np.round((PT[:,2]+S/2)/S*65535); pb['s']=np.clip(PT[:,3]*80,0,255); pb['t']=PT[:,0]
z8=z.view(np.uint8).reshape(N,N,2); np.savez(f'medan/{nm}.npz',lo=z8[...,0],hi=z8[...,1],pohon=np.frombuffer(pb.tobytes(),np.uint8),H=H)
jj={k:[[round(float(p[0]),1),round(float(p[1]),1)] for p in v['L'][::4]] for k,v in jalan.items()}; json.dump(dict(nama=nm,benda=benda,titik=titik,jalan=jj,lebar={k:v['w'] for k,v in jalan.items()},npohon=len(PT)),open(f'medan/{nm}.json','w'),separators=(',',':'))
print(nm,'tinggi',H.min().round(1),H.max().round(1),'pohon',len(PT),'benda',len(benda)); 
hs=np.clip(.80+(-gx*.7-gy*.7)*(.62 if biome=='gunung' else 1.1),.35,1.25); P=Image.fromarray((np.clip(np.where(zoom(H,2,order=1)[...,None]<0,hx({'ladang':'#4b8f9a','gunung':'#5a7f92','pesisir':'#2f8fb0','gurun':'#3f9a94'}[biome]),np.asarray(Image.fromarray((col*255).astype(np.uint8)).resize((1536,1536)))/255.)*zoom(hs,2,order=1)[...,None],0,1)*255).astype(np.uint8)); from PIL import ImageDraw; dr=ImageDraw.Draw(P); W=lambda x,z:((x+S/2)/2,(z+S/2)/2)
for t,x,z,s in pohon: 
    if t<5: u,v=W(x,z); dr.ellipse((u-1.2,v-1.2,u+1.2,v+1.2),fill=(48,92,40))
for b in benda: u,v=W(b[1],b[2]); dr.rectangle((u-3,v-3,u+3,v+3),fill=(190,60,40))
P.resize((900,900)).save(f'medan/{nm}_peta.jpg')
