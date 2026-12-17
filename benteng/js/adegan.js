'use strict';
// Adegan pratinjau: istana Payung Hitam diserang pasukan Istana Badai Neon.
// Tanah + parit + sungai, istana bertembok dengan kubah pelindung, bangunan ekonomi, pasukan, dan efek sihir.

const H0 = 4;             // tinggi dataran istana
const PETA_UK = 400;      // setengah ukuran dunia
const R_TEMBOK = 40;
const KUBAH = { p: [0, H0, -4], r: 17 };
const jalanX = z => 14 * Math.sin((z - 60) * 0.013);

function tinggiAsli(x, z) {
  const r = Math.hypot(x, z);
  let h = 1.4 + (fbm(x * 0.011 + 3, z * 0.011 + 7, 4) - 0.5) * 5.5;
  const db = Math.hypot(x - 105, z + 100); h += 22 * Math.exp(-db * db / (2 * 45 * 45));
  const dk = Math.hypot(x + 125, z + 95); h += 15 * Math.exp(-dk * dk / (2 * 38 * 38));
  h += Math.max(0, -z - 170) * 0.32 * (0.6 + 0.8 * fbm(x * 0.008, z * 0.008, 3));
  h += Math.max(0, Math.abs(x) - 230) * 0.2 * (0.5 + fbm(x * 0.01, z * 0.01, 3));
  h = lerp(h, H0, 1 - halus(43, 48, r));
  h = lerp(h, -2.6, 1 - halus(3.2, 4.8, Math.abs(r - 53)));
  if (x < -45) {
    const zc = 8 * Math.sin(x * 0.03) + 6 * Math.sin(x * 0.011 + 1);
    h = lerp(h, -2.4, (1 - halus(5.5, 9, Math.abs(z - zc))) * halus(-45, -58, x));
  }
  return h;
}
function tinggiTanah(x, z) {
  let h = tinggiAsli(x, z);
  if (z > 56) {   // jalan aspal: ratakan ke tinggi di garis tengahnya
    const xr = jalanX(z), w = (1 - halus(4, 8, Math.abs(x - xr))) * halus(56, 64, z);
    if (w > 0) h = lerp(h, Math.max(0.6, tinggiAsli(xr, z)), w);
  }
  return h;
}
const diLadang = (x, z) => x > -112 && x < -62 && z > 22 && z < 96;

function warnaTanah(x, z, h, ny) {
  const r = Math.hypot(x, z), n1 = fbm(x * 0.05, z * 0.05, 3), n2 = vnoise(x * 0.25, z * 0.25);
  let c = campur(warna('#6a9843'), warna('#8fb052'), n1);
  c = campur(c, warna('#aaa65c'), halus(0.55, 0.75, fbm(x * 0.012 + 9, z * 0.012, 3)) * 0.6);
  const lumpur = halus(0.42, 0.72, fbm(x * 0.045 + 3, z * 0.045, 3)) * (1 - halus(50, 70, Math.abs(x))) * halus(58, 66, z) * (1 - halus(105, 125, z));
  c = campur(c, warna('#7d6a4e'), lumpur * 0.8);
  if (diLadang(x, z)) c = campur(warna('#7a5a3a'), warna('#6a4e32'), n2);
  c = campur(c, warna('#8a857c'), halus(0.86, 0.68, ny));
  c = campur(c, warna('#9c978d'), halus(12, 22, h) * 0.65);
  if (h > -0.5) c = campur(c, warna('#c4b485'), halus(1.1, 0.25, h));
  else c = campur(warna('#6b6a52'), warna('#4e5a48'), halus(-0.3, -2.4, h));
  if (r < 42) {
    const batu = campur(warna('#a49c8e'), warna('#b8af9e'), n2);
    c = campur(batu, c, halus(37, 41.5, r) * 0.8);
    if (Math.abs(x) < 3.2 && z > -4) c = campur(c, warna('#7e776d'), 0.7);
  }
  return kali(c, 0.92 + 0.16 * vnoise(x * 0.9, z * 0.9));
}

function jaringTanah(gl) {
  const N = 230, pet = u => PETA_UK * u * (0.3 + 0.7 * u * u);
  const data = new Float32Array((N + 1) * (N + 1) * LANGKAH), idx = new Uint32Array(N * N * 6);
  let k = 0;
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const x = pet(i / N * 2 - 1), z = pet(j / N * 2 - 1), h = tinggiTanah(x, z), e = 0.7;
    const n = satuan([tinggiTanah(x - e, z) - tinggiTanah(x + e, z), 2 * e, tinggiTanah(x, z - e) - tinggiTanah(x, z + e)]);
    const c = warnaTanah(x, z, h, n[1]);
    data.set([x, h, z, n[0], n[1], n[2], c[0], c[1], c[2], 0, 0, 0], k); k += LANGKAH;
  }
  k = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1;
    idx.set([a, c, b, b, c, d], k); k += 6;
  }
  return buatVAO(gl, data, idx);
}

function teksturPeta(gl) {
  const S = 256, px = new Uint8Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const x = (i + 0.5) / S * 2 * PETA_UK - PETA_UK, z = (j + 0.5) / S * 2 * PETA_UK - PETA_UK;
    px[j * S + i] = jepit(Math.round((tinggiTanah(x, z) + 6) / 40 * 255), 0, 255);
  }
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, S, S, 0, gl.RED, gl.UNSIGNED_BYTE, px);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}

