'use strict';
// Gambar: palet, alat pixel, dan sprite kota.
// ---------------------------------------------------------------------
// Palet
// ---------------------------------------------------------------------
const C = {
  ol: '#2a1d3f',
  g1: '#c6f59a', g2: '#8fe08a', g3: '#5fc271', g4: '#3e9d63',
  d1: '#b8806a', d2: '#8d5a4d', d3: '#643c45',
  r1: '#a493cf', r2: '#7c6aae', r3: '#574a8a', r4: '#3a3166',
  k1: '#e2fdff', k2: '#7ff5ff', k3: '#3fb6f0', k4: '#2a6fc0',
  kp1: '#ffd9f4', kp2: '#ff9fe0', kp3: '#d45fb8',
  w1: '#fff6e3', w2: '#f0d4ad', w3: '#c99f7a',
  wd1: '#c98a5c', wd2: '#94583e', wd3: '#653a2e',
  s1: '#efeaff', s2: '#c3bbe8', s3: '#9188c4', s4: '#675e9e',
  v1: '#9c7bff', v2: '#7350e0', v3: '#4e33a8',
  y1: '#fff3b0', y2: '#ffe27a', y3: '#f5b340',
  wa1: '#d4f6ff', wa2: '#82d8ff', wa3: '#3e9fe6', wa4: '#2a6bb8',
  t1: '#b9fff0', t2: '#6ff0d0', t3: '#33bfa4', t4: '#1f8a7e',
  p1: '#ffd6ef', p2: '#ff9fd2', p3: '#e066a8', p4: '#a8457f',
  m1: '#ffffff', m2: '#ffe0f4', m3: '#cdb8ff',
  cap: [['#ff9fb4', '#f05a7e', '#b8365d'], ['#c4acff', '#8a66f0', '#5d3fb8'], ['#8ff0e0', '#3cc4b4', '#238a86']],
  wh1: '#8fb0ff', wh2: '#6283e0', wh3: '#4459b0', wb1: '#fdf0ff', wb2: '#e3c8f2', wb3: '#b896d8',
};

// ---------------------------------------------------------------------
// Utilitas
// ---------------------------------------------------------------------
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
function hash(a, b) {
  let x = Math.imul((a + 0x9e3779b9) | 0, 0x85ebca6b) ^ Math.imul((b + 0x7f4a7c15) | 0, 0xc2b2ae35);
  x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d); x ^= x >>> 12; x = Math.imul(x, 0x297a2d39); x ^= x >>> 15;
  return (x >>> 0) / 4294967296;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const hexRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
const rgbHex = (r, g, b) => '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
const mixHex = (a, b, t) => { const A = hexRgb(a), B = hexRgb(b); return rgbHex(...A.map((v, i) => Math.round(v + (B[i] - v) * t))); };
const fmt = n => Math.floor(n).toLocaleString('id-ID');
function mk(w, h) {
  const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h);
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return { c, g };
}

