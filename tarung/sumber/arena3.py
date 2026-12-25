# arena3.py : Istana Karang, arena bawah laut Tarung Senja, dikemas jadi aset/karang.bin.gz (dimuat saat arenanya dipilih), dan benda baru jadi aset/benda2.bin.gz. Jalankan benda3.py 0/1 lebih dulu.
import sys,os,json,gzip,time; sys.dont_write_bytecode=True; import benda3; from benda3 import *
from concurrent.futures import ProcessPoolExecutor
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../aset/'); r=np.random.RandomState(7)
# nomor bahan mengikuti F_KOTA di shader.js: 0 polos, 3 menyala, 4 emas, 6 batu, 8 daun bergoyang, 23 lantai karang, 24 pasir, 25 karang hidup
def cabang(biji,tinggi,rapat,j0,datar=0): # karang bercabang: daftar ruas dari percabangan acak
    q=np.random.RandomState(biji); S=[]; 
    def tumbuh(p,d,j,n):
        L=tinggi*(.34+.16*q.rand())*(.78**(4-n)); e=p+d*L; S.append((p,e,j,j*.80)); 
        if n<=0: return
        for _ in range(2 if q.rand()<rapat else 3 if n>2 else 1): a=q.randn(3)*np.array([.75,.30,.0 if datar else .75]); dd=d+a; dd[1]=abs(dd[1])*.7+.35; tumbuh(e,dd/np.linalg.norm(dd),j*.78,n-1)
    for _ in range(3): d=q.randn(3)*np.array([.6,0,.0 if datar else .6])+np.array([0,1,0]); tumbuh(np.zeros(3),d/np.linalg.norm(d),j0,3)
    return S
def fcab(S):
    def f(p):
        o=None
        for a,b,x,y in S: d=kapsul(p,a,b,x,y); o=d if o is None else smin(o,d,.05)
        return o
    return f
def kolom(y1,patah=0):
    def f(p):
        a=np.arctan2(X(p),Z(p)); rr=R2(p); b=np.maximum(rr-.52-.035*np.cos(a*12)+.02*np.cos(Y(p)*2.1),np.maximum(-Y(p),Y(p)-y1-(.35*np.sin(X(p)*5+1)*np.sin(Z(p)*4+2) if patah else 0)))*.8
        L=[b,smaks(rr-.78,np.abs(Y(p)-.18)-.18,.05),smaks(rr-.66,np.abs(Y(p)-.46)-.09,.04)]
        if not patah: L+=[smaks(rr-.70,np.abs(Y(p)-y1)-.12,.05),kotak(p,(0,y1+.30,0),(.86,.18,.86),.05)]
        return np.minimum.reduce(L)
    return f
def kerangbesar(p): # singgasana kerang
    a=np.arctan2(X(p),Y(p)+.6); rr=np.sqrt(X(p)**2+(Y(p)+.6)**2); z=Z(p)+.13*rr**1.5*.55-.35; return smaks(np.maximum(rr-6.0-.32*np.cos(a*13),np.abs(a)*rr-1.18*rr),np.abs(z-.10*np.cos(a*13)*np.clip(rr/5,0,1))-.16,.10)*.55
