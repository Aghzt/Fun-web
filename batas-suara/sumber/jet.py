# jet.py : alat membentuk pesawat, kapal, dan senjata. x kanan, y atas, z belakang (hidung di z negatif). Satuan meter.
# Bentuk dibuat dengan numpy, Blender dipakai untuk normal, penyederhanaan LOD, dan bayangan celah.
import bpy, bmesh, numpy as np, math, os, sys, json, gzip
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from numba_ganti import raster, garis_noise
from PIL import Image
RAD = math.pi / 180
# bahan tanpa tekstur dipetakan ke petak warna di tepi bawah atlas: warna, kasar, logam
BAHAN = dict(cat=None, kaca=((.03, .035, .04), .06, 0), karet=((.035, .035, .037), .85, 0), logam=((.42, .42, .43), .38, 1), logamg=((.13, .125, .12), .5, 1), hitam=((.012, .012, .013), .9, 0), putih=((.72, .73, .74), .4, 0), kokpit=((.055, .06, .065), .7, 0), kursi=((.07, .08, .065), .8, 0), helm=((.62, .63, .62), .3, 0), baju=((.13, .15, .11), .85, 0), merah=((.55, .03, .02), .4, 0), hijau=((.02, .35, .08), .4, 0), api=((.35, .33, .31), .55, 1), layar=((.02, .05, .03), .2, 0), oranye=((.75, .22, .03), .5, 0), kuning=((.75, .52, .05), .5, 0), biru=((.05, .13, .30), .5, 0), krem=((.55, .48, .36), .6, 0), abu=((.30, .31, .32), .6, 0), abut=((.52, .53, .54), .55, 0), dek=((.085, .088, .092), .92, 0), garisk=((.70, .55, .06), .8, 0), garisp=((.78, .78, .76), .8, 0), hijaug=((.13, .16, .09), .75, 0), pasir=((.42, .35, .24), .8, 0), beton=((.44, .43, .41), .9, 0), merahr=((.16, .012, .01), .5, 0))
NB = list(BAHAN)
def pchip(x, y, q):                                              # sambungan mulus tanpa melampaui titik
    x, y = np.asarray(x, float), np.asarray(y, float); h = np.diff(x); d = np.diff(y, axis=0) / h.reshape((-1,) + (1,) * (y.ndim - 1)); m = np.zeros_like(y); m[0], m[-1] = d[0], d[-1]
    for i in range(1, len(x) - 1): a, b = d[i - 1], d[i]; w1, w2 = 2 * h[i] + h[i - 1], h[i] + 2 * h[i - 1]; m[i] = np.where(a * b > 0, (w1 + w2) / (w1 / np.where(a == 0, 1, a) + w2 / np.where(b == 0, 1, b)), 0)
    i = np.clip(np.searchsorted(x, q, 'right') - 1, 0, len(x) - 2); t = ((q - x[i]) / h[i]).reshape((-1,) + (1,) * (y.ndim - 1)); H = h[i].reshape(t.shape); return (1 + 2 * t) * (1 - t) ** 2 * y[i] + t * (1 - t) ** 2 * H * m[i] + t * t * (3 - 2 * t) * y[i + 1] + t * t * (t - 1) * H * m[i + 1]