// ---------------------------------------------------------------------
// Alat gambar pixel
// ---------------------------------------------------------------------
function px(g, x, y, col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); }
function rect(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); }
function vline(g, x, y0, y1, col) { if (y1 >= y0) { g.fillStyle = col; g.fillRect(x, y0, 1, y1 - y0 + 1); } }
function disc(g, cx, cy, r, col) {
  const R = Math.ceil(r);
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (x * x + y * y <= r * r) px(g, cx + x, cy + y, col);
}
// Belah ketupat isometrik 2:1. Pusat (cx, cy), setengah lebar hw (genap).
// Mengisi kolom x = cx-hw .. cx+hw-1 dan baris cy-hw/2 .. cy+hw/2-1.
function diamond(g, cx, cy, hw, col, fn) {
  const hh = hw / 2;
  for (let i = 0; i < hw * 2; i++) {
    const d = i < hw ? hw - 1 - i : i - hw, x = cx - hw + i;
    const y0 = cy - hh + (d >> 1), y1 = cy + hh - 1 - (d >> 1);
    if (fn) fn(x, y0, y1, i, d); else vline(g, x, y0, y1, col);
  }
}
// Kotak isometrik dengan tinggi H.
function isoBox(g, cx, cy, hw, H, top, left, right) {
  const hh = hw / 2;
  for (let i = 0; i < hw * 2; i++) {
    const d = i < hw ? hw - 1 - i : i - hw, yb = cy + hh - 1 - (d >> 1);
    vline(g, cx - hw + i, yb - H + 1, yb, i < hw ? left : right);
  }
  diamond(g, cx, cy - H, hw, top);
}
const pick3 = (u, a, b, c, lo = -0.45, hi = 0.3) => u < lo ? a : u < hi ? b : c;
// Garis tepi gelap otomatis di sekeliling bentuk (ciri khas pixel art).
function outline(c, col = C.ol) {
  const g = c.getContext('2d'), w = c.width, h = c.height, img = g.getImageData(0, 0, w, h), d = img.data;
  const solid = i => d[i * 4 + 3] > 40, out = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (solid(i)) continue;
    if ((x > 0 && solid(i - 1)) || (x < w - 1 && solid(i + 1)) || (y > 0 && solid(i - w)) || (y < h - 1 && solid(i + w))) out.push(i);
  }
  const [r, gg, b] = hexRgb(col);
  for (const i of out) { d[i * 4] = r; d[i * 4 + 1] = gg; d[i * 4 + 2] = b; d[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0);
}
// Sprite = kanvas kecil + titik jangkar (ox, oy) di pusat petak + daftar titik cahaya.
function sprite(w, h, ox, oy, draw, opt = {}) {
  const { c, g } = mk(w, h), glows = [], extra = {};
  draw(g, ox, oy, glows, extra);
  if (opt.outline !== false) outline(c);
  return { c, ox, oy, glows, ...extra };
}
function flipSprite(s) {
  const { c, g } = mk(s.c.width, s.c.height);
  g.translate(s.c.width, 0); g.scale(-1, 1); g.drawImage(s.c, 0, 0);
  return { c, ox: s.c.width - s.ox, oy: s.oy, glows: s.glows.map(q => ({ ...q, x: -q.x })) };
}

// ---------------------------------------------------------------------
// Sprite: tanah
// ---------------------------------------------------------------------
function makeTop(v) {
  return sprite(34, 18, 17, 9, (g, cx, cy) => {
    diamond(g, cx, cy, 16, null, (x, y0, y1, i) => {
      for (let y = y0; y <= y1; y++) {
        const h = hash(x * 7 + v * 131, y * 13 + v);
        let col = C.g2;
        if (y === y0 && i < 16) col = C.g1;
        else if (h > 0.94) col = C.g3; else if (h < 0.04) col = C.g1;
        px(g, x, y, col);
      }
    });
    const at = (u, w) => [Math.round(cx + (u - w) * 16), Math.round(cy - 8 + (u + w) * 8)];
    for (let k = 0; k < 4; k++) {
      const [x, y] = at(0.2 + 0.6 * hash(v * 9 + k, 1), 0.2 + 0.6 * hash(v * 9 + k, 2));
      if (hash(v, k) > 0.4) { px(g, x, y, C.g3); px(g, x - 1, y - 1, C.g3); px(g, x + 1, y - 1, C.g3); }
      else px(g, x, y, [C.m1, C.p2, C.y2, C.m3][(v + k) % 4]);
    }
  }, { outline: false });
}
// Sisi pulau yang terlihat (kiri-depan 'L' atau kanan-depan 'R') + batu menggantung kecil.
function makeEdge(side, v) {
  return sprite(34, 34, 17, 9, (g, cx, cy) => {
    const spikes = [0, 1, 2].map(k => ({ c: 1 + 14 * hash(v * 5 + k, side === 'L' ? 3 : 4), h: 3 + 7 * hash(v * 5 + k, 9), w: 2 + 3 * hash(k, v + 11) }));
    for (let i = 0; i < 16; i++) {
      const x = side === 'L' ? cx - 16 + i : cx + i;
      const yb = side === 'L' ? cy + 7 - ((15 - i) >> 1) : cy + 7 - (i >> 1);
      const R = side === 'R';
      px(g, x, yb + 1, R ? C.g4 : C.g3);
      px(g, x, yb + 2, hash(x + v * 17, 3) > 0.45 ? C.g4 : (R ? C.d2 : C.d1));
      for (let y = yb + 3; y <= yb + 7; y++) {
        const deep = y > yb + 4 || (y === yb + 4 && ((x + y) & 1));
        let col = R ? (deep ? C.d3 : C.d2) : (deep ? C.d2 : C.d1);
        if (hash(x * 3 + v, y) > 0.93) col = R ? C.r3 : C.r2;
        px(g, x, y, col);
      }
      let L = 0;
      for (const s of spikes) L = Math.max(L, Math.round(s.h * (1 - Math.abs(i - s.c) / s.w)));
      for (let y = yb + 8; y < yb + 8 + L; y++) px(g, x, y, y === yb + 7 + L ? C.r4 : (R ? C.r3 : C.r2));
    }
  }, { outline: false });
}

