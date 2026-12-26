'use strict';
// Balap Senja: nama item yang sedang dibawa ikut tampil di tombol HP.
Stik.pasang({ game: 'balap', gaya: 'body.stik-ada [data-ajar]::after{display:none!important}', letak: { right: '20px', bottom: '20px' }, main: () => layar === 'balap' && $('#tutup').hidden, info: () => (saya && saya.item && ITEM[saya.item] ? ITEM[saya.item][0] + (saya.jml > 1 ? ' x' + saya.jml : '') : ''), putus: () => jeda() });
