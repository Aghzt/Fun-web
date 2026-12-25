# Sumber aset Warung Senja

Butuh `bpy`, `numpy`, `scipy`, `scikit-image`, `fast-simplification`. Jalankan dari satu folder kerja berisi semua skrip ini.

1. `CEP=.8 TRI=.5 python tokoh.py sekar` memahat satu tokoh (`dimas laras bram nala sekar bima ratih jo caca rani oyen biru doksen asmara bulan boni silang`).
   Versi ringan untuk bayangan dan jarak jauh: `CEP=.5 TRI=.16 AKH=_r python tokoh.py sekar`.
2. `python benda.py 0/1` membuat 85 benda (makanan, alat masak, perabot, pajangan). Nama benda bisa ditambahkan di belakang.
3. `python kota.py` membangun kota, teras warung, tenda, spanduk, dan dekorasi. `celah.py` dipanggil otomatis.
4. `python paket.py` mengemas semuanya ke `../aset/` (sesuaikan jalur `O` di dalamnya).
5. `node bot.js 14 1 2` memainkan dua minggu tanpa layar. `node ujimasak.js` memasak semua resep dengan jari rapi dan jari ngawur
   (memakai `adegan.js`). Jalur folder di dua skrip ini ditulis langsung, sesuaikan sebelum dipakai.
