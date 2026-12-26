'use strict';
// Pulang Kampung: jalan dengan jempol, satu tombol besar untuk semua kerjaan. Percakapan ikut tombol itu, pilihan jawaban pakai penunjuk.
{ let tk = false; const cakap = () => !$('#dialog').hidden && !$('#dPilih').children.length;
  Stik.pasang({ game: 'pulang', letak: { right: '20px', bottom: '20px' }, main: () => !!KP && !UI.hias && !UI.terbuka && (G.mode === 'main' && $('#dialog').hidden || G.mode === 'acara' || cakap()),
    tiap: p => { IN.jx = p.x; IN.jy = p.y; const a = p.tahan(0) || p.baru(0); if (a !== tk) { tk = a; Stik.kunci('KeyE', a); } for (const [b, c] of [[2, 'KeyI'], [3, 'KeyM'], [1, 'KeyC'], [4, 'KeyQ'], [5, 'KeyR'], [9, 'Escape']]) if (p.baru(b)) Stik.tombol(c); } }); }
