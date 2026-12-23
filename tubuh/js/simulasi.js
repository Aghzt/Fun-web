'use strict';
// Simulasi murni (tanpa DOM), supaya bisa dites di Node. Langkah tetap 1/30 detik.
// Kelompok data: G.sel (sel tubuh) · G.kuman · G.imun · G.ab (antibodi) · G.sisa (sel mati) · G.zona (area efek)

const DT = 1 / 30, GX = 60, GY = 30, LX = W / GX, LY = H / GY, KS = 64, KX = Math.ceil(W / KS) + 4, KY = Math.ceil(H / KS) + 4;
const jp = (v, a, b) => (v < a ? a : v > b ? b : v);

function pengacak(s) { s = (s >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------------------------------------------------------------------------
// Kisi pencarian tetangga
// ---------------------------------------------------------------------------
class Kisi {
  constructor() { this.awal = new Int32Array(KX * KY); this.lanjut = new Int32Array(512); this.a = null; }
  isi(a) {
    this.a = a; this.awal.fill(-1); if (this.lanjut.length < a.length) this.lanjut = new Int32Array(a.length * 2);
    for (let i = 0; i < a.length; i++) { const k = this.kunci(a[i].x, a[i].y); this.lanjut[i] = this.awal[k]; this.awal[k] = i; }
  }
  kunci(x, y) { return jp(Math.floor(y / KS) + 2, 0, KY - 1) * KX + jp(Math.floor(x / KS) + 2, 0, KX - 1); }
  dekat(x, y, R, fn) { // fn(objek, jarak²) ; kembalikan true untuk berhenti
    const x0 = jp(Math.floor((x - R) / KS) + 2, 0, KX - 1), x1 = jp(Math.floor((x + R) / KS) + 2, 0, KX - 1), y0 = jp(Math.floor((y - R) / KS) + 2, 0, KY - 1), y1 = jp(Math.floor((y + R) / KS) + 2, 0, KY - 1), R2 = R * R;
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) for (let n = this.awal[j * KX + i]; n >= 0; n = this.lanjut[n]) {
      const o = this.a[n], dx = o.x - x, dy = o.y - y, d = dx * dx + dy * dy; if (d <= R2 && fn(o, d)) return true;
    }
    return false;
  }
}

// ---------------------------------------------------------------------------
// Membuat dunia
// ---------------------------------------------------------------------------
function buatDunia(idx, o = {}) {
  const L = LEVEL[idx], ac = pengacak(o.benih || 7 + idx * 131), B = L.bangun(ac), T = o.tingkat || {};
  const G = {
    idx, L, B, ac, T, demo: !!o.demo, kali: o.virulensi || 1, waktu: 0, status: 'main', sebab: '', energi: L.energi, energiMaks: 260, I: 6, ambang: AMBANG_BADAI + (T.toleransi || 0) * 4,
    vital: 1, vitalT: 1, badai: 0, antigen: o.memori ? 100 : 0, afinitas: 0, memori: !!o.memori, plasma: 100, map: 1, meta: 0, sunting: 0, siklusT: 0,
    sel: [], kuman: [], imun: [], ab: [], sisa: [], zona: [], jedaSel: {}, jedaKem: {}, stok: {}, demamT: 0, il10T: 0, vasoT: 0, pd1T: 0, kritisT: 0,
    gel: 0, antre: [], pesan: [], kejadian: [], stat: { telan: 0, bunuh: 0, sel: 0, imunMati: 0 }, id: 1, maksImun: 34, maksKuman: 175, tMenang: 0, tKalah: 0, tMed: 0, tMono: 3, tMeta: 40,
    S: new Float32Array(GX * GY), S2: new Float32Array(GX * GY), kK: new Kisi(), kS: new Kisi(),
  };
  for (const s of B.sel) G.sel.push({ ...s, id: G.id++, x0: s.x, y0: s.y, px: s.x, py: s.y, hp: 60, status: 0, kebal: 0, inf: null, t: 0, benih: ac() * 100, vx: 0, vy: 0 });
  G.n0 = G.sel.length;
  G.titikDarah = []; for (const v of B.pembuluh) for (const q of v.p) if (q[0] > 12 && q[0] < W - 12 && (v.tepi || (q[1] > 12 && q[1] < H - 12))) G.titikDarah.push([q[0], jp(q[1], 10, H - 10)]);
  for (const k of L.kem) if (KEMAMPUAN[k].stok) G.stok[k] = KEMAMPUAN[k].stok;
  if (B.tumor) for (const t of B.tumor) benihTumor(G, t[0], t[1], t[2], 0);
  if (L.monosit) for (let i = 0; i < L.monosit.awal; i++) lahirMonosit(G);
  else if (!o.demo) { const p = pilihAcak(ac, G.titikDarah.filter(q => Math.abs(q[0] - W / 2) < 420)); tambahImun(G, 'makrofag', p[0], p[1], p[0], p[1] - (p[1] > H / 2 ? 90 : -90)); }
  G.kS.isi(G.sel); G.kK.isi(G.kuman);
  return G;
}

function ujar(G, teks, jenis = 'info') { G.pesan.push({ teks, jenis, t: G.waktu, id: G.id++ }); if (G.pesan.length > 40) G.pesan.shift(); }
function sekali(G, kunci, teks, jenis) { G.sudah = G.sudah || {}; if (G.sudah[kunci]) return; G.sudah[kunci] = 1; ujar(G, teks, jenis); }
function kejadi(G, j, x, y, a) { if (G.kejadian.length < 90) G.kejadian.push({ j, x, y, a }); }

function tambahImun(G, jenis, x, y, tx, ty) {
  const D = jenis === 'monosit' ? MONOSIT : SEL[jenis]; let hp = D.hp;
  if (jenis === 'makrofag') hp *= 1 + 0.15 * (G.T.fago || 0);
  const u = { id: G.id++, jenis, D, x, y, px: x, py: y, vx: 0, vy: 0, r: D.r, hp, maks: hp, umur: D.umur ? D.umur * (1 + 0.15 * (G.T.margin || 0)) * (0.85 + G.ac() * 0.3) : 1e9, isi: [], cerna: 0, tT: G.ac() * 0.3, target: null, aktif: 0, kuat: 0, lelah: 0, inf: null, bawa: false, contoh: 0, lahir: 0, benih: G.ac() * 100, tahan: 5, jx: tx, jy: ty, perintah: { x: tx, y: ty, t: 14 }, tS: G.ac(), tam: 0, sudut: G.ac() * 6.28 };
  G.imun.push(u); return u;
}
function lahirMonosit(G) { const p = pilihAcak(G.ac, G.titikDarah); return tambahImun(G, 'monosit', p[0], p[1], jp(p[0] + (G.ac() - 0.5) * 260, 40, W - 40), jp(p[1] + (G.ac() - 0.5) * 260, 40, H - 40)); }
function tambahKuman(G, j, x, y, o = {}) {
  if (G.kuman.length >= G.maksKuman) return null;
  const D = KUMAN[j], k = { id: G.id++, j, D, x, y, px: x, py: y, vx: 0, vy: 0, r: D.r, hp: D.hp, bagi: D.bagi ? D.bagi * (0.6 + G.ac() * 0.8) : 0, umur: D.umur ? D.umur * (0.7 + G.ac() * 0.6) : 1e9, ops: 0, ade: false, rot: G.ac() * 6.28, benih: G.ac() * 100, tT: G.ac() * 0.4, belok: G.ac() * 6.28, gerombol: 0, macet: 0, kurung: 0, hidup: 0, mati: false, mhc: true, lepas: false, ...o };
  if (j === 'dengue' && k.ade === false && !o.baru) k.ade = G.ac() < 0.7;
  G.kuman.push(k); return k;
}
function benihTumor(G, x, y, n, mhcHilang) {
  for (let i = 0; i < n; i++) {
    const u = i * 2.4, d = i ? 34 * Math.sqrt(i) : 0, px = x + Math.cos(u) * d, py = y + Math.sin(u) * d;
    if (px < 20 || py < 20 || px > W - 20 || py > H - 20) continue;
    if (tambahKuman(G, 'kanker', px, py, { mhc: G.ac() > Math.max(0.25, mhcHilang), hidup: 1 })) for (const s of G.sel) if (s.status !== 2 && Math.hypot(s.x - px, s.y - py) < 32) { s.status = 2; s.t = 0; s.hp = 0; }
  }
}

// ---------------------------------------------------------------------------
// Perintah pemain
// ---------------------------------------------------------------------------
function hargaSel(G, j) { return Math.max(5, SEL[j].harga - (j === 'neutrofil' ? 2 * (G.T.margin || 0) : 0)); }
function bolehSel(G, j) { // '' = boleh
  if (SEL[j].adaptif && G.antigen < 100) return 'antigen';
  if ((G.jedaSel[j] || 0) > 0) return 'jeda';
  if (G.energi < hargaSel(G, j)) return 'energi';
  if (jumlahImun(G) >= G.maksImun) return 'penuh';
  return '';
}
const jumlahImun = G => G.imun.reduce((n, u) => n + (u.jenis !== 'monosit' ? 1 : 0), 0);
function kerahkan(G, j, x, y) {
  const m = bolehSel(G, j); if (m) return m;
  x = jp(x, 20, W - 20); y = jp(y, 20, H - 20);
  let b = null, bd = 1e9; for (const q of G.titikDarah) { const d = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d < bd) { bd = d; b = q; } }
  G.energi -= hargaSel(G, j); G.jedaSel[j] = SEL[j].jeda;
  const u = tambahImun(G, j, b[0] + (G.ac() - 0.5) * 14, b[1] + (G.ac() - 0.5) * 14, x, y);
  kejadi(G, 'keluar', b[0], b[1], j); return u;
}
function sinyal(G, x, y, pilih) { // kemokin: panggil sel di sekitar (atau yang dipilih)
  const a = G.imun.filter(u => u.jenis !== 'monosit' && (pilih ? pilih.has(u.id) : u.jenis !== 'dendritik' && Math.hypot(u.x - x, u.y - y) < 360));
  a.forEach((u, i) => { const s = Math.sqrt(i) * 24, t = i * 2.4; u.jx = jp(x + Math.cos(t) * s, 15, W - 15); u.jy = jp(y + Math.sin(t) * s, 15, H - 15); u.perintah = { x: u.jx, y: u.jy, t: 11 }; u.target = null; u.tahan = 6; });
  kejadi(G, 'sinyal', x, y, a.length); return a.length;
}
function bolehKem(G, id) {
  const K = KEMAMPUAN[id];
  if (K.stok && !(G.stok[id] > 0)) return 'habis';
  if ((G.jedaKem[id] || 0) > 0) return 'jeda';
  if (G.energi < K.harga) return 'energi';
  return '';
}
function kemampuan(G, id, x, y) {
  const m = bolehKem(G, id); if (m) return m;
  const K = KEMAMPUAN[id]; G.energi -= K.harga; G.jedaKem[id] = K.jeda; if (K.stok) G.stok[id]--;
  if (id === 'demam') { G.demamT = K.lama; G.I += 5; }
  else if (id === 'interferon') {
    G.zona.push({ j: id, x, y, r: K.r, t: K.lama, lama: K.lama });
  } else if (id === 'komplemen') {
    G.zona.push({ j: id, x, y, r: K.r, t: 3, lama: 3 }); G.I += 5;
    G.kK.dekat(x, y, K.r, k => { if (k.D.bakteri && !k.mati) { k.ops = 1; k.hp -= k.D.gramNeg ? 24 : 7; if (k.hp <= 0) matiKuman(G, k, 'lisis'); } });
  } else if (id === 'granuloma') G.zona.push({ j: id, x, y, r: K.r, t: K.lama, lama: K.lama });
  else if (id === 'il10') G.il10T = K.lama;
  else if (id === 'infus') G.plasma = Math.min(100, G.plasma + 26);
  else if (id === 'vasopresor') G.vasoT = K.lama;
  else if (id === 'antipd1') { G.pd1T = K.lama; for (const u of G.imun) u.lelah = 0; }
  else if (id === 'antibiotik') { let n = 0; for (const k of G.kuman) if (k.D.bakteri && G.ac() < 0.52) { matiKuman(G, k, 'obat'); n++; } G.I += n * 0.12; }
  else if (id === 'artemisinin') for (const s of G.sel) if (s.inf && G.ac() < (s.inf.t < 20 ? 0.95 : 0.62)) { s.inf = null; s.hp = Math.max(s.hp, 40); kejadi(G, 'sembuh', s.x, s.y); }
  kejadi(G, 'kem', x === undefined ? W / 2 : x, y === undefined ? H / 2 : y, id); return true;
}

