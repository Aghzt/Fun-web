from kulit import *
ref=bentuk(dict(g=.55,umur=28,ras=(.15,.75,.1),berat=.5)); R=np.load('ras.npy'); M=np.load('rasm.npy'); P=R[...,:3]; Nr=R[...,3:6]; rm,rr,rl=R[...,6],R[...,7],R[...,8]; re=np.minimum(rr,rl); kep=(R[...,9]>.5)&M; tgn=(R[...,10]>.5)&M; mul=(R[...,11]>.5)&M; kaki=M&~kep&~tgn&~mul&(P[...,1]<-.3)
G=dasar()[2]; cen=lambda g: ref[[v for f in G[g] for v,_ in f]].mean(0); eL,eR=cen('helper-l-eye'),cen('helper-r-eye'); eY=(eL[1]+eR[1])/2; eX=abs(eL[0]); eZ=eL[2]; print('mata',eL.round(3)); mc=ref[[v for v in daerah()[0] if daerah()[0][v]==0]].mean(0) if False else cen('joint-mouth')
x,y,z=P[...,0],P[...,1]-eY,P[...,2]; ax=np.abs(x); g2=lambda cx,cy,sx,sy: np.exp(-((ax-cx)/sx)**2-((y-cy)/sy)**2)
n60=fbm(P,60,4); n220=fbm(P,240,3,5); n900=fbm(P,900,3,9); n2k=noise(P,2300,3); depan=kep&(Nr[...,2]>.12)
bibir=kep*(1-ss(6.7,7.6,rm+ (n220-.5)*.9))
# --- alis
t=(ax-.0105)/.0445; yb=.0165+.0052*np.sin(np.clip(t,0,1)*np.pi*.82)-.0035*np.clip(t-.55,0,1)/.45; th=.0046*np.clip(1-.62*t,.2,1)*ss(-.03,.12,t); dal=1-ss(.55,1.15,np.abs(y-yb)/np.maximum(th,1e-4)+(n900-.5)*.5); al=dal*ss(-.05,.06,t)*(1-ss(.9,1.02,t))*depan
sud=np.radians(np.interp(np.clip(t,0,1),[0,.15,.5,1],[72,48,20,-8])); ua=ax*np.cos(sud)+(y-yb)*np.sin(sud); va=-ax*np.sin(sud)+(y-yb)*np.cos(sud); q=np.stack([va*2100,ua*190,np.sign(x)*3+0*x],-1); st=noise(q,1,1)*.6+noise(q*[1.9,1.4,1],1,2)*.4; alis=al*ss(.36,.60,st+.16*al)
# --- janggut dan kumis
kumis=depan*ss(7.6,8.6,rm)*(1-ss(12.2,13.6,rm))*(y<-.045)*(P[...,1]>mc[1]-.002)*(1-ss(.026,.034,ax)); dag=kep*ss(7.5,8.8,rm)*(P[...,1]<mc[1]+.004)*ss(-.128,-.112,y)*ss(-.03,.012,z)*(1-ss(-.052,-.036,y-ax*.12)); q=np.stack([x*1500,y*420,z*1500],-1); tb=noise(q,1,4); titik=np.maximum(kumis,dag*.8)*ss(.60,.78,tb)
# --- batas rambut
az=np.degrees(np.arctan2(ax,z-(eZ-.085))); garis=np.interp(az,[0,14,28,42,55,66,76,86,98,110,125,145,180],[.066,.068,.071,.060,.036,.008,-.014,.018,.022,-.012,-.052,-.070,-.076])+(fbm(P,140,3,20)-.5)*.018; kepala=kep*ss(-.004,.007,y-garis)*(1-ss(.55,1,np.exp(-(((ax-.078)/.013)**2+((y+.012)/.034)**2+((z-(eZ-.088))/.022)**2)))); q=np.stack([x*1700,y*330,z*1700],-1); helai=kepala*(.45+.55*ss(.38,.68,noise(q,1,6)))
# --- terang/gelap dan merah
lum=.5+.16*(n60-.5)+.10*(n220-.5)+.05*(n900-.5); lum-=.055*kep*(ss(3,5,re)*(1-ss(8,14,re)))*(y<.004)+.04*kep*ss(2.6,3.4,re)*(1-ss(6.5,9,re))*(y>-.002); lum-=.05*kep*np.exp(-((y+.052)/.012)**2)*(ax<.022)*0+.03*(1-ss(-.14,-.09,y))*kep
rs=np.random.RandomState(4); idx=np.argwhere(depan)
for _ in range(26):
    c=P[tuple(idx[rs.randint(len(idx))])]; d=np.sqrt(((P-c)**2).sum(-1)); s=rs.uniform(.0005,.0011); lum-=(1-ss(s*.6,s*1.5,d))*rs.uniform(.05,.17)*kep
