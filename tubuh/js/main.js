'use strict';
// Halaman permainan: kamera, masukan sentuh/mouse/papan tik, HUD, efek, dan layar-layar menu.
const $ = id => document.getElementById(id), el = (t, k, isi) => { const e = document.createElement(t); if (k) e.className = k; if (isi !== undefined) e.innerHTML = isi; return e; };
const KUNCI = 'tubuh.simpan';
const SIMPAN = Object.assign({ bintang: {}, tinggi: {}, tingkat: {}, musik: true, efek: true, ajar: false }, (() => { try { return JSON.parse(localStorage.getItem(KUNCI)) || {}; } catch (e) { return {}; } })());
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(SIMPAN)); } catch (e) { /* mode privat */ } };
const totalBintang = () => Object.values(SIMPAN.bintang).reduce((a, b) => a + b, 0) + Object.keys(SIMPAN.tinggi).length;
const terpakai = () => Object.values(SIMPAN.tingkat).reduce((a, t) => { for (let i = 0; i < t; i++) a += hargaTingkat(i); return a; }, 0);
const mi = t => t.replace(/\b(S\. aureus|S\. pneumoniae|E\. coli|P\. falciparum|Aedes)\b/g, '<em>$1</em>'); // nama spesies dicetak miring
const terbuka = i => i === 0 || !!SIMPAN.bintang[LEVEL[i - 1].id];

