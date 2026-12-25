# Sumber Balap Senja

## Model

`aset/benda.bin.gz` dipahat dengan rumus jarak, tanpa Blender. Butuh `numpy`, `scipy`, `scikit-image`, `fast-simplification`.

1. `for i in 0 1 2 3; do python kemas.py $i/4 & done; wait` memahat kart (`kart.py`), item lama dan perabot (`perabot.py`), serta item, rintangan, dan isi arena baru (`perabot2.py`). Tambahkan nama di belakang untuk memahat sebagian saja.
2. `python kemas.py gabung` mengemas semuanya. Versi `_r` adalah model ringan untuk jarak jauh dan bayangan.

3. `python warga.py lila`, `python warga.py lila ringan` (begitu juga `belang`), lalu `python warga.py gabung` memahat dua pembalap yang hanya ada di game ini. Alat pahat tubuhnya dipinjam dari `../../warung/sumber/tokoh.py`, wajahnya digambar di `../../tarung/js/lukis.js`, dan sisik ekornya bahan 15 di `../../tarung/js/shader.js`.

Motif cat dibuat sebagai lapisan tersendiri dengan `cat()` di `kart.py`, bukan diwarnai per titik, supaya tepinya bersih. Letak setir dan genggaman tangan dihitung di `js/pembalap.js` (`genggam()`).

Alat pahat dasarnya `../../warung/sumber/sdf.py`. Jalan, jembatan, gua, dan tanah dibuat langsung di peramban oleh `js/dunia3d.js`, isi tiap arena oleh `js/arena.js`.

## Suara

Semua suara dihitung dari rumus, tidak ada rekaman. Butuh `numpy`, `scipy`, dan `ffmpeg`.

- `suara/alat.py` alat musik (suling, angklung, bonang, kendang, gitar, dan lain-lain) dan alat olah suara.
- `python suara/musik.py pasar pantai ...` menulis lagu `aset/m-*.mp3`. Isinya berkala, jadi putarannya menyambung tanpa jeda.
- `python suara/efek.py efek mesin s-pasar ...` menulis `aset/fx.mp3` (semua efek dalam satu berkas), `aset/mesin.mp3` (dua lapis putaran tiap jenis mesin), suasana arena `aset/s-*.mp3`, dan letak potongannya di `aset/suara.json`.

## Alat uji (`uji/`)

- `node lomba.js [arena,arena] [jumlah]` lomba komputer: waktu, cabang yang dipakai, jatuh, kart yang macet.
- `node manusia.js arena,arena [Santai,Seru,Ganas] [jumlah]` meniru pemain diam, pemula, biasa, dan jago untuk menyeimbangkan lawan, bantuan setir, dan pagar.
- `node perantara.js` lalu `node bareng.js` membuka tiga HP tiruan di satu ruangan (Playwright, server statis di port 8765) dan mengukur selisih posisi antar HP. `LAMBAT`, `JITTER`, dan `HILANG` meniru sinyal jelek; `SKENARIO` = `tamu-keluar`, `tuan-keluar`, atau `mqtt`; `KOSONG=1` tanpa menggambar; `ARENA` memilih arena.
- `node silang.js` memakai 22 item satu per satu di antara dua HP dan membandingkan akibatnya di keduanya.
- `node suara.js [arena] [pembalap]` mengukur keras suara tiap lapisan dan mencari nama bunyi yang belum ada.
- `node genggam.js` mengukur jarak telapak ke lingkar setir semua pembalap saat lurus dan belok penuh.
