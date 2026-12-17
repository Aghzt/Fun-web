'use strict';
// Model 3D pasukan, kapten, makhluk, dan mesin kepung. Semua dibuat dari bentuk dasar lewat kode.
// Tiap model menghadap +z, kaki di y = 0, tinggi orang ~2 m.

const W = h => (typeof h === 'string' ? warna(h) : h);
const kotakDi = (J, p, s, col, b = 0, yaw = 0, pitch = 0, roll = 0, uv) => {
  const i0 = J.n; J.kotak(m4model(p, yaw, pitch, roll), s[0], s[1], s[2], W(col), b);
  if (uv) J.setel(i0, (d, i) => { d[i + 9] = uv[0]; d[i + 10] = uv[1]; });
};
const tab = (J, a, b, r0, r1, col, sisi = 6, opt = {}) => J.tabung(a, b, r0, r1, sisi, W(col), opt);
const bol = (J, c, r, col, opt = {}) => J.bola(c, r, W(col), opt);
function cakram(J, c, ax, r, col, sisi = 12, b = 0, uv = [0, 0]) {
  ax = satuan(ax); const ref = Math.abs(ax[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0];
  const u = satuan(silang(ax, ref)), v = silang(ax, u), C = W(col);
  const P = a => tambah(c, tambah(kali(u, Math.cos(a) * r), kali(v, Math.sin(a) * r)));
  for (let i = 0; i < sisi; i++) {
    const a0 = i / sisi * Math.PI * 2, a1 = (i + 1) / sisi * Math.PI * 2;
    J.titik(c, ax, C, uv, b); J.titik(P(a0), ax, C, uv, b); J.titik(P(a1), ax, C, uv, b);
  }
}
// silinder tertutup di kedua ujung
function silinder(J, a, b, r, col, sisi = 10, bahan = 0, uv) {
  tab(J, a, b, r, r, col, sisi, { bahan, uv, tutup: true });
  cakram(J, a, kurang(a, b), r, col, sisi, bahan, uv || [0, 0]);
}
// cincin bercahaya (rune) mengelilingi sumbu a->b
function cincinRune(J, c, ax, r, col, kuat = 0.8, tebal = 0.05) {
  const d = kali(satuan(ax), tebal / 2);
  tab(J, kurang(c, d), tambah(c, d), r, r, col, 12, { bahan: 1, uv: [kuat, 0] });
}
// rantai titik (mis. dahan, tanduk) sebagai tabung bersambung
function rantai(J, pts, r0, r1, col, sisi = 5, opt = {}) {
  for (let i = 0; i < pts.length - 1; i++) {
    const t0 = i / (pts.length - 1), t1 = (i + 1) / (pts.length - 1);
    tab(J, pts[i], pts[i + 1], lerp(r0, r1, t0), lerp(r0, r1, t1), col, sisi, opt);
  }
}
// oktahedron (kristal / prisma)
function kristalOkta(J, c, r, h, col, b = 1, kuat = 0.9) {
  const C = W(col), top = [c[0], c[1] + h, c[2]], bot = [c[0], c[1] - h, c[2]];
  const s = [[r, 0], [0, r], [-r, 0], [0, -r]].map(([x, z]) => [c[0] + x, c[1], c[2] + z]);
  const uv = [[kuat, 0], [kuat, 0], [kuat, 0]];
  for (let i = 0; i < 4; i++) { const a = s[i], q = s[(i + 1) % 4]; J.segitiga(top, q, a, C, b, uv); J.segitiga(bot, a, q, C, b, uv); }
}
// bidang kain melambai (jubah punggung): bahan 13, uv.y = bobot
function kain(J, atasKiri, atasKanan, bawahKiri, bawahKanan, col, seg = 4) {
  const C = W(col);
  for (let i = 0; i < seg; i++) {
    const t0 = i / seg, t1 = (i + 1) / seg;
    const A = campur(atasKiri, bawahKiri, t0), B = campur(atasKanan, bawahKanan, t0), Cc = campur(atasKanan, bawahKanan, t1), D = campur(atasKiri, bawahKiri, t1);
    J.segiempat(A, B, Cc, D, C, 13, [[0, t0], [1.3, t0], [1.3, t1], [0, t1]]);
  }
}

// ---------------------------------------------------------------------------
// Orang parametris
// ---------------------------------------------------------------------------
function posisiTangan(o) {
  const s = o.senjata;
  let kanan = [0.36, 0.95, 0.06], kiri = [-0.36, 0.95, 0.06];
  if (['tombak', 'tongkat', 'payung', 'lentera', 'tongkatAkar', 'tongkatBulan', 'glaive'].includes(s)) { kanan = [0.38, 1.08, 0.26]; kiri = [-0.3, 1.22, 0.34]; }
  if (['senapan', 'sniper', 'penyembur'].includes(s)) { kanan = [0.15, 1.12, 0.2]; kiri = [0.02, 1.18, 0.55]; }
  if (s === 'busur') { kiri = [-0.1, 1.32, 0.64]; kanan = [0.14, 1.34, 0.08]; }
  if (['baton', 'gada', 'pemukul', 'kunci'].includes(s)) kanan = [0.36, 1.02, 0.3];
  if (s === 'belati' || s === 'sabit') { kanan = [0.36, 1.05, 0.34]; kiri = [-0.36, 1.05, 0.34]; }
  if (s === 'palu' || s === 'paluBesar') { kanan = [0.26, 1.05, 0.3]; kiri = [0.12, 0.95, 0.3]; }
  if (s === 'prisma') kiri = [-0.3, 1.3, 0.36];
  if (s === 'tombakPendek') kanan = [0.34, 1.1, 0.3];
  if (o.perisai) kiri = [-0.22, 1.1, 0.42];
  if (s === 'kotakMedis') kanan = [0.36, 0.98, 0.16];
  return { kanan, kiri };
}

function senjata(J, o, kanan, kiri) {
  const s = o.senjata, R = W(o.rune || '#8fe3ff'), kayu = W('#5e4631'), besi = W('#6e747c'), gelap = W('#24262b'), orb = W(o.orb || '#9fe8ff');
  const [hx, hy, hz] = kanan;
  if (s === 'tombak') {
    tab(J, [hx, 0.12, hz], [hx, 2.55, hz], 0.03, 0.03, kayu, 5);
    tab(J, [hx, 2.5, hz], [hx, 2.62, hz], 0.05, 0.05, besi, 6);
    tab(J, [hx, 2.6, hz], [hx, 3.0, hz], 0.075, 0, R, 4, { bahan: 1, uv: [0.75, 0] });
  } else if (s === 'busur') {
    const c = tambah(kiri, [0, 0, -0.42]), pts = [];
    for (let i = 0; i <= 8; i++) { const a = -1.15 + i / 8 * 2.3; pts.push(tambah(c, [0, Math.sin(a) * 0.78, Math.cos(a) * 0.5])); }
    rantai(J, pts, 0.03, 0.03, o.daun ? '#5a7a32' : '#2a2a30', 5);
    tab(J, pts[0], kanan, 0.008, 0.008, '#d8d0c0', 3, { bahan: 6 }); tab(J, kanan, pts[8], 0.008, 0.008, '#d8d0c0', 3, { bahan: 6 });
    tab(J, kanan, tambah(kiri, [0, 0, 0.18]), 0.012, 0.012, '#8a7a5a', 3);
    tab(J, tambah(kiri, [0, 0, 0.18]), tambah(kiri, [0, 0, 0.3]), 0.03, 0, R, 4, { bahan: 1, uv: [0.6, 0] });
    if (o.daun) for (let i = 0; i < 3; i++) bol(J, pts[2 + i * 2], 0.06, '#7fc04a', { seg: 5, cincin: 4, kasar: 0.4 });
  } else if (s === 'tombakPendek') {
    const a = [hx, hy - 0.15, hz - 0.5], b = [hx, hy + 0.25, hz + 1.5];
    tab(J, a, b, 0.035, 0.03, besi, 5);
    tab(J, b, tambah(b, [0, 0.07, 0.38]), 0.07, 0, R, 4, { bahan: 1, uv: [0.8, 0] });
  } else if (s === 'tongkat' || s === 'tongkatAkar' || s === 'tongkatBulan' || s === 'lentera') {
    const atas = 2.15;
    if (s === 'tongkatAkar') {
      rantai(J, [[hx, 0.05, hz], [hx + 0.05, 0.8, hz - 0.03], [hx - 0.04, 1.5, hz + 0.02], [hx + 0.03, 2.1, hz]], 0.05, 0.035, '#5a3f28', 5);
      for (let i = 0; i < 4; i++) { const a = i * 1.6; tab(J, [hx, 2.05, hz], [hx + Math.cos(a) * 0.18, 2.4, hz + Math.sin(a) * 0.18], 0.025, 0.012, '#5a3f28', 4); }
      for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.4; bol(J, [hx + Math.cos(a) * 0.17, 2.3 + (i % 2) * 0.1, hz + Math.sin(a) * 0.17], 0.07, '#5f9a3a', { seg: 5, cincin: 4, kasar: 0.4, bahan: 3, uv: [0, 0.4] }); }
      bol(J, [hx, 2.28, hz], 0.11, orb, { seg: 8, cincin: 6, bahan: 1, uv: [0.95, 0] });
    } else if (s === 'tongkatBulan') {
      tab(J, [hx, 0.05, hz], [hx, atas, hz], 0.03, 0.03, '#d8dee6', 6);
      const pts = []; for (let i = 0; i <= 8; i++) { const a = -0.9 + i / 8 * 4.4; pts.push([hx + Math.cos(a) * 0.24, atas + 0.22 + Math.sin(a) * 0.24, hz]); }
      rantai(J, pts, 0.045, 0.02, '#e8c66a', 5, { bahan: 1, uv: [0.6, 0] });
      bol(J, [hx, atas + 0.22, hz], 0.09, orb, { seg: 8, cincin: 6, bahan: 1, uv: [1.0, 0] });
    } else if (s === 'lentera') {
      tab(J, [hx, 0.05, hz], [hx, atas + 0.1, hz], 0.03, 0.03, '#d8dee6', 6);
      tab(J, [hx, atas + 0.1, hz], [hx, atas + 0.1, hz + 0.3], 0.025, 0.025, '#d8dee6', 5);
      kotakDi(J, [hx, atas - 0.32, hz + 0.3], [0.2, 0.3, 0.2], '#e8c66a');
      kotakDi(J, [hx, atas - 0.29, hz + 0.3], [0.23, 0.24, 0.16], orb, 1, 0, 0, 0, [1.0, 0]);
      tab(J, [hx, atas - 0.02, hz + 0.3], [hx, atas + 0.1, hz + 0.3], 0.01, 0.01, gelap, 3);
    } else {
      tab(J, [hx, 0.05, hz], [hx, atas, hz], 0.035, 0.03, '#3d2c22', 6);
      for (let i = 0; i < 3; i++) { const a = i * 2.094; tab(J, [hx, atas - 0.05, hz], [hx + Math.cos(a) * 0.13, atas + 0.22, hz + Math.sin(a) * 0.13], 0.025, 0.01, '#8a7a5a', 4); }
      bol(J, [hx, atas + 0.14, hz], 0.13, orb, { seg: 10, cincin: 7, bahan: 1, uv: [0.95, 0] });
      if (o.batu) for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.3; bol(J, [hx + Math.cos(a) * 0.32, atas + 0.1 + (i % 2) * 0.15, hz + Math.sin(a) * 0.32], 0.08, '#7d7468', { seg: 5, cincin: 4, kasar: 0.5, seed: i }); }
      if (o.bayang) for (let i = 0; i < 3; i++) { const a = i * 2.1; bol(J, [hx + Math.cos(a) * 0.3, atas - 0.2 + i * 0.12, hz + Math.sin(a) * 0.3], 0.06, '#5a2fa0', { seg: 6, cincin: 4, bahan: 1, uv: [0.5, 0] }); }
    }
  } else if (s === 'payung') {
    // payung tertutup dipakai seperti tongkat: pegangan di tangan, ujung di tanah
    const H = W('#141218'), E = W(o.aksen || '#d9b45a');
    tab(J, [hx, 0.0, hz], [hx, 0.14, hz], 0.012, 0.02, E, 5);
    tab(J, [hx, 0.14, hz], [hx, 0.55, hz], 0.02, 0.12, H, 8);
    tab(J, [hx, 0.55, hz], [hx, 1.05, hz], 0.12, 0.035, H, 8);
    tab(J, [hx, 0.5, hz], [hx, 0.56, hz], 0.125, 0.125, '#7b4dff', 10, { bahan: 1, uv: [0.55, 0] });
    tab(J, [hx, 1.0, hz], [hx, hy + 0.05, hz], 0.022, 0.022, H, 6);
    rantai(J, [[hx, hy + 0.05, hz], [hx, hy + 0.17, hz], [hx, hy + 0.24, hz + 0.06], [hx, hy + 0.21, hz + 0.14], [hx, hy + 0.13, hz + 0.15]], 0.03, 0.028, E, 6);
  } else if (s === 'glaive') {
    tab(J, [hx, 0.15, hz], [hx, 2.3, hz], 0.03, 0.03, '#2a1d45', 6);
    const pts = [[hx, 2.25, hz], [hx + 0.12, 2.5, hz], [hx + 0.02, 2.62, hz], [hx + 0.16, 2.92, hz]];
    rantai(J, pts, 0.07, 0.02, R, 4, { bahan: 1, uv: [0.9, 0] });
    tab(J, [hx, 1.6, hz], [hx, 1.7, hz], 0.05, 0.05, R, 6, { bahan: 1, uv: [0.6, 0] });
  } else if (s === 'senapan' || s === 'sniper') {
    const L = s === 'sniper' ? 1.5 : 1.05;
    kotakDi(J, [0.1, 1.1, 0.42 + (L - 1.05) / 2], [0.12, 0.15, L], gelap);
    kotakDi(J, [0.1, 0.98, 0.18], [0.1, 0.16, 0.1], gelap);
    tab(J, [0.1, 1.19, 0.4 + L / 2 + 0.2], [0.1, 1.19, 0.4 + L / 2 + 0.55], 0.032, 0.032, besi, 6);
    for (let i = 0; i < 2; i++) cincinRune(J, [0.1, 1.18, 0.55 + i * 0.25 + (L - 1.05) * 0.4], [0, 0, 1], 0.09, R, 0.8, 0.05);
    tab(J, [0.1, 1.31, 0.3], [0.1, 1.31, s === 'sniper' ? 0.85 : 0.6], 0.045, 0.045, besi, 6);
    if (s === 'sniper') cakram(J, [0.1, 1.31, 0.86], [0, 0, 1], 0.04, R, 8, 1, [0.9, 0]);
  } else if (s === 'penyembur') {
    kotakDi(J, [0.12, 1.04, 0.45], [0.14, 0.16, 0.7], gelap);
    tab(J, [0.12, 1.12, 0.8], [0.12, 1.14, 1.12], 0.06, 0.08, besi, 8);
    bol(J, [0.12, 1.14, 1.16], 0.06, '#ffb347', { seg: 6, cincin: 5, bahan: 1, uv: [1.0, 0] });
    rantai(J, [[0.12, 1.0, 0.2], [0.25, 0.85, -0.05], [0.18, 1.0, -0.3]], 0.03, 0.03, '#2a2a2a', 5);
  } else if (s === 'baton') {
    tab(J, kanan, tambah(kanan, [0, -0.08, 0.5]), 0.03, 0.03, gelap, 5);
    bol(J, tambah(kanan, [0, -0.08, 0.52]), 0.045, R, { seg: 6, cincin: 4, bahan: 1, uv: [0.9, 0] });
  } else if (s === 'gada' || s === 'pemukul') {
    tab(J, tambah(kanan, [0, -0.1, -0.05]), tambah(kanan, [0, 0.35, 0.35]), 0.03, 0.03, s === 'gada' ? '#c9b06a' : gelap, 5);
    const k = tambah(kanan, [0, 0.42, 0.42]);
    bol(J, k, 0.13, s === 'gada' ? '#e6ecf3' : '#3a2266', { seg: 7, cincin: 5, kasar: s === 'gada' ? 0.3 : 0 });
    tab(J, tambah(k, [0, -0.02, 0]), tambah(k, [0, 0.03, 0]), 0.14, 0.14, R, 10, { bahan: 1, uv: [0.7, 0] });
  } else if (s === 'kunci') {
    tab(J, kanan, tambah(kanan, [0, 0.1, 0.42]), 0.03, 0.03, besi, 5);
    kotakDi(J, tambah(kanan, [0, 0.05, 0.44]), [0.16, 0.16, 0.06], besi);
  } else if (s === 'belati' || s === 'sabit') {
    for (const h of [kanan, kiri]) {
      if (s === 'belati') { kotakDi(J, tambah(h, [0, -0.02, 0.04]), [0.03, 0.06, 0.38], '#b8bcc4', 0, 0, -0.3); }
      else {
        const pts = []; for (let i = 0; i <= 6; i++) { const a = -1.2 + i / 6 * 2.4; pts.push(tambah(h, [0, 0.05 + Math.sin(a) * 0.32, 0.1 + Math.cos(a) * 0.32])); }
        rantai(J, pts, 0.035, 0.015, R, 4, { bahan: 1, uv: [0.7, 0] });
      }
    }
  } else if (s === 'palu' || s === 'paluBesar') {
    const besar = s === 'paluBesar';
    tab(J, [0.2, 0.55, 0.3], [0.2, besar ? 2.0 : 1.85, 0.3], 0.035, 0.035, besar ? gelap : kayu, 6);
    const hy2 = besar ? 2.0 : 1.85, ux = besar ? 0.75 : 0.5;
    kotakDi(J, [0.2, hy2 - 0.05, 0.3], [ux, besar ? 0.42 : 0.3, besar ? 0.42 : 0.3], besar ? '#3a3a40' : besi);
    kotakDi(J, [0.2, hy2 + (besar ? 0.08 : 0.04), 0.3], [ux + 0.02, 0.06, (besar ? 0.42 : 0.3) + 0.02], R, 1, 0, 0, 0, [0.85, 0]);
  } else if (s === 'kotakMedis') {
    kotakDi(J, tambah(kanan, [0, -0.25, 0.05]), [0.14, 0.22, 0.3], '#f2f4f5');
    kotakDi(J, tambah(kanan, [0.075, -0.16, 0.05]), [0.01, 0.04, 0.16], '#43e07a', 1, 0, 0, 0, [0.9, 0]);
    kotakDi(J, tambah(kanan, [0.075, -0.2, 0.05]), [0.01, 0.12, 0.05], '#43e07a', 1, 0, 0, 0, [0.9, 0]);
  } else if (s === 'prisma') {
    kristalOkta(J, tambah(kiri, [0, 0.32, 0]), 0.13, 0.2, o.aksen || '#2fd3e6', 1, 0.9);
    cincinRune(J, tambah(kiri, [0, 0.32, 0]), [0.2, 1, 0.1], 0.26, o.aksen || '#2fd3e6', 0.7, 0.02);
  }
  // perisai
  if (o.perisai === 'huru') {
    kotakDi(J, [-0.24, 0.42, 0.52], [0.72, 1.32, 0.06], '#2b3642', 10);
    kotakDi(J, [-0.24, 1.38, 0.555], [0.5, 0.12, 0.02], '#9fb4c4', 10);
    kotakDi(J, [-0.24, 1.62, 0.555], [0.66, 0.05, 0.02], R, 1, 0, 0, 0, [0.7, 0]);
    kotakDi(J, [-0.24, 0.5, 0.555], [0.66, 0.05, 0.02], R, 1, 0, 0, 0, [0.5, 0]);
  } else if (o.perisai === 'holo') {
    const C = W(o.rune || '#2fd3e6');
    for (let i = 0; i < 5; i++) {
      const a0 = -0.6 + i * 0.24, a1 = a0 + 0.24, r = 0.75, cz = -0.05;
      const P = (a, y) => [-0.24 + Math.sin(a) * r, y, cz + Math.cos(a) * r];
      J.segiempat(P(a0, 0.35), P(a1, 0.35), P(a1, 1.75), P(a0, 1.75), C, 7, [[i * 1.6, 0], [i * 1.6 + 1.6, 0], [i * 1.6 + 1.6, 7], [i * 1.6, 7]]);
    }
    kotakDi(J, [-0.24, 1.0, 0.42], [0.16, 0.2, 0.12], '#e9eff3');
  } else if (o.perisai === 'cahaya') {
    const P = (x, y) => [-0.24 + x, y, 0.55], ps = [P(-0.34, 1.65), P(0.34, 1.65), P(0.3, 0.95), P(0, 0.4), P(-0.3, 0.95)];
    const C = W('#e6ecf3'), c0 = P(0, 1.15);
    for (let i = 0; i < 5; i++) { J.segitiga(c0, ps[i], ps[(i + 1) % 5], C, 10); }
    const pts = []; for (let i = 0; i <= 7; i++) { const a = 0.6 + i / 7 * 4.0; pts.push([-0.24 + Math.cos(a) * 0.17, 1.2 + Math.sin(a) * 0.17, 0.575]); }
    rantai(J, pts, 0.035, 0.02, o.aksen || '#e8c66a', 4, { bahan: 1, uv: [0.8, 0] });
  }
}

