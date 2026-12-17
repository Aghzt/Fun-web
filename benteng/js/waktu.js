'use strict';
// Siklus hari Benteng Arkana: fajar -> siang (gaya Diorama Realis) -> senja -> malam (gaya Neon Arkana) -> fajar.
// f = posisi dalam satu hari (0..1). Matahari terbit sekitar f 0.98, terbenam sekitar f 0.57.

const PANJANG_HARI = 360;   // detik game untuk satu hari penuh (pada kecepatan 1x)
const FASE_HARI = [
  { id: 'fajar', nama: 'Fajar', dari: 0.93, ke: 0.06, ikon: '🌅' },
  { id: 'siang', nama: 'Siang', dari: 0.06, ke: 0.48, ikon: '☀️' },
  { id: 'senja', nama: 'Senja', dari: 0.48, ke: 0.61, ikon: '🌇' },
  { id: 'malam', nama: 'Malam', dari: 0.61, ke: 0.93, ikon: '🌙' },
];
function faseHari(f) {
  for (const F of FASE_HARI) {
    if (F.dari < F.ke ? (f >= F.dari && f < F.ke) : (f >= F.dari || f < F.ke)) return F;
  }
  return FASE_HARI[1];
}

const h3 = s => warna(s);
// titik kunci cahaya sepanjang hari (diinterpolasi halus)
const KUNCI_HARI = [
  // f     sinar matahari         ambien atas          ambien bawah          langit atas  ufuk       kabut      jarak kabut  malam emisi kontras lampu awan hangat
  [0.00, [1.25, 0.74, 0.5], [0.36, 0.34, 0.46], [0.27, 0.22, 0.22], '#5d6db0', '#ffb07c', '#e3b39f', 430, 0.22, 1.15, 0.3, 0.9, 1.0, 1.0],
  [0.07, [1.32, 1.02, 0.8], [0.42, 0.46, 0.58], [0.33, 0.29, 0.25], '#5b86cc', '#f2d6bc', '#d9d6cf', 520, 0.0, 1.0, 0.35, 0.4, 1.0, 0.35],
  [0.20, [1.3, 1.13, 0.95], [0.42, 0.5, 0.63], [0.34, 0.31, 0.26], '#5b8fd2', '#d3e2ea', '#cddbe2', 560, 0.0, 1.0, 0.35, 0.3, 1.0, 0.0],
  [0.40, [1.32, 1.1, 0.9], [0.42, 0.48, 0.6], [0.35, 0.31, 0.26], '#5a8ad0', '#dde2e2', '#d4dbde', 560, 0.0, 1.0, 0.35, 0.3, 1.0, 0.1],
  [0.49, [1.4, 0.9, 0.58], [0.4, 0.38, 0.5], [0.33, 0.26, 0.24], '#5468b2', '#ffc58a', '#e6bf9e', 500, 0.05, 1.05, 0.32, 0.6, 1.0, 0.75],
  [0.555, [1.3, 0.6, 0.36], [0.34, 0.27, 0.42], [0.25, 0.17, 0.2], '#3e3f8c', '#ff8a5c', '#cf8c7a', 430, 0.2, 1.15, 0.3, 1.0, 0.9, 1.0],
  [0.60, [0.52, 0.4, 0.7], [0.18, 0.16, 0.33], [0.12, 0.09, 0.18], '#1a1e52', '#7c4a8c', '#3d2c5e', 380, 0.65, 1.35, 0.25, 1.4, 0.7, 0.5],
  [0.66, [0.3, 0.4, 0.78], [0.12, 0.14, 0.3], [0.07, 0.06, 0.15], '#070b20', '#2d2160', '#161140', 360, 1.0, 1.45, 0.2, 1.7, 0.55, 0.0],
  [0.87, [0.3, 0.4, 0.78], [0.12, 0.14, 0.3], [0.07, 0.06, 0.15], '#070b20', '#2d2160', '#161140', 360, 1.0, 1.45, 0.2, 1.7, 0.55, 0.0],
  [0.935, [0.52, 0.46, 0.74], [0.19, 0.19, 0.35], [0.13, 0.11, 0.19], '#1d2758', '#8a5a8c', '#45385e', 380, 0.6, 1.3, 0.25, 1.3, 0.7, 0.4],
].map(k => ({ f: k[0], sunC: k[1], ambT: k[2], ambB: k[3], atas: h3(k[4]), ufuk: h3(k[5]), fog: h3(k[6]), fogJarak: k[7], malam: k[8], emisi: k[9], kontras: k[10], lampu: k[11], awan: k[12], hangat: k[13] }));

const campurA = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
function arahMatahari(f) {
  // busur matahari: terbit di timur (+x) sedikit ke selatan, terbenam di barat
  const terbit = -0.03, terbenam = 0.575;
  const a = (f - terbit) / (terbenam - terbit) * Math.PI;
  const sun = satuan([Math.cos(a) * 0.95, Math.max(0.0, Math.sin(a)) * 0.95 + 0.02, 0.5]);
  // bulan: busur malam dari timur ke barat
  let fm = f < 0.5 ? f + 1 : f;
  const b = (fm - terbenam) / (1 + terbit - terbenam) * Math.PI;
  const bulan = satuan([Math.cos(b) * 0.7, 0.45 + Math.sin(b) * 0.45, 0.42]);
  // pindah sumber cahaya saat cahaya redup (senja akhir & fajar awal)
  let w;
  if (f >= 0.5 && f < 0.75) w = halus(0.565, 0.615, f);
  else if (f >= 0.75) w = 1 - halus(0.955, 0.995, f);
  else w = 1 - halus(-0.01, 0.025, f);
  const d = satuan(campurA(sun, bulan, w));
  d[1] = Math.max(d[1], 0.16);   // bayangan tidak terlalu panjang
  return { arah: satuan(d), sun, bulan, w };
}

// parameter cahaya untuk renderer (dipakai sebagai opsi.param di lukis)
function cahayaHari(f) {
  f = ((f % 1) + 1) % 1;
  const K = KUNCI_HARI;
  let i = K.length - 1;
  for (let k = 0; k < K.length; k++) if (K[k].f <= f) i = k;
  const A = K[i], B = K[(i + 1) % K.length];
  const fB = B.f <= A.f ? B.f + 1 : B.f;
  const t = halus(0, 1, (f - A.f) / (fB - A.f));
  const m = arahMatahari(f);
  const P = {};
  for (const k of ['sunC', 'ambT', 'ambB', 'atas', 'ufuk', 'fog']) P[k] = campurA(A[k], B[k], t);
  for (const k of ['fogJarak', 'malam', 'emisi', 'kontras', 'lampu', 'awan', 'hangat']) P[k] = lerp(A[k], B[k], t);
  P.matahari = m.arah;
  // cakram matahari di langit: arah matahari asli saat siang, bulan saat malam
  P.cakram = m.w < 0.5 ? m.sun : m.bulan;
  P.fase = faseHari(f);
  return P;
}
