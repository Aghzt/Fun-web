# Sumber Balap Senja

Model (`aset/benda.bin.gz`) dipahat dengan rumus jarak, tanpa Blender. Butuh `numpy`, `scipy`, `scikit-image`, `fast-simplification`.

1. `for i in 0 1 2 3; do python kemas.py $i/4 & done; wait` memahat kart (`kart.py`), item, rintangan, dan perabot (`perabot.py`).
2. `python kemas.py gabung` mengemas semuanya. Versi `_r` adalah model ringan untuk jarak jauh dan bayangan.

Alat pahat dasarnya `../../warung/sumber/sdf.py`. Bangunan, jalan, pohon, dan lampu dibuat langsung di peramban oleh `js/dunia3d.js`.

Alat uji (`uji/`):

- `node lomba.js` menjalankan 12 lomba komputer per lintasan: waktu, urutan, kart yang macet.
- `node manusia.js` meniru pemain diam, pemula, biasa, dan jago untuk menyeimbangkan tingkat lawan dan bantuan setir.
- `node perantara.js` lalu `node bareng.js` membuka tiga HP tiruan di satu ruangan (Playwright, server statis di port 8765) dan mengukur selisih posisi antar HP. `LAMBAT`, `JITTER`, dan `HILANG` meniru sinyal jelek; `SKENARIO` = `tamu-keluar`, `tuan-keluar`, atau `mqtt`; `KOSONG=1` tanpa menggambar.