function kepala(J, o, c) {
  const k = o.kepala || 'polos', KU = W(o.kulit || '#c99a74'), H = W(o.helm || '#6e747c');
  const mata = () => { for (const s of [-1, 1]) kotakDi(J, [s * 0.072, c[1] - 0.01, c[2] + 0.168], [0.045, 0.05, 0.025], '#17151a'); };
  const jenggot = () => { if (!o.jenggot) return; bol(J, [c[0], c[1] - 0.13, c[2] + 0.11], 0.12, o.jenggot, { seg: 8, cincin: 6, sy: 1.25 }); tab(J, [c[0], c[1] - 0.2, c[2] + 0.13], [c[0], c[1] - 0.45, c[2] + 0.12], 0.1, 0.02, o.jenggot, 6); };
  if (k === 'apiHitam') {
    // kepala api hitam: inti gelap + lidah api yang menjulang
    bol(J, c, 0.19, '#0c0a12', { seg: 10, cincin: 8, bahan: 14, uv: [0, 0.2] });
    const lidah = [[0, 0.62, 0], [0.11, 0.48, -0.05], [-0.12, 0.5, -0.04], [0.06, 0.42, 0.09], [-0.07, 0.4, 0.1], [0.15, 0.34, 0.02], [-0.15, 0.36, -0.02], [0, 0.45, -0.13]];
    lidah.forEach(([x, h, z], i) => {
      const b = [c[0] + x * 0.9, c[1] + 0.05, c[2] + z], t = [c[0] + x * 1.6, c[1] + h, c[2] + z * 1.5 - 0.06];
      const i0 = J.n; tab(J, b, t, 0.1, 0, '#a46bff', 6, { bahan: 14 });
      J.setel(i0, (d, q) => { d[q + 9] = i * 1.7; d[q + 10] = jepit((d[q + 1] - c[1]) / h, 0, 1); });
    });
    for (const s of [-1, 1]) kotakDi(J, [s * 0.075, c[1] - 0.02, c[2] + 0.175], [0.075, 0.028, 0.02], '#ffe7a8', 1, 0, 0, s * 0.18, [1.0, 0]);
    tab(J, [0, c[1] - 0.3, 0], [0, c[1] - 0.06, -0.02], 0.2, 0.27, '#16141b', 10);   // kerah mantel tinggi
    return;
  }
  bol(J, c, 0.19, KU, { seg: 10, cincin: 8 });
  const tutupMata = ['visor', 'masker', 'las', 'tanduk'].includes(k);
  if (!tutupMata) mata();
  if (k === 'helm' || k === 'visor' || k === 'masker' || k === 'tanduk' || k === 'las') {
    bol(J, [c[0], c[1] + 0.03, c[2] - 0.01], 0.218, H, { seg: 10, cincin: 8, potong: 0.56 });
    tab(J, [c[0], c[1] + 0.0, c[2]], [c[0], c[1] + 0.03, c[2]], 0.225, 0.225, H, 12);
    bol(J, [c[0], c[1] - 0.02, c[2] - 0.05], 0.2, H, { seg: 8, cincin: 6, sy: 0.9 });
  }
  if (k === 'helm') kotakDi(J, [c[0], c[1] - 0.06, c[2] + 0.2], [0.035, 0.12, 0.03], H);
  if (k === 'visor') {
    const v = o.visor;
    kotakDi(J, [c[0], c[1] - 0.06, c[2] + 0.12], [0.34, 0.12, 0.13], v || '#1a2430', v ? 1 : 10, 0, 0, 0, v ? [0.7, 0] : undefined);
    kotakDi(J, [c[0], c[1] - 0.2, c[2] + 0.1], [0.28, 0.1, 0.12], H);
  }
  if (k === 'masker') {
    kotakDi(J, [c[0], c[1] - 0.2, c[2] + 0.1], [0.3, 0.22, 0.16], '#2a2a2e');
    for (const s of [-1, 1]) { silinder(J, [s * 0.1, c[1] - 0.12, c[2] + 0.18], [s * 0.15, c[1] - 0.2, c[2] + 0.28], 0.06, '#3a3a40', 8); cakram(J, [s * 0.072, c[1] - 0.0, c[2] + 0.19], [0, 0, 1], 0.045, o.rune || '#ff8a1e', 8, 1, [0.6, 0]); }
  }
  if (k === 'las') {
    kotakDi(J, [c[0], c[1] - 0.22, c[2] + 0.15], [0.34, 0.38, 0.05], '#3a3a40');
    kotakDi(J, [c[0], c[1] - 0.04, c[2] + 0.18], [0.24, 0.045, 0.02], o.rune || '#ff8a1e', 1, 0, 0, 0, [0.7, 0]);
  }
  if (k === 'tanduk') {
    kotakDi(J, [c[0], c[1] - 0.06, c[2] + 0.19], [0.26, 0.04, 0.03], o.rune || '#ff8a1e', 1, 0, 0, 0, [0.9, 0]);
    for (const s of [-1, 1]) rantai(J, [[s * 0.17, c[1] + 0.1, c[2]], [s * 0.32, c[1] + 0.2, c[2] - 0.02], [s * 0.38, c[1] + 0.38, c[2] - 0.05], [s * 0.33, c[1] + 0.52, c[2] - 0.06]], 0.06, 0.012, '#d8ccb0', 6);
    jenggot();
  }
  if (k === 'tudung' || k === 'cadar') {
    const T = o.tudung || '#4d5a33';
    bol(J, [c[0], c[1] + 0.02, c[2] - 0.025], 0.238, T, { seg: 10, cincin: 8, potong: 0.62 });
    tab(J, [c[0], c[1] - 0.08, c[2] - 0.12], [c[0], c[1] - 0.36, c[2] - 0.17], 0.2, 0.26, T, 8);
    if (k === 'cadar') kotakDi(J, [c[0], c[1] - 0.2, c[2] + 0.06], [0.33, 0.19, 0.17], o.cadar || '#201e29');
  }
  if (k === 'topi') {
    bol(J, [c[0], c[1] + 0.04, c[2]], 0.205, o.topi || '#33465e', { seg: 10, cincin: 8, potong: 0.45 });
    kotakDi(J, [c[0], c[1] + 0.06, c[2] + 0.16], [0.3, 0.03, 0.2], o.topi || '#33465e');
  }
  if (k === 'topiKeras') {
    bol(J, [c[0], c[1] + 0.05, c[2]], 0.22, o.topi || '#f2c230', { seg: 10, cincin: 8, potong: 0.5 });
    silinder(J, [c[0], c[1] + 0.045, c[2] + 0.02], [c[0], c[1] + 0.065, c[2] + 0.02], 0.28, o.topi || '#f2c230', 12);
  }
  if (k === 'rambut' || k === 'kacamata' || k === 'mahkota') {
    const RB = o.rambut || '#2a2a33';
    bol(J, [c[0], c[1] + 0.035, c[2] - 0.02], 0.207, RB, { seg: 10, cincin: 8, potong: 0.55 });
    if (o.gaya === 'sanggul') { bol(J, [c[0], c[1] + 0.17, c[2] - 0.14], 0.1, RB, { seg: 8, cincin: 6 }); tab(J, [c[0] - 0.12, c[1] + 0.2, c[2] - 0.14], [c[0] + 0.12, c[1] + 0.14, c[2] - 0.12], 0.012, 0.012, o.visor || '#2fd3e6', 4, { bahan: 1, uv: [0.8, 0] }); }
    if (o.gaya === 'jabrik') for (let i = 0; i < 7; i++) { const a = -1.4 + i * 0.47; tab(J, [c[0] + Math.sin(a) * 0.12, c[1] + 0.12, c[2] - 0.05 + Math.cos(a) * 0.04], [c[0] + Math.sin(a) * 0.22, c[1] + 0.36 - Math.abs(a) * 0.05, c[2] - 0.2], 0.07, 0, RB, 5); }
    if (k === 'mahkota' || o.kapten && !o.gaya && k !== 'kacamata') {
      bol(J, [c[0], c[1] - 0.05, c[2] - 0.1], 0.2, RB, { seg: 8, cincin: 6, sy: 1.3 });
      tab(J, [c[0], c[1] - 0.1, c[2] - 0.12], [c[0], c[1] - 0.7, c[2] - 0.2], 0.19, 0.12, RB, 8);
    }
    if (k === 'mahkota') {
      const E = o.aksen || '#e8c66a';
      tab(J, [c[0], c[1] + 0.1, c[2]], [c[0], c[1] + 0.15, c[2]], 0.2, 0.2, E, 12);
      for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; tab(J, [c[0] + Math.cos(a) * 0.19, c[1] + 0.14, c[2] + Math.sin(a) * 0.19], [c[0] + Math.cos(a) * 0.2, c[1] + 0.27 + (i === 0 ? 0 : 0), c[2] + Math.sin(a) * 0.2], 0.035, 0, E, 4); }
      const pts = []; for (let i = 0; i <= 6; i++) { const a = 0.9 + i / 6 * 4.5; pts.push([c[0] + Math.cos(a) * 0.08, c[1] + 0.34 + Math.sin(a) * 0.08, c[2] + 0.17]); }
      rantai(J, pts, 0.025, 0.012, o.orb || '#bfe4ff', 4, { bahan: 1, uv: [0.9, 0] });
    }
  }
  if (k === 'kacamata' || o.kacamata) {
    tab(J, [c[0], c[1] + 0.02, c[2]], [c[0], c[1] + 0.07, c[2]], 0.198, 0.198, '#1d1630', 12);
    for (const s of [-1, 1]) silinder(J, [s * 0.075, c[1] + 0.03, c[2] + 0.16], [s * 0.075, c[1] + 0.03, c[2] + 0.22], 0.06, o.kacamata || '#ffd21f', 10, 1, [0.7, 0]);
  }
  if (k === 'akar') {
    bol(J, [c[0], c[1] + 0.035, c[2] - 0.02], 0.205, '#d8d4c8', { seg: 10, cincin: 8, potong: 0.5 });
    for (const s of [-1, 1]) {
      rantai(J, [[s * 0.15, c[1] + 0.12, c[2]], [s * 0.28, c[1] + 0.32, c[2] - 0.02], [s * 0.34, c[1] + 0.55, c[2] - 0.08], [s * 0.46, c[1] + 0.72, c[2] - 0.1]], 0.045, 0.015, '#5a3f28', 5);
      rantai(J, [[s * 0.3, c[1] + 0.38, c[2] - 0.03], [s * 0.18, c[1] + 0.6, c[2] - 0.05]], 0.025, 0.01, '#5a3f28', 4);
      for (let i = 0; i < 3; i++) bol(J, [s * (0.3 + i * 0.07), c[1] + 0.45 + i * 0.12, c[2] - 0.06], 0.06, '#6fa840', { seg: 5, cincin: 4, kasar: 0.4, bahan: 3, uv: [0, 0.3] });
    }
    jenggot();
  }
  if (k === 'jamur') {
    bol(J, [c[0], c[1] + 0.12, c[2]], 0.42, o.topi || '#c95b8a', { seg: 12, cincin: 8, potong: 0.5, sy: 0.55 });
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; bol(J, [c[0] + Math.cos(a) * 0.26, c[1] + 0.25, c[2] + Math.sin(a) * 0.26], 0.05, '#ffe9f4', { seg: 5, cincin: 4, bahan: 1, uv: [0.45, 0] }); }
  }
  if (k === 'polos' && o.rambut) bol(J, [c[0], c[1] + 0.035, c[2] - 0.02], 0.207, o.rambut, { seg: 10, cincin: 8, potong: 0.55 });
}

