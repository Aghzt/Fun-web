'use strict';
// Warga: penduduk Cakrawala dan Pulau Rumah, percakapan, toko, misi sampingan,
// mobil terbang, drone, dan hologram paus di alun-alun.

// ---------------------------------------------------------------------
// Data warga
// ---------------------------------------------------------------------
const NADA_RAS = { manusia: 560, elf: 760, dwarf: 300, kucing: 680, robot: 950, peri: 1150, naga: 240 };
const NAMA_WARGA = {
  manusia: ['Dimas', 'Laras', 'Yoga', 'Sekar', 'Bima', 'Tari', 'Raka', 'Nadia'],
  elf: ['Elvara', 'Faelin', 'Ithrien', 'Liora'], dwarf: ['Gundar', 'Brina', 'Torvik', 'Hilde'],
  kucing: ['Miko', 'Ruru', 'Tama', 'Kuro'], robot: ['R-12', 'Baut', 'K-8', 'Piksel'],
  peri: ['Lili', 'Embun', 'Kelip'], naga: ['Arka', 'Bara', 'Vayu'],
};
const OBROLAN = {
  manusia: ['Katanya ada penyihir baru dari dunia lain. Kamu, ya?', 'Kereta awan jalur selatan telat lagi hari ini.',
    'Dulu Cakrawala cuma pelabuhan kecil. Sekarang lihat gedung-gedungnya!', 'Malam hari kota ini paling cantik. Lampunya warna-warni.'],
  elf: ['Hutan Jamur sudah bernapas lagi? Syukurlah, aku rindu memetik embun di sana.', 'Kami para elf hidup lama. Kota ini masih sangat muda bagiku.',
    'Teknologi dan sihir ternyata bisa berteman. Siapa sangka?'],
  dwarf: ['Lambung kota ini separuhnya aku sendiri yang memaku!', 'Mesin pendorong di bawah kota tidak boleh berhenti. Kalau berhenti... ya, jatuh.',
    'Butuh senjata yang lebih kuat? Mampir ke bengkel Brakka.'],
  kucing: ['Hidungku mencium kabut dari jauh. Hati-hati di luar kota.', 'Sate awan Bang Jaka paling enak se-Cakrawala.',
    'Mau adu lari? ...Nanti saja, aku sedang malas.'],
  robot: ['BIP. Selamat datang di Cakrawala. Cuaca hari ini: nyaman.', 'Saya sedang menghitung awan. Sudah 4.812. Eh, 4.813.',
    'Memori saya mencatat: kamu ramah. Terima kasih.'],
  peri: ['Hihi, rambutmu lucu kalau tertiup angin!', 'Aku mengantar surat ke pulau-pulau. Tapi kabut membuatku tersesat terus.',
    'Mau tahu rahasia? Paus Agung suka lagu yang pelan.'],
  naga: ['Dulu naga terbang bebas. Sekarang kami naik kereta awan seperti yang lain.', 'Jangan takut sisikku. Aku cuma mau beli sate.',
    'Langit ini luas, Nak. Jelajahilah selagi muda.'],
};
const OBROLAN_RUMAH = ['Terima kasih sudah membangun rumah untuk kami!', 'Kebun Bulan bikin ramuanmu makin banyak, lho.',
  'Aku suka suara lonceng angin. Paus-paus jadi sering mampir.', 'Kalau malam, lentera kertas naik dari atap rumah. Cantik sekali.',
  'Pulau ini kecil, tapi rasanya seperti rumah sendiri.', 'Kapan-kapan bangun Kolam Bintang lagi, ya?', 'Aku dengar Cakrawala di selatan ramai sekali. Kapan-kapan aku mau ke sana.'];
