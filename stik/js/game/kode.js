'use strict';
// Halaman stik yang dibuka di laptop: langsung menampilkan kode QR. Begitu HP tersambung, pindah ke halaman utama dan HP ikut.
{ const P = document.getElementById('panggung'); P.className = 'di-laptop'; P.innerHTML = '<div><h1>Fun Web</h1><p>Ini layar laptopnya. Pindai kotak QR pakai kamera HP.</p><p><button type="button" id="lagi">Tampilkan kode QR</button></p><p><a href="../">Semua game</a> <a href="?hp">Ini HP, mau ketik kode</a></p></div>'; let pergi = false;
  Stik.pasang({ game: 'utama', diam: true, main: () => false, sambung: () => { pergi = true; setTimeout(() => { location.href = '../'; }, 1500); } }); document.getElementById('lagi').onclick = () => { if (!pergi) Stik.buka(); }; Stik.buka(); }
