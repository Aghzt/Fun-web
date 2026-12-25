'use strict';
// Benteng Arkana: tampilan, kamera, kendali (mouse, keyboard, sentuh), HUD, peta mini, dan layar kampanye.

const $ = id => document.getElementById(id);
const SET = Object.assign({ kualitas: 'otomatis', miniatur: true, suara: true }, (() => { try { return JSON.parse(localStorage.getItem('bentengArkana.set')) || {}; } catch (e) { return {}; } })());
const simpanSet = () => { try { localStorage.setItem('bentengArkana.set', JSON.stringify(SET)); } catch (e) { /* abaikan */ } };
let SIMPAN = bacaSimpanan();
const SENTUH = matchMedia('(pointer: coarse)').matches;

const IKON_UNIT = {
  milisi: '🧢', penombak: '🔱', pemanah: '🏹', penembak: '🎯', perisai: '🛡️', zirah: '🤖', motor: '🏍️', api: '🔥', es: '❄️', medis: '⛑️',
  pemanggil: '🗿', golem: '🗿', insinyur: '🔧', drone: '🛸', mortir: '💣', pendobrak: '🚛', menara: '🗼', railgun: '⚡',
  drone_prisma: '🔷', holo: '💠', golem_kaca: '💎', pemanah_liana: '🌿', beruang: '🐻', dukun_spora: '🍄', pembalap: '🏍️', penabuh: '🥁',
  rantai: '⛓️', penikam: '🗡️', jitu: '🎯', bayangan: '👤', ilusi: '👤', penyembur: '🔥', tank: '🚜', pandai: '🔨', paladin: '🛡️', elang: '🦅', lentera: '🏮',
  kapten: '🖤', kaptenMusuh: '👑',
};
const NAMA_RES = { emas: '🪙', besi: '🔩', mana: '💠', pangan: '🌾' };
const teksBiaya = b => Object.entries(b).filter(([, v]) => v).map(([k, v]) => `${NAMA_RES[k]}${Math.ceil(v)}`).join(' ') || 'gratis';

