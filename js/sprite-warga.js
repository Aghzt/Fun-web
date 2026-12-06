'use strict';
// Sprite Cakrawala (kota masa depan di atas awan) dan warganya:
// lantai & dinding kota, gedung kaca, kubah, kios, lampu, pohon neon, air mancur,
// kendaraan terbang, drone, warga tujuh ras, potret warga, dan ikon tombol.

const KT = {
  m1: '#f4f6ff', m2: '#d7ddf8', m3: '#adb5e4', m4: '#828bc6', m5: '#5c639c', m6: '#3e4374', m7: '#2c2f57',
  g1: '#e0fcff', g2: '#a6ebfb', g3: '#66c2ea', g4: '#3f8fcb', g5: '#2d64a3', g6: '#22477c',
  a1: '#646aa4', a2: '#53588d', a3: '#45497a', nc: '#7ff5ff', nm: '#ff6fd8', ny: '#ffe27a', ng: '#7dffc8',
  warm: '#ffe6a0', cool: '#c8f8ff', off: '#34407a',
};
const rgbaHex = (h, a) => { const [r, g, b] = hexRgb(h); return `rgba(${r},${g},${b},${a})`; };

// ---------------------------------------------------------------------
// Lantai & dinding kota
// ---------------------------------------------------------------------
function makeKotaTop(kind, v) {
  return sprite(34, 18, 17, 9, (g, cx, cy) => {
    diamond(g, cx, cy, 16, null, (x, y0, y1) => {
      for (let y = y0; y <= y1; y++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - (cy - 8);
        const U = (dx / 16 + dy / 8) / 2, W = (dy / 8 - dx / 16) / 2, h = hash(x * 7 + v * 131, y * 13 + v * 7);
        let col;
        if (kind === 'jalanX' || kind === 'jalanY' || kind === 'simpang') {
          const A = kind === 'jalanX' ? U : W, B = kind === 'jalanX' ? W : U;
          col = h > 0.9 ? KT.a1 : h < 0.08 ? KT.a3 : KT.a2;
          if (kind !== 'simpang') {
            if (B < 0.07 || B > 0.93) col = KT.m4;
            else if (Math.abs(B - 0.5) < 0.05 && ((A * 3 + 0.2) % 1) < 0.5) col = '#6fd6ea';
          } else if ((U < 0.07 || U > 0.93) && (W < 0.07 || W > 0.93)) col = KT.m4;
          else if (Math.abs(U - 0.5) < 0.08 && Math.abs(W - 0.5) < 0.08) col = '#6fd6ea';
        } else {
          const plaza = kind === 'plaza', seam = ((U * 2) % 1) < 0.06 || ((W * 2) % 1) < 0.06;
          const cell = Math.floor(U * 2) + Math.floor(W * 2);
          col = plaza ? (cell % 2 ? KT.m1 : '#e5e9ff') : (cell % 2 ? KT.m2 : '#cbd2f3');
          if (h > 0.965) col = plaza ? KT.m2 : KT.m3;
          if (seam) col = plaza ? '#b8e6f5' : KT.m3;
        }
        px(g, x, y, col);
      }
    });
    const at = (u, w) => [Math.round(cx + (u - w) * 16), Math.round(cy - 8 + (u + w) * 8)];
    if (kind === 'lantai' || kind === 'plaza') {
      const [x, y] = at(0.5, 0.5); px(g, x, y, kind === 'plaza' ? KT.nc : KT.m4);
      if (hash(v, 3) > 0.55) { const [a, b] = at(0.25, 0.75); px(g, a, b, KT.m5); }
      if (kind === 'lantai' && hash(v, 4) > 0.7) { const [a, b] = at(0.75, 0.3); px(g, a, b, C.g3); px(g, a - 1, b - 1, C.g3); px(g, a + 1, b - 1, C.g2); }
    }
  }, { outline: false });
}
function makeKotaEdge(side, v) {
  return sprite(34, 36, 17, 9, (g, cx, cy) => {
    const R = side === 'R';
    for (let i = 0; i < 16; i++) {
      const x = R ? cx + i : cx - 16 + i, yb = R ? cy + 7 - (i >> 1) : cy + 7 - ((15 - i) >> 1);
      px(g, x, yb + 1, R ? KT.m3 : KT.m2);
      px(g, x, yb + 2, R ? KT.m5 : KT.m4);
      for (let y = yb + 3; y <= yb + 9; y++) {
        let col = R ? KT.m6 : KT.m5;
        if (y === yb + 5 || y === yb + 6) {
          if ((i + (R ? 1 : 0)) % 4 === 0) col = R ? KT.m7 : KT.m6;
          else col = hash(x * 5 + v, 77 + side.charCodeAt(0)) > 0.3 ? (hash(x, v + 3) > 0.45 ? KT.warm : KT.cool) : KT.off;
        }
        if (y === yb + 9) col = KT.m7;
        px(g, x, y, col);
      }
      if (hash(i + v * 7, R ? 6 : 5) > 0.82) {
        const L = 2 + Math.floor(hash(i, v + 9) * 7);
        vline(g, x, yb + 10, yb + 9 + L, KT.m6); px(g, x, yb + 10 + L, hash(i, v + 1) > 0.5 ? KT.nc : KT.nm);
      }
    }
  }, { outline: false });
}

