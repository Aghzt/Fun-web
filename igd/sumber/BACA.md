# Sumber aset IGD Malam Ini

Skrip Python untuk membuat isi `../aset/`. Butuh `bpy`, `numpy`, `scipy`, `pillow`, dan salinan repo MakeHuman di folder
`makehuman/` (yang dipakai hanya datanya, lisensi CC0). Buat dulu folder `peta/`.

1. Kulit: `ao.py`, lalu `lukis.py`.
2. Orang, rambut, baju, ekspresi: `paket.py`.
3. Ruangan: `panggang.py 150 1536` (sekitar 12 menit), lalu `ekspor_ruang.py`.
4. Dokter jaga: `tokoh.py`. Katana: `katana_saja.py`, lalu `ekspor_ruang.py`.

Kain dan rambut yang jatuh karena gravitasi:

1. `python gravitasi.py` mensimulasikan baju tiap orang (tegak dan berbaring) dan menulis `kain_<nama>.npz`.
2. `python gravitasi2.py lina ratna sri maya nisa cika naya` menjatuhkan kerudung dan rambut panjang, menulis `jatuh_<nama>.npz`.
3. Salin `dokter.json` dan `dokter.bin.gz` hasil `tokoh.py` menjadi `dokter_asli.json` dan `dokter_asli.bin.gz`, lalu jalankan `python paket.py`.
