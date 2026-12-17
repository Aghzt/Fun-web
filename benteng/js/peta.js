'use strict';
// Peta game: medan per level, grid 4 m untuk bangunan & jalan, deposit besi/mana, hutan, sungai dengan arungan.
// Pangkalanmu di selatan (z +), istana musuh di utara (z -).

const PETA_UK = 200;          // setengah ukuran dunia (m)
const SEL = 4;                // ukuran satu sel grid (m)
const NG = PETA_UK * 2 / SEL; // jumlah sel per sisi (100)
const H0 = 4;                 // tinggi dataran pangkalan
const T_TEMBOK = 7;           // tinggi tembok

// jenis sel
const J_RUMPUT = 0, J_HUTAN = 1, J_AIR = 2, J_DANGKAL = 3, J_GUNUNG = 4, J_BESI = 5, J_MANA = 6, J_CURAM = 7;

const selKe = (x, z) => [Math.floor((x + PETA_UK) / SEL), Math.floor((z + PETA_UK) / SEL)];
const pusatSel = (i, j) => [-PETA_UK + (i + 0.5) * SEL, -PETA_UK + (j + 0.5) * SEL];
const dalamGrid = (i, j) => i >= 0 && j >= 0 && i < NG && j < NG;
const idx = (i, j) => j * NG + i;

