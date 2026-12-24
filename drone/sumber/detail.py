# tekstur rincian tanah yang bisa diulang: R serat rumput, G tanah/kerikil, B salju/pasir, plus normal air
import numpy as np; from scipy.ndimage import gaussian_filter as gf; from PIL import Image
r=np.random.RandomState(4); n=1024; g=lambda a,s: gf(a,s,mode='wrap'); nz=lambda a:(a-a.mean())/a.std()
R=np.zeros((n,n)); 
for i in range(26000): # helai rumput sintetis
    x,z=r.rand(2)*n; a=r.rand()*6.283; L=r.randint(9,22); v=r.uniform(-1,1.4); t=np.arange(L); X=(x+np.cos(a)*t+np.sin(a)*(t/L)**2*4).astype(int)%n; Z=(z+np.sin(a)*t).astype(int)%n; R[Z,X]=R[Z,X]*.3+v*(1-t/L*.5)
R=nz(g(R,.7))*.8+nz(g(r.rand(n,n),14))*.35
G=nz(g(r.rand(n,n),1.1))*.5+nz(g(r.rand(n,n),5))*.6; 
for i in range(1500): x,z=r.randint(0,n,2); q=r.randint(2,6); yy,xx=np.mgrid[-q:q+1,-q:q+1]; m=(yy**2+xx**2)<q*q; k=np.clip(1-(yy+xx+q)/(2.5*q),-.6,1.3); G[(z+yy[m])%n,(x+xx[m])%n]=k[m]*1.8*r.uniform(.6,1.2)
G=g(G,.6); B=nz(g(r.rand(n,n),2.))*.35+nz(g(r.rand(n,n),22))*.8; X,Z=np.meshgrid(np.arange(n),np.arange(n)); B+=.35*np.sin((Z*.05*2*np.pi/ (n/1024)*(1/1.6384)*.5)+nz(g(r.rand(n,n),30))*1.4)
im=np.stack([np.clip(.5+k*.16,0,1) for k in(R,G,B)],-1); Image.fromarray((im*255).astype(np.uint8)).save('/home/user/Fun-web/drone/aset/detail.webp',quality=74,method=6)
h=np.zeros((512,512)); X,Z=np.meshgrid(np.arange(512),np.arange(512))
for i in range(60): kx,kz=r.randint(-14,15,2); f=max(1,np.hypot(kx,kz)); h+=np.cos((X*kx+Z*kz)/512*6.28318+r.rand()*6.28)/f**1.15
h=nz(h); h=h-.25*np.abs(h); dz,dx=np.gradient(np.pad(h,1,mode='wrap')); dx,dz=dx[1:-1,1:-1],dz[1:-1,1:-1]; N=np.stack([np.clip(.5-dx*2.2,0,1),np.clip(.5-dz*2.2,0,1),np.clip(.5+h*.18,0,1)],-1); Image.fromarray((N*255).astype(np.uint8)).save('/home/user/Fun-web/drone/aset/ombak.webp',quality=86,method=6)