// ---------------------------------------------------------------------
// Bangunan
// ---------------------------------------------------------------------
// Prisma isometrik: fL/fR(i, v) memberi warna; i = kolom dari tepi luar (0) ke sudut depan (hw-1), v = tinggi dari bawah.
function prisma(g, cx, cy, hw, H, fL, fR, top) {
  const hh = hw / 2;
  for (let i = 0; i < hw * 2; i++) {
    const left = i < hw, d = left ? hw - 1 - i : i - hw, yb = cy + hh - 1 - (d >> 1);
    for (let v = 0; v < H; v++) px(g, cx - hw + i, yb - v, left ? fL(i, v) : fR(hw * 2 - 1 - i, v));
  }
  if (top) diamond(g, cx, cy - H, hw, top);
}
function kaca(dark, lit, seed) {
  return (i, v) => {
    if (v % 5 === 0) return dark ? KT.m4 : KT.m3;
    if (i % 3 === 0) return dark ? KT.m5 : KT.m4;
    if (hash(Math.floor(i / 3) * 7 + seed, Math.floor(v / 5) * 13 + (dark ? 5 : 0)) < lit) return hash(Math.floor(i / 3) + seed, v >> 2) > 0.5 ? KT.warm : KT.cool;
    return !dark && ((i + v) % 11) < 2 ? KT.g2 : dark ? KT.g5 : KT.g3;
  };
}
function winGlows(glows, hw, H, base, seed, n) {
  for (let k = 0; k < n; k++) {
    const i = 1 + Math.floor(hash(k, seed) * (hw - 2)), v = 3 + Math.floor(hash(k, seed + 1) * (H - 6));
    glows.push({ x: -hw + i, y: base + (hw >> 1) - 1 - ((hw - 1 - i) >> 1) - v, r: 5, col: k % 2 ? 'rgba(255,225,150,0.28)' : 'rgba(170,245,255,0.28)' });
  }
}
function makeGedung(v) {
  const cfg = [
    { hw: 10, H: 60, neon: KT.nc, roof: 'antena' },
    { hw: 12, H: 30, neon: KT.nm, roof: 'tingkat' },
    { hw: 13, H: 22, neon: KT.ng, roof: 'taman' },
    { hw: 11, H: 44, neon: KT.ny, roof: 'cincin' },
  ][v];
  const extra = { antena: 22, tingkat: 26, taman: 14, cincin: 16 }[cfg.roof];
  const w = cfg.hw * 2 + 16, h = cfg.H + extra + cfg.hw + 12, oy = h - (cfg.hw >> 1) - 5;
  return sprite(w, h, w >> 1, oy, (g, cx, cy, glows) => {
    const { hw, H, neon } = cfg, seed = v * 31 + 7, hh = hw >> 1;
    prisma(g, cx, cy, hw + 1, 3, () => KT.m4, () => KT.m6, KT.m3);
    const by = cy - 3, L = kaca(false, 0.32, seed), R = kaca(true, 0.32, seed + 1);
    const sign = cfg.roof === 'tingkat' ? (i, vv) => i >= 2 && i <= 9 && vv >= H - 13 && vv <= H - 5 : () => false;
    prisma(g, cx, by, hw, H, (i, vv) => {
      if (i === hw - 1) return vv % 3 === 0 ? '#ffffff' : neon;
      if (sign(i, vv)) return (vv === H - 13 || vv === H - 5 || i === 2 || i === 9) ? KT.nm : ((vv + i) % 3 ? '#ffb3ee' : '#ffffff');
      return L(i, vv);
    }, R, KT.m2);
    for (const k of [0.2, 0.55, 0.88]) glows.push({ x: 0, y: (by - cy) + hh - 1 - Math.round(H * k), r: 8, col: rgbaHex(neon, 0.45) });
    if (cfg.roof === 'tingkat') glows.push({ x: -hw + 6, y: (by - cy) + hh - 1 - (hw - 7 >> 1) - (H - 9), r: 12, col: 'rgba(255,110,216,0.7)' });
    winGlows(glows, hw, H, by - cy, seed, 4);
    const ry = by - H; // pusat atap
    if (cfg.roof === 'antena') {
      prisma(g, cx, ry, 4, 5, () => KT.m3, () => KT.m5, KT.m2);
      vline(g, cx, ry - 18, ry - 5, KT.m5); vline(g, cx + 1, ry - 12, ry - 5, KT.m6);
      rect(g, cx - 3, ry - 11, 2, 1, KT.m4); rect(g, cx + 2, ry - 14, 2, 1, KT.m4);
      px(g, cx, ry - 19, '#ff5a6e');
      glows.push({ x: 0, y: ry - 19 - cy, r: 7, col: 'rgba(255,90,110,0.9)', core: '#ffd0d6' });
    } else if (cfg.roof === 'tingkat') {
      const Lu = kaca(false, 0.4, seed + 3), Ru = kaca(true, 0.4, seed + 4);
      prisma(g, cx, ry, 7, 20, (i, vv) => i === 6 ? KT.nm : Lu(i, vv), Ru, KT.m2);
      diamond(g, cx, ry - 20, 5, KT.g3); px(g, cx, ry - 22, KT.nc);
      winGlows(glows, 7, 20, ry - cy, seed + 9, 2);
    } else if (cfg.roof === 'taman') {
      diamond(g, cx, ry, hw - 2, null, (x, y0, y1) => { for (let y = y0; y <= y1; y++) px(g, x, y, hash(x, y + seed) > 0.75 ? C.g3 : C.g2); });
      for (const [dx, dy, r] of [[-6, -1, 3], [5, 1, 2.5], [0, 3, 2]]) { vline(g, cx + dx, ry + dy - 2, ry + dy, C.wd2); disc(g, cx + dx, ry + dy - 4, r, C.g3); disc(g, cx + dx - 1, ry + dy - 5, r - 1, C.g2); }
      ellipseFill(g, cx + 1, ry - 2, 4, 4, (x, y, u, w2) => { if (w2 <= 0.2) px(g, x, y, u < -0.3 ? KT.g2 : u < 0.4 ? KT.g3 : KT.g4); });
      glows.push({ x: 1, y: ry - 3 - cy, r: 8, col: 'rgba(170,255,220,0.7)' });
    } else {
      prisma(g, cx, ry, 5, 6, () => KT.m3, () => KT.m5, KT.m2);
      vline(g, cx, ry - 14, ry - 6, KT.m5); px(g, cx, ry - 15, KT.ny);
      glows.push({ x: 0, y: ry - 15 - cy, r: 6, col: 'rgba(255,230,140,0.9)' });
      const ringY = ry + 10, RX = hw + 5;
      for (let a = 0; a < Math.PI; a += 0.05) {
        const x = Math.round(cx + Math.cos(a) * RX), y = Math.round(ringY + Math.sin(a) * RX * 0.5);
        px(g, x, y, KT.ny); if (Math.round(a * 20) % 3 === 0) px(g, x, y + 1, '#fff6c8');
      }
      for (const a of [0.4, 1.57, 2.7]) glows.push({ x: Math.round(Math.cos(a) * RX), y: ringY - cy + Math.round(Math.sin(a) * RX * 0.5), r: 9, col: 'rgba(255,226,122,0.75)' });
    }
  });
}
function makeKubah(v) {
  return sprite(36, 40, 18, 32, (g, cx, cy, glows) => {
    prisma(g, cx, cy, 13, 4, (i) => i % 3 ? KT.m3 : KT.m4, (i) => i % 3 ? KT.m5 : KT.m6, KT.m2);
    const by = cy - 4, inside = (x, y) => { const u = (x + 0.5 - cx) / 12, w = (y + 0.5 - by) / 13; return u * u + w * w <= 1 && w <= 0.22; };
    for (let y = by - 13; y <= by + 3; y++) for (let x = cx - 12; x <= cx + 12; x++) if (inside(x, y)) px(g, x, y, '#2f6f8a');
    const plants = [[-6, 0, 4, C.g3], [-1, -3, 5, C.g2], [5, 0, 4, C.g3], [1, 1, 3, C.g4], [-8, 2, 2.5, C.g4]];
    for (const [dx, dy, r, col] of plants) for (let y = by + dy - r; y <= by + dy + r; y++) for (let x = cx + dx - r; x <= cx + dx + r; x++)
      if (inside(x, y) && (x - cx - dx) ** 2 + (y - by - dy) ** 2 <= r * r) px(g, x, y, hash(x, y + v) > 0.8 ? C.g1 : col);
    for (const [dx, dy] of [[-5, -2], [3, -4], [6, 1], [-2, 1]]) px(g, cx + dx, by + dy, (dx + v) % 2 ? C.p2 : C.y2);
    g.fillStyle = 'rgba(170,236,255,0.38)';
    for (let y = by - 13; y <= by + 3; y++) for (let x = cx - 12; x <= cx + 12; x++) if (inside(x, y)) g.fillRect(x, y, 1, 1);
    for (let y = by - 13; y <= by + 3; y++) for (let x = cx - 12; x <= cx + 12; x++) {
      if (!inside(x, y)) continue;
      const u = (x + 0.5 - cx) / 12, w = (y + 0.5 - by) / 13, r = Math.sqrt(u * u + w * w);
      if ([-0.55, 0, 0.55].some(k => Math.abs(u - k * Math.sqrt(Math.max(0, 1 - w * w))) < 0.05) || Math.abs(w + 0.5) < 0.04) px(g, x, y, KT.m2);
      else if (r > 0.6 && r < 0.75 && u < -0.1 && w < -0.2) px(g, x, y, '#ffffff');
    }
    glows.push({ x: -2, y: -6, r: 12, col: 'rgba(160,255,200,0.55)' }, { x: 5, y: -4, r: 8, col: 'rgba(255,220,150,0.5)' });
  });
}
const KIOS = [
  { a: '#ffb86b', b: '#fff1dc', ikon: 'palu' },
  { a: '#7dffc8', b: '#eafff6', ikon: 'ramuan' },
  { a: '#7ff5ff', b: '#e6fdff', ikon: 'gir' },
  { a: '#ff9fd2', b: '#fff0f8', ikon: 'cakar' },
  { a: '#ffe27a', b: '#fffbe6', ikon: 'sate' },
];
function ikonKecil(g, x, y, kind, col) {
  if (kind === 'palu') { rect(g, x, y, 5, 2, col); vline(g, x + 2, y + 2, y + 5, col); }
  else if (kind === 'ramuan') { rect(g, x + 2, y, 1, 2, col); disc(g, x + 2, y + 4, 2, col); }
  else if (kind === 'gir') { disc(g, x + 2, y + 2.5, 2.2, col); px(g, x + 2, y, col); px(g, x + 2, y + 5, col); px(g, x, y + 2, col); px(g, x + 4, y + 2, col); px(g, x + 2, y + 2, '#1c143a'); }
  else if (kind === 'cakar') { disc(g, x + 2, y + 4, 1.6, col); px(g, x, y + 1, col); px(g, x + 2, y, col); px(g, x + 4, y + 1, col); }
  else { for (let k = 0; k < 3; k++) rect(g, x + k * 2, y + 3 - k, 2, 2, col); px(g, x + 5, y, col); }
}
function makeKios(v) {
  const K = KIOS[v];
  return sprite(40, 54, 20, 44, (g, cx, cy, glows) => {
    for (const dx of [-10, 9]) { vline(g, cx + dx, cy - 21, cy - 1, KT.m5); vline(g, cx + dx + 1, cy - 21, cy - 2, KT.m6); }
    prisma(g, cx, cy, 10, 8, (i, vv) => vv === 7 ? K.b : i % 4 === 0 ? KT.m4 : KT.m3, (i, vv) => vv === 7 ? K.a : KT.m5, KT.m2);
    for (let k = 0; k < 5; k++) { const x = cx - 7 + k * 3, y = cy - 9 + (k > 2 ? 1 : 0); rect(g, x, y - 2, 2, 2, [K.a, C.kp2, C.k2, C.y2, C.g2][(k + v) % 5]); px(g, x, y - 3, '#ffffff'); }
    diamond(g, cx, cy - 22, 13, null, (x, y0, y1, i) => { for (let y = y0; y <= y1; y++) px(g, x, y, Math.floor(i / 3) % 2 ? K.a : K.b); });
    for (let i = 0; i < 26; i++) {
      const d = i < 13 ? 12 - i : i - 13, y = cy - 22 + 6 - (d >> 1) + 1, x = cx - 13 + i;
      px(g, x, y, Math.floor(i / 3) % 2 ? mixHex(K.a, '#2a1d3f', 0.25) : mixHex(K.b, '#2a1d3f', 0.15));
      if (i % 3 === 1) px(g, x, y + 1, Math.floor(i / 3) % 2 ? K.a : K.b);
    }
    rect(g, cx - 7, cy - 42, 14, 10, '#1c143a'); rect(g, cx - 7, cy - 42, 14, 1, K.a); rect(g, cx - 7, cy - 33, 14, 1, K.a);
    vline(g, cx - 7, cy - 42, cy - 33, K.a); vline(g, cx + 6, cy - 42, cy - 33, K.a);
    ikonKecil(g, cx - 2, cy - 40, K.ikon, K.a);
    glows.push({ x: 0, y: -37, r: 12, col: rgbaHex(K.a, 0.8) });
  });
}
function makeLampu() {
  return sprite(14, 34, 5, 30, (g, cx, cy, glows) => {
    rect(g, cx - 1, cy - 1, 3, 2, KT.m5); vline(g, cx, cy - 24, cy - 1, KT.m4);
    rect(g, cx, cy - 25, 5, 1, KT.m4); rect(g, cx + 3, cy - 24, 3, 2, KT.nc); px(g, cx + 4, cy - 23, '#ffffff');
    glows.push({ x: 4, y: -23, r: 11, col: 'rgba(127,245,255,0.85)', core: '#ffffff' });
  });
}
function makePohonNeon(v) {
  const T = [['#b8fff4', '#4fd6c4', '#2fa3a0', '#1f7680'], ['#ffe0f4', '#ff9fd2', '#e066a8', '#a8457f'], ['#e6dcff', '#b49cf0', '#8a6ad8', '#5e44a8']][v];
  return sprite(32, 46, 16, 38, (g, cx, cy, glows) => {
    prisma(g, cx, cy, 7, 4, () => KT.m3, () => KT.m5, '#5a3a3a');
    px(g, cx, cy - 4, T[1]);
    vline(g, cx, cy - 13, cy - 4, C.wd2); vline(g, cx + 1, cy - 12, cy - 4, C.wd3);
    ellipseFill(g, cx, cy - 20, 9, 8, (x, y, u, w) => {
      const s = u * 0.6 + w * 0.8 + (hash(x, y + v) - 0.5) * 0.5;
      px(g, x, y, s < -0.55 ? T[0] : s < 0.1 ? T[1] : s < 0.6 ? T[2] : T[3]);
    });
    for (let k = 0; k < 6; k++) { const a = hash(k, v + 40) * 6.28, r = 3 + hash(k, v + 41) * 5; px(g, Math.round(cx + Math.cos(a) * r), Math.round(cy - 20 + Math.sin(a) * r * 0.8), '#ffffff'); }
    glows.push({ x: 0, y: -20, r: 14, col: rgbaHex(T[1], 0.6) });
  });
}
function makeAirMancur() {
  return sprite(40, 30, 20, 20, (g, cx, cy, glows, ex) => {
    prisma(g, cx, cy, 15, 5, (i) => i % 4 ? KT.m2 : KT.m3, (i) => i % 4 ? KT.m4 : KT.m5, KT.m1);
    diamond(g, cx, cy - 5, 12, null, (x, y0, y1) => { for (let y = y0; y <= y1; y++) px(g, x, y, (x + y) % 7 === 0 ? C.wa1 : (x + y * 2) % 5 === 0 ? C.wa3 : C.wa2); });
    prisma(g, cx, cy - 5, 3, 7, () => KT.m2, () => KT.m4, KT.nc);
    glows.push({ x: 0, y: -13, r: 14, col: 'rgba(127,245,255,0.8)', core: '#ffffff' });
    ex.holo = { y: -42 };
  });
}
function makeMobil(v) {
  const P = [['#f4f6ff', '#adb5e4', '#5c639c', KT.nc], ['#ffd6ef', '#ff9fd2', '#c8408a', KT.nm], ['#fff3b0', '#ffe27a', '#d99a2a', KT.nc]][v];
  return sprite(24, 14, 12, 8, (g, cx, cy, glows) => {
    ellipseFill(g, cx, cy, 9, 3.6, (x, y, u, w) => px(g, x, y, w < -0.3 ? P[0] : w < 0.4 ? P[1] : P[2]));
    ellipseFill(g, cx + 3, cy - 3, 4, 2.5, (x, y, u, w) => { if (w < 0.5) px(g, x, y, u < -0.2 ? '#bff6ff' : '#66c2ea'); });
    px(g, cx + 8, cy, '#ffffff'); px(g, cx - 9, cy, '#ff5a6e');
    rect(g, cx - 6, cy + 3, 12, 1, P[3]);
    glows.push({ x: 0, y: 4, r: 8, col: rgbaHex(P[3], 0.8) }, { x: 9, y: 0, r: 6, col: 'rgba(255,255,230,0.8)' });
  });
}
function makeDrone(f) {
  return sprite(15, 11, 7, 6, (g, cx, cy, glows) => {
    disc(g, cx, cy, 2.6, KT.m3); rect(g, cx - 2, cy - 2, 3, 2, KT.m2); rect(g, cx - 1, cy + 1, 3, 1, KT.m5);
    px(g, cx + 1, cy, KT.nc);
    for (const s of [-1, 1]) { px(g, cx + s * 4, cy - 2, KT.m5); if (f) { px(g, cx + s * 4 - 1, cy - 3, KT.m2); px(g, cx + s * 4 + 1, cy - 3, KT.m2); } else px(g, cx + s * 4, cy - 3, KT.m2); }
    glows.push({ x: 1, y: 0, r: 6, col: 'rgba(127,245,255,0.9)', core: '#ffffff' });
  });
}

