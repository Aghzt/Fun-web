'use strict';
// Wiraswasta: jempol untuk jalan dan naik motor, satu tombol aksi. KIRI dan KANAN memutar kamera, dan jadi aba-aba waktu jaga parkir.
{ let tk = false; const kerja = () => Kerja.a && G.mode === 'kerja' ? Kerja.a.id : '', cakap = () => !$('#dialog').hidden && !$('#dPilih').children.length, bayar = () => G.mode === 'kasir' && Toko.k && Toko.k.th === 'bayar' && !!Toko.k.kembali;
  Stik.pasang({ game: 'wira', letak: { right: '20px', bottom: '20px' }, main: () => !!W.S && G.mode !== 'judul' && $('#hp').hidden && $('#lembar').hidden && !bayar() && kerja() !== 'laundry' && ($('#dialog').hidden || cakap()),
    tiap: p => { IN.jx = p.x; IN.jy = p.y; const a = p.tahan(0) || p.baru(0); if (a !== tk) { tk = a; Stik.kunci('KeyE', a); } if (kerja() === 'parkir') { if (p.baru(4)) Kerja.tombol('kiri'); if (p.baru(5)) Kerja.tombol('kanan'); return; } for (const [b, c] of [[2, 'KeyH'], [3, 'KeyM'], [4, 'KeyQ'], [5, 'KeyR'], [9, 'Escape']]) if (p.baru(b)) Stik.tombol(c); } }); }