function lambangSVG(nama, w) {
  const [a, b, c] = w;
  const isi = {
    payung: `<path d="M12 23a12 12 0 0 1 24 0z" fill="${b}"/><path d="M24 23v12a3 3 0 0 1-6 0" fill="none" stroke="${b}" stroke-width="2.4" stroke-linecap="round"/>`,
    prisma: `<path d="M24 9l11 15-11 15-11-15z" fill="${b}"/><path d="M24 9v30M13 24h22" stroke="${a}" stroke-width="1.6"/>`,
    daun: `<path d="M13 35c0-14 8-22 22-24 0 14-8 22-22 24z" fill="${a}"/><path d="M13 35l18-20" stroke="${b}" stroke-width="2"/>`,
    petir: `<path d="M27 8L15 27h8l-3 13 13-20h-8z" fill="${b}"/>`,
    mata: `<path d="M8 24c5-8 11-11 16-11s11 3 16 11c-5 8-11 11-16 11S13 32 8 24z" fill="${b}"/><circle cx="24" cy="24" r="5.5" fill="${c}"/>`,
    palu: `<rect x="12" y="11" width="22" height="10" rx="2" fill="${b}"/><rect x="21.5" y="20" width="5" height="18" rx="2" fill="${c}"/>`,
    bulan: `<path d="M30 11A14 14 0 1 0 30 37A17 17 0 0 1 30 11z" fill="${c}"/><circle cx="35" cy="17" r="1.7" fill="${c}"/>`,
  }[nama] || '';
  const gelap = nama === 'payung' || nama === 'palu' || nama === 'bulan';
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="${gelap ? '#1b1e28' : c}" stroke="${b}" stroke-width="2"/>${isi}</svg>`;
}

// ---------------------------------------------------------------------------
// Suara kecil (Web Audio)
// ---------------------------------------------------------------------------
const Suara = (() => {
  let ac = null, terakhir = {};
  const siap = () => { if (!SET.suara) return null; if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } if (ac.state === 'suspended') ac.resume(); return ac; };
  function nada(f, d, tipe = 'sine', vol = 0.06, f2 = 0, tunda = 0) {
    const a = siap(); if (!a) return;
    const t = a.currentTime + tunda, o = a.createOscillator(), g = a.createGain();
    o.type = tipe; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + 0.05);
  }
  function derau(d, vol, fc, tunda = 0) {
    const a = siap(); if (!a) return;
    const t = a.currentTime + tunda, n = Math.floor(a.sampleRate * d), buf = a.createBuffer(1, n, a.sampleRate), x = buf.getChannelData(0);
    for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = buf; f.type = 'lowpass'; f.frequency.value = fc; g.gain.value = vol;
    s.connect(f).connect(g).connect(a.destination); s.start(t);
  }
  const jarang = (k, ms) => { const n = performance.now(); if (n - (terakhir[k] || 0) < ms) return false; terakhir[k] = n; return true; };
  return {
    siap,
    klik() { nada(700, 0.05, 'triangle', 0.035); },
    bangun() { if (jarang('b', 80)) { derau(0.22, 0.12, 500); nada(160, 0.16, 'sine', 0.07); } },
    rekrut() { if (jarang('r', 150)) { nada(523, 0.12, 'triangle', 0.05); nada(784, 0.16, 'triangle', 0.05, 0, 0.09); } },
    terompet() { nada(196, 0.5, 'sawtooth', 0.045, 0, 0); nada(262, 0.7, 'sawtooth', 0.045, 0, 0.35); derau(0.4, 0.04, 900, 0.1); },
    ledak() { if (jarang('l', 140)) { derau(0.5, 0.16, 280); nada(70, 0.35, 'sine', 0.08, 40); } },
    sihir() { nada(330, 0.5, 'sine', 0.06, 990); nada(495, 0.6, 'triangle', 0.04, 1480, 0.05); },
    menang() { [523, 659, 784, 1046].forEach((f, i) => nada(f, 0.45, 'triangle', 0.06, 0, i * 0.16)); },
    kalah() { [392, 330, 262, 196].forEach((f, i) => nada(f, 0.6, 'sine', 0.06, 0, i * 0.22)); },
    gagal() { nada(180, 0.12, 'square', 0.03); },
  };
})();

// ---------------------------------------------------------------------------
// Keadaan tampilan
// ---------------------------------------------------------------------------
let R = null, gl = null, T = null, G = null, A = null, U = null;
const kamera = { target: [0, 4, 0], yaw: 0, pitch: 0.95, dist: 120, fov: 0.62, far: 1100 };
let kam = null, kualitas = SET.kualitas === 'hemat' ? 0.6 : 1, lebarCss = 1, tinggiCss = 1, skalaPx = 1;
let mode = 'normal', bangunTipe = null, sihirId = null, tabBangun = 'ekonomi', modeKotak = false;
let pilihU = [], pilihB = null, panelLipat = false;
let kursor = null, kursorLayar = null, garisAwal = null, kotakSeret = null;
let waktuReal = 0, akum = 0, rataMs = 16;

function mulai() {
  R = buatRenderer(); gl = R.gl;
  $('wadah').insertBefore(R.kanvas, $('hud2d'));
  R.kanvas.id = 'gl';
  // jaring umum
  const vao = J => buatVAO(gl, J.data());
  const bola = new Jaring(); bola.bola([0, 0, 0], 1, [1, 1, 1], { seg: 10, cincin: 7 });
  const kz = new Jaring(); kz.kotak(m4model([0, -0.5, 0.5]), 1, 1, 1, [1, 1, 1]);
  const cin = new Jaring(); cincinRune(cin, [0, 0, 0], [0, 1, 0], 1, '#ffffff', 1, 0.05);
  const ht = new Jaring(); ht.kotak(m4model([0, -3, 0]), 3, T_TEMBOK + 3, 3, warna('#9a968e'));
  const pilar = new Jaring(); pilar.tabung([0, 0, 0], [0, 1, 0], 1, 0.7, 12, [1, 1, 1], { bahan: 1, uv: [1, 0] });
  U = {
    bola: vao(bola), kotakZ: vao(kz), cincin: vao(cin), hantuTembok: vao(ht), pilar: vao(pilar),
    baling: vao(MODEL_BANGUNAN.baling()), heksKubah: vao(jaringBolaHeks('#7fe9ff')), heksPrisma: vao(jaringBolaHeks('#2fd3e6')),
    petir: { vao: gl.createVertexArray(), buf: gl.createBuffer(), count: 0, tipe: 0 },
  };
  gl.bindVertexArray(U.petir.vao); gl.bindBuffer(gl.ARRAY_BUFFER, U.petir.buf);
  [[0, 3, 0], [1, 3, 3], [2, 3, 6], [3, 2, 9], [4, 1, 11]].forEach(([loc, n, off]) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, LANGKAH * 4, off * 4); });
  gl.bindVertexArray(null);
  pasangInput();
  pasangUI();
  tampilkanMulai();
  $('muat').hidden = true;
  requestAnimationFrame(bingkai);
}

// ---------------------------------------------------------------------------
// Level
// ---------------------------------------------------------------------------
function mulaiLevel(idx) {
  $('muat').hidden = false;
  setTimeout(() => {
    const t0 = performance.now();
    G = buatGame(idx, SIMPAN);
    G.pemberitahuRekrut = () => Suara.rekrut();
    if (A) { for (const k of ['medan', 'alam']) gl.deleteVertexArray(A[k].vao); gl.deleteTexture(A.peta); for (const v of A.bgn.values()) gl.deleteVertexArray(v.vao); for (const v of A.unit.values()) gl.deleteVertexArray(v.vao); for (const v of Object.values(A.tembok)) if (v) gl.deleteVertexArray(v.vao); }
    A = { medan: jaringMedan(gl, G.P), peta: teksturTinggi(gl, G.P), alam: buatVAO(gl, jaringAlam(G.P).data()), bgn: new Map(), unit: new Map(), tembok: {} };
    gambarPetaMini();
    kamera.target = [G.istanaKita.x, G.istanaKita.y, G.istanaKita.z - 8]; kamera.yaw = 0; kamera.dist = 100;
    pilihU = []; pilihB = null; mode = 'normal'; G.kecepatan = 1; setKecepatan(1);
    G.kapasitas = G.bangunan.filter(b => b.sisi === 0).reduce((s, b) => s + (b.D.warga || 0), 0);
    pesanTampil.clear(); $('pesan').innerHTML = '';
    window.__waktuBangun = Math.round(performance.now() - t0);
    $('muat').hidden = true; $('layarMulai').hidden = true; $('layarAkhir').hidden = true; $('layarMenu').hidden = true;
    kunciPanel = ''; perbaruiPanel(true); susunSihir();
    Suara.klik();
  }, 30);
}

// ---------------------------------------------------------------------------
// Jaring bangunan & pasukan (disimpan)
// ---------------------------------------------------------------------------
function meshBangunan(b) {
  const k = b.tipe + '|' + b.tema + '|' + (b.tipe === 'rumah' ? b.varian : 0);
  let m = A.bgn.get(k);
  if (!m) { m = buatVAO(gl, MODEL_BANGUNAN[b.tipe](TEMA[b.tema] || TEMA.payung, b.varian).data()); A.bgn.set(k, m); }
  return m;
}
function resepUnit(u) {
  if (u.jenis === 'kapten') return ISTANA[0].kapten.model;
  if (u.jenis === 'kaptenMusuh') return { ...G.I.kapten.model, skala: 1.22 };
  const D = dataPasukan(u.jenis), r = { ...D.model };
  if (u.sisi === 1 && !D.istana) {
    const [w0, w1, w2] = G.I.warna;
    if (r.tipe === 'orang') { r.baju = w0; if (r.jubah) r.jubah = w0; if (r.rompi) r.rompi = w1; if (r.tudung) r.tudung = w2; if (r.helm) r.helm = w2; if (r.mantel) r.mantel = w0; }
    else if (r.badan) r.badan = w0;
  }
  return r;
}
function meshUnit(u) {
  const k = u.jenis + '|' + u.sisi;
  let m = A.unit.get(k);
  if (!m) { m = buatVAO(gl, bangunModel(resepUnit(u), { jalan: true }).data()); A.unit.set(k, m); }
  return m;
}
function perbaruiTembok() {
  if (!G.tembokBerubah) return;
  G.tembokBerubah = false;
  for (const sisi of [0, 1]) {
    if (A.tembok[sisi]) gl.deleteVertexArray(A.tembok[sisi].vao);
    const daftar = G.bangunan.filter(b => b.sisi === sisi && b.tipe === 'tembok' && b.prog >= 1);
    if (!daftar.length) { A.tembok[sisi] = null; continue; }
    const sel = { daftar, dapatkan: (i, j) => { const b = bangunanDi(G, i, j); return b && b.sisi === sisi && b.prog >= 1 ? b : null; } };
    A.tembok[sisi] = buatVAO(gl, jaringTembok(sel, G.P, TEMA[sisi === 0 ? 'payung' : G.lv.tembok]).data());
  }
}
// matriks dengan sumbu z ke arah dir
function m4sumbu(pos, dir, sx, sy, sz) {
  const z = satuan(dir), up = Math.abs(z[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0];
  const x = satuan(silang(up, z)), y = silang(z, x);
  return new Float32Array([x[0] * sx, x[1] * sx, x[2] * sx, 0, y[0] * sy, y[1] * sy, y[2] * sy, 0, z[0] * sz, z[1] * sz, z[2] * sz, 0, pos[0], pos[1], pos[2], 1]);
}
const m4skala = (pos, sx, sy, sz) => new Float32Array([sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, pos[0], pos[1], pos[2], 1]);

// petir: garis bergerigi dari kotak tipis (jaring dinamis)
function isiPetir(daftar, t) {
  const J = new Jaring();
  for (const e of daftar) {
    const a = [e.x, e.y, e.z], b = e.ke, n = 7, r = acak(Math.floor(t * 30) + (e.x * 13 | 0));
    let p0 = a;
    const L = panjang(kurang(b, a));
    for (let k = 1; k <= n; k++) {
      const s = k / n;
      let p1 = [lerp(a[0], b[0], s), lerp(a[1], b[1], s), lerp(a[2], b[2], s)];
      if (k < n) p1 = tambah(p1, [(r() - 0.5) * L * 0.12, (r() - 0.5) * L * 0.08, (r() - 0.5) * L * 0.12]);
      const d = kurang(p1, p0), l = panjang(d);
      if (l > 0.01) {
        const M = m4sumbu(p0, d, 0.12 * (e.tebal || 0.6), 0.12 * (e.tebal || 0.6), l);
        const i0 = J.n; J.kotak(m4model([0, 0, 0]), 1, 1, 1, e.warna, 1);
        // ubah kotak satuan (alas y=0) ke ruang garis
        J.setel(i0, (dd, i) => { const p = m4titik(M, [dd[i], dd[i + 1] - 0.5, dd[i + 2] + 0.5]); dd[i] = p[0]; dd[i + 1] = p[1]; dd[i + 2] = p[2]; dd[i + 9] = 1; });
      }
      p0 = p1;
    }
  }
  const data = J.data();
  gl.bindBuffer(gl.ARRAY_BUFFER, U.petir.buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
  U.petir.count = data.length / LANGKAH;
}

// ---------------------------------------------------------------------------
// Bingkai
// ---------------------------------------------------------------------------
let tPrev = 0, ukurTerakhir = '';
function bingkai(now) {
  requestAnimationFrame(bingkai);
  const dtF = Math.min(0.25, (now - (tPrev || now)) / 1000); tPrev = now;
  waktuReal += dtF;
  if (!G) return;
  const t0 = performance.now();
  // simulasi
  if (G.status === 'main' && document.visibilityState !== 'hidden') {
    akum += dtF * G.kecepatan;
    let n = 0;
    while (akum >= DT && n < 16) { langkah(G, DT); akum -= DT; n++; }
    if (n >= 16) akum = 0;
  }
  if (G.status !== 'main' && !G.akhirDitampilkan) { G.akhirDitampilkan = true; setTimeout(tampilkanAkhir, 1400); }
  gerakKamera(dtF);
  // ukuran kanvas
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  lebarCss = innerWidth; tinggiCss = innerHeight;
  const q = SET.kualitas === 'tinggi' ? 1 : SET.kualitas === 'hemat' ? 0.6 : kualitas;
  const w = Math.max(320, Math.round(lebarCss * dpr * q)), h = Math.max(240, Math.round(tinggiCss * dpr * q));
  skalaPx = dpr * q;
  if (!T || T.w !== w || T.h !== h) { if (T) R.hapusTarget(T); R.siapkanUkuran(w, h); T = R.buatTarget(w, h); }
  kam = hitungKamera(kamera, w / h);
  kam.target = kamera.target;
  const C = G.cahaya || cahayaHari(G.hari());
  perbaruiTembok();
  const dunia = susunDunia(C, waktuReal);
  const luz = R.gambarGeometri(T, dunia, kam, waktuReal);
  R.lukis(T, 'hari', kam, luz, dunia, waktuReal, { param: C, tilt: SET.miniatur ? 0.7 : 0, skala: skalaPx, ao: 1 });
  gambarHUD2D(C);
  perbaruiHUD(C);
  // kualitas adaptif
  const ms = performance.now() - t0;
  rataMs = lerp(rataMs, Math.max(ms, dtF * 1000), 0.05);
  if (SET.kualitas === 'otomatis' && !window.__kunci) {
    if (rataMs > 40 && kualitas > 0.5) { kualitas = Math.max(0.5, kualitas - 0.05); rataMs = 28; }
    else if (rataMs < 19 && kualitas < 1) { kualitas = Math.min(1, kualitas + 0.02); rataMs = 24; }
  }
}

function susunDunia(C, t) {
  const obj = [], lampu = [];
  const tg = kamera.target, rad = Math.max(95, kamera.dist * 2.1), R2 = rad * rad;
  const dekat = (x, z, ext = 0) => (x - tg[0]) ** 2 + (z - tg[2]) ** 2 < R2 + ext;
  const L = (p, r, c, k) => lampu.push({ p, r, c, k, s: ((p[0] - tg[0]) ** 2 + (p[2] - tg[2]) ** 2) / (k + 0.2) });
  const malam = C.malam;
  // bangunan
  for (const b of G.bangunan) {
    if (!dekat(b.x, b.z, 900)) continue;
    const T_ = TEMA[b.tema] || TEMA.payung, rune = warna(T_.rune);
    if (b.tipe === 'tembok') {
      if (b.prog < 1) obj.push({ vao: U.hantuTembok, M: m4skala([b.x, b.y, b.z], 1, 0.1 + 0.9 * b.prog, 1), tint: [0.95, 1, 1.1] });
      continue;
    }
    const M = m4model([b.x, b.y, b.z], b.yaw);
    if (b.prog < 1) { const sy = 0.12 + 0.88 * b.prog; M[4] *= sy; M[5] *= sy; M[6] *= sy; }
    const rusak = b.hp / b.hpMax;
    obj.push({ vao: meshBangunan(b), M, tint: b.prog < 1 ? [0.9, 0.98, 1.1] : b.kilat > 0 ? [1.5, 1.4, 1.3] : rusak < 0.35 ? [0.72, 0.66, 0.62] : null });
    if (b.prog < 1) continue;
    if (b.tipe === 'turbin') obj.push({ vao: U.baling, M: m4kali(M, m4model([0, 10.2, 0.8], 0, 0, t * 1.6 + b.id)) });
    if (b.tipe === 'kubah' && !(b.nonaktif > 0) && (b === pilihB || G.unit.some(u => u.sisi !== b.sisi && Math.abs(u.x - b.x) < b.D.kubah + 14 && Math.abs(u.z - b.z) < b.D.kubah + 14))) obj.push({ vao: U.heksKubah, M: m4skala([b.x, b.y, b.z], b.D.kubah, b.D.kubah * 0.75, b.D.kubah), tanpaBayang: true });
    if (b.tipe === 'istana') L([b.x, b.y + 25, b.z], 30, rune, 1.3);
    else if (b.tipe === 'sumur') L([b.x, b.y + 3.2, b.z], 13, [0.45, 0.9, 1], 1.1);
    else if (b.tipe === 'menara') L([b.x, b.y + 14.2, b.z], 12, rune, b.nonaktif ? 0.1 : 0.8);
    else if (b.tipe === 'lampu') L([b.x, b.y + 5.3, b.z], 17, campur(rune, [1, 0.85, 0.6], 0.5), 1.4);
    else if (b.tipe === 'akademi') L([b.x, b.y + 12.8, b.z], 12, [0.8, 0.6, 1], 0.9);
    else if (b.tipe === 'kubah') L([b.x, b.y + 7.4, b.z], 12, [0.5, 0.9, 1], 1.0);
    else if (b.tipe === 'rumahkaca') L([b.x, b.y + 2.5, b.z], 9, [1, 0.5, 0.9], 0.7 * malam);
    if (rusak < 0.45 && Math.random() < 0.04) efek(G, 'debu', b.x + (Math.random() - 0.5) * b.uk * 3, b.y + b.uk * 2.2, b.z + (Math.random() - 0.5) * b.uk * 3, { r: 1.4, asap: true, umur: 2.2 });
  }
  for (const s of [0, 1]) if (A.tembok[s]) obj.push({ vao: A.tembok[s] });
  // pasukan
  const lihatKita = G.unit.filter(u => u.sisi === 0);
  for (const u of G.unit) {
    if (!dekat(u.x, u.z)) continue;
    let tint = null;
    const samar = u.buff.samar > 0 || (u.st.K.samar && G.waktu - u.serangT > 3);
    if (samar) {
      if (u.sisi === 1) { if (!lihatKita.some(v => Math.hypot(v.x - u.x, v.z - u.z) < 9)) continue; tint = [0.3, 0.28, 0.4]; }
      else tint = [0.45, 0.45, 0.6];
    }
    if (u.kilat > 0) tint = [1.9, 1.7, 1.6];
    if (u.buff.perisai > 0 && !tint) tint = [0.8, 1.15, 1.3];
    if (u.akar > 0 && !tint) tint = [0.75, 1.1, 0.7];
    obj.push({ vao: meshUnit(u), M: m4model([u.x, u.y, u.z], u.yaw), gerak: u.gerak, fase: u.fase, tint });
    if (u.kapten) L([u.x, u.y + 2.6, u.z], 8, u.sisi === 0 ? [0.62, 0.4, 1] : warna(G.I.warna[1]), 0.9);
    if (u.buff.perisai > 0) obj.push({ vao: U.bola, M: m4skala([u.x, u.y + 1, u.z], 1.3, 1.5, 1.3), tint: [0.2, 0.8, 0.9], emis: 0.12, tanpaBayang: true });
  }
  // proyektil
  for (const p of G.proj) {
    if (!dekat(p.x, p.z)) continue;
    const J = p.J;
    if (p.jenis === 'panah' || p.jenis === 'liana') {
      const d = [p.x - (p.px ?? p.a[0]), p.y - (p.py ?? p.a[1]), p.z - (p.pz ?? p.a[2])];
      if (panjang(d) > 0.001) obj.push({ vao: U.kotakZ, M: m4sumbu([p.x, p.y, p.z], d, 0.07, 0.07, 1.3), tint: J.warna, emis: J.emis, tanpaBayang: true });
    } else {
      obj.push({ vao: U.bola, M: m4skala([p.x, p.y, p.z], J.uk * 0.5, J.uk * 0.5, J.uk * 0.5), tint: J.warna, emis: J.emis || 0, tanpaBayang: !!J.emis });
      if (J.cahaya) L([p.x, p.y, p.z], 9, J.warna, 1.1);
    }
  }
  // efek
  const petir = [];
  for (const e of G.efek) {
    if (!dekat(e.x, e.z)) continue;
    const s = e.t / e.umur, w = e.warna || [1, 1, 1];
    if (e.jenis === 'ledak') {
      // inti kecil yang menyala + serpihan api yang terlempar keluar
      const f = 1 - s, rc = e.r * (0.22 + 0.3 * Math.sqrt(s)) * f;
      obj.push({ vao: U.bola, M: m4skala([e.x, e.y, e.z], rc, rc, rc), tint: e.hitam ? [0.85, 0.6, 1] : campur(w, [1, 1, 0.85], 0.5), emis: 1.3 * f, tanpaBayang: true });
      const n = e.hitam ? 12 : e.r > 2 ? 8 : 4, d = e.r * (0.25 + 0.95 * Math.sqrt(s));
      for (let k = 0; k < n; k++) {
        const a = k * 2.39996 + e.x, el = 0.2 + (k % 3) * 0.38, uk = e.r * (0.09 + (k % 2) * 0.07) * f;
        const p = [e.x + Math.cos(a) * Math.cos(el) * d, e.y + Math.sin(el) * d * 0.8 - s * s * e.r * 0.35, e.z + Math.sin(a) * Math.cos(el) * d];
        obj.push({ vao: U.bola, M: m4skala(p, uk, uk, uk), tint: e.hitam ? (k % 2 ? [0.62, 0.32, 1] : [0.12, 0.04, 0.22]) : w, emis: e.hitam && !(k % 2) ? 0.15 * f : 1.1 * f, tanpaBayang: true });
      }
      if (!e.hitam && e.r > 2 && s > 0.25) for (let k = 0; k < 3; k++) {
        const a = k * 2.1 + e.z, rs = e.r * 0.35 * (0.6 + s);
        obj.push({ vao: U.bola, M: m4skala([e.x + Math.cos(a) * e.r * 0.3, e.y + s * e.r * 0.9, e.z + Math.sin(a) * e.r * 0.3], rs, rs * 0.8, rs), tint: [0.3, 0.29, 0.3], tanpaBayang: true });
      }
      L([e.x, e.y + 1, e.z], e.r * 5, e.hitam ? [0.6, 0.3, 1] : w, 2.2 * f);
    } else if (e.jenis === 'kilat') {
      const r = e.r * (0.6 + s * 0.6);
      obj.push({ vao: U.bola, M: m4skala([e.x, e.y, e.z], r, r, r), tint: w, emis: 1 - s, tanpaBayang: true });
      L([e.x, e.y, e.z], 6, w, 1.4 * (1 - s));
    } else if (e.jenis === 'cincin' || e.jenis === 'tanda') {
      const r = e.r * (0.25 + 0.75 * Math.sqrt(s));
      obj.push({ vao: U.cincin, M: m4skala([e.x, e.y + 0.25, e.z], r, 1, r), tint: w, emis: 1 - s, tanpaBayang: true });
    } else if (e.jenis === 'sembuh') {
      const r = e.r * (0.6 + 0.4 * s);
      obj.push({ vao: U.cincin, M: m4skala([e.x, e.y + s * 2.2, e.z], r, 1, r), tint: [0.45, 1, 0.55], emis: 1 - s, tanpaBayang: true });
    } else if (e.jenis === 'debu') {
      for (let k = 0; k < (e.asap ? 1 : 4); k++) {
        const a = k * 1.7 + e.x, r = e.r * (0.35 + s * 0.7) * (1 - s * 0.6);
        obj.push({ vao: U.bola, M: m4skala([e.x + Math.cos(a) * e.r * 0.4 * s, e.y + s * (e.asap ? 5 : 2.5), e.z + Math.sin(a) * e.r * 0.4 * s], r, r * 0.8, r), tint: e.asap ? [0.32, 0.31, 0.33] : [0.62, 0.58, 0.52], tanpaBayang: true });
      }
    } else if (e.jenis === 'sinar') {
      const d = kurang(e.ke, [e.x, e.y, e.z]), tb = (e.tebal || 0.4) * (1 - s);
      obj.push({ vao: U.kotakZ, M: m4sumbu([e.x, e.y, e.z], d, tb, tb, panjang(d)), tint: w, emis: 1, tanpaBayang: true });
      L(e.ke, 6, w, 1.2);
    } else if (e.jenis === 'petir') { petir.push(e); L(e.ke, 12, w, 1.6 * (1 - s)); }
    else if (e.jenis === 'kabut') {
      const f = Math.min(1, s * 8, (1 - s) * 5);
      for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28; obj.push({ vao: U.bola, M: m4skala([e.x + Math.cos(a) * e.r * 0.6, e.y + 1.5, e.z + Math.sin(a) * e.r * 0.6], e.r * 0.45 * f, 3 * f, e.r * 0.45 * f), tint: [0.55, 0.52, 0.65], emis: 0.12, tanpaBayang: true }); }
    } else if (e.jenis === 'pilar') {
      const f = Math.sin(s * Math.PI);
      obj.push({ vao: U.pilar, M: m4skala([e.x, e.y, e.z], e.r * f, 40, e.r * f), tint: w, emis: 0.9 * f, tanpaBayang: true });
      L([e.x, e.y + 6, e.z], 26, w, 2 * f);
    }
  }
  for (const Z of G.zona) {
    if (!dekat(Z.x, Z.z)) continue;
    const f = Math.min(1, Z.t * 3, (Z.durasi - Z.t) * 2);
    if (Z.jenis === 'prisma') obj.push({ vao: U.heksPrisma, M: m4skala([Z.x, Z.y, Z.z], Z.r * f, Z.r * 0.7 * f, Z.r * f), tanpaBayang: true });
    else obj.push({ vao: U.cincin, M: m4skala([Z.x, Z.y + 0.4, Z.z], Z.r, 1, Z.r), tint: Z.warna, emis: 0.8 * f, tanpaBayang: true });
    if (Z.jenis === 'lava' || Z.jenis === 'badai') L([Z.x, Z.y + 5, Z.z], Z.r * 1.8, Z.warna, 1.0 * f);
    if (Z.jenis === 'hutan') for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; obj.push({ vao: U.kotakZ, M: m4sumbu([Z.x + Math.cos(a) * Z.r * 0.6, Z.y, Z.z + Math.sin(a) * Z.r * 0.6], [Math.cos(a + 1) * 0.3, 1, Math.sin(a + 1) * 0.3], 0.35, 0.35, 3.5 * f), tint: [0.3, 0.55, 0.2] }); }
  }
  if (petir.length) { isiPetir(petir, t); obj.push({ vao: U.petir, tanpaBayang: true }); }
  // hantu bangunan
  tambahHantu(obj);
  // pilih 16 lampu terdekat & terkuat
  lampu.sort((a, b) => a.s - b.s);
  const lmp = lampu.slice(0, 16);
  const hb = jepit(kamera.dist * 1.05, 60, 170);
  return { statis: [A.medan, A.alam], obj, lampu: lmp, air: true, peta: A.peta, pusatBayang: [tg[0], tg[1], tg[2]], HB: hb, matahari: C.matahari, hit: [0, -999, 0, 99] };
}

function selPenempatan(tipe, x, z) {
  const uk = BANGUNAN[tipe].uk;
  return [Math.round((x + PETA_UK) / SEL - uk / 2), Math.round((z + PETA_UK) / SEL - uk / 2)];
}
function tambahHantu(obj) {
  if (mode !== 'bangun' || !kursor) return;
  const D = BANGUNAN[bangunTipe];
  if (D.garis && garisAwal) {
    const [i1, j1] = selKe(kursor[0], kursor[2]);
    for (const [i, j] of selGaris(garisAwal[0], garisAwal[1], i1, j1)) {
      if (!dalamGrid(i, j)) continue;
      const ok = !cekBangun(G, bangunTipe, i, j, 0);
      const [x, z] = pusatSel(i, j);
      obj.push({ vao: U.hantuTembok, M: m4model([x, G.P.hSel[idx(i, j)], z]), tint: ok ? [0.4, 1, 0.55] : [1, 0.35, 0.3], emis: 0.45, tanpaBayang: true });
    }
    return;
  }
  const [i, j] = D.garis ? selKe(kursor[0], kursor[2]) : selPenempatan(bangunTipe, kursor[0], kursor[2]);
  if (!dalamGrid(i, j) || !dalamGrid(i + D.uk - 1, j + D.uk - 1)) return;
  const alasan = cekBangun(G, bangunTipe, i, j, 0);
  const ok = !alasan && cukup(G, D.biaya);
  let y = -99; for (let dj = 0; dj < D.uk; dj++) for (let di = 0; di < D.uk; di++) y = Math.max(y, G.P.hSel[idx(i + di, j + dj)]);
  const [x, z] = pusatBangunan(i, j, D.uk);
  const vao = D.garis ? U.hantuTembok : meshBangunan({ tipe: bangunTipe, tema: 'payung', varian: 0 });
  obj.push({ vao, M: m4model([x, y, z]), tint: ok ? [0.4, 1, 0.55] : [1, 0.35, 0.3], emis: 0.45, tanpaBayang: true });
  hantuInfo = { i, j, uk: D.uk, x, y, z, ok, alasan: alasan || (cukup(G, D.biaya) ? '' : 'Sumber daya kurang') };
}
let hantuInfo = null;

// ---------------------------------------------------------------------------
// Proyeksi & sinar
// ---------------------------------------------------------------------------
function proyeksi(p) {
  const m = kam.VP, x = p[0], y = p[1], z = p[2];
  const cw = m[3] * x + m[7] * y + m[11] * z + m[15];
  if (cw <= 0.01) return null;
  const cx = (m[0] * x + m[4] * y + m[8] * z + m[12]) / cw, cy = (m[1] * x + m[5] * y + m[9] * z + m[13]) / cw;
  return [(cx * 0.5 + 0.5) * lebarCss, (0.5 - cy * 0.5) * tinggiCss, cw];
}
function sinarLayar(px, py) {
  const nx = px / lebarCss * 2 - 1, ny = 1 - py / tinggiCss * 2;
  const un = (z) => { const m = kam.invVP, v = [nx, ny, z, 1]; const r = [0, 0, 0, 0]; for (let i = 0; i < 4; i++) r[i] = m[i] * v[0] + m[4 + i] * v[1] + m[8 + i] * v[2] + m[12 + i] * v[3]; return [r[0] / r[3], r[1] / r[3], r[2] / r[3]]; };
  const a = un(-1), b = un(1);
  return { o: a, d: satuan(kurang(b, a)) };
}
function keTanah(px, py) {
  if (!kam) return null;
  const { o, d } = sinarLayar(px, py);
  let t = 0;
  if (o[1] > 40 && d[1] < 0) t = (o[1] - 40) / -d[1];
  let prev = t, ada = false;
  for (let k = 0; k < 700; k++) {
    const p = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t];
    if (Math.abs(p[0]) > PETA_UK + 40 || Math.abs(p[2]) > PETA_UK + 40) break;
    if (p[1] <= Math.max(G.P.tinggi(p[0], p[2]), 0)) { ada = true; break; }
    prev = t; t += 1.5;
  }
  if (!ada) return null;
  let a = prev, b = t;
  for (let k = 0; k < 10; k++) { const m = (a + b) / 2, p = [o[0] + d[0] * m, o[1] + d[1] * m, o[2] + d[2] * m]; if (p[1] <= Math.max(G.P.tinggi(p[0], p[2]), 0)) b = m; else a = m; }
  const p = [o[0] + d[0] * b, 0, o[2] + d[2] * b]; p[1] = G.P.tinggi(p[0], p[2]);
  return p;
}
function unitDiLayar(px, py, sisi) {
  let best = null, bd = SENTUH ? 26 : 18;
  for (const u of G.unit) {
    if (sisi !== undefined && u.sisi !== sisi) continue;
    if (u.sisi === 1 && (u.buff.samar > 0 || (u.st.K.samar && G.waktu - u.serangT > 3))) continue;
    const s = proyeksi([u.x, u.y + (u.st.besar ? 1.4 : 1.0), u.z]);
    if (!s) continue;
    const d = Math.hypot(s[0] - px, s[1] - py);
    if (d < bd) { bd = d; best = u; }
  }
  return best;
}
function bangunanDiLayar(px, py) {
  const p = keTanah(px, py);
  let b = p ? bangunanDi(G, ...selKe(p[0], p[2])) : null;
  if (b) return b;
  // bangunan tinggi: periksa titik tengahnya di layar
  let best = null, bd = 30;
  for (const c of G.bangunan) {
    if (c.uk < 2) continue;
    const s = proyeksi([c.x, c.y + c.uk * 2.5, c.z]); if (!s) continue;
    const d = Math.hypot(s[0] - px, s[1] - py); if (d < bd) { bd = d; best = c; }
  }
  return best;
}

// ---------------------------------------------------------------------------
// Kamera
// ---------------------------------------------------------------------------
const tombolDitekan = new Set();
function gerakKamera(dt) {
  const f = [-Math.sin(kamera.yaw), -Math.cos(kamera.yaw)], r = [-f[1], f[0]];
  let mx = 0, mz = 0;
  if (tombolDitekan.has('w') || tombolDitekan.has('arrowup')) mz += 1;
  if (tombolDitekan.has('s') || tombolDitekan.has('arrowdown')) mz -= 1;
  if (tombolDitekan.has('d') || tombolDitekan.has('arrowright')) mx += 1;
  if (tombolDitekan.has('a') || tombolDitekan.has('arrowleft')) mx -= 1;
  if (tombolDitekan.has('q')) kamera.yaw += dt * 1.4;
  if (tombolDitekan.has('e')) kamera.yaw -= dt * 1.4;
  // gulir di tepi layar (mouse)
  if (!SENTUH && kursorLayar && document.hasFocus() && !seret) {
    const m = 4;
    if (kursorLayar[0] < m) mx -= 1; else if (kursorLayar[0] > lebarCss - m) mx += 1;
    if (kursorLayar[1] < m) mz += 1; else if (kursorLayar[1] > tinggiCss - m) mz -= 1;
  }
  const v = kamera.dist * 0.9 * dt;
  kamera.target[0] += (f[0] * mz + r[0] * mx) * v; kamera.target[2] += (f[1] * mz + r[1] * mx) * v;
  kamera.target[0] = jepit(kamera.target[0], -180, 180); kamera.target[2] = jepit(kamera.target[2], -180, 185);
  kamera.dist = jepit(kamera.dist, 32, 260);
  kamera.pitch = lerp(0.62, 1.04, jepit((kamera.dist - 32) / 210, 0, 1));
  kamera.target[1] = lerp(kamera.target[1], Math.max(0, G.P.tinggi(kamera.target[0], kamera.target[2])), Math.min(1, dt * 6));
}
function geserKamera(dx, dy) {
  const k = kamera.dist * 2 * Math.tan((kam ? kam.fov : kamera.fov) / 2) / tinggiCss;
  const f = [-Math.sin(kamera.yaw), -Math.cos(kamera.yaw)], r = [-f[1], f[0]];
  kamera.target[0] -= (r[0] * dx - f[0] * dy / Math.sin(kamera.pitch)) * k;
  kamera.target[2] -= (r[1] * dx - f[1] * dy / Math.sin(kamera.pitch)) * k;
}
function fokus(x, z) { kamera.target[0] = x; kamera.target[2] = z; }

// ---------------------------------------------------------------------------
// Input
// ---------------------------------------------------------------------------
let seret = null;           // {id, x0, y0, x, y, tombol, t0, jenis}
const jari = new Map();     // sentuhan aktif
let cubit = null;

function pasangInput() {
  const el = $('wadah');
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('pointerdown', e => {
    Suara.siap();
    el.setPointerCapture(e.pointerId);
    if (e.pointerType === 'touch') {
      jari.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (jari.size === 2) { seret = null; garisAwal = null; kotakSeret = null; const [a, b] = [...jari.values()]; cubit = { d: Math.hypot(a.x - b.x, a.y - b.y), a: Math.atan2(b.y - a.y, b.x - a.x), m: [(a.x + b.x) / 2, (a.y + b.y) / 2], dist: kamera.dist, yaw: kamera.yaw }; return; }
    }
    seret = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, tombol: e.button, t0: performance.now(), sentuh: e.pointerType === 'touch', geser: false };
    kursorLayar = [e.clientX, e.clientY]; kursor = keTanah(e.clientX, e.clientY);
    if (mode === 'bangun' && (e.button === 0) && BANGUNAN[bangunTipe].garis && kursor) garisAwal = selKe(kursor[0], kursor[2]);
  });
  el.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' && jari.has(e.pointerId)) {
      jari.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (jari.size >= 2 && cubit) {
        const [a, b] = [...jari.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y), ang = Math.atan2(b.y - a.y, b.x - a.x), m = [(a.x + b.x) / 2, (a.y + b.y) / 2];
        kamera.dist = jepit(cubit.dist * cubit.d / Math.max(20, d), 32, 260);
        kamera.yaw = cubit.yaw - (ang - cubit.a);
        geserKamera(m[0] - cubit.m[0], m[1] - cubit.m[1]); cubit.m = m;
        return;
      }
    }
    kursorLayar = [e.clientX, e.clientY];
    if (!seret || seret.id !== e.pointerId) { if (e.pointerType !== 'touch') kursor = keTanah(e.clientX, e.clientY); return; }
    const dx = e.clientX - seret.x, dy = e.clientY - seret.y;
    seret.x = e.clientX; seret.y = e.clientY;
    if (Math.hypot(e.clientX - seret.x0, e.clientY - seret.y0) > (seret.sentuh ? 12 : 6)) seret.geser = true;
    kursor = keTanah(e.clientX, e.clientY);
    if (!seret.geser) return;
    if (seret.tombol === 1 || (seret.tombol === 0 && e.altKey)) { geserKamera(dx, dy); return; }
    if (seret.tombol === 2) { kamera.yaw -= dx * 0.006; return; }
    if (mode === 'bangun') return;              // hantu/garis ikut kursor
    if (mode === 'sihir') return;
    if (seret.sentuh && !modeKotak) { geserKamera(dx, dy); return; }
    kotakSeret = [seret.x0, seret.y0, e.clientX, e.clientY];
  });
  const lepas = e => {
    if (e.pointerType === 'touch') {
      jari.delete(e.pointerId);
      if (cubit) { if (jari.size < 2) { cubit = null; seret = null; } return; }
    }
    if (!seret || seret.id !== e.pointerId) return;
    const s = seret; seret = null;
    const p = keTanah(e.clientX, e.clientY);
    if (e.type === 'pointercancel') { kotakSeret = null; garisAwal = null; return; }
    if (s.tombol === 2) { if (!s.geser) perintahKlikKanan(e.clientX, e.clientY, p); return; }
    if (s.tombol === 1) return;
    if (mode === 'bangun') {
      if (!p) return;
      const D = BANGUNAN[bangunTipe];
      if (D.garis && garisAwal) {
        const [i1, j1] = selKe(p[0], p[2]);
        const r = bangunGaris(G, bangunTipe, garisAwal[0], garisAwal[1], i1, j1);
        if (r.n) Suara.bangun(); else { Suara.gagal(); toast(r.alasan || 'Tidak bisa membangun di sana', 'buruk'); }
        garisAwal = null;
      } else {
        const [i, j] = selPenempatan(bangunTipe, p[0], p[2]);
        const al = bangunPemain(G, bangunTipe, i, j);
        if (al) { Suara.gagal(); toast(al, 'buruk'); } else Suara.bangun();
      }
      return;
    }
    if (mode === 'sihir') {
      if (!p) return;
      const al = rapalPemain(G, sihirId, p[0], p[2]);
      if (al) { Suara.gagal(); toast(al, 'buruk'); } else Suara.sihir();
      mode = 'normal'; sihirId = null; susunSihir();
      return;
    }
    if (kotakSeret) {
      const [x0, y0, x1, y1] = kotakSeret; kotakSeret = null;
      const a = [Math.min(x0, x1), Math.min(y0, y1)], b = [Math.max(x0, x1), Math.max(y0, y1)];
      const dipilih = G.unit.filter(u => u.sisi === 0).filter(u => { const q = proyeksi([u.x, u.y + 1, u.z]); return q && q[0] >= a[0] && q[0] <= b[0] && q[1] >= a[1] && q[1] <= b[1]; });
      pilihU = e.shiftKey ? [...new Set([...pilihU, ...dipilih])] : dipilih; pilihB = null;
      if (modeKotak) setModeKotak(false);
      if (pilihU.length) Suara.klik();
      return;
    }
    if (s.geser) return;
    klikKiri(e.clientX, e.clientY, p, e.shiftKey, s.sentuh);
  };
  el.addEventListener('pointerup', lepas);
  el.addEventListener('pointercancel', lepas);
  el.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') kursorLayar = null; });
  el.addEventListener('wheel', e => { e.preventDefault(); kamera.dist = jepit(kamera.dist * Math.exp(e.deltaY * 0.0011), 32, 260); }, { passive: false });
  el.addEventListener('dblclick', e => {
    if (!G) return;
    const u = unitDiLayar(e.clientX, e.clientY, 0);
    if (u) pilihU = G.unit.filter(v => v.sisi === 0 && v.jenis === u.jenis && (() => { const q = proyeksi([v.x, v.y, v.z]); return q && q[0] > 0 && q[0] < lebarCss && q[1] > 0 && q[1] < tinggiCss; })());
  });
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    const k = e.key.toLowerCase();
    if (k === 'l' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { layarPenuh(); return; }
    if (!G) return;
    tombolDitekan.add(k);
    if (k === 'escape') { if (mode !== 'normal') batalMode(); else if (pilihU.length || pilihB) { pilihU = []; pilihB = null; } else bukaMenu(); }
    if (k === ' ') { e.preventDefault(); setKecepatan(G.kecepatan ? 0 : (G.kecepatanTadi || 1)); }
    if (k === 'f') pilihSemua();
    if (k === 'k') pilihKapten();
    if (k === 'h') fokus(G.istanaKita.x, G.istanaKita.z - 10);
    if (k === 'delete' && pilihB && pilihB.sisi === 0) { bongkar(G, pilihB); pilihB = null; }
    if (/^[1-7]$/.test(k)) { const id = G.sihirKu[+k - 1]; if (id) pilihSihir(id); }
  });
  addEventListener('keyup', e => tombolDitekan.delete(e.key.toLowerCase()));
  addEventListener('blur', () => tombolDitekan.clear());
}
function batalMode() { mode = 'normal'; bangunTipe = null; sihirId = null; garisAwal = null; hantuInfo = null; susunSihir(); kunciPanel = ''; }
function klikKiri(px, py, p, shift, sentuh) {
  const u = unitDiLayar(px, py);
  const kawan = pilihU.filter(v => v.hp > 0);
  if (sentuh && kawan.length && !(u && u.sisi === 0)) { // sentuh: ketuk = perintah untuk pasukan terpilih
    perintahKlikKanan(px, py, p); return;
  }
  if (u) {
    if (u.sisi === 0) { pilihU = shift ? [...new Set([...pilihU, u])] : [u]; pilihB = null; Suara.klik(); }
    else { pilihU = []; pilihB = null; infoMusuh = u; kunciPanel = ''; }
    return;
  }
  const b = bangunanDiLayar(px, py);
  infoMusuh = null;
  if (b) { pilihB = b; pilihU = []; Suara.klik(); return; }
  pilihU = []; pilihB = null;
}
let infoMusuh = null;
function perintahKlikKanan(px, py, p) {
  const kawan = pilihU.filter(v => v.hp > 0 && v.sisi === 0);
  if (mode !== 'normal') { batalMode(); return; }
  if (!kawan.length) {
    if (pilihB && pilihB.sisi === 0 && pilihB.D.rekrut && p) { pilihB.kumpul = [p[0], p[2]]; efek(G, 'tanda', p[0], p[1], p[2], { r: 2.2, warna: [0.85, 0.7, 0.35], umur: 0.8 }); toast('Titik kumpul diatur', 'info'); }
    return;
  }
  const u = unitDiLayar(px, py, 1);
  if (u) { perintahSerang(G, kawan, u); efek(G, 'tanda', u.x, u.y, u.z, { r: 1.8, warna: [1, 0.35, 0.3], umur: 0.6 }); Suara.klik(); return; }
  const b = bangunanDiLayar(px, py);
  if (b && b.sisi === 1) { perintahSerang(G, kawan, b); efek(G, 'tanda', b.x, b.y + 0.5, b.z, { r: b.uk * 2.6, warna: [1, 0.35, 0.3], umur: 0.6 }); Suara.klik(); return; }
  if (!p) return;
  perintahGerak(G, kawan, p[0], p[2]);
  efek(G, 'tanda', p[0], p[1], p[2], { r: 2.4, warna: [0.5, 1, 0.6], umur: 0.6 });
  Suara.klik();
}
function pilihSemua() { if (!G) return; pilihU = G.unit.filter(u => u.sisi === 0 && u.hp > 0 && !u.kapten); pilihB = null; if (!pilihU.length) toast('Belum ada pasukan', 'info'); }
function pilihKapten() { if (!G) return; if (G.kapten && G.kapten.hp > 0) { pilihU = [G.kapten]; pilihB = null; fokus(G.kapten.x, G.kapten.z - 8); } else toast('Kaptenmu sedang bangkit kembali', 'buruk'); }
function pilihSihir(id) {
  if (!G) return;
  if (G.sihir[id] > 0) { toast('Sihir belum siap', 'buruk'); return; }
  if (!G.kapten || G.kapten.hp <= 0) { toast('Kaptenmu sedang tumbang', 'buruk'); return; }
  mode = 'sihir'; sihirId = id; bangunTipe = null; susunSihir();
  toast(`${SIHIR[id].nama}: ${SENTUH ? 'ketuk' : 'klik'} tempat sasaran`, 'info');
}
function setModeKotak(v) { modeKotak = v; $('tKotak').classList.toggle('aktif', v); if (v) toast('Seret di peta untuk memilih pasukan', 'info'); }

// ---------------------------------------------------------------------------
// HUD 2D: cincin pilihan, bar nyawa, hantu, lingkaran sihir
// ---------------------------------------------------------------------------
const kv = $('hud2d'), c2 = kv.getContext('2d');
function lingkaranTanah(x, z, r, n = 28) {
  const pts = [];
  for (let k = 0; k <= n; k++) { const a = k / n * Math.PI * 2, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; const q = proyeksi([px, G.P.tinggi(px, pz) + 0.25, pz]); if (q) pts.push(q); }
  return pts;
}
function jalurGaris(pts) { c2.beginPath(); pts.forEach((q, k) => k ? c2.lineTo(q[0], q[1]) : c2.moveTo(q[0], q[1])); }
function bar(x, y, w, f, warnaBar) {
  c2.fillStyle = 'rgba(0,0,0,.55)'; c2.fillRect(x - w / 2 - 1, y - 1, w + 2, 5);
  c2.fillStyle = warnaBar; c2.fillRect(x - w / 2, y, w * jepit(f, 0, 1), 3);
}
function gambarHUD2D(C) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  if (kv.width !== Math.round(lebarCss * dpr) || kv.height !== Math.round(tinggiCss * dpr)) { kv.width = Math.round(lebarCss * dpr); kv.height = Math.round(tinggiCss * dpr); }
  c2.setTransform(dpr, 0, 0, dpr, 0, 0);
  c2.clearRect(0, 0, lebarCss, tinggiCss);
  pilihU = pilihU.filter(u => u.hp > 0);
  if (pilihB && pilihB.mati) pilihB = null;
  const dipilih = new Set(pilihU);
  c2.lineWidth = 1.6;
  // cincin pasukan terpilih
  for (const u of pilihU) {
    const pts = lingkaranTanah(u.x, u.z, u.st.besar ? 1.5 : 0.9, 16);
    c2.strokeStyle = u.kapten ? '#c9a6ff' : '#8dffa3'; jalurGaris(pts); c2.stroke();
  }
  // bar nyawa pasukan
  for (const u of G.unit) {
    const luka = u.hp < u.st.hp - 0.5;
    if (!luka && !dipilih.has(u) && !u.kapten) continue;
    if (u.sisi === 1 && (u.buff.samar > 0 || (u.st.K.samar && G.waktu - u.serangT > 3))) continue;
    const q = proyeksi([u.x, u.y + (u.st.besar ? 3.2 : 2.4) * (u.kapten && u.sisi === 1 ? 1.25 : 1), u.z]);
    if (!q || q[0] < -20 || q[0] > lebarCss + 20 || q[1] < -20 || q[1] > tinggiCss + 20) continue;
    const w = u.kapten ? 34 : u.st.besar ? 22 : 16;
    bar(q[0], q[1], w, u.hp / u.st.hp, u.sisi === 0 ? (u.kapten ? '#c9a6ff' : '#7be38f') : (u.kapten ? '#ffb347' : '#ff6b5a'));
  }
  // bangunan: nyawa & kemajuan
  for (const b of G.bangunan) {
    const sel = b === pilihB;
    if (b.prog >= 1 && b.hp >= b.hpMax - 0.5 && !sel && b.tipe !== 'istana') continue;
    if (b.tipe === 'istana' && b.hp >= b.hpMax - 0.5 && !sel) continue;
    const tinggi = b.tipe === 'istana' ? 27 : b.tipe === 'menara' ? 16 : b.tipe === 'tembok' || b.tipe === 'gerbang' ? T_TEMBOK + 2.5 : b.uk * 2.6 + 3;
    const q = proyeksi([b.x, b.y + tinggi, b.z]);
    if (!q || q[0] < -40 || q[0] > lebarCss + 40 || q[1] < -20 || q[1] > tinggiCss + 20) continue;
    const w = b.tipe === 'istana' ? 70 : b.uk === 1 ? 18 : 16 + b.uk * 9;
    if (b.prog < 1) bar(q[0], q[1] - 6, w, b.prog, '#7fc8ff');
    bar(q[0], q[1], w, b.hp / b.hpMax, b.sisi === 0 ? '#7be38f' : '#ff6b5a');
  }
  // jangkauan menara / kubah terpilih
  if (pilihB && pilihB.prog >= 1 && (pilihB.D.senjata || pilihB.D.kubah)) {
    c2.setLineDash([6, 5]); c2.strokeStyle = 'rgba(255,255,255,.55)';
    jalurGaris(lingkaranTanah(pilihB.x, pilihB.z, pilihB.D.senjata ? pilihB.D.senjata.jarak : pilihB.D.kubah, 48)); c2.stroke(); c2.setLineDash([]);
  }
  if (pilihB) {
    const h = pilihB.uk * SEL / 2 + 0.4, y = pilihB.y + 0.3;
    const pts = [[-h, -h], [h, -h], [h, h], [-h, h], [-h, -h]].map(([dx, dz]) => proyeksi([pilihB.x + dx, y, pilihB.z + dz])).filter(Boolean);
    c2.strokeStyle = pilihB.sisi === 0 ? '#8dffa3' : '#ff8a7a'; jalurGaris(pts); c2.stroke();
  }
  // hantu bangunan
  if (mode === 'bangun' && hantuInfo && !(BANGUNAN[bangunTipe].garis && garisAwal)) {
    const H = hantuInfo, h = H.uk * SEL / 2;
    const pts = [[-h, -h], [h, -h], [h, h], [-h, h], [-h, -h]].map(([dx, dz]) => proyeksi([H.x + dx, H.y + 0.2, H.z + dz])).filter(Boolean);
    c2.strokeStyle = H.ok ? '#8dffa3' : '#ff6b5a'; c2.lineWidth = 2; jalurGaris(pts); c2.stroke();
    const D = BANGUNAN[bangunTipe];
    if (D.senjata || D.kubah) { c2.setLineDash([6, 5]); c2.strokeStyle = 'rgba(255,255,255,.5)'; jalurGaris(lingkaranTanah(H.x, H.z, D.senjata ? D.senjata.jarak : D.kubah, 48)); c2.stroke(); c2.setLineDash([]); }
    if (!H.ok && pts[0]) teksLabel(H.alasan, pts[0][0], pts[0][1] - 10, '#ffd0c8');
  }
  if (mode === 'bangun' && BANGUNAN[bangunTipe].garis && garisAwal && kursor) {
    const [i1, j1] = selKe(kursor[0], kursor[2]);
    const sel = selGaris(garisAwal[0], garisAwal[1], i1, j1).filter(([i, j]) => !cekBangun(G, bangunTipe, i, j, 0));
    const D = BANGUNAN[bangunTipe], q = proyeksi([kursor[0], kursor[1] + 9, kursor[2]]);
    if (q) teksLabel(`${sel.length} tembok · ${teksBiaya({ emas: D.biaya.emas * sel.length, besi: D.biaya.besi * sel.length })}`, q[0], q[1], '#fff');
  }
  // lingkaran sihir
  if (mode === 'sihir' && kursor) {
    const S = SIHIR[sihirId];
    c2.strokeStyle = `rgb(${S.warna.map(v => Math.round(v * 255)).join(',')})`; c2.lineWidth = 2.2;
    jalurGaris(lingkaranTanah(kursor[0], kursor[2], S.r, 48)); c2.stroke();
  }
  // kotak pilih
  if (kotakSeret) {
    const [x0, y0, x1, y1] = kotakSeret;
    c2.strokeStyle = '#8dffa3'; c2.fillStyle = 'rgba(141,255,163,.1)'; c2.lineWidth = 1.4;
    c2.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0));
    c2.strokeRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0));
  }
}
function teksLabel(t, x, y, col) {
  c2.font = '600 12px system-ui, sans-serif'; c2.textAlign = 'center';
  const w = c2.measureText(t).width + 12;
  c2.fillStyle = 'rgba(10,9,16,.8)'; c2.fillRect(x - w / 2, y - 14, w, 19);
  c2.fillStyle = col; c2.fillText(t, x, y);
}

// ---------------------------------------------------------------------------
// Peta mini
// ---------------------------------------------------------------------------
let dasarMini = null, miniT = 0;
function gambarPetaMini() {
  const N = 200, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const cx = cv.getContext('2d'), img = cx.createImageData(N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = -PETA_UK + (i + 0.5) * 2, z = -PETA_UK + (j + 0.5) * 2, h = G.P.tinggi(x, z);
    let c = G.P.warnaTanah(x, z, h, 0.95);
    if (h < 0.3) c = campur([0.2, 0.42, 0.5], [0.1, 0.25, 0.35], halus(0.3, -3, h));
    const [ci, cj] = selKe(x, z), t = G.P.jenis[idx(ci, cj)];
    if (t === J_BESI) c = [0.55, 0.42, 0.35]; if (t === J_MANA) c = [0.4, 0.85, 0.95];
    const k = (j * N + i) * 4; img.data[k] = c[0] * 230; img.data[k + 1] = c[1] * 230; img.data[k + 2] = c[2] * 230; img.data[k + 3] = 255;
  }
  cx.putImageData(img, 0, 0);
  dasarMini = cv;
}
function gambarMini() {
  const cv = $('mini'), w = cv.clientWidth, dpr = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== Math.round(w * dpr)) { cv.width = cv.height = Math.round(w * dpr); }
  const c = cv.getContext('2d'), S = cv.width / (PETA_UK * 2);
  const P = (x, z) => [(x + PETA_UK) * S, (z + PETA_UK) * S];
  c.drawImage(dasarMini, 0, 0, cv.width, cv.height);
  for (const b of G.bangunan) {
    const [x, y] = P(b.x - b.uk * 2, b.z - b.uk * 2), s = Math.max(2, b.uk * SEL * S);
    c.fillStyle = b.sisi === 0 ? (b.tipe === 'istana' ? '#ffd76a' : '#e9d9a8') : (b.tipe === 'istana' ? '#ff4a3a' : '#e07a6e');
    c.fillRect(x, y, s, s);
  }
  for (const u of G.unit) {
    if (u.sisi === 1 && (u.buff.samar > 0 || (u.st.K.samar && G.waktu - u.serangT > 3))) continue;
    const [x, y] = P(u.x, u.z);
    c.fillStyle = u.sisi === 0 ? (u.kapten ? '#c9a6ff' : '#7bff9a') : '#ff5b4a';
    c.fillRect(x - 1.5 * dpr, y - 1.5 * dpr, 3 * dpr, 3 * dpr);
  }
  if (G.peringatan && G.waktu - G.peringatan.t < 8) {
    const [x, y] = P(G.peringatan.x, G.peringatan.z), r = (waktuReal * 30) % 24 * dpr;
    c.strokeStyle = '#ff6b5a'; c.lineWidth = 2 * dpr; c.beginPath(); c.arc(x, y, 4 * dpr + r, 0, 6.29); c.stroke();
  }
  // bidang pandang kamera
  const sudut = [[0, 0], [lebarCss, 0], [lebarCss, tinggiCss], [0, tinggiCss]].map(([a, b]) => keTanahDatar(a, b)).filter(Boolean);
  if (sudut.length === 4) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.2 * dpr; c.beginPath(); sudut.forEach((p, k) => { const [x, y] = P(p[0], p[2]); k ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.stroke(); }
}
function keTanahDatar(px, py) {
  const { o, d } = sinarLayar(px, py), h = kamera.target[1];
  if (d[1] > -0.02) { const t = 600; return [o[0] + d[0] * t, 0, o[2] + d[2] * t]; }
  const t = (o[1] - h) / -d[1];
  return [o[0] + d[0] * t, h, o[2] + d[2] * t];
}

// ---------------------------------------------------------------------------
// HUD HTML
// ---------------------------------------------------------------------------
let hudT = 0, kunciPanel = '';
const pesanTampil = new Map();
function toast(teks, jenis = 'info') { G && G.pesan.push({ teks, jenis, t: G.waktu, lama: 2.6, id: G.id++, lokal: true }); }
function perbaruiHUD(C) {
  hudT -= 1;
  if (hudT > 0) return;
  hudT = 8;
  const r = G.res, l = G.laju || {};
  const fmt = v => (v >= 0 ? '+' : '') + Math.round(v);
  for (const [k, id] of [['emas', 'Emas'], ['besi', 'Besi'], ['mana', 'Mana'], ['pangan', 'Pangan']]) {
    $('r' + id).textContent = Math.floor(r[k]);
    const e = $('l' + id); e.textContent = fmt(l[k] || 0) + '/m'; e.className = (l[k] || 0) < 0 ? 'min' : '';
  }
  $('rWarga').textContent = `${Math.floor(G.warga)}/${G.kapasitas || 0}`;
  const s = Math.round(G.semangat);
  $('rSemangat').textContent = (s > 0 ? '+' : '') + s;
  $('iSemangat').textContent = s >= 15 ? '😄' : s >= 0 ? '🙂' : s >= -20 ? '😐' : '😠';
  const f = G.hari(), F = C.fase;
  $('jamIkon').textContent = F.ikon;
  $('jamTeks').textContent = `${F.nama} · Hari ${Math.floor(f - G.f0) + 1}`;
  $('jamBar').style.width = ((f % 1) * 100).toFixed(1) + '%';
  // pesan
  const box = $('pesan'), now = performance.now();
  for (const p of G.pesan) if (!pesanTampil.has(p.id)) {
    pesanTampil.set(p.id, now);
    const d = document.createElement('div'); d.className = 'ps ' + p.jenis; d.textContent = p.teks; d.dataset.id = p.id; d.dataset.lama = p.lama;
    box.appendChild(d);
    if (p.jenis === 'bahaya' && /Gelombang|Serangan/.test(p.teks)) Suara.terompet();
    while (box.children.length > 4) box.removeChild(box.firstChild);
  }
  for (const d of [...box.children]) { const t0 = pesanTampil.get(+d.dataset.id); if (now - t0 > Math.min(12, +d.dataset.lama) * 1000) d.remove(); }
  G.pesan = G.pesan.filter(p => pesanTampil.has(p.id) && now - pesanTampil.get(p.id) < 15000);
  // suara ledakan dekat kamera
  for (const e of G.efek) if (e.jenis === 'ledak' && !e.bunyi) { e.bunyi = true; if (Math.hypot(e.x - kamera.target[0], e.z - kamera.target[2]) < kamera.dist * 1.2) Suara.ledak(); }
  perbaruiPanel();
  perbaruiSihir();
  miniT -= 1; if (miniT <= 0) { miniT = 2; gambarMini(); }
}

function susunSihir() {
  const bar = $('sihirBar');
  if (!G) { bar.innerHTML = ''; return; }
  bar.innerHTML = G.sihirKu.map((id, k) => `<button class="sh${mode === 'sihir' && sihirId === id ? ' aktif' : ''}" data-s="${id}" title="${SIHIR[id].nama} (${k + 1}): ${SIHIR[id].ket}">${SIHIR[id].ikon}<span class="cd"></span><span class="w"></span></button>`).join('');
  for (const b of bar.children) b.onclick = () => { Suara.klik(); if (mode === 'sihir' && sihirId === b.dataset.s) batalMode(); else pilihSihir(b.dataset.s); };
}
function perbaruiSihir() {
  for (const b of $('sihirBar').children) {
    const id = b.dataset.s, cd = G.sihir[id] || 0, S = SIHIR[id];
    const mati = !G.kapten || G.kapten.hp <= 0;
    b.querySelector('.cd').style.height = (mati ? 100 : jepit(cd / S.cd, 0, 1) * 100) + '%';
    b.querySelector('.w').textContent = mati ? '✝' : cd > 0 ? Math.ceil(cd) : '';
    b.classList.toggle('siap', cd <= 0 && !mati);
  }
}

// panel bawah (menu bangun / info bangunan / pasukan terpilih)
function perbaruiPanel(paksa) {
  const P = $('panel');
  P.classList.toggle('terlipat', panelLipat && mode === 'normal' && !pilihU.length && !pilihB && !(infoMusuh && infoMusuh.hp > 0));
  const kunci = [panelLipat, mode, bangunTipe, pilihB ? pilihB.id + ':' + pilihB.prog.toFixed(0) : '', pilihU.map(u => u.id).join(','), tabBangun, infoMusuh ? infoMusuh.id : '', G.terbuka.length].join('|');
  if (kunci !== kunciPanel || paksa) {
    kunciPanel = kunci;
    P.innerHTML = isiPanel();
    for (const el of P.querySelectorAll('[data-aksi]')) el.onclick = ev => { ev.stopPropagation(); Suara.klik(); aksiPanel(el.dataset.aksi, el.dataset.v); };
  }
  // bagian dinamis
  for (const el of P.querySelectorAll('[data-biaya]')) { const b = JSON.parse(el.dataset.biaya); el.disabled = !cukup(G, b) || (el.dataset.warga && G.warga < 1); }
  if (pilihB) {
    const hp = P.querySelector('.hp i'); if (hp) hp.style.width = (pilihB.hp / pilihB.hpMax * 100).toFixed(1) + '%';
    const info = P.querySelector('#infoB'); if (info) info.innerHTML = infoBangunan(pilihB);
    if (pilihB.D.rekrut) for (const el of P.querySelectorAll('[data-v]')) {
      const id = el.dataset.v, n = pilihB.antre.filter(a => a === id).length;
      const j = el.querySelector('.jml'); if (j) j.textContent = n ? '×' + n : '';
      const pr = el.querySelector('.prog'); if (pr) pr.style.width = (pilihB.antre[0] === id ? pilihB.latihT / statPasukan(id).latih * 100 : 0) + '%';
    }
  }
  if (pilihU.length === 1) { const hp = P.querySelector('.hp i'); if (hp) hp.style.width = (pilihU[0].hp / pilihU[0].st.hp * 100).toFixed(1) + '%'; }
}
function isiPanel() {
  if (mode === 'bangun') {
    const D = BANGUNAN[bangunTipe];
    return `<h3>${D.ikon} ${D.nama} <button class="tutup" data-aksi="batal">Selesai</button></h3>
      <div class="ket">${D.ket}</div>
      <div class="baris"><span class="chip">${teksBiaya(D.biaya)}</span><span class="ket" style="margin:0">${D.garis ? (SENTUH ? 'Seret di peta untuk membuat garis tembok.' : 'Klik-seret untuk garis tembok. Klik kanan/Esc untuk berhenti.') : (SENTUH ? 'Ketuk peta untuk menaruh. Geser kamera dengan dua jari.' : 'Klik untuk menaruh. Klik kanan/Esc untuk berhenti.')}</span></div>`;
  }
  if (pilihU.length) {
    if (pilihU.length === 1) {
      const u = pilihU[0], D = u.kapten ? null : dataPasukan(u.jenis);
      const nama = u.kapten ? 'Sang Payung Hitam' : D.nama;
      return `<h3>${IKON_UNIT[u.jenis] || '•'} ${nama} <button class="tutup" data-aksi="lepas">✕</button></h3>
        <div class="hp"><i></i></div>
        <div class="ket">${u.kapten ? 'Kaptenmu. Merapal sihir dari tombol bulat di kanan bawah. Bangkit lagi 40 detik setelah tumbang.' : D.ket}</div>
        <div class="baris"><span class="chip">⚔ ${Math.round(u.st.dmg / u.st.cd)}/dtk</span><span class="chip">❤ ${Math.round(u.st.hp)}</span><span class="chip">🎯 ${Math.round(u.st.jarak)} m</span><span class="chip">👟 ${u.st.cepat.toFixed(1)}</span>${u.st.terbang ? '<span class="chip">terbang</span>' : ''}</div>
        ${aksiPasukan()}`;
    }
    const grup = {};
    for (const u of pilihU) grup[u.jenis] = (grup[u.jenis] || 0) + 1;
    return `<h3>${pilihU.length} pasukan terpilih <button class="tutup" data-aksi="lepas">✕</button></h3>
      <div class="daftarUnit">${Object.entries(grup).map(([j, n]) => `<button data-aksi="saring" data-v="${j}">${IKON_UNIT[j] || '•'} ${j === 'kapten' ? 'Kapten' : dataPasukan(j).nama} ×${n}</button>`).join('')}</div>
      <div class="ket">${SENTUH ? 'Ketuk tanah untuk bergerak, ketuk musuh untuk menyerang.' : 'Klik kanan tanah untuk bergerak, klik kanan musuh untuk menyerang.'}</div>
      ${aksiPasukan()}`;
  }
  if (infoMusuh && infoMusuh.hp > 0) {
    const u = infoMusuh, nama = u.jenis === 'kaptenMusuh' ? G.I.kapten.nama : dataPasukan(u.jenis).nama;
    return `<h3>${IKON_UNIT[u.jenis] || '•'} ${nama} <span class="chip" style="color:#ff9a8a">lawan</span><button class="tutup" data-aksi="lepas">✕</button></h3>
      <div class="ket">${u.jenis === 'kaptenMusuh' ? `${G.I.kapten.gelar}. Sihir: ${SIHIR[SIHIR_ISTANA[G.lv.istana]].nama}. ${G.I.kapten.pasif}` : dataPasukan(u.jenis).ket}</div>
      <div class="baris"><span class="chip">⚔ ${Math.round(u.st.dmg / u.st.cd)}/dtk</span><span class="chip">❤ ${Math.round(u.hp)}/${Math.round(u.st.hp)}</span><span class="chip">🎯 ${Math.round(u.st.jarak)} m</span></div>`;
  }
  if (pilihB) {
    const b = pilihB, D = b.D, milik = b.sisi === 0;
    let h = `<h3>${D.ikon} ${milik ? D.nama : D.nama + ' lawan'} <button class="tutup" data-aksi="lepas">✕</button></h3><div class="hp"><i></i></div><div id="infoB" class="ket">${infoBangunan(b)}</div>`;
    if (!milik) return h + (pilihU.length ? '' : `<div class="ket">Pilih pasukan, lalu ${SENTUH ? 'ketuk' : 'klik kanan'} bangunan ini untuk menyerang.</div>`);
    if (b.prog < 1) return h;
    if (b.tipe === 'istana') {
      h += `<div class="baris"><span class="lbl">Pajak</span><div class="seg">${PAJAK.map((p, k) => `<button data-aksi="pajak" data-v="${k}" class="${G.pajak === k ? 'aktif' : ''}">${p.nama}</button>`).join('')}</div></div>
        <div class="baris"><span class="lbl">Jatah makan</span><div class="seg">${RANSUM.map((p, k) => `<button data-aksi="ransum" data-v="${k}" class="${G.ransum === k ? 'aktif' : ''}">${p.nama}</button>`).join('')}</div></div>`;
    }
    if (D.rekrut) {
      const daftar = [...PASUKAN_UMUM.filter(p => p.gedung === D.rekrut && !(KHUSUS[p.id] || {}).panggilan).map(p => p.id), ...G.terbuka.filter(id => dataPasukan(id).gedung === D.rekrut)];
      h += `<div class="grid gridGeser">${daftar.map(id => { const P = dataPasukan(id); return `<button class="item" data-aksi="rekrut" data-v="${id}" data-biaya='${JSON.stringify(P.biaya)}' data-warga="1" title="${P.ket}"><span class="jml"></span><span class="ik">${IKON_UNIT[id] || '•'}</span><span class="nm">${P.nama}</span><span class="by">${teksBiaya(P.biaya)}</span><span class="prog"></span></button>`; }).join('')}</div>
        <div class="ket" style="margin-top:6px">Tiap pasukan butuh 1 warga. ${SENTUH ? 'Ketuk peta' : 'Klik kanan peta'} saat barak terpilih untuk mengatur titik kumpul.</div>`;
    }
    if (D.dagang) {
      h += Object.keys(HARGA_DAGANG).map(k => `<div class="baris"><span class="lbl">${NAMA_RES[k]} ${k}</span><button data-aksi="jual" data-v="${k}">Jual 10 (+${HARGA_DAGANG[k][0] * 10}🪙)</button><button data-aksi="beli" data-v="${k}">Beli 10 (−${HARGA_DAGANG[k][1] * 10}🪙)</button></div>`).join('');
    }
    const pb = biayaPerbaiki(b);
    h += `<div class="baris" style="margin-top:6px">${b.hp < b.hpMax - 1 ? `<button data-aksi="perbaiki" data-biaya='${JSON.stringify(pb)}'>🔧 Perbaiki (${teksBiaya(pb)})</button>` : ''}${b.tipe !== 'istana' ? `<button data-aksi="bongkar">Bongkar (kembali 50%)</button>` : ''}</div>`;
    return h;
  }
  // menu bangun
  if (panelLipat) return `<div class="tab"><button data-aksi="lipat">🏗️ Bangun ▴</button></div>`;
  const tabs = [['ekonomi', '🌾 Ekonomi'], ['pertahanan', '🛡️ Pertahanan'], ['militer', '⚔️ Militer']];
  return `<div class="tab">${tabs.map(([k, n]) => `<button data-aksi="tab" data-v="${k}" class="${tabBangun === k ? 'aktif' : ''}">${n}</button>`).join('')}<button class="lipat" data-aksi="lipat" title="Lipat menu">▾</button></div>
    <div class="grid gridGeser">${URUTAN_BANGUN[tabBangun].map(t => { const D = BANGUNAN[t]; return `<button class="item" data-aksi="bangun" data-v="${t}" data-biaya='${JSON.stringify(D.biaya)}' title="${D.ket}"><span class="ik">${D.ikon}</span><span class="nm">${D.nama}</span><span class="by">${teksBiaya(D.biaya)}</span></button>`; }).join('')}</div>`;
}
function aksiPasukan() {
  return `<div class="baris" style="margin-top:4px"><button data-aksi="serbu">⚔ Serbu istana lawan</button><button data-aksi="pulang">🏰 Kembali</button><button data-aksi="henti">✋ Berhenti</button></div>`;
}
function infoBangunan(b) {
  const D = b.D;
  if (b.prog < 1) return `Sedang dibangun… ${Math.round(b.prog * 100)}%`;
  const p = [];
  p.push(`Nyawa ${Math.round(b.hp)}/${Math.round(b.hpMax)}`);
  if (b.sisi !== 0) return p.join(' · ');
  if (b.tipe === 'istana') {
    const R_ = G.rinci;
    p.push(`Warga ${Math.floor(G.warga)}/${G.kapasitas} · pekerja dibutuhkan ${G.pekerjaPerlu || 0}, menganggur ${G.pengangguran || 0}`);
    p.push(`Semangat: pajak ${R_.pajak >= 0 ? '+' : ''}${R_.pajak}, makan ${R_.makan >= 0 ? '+' : ''}${R_.makan}, hiburan +${R_.hiburan || 0}${R_.malam ? `, malam ${R_.malam}` : ''}${R_.aman ? `, diserang ${R_.aman}` : ''}`);
  }
  if (D.hasil) { const k = Object.keys(D.hasil)[0]; p.push(`${D.pekerja ? `Pekerja ${b.pekerja}/${D.pekerja} · ` : ''}${NAMA_RES[k]} +${Math.round(D.hasil[k] * (D.pekerja ? b.pekerja / D.pekerja : 1))}/menit`); }
  if (D.warga) p.push(`Tempat tinggal +${D.warga}`);
  if (D.senjata) p.push(`Jarak ${D.senjata.jarak} m${b.nonaktif > 0 ? ' · MATI SEMENTARA' : ''}`);
  if (D.kubah) p.push(`Melindungi bangunan dalam ${D.kubah} m${b.nonaktif > 0 ? ' · padam' : ''}`);
  if (D.rekrut && b.antre.length) p.push(`Antrean ${b.antre.length}`);
  return p.join('<br>');
}
function aksiPanel(a, v) {
  if (!G) return;
  // bangunannya bisa saja runtuh tepat sebelum tombol panelnya ditekan
  if (['rekrut', 'perbaiki', 'bongkar'].includes(a) && (!pilihB || pilihB.hp <= 0)) { pilihB = null; kunciPanel = ''; perbaruiPanel(true); return; }
  if (a === 'tab') { tabBangun = v; }
  else if (a === 'lipat') panelLipat = !panelLipat;
  else if (a === 'bangun') { mode = 'bangun'; bangunTipe = v; pilihB = null; pilihU = []; garisAwal = null; }
  else if (a === 'batal') batalMode();
  else if (a === 'lepas') { pilihU = []; pilihB = null; infoMusuh = null; }
  else if (a === 'saring') pilihU = pilihU.filter(u => u.jenis === v);
  else if (a === 'serbu') { perintahGerak(G, pilihU, G.istanaMusuh.x, G.istanaMusuh.z + 6, true); toast('Menyerbu istana lawan!', 'info'); }
  else if (a === 'pulang') perintahGerak(G, pilihU, G.istanaKita.x, G.istanaKita.z + 16);
  else if (a === 'henti') for (const u of pilihU) { u.mode = 'diam'; u.jalur = null; u.target = null; u.pos = [u.x, u.z]; }
  else if (a === 'pajak') G.pajak = +v;
  else if (a === 'ransum') G.ransum = +v;
  else if (a === 'rekrut') { const al = rekrut(G, pilihB, v); if (al) { Suara.gagal(); toast(al, 'buruk'); } }
  else if (a === 'jual' || a === 'beli') { const al = dagang(G, v, a === 'jual'); if (al) toast(al, 'buruk'); }
  else if (a === 'perbaiki') { const al = perbaiki(G, pilihB); if (al) toast(al, 'buruk'); }
  else if (a === 'bongkar') { bongkar(G, pilihB); pilihB = null; }
  kunciPanel = '';
  perbaruiPanel(true);
}

function setKecepatan(k) {
  if (!G) return;
  if (k) G.kecepatanTadi = k;
  G.kecepatan = k;
  for (const b of $('kecepatan').children) b.classList.toggle('aktif', +b.dataset.k === k);
}
function bukaMenu() {
  if (!G) return;
  G.kecepatanTadi = G.kecepatan || G.kecepatanTadi || 1; setKecepatan(0);
  $('layarMenu').hidden = false;
}

// ---------------------------------------------------------------------------
// Layar kampanye, akhir, menu
// ---------------------------------------------------------------------------
const BANTUAN = () => `
  <ul>
    <li><b>Bangun ekonomi:</b> rumah (warga), ladang & rumah kaca (pangan), tambang di batu besi, sumur di kristal mana, pasar (emas). Atur pajak & jatah makan di istanamu.</li>
    <li><b>Pertahanan:</b> seret garis tembok, sisakan celah untuk gerbang energi, pasang menara rune, railgun, dan kubah perisai.</li>
    <li><b>Siang–malam:</b> ladang hampir berhenti di malam hari, sumur mana makin deras. Pasang lampu rune supaya warga tidak takut gelap.</li>
    <li><b>Menang:</b> runtuhkan istana lawan. Kapten yang kalah menyerahkan sihirnya (Cermin Jiwa) dan pasukan khasnya bisa kamu latih.</li>
  </ul>
  ${SENTUH ? `<ul><li><b>Sentuh:</b> geser satu jari = geser kamera, dua jari = zoom/putar. Ketuk pasukan untuk memilih, lalu ketuk tanah/musuh untuk memberi perintah. Tombol ⬚ untuk memilih area, 🪖 semua pasukan.</li></ul>`
    : `<ul><li><b>Mouse:</b> klik pilih, seret kotak untuk banyak pasukan, klik kanan perintah (gerak/serang), seret kanan putar kamera, roda zoom, tombol tengah geser.</li>
       <li><b>Keyboard:</b> WASD/panah geser, Q/E putar, Spasi jeda, F semua pasukan, K kapten, H istana, L layar penuh, 1–7 sihir, Esc batal.</li></ul>`}`;

function levelTerbuka(i) { return i === 0 || SIMPAN.menang.includes(KAMPANYE[i - 1].istana); }
function tampilkanMulai() {
  SIMPAN = bacaSimpanan();
  $('daftarLevel').innerHTML = KAMPANYE.map((L, i) => {
    const I = istanaById(L.istana), buka = levelTerbuka(i), menang = SIMPAN.menang.includes(L.istana);
    return `<button class="lv pnl${buka ? '' : ' kunci'}" data-lv="${i}" ${buka ? '' : 'disabled'}>${lambangSVG(I.lambang, I.warna)}
      <div><div class="t">${i + 1}. ${L.judul}</div><div class="k">${I.nama} · ${I.kapten.nama} (${I.kapten.sifat})</div>
      <div class="st">${menang ? `✅ Ditaklukkan · sihir ${SIHIR[SIHIR_ISTANA[L.istana]].nama} milikmu` : buka ? '⚔️ Siap diserang' : '🔒 Taklukkan istana sebelumnya'}</div></div></button>`;
  }).join('');
  for (const b of $('daftarLevel').querySelectorAll('[data-lv]')) b.onclick = () => mulaiLevel(+b.dataset.lv);
  $('bantuan').innerHTML = BANTUAN();
  $('layarMulai').hidden = false;
}
function tampilkanAkhir() {
  const menang = G.status === 'menang', L = G.lv, I = G.I;
  let h;
  if (menang) {
    const baru = !SIMPAN.menang.includes(L.istana);
    if (baru) { SIMPAN.menang.push(L.istana); tulisSimpanan(SIMPAN); }
    const S = SIHIR[SIHIR_ISTANA[L.istana]];
    const berikut = G.levelIdx + 1 < KAMPANYE.length ? G.levelIdx + 1 : -1;
    h = `<h1>Kemenangan!</h1><p class="sub">${I.nama} runtuh dalam ${Math.floor(G.waktu / 60)} menit ${Math.floor(G.waktu % 60)} detik. Musuh tumbang: ${G.statistik.bunuh}, pasukanmu gugur: ${G.statistik.hilang}.</p>
      <div class="serapan">${lambangSVG(I.lambang, I.warna)}<div><b>Cermin Jiwa menyerap ${I.kapten.nama}</b><br>Sihir baru: ${S.ikon} ${S.nama}. ${S.ket}<br>Pasukan khas terbuka: ${I.pasukan.map(p => `${IKON_UNIT[p.id] || ''} ${p.nama}`).join(', ')}.</div></div>
      <div class="tombol">${berikut >= 0 ? `<button class="utama" onclick="mulaiLevel(${berikut})">Lanjut: ${KAMPANYE[berikut].judul}</button>` : '<span class="sub">Semua istana sudah kamu taklukkan!</span>'}<button onclick="tampilkanMulai();this.closest('.layar').hidden=true">Peta kampanye</button></div>`;
    Suara.menang();
  } else {
    h = `<h1>Istanamu runtuh</h1><p class="sub">${I.kapten.nama}: "${I.kapten.kalimat}"</p>
      <p class="bantu">Saran: perkuat tembok sebelum malam, pasang menara di dekat gerbang, dan simpan pasukan di dalam benteng saat gelombang datang.</p>
      <div class="tombol"><button class="utama" onclick="mulaiLevel(${G.levelIdx})">Coba lagi</button><button onclick="tampilkanMulai();this.closest('.layar').hidden=true">Peta kampanye</button></div>`;
    Suara.kalah();
  }
  $('isiAkhir').innerHTML = h;
  $('layarAkhir').hidden = false;
}

function pasangUI() {
  for (const b of $('kecepatan').children) b.onclick = () => { Suara.klik(); setKecepatan(+b.dataset.k); };
  $('tLayar').onclick = layarPenuh; $('tLayarMulai').onclick = layarPenuh; $('tLayarMenu').onclick = layarPenuh;
  ikonLayar();
  $('tMenu').onclick = () => { Suara.klik(); bukaMenu(); };
  $('tLanjut').onclick = () => { $('layarMenu').hidden = true; if (G) setKecepatan(G.kecepatanTadi || 1); };
  $('tUlang').onclick = () => { if (G) mulaiLevel(G.levelIdx); };
  $('tKeluar').onclick = () => { $('layarMenu').hidden = true; tampilkanMulai(); };
  $('bantuanMenu').innerHTML = BANTUAN();
  $('tSemua').onclick = () => { Suara.klik(); pilihSemua(); };
  $('tKapten').onclick = () => { Suara.klik(); pilihKapten(); };
  $('tRumah').onclick = () => { if (!G) return; Suara.klik(); fokus(G.istanaKita.x, G.istanaKita.z - 10); };
  $('tKotak').onclick = () => { if (!G) return; Suara.klik(); setModeKotak(!modeKotak); };
  $('mini').addEventListener('pointerdown', e => {
    e.stopPropagation(); if (!G) return;
    const r = $('mini').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * PETA_UK * 2 - PETA_UK, z = (e.clientY - r.top) / r.height * PETA_UK * 2 - PETA_UK;
    if (e.button === 2 && pilihU.length) { perintahGerak(G, pilihU, x, z); return; }
    fokus(x, z);
  });
  $('mini').addEventListener('contextmenu', e => e.preventDefault());
  const teksK = () => ({ otomatis: 'Otomatis', tinggi: 'Tinggi', hemat: 'Hemat' })[SET.kualitas];
  $('tKualitas').textContent = 'Kualitas: ' + teksK();
  $('tKualitas').onclick = () => { SET.kualitas = { otomatis: 'tinggi', tinggi: 'hemat', hemat: 'otomatis' }[SET.kualitas]; $('tKualitas').textContent = 'Kualitas: ' + teksK(); simpanSet(); };
  $('tMiniatur').textContent = 'Efek miniatur: ' + (SET.miniatur ? 'Nyala' : 'Mati');
  $('tMiniatur').onclick = () => { SET.miniatur = !SET.miniatur; $('tMiniatur').textContent = 'Efek miniatur: ' + (SET.miniatur ? 'Nyala' : 'Mati'); simpanSet(); };
  $('tSuara').textContent = 'Suara: ' + (SET.suara ? 'Nyala' : 'Mati');
  $('tSuara').onclick = () => { SET.suara = !SET.suara; $('tSuara').textContent = 'Suara: ' + (SET.suara ? 'Nyala' : 'Mati'); simpanSet(); };
}

// ---------------------------------------------------------------------------
// Layar penuh
// ---------------------------------------------------------------------------
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
const fsBisa = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const terpasang = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
const IKON_MASUK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
const IKON_KELUAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
// pesan singkat yang tetap muncul walau belum ada permainan
let kabarT = 0;
function kabar(teks, ms = 4500) {
  let d = $('kabar');
  if (!d) { d = document.createElement('div'); d.id = 'kabar'; d.setAttribute('role', 'status'); document.body.appendChild(d); }
  d.textContent = teks; d.hidden = false;
  clearTimeout(kabarT); kabarT = setTimeout(() => { d.hidden = true; }, ms);
}
function layarPenuh() {
  Suara.klik();
  if (!fsBisa) {
    kabar(/iPhone|iPad|iPod/.test(navigator.userAgent) ? 'Di iPhone: ketuk Bagikan lalu "Tambahkan ke Layar Utama", buka dari ikonnya supaya layar penuh.' : 'Browser ini belum mendukung layar penuh.', 7000);
    return;
  }
  try {
    if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else {
      const el = document.documentElement, r = (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' });
      if (r && r.catch) r.catch(() => kabar('Browser menolak layar penuh. Coba ketuk tombolnya sekali lagi.'));
    }
  } catch (e) { kabar('Layar penuh tidak didukung di browser ini.'); }
}
function ikonLayar() {
  const pen = !!fsEl();
  $('tLayar').innerHTML = pen ? IKON_KELUAR : IKON_MASUK;
  $('tLayar').title = pen ? 'Keluar dari layar penuh (L)' : 'Layar penuh (L)';
  for (const id of ['tLayarMulai', 'tLayarMenu']) $(id).innerHTML = (pen ? IKON_KELUAR : IKON_MASUK) + (pen ? 'Keluar layar penuh' : 'Layar penuh');
  // sudah dipasang sebagai aplikasi atau browser tak mendukung: tombol di bar atas tidak perlu
  $('tLayar').hidden = terpasang || !fsBisa;
}
for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, () => { ikonLayar(); tombolDitekan.clear(); });

// pengait untuk tes otomatis
window.__info = () => G && ({ waktu: +G.waktu.toFixed(1), fase: G.cahaya && G.cahaya.fase.id, unit: G.unit.length, bangunan: G.bangunan.length, res: Object.fromEntries(Object.entries(G.res).map(([k, v]) => [k, Math.round(v)])), warga: G.warga, semangat: Math.round(G.semangat), status: G.status, kualitas: +kualitas.toFixed(2), ms: +rataMs.toFixed(1), gelombang: G.musuh.gelombang, kam: { t: kamera.target.map(v => +v.toFixed(1)), d: +kamera.dist.toFixed(0) } });
window.__G = () => G;
window.__kamera = kamera;
window.__kunciKualitas = q => { SET.kualitas = 'otomatis'; kualitas = q; window.__kunci = true; };

try { mulai(); } catch (e) { const g = $('galat'); g.hidden = false; g.textContent = 'Gagal memulai: ' + e.message + '\n' + e.stack; window.__galat = g.textContent; $('muat').textContent = 'Perangkat ini belum mendukung WebGL2.'; }