// ---------------------------------------------------------------------
// Warga: tujuh ras
// ---------------------------------------------------------------------
const RAS = ['manusia', 'elf', 'dwarf', 'kucing', 'robot', 'peri', 'naga'];
const RAS_NAMA = { manusia: 'Manusia', elf: 'Elf', dwarf: 'Dwarf', kucing: 'Beastkin', robot: 'Robot', peri: 'Peri', naga: 'Naga' };
const KULIT = [['#ffe4cc', '#f2c5a3'], ['#f8cfa6', '#e0a97f'], ['#dca47a', '#bd8459'], ['#a87250', '#8a5a3d'], ['#7c5238', '#5f3e2a']];
const RAMBUT = ['#3d2a3c', '#6e4130', '#c9773b', '#f3d27c', '#ecebf6', '#6b8cff', '#ff8fbe', '#58c993', '#2b2b45', '#b46bff'];
const BAJU = [['#bff3ff', '#66c2ea', '#3f8fcb'], ['#ffd0ea', '#ff7ec4', '#c8408a'], ['#ddd0ff', '#9a7af0', '#6a4ac0'], ['#c8f7d4', '#6fd99a', '#3a9c6a'],
  ['#ffe6b0', '#ffbe5c', '#d98a2a'], ['#f4f6ff', '#adb5e4', '#6f79b5'], ['#ffb8ac', '#e8564e', '#a83434'], ['#5c639c', '#3e4374', '#2c2f57']];