const sv = (d, x = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" ${x}>${d}</svg>`;
const IKON = {
  demam: sv('<path d="M10 13.6V5a2.2 2.2 0 0 1 4.4 0v8.6a4.2 4.2 0 1 1-4.4 0z"/><path d="M12.2 9v8"/><circle cx="12.2" cy="17.2" r="1.5" fill="currentColor"/><path d="M18 5h2.5M18 8.5h1.6M18 12h2.5"/>'),
  interferon: sv('<path d="M12 3l7.5 3v5.4c0 4.6-3.1 7.9-7.5 9.6-4.4-1.7-7.5-5-7.5-9.6V6z"/><path d="M9 8.5l3 3.4 3-3.4M12 11.9V16"/>'),
  komplemen: sv('<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="3.1"/><circle cx="12" cy="5.6" r="1.1" fill="currentColor"/><circle cx="17.6" cy="8.8" r="1.1" fill="currentColor"/><circle cx="17.6" cy="15.2" r="1.1" fill="currentColor"/><circle cx="12" cy="18.4" r="1.1" fill="currentColor"/><circle cx="6.4" cy="15.2" r="1.1" fill="currentColor"/><circle cx="6.4" cy="8.8" r="1.1" fill="currentColor"/>'),
  granuloma: sv('<circle cx="12" cy="12" r="2.6" fill="currentColor"/><circle cx="12" cy="4.9" r="2.3"/><circle cx="18.2" cy="8.4" r="2.3"/><circle cx="18.2" cy="15.6" r="2.3"/><circle cx="12" cy="19.1" r="2.3"/><circle cx="5.8" cy="15.6" r="2.3"/><circle cx="5.8" cy="8.4" r="2.3"/>'),
  il10: sv('<path d="M12 3v12M7.5 11l4.5 4.5 4.5-4.5"/><path d="M4 20c2.7-2 5.3 2 8 0s5.3-2 8 0"/>'),
  infus: sv('<path d="M8 3h8v7.5a4 4 0 0 1-8 0z"/><path d="M8 7h8M12 14.5V17"/><path d="M12 17c0 3 5 1 5 4"/>'),
  artemisinin: sv('<path d="M12 21V9"/><path d="M12 13c-4 .4-6.4-1.6-7-5.4 4-.4 6.4 1.6 7 5.4zM12 10c3.6 0 6-2 6.5-6-3.8 0-6.2 2-6.5 6zM12 18c2.8.2 4.8-1 5.6-3.6-2.9-.2-4.8 1-5.6 3.6z"/>'),
  antibiotik: sv('<g transform="rotate(-45 12 12)"><rect x="3" y="7.6" width="18" height="8.8" rx="4.4"/><path d="M12 7.6v8.8"/><path d="M5.8 12h2.6" /></g>'),
  vasopresor: sv('<path d="M3 6c6 0 5 4 9 4s3-4 9-4M3 18c6 0 5-4 9-4s3 4 9 4"/><path d="M12 2.5v4M10.2 5l1.8 1.8L13.8 5M12 21.5v-4M10.2 19l1.8-1.8 1.8 1.8"/>'),
  antipd1: sv('<path d="M12 21v-8M12 13L6.5 6M12 13l5.5-7M9 4.3L4.2 8.2M15 4.3l4.8 3.9"/><path d="M16.5 15.5l4 4M20.5 15.5l-4 4"/>'),
  masuk: sv('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', 'style="stroke-width:2.3"'), keluar: sv('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>', 'style="stroke-width:2.3"'),
  musik: sv('<path d="M9 18V5.5l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'), efek: sv('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.300 6.5a8 8 0 0 1 0 11"/>'),
  jeda: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1.2"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.2"/></svg>', jalan: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.6v14.8a1 1 0 0 0 1.5.9l12-7.4a1 1 0 0 0 0-1.7l-12-7.4A1 1 0 0 0 7 4.6z"/></svg>',
};

// ---------------------------------------------------------------------------
let R, G = null, demo = null, kam = { x: W / 2, y: H / 2, z: 0.6 }, lebar = 1, tinggi = 1, q = 1, kecepatan = 1, jeda = false, sisaDt = 0, akhirT = 0, alat = null, pilih = null, efek = [], antre = [], hantu = null, ajar = -1, ajarT = 0, hudT = 0, virulensi = 1, layarAktif = null, demoT = 0, guncang = 0;
const POTRET = { imun: {}, kuman: {} };
const HUDA = () => (tinggi < 430 ? 40 : 52), HUDB = () => (lebar <= 640 ? 150 : tinggi < 430 ? 62 : 82);

// ---------------------------------------------------------------------------
// Kamera
// ---------------------------------------------------------------------------
const zMin = () => Math.min(lebar / W, (tinggi - HUDA() - HUDB() * 0.55) / H) * 0.98, zMaks = () => Math.max(1.7, zMin() * 3.2);
const zAwal = () => jp(lebar > tinggi ? Math.max(lebar / W, (tinggi - HUDA()) / H) : 0.66, zMin(), 1.25);
function jepitKam() {
  kam.z = jp(kam.z, zMin(), zMaks()); const a = demo && !G ? 0 : HUDA(), b = demo && !G ? 0 : HUDB(), hw = lebar / 2 / kam.z, hh = tinggi / 2 / kam.z;
  const x0 = hw - 24 / kam.z, x1 = W - hw + 24 / kam.z, y0 = hh - (a + 6) / kam.z, y1 = H - hh + (b + 6) / kam.z;
  kam.x = x0 > x1 ? W / 2 : jp(kam.x, x0, x1); kam.y = y0 > y1 ? (y0 + y1) / 2 : jp(kam.y, y0, y1);
}
const keDunia = (x, y) => [(x - lebar / 2) / kam.z + kam.x, (y - tinggi / 2) / kam.z + kam.y], keLayar = (x, y) => [(x - kam.x) * kam.z + lebar / 2, (y - kam.y) * kam.z + tinggi / 2];
function zum(f, sx, sy) { const a = keDunia(sx, sy); kam.z = jp(kam.z * f, zMin(), zMaks()); const b = keDunia(sx, sy); kam.x += a[0] - b[0]; kam.y += a[1] - b[1]; jepitKam(); }

// ---------------------------------------------------------------------------
// Efek dari kejadian simulasi
// ---------------------------------------------------------------------------
const BIRU = [0.25, 0.75, 1], EMAS = [1, 0.78, 0.3], MERAH = [0.95, 0.2, 0.32], PUTIH = [1, 1, 1];
function fx(j, x, y, r, c, lama, o) { if (efek.length < 260) efek.push({ j, x, y, r, c, lama, t: 0, b: Math.random() * 50, vx: 0, vy: 0, ...o }); }
function percik(x, y, n, c, v, r, lama) { for (let i = 0; i < n; i++) { const u = Math.random() * 6.28, s = v * (0.4 + Math.random() * 0.8); fx(5, x, y, r * (0.6 + Math.random() * 0.7), c, lama * (0.7 + Math.random() * 0.6), { vx: Math.cos(u) * s, vy: Math.sin(u) * s }); } }
function serap(g, senyap) {
  const kc = h3(g.L.gaya.kuman), bunyi = j => { if (!senyap) Suara.main(j); };
  for (const e of g.kejadian) {
    switch (e.j) {
      case 'telan': fx(0, e.x, e.y, 26, PUTIH, 0.35); bunyi('telan'); break;
      case 'pecah': percik(e.x, e.y, 5, kc, 60, 4, 0.5); if (g.L.id === 'sepsis') fx(1, e.x, e.y, 34, [1, 0.55, 0.75], 0.8, { a: 0.6 }); bunyi('pecah'); break;
      case 'netral': fx(0, e.x, e.y, 20, BIRU, 0.4); percik(e.x, e.y, 3, BIRU, 34, 3, 0.4); bunyi('netral'); break;
      case 'licin': fx(0, e.x, e.y, 15, [0.6, 0.62, 0.75], 0.25, { a: 0.7 }); break;
      case 'tempel': fx(0, e.x, e.y, 17, BIRU, 0.3); break;
      case 'lisis': percik(e.x, e.y, 9, e.a === 2 ? [0.85, 0.45, 0.45] : h3(g.L.gaya.sito), 80, 6, 0.7); fx(1, e.x, e.y, 60, MERAH, 0.5, { a: 0.6 }); bunyi('lisis'); break;
      case 'apoptosis': percik(e.x, e.y, 7, [0.62, 0.86, 1], 34, 6, 0.8); fx(0, e.x, e.y, 38, [0.5, 0.8, 1], 0.5); bunyi('apoptosis'); break;
      case 'infeksi': fx(12, e.x, e.y, 34, kc, 0.8); fx(1, e.x, e.y, 46, kc, 0.6, { a: 0.7 }); bunyi('infeksi'); break;
      case 'tunas': fx(0, e.x, e.y, 32, kc, 0.4); break;
      case 'keluar': fx(0, e.x, e.y, 40, SEL[e.a].warna, 0.5); percik(e.x, e.y, 5, [0.9, 0.3, 0.35], 36, 4, 0.5); bunyi('keluar'); break;
      case 'sinyal': for (let i = 0; i < 3; i++) fx(0, e.x, e.y, 120 + i * 100, EMAS, 0.7 + i * 0.22, { a: 0.9 - i * 0.2 }); fx(12, e.x, e.y, 24, EMAS, 1.1); bunyi('sinyal'); break;
      case 'imunMati': percik(e.x, e.y, 6, e.a === 'monosit' ? MONOSIT.warna : SEL[e.a].warna, 44, 5, 0.7); bunyi('imunMati'); break;
      case 'net': fx(0, e.x, e.y, 70, [0.8, 0.85, 1], 0.6); bunyi('net'); break;
      case 'antigen': fx(0, e.x, e.y, 90, [0.4, 0.95, 0.6], 0.9); percik(e.x, e.y, 12, [0.5, 1, 0.65], 90, 5, 0.9); bunyi('antigen'); break;
      case 'contoh': fx(0, e.x, e.y, 40, [0.4, 0.95, 0.6], 0.5); break;
      case 'sembuh': fx(0, e.x, e.y, 42, [1, 0.88, 0.5], 0.6); fx(1, e.x, e.y, 46, [1, 0.88, 0.5], 0.5, { a: 0.7 }); break;
      case 'tembak': bunyi('tembak'); break;
      case 'gelombang': bunyi('gelombang'); break;
      case 'siklus': guncang = 0.6; bunyi('siklus'); break;
      case 'meta': fx(1, e.x, e.y, 90, MERAH, 1); bunyi('meta'); break;
      case 'kem': bunyi('kem'); if (KEMAMPUAN[e.a].area) fx(0, e.x, e.y, KEMAMPUAN[e.a].r, e.a === 'granuloma' ? EMAS : BIRU, 0.8); else for (let i = 0; i < 3; i++) fx(0, W / 2, H / 2, 420 + i * 300, e.a === 'demam' ? [1, 0.5, 0.25] : KEMAMPUAN[e.a].terapi ? [1, 0.45, 0.7] : BIRU, 0.9 + i * 0.2, { a: 0.8 }); break;
    }
  }
  g.kejadian.length = 0;
}
function langkahEfek(dt) { for (const e of efek) { e.t += dt; e.x += e.vx * dt; e.y += e.vy * dt; e.vx *= 1 - 2.4 * dt; e.vy *= 1 - 2.4 * dt; } efek = efek.filter(e => e.t < e.lama); }

// ---------------------------------------------------------------------------
// Perulangan gambar
// ---------------------------------------------------------------------------
let tLalu = 0, rata = 16, cek = 0;
function bingkai(ts) {
  requestAnimationFrame(bingkai); const dt = Math.min(0.25, (ts - tLalu) / 1000 || 0.016); tLalu = ts;
  lebar = innerWidth; tinggi = innerHeight; if (!lebar || !tinggi) return;
  rata = rata * 0.94 + dt * 1000 * 0.06; if (!window.__kunci && ++cek > 45) { cek = 0; if (rata > 25 && q > 0.5) q = Math.max(0.5, q * 0.86); else if (rata < 17.6 && q < 1) q = Math.min(1, q * 1.05); }
  const dpr = Math.min(2, devicePixelRatio || 1) * q; R.ukuran(lebar * dpr, tinggi * dpr);
  const g = G || demo; if (!g) return;
  if (R.level !== g.L.id) R.muatLevel(g);
  const jalan = !(G && (jeda || layarAktif)); if (jalan) {
    sisaDt += dt * (G ? kecepatan : 1); let n = 0; while (sisaDt >= DT && n < 14) { langkah(g); if (demo && !G) pilotDemo(g); sisaDt -= DT; n++; if (g.kejadian.length > 60) serap(g, !G); } if (n >= 14) sisaDt = 0;
    serap(g, !G); langkahEfek(dt * (G ? Math.min(kecepatan, 1.5) : 1));
  }
  if (guncang > 0) guncang -= dt; gerakKunci(dt); jepitKam();
  const tambahan = []; if (G) { for (const a of antre) tambahan.push({ j: 9, x: a.x, y: a.y, r: SEL[a.j].r * 1.2, c: SEL[a.j].warna, t: 0, lama: 1, a: 0.9 }); if (hantu && alat) { const A = alat.k === 'kem' ? KEMAMPUAN[alat.id] : SEL[alat.id], r = alat.k === 'kem' ? A.r || 60 : A.r * 1.25; tambahan.push({ j: 9, x: hantu[0], y: hantu[1], r, c: alat.k === 'kem' ? BIRU : EMAS, t: 0, lama: 1 }); if (alat.k === 'sel' && (A.aura || alat.id === 'b')) tambahan.push({ j: 9, x: hantu[0], y: hantu[1], r: A.aura || A.lihat, c: A.warna, t: 0, lama: 1, a: 0.5 }); } }
  const gz = guncang > 0 ? guncang * 7 / kam.z : 0; R.gambar(g, { x: kam.x + (Math.random() - 0.5) * gz, y: kam.y + (Math.random() - 0.5) * gz, z: kam.z * dpr }, jalan ? jp(sisaDt / DT, 0, 1) : 1, tambahan.length ? efek.concat(tambahan) : efek, { pilih, t: jeda ? g.waktu : g.waktu + sisaDt });
  if (G) { prosesAntre(dt); gambarEkg(dt); hudT -= dt; if (hudT <= 0) { hudT = 0.1; perbaruiHUD(); } if (G.status !== 'main' && !layarAktif) { akhirT += dt; if (akhirT > 1.3) tampilkanAkhir(); } }
}
function pilotDemo(g) { // permainan latar di menu
  demoT -= DT; g.energi = 200; g.I = Math.min(g.I, 45); if (demoT > 0) return; demoT = 1.1; if (g.kuman.length > 60) for (let i = 0; i < 10; i++) g.kuman[i].mati = true;
  const t = g.kuman[Math.floor(Math.random() * g.kuman.length)] || g.sel.find(s => s.inf); const j = pilihAcak(Math.random, g.L.sel.filter(s => !['dendritik', 'treg', 'cd4'].includes(s))); g.antigen = 100;
  if (t && g.imun.length < 11 && !bolehSel(g, j)) kerahkan(g, j, t.x, t.y); if (g.waktu > g.L.gel[g.gel - 1]?.t + 26 && !g.kuman.length && g.gel >= 3) mulaiDemo(g.idx);
}
function mulaiDemo(i) { demo = buatDunia(i, { demo: true, benih: 5 + Math.floor(Math.random() * 900) }); demo.maksKuman = 70; efek = []; kam = { x: W / 2, y: H / 2, z: Math.max(innerWidth / W, innerHeight / H) }; }

// ---------------------------------------------------------------------------
// Masukan
// ---------------------------------------------------------------------------
const tekan = new Set(); function gerakKunci(dt) { if (!G || layarAktif) return; const v = 620 * dt / Math.max(0.5, kam.z) * 0.7; if (tekan.has('arrowleft')) kam.x -= v; if (tekan.has('arrowright')) kam.x += v; if (tekan.has('arrowup')) kam.y -= v; if (tekan.has('arrowdown')) kam.y += v; }
function pakaiAlat(k, id) {
  if (!G || G.status !== 'main') return;
  if (alat && alat.id === id) { alat = null; hantu = null; Suara.main('klik'); perbaruiHUD(); return; }
  if (k === 'kem' && !KEMAMPUAN[id].area) { const m = kemampuan(G, id); if (m === true) { ajarTanda('kem'); } else tolak(m, KEMAMPUAN[id]); perbaruiHUD(); return; }
  if (k === 'sel' && SEL[id].adaptif && G.antigen < 100) { tolak('antigen'); return; }
  alat = { k, id }; pilih = null; Suara.main('klik'); perbaruiHUD();
}
function tolak(m, A) { Suara.main('tolak'); const t = { energi: 'Energi belum cukup.', jeda: `${A ? A.nama : 'Kartu ini'} masih disiapkan.`, penuh: 'Sirkulasi penuh. Maksimal ' + G.maksImun + ' sel imun.', antigen: 'Butuh 2 contoh antigen. Kirim sel dendritik dulu.', habis: 'Stok terapi habis.' }[m]; if (t) berita(t, 'info', 2.4); }
function kirim(j, x, y) { const m = bolehSel(G, j); if (m === '') { kerahkan(G, j, x, y); ajarTanda('kirim', j); } else if ((m === 'jeda' || m === 'energi') && antre.length < 5) { antre.push({ j, x, y, t: 12 }); Suara.main('klik'); } else tolak(m, SEL[j]); }
function prosesAntre(dt) { for (const a of antre) a.t -= jeda ? 0 : dt; antre = antre.filter(a => a.t > 0); if (antre.length && !jeda) { const a = antre[0]; if (bolehSel(G, a.j) === '') { antre.shift(); kerahkan(G, a.j, a.x, a.y); ajarTanda('kirim', a.j); } } }
function ketuk(sx, sy) {
  if (!G || G.status !== 'main') return; const [x, y] = keDunia(sx, sy); if (x < -40 || y < -40 || x > W + 40 || y > H + 40) return;
  if (alat) { if (alat.k === 'sel') kirim(alat.id, x, y); else { const m = kemampuan(G, alat.id, x, y); if (m === true) { alat = null; hantu = null; ajarTanda('kem'); } else tolak(m, KEMAMPUAN[alat.id]); } perbaruiHUD(); return; }
  let b = null, bd = 1e9; for (const u of G.imun) if (u.jenis !== 'monosit') { const d = Math.hypot(u.x - x, u.y - y); if (d < u.r + 9 / kam.z && d < bd) { bd = d; b = u; } }
  if (b && !(pilih && pilih.has(b.id))) { pilih = new Set(G.imun.filter(u => u.jenis === b.jenis && Math.hypot(u.x - b.x, u.y - b.y) < 330).map(u => u.id)); pilih.nama = SEL[b.jenis].nama; Suara.main('klik'); perbaruiHUD(); return; }
  if (b && pilih) { pilih = null; perbaruiHUD(); return; }
  const n = sinyal(G, x, y, pilih); if (!n) berita('Tidak ada sel imun di sekitar sini. Pilih kartu di bawah untuk mengirim.', 'info', 2.6); pilih = null; ajarTanda('sinyal'); perbaruiHUD();
}
function pasangMasukan() {
  const k = $('k'), P = new Map(); let gerak = false, jarak0 = 0, tengah0 = null;
  k.addEventListener('contextmenu', e => e.preventDefault());
  k.addEventListener('pointerdown', e => { Suara.siap(); try { k.setPointerCapture(e.pointerId); } catch (x) { /* sudah lepas */ } P.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, b: e.button }); if (P.size === 1) gerak = false; if (P.size === 2) { gerak = true; const [a, b] = [...P.values()]; jarak0 = Math.hypot(a.x - b.x, a.y - b.y); tengah0 = [(a.x + b.x) / 2, (a.y + b.y) / 2]; } });
  k.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' && G) hantu = alat ? keDunia(e.clientX, e.clientY) : null; const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (!G) return;
    if (P.size === 1) { if (!gerak && Math.hypot(p.x - p.x0, p.y - p.y0) > (e.pointerType === 'mouse' ? 6 : 11)) gerak = true; if (gerak) { kam.x -= dx / kam.z; kam.y -= dy / kam.z; jepitKam(); } }
    else if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y), t = [(a.x + b.x) / 2, (a.y + b.y) / 2]; if (jarak0 > 0) { kam.x -= (t[0] - tengah0[0]) / kam.z; kam.y -= (t[1] - tengah0[1]) / kam.z; zum(d / jarak0, t[0], t[1]); } jarak0 = d; tengah0 = t; }
  });
  const lepas = e => { const p = P.get(e.pointerId); if (!p) return; P.delete(e.pointerId); if (e.type === 'pointercancel') return; if (P.size === 0 && !gerak) { if (p.b === 2) { if (alat) { alat = null; hantu = null; } else { const [x, y] = keDunia(p.x, p.y); if (G && G.status === 'main') { sinyal(G, x, y, pilih); pilih = null; ajarTanda('sinyal'); } } } else ketuk(p.x, p.y); } if (P.size === 1) { jarak0 = 0; } };
  k.addEventListener('pointerup', lepas); k.addEventListener('pointercancel', lepas);
  k.addEventListener('wheel', e => { e.preventDefault(); if (G) zum(Math.exp(-e.deltaY * 0.0013), e.clientX, e.clientY); }, { passive: false });
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const t = e.key.toLowerCase(); if (t === 'l' && !e.repeat) return layarPenuh(); if (t === 'escape') { if (layarAktif === 'menu') return tutupDialog(); if (layarAktif && !G) return tutupDialog(); if (alat || pilih) { alat = null; pilih = null; hantu = null; return perbaruiHUD(); } if (G && !layarAktif) return bukaMenu(); return; }
    if (!G || layarAktif) return; tekan.add(t); if (e.repeat) return; if (t === ' ') { e.preventDefault(); aturJeda(!jeda); } if (t === 'x') gantiCepat(); const n = +t; if (n >= 1 && n <= G.L.sel.length) pakaiAlat('sel', G.L.sel[n - 1]); const m = 'qwerty'.indexOf(t); if (m >= 0 && m < G.L.kem.length) pakaiAlat('kem', G.L.kem[m]);
  });
  addEventListener('keyup', e => tekan.delete(e.key.toLowerCase())); addEventListener('blur', () => tekan.clear());
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G && G.status === 'main' && !layarAktif) aturJeda(true); Suara.tidur(true); } else Suara.tidur(false); });
}
function pasangKartu(e, k, id) { // ketuk = pilih; seret ke jaringan = langsung kirim
  let a = null; e.addEventListener('pointerdown', v => { Suara.siap(); a = { x: v.clientX, y: v.clientY, seret: false }; try { e.setPointerCapture(v.pointerId); } catch (x) { /* abaikan */ } });
  e.addEventListener('pointermove', v => { if (!a || !G) return; if (!a.seret && a.y - v.clientY > 22) { if (k === 'kem' && !KEMAMPUAN[id].area) return; if (k === 'sel' && SEL[id].adaptif && G.antigen < 100) return; a.seret = true; alat = { k, id }; perbaruiHUD(); } if (a.seret) hantu = keDunia(v.clientX, v.clientY - (v.pointerType === 'mouse' ? 0 : 26)); });
  const usai = v => { if (!a) return; const s = a; a = null; if (v.type === 'pointercancel') { if (s.seret) { alat = null; hantu = null; } return; } if (s.seret) { if (v.clientY < e.getBoundingClientRect().top - 8) ketuk(v.clientX, v.clientY - (v.pointerType === 'mouse' ? 0 : 26)); alat = null; hantu = null; perbaruiHUD(); } else { const b = e.getBoundingClientRect(); if (v.clientX > b.left - 6 && v.clientX < b.right + 6 && v.clientY > b.top - 6 && v.clientY < b.bottom + 6) pakaiAlat(k, id); } };
  e.addEventListener('pointerup', usai); e.addEventListener('pointercancel', usai);
}

