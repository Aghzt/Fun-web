# Menulis manusia.bin/.json
from ekspor import *; from cangkang import cangkang,NR,NC; from rambut import teksturHelai; import struct,concurrent.futures as cf
import os
OUT='/home/user/Fun-web/igd/aset/'; os.makedirs(OUT,exist_ok=True)
GY={'joko':'cepak','yohanes':'samping','lina':'hijab','ratna':'hijab','bima':'anakL','cika':'anakP','budi':'samping','agus':'cepak','rizky':'ikal','darto':'botak','made':'cepak','sri':'hijab','maya':'hijab','dewi':'sanggul','nisa':'panjang','tuti':'sanggul','rafi':'anakL','naya':'anakP','wulan':'sanggul','surya':'samping'}
UN=['eye-left-closure','eye-right-closure','eye-left-opened-up','eye-right-opened-up','eye-left-slit','eye-right-slit','eyebrows-left-down','eyebrows-right-down','eyebrows-left-inner-up','eyebrows-right-inner-up','eyebrows-left-up','eyebrows-right-up','mouth-open','mouth-corner-puller','mouth-depression','mouth-retraction','mouth-part-later','mouth-compression','mouth-elevation','nose-compression','neck-platysma']
SKL=20000.
def satu(n):
    V=bentuk(ORANG[n]); J=sendi(V); asal=J[0].copy(); V=V-asal; J=J-asal; gy=GY[n]; lp=gy=='hijab' or n in('surya',); vid,I,nb,j=(lpV,lpI,NB['p'],'p') if lp else (bajV,bajI,NB['b'],'b'); B=pakaian(V,vid,I,nb,j); C=pakaian(V,celV,celI,NB['c'],'c'); q=dict(J=J,dasar=ciut(V,lp)[DAS],V=V,baju=B,cel=C,lp=lp)
    for s in 'LR': g='helper-l-eye' if s=='L' else 'helper-r-eye'; e=V[sorted({v for f in G[g] for v,_ in f})]; c=(e.max(0)+e.min(0))/2; q['mata'+s]=np.r_[c,np.ptp(e,0).max()/2]
    if gy=='hijab':
        q['hijab']=kerudung(V,(B,vid,I),len(n)+3); d,i=cKDTree(V[:13380]).query(q['hijab']); W=WM[:13380][i].copy(); A=[TUL.index(f'{n}.{z}') for z in 'LR' for n in('upperarm01','lowerarm01','lowerarm02','wrist')]; a=W[:,A].sum(1)
        for z in 'LR': b=[TUL.index(f'{n}.{z}') for n in('upperarm01','lowerarm01','lowerarm02','wrist')]; t=W[:,b].sum(1); W[:,b]=0; W[:,b[0]]=t*.40; W[:,TUL.index('clavicle.'+z)]+=t*.34; W[:,TUL.index('spine01')]+=t*.26
        G3=W.reshape(HB,HK,-1)
        for _ in range(6): G3=(G3*2+np.concatenate([G3[:1],G3[:-1]])+np.concatenate([G3[1:],G3[-1:]])+np.roll(G3,1,1)+np.roll(G3,-1,1))/6
        G3[:,[0,-1]]=np.where((np.linalg.norm(q['hijab'].reshape(HB,HK,3)[:,0]-q['hijab'].reshape(HB,HK,3)[:,-1],axis=1)<.02)[:,None,None],(G3[:,:1]+G3[:,-1:])/2,G3[:,[0,-1]]); q['hijabW']=empat(G3.reshape(HB*HK,-1))
    else: q['rambut']=cangkang(V,gy,benih=sum(map(ord,n)))
    # sungkup oksigen mengikuti wajah
    eye=(q['mataL'][:3]+q['mataR'][:3])/2; sc=float((V[:13380,1].max()-eye[1])/.115); NV=normal(V,np.array([(f[0],f[i],f[i+1]) for f in F for i in (1,2)])); dep=np.where((NV[:13380,2]>.05)&(np.abs(V[:13380,0])<.07*sc)&(V[:13380,1]>eye[1]-.13*sc)&(V[:13380,1]<eye[1]+.03*sc)&(V[:13380,2]>eye[2]-.05*sc))[0]; tx=cKDTree(V[dep][:,:2])
    def zmuka(x,y): d,i=tx.query([x,y],k=6); return V[dep][i][:,2][d<.012*sc].max() if (d<.012*sc).any() else V[dep][i][0,2]
    M=[]; hid=max(V[dep][np.abs(V[dep][:,0])<.006][:,2]); 
    for a in range(24):
        t=a/24*2*np.pi; bx=.036*sc*np.cos(t)*(1-.18*np.sin(t)); by=eye[1]-.057*sc+.046*sc*np.sin(t); bz=zmuka(bx,by)+.002
        for r in range(9): u=r/8; f=(1-u**2.1); M.append((bx*f,(by-(eye[1]-.062*sc))*f+eye[1]-.062*sc,bz+(hid+.017*sc-bz)*np.sin(min(1,u*1.12)*np.pi/2)**.8+(-.004*sc if r==0 else 0)))
    q['masker']=np.array(M); q['tel']=[float(x) for x in (V[:13380][(np.abs(V[:13380,1]-eye[1]+.01*sc)<.02*sc)][:,0].max(),eye[1]-.012*sc,eye[2]-.088*sc)]
    q['tinggi']=float(np.ptp(V[:13380,1])); q['kaki']=float(V[:13380,1].min()); return n,q
