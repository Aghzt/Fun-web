'use strict';
// Semua angka dan teks permainan: sel imun, kuman, kemampuan, peningkatan.
// Satuan jarak = satuan dunia (peta 1500 x 760). Ukuran sel sengaja tidak sesuai skala asli supaya terlihat.

const W = 1500, H = 760;

// ---------------------------------------------------------------------------
// Sel imun
// ---------------------------------------------------------------------------
const SEL = {
  makrofag: {
    nama: 'Makrofag', pendek: 'Makrofag', harga: 50, jeda: 3, r: 33, hp: 170, laju: 52, lihat: 210, isi: 3, cerna: 5.2, warna: [0.16, 0.68, 0.66],
    guna: 'Memakan bakteri dan membersihkan sel mati. Lambat, tapi kuat dan awet.',
    asli: 'Berasal dari monosit yang keluar dari darah. Selain memakan kuman, makrofag melepas TNF-α, IL-1, dan IL-6 yang memanggil sel lain dan memicu demam.',
  },
  neutrofil: {
    nama: 'Neutrofil', pendek: 'Neutrofil', harga: 20, jeda: 0.9, r: 20, hp: 62, laju: 108, lihat: 280, isi: 2, cerna: 2.6, umur: 34, dps: 5.5, warna: [0.47, 0.53, 0.95],
    guna: 'Murah dan cepat. Merusak bakteri di sekitarnya, tapi jaringan sehat ikut kena. Hidupnya singkat, lalu menambah radang.',
    asli: 'Sel darah putih terbanyak dan paling dulu datang. Melepas enzim dan radikal oksigen, lalu mati dalam hitungan jam sampai hari. Tumpukan neutrofil mati itulah nanah.',
  },
  nk: {
    nama: 'Sel NK', pendek: 'NK', harga: 40, jeda: 2.4, r: 20, hp: 95, laju: 92, lihat: 300, dps: 20, warna: [0.12, 0.3, 0.68],
    guna: 'Membunuh sel tubuh yang sudah terinfeksi atau jadi kanker. Tidak menyentuh bakteri bebas.',
    asli: 'Natural killer memeriksa MHC-I di permukaan sel. Kalau MHC-I hilang ("missing self") atau ada tanda stres, sel itu dibunuh dengan perforin dan granzim.',
  },
  dendritik: {
    nama: 'Sel Dendritik', pendek: 'Dendritik', harga: 35, jeda: 4, r: 28, hp: 90, laju: 78, lihat: 900, warna: [0.32, 0.7, 0.36],
    guna: 'Mengambil contoh kuman, lalu membawanya ke kelenjar limfe. Dua contoh membuka imunitas adaptif.',
    asli: 'Penyaji antigen utama. Ia menelan potongan kuman, pindah lewat saluran limfe, lalu memperlihatkannya ke sel T naif. Di tubuh asli proses ini butuh beberapa hari.',
  },
  b: {
    nama: 'Sel Plasma', pendek: 'Sel B', harga: 50, jeda: 4.5, r: 23, hp: 80, laju: 60, lihat: 460, tembak: 0.85, adaptif: true, warna: [0.66, 0.48, 0.95],
    guna: 'Diam di tempat dan menembakkan antibodi. Virus dinetralkan, bakteri berkapsul jadi gampang dimakan.',
    asli: 'Sel B yang matang jadi sel plasma. Antibodinya menutup bagian penting virus (netralisasi) dan menandai bakteri supaya fagosit bisa menempel (opsonisasi).',
  },
  cd4: {
    nama: 'Sel T CD4 (Th1)', pendek: 'T CD4', harga: 50, jeda: 5, r: 19, hp: 90, laju: 78, lihat: 400, aura: 175, adaptif: true, warna: [0.1, 0.76, 0.5],
    guna: 'Memberi perintah. Makrofag di dekatnya jadi aktif dan bisa menghancurkan TB, sel T CD8 dan sel B jadi lebih kuat.',
    asli: 'Sel T penolong tipe 1 melepas interferon-γ. Sinyal ini membuat fagosom makrofag menyatu dengan lisosom sehingga kuman di dalamnya bisa dihancurkan.',
  },
  cd8: {
    nama: 'Sel T CD8', pendek: 'T CD8', harga: 55, jeda: 3.5, r: 19, hp: 90, laju: 96, lihat: 340, dps: 27, adaptif: true, warna: [0.3, 0.78, 1.0],
    guna: 'Pembunuh paling tepat untuk sel terinfeksi dan kanker, selama sasarannya masih memperlihatkan MHC-I.',
    asli: 'Sel T sitotoksik mengenali potongan protein kuman di MHC-I, lalu memicu apoptosis. Sel mati dengan rapi, jadi radangnya kecil.',
  },
  treg: {
    nama: 'Sel T Regulator', pendek: 'Treg', harga: 45, jeda: 5, r: 19, hp: 90, laju: 70, lihat: 0, adaptif: false, warna: [0.84, 0.87, 0.98],
    guna: 'Menurunkan radang terus-menerus. Tidak menyerang apa pun.',
    asli: 'Treg (FoxP3+) melepas IL-10 dan TGF-β untuk mengerem respons imun. Tanpa rem ini, tubuh gampang merusak dirinya sendiri.',
  },
};
const URUTAN_SEL = ['makrofag', 'neutrofil', 'nk', 'dendritik', 'b', 'cd4', 'cd8', 'treg'];