// ---------------------------------------------------------------------------
// Kematian
// ---------------------------------------------------------------------------
function matiKuman(G, k, cara) {
  if (k.mati) return; k.mati = true; G.stat.bunuh++; if (k.D.bakteri) G.I += 0.1;
  if (k.D.gramNeg) { G.I += cara === 'telan' ? 0.38 : 0.7; }
  if (k.j === 'kanker') { G.I += cara === 'rapi' ? 0.15 : 0.5; G.sisa.push({ x: k.x, y: k.y, t: 0, r: 14, benih: k.benih, kuman: true }); }
  kejadi(G, cara === 'telan' ? 'telan' : cara === 'netral' ? 'netral' : 'pecah', k.x, k.y, k.j);
}
function matiSel(G, s, cara) { // cara: 'rapi' (apoptosis) | 'pecah' (lisis) | 'telan'
  if (s.status === 2) return; const inf = s.inf; s.status = 2; s.t = 0; s.hp = 0; s.inf = null; s.kebal = 0; G.stat.sel++;
  if (s.jenis === 2) { s.t = 0; } else if (cara !== 'telan') G.sisa.push({ x: s.x, y: s.y, t: 0, r: 15, benih: s.benih, kuman: !!inf });
  G.I += cara === 'rapi' ? 0.25 : cara === 'telan' ? 0.05 : inf ? 1.1 : 0.55;
  kejadi(G, cara === 'rapi' ? 'apoptosis' : cara === 'telan' ? 'telan' : 'lisis', s.x, s.y, s.jenis);
}
function matiImun(G, u, cara) {
  if (u.mati) return; u.mati = true; if (cara !== 'pulang') G.stat.imunMati += u.jenis === 'monosit' ? 0 : 1;
  if (cara === 'pulang') return;
  if (u.inf) { const n = u.inf.j === 'tb' ? u.inf.n : 0; if (cara !== 'rapi') for (let i = 0; i < n; i++) tambahKuman(G, 'tb', u.x + (G.ac() - 0.5) * 34, u.y + (G.ac() - 0.5) * 34); G.I += cara === 'rapi' ? 0.3 : 1.6; }
  if (u.jenis === 'neutrofil') {
    let n = 0; G.kK.dekat(u.x, u.y, 110, k => { if (k.D.bakteri) n++; });
    if (n > 1) { G.zona.push({ j: 'net', x: u.x, y: u.y, r: 62, t: 9, lama: 9, benih: u.benih }); G.I += 2.2; kejadi(G, 'net', u.x, u.y); } else G.I += 1.3;
  } else G.I += 0.5;
  G.sisa.push({ x: u.x, y: u.y, t: 0, r: u.r * 0.55, benih: u.benih, kuman: false }); kejadi(G, 'imunMati', u.x, u.y, u.jenis);
}