const TIPS = [
  'Tips dari Pipit: makhluk kabut tetap datang ke pulau yang sudah murni. Tempat bagus untuk berburu kristal!',
  'Tips dari Pipit: Hembusan Angin bisa menghapus peluru kabut di dekatmu.',
  'Tips dari Pipit: Langkah Angin membuatmu kebal sesaat. Pakai untuk menghindari serangan Raksasa Kabut!',
  'Tips dari Pipit: Kebun Bulan di kotamu menambah jumlah ramuan yang bisa dibawa.',
  'Tips dari Pipit: Hujan Bintang terbuka kalau kamu membangun Menara Penyihir.',
  'Tips dari Pipit: ketuk paus yang berkilau untuk mendapat kristal.',
  'Tips dari Pipit: penjaga pulau liar memberi tanda merah sebelum menyerang. Keluar dari tanda itu!',
  'Tips dari Pipit: Cermin Jiwa menyalin kekuatan penjaga yang kamu kalahkan. Kalahkan lagi untuk menaikkan tingkatnya.',
  'Tips dari Pipit: jiwa yang kamu simpan tetap memberi sifat pasif walau tidak dipasang di slot.',
];
const TOKOH = [
  { id: 'arunika', nama: 'Arunika', gelar: 'Wali Kota', ras: 'manusia', seed: 3, x: 30.0, y: 29.7, fx: -1, fy: -0.2,
    pakai: { rambut: '#2b2b45', baju: ['#f4f6ff', '#adb5e4', '#6f79b5'], aksen: '#ffe27a', gaya: 1, visor: false } },
  { id: 'brakka', nama: 'Brakka', gelar: 'Pandai besi', ras: 'dwarf', seed: 5, x: 35.5, y: 29.5, fx: -0.3, fy: 1, pakai: { baju: ['#ffe6b0', '#ffbe5c', '#d98a2a'] } },
  { id: 'silvena', nama: 'Silvena', gelar: 'Peracik ramuan', ras: 'elf', seed: 8, x: 29.5, y: 35.5, fx: 1, fy: -0.3, pakai: { baju: ['#c8f7d4', '#6fd99a', '#3a9c6a'], rambut: '#ecebf6' } },
  { id: 'uki', nama: 'U-7 "Uki"', gelar: 'Robot mekanik', ras: 'robot', seed: 2, x: 39.5, y: 31.5, fx: -1, fy: 0.2 },
  { id: 'kirana', nama: 'Kirana', gelar: 'Pemburu', ras: 'kucing', seed: 6, x: 31.5, y: 39.5, fx: 0.2, fy: -1, pakai: { rambut: '#f0a050', baju: ['#ffb8ac', '#e8564e', '#a83434'] } },
  { id: 'jaka', nama: 'Bang Jaka', gelar: 'Penjual sate awan', ras: 'manusia', seed: 11, x: 35.5, y: 35.5, fx: -0.5, fy: -1, pakai: { gaya: 0, baju: ['#ffe6b0', '#ffbe5c', '#d98a2a'] } },
  { id: 'pipit', nama: 'Pipit', gelar: 'Peri pengantar surat', ras: 'peri', seed: 4, x: 32.6, y: 29.9, fx: -1, fy: 0.4, terbang: true },
  { id: 'rumi', nama: 'Nenek Rumi', gelar: 'Naga pencerita', ras: 'naga', seed: 9, x: 29.3, y: 32.7, fx: 1, fy: 0.3, pakai: { sisik: ['#c9a0ff', '#7a50c8'], rambut: '#ecebf6' } },
];
const TOKO = {
  bengkel: { judul: 'Bengkel Brakka', siapa: 'brakka', kata: 'Logam bintang, dipalu tangan dwarf. Dijamin awet!', makasih: 'Hah! Senjatamu makin garang.',
    barang: [{ id: 'tongkat', nama: 'Payung Rangka Bintang', ket: 'Serangan +2', harga: [80, 160, 280, 450, 700] },
      { id: 'jubah', nama: 'Mantel Benang Bintang', ket: 'HP maksimal +10', harga: [120, 260, 450] }] },
  apotek: { judul: 'Apotek Daun Perak', siapa: 'silvena', kata: 'Racikan elf, dibuat dengan sabar selama seratus tahun.', makasih: 'Semoga cahayamu tidak pernah padam.',
    barang: [{ id: 'ramuan', nama: 'Ramuan Bulan', ket: 'Isi 1 ramuan', harga: 25, habis: true },
      { id: 'kantong', nama: 'Kantong Ramuan', ket: 'Bisa bawa +1 ramuan', harga: [100, 220, 400] },
      { id: 'mana', nama: 'Kristal Mana', ket: 'MP maksimal +6', harga: [90, 200, 380] }] },
  warung: { judul: 'Sate Awan Bang Jaka', siapa: 'jaka', kata: 'Sate awan, sate awan! Sekali makan, langsung segar!', makasih: 'Mantap! Datang lagi, ya!',
    barang: [{ id: 'sate', nama: 'Sate Awan Bakar', ket: 'HP dan MP penuh lagi', harga: 15, habis: true }] },
};

const WARGA = [];
const PEND = { x: 0, y: 0, cd: 1, on: false };
const MOBIL = [];
const LABEL = [];
const IKON_BICARA = makeUiIcon('bicara');
let HOLO = null, kotaPi = -1, KOTA_BEBAS = [];

