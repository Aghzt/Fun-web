'use strict';
// Aturan game Benteng Arkana: bangunan, angka tempur pasukan, sihir kapten, dan kampanye 6 istana.

// ---------------------------------------------------------------------------
// Bangunan. uk = ukuran sisi dalam sel (1 sel = 4 m). kat = tab di menu bangun.
// ---------------------------------------------------------------------------
const BANGUNAN = {
  istana: { nama: 'Istana', ikon: '🏰', uk: 4, hp: 4000, waktu: 0, biaya: {}, warga: 12, ket: 'Jantung bentengmu. Kalau runtuh, kamu kalah.' },
  rumah: { nama: 'Rumah Warga', ikon: '🏠', kat: 'ekonomi', uk: 2, hp: 260, waktu: 6, biaya: { emas: 30 }, warga: 8, ket: 'Menambah 8 tempat tinggal warga.' },
  ladang: { nama: 'Ladang', ikon: '🌾', kat: 'ekonomi', uk: 3, hp: 160, waktu: 8, biaya: { emas: 25 }, pekerja: 2, hasil: { pangan: 26 }, malam: { pangan: 0.4 }, ket: 'Pangan +26/menit. Hampir berhenti di malam hari.' },
  rumahkaca: { nama: 'Rumah Kaca', ikon: '🪴', kat: 'ekonomi', uk: 2, hp: 220, waktu: 9, biaya: { emas: 40, besi: 10 }, pekerja: 2, hasil: { pangan: 16 }, ket: 'Pangan +16/menit, siang dan malam (lampu tumbuh).' },
  tambang: { nama: 'Tambang Besi', ikon: '⛏️', kat: 'ekonomi', uk: 2, hp: 300, waktu: 9, biaya: { emas: 40 }, pekerja: 3, hasil: { besi: 18 }, syarat: J_BESI, ket: 'Besi +18/menit. Harus di atas batu besi (abu-abu berurat jingga).' },
  sumur: { nama: 'Sumur Mana', ikon: '💎', kat: 'ekonomi', uk: 2, hp: 280, waktu: 10, biaya: { emas: 50, besi: 10 }, pekerja: 2, hasil: { mana: 12 }, malam: { mana: 1.6 }, syarat: J_MANA, ket: 'Mana +12/menit, lebih deras di malam hari. Harus di atas kristal mana.' },
  turbin: { nama: 'Turbin Mana', ikon: '🌀', kat: 'ekonomi', uk: 1, hp: 200, waktu: 6, biaya: { emas: 30, besi: 25 }, hasil: { mana: 4 }, ket: 'Mana +4/menit tanpa pekerja. Bisa di mana saja.' },
  pasar: { nama: 'Pasar', ikon: '🏪', kat: 'ekonomi', uk: 3, hp: 300, waktu: 10, biaya: { emas: 60 }, pekerja: 2, hasil: { emas: 16 }, dagang: true, ket: 'Emas +16/menit. Bisa jual-beli sumber daya.' },
  taman: { nama: 'Taman Air Mancur', ikon: '⛲', kat: 'ekonomi', uk: 2, hp: 200, waktu: 7, biaya: { emas: 35 }, semangat: 6, ket: 'Semangat warga +6 (maks. +30 dari taman).' },
  lampu: { nama: 'Lampu Rune', ikon: '💡', kat: 'ekonomi', uk: 1, hp: 120, waktu: 3, biaya: { emas: 10, mana: 2 }, semangatMalam: 3, cahaya: true, ket: 'Menerangi malam. Tanpa lampu, warga takut di malam hari.' },
  barak: { nama: 'Barak', ikon: '⚔️', kat: 'militer', uk: 3, hp: 700, waktu: 12, biaya: { emas: 80, besi: 20 }, rekrut: 'Barak', ket: 'Melatih pasukan darat.' },
  akademi: { nama: 'Akademi Sihir', ikon: '🔮', kat: 'militer', uk: 3, hp: 650, waktu: 14, biaya: { emas: 100, besi: 20, mana: 30 }, rekrut: 'Akademi Sihir', ket: 'Melatih penyihir dan penyembuh.' },
  bengkel: { nama: 'Bengkel Kepung', ikon: '⚙️', kat: 'militer', uk: 3, hp: 750, waktu: 14, biaya: { emas: 100, besi: 60 }, rekrut: 'Bengkel Kepung', ket: 'Membuat mesin kepung dan drone.' },
  tembok: { nama: 'Tembok', ikon: '🧱', kat: 'pertahanan', uk: 1, hp: 700, waktu: 1.2, biaya: { emas: 3, besi: 2 }, garis: true, ket: 'Seret untuk membuat garis tembok. Musuh harus menghancurkannya untuk lewat.' },
  gerbang: { nama: 'Gerbang Energi', ikon: '🚪', kat: 'pertahanan', uk: 1, hp: 1100, waktu: 5, biaya: { emas: 30, besi: 20 }, gerbang: true, ket: 'Pasukanmu bisa lewat, musuh tidak. Pasang di sela tembok.' },
  menara: { nama: 'Menara Rune', ikon: '🗼', kat: 'pertahanan', uk: 2, hp: 950, waktu: 10, biaya: { emas: 60, besi: 30, mana: 10 }, senjata: { jarak: 34, dmg: 15, cd: 1.1, proj: 'bolt' }, ket: 'Menembakkan bola rune ke musuh dalam jarak 34 m.' },
  railgunM: { nama: 'Menara Railgun', ikon: '⚡', kat: 'pertahanan', uk: 2, hp: 950, waktu: 14, biaya: { emas: 120, besi: 80, mana: 30 }, senjata: { jarak: 52, dmg: 85, cd: 3.6, proj: 'rel', bonus: { mesin: 2.4, terbang: 2, besar: 1.5 } }, ket: 'Tembakan rel magnet jarak jauh. Penghancur mesin kepung.' },
  kubah: { nama: 'Kubah Perisai', ikon: '🫧', kat: 'pertahanan', uk: 2, hp: 800, waktu: 16, biaya: { emas: 150, besi: 40, mana: 60 }, kubah: 24, ket: 'Bangunan dalam radius 24 m hanya menerima 40% kerusakan.' },
};
const URUTAN_BANGUN = {
  ekonomi: ['rumah', 'ladang', 'rumahkaca', 'tambang', 'sumur', 'turbin', 'pasar', 'taman', 'lampu'],
  pertahanan: ['tembok', 'gerbang', 'menara', 'railgunM', 'kubah'],
  militer: ['barak', 'akademi', 'bengkel'],
};