// ---------------------------------------------------------------------------
// Bangunan & alam
// ---------------------------------------------------------------------------
const BATU = '#8e8a84', BATU2 = '#7a7670', ATAP = '#3c4a5e';
function pohonCemara(J, x, z, s, r) {
  const y = tinggiTanah(x, z);
  tab(J, [x, y - 0.3, z], [x, y + 2.2 * s, z], 0.28 * s, 0.2 * s, '#4f3a28', 5);
  const daun = campur(warna('#2f5a34'), warna('#3f6e3a'), r());
  for (let i = 0; i < 4; i++) {
    const y0 = y + (1.4 + i * 1.7) * s, rr = (2.6 - i * 0.55) * s;
    tab(J, [x, y0, z], [x, y0 + 2.6 * s, z], rr, 0.05, campur(daun, [0.1, 0.15, 0.08], i * 0.1), 7, { bahan: 3, uv: [0, 0.15 + i * 0.12] });
  }
}
function pohonRindang(J, x, z, s, r, lentera) {
  const y = tinggiTanah(x, z);
  tab(J, [x, y - 0.3, z], [x + 0.3 * s, y + 3.4 * s, z], 0.4 * s, 0.26 * s, '#5a4330', 6);
  const daun = campur(warna('#4f8a3a'), warna('#78a845'), r());
  for (let i = 0; i < 4; i++) {
    const a = r() * 6.28, d = (i === 0 ? 0 : 1.5) * s;
    bol(J, [x + Math.cos(a) * d, y + (4.4 + r() * 1.2) * s, z + Math.sin(a) * d], (2.1 + r() * 0.6) * s, campur(daun, [0.85, 0.9, 0.5], r() * 0.15), { seg: 8, cincin: 6, kasar: 0.35, sy: 0.85, bahan: 3, uv: [0, 0.35], seed: i + (x | 0), warnaBawah: kali(daun, 0.7) });
  }
  if (lentera) for (let i = 0; i < 5; i++) { const a = r() * 6.28; bol(J, [x + Math.cos(a) * 2 * s, y + (3.6 + r() * 1.5) * s, z + Math.sin(a) * 2 * s], 0.25 * s, '#c79bff', { seg: 6, cincin: 4, bahan: 1, uv: [0.8, 0] }); }
}
function batuBesar(J, x, z, s, r) {
  const y = tinggiTanah(x, z);
  bol(J, [x, y + 0.3 * s, z], 1.6 * s, campur(warna('#8a857c'), warna('#6f6b65'), r()), { seg: 7, cincin: 5, kasar: 0.5, sy: 0.7, seed: (x * 3) | 0 });
}
function merlon(J, a, b, y, tebal, col) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / 1.7);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    kotakDi(J, [lerp(a[0], b[0], t), y, lerp(a[1], b[1], t)], [1.0, 1.25, tebal], col, 0, Math.atan2(b[0] - a[0], b[1] - a[1]) + Math.PI / 2);
  }
}
// segmen tembok dari a ke b (xz), puncak di H0 + tinggi
function dinding(J, a, b, tinggi, tebal, col) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), yaw = Math.atan2(dx, dz);
  const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
  J.kotak(m4model([mx, H0 - 2, mz], yaw), tebal, tinggi + 2, L, W(col));
  kotakDi(J, [mx, H0 + tinggi - 0.02, mz], [tebal - 0.3, 0.06, L], '#6c6862', 0, yaw);
  // merlon di sisi luar, pagar rendah di sisi dalam
  const px = Math.cos(yaw), pz = -Math.sin(yaw), s = (px * mx + pz * mz) > 0 ? 1 : -1;
  const o = (tebal / 2 - 0.3) * s;
  merlon(J, [a[0] + px * o, a[1] + pz * o], [b[0] + px * o, b[1] + pz * o], H0 + tinggi, 0.6, col);
  kotakDi(J, [mx - px * o, H0 + tinggi, mz - pz * o], [0.5, 0.6, L], col, 0, yaw);
  // garis rune di kaki tembok luar
  kotakDi(J, [mx + px * (tebal / 2 + 0.02) * s, H0 + 1.2, mz + pz * (tebal / 2 + 0.02) * s], [0.04, 0.12, L * 0.92], '#9a7bff', 1, yaw, 0, 0, [0.45, 0]);
}
function menaraBulat(J, x, z, r, tinggi, col, opt = {}) {
  const top = H0 + tinggi;
  tab(J, [x, H0 - 2, z], [x, top, z], r * 1.08, r, W(col), 16, { tutup: true });
  tab(J, [x, top - 0.1, z], [x, top + 0.5, z], r + 0.35, r + 0.35, W(BATU2), 16, { tutup: true });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; kotakDi(J, [x + Math.cos(a) * (r + 0.05), top + 0.5, z + Math.sin(a) * (r + 0.05)], [1.0, 1.2, 0.6], col, 0, Math.PI / 2 - a); }
  for (let k = 0; k < 2; k++) { const a = k * 2.2 + 0.6, y = H0 + tinggi * (0.45 + k * 0.25); kotakDi(J, [x + Math.cos(a) * r, y, z + Math.sin(a) * r], [0.5, 1.3, 0.3], '#ffd98a', 8, Math.PI / 2 - a, 0, 0, [0.7, 0]); }
  if (opt.atap) tab(J, [x, top + 0.4, z], [x, top + 0.4 + r * 1.6, z], r + 0.6, 0.05, W(opt.atap), 16);
  return top + 0.5;
}
function rumahModern(J, x, z, yaw, w, d, lantai, col, r) {
  const y = H0, h = lantai * 3.2;
  J.kotak(m4model([x, y - 0.5, z], yaw), w, h + 0.5, d, W(col));
  const m = m4model([x, y, z], yaw);
  for (let f = 0; f < lantai; f++) for (const s of [-1, 1]) {
    const n = Math.max(1, Math.floor(w / 2.4));
    for (let i = 0; i < n; i++) {
      const lx = (i + 0.5) / n * w - w / 2, p = m4titik(m, [lx, 1.0 + f * 3.2, s * (d / 2 + 0.03)]);
      kotakDi(J, p, [1.1, 1.4, 0.08], r() < 0.75 ? '#ffd58a' : '#9fd8ff', 8, yaw, 0, 0, [0.5 + r() * 0.5, 0]);
    }
  }
  const atas = m4titik(m, [0, h, 0]);
  kotakDi(J, atas, [w + 0.3, 0.3, d + 0.3], '#5a5d62', 0, yaw);
  // panel surya-rune miring di atap
  for (let i = 0; i < 2; i++) { const p = m4titik(m, [(i - 0.5) * w * 0.45, h + 0.4, 0]); kotakDi(J, p, [w * 0.4, 0.08, d * 0.7], '#2a3a5a', 10, yaw, 0.0, 0.3); kotakDi(J, tambah(p, [0, 0.1, 0]), [w * 0.4, 0.02, 0.05], '#8fd8ff', 1, yaw, 0, 0.3, [0.35, 0]); }
}
function lampuJalan(J, x, z, y) {
  y = y ?? tinggiTanah(x, z);
  tab(J, [x, y, z], [x, y + 4.6, z], 0.09, 0.07, '#2c2f35', 6);
  tab(J, [x, y + 4.6, z], [x + 0.9, y + 4.8, z], 0.06, 0.05, '#2c2f35', 5);
  kotakDi(J, [x + 0.95, y + 4.55, z], [0.5, 0.18, 0.3], '#ffe7b0', 8, 0, 0, 0, [1.0, 0]);
  return [x + 0.95, y + 4.3, z];
}

// formasi: banyak orang dalam satu jaring (kaki melangkah, fase acak)
function formasi(resep, baris, kolom, jx, jz, seed) {
  const J = new Jaring(), r = acak(seed);
  for (let b = 0; b < baris; b++) for (let k = 0; k < kolom; k++) {
    const o = bangunModel(resep, { jalan: true, fase: r() * 6.28 });
    J.gabung(o, m4model([(k - (kolom - 1) / 2) * jx + (r() - 0.5) * 0.3, 0, -b * jz + (r() - 0.5) * 0.3], (r() - 0.5) * 0.1));
  }
  return J;
}

