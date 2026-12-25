// Petarung, jurus, dan kalimatnya. Semua tokoh, nama jurus, dan jalan ceritanya karangan sendiri.
'use strict';
// jurus.jenis: peluru, gelombang, terjang, ledak, semprot, tarik, muncul. Satuan jarak meter, waktu dalam ketukan 1/60 detik.
const PETARUNG = {
  sekar: { nama: 'Sekar', sebut: 'Pelayan Warung Senja', gaya: 'senjata', senjata: 'nampan', warna: [1, .55, .18], kuat: 1, cepat: 1.06, lempar: 'piring',
    jurus: { nama: 'Piring Terbang', jenis: 'peluru', benda: 'piring', n: 3, sela: 7, dmg: 36, v: 15, r: .5, belok: 1.6, lebar: .22 }, pamungkas: { nama: 'Menu Lengkap', T: 400 },
    masuk: 'Pesananmu satu porsi kalah, ya? Siap.', menang: 'Selamat menikmati! Eh, maksudku, selamat pulang.', kalah: 'Nampannya penyok. Aku juga.' },
  bima: { nama: 'Bima', sebut: 'Juru masak', gaya: 'senjata', senjata: 'wajan', warna: [1, .32, .08], kuat: 1.08, cepat: .98, lempar: 'telurceplok',
    jurus: { nama: 'Wajan Api', jenis: 'semprot', n: 6, sela: 6, dmg: 18, r: 4.2, lebar: .55 }, pamungkas: { nama: 'Api Besar', T: 400 },
    masuk: 'Api kecil dulu. Besarnya nanti.', menang: 'Matang sempurna.', kalah: 'Gosong. Akunya yang gosong.' },
  dimas: { nama: 'Dimas', sebut: 'Juragan muda', gaya: 'tangan', warna: [.22, .52, 1], kuat: 1, cepat: 1, lempar: 'koin',
    jurus: { nama: 'Awan Mega Mendung', jenis: 'gelombang', benda: 'awan', n: 3, dmg: 41, v: 10.5, r: 1.15, umur: 62, angkat: 6 }, pamungkas: { nama: 'Rapat Dibatalkan', T: 400 },
    masuk: 'Aku batalkan tiga rapat untuk ini.', menang: 'Sebelas menit tanpa HP, dan aku menang. Hari terbaik.', kalah: 'Tolong jadwalkan ulang. Minggu depan?' },
  laras: { nama: 'Laras', sebut: 'Pemilik toko batik', gaya: 'senjata', senjata: 'kipaslaras', warna: [1, .22, .55], kuat: 1.02, cepat: 1.03, lempar: 'bintang',
    jurus: { nama: 'Angin Toko', jenis: 'gelombang', benda: 'pusaran', n: 5, dmg: 26, v: 7.6, r: 1.2, umur: 95, belok: 1.1, angkat: 7 }, pamungkas: { nama: 'Cap Terakhir', T: 400 },
    masuk: 'Kain ini tiga bulan buatnya. Jangan sampai sobek.', menang: 'Sabar itu senjata juga. Kipasnya cuma bonus.', kalah: 'Untung kainnya tidak apa-apa.' },
  bram: { nama: 'Om Bram', sebut: 'Kapten pensiun', gaya: 'berat', senjata: 'jangkar', warna: [.10, .62, .70], kuat: 1.16, cepat: .90, lempar: 'kelapa',
    jurus: { nama: 'Lempar Sauh', jenis: 'tarik', benda: 'jangkar', dmg: 100, v: 21, r: .75, umur: 34 }, pamungkas: { nama: 'Pinisi Lewat', T: 410 },
    masuk: 'Tiga puluh tahun melaut. Kamu ombak yang kecil.', menang: 'Berlabuh dengan selamat!', kalah: 'Kapten yang baik tahu kapan karam.' },
  nala: { nama: 'Nala', sebut: 'Kurir kilat', gaya: 'tendang', warna: [1, .84, .12], kuat: 1.02, cepat: 1.16, lempar: 'paket',
    jurus: { nama: 'Kilat Satu Menit', jenis: 'terjang', n: 4, dmg: 34, v: 27, r: 1.25, umur: 44, zigzag: 1 }, pamungkas: { nama: 'Empat Puluh Dua Paket', T: 400 },
    masuk: 'Aku punya enam menit. Kamu cukup dua.', menang: 'Paket terkirim! Tanda tangan di sini.', kalah: 'Waduh, alamatnya salah.' },
  jo: { nama: 'Bang Jo', sebut: 'Nelayan', gaya: 'berat', senjata: 'dayung', warna: [.12, .72, .92], kuat: 1.11, cepat: .93, lempar: 'ikan',
    jurus: { nama: 'Ombak Dayung', jenis: 'gelombang', benda: 'ombak', n: 2, dmg: 52, v: 11.5, r: 1.5, umur: 58, angkat: 8 }, pamungkas: { nama: 'Tangkapan Terbesar', T: 400 },
    masuk: 'Tangkapanku pagi ini banyak. Kamu yang terakhir.', menang: 'Dapat! Yang ini tidak kulepas.', kalah: 'Yang besar selalu lolos.' },
  caca: { nama: 'Caca', sebut: 'Kelas dua SD', gaya: 'tangan', warna: [1, .78, .28], kuat: .88, cepat: 1.12, lempar: 'bintang',
    jurus: { nama: 'Bintang dari Bu Guru', jenis: 'peluru', benda: 'bintang', n: 5, sela: 5, dmg: 22, v: 14, r: .48, belok: 2.0, lebar: .34 }, pamungkas: { nama: 'Nilai Seratus', T: 390 },
    masuk: 'Mama bilang boleh, asal pulang sebelum gelap!', menang: 'Yes! Besok aku cerita ke Bu Guru!', kalah: 'Aku nggak nangis. Ini keringat mata.' },
  rani: { nama: 'Dokter Rani', sebut: 'Dokter jaga IGD', gaya: 'tangan', senjata: 'padel', dua: 1, warna: [.20, .95, .78], kuat: 1.03, cepat: 1, lempar: 'plester',
    jurus: { nama: 'Semua Minggir', jenis: 'ledak', dmg: 98, r: 3.3, angkat: 6 }, pamungkas: { nama: 'Dua Ratus Joule', T: 400 },
    masuk: 'Aku baru lepas jaga. Jadi tolong cepat.', menang: 'Tanda vital stabil. Kamu boleh pulang.', kalah: 'Akhirnya. Bisa tidur.' },
  biru: { nama: 'Dokter Biru', sebut: 'Dokter jaga, bawa pedang', gaya: 'pedang', senjata: 'pedangbiru', warna: [.20, .42, 1], kuat: 1.02, cepat: 1.05, lempar: 'sabitkecil',
    jurus: { nama: 'Potong Antrean', jenis: 'terjang', n: 1, dmg: 108, v: 34, r: 1.35, umur: 17 }, pamungkas: { nama: 'Seribu Tebasan, Satu Antrean', T: 400 },
    masuk: 'Pedangku tidak suka menunggu. Aku juga.', menang: 'Berikutnya. Nomor antrean selanjutnya.', kalah: 'Oke. Aku antre dari belakang.' },
  doksen: { nama: 'Dok Senja', sebut: 'Dokter muda, laporannya menumpuk', gaya: 'senjata', senjata: 'mapkerja', warna: [1, .50, .26], kuat: 1.06, cepat: 1.02, lempar: 'kertas',
    jurus: { nama: 'Lembar Revisi', jenis: 'peluru', benda: 'kertas', n: 7, sela: 4, dmg: 22, v: 14, r: .45, belok: 2.2, lebar: .42 }, pamungkas: { nama: 'Revisi Terakhir', T: 410 },
    masuk: 'Sebentar, kameraku masih menyala. Oke, mati.', menang: 'Selesai! Tinggal laporannya yang belum.', kalah: 'Izin bertanya, Dok. Kenapa sakit sekali?' },
  bulan: { nama: 'Dokter Bulan', sebut: 'Dokter bedah, jaga malam', gaya: 'pedang', senjata: 'pedangbulan', warna: [.72, .66, 1], kuat: 1, cepat: 1, lempar: 'sabitkecil',
    jurus: { nama: 'Sabit Malam', jenis: 'gelombang', benda: 'sabit', n: 1, dmg: 102, v: 19, r: 1.25, umur: 42, angkat: 5 }, pamungkas: { nama: 'Jaga Malam', T: 400 },
    masuk: 'Aku tidak marah. Mataku memang begini.', menang: 'Sayatan bersih. Cepat sembuh.', kalah: 'Hm. Aku butuh yang manis.' },
  asmara: { nama: 'Asmara', sebut: 'Bersayap, gampang tersesat', gaya: 'tendang', warna: [1, .42, .62], kuat: .94, cepat: 1.08, lempar: 'panah',
    jurus: { nama: 'Panah Salah Alamat', jenis: 'peluru', benda: 'panah', n: 3, sela: 9, dmg: 38, v: 16, r: .5, belok: 5.0, lebar: .5 }, pamungkas: { nama: 'Hujan Panah Hati', T: 400 },
    masuk: 'Ini lantai berapa? Oh, lantai pertarungan.', menang: 'Jangan sedih. Nanti kucarikan pasangan.', kalah: 'Aku salah arah lagi, ya?' },
  boni: { nama: 'Boni', sebut: 'Boneka dokter muda', gaya: 'tangan', warna: [.42, .86, .60], kuat: 1, cepat: 1.06, lempar: 'kapas',
    jurus: { nama: 'Boni Menggelinding', jenis: 'terjang', n: 3, dmg: 36, v: 12.5, r: 1.6, umur: 62, besar: 2.2 }, pamungkas: { nama: 'Boni Raksasa', T: 400 },
    masuk: 'Badanku kecil, tapi isinya padat.', menang: 'Tolong tepuk-tepuk aku. Sambil dipuji.', kalah: 'Jahitanku lepas satu. Cuma satu.' },
  silang: { nama: 'Silang', sebut: 'Senyumnya tidak bisa berhenti', gaya: 'tangan', warna: [.86, .86, .90], gelap: 1, kuat: 1.04, cepat: 1.04, lempar: 'bulus',
    jurus: { nama: 'Bulu Bisu', jenis: 'muncul', n: 5, dmg: 21, r: 2.0 }, pamungkas: { nama: 'Dunia Hitam Putih', T: 410 },
    masuk: 'Aku sedang serius. Iya, ini wajah seriusku.', menang: 'Sekarang aku senang. Bedanya di bahu.', kalah: 'Sedih sekali. Kelihatan, kan?' },
  ratih: { nama: 'Nenek Ratih', sebut: 'Juara bertahan', gaya: 'senjata', senjata: 'sandal', warna: [.80, .40, 1], kuat: 1.26, cepat: 1.06, lempar: 'sandal', kunci: 1,
    jurus: { nama: 'Sandal Bumerang', jenis: 'peluru', benda: 'sandal', n: 2, sela: 12, dmg: 58, v: 16, r: .62, belok: 5.5, lebar: .55 }, pamungkas: { nama: 'Sandal Nenek', T: 400 },
    masuk: 'Pelan saja, Nak. Nenek sudah pemanasan dari pagi.', menang: 'Sudah makan belum? Sini, makan dulu.', kalah: 'Nah, begitu. Akhirnya ada yang bisa.' },
};
const URUT = Object.keys(PETARUNG);
// gerakan dasar: d lama, k saat kena, j jangkauan, g kerusakan, dor dorongan, ang angkatan, st lama lawan goyah, b mulai boleh disambung, m langkah maju
const G_ = (d, k, j, g, o = {}) => ({ d, k: Array.isArray(k) ? k : [k], j, g, dor: 2.2, ang: 0, st: 24, b: k instanceof Array ? k[k.length - 1] + 6 : k + 6, m: 1, jn: 'ringan', ...o });
const GERAK_DASAR = {
  tangan: { d1: G_(22, 6, 1.5, 28), d2: G_(23, 6, 1.5, 28), d3: G_(27, 9, 1.6, 34, { dor: 2.6 }), d4: G_(46, 14, 1.8, 58, { dor: 11, ang: 4.6, st: 60, jn: 'berat', m: 1.4 }), atas: G_(40, 11, 1.6, 40, { dor: 1.2, ang: 10.6, st: 64, jn: 'angkat', b: 15 }), bawah: G_(38, 11, 1.8, 38, { dor: 2, ang: 5, st: 50, jn: 'sapu', jg: 44 }) },
  tendang: { d1: G_(20, 6, 1.6, 26), d2: G_(22, 6, 1.6, 27), d3: G_(28, [7, 13], 1.7, 18), d4: G_(46, 13, 1.9, 56, { dor: 11.5, ang: 4.4, st: 60, jn: 'berat', m: 1.5 }), atas: G_(40, 10, 1.7, 40, { dor: 1.2, ang: 10.8, st: 64, jn: 'angkat', b: 14 }), bawah: G_(36, 10, 1.9, 36, { dor: 2, ang: 5, st: 50, jn: 'sapu', jg: 44 }) },
  senjata: { d1: G_(24, 8, 1.7, 30), d2: G_(24, 7, 1.7, 30), d3: G_(30, 10, 1.8, 36, { dor: 2.6 }), d4: G_(48, 16, 2.0, 60, { dor: 11, ang: 4.6, st: 60, jn: 'berat', m: 1.4 }), atas: G_(42, 12, 1.8, 42, { dor: 1.2, ang: 10.5, st: 64, jn: 'angkat', b: 16 }), bawah: G_(38, 11, 1.9, 38, { dor: 2, ang: 5, st: 50, jn: 'sapu', jg: 44 }) },
  pedang: { d1: G_(23, 7, 1.95, 29), d2: G_(23, 7, 1.95, 29), d3: G_(30, [8, 14], 2.0, 19), d4: G_(48, 16, 2.25, 60, { dor: 11, ang: 4.4, st: 60, jn: 'berat', m: 1.6 }), atas: G_(42, 12, 2.0, 41, { dor: 1.2, ang: 10.6, st: 64, jn: 'angkat', b: 16 }), bawah: G_(38, 11, 2.1, 37, { dor: 2, ang: 5, st: 50, jn: 'sapu', jg: 44 }) },
  berat: { d1: G_(30, 11, 2.0, 40, { dor: 3 }), d2: G_(30, 10, 2.0, 40, { dor: 3 }), d3: G_(36, 13, 2.1, 46, { dor: 3.2 }), d4: G_(56, 21, 2.3, 74, { dor: 12.5, ang: 5, st: 64, jn: 'berat', m: 1.4 }), atas: G_(46, 14, 2.0, 50, { dor: 1.2, ang: 10.8, st: 66, jn: 'angkat', b: 19 }), bawah: G_(44, 15, 2.2, 46, { dor: 2.2, ang: 5, st: 52, jn: 'sapu', jg: 56 }) },
};
for (const k in GERAK_DASAR) Object.assign(GERAK_DASAR[k], { u1: G_(20, 6, 1.9, 26, { ang: 3.4, dor: .8, st: 44 }), u2: G_(20, 6, 1.9, 26, { ang: 3.4, dor: .8, st: 44 }), u3: G_(34, 10, 2.0, 46, { ang: -15, dor: 4, st: 60, jn: 'banting' }), sergap: G_(34, 5, 1.7, 40, { dor: 5, ang: 3, st: 40, jn: 'berat', m: .6 }), lempar: G_(28, 9, 0, 17, { jn: 'lempar', b: 18 }) });
const ARENA = { panggung: { nama: 'Panggung Dermaga', waktu: 'Senja' }, atap: { nama: 'Atap Rumah Sakit', waktu: 'Malam' }, candi: { nama: 'Pelataran Candi', waktu: 'Siang' } };
const TINGKAT = ['Santai', 'Biasa', 'Susah', 'Nekat'];
if (typeof module !== 'undefined') module.exports = { PETARUNG, URUT, GERAK_DASAR, ARENA, TINGKAT };
