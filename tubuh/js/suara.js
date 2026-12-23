'use strict';
// Musik dan efek suara dibuat langsung dengan Web Audio. Detak jantung mengikuti tanda vital dan radang.
const Suara = (() => {
  let ac = null, induk, musik, efek, gema, timer = 0, berikut = 0, ketuk = 0, lagu = 0, on = { musik: true, efek: true }, akhir = {}, detakT = 0;
  const kondisi = { radang: 10, vital: 1, main: false };
  // akor per level (nada MIDI); suasana beda tiap preparat
  const AKOR = [
    [[45, 52, 57, 60, 64], [41, 48, 57, 60, 65], [48, 55, 60, 64, 67], [43, 50, 59, 62, 67]],
    [[42, 49, 57, 61, 64], [38, 45, 57, 62, 66], [45, 52, 57, 61, 64], [40, 47, 56, 59, 64]],
    [[43, 50, 58, 62, 65], [39, 46, 58, 63, 67], [46, 53, 58, 62, 65], [41, 48, 57, 60, 65]],
    [[40, 47, 55, 59, 62], [36, 43, 55, 60, 64], [45, 52, 57, 60, 64], [38, 45, 54, 57, 62]],
    [[38, 45, 53, 57, 60], [46, 53, 58, 62, 65], [43, 50, 58, 62, 67], [45, 52, 57, 61, 64]],
    [[44, 51, 59, 63, 66], [40, 47, 59, 64, 68], [47, 54, 59, 63, 66], [42, 49, 58, 61, 66]],
    [[37, 44, 52, 56, 59], [45, 52, 57, 61, 64], [40, 47, 56, 59, 64], [44, 51, 56, 60, 63]],
    [[41, 48, 56, 60, 63], [37, 44, 56, 61, 65], [44, 51, 56, 60, 63], [36, 43, 52, 58, 60]],
  ];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function siap() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A();
    induk = ac.createDynamicsCompressor(); induk.threshold.value = -16; induk.ratio.value = 5; induk.connect(ac.destination);
    musik = ac.createGain(); musik.gain.value = on.musik ? 0.5 : 0; musik.connect(induk); efek = ac.createGain(); efek.gain.value = on.efek ? 0.7 : 0; efek.connect(induk);
    gema = ac.createDelay(1.2); gema.delayTime.value = 0.42; const f = ac.createGain(); f.gain.value = 0.36; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1900; gema.connect(lp); lp.connect(f); f.connect(gema); const bs = ac.createGain(); bs.gain.value = 0.5; lp.connect(bs); bs.connect(musik);
    berikut = ac.currentTime + 0.1; timer = setInterval(jadwal, 110);
  }
  function nada(f, t, d, tipe, g, tujuan, o = {}) {
    const s = ac.createOscillator(), v = ac.createGain(); s.type = tipe; s.frequency.setValueAtTime(f, t); if (o.ke) s.frequency.exponentialRampToValueAtTime(Math.max(20, o.ke), t + (o.kt || d)); if (o.geser) s.detune.value = o.geser;
    v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + (o.naik || 0.006)); v.gain.exponentialRampToValueAtTime(0.0001, t + d); let u = s; if (o.lp) { const q = ac.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = o.lp; u.connect(q); u = q; } u.connect(v); v.connect(tujuan); if (o.gema) v.connect(gema); s.start(t); s.stop(t + d + 0.05);
  }
  let bNoise = null; function desis(t, d, fr, q, g, tujuan, o = {}) {
    if (!bNoise) { bNoise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const x = bNoise.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(); s.buffer = bNoise; s.loop = true; const f = ac.createBiquadFilter(); f.type = o.tipe || 'bandpass'; f.frequency.setValueAtTime(fr, t); if (o.ke) f.frequency.exponentialRampToValueAtTime(o.ke, t + d); f.Q.value = q; const v = ac.createGain(); v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(g, t + (o.naik || 0.005)); v.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f); f.connect(v); v.connect(tujuan); s.start(t, Math.random() * 0.8); s.stop(t + d + 0.05);
  }
  function jadwal() {
    if (!ac || ac.state !== 'running') return; const now = ac.currentTime; if (berikut < now - 0.5) berikut = now + 0.05;
    const teg = Math.min(1, kondisi.radang / 75), bpm = kondisi.main ? 74 + teg * 26 : 64, lang = 60 / bpm / 2;
    while (berikut < now + 0.32) {
      const A = AKOR[lagu % AKOR.length], bar = Math.floor(ketuk / 16) % 4, k = ketuk % 16, ak = A[bar], t = berikut;
      if (on.musik) {
        if (k === 0) { ak.slice(1).forEach((m, i) => { for (const g of [-6, 6]) nada(hz(m), t, lang * 17, 'sawtooth', 0.017, musik, { naik: lang * 5, geser: g, lp: 420 + teg * 900 + i * 60 }); }); nada(hz(ak[0] - 12), t, lang * 15, 'sine', 0.13, musik, { naik: 0.4 }); }
        const pola = [0, 2, 4, 1, 3, 4, 2, 3]; if ((k % 2 === 0 && Math.random() < 0.72) || (kondisi.main && teg > 0.45 && Math.random() < 0.5)) { const m = ak[pola[(ketuk + bar) % 8] % ak.length] + (Math.random() < 0.3 ? 24 : 12); nada(hz(m), t + Math.random() * 0.012, 0.85, 'triangle', 0.045 + Math.random() * 0.025, musik, { gema: true }); }
        if (kondisi.main && teg > 0.6 && k % 2 === 1) desis(t, 0.05, 6200, 1.5, 0.02 * teg, musik);
        if (kondisi.main && teg > 0.75 && k % 8 === 0) nada(hz(ak[0] + 13), t, lang * 7, 'sine', 0.03, musik, { naik: 0.3 });
      }
      ketuk++; berikut += lang;
    }
    if (kondisi.main && on.efek) { // detak jantung
      const bpmJ = 66 + kondisi.radang * 0.55 + (1 - kondisi.vital) * 45, k2 = 0.09 + (1 - kondisi.vital) * 0.3 + Math.max(0, kondisi.radang - 50) * 0.004; if (detakT < now) detakT = now + 0.02;
      while (detakT < now + 0.25) { nada(64, detakT, 0.16, 'sine', k2, efek, { ke: 38 }); nada(56, detakT + 0.2, 0.13, 'sine', k2 * 0.7, efek, { ke: 34 }); detakT += 60 / bpmJ; }
    }
  }
  const S = {
    telan: t => nada(230 + Math.random() * 90, t, 0.16, 'sine', 0.13, efek, { ke: 90 }), pecah: t => { desis(t, 0.09, 1500 + Math.random() * 900, 3, 0.1, efek); nada(520, t, 0.07, 'sine', 0.05, efek, { ke: 240 }); }, netral: t => nada(1250 + Math.random() * 300, t, 0.1, 'sine', 0.045, efek, { ke: 780 }),
    lisis: t => { desis(t, 0.28, 900, 1.2, 0.16, efek, { ke: 220 }); nada(170, t, 0.25, 'triangle', 0.12, efek, { ke: 55 }); }, apoptosis: t => { nada(640, t, 0.22, 'sine', 0.07, efek, { ke: 300 }); nada(420, t + 0.06, 0.24, 'sine', 0.06, efek, { ke: 190 }); }, infeksi: t => nada(380, t, 0.3, 'sawtooth', 0.06, efek, { ke: 150, lp: 900 }),
    keluar: t => { nada(150, t, 0.2, 'sine', 0.2, efek, { ke: 330 }); desis(t, 0.12, 700, 1, 0.05, efek); }, sinyal: t => { nada(700, t, 0.35, 'sine', 0.07, efek, { ke: 1050, gema: true }); nada(1050, t + 0.09, 0.35, 'sine', 0.05, efek, { gema: true }); }, tembak: t => nada(1500, t, 0.06, 'triangle', 0.025, efek, { ke: 900 }), imunMati: t => nada(240, t, 0.35, 'triangle', 0.09, efek, { ke: 80 }), net: t => desis(t, 0.5, 2400, 1.4, 0.11, efek, { ke: 600 }),
    antigen: t => [659, 784, 988, 1319].forEach((f, i) => nada(f, t + i * 0.09, 0.5, 'triangle', 0.09, efek, { gema: true })), gelombang: t => { nada(110, t, 0.9, 'sawtooth', 0.1, efek, { lp: 700, naik: 0.08 }); nada(165, t + 0.02, 0.9, 'sawtooth', 0.07, efek, { lp: 800, naik: 0.1 }); }, siklus: t => { desis(t, 1.1, 300, 0.8, 0.22, efek, { ke: 90 }); nada(90, t, 1, 'sine', 0.25, efek, { ke: 35 }); },
    kem: t => { desis(t, 0.7, 400, 0.9, 0.13, efek, { ke: 3600, naik: 0.25 }); nada(330, t, 0.7, 'sine', 0.08, efek, { ke: 660, gema: true }); }, meta: t => { nada(300, t, 0.8, 'sawtooth', 0.11, efek, { ke: 90, lp: 1000 }); }, klik: t => nada(620, t, 0.05, 'triangle', 0.06, efek, { ke: 480 }), tolak: t => nada(170, t, 0.13, 'square', 0.05, efek, { lp: 700 }),
    menang: t => [523, 659, 784, 1047, 1319].forEach((f, i) => { nada(f, t + i * 0.13, 1.1, 'triangle', 0.12, efek, { gema: true }); nada(f / 2, t + i * 0.13, 0.9, 'sine', 0.08, efek); }), kalah: t => [392, 349, 311, 233].forEach((f, i) => nada(f, t + i * 0.26, 0.9, 'triangle', 0.12, efek, { gema: true })), bintang: t => [1175, 1568].forEach((f, i) => nada(f, t + i * 0.07, 0.6, 'triangle', 0.1, efek, { gema: true })),
  };
  const JEDA = { telan: 0.07, pecah: 0.06, netral: 0.06, tembak: 0.09, infeksi: 0.12, lisis: 0.12, apoptosis: 0.1 };
  return {
    siap, kondisi, lagu(i) { lagu = i; ketuk = 0; },
    main(j) { if (!ac || !on.efek || !S[j] || ac.state !== 'running') return; const t = ac.currentTime; if (akhir[j] && t - akhir[j] < (JEDA[j] || 0.03)) return; akhir[j] = t; S[j](t + 0.004); },
    atur(m, e) { on = { musik: m, efek: e }; if (ac) { musik.gain.setTargetAtTime(m ? 0.5 : 0, ac.currentTime, 0.1); efek.gain.setTargetAtTime(e ? 0.7 : 0, ac.currentTime, 0.05); } },
    tidur(v) { if (ac) v ? ac.suspend() : ac.resume(); },
  };
})();
