'use strict';
// Drone Nekat: gamenya sudah mengenal gamepad, tinggal memberi tahu kapan sedang terbang dan apakah gasnya berpegas.
Stik.pasang({ game: 'drone', letak: { right: '20px', top: '20px' }, main: () => lapis === 'terbang', opsi: () => ({ pegas: pegasGas(), tahan: S.gas }), putus: () => jeda() });
