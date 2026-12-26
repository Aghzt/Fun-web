# paket_dunia.py : mengemas dunia dan tekstur ke ../aset/
import numpy as np, gzip, json, sys, os
from PIL import Image
K = sys.argv[1] if len(sys.argv) > 1 else 'kerja'; O = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../aset/')
q = np.load(f'{K}/tinggi.npy').astype(np.int32); d = q.copy(); d[:, 1:] -= q[:, :-1]; d[1:] -= np.where(np.arange(q.shape[1])[None] < q.shape[1], np.concatenate([d[:0], d[:-1]]), 0) * 0; z = np.where(d >= 0, d * 2, -d * 2 - 1).astype(np.uint16)
z[:, 0] = q[:, 0]; b = gzip.compress((z >> 8).astype(np.uint8).tobytes() + (z & 255).astype(np.uint8).tobytes(), 9); open(O + 'tinggi.bin.gz', 'wb').write(b)
sim = lambda a, b, **k: Image.open(f'{K}/{a}.png').save(O + b, method=6, **k)
for i in range(8): Image.open(f'{K}/t{i}.png').convert('RGB').save(O + f't{i}.webp', quality=80, method=6)
sim('rinci', 'rinci.webp', quality=86); sim('relief', 'relief.webp', quality=92); sim('awanA', 'awanA.webp', quality=86, alpha_quality=92); sim('awanB', 'awanB.webp', quality=82, alpha_quality=92); sim('ledak1', 'ledak1.webp', quality=84, alpha_quality=90); sim('ledak2', 'ledak2.webp', quality=84, alpha_quality=90)
for a in ('lahan', 'sungai'): os.system(f'cp {K}/{a}.webp {O}')
J = json.load(open(f'{K}/dunia.json')); J['bangunan'] = json.load(open(f'{K}/bangunan.json')); json.dump(J, open(O + 'dunia.json', 'w'), separators=(',', ':'))
print({f: os.path.getsize(O + f) // 1024 for f in sorted(os.listdir(O))}, sum(os.path.getsize(O + f) for f in os.listdir(O)) // 1024, 'KB')
