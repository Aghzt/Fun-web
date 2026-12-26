# Stik HP

HP dan laptop bertemu lewat kode lima huruf, lalu tersambung langsung (WebRTC) memakai `balap-senja/js/sambung.js` dengan awalan nama sendiri (`funstik-`). Laptop yang jadi tuan rumah.

## Alur

1. Laptop: `Stik.pasang({...})` dari `js/game/<game>.js`. Tombol di menu membuka kode QR.
2. HP: `stik/?k=KODE`, ketuk Mulai (layar penuh, kunci mendatar, sensor, layar tetap menyala).
3. Laptop mengirim `tata` (game apa, sedang main atau di menu, nomor pemain). HP menggambar stik dari `js/tata.js` atau touchpad.
4. HP mengirim paket 22 bita lewat jalur cepat: 4 sumbu, gas, 32 tombol, geseran berjalan, nomor urut. Sampai 60 kali sedetik waktu ada gerakan, 10 kali waktu diam. Tidak ada paket 0,9 detik berarti semua tombol dianggap lepas.
5. Kode disimpan di `sessionStorage` laptop, jadi halaman berikutnya membuka ruangan yang sama dan HP menyusul.

## Menambah game

- Tambah satu entri di `TATA` (`js/tata.js`): warna, huruf, tuas, dan tombol. Nomor `b` mengikuti gamepad standar.
- Tulis `js/game/<nama>.js`:
  - `main()` benar kalau pemain sedang mengendalikan sesuatu, salah kalau di menu (HP jadi touchpad).
  - Game yang sudah membaca gamepad tidak perlu apa-apa lagi. Yang belum, isi `tiap(p, dt)`: `p.x p.y p.x2 p.y2`, `p.tahan(b)`, `p.baru(b)`, `p.lihat()`. Gamepad sungguhan ikut lewat jalan yang sama.
  - `info()` teks kecil di tombol bertanda `info`. `opsi()` keadaan awal seperti letak gas. `putus()` dipanggil waktu HP hilang, biasanya untuk menjeda. `gaya` CSS tambahan, `body.stik-ada` berarti ada HP.
- Pasang dua `<script>` di akhir `index.html` gamenya.

## Uji

Perlu server berkas di `http://127.0.0.1:8765/Fun-web/`, perantara lokal (`balap-senja/sumber/uji/perantara.js`), dan Playwright. `GAMBAR=folder` menyimpan potret layar.

```
node uji/sambung_uji.js              # QR, kode salah, penunjuk, pindah halaman, muat ulang, dua HP
node uji/main_uji.js drone balap     # main dari HP: drone balap tarung batas kos layar pulang pulau
node uji/miring_uji.js               # arah kemiringan dihitung dari letak HP sebenarnya, juga untuk Batas Suara
node uji/ketik_uji.js                # mengetik dari HP, lama perjalanan tombol, HP mendadak diam
node uji/layar_uji.js                # semua tata letak di tujuh ukuran layar HP
node uji/jalur_uji.js                # server utama mati di salah satu atau kedua sisi, semua mati (perlu papan MQTT lokal di :9300)
node uji/laptop_uji.js               # laptop tanpa mouse, HP mode desktop, iPad, halaman stik dibuka di laptop
node uji/kamera_uji.js               # pindai QR di dalam halaman, izin kamera membuka alamat lokal, layar "jalurnya tertutup"
node uji/penerus_uji.js              # semua data lewat server penerus (TURN), bawaannya coturn lokal
node uji/cek_uji.js                  # halaman cek.html: penerus hidup, sandi salah, server mati
node uji/penuh_uji.js                # empat HP, HP kelima ditolak, tempat kosong dipakai lagi
node uji/semua_uji.js warung igd     # halaman terbuka tanpa galat dan HP menyusul
```

Penerus lokal: `turnserver -n -L 127.0.0.1 -E 127.0.0.1 -p 3478 -a -u uji:uji -r uji --allow-loopback-peers --no-tls --no-dtls` (paket `coturn`). Jangan pakai `node-turn` dari npm: putus sendiri sesudah sekitar 40 detik.

`LUAR=1` memakai perantara internet yang asli, `AKAR=https://aghzt.github.io/Fun-web/` menguji situs yang sudah terbit.

Jalur pertemuan: `0.peerjs.com` dulu, lalu 1,8 detik kemudian tiga papan MQTT umum diketuk bersamaan. Dicoba dan tidak dipakai: `ntfy.sh` menolak permintaan dari situs ini, `mqtt.eclipseprojects.io` port 443 tidak menjawab (Desember 2026). Laptop menunggu di semuanya. Isi pesan di papan umum diacak dengan kunci dari kode ruangan. Kode dan QR dibuat di laptop, jadi tampil walau servernya belum terjangkau.

Kalau tidak ada jalur langsung (beda jaringan, terutama seluler), dibutuhkan server penerus: daftarnya `PENERUS` di `sambung.js`, dipakai juga oleh main bareng di Balap, Tarung, dan Batas Suara. Sekarang ExpressTURN paket gratis. `stik/cek.html` membuktikan dari alat pemain apakah penerusnya hidup dan berapa jedanya.

Laptop yang memakai hotspot HP: browser HP menyembunyikan alamat lokalnya sampai izin kamera diberikan, jadi halaman gagalnya menawarkan itu.

Laptop atau HP ditentukan `js/alat.js` (`?laptop` dan `?hp` memaksa). Halaman `stik/` yang dibuka di laptop langsung menampilkan kode QR.

Perantara umum `0.peerjs.com` memutus pesan yang bentuknya bukan PeerJS. Pembungkusnya `BUNGKUS` di `sambung.js`, dan perantara lokal menirukan aturan yang sama.