// ---------------------------------------------------------------------------
// Angka tempur dari nilai 1-5 (serang, tahan, jarak, cepat) + sifat khusus tiap pasukan.
// tag: kaki, zirah, tunggang, sihir, mesin, terbang, besar. bonus: pengali kerusakan ke tag tertentu.
// bgn: pengali kerusakan ke bangunan. jauhX: pengali kerusakan yang diterima dari serangan jarak jauh.
// ---------------------------------------------------------------------------
const KHUSUS = {
  milisi: { tag: ['kaki'], bonus: { sihir: 1.3 } },
  penombak: { tag: ['kaki'], bonus: { tunggang: 2.6, terbang: 2 } },
  pemanah: { tag: ['kaki'], proj: 'panah', bonus: { kaki: 1.2, sihir: 1.4 } },
  penembak: { tag: ['kaki'], proj: 'peluru', bonus: { zirah: 2, mesin: 1.6 }, cd: 1.8 },
  perisai: { tag: ['kaki', 'zirah'], jauhX: 0.3 },
  zirah: { tag: ['zirah'], bgn: 0.7 },
  motor: { tag: ['tunggang'], bonus: { sihir: 1.5 } },
  api: { tag: ['kaki', 'sihir'], proj: 'api', percik: 4, bgn: 0.8 },
  es: { tag: ['kaki', 'sihir'], proj: 'es', lambat: 0.5, bonus: { zirah: 1.4, tunggang: 1.4 } },
  medis: { tag: ['kaki', 'sihir'], sembuh: 7, cd: 1.4 },
  pemanggil: { tag: ['kaki', 'sihir'], panggil: 'golem', proj: 'batu' },
  golem: { tag: ['zirah', 'besar'], bgn: 1.6, panggilan: true },
  insinyur: { tag: ['kaki'], perbaiki: 14 },
  drone: { tag: ['terbang', 'mesin'], proj: 'laser' },
  mortir: { tag: ['mesin'], proj: 'mortir', percik: 6, bgn: 3, minJarak: 10, cd: 4 },
  pendobrak: { tag: ['mesin', 'besar'], bgn: 7, hanyaBangunan: true, cd: 2.2 },
  menara: { tag: ['mesin', 'besar'], kepung: true, tanpaSerang: true },
  railgun: { tag: ['mesin'], proj: 'rel', bonus: { mesin: 2.5, terbang: 2.5, zirah: 1.5 }, cd: 3.5 },
  // pasukan khas
  drone_prisma: { tag: ['terbang', 'mesin'], proj: 'laser', gedung: 'Bengkel Kepung' },
  holo: { tag: ['zirah'], sihirX: 0.25, gedung: 'Akademi Sihir' },
  golem_kaca: { tag: ['zirah', 'besar'], pantul: 0.35, bgn: 1.4, gedung: 'Akademi Sihir' },
  pemanah_liana: { tag: ['kaki'], proj: 'liana', akar: 2, gedung: 'Barak' },
  beruang: { tag: ['tunggang', 'besar'], regen: 3, gedung: 'Akademi Sihir' },
  dukun_spora: { tag: ['kaki', 'sihir'], proj: 'spora', percik: 5, lambat: 0.6, gedung: 'Akademi Sihir' },
  pembalap: { tag: ['tunggang'], bonus: { sihir: 1.6, mesin: 1.3 }, gedung: 'Bengkel Kepung' },
  penabuh: { tag: ['kaki'], proj: 'gelombang', percik: 5, bgn: 2, gedung: 'Barak' },
  rantai: { tag: ['kaki', 'sihir'], proj: 'petir', rantai: 3, gedung: 'Akademi Sihir' },
  penikam: { tag: ['kaki'], samar: true, bonus: { sihir: 2, kaki: 1.4 }, gedung: 'Barak' },
  jitu: { tag: ['kaki'], proj: 'peluru', jarakX: 1.3, cd: 2.6, gedung: 'Barak' },
  bayangan: { tag: ['kaki', 'sihir'], panggil: 'ilusi', proj: 'bayang', gedung: 'Akademi Sihir' },
  ilusi: { tag: ['kaki'], panggilan: true, umur: 18 },
  penyembur: { tag: ['kaki'], proj: 'semburan', percik: 3.5, bgn: 1.2, gedung: 'Barak' },
  tank: { tag: ['mesin', 'besar'], proj: 'mortir', percik: 5, bgn: 2.5, cd: 3.5, gedung: 'Bengkel Kepung' },
  pandai: { tag: ['kaki'], perbaiki: 12, bonus: { mesin: 1.5 }, gedung: 'Bengkel Kepung' },
  paladin: { tag: ['zirah'], jauhX: 0.5, gedung: 'Barak' },
  elang: { tag: ['terbang', 'tunggang'], gedung: 'Barak' },
  lentera: { tag: ['kaki', 'sihir'], sembuh: 9, cd: 1.3, gedung: 'Akademi Sihir' },
  kapten: { tag: ['zirah'], bonus: { sihir: 1.5 } },
};