merah=.34+.30*(n60-.5)+.22*(fbm(P,320,3,30)-.5); merah+=kep*(.22*g2(.047,-.036,.024,.02)+.30*g2(0,-.04,.013,.012)*(z>eZ+.005)+.10*g2(0,-.103,.02,.012)+.16*(ax>.069)*(y>-.05)*(y<.03)+.2*(1-ss(2.5,6,re))); merah=np.where(mul,.95,merah)
# --- tangan dan kaki: buku jari, kuku
jt=lambda s,f,k: cen(f'joint-{s}-finger-{f}-{k}'); kuku=np.zeros_like(lum); buku=np.zeros_like(lum)
for s,sg in (('l',1),('r',-1)):
    a=jt(s,2,1);b=jt(s,5,1);w=cen(f'joint-{s}-hand'); pn=np.cross(b-a,jt(s,3,2)-w); pn/=np.linalg.norm(pn); pn*=np.sign(pn[1])
    for f in range(1,6):
        e=cen(f'joint-{s}-finger-{f}-4'); d3=jt(s,f,3); d=(e-d3); L=np.linalg.norm(d); d/=L; dn=pn if f>1 else np.cross(d,np.cross(pn,d))*0+np.cross(d,pn)*np.sign(np.dot(np.cross(d,pn),a-e))*-1; dn=dn/np.linalg.norm(dn); q=P-d3; al2=(q@d)/L; sam=np.cross(d,dn); sm=np.abs(q@sam); hd=Nr@dn; lb=.0052 if f!=1 else .0068; lb*=.85 if f==5 else 1
        kk=tgn*ss(.44,.50,al2)*(1-ss(1.08,1.16,al2))*(1-ss(lb*.86,lb,sm))*ss(.45,.62,hd)*(np.linalg.norm(q,axis=-1)<.05); kuku=np.maximum(kuku,kk)
        for k in (2,3): c=jt(s,f,k); buku=np.maximum(buku,tgn*np.exp(-(((P-c)**2).sum(-1))/.0065**2)*ss(-.1,.5,hd))
