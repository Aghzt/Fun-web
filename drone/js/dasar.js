'use strict';
// Matematika kecil dan pembaca medan. Jalan di browser dan Node.
// Sumbu: x kiri (kalau menghadap +z), y atas, z depan. Arah h: depan = (sin h, 0, cos h).
const jep = (x, a, b) => (x < a ? a : x > b ? b : x), lrp = (a, b, t) => a + (b - a) * t, hls = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), PI = Math.PI, TAU = PI * 2;
const V = {
  t: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], k: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], s: (a, s) => [a[0] * s, a[1] * s, a[2] * s], ts: (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s],
  d: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], x: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], p: a => Math.hypot(a[0], a[1], a[2]), n: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, l: (a, b, t) => [lrp(a[0], b[0], t), lrp(a[1], b[1], t), lrp(a[2], b[2], t)], j: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), jd: (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]),
};
const Q = { // kuaternion [x,y,z,w], badan ke dunia
  k: (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]],
  s: (x, a) => { const s = Math.sin(a / 2); return [x[0] * s, x[1] * s, x[2] * s, Math.cos(a / 2)]; }, n: q => { const l = Math.hypot(...q) || 1; return q.map(v => v / l); }, b: q => [-q[0], -q[1], -q[2], q[3]],
  p: (q, v) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; }, i: (q, v) => Q.p([-q[0], -q[1], -q[2], q[3]], v),
  putar: (q, w, dt) => { const l = Math.hypot(w[0], w[1], w[2]); return l < 1e-6 ? q : Q.n(Q.k(q, Q.s([w[0] / l, w[1] / l, w[2] / l], l * dt))); }, // w di sumbu badan
  sl: (a, b, t) => { let c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (c < 0) { c = -c; s = -1; } const u = 1 - t, v = t * s; return Q.n([a[0] * u + b[0] * v, a[1] * u + b[1] * v, a[2] * u + b[2] * v, a[3] * u + b[3] * v]); },
  dari: (h, nunduk = 0, guling = 0) => Q.k(Q.k(Q.s([0, 1, 0], h), Q.s([1, 0, 0], nunduk)), Q.s([0, 0, 1], guling)),
  arah: (f, u = [0, 1, 0]) => { const z = V.n(f); let x = V.x(u, z); if (V.p(x) < 1e-4) x = [1, 0, 0]; x = V.n(x); const y = V.x(z, x); const m = [x, y, z], t = m[0][0] + m[1][1] + m[2][2]; let q; if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(m[1][2] - m[2][1]) / s, (m[2][0] - m[0][2]) / s, (m[0][1] - m[1][0]) / s, s / 4]; } else if (m[0][0] > m[1][1] && m[0][0] > m[2][2]) { const s = Math.sqrt(1 + m[0][0] - m[1][1] - m[2][2]) * 2; q = [s / 4, (m[1][0] + m[0][1]) / s, (m[2][0] + m[0][2]) / s, (m[1][2] - m[2][1]) / s]; } else if (m[1][1] > m[2][2]) { const s = Math.sqrt(1 + m[1][1] - m[0][0] - m[2][2]) * 2; q = [(m[1][0] + m[0][1]) / s, s / 4, (m[2][1] + m[1][2]) / s, (m[2][0] - m[0][2]) / s]; } else { const s = Math.sqrt(1 + m[2][2] - m[0][0] - m[1][1]) * 2; q = [(m[2][0] + m[0][2]) / s, (m[2][1] + m[1][2]) / s, s / 4, (m[0][1] - m[1][0]) / s]; } return Q.n(q); },
};
const bedaSudut = (a, b) => { let d = (a - b) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
function acakBenih(b) { let s = b >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const goy = (t, s) => Math.sin(t * 1.0 + s) * 0.5 + Math.sin(t * 2.31 + s * 1.7) * 0.3 + Math.sin(t * 5.13 + s * 3.1) * 0.2; // hembusan halus

const LUAS = 3072, SISI = 768, SEL = LUAS / SISI, AIR = 0;
class Medan {
  constructor(J, bin) { // bin: byte tinggi, byte rendah, pohon
    const n = SISI, m = n * n; this.J = J; this.nama = J.nama; const H = this.H = new Float32Array(m), d = new Int32Array(n); for (let r = 0; r < n; r++) { let q = 0; for (let c = 0; c < n; c++) { const i = r * n + c, z = bin[i] * 256 + bin[m + i]; d[c] += (z >>> 1) ^ -(z & 1); q += d[c]; H[i] = q / 50 - 40; } }
    const np = J.npohon, dv = new DataView(bin.buffer, bin.byteOffset + 2 * m, np * 6); this.pohon = { n: np, x: new Float32Array(np), z: new Float32Array(np), y: new Float32Array(np), s: new Float32Array(np), t: new Uint8Array(np) }; const P = this.pohon; for (let i = 0; i < np; i++) { P.x[i] = dv.getUint16(i * 6, true) / 65535 * LUAS - LUAS / 2; P.z[i] = dv.getUint16(i * 6 + 2, true) / 65535 * LUAS - LUAS / 2; P.s[i] = dv.getUint8(i * 6 + 4) / 80; P.t[i] = dv.getUint8(i * 6 + 5); P.y[i] = this.tinggi(P.x[i], P.z[i]); }
    this.kisi = new Map(); for (let i = 0; i < np; i++) if (P.t[i] < 5 || P.t[i] > 6) { const k = this.kunci(P.x[i], P.z[i]); (this.kisi.get(k) || this.kisi.set(k, []).get(k)).push(i); }
    this.jalan = {}; for (const k in J.jalan) { const L = J.jalan[k], s = [0]; for (let i = 1; i < L.length; i++) s.push(s[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); this.jalan[k] = { L, s, pj: s[s.length - 1], w: J.lebar[k] }; }
  }
  kunci(x, z) { return Math.floor((x + 2000) / 16) * 4096 + Math.floor((z + 2000) / 16); }
  tinggi(x, z) { const n = SISI, u = jep((x + LUAS / 2) / SEL - 0.5, 0, n - 1.001), v = jep((z + LUAS / 2) / SEL - 0.5, 0, n - 1.001), i = u | 0, j = v | 0, f = u - i, g = v - j, H = this.H, a = j * n + i; return (H[a] * (1 - f) + H[a + 1] * f) * (1 - g) + (H[a + n] * (1 - f) + H[a + n + 1] * f) * g; }
  lantai(x, z) { return Math.max(AIR, this.tinggi(x, z)); }
  normal(x, z, e = 3) { return V.n([this.tinggi(x - e, z) - this.tinggi(x + e, z), 2 * e, this.tinggi(x, z - e) - this.tinggi(x, z + e)]); }
  dekat(x, z, f) { const a = Math.floor((x + 2000) / 16), b = Math.floor((z + 2000) / 16); for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) { const L = this.kisi.get(i * 4096 + j); if (L) for (const k of L) if (f(k)) return true; } return false; }
  diJalan(nm, s) { const j = this.jalan[nm], L = j.L; s = jep(s, 0, j.pj - 0.01); let a = 0, b = L.length - 1; while (b - a > 1) { const c = (a + b) >> 1; if (j.s[c] <= s) a = c; else b = c; } const t = (s - j.s[a]) / (j.s[b] - j.s[a] || 1), x = lrp(L[a][0], L[b][0], t), z = lrp(L[a][1], L[b][1], t); return { x, z, h: Math.atan2(L[b][0] - L[a][0], L[b][1] - L[a][1]) }; }
  sDekat(nm, x, z) { const j = this.jalan[nm]; let b = 0, d = 1e9; j.L.forEach((p, i) => { const q = Math.hypot(p[0] - x, p[1] - z); if (q < d) { d = q; b = i; } }); return j.s[b]; }
  terhalang(a, b, langkah = 14) { // seberapa dalam garis lurus terpotong tanah (meter), 0 = bebas
    const L = V.jd(a, b), n = Math.max(2, Math.ceil(L / langkah)); let m = -99; for (let i = 1; i < n; i++) { const t = i / n, h = this.tinggi(lrp(a[0], b[0], t), lrp(a[2], b[2], t)) - lrp(a[1], b[1], t); if (h > m) m = h; } return Math.max(0, m); }
}
if (typeof module !== 'undefined') Object.assign(globalThis, { jep, lrp, hls, PI, TAU, V, Q, bedaSudut, acakBenih, goy, LUAS, SISI, SEL, AIR, Medan });
