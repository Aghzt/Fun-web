# Sumber aset Kos Nomor 36

Butuh `bpy`, `numpy`, `scipy`, `pillow`, dan skrip di `../../igd/sumber/` (tubuh manusia dan simulasi kain).

1. Rumah: `python panggang.py 44 2048` membangun `rumah.py`, menghitung UV, dan memanggang cahaya. Bulan masuk kanal merah,
   lampu umum hijau, lampu kamar biru, jadi tiap kelompok bisa diatur terpisah di shader. Sekitar 4 menit.
2. `python ekspor.py` mengemas geometri, lightmap, titik cahaya, dan kotak tabrakan ke `../aset/`.
3. `python tekstur.py` membuat 16 bahan (plester, tegel kunci, kayu, dan lainnya).
4. `python hantu.py` (dijalankan di folder sumber IGD) mensimulasikan gaun, daster, rambut panjang, dan kafan.
5. `python salin.py` menurunkan `js/tubuh.js` dan `js/pasca.js` dari mesin IGD.
6. `node uji.js` menjalankan bot yang menamatkan tiap malam di tiga tingkat kesulitan. Jalannya dicari dengan tabrakan asli,
   jadi sekaligus memastikan semua benda bisa dijangkau.

Beberapa skrip memakai jalur folder kerja yang ditulis langsung di dalamnya. Sesuaikan sebelum dipakai.