function siapa(n) {
  if (!n.pot) n.pot = makeNpcPortrait(n.L).c.toDataURL();
  return { nama: n.tokoh ? `${n.nama} · ${n.gelar}` : n.rumah ? `${n.nama} · warga kotamu` : `${n.nama} · ${RAS_NAMA[n.L.ras]}`, pot: n.pot, nada: NADA_RAS[n.L.ras] };
}
function okKota(x, y, r) {
  for (const [ax, ay] of [[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]]) {
    const tx = Math.floor(ax), ty = Math.floor(ay);
    if (!inW(tx, ty) || WT[wIdx(tx, ty)] !== 2 || WI[wIdx(tx, ty)] !== kotaPi) return false;
    const d = DEKOR.get(wIdx(tx, ty)); if (d && d.block) return false;
  }
  return true;
}
function initWarga() {
  kotaPi = PULAU.indexOf(KOTA);
  KOTA_BEBAS = KOTA.tiles.filter(([x, y]) => okKota(x + 0.5, y + 0.5, 0.3));
  for (const T of TOKOH) {
    const L = npcLook(T.ras, T.seed, T.pakai || {});
    WARGA.push({ ...T, L, tokoh: true, home: [T.x, T.y], fx0: T.fx, fy0: T.fy, walkT: 0, moving: false, ph: T.seed, wait: 0 });
  }
  for (let k = 0; k < 18; k++) {
    const ras = RAS[(k * 3 + Math.floor(hash(k, 501) * 2)) % RAS.length], list = NAMA_WARGA[ras];
    const [x, y] = KOTA_BEBAS[Math.floor(hash(k, 502) * KOTA_BEBAS.length)];
    const n = { id: 'w' + k, nama: list[k % list.length], L: npcLook(ras, 700 + k * 13), x: x + 0.5, y: y + 0.5, fx: 1, fy: 0, walkT: 0, moving: false,
      ph: k, wait: hash(k, 503) * 3, sp: 0.9 + hash(k, 504) * 0.5, tx: x + 0.5, ty: y + 0.5, terbang: ras === 'peri' };
    WARGA.push(n);
  }
  for (let k = 0; k < 10; k++) MOBIL.push({ ax: k % 2 ? 'x' : 'y', lane: JALAN_KOTA[k % 3] + (k % 4 < 2 ? 0.3 : -0.3), t: 21 + hash(k, 5) * 21,
    dir: hash(k, 6) < 0.5 ? 1 : -1, sp: 2.2 + hash(k, 7) * 2.2, v: k % 3, z: 34 + (k % 3) * 9 });
}
// Penampilan warga Pulau Rumah (dipakai oleh pejalan kaki di main.js).
const RAS_RUMAH = ['manusia', 'elf', 'kucing', 'dwarf', 'manusia', 'peri', 'naga', 'robot', 'elf', 'manusia', 'kucing', 'dwarf'];
function wargaRumah(id) {
  const ras = RAS_RUMAH[id % RAS_RUMAH.length], list = NAMA_WARGA[ras];
  return { L: npcLook(ras, 300 + id * 7), nama: list[(id * 3) % list.length], rumah: true, fx: 1, fy: 0, walkT: 0, ph: id, terbang: ras === 'peri' };
}

// ---------------------------------------------------------------------
// Pembaruan tiap bingkai
// ---------------------------------------------------------------------
function dekatKota() { return Math.hypot(S.rpg.x - KOTA.cx, S.rpg.y - KOTA.cy) < 26; }
function updateWarga(dt) {
  const R = S.rpg;
  if (dekatKota()) for (const n of WARGA) {
    if (n.tokoh) {
      const dx = R.x - n.x, dy = R.y - n.y, d = Math.hypot(dx, dy);
      if (d < 3.2) { n.fx = dx; n.fy = dy; } else { n.fx = n.fx0; n.fy = n.fy0; }
      if (d < 0.5 && d > 0.001) { const m = 0.5; if (freeAt(n.x + dx / d * m, n.y + dy / d * m, 0.22)) { R.x = n.x + dx / d * m; R.y = n.y + dy / d * m; } }
      continue;
    }
    if (n.wait > 0) { n.wait -= dt; n.moving = false; continue; }
    const dx = n.tx - n.x, dy = n.ty - n.y, d = Math.hypot(dx, dy);
    if (d < 0.08) {
      n.wait = 1 + Math.random() * 4;
      const near = KOTA_BEBAS.filter(([x, y]) => Math.abs(x - n.x) + Math.abs(y - n.y) < 7);
      const [x, y] = near[Math.floor(Math.random() * near.length)] || [Math.floor(n.x), Math.floor(n.y)];
      n.tx = x + 0.2 + Math.random() * 0.6; n.ty = y + 0.2 + Math.random() * 0.6;
      continue;
    }
    const s = Math.min(d, n.sp * dt);
    if (moveBy(n, dx / d * s, dy / d * s, 0.2, okKota)) { n.tx = n.x; n.ty = n.y; }
    n.fx = dx; n.fy = dy; n.moving = true; n.walkT += dt;
  }
  for (const m of MOBIL) { m.t += m.dir * m.sp * dt; if (m.t > 44) m.t = 19; else if (m.t < 19) m.t = 44; }
  // drone Uki yang hilang
  const M = R.misi;
  for (const d of droneHilang()) if (!H.dead && Math.hypot(d.x - R.x, d.y - R.y) < 1.1) {
    M.dapat = M.dapat || {}; M.dapat[d.id] = true;
    const n = Object.keys(M.dapat).length;
    burstW(d.x, d.y, 16, [KT.nc, '#ffffff', C.y1], 40, 14); sfx('peti');
    toast(n < 3 ? `Drone Uki ditemukan (${n}/3)` : 'Ketiga drone sudah ditemukan! Kembalikan ke Uki di Cakrawala.', 3000);
    save();
  }
  // drone pendamping
  PEND.on = R.drone && jelajah() && !H.dead;
  if (PEND.on) {
    const a = rpgT * 1.7, tx = R.x + Math.cos(a) * 0.85, ty = R.y + Math.sin(a) * 0.85;
    if (Math.hypot(PEND.x - R.x, PEND.y - R.y) > 5) { PEND.x = tx; PEND.y = ty; }
    PEND.x += (tx - PEND.x) * Math.min(1, dt * 5); PEND.y += (ty - PEND.y) * Math.min(1, dt * 5);
    PEND.cd -= dt;
    if (PEND.cd <= 0 && !paused()) {
      const t = nearestFoe(5, f => !shielded(f));
      if (t) { PEND.cd = 1.3; fireShot(PEND.x, PEND.y, Math.atan2(t.y - PEND.y, t.x - PEND.x), 8, Math.max(1, Math.round(atk() * 0.45)), 'cahaya', 0.8); sfx('drone'); }
      else PEND.cd = 0.25;
    }
  }
}