// ---------------------------------------------------------------------------
// Langkah simulasi
// ---------------------------------------------------------------------------
function langkah(G) {
  if (G.status !== 'main') return; const dt = DT, ac = G.ac, L = G.L; G.waktu += dt;
  for (const k in G.jedaSel) if (G.jedaSel[k] > 0) G.jedaSel[k] -= dt * (1 + jp((G.I - 10) / 50, 0, 1) * 0.7);
  for (const k in G.jedaKem) if (G.jedaKem[k] > 0) G.jedaKem[k] -= dt;
  G.energi = Math.min(G.energiMaks, G.energi + 4.3 * (1 + 0.12 * (G.T.hemato || 0)) * (0.55 + 0.45 * G.vital) * dt);
  for (const k of ['demamT', 'vasoT', 'pd1T', 'kritisT']) if (G[k] > 0) G[k] -= dt;
  if (G.il10T > 0) { G.il10T -= dt; G.I = Math.max(0, G.I - 30 / KEMAMPUAN.il10.lama * dt); }

  // gelombang
  while (G.gel < L.gel.length && G.waktu >= L.gel[G.gel].t) {
    const g = L.gel[G.gel++]; const gn = Math.round(g.n * G.kali); if (gn && !g.benih) for (let i = 0; i < gn; i++) G.antre.push({ t: G.waktu + (i / gn) * g.d, j: g.j, p: g.p || 0 });
    if (g.benih) benihTumor(G, g.benih[0], g.benih[1], gn, g.mhc || 0.3);
    if (g.kritis) G.kritisT = 45; if (g.mhc) G.sunting = Math.max(G.sunting, 0.25);
    ujar(G, g.teks, 'gelombang'); kejadi(G, 'gelombang', 0, 0, G.gel);
  }
  for (let i = G.antre.length - 1; i >= 0; i--) if (G.antre[i].t <= G.waktu) { const a = G.antre[i]; G.antre.splice(i, 1); const p = G.B.pintu[a.p](); tambahKuman(G, a.j, p[0], p[1]); }

  G.kK.isi(G.kuman); if (L.darah || G.waktu < 0.1) G.kS.isi(G.sel);
  G.tMed -= dt; if (G.tMed <= 0) { G.tMed = 0.2; medan(G); }
  langkahZona(G, dt); langkahSel(G, dt); langkahKuman(G, dt); langkahImun(G, dt); langkahAb(G, dt);
  for (const s of G.sisa) s.t += dt;
  if (L.monosit) { G.tMono -= dt * (1 + G.I / 60); if (G.tMono <= 0) { G.tMono = L.monosit.tiap; if (G.imun.filter(u => u.jenis === 'monosit').length < L.monosit.maks) lahirMonosit(G); } }

  // radang
  let sumber = L.dasar || 0.3; for (const k of G.kuman) sumber += k.D.I * 2; sumber += Math.min(40, G.sisa.length) * 0.012;
  let infImun = 0; for (const u of G.imun) { if (u.inf) { infImun++; sumber += 0.05; } if (u.jenis === 'treg') sumber -= 0.42; }
  G.infImun = infImun; G.I += (sumber - 0.024 * G.I - 0.12) * dt; G.I = jp(G.I, 0, 100);
  if (G.I > G.ambang) {
    G.badai += dt; sekali(G, 'badai', 'Badai sitokin! Radang terlalu tinggi dan merusak jaringan sendiri.', 'bahaya');
    const d = (G.I - G.ambang) * 0.11 * dt; for (const s of G.sel) if (s.status === 0 && (s.hp -= d * (0.5 + (s.benih % 1))) <= 0) matiSel(G, s, 'pecah');
  }
  hitungVital(G, dt);
  G.kuman = G.kuman.filter(k => !k.mati); G.imun = G.imun.filter(u => !u.mati); G.ab = G.ab.filter(a => !a.mati); G.sisa = G.sisa.filter(s => !s.mati && s.t < 45); G.zona = G.zona.filter(z => z.t > 0);

  // akhir
  if (G.demo) return;
  if (G.vital <= 0.001) { G.tKalah += dt; if (G.tKalah > 0.8) { G.status = 'kalah'; G.sebab = G.badai > 8 && G.kuman.length < 55 ? 'badai' : L.id; } } else G.tKalah = 0;
  if (G.status === 'main' && G.gel >= L.gel.length && !G.antre.length && !G.kuman.length && !infImun && !G.sel.some(s => s.inf)) { G.tMenang += dt; if (G.tMenang > 1.6) { G.status = 'menang'; G.bintang = G.vital >= 0.78 && G.badai < 5 ? 3 : G.vital >= 0.42 ? 2 : 1; } } else G.tMenang = 0;
}

function medan(G) { // medan sinyal bahaya: makin banyak kuman, makin kuat; sel imun mengikutinya
  const S = G.S, T = G.S2, tambah = (x, y, v) => { const i = jp(Math.floor(x / LX), 0, GX - 1), j = jp(Math.floor(y / LY), 0, GY - 1); S[j * GX + i] += v; };
  for (const k of G.kuman) tambah(k.x, k.y, k.D.tumor ? 0.5 : 0.35);
  for (const s of G.sel) if (s.inf) tambah(s.x, s.y, 0.8);
  for (const u of G.imun) if (u.inf) tambah(u.x, u.y, 1);
  for (const s of G.sisa) tambah(s.x, s.y, 0.12);
  for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const n = j * GX + i, a = S[j * GX + Math.max(0, i - 1)] + S[j * GX + Math.min(GX - 1, i + 1)] + S[Math.max(0, j - 1) * GX + i] + S[Math.min(GY - 1, j + 1) * GX + i]; T[n] = (S[n] * 0.32 + a * 0.17) * 0.965; }
  G.S = T; G.S2 = S;
  if (G.B.alveoli && G.L.id === 'pneumonia') for (const a of G.B.alveoli) { let n = 0; G.kK.dekat(a.x, a.y, a.r + 20, () => { n++; }); a.cair = jp(a.cair + (n * 0.0046 + Math.max(0, G.I - 32) * 0.0011 - (n ? 0 : 0.02) - 0.002) * 0.2, 0, 1); }
}
const nilaiS = (G, x, y) => G.S[jp(Math.floor(y / LY), 0, GY - 1) * GX + jp(Math.floor(x / LX), 0, GX - 1)];

