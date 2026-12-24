'use strict';
// Suara Pulau Langit: musik chiptune dan efek suara, semuanya dibuat langsung dengan Web Audio (tanpa file lagu).
// Lagu-lagu di bawah adalah komposisi asli untuk game ini.

const AU = { ctx: null, out: null, mus: null, fx: null, noise: null, waves: {}, set: { musik: 0.6, efek: 0.8, bisu: false },
  main: [], mau: null, malam: false, last: {} };
try { Object.assign(AU.set, JSON.parse(localStorage.getItem('pulau-langit-suara') || '{}')); } catch (e) { /* abaikan */ }
function simpanSuara() { try { localStorage.setItem('pulau-langit-suara', JSON.stringify(AU.set)); } catch (e) { /* abaikan */ } }

// Browser baru mengizinkan suara setelah pemain menyentuh layar / menekan tombol.
function audioMulai() {
  if (AU.ctx) { if (AU.ctx.state === 'suspended' && !document.hidden) AU.ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  let c; try { c = new AC(); } catch (e) { return; }
  AU.ctx = c;
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.connect(c.destination);
  AU.out = c.createGain(); AU.out.connect(comp);
  AU.mus = c.createGain(); AU.mus.connect(AU.out);
  AU.fx = c.createGain(); AU.fx.connect(AU.out);
  const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = nb.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  AU.noise = nb;
  for (const [k, duty] of [['p12', 0.125], ['p25', 0.25]]) {
    const n = 40, re = new Float32Array(n), im = new Float32Array(n);
    for (let i = 1; i < n; i++) re[i] = 2 / (i * Math.PI) * Math.sin(i * Math.PI * duty);
    AU.waves[k] = c.createPeriodicWave(re, im);
  }
  aturVolume();
  setInterval(jadwal, 30);
  if (AU.mau) { const m = AU.mau; AU.mau = null; putarLagu(m); }
}
for (const ev of ['pointerdown', 'pointerup', 'keydown', 'touchend']) window.addEventListener(ev, audioMulai, true);
document.addEventListener('visibilitychange', () => { if (!AU.ctx) return; if (document.hidden) AU.ctx.suspend(); else AU.ctx.resume(); });
function aturVolume() {
  if (!AU.ctx) return;
  const t = AU.ctx.currentTime, on = AU.set.bisu ? 0 : 1;
  AU.mus.gain.setTargetAtTime(AU.set.musik * 0.55 * on, t, 0.05);
  AU.fx.gain.setTargetAtTime(AU.set.efek * 0.8 * on, t, 0.05);
}

// ---------------------------------------------------------------------
// Nada & alat musik
// ---------------------------------------------------------------------
const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
function midi(n) { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
function akor(name) {
  const m = /^([A-G])([#b]?)(m|dim)?$/.exec(name);
  return { root: NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0), q: m[3] === 'm' ? [0, 3, 7] : m[3] === 'dim' ? [0, 3, 6] : [0, 4, 7] };
}
const INST = {
  lead: { w: 'p25', a: 0.01, d: 0.12, s: 0.5, r: 0.06, v: 0.2 },
  lembut: { w: 'sine', a: 0.005, d: 0.3, s: 0.25, r: 0.35, v: 0.32, h2: 0.22 },
  bass: { w: 'triangle', a: 0.005, d: 0.2, s: 0.75, r: 0.05, v: 0.5 },
  petik: { w: 'p12', a: 0.002, d: 0.07, s: 0.12, r: 0.05, v: 0.1 },
  pad: { w: 'sawtooth', lp: 1000, a: 0.3, d: 0.8, s: 0.7, r: 0.6, v: 0.05, det: 8 },
  piano: { w: 'triangle', a: 0.004, d: 0.45, s: 0.12, r: 0.5, v: 0.4, h2: 0.15 },
  synth: { w: 'sawtooth', lp: 2400, a: 0.01, d: 0.18, s: 0.55, r: 0.1, v: 0.1, det: 7 },
};
function nada(dest, t, f, dur, ins, vol = 1) {
  const c = AU.ctx, I = INST[ins], g = c.createGain(), v = I.v * vol;
  let tgt = g;
  if (I.lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = I.lp; fl.connect(g); tgt = fl; }
  g.connect(dest);
  const end = t + Math.max(dur, I.a + 0.01), oscs = [[f, 1]];
  if (I.det) oscs.push([f * Math.pow(2, I.det / 1200), 1]);
  if (I.h2) oscs.push([f * 2, I.h2]);
  for (const [fq, amp] of oscs) {
    const o = c.createOscillator();
    if (AU.waves[I.w]) o.setPeriodicWave(AU.waves[I.w]); else o.type = I.w;
    o.frequency.value = fq;
    if (amp !== 1) { const ga = c.createGain(); ga.gain.value = amp; o.connect(ga); ga.connect(tgt); } else o.connect(tgt);
    o.start(t); o.stop(end + I.r * 6);
  }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + I.a);
  g.gain.setTargetAtTime(v * I.s, t + I.a, I.d);
  g.gain.setTargetAtTime(0, end, I.r);
}
function drum(dest, t, k, vol = 1) {
  const c = AU.ctx;
  if (k === 'k') {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(0.75 * vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + 0.25);
    return;
  }
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), L = k === 'h' ? 0.035 : 0.14, v = (k === 'h' ? 0.1 : 0.28) * vol;
  s.buffer = AU.noise; f.type = 'highpass'; f.frequency.value = k === 'h' ? 7000 : 1400;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + L);
  s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * 1.5); s.stop(t + L + 0.02);
  if (k === 's') { const o = c.createOscillator(), g2 = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(200, t); o.frequency.exponentialRampToValueAtTime(120, t + 0.08); g2.gain.setValueAtTime(0.25 * vol, t); g2.gain.exponentialRampToValueAtTime(0.001, t + 0.1); o.connect(g2); g2.connect(dest); o.start(t); o.stop(t + 0.12); }
}