// ---------------------------------------------------------------------------
// Bangun adegan
// ---------------------------------------------------------------------------
function bangunAdegan(gl) {
  const S = new Jaring(), r = acak(20261217), lampu = [];
  const P = PASUKAN_UMUM.reduce((o, p) => (o[p.id] = p.model, o), {});
  const neon = { baju: '#2a1d45', celana: '#1d1630', zirah: '#6b2bd9', helm: '#3a2266', rune: '#ffd21f' };
  const kita = { baju: '#2a2830', celana: '#1b1a20', zirah: '#3d3a46', helm: '#2f2c38', rune: '#b89bff' };

  // ---- istana: tembok segi delapan, menara, gerbang -----------------------
  const sudut = [], nT = 8;
  for (let i = 0; i < nT; i++) { const a = (i + 0.5) / nT * Math.PI * 2; sudut.push([Math.sin(a) * R_TEMBOK, Math.cos(a) * R_TEMBOK]); }
  const gerbangZ = Math.cos(Math.PI / nT) * R_TEMBOK;
  const puncakMenara = [];
  for (let i = 0; i < nT; i++) {
    const a = sudut[i], b = sudut[(i + 1) % nT];
    if (i === nT - 1) {   // sisi depan (+z): dipotong untuk gerbang
      dinding(S, a, [-5.5, gerbangZ], 9, 3.4, BATU);
      dinding(S, [5.5, gerbangZ], b, 9, 3.4, BATU);
    } else dinding(S, a, b, 9, 3.4, BATU);
  }
  sudut.forEach(([x, z], i) => puncakMenara.push([x, menaraBulat(S, x, z, 4.4, 14, BATU, { atap: i % 2 ? ATAP : null }), z]));
  // gerbang: dua menara + lengkung + jeruji energi
  for (const s of [-1, 1]) puncakMenara.push([s * 7.5, menaraBulat(S, s * 7.5, gerbangZ + 0.6, 3.6, 13, BATU2), gerbangZ + 0.6]);
  kotakDi(S, [0, H0 + 7, gerbangZ], [12, 4.5, 3.6], BATU2);
  merlon(S, [-5.5, gerbangZ + 1.5], [5.5, gerbangZ + 1.5], H0 + 11.5, 0.6, BATU2);
  {
    const C = warna('#c9a8ff');
    for (let i = 0; i < 4; i++) { const x0 = -4 + i * 2, x1 = x0 + 2; S.segiempat([x0, H0, gerbangZ + 1.2], [x1, H0, gerbangZ + 1.2], [x1, H0 + 7, gerbangZ + 1.2], [x0, H0 + 7, gerbangZ + 1.2], C, 7, [[i * 1.6, 0], [i * 1.6 + 1.6, 0], [i * 1.6 + 1.6, 5.6], [i * 1.6, 5.6]]); }
    kotakDi(S, [0, H0 + 6.7, gerbangZ + 1.3], [8.4, 0.3, 0.4], '#d9b45a', 1, 0, 0, 0, [0.6, 0]);
  }
  // jembatan di atas parit
  {
    const z0 = gerbangZ + 1.5, z1 = 61, y1 = tinggiTanah(0, z1) + 0.1, L = z1 - z0, kem = Math.atan2(H0 - y1, L);
    S.kotak(m4model([0, (H0 + y1) / 2 - 0.5, (z0 + z1) / 2], 0, kem), 8, 0.6, L + 0.4, W('#5d5a55'));
    for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) {
      const t = i / 6, z = lerp(z0, z1, t), y = lerp(H0, y1, t);
      tab(S, [s * 3.8, y - 0.2, z], [s * 3.8, y + 1.1, z], 0.1, 0.1, '#2c2f35', 5);
    }
    for (const s of [-1, 1]) tab(S, [s * 3.8, H0 + 1.1, z0], [s * 3.8, y1 + 1.1, z1], 0.07, 0.07, '#9a7bff', 5, { bahan: 1, uv: [0.5, 0] });
    for (const s of [-1, 1]) { tab(S, [s * 3.8, H0 - 3.5, (z0 + z1) / 2], [s * 3.8, H0, (z0 + z1) / 2], 0.6, 0.6, '#5d5a55', 8); }
  }
  // benteng utama: alas batu + menara kaca-baja modern + puncak kristal
  const KX = 0, KZ = -4;
  kotakDi(S, [KX, H0 - 1, KZ], [20, 10.5, 20], BATU2);
  merlon(S, [-9.7, KZ + 9.7], [9.7, KZ + 9.7], H0 + 9.5, 0.6, BATU2); merlon(S, [-9.7, KZ - 9.7], [9.7, KZ - 9.7], H0 + 9.5, 0.6, BATU2);
  merlon(S, [9.7, KZ - 9.7], [9.7, KZ + 9.7], H0 + 9.5, 0.6, BATU2); merlon(S, [-9.7, KZ - 9.7], [-9.7, KZ + 9.7], H0 + 9.5, 0.6, BATU2);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) menaraBulat(S, KX + sx * 10, KZ + sz * 10, 2.2, 12.5, BATU2, { atap: '#2c2a36' });
  {
    const y0 = H0 + 9.5, y1 = y0 + 17;
    kotakDi(S, [KX, y0, KZ], [12, 17, 12], '#2f333b', 10);
    for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const yaw = Math.atan2(nx, nz);
      for (let f = 0; f < 5; f++) for (let i = 0; i < 4; i++) {
        const lx = (i - 1.5) * 2.7, p = m4titik(m4model([KX, 0, KZ], yaw), [lx, y0 + 1.2 + f * 3.2, 6.04]);
        kotakDi(S, p, [2.2, 2.2, 0.08], r() < 0.7 ? '#c9b3ff' : '#ffd58a', 8, yaw, 0, 0, [0.5 + r() * 0.5, 0]);
      }
      for (let f = 0; f <= 5; f++) { const p = m4titik(m4model([KX, 0, KZ], yaw), [0, y0 + f * 3.2 + 0.0, 6.06]); kotakDi(S, p, [12.1, 0.25, 0.1], '#8a8f98', 10, yaw); }
    }
    kotakDi(S, [KX, y1, KZ], [13, 0.8, 13], '#24262c');
    for (const [dx, dz, sx, sz] of [[0, 6.55, 13.2, 0.18], [0, -6.55, 13.2, 0.18], [6.55, 0, 0.18, 13.2], [-6.55, 0, 0.18, 13.2]]) kotakDi(S, [KX + dx, y1 + 0.3, KZ + dz], [sx, 0.16, sz], '#d9b45a', 1, 0, 0, 0, [0.6, 0]);
    tab(S, [KX, y1 + 0.8, KZ], [KX, y1 + 9, KZ], 1.1, 0.25, '#2f333b', 8);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.785; tab(S, [KX + Math.cos(a) * 5, y1 + 0.8, KZ + Math.sin(a) * 5], [KX + Math.cos(a) * 1.2, y1 + 11, KZ + Math.sin(a) * 1.2], 0.25, 0.12, '#3a3e47', 5); }
    lampu.push({ p: [KX, y1 + 15, KZ], r: 55, c: warna('#b48cff'), k: 2.2, tetap: true });
  }
  // kubah pelindung (heksagon energi)
  {
    const C = warna('#9be8ff'), seg = 40, cin = 14, R = KUBAH.r, [cx, cy, cz] = KUBAH.p;
    const T = (i, j) => { const ph = i / seg * Math.PI * 2, th = j / cin * Math.PI / 2; return [cx + Math.cos(ph) * Math.cos(th) * R, cy + Math.sin(th) * R * 1.25, cz + Math.sin(ph) * Math.cos(th) * R]; };
    const U = (i, j) => [i / seg * 2 * Math.PI * R / 2.6, j / cin * R * 1.6 / 2.25];
    for (let j = 0; j < cin; j++) for (let i = 0; i < seg; i++) S.segiempat(T(i, j), T(i, j + 1), T(i + 1, j + 1), T(i + 1, j), C, 7, [U(i, j), U(i, j + 1), U(i + 1, j + 1), U(i + 1, j)]);
  }
  // bangunan di dalam tembok
  rumahModern(S, -22, -14, 0.3, 9, 7, 2, '#e9e3d6', r);
  rumahModern(S, -27, 4, -0.2, 7, 6, 1, '#d9a07a', r);
  rumahModern(S, 22, -18, -0.35, 8, 7, 2, '#dfe3e6', r);
  rumahModern(S, -14, -27, 0.1, 7, 6, 2, '#c7b8a2', r);
  rumahModern(S, 12, -29, -0.15, 8, 6, 1, '#e3d1b0', r);
  // barak (hanggar melengkung)
  {
    const bx = 19, bz = 12, yaw = -0.5, m = m4model([bx, H0, bz], yaw), Lp = 14, Rr = 5;
    for (let i = 0; i < 12; i++) {
      const a0 = i / 12 * Math.PI, a1 = (i + 1) / 12 * Math.PI;
      const p = (a, z) => m4titik(m, [Math.cos(a) * Rr, Math.sin(a) * Rr * 0.9, z]);
      S.segiempat(p(a0, -Lp / 2), p(a1, -Lp / 2), p(a1, Lp / 2), p(a0, Lp / 2), W(i % 2 ? '#5f6b7a' : '#56626f'));
      S.segitiga(m4titik(m, [0, 0, Lp / 2]), p(a0, Lp / 2), p(a1, Lp / 2), W('#8a8f98'));
      S.segitiga(m4titik(m, [0, 0, -Lp / 2]), p(a1, -Lp / 2), p(a0, -Lp / 2), W('#8a8f98'));
    }
    kotakDi(S, m4titik(m, [0, 0, Lp / 2 + 0.05]), [4.4, 3.4, 0.12], '#2a2d33', 0, yaw);
    kotakDi(S, m4titik(m, [0, 3.5, Lp / 2 + 0.08]), [4.6, 0.15, 0.1], '#9a7bff', 1, yaw, 0, 0, [0.6, 0]);
    bendera(S, m4titik(m, [Rr + 0.5, 9, Lp / 2]), 1.3, 2.2, '#26232e', '#d9b45a');
    tab(S, m4titik(m, [Rr + 0.5, -0.2, Lp / 2]), m4titik(m, [Rr + 0.5, 9.2, Lp / 2]), 0.07, 0.07, '#2c2f35', 5);
  }
  // akademi sihir: menara kecil berkubah kaca ungu
  {
    const ax = -21, az = 18;
    tab(S, [ax, H0 - 0.5, az], [ax, H0 + 10, az], 4.2, 3.6, W('#cfc6b8'), 12, { tutup: true });
    S.bola([ax, H0 + 10, az], 3.9, W('#7a5ad0'), { seg: 14, cincin: 8, potong: 0.5, bahan: 10 });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; kotakDi(S, [ax + Math.cos(a) * 3.85, H0 + 5, az + Math.sin(a) * 3.85], [0.9, 2.2, 0.1], '#c9a8ff', 8, Math.PI / 2 - a, 0, 0, [0.8, 0]); }
    cincinRune(S, [ax, H0 + 10.2, az], [0, 1, 0], 4.0, '#c9a8ff', 0.7, 0.18);
  }
  // sumur mana: lingkar batu tegak + kolam bercahaya
  {
    const sx = -9, sz = 22;
    tab(S, [sx, H0 - 0.2, sz], [sx, H0 + 0.6, sz], 3.4, 3.4, W(BATU2), 16, { tutup: false });
    cakram(S, [sx, H0 + 0.45, sz], [0, 1, 0], 3.1, '#a57dff', 18, 1, [0.9, 0]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.3; kotakDi(S, [sx + Math.cos(a) * 4.6, H0, sz + Math.sin(a) * 4.6], [0.9, 2.8 + (i % 2) * 0.7, 0.6], '#6f6b65', 0, -a); kotakDi(S, [sx + Math.cos(a) * 4.92, H0 + 1.6, sz + Math.sin(a) * 4.92], [0.4, 0.4, 0.04], '#c9a8ff', 1, -a + Math.PI / 2, 0, 0, [0.8, 0]); }
    lampu.push({ p: [sx, H0 + 2, sz], r: 16, c: warna('#a57dff'), k: 1.6, tetap: true });
  }
  // pasar beratap kain
  [['#d9563a', 6, 24], ['#e8b23a', 10.5, 20], ['#3a8ad9', 14, 27]].forEach(([c, x, z]) => {
    for (const [dx, dz] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) tab(S, [x + dx, H0, z + dz], [x + dx, H0 + 2.6, z + dz], 0.07, 0.07, '#5a4330', 4);
    S.atap(m4model([x, H0 + 2.6, z], 0.4), 3.6, 3.6, 1.0, W(c));
    kotakDi(S, [x, H0, z], [2.4, 0.9, 1.2], '#8a6a48', 0, 0.4);
  });
  // lampu jalan dari gerbang ke benteng utama
  for (let i = 0; i < 4; i++) { const p = lampuJalan(S, (i % 2 ? 1 : -1) * 3.6, 30 - i * 7.5, H0); if (i < 2) lampu.push({ p, r: 12, c: warna('#ffd79a'), k: 1.0, malam: true }); }
  // pohon kecil di halaman
  for (const [x, z] of [[-30, -6], [28, 4], [-6, -32], [30, -6]]) pohonRindang(S, x, z, 0.6, r, x < 0);
  // pemanah & penembak di atas tembok (pasukan kita)
  const atasTembok = [];
  for (let i = 0; i < nT; i++) {
    const a = sudut[i], b = sudut[(i + 1) % nT];
    for (const t of i === nT - 1 ? [0.15, 0.3, 0.7, 0.85] : [0.33, 0.66]) {
      const x = lerp(a[0], b[0], t), z = lerp(a[1], b[1], t), len = Math.hypot(x, z), ox = x / len, oz = z / len;
      atasTembok.push([x + ox * 0.6, H0 + 9, z + oz * 0.6, Math.atan2(ox, oz)]);
    }
  }
  const resepKita = [{ ...P.penembak, ...kita }, { ...P.pemanah, baju: '#3a3640', celana: '#1b1a20', tudung: '#26232e' }];
  const penembakTembok = [];
  atasTembok.forEach(([x, y, z, yaw], i) => {
    const res = resepKita[i % 2]; S.gabung(bangunModel(res), m4model([x, y, z], yaw));
    penembakTembok.push({ p: [x, y + 1.3, z], panah: i % 2 === 1 });
  });
  // pasukan cadangan di balik gerbang
  for (let i = 0; i < 6; i++) S.gabung(bangunModel({ ...P.perisai, ...kita, rune: '#b89bff' }), m4model([(i % 3 - 1) * 1.6, H0, gerbangZ - 4 - Math.floor(i / 3) * 1.8], 0));
  S.gabung(bangunModel({ ...P.zirah, ...kita, rune: '#b89bff' }), m4model([-4.5, H0, gerbangZ - 9], 0.3));
  S.gabung(bangunModel({ ...P.zirah, ...kita, rune: '#b89bff' }), m4model([4.5, H0, gerbangZ - 9], -0.3));
  S.gabung(bangunModel(P.insinyur), m4model([-14, H0 + 9, 33], 2.6));
  S.gabung(bangunModel(P.medis), m4model([12, H0, 6], 2.4));
  // kapten kita di atas menara gerbang kanan
  const kaptenKita = [7.5, puncakMenara[puncakMenara.length - 1][1], gerbangZ + 0.6];
  S.gabung(bangunModel(ISTANA[0].kapten.model), m4model(kaptenKita, 0.15, 0, 0, 1.15));
  lampu.push({ p: tambah(kaptenKita, [0, 3, 0]), r: 9, c: warna('#a46bff'), k: 1.4, tetap: true });
  // bendera istana di menara
  puncakMenara.forEach(([x, y, z], i) => {
    if (i % 2) return;
    tab(S, [x, y - 0.3, z], [x, y + 6, z], 0.08, 0.08, '#2c2f35', 5);
    bendera(S, [x, y + 5.9, z], 1.6, 2.6, '#26232e', '#d9b45a');
  });
  // turret railgun di menara depan-kiri
  const railTurret = puncakMenara[nT - 1];
  S.gabung(bangunModel({ tipe: 'railgun', badan: '#3a3e47', rune: '#b89bff' }), m4model([railTurret[0], railTurret[1], railTurret[2]], 0.6, 0.15, 0, 0.9));
  // lampu sorot di menara samping
  for (const k of [1, 5]) { const [x, y, z] = puncakMenara[k]; tab(S, [x, y, z], [x, y + 1.6, z], 0.3, 0.2, '#2c2f35', 6); kotakDi(S, [x, y + 1.6, z], [1.2, 0.9, 1.0], '#3a3e47', 0, Math.atan2(x, z)); cakram(S, [x + x / 40 * 0.55, y + 2.05, z + z / 40 * 0.55], [x, 0, z], 0.38, '#fff2c8', 12, 8, [1.0, 0]); }

  // ---- di luar tembok -------------------------------------------------------
  // jalan aspal dengan garis putus-putus
  {
    const A = warna('#3b3d42'), K = warna('#e8c94a');
    for (let z = 60; z < 330; z += 3) {
      const z1 = z + 3, x0 = jalanX(z), x1 = jalanX(z1), y0 = tinggiTanah(x0, z) + 0.06, y1 = tinggiTanah(x1, z1) + 0.06;
      S.segiempat([x0 - 3.6, y0, z], [x0 + 3.6, y0, z], [x1 + 3.6, y1, z1], [x1 - 3.6, y1, z1], A);
      if ((z / 3) % 2 === 0) S.segiempat([x0 - 0.12, y0 + 0.02, z], [x0 + 0.12, y0 + 0.02, z], [x1 + 0.12, y1 + 0.02, z1], [x1 - 0.12, y1 + 0.02, z1], K);
    }
    for (let z = 70; z < 200; z += 22) { const x = jalanX(z), p = lampuJalan(S, x + 5, z); void p; }
  }
  // ladang: gandum, sayur, dan baris kristal mana
  [[-108, -90, 26, 60, '#d8c060', 0], [-86, -64, 26, 60, '#5f9a3a', 0], [-108, -64, 64, 94, '#8a5ad0', 1]].forEach(([x0, x1, z0, z1, c, kr]) => {
    for (let x = x0 + 1; x < x1; x += 1.7) {
      for (let z = z0; z < z1; z += 4) {
        const y = tinggiTanah(x, z + 2);
        if (kr) { if (r() < 0.5) kristalOkta(S, [x, y + 0.5, z + 2], 0.22, 0.5, '#b48cff', 1, 0.55); else kotakDi(S, [x, y - 0.1, z + 2], [0.6, 0.35, 3.6], '#4f7a35'); }
        else kotakDi(S, [x, y - 0.2, z + 2], [0.75, 0.75 + r() * 0.2, 3.7], campur(W(c), [0.3, 0.3, 0.2], r() * 0.25), 3, 0, 0, 0, [0, 0.12]);
      }
    }
  });
  // lumbung & rumah kaca bercahaya
  {
    const y = tinggiTanah(-58, 18);
    kotakDi(S, [-58, y - 0.5, 18], [8, 5.5, 6], '#9a4a35', 0, 0.2);
    S.atap(m4model([-58, y + 5, 18], 0.2), 8.6, 6.6, 3, W('#4a3a32'));
    for (const [gx, gz] of [[-86, 10], [-74, 4]]) {
      const gy = tinggiTanah(gx, gz);
      S.bola([gx, gy - 0.2, gz], 5, W('#bfe8e0'), { seg: 14, cincin: 8, potong: 0.5, bahan: 10 });
      S.bola([gx, gy - 0.2, gz], 4.6, W('#c79bff'), { seg: 10, cincin: 6, potong: 0.5, bahan: 8, uv: [0.4, 0] });
    }
  }
  // turbin mana di bukit
  const turbin = [];
  for (const [x, z] of [[92, -92], [118, -70], [122, -118]]) {
    const y = tinggiTanah(x, z), hub = [x, y + 26, z];
    tab(S, [x, y - 0.5, z], [x, y + 26, z], 0.9, 0.5, '#e8ecef', 10);
    kotakDi(S, [x, y + 25.4, z], [1.5, 1.4, 3.4], '#dfe3e6', 0, 0.9);
    cincinRune(S, [x + Math.sin(0.9) * 0.6, y + 26.1, z + Math.cos(0.9) * 0.6], [Math.sin(0.9), 0, Math.cos(0.9)], 0.9, '#b48cff', 0.9, 0.2);
    turbin.push({ p: [hub[0] + Math.sin(0.9) * 1.9, hub[1], hub[2] + Math.cos(0.9) * 1.9], yaw: 0.9, fase: r() * 6 });
  }
  // tiang listrik mana dari turbin ke istana
  {
    const tiang = [[80, -72], [62, -55], [46, -42]], titikKabel = [];
    for (const [x, z] of tiang) {
      const y = tinggiTanah(x, z);
      tab(S, [x, y - 0.3, z], [x, y + 12, z], 0.45, 0.2, '#6c7078', 4);
      kotakDi(S, [x, y + 11, z], [4, 0.3, 0.3], '#6c7078', 0, Math.atan2(x, z) + Math.PI / 2);
      titikKabel.push([x, y + 11.3, z]);
    }
    titikKabel.push([28, H0 + 14, -30]);
    for (let i = 0; i < titikKabel.length - 1; i++) {
      const a = titikKabel[i], b = titikKabel[i + 1], pts = [];
      for (let k = 0; k <= 8; k++) { const t = k / 8; const p = campur(a, b, t); p[1] -= Math.sin(t * Math.PI) * 2.2; pts.push(p); }
      rantai(S, pts, 0.07, 0.07, '#b48cff', 3, { bahan: 1, uv: [0.3, 0] });
    }
  }
  // pabrik baja di bukit barat
  const cerobong = [];
  {
    const x = -118, z = -86, y = tinggiTanah(x, z);
    kotakDi(S, [x, y - 1, z], [22, 10, 14], '#7a6a5e', 0, 0.3);
    for (let i = 0; i < 4; i++) S.atap(m4model([x - 8 + i * 5.3, y + 9, z], 0.3), 5, 14, 2.4, W('#4a4440'));
    for (const [dx, h] of [[-5, 26], [3, 22]]) {
      const cx = x + dx * Math.cos(0.3), cz = z - dx * Math.sin(0.3) - 9;
      tab(S, [cx, y - 1, cz], [cx, y + h, cz], 1.5, 1.1, '#8a5a45', 10);
      tab(S, [cx, y + h - 1.5, cz], [cx, y + h - 0.8, cz], 1.2, 1.2, '#e8e2d6', 10);
      cerobong.push([cx, y + h + 0.5, cz]);
    }
    kotakDi(S, [x + 9, y + 1, z + 8], [3, 2.2, 0.2], '#ff8a2a', 1, 0.3, 0, 0, [1.0, 0]);
    lampu.push({ p: [x + 9, y + 3, z + 10], r: 22, c: warna('#ff8a2a'), k: 1.4, tetap: true });
  }
  // garis ley bercahaya di tanah
  {
    let x = -320, z = 120;
    const C = warna('#b48cff');
    while (x < -58) {
      const nx = x + 4, nz = z - 1.6 + (fbm(x * 0.05, 3) - 0.5) * 5, ya = tinggiTanah(x, z), yb = tinggiTanah(nx, nz);
      if (ya > 0.3 && yb > 0.3 && r() < 0.8) {
        const w = 0.25 + r() * 0.35;
        S.segiempat([x, ya + 0.08, z - w], [nx, yb + 0.08, nz - w], [nx, yb + 0.08, nz + w], [x, ya + 0.08, z + w], C, 1, [[0.8, 0], [0.8, 0], [0.8, 0], [0.8, 0]]);
      }
      x = nx; z = nz;
    }
  }
  // pohon, semak, batu
  const hindari = (x, z) => {
    const rr = Math.hypot(x, z), h = tinggiTanah(x, z);
    if (rr < 64 || h < 0.6 || diLadang(x, z)) return true;
    if (z > 50 && Math.abs(x - jalanX(z)) < 9) return true;
    if (Math.abs(x) < 80 && z > 50 && z < 150) return true;
    if (Math.hypot(x + 118, z + 86) < 22 || Math.hypot(x + 58, z - 18) < 9 || Math.hypot(x + 80, z - 7) < 12) return true;
    for (const t of [[92, -92], [118, -70], [122, -118]]) if (Math.hypot(x - t[0], z - t[1]) < 6) return true;
    return false;
  };
  for (let i = 0; i < 900; i++) {
    const x = (r() * 2 - 1) * 330, z = (r() * 2 - 1) * 330;
    if (hindari(x, z)) continue;
    const hutan = fbm(x * 0.012 + 40, z * 0.012, 3);
    if (hutan < 0.47 && r() < 0.8) continue;
    const s = 0.8 + r() * 0.6;
    if (tinggiTanah(x, z) > 9 || r() < 0.45) pohonCemara(S, x, z, s, r); else pohonRindang(S, x, z, s, r, r() < 0.08);
  }
  for (let i = 0; i < 70; i++) { const x = (r() * 2 - 1) * 300, z = (r() * 2 - 1) * 300; if (!hindari(x, z)) batuBesar(S, x, z, 0.6 + r() * 1.2, r); }

  // ---- pasukan musuh (statis) ----------------------------------------------
  const tatap = (x, z, tx = 0, tz = 0) => Math.atan2(tx - x, tz - z);
  const penembakMusuh = [];
  for (let i = 0; i < 5; i++) {
    const x = -34 + i * 3.6, z = 72 + (i % 2) * 1.5, y = tinggiTanah(x, z);
    S.gabung(bangunModel({ ...P.penembak, ...neon }), m4model([x, y, z], tatap(x, z, 0, 30)));
    penembakMusuh.push([x + 0.1, y + 1.2, z - 0.6]);
  }
  const penyihir = [];
  const resRantai = ISTANA[3].pasukan[2].model;
  for (const [x, z] of [[24, 73], [30, 76.5], [36.5, 72.5]]) {
    const y = tinggiTanah(x, z), yaw = tatap(x, z, 0, -4);
    S.gabung(bangunModel(resRantai), m4model([x, y, z], yaw));
    penyihir.push({ orb: m4titik(m4model([x, y, z], yaw), [0.38, 2.29, 0.26]), p: [x, y, z] });
  }
  const resPenabuh = ISTANA[3].pasukan[1].model, penabuh = [18, tinggiTanah(18, 90), 90];
  S.gabung(bangunModel(resPenabuh), m4model(penabuh, tatap(18, 90)));
  const mortirPos = [];
  for (const [x, z] of [[52, 100], [-48, 98]]) {
    const y = tinggiTanah(x, z), yaw = tatap(x, z);
    S.gabung(bangunModel({ ...P.mortir, badan: '#3a2a55', rune: '#ffd21f' }), m4model([x, y, z], yaw));
    mortirPos.push(m4titik(m4model([x, y, z], yaw), [0, 0.95 + Math.sin(0.95) * 2.8, -0.5 + Math.cos(0.95) * 2.8]));
    S.gabung(bangunModel({ ...P.insinyur, baju: '#4a2a8a', rompi: '#ffd21f', topi: '#ffd21f' }), m4model([x + 2.2, y, z + 1], yaw + 0.8));
  }
  const railMusuh = { p: [-60, tinggiTanah(-60, 86), 86] };
  railMusuh.yaw = tatap(railMusuh.p[0], railMusuh.p[2], sudut[5][0], sudut[5][1]);
  S.gabung(bangunModel({ ...P.railgun, badan: '#3a2a55', rune: '#ffd21f' }), m4model(railMusuh.p, railMusuh.yaw));
  railMusuh.ujung = m4titik(m4model(railMusuh.p, railMusuh.yaw), [0, 1.44, 2.8]);
  // kapten musuh di panggung melayang (gerak di dinamis)
  // spanduk perang musuh
  for (const [x, z] of [[-8, 104], [40, 112], [-30, 110]]) {
    const y = tinggiTanah(x, z);
    tab(S, [x, y - 0.3, z], [x, y + 7, z], 0.08, 0.08, '#1d1630', 5);
    bendera(S, [x, y + 6.9, z], 2, 2.8, '#6b2bd9', '#ffd21f');
  }

  // ---- unggah statis ----------------------------------------------------------
  const vaoStatis = buatVAO(gl, S.data());
  const vaoTanah = jaringTanah(gl);

  // ---- objek dinamis ----------------------------------------------------------
  const mesh = {};
  const vao = (nama, J) => (mesh[nama] = buatVAO(gl, J.data()));
  vao('formasiPerisai', formasi({ ...P.perisai, ...neon }, 2, 6, 1.45, 1.7, 3));
  vao('formasiTombak', formasi({ ...P.penombak, ...neon, helm: '#ffd21f' }, 2, 5, 1.4, 1.7, 4));
  vao('golem', bangunModel(P.golem));
  vao('truk', bangunModel({ ...P.pendobrak, badan: '#3a2a55', rune: '#ffd21f' }));
  vao('menara', bangunModel({ ...P.menara, badan: '#3a2a55', rune: '#ffd21f', bendera: '#6b2bd9' }));
  vao('pembalap', bangunModel(ISTANA[3].pasukan[0].model));
  vao('drone', bangunModel({ ...P.drone, badan: '#3a3046', aksen: '#6b2bd9', mata: '#ffd21f' }));
  {
    const J = new Jaring();
    silinder(J, [0, -0.5, 0], [0, 0, 0], 3.2, '#2a1d45', 16);
    tab(J, [0, -0.52, 0], [0, -0.3, 0], 3.25, 3.25, '#ffd21f', 24, { bahan: 1, uv: [0.9, 0] });
    tab(J, [0, -0.5, 0], [0, -1.6, 0], 2.2, 0.3, '#6b2bd9', 12, { bahan: 1, uv: [0.6, 0] });
    J.gabung(bangunModel(ISTANA[3].kapten.model), m4model([0, 0, 0], 0, 0, 0, 1.15));
    vao('kaptenMusuh', J);
  }
  {
    const J = new Jaring();
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; J.segiempat([0, 0, 0.1], [Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.1], [Math.cos(a) * 9, Math.sin(a) * 9, 0.3], [Math.cos(a + 0.2) * 9, Math.sin(a + 0.2) * 9, 0.3], W('#eef1f4')); }
    silinder(J, [0, 0, -0.3], [0, 0, 0.6], 0.7, '#dfe3e6', 10);
    vao('baling', J);
  }
  { const J = new Jaring(); J.bola([0, 0, 0], 1, W('#ffffff'), { seg: 10, cincin: 7 }); vao('bola', J); }
  { const J = new Jaring(); tab(J, [0, 0, -1], [0, 0, 1], 1, 1, '#ffffff', 6, { tutup: true }); vao('garis', J); }
  { const J = new Jaring(); J.bola([0, 0, 0], 1, W('#7c7a78'), { seg: 8, cincin: 6, kasar: 0.3 }); vao('asap', J); }
  {
    const J = new Jaring(), n = 40;
    for (let i = 0; i < n; i++) { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2; tab(J, [Math.cos(a0), 0, Math.sin(a0)], [Math.cos(a1), 0, Math.sin(a1)], 0.025, 0.025, '#ffffff', 4); }
    vao('cincin', J);
  }
  const petir = { vao: gl.createVertexArray(), buf: gl.createBuffer(), n: 0, waktu: -1 };
  gl.bindVertexArray(petir.vao); gl.bindBuffer(gl.ARRAY_BUFFER, petir.buf);
  [[0, 3, 0], [1, 3, 3], [2, 3, 6], [3, 2, 9], [4, 1, 11]].forEach(([loc, n, off]) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, LANGKAH * 4, off * 4); });
  gl.bindVertexArray(null);

  const sasaranTembok = [];
  for (const i of [5, 6, 7, 0]) { const a = sudut[i], b = sudut[(i + 1) % nT]; for (const t of [0.25, 0.5, 0.75]) sasaranTembok.push([lerp(a[0], b[0], t), H0 + 6 + r() * 3, lerp(a[1], b[1], t)]); }

  return {
    statis: [vaoStatis, vaoTanah], mesh, petir, lampuTetap: lampu, turbin, cerobong, penembakTembok, penembakMusuh, penyihir, penabuh,
    mortirPos, railMusuh, railTurret, sasaranTembok, kaptenKita, gerbangZ,
  };
}

