# paket_dunia.py : mengemas dunia dan tekstur ke ../aset/
import numpy as np, gzip, json, sys, os
from PIL import Image
K = sys.argv[1] if len(sys.argv) > 1 else 'kerja'; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../aset/')
q = np.load(f'{K}/tinggi.npy').astype(np.int32); d = q.copy(); d[:, 1:] -= q[:, :-1]; d[1:] -= np.where(np.arange(q.shape[1])[None] < q.shape[1], np.concatenate([d[:0], d[:-1]]), 0) * 0; z = np.where(d >= 0, d * 2, -d * 2 - 1).astype(np.uint16)
z[:, 0] = q[:, 0]; b = gzip.compress((z >> 8).astype(np.uint8).tobytes() + (z & 255).astype(np.uint8).tobytes(), 9); open(O + 'tinggi.bin.gz', 'wb').write(b)
sim = lambda a, b, **k: Image.open(f'{K}/{a}.png').save(O + b, method=6, **k)
for i in range(8): Image.open(f'{K}/t{i}.png').convert('RGB').save(O + f't{i}.webp', quality=80, method=6)
sim('rinci', 'rinci.webp', quality=86); sim('relief', 'relief.webp', quality=92); from scipy.ndimage import gaussian_filter as gf
def pisah(n, alfa=True, q=90):                                   # warna dan kepekatan disimpan terpisah supaya tepinya tidak kotak kotak
    a = np.asarray(Image.open(f'{K}/{n}.png')).astype(np.float32) / 255; A = a[..., 3]; o = a[..., :3].copy()
    for s in (2, 6, 18): w = gf(A, s)[..., None]; f = np.dstack([gf(a[..., i] * A, s) for i in range(3)]) / np.maximum(w, 1e-4); k = np.clip(A * 12, 0, 1)[..., None]; o = np.where((A[..., None] < .08) & (w > 1e-3), f, o) if s == 2 else np.where((gf(A, 2)[..., None] < 2e-3) & (w > 1e-3), f, o)
    Image.fromarray(np.uint8(np.clip(o, 0, 1) * 255)).save(O + n + '.webp', quality=q, method=6)
    if alfa: Image.fromarray(np.uint8(A * 255)).convert('RGB').save(O + n + 'a.webp', quality=92, method=6)
pisah('awanA'); pisah('awanB', False, 86); pisah('ledak1', q=88); pisah('ledak2', q=88)
for a in ('lahan', 'sungai'): os.system(f'cp {K}/{a}.webp {O}')
J = json.load(open(f'{K}/dunia.json')); J['bangunan'] = json.load(open(f'{K}/bangunan.json')); json.dump(J, open(O + 'dunia.json', 'w'), separators=(',', ':'))
print({f: os.path.getsize(O + f) // 1024 for f in sorted(os.listdir(O))}, sum(os.path.getsize(O + f) for f in os.listdir(O)) // 1024, 'KB')