const T_HP = [45, 75, 115, 175, 260], T_DPS = [5, 8.5, 13, 19, 27], T_JARAK = [1.9, 13, 21, 28, 38], T_CEPAT = [2.2, 3.1, 4.2, 5.6, 7.4];
const WAKTU_LATIH = { Barak: 4, 'Akademi Sihir': 6, 'Bengkel Kepung': 9 };

// cari data pasukan (umum atau khas) berdasarkan id
const _semuaPasukan = {};
for (const p of PASUKAN_UMUM) _semuaPasukan[p.id] = { ...p };
for (const I of ISTANA) for (const p of I.pasukan) _semuaPasukan[p.id] = { ...p, istana: I.id, gedung: (KHUSUS[p.id] || {}).gedung || 'Barak' };
_semuaPasukan.ilusi = { id: 'ilusi', nama: 'Ilusi Bayangan', gedung: '-', nilai: [1, 1, 1, 3], biaya: {}, model: { tipe: 'orang', baju: '#2a2638', celana: '#1d1a28', kepala: 'tudung', tudung: '#3e3a52', senjata: 'belati', bayang: true } };
const dataPasukan = id => _semuaPasukan[id];

function statPasukan(id) {
  const D = dataPasukan(id), K = KHUSUS[id] || { tag: ['kaki'] };
  const [s, t, j, c] = D.nilai;
  const mesin = K.tag.includes('mesin') || K.tag.includes('besar');
  const jarak = T_JARAK[j - 1] * (K.jarakX || 1);
  const jauh = jarak > 4;
  const cd = K.cd || (jauh ? 1.5 : 1.0);
  return {
    id, nama: D.nama, hp: T_HP[t - 1] * (mesin ? 1.6 : 1), dmg: T_DPS[s - 1] * cd, cd, jarak, cepat: T_CEPAT[c - 1],
    jauh, tag: K.tag, K, terbang: K.tag.includes('terbang'), besar: K.tag.includes('besar') || K.tag.includes('tunggang'),
    latih: (WAKTU_LATIH[D.gedung] || 5) * (1 + (D.nilai[0] + D.nilai[1]) / 10),
  };
}
const statKapten = () => ({ id: 'kapten', nama: 'Sang Payung Hitam', hp: 900, dmg: 34, cd: 1.0, jarak: 2.2, cepat: 5.2, jauh: false, tag: ['zirah'], K: KHUSUS.kapten, terbang: false, besar: false, latih: 0 });

