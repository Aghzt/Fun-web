'use strict';
// Dunia: pulau-pulau (peta tinggi), warna tanah, pepohonan, bangunan, pulau melayang.

const UK = 1000;                 // setengah lebar dunia (m)
const DASAR = -28;               // dasar laut

const PULAU = [
  { id: 'asal', nama: 'Pelabuhan Asal', x: 0, z: 150, r: 112, puncak: 26, seed: 1, rumput: '#8fb457', rumput2: '#6c9842', batu: '#9b8f7d', info: 'Pelabuhan rumah. Aman, ada dermaga & mercusuar.' },
  { id: 'karang', nama: 'Benteng Karang Merah', x: 340, z: -170, r: 138, puncak: 40, seed: 2, rumput: '#a9ad5e', rumput2: '#8d9548', batu: '#a9765f', datar: 21, info: 'Benteng musuh di atas bukit. Meriamnya mengarah ke laut.' },
  { id: 'kristal', nama: 'Pulau Kristal Ungu', x: -330, z: -270, r: 118, puncak: 52, seed: 3, rumput: '#8f9f78', rumput2: '#76866a', batu: '#8b7aa6', info: 'Kristal sihir tumbuh dari tanah. Bercahaya ungu.' },
  { id: 'batu', nama: 'Batu Bisu', x: -430, z: 250, r: 92, puncak: 62, seed: 4, rumput: '#9aa882', rumput2: '#7f8e6b', batu: '#958f86', tajam: true, info: 'Tebing batu dan lingkaran monolit kuno berrune.' },
  { id: 'lentera', nama: 'Hutan Lentera', x: 420, z: 330, r: 150, puncak: 36, seed: 5, rumput: '#6a9a4a', rumput2: '#4f7f3c', batu: '#8a8272', info: 'Hutan lebat. Lentera menggantung di pohon-pohonnya.' },
  { id: 'kabut', nama: 'Teluk Kabut', x: 40, z: -540, r: 128, puncak: 34, seed: 6, rumput: '#a3b394', rumput2: '#869a7c', batu: '#8c9291', info: 'Selalu berkabut. Ada bangkai kapal tua di pantainya.' },
  // pulau karang kecil (rintangan)
  { id: 'k1', kecil: true, x: 150, z: -40, r: 20, puncak: 9, seed: 11, rumput: '#9aa870', rumput2: '#86955f', batu: '#958a7c' },
  { id: 'k2', kecil: true, x: -170, z: 230, r: 24, puncak: 11, seed: 12, rumput: '#9aa870', rumput2: '#86955f', batu: '#958a7c' },
  { id: 'k3', kecil: true, x: 220, z: 120, r: 16, puncak: 8, seed: 13, rumput: '#9aa870', rumput2: '#86955f', batu: '#958a7c' },
  { id: 'k4', kecil: true, x: -40, z: -300, r: 22, puncak: 14, seed: 14, rumput: '#9aa870', rumput2: '#86955f', batu: '#958a7c', tajam: true },
  { id: 'k5', kecil: true, x: 560, z: 20, r: 26, puncak: 12, seed: 15, rumput: '#9aa870', rumput2: '#86955f', batu: '#958a7c' },
];
const LANGIT = { nama: 'Pulau Langit', x: -150, z: -70, y: 88, r: 38, info: 'Pulau melayang. Air terjunnya jatuh ke laut.' };

// ---------------------------------------------------------------------------
// Peta tinggi
// ---------------------------------------------------------------------------
function profilPulau(P, x, z) {
  const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz);
  if (d > P.r * 1.75) return DASAR;
  const a = Math.atan2(dz, dx);
  const R = P.r * (0.78 + 0.44 * fbm(Math.cos(a) * 1.7 + P.seed * 13.1, Math.sin(a) * 1.7 + P.seed * 7.3, 3));
  const t = 1 - d / R;
  const n = fbm(x * 0.013 + P.seed * 31, z * 0.013 - P.seed * 17, 4);
  let y = DASAR + 30.5 * halus(-0.38, 0.12, t);
  const tg = halus(0.07, 1, t);
  if (P.tajam) {
    const rid = 1 - Math.abs(2 * fbm(x * 0.022 + P.seed, z * 0.022 - P.seed, 4) - 1);
    y += P.puncak * Math.pow(tg, 0.9) * (0.45 + 0.55 * n + 0.45 * rid) + 6 * halus(0.05, 0.16, t) * n;
  }
  else y += P.puncak * Math.pow(tg, 1.3) * (0.6 + 0.75 * n);
  if (P.datar) { const k = halus(0.35, 0.55, t); y = lerp(y, Math.max(P.datar, Math.min(y, P.datar + 2)), k); }
  return y;
}
function tinggiTepat(x, z) {
  let y = DASAR + (fbm(x * 0.004, z * 0.004, 2) - 0.5) * 6;
  for (const P of PULAU) { const h = profilPulau(P, x, z); if (h > y) y = h; }
  return y;
}
// cache peta (4 m per sel) untuk pertanyaan cepat
const PETA_N = 512;
let PETA = null;
function bangunPeta() {
  PETA = new Float32Array(PETA_N * PETA_N);
  const s = UK * 2 / PETA_N;
  for (let j = 0; j < PETA_N; j++) for (let i = 0; i < PETA_N; i++) PETA[j * PETA_N + i] = tinggiTepat(-UK + (i + 0.5) * s, -UK + (j + 0.5) * s);
}
function tinggi(x, z) {
  const s = UK * 2 / PETA_N, fx = (x + UK) / s - 0.5, fz = (z + UK) / s - 0.5;
  const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
  const g = (a, b) => PETA[jepit(b, 0, PETA_N - 1) * PETA_N + jepit(a, 0, PETA_N - 1)];
  return lerp(lerp(g(i, j), g(i + 1, j), u), lerp(g(i, j + 1), g(i + 1, j + 1), u), v);
}
function teksturPeta(gl) {
  const b = new Uint8Array(PETA_N * PETA_N);
  for (let k = 0; k < b.length; k++) b[k] = jepit(Math.round((PETA[k] + 30) / 40 * 255), 0, 255);
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, PETA_N, PETA_N, 0, gl.RED, gl.UNSIGNED_BYTE, b);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
function normalTanah(x, z, e = 1.5) {
  const hx = tinggiTepat(x + e, z) - tinggiTepat(x - e, z), hz = tinggiTepat(x, z + e) - tinggiTepat(x, z - e);
  return satuan([-hx, 2 * e, -hz]);
}

