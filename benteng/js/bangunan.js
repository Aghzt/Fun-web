'use strict';
// Model 3D bangunan, tembok bersambung, dan isi alam (pohon, batu, deposit). Semua menghadap +z, alas di y = 0.

const TEMA = {
  payung: { batu: '#8e8a84', batu2: '#77736d', atap: '#3c4a5e', rune: '#a07bff', aksen: '#d9b45a', kaca: '#2b3550', bendera: '#26232e' },
  akar: { batu: '#7f8a72', batu2: '#66705c', atap: '#4c6a34', rune: '#8dff7a', aksen: '#8a6a3e', kaca: '#2c3a2a', bendera: '#5d8a3a', lumut: true },
  kaca: { batu: '#d3dde4', batu2: '#aebcc6', atap: '#8fa3b0', rune: '#2fd3e6', aksen: '#e9eff3', kaca: '#5fa5c0', bendera: '#2fd3e6' },
  kabut: { batu: '#5e5a70', batu2: '#4a4660', atap: '#34304a', rune: '#d0c8ff', aksen: '#8c2d3c', kaca: '#252238', bendera: '#4a4560' },
  bulan: { batu: '#d6dbe3', batu2: '#b8c0cc', atap: '#6f86a8', rune: '#8fc7ff', aksen: '#e8c66a', kaca: '#2b3a58', bendera: '#dfe6ef' },
  tungku: { batu: '#8a4c3a', batu2: '#6e3a2c', atap: '#4b4b52', rune: '#ff8a1e', aksen: '#3d3d44', kaca: '#3a2a26', bendera: '#a8361f' },
  neon: { batu: '#3e3456', batu2: '#2e2642', atap: '#1d1630', rune: '#ffd21f', aksen: '#6b2bd9', kaca: '#1d1630', bendera: '#6b2bd9' },
};

// jendela malam
function jendelaGrid(J, m, w, h, d, kolom, baris, y0, r, warnaJ = '#ffd58a') {
  for (let b = 0; b < baris; b++) for (let k = 0; k < kolom; k++) for (const s of [-1, 1]) {
    const lx = (k + 0.5) / kolom * w - w / 2, ly = y0 + b * (h / baris);
    kotakDi(J, m4titik(m, [lx, ly, s * (d / 2 + 0.03)]), [w / kolom * 0.6, h / baris * 0.5, 0.08], r() < 0.8 ? warnaJ : '#9fd8ff', 8, 0, 0, 0, [0.5 + r() * 0.5, 0]);
    const lz = (k + 0.5) / kolom * d - d / 2;
    kotakDi(J, m4titik(m, [s * (w / 2 + 0.03), ly, lz]), [0.08, h / baris * 0.5, d / kolom * 0.6], r() < 0.8 ? warnaJ : '#9fd8ff', 8, 0, 0, 0, [0.5 + r() * 0.5, 0]);
  }
}
function fondasi(J, w, d, col) { J.kotak(m4model([0, -3, 0]), w, 3.25, d, W(col)); }
function benderaTiang(J, x, z, y, tinggi, col, col2) {
  tab(J, [x, y, z], [x, y + tinggi, z], 0.07, 0.06, '#3a3a40', 5);
  bendera(J, [x, y + tinggi - 0.1, z], 1.6, 2.4, col, col2);
}