// ---------------------------------------------------------------------------
// Animasi: posisi objek bergerak, proyektil, petir, ledakan, asap
// ---------------------------------------------------------------------------
function buatAnimasi(A) {
  return function perbarui(t) {
    const obj = [], lampu = [];
    const at = (x, z) => tinggiTanah(x, z);
    // formasi berbaris menuju parit, lalu mengulang
    const lajur = (fase, x0, z0, z1, laju) => { const L = z0 - z1, d = ((t * laju + fase) % L + L) % L; return [x0, z0 - d]; };
    { const [x, z] = lajur(0, 6, 104, 66, 1.3); obj.push({ m: 'formasiPerisai', M: m4model([x, at(x, z), z], Math.PI), gerak: 1 }); }
    { const [x, z] = lajur(9, -6, 112, 70, 1.3); obj.push({ m: 'formasiTombak', M: m4model([x, at(x, z), z], Math.PI), gerak: 1 }); }
    { const [x, z] = lajur(0, 44, 112, 68, 0.9); const g = Math.sin(t * 2.2); obj.push({ m: 'golem', M: m4model([x, at(x, z) + Math.abs(g) * 0.15, z], Math.PI - 0.5, 0, g * 0.06, 1.25) }); }
    { const [x0, z] = lajur(5, 0, 170, 62, 3.2); const x = jalanX(z) + x0; obj.push({ m: 'truk', M: m4model([x, at(x, z), z], Math.PI + Math.atan(14 * 0.013 * Math.cos((z - 60) * 0.013)) * -1) }); }
    { const [x, z] = lajur(0, -42, 104, 64, 0.8); obj.push({ m: 'menara', M: m4model([x, at(x, z), z], Math.PI - 0.15) }); }
    for (let i = 0; i < 3; i++) {
      const a = t * 0.55 + i * 2.1, x = 40 + Math.cos(a) * 18, z = 92 + Math.sin(a) * 9;
      const yaw = Math.atan2(-Math.sin(a) * 18, Math.cos(a) * 9);
      obj.push({ m: 'pembalap', M: m4model([x, at(x, z), z], yaw, 0, -0.28) });
    }
    for (let i = 0; i < 4; i++) {
      const a = t * 0.4 + i * 1.57, x = -14 + i * 9 + Math.cos(a) * 4, z = 44 + Math.sin(a * 1.3) * 5 + (i % 2) * 6, y = H0 + 18 + Math.sin(t * 1.7 + i) * 1.2;
      obj.push({ m: 'drone', M: m4model([x, y, z], Math.PI + Math.sin(a) * 0.3, 0.1, Math.sin(t * 1.3 + i) * 0.1, 1.6) });
      if (i === 1) A.droneSasaran = [x, y, z];
    }
    { const x = -36, z = 120, y = at(x, z) + 4 + Math.sin(t * 1.1) * 0.6; obj.push({ m: 'kaptenMusuh', M: m4model([x, y, z], Math.atan2(36, -124)) }); lampu.push({ p: [x, y - 1, z], r: 14, c: warna('#ffd21f'), k: 1.2 }); }
    for (const tb of A.turbin) obj.push({ m: 'baling', M: m4kali(m4model(tb.p, tb.yaw), rotZ(t * 0.9 + tb.fase)) });
    // kristal melayang di puncak benteng utama
    { const y = H0 + 9.5 + 17 + 15 + Math.sin(t * 1.3) * 0.6; obj.push({ m: 'bola', M: m4kali(m4model([0, y, -4], t * 0.8), skalaM(1.3, 2.4, 1.3)), emis: 1.0, tint: warna('#b48cff'), tanpaBayang: false }); obj.push({ m: 'cincin', M: m4model([0, y, -4], t * 0.6, 0.4 + Math.sin(t) * 0.2, 0, 3.4), emis: 0.9, tint: warna('#d9b45a') }); obj.push({ m: 'cincin', M: m4model([0, y, -4], -t * 0.9, -0.6, 0.3, 4.6), emis: 0.8, tint: warna('#c9a8ff') }); }
    // aura api hitam kapten kita
    for (let i = 0; i < 7; i++) {
      const a = t * 1.6 + i * 0.9, k = A.kaptenKita, h = ((t * 0.6 + i / 7) % 1);
      obj.push({ m: 'bola', M: m4model([k[0] + Math.cos(a) * 1.2, k[1] + 0.4 + h * 3, k[2] + Math.sin(a) * 1.2], 0, 0, 0, 0.18 * (1 - h)), emis: 0.9, tint: warna('#8a55ff') });
    }
    // asap cerobong pabrik
    for (const c of A.cerobong) for (let i = 0; i < 6; i++) {
      const u = ((t * 0.12 + i / 6) % 1), s = 1.6 + u * 5;
      obj.push({ m: 'asap', M: m4model([c[0] + u * 9, c[1] + u * 16, c[2] - u * 4], u * 3, 0, 0, s * (u < 0.85 ? 1 : (1 - u) / 0.15)), tint: [0.85, 0.83, 0.82] });
    }
    // proyektil: penembak kita -> musuh, penembak musuh -> tembok, mortir -> tembok
    const tembak = (p0, p1, mulai, durasi, lengkung, warnaP, ukuran, garis) => {
      const u = (t - mulai) / durasi; if (u < 0 || u > 1) return u;
      const p = campur(p0, p1, u); p[1] += Math.sin(u * Math.PI) * lengkung;
      const q = campur(p0, p1, Math.min(1, u + 0.02)); q[1] += Math.sin(Math.min(1, u + 0.02) * Math.PI) * lengkung;
      const d = kurang(q, p), yaw = Math.atan2(d[0], d[2]), pitch = Math.atan2(d[1], Math.hypot(d[0], d[2]));
      if (garis) obj.push({ m: 'garis', M: m4kali(m4model(p, yaw, pitch), skalaM(ukuran * 0.25, ukuran * 0.25, ukuran * 1.6)), emis: garis === 'panah' ? 0 : 1.0, tint: warnaP, tanpaBayang: true });
      else obj.push({ m: 'bola', M: m4model(p, 0, 0, 0, ukuran), emis: 1.0, tint: warnaP, tanpaBayang: true });
      return u;
    };
    const ledak = (p, mulai, durasi, warnaL, besar) => {
      const u = (t - mulai) / durasi; if (u < 0 || u > 1) return;
      const s = besar * Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5) * (1 - u * 0.6);
      obj.push({ m: 'bola', M: m4model(p, u * 4, 0, 0, s * (1 - u)), emis: 1.0, tint: warnaL, tanpaBayang: true });
      obj.push({ m: 'asap', M: m4model([p[0], p[1] + u * 3, p[2]], u, 0, 0, s * 0.9), tint: [0.6, 0.58, 0.56] });
      lampu.push({ p, r: besar * 7, c: warnaL, k: 2.5 * (1 - u) });
    };
    A.penembakTembok.forEach((s, i) => {
      const per = 2.6, f = i * 0.37, k = Math.floor((t + f) / per), mulai = k * per - f;
      const rr = acak(k * 31 + i); const tx = -30 + rr() * 70, tz = 68 + rr() * 30;
      const sas = [tx, tinggiTanah(tx, tz) + 1, tz];
      const u = tembak(s.p, sas, mulai, s.panah ? 1.4 : 0.8, s.panah ? 8 : 1.5, s.panah ? warna('#2a2420') : warna('#b89bff'), s.panah ? 0.5 : 0.35, s.panah ? 'panah' : 'mana');
      if (!s.panah && u > 0.98) ledak(sas, mulai + 0.8, 0.35, warna('#b89bff'), 0.9);
    });
    A.penembakMusuh.forEach((p, i) => {
      const per = 2.2, f = i * 0.53, k = Math.floor((t + f) / per), mulai = k * per - f;
      const sas = A.sasaranTembok[(k * 7 + i * 3) % A.sasaranTembok.length];
      tembak(p, sas, mulai, 0.7, 1.2, warna('#ffd21f'), 0.35, 'mana');
      ledak(sas, mulai + 0.7, 0.3, warna('#ffd21f'), 0.8);
    });
    A.mortirPos.forEach((p, i) => {
      const per = 4.5, f = i * 2.2, k = Math.floor((t + f) / per), mulai = k * per - f;
      const sas = A.sasaranTembok[(k * 5 + i * 4 + 2) % A.sasaranTembok.length];
      tembak(p, sas, mulai, 2.2, 28, warna('#ffb347'), 0.6);
      ledak(sas, mulai + 2.2, 0.9, warna('#ff9a3a'), 3.2);
      if (t - mulai < 0.25) lampu.push({ p, r: 12, c: warna('#ffb347'), k: 2 });
    });
    // railgun kita menembak drone, railgun musuh menembak menara
    {
      const per = 3.1, u = (t % per) / per;
      if (u < 0.06 && A.droneSasaran) {
        const a = A.railTurret, b = A.droneSasaran, d = kurang(b, [a[0], a[1] + 1.3, a[2]]), L = panjang(d);
        obj.push({ m: 'garis', M: m4kali(m4model(campur([a[0], a[1] + 1.3, a[2]], b, 0.5), Math.atan2(d[0], d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2]))), skalaM(0.12, 0.12, L / 2)), emis: 1.0, tint: warna('#c9a8ff'), tanpaBayang: true });
        lampu.push({ p: b, r: 14, c: warna('#c9a8ff'), k: 2.5 });
      }
      const u2 = ((t + 1.4) % 4.2) / 4.2;
      if (u2 < 0.05) {
        const a = A.railMusuh.ujung, b = A.sasaranTembok[4], d = kurang(b, a), L = panjang(d);
        obj.push({ m: 'garis', M: m4kali(m4model(campur(a, b, 0.5), Math.atan2(d[0], d[2]), Math.atan2(d[1], Math.hypot(d[0], d[2]))), skalaM(0.1, 0.1, L / 2)), emis: 1.0, tint: warna('#ffe14a'), tanpaBayang: true });
        lampu.push({ p: b, r: 12, c: warna('#ffe14a'), k: 2 });
      }
      if (u2 >= 0.05 && u2 < 0.25) ledak(A.sasaranTembok[4], t - (u2 - 0.05) * 4.2, 0.84, warna('#ffe14a'), 1.6);
    }
    // gelombang suara Penabuh Guntur
    { const u = (t % 3) / 3; obj.push({ m: 'cincin', M: m4model([A.penabuh[0], A.penabuh[1] + 1.0, A.penabuh[2]], 0, 0, 0, 1 + u * 6), emis: 0.9 * (1 - u), tint: warna('#ffd21f'), tanpaBayang: true }); }
    // petir penyihir ke kubah
    const busur = [];
    A.penyihir.forEach((s, i) => {
      const per = 2.4, u = ((t + i * 0.8) % per) / per;
      if (u > 0.4) return;
      const c = KUBAH.p, d = satuan(kurang(s.orb, [c[0], c[1] + 4, c[2]]));
      const hit = [c[0] + d[0] * KUBAH.r, c[1] + Math.max(0.25, d[1]) * KUBAH.r * 1.25, c[2] + d[2] * KUBAH.r];
      busur.push([s.orb, hit, i]);
      A.hit = [hit[0], hit[1], hit[2], u * per];
      lampu.push({ p: campur(s.orb, hit, 0.3), r: 26, c: warna('#fff1a0'), k: 1.6 * (1 - u / 0.4) });
    });
    if (!busur.length && A.hit) A.hit[3] += 1 / 60;
    return { obj, lampu, busur };
  };
}

