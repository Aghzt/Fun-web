# numba_ganti.py : dua fungsi berat. Memakai numba kalau ada, kalau tidak numpy biasa (Blender memakai Python yang belum tentu punya numba)
import numpy as np, math
try: from numba import njit
except ImportError:
    def njit(*a, **k): return (lambda f: f) if not a or not callable(a[0]) else a[0]
@njit(cache=True)
def raster(U, P, J, X, id):                                      # isi atlas dengan posisi 3D
    S = id.shape[0]
    for t in range(len(U)):
        x0, y0, x1, y1, x2, y2 = U[t, 0, 0], U[t, 0, 1], U[t, 1, 0], U[t, 1, 1], U[t, 2, 0], U[t, 2, 1]; d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
        if abs(d) < 1e-9: continue
        for y in range(max(0, int(min(y0, y1, y2) - 1)), min(S, int(max(y0, y1, y2) + 2))):
            for x in range(max(0, int(min(x0, x1, x2) - 1)), min(S, int(max(x0, x1, x2) + 2))):
                a = ((y1 - y2) * (x + .5 - x2) + (x2 - x1) * (y + .5 - y2)) / d; b = ((y2 - y0) * (x + .5 - x2) + (x0 - x2) * (y + .5 - y2)) / d; c = 1 - a - b
                if a >= -.02 and b >= -.02 and c >= -.02 and (id[y, x] < 0 or min(a, b, c) >= 0):
                    id[y, x] = J[t]
                    for k in range(3): X[y, x, k] = a * P[t, 0, k] + b * P[t, 1, k] + c * P[t, 2, k]
@njit(cache=True)
def acak3(x, y, z, b): h = (x * 374761393 + y * 668265263 + z * 2147483647 + b * 1274126177) & 0xffffffff; h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; return ((h ^ (h >> 16)) & 0xffffff) / 16777215.
@njit(cache=True)
def garis_noise(X, s, b, okt):                                   # noise nilai 3D, 0..1, tidak putus antar petak
    o = np.zeros(X.shape[:2], np.float32)
    for i in range(X.shape[0]):
        for j in range(X.shape[1]):
            a = 1.; t = 0.; v = 0.; f = 1. / s
            for k in range(okt):
                x, y, z = X[i, j, 0] * f + 91.3, X[i, j, 1] * f + 17.7, X[i, j, 2] * f + 53.1; I, J, K = math.floor(x), math.floor(y), math.floor(z); p, q, r = x - I, y - J, z - K; p = p * p * (3 - 2 * p); q = q * q * (3 - 2 * q); r = r * r * (3 - 2 * r); m = 0.
                for A in range(2):
                    for B in range(2):
                        for C in range(2): m += acak3(int(I) + A, int(J) + B, int(K) + C, b + k) * (p if A else 1 - p) * (q if B else 1 - q) * (r if C else 1 - r)
                v += a * m; t += a; a *= .5; f *= 2.03
            o[i, j] = v / t
    return o