// ---------------------------------------------------------------------
// Sprite: bangunan
// ---------------------------------------------------------------------
function makeRumah(v) {
  const cap = C.cap[v];
  return sprite(36, 44, 18, 37, (g, cx, cy, glows) => {
    for (let dx = -7; dx < 7; dx++) { // badan jamur
      const u = (dx + 0.5) / 7, k = Math.sqrt(1 - u * u), yb = Math.round(cy + 3.5 * k) - 1;
      vline(g, cx + dx, cy - 12, yb, pick3(u, C.w1, C.w2, C.w3));
      if (hash(dx, v) > 0.7) px(g, cx + dx, cy - 6 - Math.round(hash(v, dx) * 4), C.w3);
    }
    for (let dx = -5; dx <= -2; dx++) { // pintu melengkung
      const u = (dx + 0.5) / 7, yb = Math.round(cy + 3.5 * Math.sqrt(1 - u * u)) - 1;
      vline(g, cx + dx, yb - 6 + (dx === -5 || dx === -2 ? 1 : 0), yb, dx === -5 ? C.wd3 : C.wd2);
    }
    px(g, cx - 3, cy - 1, C.y2);
    rect(g, cx + 2, cy - 8, 3, 3, C.k3); px(g, cx + 2, cy - 8, C.k1); // jendela
    glows.push({ x: 3, y: -7, r: 7, col: 'rgba(255,205,120,0.85)', core: C.y1 });
    const ccy = cy - 14;
    for (let dx = -12; dx < 12; dx++) { // topi jamur
      const u = (dx + 0.5) / 12, k = Math.sqrt(1 - u * u);
      const yt = Math.round(ccy - 10 * k), yb = Math.round(ccy + 3 * k);
      for (let y = yt; y <= yb; y++) {
        let col = pick3(u, cap[0], cap[1], cap[2], -0.55, 0.45);
        if (y >= yb - 1) col = cap[2];
        else if (y <= yt + 1 && u > -0.75 && u < 0.05) col = cap[0];
        px(g, cx + dx, y, col);
      }
    }
    for (const [sx, sy, r] of [[-6, -5, 1.6], [1, -8, 2.1], [7, -4, 1.4], [-1, -2, 1.1], [-9, -1, 1]]) disc(g, cx + sx, ccy + sy, r, C.m1);
    px(g, cx + 10, ccy + 3, C.wd3); px(g, cx + 10, ccy + 4, C.y2); px(g, cx + 10, ccy + 5, C.y3); // lentera
    glows.push({ x: 10, y: ccy + 4 - cy, r: 6, col: 'rgba(255,200,110,0.9)', core: C.y1 });
  });
}
function makePohon(v) {
  const L = v ? [C.p1, C.p2, C.p3, C.p4] : [C.t1, C.t2, C.t3, C.t4];
  return sprite(36, 46, 18, 40, (g, cx, cy, glows, ex) => {
    vline(g, cx - 1, cy - 14, cy, C.wd1); vline(g, cx, cy - 14, cy + 1, C.wd2); vline(g, cx + 1, cy - 12, cy, C.wd3);
    px(g, cx - 2, cy, C.wd2); px(g, cx + 2, cy, C.wd3); px(g, cx - 2, cy - 10, C.wd2); px(g, cx - 3, cy - 11, C.wd2);
    const circles = [[0, -24, 9.5], [-6, -18, 6.5], [6, -18, 6.5], [0, -15, 6]];
    for (let y = cy - 36; y <= cy - 8; y++) for (let x = cx - 14; x <= cx + 14; x++) {
      const dx = x - cx, dy = y - cy;
      if (!circles.some(([a, b, r]) => (dx - a) ** 2 + (dy - b) ** 2 <= r * r)) continue;
      const s = dx * 0.55 + (dy + 22) * 0.75 + (hash(x, y) - 0.5) * 2.5 + (((x + y) & 1) ? 0.8 : -0.8);
      px(g, x, y, s < -6 ? L[0] : s < 0.5 ? L[1] : s < 6 ? L[2] : L[3]);
    }
    const fruit = v ? C.m1 : C.y2;
    for (const [fx, fy] of [[-5, -25], [3, -29], [6, -20], [-7, -17], [1, -17], [-2, -31], [8, -15]]) {
      px(g, cx + fx, cy + fy, fruit); px(g, cx + fx, cy + fy - 1, C.y1);
      glows.push({ x: fx, y: fy, r: 5, col: v ? 'rgba(255,190,235,0.8)' : 'rgba(255,225,130,0.8)' });
    }
    ex.pink = !!v;
  });
}
function makeKebun(v) {
  return sprite(34, 22, 17, 12, (g, cx, cy, glows) => {
    diamond(g, cx, cy, 12, null, (x, y0, y1) => { for (let y = y0; y <= y1; y++) px(g, x, y, ((y + (x >> 1)) % 3 === 0) ? C.d3 : C.d2); });
    const cols = [[C.m1, C.m2], [C.m2, C.p2], [C.m3, C.m1]][v];
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      const u = 0.2 + a * 0.3, w = 0.2 + b * 0.3;
      const x = Math.round(cx + (u - w) * 12), y = Math.round(cy - 6 + (u + w) * 6), hg = 1 + ((a + b + v) % 2);
      vline(g, x, y - hg, y, C.g4);
      const fy = y - hg - 1, pc = cols[(a + b) % 2];
      px(g, x, fy, C.y2); px(g, x - 1, fy, pc); px(g, x + 1, fy, pc); px(g, x, fy - 1, pc);
      if ((a + b) % 2 === 0) glows.push({ x: x - cx, y: fy - cy, r: 5, col: 'rgba(225,215,255,0.75)', core: C.m1 });
    }
  });
}
function makeKolam() {
  return sprite(34, 18, 17, 9, (g, cx, cy, glows, ex) => {
    diamond(g, cx, cy, 16, null, (x, y0, y1) => { for (let y = y0; y <= y1; y++) px(g, x, y, hash(x >> 1, y) > 0.55 ? C.s2 : C.s3); });
    diamond(g, cx, cy, 12, null, (x, y0, y1) => { for (let y = y0; y <= y1; y++) px(g, x, y, y < y0 + 2 ? C.wa3 : C.wa2); });
    for (const [x, y] of [[-6, 1], [3, -1], [-1, 3], [5, 2]]) { px(g, cx + x, cy + y, C.wa1); px(g, cx + x + 1, cy + y, C.wa1); }
    rect(g, cx + 5, cy - 1, 3, 2, C.g3); px(g, cx + 6, cy - 2, C.p2);
    glows.push({ x: 0, y: 1, r: 13, col: 'rgba(120,220,255,0.45)' });
    ex.stars = [[-5, 0], [2, -2], [-2, 3], [4, 3], [-8, 1]];
  });
}
function makeJalan(v) {
  return sprite(34, 18, 17, 9, (g, cx, cy) => {
    diamond(g, cx, cy, 16, null, (x, y0, y1) => {
      for (let y = y0; y <= y1; y++) {
        const dx = x - cx, dy = y - (cy - 8), U = (dx / 16 + dy / 8) / 2, W = (dy / 8 - dx / 16) / 2;
        const a = U * 4 + (Math.floor(W * 4) % 2) * 0.5, b = W * 4, fa = a - Math.floor(a), fb = b - Math.floor(b);
        px(g, x, y, (fa < 0.13 || fb < 0.15) ? C.s4 : (hash(Math.floor(a) + v * 7, Math.floor(b)) > 0.5 ? C.s2 : C.s1));
      }
    });
  }, { outline: false });
}
function makeMenara() {
  return sprite(36, 76, 18, 69, (g, cx, cy, glows, ex) => {
    const H = 30;
    for (let dx = -8; dx < 8; dx++) {
      const u = (dx + 0.5) / 8, k = Math.sqrt(1 - u * u), yb = Math.round(cy + 4 * k) - 1;
      vline(g, cx + dx, cy - H, yb, pick3(u, C.s1, C.s2, C.s3, -0.5, 0.35));
      for (const hh of [8, 16, 24]) px(g, cx + dx, yb - hh, u > 0.35 ? C.s4 : C.s3);
      for (const hh of [4, 12, 20]) if ((dx + (hh >> 2)) % 4 === 0) px(g, cx + dx, yb - hh, C.s3);
    }
    for (let dx = -3; dx <= 0; dx++) {
      const u = (dx + 0.5) / 8, yb = Math.round(cy + 4 * Math.sqrt(1 - u * u)) - 1;
      vline(g, cx + dx, yb - 7 + (dx === -3 || dx === 0 ? 1 : 0), yb, dx === -3 ? C.wd3 : C.wd2);
    }
    for (const [wx, wy] of [[-5, -15], [2, -21], [-3, -27]]) {
      rect(g, cx + wx, cy + wy, 2, 3, C.v3); px(g, cx + wx, cy + wy, C.k3);
      glows.push({ x: wx + 1, y: wy + 1, r: 7, col: 'rgba(255,215,130,0.85)', core: C.y1 });
    }
    for (let dx = -10; dx < 10; dx++) {
      const u = (dx + 0.5) / 10, y = Math.round(cy - H + 5 * Math.sqrt(1 - u * u));
      px(g, cx + dx, y, C.wd2); px(g, cx + dx, y - 1, C.wd1);
    }
    const base = cy - H - 1, tip = base - 24, rr = 11;
    for (let dx = -rr; dx < rr; dx++) {
      const u = (dx + 0.5) / rr, k = Math.sqrt(1 - u * u);
      const yt = Math.round(tip + 24 * Math.abs(u)), yb = Math.round(base + 4 * k);
      for (let y = yt; y <= yb; y++) {
        let col = pick3(u, C.v1, C.v2, C.v3, -0.35, 0.3);
        if (y >= yb - 1) col = C.v3;
        if ((y * 3 + dx * 7 + 230) % 23 === 0 && y < yb - 1) col = C.y2;
        px(g, cx + dx, y, col);
      }
    }
    px(g, cx, tip - 1, C.y1); px(g, cx - 1, tip - 2, C.y2); px(g, cx + 1, tip - 2, C.y2); px(g, cx, tip - 2, C.y1); px(g, cx, tip - 3, C.y2);
    glows.push({ x: 0, y: tip - 2 - cy, r: 10, col: 'rgba(255,230,140,0.95)', core: C.y1 });
    ex.orb = { y: base - cy + 2 };
  });
}
function makeLonceng() {
  return sprite(36, 54, 18, 47, (g, cx, cy, glows, ex) => {
    isoBox(g, cx, cy, 8, 3, C.s1, C.s2, C.s3);
    for (const x0 of [cx - 7, cx + 5]) { vline(g, x0, cy - 28, cy - 2, C.wd1); vline(g, x0 + 1, cy - 28, cy - 2, C.wd2); }
    rect(g, cx - 8, cy - 28, 16, 2, C.wd2); rect(g, cx - 8, cy - 28, 16, 1, C.wd1);
    for (let dx = -12; dx < 12; dx++) {
      const u = Math.abs(dx + 0.5) / 12;
      vline(g, cx + dx, cy - 37 + Math.round(4 * u), cy - 30 - (u > 0.82 ? 2 : u > 0.65 ? 1 : 0), dx < -3 ? C.t2 : dx < 4 ? C.t3 : C.t4);
    }
    px(g, cx, cy - 38, C.y2); px(g, cx, cy - 39, C.y1);
    const rows = [1, 3, 3, 5, 5, 7];
    rows.forEach((w, j) => { for (let i = 0; i < w; i++) { const x = cx - (w >> 1) + i; px(g, x, cy - 25 + j, i === 0 && j > 1 ? C.y1 : x <= cx ? C.y2 : C.y3); } });
    px(g, cx, cy - 26, C.wd3); px(g, cx, cy - 19, C.wd3);
    glows.push({ x: 0, y: -21, r: 9, col: 'rgba(255,220,130,0.8)' });
    ex.ribbons = [[-5, -27, C.p2], [4, -27, C.k2], [-2, -27, C.y2]];
  });
}