// matriks bantu
function rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }
function skalaM(x, y, z) { return new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]); }

// geometri petir: garis zig-zag tipis yang dibuat ulang beberapa kali per detik
function jaringPetir(busur, t) {
  const J = new Jaring(), C = warna('#fff4b8'), kunci = Math.floor(t * 14);
  for (const [a, b, i] of busur) {
    const r = acak(kunci * 13 + i * 101), n = 12, d = kurang(b, a), L = panjang(d);
    const u = satuan(silang(d, [0, 1, 0])), v = satuan(silang(d, u));
    const pts = [a];
    for (let k = 1; k < n; k++) { const t2 = k / n, j = Math.sin(t2 * Math.PI) * L * 0.06; pts.push(tambah(campur(a, b, t2), tambah(kali(u, (r() - 0.5) * 2 * j), kali(v, (r() - 0.5) * 2 * j)))); }
    pts.push(b);
    for (let k = 0; k < n; k++) J.tabung(pts[k], pts[k + 1], 0.13, 0.13, 3, C, { bahan: 1, uv: [1.0, 0] });
    const cab = pts[4 + (kunci % 4)], arah = tambah(cab, [(r() - 0.5) * 6, -2 - r() * 3, (r() - 0.5) * 6]);
    J.tabung(cab, campur(cab, arah, 0.5), 0.08, 0.08, 3, C, { bahan: 1, uv: [0.9, 0] });
    J.tabung(campur(cab, arah, 0.5), arah, 0.08, 0.04, 3, C, { bahan: 1, uv: [0.9, 0] });
  }
  return J.data();
}