function langkahZona(G, dt) {
  for (const z of G.zona) {
    z.t -= dt;
    if (z.j === 'interferon') { G.kS.dekat(z.x, z.y, z.r, s => { if (s.status === 0 && !s.inf) s.kebal = 0.5; else if (s.inf) s.inf.lambat = 0.5; }); G.kK.dekat(z.x, z.y, z.r, k => { if (k.D.tumor) k.ifn = 0.5; }); }
    else if (z.j === 'net') G.kK.dekat(z.x, z.y, z.r, k => { if (k.D.bakteri && !k.mati) { k.macet = 0.3; k.hp -= 3.2 * dt; if (k.hp <= 0) matiKuman(G, k, 'net'); } });
    else if (z.j === 'granuloma') { G.kK.dekat(z.x, z.y, z.r, k => { k.kurung = 0.3; }); for (const u of G.imun) if (Math.hypot(u.x - z.x, u.y - z.y) < z.r) u.kurung = 0.3; }
  }
}

// ---------------------------------------------------------------------------
// Sel tubuh
// ---------------------------------------------------------------------------
function langkahSel(G, dt) {
  const L = G.L, ac = G.ac;
  if (L.siklus) { // jam siklus malaria: semua skizon pecah bersamaan
    G.siklusT += dt * (G.demamT > 0 ? 0.6 : 1);
    if (G.siklusT >= L.siklus) {
      G.siklusT = 0; let n = 0;
      for (const s of G.sel) if (s.inf && s.inf.t > 9) { n++; for (let i = 0; i < 4; i++) tambahKuman(G, 'merozoit', s.x + (ac() - 0.5) * 26, s.y + (ac() - 0.5) * 26, { px: s.x, py: s.y }); matiSel(G, s, 'pecah'); }
      if (n) { ujar(G, `${n} skizon pecah serentak. Demam dan menggigil.`, 'bahaya'); kejadi(G, 'siklus', 0, 0, n); }
    }
  }
  let hilang = 0;
  for (const s of G.sel) {
    s.px = s.x; s.py = s.y; if (s.kebal > 0) s.kebal -= dt;
    if (s.jenis === 2) langkahEritrosit(G, s, dt);
    if (s.status === 2) { s.t += dt; hilang++; continue; }
    if (s.status === 3) { s.t += dt / 5; if (s.t >= 1) { s.status = 0; s.hp = 60; } continue; }
    if (s.hp < 60 && !s.inf && G.I < 55) s.hp = Math.min(60, s.hp + 0.7 * dt);
    if (s.inf && s.inf.j === 'flu') {
      const f = s.inf; const v = (f.lambat > 0 ? 0.4 : 1) * (G.demamT > 0 ? 0.55 : 1); if (f.lambat > 0) f.lambat -= dt; f.t += dt * v;
      if (f.t > 14.5) { f.lepas -= dt * v; if (f.lepas <= 0) { f.lepas = 3.7; const u = ac() * 6.28; tambahKuman(G, 'flu', s.x + Math.cos(u) * s.r, s.y + Math.sin(u) * s.r, { vx: Math.cos(u) * 60, vy: Math.sin(u) * 60 }); kejadi(G, 'tunas', s.x, s.y); } }
      if (f.t > 26) matiSel(G, s, 'pecah');
    }
  }
  // regenerasi
  if (hilang) for (const s of G.sel) if (s.status === 2) {
    if (s.jenis === 2) { if (s.t > 3 && ac() < dt * 0.1 * (0.6 + hilang / 60) * jp((78 - G.I) / 30, 0.05, 1)) { s.status = 0; s.hp = 60; s.t = 0; s.inf = null; s.x = s.px = -30 - ac() * 40; s.y = s.py = 50 + ac() * (H - 100); } continue; }
    if (s.t < 9 || G.I > 52 || ac() > dt * 0.05) continue;
    if (nilaiS(G, s.x, s.y) > 0.5) continue; let kuman = false; G.kK.dekat(s.x, s.y, 60, () => (kuman = true)); if (kuman) continue;
    let tetangga = false; G.kS.dekat(s.x, s.y, 80, q => q !== s && q.status === 0 && (tetangga = true)); if (tetangga) { s.status = 3; s.t = 0; kejadi(G, 'tumbuh', s.x, s.y); }
  }
}
function langkahEritrosit(G, s, dt) {
  if (s.status === 2) return; const L = G.L; let lengket = false;
  if (s.inf) { s.inf.t += dt * (G.demamT > 0 ? 0.6 : 1); lengket = s.inf.t > L.siklus * 0.55; }
  if (lengket) { const ty = s.y < H / 2 ? 26 : H - 26; s.vx *= 0.94; s.vy += jp((ty - s.y) * 0.6, -26, 26) * dt * 2.4; s.vy *= 0.97; if (Math.abs(ty - s.y) < 4) s.vy = 0; }
  else { const v = 20 + 16 * (1 - Math.pow(Math.abs(s.y - H / 2) / (H / 2), 2)); s.vx += (v - s.vx) * dt * 2; s.vy += ((s.y0 - s.y) * 0.05 + Math.sin(G.waktu * 0.5 + s.benih) * 5 - s.vy) * dt; }
  G.kS.dekat(s.x, s.y, 42, (q, d) => { if (q !== s && q.status !== 2 && d > 0.01) { d = Math.sqrt(d); const f = (42 - d) / 42 * 60 * dt; s.vx += (s.x - q.x) / d * f; s.vy += (s.y - q.y) / d * f; } });
  s.x += s.vx * dt; s.y = jp(s.y + s.vy * dt, 22, H - 22); s.rot += s.vx * 0.004 * dt;
  const zona = s.x > 1330 && s.x < 1440; if (zona && !s.diLimpa) { s.diLimpa = true; if (s.inf && G.ac() < 0.22) { matiSel(G, s, 'telan'); kejadi(G, 'limpa', s.x, s.y); sekali(G, 'limpa', 'Limpa menyaring eritrosit yang terinfeksi.', 'info'); return; } } else if (!zona) s.diLimpa = false;
  if (s.x > W + 30) { s.x = s.px = -30; s.y0 = s.y; }
}

