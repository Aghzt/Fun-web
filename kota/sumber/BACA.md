# Sumber aset Kota Senja

Butuh `bpy`, `numpy`, `scipy`, `scikit-image`, `fast-simplification`. Jalankan dari satu folder kerja berisi semua skrip ini.

1. `TRI=.95 python tokoh.py dimas` (juga `laras`, `bram`, `nala`) memahat satu karakter dengan rumus jarak, lengkap dengan tulang dan bayangan celah.
2. `CEP=.55 TRI=.28 AKH=_r python tokoh.py dimas` membuat versi ringan untuk bayangan dan pantulan.
3. `python kota.py` membangun kota, panggung, dan lampu. `celah.py` dipanggil otomatis.
4. `python paket.py` menempelkan cahaya lampu ke permukaan lalu mengemas semuanya ke `../aset/` (sesuaikan jalur `O` di dalamnya).

Wajah, motif batik, dan papan nama digambar lewat kode di `../lukis.js` saat halaman dibuka.
