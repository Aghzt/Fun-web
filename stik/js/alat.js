'use strict';
// Laptop atau HP? Ukuran jari dan mouse saja tidak cukup: laptop layar sentuh sering mengaku tidak punya mouse. ?laptop dan ?hp memaksa.
globalThis.STIK_LAPTOP = (() => { const q = location.search, ua = navigator.userAgent, ada = m => matchMedia(m).matches; if (/[?&]laptop\b/.test(q)) return true; if (/[?&]hp\b/.test(q)) return false;
  if (/Android|iPhone|iPod|iPad|Mobile/i.test(ua)) return ada('(hover: hover) and (pointer: fine)'); // tablet dengan mouse
  if (/Windows NT|CrOS/.test(ua) || !navigator.maxTouchPoints) return true; return ada('(any-pointer: fine)'); })();
if (!globalThis.STIK_LAPTOP) document.documentElement.classList.add('hp');