// ---------------------------------------------------------------------------
// HUD
// ---------------------------------------------------------------------------
let beritaT = 0, idPesan = 0;
function berita(t, j = 'info', lama = 6) { const b = $('berita'); b.textContent = t; b.className = 'kaca tampak ' + j; beritaT = performance.now() + lama * 1000; }
function susunHUD() {
  const L = G.L; $('vNama').textContent = L.vital.nama; $('radang').style.setProperty('--badai', G.ambang + '%'); $('antigen').hidden = !L.sel.includes('dendritik'); $('siklus').hidden = !L.siklus; $('kartuSel').innerHTML = ''; $('kartuKem').innerHTML = '';
  L.sel.forEach((j, i) => { const b = el('button', 'krt', `<img alt="" src="${POTRET.imun[j]}"><span>${SEL[j].pendek}</span><em></em>`); b.id = 'krt-' + j; b.title = `${SEL[j].nama} (${i + 1}). ${SEL[j].guna}`; pasangKartu(b, 'sel', j); $('kartuSel').append(b); });
  L.kem.forEach((j, i) => { const K = KEMAMPUAN[j], b = el('button', 'kem' + (K.terapi ? ' terapi' : ''), `${IKON[K.ikon]}<span>${K.nama.replace('Cairan infus', 'Infus')}</span><em></em>`); b.id = 'kem-' + j; b.title = `${K.nama} (${'QWERTY'[i]}). ${K.guna}`; pasangKartu(b, 'kem', j); $('kartuKem').append(b); });
}
function perbaruiHUD() {
  if (!G) return; const L = G.L, v = G.vital; $('vNilai').textContent = L.vital.fmt(v) + (L.vital.satuan === '%' ? '%' : ' ' + L.vital.satuan); $('monitor').className = 'kaca ' + (v < 0.3 ? 'gawat' : v < 0.55 ? 'waspada' : ''); $('monitor').title = `${L.vital.nama}. Normal ${L.vital.normal}`;
  $('rNilai').textContent = Math.round(G.I); $('radang').querySelector('.jarum').style.left = jp(G.I, 1, 99) + '%'; $('radang').classList.toggle('badai', G.I > G.ambang); $('tirai').style.opacity = G.status !== 'main' ? 0 : jp((G.I - G.ambang + 14) / 30, 0, 0.9) + (v < 0.25 ? 0.35 : 0);
  $('energi').querySelector('b').textContent = Math.floor(G.energi); $('antigen').querySelectorAll('i').forEach((e, i) => e.classList.toggle('isi', G.antigen >= (i + 1) * 50)); if (L.siklus) { $('siklus').querySelector('.cincin').style.setProperty('--p', G.siklusT / L.siklus * 100); $('siklus').querySelector('b').textContent = Math.max(0, Math.ceil(L.siklus - G.siklusT)) + ' dtk'; }
  const n = L.gel.length, brk = L.gel[G.gel], sisa = G.kuman.length + G.sel.reduce((a, s) => a + (s.inf ? 1 : 0), 0) + (G.infImun || 0); $('gNama').textContent = brk ? `Gelombang ${G.gel}/${n}` : 'Gelombang terakhir'; $('gWaktu').textContent = brk ? `${Math.floor((brk.t - G.waktu) / 60)}:${String(Math.max(0, Math.ceil(brk.t - G.waktu) % 60)).padStart(2, '0')}` : `Sisa ${sisa}`;
  for (const j of L.sel) { const b = $('krt-' + j), m = bolehSel(G, j), h = hargaSel(G, j), kunci = m === 'antigen'; b.classList.toggle('pilih', !!alat && alat.id === j); b.classList.toggle('kurang', m === 'energi'); b.classList.toggle('kunci', kunci); b.style.setProperty('--jd', kunci ? 0 : jp((G.jedaSel[j] || 0) / SEL[j].jeda, 0, 1)); b.lastElementChild.textContent = kunci ? 'antigen' : h; }
  for (const j of L.kem) { const b = $('kem-' + j), K = KEMAMPUAN[j], m = bolehKem(G, j); b.classList.toggle('pilih', !!alat && alat.id === j); b.classList.toggle('kurang', m === 'energi' || m === 'habis'); b.style.setProperty('--jd', m === 'habis' ? 1 : jp((G.jedaKem[j] || 0) / K.jeda, 0, 1)); b.querySelector('em').textContent = K.stok ? '×' + G.stok[j] : K.harga; }
  for (const p of G.pesan) if (p.id > idPesan) { idPesan = p.id; berita(p.teks, p.jenis, p.jenis === 'gelombang' ? 6.5 : 6); } if (performance.now() > beritaT) $('berita').classList.remove('tampak');
  petunjukHUD(); panahAncaman(); Suara.kondisi.radang = G.I; Suara.kondisi.vital = v; Suara.kondisi.main = G.status === 'main' && !jeda && !layarAktif;
}
const AJAR = [
  { t: 'Ketuk kartu <b>Makrofag</b> di bawah, lalu ketuk dekat luka. Bisa juga diseret.', s: 'krt-makrofag', u: (e, j) => e === 'kirim' && j === 'makrofag' },
  { t: 'Sekarang kirim <b>Neutrofil</b>. Murah dan cepat, tapi jaringan sehat di dekatnya ikut rusak.', s: 'krt-neutrofil', u: (e, j) => e === 'kirim' && j === 'neutrofil' },
  { t: 'Matikan kartunya, lalu ketuk <b>jaringan kosong</b>. Itu sinyal kemokin: sel imun di sekitar akan datang.', u: e => e === 'sinyal' },
  { t: 'Perhatikan <b>radang</b> di atas. Sedang itu bagus, sel cepat datang. Kalau masuk zona merah, jaringanmu rusak sendiri.', s: 'radang', lama: 9 },
  { t: 'Kalau bakterinya makin ramai, nyalakan <b>Demam</b> supaya mereka lambat membelah.', s: 'kem-demam', lama: 10, u: e => e === 'kem' },
];
function ajarTanda(e, j) { if (ajar >= 0 && AJAR[ajar].u && AJAR[ajar].u(e, j)) majuAjar(); }
function majuAjar() { ajar++; ajarT = performance.now(); if (ajar >= AJAR.length) { ajar = -1; SIMPAN.ajar = true; simpan(); } document.querySelectorAll('.ajar').forEach(e => e.classList.remove('ajar')); perbaruiHUD(); }
function petunjukHUD() {
  let t = ''; if (alat) { const A = alat.k === 'sel' ? SEL[alat.id] : KEMAMPUAN[alat.id]; t = `<b>${A.nama}</b> dipilih. Ketuk jaringan untuk ${alat.k === 'sel' ? 'mengirim' : 'memakainya'}, ketuk kartunya lagi untuk batal.`; } else if (pilih) t = `<b>${pilih.size} ${pilih.nama}</b> dipilih. Ketuk tujuannya.`;
  if (ajar >= 0) { const a = AJAR[ajar]; if (a.lama && performance.now() - ajarT > a.lama * 1000) return majuAjar(); if (!(alat && ajar < 2)) t = a.t; if (a.s) $(a.s).classList.toggle('ajar', !(alat && $(a.s).id === 'krt-' + alat.id)); }
  let p = $('petunjuk'); if (!p) { p = el('div', 'kaca'); p.id = 'petunjuk'; $('bawah').before(p); p.style.marginTop = 'auto'; $('bawah').style.marginTop = '0'; } if (p.dataset.t !== t) { p.dataset.t = t; p.classList.toggle('guru', ajar >= 0 && !!t); p.innerHTML = ajar >= 0 && t ? `<img alt="" src="maskot.svg?v=1"><span>${t}</span>` : t; } p.style.visibility = t ? '' : 'hidden';
}
let panahN = [];
function panahAncaman() { // penunjuk ke kuman di luar layar
  const s = [0, 0, 0, 0], a = HUDA(), b = tinggi - HUDB(), y0 = keDunia(0, a)[1], y1 = keDunia(0, b)[1], x0 = keDunia(0, 0)[0], x1 = keDunia(lebar, 0)[0]; const hit = (x, y) => { if (x < x0 - 10) s[0]++; else if (x > x1 + 10) s[1]++; else if (y < y0 - 10) s[2]++; else if (y > y1 + 10) s[3]++; };
  if (G.status === 'main' && !layarAktif) { for (const k of G.kuman) hit(k.x, k.y); for (const c of G.sel) if (c.inf) hit(c.x, c.y); }
  if (!panahN.length) for (let i = 0; i < 4; i++) { const e = el('button', 'panah'); e.setAttribute('aria-label', 'Geser ke kuman'); e.style.setProperty('--a', [180, 0, 270, 90][i] + 'deg'); e.onclick = () => { let bx = 0, by = 0, n = 0; for (const k of G.kuman.concat(G.sel.filter(c => c.inf))) { const w = [k.x < x0r(), k.x > x1r(), k.y < kam.y - tinggi / 2 / kam.z + 40, k.y > kam.y][i]; if (w) { bx += k.x; by += k.y; n++; } } if (n) { kam.x = bx / n; kam.y = by / n; jepitKam(); } }; $('panahan').append(e); panahN.push(e); }
  const tm = [[24, (a + b) / 2], [lebar - 24, (a + b) / 2], [lebar / 2, a + 62], [lebar / 2, b - 22]]; panahN.forEach((e, i) => { e.hidden = !s[i]; e.style.left = tm[i][0] + 'px'; e.style.top = tm[i][1] + 'px'; e.textContent = s[i] > 99 ? '99' : s[i]; });
}
const x0r = () => kam.x - lebar / 2 / kam.z, x1r = () => kam.x + lebar / 2 / kam.z;
let ekgX = 0, ekgF = 0, ekgY = 0;
function gambarEkg(dt) { // jejak EKG: laju naik saat radang tinggi atau vital turun
  if (jeda || layarAktif) return; const c = $('ekg'), x = c.getContext('2d'), w = c.width, h = c.height, mati = G.status === 'kalah', laju = 66 + G.I * 0.55 + (1 - G.vital) * 45, n = Math.max(1, Math.round(dt * 62)); x.lineWidth = 3; x.lineCap = 'round'; x.strokeStyle = getComputedStyle($('monitor')).color;
  for (let i = 0; i < n; i++) { ekgF = (ekgF + dt / n * laju / 60) % 1; const f = ekgF, g = (m, s, a) => a * Math.exp(-((f - m) ** 2) / (2 * s * s)); const y = mati ? 0 : g(0.18, 0.025, 0.13) + g(0.285, 0.009, -0.14) + g(0.31, 0.011, 1) + g(0.34, 0.011, -0.28) + g(0.55, 0.045, 0.24); const ny = h * 0.7 - y * h * 0.58, nx = ekgX + 1.6; x.clearRect(nx, 0, 12, h); if (nx < w) { x.beginPath(); x.moveTo(ekgX, ekgY); x.lineTo(nx, ny); x.stroke(); } ekgX = nx >= w ? 0 : nx; if (nx >= w) x.clearRect(0, 0, 8, h); ekgY = ny; }
}
function aturJeda(v) { jeda = v; $('tJeda').innerHTML = v ? IKON.jalan : IKON.jeda; $('tJeda').classList.toggle('nyala', v); if (v) berita('Dijeda. Kamu tetap bisa melihat-lihat dan memilih kartu.', 'info', 3); if (G) perbaruiHUD(); }
function gantiCepat() { kecepatan = kecepatan === 1 ? 2 : kecepatan === 2 ? 3 : 1; $('tCepat').textContent = kecepatan + '×'; $('tCepat').classList.toggle('nyala', kecepatan > 1); Suara.main('klik'); }

