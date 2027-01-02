// Isi yang membuat tiap hari berbeda: keahlian, tantangan, hari bertema, toko saingan, pembeli istimewa, kejutan di jalan, kisah warga, dan hiasan.
'use strict';
// ---------------------------------------------------------------- keahlian: tiap naik tingkat pilih satu dari tiga kartu
const AHLI = {
  tangan: { n: 'Tangan kilat', maks: 3, w: '#e2622b', k: 'Waktu untuk bonus KILAT lebih longgar 22 persen.' },
  mulut: { n: 'Mulut manis', maks: 3, w: '#d7477a', k: 'Pembeli lebih sering kasih tip, dan tipnya lebih besar.' },
  kaki: { n: 'Kaki ringan', maks: 3, w: '#2fa36b', k: 'Jalan kaki 9 persen lebih cepat.' },
  napas: { n: 'Napas panjang', maks: 3, w: '#3f8fc4', k: 'Tenaga berkurang 10 persen lebih pelan.' },
  bahu: { n: 'Bahu baja', maks: 3, w: '#6a5a4a', k: 'Tenaga penuh bertambah 10.' },
  nego: { n: 'Jago menawar', maks: 3, w: '#8a5a2c', k: 'Harga kulakan turun 2 persen.' },
  tumpuk: { n: 'Tumpuk rapi', maks: 3, w: '#7a6a3a', k: 'Gudang muat 15 persen lebih banyak.' },
  wangi: { n: 'Toko wangi', maks: 3, w: '#a84ac0', k: 'Pembeli yang datang bertambah 5 persen.' },
  antre: { n: 'Antre asyik', maks: 3, w: '#2a8f9a', k: 'Pembeli 18 persen lebih sabar.' },
  pajang: { n: 'Pandai memajang', maks: 3, w: '#c98a12', k: 'Pembeli sering mengambil satu barang tambahan.' },
  serba: { n: 'Serba bisa', maks: 3, w: '#4a6ac0', k: 'Upah kerja sampingan naik 8 persen.' },
  pawang: { n: 'Pawang ikan', maks: 3, w: '#1f7a8a', k: 'Ikanmu laku 12 persen lebih mahal.' },
  hangat: { n: 'Mudah akrab', maks: 3, w: '#d7452f', k: 'Persahabatan tumbuh 20 persen lebih cepat.' },
  mata: { n: 'Mata jeli', maks: 2, w: '#5a7a2a', k: 'Satu kejutan tambahan di jalan tiap hari.' },
  perut: { n: 'Perut karet', maks: 2, w: '#b0662a', k: 'Makanan memberi tenaga 20 persen lebih banyak.' },
  hemat: { n: 'Tukang hemat', maks: 2, w: '#3a7a5a', k: 'Biaya listrik dan sewa turun 20 persen.' },
  angin: { n: 'Kawan angin', maks: 2, w: '#5a5ac0', k: 'Motor 6 persen lebih kencang dan lebih irit.' },
  kartu: { n: 'Nasib baik', maks: 2, w: '#c0a012', k: 'Tantangan memberi bintang lebih dari biasanya sesekali.' },
};
const butuhXP = t => 60 + (t - 1) * 32;
const GELAR_T = [[1, 'Pedagang baru'], [4, 'Pedagang ulet'], [8, 'Juragan kecil'], [13, 'Juragan'], [19, 'Juragan besar'], [26, 'Raja ritel'], [35, 'Legenda Kota Senja']];
// ---------------------------------------------------------------- tantangan harian. kel: toko, kota, ringan. j: jenis catatan yang menambah hitungan
const TANTANG = [
  { id: 'jual', kel: 'toko', j: 'jual', n: S => 6 + S.lv * 2, k: 'Layani {n} pembeli di kasir', h: 15000 },
  { id: 'kilat', kel: 'toko', j: 'kilat', n: S => S.hari < 6 ? 2 : 4, k: 'Dapat {n} bonus KILAT', h: 18000 },
  { id: 'rentet', kel: 'toko', j: 'rentet', maks: 1, n: () => 6, k: 'Hitung benar {n} kali berturut-turut', h: 18000 },
  { id: 'omzet', kel: 'toko', j: 'omzet', maks: 1, rp: 1, n: S => [0, 250000, 420000, 650000, 950000][S.lv], k: 'Jual barang senilai {n}', h: 20000 },
  { id: 'istimewa', kel: 'toko', j: 'istimewa', n: () => 2, k: 'Urus {n} pembeli istimewa', h: 20000, s: S => S.hari > 2 },
  { id: 'tip', kel: 'toko', j: 'tip', n: () => 2, k: 'Dapat tip dari {n} pembeli', h: 16000 },
  { id: 'penuh', kel: 'toko', j: 'rakpenuh', n: () => 1, k: 'Isi semua rak sampai penuh', h: 12000, s: S => S.lv < 3 },
  { id: 'kerja', kel: 'kota', j: 'kerja', n: () => 1, k: 'Selesaikan satu kerja sampingan', h: 15000 },
  { id: 'rapi', kel: 'kota', j: 'rapi', n: () => 1, k: 'Kerja sampingan dengan hasil rapi', h: 22000, s: S => Object.keys(S.kerja).length > 1 },
  { id: 'ikan', kel: 'kota', j: 'ikan', n: () => 3, k: 'Tangkap {n} ikan', h: 18000 },
  { id: 'ikanb', kel: 'kota', j: 'ikanb', n: () => 1, k: 'Tangkap ikan lebih dari 30 cm', h: 20000, s: S => Object.keys(S.koleksi).length > 2 },
  { id: 'ojol', kel: 'kota', j: 'ojol', n: () => 3, k: 'Selesaikan {n} pesanan Ngeng', h: 25000, s: S => S.ngeng.daftar },
  { id: 'lima', kel: 'kota', j: 'lima', n: () => 2, k: 'Dapat {n} bintang lima dari pelanggan Ngeng', h: 25000, s: S => S.ngeng.n > 3 },
  { id: 'jauh', kel: 'kota', j: 'meter', n: () => 1500, k: 'Naik motor sejauh {n} meter', h: 15000, s: S => S.motor },
  { id: 'kejutan', kel: 'kota', j: 'kejutan', n: () => 1, k: 'Selesaikan satu kejutan di jalan', h: 20000, s: S => S.hari > 2 },
  { id: 'kejutan2', kel: 'kota', j: 'kejutan', n: () => 2, k: 'Selesaikan {n} kejutan di jalan', h: 30000, s: S => S.hari > 5 },
  { id: 'angkot', kel: 'kota', j: 'angkot', n: () => 1, k: 'Naik angkot sekali', h: 10000 },
  { id: 'telaga', kel: 'kota', j: 'tempat', di: [16, -128, 26], n: () => 1, k: 'Mampir ke Telaga Teduh', h: 14000 },
  { id: 'pantai', kel: 'kota', j: 'tempat', di: [6, 128, 22], n: () => 1, k: 'Injak pasir Pantai Senja', h: 14000 },
  { id: 'alun', kel: 'kota', j: 'tempat', di: [124.5, 26, 16], n: () => 1, k: 'Main ke alun-alun kota', h: 14000 },
  { id: 'stasiun', kel: 'kota', j: 'tempat', di: [-56, -80, 15], n: () => 1, k: 'Lihat kereta di stasiun', h: 14000 },
  { id: 'suar', kel: 'kota', j: 'tempat', di: [118, 138, 16], n: () => 1, k: 'Cari angin di dermaga', h: 14000 },
  { id: 'kampus', kel: 'kota', j: 'tempat', di: [172, -82, 20], n: () => 1, k: 'Jalan-jalan ke kampus', h: 14000 },
  { id: 'capit', kel: 'kota', j: 'capit', n: () => 1, k: 'Dapat satu boneka dari mesin capit', h: 18000, s: S => S.uang > 120000 },
  { id: 'kerang', kel: 'kota', j: 'kerang', n: () => 3, k: 'Pungut {n} kerang di pantai', h: 16000 },
  { id: 'sapa', kel: 'ringan', j: 'sapa', n: () => 4, k: 'Sapa {n} warga', h: 9000 },
  { id: 'hadiah', kel: 'ringan', j: 'hadiah', n: () => 1, k: 'Beri hadiah ke satu warga', h: 9000 },
  { id: 'oyen', kel: 'ringan', j: 'oyen', n: () => 1, k: 'Elus Oyen', h: 6000 },
  { id: 'pinta', kel: 'ringan', j: 'pinta', n: () => 1, k: 'Penuhi satu permintaan warga', h: 15000, s: S => S.pinta.length > 0 },
  { id: 'makan', kel: 'ringan', j: 'makan', n: () => 1, k: 'Makan atau minum di luar', h: 8000 },
  { id: 'duduk', kel: 'ringan', j: 'duduk', n: () => 10, k: 'Duduk {n} detik di bangku mana saja', h: 7000 },
  { id: 'pr', kel: 'ringan', j: 'pr', n: () => 1, k: 'Bantu PR Caca sampai benar', h: 9000 },
  { id: 'jajan', kel: 'ringan', j: 'jajan', n: () => 1, k: 'Kirim uang jajan ke Gita', h: 9000, s: S => S.sem > 0 && !S.tamat },
  { id: 'kaki', kel: 'ringan', j: 'kaki', n: () => 500, k: 'Jalan kaki {n} meter', h: 9000 },
  { id: 'tv', kel: 'ringan', j: 'tv', n: () => 1, k: 'Nonton TV di rumah', h: 6000 },
  { id: 'belanja', kel: 'ringan', j: 'kulakan', n: () => 1, k: 'Kulakan sekali', h: 8000 },
  { id: 'awal', kel: 'ringan', j: 'tidurawal', n: () => 1, k: 'Tidur sebelum jam 21.30', h: 9000 },
];
// ---------------------------------------------------------------- hari bertema, menambah daftar kejadian lama
KEJADIAN.find(k => k.id === 'biasa').bobot = 4;
KEJADIAN.push(
  { id: 'lomba', n: 'Lomba kampung di lapangan', k: 'Balap karung, makan kerupuk, tarik tambang. Lapangan RT, jam 08.00 sampai 17.00.', arus: 1.1, cari: ['air', 'teh', 'kriuk'], bobot: 4, dari: 3, cerah: 1, di: [27, 24], tema: 1 },
  { id: 'pawai', n: 'Pawai di Jalan Raya', k: 'Lewat depan toko mulai jam 09.30. Ada kodok raksasa. Permennya boleh dipungut.', arus: 1.3, cari: ['air', 'teh', 'kriuk', 'permen'], bobot: 4, dari: 3, cerah: 1, di: [-3, 4], tema: 1 },
  { id: 'banjir', n: 'Jalan tergenang', k: 'Selokannya mampet di lima titik. Pak Bram cari orang yang tidak takut basah.', arus: .62, cari: ['sandal', 'mi', 'baterai', 'deterjen'], bobot: 3, dari: 4, di: [-3, 4], tema: 1 },
  { id: 'padam', n: 'Listrik padam nanti malam', k: 'Mulai jam 18.00. Siapa yang punya genset, dia yang punya pembeli.', arus: 1.05, cari: ['baterai', 'air', 'mi', 'kopi'], bobot: 3, dari: 4, di: [-3, 2], tema: 1 },
  { id: 'kabut', n: 'Kabut tebal', k: 'Kotanya hilang sampai jam sembilan. Semua orang cari yang hangat.', arus: 1.05, cari: ['kopi', 'teh', 'susu', 'mi', 'cup'], bobot: 3, dari: 3, tema: 1 },
  { id: 'bebas', n: 'Hari bebas kendaraan', k: 'Jalan Raya milik pejalan kaki sampai jam sebelas. Ada lomba lari, garis mulainya di depan taman.', arus: 1.25, cari: ['air', 'ion', 'pisang', 'roti'], bobot: 4, dari: 3, cerah: 1, di: [-14, 8], tema: 1 },
  { id: 'syuting', n: 'Ada syuting di taman', k: 'Sutradaranya cari figuran yang bisa kaget. Jam 10.00 sampai 17.00.', arus: 1.15, cari: ['kopi', 'air', 'biskuit'], bobot: 3, dari: 4, cerah: 1, di: [-27, 30], tema: 1 },
  { id: 'banting', n: 'Grosir banting harga', k: 'Kulakan 15 persen lebih murah hari ini. Bima salah pesan satu truk.', arus: 1, bobot: 3, dari: 3, tema: 1 },
  { id: 'bintang', n: 'Hujan bintang nanti malam', k: 'Mulai jam 19.30. Kata Nenek Ratih, satu orang dapat satu permintaan.', arus: 1, cari: ['kopi', 'kriuk'], bobot: 3, dari: 3, cerah: 1, di: [-20.2, 20.6], tema: 1 },
);
const HARAPAN = [['ramai', 'Besok tokoku ramai', 'Besok pembeli bertambah 25 persen.'], ['segar', 'Besok badanku enak', 'Besok tenagamu mulai dari 130.'], ['ikan', 'Besok ikannya besar', 'Besok ikan tangkapanmu laku 40 persen lebih mahal.'], ['damai', 'Semua orang sehat', 'Kamu tidak minta apa-apa. Semua warga jadi sedikit lebih akrab.']];
// ---------------------------------------------------------------- toko saingan
const SAINGAN = [
  { n: 'Rudi', t: 'MART SEBELAH', foto: 'dimas', w: 200, nada: .95, kuat: .74, datang: ['Halo, tetangga! Aku Rudi. Mulai hari ini aku buka MART SEBELAH.', 'Namanya begitu karena letaknya di sebelah. Kreatif, kan?', 'Kita lihat siapa yang lebih ramai sampai Minggu malam. Yang kalah traktir es teh.'], menang: ['Oke, oke. Kamu menang minggu ini. Aku pura-pura tidak peduli, ya.', 'Menang lagi? Aku sampai belanja di tokomu. Diam-diam.'], kalah: ['Minggu ini aku yang ramai! Jangan sedih. Sedih dikit boleh.', 'Dua kali! Es tehnya jangan lupa. Aku suka yang manis.', 'Aku mulai kasihan. Minggu depan aku santai sedikit, ya.', 'Ayo, lawan dong. Menang terus ternyata sepi.'], pamit: ['Dua minggu kalah terus. Aku menyerah.', 'Tokoku kujadikan kos-kosan kucing. Lebih tenang.', 'Ini, sisa stok dan salam hormatku. Kamu memang jagonya.'] },
  { n: 'Bu Mega', t: 'SERBA SUPER', foto: 'laras', w: 130, nada: 1.15, kuat: .88, datang: ['Selamat siang. Saya Mega, pemilik SERBA SUPER. Cabang keempat puluh.', 'Toko Anda manis sekali. Seperti pajangan.', 'Kita bersaing secara sehat. Saya sih selalu sehat.'], menang: ['Menarik. Laporan saya bilang Anda mustahil menang. Laporannya saya pecat.', 'Dua kali. Saya butuh kursi. Dan laporan baru.'], kalah: ['Sesuai perkiraan. Kalau mau jual tokonya, nomor saya masih sama.', 'Anda gigih. Di grafik saya, itu tidak ada kolomnya.', 'Tim saya minta libur minggu depan. Saya kabulkan. Mungkin itu kesempatan Anda.', 'Saya bosan menang. Aneh, ini pertama kali.'], pamit: ['Saya hitung ulang. Orang di sini memang lebih suka ditanya sudah makan belum.', 'Itu tidak ada di buku panduan kami.', 'Kami pindah ke kota lain. Anggap ini penghargaan, bukan kekalahan.'] },
  { n: 'Om Jaga', t: 'TOKO TIDAK TIDUR', foto: 'silang', w: 265, nada: .55, kuat: 1, datang: ['Saya Jaga. Toko saya buka terus. Saya juga.', 'Kamu tidur jam berapa? Saya tidak.', 'Sampai ketemu di puncak. Saya duluan, soalnya tidak tidur.'], menang: ['Kalah. Mungkin karena saya melayani rak selama satu jam tadi malam.', 'Kalah lagi. Atau ini mimpi? Saya tidak bisa bedakan.'], kalah: ['Menang. Saya mau merayakannya dengan berkedip.', 'Menang lagi. Tangan saya gemetar. Itu kopi, bukan haru.', 'Minggu depan mungkin saya tidur siang. Lima menit. Manfaatkan.', 'Saya lihat dua dari kamu. Dua-duanya kalah.'], pamit: ['Saya ketiduran tiga hari. Enak sekali ternyata.', 'Tokonya saya tutup. Saya mau mengejar tidur sejak tahun lalu.', 'Kota ini milikmu. Tolong jangan berisik.'] },
];
// trik di tengah minggu. lawan: yang bisa menangkalnya hari itu
const TRIK = [
  { id: 'diskon', k: '{T} memasang spanduk "DISKON SAMPAI KAMI MENYESAL".', arus: .84, lawan: 'murah', c: 'Tangkal dengan harga Murah atau sebar brosur.' },
  { id: 'badut', k: '{T} menyewa badut. Badutnya sedih, tapi orang tetap berhenti.', arus: .87, lawan: 'kejutan', c: 'Tangkal dengan menyelesaikan satu kejutan di jalan.' },
  { id: 'gosip', k: 'Ada gosip telurmu retak semua. Sumbernya mirip pegawai {T}.', arus: .85, lawan: 'sapa', c: 'Tangkal dengan menyapa empat warga.' },
  { id: 'jingle', k: '{T} memutar lagunya dua belas jam. Warga sudah hafal. Terpaksa.', arus: .88, lawan: 'kilat', c: 'Tangkal dengan tiga bonus KILAT.' },
  { id: 'gratis', k: '{T} bagi-bagi balon gratis. Balonnya lebih ramai dari tokonya.', arus: .86, lawan: 'tantangan', c: 'Tangkal dengan menyelesaikan satu tantangan.' },
];
// ---------------------------------------------------------------- pembeli istimewa
const TEKA = { mi: 'Itu lho, yang keriting, tiga menit matang. Lima menit kalau kompornya melamun.', kriuk: 'Yang ungu, ringan, tapi berisik sekali kalau dimakan malam-malam.', telur: 'Yang kalau jatuh tidak bisa minta maaf.', minyak: 'Yang kuning, licin, teman bakwan.', roti: 'Yang empuk, buatan nenek katanya. Nenek siapa, aku tidak tahu.', sabun: 'Yang makin dipakai makin kecil, tapi bikin wangi.', air: 'Yang bening, tidak ada rasanya, tapi kalau tidak ada aku menangis.', beras: 'Yang berat, putih, dan jadi alasan orang Indonesia bilang belum makan.', biskuit: 'Yang dicelup ke teh, lalu hilang ke dasar gelas.', gula: 'Yang manis, putih, dan disukai semut.', tisu: 'Yang dicabut satu, keluar tiga.', sampo: 'Yang perih kalau kena mata, padahal buat kepala.', deterjen: 'Yang bikin baju bersih dan tanganku keriput.', teh: 'Yang cokelat, adem, diminum sore-sore sambil mengeluh.', susu: 'Yang dari sapi, tapi kotaknya bukan.', kopi: 'Yang bikin aku melek tapi tetap tidak kerja.', cup: 'Mi juga, tapi bawa rumah sendiri.', jagung: 'Yang meletup-letup, lalu hilang dalam lima menit.', gigi: 'Yang dipencet dari tengah dan bikin orang serumah bertengkar.', kecap: 'Yang hitam, manis, ditulis bangau di iklan waktu aku kecil.', soda: 'Yang kalau dikocok, balas dendam.', jus: 'Yang katanya buah, katanya.', yogurt: 'Susu, tapi sudah banyak pikiran.', ion: 'Yang diminum habis olahraga. Atau habis niat olahraga.', permen: 'Yang sering jadi kembalian.', baterai: 'Yang dicari waktu remote mati. Selalu dua, selalu kurang satu.', sambal: 'Yang merah, bikin menyesal, besok diulang.', loli: 'Yang dingin, bertangkai, dan harus cepat.', sosis: 'Yang panjang, hangat, diputar-putar di mesin.', cokelat: 'Yang meleleh di saku dan di hati.', kucing: 'Makanan, tapi bukan untukku. Untuk bosku yang berbulu.', payung: 'Yang dibawa kalau cerah, lupa kalau hujan.', sandal: 'Yang selalu hilang sebelah.', buku: 'Yang dibeli semangat, diisi tiga halaman.', apel: 'Yang merah, katanya sehari satu cukup.', jeruk: 'Yang warnanya sama dengan namanya.', pisang: 'Yang bungkusnya dari pabriknya langsung.', mangga: 'Yang dicuri dari pohon tetangga rasanya lebih enak. Kali ini aku beli.', bakpao: 'Yang putih, hangat, isinya kejutan.', kopisusu: 'Yang cokelat muda dan bikin dompet tipis.' };
const PANTUN = [
  [['Jalan-jalan ke Pantai Senja,', 'pulangnya membawa kerang.', 'Mi kau jual murah saja,'], ['hati pembeli jadi senang', 'besok aku beli panci', 'aku lupa bawa tas']],
  [['Burung nuri hinggap di dahan,', 'terbang lagi ke pohon jati.', 'Kembalian jangan ditahan,'], ['nanti aku sakit hati', 'aku mau beli sabun', 'uangnya dari nenek']],
  [['Naik motor ke Telaga,', 'bannya kempis kena paku.', 'Tokomu ramai dan terjaga,'], ['aku mampir tiap minggu', 'aku suka es jeruk', 'besok kucing mandi']],
  [['Makan bakso di gerobak,', 'kuahnya panas bukan main.', 'Barangmu tersusun rapi di rak,'], ['tidak perlu cari yang lain', 'aku suka warna ungu', 'hujan turun tadi pagi']],
  [['Kucing oyen tidur siang,', 'bangun-bangun minta ikan.', 'Kalau hitunganmu gemilang,'], ['tip ini aku serahkan', 'aku pulang naik becak', 'kucingnya ada dua']],
  [['Beli gula beli kopi,', 'jangan lupa beli susu.', 'Kalau tokomu lagi sepi,'], ['panggil aku, aku bantu', 'beras naik lagi', 'aku alergi udang']],
  [['Kereta lewat jam enam pagi,', 'bunyinya sampai ke kali.', 'Kalau di sini aku dilayani,'], ['rasanya ingin datang lagi', 'aku beli dua sandal', 'rumahku pagar besi biru']],
  [['Nenek Ratih menjahit baju,', 'benangnya merah warna bata.', 'Hujan badai tetap kutuju,'], ['toko kecil terang cahaya', 'sepatuku hilang satu', 'bajunya belum dicuci']],
  [['Ke pasar malam naik bianglala,', 'turun-turun kaki gemetar.', 'Sudah kuputar seluruh kota,'], ['cuma di sini kasirnya pintar', 'ikan pari bentuknya gepeng', 'aku beli balon hijau']],
  [['Pak Bram ronda membawa senter,', 'senternya redup minta diganti.', 'Kasirnya jujur, hitungnya super,'], ['semoga laris sampai nanti', 'sambalnya pedas', 'besok hari Selasa']],
  [['Buah mangga jatuh ke kolam,', 'diambil Caca pakai galah.', 'Dari pagi sampai malam,'], ['senyummu tidak pernah kalah', 'aku mau potong rambut', 'kolamnya lumayan dalam']],
  [['Angkot biru penuh sesak,', 'masih muat satu lagi.', 'Walau hujan datang mendesak,'], ['ke toko ini aku kembali', 'aku suka roti tawar', 'sopirnya pakai topi']],
];
// alasan berutang: [ucapan, peluang dibayar]
const ALASAN = [['Dompetku ketinggalan di rumah. Yang pagar hijau, sebelah pos ronda. Besok pagi kuantar.', .96], ['Gajianku lusa. Kalau tidak percaya, ini KTP-ku ditinggal dulu.', .95], ['Anakku demam, uangnya kupakai beli obat dulu. Boleh besok?', .97], ['Mesin ATM menelan kartuku. Ini struknya, masih hangat.', .93], ['Aku langganan laundry Kak Laras. Dia bisa jadi saksi.', .92], ['Besok, sumpah. Namaku? Namaku... Budi. Iya. Budi.', .32], ['Aku teman baik pemilik toko ini. Oh, kamu pemiliknya?', .22], ['Nanti kubayar kalau kapalku sudah bersandar. Kapalnya masih dicari.', .18], ['Uangku ada, tapi lagi malu keluar dari dompet.', .35], ['Besok aku pindah kota. Eh, maksudku besok aku bayar.', .12]];
// jaket berbunyi: [petunjuk, 1 kalau memang mengambil barang, ucapan saat ditanya]
const JAKET = [['Jaketnya berbunyi kresek. Persis bungkus kerupuk ungumu.', 1, 'Eh... kok ada di sini. Tanganku memang suka jalan sendiri. Kubayar ya.'], ['Dari saku jaketnya nongol label harga tokomu.', 1, 'Oh, ini. Aku cuma mengetes kamu teliti atau tidak. Kamu teliti.'], ['Jaketnya menetes. Di dalamnya ada yang dingin dan bertangkai.', 1, 'Aku kira es itu tahan di dalam jaket. Ternyata tidak. Maaf.'], ['Perutnya kotak. Sangat kotak. Ada tulisan "isi 10 butir".', 1, 'Ini... bayi kotak. Oke, ini telur. Kubayar. Maaf.'], ['Jaketnya bergerak-gerak dan ada ekornya.', 0, 'Ini kucingku! Dia tidak bisa ditinggal. Kamu menuduh kucingku?'], ['Jaketnya bergetar lalu menyanyi lagu dangdut.', 0, 'Itu HP-ku. Ibuku menelepon. Sekarang dia dengar semuanya.'], ['Jaketnya tebal dan berbau bakwan hangat.', 0, 'Ini gorengan dari Warung Senja. Mau satu? Tadinya.'], ['Jaketnya menggembung tiap kali dia menarik napas.', 0, 'Itu perutku. Terima kasih sudah memperhatikan.']];
const ULAS_IST = ['Pengulas terkenal datang. Nilainya dihitung tiga kali lipat.'];
// ---------------------------------------------------------------- kejutan di jalan
const NYASAR = [['Mamaku kerja di tempat yang baunya kopi. Di papannya ada bulan.', 'kafe', 'Kopi Bulan'], ['Papaku lagi betulkan motor. Tangannya hitam, orangnya ketawa terus.', 'bengkel', 'Bengkel Bang Jo'], ['Nenekku di tempat orang disuntik. Bau obat. Aku tidak mau masuk.', 'klinik', 'Klinik Senja'], ['Kakakku lagi cetak tugas. Mesinnya bunyi jegrek jegrek.', 'fotokopi', 'Fotokopi Asmara'], ['Ibuku antre di tempat yang banyak uangnya. Tapi bukan uang kita.', 'bank', 'Bank Celengan'], ['Mama di tempat baju diputar-putar. Mesinnya lebih besar dari aku.', 'laundry', 'Cuci Bersih'], ['Papa kirim kardus. Di sana semua orang lari-lari.', 'ekspres', 'Nala Ekspres'], ['Ibuku pesan nasi goreng. Katanya jangan jauh-jauh. Aku sudah jauh.', 'senja', 'Warung Senja']];
const KARTU_D = [['r_ratih', 'Nenek Ratih', 'ratih'], ['klinik', 'Dokter Rani', 'rani'], ['bengkel', 'Bang Jo', 'jo'], ['kafe', 'Boni', 'boni'], ['fotokopi', 'Asmara', 'asmara'], ['laundry', 'Laras', 'laras'], ['ekspres', 'Nala', 'nala']];
const MALING_AKHIR = [['Ampun. Aku cuma lapar. Dari kemarin belum makan.', [['Ini, makan dulu. Lalu kembalikan dompetnya', 'baik'], ['Ayo ke Pak RT', 'tegas']]], ['Aku tidak lari dari kamu. Aku lari pagi. Dompet ini ikut lari.', [['Lucu. Kembalikan, lalu minta maaf', 'baik'], ['Lari paginya lanjut ke pos ronda', 'tegas']]], ['Lepas! Oke, oke. Kamu cepat sekali. Dulu atlet?', [['Dulu kejar angkot. Kembalikan dompetnya', 'baik'], ['Dulu hansip. Ikut aku', 'tegas']]]];
// ---------------------------------------------------------------- kisah warga: tiga bab untuk tiap orang. j: bawa [barang, jumlah], ke [tempat], ikan [jenis], mini [permainan], uang [jumlah]
const KISAH = {
  sekar: [
    { b: ['Aku mau bikin menu baru. Namanya nasi goreng rahasia. Rahasianya, aku belum tahu isinya.', 'Bawakan dua kerupuk dan kita coba.'], j: ['bawa', 'kriuk', 2], a: ['Kerupuk di dalam nasi goreng. Bunyinya jadi bagian dari rasa.', 'Jenius. Aku, maksudnya.'], u: 30000 },
    { b: ['Bima bilang masakanku enak. Dia bilang begitu ke semua warung.', 'Tolong tanyakan ke dia di grosir, yang paling enak yang mana. Santai saja nadanya.'], j: ['ke', 'grosir', 'Bima bilang: "Yang Sekar. Yang lain cuma kenyang." Lalu dia pura-pura menghitung karung.'], a: ['Dia bilang begitu?', 'Oh. Oke. Aku mau menggoreng sesuatu yang tidak perlu digoreng.'], u: 35000 },
    { b: ['Besok warung ini umur sepuluh tahun. Aku mau masak ikan bakar untuk semua orang.', 'Carikan gurame. Yang besar sombongnya.'], j: ['ikan', 'gurame'], a: ['Ini dia. Malam ini kursinya kurang, tapi orangnya lengkap.', 'Bima datang bawa kue. Tulisannya "Selamat Ulang Tahu". Hurufnya kurang satu. Aku simpan kuenya.'], u: 90000, h: 'lampion' },
  ],
  jo: [
    { b: ['Aku kehilangan kunci dua belas. Tanpa itu aku cuma orang kotor biasa.', 'Terakhir kupakai di lapangan RT, betulkan ayunan. Bisa tolong lihat?'], j: ['ke', 'balai', 'Kuncinya ada di bawah ayunan. Seekor kodok duduk di atasnya seperti pemilik.'], a: ['Ketemu! Aku sempat curiga sama kodok.', 'Ternyata benar.'], u: 30000 },
    { b: ['Ada mobil tua di belakang bengkel. Punya mendiang guruku. Sudah delapan tahun diam.', 'Aku mau coba hidupkan. Bantu dorong ya?'], j: ['mini', 'dorong', 4], a: ['Hidup! Kamu dengar itu? Delapan tahun dia tidur.', 'Guruku dulu bilang, mesin itu cuma perlu ditemani.'], u: 50000 },
    { b: ['Istri guruku ulang tahun. Aku mau antar dia keliling pakai mobil itu.', 'Tapi joknya bau gudang. Bawakan dua deterjen, yang wangi.'], j: ['bawa', 'deterjen', 2], a: ['Dia menangis di kursi depan. Terus minta disetelkan lagu.', 'Radionya rusak. Jadi aku yang nyanyi. Dia menangis lagi.'], u: 80000, h: 'radio' },
  ],
  ratih: [
    { b: ['Nenek lagi merajut syal. Untuk siapa? Rahasia. Tapi orangnya sering lupa makan.', 'Bawakan roti satu, perut Nenek bunyi terus.'], j: ['bawa', 'roti', 1], a: ['Terima kasih, Nak. Duduk dulu. Nenek ceritakan waktu kota ini cuma punya satu lampu.', 'Lampunya itu sekarang jadi lampu depan tokomu.'], u: 25000 },
    { b: ['Dulu kakekmu, eh, suami Nenek, suka duduk di Telaga Teduh.', 'Nenek sudah tidak kuat jalan sejauh itu. Tolong lihatkan, bangkunya masih ada?'], j: ['ke', 'telaga', 'Bangkunya masih ada. Di sandarannya ada dua huruf yang diukir, sudah halus dimakan hujan. R dan S.'], a: ['Masih ada ya. Lega sekali rasanya.', 'S itu Sastro. Dia bilang mengukirnya supaya telaga tidak lupa kami.'], u: 40000 },
    { b: ['Nenek mau bikin acara kecil di rumah. Untuk mengenang Sastro.', 'Butuh teh empat botol. Nenek yang cerita, kalian yang mendengarkan.'], j: ['bawa', 'teh', 4], a: ['Semua datang. Bahkan yang tidak diundang. Itu yang paling lama pulang.', 'Syalnya sudah jadi. Ini, untukmu. Jangan lupa makan.'], u: 70000, h: 'monstera' },
  ],
  caca: [
    { b: ['Aku mau jadi detektif. Kasus pertama: siapa yang makan bekal Kak Dimas?', 'Cari petunjuk di ayunan taman. Aku tidak boleh ke sana, aku tersangka.'], j: ['ke', 'ayunan', 'Di bawah ayunan ada remah roti dan jejak kaki kecil. Empat kaki. Berbulu.'], a: ['Empat kaki berbulu. Berarti... Oyen!', 'Kasus ditutup. Aku tidak jadi dihukum.'], u: 15000 },
    { b: ['Kata guruku, kalau baca sepuluh buku dapat piagam. Aku baru baca dua, dan satu itu buku menu.', 'Bantu aku beli camilan belajar. Permen atau kerupuk. Kerupuk tiga!'], j: ['bawa', 'kriuk', 3], a: ['Halaman satu, krak. Halaman dua, krak.', 'Bukunya jadi ada bunyinya. Aku sudah tamat empat!'], u: 30000 },
    { b: ['Aku dapat piagamnya! Tapi di sekolah harus tampil. Aku mau nyanyi.', 'Latihan dulu ya, kamu yang tepuk tangan sesuai irama.'], j: ['mini', 'musik', 9], a: ['Kamu tepuk tangannya bagus. Aku nyanyinya... kata Bu Guru "berani".', 'Nanti kalau besar aku mau punya toko juga. Di sebelahmu. Jangan disaingi ya.'], u: 50000, h: 'balon' },
  ],
  boni: [
    { b: ['Aku mau bikin lukisan di busa kopi. Selama ini cuma beruang. Pelanggan minta kucing.', 'Bawakan susu dua, latihanku gagal terus.'], j: ['bawa', 'susu', 2], a: ['Lihat! Ini kucing. Oke, ini beruang yang telinganya lancip.', 'Pelanggannya bilang itu kelelawar. Dia tetap bayar.'], u: 30000 },
    { b: ['Ada pelanggan duduk di pojok tiap sore. Pesan dua cangkir, minum satu.', 'Hari ini dia tidak datang. Katanya suka lihat laut. Bisa tengok ke dermaga?'], j: ['ke', 'dermaga', 'Dia ada di ujung dermaga, bawa dua gelas kertas. "Istriku dulu pelaut," katanya. "Hari ini ulang tahunnya."'], a: ['Oh.', 'Besok cangkir keduanya gratis. Selamanya.'], u: 45000 },
    { b: ['Aku mau adakan malam musik kecil untuk bapak itu. Tapi pemain gitarnya batal.', 'Kamu bisa main? Asal iramanya pas, tidak ada yang akan tahu.'], j: ['mini', 'musik', 10], a: ['Dia mengetuk meja sampai lagu habis. Cangkir keduanya dia minum sendiri.', 'Katanya, "Yang ini dia pasti suka."'], u: 80000, h: 'kaktus' },
  ],
  bram: [
    { b: ['Sebagai ketua RT, saya punya masalah besar. Kentongan ronda hilang.', 'Terakhir dipinjam anak-anak di taman. Coba cek dekat air mancur.'], j: ['ke', 'taman', 'Kentongannya jadi rumah burung. Di dalamnya ada tiga telur kecil.'], a: ['Burung? Ya sudah. Kentongannya kita relakan.', 'Ronda malam ini pakai panci.'], u: 25000 },
    { b: ['Burungnya menetas! Saya sudah buat spanduk selamat datang. Warga bilang berlebihan.', 'Bawakan beras satu. Untuk pesta kecil. Burungnya tiga, tamunya empat puluh.'], j: ['bawa', 'beras', 1], a: ['Pesta paling ramai tahun ini. Burungnya tidur.', 'Saya beri nama Ketua, Sekretaris, dan Bendahara.'], u: 75000 },
    { b: ['Anak-anak burung itu besok belajar terbang. Saya tidak bisa tidur.', 'Temani saya bersihkan lapangan. Biar jatuhnya empuk. Kita adu tarik tambang dulu supaya kuat.'], j: ['mini', 'tambang', 1], a: ['Mereka terbang. Tiga-tiganya. Lurus ke atap tokomu.', 'Saya tidak menangis. Ini keringat mata.'], u: 90000, h: 'bangku' },
  ],
};
const KISAH_T = { grosir: () => Dunia.pintu('grosir', 1), balai: () => [22, 23.2], telaga: () => [-16, -126.6], ayunan: () => [-24.8, 24.4], dermaga: () => [119, 137], taman: () => [-21.6, 22.4] };
// ---------------------------------------------------------------- hiasan dan topi, dibeli dengan bintang
const HIAS = {
  kaktus: { n: 'Kaktus Pak RT', h: 2, k: 'Tidak perlu disiram. Cukup disapa. Pembeli +1%', arus: .01 }, balon: { n: 'Balon depan pintu', h: 3, k: 'Terlihat dari jauh. Pembeli +2%', arus: .02 }, bangku: { n: 'Bangku tunggu', h: 3, k: 'Yang menunggu akhirnya belanja. Pembeli +2%', arus: .02 }, monstera: { n: 'Tanaman besar', h: 3, k: 'Pembeli lebih sabar 6%', sabar: .06 }, lampion: { n: 'Lampu gantung', h: 4, k: 'Menyala kalau gelap. Pembeli +3%', arus: .03 }, radio: { n: 'Radio tua', h: 4, k: 'Antre sambil goyang. Lebih sabar 8%', sabar: .08 }, celengan: { n: 'Celengan tip', h: 5, k: 'Tip lebih sering', tip: .08 }, akuarium: { n: 'Akuarium', h: 6, k: 'Ikannya tidak dijual. Lebih sabar 10%', sabar: .10 }, kodok: { n: 'Patung kodok emas', h: 7, k: 'Katanya pembawa untung. Tip lebih sering, pembeli +2%', tip: .05, arus: .02 }, beruang: { n: 'Beruang raksasa', h: 9, k: 'Semua orang berhenti untuk foto. Pembeli +5%', arus: .05 },
};
const TOPI = { ultah: { n: 'Topi ulang tahun', h: 2, k: 'Hari ini bukan ulang tahunmu. Tidak apa-apa.' }, caping: { n: 'Caping', h: 3, k: 'Adem, lebar, dan bisa jadi payung.' }, koki: { n: 'Topi koki', h: 3, k: 'Untuk yang jual mi.' }, kucing: { n: 'Telinga Oyen', h: 5, k: 'Oyen menatapmu dengan hormat.' }, toga: { n: 'Toga pinjaman', h: 6, k: 'Milik Gita. Dia tahu.' }, mahkota: { n: 'Mahkota juragan', h: 10, k: 'Berat. Seperti tanggung jawab.' } };
if (typeof module !== 'undefined') module.exports = { AHLI, butuhXP, GELAR_T, TANTANG, HARAPAN, SAINGAN, TRIK, TEKA, PANTUN, ALASAN, JAKET, NYASAR, KARTU_D, MALING_AKHIR, KISAH, KISAH_T, HIAS, TOPI };