// ---------------------------------------------------------------------------
// Jaring tanah per pulau (berindeks)
// ---------------------------------------------------------------------------
const W_PASIR = warna('#ecdcaa'), W_PASIR_B = warna('#cfc195'), W_PASIR_DLM = warna('#a99f80');
function warnaTanah(P, x, z, y, n) {
  const rumput = warna(P.rumput), rumput2 = warna(P.rumput2), batu = warna(P.batu);
  const no = fbm(x * 0.05 + P.seed, z * 0.05, 3), no2 = vnoise(x * 0.18, z * 0.18);
  let c;
  if (y < 0.6) c = campur(W_PASIR_DLM, W_PASIR_B, halus(-3, 0.6, y));
  else if (y < 2.6 + no * 1.6) c = campur(W_PASIR_B, W_PASIR, halus(0.6, 1.6, y));
  else {
    c = campur(rumput, rumput2, halus(0.35, 0.65, no));
    c = campur(W_PASIR, c, halus(2.6, 4.5, y - no * 1.6));
    if (P.id === 'kristal') c = campur(c, warna('#a497c4'), halus(0.6, 0.75, no2) * 0.5);
    if (P.id === 'karang') c = campur(c, warna('#c99a62'), halus(0.55, 0.8, no) * 0.6);
    if (P.id === 'lentera') c = campur(c, warna('#3f6b34'), halus(0.5, 0.7, no2) * 0.4);
  }
  const curam = halus(0.86, 0.66, n[1]);
  const tinggiBatu = P.puncak ? halus(P.puncak * 0.62, P.puncak * 0.9, y + no * 6) * 0.8 : 0;
  // batu berlapis (strata) supaya tebing tidak polos
  const lapis = 0.5 + 0.5 * Math.sin(y * 0.9 + no * 5);
  const cBatu = campur(campur(batu, kali(batu, 0.8), no2), campur(batu, [0.78, 0.72, 0.62], 0.35), lapis * 0.6);
  c = campur(c, cBatu, jepit(Math.max(curam, tinggiBatu) * (y > 1.5 ? 1 : 0.4), 0, 1));
  return c;
}
function jaringTanah(P) {
  const g = P.kecil ? 2.2 : 3.4, R = P.r * 1.42;
  const n = Math.ceil(R * 2 / g) + 1, x0 = P.x - R, z0 = P.z - R;
  const ver = new Float32Array(n * n * LANGKAH), ys = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) ys[j * n + i] = tinggiTepat(x0 + i * g, z0 + j * g);
  const Y = (i, j) => ys[jepit(j, 0, n - 1) * n + jepit(i, 0, n - 1)];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = x0 + i * g, z = z0 + j * g, k = j * n + i, y = ys[k];
    const nr = satuan([Y(i - 1, j) - Y(i + 1, j), 2 * g, Y(i, j - 1) - Y(i, j + 1)]), c = warnaTanah(P, x, z, y, nr);
    ver.set([x, y, z, nr[0], nr[1], nr[2], c[0], c[1], c[2], 0, 0, 0], k * LANGKAH);
  }
  const ind = [];
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
    const a = j * n + i, b = a + n, c = a + 1, d = b + 1;
    if (Math.max(ys[a], ys[b], ys[c], ys[d]) < -5) continue;
    ind.push(a, b, c, c, b, d);
  }
  return { ver, ind: new Uint32Array(ind) };
}
function normalCepat(x, z, e = 3) {
  const hx = tinggi(x + e, z) - tinggi(x - e, z), hz = tinggi(x, z + e) - tinggi(x, z - e);
  return satuan([-hx, 2 * e, -hz]);
}