// ---------------------------------------------------------------------------
// Kuman
// ---------------------------------------------------------------------------
function langkahKuman(G, dt) {
  const ac = G.ac, B = G.B, lamb = G.demamT > 0 ? 0.5 : 1, n0 = G.kuman.length;
  for (let i = 0; i < n0; i++) {
    const k = G.kuman[i]; if (k.mati) continue; const D = k.D; k.px = k.x; k.py = k.y; k.hidup = Math.min(1, k.hidup + dt * 1.6); if (k.ifn > 0) k.ifn -= dt;
    if (k.kurung > 0) k.kurung -= dt; if (k.macet > 0) k.macet -= dt; k.umur -= dt; if (k.umur <= 0) { k.mati = true; continue; }
    if (D.tumor) { langkahTumor(G, k, dt); continue; }
    let gx = 0, gy = 0; const laju = D.laju * (k.macet > 0 ? 0.2 : 1) * (k.kurung > 0 ? 0.06 : 1);
    k.tT -= dt;
    if (k.tT <= 0) { // cari sasaran
      k.tT = 0.5 + ac() * 0.4; k.sasaran = null; let b = 1e12;
      if (k.j === 'dengue') { for (const u of G.imun) if (!u.inf && !u.mati && (u.jenis === 'monosit' || u.jenis === 'makrofag' || u.jenis === 'dendritik')) { const d = (u.x - k.x) ** 2 + (u.y - k.y) ** 2; if (d < b && d < 420 * 420) { b = d; k.sasaran = u; } } }
      else G.kS.dekat(k.x, k.y, k.j === 'flu' ? 120 : 240, (s, d) => { if (s.status === 0 && !s.inf && (!D.virus || !(s.kebal > 0)) && (k.j === 'merozoit' || k.j !== 'flu' || s.jenis !== 5)) { d *= 0.7 + (s.benih % 1) * 0.6; if (d < b) { b = d; k.sasaran = s; } } });
      k.belok = ac() * 6.28;
    }
    const s = k.sasaran; if (s && (s.mati || s.status === 2 || (s.inf && D.virus))) k.sasaran = null;
    if (k.sasaran) { const dx = s.x - k.x, dy = s.y - k.y, d = Math.hypot(dx, dy) || 1, ko = s.r * 0.8 + k.r; if (d > ko) { gx = dx / d; gy = dy / d; } else if (D.virus) {
      if (k.j === 'dengue') { if (ac() < (k.ade ? 3.2 : 0.5) * dt) { s.inf = { j: 'dengue', t: 0, lepas: 0, n: 4 }; k.mati = true; kejadi(G, 'infeksi', s.x, s.y); sekali(G, 'ade', 'Antibodi lama menempel ke reseptor Fcγ. Virus malah masuk ke monosit.', 'bahaya'); continue; } }
      else if (s.kebal > 0) k.sasaran = null;
      else if (ac() < 2.2 * dt) { s.inf = { j: k.j, t: 0, lepas: 0, lambat: 0 }; k.mati = true; kejadi(G, 'infeksi', s.x, s.y); continue; }
    } else { s.hp -= D.dmg * dt; if (s.hp <= 0) { matiSel(G, s, 'pecah'); k.sasaran = null; } } }
    if (!gx && !gy && !k.sasaran) { gx = Math.cos(k.belok) * 0.6; gy = Math.sin(k.belok) * 0.6; }
    if (k.j === 'flu' && B.tengah) { const t = B.tengah(k.x); if (Math.abs(k.y - t) < 86) gx += 0.7; }
    k.vx += (gx * laju - k.vx) * Math.min(1, dt * 3) + (ac() - 0.5) * laju * 1.6 * dt * 6; k.vy += (gy * laju - k.vy) * Math.min(1, dt * 3) + (ac() - 0.5) * laju * 1.6 * dt * 6;
    if (D.bakteri) { // saling dorong dan hitung gerombolan
      let g = 0; G.kK.dekat(k.x, k.y, 27, (q, d) => { if (q !== k && !q.mati) { g++; if (d < 324 && d > 0.01) { d = Math.sqrt(d); const f = (18 - d) * 1.6 * dt * 10; k.x += (k.x - q.x) / d * f * 0.12; k.y += (k.y - q.y) / d * f * 0.12; } } });
      k.gerombol = g; if (k.j === 'staph') k.fibrin = jp((k.fibrin || 0) + (g >= 4 ? dt * 0.5 : -dt * 0.4), 0, 1);
      k.bagi -= dt * lamb * (k.kurung > 0 ? 0 : 1);
      if (k.bagi <= 0) { k.bagi = D.bagi * (0.8 + ac() * 0.4); if (g < 8) { const u = ac() * 6.28; if (tambahKuman(G, k.j, k.x + Math.cos(u) * 9, k.y + Math.sin(u) * 9, { ops: k.ops * 0.4 > 0.3 ? 0.4 : 0, px: k.x, py: k.y, hidup: 0.3 })) kejadi(G, 'belah', k.x, k.y, k.j); } }
      if (k.ops > 0 && k.ops < 1) k.ops = Math.max(0, k.ops - dt * 0.05);
    }
    k.x += k.vx * dt; k.y += k.vy * dt; if (Math.abs(k.vx) + Math.abs(k.vy) > 4) { let da = Math.atan2(k.vy, k.vx) - k.rot; da = Math.atan2(Math.sin(da), Math.cos(da)); k.rot += da * dt * 2.5; }
    k.x = jp(k.x, -20, W + 5); k.y = jp(k.y, 6, H - 6);
  }
}
function langkahTumor(G, k, dt) {
  const ac = G.ac;
  if (k.lepas) {
    if (!k.tujuan) { let b = 1e12; for (const q of G.titikDarah) { const d = (q[0] - k.x) ** 2 + (q[1] - k.y) ** 2; if (d < b) { b = d; k.tujuan = q; } } }
    const dx = k.tujuan[0] - k.x, dy = k.tujuan[1] - k.y, d = Math.hypot(dx, dy) || 1; k.x += dx / d * 17 * dt; k.y += dy / d * 17 * dt;
    if (d < 14) { k.mati = true; G.meta++; G.I += 3; ujar(G, 'Satu sel kanker masuk pembuluh dan bermetastasis. Fungsi organ turun.', 'bahaya'); kejadi(G, 'meta', k.x, k.y); }
    return;
  }
  k.tT -= dt; if (k.tT <= 0) { k.tT = 0.8; k.sasaran = null; let b = 1e12; G.kS.dekat(k.x, k.y, 58, (s, d) => { if (s.status === 0 && d < b) { b = d; k.sasaran = s; } }); }
  if (k.sasaran && k.sasaran.status === 0) { k.sasaran.hp -= k.D.dmg * dt; if (k.sasaran.hp <= 0) matiSel(G, k.sasaran, 'pecah'); }
  k.bagi -= dt * (1 + 0.35 * Math.min(2, k.tam || 0)); k.tam = 0;
  if (k.bagi <= 0) {
    k.bagi = k.D.bagi * (0.75 + ac() * 0.5); const u = ac() * 6.28;
    for (let a = 0; a < 6; a++) {
      const x = k.x + Math.cos(u + a * 1.047) * 44, y = k.y + Math.sin(u + a * 1.047) * 44; if (x < 20 || y < 20 || x > W - 20 || y > H - 20 || jarakPipa(G.B.pembuluh, x, y) < 12) continue;
      let ada = false; G.kK.dekat(x, y, 36, q => (ada = ada || (q.D.tumor && !q.mati))); if (ada) continue;
      if (tambahKuman(G, 'kanker', x, y, { mhc: k.mhc ? ac() > 0.12 + G.sunting : ac() < 0.1, px: k.x, py: k.y, hidup: 0.15 })) { G.kS.dekat(x, y, 30, s => { if (s.status !== 2) { s.status = 2; s.t = 0; s.hp = 0; } }); kejadi(G, 'belah', x, y, 'kanker'); }
      break;
    }
  }
}