class Bentuk:
    def __init__(s, nama): s.nama = nama; s.V = []; s.F = []; s.M = []; s.J = []; s.bag = []; s.piv = {'badan': (0, 0, 0)}; s.kini = 'badan'; s.n = 0; s.sayapD = {}; s.id = 0; s.meta = {}
    def bagian(s, n, piv=(0, 0, 0)): s.kini = n; s.piv.setdefault(n, tuple(map(float, piv))); return s
    def tambah(s, V, F, m='cat', id=None, cermin=False):         # V nx3, F daftar indeks 3 atau 4
        V = np.asarray(V, float)
        for sgn in ((1, -1) if cermin else (1,)):
            W = V * [sgn, 1, 1]; s.V.append(W); G = [tuple(k + s.n for k in (f if sgn > 0 else f[::-1])) for f in F]; s.F += G; s.M += [NB.index(m)] * len(G); s.J += [s.id if id is None else id] * len(G); s.bag += [s.kini if sgn > 0 or not s.kini.endswith('R') else s.kini[:-1] + 'L'] * len(G); s.n += len(W)
        if cermin and s.kini.endswith('R'): p = s.piv[s.kini]; s.piv.setdefault(s.kini[:-1] + 'L', (-p[0], p[1], p[2]))
    def kisi(s, P, m='cat', tutupA=False, tutupB=False, lingkar=True, balik=False, **k): # P: (nz, nu, 3) menjadi kulit
        a, b, _ = P.shape; F = []
        for i in range(a - 1):
            for j in range(b if lingkar else b - 1): q = (i * b + j, i * b + (j + 1) % b, (i + 1) * b + (j + 1) % b, (i + 1) * b + j); F.append(q[::-1] if balik else q)
        V = P.reshape(-1, 3)
        for on, i in ((tutupA, 0), (tutupB, a - 1)):
            if on: V = np.r_[V, P[i].mean(0)[None]]; c = len(V) - 1; F += [((i * b + (j + 1) % b, i * b + j, c) if (i == 0) != balik else (i * b + j, i * b + (j + 1) % b, c)) for j in range(b)]
        s.tambah(V, F, m, **k)
    def cincin(s, q, nu):                                        # penampang superelips: z, yc, w, atas, bawah, nt, nb, [x], [miring]
        z, yc, w, ht, hb, nt, nb = q[:7]; x0 = q[7] if len(q) > 7 else 0; mr = q[8] if len(q) > 8 else 0; t = (np.arange(nu) + .5) / nu * 2 * math.pi - math.pi / 2; c, n = np.cos(t), np.sin(t); e = np.where(n >= 0, 2 / nt, 2 / nb); X = x0 + w * np.sign(c) * np.abs(c) ** e; Y = yc + np.where(n >= 0, ht, hb) * np.sign(n) * np.abs(n) ** e; return np.c_[X, Y, np.full(nu, z) + mr * (Y - yc)]
    def badan(s, S, nz=48, nu=28, m='cat', tutupA=True, tutupB=True, rapat=None, **k): # loft penampang
        S = np.array([list(q) + [0] * (9 - len(q)) for q in S], float); z = S[:, 0]; q = np.linspace(0, 1, nz); q = z[0] + (z[-1] - z[0]) * (q if rapat is None else q ** rapat); q = np.unique(np.r_[q, z]); T = pchip(z, S, q); P = np.array([s.cincin(t, nu) for t in T]); s.kisi(P, m, tutupA, tutupB, **k); return T
    @staticmethod
    def foil(n=11):                                               # titik airfoil simetris, 0..1, lancip di belakang
        x = (1 - np.cos(np.linspace(0, math.pi, n))) / 2; y = 5 * (.2969 * np.sqrt(x) * .75 - .06 * x - .3516 * x ** 2 + .2843 * x ** 3 - .1036 * x ** 4) * 1.02; return x, np.clip(y, 0, None)
    def sayap(s, A, B, ca, cb, ta=.05, tb=.04, kontrol=(), ns=7, id=1, cermin=True, m='cat', nm='sayap', melengkung=0., tutup_akar=False, puntir=0.): # A, B: titik depan akar dan ujung; ca, cb: panjang tali busur
        A, B = np.array(A, float), np.array(B, float); sp = B - A; nr = np.cross([0, 0, 1], sp); nr /= np.linalg.norm(nr) or 1
        x, y = s.foil(); s.sayapD[id] = (A, B, ca, cb, nr); br = sorted({0., 1., *[k[0] for k in kontrol], *[k[1] for k in kontrol]}); dasar = s.kini
        def irisan(u, a, b): # kulit antara pecahan tali busur a..b pada bentang u
            L = A + sp * u; c = ca + (cb - ca) * u; t = ta + (tb - ta) * u; xs = np.r_[a, x[(x > a + .004) & (x < b - .004)], b]; ys = np.interp(xs, x, y) * t * c / .1 * .1; cam = melengkung * c * np.sin(xs * math.pi); O = np.r_[np.c_[xs, ys + cam], np.c_[xs[::-1][(1 if b >= .999 else 0):(-1 if a <= .001 else None)], (-ys + cam)[::-1][(1 if b >= .999 else 0):(-1 if a <= .001 else None)]]]; return np.array([L + [0, 0, p[0] * c] + nr * p[1] for p in O])
        for u0, u1 in zip(br, br[1:]):
            k = next((k for k in kontrol if k[0] <= u0 + 1e-6 and k[1] >= u1 - 1e-6), None); n = max(2, int(round(ns * (u1 - u0))) + 1); U = np.linspace(u0, u1, n)
            if k and k[2] > 0: # bidang utama sampai engsel, sisanya bagian bergerak
                s.kini = dasar; s.kisi(np.array([irisan(u, 0, k[2] + .001) for u in U]), m, u0 > 0 or tutup_akar, True, id=id, cermin=cermin); c0, c1 = ca + (cb - ca) * u0, ca + (cb - ca) * u1; h0, h1 = A + sp * u0 + [0, 0, c0 * k[2]], A + sp * u1 + [0, 0, c1 * k[2]]; s.bagian(k[3] + ('R' if cermin else ''), (h0 + h1) / 2); s.meta.setdefault('sumbu', {})[k[3] + ('R' if cermin else '')] = [round(float(v), 4) for v in (h1 - h0) / np.linalg.norm(h1 - h0)]; e = .0025; s.kisi(np.array([irisan(u, k[2] - .001, 1) for u in np.linspace(u0 + e, u1 - e, n)]), m, True, True, id=id, cermin=cermin); s.kini = dasar
            else: s.kini = dasar; s.kisi(np.array([irisan(u, 0, 1) for u in U]), m, u0 > 0 or tutup_akar, True, id=id, cermin=cermin)
    def kotak(s, c, u, m='abu', b=0., ry=0, rx=0, rz=0, **k):
        a = np.array([[x, y, z] for x in (-.5, .5) for y in (-.5, .5) for z in (-.5, .5)]) * u; F = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
        for t, i, j in ((rx, 1, 2), (ry, 2, 0), (rz, 0, 1)):
            if t: q = t * RAD; p = a.copy(); p[:, i] = a[:, i] * math.cos(q) - a[:, j] * math.sin(q); p[:, j] = a[:, i] * math.sin(q) + a[:, j] * math.cos(q); a = p
        s.tambah(a + c, F, m, **k)
    def tabung(s, a, b, r, r2=None, m='logam', n=12, tutup=True, **k): # silinder atau kerucut dari a ke b
        a, b = np.array(a, float), np.array(b, float); d = b - a; l = np.linalg.norm(d); d /= l; u = np.cross(d, [0, 1, 0] if abs(d[1]) < .9 else [1, 0, 0]); u /= np.linalg.norm(u); w = np.cross(d, u); t = np.arange(n) / n * 2 * math.pi; O = np.cos(t)[:, None] * u + np.sin(t)[:, None] * w; r2 = r if r2 is None else r2; s.kisi(np.array([a + O * r, b + O * r2]), m, tutup, tutup, balik=False, **k)
    def putar(s, P, c=(0, 0, 0), sb=(0, 0, 1), m='logam', n=24, tutup=(False, False), **k): # P: (sepanjang sumbu, jari jari)
        d = np.array(sb, float); u = np.cross(d, [0, 1, 0] if abs(d[1]) < .9 else [1, 0, 0]); u /= np.linalg.norm(u); w = np.cross(d, u); t = np.arange(n) / n * 2 * math.pi; O = np.cos(t)[:, None] * u + np.sin(t)[:, None] * w; s.kisi(np.array([np.array(c) + d * p[0] + O * p[1] for p in P]), m, *tutup, **k)
    def bola(s, c, r, m='helm', n=10, u=(1, 1, 1), **k): a = np.linspace(-math.pi / 2, math.pi / 2, n); t = np.arange(n * 2) / n * math.pi; P = np.array([[[math.cos(q) * math.cos(p) * u[0], math.sin(q) * u[1], math.cos(q) * math.sin(p) * u[2]] for p in t] for q in a]) * r + c; s.kisi(P, m, balik=True, **k)
    def rodaan(s, nm, p, r, w, kaki, ganda=False, sumbu=(1, 0, 0), pintu=None, lipat=90, tiang=.055): # roda pendarat dengan titik lipat
        s.bagian(nm, kaki); x, y, z = p; dx = [-.62 * w - .02, .62 * w + .02] if ganda else [0]
        for q in dx: P = [(-.5, .55), (-.5, .82), (-.38, .97), (-.15, 1), (.15, 1), (.38, .97), (.5, .82), (.5, .55)]; s.putar([(a * w, b * r) for a, b in P], (x + q, y, z), (1, 0, 0), 'karet', 20, (True, True)); s.putar([(-.44, .1), (-.40, .56), (.40, .56), (.44, .1)], (x + q, y, z), (1, 0, 0), 'putih', 14, (True, True)) if False else s.putar([(a * w, b * r) for a, b in ((-.53, .12), (-.53, .5), (.53, .5), (.53, .12))], (x + q, y, z), (1, 0, 0), 'putih', 14, (True, True))
        s.tabung((x, y, z), (x, y + r * .9, z), tiang * .8, m='logam'); a, b = np.array([x, y + r * .8, z]), np.array(kaki, float); s.tabung(a, a + (b - a) * .45, tiang * .75, m='logam'); s.tabung(a + (b - a) * .40, b, tiang * 1.35, m='putih'); s.tabung(a + (b - a) * .5, b + np.array([0, -.05, -.55 if z < 0 else .5]), tiang * .6, m='putih'); s.meta.setdefault('lipat', {})[nm] = [list(map(float, sumbu)), lipat]; s.bagian('badan')
    def pilot(s, z, y, skala=1.): # pilot dan kursi lontar, dilihat dari luar
        bg = s.kini; s.bagian('pilot'); s.kotak((0, y - .02, z + .40), (.44, .95, .16), 'kursi', rx=-14); s.kotak((0, y + .52, z + .52), (.30, .24, .18), 'kursi', rx=-10); s.bola((0, y + .42, z + .22), .155, 'helm', 9, (1, 1.05, 1.15)); s.bola((0, y + .40, z + .10), .125, 'hitam', 7, (1.05, .72, .8)); s.kotak((0, y + .02, z + .22), (.46, .50, .28), 'baju', rx=-10); [s.tabung((a * .25, y + .12, z + .18), (a * .27, y - .16, z - .22), .055, m='baju') for a in (-1, 1)]; s.bagian(bg)