const MODEL_BANGUNAN = {
  istana(T) {
    const J = new Jaring(), r = acak(11);
    fondasi(J, 15.4, 15.4, T.batu2);
    J.kotak(m4model([0, 0, 0]), 15, 2.2, 15, W(T.batu));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const x = sx * 6.3, z = sz * 6.3;
      tab(J, [x, 0, z], [x, 9.5, z], 1.75, 1.6, T.batu, 12, { tutup: true });
      tab(J, [x, 9.4, z], [x, 10.1, z], 2.05, 2.05, T.batu2, 12, { tutup: true });
      tab(J, [x, 10.1, z], [x, 12.3, z], 2.1, 0.05, T.atap, 12);
      kotakDi(J, [x, 6.5, z + sz * 1.6], [0.5, 1.1, 0.2], '#ffd98a', 8, 0, 0, 0, [0.8, 0]);
    }
    for (const [a, b] of [[[-6.3, 6.3], [6.3, 6.3]], [[-6.3, -6.3], [6.3, -6.3]], [[6.3, -6.3], [6.3, 6.3]], [[-6.3, -6.3], [-6.3, 6.3]]]) {
      const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
      J.kotak(m4model([mx, 2.2, mz], yaw), 1.4, 4.2, L, W(T.batu));
      for (let i = 0; i < 6; i++) { const t = (i + 0.5) / 6; kotakDi(J, [lerp(a[0], b[0], t), 6.4, lerp(a[1], b[1], t)], [1.0, 0.9, 1.0], T.batu, 0, yaw); }
    }
    // gerbang depan
    kotakDi(J, [0, 2.2, 7.6], [3.2, 3.6, 0.3], '#2a2a30');
    kotakDi(J, [0, 4.0, 7.62], [3.0, 0.12, 0.1], T.rune, 1, 0, 0, 0, [0.8, 0]);
    // menara kaca-baja di tengah
    J.kotak(m4model([0, 2.2, 0]), 7.6, 15.5, 7.6, W(T.kaca), 10);
    for (let k = 0; k < 4; k++) { const y = 2.2 + k * 3.9; kotakDi(J, [0, y, 0], [7.9, 0.25, 7.9], T.batu2); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) kotakDi(J, [sx * 3.85, 2.2, sz * 3.85], [0.35, 15.5, 0.35], T.batu2);
    jendelaGrid(J, m4model([0, 2.2, 0]), 7.6, 15.5, 7.6, 4, 4, 1.0, r);
    kotakDi(J, [0, 17.7, 0], [8.4, 0.6, 8.4], T.batu2);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; kotakDi(J, [Math.sin(a) * 4.0, 18.3, Math.cos(a) * 4.0], [8.2, 0.12, 0.12], T.aksen, 1, a, 0, 0, [0.35, 0]); }
    tab(J, [0, 18.3, 0], [0, 23.5, 0], 1.2, 0.15, T.batu2, 8);
    kristalOkta(J, [0, 25.2, 0], 1.0, 1.7, T.rune, 1, 1.0);
    cincinRune(J, [0, 25.2, 0], [0, 1, 0], 2.2, T.rune, 0.9, 0.08);
    benderaTiang(J, -6.3, 6.3, 12.2, 3.2, T.bendera, T.aksen); benderaTiang(J, 6.3, 6.3, 12.2, 3.2, T.bendera, T.aksen);
    return J;
  },
  rumah(T, s = 0) {
    const J = new Jaring(), r = acak(21 + s);
    const cols = ['#cfc6b8', '#b9c3c9', '#d6cbb0', '#a9b4a0'];
    fondasi(J, 6.6, 6.0, T.batu2);
    const col = cols[s % cols.length], lt = 1 + (s % 2);
    J.kotak(m4model([0, 0, 0]), 6.2, lt * 3.1, 5.4, W(col));
    jendelaGrid(J, m4model([0, 0, 0]), 6.2, lt * 3.1, 5.4, 2, lt, 1.0, r);
    kotakDi(J, [0, 0, 2.72], [1.2, 2.1, 0.1], '#5a4330');
    kotakDi(J, [0, lt * 3.1, 0], [6.5, 0.3, 5.7], '#5a5d62');
    for (let i = 0; i < 2; i++) { kotakDi(J, [(i - 0.5) * 2.9, lt * 3.1 + 0.4, 0], [2.5, 0.08, 3.8], '#2a3a5a', 10, 0, 0, 0.3); kotakDi(J, [(i - 0.5) * 2.9, lt * 3.1 + 0.48, 0], [2.4, 0.02, 0.06], T.rune, 1, 0, 0, 0.3, [0.35, 0]); }
    return J;
  },
  ladang(T) {
    const J = new Jaring(), r = acak(5);
    kotakDi(J, [0, -0.6, 0], [11.4, 0.8, 11.4], '#7a5a3a');
    for (let i = 0; i < 7; i++) {
      const z = -4.4 + i * 1.45;
      kotakDi(J, [-0.6, 0.18, z], [9.2, 0.2, 0.9], '#6a4a30');
      for (let k = 0; k < 9; k++) {
        const x = -4.8 + k * 1.05, h = 0.7 + r() * 0.3;
        tab(J, [x, 0.2, z], [x + (r() - 0.5) * 0.1, 0.2 + h, z], 0.3, 0.12, campur(warna('#c9b24a'), warna('#9db83f'), r() * 0.5), 5, { bahan: 3, uv: [0, 0.5] });
      }
    }
    J.kotak(m4model([4.6, 0, -4.4]), 2.2, 2.2, 2.2, W('#9a5a3a'));
    J.atap(m4model([4.6, 2.2, -4.4]), 2.4, 2.4, 1.1, W('#5a3a2a'));
    return J;
  },
  rumahkaca(T) {
    const J = new Jaring();
    fondasi(J, 7.6, 7.6, T.batu2);
    kotakDi(J, [0, 0, 0], [7.4, 0.4, 7.4], '#8a8580');
    for (let i = 0; i < 3; i++) {
      kotakDi(J, [(i - 1) * 2.2, 0.4, 0], [1.2, 0.5, 6], '#5a4330');
      for (let k = 0; k < 6; k++) bol(J, [(i - 1) * 2.2, 1.1, -2.5 + k], 0.45, '#5fb04a', { seg: 6, cincin: 4, kasar: 0.3, bahan: 3, uv: [0, 0.2] });
      kotakDi(J, [(i - 1) * 2.2, 3.0, 0], [0.12, 0.08, 6], '#ff7ad9', 1, 0, 0, 0, [0.7, 0]);
    }
    bol(J, [0, 0.4, 0], 3.7, '#9fd0e0', { seg: 14, cincin: 10, potong: 0.5, bahan: 10 });
    return J;
  },
  tambang(T) {
    const J = new Jaring(), r = acak(9);
    bol(J, [0, 0, -0.5], 3.6, '#7f7a72', { seg: 9, cincin: 6, kasar: 0.45, sy: 0.6, seed: 3 });
    for (let i = 0; i < 6; i++) { const a = r() * 6.28; bol(J, [Math.cos(a) * 2.4, 0.6 + r() * 1.2, -0.5 + Math.sin(a) * 2.4], 0.3, '#ff9a3a', { seg: 5, cincin: 4, bahan: 1, uv: [0.5, 0] }); }
    kotakDi(J, [0, 0, 2.4], [2.2, 2.4, 0.6], '#2a2622');
    for (const sx of [-1, 1]) tab(J, [sx * 1.3, 0, 2.1], [sx * 0.5, 6.2, 1.2], 0.14, 0.12, '#5a4a3a', 5);
    tab(J, [0, 6.2, 1.2], [0, 6.2, 1.25], 0.9, 0.9, '#6b6b72', 12, { tutup: true });
    kotakDi(J, [2.2, 0.3, 3.0], [1.4, 0.8, 1.0], '#5a4a3a');
    bol(J, [2.2, 1.2, 3.0], 0.55, '#6f6b65', { seg: 6, cincin: 4, kasar: 0.4, sy: 0.5 });
    kotakDi(J, [-2.4, 0, 3.1], [0.12, 3.2, 0.12], '#2c2f35'); kotakDi(J, [-2.4, 3.2, 3.1], [0.5, 0.25, 0.4], '#ffe7b0', 8, 0, 0, 0, [1, 0]);
    return J;
  },
  sumur(T) {
    const J = new Jaring();
    tab(J, [0, -1, 0], [0, 1.0, 0], 2.6, 2.6, T.batu, 16, { tutup: true });
    tab(J, [0, 1.0, 0], [0, 1.05, 0], 2.1, 2.1, '#1a3d5c', 16, { tutup: true });
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.785; tab(J, [Math.cos(a) * 2.4, 0, Math.sin(a) * 2.4], [Math.cos(a) * 2.2, 3.6, Math.sin(a) * 2.2], 0.22, 0.16, T.batu2, 6); }
    kristalOkta(J, [0, 3.1, 0], 0.7, 1.3, '#6fe8ff', 1, 1.0);
    cincinRune(J, [0, 0.08, 0], [0, 1, 0], 3.4, '#6fe8ff', 0.7, 0.07);
    return J;
  },
  turbin(T) {
    const J = new Jaring();
    tab(J, [0, -1, 0], [0, 0.3, 0], 1.4, 1.4, T.batu2, 10, { tutup: true });
    tab(J, [0, 0, 0], [0, 10.5, 0], 0.42, 0.26, '#e8eaec', 10);
    kotakDi(J, [0, 10.2, -0.2], [0.8, 0.8, 1.8], '#d8dadc');
    kotakDi(J, [0, 10.55, -0.9], [0.5, 0.08, 0.5], T.rune, 1, 0, 0, 0, [0.9, 0]);
    return J;
  },
  baling() {
    const J = new Jaring();
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; J.segiempat([0, 0, 0], [Math.cos(a - 0.05) * 4.2, Math.sin(a - 0.05) * 4.2, 0], [Math.cos(a + 0.04) * 4.2, Math.sin(a + 0.04) * 4.2, 0.05], [Math.cos(a + 0.3) * 0.6, Math.sin(a + 0.3) * 0.6, 0.05], W('#f2f3f4')); }
    bol(J, [0, 0, 0.1], 0.3, '#d8dadc', { seg: 8, cincin: 6 });
    return J;
  },
  pasar(T) {
    const J = new Jaring(), r = acak(13);
    kotakDi(J, [0, -0.6, 0], [11.6, 0.8, 11.6], '#a89c88');
    const awn = ['#c9463a', '#3a7bc9', '#d9b45a', '#4aa86a'];
    for (let i = 0; i < 4; i++) {
      const x = (i % 2 - 0.5) * 6, z = ((i >> 1) - 0.5) * 6;
      for (const [dx, dz] of [[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2]]) tab(J, [x + dx, 0, z + dz], [x + dx, 2.6, z + dz], 0.08, 0.08, '#5a4330', 5);
      J.atap(m4model([x, 2.6, z]), 3.6, 3.0, 0.8, W(awn[i]));
      kotakDi(J, [x, 0, z + 0.6], [2.6, 0.9, 0.9], '#7a5a3a');
      for (let k = 0; k < 3; k++) bol(J, [x - 0.8 + k * 0.8, 1.05, z + 0.6], 0.28, ['#e8c040', '#d95a3a', '#7ac04a'][k], { seg: 6, cincin: 4 });
    }
    tab(J, [0, 0, 0], [0, 4.8, 0], 0.1, 0.08, '#2c2f35', 6);
    kotakDi(J, [0, 4.8, 0], [0.6, 0.3, 0.6], '#ffe7b0', 8, 0, 0, 0, [1, 0]);
    return J;
  },
  taman(T) {
    const J = new Jaring();
    kotakDi(J, [0, -0.6, 0], [7.6, 0.75, 7.6], '#5f9a45');
    tab(J, [0, 0, 0], [0, 0.6, 0], 2.2, 2.2, T.batu, 16, { tutup: true });
    tab(J, [0, 0.6, 0], [0, 0.62, 0], 1.9, 1.9, '#4a8ab0', 16, { tutup: true });
    tab(J, [0, 0.6, 0], [0, 2.2, 0], 0.3, 0.2, T.batu, 8);
    tab(J, [0, 2.2, 0], [0, 2.4, 0], 0.9, 0.9, T.batu2, 10, { tutup: true });
    bol(J, [0, 2.9, 0], 0.4, '#9fd8ff', { seg: 8, cincin: 6, bahan: 1, uv: [0.5, 0] });
    for (const [x, z] of [[-2.8, -2.8], [2.8, -2.8], [-2.8, 2.8]]) { tab(J, [x, 0, z], [x, 1.5, z], 0.15, 0.12, '#5a4330', 5); bol(J, [x, 2.2, z], 1.0, '#5fa04a', { seg: 7, cincin: 5, kasar: 0.3, bahan: 3, uv: [0, 0.3] }); }
    kotakDi(J, [2.8, 0, 2.6], [1.6, 0.5, 0.5], '#7a5a3a');
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; bol(J, [Math.cos(a) * 3.2, 0.25, Math.sin(a) * 3.2], 0.22, i % 2 ? '#ff9ad0' : '#ffe07a', { seg: 5, cincin: 4 }); }
    return J;
  },
  lampu(T) {
    const J = new Jaring();
    tab(J, [0, -0.5, 0], [0, 0.4, 0], 0.5, 0.45, T.batu2, 8, { tutup: true });
    tab(J, [0, 0.4, 0], [0, 4.8, 0], 0.12, 0.09, '#2c2f35', 6);
    kristalOkta(J, [0, 5.3, 0], 0.32, 0.6, T.rune, 1, 1.0);
    cincinRune(J, [0, 5.3, 0], [0, 1, 0], 0.6, T.rune, 0.8, 0.04);
    return J;
  },
  barak(T) {
    const J = new Jaring(), r = acak(31);
    fondasi(J, 11.6, 9.6, T.batu2);
    J.kotak(m4model([0, 0, -0.5]), 11, 4.2, 8.4, W(T.batu));
    J.atap(m4model([0, 4.2, -0.5], Math.PI / 2), 8.8, 11.4, 2.2, W(T.atap));
    kotakDi(J, [0, 0, 3.72], [3.6, 3.2, 0.1], '#3a3a40');
    kotakDi(J, [0, 3.3, 3.74], [3.6, 0.1, 0.08], T.rune, 1, 0, 0, 0, [0.7, 0]);
    jendelaGrid(J, m4model([0, 0, -0.5]), 11, 2.4, 8.4, 4, 1, 2.0, r);
    for (let i = 0; i < 3; i++) { const x = -4 + i * 1.6; tab(J, [x, 0, 4.9], [x, 1.6, 4.9], 0.08, 0.08, '#5a4330', 4); bol(J, [x, 1.9, 4.9], 0.3, '#c9b48a', { seg: 6, cincin: 4 }); kotakDi(J, [x, 1.0, 4.9], [0.7, 0.12, 0.12], '#5a4330'); }
    benderaTiang(J, 4.6, 4.6, 0, 6.5, T.bendera, T.aksen);
    return J;
  },
  akademi(T) {
    const J = new Jaring(), r = acak(41);
    fondasi(J, 10.4, 10.4, T.batu2);
    J.kotak(m4model([0, 0, 0]), 9.6, 5.4, 9.6, W(T.batu));
    jendelaGrid(J, m4model([0, 0, 0]), 9.6, 5.4, 9.6, 3, 2, 1.2, r, '#c79bff');
    kotakDi(J, [0, 5.4, 0], [10, 0.4, 10], T.batu2);
    bol(J, [0, 5.8, 0], 3.9, '#8a5ad9', { seg: 16, cincin: 10, potong: 0.5, bahan: 10 });
    tab(J, [0, 9.6, 0], [0, 12.5, 0], 0.25, 0.05, T.aksen, 6);
    bol(J, [0, 12.8, 0], 0.5, '#d9b8ff', { seg: 8, cincin: 6, bahan: 1, uv: [1, 0] });
    cincinRune(J, [0, 10.6, 0], [0, 1, 0], 1.6, '#c79bff', 0.9, 0.05);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { tab(J, [sx * 4.8, 0, sz * 4.8], [sx * 4.8, 7.2, sz * 4.8], 0.45, 0.35, T.batu2, 8); kristalOkta(J, [sx * 4.8, 7.8, sz * 4.8], 0.3, 0.6, '#c79bff', 1, 0.8); }
    kotakDi(J, [0, 0, 4.82], [2.2, 3.0, 0.1], '#2a2238');
    return J;
  },
  bengkel(T) {
    const J = new Jaring();
    fondasi(J, 11.6, 9.6, T.batu2);
    J.kotak(m4model([-0.5, 0, -0.8]), 9.8, 4.6, 7.4, W('#8a8680'));
    for (let i = 0; i < 3; i++) J.atap(m4model([-3.8 + i * 3.3, 4.6, -0.8], Math.PI / 2), 7.4, 3.3, 1.6, W(T.atap));
    kotakDi(J, [-0.5, 0, 2.95], [4.4, 3.6, 0.1], '#3a3a40');
    tab(J, [3.6, 0, -2.6], [3.6, 9.5, -2.6], 0.6, 0.5, '#5a5a60', 10);
    tab(J, [3.6, 9.5, -2.6], [3.6, 9.8, -2.6], 0.65, 0.65, '#2a2a2e', 10);
    // derek
    kotakDi(J, [4.8, 0, 3.6], [0.4, 7.5, 0.4], '#d9a23a');
    kotakDi(J, [3.2, 7.3, 3.6], [4.6, 0.35, 0.35], '#d9a23a');
    tab(J, [1.4, 7.3, 3.6], [1.4, 4.4, 3.6], 0.03, 0.03, '#2a2a2e', 4, { bahan: 6 });
    kotakDi(J, [1.4, 3.6, 3.6], [0.9, 0.8, 0.9], '#5a5a60');
    cakram(J, [-0.5, 3.8, 3.02], [0, 0, 1], 1.1, '#c9a23a', 12);
    cakram(J, [-0.5, 3.8, 3.04], [0, 0, 1], 0.4, '#ff8a3a', 8, 1, [0.6, 0]);
    return J;
  },
  gerbang(T) {
    const J = new Jaring();
    for (const s of [-1, 1]) {
      J.kotak(m4model([s * 1.75, -3, 0]), 1.3, T_TEMBOK + 4.2, 3.0, W(T.batu));
      kotakDi(J, [s * 1.75, T_TEMBOK + 1.2, 0], [1.6, 0.5, 3.3], T.batu2);
    }
    kotakDi(J, [0, T_TEMBOK - 0.6, 0], [4.8, 1.6, 2.8], T.batu);
    for (let i = 0; i < 4; i++) kotakDi(J, [-1.8 + i * 1.2, T_TEMBOK + 1.0, 0], [0.7, 0.9, 2.8], T.batu);
    // pintu energi heksagon
    const p = [[-1.1, 0, 0], [1.1, 0, 0], [1.1, T_TEMBOK - 0.6, 0], [-1.1, T_TEMBOK - 0.6, 0]];
    const C = W(T.rune);
    J.segiempat(p[0], p[1], p[2], p[3], C, 7, [[0, 0], [3, 0], [3, 9], [0, 9]]);
    kotakDi(J, [0, T_TEMBOK - 0.75, 1.45], [2.4, 0.12, 0.1], T.rune, 1, 0, 0, 0, [0.8, 0]);
    return J;
  },
  menara(T) {
    const J = new Jaring();
    tab(J, [0, -3, 0], [0, 10.5, 0], 3.4, 3.1, T.batu, 14, { tutup: true });
    tab(J, [0, 10.4, 0], [0, 11.0, 0], 3.6, 3.6, T.batu2, 14, { tutup: true });
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; kotakDi(J, [Math.cos(a) * 3.3, 11.0, Math.sin(a) * 3.3], [1.1, 1.1, 0.6], T.batu, 0, Math.PI / 2 - a); }
    for (let k = 0; k < 2; k++) { const a = 1.57 + (k - 0.5) * 0.9, y = 5 + k * 2.5; kotakDi(J, [Math.cos(a) * 3.2, y, Math.sin(a) * 3.2], [0.5, 1.2, 0.3], '#ffd98a', 8, Math.PI / 2 - a, 0, 0, [0.8, 0]); }
    tab(J, [0, 11, 0], [0, 13.2, 0], 0.5, 0.35, T.batu2, 8);
    kristalOkta(J, [0, 14.2, 0], 0.7, 1.2, T.rune, 1, 1.0);
    cincinRune(J, [0, 14.2, 0], [0, 1, 0], 1.4, T.rune, 0.9, 0.06);
    kotakDi(J, [0, 3.0, 3.25], [0.1, 0.12, 0.1], T.rune, 1);
    return J;
  },
  railgunM(T) {
    const J = new Jaring();
    fondasi(J, 7.6, 7.6, T.batu2);
    J.kotak(m4model([0, 0, 0]), 7.2, 4.2, 7.2, W(T.batu));
    kotakDi(J, [0, 4.2, 0], [7.6, 0.4, 7.6], T.batu2);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; kotakDi(J, [Math.sin(a) * 3.7, 2.0, Math.cos(a) * 3.7], [3.4, 0.12, 0.1], T.rune, 1, a, 0, 0, [0.7, 0]); }
    const rg = railgun({ badan: '#4e5560', rune: '#8fe3ff' });
    J.gabung(rg, m4model([0, 4.6, 0], 0, 0, 0, 1.6));
    return J;
  },
  kubah(T) {
    const J = new Jaring();
    fondasi(J, 7.4, 7.4, T.batu2);
    tab(J, [0, 0, 0], [0, 1.2, 0], 3.4, 3.2, T.batu, 12, { tutup: true });
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.785; tab(J, [Math.cos(a) * 2.6, 1.2, Math.sin(a) * 2.6], [Math.cos(a) * 1.2, 6.5, Math.sin(a) * 1.2], 0.3, 0.18, '#5a5d66', 6); }
    tab(J, [0, 1.2, 0], [0, 6, 0], 0.7, 0.5, '#3a3d46', 10);
    kristalOkta(J, [0, 7.4, 0], 0.8, 1.6, '#7fe9ff', 1, 1.0);
    cincinRune(J, [0, 6.2, 0], [0, 1, 0], 1.5, '#7fe9ff', 0.9, 0.06);
    cincinRune(J, [0, 8.6, 0], [0, 1, 0], 1.0, '#7fe9ff', 0.9, 0.05);
    return J;
  },
};

