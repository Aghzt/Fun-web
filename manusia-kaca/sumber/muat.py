import numpy as np, os, re
D='/home/user/kevin-mattheus-moerman/bodyparts3d/assets/BodyParts3D_data/'
def nama():
    P={}
    for l in open(D+'parts_list_e.txt',encoding='utf8'):
        q=l.rstrip('\n').split('\t')
        if len(q)>=2: P[q[0]]=q[1]
    return {f[:-4]:P.get(f[:-4],'?') for f in os.listdir(D+'stl')}
def stl(k):
    b=open(D+'stl/'+k+'.stl','rb').read(); n=int(np.frombuffer(b,'<u4',1,80)[0]); a=np.frombuffer(b,np.dtype([('n','<f4',3),('v','<f4',(3,3)),('a','<u2')]),n,84); v=a['v'].reshape(-1,3).astype(np.float64)
    u,i=np.unique(np.round(v,3),axis=0,return_inverse=True); f=i.reshape(-1,3); f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]; return u,f