# ---------------------------------------------------------------- ekspor
def saluran(B, S, dalam=1.3, tebal=.035, nz=20, nu=26, cermin=False, lipatan=.55, m='cat'): # lubang masuk udara: kulit luar, bibir, dan lorong gelap
    S = np.array([list(q) + [0] * (9 - len(q)) for q in S], float); z = S[:, 0]; q = np.unique(np.r_[np.linspace(z[0], z[-1], nz), z]); T = pchip(z, S, q); B.kisi(np.array([B.cincin(t, nu) for t in T]), m, False, True, cermin=cermin); a = S[0].copy(); D = []
    for i, (dz, k) in enumerate(((0, 1), (-.012, .5), (.0, 0), (.25, -.3), (.6, -.8), (dalam, -1.6))): t = a.copy(); t[0] += dz; w = tebal * (1 - k); t[2] = max(.03, t[2] - w); t[3] = max(.03, t[3] - w); t[4] = max(.03, t[4] - w); D.append(B.cincin(t, nu))
    B.kisi(np.array(D[:4]), 'abu', cermin=cermin); B.kisi(np.array(D[3:]), 'hitam', False, True, cermin=cermin)
def nosel(B, c, r, L=.8, kempis=.80, m='api', n=28, api=1.): # lubang buang dengan daun dan lorong pembakar lanjut
    B.putar([(-.04, r * 1.0), (0, r * 1.02), (L * .25, r * 1.0), (L * .26, r * .97), (L * .75, r * (.5 + kempis / 2) * .97), (L, r * kempis)], c, m=m, n=n); B.putar([(L, r * kempis), (L - .02, r * kempis * .93), (L * .6, r * kempis * .92), (0, r * .86)], c, m='logamg', n=n); B.putar([(0, r * .86), (-.5, r * .84)], c, m='hitam', n=n, tutup=(False, True)); B.putar([(-.40, .05 * r), (-.30, .05 * r), (-.29, .42 * r), (-.26, .46 * r), (-.22, .42 * r), (-.22, .38 * r)], c, m='api', n=18)
    B.meta.setdefault('nosel', []).append([*map(float, (c[0], c[1], c[2] + L * .9)), float(r * kempis), api])
    for i in range(n // 2): t = i / (n // 2) * 2 * math.pi; a = np.array([math.cos(t), math.sin(t)]); B.tabung((c[0] + a[0] * r * .985, c[1] + a[1] * r * .985, c[2] + L * .28), (c[0] + a[0] * r * kempis * 1.0, c[1] + a[1] * r * kempis * 1.0, c[2] + L * .97), .012, m='logamg', n=4, tutup=False)
# ---------------------------------------------------------------- cat tambahan
def lambang(jenis, kanal, u, z, r, redup=0.):                    # lambang negara: Arunika matahari terbit, Vesper bintang senja
    def f(d):
        s = d['ch'] == kanal; a = (d['y'] if kanal == 2 else d['x']) - u; b = d['z'] - z; q = np.hypot(a, b) / r; atas = a if kanal == 2 else -b; samping = b if kanal == 2 else a; t = np.arctan2(atas, samping); k = lambda w, c: d['camp'](np.clip(w, 0, 1) * s * (1 - redup), c); e = d['px'] / r
        k(sm(1 + e, 1 - e, q), (.012, .028, .075) if jenis == 'a' else (.03, .028, .035)); k(sm(1 + e, 1 - e, q) * sm(.88 - e, .88 + e, q), (.60, .60, .56))
        if jenis == 'a': h = atas > -.18 * r; k(sm(.46 + e, .46 - e, np.hypot(samping, atas + .18 * r) / r) * h, (.85, .33, .03)); sn = np.cos(np.arctan2(atas + .18 * r, samping) * 12); rq = np.hypot(samping, atas + .18 * r) / r; k(h * (sn > .35) * sm(.52 - e, .52 + e, rq) * sm(.80 + e, .80 - e, q), (.85, .42, .05)); k((np.abs(atas + .26 * r) < .035 * r) * (q < .78), (.60, .60, .56))
        else: c = np.abs(np.cos(2 * t)); rb = .16 + .62 * c ** 7; k(sm(rb + e * 2, rb - e * 2, q), (.62, .05, .06))
    return f
def pita(kanal, uji, w, kuat=1.): return lambda d: d['camp']((np.isin(d['ch'], kanal) & uji(d)) * kuat, w)
def hidung(z, w, kasar=None, y=None):                            # kubah radar
    def f(d): s = sm(z + .02, z - .02, d['z'] + (0 if y is None else y * d['y'])) * (d['id'] == 0); d['camp'](s, w); d['Rg'][:] = d['Rg'] * (1 - s) + (kasar or .45) * s; d['H'][:] = d['H'] * (1 - s) + .5 * s
    return f
def silau(z0, z1, l0, l1, yb, w=(.022, .024, .026)):             # panel anti silau di depan kaca
    def f(d): t = np.clip((d['z'] - z0) / (z1 - z0), 0, 1); s = (d['id'] == 0) & (d['z'] > z0) & (d['z'] < z1) & (d['x'] < l0 + (l1 - l0) * t) & (d['y'] > yb) & (d['ch'] != 1); d['camp'](s * 1., w); d['Rg'][s] = .8
    return f
def gosong(z0, z1, w=(.16, .15, .14), logam=.75, id0=True):      # logam panas di sekitar mesin
    def f(d): s = sm(z0 - .02, z0 + .02, d['z']) * (d['id'] == 0 if id0 else 1) * (d['z'] < z1); d['camp'](s * .85, w); d['Mt'][:] = np.maximum(d['Mt'], s * logam); d['Rg'][:] = d['Rg'] * (1 - s) + .42 * s; b = s * (d['nz'](.7, 41) - .4) * 1.2; d['camp'](np.clip(b, 0, .5), (.10, .07, .09))
    return f
def kokpitan(z0, z1, l, yb):                                     # lantai kokpit gelap di bawah kaca
    def f(d): s = (d['id'] == 0) & (d['z'] > z0) & (d['z'] < z1) & (d['x'] < l) & (d['y'] > yb) & (d['ch'] == 0); d['camp'](s * 1., (.03, .032, .035)); d['Rg'][s] = .85
    return f
def logam(w=(.56, .57, .58), kasar=.34):
    def f(d): n = d['nz'](1.1, 77); s = (d['ch'] >= 0) * 1.; d['camp'](s, w); d['Mt'][:] = .92; d['Rg'][:] = kasar + (n - .5) * .16
    return f
# ---------------------------------------------------------------- ekspor
def segitiga(B):
    V = np.concatenate(B.V); T = []; K = []
    for i, f in enumerate(B.F):
        for a in range(1, len(f) - 1): T.append((f[0], f[a], f[a + 1])); K.append(i)
    return V, np.array(T), np.array(K)
def aoTitik(P, N, bvh, n=28, jauh=2.2):
    rd = np.random.RandomState(3); D = rd.randn(n, 3); D /= np.linalg.norm(D, axis=1, keepdims=True); o = np.zeros(len(P))
    for i in range(len(P)):
        nn = N[i]; h = t = 0.
        for d in D:
            c = float(d @ nn); d = d if c > 0 else -d; c = abs(c); t += c; q = bvh.ray_cast(Vector(P[i] + nn * .02 + d * .006), Vector(d), jauh)
            if q[0] is not None: h += c * (1 - q[3] / jauh * .8)
        o[i] = 1 - h / max(t, 1e-6)
    return o
def jaring(V, F, M, J, rasio, sudut):                            # satu bagian: normal halus, LOD, lalu segitiga
    me = bpy.data.meshes.new('e'); me.from_pydata(V.tolist(), [], F); a = me.attributes.new('m', 'INT', 'FACE'); a.data.foreach_set('value', np.array(M, np.int32)); b = me.attributes.new('j', 'INT', 'FACE'); b.data.foreach_set('value', np.array(J, np.int32)); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0008); bmesh.ops.dissolve_degenerate(bm, edges=bm.edges, dist=.0005); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons)); me.set_sharp_from_angle(angle=sudut * RAD); o = bpy.data.objects.new('e', me); bpy.context.scene.collection.objects.link(o)
    if rasio < 1: k = o.modifiers.new('d', 'DECIMATE'); k.ratio = rasio; k.use_collapse_triangulate = True
    w = o.modifiers.new('w', 'WEIGHTED_NORMAL'); w.keep_sharp = True; w.weight = 55; e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles(); nt = len(e.loop_triangles); lt = np.zeros(nt * 3, np.int32); e.loop_triangles.foreach_get('loops', lt); pi = np.zeros(nt, np.int32); e.loop_triangles.foreach_get('polygon_index', pi); lv = np.zeros(len(e.loops), np.int32); e.loops.foreach_get('vertex_index', lv); W = np.zeros(len(e.vertices) * 3, np.float32); e.vertices.foreach_get('co', W); W = W.reshape(-1, 3); C = np.zeros(len(e.loops) * 3, np.float32); e.corner_normals.foreach_get('vector', C); C = np.nan_to_num(C.reshape(-1, 3)); C[np.abs(C).sum(1) < .1] = (0, 1, 0); q = np.zeros(len(e.polygons), np.int32); r = q.copy(); e.attributes['m'].data.foreach_get('value', q); e.attributes['j'].data.foreach_get('value', r); O = W[lv[lt]].reshape(-1, 3, 3), C[lt].reshape(-1, 3, 3), q[pi], r[pi]; bpy.data.objects.remove(o); bpy.data.meshes.remove(me); return O