// Monosit datang sendiri dari darah pada dengue; tidak bisa dikerahkan pemain.
const MONOSIT = { nama: 'Monosit', r: 26, hp: 90, laju: 46, lihat: 180, isi: 2, cerna: 5, warna: [0.55, 0.66, 0.72] };

// ---------------------------------------------------------------------------
// Kuman
// ---------------------------------------------------------------------------
const KUMAN = {
  staph: { nama: 'S. aureus', r: 9, hp: 30, laju: 24, bagi: 13, dmg: 2.5, bakteri: true, I: 0.012 },
  pneumo: { nama: 'S. pneumoniae', r: 10, hp: 24, laju: 26, bagi: 19, dmg: 2.2, bakteri: true, kapsul: true, I: 0.014 },
  tb: { nama: 'M. tuberculosis', r: 11, hp: 60, laju: 13, bagi: 30, dmg: 1.5, bakteri: true, I: 0.02 },
  ecoli: { nama: 'E. coli', r: 11, hp: 22, laju: 42, bagi: 11.5, dmg: 2.2, bakteri: true, gramNeg: true, I: 0.012 },
  flu: { nama: 'Influenza A', r: 8, hp: 6, laju: 40, virus: true, umur: 34, I: 0.01 },
  dengue: { nama: 'Virus dengue', r: 8, hp: 6, laju: 38, virus: true, umur: 60, I: 0.006 },
  merozoit: { nama: 'Merozoit', r: 7, hp: 5, laju: 88, virus: true, umur: 11, I: 0.006 },
  kanker: { nama: 'Sel kanker', r: 25, hp: 105, laju: 0, bagi: 27, dmg: 1.1, tumor: true, I: 0.004 },
};

