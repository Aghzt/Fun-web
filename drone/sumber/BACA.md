# Sumber aset Drone Nekat

Butuh `bpy`, `numpy`, `scipy`, `pillow`. Jalankan dari satu folder kerja yang berisi semua skrip ini.

1. `python ekspor.py model1`, `model2`, dan `model3` memodelkan 112 mainan (drone, kendaraan, prajurit, bangunan, pohon, bos)
   lengkap dengan LOD dan bayangan celah per titik, ke folder `hasil/`. Nama model bisa ditambahkan untuk mengerjakan sebagian.
2. `python medan.py ladang` (juga `gunung`, `pesisir`, `gurun`) membuat tinggi tanah, warna, topeng rumput, jalan, desa, dan pohon.
3. `python detail.py` membuat tekstur rincian tanah dan ombak.
4. `python paket.py` mengemas semuanya ke `../aset/`. Medan yang tidak ada di folder `medan/` dilewati.
5. `python foto.py` merender foto kemasan drone.

## Uji

`node bot.js semua 2` menyuruh pilot otomatis memainkan semua misi tanpa layar. Bentuk lain:

- `node bot.js kereta,kura 3 nekat` : misi tertentu, tiga kali, tingkat nekat.
- `node bot.js bertahan:gurun,balap:ngarai,harian:20270101,bebas:gurun` : mode lain.
- `EV=1 node bot.js kereta 1` : tulis semua kejadian.

Folder `uji/` memakai Playwright dan butuh situs di `http://localhost:8765/Fun-web/`:
`node uji/coba.js uji/<nama>.js`, dengan `UK=844x390` untuk posisi rebah dan `PC=1` untuk komputer.

- `jebakan.js` : keadaan rawan yang pernah bermasalah (jeda saat menang, tombol ditahan, baterai habis di tanah, dan lain-lain).
- `monyet.js` : mengetuk apa saja secara acak. `DT=50 BN=7`.
- `mata.js` : berapa persen layar tertutup badan drone sendiri. Pernah ada drone yang kameranya tertanam di badannya.
- `mainui.js` : pilot otomatis bermain lewat antarmuka, dari taklimat sampai hasil. `M=petasan,balap:kota`.
- `jari.js` : dua jari di remote, zum, kibor, dan hadiah gelombang.
- `bunyi.js` : puncak suara tiap efek. `beban.js` : jumlah segitiga pada adegan ramai.

Uji tanpa layar, langsung dengan Node:

- `node uji/mekanik.js` : mengukur tiap mekanik (titik jatuh petasan, muatan, mortir, laser, asap, jaring, lem, lebah).
- `node uji/belok.js` : laju belok tiap drone di beberapa laju bingkai, dan pintu bungker.
- `node uji/acak.js 1 40` : pilot ngawur di 40 misi acak, mencari galat, angka rusak, dan keadaan buntu.

Beberapa skrip memakai jalur folder kerja yang ditulis langsung di dalamnya. Sesuaikan sebelum dipakai.