// ---------------------------------------------------------------------------
// Sihir kapten. sasaran: 'musuh' kena musuh, 'kawan' kena pasukan sendiri.
// ---------------------------------------------------------------------------
const SIHIR = {
  api_hitam: { nama: 'Api Hitam', ikon: '🖤', r: 11, cd: 40, warna: [0.62, 0.35, 1], ket: 'Ledakan api hitam: 130 kerusakan dan memadamkan sihir musuh (kubah, kabut, perisai).' },
  kubah_prisma: { nama: 'Kubah Prisma', ikon: '🔷', r: 14, cd: 60, warna: [0.2, 0.85, 0.95], ket: 'Pasukan sendiri dalam area hanya menerima 35% kerusakan selama 20 detik.' },
  hutan_seketika: { nama: 'Hutan Seketika', ikon: '🌿', r: 12, cd: 50, warna: [0.4, 0.85, 0.3], ket: 'Akar menjerat musuh dalam area selama 5 detik dan melukai mereka.' },
  badai_neon: { nama: 'Badai Neon', ikon: '🌩️', r: 14, cd: 60, warna: [0.75, 0.5, 1], ket: 'Hujan petir 8 detik. Menara dan mesin musuh di area mati sementara.' },
  tirai_kabut: { nama: 'Tirai Kabut', ikon: '🌫️', r: 16, cd: 70, warna: [0.75, 0.72, 0.85], ket: 'Pasukan sendiri di area tak terlihat menara musuh selama 12 detik.' },
  hujan_lava: { nama: 'Hujan Lava', ikon: '☄️', r: 12, cd: 60, warna: [1, 0.45, 0.15], ket: 'Meteor kecil 6 detik. Sangat kuat melawan tembok dan bangunan.' },
  cahaya_purnama: { nama: 'Cahaya Purnama', ikon: '🌕', r: 22, cd: 70, warna: [0.75, 0.85, 1], ket: 'Menyembuhkan 60% nyawa semua pasukan sendiri di area.' },
};
const SIHIR_ISTANA = { kaca: 'kubah_prisma', akar: 'hutan_seketika', neon: 'badai_neon', kabut: 'tirai_kabut', tungku: 'hujan_lava', bulan: 'cahaya_purnama' };

