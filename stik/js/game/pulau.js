'use strict';
// Pulau Langit: jalan dengan jempol, serangan dan sihir dengan tombol.
{ const T = {}; const tahan = (p, b, c) => { const a = p.tahan(b); if (a !== !!T[b]) { T[b] = a; Stik.kunci(c, a); } };
  Stik.pasang({ game: 'pulau', letak: { left: '50%', bottom: '14px', translate: '-50% 0' }, ringkas: () => !!(S && S.rpg && S.rpg.intro), main: () => Stik.ada() && (jelajah() && !paused() || !!DLG.q || ceritaI >= 0),
    tiap: p => { const c = !!DLG.q || ceritaI >= 0; INPUT.jx = c ? 0 : p.x; INPUT.jy = c ? 0 : p.y; if (c) { if (T[0]) { T[0] = false; Stik.kunci('KeyJ', false); } if ([0, 1, 2, 3, 4, 5, 6, 7].map(b => p.baru(b)).some(Boolean)) Stik.tombol('Space'); return; } p.baru(0); tahan(p, 0, 'KeyJ'); for (const [b, k] of [[1, 'KeyE'], [2, 'KeyK'], [3, 'KeyL'], [4, 'KeyU'], [5, 'KeyH'], [6, 'Digit1'], [7, 'Digit2'], [8, 'KeyI']]) if (p.baru(b)) Stik.tombol(k); if (p.baru(9)) $('b-menu') && $('b-menu').click(); } }); }