// ---------------------------------------------------------------------
// Lagu (8 birama, not per seperdelapan). '-' = tahan, '.' = diam.
// bass: R akar · 3 terts · 5 kwint · 8 oktaf. arp: 1/3/5/8 = nada akor.
// ---------------------------------------------------------------------
const LAGU = {
  prolog: { bpm: 72, akor: 'Am F C G Am F Dm E', leadI: 'piano', pad: true, padV: 0.9, hujan: true,
    lead: 'E5 - - - A4 - B4 C5 | C5 - - - A4 - - - | G4 - - - C5 - D5 E5 | D5 - - - - - . . | E5 - - - A5 - G5 E5 | F5 - - - C5 - A4 - | D5 - E5 - F5 - A5 - | G#5 - - - E5 - - .' },
  rumah: { bpm: 96, akor: 'F Am Bb C F Dm Bb C', leadI: 'lembut', malam: true,
    lead: 'C5 - A4 C5 F5 - E5 - | E5 - C5 - A4 - - . | D5 - F5 - D5 C5 Bb4 - | C5 - - - G4 - . . | A4 C5 F5 - G5 - A5 - | F5 - E5 D5 - - A4 - | Bb4 - D5 - F5 - E5 D5 | C5 - - - - - . .',
    bass: 'R...5...', arp: '1358.5.3', arpOkt: 4, arpV: 0.8, drum: { k: 'x.......', s: '....x...', h: '..x...x.' } },
  jelajah: { bpm: 124, akor: 'D G Bm A D G Em A', leadI: 'lead', malam: true,
    lead: 'D5 - F#5 - A5 - F#5 E5 | D5 - B4 - G4 - B4 D5 | F#5 - E5 - D5 - B4 - | C#5 - E5 - A5 - - . | A5 - F#5 - D5 - F#5 A5 | B5 - A5 - G5 - D5 - | E5 - G5 - B5 - A5 G5 | F#5 - E5 - - - . .',
    bass: 'R.R.5.R.', arp: '15851585', arpOkt: 4, arpV: 0.7, drum: { k: 'x...x...', s: '..x...x.', h: 'xxxxxxxx' } },
  kota: { bpm: 108, akor: 'Am F C G Am F Dm E', leadI: 'synth', pad: true, malam: false,
    lead: 'A4 - C5 - E5 - D5 C5 | C5 - - - A4 - G4 A4 | G4 - C5 - E5 - G5 - | F5 - E5 - D5 - - . | E5 - A5 - G5 - E5 - | F5 - E5 - C5 - A4 - | D5 - F5 - A5 - G5 F5 | E5 - - - G#4 - B4 -',
    bass: 'R8R8R8R8', arp: '13581358', arpOkt: 5, arpV: 0.55, drum: { k: 'x...x...', s: '..x...x.', h: '.x.x.x.x' } },
  kabut: { bpm: 132, akor: 'Em F Em D Em F G F', leadI: 'lead',
    lead: 'E5 - - B4 - - E5 F5 | E5 - - C5 - - A4 - | B4 - E5 - G5 - F5 E5 | D5 - - - A4 - . . | E5 - G5 - B5 - - A5 | G5 - F5 - E5 - C5 - | D5 - G5 - B4 - D5 - | C5 - - - B4 - - .',
    bass: 'RRRRRR5R', arp: '1.5.8.5.', arpOkt: 3, arpV: 0.6, drum: { k: 'x..x..x.', s: '....x...', h: 'xxxxxxxx' } },
  bos: { bpm: 156, akor: 'Cm Cm Ab Bb Cm Cm Ab G', leadI: 'lead', leadV: 1.1,
    lead: 'C5 - Eb5 - G5 - Eb5 C5 | G5 - F5 Eb5 D5 - C5 - | Ab4 - C5 - Eb5 - Ab5 - | G5 - F5 - D5 - Bb4 - | C6 - Bb5 - G5 - Eb5 - | F5 - Eb5 - D5 - C5 D5 | Eb5 - - C5 Ab4 - C5 Eb5 | D5 - - - B4 - G4 -',
    bass: 'RR8RRR8R', arp: '15851585', arpOkt: 4, arpV: 0.5, drum: { k: 'x.x.x.x.', s: '..x...x.', h: 'xxxxxxxx' } },
};
function siapkan(def) {
  if (!def._p) def._p = { lead: def.lead.split(/\s+/).filter(t => t && t !== '|'), chords: def.akor.split(/\s+/).map(akor) };
  return def._p;
}
function putarLagu(id) {
  if (!AU.ctx) { AU.mau = id; return; }
  const cur = AU.main.find(L => !L.henti);
  if ((cur ? cur.id : null) === id) return;
  const now = AU.ctx.currentTime;
  if (cur) { cur.henti = now + 2.2; cur.g.gain.setTargetAtTime(0, now, 0.45); }
  if (!id) return;
  const def = LAGU[id], g = AU.ctx.createGain();
  g.gain.setValueAtTime(0, now); g.gain.setTargetAtTime(1, now + 0.05, 0.4); g.connect(AU.mus);
  const L = { id, def, P: siapkan(def), g, step: 0, t: now + 0.1, dt: 60 / def.bpm / 2 };
  if (def.hujan) {
    const s = AU.ctx.createBufferSource(), f = AU.ctx.createBiquadFilter(), hg = AU.ctx.createGain();
    s.buffer = AU.noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 0.5; hg.gain.value = 0.4;
    s.connect(f); f.connect(hg); hg.connect(g); s.start(); L.hujan = s;
  }
  AU.main.push(L);
}
function jadwal() {
  const c = AU.ctx; if (!c || c.state !== 'running') return;
  const now = c.currentTime;
  for (let i = AU.main.length - 1; i >= 0; i--) {
    const L = AU.main[i];
    if (L.henti && now > L.henti) { if (L.hujan) try { L.hujan.stop(); } catch (e) { /* sudah berhenti */ } L.g.disconnect(); AU.main.splice(i, 1); continue; }
    if (L.t < now - 0.3) L.t = now + 0.05;
    while (L.t < now + 0.2) { langkah(L, L.t); L.step++; L.t += L.dt; }
  }
}
function langkah(L, t) {
  const { def, P } = L, s = L.step, ch = P.chords[Math.floor(s / 8) % P.chords.length], dt = L.dt, lembut = AU.malam && def.malam;
  const li = s % P.lead.length, tok = P.lead[li];
  if (tok !== '.' && tok !== '-') {
    let n = 1; while (P.lead[(li + n) % P.lead.length] === '-' && n < 16) n++;
    nada(L.g, t, hz(midi(tok)), n * dt * 0.92, lembut ? 'lembut' : def.leadI, def.leadV || 1);
  }
  if (def.bass) {
    const b = def.bass, c = b[s % b.length];
    if (c !== '.' && c !== '-') { let n = 1; while (b[(s + n) % b.length] === '-' && n < 8) n++; nada(L.g, t, hz(36 + ch.root + ({ R: 0, 3: ch.q[1], 5: ch.q[2], 8: 12 }[c] || 0)), n * dt * 0.85, 'bass', lembut ? 0.7 : 1); }
  }
  if (def.arp) {
    const c = def.arp[s % def.arp.length];
    if (c !== '.') nada(L.g, t, hz(12 * ((def.arpOkt || 4) + 1) + ch.root + ({ 1: 0, 3: ch.q[1], 5: ch.q[2], 8: 12 }[c] || 0)), dt * 0.9, def.arpI || 'petik', (def.arpV || 1) * (lembut ? 0.6 : 1));
  }
  if (def.pad && s % 8 === 0) for (const q of ch.q) nada(L.g, t, hz(48 + ch.root + q), 8 * dt, 'pad', def.padV || 1);
  if (def.drum) for (const k of ['k', 's', 'h']) { const p = def.drum[k]; if (p && p[s % p.length] === 'x') drum(L.g, t, k, lembut ? 0.3 : 1); }
}

