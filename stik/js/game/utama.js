'use strict';
// Halaman tanpa stik khusus: HP jadi penunjuk (touchpad). Di halaman utama tombolnya ada di kepala halaman, dan ikut turun waktu digulir.
{ const kepala = document.getElementById('stikHP'); let tampak = !!kepala;
  Stik.pasang({ game: 'utama', letak: { right: '20px', bottom: '20px' }, diam: !kepala, sembunyi: () => tampak && !Stik.ada(), main: () => false });
  if (kepala && Stik.cocok) { kepala.hidden = false; kepala.onclick = Stik.buka; new IntersectionObserver(L => { tampak = L[0].isIntersecting; Stik.segar(); }).observe(kepala); const t = document.getElementById('jadiStik'); if (t) t.hidden = true; if (/[?&]stik\b/.test(location.search)) { history.replaceState(null, '', location.pathname); Stik.buka(); } } }