// ---------------------------------------------------------------------------
// Sel imun
// ---------------------------------------------------------------------------
function cariSasaran(G, u) {
  const D = u.D, akhir = G.gel >= G.L.gel.length && G.kuman.length + (G.infImun || 0) < 9, R = akhir ? 1600 : D.lihat; let b = 1e12, t = null;
  const uji = (o, d, bobot) => { d = Math.sqrt(d) * bobot; if (d < b) { b = d; t = o; } };
  const j = u.jenis;
  if (j === 'makrofag' || j === 'monosit') {
    if (u.isi.length < D.isi && !(u.inf && u.inf.j === 'dengue')) {
      G.kK.dekat(u.x, u.y, R, (k, d) => { if (!k.mati) { if (k.D.tumor) { if (!t) uji(k, d, 6); } else uji(k, d, k.D.virus ? (k.ops ? 1 : 2) : k.D.kapsul && !k.ops ? 2.4 : k.fibrin > 0.6 ? 1.7 : 1); } });
      if (G.L.darah) G.kS.dekat(u.x, u.y, R, (s, d) => { if (s.inf && s.status === 0) uji(s, d, s.ops ? 0.6 : 0.9); });
      if (j === 'makrofag') for (const s of G.sisa) if (!s.mati && s.t > 1.5) { const d = (s.x - u.x) ** 2 + (s.y - u.y) ** 2; if (d < R * R) uji(s, d, 1.6); }
    }
  } else if (j === 'neutrofil') G.kK.dekat(u.x, u.y, R, (k, d) => { if (!k.mati && !k.lepas) uji(k, d, k.D.tumor ? 5 : k.D.virus ? 3 : k.fibrin > 0.6 ? 0.8 : 1); });
  else if (j === 'nk' || j === 'cd8') {
    if (!G.L.darah) G.kS.dekat(u.x, u.y, R, (s, d) => { if (s.inf && s.status === 0) uji(s, d, s.inf.t > 9 ? 0.75 : 1); });
    for (const v of G.imun) if (v.inf && v.inf.j === 'dengue' && !v.mati) { const d = (v.x - u.x) ** 2 + (v.y - u.y) ** 2; if (d < R * R) uji(v, d, 1); }
    G.kK.dekat(u.x, u.y, R, (k, d) => { if (k.D.tumor && !k.mati) { const lihat = k.mhc || k.ifn > 0; uji(k, d, (j === 'cd8' ? (lihat ? 1 : 4) : lihat ? 1.8 : 0.8) * (k.lepas ? 0.5 : 1)); } });
  } else if (j === 'cd4') { for (const v of G.imun) if (v.inf && v.inf.j === 'tb' && !v.mati) uji(v, (v.x - u.x) ** 2 + (v.y - u.y) ** 2, 1); }
  else if (j === 'dendritik') { for (const k of G.kuman) uji(k, (k.x - u.x) ** 2 + (k.y - u.y) ** 2, 1); for (const s of G.sel) if (s.inf) uji(s, (s.x - u.x) ** 2 + (s.y - u.y) ** 2, 1.2); for (const s of G.sisa) if (s.kuman) uji(s, (s.x - u.x) ** 2 + (s.y - u.y) ** 2, 0.9); }
  return t;
}

