'use strict';
// Layar Sihir: kemudi halus, layar naik turun dengan tombol, pandangan digeser jempol kanan.
Stik.pasang({ game: 'layar', letak: { left: '50%', top: '14px', translate: '-50% 0' }, ringkas: () => pernahMain, main: () => !!kapal && Stik.ada() && $('muat').hidden,
  tiap: p => { kemudiPad = p.x; if (p.x) pernahMain = true; if (p.baru(0)) aturLayar(1); if (p.baru(1)) aturLayar(-1); if (p.baru(2)) { kapal.layar = 0; perbaruiLayarHUD(); } if (p.baru(3)) $('peta').classList.toggle('besar'); const [dx, dy] = p.lihat(); if (dx || dy) { kam.yawOff -= dx * 0.006; kam.pitch = jepit(kam.pitch + dy * 0.004, 0.04, 1.25); kam.tSentuh = t; } } });