BT={ # nama: f, lo, hi, res, segitiga, warna, bahan, fungsi warna
 'kolom':(kolom(6.6),(-.95,-.02,-.95),(.95,7.15,.95),90,1000,'#cfd8d6',6,None),'kolomp':(kolom(3.2,1),(-.85,-.02,-.85),(.85,3.8,.85),76,760,'#c3cfcd',6,None),'kolomr':(kolom(1.5,1),(-.85,-.02,-.85),(.85,2.1,.85),60,560,'#c8d2cc',6,None),
 'cab1':(fcab(cabang(3,2.2,.6,.17)),(-2.2,-.1,-2.2),(2.2,3.6,2.2),110,1500,'#ff5f8a',25,None),'cab2':(fcab(cabang(9,1.9,.5,.15)),(-2.2,-.1,-2.2),(2.2,3.4,2.2),110,1400,'#ff9a3a',25,None),'cab3':(fcab(cabang(17,2.6,.7,.13)),(-2.4,-.1,-2.4),(2.4,4.2,2.4),120,1500,'#b46bff',25,None),'kipas':(fcab(cabang(23,2.8,.35,.10,1)),(-2.6,-.1,-.3),(2.6,4.4,.3),140,1400,'#ffd23a',25,None),
 'otak':(lambda p:elip(p,(0,.1,0),(1.1,.85,1.0))-.07*np.sin(X(p)*9+2.6*np.sin(Z(p)*3.3))*np.sin(Y(p)*4+Z(p)*7+1.8*np.sin(X(p)*3.1)),(-1.3,-.3,-1.2),(1.3,1.1,1.2),70,1100,'#6fd08a',25,None),
 'pipa':(lambda p:np.minimum.reduce([smaks(np.abs(np.sqrt((X(p)-x-Y(p)*x*.12)**2+(Z(p)-z-Y(p)*z*.12)**2)-(.16+.05*np.clip(Y(p)/h,0,1)))-.05,np.maximum(-Y(p),Y(p)-h),.04) for x,z,h in((0,0,2.1),(.42,.10,1.5),(-.36,.22,1.7),(.10,-.42,1.2),(-.18,-.30,.9),(.35,.45,.8))])*.8,(-.95,-.05,-.95),(1.0,2.2,1.0),90,1300,'#ff7a4a',25,None),
 'batu1':(lambda p:elip(p,(0,.2,0),(1.5,1.0,1.2))-.16*derau(p,2.3)-.05*derau(p,6.1,1.),(-1.9,-.9,-1.6),(1.9,1.5,1.6),40,360,'#7f8f9c',6,None),'batu2':(lambda p:elip(p,(0,.8,0),(1.0,2.1,.9))-.18*derau(p,1.9,2.)-.05*derau(p,5.1),(-1.4,-1.5,-1.3),(1.4,3.2,1.3),40,380,'#74869a',6,None),
 'singgasana':(kerangbesar,(-6.6,-.8,-2.6),(6.6,6.2,1.1),150,5200,'#ffc9b0',0,None),'mutiara':(lambda p:bola(p,(0,0,0),.72),(-.8,-.8,-.8),(.8,.8,.8),40,700,'#e8fbff',3,None),'mutiarak':(lambda p:bola(p,(0,0,0),.26),(-.3,-.3,-.3),(.3,.3,.3),24,200,'#d8fbff',3,None),
 'kima':(lambda p:(lambda a,rr:np.minimum(smaks(np.abs(rr*(1-.10*np.cos(a*9))-.95-.0*a)-.07,np.maximum(np.abs(Y(p)-.30-.10*np.cos(a*9))-.30,-10),.05),elip(p,(0,.12,0),(.92,.16,.70))))(np.arctan2(X(p),Z(p)*1.35),np.sqrt(X(p)**2+(Z(p)*1.35)**2))*.75,(-1.2,-.1,-.95),(1.2,.80,.95),80,1000,'#cfe0ff',0,None),
 'peti':(lambda p:np.minimum(kotak(p,(0,.32,0),(.62,.30,.40),.03),kotak(geser(p,(0,.62,-.40))@np.array(Rx(-1.0),f4),(0,.12,.36),(.62,.14,.40),.08)),(-.7,-.02,-1.1),(.7,1.5,.5),60,700,'#8a5a30',6,None),'emas':(lambda p:elip(p,(0,.60,.02),(.54,.20,.33))-.035*np.abs(derau(p,26))-.03*derau(p,13),(-.62,.36,-.38),(.62,.92,.42),70,1200,'#f2b63c',4,None),
}
def bikin(k):
    f,lo,hi,res,tri,w,m,_=BT[k]; V,F,N=jaring(f,lo,hi,res,tri); a=np.zeros(len(V)); q=max(hi[i]-lo[i] for i in range(3))*.10
    for j,h in enumerate((.15,.35,.7,1.2,2.)): a+=np.clip((h*q-f((V+N*h*q).astype(f4)))/(h*q),0,1)*.5**j
    return k,(V,F,N,np.clip(1-a*.62,.12,1),W(w),m)