# --- kain rapat hasil simulasi gravitasi (gravitasi.py, gravitasi2.py)
def rapat(vid,I): # topologi bersama: titik asal, titik tengah rusuk, lalu tiga cincin keliman supaya tepi kain tebal
    n=len(vid); K={}; N=[]
    def tg(a,b):
        k=(min(a,b),max(a,b))
        if k not in K: K[k]=n+len(K)
        return K[k]
    for a,b,c in I: x,y,z=tg(a,b),tg(b,c),tg(c,a); N+=[(a,x,z),(x,b,y),(z,y,c),(x,y,z)]
    E=np.array(list(K)); N=np.array(N); n1=n+len(E); arah={}
    for t in N:
        for i in range(3): arah[(t[i],t[(i+1)%3])]=t[(i+2)%3]
    tepi=[(a,b) for a,b in arah if (b,a) not in arah]; tp=np.array(sorted({v for e in tepi for v in e})); ke={v:i for i,v in enumerate(tp)}; dl=np.zeros(len(tp),int); m=len(tp); T=[]
    for a,b in tepi: dl[ke[a]]=dl[ke[b]]=arah[(a,b)]
    for a,b in tepi:
        for r in (0,1): p,q=n1+r*m+ke[a],n1+r*m+ke[b]; T+=[(q,p,p+m),(q,p+m,q+m)]
    W=WM[vid].copy(); nb=tetangga(n,I); dg=np.array([len(x) for x in nb]); fl=np.concatenate(nb); ow=np.repeat(np.arange(n),dg)
    for _ in range(7): m2=np.zeros_like(W); np.add.at(m2,ow,W[fl]); W=W*.5+.5*m2/dg[:,None] # bobot dihaluskan supaya keliman dan ketiak tidak tertarik runcing
    W=np.concatenate([W,(W[E[:,0]]+W[E[:,1]])/2]); R=PR[vid]-JR[0]; R=np.concatenate([R,(R[E[:,0]]+R[E[:,1]])/2]); nr=tetangga(n1,N); dr=np.array([len(x) for x in nr]); fr=np.concatenate(nr); orr=np.repeat(np.arange(n1),dr); dl0=np.zeros(n1,bool); dl0[tp]=True
    for _ in range(5): m3=np.zeros_like(R); np.add.at(m3,orr,R[fr]); R=np.where(dl0[:,None],R,R*.45+.55*m3/dr[:,None]) # motif kain mulus
    R=R; return dict(E=E,I=np.concatenate([N,T]),tp=tp,dl=dl,W=np.concatenate([W]+[W[tp]]*3),R=np.concatenate([R]+[R[tp]]*3),n=n1+3*m,n0=n)
def ciut(V,lp): # kulit di bawah baju dikecilkan sedikit supaya tidak menembus kain
    N=Nbody(V); y=PR[:,1]; k=float(np.ptp(V[:13380,1])/1.65); a=wl[:len(V)]>.45; d=np.where(a,.0075*ss(.585,.50,lenganT),.0085*ss(yleher-.012,yleher-.045,y)*ss(ypin-.30,ypin-.20,y)); d[13380:]=0; return V-N*(d*k)[:,None]
def keluar(q,X,V): # kain tidak boleh masuk ke badan
    tb=cKDTree(V[:13380]); Nb=Nbody(V)[:13380]
    for mn in (.0060,.0055):
        d,i=tb.query(X,k=5); s=((X[:,None]-V[i])*Nb[i]).sum(-1).max(1); X=X+Nb[i[:,0]]*np.clip(mn-s,0,.02)[:,None]
    return X
