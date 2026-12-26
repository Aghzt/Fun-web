# asap.py : gumpalan awan dengan cahaya enam arah, dan ledakan dari simulasi fluida 3D
import numpy as np, math, sys
from numba import njit, prange
from PIL import Image
OUT = sys.argv[1] if len(sys.argv) > 1 else 'kerja'
def bising3(n, b, lo, hi, p): r = np.random.RandomState(b); f = np.fft.fftfreq(n); k = np.sqrt(sum(a ** 2 for a in np.meshgrid(f, f, f, indexing='ij'))); k[0, 0, 0] = 1; q = np.fft.ifftn(np.fft.fftn(r.randn(n, n, n)) * k ** -p * (k > 1 / hi) * (k < 1 / lo)).real; return (q / q.std()).astype(np.float32)
def arah(D, s, ax, sg):                                          # redaman cahaya datang dari satu arah sumbu
    E = D if sg > 0 else np.flip(D, ax); t = np.exp(-(np.cumsum(E, ax) - E) * s); return (t if sg > 0 else np.flip(t, ax)).astype(np.float32)
def kabur(a, r): f = [np.fft.fftfreq(n) for n in a.shape]; k = sum(x ** 2 for x in np.meshgrid(*f, indexing='ij')); return np.fft.ifftn(np.fft.fftn(a) * np.exp(-2 * (math.pi * r) ** 2 * k)).real.astype(np.float32)
def lihat(D, s, L, lebar=0.):                                    # pandang dari +z: kumpulkan cahaya dari depan ke belakang
    t = np.cumsum(D[:, :, ::-1], 2)[:, :, ::-1] * s; T = np.exp(-(t - D * s)); w = T * (1 - np.exp(-D * s)); a = w.sum(2); return a, [(w * l).sum(2) / np.maximum(a, 1e-4) for l in L]