function langkahImun(G, dt) {
  const ac = G.ac, cepat = (1 + 0.22 * jp(G.I / 60, 0, 1)) * (G.demamT > 0 ? 1.25 : 1), lemah = G.il10T > 0 ? 0.65 : 1;
  for (const u of G.imun) if (u.jenis === 'cd4' && !u.mati) for (const v of G.imun) if (v !== u && Math.hypot(u.x - v.x, u.y - v.y) < u.D.aura) { if (v.jenis === 'makrofag' || v.jenis === 'monosit') { v.aktif = 1.2; v.tam = 0; } v.kuat = 1.2; }
  for (let i = 0, n = G.imun.length; i < n; i++) {
    const u = G.imun[i]; if (u.mati) continue; const D = u.D, j = u.jenis; u.px = u.x; u.py = u.y; u.lahir = Math.min(1, u.lahir + dt * 1.3); u.umur -= dt;
    if (u.aktif > 0) u.aktif -= dt; if (u.kuat > 0) u.kuat -= dt; if (u.kurung > 0) u.kurung -= dt; if (u.kilat > 0) u.kilat -= dt;
    if (u.hp <= 0 || u.umur <= 0) { matiImun(G, u, u.hp <= 0 ? 'rusak' : 'umur'); continue; }
    if (u.hp < u.maks && !u.inf) u.hp += 0.9 * dt;
    // cerna isi
    if (u.isi.length) { u.cerna -= dt * (1 + (j === 'makrofag' ? 0.18 * (G.T.fago || 0) : 0)) * (u.aktif > 0 ? 1.5 : 1); if (u.cerna <= 0) { u.isi.shift(); u.cerna = D.cerna; G.stat.telan++; } }
    // infeksi di dalam sel imun
    if (u.inf) { if (u.inf.j === 'tb') {
      if (u.aktif > 0) { u.inf.c = (u.inf.c || 0) + dt; if (u.inf.c > 2.6) { u.inf.c = 0; if (--u.inf.n <= 0) { u.inf = null; G.stat.bunuh++; kejadi(G, 'sembuh', u.x, u.y); sekali(G, 'ifng', 'Interferon-γ mengaktifkan makrofag. Basil di dalamnya hancur.', 'baik'); } } }
      else if (!(u.kurung > 0)) { u.inf.t += dt; u.inf.b = (u.inf.b || 0) + dt * (G.demamT > 0 ? 0.5 : 1); if (u.inf.b > 13 && u.inf.n < 5) { u.inf.b = 0; u.inf.n++; } if (u.inf.t > 34) { matiImun(G, u, 'pecah'); G.kS.dekat(u.x, u.y, 78, s => { if (s.status === 0 && (s.hp -= 42) <= 0) matiSel(G, s, 'pecah'); }); // nekrosis kaseosa
        sekali(G, 'pecahTB', 'Makrofag pecah dan melepas basil TB. Dekatkan sel T CD4 supaya makrofag aktif.', 'bahaya'); continue; } }
    } else { const f = u.inf; f.t += dt; if (f.t > 11) { f.lepas -= dt; if (f.lepas <= 0) { f.lepas = 2.6; if (f.n-- > 0) { tambahKuman(G, 'dengue', u.x + (ac() - 0.5) * 40, u.y + (ac() - 0.5) * 40, { px: u.x, py: u.y }); kejadi(G, 'tunas', u.x, u.y); } } } if (f.t > 22) { matiImun(G, u, 'pecah'); continue; } } }
    if (u.mati) continue;

    // sasaran
    u.tT -= dt; if (u.tT <= 0 && (!u.perintah || u.perintah.t < 8)) { u.tT = 0.3 + ac() * 0.2; u.target = u.bawa ? null : cariSasaran(G, u); }
    const t = u.target; if (t && (t.mati || (t.status === 2 && !t.kuman))) u.target = null;
    let gx = 0, gy = 0, v = D.laju * cepat * (u.inf ? 0.6 : 1);
    if (u.perintah) { const p = u.perintah; p.t -= dt; const dx = p.x - u.x, dy = p.y - u.y, d = Math.hypot(dx, dy); if (d < 16 || p.t <= 0) u.perintah = null; else { gx = dx / d; gy = dy / d; if (d < 90 && u.target) u.perintah = null; } if (u.perintah && u.target && Math.hypot(u.target.x - u.x, u.target.y - u.y) < u.r + 26) u.perintah = null; }
    else if (j === 'dendritik') {
      if (u.bawa) { const l = G.B.limfa, dx = l[0] - u.x, dy = l[1] - u.y, d = Math.hypot(dx, dy); if (d < 20) { matiImun(G, u, 'pulang'); if (G.antigen < 100) { G.antigen = Math.min(100, G.antigen + 50); if (G.antigen >= 100) ujar(G, 'Kelenjar limfe mengenali kumannya. Sel T dan sel B siap dikerahkan.', 'baik'); else ujar(G, 'Satu contoh antigen sampai di kelenjar limfe. Butuh satu lagi.', 'baik'); } else if (G.afinitas < 3) { G.afinitas++; ujar(G, `Maturasi afinitas naik ke tingkat ${G.afinitas}. Sel adaptif makin kuat.`, 'baik'); } kejadi(G, 'antigen', l[0], l[1]); continue; } gx = dx / d; gy = dy / d; v *= 1.25; }
      else if (u.target) { const dx = t.x - u.x, dy = t.y - u.y, d = Math.hypot(dx, dy) || 1; if (d > u.r + (t.r || 10) * 0.6) { gx = dx / d; gy = dy / d; } else { u.contoh += dt; if (u.contoh > 1.8) { u.bawa = true; u.target = null; kejadi(G, 'contoh', u.x, u.y); } } }
      else balikJaga();
    } else if (j === 'b') { // diam dan menembak antibodi
      u.tembak = (u.tembak || 0) - dt * lemah * (1 + 0.15 * (G.T.afinitas || 0)) * (u.kuat > 0 ? 1.35 : 1) * (1 + 0.15 * G.afinitas);
      if (u.tembak <= 0) { let b = 1e12, tt = null; G.kK.dekat(u.x, u.y, D.lihat, (k, d) => { if (k.mati || k.D.tumor || (k.incar || 0) > G.waktu || (k.D.bakteri && k.ops >= 1)) return; if (d < b) { b = d; tt = k; } }); if (!tt && G.L.darah) G.kS.dekat(u.x, u.y, D.lihat, (s, d) => { if (s.inf && !s.ops && (s.incar || 0) < G.waktu && d < b) { b = d; tt = s; } }); if (tt) { tt.incar = G.waktu + 1.6; u.tembak = D.tembak; u.kilat = 0.25; const a = Math.atan2(tt.y - u.y, tt.x - u.x); G.ab.push({ x: u.x + Math.cos(a) * u.r, y: u.y + Math.sin(a) * u.r, px: u.x, py: u.y, t: tt, umur: 2.4, rot: a }); kejadi(G, 'tembak', u.x, u.y); } else u.tembak = 0.25; }
      balikJaga();
    } else if (j === 'cd4' || j === 'treg') { // ikuti kawan atau sinyal
      if (u.target) { const dx = t.x - u.x, dy = t.y - u.y, d = Math.hypot(dx, dy) || 1; if (d > 80) { gx = dx / d; gy = dy / d; } u.jx = u.x; u.jy = u.y; } else if (u.tahan > 0) { u.tahan -= dt; balikJaga(); } else ikutSinyal(0.7);
    } else if (u.target) {
      const dx = t.x - u.x, dy = t.y - u.y, d = Math.hypot(dx, dy) || 1, ko = u.r * 0.82 + (t.r || 10) * 0.75;
      if (d > ko) { gx = dx / d; gy = dy / d; } else { u.jx = u.x; u.jy = u.y; serang(G, u, t, dt, lemah); }
      if (d < ko + 6) v *= 0.35;
    } else if (u.tahan > 0) { u.tahan -= dt; balikJaga(); } else ikutSinyal(0.75);

    if (j === 'neutrofil') { // enzim dan radikal oksigen: kena semua di sekitar
      let ada = false; G.kK.dekat(u.x, u.y, 50, k => { if (k.mati || k.D.virus) return; ada = true; k.hp -= D.dps * (k.j === 'tb' ? 0.12 : k.D.tumor ? 0.3 : k.D.kapsul && k.ops < 0.9 ? 0.3 : 1) * lemah * dt; if (k.fibrin) k.fibrin = Math.max(0, k.fibrin - dt * 0.9); if (k.hp <= 0) matiKuman(G, k, 'enzim'); });
      if (ada) { u.sibuk = 0.4; G.kS.dekat(u.x, u.y, 44, s => { if (s.status === 0 && (s.hp -= 1.5 * dt) <= 0) matiSel(G, s, 'pecah'); }); } else if (u.sibuk > 0) u.sibuk -= dt;
    }
    // kuman melukai sel imun yang menyentuhnya
    G.kK.dekat(u.x, u.y, u.r + 9, k => { if (!k.mati && k.D.bakteri) u.hp -= k.D.dmg * 0.55 * dt; });
    if (u.lelah > 0 && !(u.target && u.target.D && u.target.D.tumor)) u.lelah = Math.max(0, u.lelah - 0.02 * dt);

    const w = Math.min(1, dt * 3.4); u.vx += (gx * v - u.vx) * w; u.vy += (gy * v - u.vy) * w;
    for (const q of G.imun) if (q !== u && !q.mati) { const dx = u.x - q.x, dy = u.y - q.y, m = (u.r + q.r) * 0.98, d = dx * dx + dy * dy; if (d < m * m && d > 0.01) { const e = Math.sqrt(d), f = (m - e) / m * 330 * dt; u.vx += dx / e * f; u.vy += dy / e * f; } }
    u.x = jp(u.x + u.vx * dt, 8, W - 8); u.y = jp(u.y + u.vy * dt, 8, H - 8);
    if (Math.abs(u.vx) + Math.abs(u.vy) > 6) { let da = Math.atan2(u.vy, u.vx) - u.sudut; da = Math.atan2(Math.sin(da), Math.cos(da)); u.sudut += da * Math.min(1, dt * 3); }

    function balikJaga() { const dx = u.jx - u.x, dy = u.jy - u.y, d = Math.hypot(dx, dy); if (d > 22) { gx = dx / d; gy = dy / d; v *= 0.7; } else { gx = Math.sin(G.waktu * 0.6 + u.benih) * 0.1; gy = Math.cos(G.waktu * 0.5 + u.benih) * 0.1; } }
    function ikutSinyal(f) { // kemotaksis: naik ke arah sinyal bahaya
      u.tS -= dt; if (u.tS <= 0 || !u.arah) { u.tS = 0.5; const a = nilaiS(G, u.x + 30, u.y) - nilaiS(G, u.x - 30, u.y), b = nilaiS(G, u.x, u.y + 30) - nilaiS(G, u.x, u.y - 30), m = Math.hypot(a, b); u.arah = m > 0.0006 ? [a / m, b / m] : [0, 0]; }
      gx = u.arah[0] + Math.sin(G.waktu * 0.7 + u.benih) * 0.15; gy = u.arah[1] + Math.cos(G.waktu * 0.6 + u.benih) * 0.15; v *= f; u.jx = u.x; u.jy = u.y;
    }
  }
}