// ---------------------------------------------------------------------------
// Tumbuhan & benda
// ---------------------------------------------------------------------------
function pohonKelapa(J, x, y, z, rnd, skala = 1) {
  const tinggiB = (7 + rnd() * 4) * skala, cond = rnd() * Math.PI * 2, miring = 0.12 + rnd() * 0.25;
  const pts = [];
  for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push([x + Math.cos(cond) * miring * tinggiB * t * t, y - 0.4 + tinggiB * t, z + Math.sin(cond) * miring * tinggiB * t * t]); }
  const batang = warna('#8a6d4e'), batang2 = warna('#a8896a');
  for (let i = 0; i < 6; i++) J.tabung(pts[i], pts[i + 1], 0.38 * skala * (1 - i * 0.07), 0.38 * skala * (1 - (i + 1) * 0.07), 6, i % 2 ? batang : batang2, { bahan: 5, uv: [0, i / 6 * 0.4], uv1: [0, (i + 1) / 6 * 0.4] });
  const puncak = pts[6], nDaun = 8 + Math.floor(rnd() * 3);
  const d1 = warna('#3f7a34'), d2 = warna('#8dbb57'), d3 = warna('#b5c46a');
  for (let k = 0; k < nDaun; k++) {
    const a = k / nDaun * Math.PI * 2 + rnd() * 0.4, L = (4.4 + rnd() * 1.8) * skala, angkat = 0.5 + rnd() * 0.8;
    const dir = [Math.cos(a), 0, Math.sin(a)], sisi = [-Math.sin(a), 0, Math.cos(a)];
    const seg = 7, tua = rnd() < 0.2;
    const pusatD = t => [puncak[0] + dir[0] * L * t, puncak[1] + Math.sin(t * Math.PI * 0.55) * angkat * skala - t * t * 2.8 * skala, puncak[2] + dir[2] * L * t];
    // tulang daun
    for (let s = 0; s < seg; s++) {
      const t0 = s / seg, t1 = (s + 1) / seg, c0 = pusatD(t0), c1 = pusatD(t1);
      J.tabung(c0, c1, 0.06 * skala, 0.04 * skala, 3, warna('#6f7f3a'), { bahan: 5, uv: [0, 0.5 + t0 * 0.8], uv1: [0, 0.5 + t1 * 0.8] });
      // anak daun: helai tipis miring ke bawah di kiri & kanan
      for (const sd of [-1, 1]) for (const f of [0.15, 0.6]) {
        const t = lerp(t0, t1, f), c = pusatD(t), w = (Math.sin(Math.PI * Math.min(1, t * 1.1 + 0.08)) * 1.25 + 0.15) * skala;
        const ujung = [c[0] + sisi[0] * w * sd + dir[0] * w * 0.45, c[1] - w * 0.55, c[2] + sisi[2] * w * sd + dir[2] * w * 0.45];
        const pangkal2 = pusatD(Math.min(1, t + 0.09));
        const col = tua ? campur(warna('#a99a52'), d3, rnd() * 0.5) : campur(campur(d1, d2, t * 0.9), d3, rnd() * 0.25);
        const bob = 0.5 + t * 0.8;
        J.segitiga(c, ujung, pangkal2, col, 5, [[0, bob], [0, bob + 0.2], [0, bob]]);
      }
    }
  }
  // buah kelapa
  for (let k = 0; k < 3; k++) { const a = rnd() * 6.28; J.bola([puncak[0] + Math.cos(a) * 0.4, puncak[1] - 0.4, puncak[2] + Math.sin(a) * 0.4], 0.28 * skala, warna('#6b5a2e'), { seg: 5, cincin: 4, bahan: 5, uv: [0, 0.4] }); }
}
function pohonRindang(J, x, y, z, rnd, pal, skala = 1, lentera = false) {
  const h = (4.5 + rnd() * 3) * skala, top = [x, y + h, z];
  J.tabung([x, y - 0.5, z], top, 0.45 * skala, 0.28 * skala, 6, warna('#6e5440'), { bahan: 5, uv: [0, 0], uv1: [0, 0.2] });
  const n = 3 + Math.floor(rnd() * 3);
  for (let k = 0; k < n; k++) {
    const a = rnd() * 6.28, r = (k === 0 ? 0 : 1.4 + rnd()) * skala;
    const c = [x + Math.cos(a) * r, y + h + (rnd() * 1.6 - 0.3) * skala, z + Math.sin(a) * r];
    const col = campur(warna(pal[0]), warna(pal[1]), rnd());
    J.bola(c, (2.2 + rnd() * 1.3) * skala, col, { seg: 8, cincin: 6, kasar: 0.35, seed: (rnd() * 1000) | 0, warnaBawah: kali(col, 0.7), sy: 0.85, bahan: 5, uv: [0, 0.35] });
  }
  if (lentera) {
    for (let k = 0; k < 3; k++) {
      const a = rnd() * 6.28, r = (2.2 + rnd() * 1.2) * skala, c = [x + Math.cos(a) * r, y + h - 1.6 * skala - rnd(), z + Math.sin(a) * r];
      J.tabung([c[0], c[1] + 1.2, c[2]], [c[0], c[1] + 0.35, c[2]], 0.03, 0.03, 3, warna('#3a2f28'));
      J.bola(c, 0.42, warna(rnd() < 0.5 ? '#ffb347' : '#ffd36e'), { seg: 6, cincin: 4, bahan: 1, uv: [0.9, 0] });
    }
  }
}
function pohonCemara(J, x, y, z, rnd, skala = 1) {
  const h = (8 + rnd() * 4) * skala;
  J.tabung([x, y - 0.5, z], [x, y + h * 0.3, z], 0.35 * skala, 0.25 * skala, 5, warna('#5e4838'));
  const c1 = warna('#3f6a4a'), c2 = warna('#5f8a62');
  for (let k = 0; k < 3; k++) {
    const b = y + h * (0.22 + k * 0.24), r = (2.8 - k * 0.7) * skala;
    J.tabung([x, b, z], [x, b + h * 0.38, z], r, 0.05, 7, campur(c1, c2, k / 3), { tutup: false, bahan: 5, uv: [0, 0.15 + k * 0.1], uv1: [0, 0.3 + k * 0.1] });
    J.tabung([x, b, z], [x, b - 0.01, z], r, 0.01, 7, kali(c1, 0.8));
  }
}
function batuBesar(J, x, y, z, r, rnd, col) {
  J.bola([x, y + r * 0.2, z], r, col, { seg: 7, cincin: 5, kasar: 0.5, sy: 0.65 + rnd() * 0.3, seed: (rnd() * 999) | 0, warnaBawah: kali(col, 0.75) });
}
function semak(J, x, y, z, rnd, pal) {
  const col = campur(warna(pal[0]), warna(pal[1]), rnd());
  J.bola([x, y + 0.3, z], 0.9 + rnd() * 0.7, col, { seg: 6, cincin: 4, kasar: 0.4, sy: 0.7, seed: (rnd() * 999) | 0, bahan: 5, uv: [0, 0.1] });
  if (rnd() < 0.35) for (let k = 0; k < 4; k++) J.bola([x + (rnd() - 0.5) * 1.6, y + 0.9 + rnd() * 0.3, z + (rnd() - 0.5) * 1.6], 0.16, warna(['#f2c94c', '#ef8fa8', '#ffffff', '#b98cf0'][(rnd() * 4) | 0]), { seg: 4, cincin: 3 });
}
function kristal(J, x, y, z, rnd, skala = 1, warnaK = '#b48cff') {
  const n = 3 + Math.floor(rnd() * 4);
  for (let k = 0; k < n; k++) {
    const a = rnd() * 6.28, mir = k === 0 ? 0.05 : 0.25 + rnd() * 0.35, L = (k === 0 ? 5 : 2 + rnd() * 3) * skala, r = (k === 0 ? 0.9 : 0.4 + rnd() * 0.4) * skala;
    const b = [x + Math.cos(a) * (k ? 0.8 : 0) * skala, y - 0.5, z + Math.sin(a) * (k ? 0.8 : 0) * skala];
    const ax = satuan([Math.cos(a) * mir, 1, Math.sin(a) * mir]), t = tambah(b, kali(ax, L)), u = tambah(b, kali(ax, L + r * 1.6));
    const col = campur(warna(warnaK), warna('#efe2ff'), rnd() * 0.4);
    J.tabung(b, t, r, r * 0.9, 6, col, { bahan: 1, uv: [0.55, 0] });
    J.tabung(t, u, r * 0.9, 0.0, 6, campur(col, [1, 1, 1], 0.4), { bahan: 1, uv: [0.75, 0] });
  }
}

