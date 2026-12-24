# Rambut dari kartu: tiap kartu berisi beberapa helai, tumbuh dari kulit kepala mengikuti arah sisir.
from ekspor import *
def permukaan(V):
    hd=np.array([(f[0],f[i],f[i+1]) for f,s in zip(F,isl) if s==13333 for i in (1,2)]); Nv=normal(V,np.array([(f[0],f[i],f[i+1]) for f in F for i in (1,2)])); return hd,Nv
def garisRambut(P,eye,sc):
    x,y,z=P[...,0]/sc,(P[...,1]-eye[1])/sc,(P[...,2]-eye[2])/sc; az=np.degrees(np.arctan2(np.abs(x),z+.085)); h=np.interp(az,[0,14,28,42,55,66,76,86,98,110,125,145,180],[.066,.068,.071,.060,.036,.008,-.014,.018,.022,-.012,-.052,-.070,-.076]); return y-h,az,x,y,z
GAYA={ # n kartu, panjang(az,y), arah sisir, angkat, lebar
 'samping':dict(n=1900),'cepak':dict(n=2100),'ikal':dict(n=1900),'botak':dict(n=900),'sanggul':dict(n=1700),'panjang':dict(n=1900),'bob':dict(n=1800),'anakL':dict(n=1700),'anakP':dict(n=1800)}
