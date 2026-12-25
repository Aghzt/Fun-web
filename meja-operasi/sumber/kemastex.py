from PIL import Image; import numpy as np
n='kulit lemak aponeurosis otot peritoneum usus radang mesenter hati empedu kain kasa dermis ikat jala'.split()
w=np.zeros((512*16,512,4),'u1'); w[...,3]=255; m=np.zeros((512*16,512,3),'u1'); m[...]=(128,128,120)
for i,k in enumerate(n):
    a=np.asarray(Image.open(f'tex/{k}_w.png').convert('RGBA')).copy()
    if k not in('kasa','jala'): a[...,3]=255
    w[i*512:i*512+512]=a; m[i*512:i*512+512]=np.asarray(Image.open(f'tex/{k}_n.png').convert('RGB'))
D='/home/user/Fun-web/meja-operasi/aset/'
Image.fromarray(w,'RGBA').save(D+'jaringan.webp',quality=80,alpha_quality=80,method=5,exact=True); Image.fromarray(m).save(D+'jaringan-n.webp',quality=84,method=5)
