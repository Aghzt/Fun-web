'use strict';
// Inti: matematika, noise, pembantu WebGL2, dan pembuat jaring (mesh).

// ---------------------------------------------------------------------------
// Vektor & matriks (kolom-mayor, seperti WebGL)
// ---------------------------------------------------------------------------
const tambah = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const kurang = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const kali = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const titik = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const silang = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const panjang = a => Math.hypot(a[0], a[1], a[2]);
const satuan = a => { const l = panjang(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const lerp = (a, b, t) => a + (b - a) * t;
const jepit = (v, a, b) => Math.max(a, Math.min(b, v));
const halus = (a, b, x) => { const t = jepit((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function m4() { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; }
function m4kali(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s;
  }
  return o;
}
function m4perspektif(fovy, asp, n, f) {
  const o = new Float32Array(16), t = 1 / Math.tan(fovy / 2);
  o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o;
}
function m4orto(l, r, b, t, n, f) {
  const o = new Float32Array(16);
  o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n);
  o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); o[15] = 1; return o;
}
function m4lihat(mata, ke, atas = [0, 1, 0]) {
  const z = satuan(kurang(mata, ke)), x = satuan(silang(atas, z)), y = silang(z, x), o = new Float32Array(16);
  o[0] = x[0]; o[4] = x[1]; o[8] = x[2];
  o[1] = y[0]; o[5] = y[1]; o[9] = y[2];
  o[2] = z[0]; o[6] = z[1]; o[10] = z[2];
  o[12] = -titik(x, mata); o[13] = -titik(y, mata); o[14] = -titik(z, mata); o[15] = 1; return o;
}
function m4balik(m) {
  const a = m, o = new Float32Array(16);
  const b00 = a[0] * a[5] - a[1] * a[4], b01 = a[0] * a[6] - a[2] * a[4], b02 = a[0] * a[7] - a[3] * a[4];
  const b03 = a[1] * a[6] - a[2] * a[5], b04 = a[1] * a[7] - a[3] * a[5], b05 = a[2] * a[7] - a[3] * a[6];
  const b06 = a[8] * a[13] - a[9] * a[12], b07 = a[8] * a[14] - a[10] * a[12], b08 = a[8] * a[15] - a[11] * a[12];
  const b09 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14];
  let det = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06; if (!det) return m4(); det = 1 / det;
  o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b09) * det; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b09) * det;
  o[2] = (a[13] * b05 - a[14] * b04 + a[15] * b03) * det; o[3] = (a[10] * b04 - a[9] * b05 - a[11] * b03) * det;
  o[4] = (a[6] * b08 - a[4] * b11 - a[7] * b07) * det; o[5] = (a[0] * b11 - a[2] * b08 + a[3] * b07) * det;
  o[6] = (a[14] * b02 - a[12] * b05 - a[15] * b01) * det; o[7] = (a[8] * b05 - a[10] * b02 + a[11] * b01) * det;
  o[8] = (a[4] * b10 - a[5] * b08 + a[7] * b06) * det; o[9] = (a[1] * b08 - a[0] * b10 - a[3] * b06) * det;
  o[10] = (a[12] * b04 - a[13] * b02 + a[15] * b00) * det; o[11] = (a[9] * b02 - a[8] * b04 - a[11] * b00) * det;
  o[12] = (a[5] * b07 - a[4] * b09 - a[6] * b06) * det; o[13] = (a[0] * b09 - a[1] * b07 + a[2] * b06) * det;
  o[14] = (a[13] * b01 - a[12] * b03 - a[14] * b00) * det; o[15] = (a[8] * b03 - a[9] * b01 + a[10] * b00) * det;
  return o;
}
// model: geser ke pos, putar haluan (yaw, sumbu Y), angguk (pitch, haluan naik = positif), oleng (roll)
function m4model(pos, yaw = 0, pitch = 0, roll = 0, s = 1) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(-pitch), sp = Math.sin(-pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  const Ry = new Float32Array([cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, 0, 0, 0, 1]);
  const Rx = new Float32Array([1, 0, 0, 0, 0, cp, sp, 0, 0, -sp, cp, 0, 0, 0, 0, 1]);
  const Rz = new Float32Array([cr, sr, 0, 0, -sr, cr, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const m = m4kali(m4kali(Ry, Rx), Rz);
  for (let i = 0; i < 12; i++) m[i] *= s;
  m[12] = pos[0]; m[13] = pos[1]; m[14] = pos[2]; return m;
}
const m4titik = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
const m4arah = (m, p) => satuan([m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]]);

// ---------------------------------------------------------------------------
// Noise & acak
// ---------------------------------------------------------------------------
function hash2(x, y) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, o = 4) { let s = 0, a = 0.5, n = 0; for (let i = 0; i < o; i++) { s += a * vnoise(x, y); n += a; a *= 0.5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; } return s / n; }
function acak(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const warna = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const campur = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

// ---------------------------------------------------------------------------
// WebGL2
// ---------------------------------------------------------------------------
function buatProgram(gl, vs, fs) {
  const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + '\n' + src.split('\n').map((l, i) => (i + 1) + ': ' + l).join('\n')); return s; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const info = gl.getActiveUniform(p, i), nm = info.name.replace(/\[0\]$/, ''); u[nm] = gl.getUniformLocation(p, info.name); }
  return { p, u };
}
// Tata letak titik: pos(3) normal(3) warna(3) uv(2) bahan(1) = 12 float
const LANGKAH = 12;
function buatVAO(gl, data, indeks) {
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const B = LANGKAH * 4;
  [[0, 3, 0], [1, 3, 3], [2, 3, 6], [3, 2, 9], [4, 1, 11]].forEach(([loc, n, off]) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, B, off * 4); });
  let count = data.length / LANGKAH, tipe = 0;
  if (indeks) { const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indeks, gl.STATIC_DRAW); count = indeks.length; tipe = gl.UNSIGNED_INT; }
  gl.bindVertexArray(null);
  return { vao, count, tipe };
}
function gambarVAO(gl, m) { gl.bindVertexArray(m.vao); if (m.tipe) gl.drawElements(gl.TRIANGLES, m.count, m.tipe, 0); else gl.drawArrays(gl.TRIANGLES, 0, m.count); }

