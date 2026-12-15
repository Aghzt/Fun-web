'use strict';
// Kapal: jaring (lambung, tiang, layar berrune, bendera) dan fisika berlayar di atas ombak.

// Ombak Gerstner: arah (rad), panjang gelombang (m), amplitudo (m). Sama dengan shader.
const OMBAK = [
  { a: 0.35, L: 62, A: 0.85 },
  { a: -0.55, L: 36, A: 0.5 },
  { a: 1.25, L: 21, A: 0.28 },
  { a: 2.3, L: 12.5, A: 0.15 },
  { a: -1.9, L: 7.3, A: 0.08 },
];
const OMBAK_Q = 0.55;
const OMBAK_U = new Float32Array(OMBAK.length * 4);
OMBAK.forEach((w, i) => { OMBAK_U.set([Math.cos(w.a), Math.sin(w.a), 2 * Math.PI / w.L, w.A], i * 4); });
function tinggiOmbak(x, z, t) {
  const att = jepit(-tinggi(x, z) / 10, 0.22, 1);
  let y = 0;
  for (const w of OMBAK) {
    const k = 2 * Math.PI / w.L, om = Math.sqrt(9.8 * k);
    y += w.A * att * Math.sin(k * (Math.cos(w.a) * x + Math.sin(w.a) * z) - om * t);
  }
  return y;
}

