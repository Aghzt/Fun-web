# Sumber aset Tarung Senja

Model petarung dan sebagian benda dipakai bersama dengan Warung Senja, lihat `../../warung/sumber/`.

## Dunia lama (butuh `bpy`)

Butuh `bpy`, `numpy`, `scipy`, `scikit-image`, `fast-simplification`. Jalankan dari satu folder kerja berisi semua skrip ini.

1. `python benda2.py 0/1` membuat senjata dan benda jurus (memakai alat pahat dari `benda.py` dan `sdf.py`). Nama benda bisa ditambahkan di belakang.
2. `python arena.py` membangun kota, pasar malam, tiga arena, dan pinisi. `celah.py` dipanggil otomatis untuk bayangan di celah.
3. `python pak2.py dunia` mengemas dunia, `python pak2.py tokoh` mengemas petarung satu per satu. Sesuaikan jalur `O` dan `WH` di dalamnya.

## Tambahan Tarung Senja 2 (tanpa Blender)

Butuh `numpy`, `scipy`, `scikit-image`, `fast-simplification`. Isi `KERJA` dengan folder kerja, sama untuk semua perintah.

1. Lila dan Belang: dari `balap-senja/sumber/`, jalankan `python warga.py lila tegak`, `python warga.py lila ringan tegak`, `python warga.py belang`, `python warga.py belang ringan`, lalu `python warga.py gabung tarung`. Sendi ekornya ikut tertulis di `aset/tokoh.json`.
2. `python benda3.py 0/1` memahat trisula, kardus, paus, vas, jam, ubur-ubur, dan lainnya.
3. `python arena3.py` menyusun Istana Karang jadi `aset/karang.bin.gz` dan benda baru jadi `aset/benda2.bin.gz`, daftarnya di `aset/dunia2.json`.

## Suara

Butuh `numpy`, `scipy`, dan `ffmpeg`. Alat musiknya di `balap-senja/sumber/suara/`.

- `python suara/lagu.py panggung kota candi karang badai menu` membuat lagu. Panjang tiap lagu tertulis juga di `js/suara.js` (`LAGU`).
- `python suara/bunyi.py efek vokal s-panggung s-atap s-candi s-karang s-badai s-purnama s-subuh` membuat bunyi pendek, teriakan petarung, dan suasana arena.

## Uji

- `node uji/bot.js imbang 4` mempertemukan semua petarung dan menghitung persentase menang. `imbang 4 0/4` mengerjakan seperempatnya. `tingkat` membandingkan tingkat lawan. `pasti` memastikan simpan, mundur, dan ulang hasilnya sama persis.
- `node uji/gulung.js` mempertemukan dua HP buatan lewat jaringan bagus sampai jelek.
- `node uji/tembus.js 0/4 220` mengukur seberapa dalam senjata dan tangan menembus kepala, badan, dan kaki pemiliknya di semua gerakan. Tambahkan nama petarung di belakang untuk mengecek satu saja. Butuh Playwright dan server statis.
- `node uji/bareng.js 45 15 .02` membuka dua halaman sungguhan yang bertemu lewat kode ruangan (jeda 45 ms, goyang 15 ms, 2% paket hilang). Butuh Playwright, server statis, dan `balap-senja/sumber/uji/perantara.js`.