// ---------------------------------------------------------------------------
// Bangunan
// ---------------------------------------------------------------------------
function rumah(J, x, y, z, rot, rnd, dinding = '#efe4cf', atap = '#c4553f') {
  const w = 5 + rnd() * 2, d = 4 + rnd() * 2, h = 3.2 + rnd();
  const m = m4model([x, y - 0.6, z], rot);
  J.kotak(m, w, h + 0.6, d, warna(dinding));
  J.atap(m4model(m4titik(m, [0, h + 0.6, 0]), rot), w + 0.8, d + 0.8, 2.2, warna(atap));
  // pintu & jendela (gelap)
  const gelap = warna('#4a3a33');
  J.kotak(m4model(m4titik(m, [0, 0.6, d / 2 + 0.02]), rot), 1, 1.9, 0.1, gelap);
  J.kotak(m4model(m4titik(m, [w * 0.3, 2, d / 2 + 0.02]), rot), 0.8, 0.8, 0.1, warna('#ffd98a'), 1);
  J.kotak(m4model(m4titik(m, [-w * 0.3, 2, d / 2 + 0.02]), rot), 0.8, 0.8, 0.1, warna('#5b6f86'));
}
function mercusuar(J, x, y, z) {
  const putih = warna('#f1ece2'), merah = warna('#c4483f');
  for (let i = 0; i < 5; i++) J.tabung([x, y - 1 + i * 3.4, z], [x, y - 1 + (i + 1) * 3.4, z], 2.4 - i * 0.28, 2.4 - (i + 1) * 0.28, 10, i % 2 ? merah : putih);
  const t = y - 1 + 17;
  J.tabung([x, t, z], [x, t + 0.4, z], 2.2, 2.2, 10, warna('#4a4440'), { tutup: true });
  J.tabung([x, t + 0.4, z], [x, t + 2.4, z], 1.1, 1.1, 8, warna('#ffe39a'), { bahan: 1, uv: [0.9, 0] });
  J.tabung([x, t + 2.4, z], [x, t + 4.2, z], 1.6, 0.0, 8, merah, { tutup: true });
}
function dermaga(J, x, y, z, rot, panjang) {
  const kayu = warna('#9a7550'), kayu2 = warna('#b48d62');
  for (let i = 0; i < panjang; i += 1.2) {
    const p = m4titik(m4model([x, 0, z], rot), [0, 0, i]);
    J.kotak(m4model([p[0], y, p[2]], rot), 4.4, 0.25, 1.1, (i / 1.2) % 2 ? kayu : kayu2);
  }
  for (let i = 0; i <= panjang; i += 4) for (const s of [-2, 2]) {
    const p = m4titik(m4model([x, 0, z], rot), [s, 0, i]);
    J.tabung([p[0], -6, p[2]], [p[0], y + 0.9, p[2]], 0.22, 0.22, 5, warna('#6e5238'));
  }
}
function peti(J, x, y, z, rnd) { J.kotak(m4model([x, y, z], rnd() * 6), 1.2, 1.1, 1.2, warna(rnd() < 0.5 ? '#a37a4e' : '#8b6540')); }
function bendera(J, tiang, tinggiT, warna1, warna2, sisiX = 0) {
  J.tabung(tiang, tambah(tiang, [0, tinggiT, 0]), 0.12, 0.1, 5, warna('#5a4a3c'));
  const nx = 7, ny = 4, L = 3.2, H = 2;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const p = (a, b) => [tiang[0] + sisiX, tiang[1] + tinggiT - 0.2 - b / ny * H, tiang[2] - a / nx * L];
    const uv = (a, b) => [a / nx, b / ny];
    const col = j === 1 || j === 2 ? warna(warna2) : warna(warna1);
    J.segiempat(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), col, 4, [uv(i, j), uv(i + 1, j), uv(i + 1, j + 1), uv(i, j + 1)]);
  }
}
function benteng(J, cx, cy, cz, rnd) {
  const dinding = warna('#c9b79a'), dinding2 = warna('#b19f84'), atapM = warna('#9c3f34'), S = 26;
  // tembok keliling
  for (const [ax, az, rot, L] of [[0, -S, 0, S * 2], [0, S, 0, S * 2], [-S, 0, Math.PI / 2, S * 2], [S, 0, Math.PI / 2, S * 2]]) {
    const m = m4model([cx + ax, cy - 1, cz + az], rot);
    J.kotak(m, L, 7, 2.4, dinding);
    for (let i = -L / 2 + 1.5; i < L / 2; i += 3) J.kotak(m4model(m4titik(m, [i, 7, 0]), rot), 1.5, 1.2, 2.4, dinding2);
  }
  // menara sudut
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const x = cx + sx * S, z = cz + sz * S;
    J.tabung([x, cy - 2, z], [x, cy + 10, z], 4, 3.6, 10, dinding);
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.28; J.kotak(m4model([x + Math.cos(a) * 3.3, cy + 10, z + Math.sin(a) * 3.3], a), 1.3, 1.2, 1, dinding2); }
    J.tabung([x, cy + 10, z], [x, cy + 10.05, z], 3.6, 0.01, 10, dinding2);
    bendera(J, [x, cy + 10, z], 5, '#b8312f', '#f2d16b');
  }
  // bangunan inti
  const mk = m4model([cx, cy - 1, cz], 0.2);
  J.kotak(mk, 18, 11, 14, dinding);
  J.atap(m4model(m4titik(mk, [0, 11, 0]), 0.2), 19.5, 15.5, 5, atapM);
  J.tabung(m4titik(mk, [6, 0, 4]), m4titik(mk, [6, 18, 4]), 2.6, 2.4, 8, dinding2);
  J.tabung(m4titik(mk, [6, 18, 4]), m4titik(mk, [6, 23, 4]), 3.2, 0, 8, atapM, { tutup: true });
  // meriam di tembok
  for (const [ax, az, a] of [[-12, -S - 1.4, Math.PI], [12, -S - 1.4, Math.PI], [S + 1.4, -10, Math.PI / 2], [S + 1.4, 10, Math.PI / 2], [-S - 1.4, 8, -Math.PI / 2], [0, S + 1.4, 0]]) {
    const p = [cx + ax, cy + 6.5, cz + az], d = [Math.sin(a), 0, Math.cos(a)];
    J.tabung(tambah(p, kali(d, -1.2)), tambah(p, kali(d, 2)), 0.5, 0.38, 7, warna('#3d3a3c'), { tutup: true });
  }
}
function monolit(J, cx, cy, cz, rnd) {
  const batu = warna('#8d8a84'), rune = warna('#7fe0ff');
  for (let k = 0; k < 9; k++) {
    const a = k / 9 * 6.28, x = cx + Math.cos(a) * 15, z = cz + Math.sin(a) * 15, y = tinggiTepat(x, z);
    const h = 7 + rnd() * 4, m = m4model([x, y - 1.5, z], -a + Math.PI / 2, (rnd() - 0.5) * 0.12, (rnd() - 0.5) * 0.12);
    J.kotak(m, 2.4, h, 1.4, campur(batu, warna('#a29d93'), rnd()));
    for (let r = 0; r < 3; r++) J.kotak(m4model(m4titik(m, [0, h * (0.45 + r * 0.15), 0.72]), -a + Math.PI / 2), 0.6, 0.5, 0.1, rune, 1);
  }
  // batu altar
  J.kotak(m4model([cx, cy - 0.5, cz], 0.3), 5, 1.4, 3, warna('#7d7a74'));
  J.bola([cx, cy + 2.4, cz], 0.9, rune, { seg: 8, cincin: 6, bahan: 1, uv: [1, 0] });
}
function bangkaiKapal(J, x, y, z, rot) {
  const m = m4model([x, y - 0.8, z], rot, 0.25, 0.5), kayu = warna('#6d5440'), kayu2 = warna('#87684d');
  for (let i = -7; i <= 7; i += 1.5) {
    const lebar = 3.6 * Math.sqrt(1 - (i / 8.2) ** 2);
    for (const s of [-1, 1]) J.kotak(m4model(m4titik(m, [s * lebar, 0, i]), rot, 0.25, 0.5 + s * 0.25), 0.4, 2.6 + (i % 3 === 0 ? 1.2 : 0), 1.3, (i * 2) % 3 ? kayu : kayu2);
  }
  J.tabung(m4titik(m, [0, 0, 0]), m4titik(m, [1.5, 9, -2]), 0.28, 0.2, 6, kayu);
}
function rumahPanggung(J, x, y, z, rot) {
  const m = m4model([x, y + 1.6, z], rot);
  for (const [a, b] of [[-2, -1.6], [2, -1.6], [-2, 1.6], [2, 1.6]]) { const p = m4titik(m, [a, 0, b]); J.tabung([p[0], y - 3, p[2]], p, 0.16, 0.16, 5, warna('#6e5238')); }
  J.kotak(m, 5, 2.6, 4, warna('#b89268'));
  J.atap(m4model(m4titik(m, [0, 2.6, 0]), rot), 6, 5.2, 2.4, warna('#c9a86a'));
  J.kotak(m4model(m4titik(m, [1.2, 1.4, 2.02]), rot), 0.7, 0.7, 0.1, warna('#ffcf7a'), 1);
}

