# Sumber aset Tarung Senja

Butuh `bpy`, `numpy`, `scipy`, `scikit-image`, `fast-simplification`. Jalankan dari satu folder kerja berisi semua skrip ini.
Model petarung dan sebagian benda dipakai bersama dengan Warung Senja, lihat `../../warung/sumber/`.

1. `python benda2.py 0/1` membuat senjata dan benda jurus (memakai alat pahat dari `benda.py` dan `sdf.py`). Nama benda bisa ditambahkan di belakang.
2. `python arena.py` membangun kota, pasar malam, tiga arena, dan pinisi. `celah.py` dipanggil otomatis untuk bayangan di celah.
3. `python pak2.py dunia` mengemas dunia, `python pak2.py tokoh` mengemas petarung satu per satu. Sesuaikan jalur `O` dan `WH` di dalamnya.
4. `node bot.js imbang 3` mempertemukan semua petarung dan menghitung persentase menang. `node bot.js tingkat 1` membandingkan tingkat lawan.
   Jalur folder di skrip ini ditulis langsung, sesuaikan sebelum dipakai.