function tas(J, o) {
  const t = o.tas, R = W(o.rune || '#8fe3ff');
  if (t === 'panah') {
    tab(J, [0.12, 0.95, -0.2], [-0.12, 1.62, -0.25], 0.08, 0.09, '#6b4a2e', 8);
    for (let i = 0; i < 4; i++) kotakDi(J, [-0.1 + i * 0.03, 1.62, -0.24 - (i % 2) * 0.03], [0.02, 0.14, 0.05], o.daun ? '#8cd45a' : '#d8d0c0');
  } else if (t === 'medis') {
    kotakDi(J, [0, 0.95, -0.27], [0.42, 0.5, 0.2], '#f2f4f5');
    kotakDi(J, [0, 1.12, -0.375], [0.07, 0.2, 0.01], '#43e07a', 1, 0, 0, 0, [0.9, 0]);
    kotakDi(J, [0, 1.185, -0.375], [0.2, 0.07, 0.01], '#43e07a', 1, 0, 0, 0, [0.9, 0]);
  } else if (t === 'tangki') {
    for (const s of [-1, 1]) { silinder(J, [s * 0.12, 0.85, -0.3], [s * 0.12, 1.55, -0.3], 0.11, '#b6421f', 10); cincinRune(J, [s * 0.12, 1.2, -0.3], [0, 1, 0], 0.115, R, 0.8, 0.05); }
  } else if (t === 'tesla') {
    silinder(J, [0, 0.95, -0.28], [0, 1.25, -0.28], 0.14, '#2a1d45', 10);
    tab(J, [0, 1.25, -0.28], [0, 1.75, -0.28], 0.06, 0.04, '#6e747c', 6);
    for (let i = 0; i < 4; i++) cincinRune(J, [0, 1.32 + i * 0.1, -0.28], [0, 1, 0], 0.13 - i * 0.015, R, 0.9, 0.03);
    bol(J, [0, 1.82, -0.28], 0.08, R, { seg: 8, cincin: 6, bahan: 1, uv: [1.0, 0] });
  } else if (t === 'speaker') {
    kotakDi(J, [0, 0.8, -0.36], [0.66, 0.85, 0.34], '#2a1d45');
    for (const y of [1.0, 1.42]) { cakram(J, [0, y, -0.535], [0, 0, -1], 0.17, '#1a1426', 12); tab(J, [0, y, -0.53], [0, y, -0.545], 0.19, 0.19, R, 14, { bahan: 1, uv: [0.75, 0] }); }
  }
}