def halusTepi(q,X,putar=36): # garis kerah, lengan, dan keliman dibuat mulus
    X=X.copy(); n1=len(X); I=q['I']; I=I[(I<n1).all(1)]; e={}
    for t in I:
        for i in range(3): k=(min(t[i],t[(i+1)%3]),max(t[i],t[(i+1)%3])); e[k]=e.get(k,0)+1
    bi=np.array([k for k,c in e.items() if c==1]); tp=np.unique(bi); ct=np.zeros(n1); np.add.at(ct,bi.reshape(-1),1); X0=X.copy()
    for _ in range(putar): m=np.zeros_like(X); np.add.at(m,bi[:,0],X[bi[:,1]]); np.add.at(m,bi[:,1],X[bi[:,0]]); X[tp]=X[tp]*.5+.5*m[tp]/ct[tp][:,None]
    nb=tetangga(n1,I); g=X-X0; ring=tp # geser tetangganya juga supaya tidak terlipat
    for f in (.7,.45,.2):
        nx=np.unique(np.concatenate([nb[v] for v in ring])); nx=np.setdiff1d(nx,np.where(np.abs(g).sum(1)>0)[0]); gi={}
        for v in nx: w=[u for u in nb[v] if np.abs(g[u]).sum()>0]; gi[v]=g[w].mean(0)*f if w else 0
        for v in gi: g[v]=gi[v]
        ring=nx
    return X0+g
