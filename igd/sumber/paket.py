# Menulis manusia.bin/.json
from ekspor import *; from cangkang import cangkang,NR,NC; from rambut import teksturHelai; import struct,concurrent.futures as cf
OUT='../aset/'; os.makedirs(OUT,exist_ok=True)
GY={'joko':'cepak','yohanes':'samping','lina':'hijab','ratna':'hijab','bima':'anakL','cika':'anakP','budi':'samping','agus':'cepak','rizky':'ikal','darto':'botak','made':'cepak','sri':'hijab','maya':'hijab','dewi':'sanggul','nisa':'panjang','tuti':'sanggul','rafi':'anakL','naya':'anakP','wulan':'sanggul','surya':'samping'}
UN=['eye-left-closure','eye-right-closure','eye-left-opened-up','eye-right-opened-up','eye-left-slit','eye-right-slit','eyebrows-left-down','eyebrows-right-down','eyebrows-left-inner-up','eyebrows-right-inner-up','eyebrows-left-up','eyebrows-right-up','mouth-open','mouth-corner-puller','mouth-depression','mouth-retraction','mouth-part-later','mouth-compression','mouth-elevation','nose-compression','neck-platysma']
SKL=20000.
def satu(n):
    V=bentuk(ORANG[n]); J=sendi(V); asal=J[0].copy(); V=V-asal; J=J-asal; gy=GY[n]; lp=gy=='hijab' or n in('surya',); vid,I,nb,j=(lpV,lpI,NB['p'],'p') if lp else (bajV,bajI,NB['b'],'b'); B=pakaian(V,vid,I,nb,j); C=pakaian(V,celV,celI,NB['c'],'c'); q=dict(J=J,dasar=V[DAS],baju=B,cel=C,lp=lp)
    for s in 'LR': g='helper-l-eye' if s=='L' else 'helper-r-eye'; e=V[sorted({v for f in G[g] for v,_ in f})]; c=(e.max(0)+e.min(0))/2; q['mata'+s]=np.r_[c,np.ptp(e,0).max()/2]
    if gy=='hijab': q['hijab']=kerudung(V,(B,vid,I),len(n)+3); d,i=cKDTree(V[:13380]).query(q['hijab']); q['hijabW']=empat(WM[:13380][i])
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
    for nm,v,I in (('baju',bajV,bajI),('bajuP',lpV,lpI),('celana',celV,celI)): b,w=empat(WM[v]); H[nm]=dict(n=len(v),i=tulis(I,'<u2'),b=tulis(b,'u1'),w=tulis(w,'u1'),r=tulis(np.clip(PR[v]-JR[0],-1.6,1.6)*SKL,'<i2'))
    H['hijab']=dict(n=HB*HK,i=tulis(HI,'<u2'),kol=HK); H['satuan']={}
    for u in UN:
        d=ekspresi(u)[DAS]; k=np.where(np.abs(d).max(1)>8e-5)[0]; H['satuan'][u]=dict(v=tulis(k,'<u2'),d=tulis(np.clip(d[k]*SKL*4,-32767,32767),'<i2'))
    with cf.ProcessPoolExecutor(4) as ex: hasil=dict(ex.map(satu,list(ORANG)))
    for n in ORANG:
        q=hasil[n]; o=dict(sendi=tulis(q['J'],'<f4'),p=tulis(q['dasar']*SKL,'<i2'),baju=tulis(q['baju']*SKL,'<i2'),celana=tulis(q['cel']*SKL,'<i2'),lp=bool(q['lp']),mata=[q['mataL'].round(5).tolist(),q['mataR'].round(5).tolist()],tinggi=round(q['tinggi'],3),kaki=round(q['kaki'],4),masker=tulis(q['masker']*SKL,'<i2'),tel=[round(v,4) for v in q['tel']],umur=ORANG[n]['umur'],g=ORANG[n]['g'],gaya=GY[n])
        if 'hijab' in q: o['hijab']=dict(p=tulis(q['hijab']*SKL,'<i2'),b=tulis(q['hijabW'][0],'u1'),w=tulis(q['hijabW'][1],'u1'))
        else: o['rambut']=dict(nr=NR,nc=NC,g=[dict(p=tulis(P*SKL,'<i2'),e=tulis(e*255,'u1')) for P,e in q['rambut']])
        H['orang'][n]=o
    import gzip; open(OUT+'manusia.bin.gz','wb').write(gzip.compress(bytes(buf),9,mtime=0)); json.dump(H,open(OUT+'manusia.json','w'),separators=(',',':')); teksturHelai()
    from PIL import Image; import shutil
    for a in ('kulit_a','kulit_h','kulit_m','kulit_k'): shutil.copy(f'peta/{a}.jpg',OUT)
    Image.open('peta/helai.png').save(OUT+'helai.png',optimize=True); print('bin',len(buf)//1024,'KB','dasar',len(DAS)); print('gzip',os.path.getsize(OUT+'manusia.bin.gz')//1024)