if __name__=='__main__':
    t0=time.time(); ex=ProcessPoolExecutor(4); M=dict(ex.map(bikin,sorted(BT,key=lambda k:-BT[k][4]))); P=[];I=[];N=[];C=[];A=[];MM=[];UU=[]; no=0; TP=[]; LP=[]
    def tambah(V,F,Nn,c,a,m,U=None):
        global no; P.append(V); I.append(F+no); N.append(Nn); C.append(np.clip(np.broadcast_to(c,(len(V),3)),0,1)); A.append(a); MM.append(np.full(len(V),m)); UU.append(np.zeros((len(V),2)) if U is None else U); no+=len(V)
    def pasang(k,p,s=1.,ry=0.,w=None,rx=0.,rz=0.,naung=0.):
        V,F,Nn,a,c,m=M[k]; R=np.array(Ry(ry)@Rx(rx)@Rz(rz)); s_=np.array(s if hasattr(s,'__len__') else (s,s,s),float); v=(V*s_)@R.T+np.array(p); n=(Nn/s_)@R.T; n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); c=W(w) if w else c; h=np.clip((v[:,1]-p[1])/max(.6,np.ptp(v[:,1])),0,1)[:,None]
        if m==25: c=c*(.55+.45*h)+h**3*.35*(1-c*.6)
        elif k=='singgasana': g=np.arctan2(V[:,0],V[:,1]+.6); c=mixw(c*(.80+.24*np.cos(g*13)[:,None]),'#ff8fb0',np.clip(1-np.sqrt(V[:,:1]**2+(V[:,1:2]+.6)**2)/6,0,1))
        elif m==6: c=c*(1+.10*derau(v.astype(f4),1.7)[:,None]); hj=np.clip(derau(v.astype(f4),1.1,1.3)[:,None]*2.2+.35*n[:,1:2],0,1)*.55; c=c*(1-hj)+W('#4f9a6a')*hj
        a=a*(1-.45*np.exp(-np.clip(v[:,1]-p[1],0,9)/.35))
        tambah(v,F,n,c,a,m); 
        if naung: TP.append((p[0],p[2],naung))
    pol=lambda a,rr,y=0:(np.sin(a)*rr,y,np.cos(a)*rr)
    # singgasana di utara (z negatif) dengan mutiara raksasa
    pasang('singgasana',(0,.35,-18.6),1.25,0.,naung=6); pasang('mutiara',(0,1.75,-16.9),1.35); LP.append((0,1.75,-16.9,.62,.92,1.,2.6)); pasang('batu1',(0,-.55,-17.2),(2.2,1.2,1.3),.3)
    # pilar berkeliling; sebagian patah
    for i in range(12):
        a=(i+.5)/12*2*PI; k=['kolom','kolom','kolomp','kolom','kolomr','kolomp','kolom','kolomr','kolom','kolomp','kolom','kolom'][i]
        if abs(np.sin(a)*16)<4 and np.cos(a)<0: continue
        x=pol(a,16.2,-.35); pasang(k,x,1.05,a,rx=r.uniform(-.03,.03),rz=r.uniform(-.03,.03),naung=1.3)
        if k=='kolom': y=7.75; pasang('mutiarak',(x[0],y,x[2]),1.35); LP.append((x[0],y,x[2],.45,.85,1.,1.25))
        else: pasang(['cab2','cab1','cab3'][i%3],(x[0],-.35+(3.2 if k=='kolomp' else 1.5)*1.05,x[2]),.42,a*3)
    # satu pilar rebah
    pasang('kolomp',(11.8,.15,-14.6),1.0,.6,rz=1.45); 
    # taman karang di antara pilar
    J=['cab1','otak','cab2','pipa','cab3','kipas','kima','otak','cab1','pipa','kipas','cab2']; WR=['#ff5f8a','#ff9a3a','#b46bff','#38c6d8','#ff6f5a','#ffd23a','#f06bd8','#5ad68a']
    for i in range(38):
        a=i/38*2*PI+r.uniform(-.05,.05); rr=r.uniform(14.6,19.5) if i%3 else r.uniform(14.0,14.9); 
        if abs(np.sin(a)*rr)<6.5 and np.cos(a)<0: continue
        k=J[i%12]; s=r.uniform(.55,1.05)*(1.25 if rr>17 else .72); pasang(k,pol(a,rr,-.45 if rr>15 else -.12),s,r.uniform(0,6),WR[(i*5)%8] if k!='kima' else None,naung=1.1*s)
        if k in('kipas','cab3') and i%2: x=pol(a,rr,1.6*s); LP.append((*x,*(W(WR[(i*5)%8])*.9+.1),.7))
    for i in range(26): a=r.uniform(0,2*PI); rr=r.uniform(20,34); pasang(['batu1','batu2','cab3','kipas','cab1','otak'][i%6],pol(a,rr,-1.1),r.uniform(1.3,2.8),r.uniform(0,6),None if i%6<2 else WR[i%8])
    pasang('peti',(-13.6,-.05,-7.2),1.15,1.0,naung=.9); pasang('emas',(-13.6,-.05,-7.2),1.15,1.0); LP.append((-13.4,.9,-7.0,1.,.75,.3,.55))
    pasang('kima',(13.3,-.05,-8.0),1.0,-1.0,naung=1.2); pasang('mutiarak',(13.3,.45,-8.0),.9); LP.append((13.3,.6,-8.0,.6,.95,1.,.8))
    # rumput laut: pita berliuk
    def pita(x,z,h,w,c,fz):
        n=9; t=np.linspace(0,1,n); cx=x+.30*np.sin(t*5+fz)*t*h*.25; cz=z+.26*np.cos(t*4.2+fz*2)*t*h*.25; y=-.5+h*t; b=w*(np.sin(np.clip(t*1.1+.08,0,1)*PI)**.6)*.5; an=fz+t*1.4; dx,dz=np.cos(an)*b,np.sin(an)*b; V=np.concatenate([np.stack([cx-dx,y,cz-dz],1),np.stack([cx+dx,y,cz+dz],1)]); nn=np.concatenate([np.stack([-np.sin(an),0*t+.25,np.cos(an)],1)]*2); nn/=np.linalg.norm(nn,axis=1,keepdims=True); g=np.arange(n-1); F=np.concatenate([np.stack([g,g+n,g+n+1],1),np.stack([g,g+n+1,g+1],1)]); tt=np.tile(t,2); tambah(V,F,nn,W(c)*(.45+.65*tt[:,None]),.35+.65*tt,8,np.stack([np.repeat([0.,1.],n),tt*0-1],1))
    for i in range(120):
        a=r.uniform(0,2*PI); rr=r.uniform(14.4,26); 
        if abs(np.sin(a)*rr)<5.5 and np.cos(a)<0: continue
        x=pol(a,rr); [pita(x[0]+r.randn()*.25,x[2]+r.randn()*.25,r.uniform(1.4,4.2)*(1.25 if rr>18 else .8),r.uniform(.16,.34),['#3fae6a','#2f8f7a','#7fc24a','#8a5fd0'][r.randint(4)],r.uniform(0,6)) for _ in range(3)]
    # lantai, bibir, dan pasir
    TPa=np.array(TP); na=128
    def cincin(rs,ys,m,c,nf=None):
        a=np.arange(na)/na*2*PI; V=[];K=[]
        for i,(q,y) in enumerate(zip(rs,ys)): V.append(np.stack([np.sin(a)*q,np.full(na,y) if np.isscalar(y) else y(a,q),np.cos(a)*q],1))
        V=np.concatenate(V); g=np.arange(na); h=(g+1)%na
        for i in range(len(rs)-1): K+= [np.stack([g+i*na,g+(i+1)*na,h+(i+1)*na],1),np.stack([g+i*na,h+(i+1)*na,h+i*na],1)]
        F=np.concatenate(K); n=np.zeros_like(V); e=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); 
        if e[:,1].mean()<0: F=F[:,::-1]; e=-e
        for j in range(3): np.add.at(n,F[:,j],e)
        n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9); d=np.hypot(V[:,None,0]-TPa[None,:,0],V[:,None,2]-TPa[None,:,1])/TPa[None,:,2]; o=np.prod(1-.62*np.exp(-d*d*.8),1); tambah(V,F,n,W(c),np.clip(o,.1,1),m)
    cincin([.02,.6,1.5,3,4.5,6,7.5,9,10,11,12,12.7,13.1],[0.]*13,23,'#d8e6e0'); cincin([13.1,13.14,13.16],[0.,-.04,-.42],6,'#b9c6c2'); cincin([13.16,13.9,13.94],[-.20,-.20,-.6],6,'#aebcb8')
    bukit=lambda a,q:-.55-.0*q+.55*np.sin(a*5+q*.35)*np.clip((q-15)/10,0,1)+.35*np.sin(a*9-q*.6)*np.clip((q-15)/8,0,1)-np.clip((q-26)/30,0,1)*2
    cincin([13.5,14.5,16,18,20,22.5,25,28,32,38,46],[bukit]*11,24,'#e6d3a6')
    V,F,Nn,Cc,Aa,m_,U=[np.concatenate(q) for q in(P,I,N,C,A,MM,UU)]; L=np.array(LP); Lb=np.zeros_like(V)
    for a in range(0,len(V),20000):
        w=L[None,:,:3]-(V[a:a+20000]+Nn[a:a+20000]*.03)[:,None]; d2=(w*w).sum(-1); n=np.maximum((w*Nn[a:a+20000][:,None]).sum(-1)/np.sqrt(d2+1e-6),0)*.8+.2; s=L[None,:,6]*1.7; k=n*s*1.1/(.35+d2*1.4/np.maximum(s,.5))*np.clip(1-d2/(49*s*s),0,1); Lb[a:a+20000]=(k[...,None]*L[None,:,3:6]**2.2).sum(1)
    Lb=Lb/(1+Lb); buf=bytearray(); info={'statis':{},'benda':{}}
    def tulis(b):
        while len(buf)%4: buf.append(0)
        o=len(buf); buf.extend(b); return o
    u8=lambda x:np.clip(np.round(np.nan_to_num(x)*255),0,255).astype(np.uint8); i8=lambda x:np.clip(np.round(np.nan_to_num(x)*127),-127,127).astype(np.int8)
    c0=(V.max(0)+V.min(0))/2; h=float((V.max(0)-V.min(0)).max()/2); n=len(V); Bq=np.zeros(n,dtype=[('p','<i2',3),('m','u1'),('a','u1'),('n','i1',4),('c','u1',4),('l','u1',4),('u','<i2',2)]); Bq['p']=np.round((V-c0)/h*32767); Bq['m']=m_; Bq['a']=u8(Aa); Bq['n'][:,:3]=i8(Nn); Bq['c'][:,:3]=u8(Cc); Bq['l'][:,:3]=u8(Lb); Bq['u']=np.clip(np.round(U*512),-32768,32767); o=tulis(Bq.tobytes()); lb=4 if n>65535 else 2; i=tulis(F.astype('<u4' if lb==4 else '<u2').tobytes()); info['statis']['a_karang']=dict(v=o,n=n,i=i,b=lb,ni=int(F.size),c=[round(float(x),5) for x in c0],h=round(h,6))
    zk=gzip.compress(bytes(buf),9); open(O+'karang.bin.gz','wb').write(zk); info['besarK']=len(zk); buf=bytearray(); BB=[];JJ=[];nv=ni=0
    for k in BD:
        d=np.load(f'{KJ}/b3_{k}.npz'); p,nn,c,a,ii,mm=[d[q] for q in 'PNCAIM']; n=len(p); hh=float(np.abs(p).max()); q=np.zeros(n,dtype=[('p','<i2',3),('m','u1'),('a','u1'),('n','i1',4),('c','u1',4)]); q['p']=np.round(p/hh*32767); q['m']=mm; q['a']=u8(a); q['n'][:,:3]=i8(nn); q['c'][:,:3]=u8(c); info['benda'][k]=[ni,int(ii.size),nv,round(hh,6),[round(float(x),3) for x in p.min(0)],[round(float(x),3) for x in p.max(0)]]; BB.append(q.tobytes()); JJ.append(ii.astype('<u2').tobytes()); nv+=n; ni+=int(ii.size)
    info['bendaV']=tulis(b''.join(BB)); info['bendaN']=nv; info['bendaI']=tulis(b''.join(JJ)); info['bendaNI']=ni; info['lampu']=[[round(float(x),3) for x in q]+['a_karang'] for q in LP]
    z=gzip.compress(bytes(buf),9); open(O+'benda2.bin.gz','wb').write(z); info['besar']=len(z); json.dump(info,open(O+'dunia2.json','w'),separators=(',',':')); print('benda2',round(len(z)/1e6,2),'MB, karang',round(len(zk)/1e6,2),'MB',len(F),'segitiga, benda',ni//3,'lampu',len(LP),round(time.time()-t0,1),'dtk')
