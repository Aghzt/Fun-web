import numpy as np, trimesh, sys
from PIL import Image
from trimesh.ray.ray_pyembree import RayMeshIntersector
def foto(M, arah='depan', px=600, kotak=None, out=None):
    # M: list (v,f,warna). arah: depan/belakang/kanan/kiri/atas
    V=[];F=[];C=[];n=0
    for v,f,c in M: V.append(v);F.append(f+n);C.append(np.tile(c,(len(f),1)));n+=len(v)
    V=np.vstack(V);F=np.vstack(F);C=np.vstack(C)
    d,u={'depan':((0,1,0),(0,0,1)),'belakang':((0,-1,0),(0,0,1)),'kanan':((1,0,0),(0,0,1)),'kiri':((-1,0,0),(0,0,1)),'atas':((0,0,-1),(0,-1,0)),'bawah':((0,0,1),(0,-1,0)),'serong':((.6,.8,0),(0,0,1))}[arah]; d=np.array(d,float); u=np.array(u,float); r=np.cross(d,u)
    P=np.stack([V@r,V@u],1); lo,hi=(P.min(0),P.max(0)) if kotak is None else (np.array(kotak[0]),np.array(kotak[1])); s=(hi-lo).max()*1.03/px; W=int((hi-lo)[0]/s)+4; H=int((hi-lo)[1]/s)+4; c0=(lo+hi)/2
    x,y=np.meshgrid((np.arange(W)-W/2)*s+c0[0],(H/2-np.arange(H))*s+c0[1]); D0=(V@d).min()-50; O=x[...,None]*r+y[...,None]*u+D0*d; O=O.reshape(-1,3); T=trimesh.Trimesh(V,F,process=False); I=RayMeshIntersector(T); t,ri,loc=I.intersects_id(O,np.tile(d,(len(O),1)),multiple_hits=False,return_locations=True); im=np.full((W*H,3),.10); N=T.face_normals[t]; N=N*np.sign(-(N@d))[:,None]; L=np.array(-d*.8+u*.45+r*-.4); L/=np.linalg.norm(L); sh=.25+.75*np.clip(N@L,0,1); im[ri]=C[t]*sh[:,None]; im=(np.clip(im,0,1)**.8*255).astype('u1').reshape(H,W,3); im=Image.fromarray(im); 
    if out: im.save(out,quality=88)
    return im
def jajar(L,out,h=600):
    L=[i.resize((max(1,int(i.width*h/i.height)),h)) for i in L]; W=sum(i.width for i in L)+6*(len(L)-1); c=Image.new('RGB',(W,h)); x=0
    for i in L: c.paste(i,(x,0)); x+=i.width+6
    c.save(out,quality=88)
