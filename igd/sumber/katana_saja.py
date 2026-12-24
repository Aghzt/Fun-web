from alat import *
bpy.ops.wm.read_factory_settings(use_empty=True); grup('katana',katana); d=gabung('katana','katana'); np.savez('alat_katana.npz',V=d[0],N=d[1],C=d[2],K=d[3],U=d[4]); print('katana',len(d[0])//3)
