# dunia.py : kepulauan 196,6 km x 196,6 km. x timur, z selatan. Keluaran ke folder kerja/
# Langkah: tudung daratan, erosi aliran sungai, dataran untuk kota dan pangkalan, sungai, tutupan lahan, jalan.
import numpy as np, math, json, heapq, sys
from numba import njit
from scipy.ndimage import gaussian_filter, zoom, distance_transform_edt, map_coordinates
from PIL import Image
OUT = sys.argv[1] if len(sys.argv) > 1 else 'kerja'
N, SEL = 2048, 96.0; L = N * SEL; M = 1024; SM = L / M          # kisi halus dan kisi erosi
R = np.random.RandomState(20261227)

def bising(n, skala, benih, okt=5, g=.5):                        # noise berulang yang halus, skala dalam sel
    r = np.random.RandomState(benih); o = np.zeros((n, n)); a = 1.; t = 0
    for k in range(okt):
        s = max(2, int(round(n / skala * 2 ** k))); s = min(s, n)
        q = r.randn(s + 3, s + 3); c = np.linspace(0, s, n, endpoint=False) + 1
        o += a * map_coordinates(q, np.meshgrid(c, c, indexing='ij'), order=3, mode='wrap'); t += a * a; a *= g
        if s >= n: break
    return o / math.sqrt(t)
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
km = lambda n: np.meshgrid((np.arange(n) + .5) / n * L / 1000 - L / 2000, (np.arange(n) + .5) / n * L / 1000 - L / 2000)  # X, Z (km)