function npcLook(ras, seed, pakai = {}) {
  const r = k => hash(seed * 17 + k, 9001 + k * 3), pick = (arr, k) => arr[Math.floor(r(k) * arr.length) % arr.length];
  const L = { ras, seed, kulit: pick(KULIT, 1), rambut: pick(RAMBUT, 2), baju: pick(BAJU, 3), celana: pick(['#3e4374', '#2c2f57', '#5c639c', '#5b3a4c', '#3a5a6e'], 4),
    gaya: Math.floor(r(5) * 4), aksen: pick([KT.nc, KT.nm, KT.ny, KT.ng], 6), visor: r(7) > 0.78, mata: '#2a1d3f' };
  if (ras === 'elf') Object.assign(L, { kulit: pick(KULIT.slice(0, 2), 1), rambut: pick(['#f3e7a8', '#ecebf6', '#a8e6b8', '#d6c4ff', '#ffd1a8'], 2), gaya: 1, mata: '#2f7a5a', visor: false });
  if (ras === 'dwarf') Object.assign(L, { rambut: pick(['#c9773b', '#8a4b2a', '#d8d4cc', '#5a3a2a', '#e09a4a'], 2), helm: pick([['#ffd98a', '#c99a4a'], ['#d7ddf8', '#828bc6'], ['#e8a070', '#b0703a']], 8), visor: false });
  if (ras === 'kucing') { L.rambut = pick(['#f0a050', '#3a3040', '#f4f0ea', '#9a9aa8', '#d9b48a'], 2); L.ujung = mixHex(L.rambut, '#ffffff', 0.55); }
  if (ras === 'robot') Object.assign(L, { logam: pick([['#f4f6ff', '#c5cdf0', '#8b95cc'], ['#cdeaff', '#86b8ea', '#4f7ab8'], ['#ffe9b0', '#e0b860', '#a8823a'], ['#e4e4ee', '#a6a6ba', '#6a6a80']], 2), visor: false });
  if (ras === 'peri') Object.assign(L, { rambut: pick(['#ff9fd2', '#7dffc8', '#ffe27a', '#bfa8ff', '#9fe6fa'], 2), sayap: pick(['#d9fbff', '#ffe0f4', '#eaffd9'], 8), kulit: pick(KULIT.slice(0, 3), 1), visor: false });
  if (ras === 'naga') Object.assign(L, { sisik: pick([['#6fd99a', '#3a9c6a'], ['#ff9a8a', '#c8504a'], ['#8fb0ff', '#4f63d4'], ['#c9a0ff', '#7a50c8']], 8), tanduk: ['#f4ead2', '#c9b88a'], mata: '#c98a1a', visor: false });
  return Object.assign(L, pakai);
}
function makeNpc(L, back, fr) {
  return sprite(30, 42, 15, 37, (g, cx, cy, glows) => {
    if (L.ras === 'peri') { drawPeri(g, cx, cy, L, back, fr, glows); return; }
    const dw = L.ras === 'dwarf', rb = L.ras === 'robot', B = rb ? L.logam : L.baju, sk = L.kulit[0], sks = L.kulit[1], hair = L.rambut;
    const Y = cy + ((fr === 1 || fr === 3) ? -1 : 0), tw = dw ? 4 : 3;
    const legTop = dw ? Y - 2 : Y - 4, tBot = legTop - 1, tTop = dw ? Y - 8 : Y - 10, hy = tTop - (dw ? 0 : 1);
    const sway = [0, 1, 0, -1][fr];
    const tail = () => {
      if (L.ras === 'kucing') {
        const pts = back ? [[1, 0], [2, -1], [3, -2], [4, -3], [4, -4], [5, -5], [5, -6]] : [[tw + 1, 0], [tw + 2, -1], [tw + 3, -2], [tw + 3, -3], [tw + 3, -4], [tw + 4, -5], [tw + 4, -6]];
        const ox = back ? cx : cx;
        pts.forEach(([dx, dy], k) => px(g, ox + dx + (k > 3 ? sway : 0), tBot + dy, k > 4 ? L.ujung : hair));
      } else if (L.ras === 'naga') {
        const pts = back ? [[0, 1, 2], [0, 2, 2], [1, 3, 2], [2, 4, 2], [3, 4, 1], [4, 3, 1], [5, 2, 1]] : [[tw, 1, 2], [tw + 1, 2, 2], [tw + 2, 3, 2], [tw + 3, 3, 1], [tw + 4, 2, 1], [tw + 4 + (sway > 0 ? 1 : 0), 1, 1]];
        pts.forEach(([dx, dy, th], k) => { for (let t = 0; t < th; t++) px(g, cx + dx, tBot + dy - t, t ? L.sisik[0] : L.sisik[1]); if (k === pts.length - 1) px(g, cx + dx, tBot + dy - 1, L.sisik[0]); });
      }
    };
    if (!back) tail();
    if (!rb && !dw && L.gaya === 1) for (let y = hy - 4; y <= tTop + 3; y++) { px(g, cx - 4, y, hair); px(g, cx + 4, y, hair); }
    // kaki
    const lUp = fr === 1 ? 1 : 0, rUp = fr === 3 ? 1 : 0, boot = rb ? B[2] : '#4a3048', pant = rb ? B[1] : L.celana;
    rect(g, cx - 2, cy - 1 - lUp, 2, 2, boot); rect(g, cx + 1, cy - 1 - rUp, 2, 2, boot);
    for (let y = legTop; y <= cy - 2 - lUp; y++) { px(g, cx - 2, y, pant); if (!rb) px(g, cx - 1, y, pant); }
    for (let y = legTop; y <= cy - 2 - rUp; y++) { if (!rb) px(g, cx + 1, y, mixHex(pant, '#2a1d3f', 0.25)); px(g, cx + 2, y, mixHex(pant, '#2a1d3f', 0.25)); }
    // badan
    for (let y = tTop; y <= tBot; y++) for (let x = cx - tw; x <= cx + tw; x++) {
      const u = (x - cx) / (tw + 0.5);
      let col = back ? (u < 0.45 ? B[1] : B[2]) : (u < -0.45 ? B[0] : u < 0.45 ? B[1] : B[2]);
      if (y === tBot && !rb) col = '#2c2f57';
      px(g, x, y, col);
    }
    if (!back) {
      if (rb) { rect(g, cx - 1, tTop + 1, 3, 3, B[2]); px(g, cx, tTop + 2, L.aksen); glows.push({ x: 0, y: tTop + 2 - cy, r: 5, col: rgbaHex(L.aksen, 0.8) }); }
      else { vline(g, cx, tTop + 1, tBot - 1, L.aksen); px(g, cx - 1, tTop, sks); px(g, cx + 1, tTop, sks); px(g, cx, tBot, C.y2); }
    } else if (!rb) vline(g, cx, tTop + 1, tBot - 1, B[2]);
    else rect(g, cx - 2, tTop + 1, 5, 3, B[2]);
    // lengan
    const la = fr === 1 ? -1 : fr === 3 ? 1 : 0;
    for (const [ax, sw, col] of [[cx - tw - 1, la, back ? B[1] : B[0]], [cx + tw + 1, -la, B[2]]]) { vline(g, ax, tTop + 1, tTop + 3 + sw + (dw ? 0 : 1), col); px(g, ax, tTop + 4 + sw + (dw ? 0 : 1), rb ? B[2] : sk); }
    // kepala
    for (let y = hy - 5; y <= hy; y++) for (let x = cx - 3; x <= cx + 3; x++) {
      if (y === hy && (x === cx - 3 || x === cx + 3)) continue;
      px(g, x, y, rb ? (x > cx + 1 ? B[2] : x < cx - 1 ? B[0] : B[1]) : x === cx + 3 ? sks : sk);
    }
    if (rb) {
      if (!back) { rect(g, cx - 3, hy - 3, 7, 2, '#1c1a3a'); px(g, cx - 2, hy - 3, L.aksen); px(g, cx + 2, hy - 3, L.aksen); glows.push({ x: 0, y: hy - 3 - cy, r: 6, col: rgbaHex(L.aksen, 0.7) }); }
      else rect(g, cx - 2, hy - 4, 5, 3, B[2]);
      vline(g, cx, hy - 8, hy - 6, B[2]); px(g, cx, hy - 9, L.aksen);
      glows.push({ x: 0, y: hy - 9 - cy, r: 5, col: rgbaHex(L.aksen, 0.9), core: '#ffffff' });
      return;
    }
    if (back) {
      rect(g, cx - 3, hy - 5, 7, 5, hair); rect(g, cx - 2, hy - 6, 5, 1, hair);
      if (L.gaya === 1 && !dw) rect(g, cx - 3, hy, 7, 3, hair);
      if (L.gaya === 2 && !dw) disc(g, cx, hy - 7, 1.5, hair);
    } else {
      vline(g, cx - 2, hy - 3, hy - 2, L.mata); vline(g, cx + 2, hy - 3, hy - 2, L.mata);
      if (L.ras === 'naga') { px(g, cx - 3, hy - 1, L.sisik[0]); px(g, cx + 3, hy - 1, L.sisik[1]); }
      else if (!dw) { px(g, cx - 3, hy - 1, '#ffb3bd'); px(g, cx + 3, hy - 1, '#ffb3bd'); }
      if (!dw) {
        rect(g, cx - 3, hy - 5, 7, 2, hair); rect(g, cx - 2, hy - 6, 5, 1, hair);
        px(g, cx - 3, hy - 3, hair); px(g, cx + 3, hy - 3, hair); px(g, cx, hy - 3, hair);
        px(g, cx - 1, hy - 5, mixHex(hair, '#ffffff', 0.35));
        if (L.gaya === 1) { vline(g, cx - 3, hy - 2, hy, hair); vline(g, cx + 3, hy - 2, hy, hair); }
        if (L.gaya === 2) disc(g, cx, hy - 7, 1.5, hair);
        if (L.gaya === 3) { for (const dx of [-2, 0, 2]) px(g, cx + dx, hy - 7, hair); px(g, cx - 3, hy - 6, hair); px(g, cx + 3, hy - 6, hair); }
        if (L.visor) { rect(g, cx - 3, hy - 3, 7, 1, L.aksen); px(g, cx - 2, hy - 3, '#ffffff'); glows.push({ x: 0, y: hy - 3 - cy, r: 5, col: rgbaHex(L.aksen, 0.6) }); }
      }
    }
    if (dw) {
      const [h1, h2] = L.helm;
      rect(g, cx - 4, hy - 6, 9, 2, h1); rect(g, cx - 3, hy - 7, 7, 1, h1); px(g, cx + 3, hy - 6, h2); px(g, cx + 4, hy - 6, h2); rect(g, cx - 4, hy - 4, 9, 1, h2);
      if (!back) {
        for (const dx of [-2, 2]) { px(g, cx + dx, hy - 5, KT.nc); px(g, cx + dx - 1, hy - 5, '#2a1d3f'); }
        glows.push({ x: 0, y: hy - 5 - cy, r: 5, col: 'rgba(127,245,255,0.6)' });
        rect(g, cx - 3, hy - 1, 7, 2, hair); rect(g, cx - 3, hy + 1, 7, 2, hair); rect(g, cx - 2, hy + 3, 5, 1, hair); px(g, cx, hy + 4, hair);
        rect(g, cx - 2, hy - 1, 5, 1, mixHex(hair, '#2a1d3f', 0.25));
      } else rect(g, cx - 3, hy - 3, 7, 3, hair);
    }
    if (L.ras === 'elf') { const s = back ? sks : sk; px(g, cx - 4, hy - 3, s); px(g, cx - 5, hy - 4, s); px(g, cx + 4, hy - 3, sks); px(g, cx + 5, hy - 4, sks); }
    if (L.ras === 'kucing') for (const s of [-1, 1]) {
      px(g, cx + 3 * s, hy - 8, hair); px(g, cx + 3 * s, hy - 7, hair); px(g, cx + 2 * s, hy - 7, back ? hair : '#ffb3c8'); px(g, cx + 3 * s, hy - 6, hair); px(g, cx + 2 * s, hy - 6, hair); px(g, cx + s, hy - 6, hair);
    }
    if (L.ras === 'naga') for (const s of [-1, 1]) { px(g, cx + 2 * s, hy - 7, L.tanduk[0]); px(g, cx + 3 * s, hy - 8, L.tanduk[0]); px(g, cx + 4 * s, hy - 9, L.tanduk[1]); }
    if (back) tail();
  });
}
function drawPeri(g, cx, cy, L, back, fr, glows) {
  const Y = cy - 7 + (fr % 2 ? -1 : 0), sk = L.kulit[0], B = L.baju, hair = L.rambut, flap = fr === 1 || fr === 3;
  const wings = () => {
    for (const s of [-1, 1]) ellipseFill(g, cx + s * 3.5, Y - 8, 2.4, flap ? 2.2 : 3.4, (x, y, u, w) => px(g, x, y, w < -0.4 && u * s < 0.2 ? '#ffffff' : L.sayap));
    glows.push({ x: 0, y: Y - 9 - cy, r: 10, col: 'rgba(220,255,255,0.55)' });
  };
  if (!back) wings();
  px(g, cx - 1, Y, sk); px(g, cx + 1, Y, sk); px(g, cx - 1, Y - 1, sk); px(g, cx + 1, Y - 1, sk);
  for (let y = Y - 6; y <= Y - 2; y++) { const w = Math.min(3, 1 + ((y - (Y - 6)) >> 1)); for (let x = cx - w; x <= cx + w; x++) px(g, x, y, x < cx - 1 ? B[0] : x > cx + 1 ? B[2] : B[1]); }
  px(g, cx - 2, Y - 5, sk); px(g, cx + 2, Y - 5, sk);
  for (let y = Y - 11; y <= Y - 7; y++) for (let x = cx - 2; x <= cx + 2; x++) px(g, x, y, sk);
  rect(g, cx - 2, Y - 12, 5, 2, hair); px(g, cx - 3, Y - 11, hair); px(g, cx + 3, Y - 11, hair);
  if (back) rect(g, cx - 2, Y - 11, 5, 4, hair);
  else { px(g, cx - 1, Y - 9, L.mata); px(g, cx + 1, Y - 9, L.mata); px(g, cx - 2, Y - 8, '#ffb3bd'); px(g, cx + 2, Y - 8, '#ffb3bd'); }
  px(g, cx, Y - 14, C.y1); px(g, cx, Y - 13, hair);
  glows.push({ x: 0, y: Y - 14 - cy, r: 6, col: 'rgba(255,240,170,0.9)', core: '#ffffff' });
  if (back) wings();
}
// Set sprite seorang warga (dibuat saat pertama kali terlihat).
const npcCache = new Map();
function npcSprites(L) {
  let s = npcCache.get(L);
  if (!s) {
    const f = [0, 1, 2, 3].map(k => makeNpc(L, false, k)), b = [0, 1, 2, 3].map(k => makeNpc(L, true, k));
    s = { fR: f, fL: f.map(flipSprite), bR: b, bL: b.map(flipSprite) };
    npcCache.set(L, s);
  }
  return s;
}
function makeNpcPortrait(L) {
  return sprite(36, 36, 18, 18, (g, cx, cy, glows) => {
    const rb = L.ras === 'robot', dw = L.ras === 'dwarf', B = rb ? L.logam : L.baju, sk = L.kulit[0], sks = L.kulit[1], hair = L.rambut;
    if (L.ras === 'peri') for (const s of [-1, 1]) ellipseFill(g, cx + s * 11, 15, 4, 7, (x, y, u, w) => px(g, x, y, w < -0.4 && u * s < 0.2 ? '#ffffff' : L.sayap));
    if (!rb && !dw && L.gaya === 1) { rect(g, cx - 9, 13, 18, 16, hair); }
    for (let y = 27; y < 36; y++) { const w = 7 + (y - 27); for (let x = cx - w; x <= cx + w; x++) px(g, x, y, x < cx - w / 2 ? B[0] : x < cx + w / 2 ? B[1] : B[2]); }
    if (!rb) { vline(g, cx, 28, 35, L.aksen); rect(g, cx - 2, 26, 4, 2, sks); }
    if (L.ras === 'kucing') for (const s of [-1, 1]) {
      fillPoly(g, [[cx + s * 8, 13], [cx + s * 8, 1], [cx + s * 1, 9]], hair);
      fillPoly(g, [[cx + s * 7, 11], [cx + s * 7, 4], [cx + s * 3, 9]], '#ffb3c8');
    }
    if (L.ras === 'naga') for (const s of [-1, 1]) fillPoly(g, [[cx + s * 3, 11], [cx + s * 11, 1], [cx + s * 7, 12]], L.tanduk[0]);
    if (L.ras === 'elf') for (const s of [-1, 1]) fillPoly(g, [[cx + s * 7, 17], [cx + s * 16, 11], [cx + s * 7, 22]], s < 0 ? sk : sks);
    if (rb) {
      for (let y = 9; y < 26; y++) for (let x = cx - 9; x < cx + 9; x++) px(g, x, y, x < cx - 4 ? B[0] : x < cx + 4 ? B[1] : B[2]);
      rect(g, cx - 7, 15, 14, 5, '#1c1a3a'); rect(g, cx - 5, 16, 3, 2, L.aksen); rect(g, cx + 2, 16, 3, 2, L.aksen);
      rect(g, cx - 3, 22, 6, 1, B[2]); vline(g, cx, 3, 8, B[2]); disc(g, cx, 3, 1.6, L.aksen);
      glows.push({ x: 0, y: -1, r: 9, col: rgbaHex(L.aksen, 0.7) });
      return;
    }
    ellipseFill(g, cx, 19, 8, 8, (x, y, u) => px(g, x, y, u > 0.6 ? sks : sk));
    for (const ex of [cx - 4, cx + 2]) { rect(g, ex, 18, 2, 3, L.mata); px(g, ex, 18, '#ffffff'); }
    if (L.ras === 'naga') { for (const [x, y] of [[cx - 7, 22], [cx - 6, 23], [cx + 6, 22], [cx + 5, 23]]) px(g, x, y, L.sisik[0]); }
    else { px(g, cx - 6, 22, '#ffb3bd'); px(g, cx - 5, 22, '#ffb3bd'); px(g, cx + 4, 22, '#ffb3bd'); px(g, cx + 5, 22, '#ffb3bd'); }
    rect(g, cx - 1, 24, 2, 1, '#c56b6b');
    if (dw) {
      const [h1, h2] = L.helm;
      ellipseFill(g, cx, 24, 9, 7, (x, y) => { if (y >= 21) px(g, x, y, hair); });
      rect(g, cx - 4, 22, 8, 2, mixHex(hair, '#2a1d3f', 0.25));
      rect(g, cx - 9, 9, 18, 6, h1); rect(g, cx - 7, 7, 14, 2, h1); rect(g, cx - 9, 14, 18, 2, h2);
      for (const ex of [cx - 6, cx + 2]) { rect(g, ex, 11, 4, 3, '#2a1d3f'); rect(g, ex + 1, 12, 2, 1, KT.nc); }
      return;
    }
    rect(g, cx - 8, 11, 16, 4, hair); rect(g, cx - 8, 15, 2, 5, hair); rect(g, cx + 6, 15, 2, 4, hair);
    rect(g, cx - 6, 9, 12, 2, hair); rect(g, cx - 5, 15, 3, 1, hair); rect(g, cx + 1, 15, 2, 1, hair);
    rect(g, cx - 4, 11, 3, 1, mixHex(hair, '#ffffff', 0.35));
    if (L.gaya === 2) disc(g, cx, 7, 3, hair);
    if (L.gaya === 3) for (const dx of [-6, -2, 2, 6]) fillPoly(g, [[cx + dx - 2, 10], [cx + dx, 5], [cx + dx + 2, 10]], hair);
    if (L.visor) { rect(g, cx - 8, 18, 16, 2, L.aksen); rect(g, cx - 6, 18, 3, 1, '#ffffff'); }
    if (L.ras === 'peri') { fillPoly(g, starPts(cx, 5, 3, 1.3), C.y1); glows.push({ x: 0, y: -13, r: 8, col: 'rgba(255,240,170,0.9)' }); }
  });
}