function orang(o) {
  const J = new Jaring(), KU = W(o.kulit || '#c99a74'), B = W(o.mantel || o.baju || '#55606e'), C = W(o.celana || '#2c313a'), SP = W('#1d1c21');
  const Z = o.zirah ? W(o.zirah) : null, mesin = !!o.mesin, R = W(o.rune || '#8fe3ff');
  const jubahPanjang = o.jubah && !o.zirah && !o.mantel, jubahPunggung = o.jubah && !jubahPanjang;
  const duduk = !!o.duduk;
  // kaki
  const iKaki = J.n;
  for (const s of [-1, 1]) {
    const x = s * 0.12;
    if (duduk) {
      tab(J, [x, 0.92, 0], [x * 1.4, 0.9, 0.42], 0.12, 0.1, C, 6);
      tab(J, [x * 1.4, 0.9, 0.42], [x * 1.5, 0.45, 0.5], 0.1, 0.09, C, 6);
      kotakDi(J, [x * 1.5, 0.3, 0.55], [0.18, 0.2, 0.3], SP);
    } else {
      tab(J, [x, 0.94, 0], [x, 0.16, 0.01], mesin ? 0.14 : 0.115, mesin ? 0.12 : 0.1, C, 6);
      kotakDi(J, [x, 0, 0.04], [0.2, 0.22, 0.32], mesin ? Z : SP);
      if (mesin) { kotakDi(J, [x, 0.42, 0.1], [0.2, 0.22, 0.08], Z); kotakDi(J, [x, 0.72, 0.06], [0.24, 0.2, 0.2], Z); }
    }
  }
  if (o.jalan && !duduk) J.setel(iKaki, (d, i) => { d[i + 9] = (o.fase || 0) + (d[i] > 0 ? Math.PI : 0); d[i + 10] = jepit((0.94 - d[i + 1]) / 0.94, 0, 1); d[i + 11] = 9; });
  // badan
  if (jubahPanjang) tab(J, [0, 0.03, 0], [0, 0.96, 0], 0.4, 0.27, o.jubah, 10);
  if (o.mantel) tab(J, [0, 0.32, 0], [0, 0.96, 0], 0.36, 0.27, o.mantel, 10);
  kotakDi(J, [0, 0.9, 0], [0.5, 0.62, 0.3], jubahPanjang ? W(o.jubah) : B);
  kotakDi(J, [0, 0.86, 0], [0.52, 0.1, 0.32], '#2b2622');
  if (o.rompi) { kotakDi(J, [0, 0.96, 0], [0.53, 0.5, 0.33], o.rompi); kotakDi(J, [0, 1.16, 0], [0.54, 0.05, 0.34], '#e8eef2'); }
  if (Z) {
    kotakDi(J, [0, 1.05, 0.02], [mesin ? 0.62 : 0.54, 0.44, mesin ? 0.4 : 0.33], Z);
    for (const s of [-1, 1]) bol(J, [s * (mesin ? 0.36 : 0.31), 1.46, 0], mesin ? 0.18 : 0.14, Z, { seg: 8, cincin: 6, sy: 0.75, potong: 0.7 });
  }
  if (mesin) {
    kotakDi(J, [0, 0.98, -0.28], [0.46, 0.56, 0.2], '#3a3d44');
    cakram(J, [0, 1.26, -0.385], [0, 0, -1], 0.11, R, 10, 1, [1.0, 0]);
    cakram(J, [0, 1.2, 0.215], [0, 0, 1], 0.07, R, 8, 1, [0.9, 0]);
  }
  if (o.kapten && o.aksen) kotakDi(J, [0, 1.25, 0.155], [0.12, 0.12, 0.02], o.aksen, 1, 0, 0, 0.78, [0.6, 0]);
  tab(J, [0, 1.5, 0], [0, 1.62, 0], 0.08, 0.08, KU, 6);
  // lengan
  const { kanan, kiri } = posisiTangan(o);
  for (const [s, h] of [[1, kanan], [-1, kiri]]) {
    const bahu = [s * 0.31, 1.44, 0], siku = tambah(kali(tambah(bahu, h), 0.5), [s * 0.07, -0.05, -0.07]);
    const lengan = Z && mesin ? Z : (jubahPanjang ? W(o.jubah) : B);
    tab(J, bahu, siku, mesin ? 0.11 : 0.085, mesin ? 0.1 : 0.08, lengan, 6);
    tab(J, siku, h, mesin ? 0.1 : 0.078, mesin ? 0.09 : 0.07, Z && (mesin || o.perisai) ? Z : lengan, 6);
    bol(J, h, mesin ? 0.1 : 0.075, Z ? '#2b2622' : KU, { seg: 6, cincin: 5 });
  }
  senjata(J, o, kanan, kiri);
  tas(J, o);
  kepala(J, o, [0, 1.76, 0]);
  if (jubahPunggung) kain(J, [-0.26, 1.48, -0.17], [0.26, 1.48, -0.17], [-0.4, 0.28, -0.45], [0.4, 0.28, -0.45], o.jubah, 5);
  if (o.kapten && o.mantel && !jubahPunggung) kain(J, [-0.25, 0.95, -0.17], [0.25, 0.95, -0.17], [-0.34, 0.3, -0.36], [0.34, 0.3, -0.36], o.mantel, 3);
  return J;
}