// ---------------------------------------------------------------------------
// Layar
// ---------------------------------------------------------------------------
function dialog(nama, html) { layarAktif = nama; $('isiDialog').innerHTML = html; $('dialog').hidden = false; $('dialog').scrollTop = 0; Suara.kondisi.main = false; $('isiDialog').querySelectorAll('[data-tutup]').forEach(b => { b.onclick = tutupDialog; }); const f = $('isiDialog').querySelector('.utama'); if (f) f.focus({ preventScroll: true }); }
function tutupDialog() { $('dialog').hidden = true; layarAktif = G ? null : 'awal'; Suara.main('klik'); if (G) perbaruiHUD(); }
function gambarKartuBaru(L) { return L.baru.map(j => SEL[j] ? `<div><img alt="" src="${POTRET.imun[j]}"><div><b>${SEL[j].nama}</b><p>${SEL[j].guna}</p></div></div>` : `<div><span class="ik ${KEMAMPUAN[j].terapi ? 'terapi' : ''}">${IKON[j]}</span><div><b>${KEMAMPUAN[j].nama}</b><p>${KEMAMPUAN[j].guna}</p></div></div>`).join(''); }
function bukaKasus(i) {
  const L = LEVEL[i], menang = !!SIMPAN.bintang[L.id]; if (!menang) virulensi = 1; Suara.main('klik'); mulaiDemo(i);
  dialog('kasus', `<div class="kop"><div><h2>${L.nama}</h2><p class="sub"><em>${L.kuman}</em> · ${L.organ} · pewarnaan ${L.warna}</p></div><button class="tutup" data-tutup aria-label="Tutup">✕</button></div>
    <div class="dua"><div><p style="margin-bottom:12px;font-size:17px;line-height:1.35">${mi(L.ringkas)}</p><ol class="rantai">${L.rantai.map(r => `<li><b>${r[0]}</b><span>${mi(r[1])}</span></li>`).join('')}</ol></div>
    <div><p class="ket">Baru di preparat ini</p><div class="baruan">${gambarKartuBaru(L)}</div><p class="taktik">${mi(L.taktik)}</p></div></div>
    <div class="kaki">${menang ? `<button class="tmb" id="tVir"></button><span class="catat" style="margin:0">Sel memori aktif: imunitas adaptif langsung siap.</span>` : `<span class="catat" style="margin:0">Tanda vital: ${L.vital.nama}, normal ${L.vital.normal}${L.vital.satuan === '%' ? '%' : ' ' + L.vital.satuan}.</span>`}<span class="regang"></span><button class="tmb utama" id="tMulai">Mulai</button></div>`);
  const v = $('tVir'); if (v) { const t = () => { v.textContent = 'Virulensi: ' + (virulensi > 1 ? 'tinggi (+1 bintang)' : 'normal'); }; t(); v.onclick = () => { virulensi = virulensi > 1 ? 1 : 1.4; t(); Suara.main('klik'); }; }
  $('tMulai').onclick = () => mulaiLevel(i);
}
function mulaiLevel(i) {
  Suara.siap(); const L = LEVEL[i]; G = buatDunia(i, { benih: Math.floor(Math.random() * 1e6), tingkat: SIMPAN.tingkat, memori: !!SIMPAN.bintang[L.id] && L.sel.includes('dendritik'), virulensi }); demo = null; efek = []; antre = []; alat = null; pilih = null; hantu = null; sisaDt = 0; akhirT = 0; kecepatan = 1; ajar = -1; idPesan = 0; beritaT = 0; ekgX = 0; $('ekg').getContext('2d').clearRect(0, 0, 200, 80);
  layarAktif = null; $('dialog').hidden = true; $('awal').hidden = true; $('hud').hidden = false; $('tCepat').textContent = '1×'; $('tCepat').classList.remove('nyala'); susunHUD(); aturJeda(false); R.muatLevel(G); Suara.lagu(i); Suara.main('kem');
  lebar = innerWidth; tinggi = innerHeight; const p = G.B.tumor ? G.B.tumor[0] : G.B.pintu[L.gel[0].p || 0](); kam = { x: p[0], y: p[1] + (i === 0 ? 170 : 0), z: zAwal() }; jepitKam(); ajar = i === 0 && !SIMPAN.ajar ? 0 : -1; ajarT = performance.now(); if (G.memori) ujar(G, 'Respons sekunder: sel memori mengenali kuman ini, imunitas adaptif langsung siap.', 'baik'); perbaruiHUD();
  if (lebar < tinggi && lebar < 640 && !mulaiLevel.miring) { mulaiLevel.miring = true; kabar('Lebih lega kalau HP dimiringkan.', 3500); }
}
function keAwal() { G = null; layarAktif = 'awal'; $('dialog').hidden = true; $('hud').hidden = true; $('awal').hidden = false; $('tirai').style.opacity = 0; panahN.forEach(e => { e.hidden = true; }); Suara.kondisi.main = false; susunRak(); let i = LEVEL.findIndex((L, n) => terbuka(n) && !SIMPAN.bintang[L.id]); mulaiDemo(i < 0 ? Math.floor(Math.random() * 8) : i); }
function bukaMenu() { dialog('menu', `<div class="kop"><div><h2>Jeda</h2><p class="sub">${G.L.nama}</p></div><button class="tutup" data-tutup aria-label="Tutup">✕</button></div><p class="taktik" style="margin-top:14px">${G.L.taktik}</p><div class="kaki"><button class="tmb utama" data-tutup>Lanjut</button><button class="tmb" id="mUlang">Ulangi</button><button class="tmb" id="mKeluar">Rak preparat</button><button class="tmb" id="mBuku">Ensiklopedia</button><button class="tmb" id="mMusik"></button><button class="tmb" id="mEfek"></button></div><p class="catat">Papan tik: 1–${G.L.sel.length} sel, Q–${'QWERTY'[G.L.kem.length - 1]} respons, Spasi jeda, X kecepatan, L layar penuh, panah geser. Klik kanan melepas sinyal kemokin.</p>`); $('isiDialog').parentElement.scrollTop = 0; $('mUlang').onclick = () => mulaiLevel(G.idx); $('mKeluar').onclick = keAwal; $('mBuku').onclick = () => bukaBuku(0, bukaMenu); tombolSuara('mMusik', 'mEfek'); }
const SARAN = {
  badai: 'Radang terlalu lama di zona merah, jadi jaringan rusak oleh sistem imunnya sendiri. Kurangi neutrofil, bersihkan sel mati dengan makrofag, dan redam lebih awal.',
  luka: 'Terlalu banyak jaringan kulit yang rusak. Kirim makrofag sebelum bakteri sempat bergerombol, dan geser sel ke folikel yang terinfeksi dengan sinyal kemokin.', flu: 'Terlalu banyak epitel yang terbajak. Kirim NK ke sel yang baru mulai hijau, jangan tunggu sampai virusnya keluar.', pneumonia: 'Alveolus terisi cairan dan oksigen tidak bisa lewat. Tandai bakteri berkapsul lebih awal dengan komplemen, lalu kejar 2 contoh antigen.', tb: 'Makrofag yang tidak aktif jadi tempat berkembang biak basil. Buka sel T CD4 secepatnya dan tempatkan berdampingan dengan makrofag.', dengue: 'Plasma bocor terlalu banyak. Kurangi monosit terinfeksi, tekan radang dengan IL-10, dan pakai infus sebelum volumenya turun jauh.', malaria: 'Eritrosit habis sebelum sempat diganti. Pakai artemisinin menjelang jam siklus penuh, saat sebagian besar parasit masih di dalam.', sepsis: 'Tekanan darah jatuh karena radang. Pasang Treg dari awal, dan jangan membunuh terlalu banyak bakteri sekaligus tanpa IL-10.', kanker: 'Tumor tumbuh lebih cepat dari pembersihannya. Serang fokus baru selagi kecil, dan pasangkan NK dengan CD8.',
};
function tampilkanAkhir() {
  const L = G.L, m = G.status === 'menang', i = G.idx; let naik = false; Suara.main(m ? 'menang' : 'kalah'); if (m) { naik = !SIMPAN.bintang[L.id] || G.bintang > SIMPAN.bintang[L.id]; SIMPAN.bintang[L.id] = Math.max(SIMPAN.bintang[L.id] || 0, G.bintang); if (G.kali > 1) SIMPAN.tinggi[L.id] = 1; SIMPAN.ajar = true; simpan(); }
  const w = `${Math.floor(G.waktu / 60)}:${String(Math.floor(G.waktu % 60)).padStart(2, '0')}`, angka = [[L.vital.fmt(G.vital) + (L.vital.satuan === '%' ? '%' : ''), L.vital.nama + (L.vital.satuan === '%' ? '' : ' (' + L.vital.satuan + ')')], [G.stat.bunuh, L.id === 'kanker' ? 'Sel kanker mati' : 'Kuman dimusnahkan'], [G.stat.sel, 'Sel tubuh hilang'], [G.stat.imunMati, 'Sel imun gugur'], [w, 'Lama infeksi']], akhirSemua = m && i === LEVEL.length - 1;
  dialog('akhir', `<div class="kop"><div class="${m ? 'menang' : ''}">${m ? '<img alt="" src="maskot.svg?v=1">' : ''}<div><h2>${m ? (L.id === 'kanker' ? 'Tumor bersih' : 'Infeksi teratasi') : G.sebab === 'badai' ? 'Badai sitokin' : 'Tubuh menyerah'}</h2><p class="sub">${L.nama}${G.kali > 1 ? ' · virulensi tinggi' : ''}</p></div></div>${m ? `<div class="bintang" aria-label="${G.bintang} dari 3 bintang">${'★'.repeat(G.bintang)}<s>${'★'.repeat(3 - G.bintang)}</s></div>` : ''}</div>
    <div class="angka">${angka.map(a => `<div><b>${a[0]}</b><small>${a[1]}</small></div>`).join('')}</div><p class="${m ? '' : 'taktik'}" style="font-size:16px;line-height:1.45">${m ? mi(L.hasil) : SARAN[G.sebab] || SARAN[L.id]}</p>${m && G.bintang < 3 ? '<p class="catat">Bintang ketiga: tanda vital tinggi sampai akhir dan hampir tidak pernah kena badai sitokin.</p>' : ''}${akhirSemua ? '<p class="taktik" style="margin-top:12px">Semua preparat selesai. Coba lagi dengan virulensi tinggi untuk bintang tambahan.</p>' : ''}
    <div class="kaki">${m && i < LEVEL.length - 1 ? '<button class="tmb utama" id="aLanjut">Preparat berikutnya</button>' : ''}<button class="tmb ${m ? '' : 'utama'}" id="aUlang">Ulangi</button><button class="tmb" id="aKeluar">Rak preparat</button>${totalBintang() - terpakai() > 0 ? '<button class="tmb" id="aSumsum">Pakai bintang</button>' : ''}</div>`);
  if (m && naik) setTimeout(() => Suara.main('bintang'), 900); if ($('aLanjut')) $('aLanjut').onclick = () => { keAwal(); bukaKasus(i + 1); }; $('aUlang').onclick = () => mulaiLevel(i); $('aKeluar').onclick = keAwal; if ($('aSumsum')) $('aSumsum').onclick = () => { keAwal(); bukaSumsum(); };
}
function bukaSumsum() {
  const sisa = totalBintang() - terpakai(); dialog('sumsum', `<div class="kop"><div><h2>Sumsum tulang</h2><p class="sub">Perkuat sel imunmu untuk semua preparat. Bintang tersisa: <b>${sisa}</b></p></div><button class="tutup" data-tutup aria-label="Tutup">✕</button></div><div class="naik" style="margin-top:14px">${Object.entries(TINGKAT).map(([k, t]) => { const n = SIMPAN.tingkat[k] || 0; return `<div><div><b>${t.nama}</b><small>${t.guna}</small></div><div class="ttk">${[0, 1, 2].map(i => `<i class="${i < n ? 'isi' : ''}"></i>`).join('')}</div><button class="tmb ${n < t.maks && sisa >= hargaTingkat(n) ? 'utama' : ''}" data-naik="${k}" ${n >= t.maks || sisa < hargaTingkat(n) ? 'disabled' : ''} style="min-width:82px;justify-content:center">${n >= t.maks ? 'Penuh' : hargaTingkat(n) + ' ★'}</button></div>`; }).join('')}</div><div class="kaki"><button class="tmb" id="sAtur" ${terpakai() ? '' : 'disabled'}>Kembalikan semua bintang</button></div>`);
  $('isiDialog').querySelectorAll('[data-naik]').forEach(b => { b.onclick = () => { SIMPAN.tingkat[b.dataset.naik] = (SIMPAN.tingkat[b.dataset.naik] || 0) + 1; simpan(); Suara.main('antigen'); bukaSumsum(); susunRak(); }; }); $('sAtur').onclick = () => { SIMPAN.tingkat = {}; simpan(); bukaSumsum(); susunRak(); };
}
function bukaBuku(tab, balik) {
  const isi = [
    () => `<div class="daftar">${URUTAN_SEL.map(j => `<article><img alt="" src="${POTRET.imun[j]}"><div><h3>${SEL[j].nama}</h3><p>${SEL[j].guna}</p><p>${SEL[j].asli}</p></div></article>`).join('')}</div>`,
    () => `<div class="daftar">${LEVEL.map((L, i) => `<article class="kasus"><div><img alt="" src="${POTRET.kuman[i]}"><h3>${L.nama}</h3><p style="color:var(--redup)"><em>${L.kuman}</em><br>${L.organ}<br>Pewarnaan ${L.warna}</p></div><div><ol>${L.rantai.map(r => `<li><b>${r[0]}.</b> ${mi(r[1])}</li>`).join('')}</ol><p class="akhir">${mi(L.hasil)}</p></div></article>`).join('')}</div>`,
    () => `<div class="daftar">${Object.entries(KEMAMPUAN).map(([k, K]) => `<article><span class="ik ${K.terapi ? 'terapi' : ''}">${IKON[k]}</span><div><h3>${K.nama}</h3><p>${K.guna}</p><p>${K.asli}</p></div></article>`).join('')}</div>`][tab]();
  dialog('buku', `<div class="kop"><div><h2>Ensiklopedia</h2></div><button class="tutup" id="bTutup" aria-label="Tutup">✕</button></div><div class="tab">${['Sel imun', 'Penyakit', 'Respons & terapi'].map((t, i) => `<button class="${i === tab ? 'aktif' : ''}" data-tab="${i}">${t}</button>`).join('')}</div>${isi}<p class="catat">Mekanismenya mengikuti imunologi asli, tapi waktu, ukuran sel, dan angkanya disederhanakan untuk permainan. Jangan dipakai sebagai pedoman medis.</p>`);
  $('bTutup').onclick = balik || tutupDialog; $('isiDialog').querySelectorAll('[data-tab]').forEach(b => { b.onclick = () => { Suara.main('klik'); bukaBuku(+b.dataset.tab, balik); }; });
}
const SAMPUL = [];
function susunRak() {
  const r = $('rak'); r.innerHTML = ''; let baru = true; LEVEL.forEach((L, i) => { const b = terbuka(i), n = SIMPAN.bintang[L.id] || 0, e = el('button', 'prep' + (b ? '' : ' kunci') + (b && !n && baru ? ' baru' : '')); if (b && !n) baru = false; e.innerHTML = `<span class="lbl"><b>${i + 1}. ${L.nama}</b><i>${b ? L.warna : 'Selesaikan nomor ' + i}</i><span class="bin">${'★'.repeat(n)}<s>${'★'.repeat(3 - n)}</s>${SIMPAN.tinggi[L.id] ? ' ★' : ''}</span></span><span class="smp"></span>`; if (SAMPUL[i]) { const c = el('canvas'); c.width = SAMPUL[i].width; c.height = SAMPUL[i].height; c.getContext('2d').drawImage(SAMPUL[i], 0, 0); e.querySelector('.smp').append(c); } e.onclick = () => { Suara.siap(); if (b) bukaKasus(i); else { Suara.main('tolak'); kabar(`Selesaikan "${LEVEL[i - 1].nama}" dulu.`); } }; r.append(e); if (e.classList.contains('baru') && r.scrollWidth > r.clientWidth) requestAnimationFrame(() => { r.scrollLeft = Math.max(0, e.offsetLeft - r.offsetLeft - 40); }); });
  $('tSumsum').innerHTML = `Sumsum tulang · ${totalBintang() - terpakai()} ★`;
}
function tombolSuara(a, b) { const t = () => { for (const [i, n, v, k] of [[a, 'Musik', SIMPAN.musik, 'musik'], [b, 'Efek suara', SIMPAN.efek, 'efek']]) { const e = $(i), s = `${n}: ${v ? 'nyala' : 'mati'}`; if (e.classList.contains('ikon')) { e.innerHTML = IKON[k]; e.title = s; e.setAttribute('aria-label', s); e.classList.toggle('mati', !v); } else e.textContent = s; } }; t(); $(a).onclick = () => { SIMPAN.musik = !SIMPAN.musik; Suara.siap(); Suara.atur(SIMPAN.musik, SIMPAN.efek); simpan(); t(); }; $(b).onclick = () => { SIMPAN.efek = !SIMPAN.efek; Suara.siap(); Suara.atur(SIMPAN.musik, SIMPAN.efek); simpan(); t(); Suara.main('klik'); }; }