def rambut(V,gaya,benih=3,K=6):
    r=np.random.RandomState(benih); eL,eR=(V[SK['joints'][f'eye.{s}____head']].mean(0) for s in 'LR'); eye=(eL+eR)/2; hd,Nv=permukaan(V); top=V[:13380,1].max(); sc=(top-eye[1])/.115; n=GAYA[gaya]['n']; A,B,C=V[hd[:,0]],V[hd[:,1]],V[hd[:,2]]; ar=np.linalg.norm(np.cross(B-A,C-A),axis=1)
    cen=(A+B+C)/3; d0,az,_,yy,_=garisRambut(cen,eye,sc); w=ar*(d0>-.004); 
    if gaya=='botak': w=w*((az>62)&(yy<.052+.0*az))
    w/=w.sum(); i=r.choice(len(hd),n*2,p=w); u,v=r.rand(2,n*2); k=u+v>1; u[k]=1-u[k]; v[k]=1-v[k]; P=A[i]+(B[i]-A[i])*u[:,None]+(C[i]-A[i])*v[:,None]; N=Nv[hd[i,0]]*(1-u-v)[:,None]+Nv[hd[i,1]]*u[:,None]+Nv[hd[i,2]]*v[:,None]; N/=np.linalg.norm(N,axis=1,keepdims=True)
    tel=np.exp(-(((np.abs(P[:,0]/sc)-.078)/.012)**2+((P[:,1]-eye[1])/sc+.012)**2/.034**2+((P[:,2]-eye[2])/sc+.088)**2/.02**2)); ok=np.where(tel<.4)[0][:n]; P,N=P[ok],N[ok]; n=len(P); d0,az,x,y,z=garisRambut(P,eye,sc); mhk=eye+np.array([0,.045,-.095])*sc; E=np.array([1.,0,0]); Yv=np.array([0,1.,0]); Zv=np.array([0,0,1.]); atas=ss(.045,.085,y); rn=lambda s:r.normal(0,s,(n,1))
    ur=r.rand(n)
    if gaya in('samping','ikal','anakL'):
        blh=.028; arah=np.where((x>blh)[:,None],E*.9-Yv*.35+Zv*.15,-E*.95+Zv*.35-Yv*.05); sis=-Yv*.95-Zv*.35; D=arah*atas[:,None]+sis*(1-atas[:,None]); L=(.016+.040*atas)*(.8+.4*ur)*({'anakL':.85}.get(gaya,1)); L=L+.012*atas*ss(.02,.09,z+.085); ang=.55*atas+.25; wd=.0075
        if gaya=='ikal': L*=1.15
        if gaya=='anakL': D=(Zv*.9-Yv*.35+E*np.sign(x)[:,None]*.15)*atas[:,None]+sis*(1-atas[:,None])
    elif gaya=='cepak': D=(Zv*.8+E*.1)*atas[:,None]+(-Yv*.9-Zv*.3)*(1-atas[:,None]); L=(.009+.008*atas)*(.8+.4*ur); ang=np.full(n,.75); wd=.0055
    elif gaya=='botak': D=-Yv*.9-Zv*.45+0*N; L=.013*(.8+.5*ur); ang=np.full(n,.35); wd=.007
    elif gaya in('sanggul',): b=eye+np.array([0,.055,-.185])*sc; D=b-P; L=np.linalg.norm(D,axis=1)*1.12; ang=np.full(n,.10); wd=.010
    elif gaya=='panjang': s0=np.sign(x+1e-6)*np.ones(n); D=(E*s0[:,None]*.95-Yv*.25-Zv*.35)*atas[:,None]+(-Yv)*(1-atas[:,None]); L=(.24+.07*ur)*np.ones(n)-(.05*(1-atas)); ang=np.full(n,.22); wd=.013
    else: s0=np.sign(x+1e-6); D=np.where((z+.085>.055)[:,None]&(atas>.2)[:,None],Zv*.95-Yv*.5+E*s0[:,None]*.12,(E*s0[:,None]*.95-Yv*.3-Zv*.15)*atas[:,None]+(-Yv)*(1-atas[:,None])); L=np.where((z+.085>.055)&(atas>.2),.085,.135+.02*ur)*(.95+.1*ur)*({'anakP':.92}.get(gaya,1)); ang=np.full(n,.25); wd=.0115
    L=L*sc; wd=wd*sc; D=D+r.normal(0,.10 if gaya!='cepak' else .28,(n,3)); D/=np.linalg.norm(D,axis=1,keepdims=True); tr=cKDTree(V[np.unique(hd)]); uid=np.unique(hd); bd=cKDTree(V[:13380]); Q=np.zeros((n,K,3)); TT2=np.zeros((n,K,3)); lay=(.0012+.006*r.rand(n)*(1 if gaya not in('cepak','botak') else .5))*sc; X=P-N*.0015*sc; dr=D-N*(D*N).sum(1,keepdims=True); dr/=np.maximum(np.linalg.norm(dr,axis=1,keepdims=True),1e-6); dr=dr*(1-ang[:,None])+N*ang[:,None]; ph=r.rand(n)*6.28
    for q in range(K):
        Q[:,q]=X; dr/=np.linalg.norm(dr,axis=1,keepdims=True); TT2[:,q]=dr; X=X+dr*(L/(K-1))[:,None]
        d,j=bd.query(X); Nn=Nv[j]; sd=((X-V[j])*Nn).sum(1); vol={'samping':.011,'ikal':.015,'anakL':.009,'cepak':.004,'botak':.004,'sanggul':.003,'panjang':.007,'bob':.010,'anakP':.009}[gaya]*sc; tj=lay+vol*np.sin(np.pi*min(1,.25+q/K*.75))*(.35+.65*atas); ps=np.clip(tj-sd,0,.03*sc); X=X+Nn*ps[:,None]; tarik=np.clip(sd-tj,0,1)*ss(-.075,-.02,(X[:,1]-eye[1])/sc)*(.8 if gaya not in('panjang','bob','anakP') else .72); X=X-Nn*tarik[:,None]; tuju=D.copy(); 
        if gaya=='sanggul': tuju=b-X; tuju/=np.maximum(np.linalg.norm(tuju,axis=1,keepdims=True),1e-6); hd2=(tuju*Nn).sum(1); tuju=tuju+(Yv*1.6-Zv*.4)*ss(.35,.85,-hd2)[:,None]; tuju=tuju-Nn*(tuju*Nn).sum(1,keepdims=True); tuju/=np.maximum(np.linalg.norm(tuju,axis=1,keepdims=True),1e-6)
        if gaya in('panjang','bob','anakP'): tuju=tuju*(1-ss(.075,.01,(X[:,1]-eye[1])/sc))[:,None]+(-Yv)*ss(.075,.01,(X[:,1]-eye[1])/sc)[:,None]
        tuju=tuju-Nn*np.maximum((tuju*Nn).sum(1,keepdims=True)*-1,0)*-1*0; dr=dr*.35+tuju*.65; g=np.clip((X[:,1]*0+q/K),0,1)
        if gaya in('panjang','bob','anakP'): dr=dr+(-Yv)*(.55+.9*q/K)
        elif gaya!='sanggul': dr=dr+(-Yv)*(.10+.25*q/K)*(1-atas[:,None]*.5)
        if gaya=='ikal': dr=dr+np.stack([np.sin(q*2.1+ph),np.cos(q*1.7+ph)*.6,np.cos(q*2.1+ph)],1)*.55
        inw=(dr*Nn).sum(1,keepdims=True); near2=(sd<.012*sc)[:,None]; dr=dr-Nn*np.where(near2&(inw<0),inw,0)
    S=np.zeros((n,K,3)); Wd=np.zeros((n,K,3)); lb=np.array([.75,1,1,.95,.8,.45]) if K==6 else np.ones(K)
    for q in range(K): d,j=bd.query(Q[:,q]); S[:,q]=Nv[j]; c=np.cross(TT2[:,q],Nv[j]); c/=np.maximum(np.linalg.norm(c,axis=1,keepdims=True),1e-6); Wd[:,q]=c*wd*lb[q]
    pos=np.stack([Q-Wd*.5,Q+Wd*.5],2).reshape(-1,3); nor=np.repeat(S[:,:,None],2,2).reshape(-1,3); tan=np.repeat(TT2[:,:,None],2,2).reshape(-1,3); kol=r.randint(0,4,n); uu=np.stack([np.repeat(kol[:,None],K,1)/4+.01,np.repeat(kol[:,None],K,1)/4+.24],2); vv=np.repeat(np.repeat(np.linspace(0,1,K)[None,:,None],n,0),2,2); uv=np.stack([uu,vv],-1).reshape(-1,2); I=[]
    a=np.arange(n)[:,None]*K*2
    for q in range(K-1): I+=[a+np.array([[q*2,q*2+1,q*2+2]]),a+np.array([[q*2+1,q*2+3,q*2+2]])]
    I=np.concatenate(I); acak=np.repeat(r.rand(n),K*2)
    G0=dict(q=Q,s=S,w=np.repeat((wd*lb)[None],n,0),k=kol,a=r.rand(n))
    if gaya=='sanggul': # gelungan
        m=360; gq=np.zeros((m,K,3)); gs=np.zeros((m,K,3)); th=r.rand(m)*6.28; el=np.arccos(1-2*r.rand(m)); R=.036*sc*(.9+.2*r.rand(m)); o=[]; pb=[];nb=[];tb=[];ub=[];ib=[]
        for e in range(m):
            for q in range(K):
                a1=th[e]+q*.26; dd=np.array([np.cos(a1)*np.sin(el[e]),np.sin(a1)*np.sin(el[e]),np.cos(el[e])*.7]); t=np.array([-np.sin(a1),np.cos(a1),.12]); w=np.cross(t,dd); w/=np.linalg.norm(w)+1e-9; c=b+dd*R[e]; gq[e,q]=c; gs[e,q]=dd
                for sg in(-.5,.5): pb.append(c+w*sg*.011*sc); nb.append(dd); tb.append(t); ub.append(((e%4)/4+(.01 if sg<0 else .24),q/(K-1)))
            z0=len(pos)+e*K*2
            for q in range(K-1): ib+=[(z0+q*2,z0+q*2+1,z0+q*2+2),(z0+q*2+1,z0+q*2+3,z0+q*2+2)]
        pos=np.concatenate([pos,pb]); nor=np.concatenate([nor,nb]); tan=np.concatenate([tan,tb]); uv=np.concatenate([uv,ub]); I=np.concatenate([I,ib]); acak=np.concatenate([acak,np.repeat(r.rand(m),K*2)]); G0=dict(q=np.concatenate([Q,gq]),s=np.concatenate([S,gs]),w=np.concatenate([G0['w'],np.full((m,K),.011*sc)]),k=np.concatenate([kol,np.arange(m)%4]),a=r.rand(n+m))
    return dict(pos=pos,nor=nor,tan=tan/np.maximum(np.linalg.norm(tan,axis=1,keepdims=True),1e-6),uv=uv,idx=I,acak=acak,G=G0)