// ---------------------------------------------------------------------
// Sprite: paus langit (4 bingkai animasi)
// ---------------------------------------------------------------------
function makeWhale(frame) {
  const tailY = [-3, -1, 2, -1][frame], fin = [0, 1, 2, 1][frame];
  return sprite(72, 40, 36, 20, (g, ox, oy, glows) => {
    const by = 19, X0 = 3;
    for (let xx = 0; xx < 64; xx++) {
      const x = X0 + xx; let top, bot, notch = null;
      if (xx >= 20) {
        const u = (xx - 42) / 22.5, k = Math.sqrt(Math.max(0, 1 - u * u)), kk = u > 0 ? Math.pow(k, 0.55) : k;
        top = by - Math.round(10 * kk); bot = by + Math.round(8.5 * kk);
      } else if (xx >= 8) {
        const t = (xx - 8) / 12, c = by - 1 + tailY * (1 - t), h = 1.5 + 4.5 * t * t;
        top = Math.round(c - h); bot = Math.round(c + h);
      } else {
        const f = (8 - xx) / 8, c = by - 1 + tailY, h = 1 + 6 * f;
        top = Math.round(c - h); bot = Math.round(c + h);
        if (xx < 2) notch = [Math.round(c) - 1, Math.round(c) + 1];
      }
      for (let y = top; y <= bot; y++) {
        if (notch && y >= notch[0] && y <= notch[1]) continue;
        const belly = y > by + (xx < 30 ? 3 : 1);
        let col;
        if (belly) col = (y === bot) ? C.wb3 : (xx > 34 && ((y - by) % 2 === 0)) ? C.wb3 : C.wb2;
        else col = y <= top + 1 ? C.wh1 : (xx < 20 && y > by - 2 ? C.wh3 : C.wh2);
        if (!belly && y === by + 1 && xx > 30) col = C.wb1;
        px(g, x, y, col);
      }
    }
    px(g, X0 + 24, by - 9, C.wh2); px(g, X0 + 25, by - 9, C.wh2); px(g, X0 + 25, by - 10, C.wh2); // sirip punggung
    px(g, X0 + 54, by + 1, C.ol); px(g, X0 + 54, by, C.m1); // mata
    for (let xx = 47; xx < 63; xx++) px(g, X0 + xx, by + 4 - Math.round((xx - 47) / 10), C.wb3); // mulut
    const tip = [[33, by + 15], [35, by + 13], [37, by + 11]][fin]; // sirip dada
    for (let t = 0; t <= 1; t += 0.05) for (let b = 38; b <= 44; b++) {
      const x = Math.round(b + (tip[0] - b) * t), y = Math.round(by + 6 + (tip[1] - by - 6) * t);
      px(g, X0 + x - 0, y, t > 0.7 ? C.wh3 : C.wh2);
    }
    for (const [sx, sy] of [[27, -6], [32, -8], [38, -9], [45, -9], [51, -7], [23, -4], [41, -6]]) {
      px(g, X0 + sx, by + sy, C.k1);
      glows.push({ x: X0 + sx - ox, y: by + sy - oy, r: 5, col: 'rgba(150,240,255,0.85)', core: C.k1 });
    }
  });
}