// ---------------------------------------------------------------------------
// Layar penuh
// ---------------------------------------------------------------------------
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement, fsBisa = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled), terpasang = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
let kabarT = 0; function kabar(t, ms = 3500) { let d = $('kabar'); if (!d) { d = el('div'); d.id = 'kabar'; d.setAttribute('role', 'status'); document.body.append(d); } d.textContent = t; d.hidden = false; d.style.bottom = G && !layarAktif ? HUDB() + 22 + 'px' : ''; clearTimeout(kabarT); kabarT = setTimeout(() => { d.hidden = true; }, ms); }
function layarPenuh() {
  Suara.siap(); Suara.main('klik'); if (!fsBisa) return kabar(/iPhone|iPad|iPod/.test(navigator.userAgent) ? 'Di iPhone: ketuk Bagikan lalu "Tambahkan ke Layar Utama", buka dari ikonnya supaya layar penuh.' : 'Browser ini belum mendukung layar penuh.', 7000);
  try { if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else { const d = document.documentElement, r = (d.requestFullscreen || d.webkitRequestFullscreen).call(d, { navigationUI: 'hide' }); if (r && r.then) r.then(() => { if (matchMedia('(pointer:coarse)').matches && screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); }).catch(() => kabar('Browser menolak layar penuh. Coba ketuk sekali lagi.')); } } catch (e) { kabar('Layar penuh tidak didukung di browser ini.'); }
}
function ikonLayar() { const p = !!fsEl(); $('tLayar').innerHTML = p ? IKON.keluar : IKON.masuk; $('tLayarAwal').innerHTML = (p ? IKON.keluar : IKON.masuk) + (p ? 'Keluar layar penuh' : 'Layar penuh'); $('tLayar').hidden = terpasang || !fsBisa; $('tLayarAwal').hidden = terpasang; }
for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, ikonLayar);

