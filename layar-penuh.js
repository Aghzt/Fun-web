// Tombol layar penuh yang dipakai bersama: beri atribut data-penuh pada tombol mana pun.
// data-penuh="teks" memakai tulisan, selain itu ikon. Tombol L di kibor juga berfungsi.
'use strict';
const LayarPenuh = (() => {
  const D = document, E = D.documentElement, KUNCI = 'funweb.penuh', kini = () => D.fullscreenElement || D.webkitFullscreenElement, minta = E.requestFullscreen || E.webkitRequestFullscreen, bisa = !!minta && (D.fullscreenEnabled ?? D.webkitFullscreenEnabled ?? true), apel = /iPhone|iPod|iPad/.test(navigator.userAgent), terpasang = !kini() && matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches || navigator.standalone === true;
  const ikon = d => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" style="display:block;margin:auto"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`, MASUK = ikon('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'), KELUAR = ikon('M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5');
  const ingat = v => { try { v ? localStorage.setItem(KUNCI, '1') : localStorage.removeItem(KUNCI); } catch (e) { } }, dulu = () => { try { return localStorage.getItem(KUNCI) === '1'; } catch (e) { return false; } };
  let e, tm; const kabar = t => { if (!e) { e = D.createElement('div'); e.setAttribute('role', 'status'); e.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 74px);translate:-50% 0;z-index:9999;width:max-content;max-width:min(360px,88vw);padding:12px 16px;border-radius:12px;background:#2c1840;color:#fffaf0;font:600 16px/1.35 system-ui,sans-serif;text-align:center;box-shadow:0 8px 24px rgba(20,6,30,.4);pointer-events:none'; D.body.append(e); } e.hidden = false; e.textContent = t; clearTimeout(tm); tm = setTimeout(() => { e.hidden = true; }, 5500); };
  const masuk = diam => { if (!bisa) { if (!diam) kabar(apel ? 'Di iPhone: ketuk Bagikan, lalu Tambahkan ke Layar Utama. Buka dari ikonnya supaya layarnya penuh.' : 'Peramban ini belum mendukung layar penuh.'); return; } try { const r = minta.call(E, { navigationUI: 'hide' }); if (r && r.then) r.then(() => ingat(true)).catch(() => diam || kabar('Layar penuh ditolak peramban. Coba ketuk sekali lagi.')); else ingat(true); } catch (x) { if (!diam) kabar('Layar penuh belum bisa di peramban ini.'); } };
  const keluar = () => (D.exitFullscreen || D.webkitExitFullscreen).call(D), ganti = () => kini() ? keluar() : masuk();
  const rupa = b => { const p = !!kini(), t = p ? 'Keluar layar penuh' : 'Layar penuh'; if (b.dataset.penuh === 'teks') b.textContent = t; else { b.innerHTML = p ? KELUAR : MASUK; b.setAttribute('aria-label', t); b.title = t + ' (L)'; } b.hidden = terpasang; };
  const pasang = b => { b.addEventListener('click', () => { ganti(); b.blur(); }); rupa(b); }, semua = () => D.querySelectorAll('[data-penuh]').forEach(rupa);
  for (const n of ['fullscreenchange', 'webkitfullscreenchange']) D.addEventListener(n, () => { semua(); if (!kini() && D.visibilityState === 'visible') ingat(false); });
  addEventListener('keydown', x => { if (x.key.toLowerCase() === 'l' && !x.repeat && !x.ctrlKey && !x.metaKey && !x.altKey && !/INPUT|TEXTAREA|SELECT/.test(x.target.tagName) && !terpasang) ganti(); });
  D.querySelectorAll('[data-penuh]').forEach(pasang);
  // lanjutkan(): dipanggil dari ketukan mulai, masuk lagi kalau terakhir kali memang memakai layar penuh
  return { pasang, ganti, lanjutkan() { if (bisa && !terpasang && !kini() && dulu()) masuk(true); }, get aktif() { return !!kini(); } };
})();
