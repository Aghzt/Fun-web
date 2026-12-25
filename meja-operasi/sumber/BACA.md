# Sumber aset Meja Operasi

Semua bentuk (alat, organ, dinding perut, kain) dibuat di peramban oleh `js/`. Yang disimpan sebagai berkas hanya teksturnya.

1. `python tekstur.py` membuat 15 tekstur ubin jaringan (kulit, lemak, aponeurosis, otot, peritoneum, usus, dan lainnya) ke folder `tex/`. Butuh `numpy`, `scipy`, dan `pillow`. Nama tekstur bisa ditulis di belakang untuk membuat sebagian saja.
2. `python kemastex.py` mengemasnya menjadi `../aset/jaringan.webp` (warna) dan `../aset/jaringan-n.webp` (arah permukaan dan kekasaran). Sesuaikan jalur `D` di dalamnya.
3. `node bot.js apendiks,hernia,kole,jahit` memainkan operasi lewat sentuhan asli di peramban, mengikuti garis petunjuk, sampai laporan operasi. Tambahkan lebar, tinggi, dan folder foto kalau perlu, misalnya `node bot.js kole 412 808 foto`. Butuh Playwright dan server di `http://localhost:8765/Fun-web/`.

## Cara kerja jaringan

`js/jaringan.js` tidak memakai DOM, jadi bisa diuji di Node. Dinding tubuh adalah tumpukan lapisan. Tiap lapisan punya garis sayatan sendiri, kedalaman dan lebar bukaan di sepanjang garis itu, serta arah serat.
Bukaan bergerak menuju lebar yang ditentukan renggang alami, retraktor, dan jahitan. Permukaannya digambar dengan kisi elips yang berpusat di garis sayatan, jadi tepi luka selalu tepat di garisnya.
Apendiks dan mesoapendiks memakai titik dan jarak (position based dynamics).

## Rujukan isi

- Apendisitis: Di Saverio dkk., World J Emerg Surg 2020;15:27, doi:10.1186/s13017-020-00306-3
- Hernia: HerniaSurge Group, Hernia 2018;22:1-165, doi:10.1007/s10029-017-1668-x
- Kolesistektomi: Brunt dkk., Surg Endosc 2020;34:2827-2855, doi:10.1007/s00464-020-07568-7
- Penutupan dinding perut: Deerenberg dkk., Br J Surg 2022;109:1239-1250, doi:10.1093/bjs/znac302
- Checklist keselamatan bedah: Haynes dkk., N Engl J Med 2009;360:491-499, doi:10.1056/NEJMsa0810119
- OSATS: Martin dkk., Br J Surg 1997;84:273-278, doi:10.1046/j.1365-2168.1997.02502.x

Pedoman itu dipakai untuk keputusan (indikasi, antibiotik, mesh, CVS, port). Urutan teknik dan kiat tangan ditulis dari pengetahuan umum bedah dan belum ditinjau dokter bedah.