// ---------------------------------------------------------------------------
// Mulai
// ---------------------------------------------------------------------------
const FOKUS = [[640, 250, 1.02], [330, 360, 0.95], [270, 330, 0.72], [240, 300, 0.8], [430, 300, 0.85], [420, 330, 0.95], [330, 330, 0.72], [900, 372, 0.98]];
function buatSampul(i) { // cuplikan preparat untuk rak
  const g = buatDunia(i, { demo: true, benih: 31 + i }), L = LEVEL[i], ac = pengacak(3 + i); g.maksKuman = 60; for (let k = 0; k < (L.id === 'kanker' ? 0 : 13); k++) { const p = g.B.pintu[0](); tambahKuman(g, L.gel[0].j, L.id === 'flu' || L.darah || L.id === 'sepsis' ? 240 + ac() * 230 : p[0], p[1], { hidup: 1 }); } for (let k = 0; k < 40; k++) langkah(g);
  if (L.id === 'malaria') g.sel.forEach((s, n) => { if (n % 4 === 0) s.inf = { j: 'merozoit', t: 6 + (n % 5) * 7 }; }); if (L.id === 'flu') g.sel.forEach((s, n) => { if (s.x < 480 && n % 6 === 0) s.inf = { j: 'flu', t: 5 + n % 11, lepas: 0 }; });
  const F = FOKUS[i], bagi = ['makrofag', L.sel[L.sel.length - 1]]; bagi.forEach((j, n) => { const u = tambahImun(g, j, F[0] + (n ? 105 : -95), F[1] + (n ? 40 : -30), 0, 0); u.lahir = 1; u.isi = n ? [] : ['a', 'b']; }); R.muatLevel(g); g.kejadian.length = 0; const w = 330, h = 188; SAMPUL[i] = R.potret(w, h, f => R.gambar(g, { x: F[0], y: F[1], z: F[2] * 0.62 }, 1, [], { fbo: f, w, h, polos: true, t: 3 })); R.level = null;
}
function mulai() {
  try { R = buatPenggambar($('k')); } catch (e) { $('muat').innerHTML = 'Game ini butuh WebGL2.<br>Coba buka di Chrome, Edge, Firefox, atau Safari terbaru.'; console.error(e); return; }
  for (const j of URUTAN_SEL) POTRET.imun[j] = R.potretSel('imun', j).toDataURL(); LEVEL.forEach((L, i) => { POTRET.kuman[i] = R.potretSel('kuman', L.gel[0].j, 144, i).toDataURL(); });
  let i = 0; const lanjut = () => { if (i < LEVEL.length) { buatSampul(i++); setTimeout(lanjut, 0); return; }
    pasangMasukan(); Suara.atur(SIMPAN.musik, SIMPAN.efek); tombolSuara('tMusik', 'tEfek'); $('tLayar').onclick = layarPenuh; $('tLayarAwal').onclick = layarPenuh; $('tBuku').onclick = () => { Suara.siap(); bukaBuku(0); }; $('tSumsum').onclick = () => { Suara.siap(); bukaSumsum(); }; $('tMenu').onclick = bukaMenu; $('tJeda').onclick = () => aturJeda(!jeda); $('tCepat').onclick = gantiCepat; ikonLayar(); addEventListener('resize', () => { if (G) { lebar = innerWidth; tinggi = innerHeight; if (kam.z < zAwal() * 0.8) kam.z = zAwal(); } else if (demo) kam = { x: W / 2, y: H / 2, z: Math.max(innerWidth / W, innerHeight / H) }; });
    keAwal(); $('muat').hidden = true; requestAnimationFrame(t => { tLalu = t; bingkai(t); }); };
  setTimeout(lanjut, 0);
}
window.addEventListener('error', e => { window.__galat = (window.__galat || '') + e.message + '\n'; });
window.__info = () => (G ? { st: G.status, t: +G.waktu.toFixed(1), v: +G.vital.toFixed(2), I: Math.round(G.I), kuman: G.kuman.length, imun: G.imun.length, E: Math.round(G.energi), q: +q.toFixed(2), ms: +rata.toFixed(1), z: +kam.z.toFixed(2) } : null);
mulai();