# ------------------------------------------------ daratan
X, Z = km(M); wx = bising(M, 90, 1) * 5.5 + bising(M, 24, 2) * 1.6; wz = bising(M, 90, 3) * 5.5 + bising(M, 24, 4) * 1.6
gumpal = lambda x, z, r, p=1.6: np.exp(-(((X + wx - x) ** 2 + (Z + wz - z) ** 2) / r ** 2) ** p * .7)
ARUNIKA = [(-60, 22, 25), (-74, 6, 19), (-46, 38, 14), (-68, -16, 13), (-84, 26, 18), (-40, 14, 9)]
VESPER = [(66, -20, 27), (82, 16, 26), (74, -58, 24), (92, -24, 34), (62, 46, 13), (90, 56, 22), (50, -44, 9)]
PULAU = [(-4, -54, 9.5), (13, -42, 3.6), (-19, -45, 3.2), (6, 40, 4.6), (17, 47, 3.6), (-5, 51, 3.0), (22, 31, 2.6), (-13, 12, 4.4), (9, 0, 2.8), (27, 9, 3.2), (-24, -12, 2.6), (30, 66, 5.2), (-20, 76, 4.2)]
T = np.zeros((M, M))
for x, z, r in ARUNIKA + VESPER: T = np.maximum(T, gumpal(x, z, r))
for x, z, r in PULAU: T = np.maximum(T, gumpal(x, z, r) * .95)
T *= sm(98.3, 88, np.maximum(np.abs(X), np.abs(Z)) + bising(M, 60, 9) * 1.6)              # tepi peta selalu laut
pantai = T - .5 + bising(M, 14, 5) * .035
def garis(P, r):                                                 # punggung gunung sepanjang garis patah
    d = np.full((M, M), 1e9)
    for (a, b, ha), (c, e, hb) in zip(P, P[1:]):
        t = np.clip(((X + wx * .7 - a) * (c - a) + (Z + wz * .7 - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2), 0, 1)
        q = np.hypot(X + wx * .7 - a - t * (c - a), Z + wz * .7 - b - t * (e - b)) / (ha + (hb - ha) * t); d = np.minimum(d, q)
    return np.exp(-d ** 2)
G = 1.0 * garis([(-80, -4, 5.5), (-72, 6, 7), (-66, 12, 7.5), (-76, 24, 6)], 1) + .75 * garis([(-70, -22, 4), (-66, -14, 4.5)], 1) + .45 * garis([(-54, 40, 3.5), (-46, 44, 3)], 1)
G += 1.15 * garis([(80, -84, 7), (76, -62, 8.5), (80, -40, 9), (86, -18, 10), (84, 6, 8.5), (90, 26, 8), (92, 50, 8)], 1) + .5 * garis([(66, -34, 4), (72, -26, 5)], 1) + .5 * garis([(62, 44, 3), (68, 52, 4)], 1)
G += 1.1 * np.exp(-((X + 4) ** 2 + (Z + 54) ** 2) / 4.4 ** 2) + sum(.25 * np.exp(-((X - x) ** 2 + (Z - z) ** 2) / (r * .45) ** 2) for x, z, r in PULAU[1:])
darat = pantai > 0; U = np.where(darat, .035 + .05 * sm(0, .35, pantai) + G * (1 + .25 * bising(M, 30, 6)).clip(.3) * sm(0, .12, pantai), 0)

@njit(cache=True)
def erosi(h, U, darat, it, dt, K, dx):                           # arus sungai implisit (Braun dan Willett)
    n = h.shape[0]; nn = n * n; rc = np.zeros(nn, np.int64); ds = np.ones(nn); ur = np.zeros(nn, np.int64); H = h.ravel().copy(); Uf = U.ravel(); D = darat.ravel(); A = np.zeros(nn)
    for q in range(it):
        for i in range(nn):
            rc[i] = i; ds[i] = 1.
            if not D[i]: continue
            y, x = i // n, i % n; s = 0.
            for a in range(-1, 2):
                for b in range(-1, 2):
                    if (a or b) and 0 <= y + a < n and 0 <= x + b < n:
                        j = (y + a) * n + x + b; l = dx * (1.4142 if a and b else 1.); g = (H[i] - H[j]) / l
                        if g > s: s = g; rc[i] = j; ds[i] = l
        ur[:] = np.argsort(H)
        for i in range(nn): A[i] = dx * dx
        for k in range(nn - 1, -1, -1):
            i = ur[k]
            if rc[i] != i: A[rc[i]] += A[i]
        for k in range(nn):
            i = ur[k]
            if D[i]:
                if rc[i] == i: H[i] += Uf[i] * dt
                else: f = K * dt * math.sqrt(A[i]) / ds[i]; H[i] = (H[i] + Uf[i] * dt + f * H[rc[i]]) / (1 + f)
        if q % 3 == 0:                                           # longsor halus
            for i in range(nn):
                if D[i]:
                    y, x = i // n, i % n
                    if 0 < y < n - 1 and 0 < x < n - 1: H[i] += .06 * (H[i - 1] + H[i + 1] + H[i - n] + H[i + n] - 4 * H[i]) * .5
    return H.reshape(n, n), A.reshape(n, n)
import os
if not os.path.exists(f'{OUT}/dasar.npz') or 'ulang' in sys.argv:
    print('erosi'); d0 = distance_transform_edt(darat) * SM; h0 = np.where(darat, d0 * .0045 * (1 + .12 * bising(M, 60, 7)) + R.rand(M, M) * .3, 0.)
    H, A = erosi(h0, U * .60, darat, 170, 26., 3.4e-4, SM); np.savez(f'{OUT}/dasar.npz', H=H.astype(np.float32), A=A.astype(np.float32))
d = np.load(f'{OUT}/dasar.npz'); H, A = d['H'].astype(float), d['A'].astype(float); H = 2350 * (np.clip(H, 0, None) / H.max()) ** 1.34; print('puncak', H.max(), 'rata darat', H[darat].mean())
# ------------------------------------------------ dasar laut: landai dekat pantai lalu dalam
dl = distance_transform_edt(~darat) * SM; laut = -(3 + 22 * sm(0, 2500, dl) + 130 * sm(1500, 16000, dl) + 14 * sm(3000, 9000, dl) * bising(M, 40, 8)); laut = np.where(dl < 400, -dl / 400 * 4 - .4, laut)
dd = distance_transform_edt(darat) * SM; H = np.where(darat, np.minimum(H, 1.2 + dd * .12) + 1.0, laut)
# ------------------------------------------------ tempat-tempat penting (km)
PANGKALAN = [dict(id='fajar', n='Lanud Fajar', x=-45.5, z=15, h=100, pj=3200, tim=0), dict(id='rintik', n='Lanud Rintik', x=-85.5, z=22.5, h=165, pj=2600, tim=0), dict(id='sela', n='Landasan Sela', x=-6.6, z=5.2, h=112, pj=1500, tim=0, kecil=1),
    dict(id='obsidian', n='Pangkalan Obsidian', x=52.5, z=-20, h=172, pj=3200, tim=1), dict(id='umbra', n='Pangkalan Umbra', x=58, z=-62, h=195, pj=2800, tim=1), dict(id='eklips', n='Pangkalan Eklips', x=64.5, z=24, h=160, pj=2800, tim=1), dict(id='zenit', n='Pangkalan Zenit', x=90.2, z=-56.5, h=172, pj=2600, tim=1)]
KOTA = [('Kota Arunika', -33.5, 27, 4.6, 0), ('Teluk Embun', -36, 9.5, 2.6, 0), ('Randu', -60, 42.5, 2.2, 0), ('Serai', -52, 24, 1.8, 0), ('Batu Layar', -79, -20, 1.6, 0), ('Pasir Rintik', -87.5, 11, 1.8, 0), ('Damar', -84, 34, 1.5, 0), ('Kabut', -20, -52, 1.2, 1),
    ('Nokturna', 43.5, -9, 5.0, 1), ('Teluk Kelam', 58.5, -5.5, 2.8, 1), ('Tarum', 61, 12, 2.4, 1), ('Vigil', 48, -40, 2.4, 1), ('Senyap', 66, -74, 2.2, 1), ('Hening', 58, 36, 1.8, 1), ('Akhir', 84, 70, 2.2, 1), ('Fana', 88, -46, 2.0, 1), ('Lirih', 57, -30, 1.4, 1)]
H = zoom(H, N / M, order=3); X, Z = km(N); D2 = zoom(darat.astype(float), 2, order=1) > .5; lereng0 = np.hypot(*np.gradient(gaussian_filter(H, 3), SEL)); lr = sm(.06, .5, lereng0)
H = np.where(H > 0, H + (np.abs(bising(N, 26, 11, 4)) * -26 + 12) * lr + bising(N, 40, 12, 3) * 3.0 * sm(4, 40, H), H)
def datar(H, x, z, h, pj, lb, bl):                                # ratakan persegi panjang untuk landasan
    a = math.radians(h); u = (X - x) * 1000 * math.sin(a) - (Z - z) * 1000 * math.cos(a); v = (X - x) * 1000 * math.cos(a) + (Z - z) * 1000 * math.sin(a); d = np.maximum(np.abs(u) - pj / 2, np.abs(v) - lb / 2); t = sm(bl, 0, d); m = d < 0; y = max(9., float(np.percentile(H[m], 45))); return H * (1 - t) + y * t, y
for q in PANGKALAN: H, q['y'] = datar(H, q['x'], q['z'], q['h'], q['pj'] + 1400, 700 if q.get('kecil') else 2300, 900 if q.get('kecil') else 2600); q['y'] = round(q['y'] * 4) / 4; print(q['n'], q['y'])
kt = np.zeros((N, N)); nk = bising(N, 46, 13) * .32 + bising(N, 11, 14) * .16
for n, x, z, r, t in KOTA: d = np.hypot(X - x, Z - z) / r + nk; w = sm(1.05, .55, d); H = np.where(H > 0, H * (1 - w * .85) + np.maximum(4, gaussian_filter(H, 14)) * w * .85, H); kt = np.maximum(kt, sm(1.0, .25, d) * (H > 1.5))
# ------------------------------------------------ sungai
A2 = zoom(A, 2, order=1); sg = np.where((A2 > 4.2e7) & D2, 1., 0.); lebar = sm(4.2e7, 5e8, A2); sg = gaussian_filter(sg * (.8 + .9 * lebar), .75).clip(0, 1); sg = np.where(H > 0, sm(.16, .5, sg), 0)
for q in PANGKALAN: sg *= sm(1400, 2200, np.hypot(X - q['x'], Z - q['z']) * 1000)
H = np.where(H > .6, np.maximum(H - 5 * sg, .3), H)
# ------------------------------------------------ tutupan lahan
lereng = np.hypot(*np.gradient(gaussian_filter(H, 1.2), SEL)); dk = np.full((N, N), 99.)
for n, x, z, r, t in KOTA: dk = np.minimum(dk, np.hypot(X - x, Z - z) - r)
for q in PANGKALAN: dk = np.minimum(dk, np.hypot(X - q['x'], Z - q['z']) - 1)
lp = np.zeros((N, N))
for q in PANGKALAN:
    a = math.radians(q['h']); u = (X - q['x']) * 1000 * math.sin(a) - (Z - q['z']) * 1000 * math.cos(a); v = (X - q['x']) * 1000 * math.cos(a) + (Z - q['z']) * 1000 * math.sin(a); lp = np.maximum(lp, sm(500, 0, np.maximum(np.abs(u) - q['pj'] / 2 - 500, np.abs(v) - (260 if q.get('kecil') else 1000))))
sawah = sm(.075, .03, lereng) * sm(420, 200, H) * sm(1.5, 6, H) * sm(.9, -.1, bising(N, 60, 15) * .6 + sm(3, 14, dk) * .9) * (1 - kt) * (1 - lp); hutan = sm(-.35, .35, bising(N, 34, 16) + sm(.05, .2, lereng) * 1.5 - .55 - sm(900, 1700, H) * 2.2 - sm(.55, .9, lereng) * 2) * sm(2, 8, H) * (1 - sawah) * (1 - kt) * (1 - lp)
kt *= 1 - lp; k1 = lambda a: np.uint8(np.clip(zoom(gaussian_filter(a, .7), .5, order=1) * 255, 0, 255))
Image.fromarray(np.dstack([k1(hutan), k1(sawah), k1(kt)])).save(f'{OUT}/lahan.webp', quality=88, method=6); Image.fromarray(np.dstack([k1(sg), k1(np.clip(.5 + bising(N, 70, 17) * .22, 0, 1)), k1(lp)])).save(f'{OUT}/sungai.webp', quality=88, method=6)
# ------------------------------------------------ jalan raya antar kota: jalur termurah di kisi 384 m
K = 512; HK = zoom(H, K / N, order=1); lk = np.hypot(*np.gradient(HK, L / K)); by = 1 + lk * 26 + (HK < 1.5) * 400 + zoom(sg, K / N, order=1) * 3
XK, ZK = km(K)
for q in PANGKALAN:                                              # jalan raya tidak boleh memotong landasan
    a = math.radians(q['h']); u = (XK - q['x']) * math.sin(a) - (ZK - q['z']) * math.cos(a); v = (XK - q['x']) * math.cos(a) + (ZK - q['z']) * math.sin(a); by += 90 * ((np.abs(u) < q['pj'] / 2000 + 1.1) & (np.abs(v) < .8))
def cari(a, b):
    g = {a: 0.}; dr = {}; q = [(0., a)]
    while q:
        f, c = heapq.heappop(q)
        if c == b: break
        if c in dr and f - math.dist(c, b) > g[c] + 1e-6: continue
        for i in(-1, 0, 1):
            for j in(-1, 0, 1):
                e = (c[0] + i, c[1] + j)
                if (i or j) and 0 <= e[0] < K and 0 <= e[1] < K:
                    v = g[c] + by[e] * math.hypot(i, j)
                    if v < g.get(e, 1e18): g[e] = v; dr[e] = c; heapq.heappush(q, (v + math.dist(e, b), e))
    if b not in dr or g[b] > 380: return None
    P = [b]
    while P[-1] != a: P.append(dr[P[-1]])
    return P[::-1]
sl = lambda x, z: (int((z * 1000 + L / 2) / L * K), int((x * 1000 + L / 2) / L * K)); TT = [(k[0], k[1], k[2]) for k in KOTA] + [(q['n'], q['x'] + 1.15 * math.cos(math.radians(q['h'])), q['z'] + 1.15 * math.sin(math.radians(q['h']))) for q in PANGKALAN if not q.get('kecil')]; jalan = []; ada = set()
for i, a in enumerate(TT):
    for j in sorted(range(len(TT)), key=lambda j: math.dist(a[1:], TT[j][1:]))[1:4]:
        if (min(i, j), max(i, j)) in ada or math.dist(a[1:], TT[j][1:]) > 44: continue
        ada.add((min(i, j), max(i, j))); P = cari(sl(a[1], a[2]), sl(TT[j][1], TT[j][2]))
        if P is None: continue
        P = np.array([((x + .5) / K * L - L / 2, (z + .5) / K * L - L / 2) for z, x in P]); P[0] = [a[1] * 1000, a[2] * 1000]; P[-1] = [TT[j][1] * 1000, TT[j][2] * 1000]
        for _ in range(6): P[1:-1] = P[1:-1] * .4 + (P[:-2] + P[2:]) * .3
        jalan.append([[int(round(p[0])), int(round(p[1]))] for p in P])
print('jalan', len(jalan), 'titik', sum(map(len, jalan)))
# ------------------------------------------------ simpan
q = np.clip(np.round((H + 200) * 4), 0, 65535).astype(np.uint16); np.save(f'{OUT}/tinggi.npy', q); np.savez(f'{OUT}/lapis.npz', sg=sg, hutan=hutan, sawah=sawah, kt=kt, lp=lp)
json.dump(dict(n=N, sel=SEL, pangkalan=PANGKALAN, kota=[dict(n=k[0], x=k[1], z=k[2], r=k[3], tim=k[4]) for k in KOTA], jalan=jalan), open(f'{OUT}/dunia.json', 'w'), separators=(',', ':'))
print('puncak akhir', H.max())
