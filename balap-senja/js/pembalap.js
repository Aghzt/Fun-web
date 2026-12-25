'use strict';
// Enam belas pembalap: kendaraan, sifat mesin, dan cara duduknya. laju m/s, belok rad/s.
const sf = (laju, gas, belok, berat) => ({ laju, gas, belok, berat });
const PEMBALAP = {
  biru: { nama: 'Dokter Biru', kart: 'brankar', ket: 'Brankar bermesin', w: '#2f62e8', r: '#fffaf0', f: sf(25.7, 12.8, 2.05, 1) },
  sekar: { nama: 'Sekar', kart: 'gerobak', ket: 'Gerobak es', w: '#e8452f', r: '#ffd24a', f: sf(25.4, 13.4, 2.08, 1.02) },
  dimas: { nama: 'Dimas', kart: 'klasik', ket: 'Kart balap', w: '#2f7fe8', r: '#ffd24a', f: sf(25.8, 12.6, 2.04, 1) },
  laras: { nama: 'Laras', kart: 'dokar', ket: 'Dokar batik', w: '#d92f6a', r: '#f2bd4a', f: sf(25.5, 13.2, 2.06, .98) },
  nala: { nama: 'Nala', kart: 'kurir', ket: 'Motor kurir', w: '#ffc42e', r: '#ff7a2f', f: sf(25.1, 14.8, 2.16, .86) },
  bima: { nama: 'Bima', kart: 'wajan', ket: 'Wajan turbo', w: '#ffb52e', r: '#e8452f', f: sf(26.0, 11.8, 1.99, 1.16) },
  rani: { nama: 'Dokter Rani', kart: 'ambulans', ket: 'Ambulans mini', w: '#2fb8a0', r: '#ff5a4a', f: sf(25.4, 13.3, 2.08, 1.02) },
  bulan: { nama: 'Dokter Bulan', kart: 'ambulans', ket: 'Ambulans malam', w: '#8a6cf0', r: '#c8b8ff', f: sf(25.6, 12.9, 2.06, 1) },
  doksen: { nama: 'Dok Senja', kart: 'mejatulis', ket: 'Meja kerja', w: '#2f7f6d', r: '#ff8a3c', f: sf(25.9, 12.2, 2.00, 1.12) },
  bram: { nama: 'Om Bram', kart: 'perahu', ket: 'Kapal kecil', w: '#1f6f8f', r: '#fffaf0', f: sf(26.3, 11.0, 1.93, 1.32) },
  jo: { nama: 'Bang Jo', kart: 'perahu', ket: 'Perahu nelayan', w: '#2fa8c8', r: '#ff7a3a', f: sf(26.1, 11.5, 1.96, 1.22) },
  caca: { nama: 'Caca', kart: 'pensil', ket: 'Pensil roket', w: '#ffc22e', r: '#3f7fe8', f: sf(24.9, 15.4, 2.20, .78) },
  boni: { nama: 'Boni', kart: 'kapsul', ket: 'Kapsul obat', w: '#3fc88a', r: '#fffaf0', f: sf(24.9, 15.2, 2.20, .76) },
  asmara: { nama: 'Asmara', kart: 'awan', ket: 'Awan jinak', w: '#ff9fc0', r: '#fffaf0', f: sf(25.0, 14.6, 2.18, .82) },
  silang: { nama: 'Silang', kart: 'hotrod', ket: 'Mobil hitam', w: '#c9c4d8', r: '#e9e6f0', f: sf(26.0, 12.0, 2.00, 1.08) },
  ratih: { nama: 'Nenek Ratih', kart: 'sofa', ket: 'Sofa roket', w: '#9a5ae8', r: '#f2bd4a', f: sf(26.2, 11.4, 1.95, 1.2) },
};
const URUTP = Object.keys(PEMBALAP), WD = {}; for (const k in PEMBALAP) { const p = PEMBALAP[k]; WD[k] = { w: W3(p.w), r: W3(p.r) }; }
const KURSI = { klasik: .47, gerobak: .50, wajan: .48, dokar: .50, perahu: .50, kurir: .46, pensil: .48, ambulans: .50, brankar: .50, mejatulis: .50, awan: .48, kapsul: .48, hotrod: .44, sofa: .62 }, SETIRZ = { gerobak: .30, mejatulis: .16, wajan: .34, sofa: .34 };
const WPERCIK = [[0, 0, 0], [.55, 1.5, 3.2], [3.4, 1.4, .25], [3.0, .6, 2.8]];
// ---------------------------------------------------------------- partikel
const Efek = {
  P: [], tambah(o) { if (this.P.length < 850) this.P.push({ t: 0, v: [0, 0, 0], g: 0, s: .2, ds: 0, a: 1, w: [1, 1, 1], j: 0, r: Math.random() * 6.28, vr: 0, seret: 0, ...o }); },
  maju(dt) { const P = this.P; let n = 0; for (const q of P) { q.t += dt; if (q.t >= q.u) continue; const d = Math.exp(-q.seret * dt); q.v[0] *= d; q.v[2] *= d; q.v[1] = q.v[1] * d - q.g * dt; q.p[0] += q.v[0] * dt; q.p[1] += q.v[1] * dt; q.p[2] += q.v[2] * dt; q.s += q.ds * dt; q.r += q.vr * dt; P[n++] = q; } P.length = n; },
  gambar() { for (const q of this.P) { const k = q.t / q.u; G3.part(q.p, q.s, q.w, q.a * (k < .12 ? k / .12 : 1 - (k - .12) / .88), q.j, q.r); } },
  semburan(p, n, o) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, e = Math.random() * 1.3, s = (o.laju || 5) * (.4 + Math.random() * .8); this.tambah({ ...o, p: p.slice(), v: [Math.cos(a) * Math.cos(e) * s, Math.sin(e) * s + (o.naik || 0), Math.sin(a) * Math.cos(e) * s], w: Array.isArray(o.w[0]) ? o.w[i % o.w.length] : o.w, u: o.u * (.6 + Math.random() * .6) }); } },
};
// ---------------------------------------------------------------- satu kart di layar
class Rupa {
  constructor(id) { this.id = id; this.P = PEMBALAP[id]; this.q = new Tokoh(id); const b = this.q.besar; this.B = .80 * Math.sqrt(b); this.q.besarX = this.B / b; this.roda = 0; this.goyang = 0; this.mr = 0; this.dongak = 0; this.gembira = 0; this.sedih = 0; this.y = null; this.em = 0; this.nyala = 0; this.bk = null; }
  // k: keadaan kart (x y z h v samping setir drift putar dorong lindung oyen udara luar isi)
  gambar(k, dt, kuat = 1) {
    const P = this.P, C = WD[this.id], t = G3.w, pt = k.putar > 0 ? (1.15 - k.putar) / 1.15 : 0, LT = G3.LT; this.y = this.y === null || k.udara ? k.y : lrp(this.y, k.y, 1 - Math.exp(-dt * 26)); const h = k.h - k.samping * .62 + pt * pt * (3 - 2 * pt) * 12.566, lj = klm(k.v / 25, 0, 1.4); this.mr = lrp(this.mr, (k.drift ? -k.drift * .10 : 0) + k.setir * .05 * lj, 1 - Math.exp(-dt * 9)); const i = k.i || 0, tj = LT && k.i !== undefined ? Math.atan2(LT.y[(i + 1) % LT.N] - LT.y[i], LT.ds) : 0; this.dongak = lrp(this.dongak, (k.udara ? klm(k.vy * .03, -.25, .22) : tj) + (k.dorong > 0 ? .07 : 0), 1 - Math.exp(-dt * 10)); this.roda += k.v * dt / .30; const gt = Math.sin(t * 41 + this.q.no) * .006 + (k.luar ? Math.sin(t * 57) * .03 * lj : 0), y = this.y + gt + (k.putar > 0 ? Math.sin(pt * PI) * .35 : 0), M = this.M = M4.kali(M4.susun([k.x, y, k.z], 0, h, 0), M4.putar(-this.dongak, 0, this.mr)); const pd = this.pudar || 0, kl = pd ? -pd : k.kebal > 0 && !k.oyen ? .35 + .35 * Math.sin(t * 24) : 0;
    const lr = kuat < .7 ? '_r' : ''; G3.taruh(P.kart + lr, M, k.oyen > 0 ? [1, .62, .22] : C.w, kl); for (const [x, z, d] of [[.67, .74, 1], [-.67, .74, 1], [.67, -.74, 0], [-.67, -.74, 0]]) { const s = d ? 1 : 1.12; G3.taruh('roda' + lr, M4.kali(M, M4.kali(M4.susun([x, .30 * s, z], 0, d ? -k.setir * .42 : 0, 0), M4.susun([0, 0, 0], this.roda % 6.2832, 0, 0, s))), C.r, -pd); } const ks = KURSI[P.kart], sz = SETIRZ[P.kart] ?? .30; if (!lr) G3.taruh('setir', M4.kali(M, M4.kali(M4.susun([0, ks + .42, sz], -.55, 0, 0), M4.susun([0, 0, 0], 0, 0, k.setir * 1.2))), null, -pd);
    const q = this.q, dd = this.gembira > 0, s = k.setir, bg = M4.titik(M, [0, ks - .50 * this.B, -.24]); this.gembira = Math.max(0, this.gembira - dt); q.p = bg; q.h = h; const at = Math.sin(t * 9); q.maju(dt, k.putar > 0 ? { rot: [-this.dongak, 0, this.mr], pg: [0, 0, 0], dd: [-.1, 0, .2 * at], kp: [.1, .4 * at, 0], lL: [-2.2, 0, .5], sL: [-.4, 0, 0], lR: [-2.2, 0, -.5], sR: [-.4, 0, 0], kL: [-1.45, 0, .12], kR: [-1.45, 0, -.12], e: 3, kepak: .5 } : { rot: [-this.dongak, 0, this.mr], pg: [0, -s * .06, 0], dd: [.05 + (k.dorong > 0 ? -.14 : 0), -s * .16, -s * .10 - k.drift * .13], kp: [-.02, -s * .30 - k.drift * .16, s * .05], ...(dd ? { lL: [-2.7 + .2 * at, 0, .35], sL: [-.3, 0, 0], lR: [-2.7 - .2 * at, 0, -.35], sR: [-.3, 0, 0] } : { lL: [-1.02 - s * .16, 0, -.10], sL: [-.42, 0, -.52], lR: [-1.02 + s * .16, 0, .10], sR: [-.42, 0, .52] }), kL: [-1.45, 0, .12], kR: [-1.45, 0, -.12], e: dd ? 2 : 0, kepak: k.dorong > 0 ? .45 : .10 }, 18); q.ringkas = kuat < 1; q.hantu = pd; G3.tokoh.push(q);
    if (k.lindung > 0) { const u = M4.kali(M, M4.susun([0, 1.62, -.12], -.12, t * 2.2, 0, 1.5 + .04 * Math.sin(t * 6))); G3.taruh('payung', u, null, .12); } else if (k.item === 'durian' && k.tahan) G3.taruh('durian', M4.kali(M, M4.susun([0, .55, -1.55], 0, t, 0, .8)));
    if (k.asap > 0 && kuat > 0) { this.as = (this.as || 0) + dt; if (this.as > .05) { this.as = 0; Efek.tambah({ p: M4.titik(M, [rn_() * .5, 1.3 + rn_() * .3, .4]), v: [rn_() * .5, .8, rn_() * .5], s: .35, ds: .9, w: [.62, .54, .50], a: .55, u: .8 }); } }
    this.percik(k, dt, M, kuat);
  }
  percik(k, dt, M, kuat) {
    this.em += dt; const lj = Math.abs(k.v), jarak = kuat < 1 ? .05 : .018; if (this.em < jarak) return; this.em = 0; const tk = k.drift ? (k.isi > 2.3 ? 3 : k.isi > 1.25 ? 2 : k.isi > .55 ? 1 : 0) : 0, mu = [Math.sin(k.h), 0, Math.cos(k.h)], B = [[.67, .06, -.78], [-.67, .06, -.78]].map(p => M4.titik(M, p));
    if (k.drift && !k.udara) for (const p of B) { if (tk) for (let i = 0; i < 2; i++) Efek.tambah({ p: p.slice(), v: [-mu[0] * lj * .25 + rn_() * 3.5, 1.5 + Math.random() * 3.5, -mu[2] * lj * .25 + rn_() * 3.5], g: 12, s: .10 + tk * .03, w: WPERCIK[tk], u: .32, j: 1, a: 1 }); Efek.tambah({ p: p.slice(), v: [rn_() * .8, .7, rn_() * .8], s: .18, ds: 1.6, w: G3.A.jalan === 1 ? [.95, .85, .66] : G3.A.jalan === 2 ? [.45, .5, .75] : [.72, .58, .60], u: .5, a: .34 }); }
    if (k.dorong > 0 || k.oyen > 0) for (const x of [-.24, .24]) { const p = M4.titik(M, [x, .52, -1.22]); Efek.tambah({ p, v: [mu[0] * lj * .72 + rn_() * .6, .3 + rn_() * .4, mu[2] * lj * .72 + rn_() * .6], s: .26, ds: -.5, w: k.oyen > 0 ? [2.6, 1.6, .2] : [3.2, 1.0 + Math.random() * .6, .16], u: .22, j: 5, a: .95, r: 0 }); }
    if (k.luar && !k.udara && lj > 5) for (const p of B) Efek.tambah({ p: p.slice(), v: [rn_() * 1.6 + mu[0] * lj * .2, 1.4 + Math.random() * 1.4, rn_() * 1.6 + mu[2] * lj * .2], g: 4, s: .2, ds: 1.1, w: G3.A.jalan === 1 ? [.94, .80, .54] : [.66, .50, .36], u: .55, a: .5 }); else if (G3.A.jalan === 2 && lj > 14 && !k.udara && Math.random() < .5) for (const p of B) Efek.tambah({ p: p.slice(), v: [rn_() * 1.4 + mu[0] * lj * .35, 1 + Math.random(), rn_() * 1.4 + mu[2] * lj * .35], g: 6, s: .07, ds: .5, w: [.6, .7, 1], u: .3, a: .25 });
    // bekas ban saat drift
    if (kuat === 1 && k.drift && !k.udara && !k.luar) { const K = B.map(p => [[p[0] + mu[2] * .09, k.y + .035, p[2] - mu[0] * .09], [p[0] - mu[2] * .09, k.y + .035, p[2] + mu[0] * .09]]); if (this.bk) K.forEach((c, i) => { const d = this.bk[i]; if (Math.hypot(c[0][0] - d[0][0], c[0][2] - d[0][2]) < 2) G3.bekas(d[0], c[0], c[1], d[1], [.03, .02, .05], .42); }); this.bk = K; } else this.bk = null;
  }
}
const rn_ = () => Math.random() * 2 - 1;
const RUPA_ITEM = { kopi: ['kopi', 1.1], sambal: ['sambal', 1.2], sandal: ['sandal', 1], durian: ['durian', 1], payung: ['payung', .9], klakson: ['klakson', 1], asap: ['sate', 1], oyen: ['oyen', 1] };
// benda lepas di lintasan: kotak item, durian, sandal terbang, rintangan
function gambarBenda(D, dt) { const t = G3.w, LT = D.LT; for (const q of LT.kotak) { q.sk = lrp(q.sk ?? 1, q.pulih > 0 ? 0 : 1, 1 - Math.exp(-dt * 9)); if (q.sk > .03) G3.taruh('ketupat', M4.susun([q.x, q.y + 1.05 + Math.sin(t * 2.4 + q.l) * .12, q.z], .25, t * 1.7 + q.l, .2, .92 * q.sk), null, .10 + .08 * Math.sin(t * 5 + q.l)); } for (const j of D.jebakan) G3.taruh('durian', M4.susun([j.x, j.y + .50, j.z], 0, j.id, 0, 1.05 * Math.min(1, .3 + j.t * 4))); for (const p of D.peluru) { if (p.x === undefined) continue; G3.taruh('sandal', M4.susun([p.x, p.y + .65, p.z], .3, t * 17, .2, 1.35), null, .15); if (Math.random() < .6) Efek.tambah({ p: [p.x, p.y + .65, p.z], s: .16, ds: .4, w: [.5, .8, 1.6], u: .3, a: .5 }); } for (const r of LT.rintang) { const q = LT.letakRintang(r, D.t), s = r.n === 'kepiting' ? 1.9 : r.n === 'ayam' ? 1.35 : 1, lc = Math.abs(Math.sin(t * 9)) * (r.n === 'bajaj' ? .03 : .16); G3.taruh(r.n, M4.susun([q.x, q.y + lc, q.z], 0, q.h + (r.n === 'kepiting' ? PI / 2 : 0), Math.sin(t * 9) * .06, s)); } }
