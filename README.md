# Fun Web — Pulau Langit

Website santai untuk membangun kota sihir di atas awan, dibuat dengan HTML + JavaScript biasa (tanpa install apa pun).

## Isi sekarang

- `index.html` — game **Pulau Langit** (pixel art, semua gambar dibuat dengan kode):
  - Bangun Rumah Jamur, Pohon Cahaya, Kebun Bulan, Jalan Batu, Kolam Bintang,
    Menara Penyihir dan Lonceng Angin di pulau melayang.
  - Ketuk paus terbang yang berkilau untuk dapat kristal.
  - Perluas pulau, jaga warga tetap bahagia, selesaikan 9 misi.
  - Siang/malam dengan aurora, lentera dan kunang-kunang.
  - Progres tersimpan otomatis di browser, kristal tetap bertambah saat ditinggal.

- `style-preview.html` — perbandingan 6 gaya art dengan peta kota yang sama:
  1. Isometrik Cozy
  2. Pixel Art (dipilih)
  3. Flat Top-down
  4. Low-poly 3D (bisa diputar dengan digeser)
  5. Sketsa / Buku Cerita
  6. Neon / Cyber

## Main di HP (pasang sebagai aplikasi)

Link game: https://aghzt.github.io/Fun-web/

1. Buka link di Chrome Android.
2. Ketuk tombol ⤓ di kanan atas game, atau menu ⋮ → **Instal aplikasi** /
   **Tambahkan ke layar utama**.
3. Pulau Langit muncul sebagai ikon, terbuka layar penuh, dan bisa dimainkan tanpa internet.

Di iPhone: buka di Safari → Bagikan → **Tambah ke Layar Utama**.

File PWA: `manifest.webmanifest`, `sw.js` (simpanan offline) dan folder `icons/`.
Kalau daftar file game berubah, naikkan versi `CACHE` di `sw.js`.

## Cara main

- Pilih bangunan di bawah, lalu ketuk petak kosong.
- Geser layar untuk melihat-lihat, cubit atau scroll untuk zoom.
- Tombol ☾/☀ untuk ganti siang/malam.