function buatPeta(level) {
  const L = level || { seed: 1 };
  const s = L.seed || 1, rnd = acak(s * 7919 + 13);
  const kita = [Math.round((rnd() - 0.5) * 40), 128], musuh = [Math.round((rnd() - 0.5) * 60), -124];
  const sungaiZ = (rnd() - 0.5) * 20, sungaiF = rnd() * 6.28, sungaiA = 14 + rnd() * 10;
  const arungan = [-120 + rnd() * 40, -25 + rnd() * 50, 80 + rnd() * 40];
  const ox = rnd() * 100, oz = rnd() * 100;
  const zSungai = x => sungaiZ + Math.sin(x * 0.018 + sungaiF) * sungaiA + Math.sin(x * 0.047 + sungaiF * 2) * 4;

  function tinggiAsli(x, z) {
    let h = H0 + (fbm(x * 0.011 + ox, z * 0.011 + oz, 4) - 0.5) * 16;
    h += Math.max(0, fbm(x * 0.02 + 40 + ox, z * 0.02 + oz, 3) - 0.55) * 30;
    // sungai melintang dengan 3 arungan dangkal
    const d = Math.abs(z - zSungai(x));
    let dasar = -3.6;
    for (const a of arungan) dasar = Math.max(dasar, lerp(-0.45, -3.6, halus(6, 13, Math.abs(x - a))));
    h = lerp(h, dasar, halus(16, 6, d));
    // dataran pangkalan
    for (const B of [kita, musuh]) {
      const r = Math.hypot(x - B[0], z - B[1]);
      h = lerp(h, H0 + (fbm(x * 0.05, z * 0.05, 2) - 0.5) * 0.6, halus(78, 52, r));
    }
    // gunung di tepi peta
    const e = Math.max(Math.abs(x), Math.abs(z));
    h += halus(165, 198, e) * (24 + fbm(x * 0.04, z * 0.04, 3) * 10);
    return Math.min(h, 33);
  }

  // jaring medan disimpan di grid halus 2 m supaya tinggi di mana pun cocok dengan gambar
  const NV = 201, LV = PETA_UK * 2 / (NV - 1);
  const hv = new Float32Array(NV * NV);
  for (let j = 0; j < NV; j++) for (let i = 0; i < NV; i++) hv[j * NV + i] = tinggiAsli(-PETA_UK + i * LV, -PETA_UK + j * LV);
  function tinggi(x, z) {
    const fx = jepit((x + PETA_UK) / LV, 0, NV - 1.001), fz = jepit((z + PETA_UK) / LV, 0, NV - 1.001);
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    const a = hv[j * NV + i], b = hv[j * NV + i + 1], c = hv[(j + 1) * NV + i], d = hv[(j + 1) * NV + i + 1];
    // segitiga sama seperti jaring (diagonal a-d)
    return u > v ? a + (b - a) * u + (d - b) * v : a + (d - c) * u + (c - a) * v;
  }

  // grid sel
  const jenis = new Uint8Array(NG * NG), hSel = new Float32Array(NG * NG), isi = new Int32Array(NG * NG);
  for (let j = 0; j < NG; j++) for (let i = 0; i < NG; i++) {
    const [x, z] = pusatSel(i, j);
    let mn = 1e9, mx = -1e9;
    for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2], [0, 0]]) { const h = tinggi(x + dx, z + dz); mn = Math.min(mn, h); mx = Math.max(mx, h); }
    const h = tinggi(x, z), k = idx(i, j);
    hSel[k] = mx;
    let t = J_RUMPUT;
    if (h < -0.9) t = J_AIR;
    else if (h < 0.25) t = J_DANGKAL;
    else if (h > 17 || Math.max(Math.abs(x), Math.abs(z)) > 186) t = J_GUNUNG;
    else if (mx - mn > 2.4) t = J_CURAM;
    jenis[k] = t;
  }
  // hutan (jauh dari pangkalan)
  const pohon = [];
  for (let j = 0; j < NG; j++) for (let i = 0; i < NG; i++) {
    const k = idx(i, j); if (jenis[k] !== J_RUMPUT) continue;
    const [x, z] = pusatSel(i, j);
    const dB = Math.min(Math.hypot(x - kita[0], z - kita[1]), Math.hypot(x - musuh[0], z - musuh[1]));
    const n = fbm(x * 0.025 + 77 + s, z * 0.025 - 31, 3);
    if (dB > 58 && n > 0.56 && Math.abs(x) > 6) {
      jenis[k] = J_HUTAN;
      const m = rnd() < 0.55 ? 1 : 0;
      for (let q = 0; q < m; q++) pohon.push([x + (rnd() - 0.5) * 3.2, z + (rnd() - 0.5) * 3.2, 0.8 + rnd() * 0.5, rnd() < 0.55 ? 0 : 1]);
    } else if (dB > 50 && rnd() < 0.012) pohon.push([x + (rnd() - 0.5) * 2, z + (rnd() - 0.5) * 2, 0.8 + rnd() * 0.4, 1, 'lepas']);
  }

  // deposit 2x2 sel: dicari di tanah datar dekat titik yang diinginkan
  const deposit = [];
  function taruhDeposit(tipe, x0, z0) {
    for (let r = 0; r < 14; r++) for (let a = 0; a < 12; a++) {
      const x = x0 + Math.cos(a * 0.52) * r * 4, z = z0 + Math.sin(a * 0.52) * r * 4;
      const [i, j] = selKe(x, z);
      let ok = true;
      for (let dj = -1; dj <= 2 && ok; dj++) for (let di = -1; di <= 2 && ok; di++) {
        if (!dalamGrid(i + di, j + dj)) { ok = false; break; }
        const t = jenis[idx(i + di, j + dj)];
        if (t !== J_RUMPUT && t !== J_HUTAN) ok = false;
      }
      if (!ok) continue;
      for (let dj = 0; dj < 2; dj++) for (let di = 0; di < 2; di++) jenis[idx(i + di, j + dj)] = tipe;
      const p = pusatSel(i, j);
      deposit.push({ tipe, i, j, x: p[0] + SEL / 2, z: p[1] + SEL / 2 });
      return;
    }
  }
  const sx = kita[0], sz = kita[1], mx = musuh[0], mz = musuh[1];
  taruhDeposit(J_BESI, sx - 46, sz - 6); taruhDeposit(J_BESI, sx + 52, sz + 14);
  taruhDeposit(J_MANA, sx + 40, sz - 30); taruhDeposit(J_MANA, sx - 30, sz + 34);
  taruhDeposit(J_BESI, -80, 40); taruhDeposit(J_MANA, 90, 30); taruhDeposit(J_BESI, 100, -50); taruhDeposit(J_MANA, -90, -55);
  taruhDeposit(J_BESI, mx + 48, mz + 10); taruhDeposit(J_MANA, mx - 44, mz - 8);
  // hapus pohon yang menindih deposit
  for (let k = pohon.length - 1; k >= 0; k--) { const [i, j] = selKe(pohon[k][0], pohon[k][1]); if (dalamGrid(i, j) && (jenis[idx(i, j)] === J_BESI || jenis[idx(i, j)] === J_MANA)) pohon.splice(k, 1); }

  // warna medan
  function warnaTanah(x, z, h, ny) {
    let c = campur(warna('#6f9a45'), warna('#8fae55'), fbm(x * 0.03 + 9, z * 0.03, 3));
    c = campur(c, warna('#5e8a3e'), halus(0.5, 0.75, fbm(x * 0.09, z * 0.09 + 5, 2)) * 0.5);
    const [i, j] = selKe(x, z);
    const t = dalamGrid(i, j) ? jenis[idx(i, j)] : J_GUNUNG;
    if (t === J_HUTAN) c = campur(c, warna('#46703a'), 0.55);
    if (h < 0.9) c = campur(c, warna('#c9b98a'), halus(0.9, -0.2, h));
    if (h < -0.4) c = campur(c, warna('#8c8a6e'), 0.6);
    const curam = 1 - ny;
    c = campur(c, warna('#8a847a'), halus(0.25, 0.5, curam));
    c = campur(c, campur(warna('#9a958c'), warna('#e8ecef'), halus(26, 31, h)), halus(14, 22, h));
    for (const B of [kita, musuh]) {
      const r = Math.hypot(x - B[0], z - B[1]);
      c = campur(c, campur(c, warna('#a39a78'), 0.35), halus(46, 30, r) * halus(0.4, 0.7, fbm(x * 0.06, z * 0.06, 2)));
    }
    return c;
  }

  // jalan tanah dari pangkalan ke tengah (hiasan)
  return {
    L, kita, musuh, zSungai, arungan, tinggi, jenis, hSel, isi, pohon, deposit, NV, LV, hv,
    warnaTanah,
  };
}

