'use strict';
// Tarung Senja: dua HP bisa jadi dua pemain di satu layar.
Stik.pasang({ game: 'tarung', gaya: 'body.stik-ada #ajar.tombol2{display:none!important}', letak: { right: '20px', bottom: '20px' }, dua: 'Mau tarung berdua di satu layar? Sambungkan dua HP, lalu pilih Lawan teman, Berdua di komputer ini.', main: () => mode === 'tarung' && !jeda && $('#lembar').hidden, putus: () => { if (mode === 'tarung' && !(laga && laga.jenis === 'bareng') && $('#lembar').hidden) bukaJeda(); } });
