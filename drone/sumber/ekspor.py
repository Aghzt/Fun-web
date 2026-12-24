# ekspor.py daftar_model... : satu proses per kelompok, simpan ke hasil/<nama>.npz
import sys,os,time; sys.path.insert(0,'.'); from alat3d import *; import importlib
mod=importlib.import_module(sys.argv[1]); nm=sys.argv[2:] or list(mod.K); os.makedirs('hasil',exist_ok=True)
for n in nm:
    t=time.time(); m=mod.K[n](); op=getattr(mod,'OPSI',{}).get(n,{}); H=keluarkan(m,**op); D={'nama':np.array([h['nama'] for h in H])}
    for i,h in enumerate(H):
        D[f'piv{i}']=np.array(h['piv'],float); D[f'nl{i}']=len(h['lod'])
        for l,(P,N,C,X,I) in enumerate(h['lod']): D[f'P{i}_{l}'],D[f'N{i}_{l}'],D[f'C{i}_{l}'],D[f'X{i}_{l}'],D[f'I{i}_{l}']=P,N,C,X,I
    np.savez(f'hasil/{n}.npz',**D); print(n,'bagian',len(H),'segitiga',[sum(len(h['lod'][min(l,len(h['lod'])-1)][4]) for h in H) for l in range(max(len(h['lod']) for h in H))],'titik',sum(len(h['lod'][0][0]) for h in H),round(time.time()-t,1),'dtk',flush=True)
