# Menyusun paket manusia: topologi bersama + posisi tiap orang. Keluaran manusia.bin + manusia.json
import json, numpy as np, sys
from scipy.spatial import cKDTree
from orang import *
from cincin import F,FT,isl,T as TT
from kulit import noise,fbm,ss
U=np.load('uvbaru.npy'); G=dasar()[2]; SK=json.load(open(D+'rigs/default.mhskel')); WJ=json.load(open(D+'rigs/default_weights.mhw'))['weights']
# --- rangka ringkas
TUL=['root','spine05','spine04','spine03','spine02','spine01','neck01','neck02','head']; IND={'root':None,'spine05':'root','spine04':'spine05','spine03':'spine04','spine02':'spine03','spine01':'spine02','neck01':'spine01','neck02':'neck01','head':'neck02'}
for s in 'LR':
    for n,p in (('clavicle','spine01'),('upperarm01','clavicle'),('lowerarm01','upperarm01'),('lowerarm02','lowerarm01'),('wrist','lowerarm02')): TUL.append(f'{n}.{s}'); IND[f'{n}.{s}']=p if p=='spine01' else f'{p}.{s}'
    for f in range(1,6):
        for k in (1,2,3): n=f'finger{f}-{k}.{s}'; TUL.append(n); IND[n]=f'wrist.{s}' if k==1 else f'finger{f}-{k-1}.{s}'
    for n,p in (('upperleg01','root'),('lowerleg01','upperleg01'),('foot','lowerleg01')): TUL.append(f'{n}.{s}'); IND[f'{n}.{s}']=p if p=='root' else f'{p}.{s}'
def ke(b):
    while b not in IND:
        if b.startswith('metacarpal'): return 'wrist'+b[-2:]
        b=SK['bones'][b]['parent'] or 'root'
        if b=='': return 'root'
    return b
WM=np.zeros((19158,len(TUL)),np.float32)
for b,l in WJ.items():
    j=TUL.index(ke(b))
    for v,w in l: WM[v,j]+=w
kosong=WM.sum(1)<.01; print('tanpa bobot',kosong[:13380].sum(),kosong[13380:18002].sum()); PR=bentuk(dict(g=.5,umur=30)); td=cKDTree(PR[:13380][~kosong[:13380]]); near=np.where(~kosong[:13380])[0][td.query(PR)[1]]; WM[kosong]=WM[near[kosong]]
for g in ('helper-upper-teeth','helper-lower-teeth','helper-tongue','helper-l-eye','helper-r-eye','helper-l-eyelashes-1','helper-l-eyelashes-2','helper-r-eyelashes-1','helper-r-eyelashes-2'):
    v=list({v for f in G[g] for v,_ in f}); WM[v]=0; WM[v,TUL.index('head')]=1
WM/=WM.sum(1,keepdims=True)
def empat(W):
    i=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,i,1); w/=w.sum(1,keepdims=True); q=np.round(w*255).astype(int); q[:,0]+=255-q.sum(1); return i.astype(np.uint8),q.astype(np.uint8)
sendi=lambda V: np.array([V[SK['joints'][SK['bones'][b]['head']]].mean(0) for b in TUL])
JR=sendi(PR)
# --- parameter lengan / kaki pada bentuk acuan
def sepanjang(P,a,b): d=b-a; return ((P-a)@d)/(d@d)
jj=lambda n: JR[TUL.index(n)]
lenganT=np.where(PR[:,0]>0,sepanjang(PR,jj('upperarm01.L'),jj('lowerarm01.L')),sepanjang(PR,jj('upperarm01.R'),jj('lowerarm01.R'))); wl=WM[:,[TUL.index(f'{n}.{s}') for s in 'LR' for n in ('upperarm01','lowerarm01','lowerarm02','wrist')]].sum(1)+WM[:,[TUL.index(f'finger{f}-{k}.{s}') for s in 'LR' for f in range(1,6) for k in (1,2,3)]].sum(1); kakiW=WM[:,[TUL.index(f'{n}.{s}') for s in 'LR' for n in ('lowerleg01','foot')]].sum(1)
yk=jj('lowerleg01.L')[1]; yleher=jj('neck01')[1]
def tampak(f): # muka kulit yang tidak tertutup baju
    P=PR[f]; y=P[:,1].mean(); w=wl[f].mean(); return (w>.5 and lenganT[f].mean()>.40) or (kakiW[f].mean()>.6 and y<yk-.03) or (w<.3 and y>yleher-.075)
sk=[];st=[]
for f,t,s in zip(F,FT,isl):
    if s!=14515 or tampak(f):
        for a,b,c in ((0,1,2),(0,2,3)): sk.append((f[a],f[b],f[c])); st.append((t[a],t[b],t[c]))
