# Fun Web

Enam belas game dalam satu tautan: https://aghzt.github.io/Fun-web/. Dibuat dengan HTML + JavaScript biasa (tanpa install apa pun).

## Isi sekarang

- `index.html` — halaman utama berisi semua game, dari dunia yang paling terang sampai yang paling gelap.
  - Kemajuan tiap game (level, malam, akhir cerita) dibaca langsung dari simpanan game itu di browser.
  - Menambah game: buat potretnya di `seni/`, salin satu blok `<a class="dunia">`, lalu tambah satu baris di `MAJU`.
  - `sw.js` menyimpan halaman utama dan Pulau Langit sejak awal. Game lain tersimpan sesudah dibuka, jadi bisa dimainkan tanpa internet.
- `wiraswasta/`: game **Wiraswasta**, hidup sebagai pemilik minimarket kecil di Kota Senja (https://aghzt.github.io/Fun-web/wiraswasta/). Kotanya sekitar 400 x 340 meter: pusat kota, stasiun dengan kereta dan palang, kampus, telaga, pantai, pelabuhan, dan pasar malam. Bisa beli motor, ikut ujian SIM, lalu narik ojol; menyewa perahu untuk memancing di laut lepas; dan membuka cabang toko.
  - Kota 3D dengan kamera ala Pulang Kampung: ruko, kompleks, taman, pasar grosir, empang, sungai, lalu lintas yang patuh lampu merah, siang dan malam, hujan.
  - Toko empat tahap. Pembeli berkeliling rak, antre, lalu dilayani: angkat barang satu per satu, lewatkan di kaca pemindai, taruh di kantong, lalu hitung sendiri kembaliannya dan ambil dari laci uang. Tingkat latihan hitungnya bisa diatur di menu Jeda. Bisa kulakan lewat HP, atur harga, dan menerima karyawan.
  - Enam kerja sampingan (angkat karung, laundry, potong rumput, antar paket, jaga parkir, cuci motor) dan memancing 11 macam tangkapan.
  - Cerita 25 hari: Gita kuliah arsitektur di kota lain dan mengirim pesan. Delapan semester harus dibayar, rancangannya dipakai untuk merenovasi toko, dan ceritanya berakhir di hari wisuda. Terlambat membayar tidak membuat kalah.
  - Tiap hari berbeda. Ada 16 macam hari: lomba kampung (balap karung, makan kerupuk, tarik tambang), pawai, jalan tergenang, listrik padam, kabut, hari bebas kendaraan, syuting, hujan bintang, dan lainnya. Tiga tantangan baru tiap pagi.
  - Sepuluh kejutan di jalan (mengejar pencopet, menangkap ayam, layangan putus, tebak gelas, dan lainnya) dan sembilan pembeli istimewa di kasir (menawar, berutang, bayar recehan, lupa nama barang, berpantun, uang mainan palsu).
  - Naik tingkat berarti memilih satu dari tiga keahlian. Ada toko saingan yang dihitung tiap minggu, 18 bab kisah warga, serta hiasan toko dan topi yang dibeli dengan bintang.
  - **Jalan Gelap**: copet, begal pakai pisang, kurir koper, kebun terlarang, bobol rumah, dan barang tiruan. Uangnya panas dan harus dicuci lewat kasir. Patroli punya sorotan di tanah, bisa mengejar jalan kaki atau naik motor, lalu ada sidang, denda, sel beberapa hari, catatan kriminal, koran, dan kabar ke Gita. Bisa menyerahkan diri atau membantu polisi menangkap bandarnya. Semua karangan, dan bisa dihilangkan lewat menu Jeda.
  - 15 tetangga dengan jadwal, permintaan, dan hadiah persahabatan. Kemajuan tersimpan otomatis. Cara membuat ulang ada di `wiraswasta/sumber/BACA.md`.
- `kasir/`: game **Kasir Senja**, jadi kasir minimarket Toko Lentera (https://aghzt.github.io/Fun-web/kasir/).
  - Seret barang lewat kaca pemindai lalu lepas di kantong, dalam satu gerakan. Yang berat dulu, yang gampang remuk terakhir.
  - Buah ditimbang dan dipilih gambarnya, kopi diisi sampai garis, bakpao diambil dari pengukus.
  - Bayar tunai memakai laci uang 3D (delapan pecahan, uang rancangan sendiri), atau memindai kode di HP pelanggan.
  - 19 warga dari game Senja lain jadi pelanggan. Sebelas giliran cerita, tiap giliran menyalakan satu huruf papan neon TOKO LENTERA, lalu giliran bebas tanpa akhir.
  - Tidak ada kalah. Jam ramai dan menghitung kembalian sendiri bisa dinyalakan di Setelan untuk yang mau lebih menantang.
  - Upah dipakai untuk 10 hiasan toko, dan tiap warga punya stiker. Kemajuan tersimpan tiap satu pelanggan selesai.
  - Bab **Warung Kampung**: punya warung sendiri di tepi laut. Tiap hari ada pagi, siang, dan sore untuk jaga warung, mancing di dermaga, atau kerja tukang (mengecat, memaku, menggergaji). Malamnya Dimas, anak yang tinggal di kota, mengirim pesan dan selalu butuh uang. Ada kulakan, buku utang warga, dan sepuluh kiriman sampai cerita tamat, lalu bisa lanjut bebas.
  - 45 barang dengan merek karangan, tokonya, dan uangnya dibuat dari kode di browser. Cara membuat ulang ada di `kasir/sumber/BACA.md`.
- `pulau-langit/` — game **Pulau Langit**, RPG aksi pixel art (semua gambar dibuat dengan kode)
  (https://aghzt.github.io/Fun-web/pulau-langit/):
  - **Bab 1 (cerita reinkarnasi):** pekerja kantoran terbangun sebagai penyihir di dunia langit,
    dipanggil oleh Nirmala, sang Paus Agung. Pulau-pulau di sekitarnya dikuasai Kabut Kelam.
  - **Pahlawan:** bermantel panjang hitam berdasi merah, memakai payung hitam tertutup sebagai tongkat sihir,
    dan kepalanya hitam pekat diselimuti api hitam yang bergoyang serta asap yang terus naik.
    Saat Langkah Angin, ia meninggalkan bayangan asap.
  - **Dunia terbuka:** Pulau Rumah di tengah, jembatan awan ke Hutan Jamur, Padang Kristal,
    Reruntuhan Bintang, Sarang Kabut (bos Raksasa Kabut), dan kota **Cakrawala** di selatan.
  - **Cakrawala, kota masa depan:** gedung kaca, mobil terbang, drone, hologram paus, dan warga tujuh ras
    (manusia, elf, dwarf, beastkin, robot, peri, naga) yang berjalan-jalan dan bisa diajak bicara.
    Ada toko (Bengkel Brakka, Apotek Daun Perak, Sate Awan Bang Jaka) dan misi sampingan
    (drone Uki yang hilang, perburuan kabut Kirana). Kota ini zona aman.
  - **Pulau liar (peta lebih luas):** empat pulau baru di balik pulau-pulau lama, masing-masing dijaga satu penjaga kuat:
    Ngarai Batu Tua (Golem Batu Tua, Lv 3–5, di timur Cakrawala), Gunung Bara (Salamander Bara, Lv 4–6, di balik Hutan Jamur),
    Tundra Beku (Serigala Es, Lv 5–7, di balik Padang Kristal), Dataran Badai (Elang Petir, Lv 6–8, di balik Reruntuhan Bintang).
    Penjaga memberi tanda merah di tanah sebelum menyerang, dan muncul lagi beberapa menit setelah dikalahkan.
  - **Cermin Jiwa:** setiap penjaga kuat (termasuk Raksasa Kabut) meninggalkan jiwa yang bisa disalin menjadi skill baru:
    Kulit Batu (perisai), Napas Api (semburan membakar), Tombak Es (menembus & memperlambat),
    Rantai Petir (melompat ke beberapa musuh), Cincin Kabut (12 peluru melingkar).
    Dua skill bisa dipasang di slot; semua jiwa yang tersimpan tetap memberi sifat pasif (HP, MP, serangan, kecepatan, tahan pukul).
    Kalahkan penjaga yang sama lagi untuk menaikkan tingkat skill (sampai Tk 3, +25% per tingkat).
  - **Warga Pulau Rumah:** penghuni kotamu sendiri juga dari berbagai ras dan bisa diajak bicara.
  - **Pertarungan real-time:** Bola Cahaya, Hembusan Angin, Langkah Angin, Hujan Bintang, ramuan,
    level, EXP, peti harta, jendela status dengan peta.
  - **Mode bangun kota** (tombol palu): Rumah Jamur, Pohon Cahaya, Kebun Bulan, Jalan Batu, Kolam Bintang,
    Menara Penyihir, Lonceng Angin, 9 misi. Kota membuat pahlawan lebih kuat:
    Menara membuka Hujan Bintang dan menambah MP, Kebun Bulan menambah ramuan,
    pulau yang dimurnikan menaikkan pendapatan kota 10%.
  - Siang/malam dengan aurora, lentera dan kunang-kunang. Progres tersimpan otomatis.
  - **Musik dan efek suara** dibuat langsung dengan Web Audio (tanpa file lagu): lagu berbeda untuk
    prolog, Pulau Rumah, penjelajahan, pulau berkabut, Cakrawala, dan pertarungan bos.
  - Tombol **layar penuh**, tombol suara, dan menu pengaturan (volume musik/efek, siang/malam, zoom, mulai ulang).
- File Pulau Langit: `js/gambar.js` (palet & sprite kota), `js/sprite-rpg.js` (sprite RPG), `js/sprite-warga.js` (sprite Cakrawala & warga),
  `js/suara.js` (musik & efek suara), `js/kota.js` (kota), `js/dunia.js` (pulau & jembatan),
  `js/rpg.js` (pertarungan & cerita), `js/sprite-liar.js` (sprite pulau liar & penjaga), `js/jiwa.js` (Cermin Jiwa & AI penjaga),
  `js/warga.js` (warga, toko, misi sampingan), `js/main.js` (layar, input, gambar).
- `fonts/` — huruf pixel Pixelify Sans (lisensi OFL, lihat `fonts/OFL-pixelify-sans.txt`).
  Unbounded dan Atkinson Hyperlegible Next dipakai di `tubuh/`, Bungee dan VT323 di `wiraswasta/`, Big Shoulders, IBM Plex Sans Condensed, dan Kalam di `igd/`, Londrina Solid dan Karla di `pulang-kampung/`, Protest Strike di `tarung/` dan `balap-senja/`, Federo, Alegreya, Alegreya Sans, dan Patrick Hand di `manusia-kaca/`, B612 dan Kalam di `meja-operasi/`, Antonio, Literata, Patrick Hand, dan Special Elite (Apache 2.0) di `kos/`, Bowlby One, Barlow Semi Condensed (juga di `balap-senja/`), dan VT323 di `drone/`, serta Shrikhand di `warung/` (selebihnya OFL, lihat `fonts/OFL-*.txt`).

- `style-preview.html` — perbandingan 6 gaya art dengan peta kota yang sama:
  1. Isometrik Cozy
  2. Pixel Art (dipilih)
  3. Flat Top-down
  4. Low-poly 3D (bisa diputar dengan digeser)
  5. Sketsa / Buku Cerita
  6. Neon / Cyber

- `bajak-laut/gaya.html` — pratinjau gaya art untuk game berikutnya (bajak laut di dunia sihir):
  Pixel Art, Kartun Cerah, Peta Harta Karun, dan Low-poly 3D, dengan adegan yang sama.
- `bajak-laut/` — **Layar Sihir**, prototipe game bajak laut 3D bergaya cat air
  (https://aghzt.github.io/Fun-web/bajak-laut/). Berlayar bebas di laut terbuka dengan 6 pulau + 1 pulau melayang.
  - Mesin 3D sendiri pakai WebGL2 (tanpa library): ombak Gerstner, bayangan, buih pantai & jejak kapal.
  - Efek cat air: kertas bertekstur, pigmen menumpuk di tepi, rembesan basah, goyangan tangan, garis pensil tipis.
  - Kontrol: **W/S** naik/turun layar, **A/D** kemudi, **Spasi** jangkar, seret mouse untuk putar kamera, scroll untuk zoom, **M** untuk peta.
    Di HP: joystick kiri untuk arah, tombol ▲▼ untuk layar, seret layar untuk putar kamera, cubit untuk zoom.
  - File: `js/inti.js` (matematika, noise, jaring), `js/shader.js` (GLSL), `js/dunia.js` (pulau & isi),
    `js/kapal.js` (kapal & fisika), `js/main.js` (kamera, gambar, HUD).
- `benteng/` — **Benteng Arkana**, game membangun & mempertahankan benteng versi moderen + sihir
  (https://aghzt.github.io/Fun-web/benteng/).
  - Siklus hari 6 menit: **fajar** dan **senja** dengan cahaya keemasan, **siang** bergaya Diorama Realis,
    **malam** bergaya Neon Arkana (jendela & rune menyala, garis tepi neon).
  - Ekonomi: rumah, ladang (hampir berhenti di malam hari), rumah kaca, tambang besi, sumur mana (lebih deras di malam hari),
    turbin, pasar, taman, lampu rune. Pajak, jatah makan, dan semangat warga.
  - Pertahanan: seret garis tembok, gerbang energi, menara rune, menara railgun, kubah perisai.
  - Kampanye 6 istana. Tiap kapten yang kalah menyerahkan sihirnya lewat Cermin Jiwa, dan 3 pasukan khasnya bisa kamu latih.
    Kemajuan tersimpan di browser.
  - Kontrol PC: klik pilih, seret kotak, klik kanan perintah, roda zoom, seret kanan putar, WASD/panah geser,
    Q/E putar, Spasi jeda, F semua pasukan, K kapten, H istana, L layar penuh, 1–7 sihir.
    Di HP: geser satu jari, cubit/putar dua jari, ketuk pasukan lalu ketuk tujuan, tombol ⬚ untuk pilih area.
  - Layar penuh: tombol ⛶ di bar atas, di layar awal, atau di menu jeda. Di iPhone (Safari belum mendukung
    layar penuh untuk halaman web) pakai Bagikan → Tambahkan ke Layar Utama, lalu buka dari ikonnya.
  - File game: `index.html`, `js/waktu.js` (siang–malam), `js/peta.js` (peta, grid, A*), `js/aturan.js` (data bangunan,
    pasukan, sihir, kampanye), `js/bangunan.js` (model bangunan & tembok), `js/logika.js` (simulasi), `js/main.js`
    (gambar, kamera, kendali, HUD).
- `tubuh/` — **Imun War**, game strategi memimpin sel imun
  (https://aghzt.github.io/Fun-web/tubuh/).
  - 8 preparat, tiap kuman menyerang sesuai mekanisme aslinya: *S. aureus* membungkus diri dengan fibrin, influenza membajak
    epitel, pneumokokus berkapsul dan alveolus terisi cairan, TB hidup di dalam makrofag, dengue memakai antibodi lama (ADE),
    malaria pecah serentak dari eritrosit, sepsis lewat LPS dan tekanan darah, kanker membuang MHC-I dan menekan sel T.
  - Radang adalah pedang bermata dua: sedang mempercepat bantuan, terlalu tinggi jadi badai sitokin yang merusak jaringan sendiri.
  - Imunitas adaptif (sel B, CD4, CD8) terbuka setelah sel dendritik membawa 2 contoh antigen ke kelenjar limfe.
    Mengulang preparat yang sudah menang memakai sel memori, jadi langsung terbuka.
  - Tiap level diwarnai seperti preparat asli: hematoksilin-eosin, imunofluoresensi, Gram, Ziehl–Neelsen, TEM, Giemsa.
  - Ada ensiklopedia, peningkatan permanen (Sumsum tulang), mode virulensi tinggi, musik, dan layar penuh.
  - Kontrol HP: ketuk kartu lalu ketuk jaringan (atau seret kartunya), ketuk jaringan kosong untuk sinyal kemokin, ketuk sel untuk
    memilih, geser satu jari, cubit untuk zoom. PC: sama dengan mouse, 1–8 sel, Q–Y respons, Spasi jeda, X kecepatan, L layar penuh.
  - Logo: `logo.svg` (maskot + tulisan), `maskot.svg` (maskot saja), `bagikan.jpg` (gambar pratinjau tautan).
  - File: `js/data.js` (sel, kuman, terapi), `js/level.js` (bentuk jaringan, gelombang, teks penyakit), `js/simulasi.js` (simulasi
    tanpa DOM, bisa dites di Node), `js/gambar.js` (WebGL2), `js/suara.js` (musik & efek), `js/main.js` (kamera, kontrol, HUD, menu).
  - Mekanismenya mengikuti imunologi asli, tapi waktu, ukuran, dan angkanya disederhanakan. Bukan pedoman medis.
- `igd/` — **IGD Malam Ini**, game simulasi dokter jaga malam
  (https://aghzt.github.io/Fun-web/igd/).
  - Panggung 3D: ruang IGD dengan cahaya yang dipanggang di Blender, 20 model orang berproporsi asli, dan perawat yang berjalan
    ke ranjang saat mengerjakan terapi. Digambar mesin WebGL2 sendiri, tanpa library. Tampilannya dirancang untuk HP tegak, dan
    tetap bisa dipakai rebah atau di PC.
  - Dokter jaganya punya sosok sendiri: rambut pirang, jas bertudung, scrub hijau, stetoskop, dan katana. Dia muncul di layar awal,
    triase, samping ranjang, kode biru, laporan pagi, dan rapor. Desainnya mengacu pada ilustrasi WASABEEMOCHI.
  - Gambar HDR dengan pascaproses sendiri: bayangan celah (SSAO), pantulan lantai (SSR), fokus lensa, pendar lampu, dan pewarnaan
    film. Di luar kaca ada kota malam hujan, ambulans, kilat, dan fajar saat laporan pagi. Mutunya turun sendiri di HP yang
    keberatan, dan bisa dipilih manual (Otomatis, Tinggi, Hemat).
  - Tubuh yang punya berat: baju, kerudung, dan rambut panjang tiap orang disimulasikan jatuh karena gravitasi (versi tegak dan
    versi berbaring), bantal ambles di bawah kepala, dan kain berayun saat badan bergerak.
  - Pasien yang hidup: napas sampai ke bahu, nyeri datang bergelombang, batuk, menyeka keringat, menggaruk ruam, menutup mata
    karena silau, melirik dokter, dan bereaksi saat bagian yang sakit diperiksa. Langkah kaki dokter dan perawat menapak.
  - 100 kasus dalam 6 stase: IGD Umum, Penyakit Dalam, Bedah & Trauma, Anak, Kebidanan, dan Jantung-Paru-Saraf. Tanda klinis muncul di badan pasien (pucat, sianosis, kuning, wajah mencong, pupil tidak sama besar, urtikaria,
    petekie, luka bakar, kejang) dan memudar kalau terapinya benar. Alat yang dipasang ikut kelihatan: sungkup, pipa napas,
    infus, kantong darah, WSD, kolar, bidai.
  - 33 pemeriksaan penunjang: lab dipecah per panel, EKG 12 sadapan, rontgen, CT, USG, dan ekokardiografi. Gambarnya dihitung dari
    lapisan kepadatan jaringan, bukan foto.
  - 84 obat dan tindakan dalam 9 kelompok, bisa dicari, masing-masing dengan cara kerjanya. Beberapa tindakan (dekompresi jarum,
    WSD, adrenalin, perikardiosentesis) meminta pemain memilih titik di badan pasien.
  - Alur: triase merah/kuning/hijau, tanya, periksa, penunjang, terapi, diagnosis, lalu tujuan perawatan. Pasien memburuk
    sendiri kalau dibiarkan. Terapi yang salah memperburuk pasien dan dijelaskan alasannya.
  - Kode biru: tekan dada 100–120 kali per menit, lalu pilih kejut atau adrenalin sesuai iramanya.
  - Laporan pagi: konsulen bertanya soal mekanisme penyakit, lalu ada rapor. Buku saku berisi kasus dan daftar obat.
  - 24 malam (IGD Umum 9, stase lain masing-masing 3) + Jaga Bebas, tiga kecepatan waktu, tutorial di malam pertama. Kemajuan tersimpan di browser.
  - File: `js/kasus.js`, `js/kasus2.js`, `js/kasus3.js` (kasus, stase, teks medis), `js/logika.js` (simulasi tanpa DOM), `js/citra.js` (EKG dan
    pencitraan), `js/tiga.js` (mesin 3D), `js/pasca.js` (pascaproses), `js/gerak.js` (gerak hidup), `js/adegan.js` (siapa di mana, pose, alat, kamera), `js/dekal.js` (poster dinding),
    `js/suara.js`, `js/main.js`. Isinya disederhanakan, tanpa dosis, dan bukan pedoman medis.
  - Nama dan foto pembuat (`pembuat.jpg`) tampil di pigura dekat pintu masuk. Menggantinya cukup di `PEMBUAT`, baris atas
    `js/dekal.js`.
  - `aset/` dibuat oleh skrip Python di `sumber/`. Bentuk dasar tubuh dan ekspresi wajah memakai data MakeHuman (CC0). Kulit,
    rambut, baju, ruangan, dan alat dibuat sendiri.
- `kos/` — **Kos Nomor 36**, horor misteri orang pertama
  (https://aghzt.github.io/Fun-web/kos/).
  - Lima malam di kos tua dua lantai, cuma ditemani senter HP. Tiap malam satu hantu dengan aturannya sendiri: tawa kuntilanak yang
    makin pelan berarti makin dekat, tuyul yang mengajak petak umpet, pocong yang hanya bergerak kalau tidak dilihat, genderuwo
    yang datang ke cahaya dan suara lari, lalu Bu Lastri.
  - Di balik tiap hantu ada orang yang dilupakan. Pemain mengumpulkan petunjuk, lalu mengisi buku tamu: siapa namanya, tinggal di
    mana, apa yang terjadi, dan apa yang dia tunggu. Nyawa pemain adalah lima ingatan. Ada empat akhir cerita.
  - Kaget satu layar penuh: di mode Penuh, wajah hantu sesekali menerjang ke layar saat pemain membuka pintu, selesai membaca,
    menoleh cepat, atau keluar dari lemari, dengan jeda acak supaya tidak bisa ditebak. Ada tiga gayanya (langsung, mengintip dari
    pinggir, terbalik), lengkap dengan teriakan tiap hantu dan getaran HP. Mode Halus mematikan serangan wajah itu, dan pemain
    ditanya dulu sebelum mulai. Di sela-selanya ada napas di belakang, bisikan, garukan, dan pintu yang terbuka sendiri.
  - Rumahnya satu bangunan utuh (17 ruang) dengan cahaya yang dipanggang di Blender dalam tiga kelompok lampu, jadi lampu bisa
    berkedip atau padam sendiri-sendiri. Senter berbayang, pantulan sorot, hujan, kilat, dan mata yang menyesuaikan gelap.
  - Semua suara dibuat dengan Web Audio dan punya letak di ruang. Ada teks suara untuk bermain tanpa bunyi, setelan kaget
    (halus/penuh), dan tiga tingkat hantu.
  - Kontrol HP: geser kiri untuk jalan (dorong sampai tepi untuk lari), geser kanan untuk melihat, ketuk tombol untuk menyentuh.
    PC: WASD, mouse, E, F senter, C jongkok, Tab buka HP.
  - File: `js/cerita.js` (naskah, petunjuk, jawaban), `js/dunia.js` (simulasi tanpa DOM: tabrakan, pintu, perilaku hantu),
    `js/tubuh.js` dan `js/pasca.js` (diturunkan dari mesin IGD), `js/rumah.js` (rumah, kaca, langit, hujan), `js/panggung.js`
    (kamera, senter, orang), `js/dekal.js` (papan, poster, foto), `js/suara.js`, `js/main.js`. Model orang diambil dari `igd/aset/`.
    Semua tokoh dan kejadian rekaan.
- `batas-suara/` — **Batas Suara**, simulator pesawat tempur (https://aghzt.github.io/Fun-web/batas-suara/).
  - Dunia terbuka 196 x 196 km dengan bentuk lahan hasil simulasi erosi, 7 pangkalan, 17 kota, dua gugus kapal induk. Semua negara, tempat,
    pesawat, dan tokoh rekaan. Angka kemampuan pesawat mengikuti kelas pesawat sungguhan, senjatanya angka permainan.
  - 11 pesawat (8 bisa dipilih di misi, ditambah dua pesawat Vesper di duel dan main bareng): jet latih, tempur ringan, tempur kapal induk, superioritas udara,
    delta, serang darat, siluman, pembom supersonik bersayap lipat. Fisika enam derajat kebebasan: gaya angkat sampai lewat batas,
    hambatan gelombang kejut, G, bahan bakar, roda, rem, kerusakan per bagian.
  - Lepas landas dari landasan, dari apron (bisa jalan sendiri), atau dari ketapel kapal induk. Mendarat pakai garis luncur, bola lampu, dan kawat penahan.
  - Rudal panas dan radar, rudal darat, pemburu radar, anti kapal, bom biasa dan laser, roket, meriam, flare, radar, peringatan radar, rudal darat ke udara,
    meriam antiudara, wingman yang bisa diperintah, otopilot, percepatan waktu.
  - Kampanye 12 misi, sekolah pilot 5 pelajaran, duel cepat, perang bebas, dan main bareng sampai 8 orang (duel, dua tim, perang bersama). Teman bisa menyusul di tengah pertandingan.
  - Waktu roda turun, lingkaran bidik mengatur arah gerak pesawat (bukan arah hidung) dan gas dijaga sendiri, jadi mendarat manual masuk akal di HP. Ada radar kecil di semua kamera.
  - Mesin gambar WebGL2 sendiri: tanah bertingkat detail (CDLOD), langit dari hamburan cahaya atmosfer, laut, awan bercahaya enam arah, bayangan, PBR, kokpit 3D.
  - File: `js/terbang.js` (fisika), `js/dunia.js` (sensor, senjata, kerusakan, dek), `js/pilot.js` (AI dan otopilot), `js/misi.js`, `js/jaring.js` (main bareng, memakai
    `balap-senja/js/sambung.js`), `js/gambar.js`, `bumi.js`, `model.js`, `adegan.js`, `lukis.js`, `hud.js`, `papan.js` (menu), `main.js`. Pembuat aset dan uji ada di `sumber/`, lihat `sumber/BACA.md`.
  - Suara radio dibuat dengan Piper (suara id_ID news_tts, data berlisensi CC BY-NC-SA 4.0). Lihat `aset/suara/LISENSI.txt`: folder itu tidak boleh dipakai komersial.
- `drone/` — **Drone Nekat**, simulator drone di perang mainan plastik
  (https://aghzt.github.io/Fun-web/drone/).
  - Tentara plastik hijau lawan tentara plastik krem, di medan 3D seperti diorama. Semua negara dan tokoh rekaan, sasarannya
    cuma militer, prajuritnya mental utuh lalu lari. Mengenai rumah warga mengurangi nilai.
  - 11 drone dengan fisika sendiri: Lalat (FPV kecil), Kumbang (FPV berat), Layangan (FPV kabel optik), Tawon (pencegat udara),
    Camar (sayap pengintai), Mesin Rumput (sayap jarak jauh), Hiu (perahu), Kelelawar (menjatuhkan petasan lalu pulang isi ulang),
    Hantu (menandai sasaran dengan laser untuk mortir), Lebah (kawanan enam drone), dan Semut (robot darat). Ada gaya angkat, hambatan, jeda motor, tegangan
    baterai, angin, pusaran saat turun tegak, kehilangan daya angkat, dan ombak.
  - Layar FPV analog: sinyal dihitung dari jarak dan bukit yang menghalangi, pengacau sinyal, semut saat menabrak, kamera panas,
    lalu tayang ulang dari drone pengintai.
  - 26 misi dalam lima babak di empat medan (ladang, gunung salju, pesisir, gurun): dari konvoi dan tank berkandang sampai kereta
    amunisi, badai pasir, antar kotak P3K, dan dua bos raksasa. Tiga cara terbang (Mudah, Sedang, Acro) dan tiga tingkat musuh.
  - Muatan pilihan (Petasan, Palu, Kembang Api, Lem Super), dukungan radio (Mortir, Asap, Pindai), cuaca (hujan, petir, kabut, badai),
    musuh yang mengejar atau menembakkan jaring, peta taktis di taklimat, dan peta kecil di layar.
  - Mode lain: Bertahan (gelombang tanpa akhir dengan pilihan hadiah), Balap Gelang (empat lintasan, medali, bayangan rekor),
    Tantangan Harian (soal sama untuk semua orang), dan Terbang Bebas. Baut dari misi dipakai di Bengkel. Ada pangkat dan 19 medali.
  - Kontrol HP: tegak jadi remote dengan layar, rebah jadi kacamata FPV. PC: kibor, gamepad, atau remote drone lewat USB.
  - File: `js/dasar.js` (matematika, medan), `js/terbang.js` (data drone, fisika), `js/dunia.js` (musuh, sinyal, ledakan, tujuan),
    `js/lanjut.js` (drone baru, muatan, dukungan, musuh baru, bos, cuaca), `js/misi.js` dan `js/misi2.js` (naskah dan mode),
    `js/gambar.js` (mesin WebGL2), `js/pasca.js` (pascaproses, layar FPV), `js/panggung.js` dan `js/panggung2.js` (kamera, asap,
    efek), `js/suara.js`, `js/markas.js` (bengkel, medali, peta, tombol aksi), `js/main.js`. Enam file pertama tanpa DOM, jadi bisa
    dimainkan bot di Node (`sumber/bot.js`).
- `stik/` — **Stik HP**: main di laptop, HP jadi stiknya (https://aghzt.github.io/Fun-web/stik/).
  - Di laptop, tombol "Main pakai HP sebagai stik" ada di halaman utama dan di menu tiap game yang cocok. Isinya kode QR dan kode lima huruf. Tombol itu tidak muncul di HP.
  - Stik khusus: Drone Nekat (dua tuas), Balap Senja (miringkan HP seperti setir), Tarung Senja (dua HP jadi dua pemain), Batas Suara (tuas gas dan kemiringan), Kos Nomor 36, Layar Sihir, Pulang Kampung, dan Pulau Langit. Di game lain dan di menu, HP jadi penunjuk seperti touchpad.
  - Sekali tersambung, HP ikut pindah sendiri waktu laptop membuka game lain. Kalau putus, gamenya dijeda dan HP menyambung lagi sendiri.
  - `js/laptop.js` dipasang di semua halaman: menampilkan QR, menerima HP, dan menyamarkan HP jadi gamepad (`navigator.getGamepads`). Tiap game punya satu berkas kecil di `js/game/`. Halaman HP memakai `js/hp.js` dan tata letak di `js/tata.js`. Penyambungnya `balap-senja/js/sambung.js`.
  - Beda jaringan (misalnya HP pakai data seluler) lewat server penerus. Kalau ada yang gagal tersambung, buka https://aghzt.github.io/Fun-web/stik/cek.html di alat itu.
  - Cara menambah game dan daftar uji ada di `stik/sumber/BACA.md`.
- `layar-penuh.js` — tombol layar penuh bersama untuk `balap-senja/`, `meja-operasi/`, `manusia-kaca/`, `tarung/`, `warung/`, `kota/`, dan `bajak-laut/` (beri atribut `data-penuh` pada tombol). Game lain punya sendiri.
- `balap-senja/` — **Balap Senja**, balapan kart 3D untuk 1 sampai 8 orang, masing-masing pakai HP sendiri (https://aghzt.github.io/Fun-web/balap-senja/).
  - Delapan arena bercabang: Pasar Senja (kereta lewat), Pantai Layang (dermaga putus), Layang Malam (jalan layang), Sawah Tangga (jembatan gantung), Kawah Geni (gua lava), Hutan Keramat, Meja Raksasa, dan Negeri Awan. 18 pembalap dengan kendaraan dan sifat mesin sendiri, termasuk Lila si putri duyung di bak mandi dan Belang si kucing di kardus paket, 22 item dengan dua kantong, drift tiga tingkat, trik di udara, jurang, lumpur, angin, rintangan bergerak, lawan komputer tiga tingkat.
  - Tanjakan digambar dan dihitung dari satu permukaan yang sama (`muka()` di `js/lintas.js`), jadi roda tidak bisa menembus papan.
  - Musik tiap arena, suara mesin tiap jenis kendaraan, dan semua efek dibuat dari rumus di `sumber/suara/`, tanpa rekaman orang lain. Suara lawan datang dari arahnya, dan bergema di terowongan.
  - Main bareng: tuan rumah membuat ruangan, yang lain masuk lewat kode empat huruf, tautan, atau kode QR. Data balapan lewat WebRTC langsung antar HP. Server hanya dipakai untuk saling menemukan (PeerServer umum milik PeerJS, cadangannya papan MQTT umum dengan isi yang diacak), dan relay TURN bawaan PeerJS dipakai kalau dua HP tidak bisa bertemu langsung.
  - Tiap HP menghitung kart miliknya sendiri dan mengirim posisinya 20 kali per detik; kart lain diperkirakan sampai saat ini dengan jam yang disamakan. Tuan rumah memegang lawan komputer dan hasil. Pemain yang putus digantikan komputer, dan kalau tuan rumah keluar balapan tetap lanjut.
  - Model tokoh, wajah, dan langit memakai berkas `tarung/`, jadi folder itu harus ikut ada. Lila dan Belang punya model sendiri di `balap-senja/aset/` (`warga.json` menyimpan sendi ekornya).
  - File: `js/lintas.js` (lintasan), `js/balap.js` (fisika, item, komputer, paket posisi; tanpa DOM), `js/sambung.js` (WebRTC dan perantara), `js/ruang.js` (ruangan, jam, hasil), `js/qr.js`, `js/dunia3d.js` (membangun jalan dan dunia), `js/arena.js` (isi tiap arena), `js/shader.js`, `js/gambar.js` (mesin WebGL2), `js/pembalap.js` (kart, pose, partikel), `js/suara.js`, `js/main.js`. `sumber/` berisi pemahat model dan alat uji.
- `meja-operasi/` — **Meja Operasi**, simulasi bedah 3D untuk koas dan residen (https://aghzt.github.io/Fun-web/meja-operasi/).
  - Tiga operasi: apendektomi terbuka (31 langkah), hernioplasti Lichtenstein (27 langkah), kolesistektomi laparoskopi (16 langkah), ditambah lab jahit dengan empat teknik.
  - Tiap operasi mulai dari status pasien dan keputusan praoperasi, time out WHO, operasi, hitung kasa, sampai laporan operasi dan nilai OSATS. Tiga cara latihan: dibimbing, mandiri, ujian.
  - Jaringan bereaksi terhadap alat: sayatan bebas di tiap lapisan, retraktor, pembuluh yang berdarah kalau terpotong, klem dan ligasi, peritoneum yang harus diangkat dulu, jahitan yang diukur jarak gigitan dan kekencangannya.
  - Komplikasi yang bisa terjadi: enterotomi, a. appendicularis lepas, n. ilioinguinalis terpotong, kandung empedu berlubang, cedera termal dekat duktus koledokus. Klip ditahan sampai critical view of safety tercapai.
  - File: `js/jaringan.js` (dinding berlapis dan benda lunak, tanpa DOM), `js/shader.js`, `js/gambar.js` (mesin WebGL2), `js/alat.js` (bentuk alat), `js/terbuka.js` (perilaku alat di operasi terbuka), `js/apendiks.js`, `js/hernia.js`, `js/laparo.js`, `js/lab.js`, `js/naskah.js` (pasien dan langkah), `js/suara.js`, `js/main.js`. Rujukan isi ada di `sumber/BACA.md`.
- `manusia-kaca/` — **Manusia Kaca**, belajar anatomi dan fisiologi dalam 3D (https://aghzt.github.io/Fun-web/manusia-kaca/).
  - Raga adalah manusia kaca di lab biologi sekolah yang organnya berserakan. Tiap bab punya tiga langkah: pasang organnya, nyalakan fisiologinya di papan kapur, lalu ujian 10 soal.
  - 8 bab (rangka, otot, jantung dan pembuluh, pernapasan, pencernaan, ginjal, saraf, hormon dan imun), 183 bagian untuk dipasang, 250 bagian dengan nama Indonesia, nama Latin, fungsi, dan catatan klinis.
  - Soal: tunjuk di badan, sebutkan yang menyala, tebak dari fungsinya, mekanisme dan klinis (97 soal), dan susun urutan. Yang salah muncul lagi dengan jarak 1, 3, 7, 16, lalu 35 hari.
  - Papan kapur: kalsium dan tulang, sarkomer, pompa jantung (kurva tekanan-volume), gas darah, enzim cerna, nefron, potensial aksi (persamaan Hodgkin-Huxley), dan gula darah. Masing-masing tiga tantangan.
  - Jelajah: lapisan bisa dibuat padat, sinar-X, atau disembunyikan, badan bisa dibelah dari tiga arah, dan bagian bisa dicari.
  - Model tubuh dari BodyParts3D, (c) The Database Center for Life Science, CC BY-SA 2.1 Jepang. Berkas `aset/raga.bin.gz` dibagikan dengan lisensi yang sama, lihat `aset/LISENSI.txt`.
  - File: `js/bagian.js` (isi tiap bagian), `js/soal.js`, `js/bab.js` (kelompok pasang dan kamera), `js/shader.js`, `js/gambar.js` (mesin WebGL2), `js/papan.js` (simulasi, bisa diuji di Node), `js/suara.js`, `js/main.js`. `sumber/` berisi skrip pembuat model dan bot penguji.
- `pulang-kampung/` — **Pulang Kampung**, game santai hidup di kampung (https://aghzt.github.io/Fun-web/pulang-kampung/).
  - Nenek Ratih berobat lutut ke kota dan menitipkan rumahnya di Kampung Randu. Cucunya merawat kebun, memperbaiki rumah, dan menghidupkan lagi kampung yang mulai sepi.
  - Berkebun (15 tanaman, 4 musim, sawah), mancing (20 ikan di sungai, laut, dan kolam), menangkap serangga (12), memasak (14 resep), beternak, mencari barang, dan menghias rumah serta halaman (sekitar 50 perabot).
  - 16 tetangga dari game Senja lain dengan jadwal harian sendiri, permintaan, kesukaan, dan dua cerita masing-masing. Tujuh proyek gotong royong membuka tempat baru. Empat acara tahunan: lomba layangan, 17-an, malam lampion, dan syukuran panen.
  - Satu hari sekitar 12 menit. Cahaya, cuaca, musim, musik, dan suara alam ikut jam. Tidak ada kalah, dan tersimpan otomatis tiap tidur.
  - Sentuh (geser jempol atau ketuk tujuan, satu tombol yang menyesuaikan keadaan) dan kibor (WASD, spasi, I, C, M, Q, R).
  - File: `js/data.js` (barang, tanaman, harga), `js/warga.js` (cerita, jadwal), `js/aturan.js` (aturan main, tanpa DOM), `js/peta.js` (tanah, jalur), `js/jala.js` (rumah, pohon), `js/shader.js` dan `js/gambar.js` (WebGL2), `js/dunia.js`, `js/laku.js` (tindakan, warga), `js/acara.js`, `js/ui.js`, `js/suara.js`, `js/main.js`. Tokoh dan pose dasar memakai berkas `tarung/`. Cara membuat ulang aset dan uji ada di `sumber/BACA.md`.
- `tarung/` — **Tarung Senja**, tarung arena 3D satu lawan satu (https://aghzt.github.io/Fun-web/tarung/).
  - 18 petarung karangan sendiri dari Warung Senja dan Balap Senja, masing-masing dengan gaya pukul, dua jurus, dan pamungkas sinematik sekitar 7 detik. Lila si putri duyung melayang dan memukul dengan ekor dan trisula, Belang si kucing mencakar.
  - Combo, lempar ke atas, sapu kaki, tangkis tepat, tukar badan, jurus kedua (tahan Jurus), pukulan berat (tahan Serang), cengkeram (tangkis lalu Serang), bantuan teman, dan bangkit saat nyawa tipis. Barang jatuh ke arena (es kelapa, sate, sambal, es teh, bangku, paket) dan bahaya arena ditandai lingkaran merah.
  - Mode: turnamen 7 babak, lawan teman, duel bebas, bertahan, dan latihan 12 langkah. Tujuh arena: Panggung Dermaga, Atap Rumah Sakit, Pelataran Candi, Istana Karang (bawah laut), Dermaga Badai, Candi Purnama, dan Atap Pagi.
  - Lawan teman: dua HP lewat kode empat huruf, tautan, atau QR, memakai penyambung `balap-senja/js/sambung.js`. Tiap HP menjalankan seluruh pertarungan dan hanya mengirim tombol. Tombol lawan yang belum sampai ditebak, dan kalau meleset waktunya digulung balik beberapa ketukan (`js/gulung.js`). Hitungannya hanya memakai tambah, kali, bagi, dan akar supaya hasilnya sama persis di semua HP. Bisa juga berdua di satu komputer dengan satu kibor atau stik.
  - Sentuh, kibor (WASD, J, K, spasi, Shift, I, U, O), dan stik. Kilatan layar dibatasi dan bisa dilembutkan, teriakan petarung bisa dimatikan di setelan.
  - Kota, langit, dan air digambar sekali ke kubus 360 derajat, jadi bingkai pertarungannya ringan. Istana Karang memakai langit laut buatan shader dan diunduh saat arenanya dipilih.
  - Suara dibuat dari rumus dengan alat milik Balap Senja: pukulan berlapis dengan beberapa ragam, teriakan tiap petarung, sorak penonton, suasana tiap arena, dan enam lagu.
  - File: `js/data.js` (petarung, gerakan dasar), `js/tarung.js` (aturan dan lawan komputer, tanpa DOM), `js/gulung.js` dan `js/bareng.js` (lawan teman), `js/gerak.js` dan `js/gerak2.js` (kerangka, pose, ekor),
    `js/gambar.js` dan `js/shader.js` (WebGL2), `js/efek.js`, `js/arena2.js` (barang, jebakan, bahaya, suasana), `js/sinema.js` dan `js/sinema2.js` (pamungkas), `js/suara.js`, `js/lukis.js`, `js/main.js`.
    Aset dunia satu berkas, tiap petarung berkas sendiri yang diunduh saat dipilih. `sumber/` berisi skrip pembuat aset, suara, dan uji.
- `warung/` — **Warung Senja**, game masak dan melayani tamu yang santai (https://aghzt.github.io/Fun-web/warung/).
  - Tanpa batas waktu dan tanpa kalah: catat pesanan, masak dengan gerakan jari, antar, ngobrol, rapikan meja, belanja.
  - 8 resep dengan langkah iris, aduk wajan (290 butir berfisika), goreng, bakar sambil mengipas, tuang, tarik teh, dan tata piring.
    Piring yang diantar sama persis dengan yang ditata pemain.
  - 14 pelanggan dengan cerita bersambung lima kunjungan dan hadiah masing-masing, 8 pilihan pelayan, satu kucing, senja sampai malam.
  - Mesin turunan Kota Senja: latar kota disimpan dan digambar berkala, benda digambar berulang, ikon menu dipotret dari model aslinya,
    wajah tiap tokoh baru dibuat saat orangnya muncul.
  - File: `js/data.js` (resep, cerita), `js/warung.js` (simulasi tamu dan pelayan), `js/masak.js` (langkah memasak), `js/shader.js`,
    `js/gambar.js`, `js/tokoh.js` (kerangka, pose), `js/lukis.js` (wajah, spanduk), `js/suara.js`, `js/main.js`.
    `data.js`, `warung.js`, dan logika `masak.js` tanpa DOM, jadi bisa dimainkan bot di Node.
- `kota/` — **Kota Senja**, contoh grafik 3D bergaya mainan vinil (https://aghzt.github.io/Fun-web/kota/). Belum jadi game.
  - Empat karakter orisinal (Dimas, Laras, Om Bram, Nala) di panggung pelabuhan Nusantara, senja dan malam.
  - WebGL2 polos: kulit tembus cahaya, emas, kain batik, pantulan lantai dan air, bayangan lembut, latar buram, cahaya lampu yang dipanggang.
  - File: `kota.js` (shader), `lukis.js` (wajah, batik), `utama.js` (gerakan, kamera, antarmuka), `sumber/` (skrip pembuat model).
- `benteng/gaya.html` — pratinjau gaya art Benteng Arkana
  (https://aghzt.github.io/Fun-web/benteng/gaya.html).
  - Satu adegan 3D yang sama (istanamu diserang Istana Badai Neon) dilukis dengan 4 gaya: Diorama Realis,
    Cat Air, Neon Arkana (malam), dan Piksel 3D. Keempatnya ikut berputar saat kamera digeser.
  - 7 istana dengan kapten masing-masing (sifat, gaya main, sihir khas, pasif), 18 pasukan khas (3 per istana),
    dan 18 pasukan umum dari Barak, Akademi Sihir, dan Bengkel Kepung. Semua punya potret 3D.
  - Mesin WebGL2 sendiri (deferred: G-buffer, bayangan, 16 lampu, lalu efek tiap gaya).
  - File: `js/data.js` (istana, kapten, pasukan), `js/model.js` (model 3D), `js/adegan.js` (peta & animasi),
    `js/shader.js` + `js/render.js` (gaya gambar), `js/halaman.js` (isi halaman, kamera, potret).

## Main di HP (pasang sebagai aplikasi)

Link game: https://aghzt.github.io/Fun-web/

1. Buka link di Chrome Android.
2. Buka ⚙ pengaturan di kanan atas game → **Pasang di layar utama**, atau menu ⋮ Chrome → **Instal aplikasi** /
   **Tambahkan ke layar utama**.
3. Pulau Langit muncul sebagai ikon, terbuka layar penuh, dan bisa dimainkan tanpa internet.

Di iPhone: buka di Safari → Bagikan → **Tambah ke Layar Utama** (iPhone tidak mendukung tombol layar penuh
di browser, jadi cara ini yang membuat game tampil penuh).

Di Chrome/Android tanpa memasang: ketuk tombol ⛶ di kanan atas (atau tombol F di komputer) untuk layar penuh.

File PWA: `manifest.webmanifest`, `sw.js` (simpanan offline) dan folder `icons/`.
Kalau daftar file game berubah, naikkan versi `CACHE` di `sw.js`.

## Cara main

Di HP:
- Geser sisi kiri layar untuk berjalan (joystick muncul di tempat jarimu).
- Tombol besar ✦ menembak Bola Cahaya ke musuh terdekat; ketuk sisi kanan layar untuk membidik.
  Di dekat warga, tombol ini berubah menjadi 💬 untuk bicara.
- Tombol kecil: Hembusan Angin, Langkah Angin (menghindar), Hujan Bintang, ramuan.
- Dua tombol bulat berwarna di atas tombol serang: skill Cermin Jiwa di slot 1 dan 2 (muncul setelah punya jiwa).
  Atur slot di jendela status (tombol buku) bagian Cermin Jiwa.
- Tombol palu: mode bangun kota. Tombol buku: jendela status & peta. Lalu layar penuh, suara, dan ⚙ pengaturan.

Di komputer: WASD/panah jalan · Spasi/J serang · E bicara · K angin · L/Shift lari · U bintang · H ramuan ·
Q/1 dan R/2 skill Cermin Jiwa · B mode bangun · I status · F layar penuh · M suara.

Tiap pulau dijaga Inti Kabut yang berperisai: kalahkan dulu makhluk kabut di pulau itu.
Kalau pingsan, Nirmala membawamu pulang (kehilangan 10% kristal).
Pulau yang sudah murni tetap didatangi sisa makhluk kabut, jadi bisa dipakai berburu kristal untuk belanja di Cakrawala.