// ---------------------------------------------------------------------------
// Jaring kapal (lokal: +z = haluan, +y = atas, garis air di y = 0)
// ---------------------------------------------------------------------------
function jaringKapal(g) {
  const J = new Jaring(), L = 26, W = 3.9, NS = 20;
  const lebar = u => u >= 0 ? W * Math.pow(Math.max(0, 1 - Math.pow(u, 1.8)), 0.55) : W * (1 - 0.3 * u * u);
  const lunas = u => -2.3 + Math.max(0, u - 0.45) * 3.4 + Math.max(0, -u - 0.75) * 1.6;
  const pagar = u => 2.3 + 0.9 * u * u + (u > 0.6 ? (u - 0.6) * 2.4 : 0);
  const geladak = u => pagar(u) - 0.95;
  const PROF = [[0, -1], [0.42, -0.86], [0.78, -0.5], [0.97, 0.0], [1.0, 0.45], [0.95, 1.0]];
  const P = (i, j, s) => {
    const u = -1 + 2 * i / NS, f = PROF[j];
    return [s * f[0] * lebar(u), lerp(lunas(u), pagar(u), (f[1] + 1) / 2), u * L / 2];
  };
  const kayu = warna(g.lambung), kayuG = kali(warna(g.lambung), 0.62), cat = warna(g.cat), emas = warna('#d8b25a');
  for (let i = 0; i < NS; i++) for (let j = 0; j < PROF.length - 1; j++) for (const s of [-1, 1]) {
    const a = P(i, j, s), b = P(i + 1, j, s), c = P(i + 1, j + 1, s), d = P(i, j + 1, s);
    const ym = (a[1] + c[1]) / 2;
    let col = ym < 0.1 ? kayuG : (j === PROF.length - 2 ? cat : kayu);
    if (j === 3 && i % 2 === 0) col = kali(kayu, 0.93);
    J.segiempat(a, b, c, d, col);
  }
  // garis emas di bawah pagar
  for (let i = 0; i < NS; i++) for (const s of [-1, 1]) {
    const a = P(i, 4, s), b = P(i + 1, 4, s);
    const o = (p) => [p[0] * 1.012, p[1] + 0.05, p[2]], o2 = (p) => [p[0] * 1.012, p[1] + 0.22, p[2]];
    J.segiempat(o(a), o(b), o2(b), o2(a), emas);
  }
  // geladak
  const papan = warna('#c49a66'), papan2 = warna('#b48a58');
  for (let i = 0; i < NS; i++) {
    const u0 = -1 + 2 * i / NS, u1 = -1 + 2 * (i + 1) / NS;
    const w0 = lebar(u0) * 0.97, w1 = lebar(u1) * 0.97, y0 = geladak(u0), y1 = geladak(u1);
    J.segiempat([-w0, y0, u0 * L / 2], [w0, y0, u0 * L / 2], [w1, y1, u1 * L / 2], [-w1, y1, u1 * L / 2], i % 2 ? papan : papan2);
  }
  // buritan (transom) dengan jendela kabin
  const t0 = PROF.map((_, j) => P(0, j, 1)), t1 = PROF.map((_, j) => P(0, j, -1)), pusat = [0, 0.6, -L / 2];
  for (let j = 0; j < PROF.length - 1; j++) { J.segitiga(pusat, t0[j], t0[j + 1], kayu); J.segitiga(pusat, t1[j + 1], t1[j], kayu); }
  for (const x of [-1.6, 0, 1.6]) J.kotak(m4model([x, 1.5, -L / 2 - 0.06], 0), 0.7, 0.8, 0.1, warna('#e8b860'));
  // kastil buritan & haluan
  const yb = geladak(-0.8), wb = lebar(-0.8) * 0.94 * 2;
  J.kotak(m4model([0, yb, -9.6], 0), wb, 2.3, 7, kayu);
  J.kotak(m4model([0, yb + 2.3, -9.6], 0), wb + 0.15, 0.18, 7.1, papan);
  for (let z = -12.8; z <= -6.4; z += 0.8) for (const s of [-1, 1]) J.kotak(m4model([s * wb / 2, yb + 2.4, z], 0), 0.15, 0.7, 0.15, kayuG);
  J.kotak(m4model([0, yb, -6.08], 0), 1.2, 1.9, 0.1, warna('#4a3a33'));
  for (const x of [-2, 2]) J.kotak(m4model([x, yb + 1.1, -6.08], 0), 0.7, 0.6, 0.1, warna('#e8b860'));
  J.bola([0, yb + 3.9, -13.2], 0.35, warna('#ffcf6b'), { seg: 6, cincin: 4, bahan: 1, uv: [0.3, 0] });
  J.tabung([0, yb + 2.4, -13.2], [0, yb + 3.6, -13.2], 0.06, 0.06, 4, kayuG);
  const yh = geladak(0.78);
  J.kotak(m4model([0, yh, 9.4], 0), lebar(0.72) * 1.7, 1.1, 2.6, kayu);
  // meriam & lubangnya
  for (const z of [-3.5, 0, 3.5]) for (const s of [-1, 1]) {
    const u = z / (L / 2), w = lebar(u), y = geladak(u) + 0.45;
    J.kotak(m4model([s * w * 1.0, y - 0.05, z], 0), 0.12, 0.85, 1.0, warna('#3a2a22'));
    J.tabung([s * (w - 0.6), y + 0.38, z], [s * (w + 0.75), y + 0.38, z], 0.24, 0.19, 6, warna('#2f2d31'), { tutup: true });
  }
  // tiang, palang, layar
  const layar = warna(g.layar), layarG = kali(warna(g.layar), 0.93), tali = warna('#4d3b2c'), tiangW = warna('#7a5838');
  const TIANG = [{ z: 7.2, h: 15 }, { z: 0.6, h: 19.5 }, { z: -9.2, h: 11, alas: yb + 2.3 }];
  const puncak = [];
  TIANG.forEach((T, k) => {
    const y0 = T.alas || geladak(T.z / (L / 2)), y1 = y0 + T.h;
    J.tabung([0, y0 - 0.3, T.z], [0, y1, T.z], 0.32, 0.17, 7, tiangW);
    puncak.push([0, y1, T.z]);
    if (k < 2) {
      // dua layar persegi bertingkat
      const s1 = { atas: y0 + T.h * 0.52, bawah: y0 + 2.6, wA: k ? 9.6 : 8.2, wB: k ? 11 : 9.4 };
      const s2 = { atas: y0 + T.h * 0.9, bawah: s1.atas + 0.5, wA: k ? 6.4 : 5.4, wB: k ? 9 : 7.8 };
      for (const [n, S] of [[0, s1], [1, s2]]) {
        J.tabung([-S.wA / 2 - 0.4, S.atas, T.z + 0.35], [S.wA / 2 + 0.4, S.atas, T.z + 0.35], 0.14, 0.14, 5, tiangW);
        layarPersegi(J, T.z + 0.45, S.atas - 0.15, S.bawah, S.wA, S.wB, k ? 1.9 : 1.6, n === 0 && k === 1 && g.rune ? 0 : 2, n ? layarG : layar);
      }
      J.tabung([-s1.wB / 2 - 0.3, s1.bawah, T.z + 0.3], [s1.wB / 2 + 0.3, s1.bawah, T.z + 0.3], 0.11, 0.11, 5, tiangW);
      // keranjang pengintai di tiang utama
      if (k === 1) { const yk = y0 + T.h * 0.74; J.tabung([0, yk, T.z], [0, yk + 0.9, T.z], 1.1, 1.2, 8, kayu, { tutup: true }); }
    } else {
      // layar gaff (depan-belakang) di tiang belakang
      const yA = y0 + T.h * 0.85, yB = y0 + 1.2, zB = -14.5, n = 6, m = 4;
      const f = (u, v) => [Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, v * 1.1)) * 0.9, lerp(lerp(yA, yA - 1.2, u), yB, v), lerp(T.z - 0.3, zB, u)];
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
        const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [a / n, b / m]);
        for (const k of [0, 1, 2, 0, 2, 3]) titikKain(J, f, q[k][0], q[k][1], layarG);
      }
      J.tabung([0, yB, T.z], [0, yB - 0.2, zB - 0.6], 0.12, 0.1, 5, tiangW);
    }
  });
  // cucur haluan & layar jib
  const ujung = [0, pagar(1) + 2.6, L / 2 + 7.5];
  J.tabung([0, pagar(1) - 0.4, L / 2 - 1.5], ujung, 0.28, 0.12, 6, tiangW);
  const pF = puncak[0], nJ = 5;
  const top = [pF[0], pF[1] - 1.2, pF[2] + 0.4], bawahD = [0, pagar(0.6) + 1.4, L / 2 - 2.2], bawahU = [0, ujung[1] - 0.3, ujung[2] - 0.6];
  const fj = (u, v) => { const p = tambah(top, tambah(kali(kurang(bawahU, top), u), kali(kurang(bawahD, top), v))); p[0] += Math.sin(Math.PI * Math.min(1, u + v)) * (u + v) * 0.9; return p; };
  for (let i = 0; i < nJ; i++) for (let j = 0; j < nJ - i; j++) {
    const T3 = (a, b, c) => { for (const [x, y] of [a, b, c]) titikKain(J, fj, x / nJ, y / nJ, layarG); };
    T3([i, j], [i + 1, j], [i, j + 1]);
    if (j < nJ - i - 1) T3([i + 1, j], [i + 1, j + 1], [i, j + 1]);
  }
  // tali-temali
  const t = (a, b) => J.tabung(a, b, 0.05, 0.05, 3, tali, { bahan: 6 });
  t(puncak[0], ujung); t(puncak[1], [0, puncak[0][1] * 0.8, puncak[0][2]]); t(puncak[2], [0, puncak[1][1] * 0.72, puncak[1][2]]);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const T = TIANG[k], u = T.z / (L / 2), w = lebar(u) * 0.98, yr = pagar(u) + (k === 2 ? 1.4 : 0);
    for (const dz of [-1.6, -0.4, 0.8]) t([0, puncak[k][1] * 0.97, T.z], [s * w, yr, T.z + dz - 1]);
  }
  // bendera di puncak tiang utama
  bendera(J, puncak[1], 2.6, g.bendera[0], g.bendera[1]);
  return J.data();
}
// titik kain dengan normal halus (dari turunan permukaan) dan uv tanpa rune
function titikKain(J, f, u, v, col) {
  const e = 0.01, du = kurang(f(u + e, v), f(u - e, v)), dv = kurang(f(u, v + e), f(u, v - e));
  J.titik(f(u, v), satuan(silang(dv, du)), col, [2 + u, v], 2);
}
function layarPersegi(J, z0, yA, yB, wA, wB, gembung, bahanUV, col) {
  const n = 7, m = 5;
  const p = (u, v) => {
    const w = lerp(wA, wB, v);
    return [(u - 0.5) * w, lerp(yA, yB, v), z0 + gembung * Math.sin(Math.PI * u) * Math.sin(Math.PI * (0.12 + 0.88 * v)) * (0.6 + 0.4 * v)];
  };
  // normal halus dari turunan permukaan supaya kain tidak tampak bersegi
  const nor = (u, v) => { const e = 0.01, du = kurang(p(u + e, v), p(u - e, v)), dv = kurang(p(u, v + e), p(u, v - e)); return satuan(silang(dv, du)); };
  const o = bahanUV;          // 0 = pakai rune, 2 = tanpa rune (uv digeser)
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => ({ p: p(a / n, b / m), n: nor(a / n, b / m), uv: [o + a / n, b / m] }));
    for (const k of [0, 1, 2, 0, 2, 3]) J.titik(q[k].p, q[k].n, col, q[k].uv, 2);
  }
}

