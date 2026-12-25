'use strict';
// Semua bunyi dan musik dibuat langsung oleh peramban, tanpa berkas audio
const Suara = (() => {
  let C, U, SF, MU, gema, bis, vS = .8, vM = .5, jm = 0, kt = 0, jalan = false, dengung = null; const R = Math.random;
  function siap() { if (C) { if (C.state === 'suspended' && !document.hidden) C.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { C = new A(); } catch (e) { return; } U = C.createDynamicsCompressor(); U.threshold.value = -18; U.ratio.value = 5; U.connect(C.destination); SF = C.createGain(); MU = C.createGain(); SF.connect(U); MU.connect(U); const n = C.sampleRate * 2; bis = C.createBuffer(1, n, C.sampleRate); const d = bis.getChannelData(0); for (let i = 0; i < n; i++) d[i] = R() * 2 - 1; gema = C.createConvolver(); const L = C.sampleRate * 2.4 | 0, ir = C.createBuffer(2, L, C.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); for (let i = 0; i < L; i++) q[i] = (R() * 2 - 1) * Math.pow(1 - i / L, 3.4); } gema.buffer = ir; const g = C.createGain(); g.gain.value = .30; gema.connect(g); g.connect(U); atur(vS, vM); if (!jalan) { jalan = true; setInterval(musik, 90); } }
  function atur(s, m) { vS = s; vM = m; if (!C) return; SF.gain.value = s * 2.7; MU.gain.value = m * 2.6; }
  const env = (g, t, a, d, v) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  function nada(f, d, v, o = {}) { const t = o.t ?? C.currentTime + .004, q = C.createOscillator(), g = C.createGain(); q.type = o.j || 'sine'; q.frequency.setValueAtTime(f, t); if (o.f2) q.frequency.exponentialRampToValueAtTime(o.f2, t + d); env(g, t, o.a || .003, d, v); q.connect(g); g.connect(o.ke || SF); if (o.gema) g.connect(gema); q.start(t); q.stop(t + d + .1); }
  function desau(f, d, v, o = {}) { const t = o.t ?? C.currentTime + .004, s = C.createBufferSource(), k = C.createBiquadFilter(), g = C.createGain(); s.buffer = bis; k.type = o.j || 'bandpass'; k.frequency.setValueAtTime(f, t); if (o.f2) k.frequency.exponentialRampToValueAtTime(o.f2, t + d); k.Q.value = o.q || 1; env(g, t, o.a || .003, d, v); s.connect(k); k.connect(g); g.connect(o.ke || SF); if (o.gema) g.connect(gema); s.start(t, R() * 1.4, d + .2); }
  const kaca = (f, v, d = 1.1, t) => { for (const [k, a] of [[1, 1], [2.76, .42], [5.4, .20], [8.9, .08]]) nada(f * k, d / Math.sqrt(k), v * a, { gema: 1, t }); };
  const B = {
    klik: () => { nada(900, .035, .20, { j: 'triangle', f2: 500 }); desau(2600, .02, .10); },
    ambil: () => { desau(1400, .07, .10, { f2: 2600 }); nada(520, .06, .16, { j: 'triangle', f2: 760 }); },
    pasang: () => { nada(150, .12, .32, { f2: 70 }); desau(900, .05, .22); kaca(1318, .11); kaca(1976, .06, .9, C.currentTime + .07); },
    salah: () => { nada(196, .20, .20, { j: 'triangle', f2: 150 }); nada(139, .26, .16, { j: 'triangle', f2: 110, t: C.currentTime + .09 }); },
    benar: () => { [784, 988, 1318].forEach((f, i) => kaca(f, .10, .9, C.currentTime + i * .075)); },
    sakelar: () => { desau(3000, .02, .4); nada(220, .05, .35, { j: 'square', f2: 110 }); nada(60, 1.4, .16, { j: 'sawtooth', f2: 120, a: .25, t: C.currentTime + .06 }); },
    nyala: () => { [392, 494, 587, 784, 988].forEach((f, i) => kaca(f, .11, 1.6, C.currentTime + .12 * i)); nada(98, 1.8, .18, { a: .3 }); },
    kapur: () => desau(2400 + R() * 1600, .05, .05, { q: 3 }),
    detak: () => { nada(62, .14, .42, { f2: 40 }); nada(74, .10, .26, { f2: 48, t: C.currentTime + .26 }); },
    napas: () => desau(700, 1.5, .05, { f2: 1200, a: .7, q: .6 }),
    saraf: () => { nada(1400, .06, .22, { j: 'square', f2: 300 }); desau(3000, .05, .5); },
    tetes: () => nada(700, .09, .12, { f2: 1500 }),
  };
  // musik: kotak musik pelan bertempo tiga, dan jarum jam lab
  const N = m => 440 * Math.pow(2, (m - 69) / 12), AK = [[57, 64, 69, 72], [53, 60, 65, 69], [55, 62, 67, 71], [52, 59, 64, 68], [57, 64, 69, 72], [50, 57, 62, 65], [52, 59, 64, 68], [57, 64, 69, 76]], LG = [76, 0, 81, 0, 79, 77, 76, 0, 72, 0, 0, 74, 74, 0, 79, 0, 77, 76, 74, 0, 71, 0, 0, 0, 72, 0, 76, 0, 81, 0, 77, 0, 74, 0, 81, 80, 76, 0, 83, 0, 80, 76, 81, 0, 0, 0, 0, 0];
  let papan = false; function musik() { if (!C || C.state !== 'running' || vM <= 0 || document.hidden) { if (C) jm = C.currentTime + .1; return; } const s = .30; if (jm < C.currentTime - .2) jm = C.currentTime + .1; while (jm < C.currentTime + .3) { const k = kt % 48, b = Math.floor(k / 6), a = AK[b], q = k % 6, t = jm; if (q === 0) nada(N(a[0] - 12), 1.5, .085, { ke: MU, t, j: 'triangle', a: .01 }); if (q === 2 || q === 4) { nada(N(a[1]), .8, .028, { ke: MU, t, gema: 1 }); nada(N(a[2]), .8, .028, { ke: MU, t, gema: 1 }); } const m = LG[k]; if (m && Math.floor(kt / 48) % 3 !== 2) { nada(N(m + 12), 1.1, papan ? .018 : .034, { ke: MU, t, gema: 1 }); nada(N(m + 12) * 3.01, .3, .008, { ke: MU, t }); } if (kt % 3 === 0) desau(kt % 6 ? 2300 : 3000, .012, .030, { ke: MU, t, q: 6 }); kt++; jm += s; } }
  return { siap, atur, main(n) { if (!C || C.state !== 'running' || vS <= 0 || !B[n]) return; try { B[n](); } catch (e) { (window.__galat = window.__galat || []).push('suara ' + e.message); } }, set papan(v) { papan = v; }, get C() { return C; }, diam() { if (C) C.suspend(); } };
})();
document.addEventListener('visibilitychange', () => { if (document.hidden) Suara.diam(); else if (Suara.C) Suara.siap(); });
