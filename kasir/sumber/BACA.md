# Kasir Senja: cara membuat ulang

Tokoh, wajah, dan kerangka dipinjam dari `../tarung/`, pose sehari-hari dari `../pulang-kampung/js/gerak3.js`. Kalau berkas itu berubah, jalankan lagi uji di bawah.

## Bentuk dan gambar
Tidak ada berkas model. Semua dibuat di browser saat game dimuat:
- `js/bentuk.js` pembuat jaring (balok, bubut, tabung, bola, kemasan bantal), `js/label.js` label kemasan, `js/barang.js` harga, sifat, dan bentuk 45 barang.
- `js/toko.js` ruang, rak, kulkas, meja, laci, hiasan, muka toko, dan huruf neon (`HURUF_N`). `js/uang.js` uang rancangan sendiri.
- `js/shader.js` cahaya: lampu plafon dan sinar jendela dihitung dengan rumus, pantulan meja dan jalan basah dari gambar cermin.
- Lihat semua label: `sumber/label.html`. Lihat toko dari beberapa sudut: `sumber/lihat.html`, lalu `foto('kasirP', 17)` di konsol.

## Cerita
`js/data.js`: `ORANG` (suara tiap warga), `GILIRAN` (sebelas giliran), `HIASAN`, `STIKER`. Tanda di percakapan: `D: ` Dimas bicara, `(` keterangan, `{ k, j, n }` pilihan, jawaban, dan nilai hatinya.

## Warung Kampung
- `js/data2.js` warga (`WARGAK`, meminjam model warga kota dengan `g` geseran warna), sepuluh kiriman Dimas (`KIRIMAN`), ikan, kerja tukang, dagangan, dan alat. `{P}` jadi Ibu atau Bapak, `{p}` jadi Bu atau Pak.
- `js/aturan2.js` uang, stok, utang, mancing, kiriman, dan simpanan (`kasir.simpan`, bagian `kampung`). `js/kampung.js` semua bentuk 3D dan warna langit tiap jam (`HARIK`). `js/warung.js` alur hari dan tiap kegiatan. `js/ui2.js` papan kegiatan, kulakan, nota, HP.
- Penjualan dicatat sekali lewat `tengah.beres`, barang di meja lewat `meja`, dan kegiatan yang selesai lewat `beres`. Jadi keluar di tengah jalan tidak menggandakan uang atau menghilangkan barang.
- Lihat kampung dari beberapa sudut: `sumber/kampung.html`, lalu `foto('depan', 16)` di konsol.

## Musik dan bunyi
- `python3 suara/lagu.py judul siang sore malam cerita radio tamat kampung dermaga kerja`, `python3 suara/bunyi2.py`, dan `python3 suara/bunyi.py efek s-toko s-tuang`. Alat musiknya milik Balap Senja.
- Tempo dan jumlah birama di `js/suara.js` (tabel `LAGU`) harus sama dengan `lagu.py`.

## Uji
Jalankan server di folder induk repo (contoh alamat `http://127.0.0.1:8765/Fun-web/kasir/`).
- `node uji-aturan.js` aturan saja, tanpa browser: uang, kantong, nilai, semua giliran.
- `node uji-main.js ALAMAT 0-10 412 808 teliti` bot memainkan giliran 1 sampai 11. `b6` untuk enam giliran bebas, `asal` untuk kasir yang ceroboh.
- `node uji-jari.js ALAMAT` sentuhan sungguhan di layar HP dengan putaran bingkai asli.
- `node uji-kasus.js ALAMAT` kasus tepi yang pernah rusak: dua buah di timbangan, layar diputar, internet putus, halaman ditutup saat adegan penutup, isi kantong, dan lainnya. Bisa pilih sebagian: `node uji-kasus.js ALAMAT timbangan,putarLayar`.
- `node uji-monyet.js ALAMAT benih detik` mengetuk dan menyeret apa saja secara acak.
- `node uji-kampung-aturan.js` simulasi uang Warung Kampung dengan tiga gaya main, tanpa browser.
- `node uji-kampung.js ALAMAT 0 10 412 808 teliti 90` bot memainkan Warung Kampung dari kiriman pertama sampai tamat. Dua angka pertama memilih kiriman awal dan akhir.
- `node uji-kampung-kasus.js ALAMAT` kasus tepi Warung Kampung: halaman dimuat ulang, keluar saat membayar, jeda, layar diputar, internet putus. Ada juga `jari` dan `monyet4`.