// ---------------------------------------------------------------------
// Ikon tombol
// ---------------------------------------------------------------------
function makeUiIcon(kind) {
  return sprite(22, 22, 11, 11, (g, cx, cy) => {
    const W = C.m1, A = C.k2;
    if (kind === 'bicara') {
      ellipseFill(g, cx, cy - 1, 8, 6, (x, y, u, w) => px(g, x, y, u + w < -0.7 ? '#ffffff' : C.y1));
      fillPoly(g, [[cx - 5, cy + 3], [cx - 7, cy + 8], [cx - 1, cy + 4]], C.y1);
      for (const dx of [-4, 0, 4]) rect(g, cx + dx - 1, cy - 2, 2, 2, '#2a1d3f');
    } else if (kind === 'layar' || kind === 'layar2') {
      const out = kind === 'layar';
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const x = cx + sx * 7, y = cy + sy * 7, d = out ? 1 : -1;
        rect(g, Math.min(x, x - sx * 4 * d), y - (sy > 0 ? 1 : 0), 5, 2, W);
        rect(g, x - (sx > 0 ? 1 : 0), Math.min(y, y - sy * 4 * d), 2, 5, W);
      }
    } else if (kind === 'suara' || kind === 'bisu') {
      rect(g, cx - 8, cy - 3, 4, 6, W); fillPoly(g, [[cx - 5, cy - 3], [cx, cy - 8], [cx, cy + 8], [cx - 5, cy + 3]], W);
      if (kind === 'suara') { for (const r of [4, 7]) for (let a = -0.9; a <= 0.9; a += 0.08) px(g, Math.round(cx + 1 + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), A); }
      else for (let k = -3; k <= 3; k++) { px(g, cx + 5 + k, cy + k, '#ff7a8a'); px(g, cx + 5 + k, cy - k, '#ff7a8a'); px(g, cx + 6 + k, cy + k, '#ff7a8a'); px(g, cx + 6 + k, cy - k, '#ff7a8a'); }
    } else if (kind === 'menu') {
      disc(g, cx, cy, 6, W); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; rect(g, Math.round(cx + Math.cos(a) * 7) - 1, Math.round(cy + Math.sin(a) * 7) - 1, 3, 3, W); }
      disc(g, cx, cy, 2.5, '#3a2c66');
    }
  });
}

