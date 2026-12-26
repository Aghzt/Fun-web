# Pulang Kampung: cara membuat ulang

Mesin, tokoh, dan pose dasar dipinjam dari `../tarung/` (shader, wajah, kerangka, model tokoh). Kalau berkas itu berubah, jalankan lagi uji di bawah.

## Model dan ikon
- `tumbuh.py` (tanaman, padi, jamur), `barang.py` (hasil panen, masakan, alat), `ikan.py` (ikan, serangga, ternak), `perabot3.py` (perabot), `alam.py` (batu, bedeng, perahu, benda kampung). Semua dipahat dari rumus jarak (SDF).
- `KERJA=/folder/sementara python3 kemas.py i/4` untuk i = 0 sampai 3 (boleh bersamaan), lalu `KERJA=... python3 kemas.py gabung`. Hasilnya `aset/benda.bin.gz` dan `aset/benda.json`.
- `node ikon.js` memotret ikon barang dari modelnya dan potret warga. `node ikon.js warga` hanya potret.
- Rumah, pohon, jembatan, dan perahu besar dibuat langsung di browser oleh `js/jala.js`.

## Musik dan suara
- `python3 suara/lagu.py judul pagi siang sore malam hujan pesta lampion`. Alat musiknya milik Balap Senja (`../balap-senja/sumber/suara/`).
- `python3 suara/bunyi.py efek s-siang s-malam s-hujan s-laut s-air`.
- Tempo dan jumlah birama di `js/suara.js` (tabel `LAGU`) harus sama dengan `lagu.py` supaya putarannya menyambung.

## Uji
Jalankan server di folder induk repo, lalu atur `ALAMAT` kalau alamatnya bukan `http://localhost:8765/Fun-web/pulang-kampung/`.
- `node uji/bot.js 70 .8` memainkan aturannya saja di Node (hari, kerajinan). Dipakai untuk menyeimbangkan harga.
- `node uji/alur.js` memainkan alur penting di browser: acara, tamat, kebun, mancing, warga, rumah, simpan, musik, jalan, kecil. Bisa pilih sebagian, misalnya `node uji/alur.js acara tamat`.
- `node uji/jari.js` main dari layar judul memakai sentuhan sungguhan dan putaran bingkai asli.
- `node uji/putus.js` internet putus waktu memuat tokoh.
- `node uji/monyet.js benih detik` menekan apa saja secara acak selama beberapa hari dalam game.
