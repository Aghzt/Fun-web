'use strict';
// Delapan preparat: bentuk jaringan, gelombang kuman, pewarnaan, dan penjelasan penyakitnya.
// Jenis sel tubuh: 0 epitel · 1 pneumosit · 2 eritrosit · 3 epitel bersilia · 4 endotel · 5 fibroblas

const h3 = s => [parseInt(s.slice(1, 3), 16) / 255, parseInt(s.slice(3, 5), 16) / 255, parseInt(s.slice(5, 7), 16) / 255];

// ---------------------------------------------------------------------------
// Alat bentuk
// ---------------------------------------------------------------------------
function haluskan(titik, langkah = 14) { // Catmull-Rom -> deretan titik rapat
  const o = [], P = i => titik[Math.max(0, Math.min(titik.length - 1, i))];
  for (let i = 0; i < titik.length - 1; i++) {
    const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), n = Math.max(2, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / langkah));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      o.push([0, 1].map(j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
    }
  }
  o.push(titik[titik.length - 1].slice()); return o;
}
const pipa = (r, ...t) => ({ r, p: haluskan(t) });
function jarakPipa(pipa2, x, y) { // jarak ke dinding pembuluh terdekat (negatif = di dalam)
  let m = 1e9;
  for (const v of pipa2) { let d = 1e9; for (const q of v.p) { const a = q[0] - x, b = q[1] - y, e = a * a + b * b; if (e < d) d = e; } const s = Math.sqrt(d) - v.r; if (s < m) m = s; }
  return m;
}
function kisi(ac, jarak, r, jenis, boleh, goyang = 0.16) { // kisi heksagon dengan sedikit acak
  const o = []; let b = 0;
  for (let y = r * 0.6; y < H; y += jarak * 0.87, b++) for (let x = (b % 2 ? jarak * 0.5 : 0) + 4; x < W + r; x += jarak) {
    const px = x + (ac() - 0.5) * jarak * goyang * 2, py = y + (ac() - 0.5) * jarak * goyang * 2;
    if (boleh(px, py)) o.push({ x: px, y: py, r: r * (0.92 + ac() * 0.16), jenis, rot: ac() * 6.28 });
  }
  return o;
}
const pilihAcak = (ac, a) => a[Math.floor(ac() * a.length)];