class Atlas:                                                      # tiga pandangan: atas, bawah, samping. Kiri dan kanan memakai petak yang sama
    def __init__(s, V, S=2048):
        lo, hi = V.min(0), V.max(0); s.S = S; s.hx = np.abs(V[:, 0]).max() + .06; s.z0 = lo[2] - .05; s.L = hi[2] - lo[2] + .1; s.y0 = lo[1] - .05; s.hy = hi[1] - lo[1] + .1; s.bawah = 40 / 2048; g = 6; s.sk = min((S - 4 * g) / (2 * s.hx + s.hy), S * (1 - s.bawah) / s.L); s.u = [g, g * 2 + s.hx * s.sk, g * 3 + 2 * s.hx * s.sk]
    def uv(s, T, N, M):                                          # T: nt x 3 x 3; hasil piksel
        n = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12; g = np.where(np.abs(n[:, 1]) > .58, np.where(n[:, 1] > 0, 0, 1), 2); U = np.zeros(T.shape[:2] + (2,)); a = np.where(g[:, None] < 2, np.abs(T[..., 0]), T[..., 1] - s.y0); U[..., 0] = np.array(s.u)[g][:, None] + a * s.sk; U[..., 1] = (T[..., 2] - s.z0) * s.sk; k = M > 0; q = s.S / len(NB); U[k] = np.stack([(M[k] + .5) * q, np.full(k.sum(), s.S * (1 - s.bawah / 2))], 1)[:, None]; return U, g
