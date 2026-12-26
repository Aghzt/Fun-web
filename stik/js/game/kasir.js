'use strict';
// Kasir Senja: HP jadi penunjuk. Tahan dan geser di HP untuk menyeret barang di laptop.
Stik.pasang({ game: 'utama', letak: { left: '20px', bottom: '20px' }, sembunyi: () => (!!KS.main || !$('#lembar').hidden) && !Stik.ada(), main: () => false });
if (Stik.cocok) setInterval(() => Stik.segar(), 600);
