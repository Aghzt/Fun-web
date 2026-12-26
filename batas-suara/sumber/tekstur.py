# tekstur.py : delapan petak tanah dilihat dari udara, 1024 m tiap petak, berulang tanpa sambungan. Kota juga menyimpan daftar bangunannya.
import numpy as np, math, json, sys
from numba import njit
from PIL import Image
OUT = sys.argv[1] if len(sys.argv) > 1 else 'kerja'; S = 1024
def bising(b, lo, hi, p=1.):                                     # noise berulang: spektrum disaring di antara dua panjang gelombang (piksel)
    r = np.random.RandomState(b); f = np.fft.fftfreq(S); k = np.hypot(*np.meshgrid(f, f)); k[0, 0] = 1; w = k ** -p * (k > 1 / hi) * (k < 1 / lo); q = np.fft.ifft2(np.fft.fft2(r.randn(S, S)) * w).real; return q / q.std()
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1)); hx = lambda s: np.array([int(s[i:i + 2], 16) / 255 for i in(1, 3, 5)])
def cam(c, w, k): w = np.asarray(w)[..., None]; return c * (1 - w) + (k if isinstance(k, np.ndarray) and k.ndim == 3 else np.asarray(k, float)) * w
@njit(cache=True)
def tajuk(c, h, P, col, kuat):                                   # tajuk pohon membulat, tinggi dipakai untuk celah gelap
    n = c.shape[0]
    for i in range(len(P)):
        x, y, r = P[i]
        for a in range(int(y - r) - 1, int(y + r) + 2):
            for b in range(int(x - r) - 1, int(x + r) + 2):
                d = ((a + .5 - y) ** 2 + (b + .5 - x) ** 2) / (r * r)
                if d < 1:
                    z = math.sqrt(1 - d) * r; j, k = a % n, b % n
                    if z > h[j, k]:
                        h[j, k] = z; s = (.52 + .48 * math.sqrt(1 - d))
                        for e in range(3): c[j, k, e] = c[j, k, e] * (1 - kuat) + col[i, e] * s * kuat
@njit(cache=True)
def kotak(c, h, x0, y0, x1, y1, col, t):
    n = c.shape[0]
    for a in range(y0, y1):
        for b in range(x0, x1):
            j, k = a % n, b % n; h[j, k] = t
            for e in range(3): c[j, k, e] = col[e]
def simpan(i, c, h=None):
    if h is not None: c = c * (1 - .10 * np.clip((np.roll(h, 2, 0) + np.roll(h, -2, 0) + np.roll(h, 2, 1) + np.roll(h, -2, 1)) / 4 - h, 0, 4))[..., None]
    Image.fromarray(np.uint8(np.clip(c, 0, 1) * 255)).save(f'{OUT}/t{i}.png')
n1, n2, n3, n4 = bising(1, 90, 1024, 1.2), bising(2, 14, 180, 1.1), bising(3, 2, 26, .8), bising(4, 200, 1024, 1)
R = np.random.RandomState(5); pohonan = lambda n, a, b: np.c_[R.rand(n) * S, R.rand(n) * S, R.uniform(a, b, n)]
def warnaP(n, L, v=.10): L = [hx(q) for q in L]; return np.array([L[R.randint(len(L))] * (1 + R.uniform(-v, v)) for _ in range(n)])
def tempat(P, w): return P[[w[int(p[1]) % S, int(p[0]) % S] > R.rand() for p in P]]
# 0 padang
c = cam(np.ones((S, S, 3)) * hx('#7f8250'), sm(-1.2, 1.4, n1), hx('#97925c')); c = cam(c, sm(.4, 2., n2) * .6, hx('#a58f62')); c = cam(c, sm(.3, 1.8, -n2) * .5, hx('#62703f')); c *= (1 + .055 * n3)[..., None]; h = np.zeros((S, S)); P = tempat(pohonan(5200, 1.2, 3.4), sm(.2, 1.6, n2 * .6 + n1 * .6)); tajuk(c, h, P, warnaP(len(P), ['#48582f', '#3f522c', '#5a6638']), .9); simpan(0, c, h)
# 1 sawah: petak miring bersudut, tiap petak satu tanaman
@njit(cache=True)
def petak(n, P):
    o = np.zeros((n, n), np.int64); d1 = np.zeros((n, n)); d2 = np.zeros((n, n))
    for y in range(n):
        for x in range(n):
            a = b = 1e9; k = 0
            for i in range(len(P)):
                dx = (x - P[i, 0] + n * 1.5) % n - n * .5; dy = (y - P[i, 1] + n * 1.5) % n - n * .5; u = abs(dx * P[i, 2] + dy * P[i, 3]) * P[i, 4]; v = abs(-dx * P[i, 3] + dy * P[i, 2]) * P[i, 5]; d = max(u, v) + .12 * min(u, v)
                if d < a: b = a; a = d; k = i
                elif d < b: b = d
            o[y, x] = k; d1[y, x] = a; d2[y, x] = b
    return o, d1, d2
