from lihat import *; import collections, pickle
V,T,G=dasar(); F=np.array([[v for v,_ in f] for f in G['body']]); FT=np.array([[t for _,t in f] for f in G['body']])
adj=collections.defaultdict(set); par=list(range(len(T)))
def cari(x):
    while par[x]!=x: par[x]=par[par[x]]; x=par[x]
    return x
for f,t in zip(F,FT):
    for i in range(4):
        a,b=f[i],f[(i+1)%4]; adj[a].add(b); adj[b].add(a); par[cari(t[i])]=cari(t[(i+1)%4])
isl=np.array([cari(t[0]) for t in FT]); U=T.copy(); info={}
vi=collections.defaultdict(set)
for f,s in zip(F,isl):
    for v in f: vi[v].add(s)
P=bentuk(dict(g=.5,umur=30))
for s in np.unique(isl):
    k=isl==s; uv=T[FT[k].reshape(-1)]; pp=P[F[k].reshape(-1)]; info[s]=(k.sum(),uv.min(0).round(2),uv.max(0).round(2),pp.mean(0).round(2),np.ptp(pp,0).round(2)); print(s,*info[s])
def bfs(src,ok,maks=16):
    d={v:0 for v in src}; q=collections.deque(src)
    while q:
        x=q.popleft()
        if d[x]>=maks: continue
        for y in adj[x]:
            if y not in d and ok(y): d[y]=d[x]+1; q.append(y)
    return d