def teksturHelai(w=512,h=512): # alfa helai: 4 kolom variasi
    from PIL import Image
    r=np.random.RandomState(2); o=np.zeros((h,w),np.float32); ys=np.arange(h)/h
    for k in range(4):
        for _ in range(30):
            x0=k*w/4+r.uniform(8,w/4-8); am=r.uniform(-5,5); fr=r.uniform(.5,1.4); p=r.rand()*6; L=r.uniform(.62,1.02); tb=r.uniform(1.0,2.3); a=r.uniform(.6,1); cx=x0+am*np.sin(ys*fr*6+p)*ys; lebar=tb*np.clip((L-ys)/.35,0,1)**.6; X=np.arange(w)[None]; d=np.abs(X-cx[:,None]); s=np.clip(lebar[:,None]+.5-d,0,1)*a*(ys<L)[:,None]; o=np.maximum(o,s)
    Image.fromarray((o*255).astype(np.uint8)).save('peta/helai.png',optimize=True); return o
if __name__=='__main__':
    from lihat import bersih,jala,bahan,kamera,lampu,simpan; import bpy,math; al=teksturHelai(); bersih(); ku=bahan('k',(.5,.3,.2),.5,.1); mt=bahan('m',(.9,.9,.88),.2); m=bpy.data.materials.new('r'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.02,.015,.013,1); b.inputs['Roughness'].default_value=.42; im=bpy.data.images.load('./peta/helai.png'); t=nt.nodes.new('ShaderNodeTexImage'); t.image=im; nt.links.new(t.outputs['Color'],b.inputs['Alpha']); mg=bahan('g',(.6,.58,.55),.5); x=0; hd2=np.array([(f[0],f[i],f[i+1]) for f,s in zip(F,isl) if s==13333 for i in (1,2)])
    for n,gy in (('budi','samping'),('rizky','ikal'),('agus','cepak'),('darto','botak'),('wulan','sanggul'),('nisa','panjang'),('naya','anakP')):
        V=bentuk(ORANG[n]); e=(V[SK['joints']['eye.L____head']].mean(0)+V[SK['joints']['eye.R____head']].mean(0))/2; d=[x,0,0]-e; jala('k',V+d,hd2).data.materials.append(ku); jala('e',V+d,segitiga(['helper-l-eye','helper-r-eye'])[:,:,0]).data.materials.append(mt); R=rambut(V,gy); uv=R['uv'].copy(); uv[:,1]=1-uv[:,1]; o=jala('r',R['pos']+d,R['idx'],None); l=o.data.uv_layers.new(); un,inv=np.unique(R['idx'],return_inverse=True); l.data.foreach_set('uv',uv[R['idx'].reshape(-1)].reshape(-1)); o.data.materials.append(m); x+=.27; print(gy,len(R['pos']),len(R['idx']))
    c=(x-.27)/2; kamera((c-.35,-2.2,.12),(c,0,-.02),2*math.degrees(math.atan(.135*7/2.2)),1540,330,40); lampu((c-1.2,-1.6,1.3),45,.8,t=(c,0,0)); lampu((c+1.6,.6,.9),30,.8,(.8,.9,1),t=(c,0,0)); w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.45,.5,.55,1); w.node_tree.nodes['Background'].inputs[1].default_value=.6; simpan('./rambut.png')