// ---------------------------------------------------------------------------
// Jaring medan & tekstur tinggi (untuk air)
// ---------------------------------------------------------------------------
function jaringMedan(gl, P) {
  const { NV, LV, hv } = P;
  const data = new Float32Array(NV * NV * LANGKAH);
  for (let j = 0; j < NV; j++) for (let i = 0; i < NV; i++) {
    const x = -PETA_UK + i * LV, z = -PETA_UK + j * LV, k = (j * NV + i) * LANGKAH;
    const h = hv[j * NV + i];
    const hl = hv[j * NV + Math.max(0, i - 1)], hr = hv[j * NV + Math.min(NV - 1, i + 1)];
    const hd = hv[Math.max(0, j - 1) * NV + i], hu = hv[Math.min(NV - 1, j + 1) * NV + i];
    const n = satuan([hl - hr, 2 * LV, hd - hu]);
    const c = P.warnaTanah(x, z, h, n[1]);
    data.set([x, h, z, n[0], n[1], n[2], c[0], c[1], c[2], 0, 0, 0], k);
  }
  const ind = new Uint32Array((NV - 1) * (NV - 1) * 6);
  let q = 0;
  for (let j = 0; j < NV - 1; j++) for (let i = 0; i < NV - 1; i++) {
    const a = j * NV + i, b = a + 1, c = a + NV, d = c + 1;
    ind.set([a, c, d, a, d, b], q); q += 6;
  }
  return buatVAO(gl, data, ind);
}
function teksturTinggi(gl, P) {
  const N = 256, buf = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = -PETA_UK + (i + 0.5) / N * PETA_UK * 2, z = -PETA_UK + (j + 0.5) / N * PETA_UK * 2;
    buf[j * N + i] = jepit(Math.round((P.tinggi(x, z) + 6) / 40 * 255), 0, 255);
  }
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, N, N, 0, gl.RED, gl.UNSIGNED_BYTE, buf);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}