def beda(A,B): return np.round((A-B)*SKL/5)
DAS=np.unique(np.concatenate([kulV,gigV,bulV]))
if __name__=='__main__':
    ke2=np.full(19158,-1); ke2[DAS]=np.arange(len(DAS)); H={'tulang':TUL,'induk':[TUL.index(IND[b]) if IND[b] else -1 for b in TUL],'skala':SKL,'orang':{}}; buf=bytearray()
    def tulis(a,t): 
        while len(buf)%4: buf.append(0)
        o=len(buf); a=np.ascontiguousarray(a,dtype=t); buf.extend(a.tobytes()); return [o,int(a.size),{'<u2':'u16','<i2':'i16','u1':'u8','i1':'i8','<f4':'f32'}[t]]
    def bagian(V,Tt,I,uv=True): return dict(v=tulis(ke2[V],'<u2'),i=tulis(I,'<u2'),**({'uv':tulis(np.clip(U[Tt],0,1)*65535,'<u2')} if uv else {}))
    H['kulit']=bagian(kulV,kulT,kulI); H['gigi']=bagian(gigV,gigT,gigI); lid=np.isin(gigV,list({v for f in G['helper-tongue'] for v,_ in f})); H['gigi']['lidah']=tulis(lid,'u1'); 
    ub=np.zeros((len(bulV),2)); dk=cKDTree(PR[np.unique(kulV)]).query(PR[bulV])[0]
    for gg in ('helper-l-eyelashes-1','helper-l-eyelashes-2','helper-r-eyelashes-1','helper-r-eyelashes-2'): k=np.isin(bulV,list({v for f in G[gg] for v,_ in f})); x=PR[bulV][k][:,0]; ub[k,0]=(x-x.min())/np.ptp(x); ub[k,1]=np.clip(dk[k]/np.percentile(dk[k],96),0,1)
    yb={gg:PR[list({v for f in G[gg] for v,_ in f})][:,1].mean() for gg in ('helper-l-eyelashes-1','helper-l-eyelashes-2')}; at=max(yb,key=yb.get)[-1]; H['bulu']=dict(atas=tulis(np.isin(bulV,list({v for s in 'lr' for f in G[f'helper-{s}-eyelashes-{at}'] for v,_ in f})),'u1'),v=tulis(ke2[bulV],'<u2'),i=tulis(bulI,'<u2'),uv=tulis(ub*65535,'<u2'))
    b,w=empat(WM[DAS]); H['dasar']=dict(n=len(DAS),b=tulis(b,'u1'),w=tulis(w,'u1')); H['acuan']=tulis((PR[DAS]-JR[0])*SKL,'<i2')
    for nm,v,I in (('celana',celV,celI),): b,w=empat(WM[v]); H[nm]=dict(n=len(v),i=tulis(I,'<u2'),b=tulis(b,'u1'),w=tulis(w,'u1'),r=tulis(np.clip(PR[v]-JR[0],-1.6,1.6)*SKL,'<i2'))
    RP={}
    for nm,v,I in (('baju',bajV,bajI),('bajuP',lpV,lpI)): q=RP[nm]=rapat(v,I); b,w=empat(q['W']); H[nm]=dict(n=q['n'],n0=q['n0'],E=tulis(q['E'],'<u2'),tp=tulis(q['tp'],'<u2'),dl=tulis(q['dl'],'<u2'),i=tulis(q['I'],'<u2'),k=tulis(I,'<u2'),b=tulis(b,'u1'),w=tulis(w,'u1'),r=tulis(np.clip(q['R'],-1.6,1.6)*SKL,'<i2')); print(nm,q['n'],len(q['I']))
    H['hijab']=dict(n=HB*HK,i=tulis(HI,'<u2'),kol=HK); H['satuan']={}
    for u in UN:
        d=ekspresi(u)[DAS]; k=np.where(np.abs(d).max(1)>8e-5)[0]; H['satuan'][u]=dict(v=tulis(k,'<u2'),d=tulis(np.clip(d[k]*SKL*4,-32767,32767),'<i2'))
    with cf.ProcessPoolExecutor(4) as ex: hasil=dict(ex.map(satu,list(ORANG)))
    def kain(n,q):
        k=np.load(f'kain_{n}.npz'); r=RP['bajuP' if q['lp'] else 'baju']; n0=r['n0']; E=r['E']; d,b=(keluar(r,halusTepi(r,keluar(r,halusTepi(r,k[z]),q['V']),8),q['V']) for z in 'db'); c=np.round(d[:n0]*SKL); c0=c/SKL; tg=(c0[E[:,0]]+c0[E[:,1]])/2; m=beda(d[n0:],tg); pd=np.concatenate([c0,tg+m*5/SKL]); return dict(c=tulis(c,'<i2'),m=tulis(m,'<i2'),b=tulis(beda(b,pd),'<i2'))
    for n in ORANG:
        q=hasil[n]; o=dict(sendi=tulis(q['J'],'<f4'),p=tulis(q['dasar']*SKL,'<i2'),baju=kain(n,q),celana=tulis(q['cel']*SKL,'<i2'),lp=bool(q['lp']),mata=[q['mataL'].round(5).tolist(),q['mataR'].round(5).tolist()],tinggi=round(q['tinggi'],3),kaki=round(q['kaki'],4),masker=tulis(q['masker']*SKL,'<i2'),tel=[round(v,4) for v in q['tel']],umur=ORANG[n]['umur'],g=ORANG[n]['g'],gaya=GY[n])
        if 'hijab' in q: jt=np.load(f'jatuh_{n}.npz'); o['hijab']=dict(p=tulis(jt['d']*SKL,'<i2'),pb=tulis(beda(jt['b'],np.trunc(jt['d']*SKL)/SKL),'<i2'),b=tulis(q['hijabW'][0],'u1'),w=tulis(q['hijabW'][1],'u1'))
        else: o['rambut']=dict(nr=NR,nc=NC,g=[dict(p=tulis(P*SKL,'<i2'),e=tulis(e*255,'u1')) for P,e in q['rambut']])
        if os.path.exists(f'jatuh_{n}.npz') and 'rambut' in o: jt=np.load(f'jatuh_{n}.npz'); o['rambut']['g'][0]['p']=tulis(jt['a']*SKL,'<i2'); o['rambut']['g'][0]['pb']=tulis(beda(jt['b'],np.trunc(jt['a']*SKL)/SKL),'<i2')
        H['orang'][n]=o
    import gzip; open(OUT+'manusia.bin.gz','wb').write(gzip.compress(bytes(buf),9,mtime=0)); json.dump(H,open(OUT+'manusia.json','w'),separators=(',',':')); teksturHelai()
    from PIL import Image; import shutil
    for a in ('kulit_a','kulit_h','kulit_m','kulit_k'): shutil.copy(f'peta/{a}.jpg',OUT)
    Image.open('peta/helai.png').save(OUT+'helai.png',optimize=True); print('bin',len(buf)//1024,'KB','dasar',len(DAS)); print('gzip',os.path.getsize(OUT+'manusia.bin.gz')//1024)

    # dokter jaga: berkasnya sendiri, scrub disusun ulang ke topologi rapat
    from gravitasi import kurva
    a=json.load(open('dokter_asli.json')); raw=gzip.open('dokter_asli.bin.gz').read(); T={'u16':'<u2','i16':'<i2','u8':'u1','i8':'i1','f32':'<f4'}; r=RP['baju']; E=r['E']; q=a['baju']; X=np.frombuffer(raw,T[q[2]],q[1],q[0]).reshape(-1,3)/SKL; Y=np.concatenate([X,(X[E[:,0]]+X[E[:,1]])/2]); l,_=kurva(Y,r['I'][:len(bajI)*4]); 
    for _ in range(3): Y=l(Y,.45)
    buf=bytearray(); c=np.round(Y[:len(X)]*SKL); c0=c/SKL
    def salin(o):
        if isinstance(o,list) and len(o)==3 and isinstance(o[2],str): return tulis(np.frombuffer(raw,T[o[2]],o[1],o[0]),T[o[2]])
        return {k:salin(v) for k,v in o.items()} if isinstance(o,dict) else [salin(v) for v in o] if isinstance(o,list) and o and isinstance(o[0],(list,dict)) else o
    a.pop('baju'); a=salin(a); a['baju']=dict(c=tulis(c,'<i2'),m=tulis(beda(Y[len(X):],(c0[E[:,0]]+c0[E[:,1]])/2),'<i2')); open(OUT+'dokter.bin.gz','wb').write(gzip.compress(bytes(buf),9,mtime=0)); json.dump(a,open(OUT+'dokter.json','w'),separators=(',',':')); print('dokter',len(buf)//1024)