// ---------------------------------------------------------------------
// Efek suara
// ---------------------------------------------------------------------
function ton(t, w, f0, f1, dur, vol) {
  const c = AU.ctx, o = c.createOscillator(), g = c.createGain();
  if (AU.waves[w]) o.setPeriodicWave(AU.waves[w]); else o.type = w;
  o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
  o.connect(g); g.connect(AU.fx); o.start(t); o.stop(t + dur + 0.02);
}
function des(t, type, f0, f1, dur, vol, q = 1) {
  const c = AU.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = AU.noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
  s.connect(f); f.connect(g); g.connect(AU.fx); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.02);
}
const nf = n => hz(midi(n));
function arpS(t, notes, step, w, dur, vol) { notes.forEach((n, i) => ton(t + i * step, w, nf(n), nf(n), dur, vol)); }
const JEDA = { petir: 0.06, es: 0.05, cincin: 0.1, kena: 0.05, kristal: 0.06, ledak: 0.07, ketik: 0.045, tembak: 0.05, mati: 0.05, perisai: 0.15 };
function sfx(k, o = {}) {
  const c = AU.ctx; if (!c || c.state !== 'running' || AU.set.bisu) return;
  const now = c.currentTime; if (AU.last[k] && now - AU.last[k] < (JEDA[k] || 0.03)) return; AU.last[k] = now;
  const t = now + 0.005, r = 0.92 + Math.random() * 0.16;
  switch (k) {
    case 'tembak': ton(t, 'p25', 1150 * r, 430, 0.09, 0.11); ton(t, 'sine', 2300 * r, 1700, 0.05, 0.05); break;
    case 'drone': ton(t, 'p12', 1900 * r, 950, 0.06, 0.05); break;
    case 'kena': des(t, 'highpass', 1300, 1300, 0.06, 0.22); ton(t, 'p25', 250 * r, 90, 0.07, 0.11); break;
    case 'mati': arpS(t, ['E5', 'C5', 'G4'], 0.045, 'p25', 0.06, 0.09); des(t + 0.05, 'lowpass', 2000, 300, 0.18, 0.28); break;
    case 'luka': ton(t, 'sawtooth', 220, 70, 0.18, 0.16); des(t, 'lowpass', 1500, 400, 0.1, 0.22); break;
    case 'kristal': ton(t, 'triangle', 1319 * r, 1319 * r, 0.06, 0.12); ton(t + 0.055, 'triangle', 1976 * r, 1976 * r, 0.09, 0.11); break;
    case 'peti': arpS(t, ['C5', 'E5', 'G5', 'C6', 'E6'], 0.06, 'triangle', 0.14, 0.15); break;
    case 'level': arpS(t, ['C5', 'E5', 'G5', 'C6'], 0.08, 'p25', 0.12, 0.11); for (const n of ['C6', 'E6', 'G6']) ton(t + 0.34, 'triangle', nf(n), nf(n), 0.6, 0.09); break;
    case 'misi': arpS(t, ['G5', 'C6', 'E6', 'G6'], 0.09, 'p25', 0.16, 0.1); break;
    case 'angin': des(t, 'bandpass', 400, 2600, 0.25, 0.35, 1.5); des(t + 0.2, 'bandpass', 2600, 500, 0.3, 0.22, 1.5); break;
    case 'dash': des(t, 'bandpass', 1200, 4800, 0.15, 0.25, 2); break;
    case 'bintang': ton(t, 'sine', 2400, 900, 0.35, 0.08); ton(t + 0.05, 'sine', 3000, 1200, 0.3, 0.05); break;
    case 'ledak': des(t, 'lowpass', 1300, 200, 0.3, 0.38); ton(t, 'sine', 110, 40, 0.25, 0.32); break;
    case 'perisai': ton(t, 'square', 1568, 1568, 0.12, 0.04); ton(t, 'square', 1661, 1661, 0.12, 0.04); break;
    case 'murni': ['C5', 'E5', 'G5', 'B5', 'D6', 'G6'].forEach((n, i) => ton(t + i * 0.07, 'sine', nf(n), nf(n), 1.4, 0.08)); des(t, 'highpass', 3000, 8000, 1.2, 0.07); break;
    case 'menang': arpS(t, ['C5', 'E5', 'G5', 'C6', 'G5', 'C6', 'E6'], 0.11, 'p25', 0.18, 0.1); for (const n of ['C5', 'G5', 'C6', 'E6']) ton(t + 0.8, 'triangle', nf(n), nf(n), 1.2, 0.08); break;
    case 'pingsan': ton(t, 'p25', 440, 110, 0.8, 0.11); ton(t + 0.1, 'triangle', 330, 82, 0.9, 0.14); break;
    case 'auman': {
      const o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(95, t); o.frequency.linearRampToValueAtTime(55, t + 1.1);
      lfo.frequency.value = 13; lg.gain.value = 12; lfo.connect(lg); lg.connect(o.frequency);
      f.type = 'lowpass'; f.frequency.value = 700; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.3, t + 0.15); g.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
      o.connect(f); f.connect(g); g.connect(AU.fx); o.start(t); lfo.start(t); o.stop(t + 1.25); lfo.stop(t + 1.25);
      des(t, 'lowpass', 900, 300, 1.1, 0.25);
      break;
    }
    case 'minum': arpS(t, ['G5', 'B5', 'D6', 'G6'], 0.05, 'sine', 0.1, 0.11); break;
    case 'ketik': ton(t, 'p12', (o.f || 520) * r, (o.f || 520) * r, 0.03, 0.035); break;
    case 'klik': ton(t, 'triangle', 900, 900, 0.04, 0.08); break;
    case 'buka': ton(t, 'sine', 660, 990, 0.08, 0.08); break;
    case 'bangun': ton(t, 'triangle', 200, 120, 0.12, 0.25); ton(t + 0.08, 'sine', 1047, 1047, 0.25, 0.1); break;
    case 'tanah': des(t, 'lowpass', 800, 200, 0.25, 0.3); arpS(t + 0.05, ['G5', 'C6'], 0.07, 'sine', 0.2, 0.1); break;
    case 'hapus': des(t, 'bandpass', 2000, 300, 0.2, 0.2); break;
    case 'beli': ton(t, 'p25', 988, 988, 0.06, 0.1); ton(t + 0.07, 'p25', 1319, 1319, 0.2, 0.1); break;
    case 'gagal': ton(t, 'p25', 220, 180, 0.15, 0.08); break;
    case 'sembur': des(t, 'bandpass', 500, 1800, 0.45, 0.3, 0.8); des(t + 0.05, 'lowpass', 2400, 300, 0.4, 0.22); ton(t, 'sawtooth', 160 * r, 80, 0.3, 0.06); break;
    case 'es': ton(t, 'triangle', 2637 * r, 1760, 0.12, 0.09); ton(t + 0.03, 'sine', 3520 * r, 2960, 0.18, 0.06); des(t, 'highpass', 4000, 7000, 0.15, 0.12); break;
    case 'petir': des(t, 'highpass', 6000, 1200, 0.07, 0.4); des(t + 0.04, 'lowpass', 3000, 150, 0.45, 0.4); ton(t, 'square', 70 * r, 40, 0.3, 0.08); break;
    case 'batu': des(t, 'lowpass', 600, 120, 0.4, 0.4); ton(t, 'triangle', 130, 65, 0.35, 0.2); arpS(t + 0.12, ['C4', 'G4'], 0.08, 'p25', 0.15, 0.06); break;
    case 'cincin': for (let i = 0; i < 6; i++) ton(t + i * 0.025, 'p25', 700 + i * 160, 1400 + i * 160, 0.12, 0.05); break;
    case 'serap': {
      ['C5', 'G5', 'D6', 'A6', 'E7'].forEach((n, i) => ton(t + i * 0.09, 'sine', nf(n), nf(n), 1.1, 0.07));
      ton(t, 'triangle', 220, 880, 0.6, 0.12); des(t, 'bandpass', 300, 5000, 0.8, 0.16, 2);
      for (const n of ['C6', 'E6', 'G6', 'C7']) ton(t + 0.55, 'triangle', nf(n), nf(n), 1.3, 0.06);
      break;
    }
    case 'paus': {
      const os = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
      os.type = 'sine'; os.frequency.setValueAtTime(280, t); os.frequency.linearRampToValueAtTime(520, t + 0.45); os.frequency.linearRampToValueAtTime(360, t + 1.0);
      f.type = 'lowpass'; f.frequency.value = 1400; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.22, t + 0.15); g.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
      os.connect(f); f.connect(g); g.connect(AU.fx); os.start(t); os.stop(t + 1.15);
      arpS(t + 0.1, ['E6', 'B6'], 0.07, 'triangle', 0.1, 0.08);
      break;
    }
  }
}