// ---------------------------------------------------------------------------
// Kemampuan tubuh dan terapi
// ---------------------------------------------------------------------------
const KEMAMPUAN = {
  demam: {
    nama: 'Demam', ikon: 'demam', harga: 35, jeda: 42, lama: 14,
    guna: 'Selama 14 detik kuman membelah separuh lebih lambat dan sel imun bergerak lebih cepat. Radang naik sedikit.',
    asli: 'IL-1, IL-6, dan TNF-α menaikkan titik setel suhu di hipotalamus lewat prostaglandin E2.',
  },
  interferon: {
    nama: 'Interferon', ikon: 'interferon', harga: 40, jeda: 17, r: 215, lama: 22, area: true,
    guna: 'Sel sehat di area itu kebal infeksi virus selama 22 detik, dan sel yang sudah terinfeksi melepas virus lebih lambat.',
    asli: 'Interferon tipe I membuat sel tetangga masuk status antivirus: pembuatan protein direm dan RNA virus dipotong.',
  },
  komplemen: {
    nama: 'Komplemen', ikon: 'komplemen', harga: 35, jeda: 18, r: 185, area: true,
    guna: 'Menandai semua bakteri di area supaya gampang dimakan. Bakteri gram negatif langsung berlubang. Radang naik.',
    asli: 'C3b menempel di permukaan bakteri (opsonisasi). C5b–C9 membentuk lubang di membran, terutama pada bakteri gram negatif.',
  },
  granuloma: {
    nama: 'Granuloma', ikon: 'granuloma', harga: 45, jeda: 32, r: 135, lama: 24, area: true,
    guna: 'Mengurung TB di area itu selama 24 detik: tidak bergerak, tidak membelah, dan makrofag di dalamnya tidak pecah.',
    asli: 'Makrofag, sel epiteloid, dan sel raksasa Langhans dikelilingi limfosit. Kuman terkurung, tapi belum tentu mati semua.',
  },
  il10: {
    nama: 'IL-10', ikon: 'il10', harga: 30, jeda: 26, lama: 8,
    guna: 'Menurunkan radang 30 poin dalam beberapa detik. Selama itu serangan sel imun melemah.',
    asli: 'Sitokin antiradang. Menekan produksi TNF-α dan IL-6 oleh makrofag.',
  },
  infus: {
    nama: 'Cairan infus', ikon: 'infus', harga: 0, jeda: 14, stok: 4, terapi: true,
    guna: 'Mengganti plasma yang bocor: volume plasma naik 26 poin.',
    asli: 'Terapi utama dengue. Cairan menahan volume darah sampai kebocoran kapiler berhenti, biasanya 24–48 jam.',
  },
  artemisinin: {
    nama: 'Artemisinin', ikon: 'artemisinin', harga: 0, jeda: 20, stok: 3, terapi: true,
    guna: 'Mematikan parasit di dalam eritrosit. Yang masih muda hampir semua mati, yang sudah tua sebagian lolos.',
    asli: 'Turunan artemisinin diaktifkan besi heme lalu merusak protein parasit. Bekerja cepat, juga pada bentuk cincin.',
  },
  antibiotik: {
    nama: 'Antibiotik', ikon: 'antibiotik', harga: 0, jeda: 22, stok: 3, terapi: true,
    guna: 'Membunuh sekitar separuh bakteri sekaligus. Hati-hati, bakteri yang pecah melepas LPS dan radang melonjak.',
    asli: 'Pada sepsis antibiotik diberikan secepatnya. Pelepasan endotoksin setelah bakteri lisis memang bisa terjadi.',
  },
  vasopresor: {
    nama: 'Vasopresor', ikon: 'vasopresor', harga: 0, jeda: 24, stok: 3, lama: 14, terapi: true,
    guna: 'Menahan tekanan darah selama 14 detik.',
    asli: 'Norepinefrin menyempitkan pembuluh yang melebar. Target awal MAP pada syok septik adalah 65 mmHg.',
  },
  antipd1: {
    nama: 'Anti-PD-1', ikon: 'antipd1', harga: 0, jeda: 24, stok: 3, lama: 22, terapi: true,
    guna: 'Menghapus kelelahan sel T selama 22 detik.',
    asli: 'Antibodi ini menutup PD-1 di sel T, jadi PD-L1 dari tumor tidak bisa menekannya lagi (checkpoint inhibitor).',
  },
};

// ---------------------------------------------------------------------------
// Peningkatan permanen, dibeli dengan bintang
// ---------------------------------------------------------------------------
const TINGKAT = {
  hemato: { nama: 'Hematopoiesis', guna: 'Energi pulih 12% lebih cepat', maks: 3 },
  fago: { nama: 'Fagositosis', guna: 'Makrofag mencerna 18% lebih cepat, HP +15%', maks: 3 },
  margin: { nama: 'Cadangan marginal', guna: 'Neutrofil hidup 15% lebih lama dan 2 energi lebih murah', maks: 3 },
  sito: { nama: 'Sitotoksisitas', guna: 'Serangan NK dan CD8 +14%', maks: 3 },
  afinitas: { nama: 'Maturasi afinitas', guna: 'Antibodi keluar 15% lebih cepat', maks: 3 },
  toleransi: { nama: 'Toleransi imun', guna: 'Badai sitokin mulai 4 poin lebih lambat', maks: 3 },
};
const hargaTingkat = t => t + 1; // tingkat 0->1 = 1 bintang, 1->2 = 2, 2->3 = 3

const AMBANG_BADAI = 68;