sk=np.array(sk); st=np.array(st)
def unik(tv,tt): k=tv.astype(np.int64)*100000+tt; u,inv=np.unique(k.reshape(-1),return_inverse=True); return (u//100000).astype(int),(u%100000).astype(int),inv.reshape(-1,3)
kulV,kulT,kulI=unik(sk,st); print('kulit',len(kulV),len(kulI))
def ambil(gr): t=segitiga(gr); return unik(t[:,:,0],t[:,:,1])
gigV,gigT,gigI=ambil(['helper-upper-teeth','helper-lower-teeth','helper-tongue']); bulV,bulT,bulI=ambil(['helper-l-eyelashes-1','helper-l-eyelashes-2','helper-r-eyelashes-1','helper-r-eyelashes-2'])
tq=[[v for v,_ in f] for f in G['helper-tights']]; tg=np.array([(f[0],f[i],f[i+1]) for f in tq for i in range(1,len(f)-1)]); tgq=[f for f in tq for i in range(1,len(f)-1)]; ypin=jj('root')[1]
bajuP=np.array([ (wl[f].mean()<.45 or lenganT[f].mean()<.62) and PR[f][:,1].mean()>ypin-.062 and PR[f][:,1].mean()<yleher+.012 for f in tgq]); celP=np.array([PR[f][:,1].mean()<ypin+.05 and kakiW[f].mean()<2 and PR[f][:,1].mean()>jj('foot.L')[1]+.015 and wl[f].mean()<.3 for f in tgq]); lenP=np.array([(wl[f].mean()>.4 and lenganT[f].mean()>.55 and sepanjang(PR[f],jj('lowerarm01.L' if PR[f][0,0]>0 else 'lowerarm01.R'),jj('wrist.L' if PR[f][0,0]>0 else 'wrist.R')).mean()<.93) for f in tgq])
def sub(mask): t=tg[mask]; u,inv=np.unique(t.reshape(-1),return_inverse=True); return u,inv.reshape(-1,3)
bajV,bajI=sub(bajuP); celV,celI=sub(celP); lpV,lpI=sub(bajuP|lenP); print('baju',len(bajV),len(bajI),'celana',len(celV),len(celI),'lengan panjang',len(lpV))
def tetangga(n,I):
    a=[set() for _ in range(n)]
    for t in I:
        for i in range(3): a[t[i]].update((t[(i+1)%3],t[(i+2)%3]))
    return [np.array(sorted(x)) for x in a]
NB={k:tetangga(len(v),i) for k,v,i in (('b',bajV,bajI),('c',celV,celI),('p',lpV,lpI))}
Nbody=lambda V: normal(V,np.array([(f[0],f[i],f[i+1]) for f in F for i in (1,2)]))
def pakaian(V,vid,I,nb,jenis):
    P=V[vid].copy(); N=normal(P,I); r=PR[vid]; tinggi=(V[:13380,1].max()-V[:13380,1].min())/1.6; off=np.full(len(vid),.012)
    if jenis in 'bp': off=off+.012*ss(yleher-.10,ypin+.05,r[:,1])+.016*ss(ypin+.10,ypin-.05,r[:,1]); a=(wl[vid]>.45); off[a]=.011+.017*ss(.0,.62,lenganT[vid][a]); off=np.where(r[:,1]>yleher-.03,.007,off)
    else: off=.001+.006*ss(ypin+.02,ypin-.06,r[:,1])+.018*ss(ypin-.05,jj('lowerleg01.L')[1],r[:,1])+.012*ss(jj('lowerleg01.L')[1],jj('foot.L')[1],r[:,1])
    P+=N*(off*tinggi)[:,None]; deg=np.array([len(x) for x in nb]); flat=np.concatenate(nb); own=np.repeat(np.arange(len(nb)),deg); tepi=np.zeros(len(vid),bool)
    e={}
    for t in I:
        for i in range(3): k=(min(t[i],t[(i+1)%3]),max(t[i],t[(i+1)%3])); e[k]=e.get(k,0)+1
    for (a,b),c in e.items():
        if c==1: tepi[a]=tepi[b]=True
    for it in range(14 if jenis in 'bp' else 8):
        m=np.zeros_like(P); np.add.at(m,own,P[flat]); m/=deg[:,None]; k=np.where(tepi,.12,.55)[:,None]; P=P*(1-k)+m*k
    # rapikan garis tepi (kerah, lengan, keliman)
    be=[k for k,c in e.items() if c==1]; bi=np.array(be); 
    for _ in range(30):
        m=np.zeros_like(P); ct=np.zeros(len(P)); np.add.at(m,bi[:,0],P[bi[:,1]]); np.add.at(m,bi[:,1],P[bi[:,0]]); np.add.at(ct,bi.reshape(-1),1); k=ct>0; P[k]=P[k]*.5+.5*m[k]/ct[k][:,None]
    # jangan menembus badan
    tb=cKDTree(V[:13380]); NbV=Nbody(V)
    for it in range(3):
        d,i=tb.query(P,k=4); q=((P[:,None]-V[i])*NbV[i]).sum(-1).max(1); mn=.0065 if jenis in 'bp' else .005; s=np.clip(mn-q,0,.03); P+=NbV[i[:,0]]*s[:,None]
    return P
# --- kerudung: selubung yang menggantung dari kepala ke bahu
HB,HK=46,72
def kerudung(V,baju,benih=1):
    B=V[:13380]; eye=(V[SK['joints']['eye.L____head']].mean(0)+V[SK['joints']['eye.R____head']].mean(0))/2 if 'eye.L____head' in SK['joints'] else None; top=B[:,1].max(); zc=eye[2]-.088; sc=(top-eye[1])/.115
    sel=B[:,1]>eye[1]-.52*sc; lg=(wl[:13380]<.5)|(lenganT[:13380]<.30); Q=np.concatenate([B[sel&lg],baju[0][(baju[0][:,1]>eye[1]-.52*sc)&((wl[baju[1]]<.5)|(lenganT[baju[1]]<.34))]]); yb=eye[1]-.385*sc; ys=np.concatenate([np.linspace(top+.010,eye[1]+.02,16),np.linspace(eye[1],yb,HB-16)]); ph=np.linspace(0,2*np.pi,181)[:-1]; R0=np.zeros((HB,180)); qx,qz=Q[:,0],Q[:,2]-zc; qa=np.arctan2(qx,qz)%(2*np.pi); qr=np.hypot(qx,qz)
    for i,yy in enumerate(ys):
        k=np.abs(Q[:,1]-yy)<.013*sc
        if k.any(): b=np.floor(qa[k]/(2*np.pi)*180).astype(int)%180; np.maximum.at(R0[i],b,qr[k])
        for _ in range(8): z0=R0[i]==0; R0[i]=np.where(z0,np.maximum(np.roll(R0[i],1),np.roll(R0[i],-1)),R0[i])
    R0[0]=.004; R0+=.010*sc+.006*sc*ss(eye[1]-.15*sc,eye[1]-.25*sc,ys)[:,None]; R=R0.copy()
    for i in range(1,HB): R[i]=np.maximum(R0[i],R[i-1]-(ys[i-1]-ys[i])*(.30 if ys[i]>eye[1]-.17*sc else -.02))
    for _ in range(16): R=(R+np.roll(R,1,1)+np.roll(R,-1,1))/3; R[1:-1]=R[1:-1]*.6+.2*(R[:-2]+R[2:]); R[:5]=R[:5].mean(1,keepdims=True)*.4+R[:5]*.6
    R=np.maximum(R,R0*.99); yc=eye[1]-.034*sc; ry=.098*sc; P=np.zeros((HB,HK,3)); r=np.random.RandomState(benih); f1,f2=r.rand(2)*6
    for i,yy in enumerate(ys):
        c=1-((yy-yc)/(ry if yy<yc else ry*.98))**2; hw=.0615*sc*np.sqrt(max(c,0)); rr=np.interp(0,ph,R[i]); p0=np.arcsin(min(hw/max(rr,.03),.95)); a=np.linspace(p0,2*np.pi-p0,HK); rad=np.interp(a,np.append(ph,2*np.pi),np.append(R[i],R[i][0])); bw=ss(eye[1]-.10*sc,yb,yy); rad=rad+bw*(.010*np.sin(a*9+f1+3*bw)+.006*np.sin(a*17+f2))+.0022*np.sin(a*5+yy*60)*(1-bw)
        dep=np.exp(-((np.minimum(a,2*np.pi-a)-p0)/.10)**2)*(c>0); rad=rad-dep*.004; P[i]=np.stack([np.sin(a)*rad,np.full(HK,yy)+bw*.018*np.sin(a*3+f2),zc+np.cos(a)*rad],1)
    P=P.reshape(-1,3); tb=cKDTree(baju[0]); nbj=normal(baju[0],baju[2]); low=P[:,1]<eye[1]-.11*sc
    for _ in range(4):
        d,i=tb.query(P[low],k=5); q=((P[low][:,None]-baju[0][i])*nbj[i]).sum(-1).max(1); s2=np.clip(.009-q,0,.05); P[low]+=nbj[i[:,0]]*s2[:,None]
    return P
HI=np.array([t for i in range(HB-1) for k in range(HK-1) for t in ((i*HK+k,(i+1)*HK+k,i*HK+k+1),(i*HK+k+1,(i+1)*HK+k,(i+1)*HK+k+1))])
# kolom terakhir bertemu kolom pertama di bawah dagu dan di atas dahi
if __name__=='__main__': print(JR.round(2)[:9]); print([k for k in SK['joints'] if 'eye' in k][:6])