// ---------------------------------------------------------------------------
// Tunggangan & makhluk
// ---------------------------------------------------------------------------
function motor(o, pengendara) {
  const J = new Jaring(), BD = W(o.badan || '#6b4a32'), R = W(o.rune || '#ffcf6b'), ban = '#18181c', besi = '#7a8088';
  for (const z of [0.78, -0.72]) {
    tab(J, [-0.09, 0.37, z], [0.09, 0.37, z], 0.37, 0.37, ban, 14, { tutup: true }); cakram(J, [-0.09, 0.37, z], [-1, 0, 0], 0.37, ban, 14);
    for (const s of [-1, 1]) tab(J, [s * 0.095, 0.37, z], [s * 0.1, 0.37, z], 0.22, 0.22, R, 12, { bahan: 1, uv: [0.7, 0] });
  }
  kotakDi(J, [0, 0.38, -0.08], [0.3, 0.36, 1.05], BD);
  kotakDi(J, [0, 0.72, 0.22], [0.36, 0.22, 0.5], BD, 0, 0, 0.12);
  kotakDi(J, [0, 0.8, -0.32], [0.3, 0.1, 0.55], '#1d1c21');
  kotakDi(J, [0, 0.62, 0.62], [0.42, 0.5, 0.16], BD, 0, 0, -0.5);
  tab(J, [0, 0.37, 0.78], [0, 1.02, 0.55], 0.045, 0.045, besi, 6);
  tab(J, [-0.36, 1.03, 0.5], [0.36, 1.03, 0.5], 0.03, 0.03, besi, 5);
  bol(J, [0, 0.9, 0.7], 0.09, '#fff3c4', { seg: 8, cincin: 6, bahan: 1, uv: [1.0, 0] });
  tab(J, [0.18, 0.4, -0.3], [0.2, 0.55, -0.95], 0.06, 0.07, '#4a4a50', 8);
  for (const s of [-1, 1]) kotakDi(J, [s * 0.155, 0.45, -0.05], [0.02, 0.05, 0.9], R, 1, 0, 0, 0, [0.8, 0]);
  if (o.badan === '#6b2bd9') {   // pembalap petir: busur listrik di roda
    for (const z of [0.78, -0.72]) { const pts = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * 3.6 + 0.6; pts.push([((i % 2) - 0.5) * 0.12, 0.37 + Math.sin(a) * 0.5, z + Math.cos(a) * 0.5]); } rantai(J, pts, 0.02, 0.02, R, 3, { bahan: 1, uv: [1.0, 0] }); }
  }
  if (pengendara) J.gabung(pengendara, m4model([0, 0.22, -0.32]));
  return J;
}