// ---------------------------------------------------------------------
// Sprite: awan, pulau jauh, batu melayang, ikon
// ---------------------------------------------------------------------
function makeCloud(v) {
  const w = [52, 38, 70, 30][v], h = [22, 17, 26, 13][v];
  const { c, g } = mk(w, h), n = 3 + (v % 3), bumps = [];
  for (let k = 0; k < n; k++) { const r = h * (0.3 + 0.25 * hash(v, k)); bumps.push([w * (0.18 + 0.64 * k / (n - 1)), h - r - 2 - h * 0.15 * hash(k, v), r]); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const inside = bumps.some(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 <= r * r) || (y >= h - 6 && y <= h - 2 && x > 4 && x < w - 5);
    if (!inside) continue;
    const t = y / h + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.12;
    px(g, x, y, t < 0.4 ? '#ffffff' : t < 0.66 ? '#eef0ff' : t < 0.84 ? '#d6d9f7' : '#b9bde8');
  }
  return { c, ox: w >> 1, oy: h };
}
function makeFar(v) {
  const w = [46, 32, 24][v], hg = [36, 26, 18][v];
  return sprite(w + 2, hg + 8, (w >> 1) + 1, 6, (g, cx, cy) => {
    for (let dx = -(w >> 1); dx < (w >> 1); dx++) {
      const u = (dx + 0.5) / (w >> 1), k = Math.sqrt(Math.max(0, 1 - u * u));
      const top = cy - Math.round(3 * k), bot = cy + 2 + Math.round((hg - 6) * Math.pow(k, 1.6));
      vline(g, cx + dx, top, top + 1, '#d3cdf5');
      vline(g, cx + dx, top + 2, bot, u > 0.3 ? '#8f86c9' : '#a9a1dc');
    }
    disc(g, cx - 4, cy - 6, 3.2, '#bdb6ea'); vline(g, cx - 4, cy - 3, cy - 1, '#a9a1dc');
  }, { outline: false });
}
function makeFloater(v) {
  return sprite(24, 28, 12, 8, (g, cx, cy) => {
    for (let dx = -8; dx < 8; dx++) {
      const u = (dx + 0.5) / 8, k = Math.sqrt(1 - u * u);
      const top = cy - Math.round(3 * k), bot = cy + 2 + Math.round(12 * Math.pow(k, 1.4) * (0.8 + 0.4 * hash(dx, v)));
      vline(g, cx + dx, top, top + 2, u < -0.3 ? C.g1 : C.g2);
      vline(g, cx + dx, top + 3, top + 3, C.g4);
      vline(g, cx + dx, top + 4, bot, u < -0.3 ? C.r2 : u < 0.4 ? C.r3 : C.r4);
    }
    if (v === 0) { vline(g, cx, cy - 7, cy - 2, C.wd2); disc(g, cx, cy - 9, 3.4, C.t2); px(g, cx - 1, cy - 10, C.t1); px(g, cx + 1, cy - 8, C.y2); }
    else if (v === 1) { for (let j = 0; j < 6; j++) { px(g, cx - 1, cy - 2 - j, C.k2); if (j < 5) px(g, cx, cy - 2 - j, C.k3); } px(g, cx + 2, cy - 3, C.kp2); px(g, cx + 2, cy - 4, C.kp2); }
    else { vline(g, cx, cy - 4, cy - 1, C.w1); for (let dx = -3; dx <= 3; dx++) vline(g, cx + dx, cy - 6 + (Math.abs(dx) > 2 ? 1 : 0), cy - 5, C.cap[0][1]); px(g, cx - 1, cy - 6, C.m1); }
  });
}
function makeCrystalIcon() {
  return sprite(14, 20, 7, 10, (g, cx, cy) => {
    const rows = [1, 3, 5, 7, 7, 7, 7, 7, 7, 5, 3, 1];
    rows.forEach((w, j) => { for (let i = 0; i < w; i++) { const x = cx - (w >> 1) + i; px(g, x, cy - 6 + j, x < cx ? C.k2 : x === cx ? C.k1 : C.k3); } });
    px(g, cx - 2, cy - 2, C.m1); px(g, cx - 2, cy - 1, C.m1);
  });
}
function makeWargaIcon() {
  return sprite(12, 16, 6, 14, (g, cx, cy) => {
    px(g, cx, cy - 13, C.v1); rect(g, cx - 1, cy - 12, 3, 1, C.v1); rect(g, cx - 2, cy - 11, 5, 2, C.v2);
    rect(g, cx - 2, cy - 9, 5, 2, '#ffd9b8'); px(g, cx - 1, cy - 8, C.ol); px(g, cx + 1, cy - 8, C.ol);
    rect(g, cx - 2, cy - 7, 5, 5, C.t3); rect(g, cx - 2, cy - 7, 2, 5, C.t2); px(g, cx, cy - 6, C.y2);
    px(g, cx - 1, cy - 2, C.wd3); px(g, cx + 1, cy - 2, C.wd3);
  });
}
function makeHeartIcon() {
  return sprite(13, 12, 6, 6, (g, cx, cy) => {
    const rows = ['.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'];
    rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '#') px(g, cx - 4 + i, cy - 4 + j, i < 3 && j < 3 ? C.p1 : i > 5 ? C.p3 : C.p2); }));
  });
}
function makeEraseIcon() {
  return sprite(20, 20, 10, 10, (g, cx, cy) => {
    for (let i = -5; i <= 5; i++) { rect(g, cx + i - 1, cy + i - 1, 3, 3, '#ff7a8a'); rect(g, cx + i - 1, cy - i - 1, 3, 3, '#ff7a8a'); }
    for (let i = -5; i <= 5; i++) { px(g, cx + i, cy + i, '#ffc2ca'); }
  });
}

// ---------------------------------------------------------------------
// Bangun semua sprite sekali di awal
// ---------------------------------------------------------------------
const SPR = {
  top: [0, 1, 2, 3].map(makeTop),
  edgeL: [0, 1, 2].map(v => makeEdge('L', v)), edgeR: [0, 1, 2].map(v => makeEdge('R', v)),
  rumah: [0, 1, 2].map(makeRumah), pohon: [0, 1].map(makePohon), kebun: [0, 1, 2].map(makeKebun),
  kolam: [makeKolam()], jalan: [0, 1].map(makeJalan), menara: [makeMenara()], lonceng: [makeLonceng()],
  whaleR: [0, 1, 2, 3].map(makeWhale), cloud: [0, 1, 2, 3].map(makeCloud), far: [0, 1, 2].map(makeFar),
  floater: [0, 1, 2].map(makeFloater),
};
SPR.whaleL = SPR.whaleR.map(flipSprite);
const variantOf = (type, x, y) => SPR[type][Math.floor(hash(x * 3 + 1, y * 5 + 2) * SPR[type].length)];
