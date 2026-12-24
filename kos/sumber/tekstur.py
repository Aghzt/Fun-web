# 16 lapisan bahan 512x512: warna (abu ternormal, diwarnai di shader) + relief + kasar. Berulang tanpa sambungan.
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, distance_transform_edt as edt
N=512; R=np.random.RandomState(36); yy,xx=np.mgrid[0:N,0:N]/N
def nz(f,o=5,g=.5,s=0,ax=1,ay=1): # derau fraktal berulang
    r=np.random.RandomState(s); a=np.zeros((N,N)); w=1; t=0
    for k in range(o):
        fx,fy=max(1,int(f*ax*2**k)),max(1,int(f*ay*2**k))
        if max(fx,fy)>N//2: break
        q=r.rand(fy,fx); u=xx*fx; v=yy*fy; i=u.astype(int); j=v.astype(int); u-=i; v-=j; u=u*u*(3-2*u); v=v*v*(3-2*v); A=q[j%fy,i%fx]*(1-u)+q[j%fy,(i+1)%fx]*u; B=q[(j+1)%fy,i%fx]*(1-u)+q[(j+1)%fy,(i+1)%fx]*u; a+=w*(A*(1-v)+B*v); t+=w; w*=g
    return a/t
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def sel(n,s): # voronoi berulang: jarak1, jarak2, id
    r=np.random.RandomState(s); p=r.rand(n,2); P=np.concatenate([p+[a,b] for a in(-1,0,1) for b in(-1,0,1)]); from scipy.spatial import cKDTree; d,i=cKDTree(P).query(np.stack([xx,yy],-1).reshape(-1,2),k=2); return d[:,0].reshape(N,N),d[:,1].reshape(N,N),(i[:,0]%n).reshape(N,N)