function golem(o) {
  const J = new Jaring(), kaca = !!o.kaca, BT = W(o.batu || '#857b6d'), I = W(o.inti || '#ffa63a');
  const b = kaca ? 10 : 0, seg = kaca ? 5 : 7, cin = kaca ? 4 : 5, kas = kaca ? 0.25 : 0.32;
  const batu = (c, r, opt = {}) => bol(J, c, r, campur(BT, [0, 0, 0], (hash2(c[0] * 10 | 0, c[1] * 10 | 0) - 0.5) * 0.25), { seg, cincin: cin, kasar: kas, bahan: b, seed: (c[0] * 7 + c[1] * 3) | 0, ...opt });
  for (const s of [-1, 1]) { batu([s * 0.48, 0.62, 0], 0.4, { sy: 1.5 }); batu([s * 0.5, 0.18, 0.1], 0.36, { sy: 0.6 }); }
  batu([0, 1.3, 0], 0.55);
  batu([0, 2.1, 0], 0.88, { sy: 0.88, sz: 0.78 });
  batu([0, 2.95, 0.12], 0.33);
  for (const s of [-1, 1]) {
    batu([s * 0.98, 2.42, -0.02], 0.46);
    batu([s * 1.12, 1.85, 0.1], 0.33, { sy: 1.3 });
    batu([s * 1.16, 1.15, 0.28], 0.42);
    kotakDi(J, [s * 0.12, 2.93, 0.4], [0.1, 0.06, 0.04], I, 1, 0, 0, 0, [1.0, 0]);
  }
  bol(J, [0, 2.12, 0.58], 0.22, I, { seg: 8, cincin: 6, bahan: 1, uv: [1.0, 0] });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; tab(J, [0, 2.12, 0.62], [Math.cos(a) * 0.55, 2.12 + Math.sin(a) * 0.5, 0.48], 0.035, 0.01, I, 3, { bahan: 1, uv: [0.7, 0] }); }
  if (!kaca) for (const s of [-1, 1]) bol(J, [s * 0.95, 2.72, -0.05], 0.25, '#5f7f3a', { seg: 6, cincin: 4, kasar: 0.5, potong: 0.6, bahan: 3, uv: [0, 0.2] });
  if (kaca) for (let i = 0; i < 6; i++) { const a = i * 1.05; kristalOkta(J, [Math.cos(a) * 0.6, 2.55 + (i % 2) * 0.2, Math.sin(a) * 0.4 - 0.2], 0.12, 0.3, '#bff6ff', 10, 0); }
  return J;
}

function beruang(o) {
  const J = new Jaring(), BL = W(o.bulu || '#5a4632'), LM = W(o.lumut || '#5f8f35'), JM = W(o.jamur || '#a6ff7a');
  const iKaki = J.n;
  for (const [x, z, f] of [[0.5, 0.85, 0], [-0.5, 0.85, Math.PI], [0.55, -0.85, Math.PI], [-0.55, -0.85, 0]]) {
    const i0 = J.n;
    tab(J, [x, 1.05, z], [x, 0.12, z + 0.08], 0.3, 0.24, BL, 7);
    bol(J, [x, 0.12, z + 0.16], 0.24, BL, { seg: 7, cincin: 5, sy: 0.6 });
    J.setel(i0, (d, i) => { d[i + 9] = f; d[i + 10] = jepit((1.05 - d[i + 1]) / 1.05, 0, 1) * 0.6; d[i + 11] = o.jalan ? 9 : 0; });
  }
  void iKaki;
  bol(J, [0, 1.25, 0], 0.88, BL, { seg: 12, cincin: 8, sy: 0.78, sz: 1.45, kasar: 0.08 });
  bol(J, [0, 1.72, 0.45], 0.55, BL, { seg: 10, cincin: 7, kasar: 0.08 });
  bol(J, [0, 1.48, 1.45], 0.46, BL, { seg: 10, cincin: 8 });
  bol(J, [0, 1.33, 1.86], 0.22, '#8a6e52', { seg: 8, cincin: 6, sz: 1.3 });
  bol(J, [0, 1.38, 2.12], 0.07, '#1a1412', { seg: 6, cincin: 4 });
  for (const s of [-1, 1]) {
    bol(J, [s * 0.29, 1.86, 1.38], 0.12, BL, { seg: 6, cincin: 5 });
    bol(J, [s * 0.17, 1.58, 1.84], 0.045, JM, { seg: 6, cincin: 4, bahan: 1, uv: [0.9, 0] });
  }
  const r = acak(7);
  for (let i = 0; i < 9; i++) {
    const a = r() * Math.PI * 2, z = (r() - 0.5) * 2.0;
    bol(J, [Math.cos(a) * 0.45, 1.85 + r() * 0.15, z], 0.3 + r() * 0.15, campur(LM, [0.2, 0.35, 0.1], r() * 0.4), { seg: 7, cincin: 5, kasar: 0.45, potong: 0.6, bahan: 3, uv: [0, 0.1], seed: i });
  }
  for (let i = 0; i < 5; i++) {
    const x = (r() - 0.5) * 0.8, z = (r() - 0.5) * 1.6, y = 2.0 + r() * 0.1;
    tab(J, [x, y, z], [x, y + 0.22, z], 0.03, 0.03, '#efe6d0', 4);
    bol(J, [x, y + 0.22, z], 0.1, JM, { seg: 7, cincin: 5, potong: 0.5, bahan: 1, uv: [0.7, 0] });
  }
  return J;
}