// ---------------------------------------------------------------------------
// Pembuat jaring: kumpulan segitiga dengan normal & warna per titik
// bahan: lihat daftar di shader.js (0 biasa, 1 bercahaya, 3 daun, 4 bendera, 6 tali, 7 energi, 8 jendela malam,
// 9 kaki melangkah, 10 kaca/logam, 11 api, 12 sayap, 13 jubah, 14 api hitam)
// ---------------------------------------------------------------------------
class Jaring {
  constructor() { this.d = []; }
  titik(p, n, c, uv = [0, 0], b = 0) { this.d.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], uv[0], uv[1], b); }
  segitiga(a, b, c, col, bahan = 0, uv = null) {
    const n = satuan(silang(kurang(b, a), kurang(c, a)));
    this.titik(a, n, col, uv ? uv[0] : [0, 0], bahan); this.titik(b, n, col, uv ? uv[1] : [0, 0], bahan); this.titik(c, n, col, uv ? uv[2] : [0, 0], bahan);
  }
  segiempat(a, b, c, d, col, bahan = 0, uv = null) { this.segitiga(a, b, c, col, bahan, uv && [uv[0], uv[1], uv[2]]); this.segitiga(a, c, d, col, bahan, uv && [uv[0], uv[2], uv[3]]); }
  // tabung dari p0 ke p1 (jari-jari r0 -> r1), normal halus
  tabung(p0, p1, r0, r1, sisi, col, opt = {}) {
    const ax = satuan(kurang(p1, p0)), ref = Math.abs(ax[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0];
    const u = satuan(silang(ax, ref)), v = silang(ax, u), b = opt.bahan || 0, col1 = opt.col1 || col;
    const P = (r, a, p) => tambah(p, tambah(kali(u, Math.cos(a) * r), kali(v, Math.sin(a) * r)));
    const N = a => satuan(tambah(kali(u, Math.cos(a)), tambah(kali(v, Math.sin(a)), kali(ax, (r0 - r1) / Math.max(0.01, panjang(kurang(p1, p0)))))));
    for (let i = 0; i < sisi; i++) {
      const a0 = i / sisi * Math.PI * 2, a1 = (i + 1) / sisi * Math.PI * 2;
      const A = P(r0, a0, p0), B = P(r0, a1, p0), C = P(r1, a1, p1), D = P(r1, a0, p1), uvA = opt.uv || [0, 0], uvB = opt.uv1 || uvA;
      this.titik(A, N(a0), col, uvA, b); this.titik(B, N(a1), col, uvA, b); this.titik(C, N(a1), col1, uvB, b);
      this.titik(A, N(a0), col, uvA, b); this.titik(C, N(a1), col1, uvB, b); this.titik(D, N(a0), col1, uvB, b);
      if (opt.tutup && r1 > 0) this.segitiga(D, C, p1, col1, b);
    }
  }
  // bola (bisa dibuat bergelombang untuk daun/batu)
  bola(c, r, col, opt = {}) {
    const seg = opt.seg || 8, cin = opt.cincin || 6, kasar = opt.kasar || 0, sy = opt.sy || 1, sz = opt.sz || 1, b = opt.bahan || 0, seed = opt.seed || 0;
    const batas = Math.ceil(cin * (opt.potong || 1));
    const titikBola = (i, j) => {
      const th = j / cin * Math.PI, ph = i / seg * Math.PI * 2;
      const n = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
      const k = 1 + (kasar ? (hash2(i % seg + seed * 31, j + seed * 7) - 0.5) * kasar : 0);
      return { p: [c[0] + n[0] * r * k, c[1] + n[1] * r * k * sy, c[2] + n[2] * r * k * sz], n: satuan([n[0] / 1, n[1] / sy, n[2] / sz]) };
    };
    for (let j = 0; j < batas; j++) for (let i = 0; i < seg; i++) {
      const A = titikBola(i, j), B = titikBola(i + 1, j), C = titikBola(i + 1, j + 1), D = titikBola(i, j + 1);
      const ca = opt.warnaBawah ? campur(col, opt.warnaBawah, j / cin) : col, cb = opt.warnaBawah ? campur(col, opt.warnaBawah, (j + 1) / cin) : col;
      const uv = opt.uv || [0, 0];
      if (j > 0) { this.titik(A.p, A.n, ca, uv, b); this.titik(B.p, B.n, ca, uv, b); this.titik(C.p, C.n, cb, uv, b); }
      if (j < cin - 1) { this.titik(A.p, A.n, ca, uv, b); this.titik(C.p, C.n, cb, uv, b); this.titik(D.p, D.n, cb, uv, b); }
    }
  }
  // kotak dengan transformasi matriks m (ukuran sx, sy, sz, alas di y=0)
  kotak(m, sx, sy, sz, col, bahan = 0) {
    const v = (x, y, z) => m4titik(m, [x * sx / 2, y * sy, z * sz / 2]);
    const f = [[[-1, 0, -1], [1, 0, -1], [1, 1, -1], [-1, 1, -1]], [[-1, 0, 1], [-1, 1, 1], [1, 1, 1], [1, 0, 1]], [[-1, 0, -1], [-1, 1, -1], [-1, 1, 1], [-1, 0, 1]],
      [[1, 0, -1], [1, 0, 1], [1, 1, 1], [1, 1, -1]], [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]], [[-1, 0, -1], [-1, 0, 1], [1, 0, 1], [1, 0, -1]]];
    for (const q of f) this.segiempat(v(...q[0]), v(...q[1]), v(...q[2]), v(...q[3]), col, bahan);
  }
  // atap pelana di atas kotak
  atap(m, sx, sz, h, col) {
    const v = (x, y, z) => m4titik(m, [x * sx / 2, y, z * sz / 2]);
    this.segiempat(v(-1, 0, -1), v(1, 0, -1), v(1, h, 0), v(-1, h, 0), col); this.segiempat(v(-1, 0, 1), v(-1, h, 0), v(1, h, 0), v(1, 0, 1), col);
    this.segitiga(v(-1, 0, -1), v(-1, h, 0), v(-1, 0, 1), col); this.segitiga(v(1, 0, -1), v(1, 0, 1), v(1, h, 0), col);
  }
  // salin jaring lain dengan transformasi m (skala seragam)
  gabung(J, m) {
    const d = J.d;
    for (let i = 0; i < d.length; i += LANGKAH) {
      const p = m4titik(m, [d[i], d[i + 1], d[i + 2]]), n = m4arah(m, [d[i + 3], d[i + 4], d[i + 5]]);
      this.d.push(p[0], p[1], p[2], n[0], n[1], n[2], d[i + 6], d[i + 7], d[i + 8], d[i + 9], d[i + 10], d[i + 11]);
    }
  }
  // ubah titik sejak indeks float 'dari' (mis. untuk menandai kaki yang melangkah)
  setel(dari, f) { for (let i = dari; i < this.d.length; i += LANGKAH) f(this.d, i); }
  get n() { return this.d.length; }
  data() { return new Float32Array(this.d); }
}