retak=lambda n,s,w=.0035:(lambda q:ss(w,0,(q[1]-q[0])+.02*(nz(12,3,.5,s+9)-.5)*0)*ss(.45,.62,nz(5,3,.5,s+3)))(sel(n,s))
W=np.zeros((16,N,N,3)); H=np.zeros((16,N,N)); K=np.zeros((16,N,N))
def isi(i,c,h,k,t=None): c=np.clip(c,0,1); W[i]=c[...,None]*(np.ones(3) if t is None else t); H[i]=np.clip(h,0,1); K[i]=np.clip(k,0,1)
# 0 plester tua: noda lembap, retak rambut
a=nz(4,6,.55,1); b=nz(2,4,.5,2); r=retak(9,3,.0026)*ss(.52,.66,nz(3,4,.5,77)); lb=ss(.55,.75,nz(3,5,.55,4)); t=np.stack([1-.10*lb-.05*b,1-.12*lb-.08*b,1-.20*lb-.14*b],-1); isi(0,.86+.16*(a-.5)-.10*lb-.30*r+.05*(nz(90,2,.5,5)-.5),.5+.18*(nz(40,4,.6,6)-.5)-.20*r+.10*(a-.5),.80-.1*lb,t)
# 1 cat minyak mengelupas: lapisan cat di atas plester
f=nz(5,6,.6,11); m=ss(.60,.615,f+.10*(nz(34,3,.5,12)-.5)); tp=ss(.585,.605,f+.10*(nz(34,3,.5,12)-.5))-m; c=.80+.12*(nz(3,5,.55,13)-.5)-.06*ss(.6,.8,nz(6,4,.5,14)); pl=.98+.12*(nz(30,4,.5,15)-.5); t=np.where(m[...,None]>.5,np.array([1.28,1.20,1.10]),np.array([1.,1.,1.])); isi(1,c*(1-m)+pl*m-.22*tp,.62-.30*m+.10*tp+.06*(nz(60,3,.5,16)-.5),.36+.45*m,t)
# 2 tegel kunci 20 cm, 4x4 = 80 cm
u,v=(xx*4)%1-.5,(yy*4)%1-.5; q=np.stack([np.abs(u),np.abs(v)]); d=np.hypot(u,v); a=np.arctan2(v,u); kel=ss(.012,-.012,d-(.27+.09*np.cos(4*a))); bn=ss(.012,-.012,d-(.12+.045*np.cos(8*a))); sd=ss(.012,-.012,np.hypot(.5-q[0],.5-q[1])-(.20+.03*np.cos(4*np.arctan2(.5-q[1],.5-q[0])))); gr=ss(.010,-.010,np.abs(np.abs(u)+np.abs(v)-.47)-.022); C=np.ones((N,N,3))*np.array([.80,.74,.60]); 
for mk,cl in((gr,(.42,.22,.16)),(sd,(.30,.40,.36)),(kel,(.46,.20,.15)),(bn,(.84,.70,.42))): C=C*(1-mk[...,None])+np.array(cl)*mk[...,None]
nt=ss(.484,.494,np.maximum(q[0],q[1])); au=nz(6,6,.55,21); au2=ss(.52,.75,nz(3,5,.55,22)); id_=R.rand(4,4)[(yy*4).astype(int)%4,(xx*4).astype(int)%4]; W[2]=np.clip(C*(.80+.26*au+.10*(id_-.5))[...,None]*(1-.30*au2[...,None])*(1-.55*nt[...,None]),0,1); H[2]=.6-.35*nt+.05*(nz(50,3,.5,23)-.5); K[2]=np.clip(.30+.25*au2+.4*nt,0,1)
# 3 ubin 30 cm, 3x3
u,v=(xx*3)%1-.5,(yy*3)%1-.5; nt=ss(.486,.495,np.maximum(abs(u),abs(v))); id_=R.rand(3,3)[(yy*3).astype(int)%3,(xx*3).astype(int)%3]; bk=nz(26,3,.6,31); k2=ss(.5,.8,nz(4,5,.55,32)); isi(3,(.88+.07*(id_-.5)+.10*(bk-.5)-.16*k2)*(1-.5*nt),.6-.35*nt+.03*(id_-.5),.26+.3*k2+.4*nt,np.stack([1-0*k2,1-.05*k2,1-.12*k2],-1))
# 4 kayu: serat sepanjang v
g1=nz(6,5,.6,41,ax=3.2,ay=.35); s1=np.sin((xx*9+1.6*nz(3,3,.5,42,ax=1,ay=.5))*2*np.pi)*.5+.5; g2=nz(60,3,.55,43,ax=2.2,ay=.06); po=ss(.66,.80,nz(110,2,.5,44,ax=2,ay=.05)); isi(4,.72+.30*(g1-.5)+.12*(s1-.5)+.22*(g2-.5)-.25*po,.55+.18*(g2-.5)-.25*po,.52+.2*(g1-.5)+.2*po)
# 5 plafon triplek + bekas bocor
b=nz(2,5,.55,51); ci=ss(.50,.53,b)*(1-ss(.53,.62,b)); dl=ss(.53,.70,b); q=np.maximum(abs((xx*2)%1-.5),abs((yy*2)%1-.5)); gs=ss(.490,.497,q); isi(5,(.90+.06*(nz(20,4,.5,52)-.5)-.20*ci-.10*dl)*(1-.42*gs),.6-.4*gs+.05*(nz(60,2,.5,53)-.5),np.full((N,N),.9),np.stack([1-.02*dl-.05*ci,1-.10*dl-.20*ci,1-.24*dl-.42*ci],-1))
# 6 keramik 10 cm, 8x8 dengan nat berjamur
u,v=(xx*8)%1-.5,(yy*8)%1-.5; nt=ss(.455,.480,np.maximum(abs(u),abs(v))); id_=R.rand(8,8)[(yy*8).astype(int)%8,(xx*8).astype(int)%8]; j=nz(4,5,.6,61); kr=ss(.52,.80,j); isi(6,(.93+.05*(id_-.5)-.22*kr)*(1-nt*(.35+.45*j)),.65-.35*nt+.05*(id_-.5),.16+.35*kr+.4*nt,np.stack([1-.10*kr,1-.06*kr,1-.22*kr],-1))
# 7 semen
r=retak(8,71,.003); sp=ss(.70,.80,nz(120,2,.5,72)); isi(7,.78+.26*(nz(4,7,.6,73)-.5)-.14*sp-.42*r,.5+.22*(nz(50,4,.6,74)-.5)-.3*r-.12*sp,.82-.10*ss(.5,.8,nz(3,4,.5,75)))
# 8 genteng: baris bertumpuk
kl,br=8,6; v=(yy*br)%1; u=(xx*kl+.5*((yy*br).astype(int)%2))%1; lk=np.sin(u*np.pi)**.7; id_=np.random.RandomState(8).rand(br,kl)[(yy*br).astype(int)%br,((xx*kl+.5*((yy*br).astype(int)%2)).astype(int))%kl]; lt=ss(.5,.75,nz(7,5,.6,81)); isi(8,(.62+.35*lk+.22*(id_-.5))*(.55+.45*ss(0,.12,v))-.25*lt+.12*(nz(40,3,.5,82)-.5),.25+.45*lk+.3*(1-v),np.full((N,N),.85),np.stack([1-.35*lt,1-.02*lt,1-.12*lt],-1))
# 9 kain tenun
wv=(np.sin(xx*2*np.pi*96)*np.sin(yy*2*np.pi*96)*.5+.5); isi(9,.82+.10*(wv-.5)+.12*(nz(5,5,.55,91)-.5)-.10*ss(.6,.8,nz(3,4,.55,92)),.5+.25*(wv-.5)+.12*(nz(10,4,.5,93)-.5),np.full((N,N),.95))
# 10 bata berlumut
br,kl=8,4; y=(yy*br); b=y.astype(int); v=y%1-.5; u=(xx*kl+.5*(b%2))%1-.5; id_=np.random.RandomState(10).rand(br,kl)[b%br,((xx*kl+.5*(b%2)).astype(int))%kl]; nt=np.maximum(ss(.455,.485,abs(u)),ss(.40,.46,abs(v))); lm=ss(.48,.72,nz(4,6,.6,101)); isi(10,(.78+.30*(id_-.5)+.25*(nz(24,4,.6,102)-.5))*(1-nt*.25)-.22*lm,.65-.42*nt+.2*(nz(40,3,.5,103)-.5),np.full((N,N),.9),np.stack([1-.42*lm-.05*nt,1-.05*lm+.22*nt,1-.35*lm+.25*nt],-1))
# 11 tanah dan rumput kering
p=nz(8,7,.65,111); bt=ss(.62,.70,nz(30,3,.6,112)); isi(11,.62+.55*(p-.5)+.18*bt,.4+.5*(p-.5)+.3*bt,np.full((N,N),.95),np.stack([np.ones((N,N)),.96+.10*nz(5,4,.5,113),.85+.1*nz(4,4,.5,114)],-1))
# 12 rotan anyam
u,v=xx*24,yy*24; pr=((u.astype(int)+v.astype(int))%2); lk=np.where(pr==0,np.sin((v%1)*np.pi),np.sin((u%1)*np.pi)); isi(12,.55+.38*lk+.14*(nz(20,3,.5,121)-.5),.2+.7*lk,np.full((N,N),.6))
# 13 logam bercat, karat tipis
k=ss(.62,.74,nz(6,6,.62,131)); isi(13,.90+.05*(nz(3,4,.5,132)-.5)-.28*k,.6-.10*k+.08*k*(nz(60,3,.6,133)-.5),.34+.5*k,np.stack([1-0*k,1-.32*k,1-.55*k],-1))
# 14 kertas
sr=nz(110,2,.6,141); isi(14,.90+.09*(sr-.5)+.08*(nz(3,5,.55,142)-.5)-.10*ss(.62,.85,nz(4,4,.55,143)),.5+.12*(sr-.5),np.full((N,N),.92),np.stack([np.ones((N,N)),1-.04*nz(3,4,.5,144),1-.12*nz(3,4,.5,144)],-1))
# 15 daun: tulang daun
v=np.abs(np.sin((xx*3+yy*8)*2*np.pi)); isi(15,.74+.24*(nz(6,5,.55,151)-.5)+.10*ss(.93,1,v),.5+.25*ss(.90,1,v)+.1*(nz(20,3,.5,152)-.5),.45+.2*nz(5,4,.5,153),np.stack([1+.25*ss(.6,.8,nz(4,4,.5,154)),np.ones((N,N)),np.ones((N,N))*.9],-1))
if __name__=='__main__':
    # normal dari relief (berulang), simpan: warna 4x4 dan (nx,ny,kasar) 4x4
    kuat=np.array([1.6,2.4,2.2,2.0,2.4,1.4,2.2,2.2,3.4,1.8,3.6,3.2,2.6,1.5,1.0,1.6]); A=np.zeros((N*4,N*4,3)); B=np.zeros_like(A)
    for i in range(16):
        h=gf(H[i],.7,mode='wrap'); dx=(np.roll(h,-1,1)-np.roll(h,1,1))*kuat[i]*3; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*kuat[i]*3; l=np.sqrt(dx*dx+dy*dy+1); y,x=(i//4)*N,(i%4)*N; A[y:y+N,x:x+N]=W[i]; B[y:y+N,x:x+N]=np.stack([-dx/l*.5+.5,dy/l*.5+.5,K[i]],-1); print(i,'rata',W[i].mean((0,1)).round(2))
    o='/home/user/Fun-web/kos/aset/'; import os; os.makedirs(o,exist_ok=True); Image.fromarray((np.clip(A,0,1)*255+.5).astype(np.uint8)).save(o+'bahan_w.jpg',quality=88,optimize=True); Image.fromarray((np.clip(B,0,1)*255+.5).astype(np.uint8)).save(o+'bahan_n.jpg',quality=80,subsampling=0,optimize=True); print([os.path.getsize(o+f)//1024 for f in('bahan_w.jpg','bahan_n.jpg')]); Image.open(o+'bahan_w.jpg').resize((1200,1200)).save('t.png')
