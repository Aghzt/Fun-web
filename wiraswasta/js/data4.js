// Isi Jalan Gelap: pekerjaan terlarang, alat, pasal, putusan hakim, kabar koran, dan obrolan. Semua karangan. Korbannya selalu orang dewasa, dan semuanya ada akibatnya.
'use strict';
// berat: bobot hukuman. cr: curiga yang bertambah kalau ada saksi atau gagal
const GELAP = {
  copet: { n: 'Copet', k: 'Dekati orang lewat dari belakang, tarik dompetnya pelan-pelan.', jam: 'Kapan saja', u: 'Rp10 rb sampai Rp70 rb', berat: 1, cr: 14, w: '#c79a5a' },
  begal: { n: 'Begal', k: 'Cegat orang yang jalan sendirian. Kamu tidak punya senjata, cuma pisang di balik jaket.', jam: 'Mulai jam 20.00', u: 'Rp60 rb sampai Rp240 rb', berat: 3, cr: 24, w: '#d7452f' },
  kurir: { n: 'Kurir narkoba', k: 'Ambil koper di satu tempat, antar ke tempat lain. Jangan sampai dilihat patroli.', jam: '18.00 sampai 23.00', u: 'Rp170 rb sampai Rp340 rb', berat: 4, cr: 20, w: '#6f3fb0' },
  kebun: { n: 'Kebun ganja', k: 'Enam pot di hutan kecil, di balik Jalan Telaga. Siram tiap hari, panen hari ketiga, jual ke Bang Licin.', jam: 'Kapan saja', u: 'Rp110 rb per pot', berat: 4, cr: 18, w: '#3fae6a' },
  bobol: { n: 'Bobol rumah', k: 'Masuk rumah kosong, ambil sebanyak yang berani. Makin lama di dalam, makin besar risikonya.', jam: 'Mulai jam 20.00', u: 'Rp80 rb sampai Rp600 rb', berat: 3, cr: 22, w: '#2f8fd0' },
  palsu: { n: 'Barang tiruan', k: 'Campur barang palsu di rak tokomu selama tiga hari. Untungnya besar, pembelinya gatal-gatal.', jam: 'Lewat tokomu', u: '+35% dari penjualan', berat: 2, cr: 16, w: '#e0a012' },
};
const TINGKAT_C = [[0, 'Aman', '#3fae6a'], [12, 'Dilirik', '#e0c012'], [35, 'Diawasi', '#e8912b'], [60, 'Dicari', '#e0532b'], [85, 'Buronan', '#c2182b']];
const ALAT_G = {
  topeng: { n: 'Topeng rajut', h: 120000, k: 'Korban dan saksi lebih jarang mengenalimu. Gatal, tapi berguna.' },
  sepatu: { n: 'Sepatu karet', h: 150000, k: 'Langkahmu senyap. Polisi baru sadar kalau kamu lebih dekat.' },
  kunci: { n: 'Kunci serbaguna', h: 180000, k: 'Pintu lebih gampang dibuka. Serba guna, kecuali guna yang baik.' },
};
const HARGA_G = { bibit: 30000, daun: 110000, info: 50000, palsu: 120000 };
// Bang Licin dan orang-orang di sekitarnya
const LICIN = {
  sms: ['Halo bos. Katanya lagi butuh uang cepat.', 'Ada kerjaan. Ringan, cuma agak gelap. Secara harfiah, kerjanya malam.', 'Cari aku di tepi kali, seberang taman, mulai jam tujuh malam. Tanya saja Bang Licin.'],
  kenal: ['Tempat paling aman untuk sembunyi itu tempat yang terang. Aku Bang Licin. Licin itu nama, bukan sifat. Ya, dua-duanya.', 'Aku punya kerjaan yang bayarannya tidak masuk akal. Karena memang melanggar hukum.', 'Kalau tertangkap, kita tidak saling kenal. Aku bahkan tidak kenal diriku sendiri.'],
  sapa: ['Tengok kiri, tengok kanan. Aman. Mau apa?', 'Pelankan suaramu. Ikan di kali ini suka menguping.', 'Kamu lagi. Bagus. Atau gawat. Kita lihat nanti.'],
  tolak: ['Pintar. Serius, itu jawaban paling pintar malam ini.', 'Kalau berubah pikiran, aku di sini tiap malam. Sayangnya begitu.'],
  hilang: ['Kopernya mana? Hilang? Koper itu lebih mahal dari motormu!', 'Kepercayaanku turun. Tadinya juga tidak tinggi.'],
  sepi: ['Malam ini tidak ada titipan lagi. Besok.'],
};
const AMBIL_K = ['loker nomor 13', 'bawah bangku paling pojok', 'balik tong sampah', 'belakang mesin minuman'], KATA_K = ['Katanya isinya teh. Kopernya tidak bau teh.', 'Ada tulisan "JANGAN DIBUKA". Ditulis tiga kali.', 'Kopernya digembok. Gemboknya lebih mahal dari kopernya.'];
const TERIMA_K = ['Kata sandinya? Lupa? Aku juga. Ya sudah, sini.', 'Kamu tidak pernah lihat aku. Aku juga tidak lihat kamu. Kita berdua butuh kacamata.', 'Cepat juga. Pernah jadi kurir beneran?'];
// korban begal: [foto, hue, nama, nada, kalimat buka, kejadian, jawaban]
const KORBAN = [
  { f: 'bima', w: 130, n: 'Pegawai pulang lembur', d: 1, a: 'Ambil, ambil! Tasnya saja, jangan laptopnya. Datanya belum disimpan!', j: 'kasih', u: [90, 190] },
  { f: 'rani', w: 210, n: 'Orang pakai jaket tebal', d: 1.1, a: 'Itu... pisang, ya? Kelihatan kulitnya. Ya sudah, ambil. Hari ini aku sudah capek.', j: 'kasih', u: [60, 140] },
  { f: 'ratih', w: 160, n: 'Nenek bertas kembang', d: .95, a: 'Oh, mau begal? Nenek juara silat tahun tujuh puluh dua. Sini, Nak.', j: 'lawan', u: [120, 240] },
  { f: 'jo', w: 90, n: 'Penjaga malam', d: .7, a: 'Wah, sudah lama tidak pemanasan. Ayo.', j: 'lawan', u: [90, 180] },
  { f: 'laras', w: 190, n: 'Seorang ibu', d: 1.2, a: 'Jangan, ini uang obat anakku. Dia demam dari kemarin. Apotiknya tutup sebentar lagi...', j: 'mohon', u: [110, 170] },
  { f: 'sekar', w: 240, n: 'Mahasiswa kos', d: 1.15, a: 'Isinya uang kiriman dari bapak buat semester ini. Dia jualan mi ayam. Tolong, jangan.', j: 'mohon', u: [150, 230] },
  { f: 'dimas', w: 90, n: 'Orang yang kamu kenal', d: 1, a: 'Lho, kamu kan yang punya toko di pojok jalan? Aku beli telur di situ tiap hari.', j: 'kenal', u: [60, 120] },
  { f: 'bulan', w: 0, n: 'Orang bertopi', d: .9, a: 'Menarik. Aku sudah tiga malam jalan sendirian di sini, menunggu ada yang mencoba. Polisi.', j: 'polisi', u: [0, 0] },
];
const COPET_K = ['Isinya uang receh dan foto kucing.', 'Dompetnya wangi. Kamu tidak enak sendiri.', 'Ada kupon bakso. Tinggal satu cap lagi.', 'Ada kartu nama: "Motivator Kejujuran".', 'Ada foto keluarga. Mereka semua tersenyum ke arahmu.'];
// isi rumah: [nama, nilai dalam ribu, catatan]
const JARAHAN = [['Celengan ayam', [30, 90], 'Bunyinya nyaring. Kamu menahan napas.'], ['Jam tangan di laci', [70, 160], 'Mati, tapi bermerek.'], ['Amplop arisan', [90, 200], 'Tertulis: "Giliran Bu RT".'], ['Kalung emas', [140, 280], 'Dingin di tangan. Lebih dingin di hati.'], ['Panci baru', [30, 70], 'Entah kenapa kamu ambil.'], ['Uang di buku resep', [60, 150], 'Halaman rendang. Masuk akal.'], ['Radio tua', [40, 80], 'Tiba-tiba menyala. Dangdut. Kamu mematikannya secepat kilat.'], ['Kotak perhiasan', [120, 260], 'Ada penari kecil di dalamnya. Dia melihatmu.']];
// putusan
const PASAL = { copet: ['pencopetan', 'satu dompet bermotif kucing'], begal: ['pembegalan', 'satu buah pisang, sudah matang'], kurir: ['mengantar narkoba', 'satu koper yang katanya berisi teh'], kebun: ['menanam ganja', 'pot, pupuk, dan semprotan air bergambar bebek'], bobol: ['membobol rumah', 'satu panci yang entah kenapa diambil'], palsu: ['menjual barang tiruan', 'sampo yang baunya seperti sabun cuci motor'], suap: ['menyuap petugas', 'amplop, masih hangat'], lari: ['melarikan diri dari petugas', 'rekaman kamu tersandung kerucut'], lama: ['daftar perbuatan lama', 'map setebal nasi bungkus'], panas: ['menyimpan uang panas', 'uang yang tidak bisa dijelaskan'] };
const HAKIM = ['Saya sudah tiga puluh tahun jadi hakim. Ini pertama kali barang buktinya dimakan saksi.', 'Terdakwa punya toko, punya anak yang kuliah, dan punya pilihan lain. Itu yang membuat saya kecewa.', 'Saya dengar tokomu bagus. Sayang, rolling door selnya lebih kuat.', 'Kamu lagi. Kursi itu sebentar lagi bisa kamu beri nama.'];
// kabar di koran besok paginya
const KORAN_G = {
  copet: ['Dompet warga hilang di trotoar. Pelaku diduga punya langkah pelan.', 'Warga diimbau pindahkan dompet ke kantong depan. Kantong depan mulai penuh.'],
  begal: ['Begal berpisang berkeliaran. Warga bingung mau takut atau lapar.', 'Jalanan sepi lebih cepat tadi malam. Banyak yang memilih pulang sebelum gelap.'],
  kurir: ['Polisi mencium jalur koper misterius. Anjing pelacaknya minta cuti.', 'Seorang anak muda dilarikan ke rumah sakit. Dia bilang cuma coba sekali.'],
  kebun: ['Warga mencium bau aneh dari arah hutan. Kambing di sana tampak sangat tenang.'],
  bobol: ['Rumah kosong dibobol. Pemiliknya kehilangan panci, dan rasa aman.', 'Warga mulai pasang gembok ganda. Tukang gembok beli motor baru.'],
  palsu: ['Banyak warga gatal-gatal. Dokter Rani kehabisan bedak.'],
  tangkap: ['<b>PEMILIK TOKO DITANGKAP.</b> Tetangga bilang orangnya ramah. Tetangga selalu bilang begitu.'],
  grebek: ['<b>KEBUN RAHASIA DIGEREBEK.</b> Semua pot diangkut. Pemiliknya belum ditemukan.'],
  aman: ['Kota lebih tenang minggu ini. Pak RT bisa tidur sebelum tengah malam.'],
};
// kota ikut rusak kalau narkobanya kamu antar
const RUSAK_K = {
  3: { id: 'bram', L: ['Semalam ada dua anak muda duduk di pos ronda. Matanya kosong, badannya gemetar.', 'Ada yang mengantar barang itu ke kota kita. Kalau ketemu orangnya, saya cuma mau tanya satu: kenapa.'] },
  6: { id: 'nala', L: ['Aku tutup cepat hari ini. Adikku masuk rumah sakit.', 'Umurnya baru dua puluh satu. Dia beli "teh" dari orang di stasiun. Katanya cuma coba.'], O: ['Bantu biaya rumah sakit', 'Diam saja'] },
  9: { id: 'rani', L: ['Klinik penuh lagi. Semuanya karena barang yang sama, semuanya masih muda.', 'Yang paling sulit bukan mengobatinya. Yang paling sulit menelepon ibunya.'] },
};
const MIMPI = ['Semalam kamu mimpi kasirmu menghitung uang. Setiap lembarnya punya wajah.', 'Tidurmu tidak nyenyak. Tiap ada motor lewat, kamu terbangun.', 'Kamu mimpi Gita pulang membawa borgol. Katanya tugas kuliah.'];
// surat dan kunjungan waktu di dalam sel
const GITA_SEL = [[['g', '{ORTU}, tadi ada telepon dari kantor polisi ke kampusku. Aku kira salah sambung.'], ['g', 'Aku tidak marah. Aku cuma duduk lama di tangga.'], ['g', 'Kalau uangnya kurang, bilang. Aku bisa kerja sambil kuliah. Jangan begini.']], [['g', 'Lagi, ya.'], ['g', 'Maket rumah kita kusimpan di lemari dulu. Aku belum sanggup lihat.']], [['g', 'Aku tidak tahu harus bilang apa lagi, {ORTU}.'], ['g', 'Pulang, makan, tidur. Itu dulu.']]];
const SURAT_SEL = ['Surat dari Gita: "Di sini hujan. Di situ bocor tidak? Aku gambarkan atap buat selnya. Secara teori."', 'Surat dari Nenek Ratih: "Nenek titip kue. Kuenya diperiksa petugas tiga kali. Tinggal separuh."', 'Surat dari Om Bram: "Iuran sampah bulan ini saya talangi. Cepat pulang, sampahnya kangen."', 'Surat dari Caca: "Kata Ibu kamu lagi belajar jadi baik. PR-nya susah ya?"'];
const TEMAN_SEL = ['Aku di sini gara-gara mencuri sandal. Dua kali. Kiri dulu, baru kanan.', 'Makan siangnya tahu. Besoknya tahu juga. Kami semua sudah tahu.', 'Kalau malam sepi, aku hitung bata. Ada 412. Yang 413 itu cicak.', 'Anakku bilang ke temannya aku kerja di luar negeri. Ya, dari dalam sini memang semua jadi luar negeri.', 'Aku dulu juga bilang cuma sekali. Itu tiga kali masuk yang lalu.'];
if (typeof module !== 'undefined') module.exports = { GELAP, TINGKAT_C, ALAT_G, HARGA_G, LICIN, KORBAN, COPET_K, JARAHAN, PASAL, HAKIM, KORAN_G, RUSAK_K, MIMPI, GITA_SEL, SURAT_SEL, TEMAN_SEL };
