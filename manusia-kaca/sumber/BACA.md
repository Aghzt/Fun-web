# Sumber aset Manusia Kaca

Model tubuh berasal dari BodyParts3D 3.0, salinan STL di https://github.com/Kevin-Mattheus-Moerman/BodyParts3D.
Butuh `numpy`, `scipy`, `trimesh`, `fast-simplification`, `embreex`, `scikit-image`, dan `pillow`. Sesuaikan jalur `D` di `muat.py`, lalu buat folder `hasil/`.

1. `bagian.py` memetakan nama asli ke nomor bagian di game. Bagian bernama "accessory short gyrus" di data asli terletak di girus frontalis inferior, jadi dipakai sebagai girus itu.
2. `buatan.py` membuat bagian yang tidak ada di data (tiroid, paratiroid, medula spinalis, saraf iskiadikus, arteri dan vena anggota gerak, vena porta, katup aorta, lidah, epiglotis) dengan patokan letak tulang dan organ di sekitarnya.
3. `python cangkang.py` mengubah permukaan kulit menjadi manekin polos untuk kacanya.
4. `python bangun.py` menyederhanakan semua bagian, memecah kolon dan jantung, menghitung bayangan celah, arah serat otot, dan tendon.
5. `python kemas.py ../aset/raga.bin.gz` mengemas semuanya. Bagian yang simetris hanya disimpan sisi kanannya.
6. `node bot.js rangka,otot` memainkan bab lewat sentuhan asli di peramban. Tambahkan lebar dan tinggi layar kalau perlu, misalnya `node bot.js kemih 844 390`.
