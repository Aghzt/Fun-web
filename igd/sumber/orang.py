# Pembuat manusia dari data CC0 MakeHuman (base mesh + target). Satuan keluaran: meter, Y ke atas, Z ke depan.
import os, json, numpy as np, functools
D='makehuman/makehuman/data/'
@functools.lru_cache(None)
def dasar():
    V=[];T=[];grup={};g=None
    for l in open(D+'3dobjs/base.obj'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '): T.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '): g=l.split()[1]; grup.setdefault(g,[])
        elif l.startswith('f '): grup[g].append([[int(y or 0)-1 for y in x.split('/')[:2]] for x in l.split()[1:]])
    return np.array(V),np.array(T),grup
@functools.lru_cache(None)
def target(nama):
    p=D+'targets/'+nama+'.target'
    if not os.path.exists(p): return None
    I=[];X=[]
    for l in open(p):
        if l[0]=='#' or not l.strip(): continue
        a=l.split(); I.append(int(a[0])); X.append([float(v) for v in a[1:4]])
    return np.array(I,int),np.array(X).reshape(-1,3)
def faktor(o):
    g=o.get('g',1.0); a=o['umur']; av=(a-1)/48 if a<=25 else 0.5+(a-25)/130
    if av<0.5: old=0;baby=max(0,1-av*5.333);young=max(0,(av-0.1875)*3.2);child=max(0,min(1,5.333*av)-young)
    else: baby=child=0;old=max(0,av*2-1);young=1-old
    def tri(v): hi=max(0,v*2-1);lo=max(0,1-v*2);return lo,1-hi-lo,hi
    m=tri(o.get('otot',0.5));w=tri(o.get('berat',0.5));h=tri(o.get('tinggi',0.5));p=tri(o.get('proporsi',0.6)); r=o.get('ras',(0.18,0.72,0.10))
    return dict(gender={'male':g,'female':1-g},age={'baby':baby,'child':child,'young':young,'old':old},musc=dict(zip(('minmuscle','averagemuscle','maxmuscle'),m)),wt=dict(zip(('minweight','averageweight','maxweight'),w)),ht={'minheight':h[0],'maxheight':h[2]},pr={'uncommonproportions':p[0],'idealproportions':p[2]},race=dict(zip(('african','asian','caucasian'),r)))
def bentuk(o):
    V=dasar()[0].copy(); F=faktor(o)
    def tambah(n,w):
        if abs(w)<1e-4: return
        t=target(n)
        if t is not None and len(t[0]): V[t[0]]+=t[1]*w
        elif t is None and w>0.01: print('tidak ada',n)
    for g,wg in F['gender'].items():
        for a,wa in F['age'].items():
            if wg*wa<1e-4: continue
            for r,wr in F['race'].items(): tambah(f'macrodetails/{r}-{g}-{a}',wg*wa*wr)
            for m,wm in F['musc'].items():
                for w,ww in F['wt'].items():
                    k=wg*wa*wm*ww
                    if k<1e-4: continue
                    tambah(f'macrodetails/universal-{g}-{a}-{m}-{w}',k)
                    for h,wh in F['ht'].items(): tambah(f'macrodetails/height/{g}-{a}-{m}-{w}-{h}',k*wh)
                    for p,wp in F['pr'].items(): tambah(f'macrodetails/proportions/{g}-{a}-{m}-{w}-{p}',k*wp)
    for n,w in (o.get('detail') or {}).items():
        if w<0: n=n.replace('-incr','-decr').replace('-up','-down') ; w=-w
        if '/l-' in n: tambah(n,w); tambah(n.replace('/l-','/r-'),w)
        else: tambah(n,w)
    return V*0.1
def ekspresi(nama,ras=(0.18,0.72,0.10)): # delta padat gabungan ras
    D3=np.zeros((19158,3))
    for r,w in zip(('african','asian','caucasian'),ras):
        t=target(f'expression/units/{r}/{nama}')
        if t is not None: D3[t[0]]+=t[1]*w
    return D3*0.1
def segitiga(grup,F=None):
    G=dasar()[2]; o=[]
    for g in ([grup] if isinstance(grup,str) else grup):
        for f in G[g]:
            for i in range(1,len(f)-1): o.append((f[0],f[i],f[i+1]))
    return np.array(o) # (n,3,2) indeks v, vt
def normal(V,tri):
    N=np.zeros_like(V); a,b,c=V[tri[:,0]],V[tri[:,1]],V[tri[:,2]]; n=np.cross(b-a,c-a)
    for i in range(3): np.add.at(N,tri[:,i],n)
    l=np.linalg.norm(N,axis=1,keepdims=True); return N/np.maximum(l,1e-12)
