'use strict';
// Simulasi jaringan tanpa DOM: dinding berlapis yang bisa disayat, ditarik, berdarah, dan dijahit, serta benda lunak.
// Satuan sentimeter. u = x (kiri pasien), v = z (arah kaki), y = atas.
const TAU = Math.PI * 2, jpt = (v, a, b) => v < a ? a : v > b ? b : v, lrp = (a, b, t) => a + (b - a) * t, hls = (a, b, v) => { v = jpt((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const acakB = n => { let s = n >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

class Jalur { // garis sayatan yang boleh sedikit melengkung
  constructor(q) { this.set(q); }
  set(q) {
    let p = q.map(a => a.slice()); for (let k = 0; k < 2 && p.length > 2; k++) { const r = [p[0]]; for (let i = 1; i < p.length - 1; i++) r.push([(p[i - 1][0] + p[i][0] * 2 + p[i + 1][0]) / 4, (p[i - 1][1] + p[i][1] * 2 + p[i + 1][1]) / 4]); r.push(p[p.length - 1]); p = r; }
    let L = 0; const a = [0]; for (let i = 1; i < p.length; i++) { L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); a.push(L); }
    this.L = Math.max(L, .02); this.c = this.L / 2; const N = this.N = 24; this.p = []; let j = 0; for (let i = 0; i <= N; i++) { const t = L * i / N; while (j < p.length - 2 && a[j + 1] < t) j++; const f = p.length < 2 ? 0 : jpt((t - a[j]) / Math.max(1e-6, a[j + 1] - a[j]), 0, 1), b = p[Math.min(j + 1, p.length - 1)]; this.p.push([lrp(p[j][0], b[0], f), lrp(p[j][1], b[1], f)]); }
    this.t = this.p.map((_, i) => { const A = this.p[Math.max(0, i - 2)], B = this.p[Math.min(N, i + 2)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; return L < .05 ? [1, 0] : [(B[0] - A[0]) / l, (B[1] - A[1]) / l]; });
  }
  di(X) { const N = this.N, f = (X + this.c) / this.L * N, i = jpt(Math.floor(f), 0, N - 1), g = jpt(f - i, 0, 1), a = this.p[i], b = this.p[i + 1], s = this.t[i], t = this.t[i + 1]; let tx = lrp(s[0], t[0], g), ty = lrp(s[1], t[1], g); const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l; const lb = X < -this.c ? X + this.c : X > this.c ? X - this.c : 0; return [lrp(a[0], b[0], g) + tx * lb, lrp(a[1], b[1], g) + ty * lb, tx, ty]; }
  peta(X, Y) { const a = this.di(X); return [a[0] - a[3] * Y, a[1] + a[2] * Y]; }
  balik(u, v) { // titik medan ke koordinat (X sepanjang, Y melintang)
    let bd = 1e9, bi = 0, bf = 0; const N = this.N; for (let i = 0; i < N; i++) { const a = this.p[i], b = this.p[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1e-9; let f = ((u - a[0]) * dx + (v - a[1]) * dy) / l2; const lo = i === 0 ? -1e9 : 0, hi = i === N - 1 ? 1e9 : 1; f = jpt(f, lo, hi); const d = Math.hypot(a[0] + dx * f - u, a[1] + dy * f - v); if (d < bd) { bd = d; bi = i; bf = f; } }
    const X = -this.c + (bi + bf) / N * this.L, a = this.di(X); return [X, -(u - a[0]) * a[3] + (v - a[1]) * a[2]];
  }
}

const NL = 49; // titik contoh sepanjang sayatan
class Lapis {
  constructor(o) { Object.assign(this, { serat: 0, renggang: .1, lentur: 1, uv: 5, dasar: .9 }, o); this.jalur = null; this.dalam = new Float32Array(NL); this.lebar = [new Float32Array(NL), new Float32Array(NL)]; this.angkat = [new Float32Array(NL), new Float32Array(NL)]; this.angkatT = [new Float32Array(NL), new Float32Array(NL)]; this.jahit = []; this.hangus = new Float32Array(NL); this.v = 0; this.ubah = 1; }
  ambil(a, X) { const f = (X + this.jalur.c) / this.jalur.L * (NL - 1); if (f <= 0) return f < -.5 ? 0 : a[0]; if (f >= NL - 1) return f > NL - .5 ? 0 : a[NL - 1]; const i = Math.floor(f); return lrp(a[i], a[i + 1], f - i); }
  terbuka(X) { return this.jalur ? this.ambil(this.dalam, X) >= .995 : false; }
  get panjangBuka() { if (!this.jalur) return 0; let n = 0; for (const d of this.dalam) if (d >= .995) n++; return n / NL * this.jalur.L; }
  get lebarBuka() { if (!this.jalur) return 0; let m = 0; for (let i = 0; i < NL; i++) m = Math.max(m, this.lebar[0][i] + this.lebar[1][i]); return m; }
  W(s, X) { return this.jalur ? this.ambil(this.lebar[s], X) : 0; }
  redam(W) { return Math.max(2.6, W * 1.45); }
  geser(X, Y) { const s = Y >= 0 ? 0 : 1, W = this.W(s, X); return Y + (s ? -1 : 1) * W * Math.exp(-Math.abs(Y) / this.redam(W)); } // bahan ke medan
  asal(X, Y) { const s = Y >= 0 ? 0 : 1, W = this.W(s, X), l = this.redam(W), y = Math.abs(Y); if (y <= W) return 0; let a = y - W; for (let k = 0; k < 6; k++) { const e = W * Math.exp(-a / l); a -= (a + e - y) / Math.max(.15, 1 - e / l); a = Math.max(0, a); } return s ? -a : a; }
  jalurBaru(q) { // panjangkan jalur sambil membawa kedalaman lama
    const lama = this.jalur, j = new Jalur(q); if (lama) { const pd = (a, isi = 0) => { const b = new Float32Array(NL); for (let i = 0; i < NL; i++) { const X = -j.c + j.L * i / (NL - 1), p = j.di(X), k = lama.balik(p[0], p[1]); b[i] = Math.abs(k[0]) <= lama.c + .02 && Math.abs(k[1]) < .6 ? this.ambil(a, jpt(k[0], -lama.c, lama.c)) : isi; } return b; }; const d = pd(this.dalam), w0 = pd(this.lebar[0]), w1 = pd(this.lebar[1]), h = pd(this.hangus); this.dalam = d; this.lebar = [w0, w1]; this.hangus = h; } this.jalur = j; this.ubah = 1;
  }
}

class Dinding {
  constructor(o) { this.lapis = o.lapis.map(l => new Lapis(l)); this.muka = o.muka || (() => 0); this.tebal = o.tebal || ((i, u, v) => this.lapis[i].t); this.kait = []; this.cubit = []; this.genang = 0; this.genangT = 0; this.sumber = []; this.pembuluh = (o.pembuluh || []).map(p => ({ ...p, putus: false })); this.hilang = 0; this.acak = acakB(o.benih || 7); this.dasarRongga = o.dasarRongga || 6; this.kejadian = []; }
  dalamAtas(i, u, v) { let d = 0; for (let k = 0; k < i; k++) d += this.tebal(k, u, v); return d; }
  // titik bahan lapis i (X, Y sepanjang jalurnya, f = 0 atas .. 1 bawah) ke dunia
  dunia(i, X, Y, f = 0) { const l = this.lapis[i]; let u, v; if (l.jalur) { [u, v] = l.jalur.peta(X, l.geser(X, Y)); } else { u = X; v = Y; } return [u, this.muka(u, v) - this.dalamAtas(i, u, v) - f * this.tebal(i, u, v), v]; }
  lubang(i, u, v, f = 0) { // apakah titik (u,v) berada di celah lapis i pada kedalaman f
    const l = this.lapis[i]; if (!l.jalur) return false; const [X, Y] = l.jalur.balik(u, v); if (Math.abs(X) > l.jalur.c) return false; const d = l.ambil(l.dalam, X); if (d <= 0) return false; const W = l.W(Y >= 0 ? 0 : 1, X); if (d >= .995) return Math.abs(Y) < W * lrp(1, l.dasar, f); return f < d && Math.abs(Y) < W * (1 - f / d);
  }
  tembak(o, d, jauh = 90) { // sinar ke dinding: lapisan mana yang kena, di mana
    let t = 0; const lk = .06; { const y0 = 6; if (o[1] > y0 && d[1] < 0) t = (o[1] - y0) / -d[1]; } let lalu = null; for (; t < jauh; t += lk) { const x = o[0] + d[0] * t, y = o[1] + d[1] * t, z = o[2] + d[2] * t, h = this.muka(x, z) - y; if (h < 0) continue; let a = 0, k = -1; for (let i = 0; i < this.lapis.length; i++) { const tb = this.tebal(i, x, z); if (h < a + tb) { k = i; break; } a += tb; } if (k < 0) { if (h > a + this.dasarRongga) return null; lalu = 'rongga'; if (!this.rongga) return { jenis: 'rongga', p: [x, y, z], t }; return { jenis: 'rongga', p: [x, y, z], t }; } const f = (h - a) / this.tebal(k, x, z); if (this.lubang(k, x, z, f)) { lalu = k; continue; } const l = this.lapis[k], kk = l.jalur ? l.jalur.balik(x, z) : [x, z]; return { jenis: 'lapis', i: k, f, p: [x, y, z], t, X: kk[0], Y: kk[1], sisi: kk[1] >= 0 ? 0 : 1, dinding: f > .12 && lalu !== null }; } return null;
  }
  // lapisan paling dangkal yang belum terbuka di titik ini
  dasarDi(u, v) { for (let i = 0; i < this.lapis.length; i++) { const l = this.lapis[i]; if (!l.jalur) return [i, 0]; const [X, Y] = l.jalur.balik(u, v); if (Math.abs(X) > l.jalur.c + .05) return [i, 0]; const d = l.ambil(l.dalam, jpt(X, -l.jalur.c, l.jalur.c)); if (d < .995) return [i, d]; void Y; } return [this.lapis.length, 0]; }
  sayat(i, u, v, dalam, r = .28, hangus = 0) { // perdalam lapis i di sekitar titik
    const l = this.lapis[i]; if (!l.jalur) return 0; const [X] = l.jalur.balik(u, v); let n = 0; for (let k = 0; k < NL; k++) { const x = -l.jalur.c + l.jalur.L * k / (NL - 1), q = Math.exp(-(((x - X) / r) ** 2)); if (q < .05) continue; const a = l.dalam[k]; l.dalam[k] = Math.min(1, a + dalam * q); if (l.dalam[k] > .93) l.dalam[k] = 1; if (hangus) l.hangus[k] = Math.max(l.hangus[k], q * hangus); if (l.dalam[k] > a) n = 1; } l.ubah = 1; this.cekPembuluh(i, hangus); return n;
  }
  cekPembuluh(i, hangus) { const l = this.lapis[i]; for (const p of this.pembuluh) { if (p.putus || p.ikat || p.lapis !== i) continue; const [X, Y] = l.jalur.balik(p.u, p.v); if (Math.abs(X) > l.jalur.c || Math.abs(Y) > .8) continue; if (l.ambil(l.dalam, X) > p.dalam) { p.putus = true; if (hangus && p.r < .1) { this.kejadian.push({ j: 'koagulasi', p }); continue; } for (const s of [0, 1]) this.sumber.push({ lapis: i, X, sisi: s, f: p.dalam, laju: p.laju * (s ? .7 : 1), nama: p.nama, pembuluh: p, arteri: !!p.arteri, ada: 1 }); this.kejadian.push({ j: 'berdarah', p }); } } }
  target(l, i, s, X) { // setengah lebar yang dituju
    const c = l.jalur.c, e = 1 - (X / c) ** 2; if (e <= 0) return 0; const d = l.ambil(l.dalam, X); if (d <= .02) return 0; let w = l.renggang * Math.pow(e, .6) * (d < .995 ? .35 + .65 * d : 1); if (d < .995 && l.t > .4) w = Math.max(w, .10 * Math.pow(e, .5)); const p = l.jalur.di(X); let k = 0; for (const h of this.kait) { if (h.maks < i) continue; const [hx] = l.jalur.balik(h.p[0], h.p[1]), a = l.jalur.di(jpt(hx, -c, c)), pr = -h.q[0] * a[3] + h.q[1] * a[2]; if ((pr >= 0 ? 0 : 1) !== s) continue; const g = Math.exp(-(((X - jpt(hx, -c * .8, c * .8)) / (h.lebar || 1.9)) ** 2)); k = Math.max(k, h.m * Math.abs(pr) * g); } void p; k *= Math.pow(e, .42) * (d < .995 ? .45 : 1) * l.lentur; w = Math.min(Math.max(w, k), Math.max(.05, c * .72)); let t = 0; for (const j of l.jahit) t = Math.max(t, j.kuat * Math.exp(-(((X - j.X) / (j.r || .52)) ** 2))); return w * (1 - Math.min(1, t * 1.12));
  }
  maju(dt) {
    const lj = 1 - Math.exp(-dt * 9); for (let i = 0; i < this.lapis.length; i++) { const l = this.lapis[i]; if (!l.jalur) continue; let g = 0; for (let s = 0; s < 2; s++) for (let k = 0; k < NL; k++) { const X = -l.jalur.c + l.jalur.L * k / (NL - 1), t = this.target(l, i, s, X), a = l.lebar[s]; const b = a[k] + (t - a[k]) * lj; if (Math.abs(b - a[k]) > .0008) g = 1; a[k] = b; const h = l.angkat[s], c = h[k] + (l.angkatT[s][k] - h[k]) * lj; if (Math.abs(c - h[k]) > .0008) g = 1; h[k] = c; } if (g) l.ubah = 1; }
    // darah
    let laju = 0; for (const s of this.sumber) { if (!s.ada) continue; const l = this.lapis[s.lapis]; let t = 0; for (const j of l.jahit) t = Math.max(t, j.kuat * Math.exp(-(((s.X - j.X) / .6) ** 2))); const q = s.laju * (1 - t * .9) * (s.tekan > 0 ? .1 : 1); if (s.tekan > 0) s.tekan -= dt; laju += q; if (!s.arteri && !s.tekan) s.laju *= Math.exp(-dt / 240); } this.laju = laju; this.genang += laju * dt; this.hilang += laju * dt; for (const c of this.cubit) { c.k = (c.k || 0) + ((c.lepas ? 0 : 1) - (c.k || 0)) * lj; } this.cubit = this.cubit.filter(c => !c.lepas || c.k > .02);
  }
}

// ---------------------------------------------- benda lunak (titik dan jarak)
class Lunak {
  constructor() { this.p = []; this.q = []; this.w = []; this.r = []; this.j = []; this.beku = 0; this.g = [0, -1, 0]; this.rem = .86; this.tabrak = null; }
  titik(x, y, z, w = 1, r = .3) { this.p.push([x, y, z]); this.q.push([x, y, z]); this.w.push(w); this.r.push(r); return this.p.length - 1; }
  sambung(a, b, k = 1, L = null) { const d = L === null ? Math.hypot(...[0, 1, 2].map(i => this.p[a][i] - this.p[b][i])) : L; this.j.push([a, b, d, k]); return this.j.length - 1; }
  maju(dt, it = 8) {
    const { p, q, w } = this, n = p.length, g = this.grav || 26; for (let i = 0; i < n; i++) { if (!w[i]) continue; for (let c = 0; c < 3; c++) { const v = (p[i][c] - q[i][c]) * this.rem; q[i][c] = p[i][c]; p[i][c] += jpt(v, -.4, .4) + this.g[c] * g * dt * dt; } }
    for (let k = 0; k < it; k++) { for (const s of this.j) { if (!s[3]) continue; const a = p[s[0]], b = p[s[1]], wa = w[s[0]], wb = w[s[1]], ws = wa + wb; if (!ws) continue; const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], d = Math.hypot(dx, dy, dz) || 1e-6; if (s[4] === 1 && d < s[2]) continue; const f = (d - s[2]) / d * s[3] / ws; a[0] += dx * f * wa; a[1] += dy * f * wa; a[2] += dz * f * wa; b[0] -= dx * f * wb; b[1] -= dy * f * wb; b[2] -= dz * f * wb; } if (this.tabrak) for (let i = 0; i < n; i++) if (w[i]) this.tabrak(p[i], this.r[i], i); if (this.ikat) this.ikat(p, w); }
  }
  tarik(i, t, k = 1) { const p = this.p[i]; for (let c = 0; c < 3; c++) { p[c] += (t[c] - p[c]) * k; this.q[i][c] = p[c]; } }
}
if (typeof module !== 'undefined') module.exports = { Jalur, Lapis, Dinding, Lunak, jpt, lrp, hls, acakB, NL };