// ---------------------------------------------------------------------------
const LEVEL = [
  // ------------------------------------------------------------------ 1
  {
    id: 'luka', nama: 'Luka Terinfeksi', kuman: 'Staphylococcus aureus', organ: 'Kulit', warna: 'Hematoksilin-eosin',
    sel: ['makrofag', 'neutrofil'], kem: ['demam'], baru: ['makrofag', 'neutrofil', 'demam'],
    vital: { nama: 'Jaringan kulit', satuan: '%', fmt: v => Math.round(40 + v * 60), normal: '100' },
    ringkas: 'Kulit robek, bakteri masuk. Tahan sampai lukanya bersih.',
    rantai: [
      ['Kulit robek', 'Sawar fisik hilang, S. aureus masuk ke jaringan.'],
      ['Fibrin membungkus', 'Koagulase mengubah fibrinogen jadi fibrin. Gerombolan bakteri terbungkus dan susah dimakan.'],
      ['Alarm jaringan', 'Makrofag melepas TNF-α, IL-1, dan IL-8. Pembuluh melebar, neutrofil dipanggil.'],
      ['Nanah', 'Neutrofil mati, bakteri mati, dan jaringan rusak menumpuk jadi abses.'],
    ],
    taktik: 'Gerombolan 5 bakteri atau lebih terbungkus fibrin. Pecahkan dengan neutrofil, sisanya dimakan makrofag.',
    hasil: 'Neutrofil datang duluan, makrofag membereskan sisanya. Setelah kuman habis, makrofag beralih ke mode penyembuhan dan jaringan tumbuh lagi.',
    gaya: { dasar: '#e8a3bd', dalam: '#b25f8c', serat: '#f7d3dc', rongga: '#f6ecef', dinding: '#8e3a68', darah: '#c8354a', sito: '#f3b4c6', inti: '#6b3a92', kuman: '#f0b41e', terang: 1 },
    dasar: 0.42, energi: 110,
    bangun(ac) {
      const permukaan = x => 78 + 9 * Math.sin(x / 90) + 6 * Math.sin(x / 37 + 1) + 215 * Math.exp(-Math.pow((x - 745) / 112, 4));
      const pembuluh = [pipa(40, [-20, 640], [260, 610], [520, 655], [800, 625], [1090, 665], [1520, 625]), pipa(22, [420, 640], [450, 545], [540, 480], [560, 400]), pipa(22, [1000, 650], [985, 560], [1060, 490], [1050, 400])];
      const rongga = (x, y) => (y - permukaan(x)) * 0.62;
      const dp = (x, y) => jarakPipa(pembuluh, x, y);
      const sel = [...kisi(ac, 47, 24.5, 0, (x, y) => rongga(x, y) > 13 && y < 330 + 14 * Math.sin(x / 70) && dp(x, y) > 26, 0.1),
        ...kisi(ac, 105, 24, 5, (x, y) => y > 372 && dp(x, y) > 30 && y < 745, 0.3)];
      return { pembuluh, rongga, sel, limfa: [1440, 500], pintu: [() => { const x = 745 + (ac() - 0.5) * 150; return [x, permukaan(x) - 14]; }, () => { const x = 745 + (ac() - 0.5) * 60; return [x, permukaan(x) - 6]; }, () => { const x = 250 + (ac() - 0.5) * 60; return [x, 130 + ac() * 40]; }, () => { const x = (ac() < 0.5 ? 250 : 1235) + (ac() - 0.5) * 60; return [x, 130 + ac() * 40]; }] };
    },
    ambang: 0.4,
    gel: [
      { t: 5, j: 'staph', n: 9, d: 6, teks: 'S. aureus masuk lewat luka.' },
      { t: 38, j: 'staph', n: 16, d: 9, p: 2, teks: 'Folikel rambut di kiri ikut terinfeksi. Ketuk jaringan kosong untuk memanggil sel ke sana.' },
      { t: 80, j: 'staph', n: 22, d: 11, teks: 'Koagulase aktif. Gerombolan bakteri mulai terbungkus fibrin.' },
      { t: 122, j: 'staph', n: 34, d: 12, p: 3, teks: 'Folikel kiri dan kanan bernanah. Awasi radang, neutrofil juga merusak jaringan sehat.' },
      { t: 168, j: 'staph', n: 48, d: 14, p: 1, teks: 'Gerombolan terakhir masuk bersamaan.' },
    ],
  },
  // ------------------------------------------------------------------ 2
  {
    id: 'flu', nama: 'Influenza', kuman: 'Virus influenza A', organ: 'Saluran napas', warna: 'Imunofluoresensi',
    sel: ['makrofag', 'neutrofil', 'nk'], kem: ['demam', 'interferon'], baru: ['nk', 'interferon'],
    vital: { nama: 'Epitel napas', satuan: '%', fmt: v => Math.round(35 + v * 65), normal: '100' },
    ringkas: 'Virus tidak bisa membelah sendiri. Ia membajak selmu dan menyuruhnya membuat virus baru.',
    rantai: [
      ['Menempel', 'Hemaglutinin mengikat asam sialat di permukaan epitel napas.'],
      ['Membajak', 'RNA virus masuk ke inti sel dan memakai mesin sel untuk memperbanyak diri.'],
      ['Keluar', 'Neuraminidase memotong asam sialat, virus baru lepas ke sel tetangga.'],
      ['Alarm antivirus', 'Sel terinfeksi melepas interferon. Tetangganya jadi kebal sementara.'],
    ],
    taktik: 'Sel yang berubah hijau sudah terinfeksi. Bunuh dengan sel NK sebelum virusnya keluar, dan lindungi tetangganya dengan interferon.',
    hasil: 'Membunuh sel sendiri terdengar kejam, tapi itulah cara menghentikan pabrik virus. Epitel yang rusak tumbuh lagi dalam beberapa hari sampai minggu.',
    gaya: { dasar: '#101a4a', dalam: '#070b24', serat: '#2a3f8f', rongga: '#04050f', dinding: '#6b1f58', darah: '#8f1b45', sito: '#a32a4d', inti: '#4a7dff', kuman: '#5dff6a', terang: 0 },
    dasar: 0.36, energi: 130,
    bangun(ac) {
      const tengah = x => 380 + 26 * Math.sin(x / 210) + 10 * Math.sin(x / 80);
      const pembuluh = [pipa(32, [-20, 52], [360, 66], [760, 44], [1140, 68], [1520, 50]), pipa(32, [-20, 712], [360, 698], [760, 718], [1140, 694], [1520, 712])];
      const rongga = (x, y) => Math.abs(y - tengah(x)) - 88;
      const sel = [];
      for (const s of [-1, 1]) for (let b = 0; b < 3; b++) for (let x = 14 + (b % 2) * 23; x < W; x += 46) {
        const y = tengah(x) + s * (112 + b * 43), rot = s > 0 ? -Math.PI / 2 : Math.PI / 2;
        sel.push({ x: x + (ac() - 0.5) * 5, y: y + (ac() - 0.5) * 5, r: 23.5, jenis: b === 0 ? 3 : 0, rot: b === 0 ? rot : ac() * 6.28 });
      }
      return { pembuluh, rongga, sel, tengah, limfa: [1450, 600], pintu: [() => [-12, tengah(0) + (ac() - 0.5) * 130], () => [W * (0.15 + ac() * 0.7), tengah(0) + (ac() - 0.5) * 60]] };
    },
    ambang: 0.35,
    gel: [
      { t: 5, j: 'flu', n: 5, d: 6, teks: 'Droplet terhirup. Virus mencari epitel napas.' },
      { t: 42, j: 'flu', n: 8, d: 8, teks: 'Virus datang lagi. Sel hijau sebentar lagi melepas virus baru.' },
      { t: 84, j: 'flu', n: 11, d: 10, teks: 'Beban virus naik. Pasang interferon sebelum virusnya sampai.' },
      { t: 128, j: 'flu', n: 15, d: 10, p: 1, teks: 'Batuk menyebarkan virus ke bagian tengah saluran napas.' },
      { t: 172, j: 'flu', n: 20, d: 14, teks: 'Puncak infeksi.' },
    ],
  },
  // ------------------------------------------------------------------ 3
  {
    id: 'pneumonia', nama: 'Pneumonia', kuman: 'Streptococcus pneumoniae', organ: 'Alveolus', warna: 'Gram',
    sel: ['makrofag', 'neutrofil', 'dendritik', 'b'], kem: ['demam', 'komplemen'], baru: ['dendritik', 'b', 'komplemen'],
    vital: { nama: 'SpO₂', satuan: '%', fmt: v => Math.round(70 + v * 28), normal: '95–100' },
    ringkas: 'Bakterinya berkapsul licin dan alveolus mulai terisi cairan. Jaga saturasi oksigen.',
    rantai: [
      ['Aspirasi', 'S. pneumoniae dari nasofaring turun sampai alveolus.'],
      ['Kapsul', 'Kapsul polisakarida menghalangi fagosit menempel.'],
      ['Eksudat', 'Radang membuat kapiler bocor. Cairan, fibrin, dan neutrofil mengisi alveolus.'],
      ['Shunt', 'Darah tetap lewat di alveolus yang tergenang tanpa bertemu udara, jadi SpO₂ turun.'],
    ],
    taktik: 'Kapsul harus ditandai dulu. Pakai komplemen di awal, lalu kirim 2 sel dendritik supaya sel plasma penghasil antibodi terbuka.',
    hasil: 'Setelah bakteri tertutup C3b dan antibodi, fagosit bisa menempel dan memakannya. Eksudat lalu diserap lagi (fase resolusi), dan alveolus terisi udara kembali.',
    gaya: { dasar: '#eeb3a6', dalam: '#c97477', serat: '#fbe0d6', rongga: '#fbf3ec', dinding: '#a8455c', darah: '#cf3d4b', sito: '#f0a59c', inti: '#b8416a', kuman: '#4a259c', terang: 1 },
    dasar: 0.3, energi: 150,
    bangun(ac) {
      const alveoli = [[235, 205, 122], [225, 560, 126], [520, 380, 134], [806, 172, 124], [812, 590, 128], [1100, 382, 136], [1372, 182, 116], [1376, 584, 122]].map(a => ({ x: a[0], y: a[1], r: a[2], cair: 0 }));
      const rongga = (x, y) => { let m = 1e9; for (const a of alveoli) { const u = Math.atan2(y - a.y, x - a.x); m = Math.min(m, Math.hypot(x - a.x, y - a.y) - a.r * (1 + 0.035 * Math.sin(u * 3 + a.x) + 0.02 * Math.sin(u * 5 + a.y))); } return m; };
      const R = 17, pembuluh = [pipa(R, [-20, 384], [180, 382], [330, 384]), pipa(R, [330, 384], [362, 262], [450, 206], [600, 206], [676, 280], [690, 384]), pipa(R, [330, 384], [362, 500], [450, 554], [600, 554], [680, 480], [690, 384]), pipa(R, [690, 384], [930, 382]), pipa(R, [930, 382], [950, 264], [1030, 208], [1180, 208], [1256, 282], [1272, 382]), pipa(R, [930, 382], [950, 500], [1030, 556], [1180, 556], [1256, 484], [1272, 382]), pipa(R, [1272, 382], [1520, 382]), pipa(R, [520, -20], [560, 90], [600, 206]), pipa(R, [520, 780], [560, 670], [600, 554]), pipa(R, [1090, -20], [1090, 100], [1090, 206]), pipa(R, [1090, 780], [1090, 660], [1090, 556])];
      const sel = [];
      alveoli.forEach((a, i) => { const n = Math.round(6.283 * (a.r + 12) / 45); for (let k = 0; k < n; k++) { const u = k / n * 6.283 + i, x = a.x + Math.cos(u) * (a.r + 13), y = a.y + Math.sin(u) * (a.r + 13); if (y > 8 && y < H - 8 && x < W - 4 && sel.every(s => Math.hypot(s.x - x, s.y - y) > 33)) sel.push({ x, y, r: 22, jenis: 1, rot: u + Math.PI / 2, alv: i }); } });
      return { pembuluh, rongga, sel, alveoli, limfa: [660, 730], pintu: [() => { const a = alveoli[ac() < 0.5 ? 0 : 1]; return [a.x - 60 + ac() * 90, a.y + (ac() - 0.5) * 110]; }, () => { const a = pilihAcak(ac, [alveoli[2], alveoli[3], alveoli[4]]); return [a.x + (ac() - 0.5) * 120, a.y + (ac() - 0.5) * 120]; }, () => { const a = pilihAcak(ac, alveoli); return [a.x + (ac() - 0.5) * 120, a.y + (ac() - 0.5) * 120]; }] };
    },
    ambang: 0.35,
    gel: [
      { t: 6, j: 'pneumo', n: 6, d: 7, teks: 'Pneumokokus sampai di alveolus. Kapsulnya bikin makrofag susah menempel.' },
      { t: 48, j: 'pneumo', n: 9, d: 9, teks: 'Kirim sel dendritik untuk mengambil contoh kuman.' },
      { t: 94, j: 'pneumo', n: 14, d: 10, p: 1, teks: 'Infeksi menyebar ke lobus tengah. Cairan mulai mengisi alveolus.' },
      { t: 140, j: 'pneumo', n: 20, d: 12, p: 2, teks: 'Konsolidasi meluas. Radang yang tinggi menambah cairan.' },
      { t: 188, j: 'pneumo', n: 30, d: 14, p: 2, teks: 'Serangan terakhir di semua alveolus.' },
    ],
  },
  // ------------------------------------------------------------------ 4
  {
    id: 'tb', nama: 'Tuberkulosis', kuman: 'Mycobacterium tuberculosis', organ: 'Paru', warna: 'Ziehl–Neelsen',
    sel: ['makrofag', 'neutrofil', 'dendritik', 'cd4'], kem: ['demam', 'granuloma'], baru: ['cd4', 'granuloma'],
    vital: { nama: 'Jaringan paru', satuan: '%', fmt: v => Math.round(40 + v * 60), normal: '100' },
    ringkas: 'Makrofag yang memakan kuman ini malah jadi rumahnya.',
    rantai: [
      ['Terhirup', 'Basil TB sampai di alveolus dan dimakan makrofag.'],
      ['Bertahan', 'Basil mencegah fagosom menyatu dengan lisosom, jadi tetap hidup dan membelah di dalam makrofag.'],
      ['Th1 datang', 'Sel dendritik membawa antigen ke kelenjar limfe. Sel T CD4 Th1 melepas interferon-γ.'],
      ['Granuloma', 'Makrofag aktif dan limfosit mengurung basil, dengan nekrosis kaseosa di tengahnya. Kalau imunitas turun, basil bisa lepas lagi.'],
    ],
    taktik: 'Jangan buru-buru banjiri makrofag. Buka sel T CD4 dulu, lalu tempatkan di dekat makrofag. Makrofag merah muda berarti isinya masih hidup.',
    hasil: 'Interferon-γ dari Th1 membuat fagolisosom bekerja lagi. Karena itu orang dengan CD4 rendah, misalnya pada HIV, gampang mengalami TB aktif.',
    gaya: { dasar: '#93b9e0', dalam: '#4f80bb', serat: '#cfe2f5', rongga: '#eaf2fb', dinding: '#355f9c', darah: '#7f6fb8', sito: '#8db6e4', inti: '#27539f', kuman: '#e3126d', terang: 1 },
    dasar: 0.3, energi: 130,
    bangun(ac) {
      const alveoli = [[225, 180, 138], [235, 590, 132], [1275, 178, 138], [1268, 590, 136]].map(a => ({ x: a[0], y: a[1], r: a[2], cair: 0 }));
      const rongga = (x, y) => { let m = 1e9; for (const a of alveoli) { const u = Math.atan2(y - a.y, x - a.x); m = Math.min(m, Math.hypot(x - a.x, y - a.y) - a.r * (1 + 0.05 * Math.sin(u * 3 + a.x) + 0.02 * Math.sin(u * 6 + a.y))); } return m; };
      const pembuluh = [pipa(32, [-20, 392], [300, 380], [600, 402], [900, 372], [1200, 396], [1520, 380]), pipa(24, [742, -20], [720, 120], [764, 250], [752, 385]), pipa(24, [752, 385], [736, 520], [770, 640], [748, 780])];
      const dp = (x, y) => jarakPipa(pembuluh, x, y);
      const sel = kisi(ac, 57, 25, 0, (x, y) => rongga(x, y) > 17 && dp(x, y) > 25 && y > 14 && y < H - 12, 0.14);
      const dalam = i => () => { const a = alveoli[i()], u = ac() * 6.283, d = ac() * a.r * 0.7; return [a.x + Math.cos(u) * d, a.y + Math.sin(u) * d]; };
      return { pembuluh, rongga, sel, alveoli, limfa: [1430, 392], pintu: [dalam(() => 0), dalam(() => 2), dalam(() => (ac() < 0.5 ? 1 : 3)), dalam(() => Math.floor(ac() * 4))] };
    },
    ambang: 0.4,
    gel: [
      { t: 6, j: 'tb', n: 5, d: 5, teks: 'Basil tahan asam terhirup. Membelahnya lambat, tapi susah dibunuh.' },
      { t: 52, j: 'tb', n: 8, d: 8, p: 1, teks: 'Fokus kedua muncul di sisi lain. Makrofag biasa belum bisa menghancurkannya.' },
      { t: 104, j: 'tb', n: 11, d: 10, p: 2, teks: 'Basil menyebar ke lobus bawah. Dekatkan sel T CD4 ke makrofag.' },
      { t: 158, j: 'tb', n: 15, d: 12, p: 3, teks: 'Penyebaran luas. Granuloma bisa mengurung basil sementara.' },
      { t: 212, j: 'tb', n: 19, d: 14, p: 3, teks: 'Gelombang terakhir.' },
    ],
  },
  // ------------------------------------------------------------------ 5
  {
    id: 'dengue', nama: 'Dengue Sekunder', kuman: 'Virus dengue serotipe lain', organ: 'Kapiler', warna: 'TEM diwarnai',
    sel: ['makrofag', 'nk', 'dendritik', 'b', 'cd8'], kem: ['interferon', 'il10', 'infus'], baru: ['cd8', 'il10', 'infus'],
    vital: { nama: 'Volume plasma', satuan: '%', fmt: v => Math.round(60 + v * 40), normal: '100' },
    ringkas: 'Antibodi dari infeksi lama justru membantu virus ini masuk ke monosit.',
    rantai: [
      ['Pernah kena', 'Antibodi serotipe lama masih ada, tapi tidak bisa menetralkan serotipe baru.'],
      ['ADE', 'Kompleks virus dan antibodi masuk ke monosit lewat reseptor Fcγ (antibody-dependent enhancement).'],
      ['Badai mediator', 'Monosit terinfeksi melepas TNF-α dan sitokin lain. Protein NS1 merusak lapisan endotel.'],
      ['Plasma bocor', 'Hematokrit naik, volume darah turun, dan bisa jatuh ke syok. Terapi utamanya cairan.'],
    ],
    taktik: 'Makrofag jadi inang virus, jadi jangan banyak-banyak. Bunuh monosit terinfeksi dengan NK dan CD8, buka antibodi baru yang cocok, dan simpan infus untuk fase kritis.',
    hasil: 'Kebocoran plasma biasanya berhenti dalam 24–48 jam. Karena itu cairan harus cukup, tapi tidak berlebihan saat plasma mulai kembali ke pembuluh.',
    gaya: { dasar: '#4a4663', dalam: '#1f1c33', serat: '#716b8f', rongga: '#12101f', dinding: '#a8566a', darah: '#6e2036', sito: '#8a83ad', inti: '#463f6e', kuman: '#ff8d2e', terang: 0 },
    dasar: 0.42, energi: 130, monosit: { tiap: 9, maks: 11, awal: 5 },
    bangun(ac) {
      const pembuluh = [pipa(44, [-20, 420], [280, 378], [600, 424], [900, 362], [1200, 408], [1520, 372]), pipa(25, [280, 380], [400, 225], [620, 140], [880, 128], [1120, 80], [1300, -20]), pipa(25, [620, 424], [760, 560], [1000, 634], [1260, 640], [1520, 700]), pipa(18, [880, 128], [960, 220], [1080, 270], [1150, 395])];
      const dp = (x, y) => jarakPipa(pembuluh, x, y), sel = [];
      for (const v of pembuluh) for (let i = 0; i < v.p.length - 1; i += 3) {
        const a = v.p[i], b = v.p[i + 1], u = Math.atan2(b[1] - a[1], b[0] - a[0]);
        for (const s of [-1, 1]) { const x = a[0] - Math.sin(u) * s * (v.r + 9), y = a[1] + Math.cos(u) * s * (v.r + 9); if (x > -5 && x < W + 5 && y > 0 && y < H && dp(x, y) > 5 && sel.every(q => Math.hypot(q.x - x, q.y - y) > 30)) sel.push({ x, y, r: 21, jenis: 4, rot: u }); }
      }
      sel.push(...kisi(ac, 108, 24, 5, (x, y) => dp(x, y) > 48 && y > 14 && y < H - 14, 0.3));
      return { pembuluh, rongga: () => 99, sel, limfa: [1440, 540], pintu: [() => [150 + ac() * 90, 90 + ac() * 90], () => [330 + ac() * 120, 580 + ac() * 90], () => [pilihAcak(ac, [180, 700, 1180]) + ac() * 100, pilihAcak(ac, [270, 520]) + ac() * 60]] };
    },
    ambang: 0.35,
    gel: [
      { t: 6, j: 'dengue', n: 6, d: 5, teks: 'Gigitan nyamuk Aedes. Virusnya sudah ditempeli antibodi lama (abu-abu).' },
      { t: 48, j: 'dengue', n: 9, d: 8, teks: 'Monosit terinfeksi jadi pabrik virus. Bunuh sebelum pecah.' },
      { t: 94, j: 'dengue', n: 13, d: 9, p: 1, teks: 'Viremia naik. Antibodi baru yang cocok bisa menetralkan virus ini.' },
      { t: 142, j: 'dengue', n: 16, d: 10, p: 2, kritis: true, teks: 'Fase kritis: demam turun, kapiler bocor. Siapkan infus.' },
      { t: 192, j: 'dengue', n: 20, d: 12, p: 2, teks: 'Gelombang viremia terakhir.' },
    ],
  },
  // ------------------------------------------------------------------ 6
  {
    id: 'malaria', nama: 'Malaria Falciparum', kuman: 'Plasmodium falciparum', organ: 'Pembuluh darah', warna: 'Giemsa',
    sel: ['makrofag', 'neutrofil', 'dendritik', 'b', 'cd4'], kem: ['demam', 'il10', 'artemisinin'], baru: ['artemisinin'],
    vital: { nama: 'Hemoglobin', satuan: 'g/dL', fmt: v => (5 + v * 9).toFixed(1), normal: '12–16' },
    ringkas: 'Parasit bersembunyi di dalam eritrosit, lalu pecah bersamaan.',
    rantai: [
      ['Dari hati', 'Merozoit keluar dari sel hati dan masuk ke eritrosit dalam hitungan detik sampai menit.'],
      ['Tumbuh di dalam', 'Cincin, trofozoit, lalu skizon. Satu siklus sekitar 48 jam.'],
      ['Pecah serentak', 'Skizon pecah, melepas merozoit baru, hemozoin, dan GPI. Muncul menggigil dan demam.'],
      ['Menempel di dinding', 'PfEMP1 membuat eritrosit stadium lanjut menempel di endotel, jadi tidak lewat limpa.'],
    ],
    taktik: 'Eritrosit tidak punya MHC-I, jadi sel T CD8 tidak berguna di sini. Pakai makrofag, buka antibodi untuk mencegat merozoit, dan simpan artemisinin untuk saat jam siklus hampir penuh.',
    hasil: 'Obat artemisinin memutus siklus sebelum skizon pecah. Di pasien asli, siklus P. falciparum sering kurang teratur. Di game dibuat serentak supaya polanya terlihat.',
    gaya: { dasar: '#f3e4ea', dalam: '#dcb9c9', serat: '#fff6f7', rongga: '#ffffff', dinding: '#b98aa8', darah: '#e9c9cf', sito: '#e0978f', inti: '#8a63b0', kuman: '#5a219c', terang: 1 },
    dasar: 0.3, energi: 140, darah: true, siklus: 38,
    bangun(ac) {
      const garis = y => { const p = []; for (let x = 20; x < 1300; x += 20) p.push([x, y]); return p; };
      const pembuluh = [{ r: 6, p: garis(-4), tepi: true }, { r: 6, p: garis(H + 4), tepi: true }], sel = [];
      for (let k = 0; k < 900 && sel.length < 118; k++) { const x = ac() * 1300, y = 50 + ac() * (H - 100); if (sel.every(s => Math.hypot(s.x - x, s.y - y) > 47)) sel.push({ x, y, r: 21.5, jenis: 2, rot: ac() * 6.28 }); }
      return { pembuluh, rongga: () => 99, sel, limfa: [1210, 735], pintu: [() => [-14, 80 + ac() * (H - 160)]] };
    },
    ambang: 0.35,
    gel: [
      { t: 4, j: 'merozoit', n: 10, d: 4, teks: 'Merozoit keluar dari hati dan menyerbu eritrosit.' },
      { t: 60, j: 'merozoit', n: 12, d: 5, teks: 'Skizon hati lain pecah. Perhatikan jam siklus di atas.' },
      { t: 112, j: 'merozoit', n: 16, d: 6, teks: 'Eritrosit stadium lanjut menempel di dinding supaya lolos dari limpa.' },
      { t: 166, j: 'merozoit', n: 20, d: 7, teks: 'Pelepasan terakhir dari hati.' },
    ],
  },
  // ------------------------------------------------------------------ 7
  {
    id: 'sepsis', nama: 'Syok Septik', kuman: 'Escherichia coli', organ: 'Sirkulasi & organ', warna: 'Gram',
    sel: ['makrofag', 'neutrofil', 'dendritik', 'b', 'treg'], kem: ['komplemen', 'il10', 'antibiotik', 'vasopresor'], baru: ['treg', 'antibiotik', 'vasopresor'],
    vital: { nama: 'MAP', satuan: 'mmHg', fmt: v => Math.round(40 + v * 50), normal: '≥ 65' },
    ringkas: 'Musuh terbesarnya bukan cuma bakteri, tapi radangmu sendiri.',
    rantai: [
      ['Masuk darah', 'E. coli dari saluran kemih masuk ke sirkulasi.'],
      ['LPS dikenali', 'Lipopolisakarida di dinding luar bakteri mengaktifkan TLR4 di makrofag.'],
      ['Badai sitokin', 'TNF-α, IL-1β, dan IL-6 berlebihan. NO melebarkan pembuluh, kapiler bocor.'],
      ['Gagal organ', 'Tekanan darah turun, organ kurang darah, lalu gagal satu per satu.'],
    ],
    taktik: 'Setiap E. coli yang mati melepas LPS dan menaikkan radang. Bunuh bertahap, pasang Treg, dan siapkan IL-10 sebelum memakai antibiotik.',
    hasil: 'Tatalaksana aslinya mirip: antibiotik cepat, cairan, vasopresor untuk menahan MAP, dan cari sumber infeksinya.',
    gaya: { dasar: '#4b2560', dalam: '#1f0e33', serat: '#7a4893', rongga: '#120820', dinding: '#b0486f', darah: '#85173c', sito: '#9a63ad', inti: '#3a1a5e', kuman: '#ff7fb0', terang: 0 },
    dasar: 0.55, energi: 150,
    bangun(ac) {
      const organ = [[285, 165, 138], [760, 590, 142], [1235, 170, 140]];
      const pembuluh = [pipa(46, [-20, 520], [285, 432], [560, 340], [760, 325], [980, 352], [1235, 440], [1520, 520]), pipa(21, [285, 440], [300, 330], [280, 240], [290, 120]), pipa(21, [760, 325], [745, 440], [770, 540], [760, 650]), pipa(21, [1235, 440], [1220, 330], [1245, 230], [1232, 120])];
      const dp = (x, y) => jarakPipa(pembuluh, x, y);
      const diOrgan = (x, y) => organ.some(o => Math.hypot(x - o[0], y - o[1]) < o[2]);
      const sel = [...kisi(ac, 45, 23, 0, (x, y) => diOrgan(x, y) && dp(x, y) > 19 && y > 10 && y < H - 10, 0.1), ...kisi(ac, 100, 24, 5, (x, y) => !diOrgan(x, y) && dp(x, y) > 34 && y > 16 && y < H - 14 && organ.every(o => Math.hypot(x - o[0], y - o[1]) > o[2] + 26), 0.3)];
      return { pembuluh, rongga: () => 99, sel, organ, limfa: [1440, 660], pintu: [() => [-14, 520 + (ac() - 0.5) * 60], () => [300 + ac() * 120, 600 + ac() * 90], () => pilihAcak(ac, [[-14, 520], [W + 10, 520], [560, 340]]).map(v => v + (ac() - 0.5) * 50)] };
    },
    ambang: 0.35,
    gel: [
      { t: 5, j: 'ecoli', n: 11, d: 6, teks: 'E. coli masuk ke sirkulasi.' },
      { t: 44, j: 'ecoli', n: 16, d: 8, p: 1, teks: 'Setiap bakteri yang pecah melepas LPS. Lihat radangnya.' },
      { t: 88, j: 'ecoli', n: 22, d: 10, p: 2, teks: 'Pembuluh melebar, MAP mulai turun.' },
      { t: 134, j: 'ecoli', n: 29, d: 11, p: 2, teks: 'Bakteremia berat. Redam radang sebelum memakai antibiotik.' },
      { t: 182, j: 'ecoli', n: 38, d: 13, p: 2, teks: 'Gelombang terakhir.' },
    ],
  },
  // ------------------------------------------------------------------ 8
  {
    id: 'kanker', nama: 'Kanker yang Bersembunyi', kuman: 'Karsinoma', organ: 'Jaringan epitel', warna: 'Hematoksilin-eosin',
    sel: ['makrofag', 'nk', 'dendritik', 'cd4', 'cd8', 'treg'], kem: ['interferon', 'il10', 'antipd1'], baru: ['antipd1'],
    vital: { nama: 'Fungsi organ', satuan: '%', fmt: v => Math.round(30 + v * 70), normal: '100' },
    ringkas: 'Musuhnya sel tubuhmu sendiri, dan ia tahu cara bersembunyi.',
    rantai: [
      ['Lepas kendali', 'Mutasi membuat sel membelah tanpa menunggu perintah.'],
      ['Hilang dari radar', 'Sebagian sel kanker membuang MHC-I supaya tidak terlihat sel T CD8.'],
      ['Mengerem sel T', 'PD-L1 di tumor menempel pada PD-1 di sel T. Sel T jadi kelelahan.'],
      ['Menyebar', 'VEGF memancing pembuluh baru. Sebagian sel lepas ke pembuluh dan bermetastasis.'],
    ],
    taktik: 'Sel bergaris putus-putus tidak punya MHC-I, itu bagian sel NK. Sisanya bagian CD8. Interferon memunculkan MHC-I lagi untuk sementara. Kalau sel T mulai pudar, pakai anti-PD-1.',
    hasil: 'Proses ini disebut immunoediting: sel yang terlihat mati duluan, yang tersisa makin pandai bersembunyi. Karena itu terapi kanker sering digabung.',
    gaya: { dasar: '#eab0c9', dalam: '#bd6f9f', serat: '#f8d9e4', rongga: '#f8eef2', dinding: '#93406f', darah: '#c93a50', sito: '#f2b6cb', inti: '#7a4aa0', kuman: '#6d2f91', terang: 1 },
    dasar: 0.34, energi: 150,
    bangun(ac) {
      const pembuluh = [pipa(30, [-20, 60], [360, 44], [760, 66], [1140, 42], [1520, 60]), pipa(30, [-20, 700], [360, 716], [760, 694], [1140, 718], [1520, 700]), pipa(20, [330, 48], [300, 200], [340, 380], [310, 560], [350, 712])];
      const dp = (x, y) => jarakPipa(pembuluh, x, y);
      const sel = kisi(ac, 54, 26, 0, (x, y) => dp(x, y) > 22 && y > 10 && y < H - 10, 0.12);
      return { pembuluh, rongga: () => 99, sel, limfa: [1450, 640], tumor: [[900, 372, 13]], pintu: [() => [900, 372]] };
    },
    ambang: 0.35,
    gel: [
      { t: 3, j: 'kanker', n: 0, d: 1, teks: 'Sekelompok sel membelah tanpa kendali.' },
      { t: 55, j: 'kanker', n: 9, d: 1, benih: [1180, 210], teks: 'Fokus kedua muncul di kanan atas.' },
      { t: 105, j: 'kanker', n: 9, d: 1, benih: [560, 560], teks: 'Fokus ketiga di kiri bawah. Tumor besar bisa melepas sel ke pembuluh.' },
      { t: 160, j: 'kanker', n: 14, d: 1, benih: [1240, 540], teks: 'Klon yang lebih agresif muncul. Banyak yang kehilangan MHC-I.', mhc: 0.7 },
    ],
  },
];