function serang(G, u, t, dt, lemah) {
  const j = u.jenis, ac = G.ac;
  if (j === 'makrofag' || j === 'monosit') {
    if (t.D && t.D.tumor) { u.tam += dt; if (u.tam > 14) { t.tam = 1; sekali(G, 'tam', 'Tumor membajak makrofag (TAM). Sel T CD4 di dekatnya bisa mengembalikannya.', 'bahaya'); } else { t.hp -= 3 * lemah * dt; if (t.hp <= 0) matiKuman(G, t, 'enzim'); } return; }
    u.gigit = (u.gigit || 0) + dt; const jeda = u.aktif > 0 ? 0.35 : 0.5; if (u.gigit < jeda || u.isi.length >= u.D.isi) return; u.gigit = 0;
    if (t.D) { // kuman
      let p = 0.8; if (t.D.kapsul) p = t.ops >= 0.9 ? 0.95 : t.ops > 0 ? 0.4 : 0.2; else if (t.D.virus) p = t.ops ? 1 : 0.3; if (t.fibrin > 0.6) p *= 0.3; if (t.ops >= 0.9) p = Math.max(p, 0.9); if (u.aktif > 0) p = Math.min(1, p * 1.3);
      if (ac() < p * lemah + (lemah < 1 ? 0.1 : 0)) telan(G, u, t); else kejadi(G, 'licin', t.x, t.y);
    } else if (t.jenis === 2 && t.inf) { if (ac() < (t.ops ? 0.8 : 0.4)) { matiSel(G, t, 'telan'); u.isi.push('kuman'); if (u.isi.length === 1) u.cerna = u.D.cerna; u.target = null; } }
    else { t.mati = true; G.I = Math.max(0, G.I - 0.18); u.isi.push('sisa'); if (u.isi.length === 1) u.cerna = u.D.cerna * 0.6; u.target = null; kejadi(G, 'telan', t.x, t.y, 'sisa'); }
  } else if (j === 'neutrofil') {
    u.gigit = (u.gigit || 0) + dt; if (u.gigit < 0.6 || u.isi.length >= 2 || !t.D || t.D.tumor || t.j === 'tb') return; u.gigit = 0;
    const p = t.D.kapsul && t.ops < 0.9 ? 0.1 : t.fibrin > 0.6 ? 0.2 : t.D.virus ? 0.2 : 0.6; if (ac() < p) telan(G, u, t);
  } else { // NK dan CD8: perforin + granzim
    const kuat = (1 + 0.14 * (G.T.sito || 0)) * (u.kuat > 0 ? 1.3 : 1) * lemah * (j === 'cd8' ? 1 + 0.12 * G.afinitas : 1); let d = u.D.dps * kuat; u.kilat = 0.2; u.sibuk = 0.3;
    if (t.D && t.D.tumor) { const lihat = t.mhc || t.ifn > 0; d *= j === 'cd8' ? (lihat ? 1 : 0.06) : lihat ? 0.55 : 1.5; if (j === 'cd8') { d *= 1 - 0.85 * u.lelah; if (G.pd1T <= 0) { u.lelah = Math.min(1, u.lelah + 0.04 * dt); if (u.lelah > 0.6) sekali(G, 'lelah', 'Sel T mulai kelelahan karena PD-L1. Pakai anti-PD-1.', 'bahaya'); } } t.hp -= d * dt; if (t.hp <= 0) { if (j === 'cd8') G.sunting = Math.min(0.3, G.sunting + 0.005); matiKuman(G, t, 'rapi'); u.target = null; } }
    else if (t.D) { t.hp -= d * 1.5 * dt; if (t.hp <= 0) { matiImun(G, t, 'rapi'); kejadi(G, 'apoptosis', t.x, t.y); u.target = null; G.stat.bunuh++; } } // monosit/makrofag terinfeksi
    else { t.hp -= d * dt; if (t.hp <= 0) { matiSel(G, t, 'rapi'); u.target = null; G.stat.bunuh++; } }
  }
}
function telan(G, u, k) {
  if (k.j === 'tb' && u.jenis === 'makrofag') { matiKuman(G, k, 'telan'); G.stat.bunuh--; if (u.inf) u.inf.n = Math.min(5, u.inf.n + 1); else u.inf = { j: 'tb', t: 0, n: 1 }; if (!(u.aktif > 0)) sekali(G, 'tbMasuk', 'Basil TB ditelan, tapi masih hidup di dalam makrofag.', 'bahaya'); u.target = null; return; }
  if (k.j === 'dengue' && !k.ops && !u.inf && G.ac() < (k.ade ? 0.9 : 0.35)) { u.inf = { j: 'dengue', t: 0, lepas: 0, n: 4 }; k.mati = true; kejadi(G, 'infeksi', u.x, u.y); u.target = null; return; }
  matiKuman(G, k, 'telan'); u.isi.push('kuman'); if (u.isi.length === 1) u.cerna = u.D.cerna; u.target = null;
}

function langkahAb(G, dt) {
  for (const a of G.ab) {
    a.px = a.x; a.py = a.y; a.umur -= dt; const t = a.t; if (a.umur <= 0 || t.mati || t.status === 2) { a.mati = true; continue; }
    const dx = t.x - a.x, dy = t.y - a.y, d = Math.hypot(dx, dy) || 1, v = 290 * dt; a.rot = Math.atan2(dy, dx);
    if (d < v + (t.r || 8)) { a.mati = true; if (t.D && t.D.virus) matiKuman(G, t, 'netral'); else { t.ops = 1; if (t.D) { t.hp -= 2; if (t.hp <= 0) matiKuman(G, t, 'lisis'); } kejadi(G, 'tempel', t.x, t.y); } } else { a.x += dx / d * v; a.y += dy / d * v; }
  }
}

// ---------------------------------------------------------------------------
// Tanda vital
// ---------------------------------------------------------------------------
function hitungVital(G, dt) {
  const L = G.L; let hidup = 0; for (const s of G.sel) hidup += s.status === 0 ? (s.inf ? 0.5 : 1) : s.status === 3 ? s.t * 0.7 : 0; const f = hidup / G.n0; G.fraksi = f; let v = (f - L.ambang) / (1 - L.ambang);
  if (L.id === 'pneumonia') { let c = 0; for (const a of G.B.alveoli) c += a.cair; c /= G.B.alveoli.length; v = 1 - c * 1.05 - (1 - f) * 0.75; }
  else if (L.id === 'dengue') { const bocor = (G.infImun || 0) * 0.12 + Math.max(0, G.I - 36) * 0.03 + (G.kritisT > 0 ? 0.45 : 0); G.bocor = bocor; G.plasma = jp(G.plasma + ((bocor < 0.3 && G.I < 38 ? 0.4 : 0) - bocor) * dt, 0, 100); v = G.plasma / 100 - (1 - f) * 0.3; }
  else if (L.id === 'sepsis') { const tuju = 1 - Math.max(0, G.I - 28) / 55 - (1 - f) * 0.6 + (G.vasoT > 0 ? 0.3 : 0); G.map = jp(G.map + jp(tuju - G.map, -0.055, 0.045) * dt * 1.2, 0, 1); v = G.map; if (v < 0.5) sekali(G, 'syok', 'MAP di bawah 65 mmHg. Turunkan radang atau pakai vasopresor.', 'bahaya'); }
  else if (L.id === 'kanker') v -= G.meta * 0.12;
  v = jp(v, 0, 1); G.vital += (v - G.vital) * Math.min(1, dt * 3); if (v <= 0 && G.vital < 0.01) G.vital = 0;
}

if (typeof module !== 'undefined') module.exports = {};