// ---------------------------------------------------------------------
// Bicara
// ---------------------------------------------------------------------
function wargaDekat() {
  const R = S.rpg; let best = null, bd = 1.7;
  if (dekatKota()) for (const n of WARGA) { const d = Math.hypot(n.x - R.x, n.y - R.y) * (n.tokoh ? 0.6 : 1); if (d < bd) { bd = d; best = n; } }
  if (islandAt(R.x, R.y) === -2) for (const n of walkers) { const d = Math.hypot(n.x - R.x, n.y - R.y); if (d < bd) { bd = d; best = n; } }
  return best;
}
function cobaBicara() {
  if (!jelajah() || paused() || H.dead || !S.rpg.intro) return false;
  const n = wargaDekat(); if (!n) return false;
  INPUT.fire = false;
  n.wait = Math.max(n.wait || 0, 3); n.moving = false;
  const dx = S.rpg.x - n.x, dy = S.rpg.y - n.y; n.fx = dx; n.fy = dy; H.fx = -dx; H.fy = -dy;
  const w = siapa(n), pick = a => a[Math.floor(Math.random() * a.length)];
  if (n.tokoh) BICARA[n.id](w);
  else if (n.rumah) say([{ who: w, t: pick(OBROLAN_RUMAH) }]);
  else say([{ who: w, t: pick(OBROLAN[n.L.ras]) }]);
  return true;
}
function sapaToko(id, toko, w, kata) {
  const R = S.rpg;
  if (!R.ketemu[id]) { R.ketemu[id] = true; say([{ who: w, t: kata }], () => bukaToko(toko)); }
  else bukaToko(toko);
}
const BICARA = {
  arunika(w) {
    const R = S.rpg;
    if (!R.ketemu.arunika) {
      R.ketemu.arunika = true;
      say([
        { who: w, t: () => `Selamat datang di Cakrawala, ${R.nama}! Aku Arunika, wali kota di sini.` },
        { who: w, t: 'Di kota ini manusia, elf, dwarf, beastkin, robot, peri, sampai naga hidup berdampingan.' },
        { who: 'hero', t: 'Kota masa depan di atas awan, dan semua rasnya akur... Dunia ini makin seru!' },
        { who: w, t: 'Kabut Kelam memutus jalur dagang kami. Kalau kamu memurnikan pulau-pulau di sekitar, kota ini ikut tertolong.' },
        { who: w, t: 'Mampirlah ke bengkel Brakka dan apotek Silvena. Beberapa warga juga sedang butuh bantuanmu.' },
      ]);
      save(); return;
    }
    const left = PULAU_BIASA.length - murniCount();
    if (R.boss) say([{ who: w, t: () => `Langit kembali cerah berkat kamu, ${R.nama}. Seluruh Cakrawala berterima kasih.` }]);
    else say([{ who: w, t: left ? `Masih ada ${left} pulau yang tertutup kabut. Hati-hati di luar sana.` : 'Pulau-pulau sudah murni. Tinggal sumbernya: Sarang Kabut di utara.' }]);
  },
  brakka: w => sapaToko('brakka', 'bengkel', w, 'Hah! Penyihir pakai payung? Boleh juga. Sini, biar rangkanya kuperkuat dengan logam bintang.'),
  silvena: w => sapaToko('silvena', 'apotek', w, 'Selamat datang, pengembara. Ramuanku bisa menyelamatkan nyawamu di luar sana.'),
  jaka: w => sapaToko('jaka', 'warung', w, 'Wah, muka baru! Coba sate awan bakar, resep turun-temurun. Dijamin nagih!'),
  uki(w) {
    const M = S.rpg.misi, n = Object.keys(M.dapat || {}).length;
    if (!M.drone) {
      M.drone = 1; save(); sfx('misi');
      say([
        { who: w, t: 'BIP BIP! Darurat! Tiga drone pengintai saya hilang saat badai kabut.' },
        { who: w, t: 'Sinyal terakhir: Hutan Jamur, Padang Kristal, dan Reruntuhan Bintang.' },
        { who: w, t: 'Bisakah kamu mencarinya? Lokasinya saya tandai di peta Jendela Status. Saya akan memberi hadiah.' },
      ], () => toast('Misi baru: Drone yang hilang (0/3)', 3000));
    } else if (M.drone === 1 && n < 3) say([{ who: w, t: `Sinyal drone masih lemah... Sudah ketemu ${n} dari 3. Cek peta di Jendela Status.` }]);
    else if (M.drone === 1) {
      M.drone = 2; S.rpg.drone = true; S.kristal += 150; save(); sfx('misi');
      say([
        { who: w, t: 'Semua drone kembali! Analisis: kamu sangat bisa diandalkan.' },
        { who: w, t: 'Hadiah: 150 kristal. Dan... drone kecil ini ingin ikut denganmu. Ia akan menembak makhluk kabut di dekatmu.' },
      ], () => banner('Misi selesai: Drone yang hilang', '+150 kristal · Drone pendamping bergabung'));
    } else say([{ who: w, t: 'Drone pendampingmu bekerja dengan baik? BIP. Saya senang.' }]);
  },
  kirana(w) {
    const R = S.rpg, M = R.misi;
    if (!M.buru) {
      M.buru = 1; M.buruMulai = R.bunuh; save(); sfx('misi');
      say([
        { who: w, t: 'Aku Kirana, pemburu dari klan Cakar Angin.' },
        { who: w, t: 'Makhluk kabut makin banyak di luar kota. Kalahkan 20 ekor, dan aku akan memberimu sesuatu yang bagus.' },
      ], () => toast('Misi baru: Perburuan kabut (0/20)', 3000));
    } else if (M.buru === 1) {
      const c = R.bunuh - M.buruMulai;
      if (c < 20) say([{ who: w, t: `Baru ${c} dari 20. Ayo, aku menunggumu!` }]);
      else {
        M.buru = 2; R.kalung = true; R.hp += 20; S.kristal += 120; save(); sfx('misi');
        say([
          { who: w, t: 'Hebat! Kamu pemburu yang tangguh.' },
          { who: w, t: 'Ini Kalung Cakar milik klanku, dan 120 kristal. Pakailah kalungnya: tubuhmu akan lebih kuat.' },
        ], () => banner('Misi selesai: Perburuan kabut', 'Kalung Cakar (HP +20) · +120 kristal'));
      }
    } else say([{ who: w, t: 'Kalungnya cocok untukmu! Kapan-kapan kita berburu bersama, ya.' }]);
  },
  pipit(w) {
    const M = S.rpg.misi; M.tip = ((M.tip || 0) + 1) % TIPS.length;
    say([{ who: w, t: TIPS[M.tip] }]);
  },
  rumi(w) {
    const R = S.rpg;
    if (!R.ketemu.rumi) {
      R.ketemu.rumi = true; save();
      say([
        { who: w, t: 'Duduklah sebentar, Nak. Nenek mau bercerita.' },
        { who: w, t: 'Kamu bukan jiwa pertama yang dipanggil dari dunia seberang.' },
        { who: w, t: 'Dulu, lama sekali, ada yang lain. Ia membangun kota penyihir yang megah di Reruntuhan Bintang.' },
        { who: w, t: 'Lalu kabut datang, dan ia menghilang. Tidak ada yang tahu ke mana.' },
        { who: 'hero', t: 'Jiwa dari dunia lain... sebelum aku? Siapa dia sebenarnya?' },
        { who: w, t: 'Hehe. Langit ini menyimpan banyak rahasia. Kelak kamu akan tahu sendiri.' },
      ]);
    } else say([{ who: w, t: 'Ceritanya belum selesai, Nak... Nanti, kalau waktunya tiba.' }]);
  },
};
function adaBaru(n) {
  const R = S.rpg, M = R.misi;
  if (n.id === 'arunika' || n.id === 'rumi' || n.id === 'brakka' || n.id === 'silvena' || n.id === 'jaka') return !R.ketemu[n.id];
  if (n.id === 'uki') return M.drone !== 2 && (M.drone !== 1 || Object.keys(M.dapat || {}).length >= 3);
  if (n.id === 'kirana') return M.buru !== 2 && (!M.buru || R.bunuh - M.buruMulai >= 20);
  return false;
}