function elang(o, pengendara) {
  const J = new Jaring(), BL = W(o.bulu || '#c9d1da'), KP = W(o.kepala || '#f4f6f8'), R = W(o.rune || '#8fc7ff');
  bol(J, [0, 1.6, 0], 0.62, BL, { seg: 12, cincin: 8, sz: 1.6 });
  bol(J, [0, 1.5, 0.45], 0.45, KP, { seg: 10, cincin: 6, sz: 1.1 });
  bol(J, [0, 2.0, 1.05], 0.3, KP, { seg: 10, cincin: 8 });
  tab(J, [0, 1.98, 1.3], [0, 1.86, 1.58], 0.1, 0, '#e8b23a', 6);
  for (const s of [-1, 1]) bol(J, [s * 0.15, 2.06, 1.24], 0.04, '#1a1a1a', { seg: 5, cincin: 4 });
  // sayap: 3 panel bulu, bahan 12 (mengepak), uv.x = bobot jarak dari badan
  for (const s of [-1, 1]) {
    const ps = [[0.3, 1.8, 0.4], [1.05, 2.35, 0.35], [1.75, 2.95, 0.05], [2.25, 3.45, -0.4]];
    const pb = [[0.3, 1.6, -0.6], [1.05, 2.05, -1.1], [1.75, 2.6, -1.25], [2.25, 3.25, -0.95]];
    for (let i = 0; i < 3; i++) {
      const A = [s * ps[i][0], ps[i][1], ps[i][2]], B = [s * ps[i + 1][0], ps[i + 1][1], ps[i + 1][2]], C = [s * pb[i + 1][0], pb[i + 1][1], pb[i + 1][2]], D = [s * pb[i][0], pb[i][1], pb[i][2]];
      const w0 = ps[i][0] / 2.25, w1 = ps[i + 1][0] / 2.25;
      J.segiempat(A, B, C, D, i === 2 ? campur(BL, [0.35, 0.38, 0.45], 0.5) : BL, 12, [[w0, 0], [w1, 0], [w1, 0], [w0, 0]]);
    }
  }
  for (let i = -2; i <= 2; i++) J.segitiga([0, 1.55, -0.85], [i * 0.2 - 0.12, 1.42, -1.65], [i * 0.2 + 0.12, 1.42, -1.65], BL);
  for (const s of [-1, 1]) { tab(J, [s * 0.22, 1.25, 0.25], [s * 0.25, 0.25, 0.3], 0.07, 0.05, '#e8b23a', 5); for (let k = -1; k <= 1; k++) tab(J, [s * 0.25, 0.22, 0.3], [s * 0.25 + k * 0.1, 0.02, 0.5], 0.04, 0.01, '#3a3230', 4); }
  kotakDi(J, [0, 2.17, -0.15], [0.62, 0.14, 0.75], '#6b5a8a');
  for (const z of [0.15, -0.45]) tab(J, [-0.6, 1.6, z], [0.6, 1.6, z], 0.65, 0.65, R, 3, { bahan: 1, uv: [0.5, 0] });
  if (pengendara) J.gabung(pengendara, m4model([0, 1.35, -0.2]));
  return J;
}

function drone(o) {
  const J = new Jaring(), BD = W(o.badan || '#c9ced4'), AK = W(o.aksen || '#3d4b5c'), MT = W(o.mata || '#ff5a4a');
  const y = 0.6;
  bol(J, [0, y, 0], 0.3, BD, { seg: 10, cincin: 7, sy: 0.5 });
  bol(J, [0, y + 0.06, -0.02], 0.2, AK, { seg: 8, cincin: 6, sy: 0.6, potong: 0.5 });
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const u = [sx * 0.5, y + 0.05, sz * 0.5];
    tab(J, [sx * 0.15, y, sz * 0.15], u, 0.035, 0.03, AK, 5);
    silinder(J, kurang(u, [0, 0.06, 0]), tambah(u, [0, 0.06, 0]), 0.06, '#2a2f36', 8);
    silinder(J, tambah(u, [0, 0.08, 0]), tambah(u, [0, 0.095, 0]), 0.27, '#454c55', 14, 10);
    tab(J, tambah(u, [0, 0.08, 0]), tambah(u, [0, 0.1, 0]), 0.27, 0.27, MT, 16, { bahan: 1, uv: [0.25, 0] });
  }
  bol(J, [0, y - 0.02, 0.26], 0.075, MT, { seg: 8, cincin: 6, bahan: 1, uv: [1.0, 0] });
  if (o.prisma) kristalOkta(J, [0, y - 0.32, 0], 0.11, 0.2, MT, 1, 0.9);
  else tab(J, [0, y - 0.13, 0.05], [0, y - 0.15, 0.4], 0.04, 0.035, '#2a2f36', 6);
  for (const s of [-1, 1]) { tab(J, [s * 0.15, y - 0.1, 0], [s * 0.2, 0.05, 0], 0.02, 0.02, AK, 4); tab(J, [s * 0.2, 0.05, -0.25], [s * 0.2, 0.05, 0.25], 0.025, 0.025, AK, 4); }
  return J;
}

function tank(o) {
  const J = new Jaring(), BD = W(o.badan || '#7a3a24'), R = W(o.rune || '#ff8a1e'), gelap = '#2a2826', besi = '#5a5a60';
  for (const s of [-1, 1]) {
    kotakDi(J, [s * 1.32, 0, 0], [0.72, 0.92, 4.9], gelap);
    for (let i = 0; i < 5; i++) { const z = -1.8 + i * 0.9; silinder(J, [s * 1.69, 0.42, z], [s * 1.72, 0.42, z], 0.33, besi, 10); }
    kotakDi(J, [s * 1.32, 0.9, 0], [0.82, 0.1, 5.0], BD);
    kotakDi(J, [s * 1.0, 0.6, 0], [0.04, 0.08, 3.6], R, 1, 0, 0, 0, [0.6, 0]);
  }
  kotakDi(J, [0, 0.45, -0.1], [2.0, 1.0, 4.4], BD);
  kotakDi(J, [0, 0.55, 2.1], [2.0, 0.9, 0.8], BD, 0, 0, 0.55);
  silinder(J, [0, 1.45, -0.3], [0, 2.15, -0.3], 1.0, campur(BD, [0.1, 0.08, 0.08], 0.3), 10);
  silinder(J, [0, 2.15, -0.6], [0, 2.3, -0.6], 0.35, besi, 8);
  tab(J, [0, 1.85, 0.6], [0, 1.9, 3.7], 0.17, 0.15, besi, 8);
  kotakDi(J, [0, 1.72, 3.65], [0.4, 0.36, 0.45], gelap);
  for (let i = 0; i < 3; i++) cincinRune(J, [0, 1.875, 1.4 + i * 0.7], [0, 0.02, 1], 0.21, R, 0.9, 0.08);
  silinder(J, [0.7, 1.3, -1.9], [0.7, 3.0, -1.9], 0.18, '#2a2826', 8);
  tab(J, [0.7, 2.95, -1.9], [0.7, 3.05, -1.9], 0.19, 0.19, R, 10, { bahan: 1, uv: [1.0, 0] });
  bol(J, [-0.6, 1.55, -1.7], 0.32, R, { seg: 10, cincin: 7, bahan: 1, uv: [0.9, 0] });
  tab(J, [-0.6, 1.2, -1.7], [-0.6, 1.4, -1.7], 0.38, 0.38, besi, 10);
  return J;
}

function truk(o) {
  const J = new Jaring(), BD = W(o.badan || '#55604a'), R = W(o.rune || '#ffb347'), gelap = '#2a2a2c', besi = '#6a6e74';
  kotakDi(J, [0, 0.45, 0], [2.1, 0.4, 6.0], gelap);
  for (const z of [-2.1, -0.9, 2.0]) for (const s of [-1, 1]) { silinder(J, [s * 0.95, 0.55, z], [s * 1.18, 0.55, z], 0.55, '#18181c', 12); tab(J, [s * 1.18, 0.55, z], [s * 1.2, 0.55, z], 0.3, 0.3, besi, 10); }
  kotakDi(J, [0, 0.85, 1.95], [2.2, 1.65, 1.9], BD);
  kotakDi(J, [0, 1.65, 2.93], [1.8, 0.55, 0.08], '#1d2a33', 8, 0, -0.15, 0, [0.6, 0]);
  for (const s of [-1, 1]) cakram(J, [s * 0.75, 1.1, 2.91], [0, 0, 1], 0.12, '#fff3c4', 10, 8, [1.0, 0]);
  kotakDi(J, [0, 0.85, -1.1], [2.3, 1.2, 3.9], campur(W(BD), [0, 0, 0], 0.2));
  for (let i = 0; i < 4; i++) kotakDi(J, [0, 1.2, -2.7 + i * 1.05], [2.34, 0.1, 0.12], R, 1, 0, 0, 0, [0.5, 0]);
  for (const z of [-2.2, 0.2, 2.4]) for (const s of [-1, 1]) tab(J, [s * 0.8, z > 2 ? 2.5 : 2.05, z], [s * 0.15, 3.0, z], 0.07, 0.07, besi, 5);
  tab(J, [0, 3.05, -2.8], [0, 3.05, 3.6], 0.36, 0.36, '#4a4038', 10);
  tab(J, [0, 3.05, 3.6], [0, 3.05, 4.4], 0.52, 0.42, '#3a3a40', 10, { tutup: true });
  for (let i = 0; i < 3; i++) cincinRune(J, [0, 3.05, 3.75 + i * 0.22], [0, 0, 1], 0.53 - i * 0.03, R, 0.9, 0.06);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; tab(J, [Math.cos(a) * 0.3, 3.05 + Math.sin(a) * 0.3, 4.35], [Math.cos(a) * 0.38, 3.05 + Math.sin(a) * 0.38, 4.75], 0.07, 0, '#2a2a2c', 4); }
  return J;
}