n = 210; g = np.stack(np.meshgrid(np.arange(15), np.arange(14)), -1).reshape(-1, 2) / np.array([15, 14]) * S + R.uniform(-22, 22, (n, 2)); a = .35 + .45 * np.sin(g[:, 0] / S * TAU if False else g[:, 0] / S * 2 * math.pi) * np.cos(g[:, 1] / S * 2 * math.pi) + R.uniform(-.05, .05, n); o, d1, d2 = petak(S, np.c_[g, np.cos(a), np.sin(a), R.uniform(.7, 1.5, n), R.uniform(.7, 1.5, n)])
kl = np.array([hx(q) for q in ['#7d9243', '#93a04a', '#a9a552', '#c0ae62', '#5f7f3c', '#8b7a4e', '#6f8f4f', '#b59f5e', '#51703a', '#9c8c58']])[R.randint(0, 10, n)] * R.uniform(.88, 1.1, (n, 1)); Y, Xp = np.mgrid[0:S, 0:S]; br = np.sin((Xp * np.cos(a)[o] + Y * np.sin(a)[o]) * R.uniform(.9, 1.7, n)[o]) * R.uniform(.02, .075, n)[o]
c = kl[o] * (1 + br + .045 * n3 + .05 * n2)[..., None]; genang = (R.rand(n) < .16)[o]; c = cam(c, genang * (.45 + .1 * n2).clip(0, .7), hx('#6d7f7c')); tepi = sm(5.5, 2.2, d2 - d1); c = cam(c, tepi * .75, hx('#8f8259')); h = np.zeros((S, S)); P = tempat(pohonan(5200, 1.4, 3.6), sm(6, 1.5, d2 - d1) * sm(-.3, .8, n1) * .8 + .008); tajuk(c, h, P, warnaP(len(P), ['#43552c', '#4d6133', '#3a4d29']), .92); simpan(1, c, h); BD = {'sawah': []}
for _ in range(26):
    x, y = R.randint(0, S, 2)
    if (d2 - d1)[y, x] > 9:
        for k in range(R.randint(1, 4)): w, d = R.randint(8, 15), R.randint(7, 11); p, q = x + R.randint(-22, 22), y + R.randint(-22, 22); kotak(c, h, p, q, p + w, q + d, hx(['#9a5a3f', '#8c8680', '#a8a096'][R.randint(3)]), 5.); BD['sawah'].append([p + w / 2, q + d / 2, w, d, 4.5, R.randint(3)])
simpan(1, c, h)
# 2 hutan
c = np.ones((S, S, 3)) * hx('#1d2a16'); h = np.zeros((S, S)); P = np.concatenate([pohonan(30000, 2.2, 5.2), pohonan(2600, 5, 8)]); w = (1 + .16 * n2 + .14 * n1); C = warnaP(len(P), ['#3e5a2e', '#466434', '#365128', '#527038', '#4a5f30']) * w[P[:, 1].astype(int) % S, P[:, 0].astype(int) % S][:, None]; tajuk(c, h, P, C, 1.); c *= (1 + .05 * n3)[..., None]; simpan(2, c, h)
# 3 kota dan 4 pusat kota: blok dari pembagian berulang, jalan mengikuti tepi petak supaya bersambung
def kota(i, minb, nama, tinggi, atap, tanah, pohon):
    B = []; c = np.ones((S, S, 3)) * hx('#6f6d69') * (1 + .03 * n3)[..., None]; h = np.zeros((S, S)); Q = [(0, 0, S, S, 0)]; J = []
    while Q:
        x0, y0, x1, y1, t = Q.pop(); w, d = x1 - x0, y1 - y0
        if max(w, d) < minb * R.uniform(1.5, 2.6) or (t > 3 and max(w, d) < minb * 2): J.append((x0, y0, x1, y1)); continue
        if w > d: m = int(x0 + w * R.uniform(.36, .64)); Q += [(x0, y0, m, y1, t + 1), (m, y0, x1, y1, t + 1)]
        else: m = int(y0 + d * R.uniform(.36, .64)); Q += [(x0, y0, x1, m, t + 1), (x0, m, x1, y1, t + 1)]
    for x0, y0, x1, y1 in J:
        s = 4 if i == 3 else 7; x0 += s; y0 += s; x1 -= s; y1 -= s; kotak(c, h, x0, y0, x1, y1, tanah * R.uniform(.9, 1.1), 0.)
        if R.rand() < (.05 if i == 3 else .10): kotak(c, h, x0, y0, x1, y1, hx('#5f7a43') * R.uniform(.9, 1.1), 0.); P = np.c_[R.uniform(x0, x1, 40), R.uniform(y0, y1, 40), R.uniform(2, 4.5, 40)]; tajuk(c, h, P, warnaP(40, ['#43602f', '#4d6b38']), .95); continue
        if i == 3:                                               # rumah berjajar menghadap jalan
            y = y0 + 2
            while y < y1 - 9:
                dl = min(R.randint(12, 17), y1 - y - 1); x = x0 + 2
                while x < x1 - 8:
                    w = R.randint(9, 15); d = min(R.randint(8, 13), dl - 1)
                    if x + w < x1 - 1 and R.rand() < .90: k = R.randint(len(atap)); H = float(R.choice([3.6, 4.2, 6.8], p=[.4, .4, .2])); kotak(c, h, x, y, x + w, y + d, atap[k] * R.uniform(.88, 1.08), H); B.append([x + w / 2, y + d / 2, w, d, H, k])
                    x += w + R.randint(3, 7)
                y += dl + (R.randint(5, 9))
        else:
            nx, ny = max(1, round((x1 - x0) / 48)), max(1, round((y1 - y0) / 48))
            for a in range(nx):
                for b in range(ny):
                    if R.rand() < .1: continue
                    X0, X1 = x0 + (x1 - x0) * a / nx + R.uniform(2, 6), x0 + (x1 - x0) * (a + 1) / nx - R.uniform(2, 6); Y0, Y1 = y0 + (y1 - y0) * b / ny + R.uniform(2, 6), y0 + (y1 - y0) * (b + 1) / ny - R.uniform(2, 6); k = R.randint(len(atap)); H = float(np.clip(R.lognormal(3.0, .62), 9, tinggi)); X0, X1, Y0, Y1 = map(int, (X0, X1, Y0, Y1))
                    if X1 - X0 > 6 and Y1 - Y0 > 6: kotak(c, h, X0, Y0, X1, Y1, atap[k] * R.uniform(.9, 1.1), H); kotak(c, h, X0 + 2, Y0 + 2, X1 - 2, Y1 - 2, atap[k] * R.uniform(.78, .95), H); [kotak(c, h, p, q, p + 3, q + 3, hx('#b9b7b0'), H) for p, q in ((R.randint(X0 + 2, X1 - 3), R.randint(Y0 + 2, Y1 - 3)) for _ in range(3))]; B.append([(X0 + X1) / 2, (Y0 + Y1) / 2, X1 - X0, Y1 - Y0, round(H, 1), k])
    P = pohonan(pohon, 1.5, 3.4); P = P[[h[int(p[1]) % S, int(p[0]) % S] == 0 and abs(c[int(p[1]) % S, int(p[0]) % S] - hx('#6f6d69')).sum() > .12 for p in P]]; hp = np.zeros((S, S)); tajuk(c, hp, P, warnaP(len(P), ['#48602f', '#526c38', '#3f562b']), .95); BD[nama] = B; simpan(i, c, h * .3 + hp)