// bola energi heksagon (untuk Kubah Perisai & sihir Kubah Prisma), jari-jari 1
function jaringBolaHeks(col) {
  const J = new Jaring();
  const seg = 40, cin = 20, C = W(col);
  for (let j = 0; j < cin / 2; j++) for (let i = 0; i < seg; i++) {
    const P = (a, b) => { const th = b / cin * Math.PI, ph = a / seg * Math.PI * 2; return [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]; };
    const A = P(i, j), B = P(i + 1, j), Cc = P(i + 1, j + 1), D = P(i, j + 1);
    const uv = (a, b) => [a / seg * 26, b / cin * 14];
    J.titik(A, A, C, uv(i, j), 7); J.titik(B, B, C, uv(i + 1, j), 7); J.titik(Cc, Cc, C, uv(i + 1, j + 1), 7);
    J.titik(A, A, C, uv(i, j), 7); J.titik(Cc, Cc, C, uv(i + 1, j + 1), 7); J.titik(D, D, C, uv(i, j + 1), 7);
  }
  return J;
}

// ---------------------------------------------------------------------------
// Tembok bersambung: satu jaring untuk semua sel tembok satu pihak
// ---------------------------------------------------------------------------
const SAMBUNG_TEMBOK = { tembok: 1, gerbang: 1, menara: 1, railgunM: 1 };
function jaringTembok(sel, P, T) {
  // sel: daftar {i, j, b} tembok; P: peta; dapatkan(i,j) -> bangunan di sel
  const J = new Jaring();
  const batu = W(T.batu), batu2 = W(T.batu2), rune = W(T.rune);
  const lumut = T.lumut ? W('#4f7a34') : null;
  for (const s of sel.daftar) {
    const { i, j } = s, [x, z] = pusatSel(i, j), h = P.hSel[idx(i, j)];
    J.kotak(m4model([x, h - 3.5, z]), 3.0, T_TEMBOK + 3.5 + 0.4, 3.0, batu);
    kotakDi(J, [x, h + T_TEMBOK + 0.4, z], [3.2, 0.35, 3.2], T.batu2);
    for (const [dx, dz] of [[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]]) kotakDi(J, [x + dx, h + T_TEMBOK + 0.75, z + dz], [0.8, 1.0, 0.8], T.batu);
    if (lumut) kotakDi(J, [x, h + T_TEMBOK + 0.4, z], [3.25, 0.15, 3.25], lumut);
    const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
    for (const [di, dj] of dirs) {
      const n = sel.dapatkan(i + di, j + dj);
      if (!n || !SAMBUNG_TEMBOK[n.tipe]) continue;
      if (di && dj) { // diagonal hanya jika tidak ada jalan siku
        const a = sel.dapatkan(i + di, j), b = sel.dapatkan(i, j + dj);
        if ((a && SAMBUNG_TEMBOK[a.tipe]) || (b && SAMBUNG_TEMBOK[b.tipe])) continue;
      }
      let [x2, z2] = pusatSel(i + di, j + dj);
      if (n.tipe !== 'tembok') { x2 = lerp(x, x2, 0.75); z2 = lerp(z, z2, 0.75); }
      const h2 = n.tipe === 'tembok' ? P.hSel[idx(i + di, j + dj)] : h;
      const mx = (x + x2) / 2, mz = (z + z2) / 2, L = Math.hypot(x2 - x, z2 - z), yaw = Math.atan2(x2 - x, z2 - z);
      const hb = Math.min(h, h2), ht = Math.max(h, h2);
      J.kotak(m4model([mx, hb - 3.5, mz], yaw), 2.5, T_TEMBOK + 3.5 + (ht - hb) * 0.5, L, batu);
      const top = hb + T_TEMBOK + (ht - hb) * 0.5;
      const nm = Math.max(1, Math.floor(L / 1.8));
      const px = Math.cos(yaw), pz = -Math.sin(yaw);
      for (const sd of [-1, 1]) {
        for (let k = 0; k < nm; k++) {
          const t = (k + 0.5) / nm;
          kotakDi(J, [lerp(x, x2, t) + px * sd * 1.0, top, lerp(z, z2, t) + pz * sd * 1.0], [0.5, 0.9, 0.9], batu2, 0, yaw);
        }
        kotakDi(J, [mx + px * sd * 1.27, hb + 1.4, mz + pz * sd * 1.27], [0.05, 0.12, L * 0.9], rune, 1, yaw, 0, 0, [0.45, 0]);
      }
    }
  }
  return J;
}