function mortir(o) {
  const J = new Jaring(), BD = W(o.badan || '#5b6255'), R = W(o.rune || '#ffb347'), besi = '#4a4d52';
  silinder(J, [0, 0, 0], [0, 0.25, 0], 1.15, '#3a3c40', 10);
  silinder(J, [0, 0.25, 0], [0, 0.6, 0], 0.7, BD, 10);
  const a = 0.95, L = 2.7, p0 = [0, 0.95, -0.5], p1 = [0, 0.95 + Math.sin(a) * L, -0.5 + Math.cos(a) * L];
  kotakDi(J, [0, 0.6, -0.2], [0.9, 0.6, 1.0], BD);
  tab(J, p0, p1, 0.34, 0.29, besi, 12, { tutup: true });
  for (let i = 0; i < 3; i++) cincinRune(J, campur(p0, p1, 0.3 + i * 0.22), kurang(p1, p0), 0.36, R, 0.85, 0.1);
  tab(J, p1, tambah(p1, kali(satuan(kurang(p1, p0)), 0.12)), 0.36, 0.36, '#2a2a2c', 12);
  for (const s of [-1, 1]) tab(J, [s * 0.5, 0.25, 0.6], campur(p0, p1, 0.55), 0.06, 0.05, BD, 5);
  kotakDi(J, [1.3, 0, -0.3], [0.7, 0.45, 0.55], '#5a4a32');
  for (let i = 0; i < 3; i++) bol(J, [1.12 + i * 0.18, 0.5, -0.3], 0.09, R, { seg: 6, cincin: 5, bahan: 1, uv: [0.8, 0] });
  return J;
}

function menaraKepung(o) {
  const J = new Jaring(), BD = W(o.badan || '#6a5d4a'), R = W(o.rune || '#ffcf6b'), besi = '#8a8466', H = 8.2;
  kotakDi(J, [0, 0.45, 0], [3.2, 0.7, 3.6], '#3a3634');
  for (const x of [-1.3, 1.3]) for (const z of [-1.3, 1.3]) silinder(J, [x * 1.12, 0.45, z], [x * 1.3, 0.45, z], 0.45, '#18181c', 10);
  for (let k = 0; k < 4; k++) for (const s of [-1, 1]) {
    const y0 = 1.15 + k * 1.75, y1 = y0 + 1.75;
    tab(J, [s * 1.4, y0, -1.4], [s * 1.4, y1, 1.4], 0.09, 0.09, besi, 5);
    tab(J, [s * 1.4, y0, 1.4], [s * 1.4, y1, -1.4], 0.09, 0.09, besi, 5);
  }
  for (const x of [-0.9, 0.9]) { silinder(J, [x, 1.1, -1.5], [x, H, -1.5], 0.13, '#c9ccd2', 8, 10); for (let i = 0; i < 3; i++) cincinRune(J, [x, 2.5 + i * 1.8, -1.5], [0, 1, 0], 0.15, R, 0.8, 0.06); }
  kotakDi(J, [0, H, 0], [3.5, 0.3, 3.8], BD);
  for (const [px, pz, sx, sz] of [[-1.7, 0, 0.12, 3.8], [1.7, 0, 0.12, 3.8], [0, -1.85, 3.5, 0.12]]) kotakDi(J, [px, H + 0.3, pz], [sx, 1.3, sz], BD);
  kotakDi(J, [0, H + 0.3, 1.95], [3.3, 2.3, 0.14], campur(BD, [0, 0, 0], 0.15), 0, 0, -0.25);
  kotakDi(J, [0, H + 2.2, 2.45], [3.3, 0.08, 0.14], R, 1, 0, 0, 0, [0.7, 0]);
  tab(J, [1.6, H + 1.5, -1.8], [1.6, H + 4.2, -1.8], 0.04, 0.04, '#2a2a2c', 5);
  bendera(J, [1.6, H + 4.1, -1.8], 1.2, 1.6, o.bendera || '#6b2bd9');
  return J;
}

function railgun(o) {
  const J = new Jaring(), BD = W(o.badan || '#4e5560'), R = W(o.rune || '#8fe3ff');
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; tab(J, [0, 1.15, 0], [Math.cos(a) * 1.0, 0, Math.sin(a) * 1.0 - 0.2], 0.07, 0.05, '#3a3c40', 5); }
  kotakDi(J, [0, 1.05, -0.3], [0.6, 0.4, 0.9], BD);
  for (const s of [-1, 1]) kotakDi(J, [s * 0.15, 1.3, 0.9], [0.09, 0.28, 3.6], '#8a9098', 10);
  for (let i = 0; i < 6; i++) cincinRune(J, [0, 1.44, -0.4 + i * 0.6], [0, 0, 1], 0.3, R, 0.85, 0.07);
  tab(J, [0, 1.44, 0.3], [0, 1.44, 1.2], 0.06, 0.06, R, 6, { bahan: 1, uv: [1.0, 0] });
  kotakDi(J, [0, 1.25, -0.9], [0.55, 0.5, 0.45], '#2a2c30');
  cakram(J, [0, 1.5, -1.13], [0, 0, -1], 0.14, R, 10, 1, [0.9, 0]);
  kotakDi(J, [0, 0.9, 0.55], [1.1, 0.75, 0.08], BD, 0, 0, -0.1);
  return J;
}

// alas miniatur untuk potret (seperti figur papan permainan)
function alasMiniatur(J, r, warnaTepi) {
  silinder(J, [0, -0.16, 0], [0, 0, 0], r, '#3c3b40', 24);
  tab(J, [0, -0.02, 0], [0, 0.005, 0], r + 0.01, r + 0.01, warnaTepi, 24, { bahan: 1, uv: [0.35, 0] });
}

// resep -> Jaring (satuan, belum diskalakan)
function bangunModel(res, opsi = {}) {
  let J;
  const o = { ...res, ...opsi };
  if (o.tipe === 'orang') {
    if (o.tunggangan === 'motor') J = motor(o, orang({ ...o, duduk: true, jalan: false }));
    else J = orang(o);
  } else if (o.tipe === 'golem') J = golem(o);
  else if (o.tipe === 'beruang') J = beruang(o);
  else if (o.tipe === 'elang') J = elang(o, orang({ tipe: 'orang', baju: '#cfd9e5', celana: '#8d9aab', zirah: '#e6ecf3', kepala: 'helm', helm: '#e6ecf3', senjata: 'tombakPendek', rune: o.rune, duduk: true, jubah: '#8fc7ff' }));
  else if (o.tipe === 'drone') J = drone(o);
  else if (o.tipe === 'tank') J = tank(o);
  else if (o.tipe === 'truk') J = truk(o);
  else if (o.tipe === 'mortir') J = mortir(o);
  else if (o.tipe === 'menaraKepung') J = menaraKepung(o);
  else if (o.tipe === 'railgun') J = railgun(o);
  else J = orang({ tipe: 'orang' });
  const s = o.skala || 1;
  if (s !== 1) { const K = new Jaring(); K.gabung(J, m4model([0, 0, 0], 0, 0, 0, s)); J = K; }
  return J;
}

// kotak batas jaring (untuk membingkai potret)
function batasJaring(J) {
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (let i = 0; i < J.d.length; i += LANGKAH) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], J.d[i + k]); mx[k] = Math.max(mx[k], J.d[i + k]); }
  return { mn, mx };
}

// bendera di tiang: bahan 4 (uv.x = jarak dari tiang)
function bendera(J, tiang, tinggi, lebar, col, col2) {
  const C = W(col), C2 = col2 ? W(col2) : C, seg = 5;
  for (let i = 0; i < seg; i++) {
    const t0 = i / seg, t1 = (i + 1) / seg, x0 = tiang[0] + t0 * lebar, x1 = tiang[0] + t1 * lebar;
    const y0 = tiang[1] - tinggi, y1 = tiang[1];
    const c = (i % 2 && col2) ? C2 : C;
    J.segiempat([x0, y0, tiang[2]], [x1, y0, tiang[2]], [x1, y1, tiang[2]], [x0, y1, tiang[2]], c, 4, [[t0 * lebar, 0], [t1 * lebar, 0], [t1 * lebar, 1], [t0 * lebar, 1]]);
  }
}