kota(3, 46, 'kota', 7, [hx(q) for q in ('#a4614a', '#8f5141', '#9b948b', '#b0a99e', '#7d7a78', '#b57b5a')], hx('#8d8a6a'), 6500); kota(4, 74, 'pusat', 95, [hx(q) for q in ('#a8a49c', '#8e8c88', '#c2beb4', '#77787a', '#9a8f80')], hx('#8f8c86'), 2600)
# 5 batu
r = np.abs(bising(8, 10, 240, 1.3)); r2 = np.abs(bising(9, 5, 70, 1.)); t = np.clip(r * .5 + r2 * .3, 0, 1.4); c = cam(np.ones((S, S, 3)) * hx('#7c7468'), sm(.2, 1.2, t), hx('#9c9384')); c = cam(c, sm(.25, 0, r) * .6, hx('#575148')); c = cam(c, sm(.6, 2., n2) * .55, hx('#6d7248')); c *= (1 + .08 * n3)[..., None]; simpan(5, c)
# 6 pasir
c = cam(np.ones((S, S, 3)) * hx('#d6c598'), sm(-1, 2, n1), hx('#c4b184')); c = cam(c, sm(.7, 2, n2) * .4, hx('#a89a70')); c *= (1 + .035 * n3)[..., None]; simpan(6, c)
# 7 rumput pangkalan
c = cam(np.ones((S, S, 3)) * hx('#77804b'), sm(-1, 1.6, n1), hx('#858a55')); c *= (1 + .02 * np.sin(Xp * 2 * math.pi / 32))[..., None]; c = cam(c, sm(.9, 2.2, n2) * .5, hx('#958a60')); c *= (1 + .04 * n3)[..., None]; simpan(7, c)
json.dump({k: [[round(float(v), 1) for v in b] for b in B] for k, B in BD.items()}, open(f'{OUT}/bangunan.json', 'w'), separators=(',', ':')); print({k: len(b) for k, b in BD.items()})
# rincian dekat: R terang, G benjol (untuk normal), dan relief tanah
d = bising(21, 1.6, 60, .7); e = bising(22, 1.6, 24, .4); q = lambda a, k: np.uint8(np.clip(128 + a * k, 0, 255)); Image.fromarray(np.dstack([q(d, 34), q(e * .6 + d * .5, 36), q(bising(23, 3, 200, 1.1), 40)])).resize((512, 512), Image.BOX).save(f'{OUT}/rinci.png')
rl = -np.abs(bising(24, 8, 340, 1.7)) * 1.4 - np.abs(bising(25, 5, 90, 1.5)) * .5; rl = (rl - rl.min()) / (rl.max() - rl.min()); Image.fromarray(np.uint8(np.clip(sm(.25, 1, rl) * 255, 0, 255))).resize((512, 512), Image.BOX).save(f'{OUT}/relief.png')