// ---------------------------------------------------------------------
// Misi sampingan
// ---------------------------------------------------------------------
const DRONE_PULAU = ['jamur', 'kristal', 'reruntuhan'];
let droneSpot = null;
function droneSpots() {
  if (!droneSpot) droneSpot = DRONE_PULAU.map(id => {
    const P = PULAU.find(q => q.id === id);
    const c = P.tiles.filter(([x, y]) => !blockedTile(x, y) && Math.hypot(x - P.core[0], y - P.core[1]) > 3
      && !P.bridge.some(([bx, by]) => Math.abs(bx - x) + Math.abs(by - y) < 5))
      .sort((a, b) => hash(a[0] * 7 + P.seed, a[1]) - hash(b[0] * 7 + P.seed, b[1]))[0] || P.core;
    return { id, x: c[0] + 0.5, y: c[1] + 0.5 };
  });
  return droneSpot;
}
function droneHilang() {
  const M = S.rpg.misi; if (M.drone !== 1) return [];
  return droneSpots().filter(d => !(M.dapat || {})[d.id]);
}
function majuBuru() {
  const M = S.rpg.misi; if (M.buru !== 1) return;
  const c = S.rpg.bunuh - M.buruMulai;
  if (c === 20) { sfx('misi'); toast('Perburuan selesai! Kembali ke Kirana di Cakrawala.', 3000); }
  else if (c < 20 && c % 5 === 0) toast(`Perburuan kabut: ${c}/20`, 1300);
}
function misiSampinganHTML() {
  const R = S.rpg, M = R.misi, out = [];
  if (M.drone === 1) out.push(`Drone yang hilang (Uki): ${Object.keys(M.dapat || {}).length}/3 · titik biru di peta`);
  if (M.buru === 1) out.push(`Perburuan kabut (Kirana): ${Math.min(20, R.bunuh - M.buruMulai)}/20`);
  if (M.drone === 2) out.push('✓ Drone yang hilang');
  if (M.buru === 2) out.push('✓ Perburuan kabut');
  if (!out.length) return R.kunjung.kota ? '<p class="kota">Misi sampingan: tanya warga Cakrawala yang punya tanda !</p>' : '';
  return `<p><b>Misi sampingan</b></p><ul>${out.map(t => `<li>${t}</li>`).join('')}</ul>`;
}
function perlengkapanHTML() {
  const R = S.rpg, p = [];
  if (UPG('tongkat')) p.push(`Payung Rangka Bintang +${UPG('tongkat')}`);
  if (UPG('jubah')) p.push(`Mantel +${UPG('jubah')}`);
  if (UPG('mana')) p.push(`Kristal Mana +${UPG('mana')}`);
  if (UPG('kantong')) p.push(`Kantong Ramuan +${UPG('kantong')}`);
  if (R.kalung) p.push('Kalung Cakar');
  if (R.drone) p.push('Drone pendamping');
  return p.length ? `<p class="kota">Perlengkapan: ${p.join(' · ')}</p>` : '';
}