# penghuni IGD
def acakwajah(benih,k=0.6):
    r=np.random.RandomState(benih); u=lambda s=1:float(np.clip(r.normal(0,0.42),-1,1)*k*s)
    return {'nose/nose-width1-incr':u(),'nose/nose-width2-incr':u(),'nose/nose-width3-incr':abs(u()),'nose/nose-hump-incr':u(.6),'nose/nose-scale-vert-incr':u(.6),'mouth/mouth-scale-horiz-incr':u(.7),'mouth/mouth-upperlip-volume-incr':abs(u(.8)),'mouth/mouth-lowerlip-volume-incr':abs(u(.8)),'cheek/l-cheek-volume-incr':u(.8),'cheek/l-cheek-bones-incr':u(.8),'chin/chin-width-incr':u(.8),'chin/chin-height-incr':u(.6),'chin/chin-prominent-incr':u(.6),'forehead/forehead-scale-vert-incr':u(.4),'eyes/l-eye-height2-incr':u(.5),'eyes/l-eye-scale-incr':u(.35),'ears/l-ear-scale-incr':u(.6),'ears/l-ear-wing-incr':u(.5),'head/head-fat-incr':u(.5)}
ORANG={
 'budi':dict(g=1,umur=30,berat=.52,otot=.55,tinggi=.5,ras=(.2,.7,.1),detail=acakwajah(3)),
 'agus':dict(g=1,umur=46,berat=.72,otot=.45,tinggi=.46,ras=(.3,.6,.1),detail=acakwajah(11)),
 'rizky':dict(g=1,umur=22,berat=.4,otot=.5,tinggi=.55,ras=(.12,.8,.08),detail=acakwajah(5)),
 'darto':dict(g=1,umur=68,berat=.45,otot=.4,tinggi=.42,ras=(.22,.68,.1),detail=acakwajah(21)),
 'made':dict(g=1,umur=57,berat=.62,otot=.5,tinggi=.5,ras=(.4,.45,.15),detail=acakwajah(8)),
 'sri':dict(g=0,umur=52,berat=.66,otot=.42,tinggi=.42,ras=(.2,.7,.1),detail=acakwajah(14)),
 'maya':dict(g=0,umur=27,berat=.46,otot=.45,tinggi=.5,ras=(.14,.74,.12),detail=acakwajah(16)),
 'dewi':dict(g=0,umur=35,berat=.54,otot=.45,tinggi=.48,ras=(.25,.65,.1),detail=acakwajah(30)),
 'nisa':dict(g=0,umur=21,berat=.42,otot=.42,tinggi=.46,ras=(.1,.82,.08),detail=acakwajah(41)),
 'tuti':dict(g=0,umur=70,berat=.5,otot=.35,tinggi=.36,ras=(.2,.7,.1),detail=acakwajah(52)),
 'rafi':dict(g=1,umur=4,berat=.5,otot=.5,tinggi=.5,ras=(.18,.72,.1),detail=acakwajah(61,.35)),
 'naya':dict(g=0,umur=9,berat=.48,otot=.5,tinggi=.5,ras=(.18,.72,.1),detail=acakwajah(71,.4)),
 'joko':dict(g=1,umur=38,berat=.6,otot=.6,tinggi=.44,ras=(.34,.56,.1),detail=acakwajah(103)),
 'yohanes':dict(g=1,umur=66,berat=.6,otot=.42,tinggi=.5,ras=(.42,.42,.16),detail=acakwajah(117)),
 'lina':dict(g=0,umur=43,berat=.6,otot=.42,tinggi=.46,ras=(.2,.7,.1),detail=acakwajah(124)),
 'ratna':dict(g=0,umur=62,berat=.62,otot=.38,tinggi=.4,ras=(.24,.66,.1),detail=acakwajah(133)),
 'bima':dict(g=1,umur=9,berat=.5,otot=.5,tinggi=.5,ras=(.22,.68,.1),detail=acakwajah(141,.4)),
 'cika':dict(g=0,umur=3.5,berat=.52,otot=.5,tinggi=.5,ras=(.18,.72,.1),detail=acakwajah(152,.35)),
 'wulan':dict(g=0,umur=29,berat=.47,otot=.45,tinggi=.52,ras=(.14,.76,.1),detail=acakwajah(82,.5)),
 'surya':dict(g=1,umur=61,berat=.58,otot=.45,tinggi=.54,ras=(.24,.6,.16),detail=acakwajah(91)),
}
