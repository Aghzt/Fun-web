'use strict';
// Halaman tanpa stik khusus: HP jadi penunjuk (touchpad). Tombolnya hanya tampil di halaman utama.
Stik.pasang({ game: 'utama', letak: { right: '20px', bottom: '20px' }, diam: !document.getElementById('bagi'), main: () => false });
