# Wiraswasta: cara membuat ulang

Shader dasar, alat bentuk, dan pose dipinjam dari `../pulang-kampung/js/{shader,jala,gerak3}.js`. Kerangka, wajah, dan model 19 tokoh dari `../tarung/`. Potret warga dari `../pulang-kampung/aset/`. Kalau berkas itu berubah, jalankan lagi uji di bawah.

## Isi `js/`
- `peta.js` jalan, blok, bahan tanah, letak bangunan, pencari jalan, jalur kendaraan. `kota.js` semua bangunan dan benda jalan. `shader.js` aspal, trotoar, etalase berisi ruangan. `gambar.js` penggambar WebGL2. `dunia.js` isi kota.
- `toko3d.js` ruang dalam dan rak. `toko.js` pembeli, antrean, kasir. `kerja.js` kerja sampingan dan memancing. `laku.js` gerak, motor, lalu lintas, warga, kamera.
- `peta.js` juga menyimpan daftar jalan (`JALAN`), simpang, rute kendaraan (`Peta.rute`), dan bahan tanah per seperempat meter. `tanah.js` jaring jalan, blok, kerb, pantai, dan air. `kota2.js` bangunan distrik baru. `ramai.js` kereta, bianglala, asap, dan angkot. `peta2.js` peta kecil, rute, dan peta di HP.
- `ojol.js` motor, ujian SIM, pesanan Ngeng, bensin. `kail.js` memancing di semua air, perahu, lelang, lomba. `wahana.js` mesin capit, pasar malam, bianglala, kerang. `ui2.js` antarmukanya. `data2.js` dan `aturan2.js` isi dan hitungannya (tanpa DOM).
- `data3.js` isi hari yang berbeda-beda: keahlian, tantangan, tema, saingan, pembeli istimewa, kejutan, kisah, hiasan. `aturan3.js` hitungannya (tanpa DOM, menambal `W`, keadaan di `S.plus`).
- `istimewa.js` pembeli istimewa dan serbuan bus. `mini.js` permainan kecil satu tombol (`Mini.mulai(nama, pilihan)` mengembalikan nilai 0 sampai 1, `null` kalau berhenti). `kejutan.js` kejadian di jalan. `hari.js` hari bertema dan hiasan. `ui3.js` koran pagi, kartu keahlian, aplikasi Hari Ini, topi, kisah warga.
- Menambah tema: tambahkan di `KEJADIAN` (`data3.js`), lalu buat fungsi `Tema.<id>(dt, S)` untuk menggambar dan `Tema.s_<id>(L, S)` untuk tombolnya. Menambah kejutan: `Kejutan.JENIS` dan fungsi `<id>Siap`, `<id>Maju`, `<id>Sasaran`.
- `data.js` isi cerita dan harga. `aturan.js` hitungan (tanpa DOM). `cerita.js` tempat yang bisa disentuh, obrolan, pembuka, wisuda. `ui.js` dan `hp.js` antarmuka.
- `barang.js` hasil salinan barang Kasir Senja: `python3 salin-barang.py`. Jangan diubah tangan.

## Model dan gambar
- `CEP=.8 TRI=.5 python tokoh.py bapak|ibu|gita` dan versi ringan `CEP=.5 TRI=.16 AKH=_r python tokoh.py ...`, lalu `KERJA=/folder/sementara python kemas.py tokoh`.
- `KELUAR=/folder node motor.js` foto motor untuk dealer, lalu ubah ke `aset/m-*.webp`.
- `python kendaraan.py i/n` lalu `KERJA=... python kemas.py benda`. Benda pinjaman ditulis di `pinjam.txt`.
- `node potret.js` potret tokoh. `node sampul.js` gambar kartu dan gambar bagikan. `lihat.html` halaman untuk memotret sudut kota.

## Musik dan suara
- `python suara/lagu.py judul pagi siang sore malam toko kerja cerita tamat ngeng pantai pasar`. Tempo dan jumlah birama di tabel `LAGU` (`js/suara.js`) harus sama.
- `python suara/bunyi.py efek s-kota`. Suara hujan, malam, air, dan laut sama dengan Pulang Kampung.

## Uji
Jalankan server di folder induk repo, alamatnya `http://127.0.0.1:8765/Fun-web/`.
- `node uji-aturan.js` hitungan dan bot di Node untuk menyeimbangkan harga (`L=.5` menampilkan hari demi hari).
- `node uji-main.js 412 808 1` bot memainkan seluruh cerita di browser dari judul sampai wisuda. Angka terakhir bibit acak.
- `node uji-kota.js 412 808 3 5` bot kota besar: ujian SIM, beli motor, narik ojol, bensin, perahu, lelang, capit, pasar malam, cabang. Angka terakhir jumlah pesanan.
- `node uji-hari.js 412 808 5 kejutan,tema,kisah,istimewa` bot semua kejutan, hari bertema, permainan kecil, kisah, dan pembeli istimewa.
- `node uji-aneh.js 1 1/2` lalu `1 2/2` mengganggu tiap kejutan, permainan kecil, kegiatan tema, dan pembeli istimewa dengan jeda, pingsan, larut malam, putar layar, muat ulang, dan tombol Berhenti (180 kasus).
- `node uji-gelap.js 412 808 1 kenal,copet,begal,kurir,kebun` dan `844 390 2 bobol,palsu,tangkap,sel,tobat` bot Jalan Gelap. Bagian `lari` mengukur seberapa sering pemain lolos dari kejaran.
- `node potret2.js` membuat foto petugas dan Bang Licin (tokoh yang sama ditambah topi).
- `node uji-monyet.js 1 70 simpanan.json` menekan apa saja secara acak, lalu memastikan pemain tidak terkunci.

Tambahan untuk jalan gelap: `CARI='^gelap' node uji-aneh.js 1` hanya mengganggu kejadian jalan gelap, dan `CURIGA=70 node uji-gelap.js 412 808 1 lari` mengukur peluang lolos pada tingkat curiga tertentu. Bagian `antar` mengukur seberapa sering kurir ketahuan, `aplikasi` membuka semua aplikasi HP dalam berbagai keadaan.