// ---------------------------------------------------------------------------
// Fisika
// ---------------------------------------------------------------------------
const KECEPATAN_LAYAR = [0, 5, 9.5, 14];
class Kapal {
  constructor(m, x, z, yaw) {
    this.m = m; this.x = x; this.z = z; this.yaw = yaw; this.v = 0; this.y = 0; this.pitch = 0; this.roll = 0;
    this.layar = 0; this.kemudi = 0; this.kandas = 0; this.jejak = []; this.tJejak = 0;
  }
  maju() { return [Math.sin(this.yaw), Math.cos(this.yaw)]; }
  update(dt, t, angin) {
    const [fx, fz] = this.maju();
    // angin dari belakang = lebih cepat
    const searah = fx * angin[0] + fz * angin[1];
    const faktor = 0.8 + 0.3 * (searah * 0.5 + 0.5);
    const target = KECEPATAN_LAYAR[this.layar] * faktor;
    this.v += (target - this.v) * Math.min(1, dt * (target > this.v ? 0.35 : 0.6));
    const putar = this.kemudi * 0.42 * Math.min(1, 0.25 + Math.abs(this.v) / 6);
    this.yaw -= putar * dt;
    let nx = this.x + fx * this.v * dt, nz = this.z + fz * this.v * dt;
    // kandas: periksa haluan, tengah, kiri-kanan
    this.kandas = Math.max(0, this.kandas - dt);
    const sisi = [fz, -fx];
    const cek = [[11, 0], [5, 3.2], [5, -3.2], [-8, 3.2], [-8, -3.2], [0, 0]];
    for (const [a, b] of cek) {
      const px = nx + fx * a + sisi[0] * b, pz = nz + fz * a + sisi[1] * b, h = tinggi(px, pz);
      if (h > -1.4) {
        const e = 2, gx = tinggi(px + e, pz) - tinggi(px - e, pz), gz = tinggi(px, pz + e) - tinggi(px, pz - e), gl = Math.hypot(gx, gz) || 1;
        const dorong = Math.min(0.6, (h + 1.4) * 0.12 + 0.05);
        nx -= gx / gl * dorong; nz -= gz / gl * dorong;
        this.v *= Math.max(0, 1 - dt * 2.5);
        if (Math.abs(this.v) > 1.2 || a > 0) this.kandas = 1.2;
      }
    }
    this.x = jepit(nx, -UK + 30, UK - 30); this.z = jepit(nz, -UK + 30, UK - 30);
    // mengapung di atas ombak
    const hb = tinggiOmbak(this.x + fx * 10, this.z + fz * 10, t), hs = tinggiOmbak(this.x - fx * 10, this.z - fz * 10, t);
    const hk = tinggiOmbak(this.x + sisi[0] * 3.5, this.z + sisi[1] * 3.5, t), hn = tinggiOmbak(this.x - sisi[0] * 3.5, this.z - sisi[1] * 3.5, t);
    const yT = (hb + hs + hk + hn) / 4 - 0.15, pT = Math.atan2(hb - hs, 20) * 0.8, rT = Math.atan2(hk - hn, 7) * 0.7 + this.kemudi * this.v * 0.006;
    const k = Math.min(1, dt * 4);
    this.y += (yT - this.y) * k; this.pitch += (pT - this.pitch) * k; this.roll += (rT - this.roll) * k;
    // jejak buih dari buritan
    this.tJejak -= dt;
    if (this.tJejak <= 0 && Math.abs(this.v) > 0.6) {
      this.tJejak = 0.32;
      this.jejak.unshift({ x: this.x - fx * 11, z: this.z - fz * 11, t });
      if (this.jejak.length > 16) this.jejak.pop();
    }
  }
  matriks() { return m4model([this.x, this.y, this.z], this.yaw, this.pitch, this.roll); }
}
// kapal lain yang berlayar di rute
class KapalNPC extends Kapal {
  constructor(m, rute, v, mulai) { super(m, rute[0][0], rute[0][1], 0); this.rute = rute; this.vRute = v; this.i = 1; this.layar = 2; Object.assign(this, mulai || {}); }
  update(dt, t, angin) {
    const [tx, tz] = this.rute[this.i];
    if (Math.hypot(tx - this.x, tz - this.z) < 30) this.i = (this.i + 1) % this.rute.length;
    const ingin = Math.atan2(tx - this.x, tz - this.z);
    let d = ingin - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    this.kemudi = jepit(-d * 1.5, -1, 1);
    super.update(dt, t, angin);
  }
}
