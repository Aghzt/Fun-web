# Fun Web — Pulau Langit

Website santai untuk membangun kota sihir di atas awan, dibuat dengan HTML + JavaScript biasa (tanpa install apa pun).

## Isi sekarang

- `index.html` + folder `js/` — game **Pulau Langit**, RPG aksi pixel art (semua gambar dibuat dengan kode):
  - **Bab 1 (cerita reinkarnasi):** pekerja kantoran terbangun sebagai penyihir di dunia langit,
    dipanggil oleh Nirmala, sang Paus Agung. Pulau-pulau di sekitarnya dikuasai Kabut Kelam.
  - **Dunia terbuka:** Pulau Rumah di tengah, jembatan awan ke Hutan Jamur, Padang Kristal,
    Reruntuhan Bintang, dan Sarang Kabut (bos Raksasa Kabut).
  - **Pertarungan real-time:** Bola Cahaya, Hembusan Angin, Langkah Angin, Hujan Bintang, ramuan,
    level, EXP, peti harta, jendela status dengan peta.
  - **Mode bangun kota** (tombol palu): Rumah Jamur, Pohon Cahaya, Kebun Bulan, Jalan Batu, Kolam Bintang,
    Menara Penyihir, Lonceng Angin, 9 misi. Kota membuat pahlawan lebih kuat:
    Menara membuka Hujan Bintang dan menambah MP, Kebun Bulan menambah ramuan,
    pulau yang dimurnikan menaikkan pendapatan kota 10%.
  - Siang/malam dengan aurora, lentera dan kunang-kunang. Progres tersimpan otomatis.
- `js/gambar.js` (palet & sprite kota), `js/sprite-rpg.js` (sprite RPG), `js/kota.js` (kota),
  `js/dunia.js` (pulau & jembatan), `js/rpg.js` (pertarungan & cerita), `js/main.js` (layar, input, gambar).
- `fonts/` — huruf pixel Pixelify Sans (lisensi OFL, lihat `fonts/OFL-pixelify-sans.txt`).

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

Di HP:
- Geser sisi kiri layar untuk berjalan (joystick muncul di tempat jarimu).
- Tombol besar ✦ menembak Bola Cahaya ke musuh terdekat; ketuk sisi kanan layar untuk membidik.
- Tombol kecil: Hembusan Angin, Langkah Angin (menghindar), Hujan Bintang, ramuan.
- Tombol palu: mode bangun kota. Tombol buku: jendela status & peta.

Di komputer: WASD/panah jalan · Spasi/J serang · K angin · L/Shift lari · U bintang · H ramuan ·
B mode bangun · I status.

Tiap pulau dijaga Inti Kabut yang berperisai: kalahkan dulu makhluk kabut di pulau itu.
Kalau pingsan, Nirmala membawamu pulang (kehilangan 10% kristal).