// ---------------------------------------------------------------------------
// Isi tiap pulau
// ---------------------------------------------------------------------------
function titikAcak(P, rnd, syarat, n, coba = 4000) {
  const out = [];
  for (let k = 0; k < coba && out.length < n; k++) {
    const a = rnd() * 6.283, d = Math.sqrt(rnd()) * P.r * 1.1, x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d;
    const y0 = tinggi(x, z), nr = normalCepat(x, z);
    if (!syarat(y0, nr, x, z)) continue;
    const y = tinggiTepat(x, z);
    if (syarat(y, nr, x, z)) out.push([x, y, z]);
  }
  return out;
}
function isiPulau(P, J) {
  const rnd = acak(P.seed * 977 + 3);
  const jauhDari = (x, z, pts, r) => pts.every(p => Math.hypot(p[0] - x, p[1] - z) > r);
  const kosong = [];        // area yang dikosongkan untuk bangunan [x, z, r]
  const bebas = (x, z) => kosong.every(k => Math.hypot(k[0] - x, k[1] - z) > k[2]);
  if (P.id === 'asal') {
    // dermaga di sisi utara, rumah-rumah, mercusuar di tanjung barat
    let pz = P.z - P.r; while (tinggiTepat(P.x + 6, pz) < 1.2) pz += 1;
    dermaga(J, P.x + 6, 1.4, pz + 6, Math.PI, 46);
    kosong.push([P.x + 6, pz + 14, 22]);
    const rumahP = [[-14, 22, 0.2], [2, 26, -0.1], [16, 22, 0.3], [-24, 38, 0.6], [24, 40, -0.4], [-4, 44, 0.1], [12, 54, 0.2], [-16, 58, -0.3]];
    for (const [dx, dz, r] of rumahP) {
      const x = P.x + 6 + dx, z = pz + dz, y = tinggiTepat(x, z);
      if (y > 1.5) { rumah(J, x, y, z, Math.PI + r, rnd, ['#efe4cf', '#e8d6b8', '#f3ead9'][(rnd() * 3) | 0], ['#c4553f', '#b86a3c', '#4f6f8f'][(rnd() * 3) | 0]); kosong.push([x, z, 6]); }
    }
    for (let k = 0; k < 8; k++) peti(J, P.x + 2 + rnd() * 9, 1.9, pz + 8 + rnd() * 6, rnd);
    // mercusuar di titik paling barat yang masih darat
    let mx = P.x - P.r; while (tinggiTepat(mx, P.z - 20) < 3) mx += 1;
    mercusuar(J, mx + 6, tinggiTepat(mx + 6, P.z - 20), P.z - 20); kosong.push([mx + 6, P.z - 20, 7]);
    bendera(J, [P.x + 8, 1.6, pz + 1], 7, '#3d5a8a', '#f4efe2');
    P.dermaga = [P.x + 6, pz - 40];
  }
  if (P.id === 'karang') {
    const cy = P.datar + 0.5; benteng(J, P.x, cy, P.z, rnd); kosong.push([P.x, P.z, 40]);
  }
  if (P.id === 'batu') {
    // cari dataran tinggi untuk monolit
    let best = [P.x, P.z], bh = -99;
    for (let k = 0; k < 400; k++) { const x = P.x + (rnd() - 0.5) * P.r, z = P.z + (rnd() - 0.5) * P.r, h = tinggiTepat(x, z); const n = normalCepat(x, z, 6); if (n[1] > 0.93 && h > bh) { bh = h; best = [x, z]; } }
    monolit(J, best[0], bh, best[1], rnd); kosong.push([best[0], best[1], 20]);
  }
  if (P.id === 'kabut') {
    const pts = titikAcak(P, rnd, (y, n) => y > 0.8 && y < 2.2 && n[1] > 0.95, 1);
    if (pts[0]) { bangkaiKapal(J, pts[0][0], pts[0][1], pts[0][2], rnd() * 6); kosong.push([pts[0][0], pts[0][2], 12]); }
  }
  if (P.id === 'lentera') {
    const pts = titikAcak(P, rnd, (y, n) => y > 1.8 && y < 4 && n[1] > 0.93, 5);
    for (const p of pts) if (bebas(p[0], p[2])) { rumahPanggung(J, p[0], p[1], p[2], rnd() * 6); kosong.push([p[0], p[2], 7]); }
  }
  // tumbuhan
  const kelapa = titikAcak(P, rnd, (y, n, x, z) => y > 2.4 && y < 9 && n[1] > 0.88 && bebas(x, z), P.kecil ? 2 : ({ asal: 40, karang: 22, kristal: 14, batu: 6, lentera: 25, kabut: 4 }[P.id] || 10));
  for (const p of kelapa) pohonKelapa(J, p[0], p[1], p[2], rnd);
  const palet = { asal: ['#5f8f3e', '#8cb956'], karang: ['#7f8f3f', '#a3a64f'], kristal: ['#7d8f6c', '#9b8fbf'], batu: ['#6f8460', '#8ea070'], lentera: ['#3e6d35', '#5f8e45'], kabut: ['#6f8c74', '#8ea58c'] }[P.id] || ['#6f8f4f', '#8fae62'];
  if (!P.kecil) {
    const nR = { asal: 45, karang: 30, kristal: 26, batu: 18, lentera: 140, kabut: 20 }[P.id];
    const rindang = titikAcak(P, rnd, (y, n, x, z) => y > 6 && y < (P.puncak * 0.85) && n[1] > 0.84 && bebas(x, z), nR);
    for (const p of rindang) pohonRindang(J, p[0], p[1], p[2], rnd, palet, 0.9 + rnd() * 0.5, P.id === 'lentera' && rnd() < 0.55);
    const nC = { batu: 30, kabut: 70, kristal: 10 }[P.id] || 0;
    const cemara = titikAcak(P, rnd, (y, n, x, z) => y > 5 && n[1] > 0.8 && bebas(x, z), nC);
    for (const p of cemara) pohonCemara(J, p[0], p[1], p[2], rnd, 0.9 + rnd() * 0.4);
    const sm = titikAcak(P, rnd, (y, n, x, z) => y > 3.5 && n[1] > 0.85 && bebas(x, z), 50);
    for (const p of sm) semak(J, p[0], p[1], p[2], rnd, palet);
  }
  const bt = titikAcak(P, rnd, (y, n, x, z) => y > -1.5 && bebas(x, z), P.kecil ? 5 : 26);
  for (const p of bt) batuBesar(J, p[0], p[1], p[2], 0.8 + rnd() * (p[1] < 2 ? 2.5 : 1.6), rnd, warna(P.batu));
  if (P.id === 'kristal') {
    const kr = titikAcak(P, rnd, (y, n, x, z) => y > 4 && bebas(x, z), 26);
    for (const p of kr) kristal(J, p[0], p[1], p[2], rnd, 0.7 + rnd() * 1.1);
    // kristal raksasa di puncak
    let best = [P.x, P.z], bh = -99;
    for (let k = 0; k < 300; k++) { const x = P.x + (rnd() - 0.5) * P.r * 0.8, z = P.z + (rnd() - 0.5) * P.r * 0.8, h = tinggiTepat(x, z); if (h > bh) { bh = h; best = [x, z]; } }
    kristal(J, best[0], bh, best[1], rnd, 3.2, '#9d6bff');
    P.kristalPuncak = [best[0], bh + 18, best[1]];
  }
}