// ---------------------------------------------------------------------
// Toko
// ---------------------------------------------------------------------
let tokoId = null;
function bukaToko(id) { tokoId = id; sfx('buka'); $('tk-kata').textContent = TOKO[id].kata; renderToko(); $('tokoWin').hidden = false; }
function tutupToko() { $('tokoWin').hidden = true; tokoId = null; save(); }
function infoBarang(it) {
  const R = S.rpg;
  if (it.habis) {
    if (it.id === 'ramuan' && R.ram >= ramCap()) return { label: 'Penuh', bisa: false, lv: `${R.ram}/${ramCap()}` };
    if (it.id === 'sate' && R.hp >= maxHp() && R.mp >= maxMp()) return { label: 'Kenyang', bisa: false };
    return { label: `${it.harga} ✦`, bisa: S.kristal >= it.harga, harga: it.harga, lv: it.id === 'ramuan' ? `${R.ram}/${ramCap()}` : '' };
  }
  const lv = UPG(it.id), max = it.harga.length;
  if (lv >= max) return { label: 'Maks', bisa: false, lv: `Lv ${lv}/${max}` };
  return { label: `${it.harga[lv]} ✦`, bisa: S.kristal >= it.harga[lv], harga: it.harga[lv], lv: `Lv ${lv}/${max}` };
}
function renderToko() {
  const T = TOKO[tokoId], n = WARGA.find(w => w.id === T.siapa), w = siapa(n);
  $('tk-judul').textContent = T.judul; $('tk-pot').src = w.pot; $('tk-nama').textContent = `${n.nama} · ${n.gelar}`;
  $('tk-kristal').textContent = `Kristalmu: ${fmt(S.kristal)} ✦`;
  const list = $('tk-list'); list.innerHTML = '';
  for (const it of T.barang) {
    const info = infoBarang(it), row = document.createElement('div');
    row.className = 'item';
    row.innerHTML = '<div class="nm"><b></b> <i></i><small></small></div><button type="button"></button>';
    row.querySelector('b').textContent = it.nama; row.querySelector('i').textContent = info.lv || ''; row.querySelector('small').textContent = it.ket;
    const b = row.querySelector('button'); b.textContent = info.label; b.className = info.bisa ? 'b-ok' : 'b-lain';
    b.classList.toggle('mahal', !info.bisa && !!info.harga);
    b.onclick = () => beli(it);
    list.appendChild(row);
  }
}
function beli(it) {
  const info = infoBarang(it), R = S.rpg;
  if (!info.bisa) { sfx('gagal'); if (info.harga) $('tk-kata').textContent = 'Kristalmu belum cukup. Berburu dulu di pulau-pulau, ya.'; return; }
  S.kristal -= info.harga; sfx('beli');
  if (it.id === 'ramuan') R.ram++;
  else if (it.id === 'sate') { R.hp = maxHp(); R.mp = maxMp(); }
  else {
    R.up[it.id] = UPG(it.id) + 1;
    if (it.id === 'jubah') R.hp += 10; if (it.id === 'mana') R.mp += 6; if (it.id === 'kantong') R.ram++;
  }
  $('tk-kata').textContent = TOKO[tokoId].makasih;
  renderToko(); save();
}