lum-=.09*buku; merah+=.16*buku+.12*tgn; lum+=.05*kuku
# --- tinggi halus (pori, garis bibir, garis buku jari)
sel=np.abs(noise(P,1500,11)-.5)*2; pori=ss(0,.35,sel); tg=.5+.16*(pori-.8)*kep*(1-bibir)+.10*(n2k-.5)+.10*(n900-.5); 
al3=np.arctan2(y-(mc[1]-eY),np.maximum(np.abs(x),1e-5)); tg+=bibir*(.20*(noise(np.stack([x*2300+3*n220,rm*.25,0*x],-1),1,14)-.5)); tg-=.22*buku*(ss(.45,.75,noise(np.stack([P[...,1]*900,P[...,0]*150,P[...,2]*900],-1),1,15))); tg+=.10*kuku; tg+=.05*alis+.05*titik
# --- keriput (untuk lansia)
def garis2(v,lebar): return np.exp(-(v/lebar)**2)
kr=np.zeros_like(lum); fr=depan*ss(.03,.042,y)*(1-ss(.066,.08,y))*(1-ss(.045,.066,ax))
for i,h in enumerate((.037,.046,.055,.064)): kr+=fr*garis2(y-h-.003*np.cos(x*38+i)-(fbm(P,45,2,40+i)-.5)*.007,.0009)*(.7+.5*noise(P,70,50+i))
o1=eX+.0185; dx=ax-o1; dy=y+.001; rrr=np.hypot(dx,dy); th2=np.arctan2(dy,dx)
for a in (-.75,-.3,.12,.52): kr+=depan*garis2((th2-a-.25*np.sin(rrr*160+a))*rrr,.0007)*ss(.001,.006,rrr)*(1-ss(.018,.031,rrr))*(dx>-.004)*.9
pt=np.array([[.0175,-.0375],[.0215,-.046],[.0265,-.056],[.031,-.067],[.0335,-.078]]); dmin=np.full_like(lum,9.)
for a,b in zip(pt[:-1],pt[1:]): v=b-a; s=np.clip(((ax-a[0])*v[0]+(y-a[1])*v[1])/(v@v),0,1); dmin=np.minimum(dmin,np.hypot(ax-a[0]-s*v[0],y-a[1]-s*v[1]))
kr+=depan*1.7*garis2(dmin,.0019); 
for k in (0,1,2): kr+=depan*.75*garis2(y+.0165+.0042*k-.010*((ax-eX)/.02)**2*.35,.0008)*(np.abs(ax-eX)<.021)
kr+=depan*.6*garis2(ax-.006-.0015*np.sin(y*300),.0008)*ss(.006,.012,y)*(1-ss(.026,.034,y)); kr+=kep*.5*garis2(np.sin((y+.13)*150+4*fbm(P,30,2,60)),.18)*(1-ss(-.135,-.118,y))*(z>-.0)
kr+=kep*(1-bibir)*.7*(rm<13)*(rm>7.5)*garis2(np.sin(x*820+3*n60),.25)*(P[...,1]>mc[1])*(ax<.02)*.6
kering=1-np.clip(kr,0,1.6)/1.6
basah=np.clip(.45+.30*kep*(g2(0,-.03,.012,.03)+g2(0,.045,.03,.014)*.8+g2(.03,-.03,.012,.012)*.5)+.35*bibir+.6*(kep*(1-ss(1.6,2.8,re)))+.3*kuku+.12*(n220-.5),0,1)
ao=np.asarray(Image.open('peta/ao.png').convert('L').resize((N,N),Image.BICUBIC),np.float32)[::-1]/255; ao=np.where(M,ao,1)
kapiler=np.clip(np.maximum(bibir,np.maximum(kuku*.9,kep*(1-ss(2.2,3.3,re))*.8)),0,1); kapiler=np.where(mul,1,kapiler)
mask=kep*0+0; bulu=np.clip(alis,0,1)
def tulis(n,ch,uk=N,q=88):
    A=np.stack([dilat(np.clip(c,0,1).astype(np.float32)[...,None],M,14)[...,0] for c in ch],-1)[::-1]; A=(A*255+.5).astype(np.uint8); im=Image.fromarray(A[...,0] if A.shape[-1]==1 else A)
    if uk!=N: im=im.resize((uk,uk),Image.LANCZOS)
    im.save(f'peta/{n}.jpg',quality=q,subsampling=0,optimize=True); print(n,os.path.getsize(f'peta/{n}.jpg')//1024,'KB')
tulis('kulit_a',[lum,merah,ao],1536,86); tulis('kulit_h',[tg],2048,80); tulis('kulit_m',[kapiler,bulu,np.maximum(titik,helai)],2048,80); tulis('kulit_k',[kering,basah],1024,86) if False else tulis('kulit_k',[kering,basah,0*lum],1024,86)
np.save('kepala_mask.npy',kepala.astype(np.float32)[::4,::4])