// ---------------------------------------------------------------------------
// Pulau melayang (koordinat lokal, digambar dengan matriks model)
// ---------------------------------------------------------------------------
function jaringPulauLangit() {
  const J = new Jaring(), rnd = acak(777), R = LANGIT.r;
  const rumput = warna('#8fbf62'), rumput2 = warna('#72a24c'), tanah = warna('#9c7b58'), batuA = warna('#8b8178'), batuB = warna('#a28f7c');
  const NA = 28, NR = 7;
  const rPinggir = a => R * (0.82 + 0.3 * fbm(Math.cos(a) * 1.5 + 40, Math.sin(a) * 1.5 + 40, 3));
  const atas = (a, t) => { const rr = rPinggir(a) * t; return [Math.cos(a) * rr, 1.5 * (1 - t * t) + 3 * fbm(Math.cos(a) * rr * 0.05 + 3, Math.sin(a) * rr * 0.05, 3) * (1 - t), Math.sin(a) * rr]; };
  for (let i = 0; i < NA; i++) for (let j = 0; j < NR; j++) {
    const a0 = i / NA * 6.283, a1 = (i + 1) / NA * 6.283, t0 = j / NR, t1 = (j + 1) / NR;
    const col = campur(rumput, rumput2, hash2(i, j));
    J.segiempat(atas(a0, t0), atas(a0, t1), atas(a1, t1), atas(a1, t0), col);
  }
  // bagian bawah: kerucut batu terbalik berlapis
  const NB = 9;
  const bawah = (a, k) => {
    const t = k / NB, rr = rPinggir(a) * (1 - Math.pow(t, 0.8)) * (1 + 0.12 * (hash2(Math.round(a * 10), k) - 0.5));
    return [Math.cos(a) * rr, -t * 46 - (k === NB ? 4 : 0), Math.sin(a) * rr];
  };
  for (let i = 0; i < NA; i++) for (let k = 0; k < NB; k++) {
    const a0 = i / NA * 6.283, a1 = (i + 1) / NA * 6.283;
    const p00 = k === 0 ? atas(a0, 1) : bawah(a0, k), p10 = k === 0 ? atas(a1, 1) : bawah(a1, k);
    const col = k === 0 ? tanah : campur(batuA, batuB, (k % 2) * 0.7 + hash2(i, k) * 0.3);
    J.segiempat(p00, p10, bawah(a1, k + 1), bawah(a0, k + 1), col);
  }
  // pohon, semak, kristal menggantung
  for (let k = 0; k < 9; k++) { const a = rnd() * 6.28, t = 0.15 + rnd() * 0.6, p = atas(a, t); if (k < 2) pohonKelapa(J, p[0], p[1], p[2], rnd, 0.9); else pohonRindang(J, p[0], p[1], p[2], rnd, ['#5f9a45', '#93c25b'], 0.8 + rnd() * 0.4); }
  for (let k = 0; k < 12; k++) { const a = rnd() * 6.28, p = atas(a, 0.3 + rnd() * 0.6); semak(J, p[0], p[1], p[2], rnd, ['#5f9a45', '#93c25b']); }
  for (let k = 0; k < 7; k++) {
    const a = rnd() * 6.28, r = R * (0.2 + rnd() * 0.4), y = -18 - rnd() * 18, b = [Math.cos(a) * r, y + 6, Math.sin(a) * r];
    J.tabung(b, [b[0], y - 3 - rnd() * 4, b[2]], 0.9, 0.0, 6, warna('#c9a4ff'), { bahan: 1, uv: [0.7, 0] });
  }
  // sungai kecil & air terjun di sisi +x
  const aA = 0.15, tepi = atas(aA, 1), lebar = 3.2;
  const arah = satuan([tepi[0], 0, tepi[2]]), sisi = [-arah[2], 0, arah[0]];
  for (let s = 0; s < 6; s++) {
    const t0 = 0.35 + s / 6 * 0.65, t1 = 0.35 + (s + 1) / 6 * 0.65, c0 = atas(aA, t0), c1 = atas(aA, t1);
    const q = (c, dy) => [[c[0] + sisi[0] * lebar * 0.5, c[1] + 0.15 + dy, c[2] + sisi[2] * lebar * 0.5], [c[0] - sisi[0] * lebar * 0.5, c[1] + 0.15 + dy, c[2] - sisi[2] * lebar * 0.5]];
    const [a0, b0] = q(c0, 0), [a1, b1] = q(c1, 0);
    J.segiempat(a0, a1, b1, b0, warna('#7fc6d8'), 3, [[0, s * 0.3], [0, (s + 1) * 0.3], [1, (s + 1) * 0.3], [1, s * 0.3]]);
  }
  const N = 24, jatuh = LANGIT.y + 6;
  for (let s = 0; s < N; s++) {
    const t0 = s / N, t1 = (s + 1) / N;
    const p = t => { const maju = 3.5 * Math.sqrt(t) + 2; const y = tepi[1] + 0.2 - t * jatuh; const w = lebar * (0.5 + t * 0.9); return { c: [tepi[0] + arah[0] * maju, y, tepi[2] + arah[2] * maju], w }; };
    const A = p(t0), B = p(t1);
    const L = (c, w, s2) => [c[0] + sisi[0] * w * s2, c[1], c[2] + sisi[2] * w * s2];
    J.segiempat(L(A.c, A.w, 1), L(B.c, B.w, 1), L(B.c, B.w, -1), L(A.c, A.w, -1), [1, 1, 1], 3, [[0, t0 * 14], [0, t1 * 14], [1, t1 * 14], [1, t0 * 14]]);
  }
  LANGIT.airTerjun = [tepi[0] + arah[0] * 5.5, tepi[2] + arah[2] * 5.5];
  // bongkahan batu kecil melayang di sekitarnya
  for (let k = 0; k < 6; k++) {
    const a = rnd() * 6.28, r = R * (1.25 + rnd() * 0.5), y = -8 + rnd() * 16, c = [Math.cos(a) * r, y, Math.sin(a) * r], s = 2 + rnd() * 3;
    J.bola(c, s, batuB, { seg: 6, cincin: 4, kasar: 0.5, sy: 0.7, seed: k });
    J.bola([c[0], c[1] + s * 0.45, c[2]], s * 0.8, rumput, { seg: 6, cincin: 3, sy: 0.25, seed: k + 9 });
  }
  return J.data();
}

// ---------------------------------------------------------------------------
// Bangun semua jaring dunia → daftar potongan { vao, pusat, r }
// ---------------------------------------------------------------------------
function bangunDunia(gl) {
  const potong = [];
  for (const P of PULAU) {
    const t = jaringTanah(P);
    potong.push({ m: buatVAO(gl, t.ver, t.ind), pusat: [P.x, P.puncak * 0.4, P.z], r: P.r * 1.5, nama: P.id + '-tanah' });
    const J = new Jaring(); isiPulau(P, J);
    if (J.d.length) potong.push({ m: buatVAO(gl, J.data()), pusat: [P.x, P.puncak * 0.4, P.z], r: P.r * 1.4, nama: P.id + '-isi' });
  }
  return potong;
}