// ---------------------------------------------------------------------------
// Pencarian jalan (A*) di grid. biaya(k) mengembalikan Infinity untuk sel tertutup.
// ---------------------------------------------------------------------------
class Tumpukan {
  constructor() { this.k = []; this.p = []; }
  get n() { return this.k.length; }
  masuk(k, p) {
    const K = this.k, P = this.p; K.push(k); P.push(p);
    let i = K.length - 1;
    while (i > 0) { const a = (i - 1) >> 1; if (P[a] <= p) break; K[i] = K[a]; P[i] = P[a]; i = a; }
    K[i] = k; P[i] = p;
  }
  keluar() {
    const K = this.k, P = this.p, top = K[0], lk = K.pop(), lp = P.pop();
    if (K.length) {
      let i = 0; const n = K.length;
      while (true) {
        let c = 2 * i + 1; if (c >= n) break;
        if (c + 1 < n && P[c + 1] < P[c]) c++;
        if (P[c] >= lp) break;
        K[i] = K[c]; P[i] = P[c]; i = c;
      }
      K[i] = lk; P[i] = lp;
    }
    return top;
  }
}
const _g = new Float32Array(NG * NG), _dari = new Int32Array(NG * NG), _tutup = new Uint32Array(NG * NG);
let _putaran = 1;
// kembalikan daftar sel [i,j] dari awal ke tujuan (atau sel terdekat yang bisa dicapai)
function aBintang(si, sj, ti, tj, biaya, batas = 6000) {
  _putaran++;
  const open = new Tumpukan(), s = idx(si, sj), t = idx(ti, tj);
  const hEst = k => { const i = k % NG, j = (k / NG) | 0, dx = Math.abs(i - ti), dy = Math.abs(j - tj); return (dx + dy) + (1.4142 - 2) * Math.min(dx, dy); };
  _g[s] = 0; _dari[s] = -1; _tutup[s] = _putaran * 2; open.masuk(s, hEst(s));
  let terbaik = s, hBaik = hEst(s), n = 0;
  while (open.n) {
    const k = open.keluar();
    if (_tutup[k] === _putaran * 2 + 1) continue;
    _tutup[k] = _putaran * 2 + 1;
    if (k === t) { terbaik = k; break; }
    const he = hEst(k); if (he < hBaik) { hBaik = he; terbaik = k; }
    if (++n > batas) break;
    const i = k % NG, j = (k / NG) | 0;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const ni = i + di, nj = j + dj; if (!dalamGrid(ni, nj)) continue;
      const nk = idx(ni, nj);
      if (_tutup[nk] === _putaran * 2 + 1) continue;
      let c = nk === t ? Math.min(biaya(nk), 50) : biaya(nk);
      if (c === Infinity) continue;
      if (di && dj) { // jangan memotong sudut
        if (biaya(idx(i + di, j)) === Infinity || biaya(idx(i, j + dj)) === Infinity) continue;
        c *= 1.4142;
      }
      const g = _g[k] + c;
      if (_tutup[nk] === _putaran * 2 && _g[nk] <= g) continue;
      _g[nk] = g; _dari[nk] = k; _tutup[nk] = _putaran * 2; open.masuk(nk, g + hEst(nk));
    }
  }
  const jalur = [];
  for (let k = terbaik; k !== -1; k = _dari[k]) { jalur.push(k); if (jalur.length > 4000) break; }
  jalur.reverse();
  return jalur;
}
// rapikan jalur: lewati titik yang masih bisa dilihat lurus (dengan biaya sel ~ sama)
function rapikanJalur(jalur, biaya) {
  if (jalur.length < 3) return jalur;
  const lurus = (a, b) => {
    const ai = a % NG, aj = (a / NG) | 0, bi = b % NG, bj = (b / NG) | 0;
    const n = Math.max(Math.abs(bi - ai), Math.abs(bj - aj)) * 2;
    for (let s = 1; s < n; s++) {
      const i = Math.round(lerp(ai, bi, s / n)), j = Math.round(lerp(aj, bj, s / n));
      if (biaya(idx(i, j)) > 1.6) return false;
    }
    return true;
  };
  const out = [jalur[0]];
  let a = 0;
  while (a < jalur.length - 1) {
    let b = Math.min(jalur.length - 1, a + 14);
    while (b > a + 1 && !lurus(jalur[a], jalur[b])) b--;
    out.push(jalur[b]); a = b;
  }
  return out;
}