// ---------------------------------------------------------------------------
// Isi alam: pohon, batu, deposit besi & mana (satu jaring statis)
// ---------------------------------------------------------------------------
function jaringAlam(P) {
  const J = new Jaring(), r = acak(P.L.seed * 13 + 1);
  for (const [x, z, s, t] of P.pohon) {
    const y = P.tinggi(x, z);
    if (t === 0) {
      tab(J, [x, y - 0.3, z], [x, y + 2.2 * s, z], 0.28 * s, 0.2 * s, '#4f3a28', 4);
      const daun = campur(warna('#2f5a34'), warna('#3f6e3a'), r());
      for (let i = 0; i < 3; i++) {
        const y0 = y + (1.4 + i * 1.8) * s, rr = (2.4 - i * 0.6) * s;
        tab(J, [x, y0, z], [x, y0 + 2.7 * s, z], rr, 0.05, campur(daun, [0.1, 0.15, 0.08], i * 0.1), 6, { bahan: 3, uv: [0, 0.15 + i * 0.12] });
      }
    } else {
      tab(J, [x, y - 0.3, z], [x + 0.3 * s, y + 3.2 * s, z], 0.38 * s, 0.25 * s, '#5a4330', 6);
      const daun = campur(warna('#4f8a3a'), warna('#78a845'), r());
      for (let i = 0; i < 2; i++) {
        const a = r() * 6.28, d = (i === 0 ? 0 : 1.2) * s;
        bol(J, [x + Math.cos(a) * d, y + (4.2 + r() * 1.1) * s, z + Math.sin(a) * d], (2.1 + r() * 0.5) * s, campur(daun, [0.85, 0.9, 0.5], r() * 0.15), { seg: 6, cincin: 4, kasar: 0.35, sy: 0.85, bahan: 3, uv: [0, 0.35], seed: i + (x | 0), warnaBawah: kali(daun, 0.7) });
      }
    }
  }
  // batu lepas
  for (let k = 0; k < 120; k++) {
    const x = (r() - 0.5) * 360, z = (r() - 0.5) * 360, [i, j] = selKe(x, z);
    if (!dalamGrid(i, j) || P.jenis[idx(i, j)] !== J_RUMPUT) continue;
    if (Math.hypot(x - P.kita[0], z - P.kita[1]) < 60 || Math.hypot(x - P.musuh[0], z - P.musuh[1]) < 60) continue;
    const s = 0.4 + r() * 0.8, y = P.tinggi(x, z);
    bol(J, [x, y + 0.2 * s, z], 1.4 * s, campur(warna('#8a857c'), warna('#6f6b65'), r()), { seg: 7, cincin: 5, kasar: 0.5, sy: 0.7, seed: k });
  }
  for (const D of P.deposit) {
    const y = P.tinggi(D.x, D.z);
    if (D.tipe === J_BESI) {
      for (let k = 0; k < 7; k++) {
        const a = r() * 6.28, d = r() * 2.6, x = D.x + Math.cos(a) * d, z = D.z + Math.sin(a) * d;
        bol(J, [x, y + 0.2, z], 0.9 + r() * 0.7, campur(warna('#6d6a66'), warna('#57534f'), r()), { seg: 7, cincin: 5, kasar: 0.5, sy: 0.75, seed: k + 50 });
        bol(J, [x + 0.3, y + 0.9, z + 0.2], 0.22, '#ff8a2a', { seg: 5, cincin: 4, bahan: 1, uv: [0.45, 0] });
      }
    } else {
      for (let k = 0; k < 6; k++) {
        const a = r() * 6.28, d = 0.6 + r() * 2.2, x = D.x + Math.cos(a) * d, z = D.z + Math.sin(a) * d;
        kristalOkta(J, [x, y + 0.6 + r() * 0.5, z], 0.3 + r() * 0.25, 0.8 + r() * 0.8, '#6fe8ff', 1, 0.75);
      }
      cincinRune(J, [D.x, y + 0.06, D.z], [0, 1, 0], 3.3, '#6fe8ff', 0.5, 0.05);
    }
  }
  return J;
}