// ---------------------------------------------------------------------
// Kumpulan sprite kota
// ---------------------------------------------------------------------
const SPR3 = (() => {
  const o = {
    top: { lantai: [0, 1, 2, 3].map(v => makeKotaTop('lantai', v)), plaza: [0, 1].map(v => makeKotaTop('plaza', v)),
      jalanX: [0, 1].map(v => makeKotaTop('jalanX', v)), jalanY: [0, 1].map(v => makeKotaTop('jalanY', v)), simpang: [makeKotaTop('simpang', 0)] },
    eL: [0, 1, 2].map(v => makeKotaEdge('L', v)), eR: [0, 1, 2].map(v => makeKotaEdge('R', v)),
    gedung: [0, 1, 2, 3].map(makeGedung), kubah: [0, 1].map(makeKubah), kios: [0, 1, 2, 3, 4].map(makeKios), lampu: [makeLampu()],
    pohonNeon: [0, 1, 2].map(makePohonNeon), airMancur: [makeAirMancur()], drone: [makeDrone(0), makeDrone(1)],
  };
  o.mobilR = [0, 1, 2].map(makeMobil); o.mobilL = o.mobilR.map(flipSprite);
  return o;
})();
const ICON2 = {}; for (const k of ['bicara', 'layar', 'layar2', 'suara', 'bisu', 'menu']) ICON2[k] = makeUiIcon(k).c.toDataURL();
