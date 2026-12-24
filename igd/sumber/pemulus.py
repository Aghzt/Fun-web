# penghalus lightmap: rata-rata berbobot (bilateral) per pulau supaya bintik hilang tanpa mengaburkan bayangan
import numpy as np
def halus(a,mask,it=3,sr=.16):
    from scipy.ndimage import median_filter
    g=a.mean(-1); m=median_filter(g,5); t=(np.abs(g-m)>.22*(m+.01)); m3=np.stack([median_filter(a[...,c],3) for c in range(3)],-1); m5=np.stack([median_filter(a[...,c],5) for c in range(3)],-1); a=np.where(t[...,None],m5,m3)
    L=np.log(np.maximum(a.mean(-1),1e-4))
    for k in range(it):
        o=a.copy(); W=np.ones(a.shape[:2]); st=1 if k<2 else 2
        for dy in (-st,0,st):
            for dx in (-st,0,st):
                if dx==0 and dy==0: continue
                b=np.roll(a,(dy,dx),(0,1)); lb=np.roll(L,(dy,dx),(0,1)); mb=np.roll(mask,(dy,dx),(0,1)); w=np.exp(-((lb-L)/(sr*(1.6-.3*k)))**2)*mb*mask*(.7 if dx and dy else 1); o+=b*w[...,None]; W+=w
        a=o/W[...,None]; L=np.log(np.maximum(a.mean(-1),1e-4))
    return a