// ---------------------------------------------------------------------
// Menggambar
// ---------------------------------------------------------------------
function drawNpc(W, n, ox, oy, glows) {
  const p = toScr(n.x, n.y), gx = Math.round(p.x + ox), gy = Math.round(p.y + oy);
  const lift = n.terbang ? 5 + Math.round(Math.sin(T * 3 + n.ph) * 1.5) : 0;
  const set = npcSprites(n.L), front = n.fx + n.fy >= -0.01, right = n.fx - n.fy >= 0;
  const fr = n.moving ? Math.floor(n.walkT * 7) % 4 : n.terbang ? Math.floor(T * 6 + n.ph) % 4 : 0;
  const s = set[(front ? 'f' : 'b') + (right ? 'R' : 'L')][fr];
  shadow(W, gx, gy, n.terbang ? 3 : 5, n.terbang ? 1.5 : 2);
  W.drawImage(s.c, gx - s.ox, gy - lift - s.oy);
  for (const q of s.glows) glows.push({ ...q, x: gx + q.x, y: gy - lift + q.y });
}
function wargaObjs(objs, ox, oy) {
  const vis = (x, y, m = 60) => { const p = toScr(x, y), sx = p.x + ox, sy = p.y + oy; return sx > -m && sx < bufW + m && sy > -m && sy < bufH + m; };
  if (dekatKota()) for (const n of WARGA) if (vis(n.x, n.y)) objs.push({ d: n.x + n.y, fn: (W, ox2, oy2, glows) => drawNpc(W, n, ox2, oy2, glows) });
  for (const d of droneHilang()) if (vis(d.x, d.y)) objs.push({ d: d.x + d.y, fn: (W, ox2, oy2, glows, fx) => {
    const p = toScr(d.x, d.y), x = Math.round(p.x + ox2), y = Math.round(p.y + oy2), z = 8 + Math.round(Math.sin(T * 3) * 2), s = SPR3.drone[Math.floor(T * 12) % 2];
    shadow(W, x, y, 4, 1.5); W.drawImage(s.c, x - s.ox, y - z - s.oy);
    fx.push({ x, y: y - z, r: 10 + Math.sin(T * 5) * 3, col: 'rgba(127,245,255,0.6)' });
    if (Math.floor(T * 2) % 2) { rect(W, x, y - z - 12, 1, 4, C.y1); px(W, x, y - z - 6, C.y1); }
  } });
  if (PEND.on) objs.push({ d: PEND.x + PEND.y + 0.3, fn: (W, ox2, oy2, glows) => {
    const p = toScr(PEND.x, PEND.y), x = Math.round(p.x + ox2), y = Math.round(p.y + oy2), z = 20 + Math.round(Math.sin(T * 4) * 2), s = SPR3.drone[Math.floor(T * 14) % 2];
    shadow(W, x, y, 3, 1.2, 0.15); W.drawImage(s.c, x - s.ox, y - z - s.oy);
    for (const q of s.glows) glows.push({ ...q, x: x + q.x, y: y - z + q.y });
  } });
}
// Mobil terbang, drone alun-alun, dan hologram paus: digambar di atas gedung.
function drawKotaLangit(W, ox, oy, glows, fx) {
  const c = toScr(KOTA.cx, KOTA.cy);
  if (Math.abs(c.x + ox - bufW / 2) > bufW / 2 + 420 || c.y + oy < -340 || c.y + oy > bufH + 380) return;
  for (const m of MOBIL) {
    const x0 = m.ax === 'x' ? m.t : m.lane, y0 = m.ax === 'x' ? m.lane : m.t, p = toScr(x0, y0);
    const toR = (m.ax === 'x') === (m.dir > 0), s = (toR ? SPR3.mobilR : SPR3.mobilL)[m.v];
    const x = Math.round(p.x + ox), y = Math.round(p.y + oy - m.z + Math.sin(T * 2 + m.t) * 1.5), fade = Math.min(1, (m.t - 19) / 3, (44 - m.t) / 3);
    W.globalAlpha = Math.max(0, fade); W.drawImage(s.c, x - s.ox, y - s.oy);
    for (const q of s.glows) glows.push({ ...q, x: x + q.x, y: y + q.y });
  }
  W.globalAlpha = 1;
  const f = toScr(KOTA.core[0] + 0.5, KOTA.core[1] + 0.5), fx0 = f.x + ox, fy0 = f.y + oy;
  for (let k = 0; k < 3; k++) {
    const a = T * 0.6 + k * 2.09, x = Math.round(fx0 + Math.cos(a) * 62), y = Math.round(fy0 - 30 + Math.sin(a) * 26), s = SPR3.drone[Math.floor(T * 12 + k) % 2];
    W.drawImage(s.c, x - s.ox, y - s.oy); for (const q of s.glows) glows.push({ ...q, x: x + q.x, y: y + q.y });
  }
  if (!HOLO) HOLO = [SPR.whaleR, SPR.whaleL].map(set => set.map(s => tinted(s, 'rgba(127,245,255,0.6)')));
  const dir = Math.cos(T * 0.25) >= 0 ? 0 : 1, hs = HOLO[dir][Math.floor(T * 2.5) % 4], k = 0.5;
  const hx = Math.round(fx0 + Math.sin(T * 0.25) * 10), hy = Math.round(fy0 - 54 + Math.sin(T * 1.2) * 3);
  W.globalAlpha = 0.5 + 0.1 * Math.sin(T * 9) * (Math.random() < 0.06 ? 3 : 1);
  W.drawImage(hs.c, hx - hs.ox * k, hy - hs.oy * k, hs.c.width * k, hs.c.height * k);
  W.globalAlpha = 0.25; W.fillStyle = KT.nc;
  for (let i = 0; i < 9; i++) W.fillRect(Math.round(fx0 - 4 + i), Math.round(fy0 - 18 - i * 3.5), 1, 2);
  W.globalAlpha = 1;
  fx.push({ x: hx, y: hy, r: 22, col: 'rgba(127,245,255,0.28)' });
}
// Tanda "!" dan gelembung bicara, digambar di atas segalanya.
function drawWargaUI(g, ox, oy) {
  LABEL.length = 0;
  if (!jelajah() || paused()) return;
  const dekat = wargaDekat(), R = S.rpg;
  const list = dekatKota() ? WARGA.filter(n => n.tokoh) : [];
  for (const n of list) {
    const p = toScr(n.x, n.y), x = Math.round(p.x + ox), y = Math.round(p.y + oy) - (n.terbang ? 6 : 0);
    if (x < -20 || x > bufW + 20 || y < -20 || y > bufH + 60) continue;
    if (Math.hypot(n.x - R.x, n.y - R.y) < 5.5) LABEL.push({ x, y: y + 8, t: n.nama });
    if (adaBaru(n) && n !== dekat) {
      const by = y - 46 + Math.round(Math.sin(T * 5) * 1.5);
      rect(g, x - 2, by - 1, 5, 10, C.ol); rect(g, x - 1, by, 3, 6, C.y1); rect(g, x - 1, by + 7, 3, 2, C.y1); px(g, x - 1, by, '#ffffff');
    }
  }
  if (dekat) {
    const p = toScr(dekat.x, dekat.y), x = Math.round(p.x + ox), y = Math.round(p.y + oy) - (dekat.terbang ? 6 : 0) - 50 + Math.round(Math.sin(T * 4) * 1.5);
    g.drawImage(IKON_BICARA.c, x - IKON_BICARA.ox, y - IKON_BICARA.oy);
  }
}
