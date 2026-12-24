# Sumber aset Drone Nekat

Butuh `bpy`, `numpy`, `scipy`, `pillow`. Jalankan dari satu folder kerja yang berisi semua skrip ini.

1. `python ekspor.py model1` dan `python ekspor.py model2` memodelkan 81 mainan (drone, kendaraan, prajurit, bangunan, pohon)
   lengkap dengan LOD dan bayangan celah per titik, ke folder `hasil/`. Nama model bisa ditambahkan untuk mengerjakan sebagian.
2. `python medan.py ladang` (juga `gunung`, `pesisir`) membuat tinggi tanah, warna, topeng rumput, jalan, desa, dan pohon.
3. `python detail.py` membuat tekstur rincian tanah dan ombak.
4. `python paket.py` mengemas semuanya ke `../aset/`.
5. `python foto.py` merender foto kemasan drone.
6. `node bot.js semua 2` menyuruh pilot otomatis memainkan semua misi, untuk memastikan setiap misi bisa ditamatkan.

Beberapa skrip memakai jalur folder kerja yang ditulis langsung di dalamnya. Sesuaikan sebelum dipakai.