// ---------------------------------------------------------------------------
// Kampanye: urutan lawan dari yang paling sabar ke yang paling nekat.
// gaya: jeda antar-gelombang (detik), mulai = gelombang pertama, laju = kekuatan per detik,
// pola = campuran pasukan (id: bobot), garnisun = penjaga istana, malam = hanya menyerang malam.
// ---------------------------------------------------------------------------
const KAMPANYE = [
  { istana: 'akar', seed: 3, mulai: 230, jeda: 160, laju: 0.55, garnisun: 8, judul: 'Akar yang Sabar',
    pola: { milisi: 3, penombak: 3, pemanah: 3, pemanah_liana: 3, beruang: 1.5, dukun_spora: 1.5, pemanggil: 0.6 }, tembok: 'akar',
    cerita: 'Tetua Lumut Sagara jarang menyerang, tapi temboknya tumbuh kembali. Bangun ekonomimu, lalu dobrak temboknya.' },
  { istana: 'kaca', seed: 17, mulai: 260, jeda: 135, laju: 0.75, garnisun: 9, judul: 'Harga Kaca',
    pola: { milisi: 2, penembak: 2, perisai: 2, drone_prisma: 3, holo: 2, golem_kaca: 1, drone: 1 }, tembok: 'kaca',
    cerita: 'Direktris Vela menimbun emas dulu. Makin lama kamu menunggu, makin besar gelombang drone-nya.' },
  { istana: 'kabut', seed: 29, mulai: 0, jeda: 0, laju: 0.8, garnisun: 9, malam: true, judul: 'Tamu Tengah Malam',
    pola: { milisi: 2, pemanah: 2, penikam: 3, jitu: 2, bayangan: 1.5, motor: 1 }, tembok: 'kabut',
    cerita: 'Bayang Seruni hanya datang di malam hari. Pasang lampu, siapkan menara, dan tunggu fajar untuk balas menyerang.' },
  { istana: 'bulan', seed: 41, mulai: 200, jeda: 120, laju: 0.9, garnisun: 10, judul: 'Cahaya yang Adil',
    pola: { penombak: 2, pemanah: 2, perisai: 1.5, paladin: 3, elang: 1.5, lentera: 2, medis: 1 }, tembok: 'bulan',
    cerita: 'Ratu Wulan menyembuhkan pasukannya terus. Serang cepat dan habisi penyembuhnya dulu.' },
  { istana: 'tungku', seed: 53, mulai: 210, jeda: 140, laju: 1.0, garnisun: 10, judul: 'Palu dan Bara',
    pola: { zirah: 1.5, penyembur: 3, tank: 1.2, pandai: 1.5, mortir: 1.5, pendobrak: 1.2, penembak: 2 }, tembok: 'tungku',
    cerita: 'Jenderal Baraka datang dengan tank dan mortir. Railgun dan Kubah Perisai akan sangat membantu.' },
  { istana: 'neon', seed: 67, mulai: 150, jeda: 95, laju: 1.15, garnisun: 11, judul: 'Badai Terakhir',
    pola: { motor: 2, pembalap: 3, penabuh: 2, rantai: 2.5, api: 1.5, drone: 1, pemanah: 1.5 }, tembok: 'neon',
    cerita: 'Raka "Petir" Jaya menyerang cepat dan sering. Tahan gempurannya, lalu rebut istana neon.' },
];
const istanaById = id => ISTANA.find(I => I.id === id);