def awan():
    n = 128; g = (np.arange(n) + .5) / n * 2 - 1; Y, X, Z = np.meshgrid(-g, g, g, indexing='ij'); A = np.zeros((512, 512, 4)); B = np.zeros((512, 512, 4))
    for i in range(4):
        r = np.random.RandomState(40 + i); d = np.full((n, n, n), -1.)
        for k in range(15): c = r.uniform(-.48, .48, 3) * [1, .55, 1]; c[1] -= .06; q = r.uniform(.20, .40) * (1 - .45 * np.hypot(c[0], c[2])); d = np.maximum(d, 1 - np.sqrt((X - c[0]) ** 2 + ((Y - c[1]) * 1.12) ** 2 + (Z - c[2]) ** 2) / q)
        N = np.abs(bising3(n, 50 + i, 9, 90, 1.7)) * .34 + np.abs(bising3(n, 60 + i, 3, 26, 1.5)) * .16; D = np.clip((d + .20 - N) * 3.4, 0, 1) * np.clip((Y + .62) * 5, 0, 1) * np.clip((1 - np.sqrt(X ** 2 + Y ** 2 + Z ** 2)) * 6, 0, 1); D = D.astype(np.float32); s = 11. / n * 2
        L = [];
        for ax, sg in ((1, -1), (0, 1), (2, -1), (1, 1), (0, -1), (2, 1)): T = arah(D, s * .55, ax, sg); L.append(kabur(T, 2.2) * .55 + kabur(T, 7) * .45)
        a, c = lihat(D, s, L); y, x = (i // 2) * 256, (i % 2) * 256; up = lambda q: np.asarray(Image.fromarray(q.astype(np.float32)).resize((256, 256), Image.BICUBIC)); al = up(np.clip(a, 0, 1)); A[y:y + 256, x:x + 256] = np.dstack([up(c[0]), up(c[1]), up(c[2]), al]); B[y:y + 256, x:x + 256] = np.dstack([up(c[3]), up(c[4]), up(c[5]), al])
    for q, nm in ((A, 'awanA'), (B, 'awanB')): Image.fromarray(np.uint8(np.clip(q, 0, 1) * 255), 'RGBA').save(f'{OUT}/{nm}.png')
def ledakan(nm, benih, tanah, F=36, kotak=128, kol=6):           # gumpalan api mekar keluar; sumbu 0 kanan, 1 atas, 2 ke mata
    n = 112; g = ((np.arange(n) + .5) / n * 2 - 1).astype(np.float32); X, Y, Z = np.meshgrid(g, g, g, indexing='ij'); r = np.random.RandomState(benih); C = np.zeros((kotak * (F // kol), kotak * kol, 4))
    N1, N2, N3 = [np.abs(bising3(n, benih + i, a, b, p)) for i, (a, b, p) in enumerate(((13, 70, 1.8), (6, 34, 1.6), (3, 16, 1.3)))]; K = 26; ar = r.randn(K, 3); ar /= np.linalg.norm(ar, axis=1)[:, None]; jr = r.uniform(.12, 1, K) ** .6; bs = r.uniform(.75, 1.25, K); ps = r.uniform(0, .10, K)
    if tanah: ar[:, 1] = np.abs(ar[:, 1]) * 1.25 + .15; ar[:, [0, 2]] *= .62
    dasar = -.62 if tanah else 0.
    for f in range(F):
        t = (f + .7) / F; D = np.full((n, n, n), -1., np.float32); H = np.zeros((n, n, n), np.float32)
        for k in range(K):
            u = max(t - ps[k] * .4, 0) / (1 - ps[k] * .4); m = 1 - math.exp(-5.2 * u); c = ar[k] * jr[k] * m * (.50 if not tanah else .62); rr = (.09 + .23 * (1 - math.exp(-7 * u)) + .10 * u) * bs[k]; up = .20 * u ** 1.3 if not tanah else .16 * u; q = 1 - np.sqrt((X - c[0]) ** 2 + (Y - dasar - c[1] - up) ** 2 + (Z - c[2]) ** 2) / rr; D = np.maximum(D, q)
        sh = int(f * .7); a1, a2, a3 = np.roll(N1, sh, 1), np.roll(N2, sh * 2, 1), np.roll(N3, sh * 3, 1); L = D + .16 - (a1 * .20 + a2 * .12 + a3 * .055) * (.55 + .75 * min(1, t * 3)); rho = np.clip(L * 6.5, 0, 1) * (1 - hls(.48, 1., t) * (.55 + .45 * np.clip(a2, 0, 1)))
        if tanah: rho *= np.clip((Y - dasar + .05) * 14, 0, 1)
        panas = np.clip(1.35 - t * 4.4 + (.42 - a1 * .42 - a2 * .20) * hls(0, .12, t) + np.clip(L, 0, .5) * 1.1, 0, 1.25) * (t < .42); D = rho.astype(np.float32); s = 26. / n * (1 - .62 * t) * 2
        at = kabur(arah(D, s * .5, 1, -1), 1.6); kn = kabur(arah(D, s * .5, 0, -1), 1.6); a, (h, p, q) = lihat(D, s, [np.clip(panas, 0, 1) ** 1.2, at, kn]); o = np.dstack([h, p, q, np.clip(a, 0, 1)]); o = np.transpose(o, (1, 0, 2))[::-1]
        im = np.dstack([np.asarray(Image.fromarray(o[..., i].astype(np.float32)).resize((kotak, kotak), Image.BICUBIC)) for i in range(4)]).copy(); y, x = f // kol * kotak, f % kol * kotak; yy, xx = np.mgrid[0:kotak, 0:kotak] / kotak * 2 - 1; im[..., 3] *= np.clip((1 - np.maximum(np.abs(xx), np.abs(yy))) * 8, 0, 1) * (1 - hls(.80, 1.02, t)); C[y:y + kotak, x:x + kotak] = im
    Image.fromarray(np.uint8(np.clip(C, 0, 1) * 255), 'RGBA').save(f'{OUT}/{nm}.png')
hls = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1., max(0., (x - a) / (b - a))))
if __name__ == '__main__':
    if 'ledak' not in sys.argv: awan()
    ledakan('ledak1', 3, False); ledakan('ledak2', 9, True)