def simpan(B, OUT, cat=None, lod=(1., .20, .035), sudut=36, S=2048, ao=2.2, kualitas=80):
    V, T, K = segitiga(B); M = np.array(B.M); J = np.array(B.J); bg = np.array(B.bag); nama = list(dict.fromkeys(B.bag)); bvh = BVHTree.FromPolygons(V.tolist(), T.tolist()); at = Atlas(V, S); L = []; gb = []
    for l, r in enumerate(lod):
        for n in nama:
            ix = np.where(bg == n)[0]; 
            if l == 2 and n.startswith(('roda', 'pilot', 'kait')): continue
            F = [B.F[i] for i in ix]; u = np.unique(np.concatenate([np.array(f) for f in F])); mp = np.full(len(V), -1); mp[u] = np.arange(len(u)); P, N, m, j = jaring(V[u], [tuple(int(mp[k]) for k in f) for f in F], M[ix], J[ix], r, sudut); U, g = at.uv(P, N, m)
            if l == 0: gb.append((P, N, m, j, U, g))
            kaca = m == NB.index('kaca')
            for kc in ((False, True) if kaca.any() else (False,)):
                s = kaca == kc
                if not s.any(): continue
                p, nn, uu, mm = P[s].reshape(-1, 3), N[s].reshape(-1, 3), U[s].reshape(-1, 2) / S, np.repeat(m[s], 3); key = np.concatenate([np.round(p * 1500).astype(np.int64), np.round(nn * 50).astype(np.int64), np.round(uu * 8192).astype(np.int64)], 1); _, a, b = np.unique(key, axis=0, return_index=True, return_inverse=True); b = b.ravel(); I = b.reshape(-1, 3); I = I[(I[:, 0] != I[:, 1]) & (I[:, 1] != I[:, 2]) & (I[:, 0] != I[:, 2])]; p, nn, uu, mm = p[a], nn[a], uu[a], mm[a]; A = aoTitik(p, nn, bvh, jauh=ao) if ao and l < 2 else np.ones(len(p)) * .92; L.append(dict(l=l, n=n + ('*' if kc else ''), P=p, N=nn, U=uu, M=mm, A=A, I=I))
    R = max(np.abs(V).max() * 1.001, 1e-3); data = b''; bagian = []
    for q in L:
        nv = len(q['P']); a = np.zeros(nv, dtype=[('p', '<i2', 3), ('m', 'u1'), ('a', 'u1'), ('n', 'i1', 4), ('u', '<u2', 2)]); a['p'] = np.round(q['P'] / R * 32767); a['m'] = q['M']; a['a'] = np.clip(q['A'] * 255, 0, 255); a['n'][:, :3] = np.round(q['N'] * 127); a['u'] = np.clip(np.round(q['U'] * 65535), 0, 65535); I = q['I'].astype('<u2').ravel(); bagian.append([q['n'], q['l'], nv, len(I)]); data += a.tobytes() + I.tobytes()
    lo, hi = V.min(0), V.max(0); J_ = dict(n=B.nama, R=round(float(R), 5), bagian=bagian, piv={k: [round(float(x), 4) for x in v] for k, v in B.piv.items()}, lo=[round(float(x), 3) for x in lo], hi=[round(float(x), 3) for x in hi], **B.meta); h = json.dumps(J_, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(f'{OUT}/{B.nama}.bin.gz', 'wb').write(gzip.compress(len(h).to_bytes(4, 'little') + h + data, 9))
    if cat is not False: cat_(B, at, gb, cat, OUT, S, kualitas)
    print(B.nama, 'segitiga', [sum(len(q['I']) for q in L if q['l'] == l) for l in range(len(lod))], 'KB', os.path.getsize(f'{OUT}/{B.nama}.bin.gz') // 1024, flush=True)
# ---------------------------------------------------------------- cat: warna, kasar, logam, tinggi dihitung per titik atlas
def peta(B, at, gb, S):                                          # posisi 3D dan nomor bagian di tiap titik atlas
    X = np.zeros((S, S, 3), np.float32); id = np.full((S, S), -1, np.int32); NY = np.zeros((S, S), np.float32)
    for P, N, m, j, U, g in gb: s = m == 0; raster(U[s].astype(np.float64), P[s].astype(np.float64), j[s].astype(np.int32), X, id)
    return X, id
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def cat_(B, at, gb, c, OUT, S, kualitas):
    X, id = peta(B, at, gb, S); ada = id >= 0; x, y, z = X[..., 0], X[..., 1], X[..., 2]; ax = np.abs(x); c = c or {}; W = np.ones((S, S, 3), np.float32) * np.array(c.get('dasar', (.42, .44, .46)), np.float32); Rg = np.full((S, S), c.get('kasar', .52), np.float32); Mt = np.zeros((S, S), np.float32); H = np.full((S, S), .5, np.float32); nz = lambda s, b, o=4: garis_noise(X, float(s), int(b), int(o))
    yy = np.arange(S)[:, None] * np.ones((1, S)); xx = np.arange(S)[None] * np.ones((S, 1)); ch = np.where(xx < at.u[1] - 3, 0, np.where(xx < at.u[2] - 3, 1, 2))
    camp = lambda w, k: W.__setitem__(slice(None), W * (1 - w[..., None]) + np.array(k, np.float32) * w[..., None])
    for t in c.get('loreng', []): n = nz(t['s'], t['b']); camp(sm(t['a'], t['a'] + t.get('t', .012), n) * (1 if not t.get('atas') else (ch != 1)), t['w'])
    if 'perut' in c: camp((ch == 1) * 1. + (ch == 2) * sm(c['perut'][1] + .06, c['perut'][1] - .06, y + (nz(1.5, 3) - .5) * .25), c['perut'][0])
    for f in c.get('dulu', []): f(dict(X=X, x=ax, y=y, z=z, id=id, ch=ch, W=W, Rg=Rg, Mt=Mt, H=H, camp=camp, sm=sm, nz=nz, px=1 / at.sk))
    # garis panel: badan memakai jarak panjang dan sudut, sayap memakai rusuk dan gelagar
    g = np.full((S, S), 9., np.float32); sel = np.zeros((S, S), np.float32); px = 1 / at.sk
    def garis(d): np.minimum(g, d.astype(np.float32), out=g)
    b = id == 0; rs = np.random.RandomState(c.get('benih', 7)); zs = []; q = at.z0 + .5
    while q < at.z0 + at.L: zs.append(q); q += rs.uniform(.34, .95) * c.get('jarak', 1.)
    zs = np.array(zs); i = np.searchsorted(zs, z); d = np.minimum(np.abs(z - zs[np.clip(i, 0, len(zs) - 1)]), np.abs(z - zs[np.clip(i - 1, 0, len(zs) - 1)])); garis(np.where(b, d, 9)); sel += b * i * 7.13
    for k, v in enumerate(c.get('gelagar', [(-.25, 2), (.28, 2), (.45, 0), (.45, 1)])): d = np.abs((y if v[1] == 2 else ax) - v[0]); garis(np.where(b & (ch == v[1]), d, 9)); sel += b * (ch == v[1]) * ((y if v[1] == 2 else ax) > v[0]) * (3.7 + k)
    for k, (A, E, ca, cb, nr) in B.sayapD.items():
        w = id == k; sp = E - A; l2 = float(sp[0] ** 2 + sp[1] ** 2); 
        if not w.any() or l2 < .05: continue
        u = ((ax - abs(A[0])) * abs(sp[0]) + (y - A[1]) * sp[1]) / l2; cc = ca + (cb - ca) * u; f = (z - (A[2] + sp[2] * u)) / np.maximum(cc, .1); lb = math.sqrt(l2); nr_ = max(2, int(lb / (.62 * c.get('jarak', 1.)))); us = np.sort(np.r_[np.linspace(0, 1, nr_ + 1)[1:-1] + rs.uniform(-.03, .03, nr_ - 1)]); i = np.searchsorted(us, u); d = np.minimum(np.abs(u - us[np.clip(i, 0, len(us) - 1)]), np.abs(u - us[np.clip(i - 1, 0, len(us) - 1)])) * lb; garis(np.where(w, d, 9)); fs = np.array([.13, .36, .60]); j = np.searchsorted(fs, f); d = np.minimum(np.abs(f - fs[np.clip(j, 0, 2)]), np.abs(f - fs[np.clip(j - 1, 0, 2)])) * cc; garis(np.where(w, d, 9)); sel += w * (i * 5.3 + j * 9.7 + k * 3.1)
        camp(w * sm(.030, .008, f) * .55, c.get('tepi', (.33, .34, .35)))
    for _ in range(int(70 * at.L / 15)): # tutup akses kecil
        k = rs.randint(3); cu, cz = at.u[k] + rs.rand() * (at.hx if k < 2 else at.hy) * at.sk, rs.rand() * at.L * at.sk; w, h = rs.uniform(.05, .22) * at.sk, rs.uniform(.05, .28) * at.sk; r = min(w, h) * .3; X0, X1, Y0, Y1 = max(0, int(cu - w - 4)), min(S, int(cu + w + 4)), max(0, int(cz - h - 4)), min(S, int(cz + h + 4))
        if X1 - X0 < 4 or Y1 - Y0 < 4 or (id[Y0:Y1, X0:X1] < 0).mean() > .05 or len(np.unique(id[Y0:Y1, X0:X1])) > 1: continue
        dx, dy = np.abs(xx[Y0:Y1, X0:X1] - cu) - w + r, np.abs(yy[Y0:Y1, X0:X1] - cz) - h + r; d = np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) + np.minimum(np.maximum(dx, dy), 0) - r; g[Y0:Y1, X0:X1] = np.minimum(g[Y0:Y1, X0:X1], np.abs(d) * px); sel[Y0:Y1, X0:X1] += (d < 0) * rs.randint(1, 99)
    ln = sm(max(.011, 1.25 * px), max(.003, .3 * px), g); tn = np.modf(np.abs(np.sin(sel * 12.9898) * 43758.5453))[0].astype(np.float32); W *= (1 + (tn - .5) * .085)[..., None]; Rg += (tn - .5) * .07
    st = garis_noise(X * np.array([1, 1, .10], np.float32), .16, 11, 4); dk = nz(.9, 5); kotor = c.get('kotor', .5); W *= (1 - kotor * .22 * sm(.52, .80, st) * sm(.35, .75, dk))[..., None]; W *= (1 + (nz(.12, 9, 3) - .5) * .07)[..., None]; W *= (1 - kotor * .16 * sm(.10, .0, g))[..., None]; Rg += sm(.5, .8, st) * .10
    W *= (1 - ln * .52)[..., None]; H -= ln * .42
    pk = sm(max(.0042, .5 * px), .001, np.abs(g - .022)) * (np.sin(z * 2 * math.pi / .045) * np.sin((ax + y) * 2 * math.pi / .045) > -.2); H += pk * .05 * (px < .012); W *= (1 - pk * .05 * (px < .012))[..., None]
    for f in c.get('tambahan', []): f(dict(X=X, x=ax, y=y, z=z, id=id, ch=ch, W=W, Rg=Rg, Mt=Mt, H=H, camp=camp, sm=sm, nz=nz, px=px))
    for a in range(3): # lebarkan warna ke luar tepi petak supaya mip tidak bocor
        pass
    ada_ = ada.copy(); 
    for _ in range(6):
        for sh in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            n = np.roll(ada_, sh, (0, 1)) & ~ada_
            for a in (W, Rg, Mt, H): a[n] = np.roll(a, sh, (0, 1))[n]
            ada_ |= n
    W[~ada_] = W[ada].mean(0); q = S / len(NB); y0 = int(S * (1 - at.bawah))
    for i, n in enumerate(NB):
        if BAHAN[n]: s = np.s_[y0:, int(i * q):int((i + 1) * q)]; W[s] = BAHAN[n][0]; Rg[s] = BAHAN[n][1]; Mt[s] = BAHAN[n][2]; H[s] = .5
    srgb = np.where(W < .0031, W * 12.92, 1.055 * np.clip(W, 1e-6, 1) ** (1 / 2.4) - .055); Image.fromarray(np.uint8(np.clip(srgb, 0, 1) * 255)).save(f'{OUT}/{B.nama}_A.webp', quality=kualitas, method=6); Image.fromarray(np.uint8(np.clip(np.dstack([Rg, Mt, H]), 0, 1) * 255)).resize((S // 2, S // 2), Image.BOX).save(f'{OUT}/{B.nama}_B.webp', quality=82, method=6)
