'use strict';
// Sprite pulau liar: dekor, makhluk liar (warna ulang), empat penguasa, ikon skill Cermin Jiwa.
// Semua digambar di kode, pixel demi pixel.

// ---------------------------------------------------------------------
// Warna ulang sprite (per pixel, aman untuk semua browser)
// ---------------------------------------------------------------------
function rgb2hsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (mx !== mn) {
    const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    h = (mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60;
  }
  return [h, s, l];
}
function hsl2rgb(h, s, l) {
  h = (((h % 360) + 360) % 360) / 360;
  if (s <= 0) { const v = Math.round(l * 255); return [v, v, v]; }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(v => Math.round(clamp(v, 0, 1) * 255));
}
// aturan: [{ dari: [rona0, rona1], h: geser, s: kali, l: kali }]
function geser(aturan) {
  return (r, g, b) => {
    const [h, s, l] = rgb2hsl(r, g, b);
    if (s < 0.1) return null;
    for (const A of aturan) if (h >= A.dari[0] && h < A.dari[1]) return hsl2rgb(h + (A.h || 0), Math.min(1, s * (A.s ?? 1)), Math.min(1, l * (A.l ?? 1)));
    return null;
  };
}
function recolCss(col, fn) {
  if (!col) return col;
  if (/^#[0-9a-f]{6}$/i.test(col)) { const o = fn(...hexRgb(col)); return o ? rgbHex(...o) : col; }
  const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(col);
  if (m) { const o = fn(+m[1], +m[2], +m[3]); return o ? `rgba(${o[0]},${o[1]},${o[2]},${m[4] ?? 1})` : col; }
  return col;
}
function recolor(s, fn) {
  const { c, g } = mk(s.c.width, s.c.height); g.drawImage(s.c, 0, 0);
  const img = g.getImageData(0, 0, c.width, c.height), d = img.data, ol = hexRgb(C.ol), memo = new Map();
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 10 || (d[i] === ol[0] && d[i + 1] === ol[1] && d[i + 2] === ol[2])) continue;
    const key = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
    let o = memo.get(key);
    if (o === undefined) { o = fn(d[i], d[i + 1], d[i + 2]) || null; memo.set(key, o); }
    if (o) { d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; }
  }
  g.putImageData(img, 0, 0);
  return { ...s, c, glows: s.glows.map(q => ({ ...q, col: recolCss(q.col, fn), core: recolCss(q.core, fn) })) };
}

// Makhluk liar: tubuh ungu (rona 200–290) & mata merah muda (290–350) diganti warna wilayah.
const UNGU = [200, 290], PINK = [290, 350];
const WARNA_LIAR = {
  bara: [{ dari: UNGU, h: 125, s: 0.95 }, { dari: PINK, h: 100 }],
  beku: [{ dari: UNGU, h: -50, s: 0.75, l: 1.25 }, { dari: PINK, h: -130 }],
  badai: [{ dari: UNGU, h: -35, s: 0.45 }, { dari: PINK, h: 100 }],
  ngarai: [{ dari: UNGU, h: 150, s: 0.65, l: 1.05 }, { dari: PINK, h: 68 }],
};

// ---------------------------------------------------------------------
// Dekor baru
// ---------------------------------------------------------------------
function makePohonBeku(v) {
  const D = ['#2c5e64', '#3f8584', '#5aa89c'], S = ['#ffffff', '#e4f1ff', '#b9d4f0'];
  return sprite(28, 46, 14, 41, (g, cx, cy) => {
    rect(g, cx - 1, cy - 6, 3, 6, C.wd2); px(g, cx - 1, cy - 6, C.wd1);
    const tiers = v ? [[cy - 6, 10, 9], [cy - 13, 8, 8], [cy - 19, 6, 7], [cy - 24, 4, 7]] : [[cy - 6, 9, 8], [cy - 12, 7, 8], [cy - 18, 5, 8]];
    for (const [base, hw, h] of tiers) {
      for (let t = 0; t < h; t++) {
        const w = Math.round(hw * (1 - t / h)), y = base - t;
        for (let i = -w; i <= w; i++) {
          let col = i < -w / 3 ? D[2] : i < w / 3 ? D[1] : D[0];
          if (t === 0 && (i & 1)) col = D[0];
          if (i < 0 && t > h * 0.35 && -i >= w - 1) col = S[0]; // salju di tepi kiri
          if (t >= h - 2) col = i <= 0 ? S[0] : S[1];
          px(g, cx + i, y, col);
        }
      }
      for (let i = -hw + 1; i < 0; i += 3) px(g, cx + i, base - 1, S[1]);
    }
    for (const [dx, dy] of [[-6, -3], [4, -9], [-3, -15]]) px(g, cx + dx, cy + dy, S[0]);
  });
}
function makeTiangBatu(v) {
  const B = ['#ffd8ae', '#e9a878', '#c88058', '#9a5c3e', '#6e3c28'];
  const H = [32, 24, 17][v];
  return sprite(26, 50, 13, 45, (g, cx, cy) => {
    ellipseFill(g, cx, cy - 2, 9, 3.5, (x, y, u) => px(g, x, y, u < -0.2 ? B[2] : u < 0.4 ? B[3] : B[4]));
    for (let t = 0; t < H; t++) {
      const y = cy - 3 - t, hw = Math.round(6 - t / H * 2.4 + (t > H - 3 ? -1 : 0) + Math.sin(t * 0.7 + v) * 0.6);
      const band = Math.floor((t + v) / 4) % 3;
      for (let i = -hw; i <= hw; i++) {
        const u = i / hw;
        let col = u < -0.45 ? B[1] : u < 0.35 ? B[2] : B[3];
        if (band === 1) col = u < -0.45 ? B[0] : u < 0.35 ? B[1] : B[2];
        if (band === 2 && u > 0.35) col = B[4];
        if (t === H - 1) col = u < 0.3 ? B[0] : B[1];
        px(g, cx + i, y, col);
      }
    }
    for (let k = 0; k < 3; k++) { const y = cy - 6 - Math.round(H * (0.25 + k * 0.22)); px(g, cx - 1 + k, y, B[4]); px(g, cx + k, y + 1, B[4]); }
  });
}
function makeKawah(v) {
  return sprite(26, 14, 13, 8, (g, cx, cy, glows) => {
    ellipseFill(g, cx, cy, 10 - v, 4.2 - v * 0.4, (x, y, u, w) => px(g, x, y, u * u + w * w > 0.62 ? '#4a323f' : w < -0.2 ? '#ffd36b' : '#ff8a3d'));
    px(g, cx - 2, cy - 1, '#fff3b0'); px(g, cx + 3, cy, '#fff3b0');
    for (const [dx, dy] of [[-9, -2], [8, 1], [-4, 3]]) { px(g, cx + dx, cy + dy, '#664650'); px(g, cx + dx + 1, cy + dy, '#86605a'); }
    glows.push({ x: 0, y: 0, r: 13, col: 'rgba(255,140,60,0.75)', core: '#ffd36b' });
  }, { outline: false });
}

// ---------------------------------------------------------------------
// Empat penguasa pulau liar (menghadap kanan; versi kiri dibalik)
// ---------------------------------------------------------------------
const API = ['#fff3b0', '#ffd36b', '#ff8a3d', '#e8553a'];
function makeSalamander(f) { // 0,1 jalan · 2 menyembur
  const S = ['#ffd9a0', '#ffa860', '#f0703a', '#c8443a', '#8a2a3a'];
  return sprite(58, 38, 27, 33, (g, cx, cy, glows) => {
    const by = cy - 9, step = f === 1 ? 1 : -1;
    const shade = v => v < -0.55 ? S[1] : v < 0.2 ? S[2] : v < 0.6 ? S[3] : S[0];
    const leg = (x, dx, col) => { for (let y = by + 2; y < cy; y++) { const xx = Math.round(x + dx * (y - by - 2) / (cy - by - 2)); rect(g, xx - 1, y, 3, 1, col); } rect(g, x + dx - 2, cy - 1, 5, 1, col); };
    leg(cx - 4, -step, S[4]); leg(cx + 10, step, S[4]); // kaki jauh
    for (let t = 0; t <= 1; t += 0.015) { // ekor
      const x = Math.round(cx - 9 - t * 17), y = by + 1 + t * 5 - (t > 0.72 ? (t - 0.72) * 20 : 0), w = 3.6 * (1 - t) + 0.7;
      for (let k = Math.floor(-w); k <= Math.ceil(w); k++) if (Math.abs(k) <= w) px(g, x, Math.round(y + k), shade(k / w));
    }
    ellipseFill(g, cx + 1, by, 12.5, 5.6, (x, y, u, v) => {
      let col = shade(v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.25);
      if (v < 0.2 && v > -0.75 && (x - cx + 40) % 5 === 0) col = S[3];
      px(g, x, y, col);
    });
    const hy = by - 2 - (f === 2 ? 1 : 0);
    ellipseFill(g, cx + 16, hy, 7.5, 4.6, (x, y, u, v) => px(g, x, y, shade(v)));
    if (f === 2) { // rahang terbuka
      fillPoly(g, [[cx + 12, hy + 2], [cx + 24, hy + 1], [cx + 24, hy + 3], [cx + 12, hy + 3]], API[1]);
      rect(g, cx + 19, hy + 1, 5, 2, API[0]);
      fillPoly(g, [[cx + 10, hy + 4], [cx + 22, hy + 4], [cx + 21, hy + 7], [cx + 11, hy + 6]], S[3]);
      glows.push({ x: 22, y: hy + 2 - cy, r: 12, col: 'rgba(255,170,70,0.95)', core: API[0] });
    } else rect(g, cx + 14, hy + 2, 8, 1, S[4]);
    px(g, cx + 22, hy - 1, S[4]);
    rect(g, cx + 17, hy - 2, 2, 2, '#fff27a'); px(g, cx + 18, hy - 1, C.ol);
    glows.push({ x: 18, y: hy - 2 - cy, r: 5, col: 'rgba(255,240,120,0.9)' });
    leg(cx - 7, step, S[3]); leg(cx + 7, -step, S[3]); // kaki dekat
    for (let x = cx - 9; x <= cx + 11; x += 3) { // nyala di punggung
      const u = (x - cx - 1) / 12.5, ty = Math.round(by - 5.6 * Math.sqrt(Math.max(0, 1 - u * u))), h = 3 + Math.round(4 * hash(x + f * 7, 5)) + (Math.abs(u) < 0.4 ? 2 : 0);
      for (let t = 0; t < h; t++) {
        const col = t < 1 ? API[3] : t < h * 0.45 ? API[2] : t < h - 1 ? API[1] : API[0];
        px(g, x + (t > h / 2 ? (f === 1 ? 1 : 0) : 0), ty - t, col); if (t < h * 0.5) px(g, x + 1, ty - t, API[2]);
      }
      if ((x - cx) % 6 === 0) glows.push({ x: x - cx, y: ty - h - cy, r: 6, col: 'rgba(255,160,70,0.8)' });
    }
  });
}
function makeSerigala(f) { // 0,1 lari · 2 merunduk
  const W = ['#ffffff', '#dcecff', '#a9c8ec', '#6f8fc0', '#4a6396'], I = ['#e8fdff', '#9fe6ff', '#4fb8e8'];
  return sprite(54, 42, 26, 37, (g, cx, cy, glows) => {
    const by = cy - 11 + (f === 2 ? 2 : 0), spread = f === 0 ? 3 : f === 1 ? -2 : 1;
    const shade = v => v < -0.45 ? W[0] : v < 0.15 ? W[1] : v < 0.6 ? W[2] : W[3];
    const leg = (x, dx, col) => { for (let y = by + 2; y < cy; y++) { const xx = Math.round(x + dx * (y - by - 2) / (cy - by - 2)); rect(g, xx, y, 2, 1, col); } rect(g, x + dx - 1, cy - 1, 4, 1, col); };
    leg(cx - 5, -spread, W[3]); leg(cx + 9, spread, W[3]);
    for (let t = 0; t <= 1; t += 0.02) { // ekor lebat
      const x = Math.round(cx - 10 - 9 * t), y = Math.round(by - 1 - 5 * t + (t > 0.7 ? (t - 0.7) * 6 : 0)), w = 2.6 - t * 0.8;
      for (let k = Math.floor(-w); k <= Math.ceil(w); k++) if (Math.abs(k) <= w) px(g, x, y + k, t > 0.8 ? W[0] : shade(k / w));
    }
    ellipseFill(g, cx - 1, by, 11.5, 5.2, (x, y, u, v) => px(g, x, y, shade(v + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.3)));
    ellipseFill(g, cx + 8, by - 3, 5, 6, (x, y, u, v) => px(g, x, y, shade(v * 0.8 - 0.1)));
    const hy = by - 8;
    ellipseFill(g, cx + 12, hy, 5, 4, (x, y, u, v) => px(g, x, y, shade(v)));
    fillPoly(g, [[cx + 14, hy - 1], [cx + 21, hy + 1], [cx + 20, hy + 3], [cx + 14, hy + 3]], W[1]);
    rect(g, cx + 15, hy + 3, 5, 1, W[3]); px(g, cx + 21, hy + 1, '#2a3a5a');
    fillPoly(g, [[cx + 8, hy - 2], [cx + 9, hy - 8], [cx + 12, hy - 3]], W[2]); px(g, cx + 9, hy - 5, I[1]);
    fillPoly(g, [[cx + 11, hy - 3], [cx + 14, hy - 8], [cx + 15, hy - 2]], W[1]); px(g, cx + 13, hy - 5, I[1]);
    rect(g, cx + 14, hy - 1, 2, 1, '#7ff5ff');
    glows.push({ x: 15, y: hy - 1 - cy, r: 5, col: 'rgba(127,245,255,0.95)' });
    if (f === 2) for (const [dx, dy] of [[23, 2], [25, 0], [24, 4]]) px(g, cx + dx, hy + dy, I[1]);
    leg(cx - 8, spread, W[2]); leg(cx + 6, -spread, W[2]);
    ellipseFill(g, cx - 7, by + 2, 3.5, 3, (x, y, u, v) => px(g, x, y, shade(v * 0.7 + 0.1)));
    ellipseFill(g, cx + 6, by + 2, 3, 2.5, (x, y, u, v) => px(g, x, y, shade(v * 0.7)));
    [[-7, 5], [-2, 8], [3, 6]].forEach(([dx, h0], k) => { // duri es di punggung
      const u = (dx + 1) / 11.5, ty = Math.round(by - 5.2 * Math.sqrt(Math.max(0, 1 - u * u))) + 1, h = h0 + (f === 1 && k === 1 ? 1 : 0);
      for (let t = 0; t < h; t++) {
        const w = Math.round((1 - t / h) * 1.6), x = cx + dx - Math.round(t * 0.45);
        for (let i = -w; i <= w; i++) px(g, x + i, ty - t, i < 0 ? I[0] : i === 0 ? I[1] : I[2]);
      }
      glows.push({ x: dx - Math.round(h * 0.45), y: ty - h - cy, r: 6, col: 'rgba(150,235,255,0.8)' });
    });
  });
}
function makeElang(f) { // 0 sayap naik · 1 sayap turun
  const E = ['#e4ebff', '#c7d3f0', '#6d80b0', '#4b5f8a', '#33416b', '#232c4f'], Y = ['#fffbd0', '#fff27a', '#f5c542'];
  return sprite(66, 42, 33, 21, (g, cx, cy, glows) => {
    const tip = f === 0 ? -15 : 6;
    for (const s of [-1, 1]) {
      const L = t => [cx + s * (3 + 25 * t), cy - 4 + (tip + 4) * t - Math.sin(t * Math.PI) * 3];
      const Tr = t => [cx + s * (4 + 21 * t), cy + 5 + (tip + 2) * t];
      const poly = []; for (let t = 0; t <= 1.001; t += 0.1) poly.push(L(t)); for (let t = 1; t >= -0.001; t -= 0.1) poly.push(Tr(t));
      fillPoly(g, poly, E[3]);
      for (let t = 0.05; t <= 1; t += 0.01) { const [x, y] = L(t); px(g, Math.round(x), Math.round(y), E[2]); px(g, Math.round(x), Math.round(y) + 1, E[2]); }
      for (let k = 0; k < 4; k++) { // bulu primer
        const t = 0.55 + k * 0.13, [x0, y0] = L(t), [x1, y1] = Tr(Math.min(1, t + 0.05));
        for (let q = 0.35; q <= 1; q += 0.1) px(g, Math.round(x0 + (x1 - x0) * q), Math.round(y0 + (y1 - y0) * q), E[5]);
      }
      let zz = 0; // garis petir di sayap
      for (let t = 0.12; t <= 0.8; t += 0.035) {
        const [x0, y0] = L(t), [x1, y1] = Tr(t), zig = (Math.floor(t * 28) % 2 ? 1 : -1) * 1.2;
        const x = Math.round(x0 + (x1 - x0) * 0.5), y = Math.round(y0 + (y1 - y0) * 0.5 + zig);
        px(g, x, y, Y[1]); if (++zz % 6 === 0) glows.push({ x: x - cx, y: y - cy, r: 5, col: 'rgba(255,240,120,0.8)' });
      }
    }
    ellipseFill(g, cx, cy + 1, 5, 8, (x, y, u, v) => { let col = Math.abs(u) < 0.5 ? E[1] : u < 0 ? E[2] : E[3]; if (Math.abs(u) < 0.5 && (y & 3) === 0) col = E[2]; px(g, x, y, col); });
    fillPoly(g, [[cx - 3, cy + 7], [cx + 3, cy + 7], [cx + 6, cy + 14], [cx - 6, cy + 14]], E[4]); rect(g, cx - 5, cy + 12, 11, 1, Y[1]);
    for (const dx of [-2, 2]) { px(g, cx + dx, cy + 9, Y[2]); px(g, cx + dx, cy + 10, Y[2]); }
    disc(g, cx + 1, cy - 8, 4, E[3]); disc(g, cx, cy - 9, 2, E[2]); px(g, cx + 3, cy - 6, E[0]); px(g, cx + 4, cy - 7, E[0]);
    px(g, cx + 3, cy - 9, Y[1]); px(g, cx + 4, cy - 9, E[5]);
    fillPoly(g, [[cx + 4, cy - 9], [cx + 9, cy - 7], [cx + 5, cy - 5]], Y[2]); px(g, cx + 8, cy - 7, '#a86a20');
    for (let k = 0; k < 3; k++) { px(g, cx - 1 - k, cy - 12 - k, Y[1]); px(g, cx - k, cy - 12 - k, Y[0]); }
    glows.push({ x: 3, y: -9, r: 5, col: 'rgba(255,240,120,0.95)' }, { x: -3, y: -14, r: 7, col: 'rgba(255,240,140,0.8)' });
  });
}
function makeGolem(f) { // 0,1 jalan · 2 angkat tangan
  const G = ['#e2d0b0', '#b39878', '#86705a', '#5e4c40', '#3e3230'], M = ['#a6e08a', '#6fae6a'], R = ['#fff3b0', '#ffd36b', '#f5a340'];
  return sprite(52, 64, 26, 59, (g, cx, cy, glows) => {
    const blok = (x0, y0, w, h, seed, gelap) => {
      for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
        if ((x === x0 || x === x0 + w - 1) && (y === y0 || y === y0 + h - 1)) continue; // sudut membulat
        const u = (x - x0) / Math.max(1, w - 1), v = (y - y0) / Math.max(1, h - 1);
        let col = u < 0.25 ? G[1] : u < 0.72 ? G[2] : G[3];
        if (v < 0.12) col = G[0]; else if (v > 0.88) col = G[3];
        if (gelap && col !== G[3]) col = col === G[0] ? G[1] : col === G[1] ? G[2] : G[3];
        if (hash(x * 3 + seed, y * 5) > 0.91) col = G[4];
        px(g, x, y, col);
      }
    };
    const up = f === 1 ? 2 : 0, up2 = f === 0 ? 2 : 0, lift = f === 2;
    blok(cx + 3, cy - 13 - up2, 7, 13, 3, true); blok(cx - 9, cy - 13 - up, 7, 13, 1);
    blok(cx - 11, cy - 18, 22, 6, 5);
    for (let y = cy - 38; y < cy - 17; y++) { // badan, bahu lebar
      const t = (y - (cy - 38)) / 21, hw = Math.round(13 - t * 3.5);
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / hw; let col = u < -0.5 ? G[1] : u < 0.45 ? G[2] : G[3];
        if (y < cy - 36) col = hash(x, y) > 0.45 ? M[(x + y) & 1] : G[0];
        if (hash(x * 7, y * 3 + 11) > 0.93) col = G[4];
        px(g, x, y, col);
      }
    }
    for (const [x0, y0, len] of [[cx - 8, cy - 33, 6], [cx + 6, cy - 30, 5], [cx - 3, cy - 22, 4]]) for (let k = 0; k < len; k++) px(g, x0 + (k >> 1) * (x0 < cx ? 1 : -1), y0 + k, G[4]);
    fillPoly(g, [[cx, cy - 32], [cx + 4, cy - 28], [cx, cy - 24], [cx - 4, cy - 28]], R[2]);
    fillPoly(g, [[cx, cy - 31], [cx + 2.5, cy - 28], [cx, cy - 25], [cx - 2.5, cy - 28]], R[1]); px(g, cx, cy - 28, R[0]);
    glows.push({ x: 0, y: -28, r: 11, col: 'rgba(255,200,100,0.9)', core: R[0] });
    blok(cx - 5, cy - 45, 11, 9, 9);
    for (let x = cx - 4; x <= cx + 4; x++) if (hash(x, 3) > 0.35) px(g, x, cy - 45, M[x & 1]);
    rect(g, cx - 3, cy - 41, 2, 1, R[1]); rect(g, cx + 2, cy - 41, 2, 1, R[1]);
    glows.push({ x: -2, y: -41, r: 4, col: 'rgba(255,210,110,0.95)' }, { x: 3, y: -41, r: 4, col: 'rgba(255,210,110,0.95)' });
    for (const s of [-1, 1]) {
      const ax = s < 0 ? cx - 19 : cx + 12;
      if (!lift) {
        blok(ax, cy - 37, 7, 13, 13 + s, s > 0); blok(ax - 1, cy - 25, 9, 9, 17 + s, s > 0);
        px(g, ax + 3, cy - 31, R[2]); px(g, ax + 3, cy - 30, R[1]);
      } else {
        blok(ax + s * -1, cy - 52, 7, 16, 13 + s, s > 0); blok(ax + s * -1 - 1, cy - 58, 9, 8, 17 + s, s > 0);
        px(g, ax + s * -1 + 3, cy - 46, R[1]);
        glows.push({ x: ax + s * -1 + 3 - cx, y: -46, r: 5, col: 'rgba(255,200,100,0.8)' });
      }
    }
  });
}

// ---------------------------------------------------------------------
// Ikon skill Cermin Jiwa
// ---------------------------------------------------------------------
function makeIconJiwa(kind) {
  return sprite(22, 22, 11, 11, (g, cx, cy) => {
    if (kind === 'api') {
      const flame = (s, col) => { const p = []; for (let a = 0; a <= Math.PI * 2; a += 0.2) { const r = s * (1 - 0.55 * Math.sin(a / 2) ** 6); p.push([cx + Math.sin(a) * r * 0.75, cy + 3 - Math.cos(a) * r + (Math.cos(a) > 0 ? -s * 0.45 * Math.cos(a) : 0)]); } fillPoly(g, p, col); };
      flame(9, API[3]); flame(7, API[2]); flame(4.5, API[1]); disc(g, cx, cy + 4, 2, API[0]);
    } else if (kind === 'es') {
      for (let t = 0; t <= 1; t += 0.04) { const x = Math.round(cx - 8 + 12 * t), y = Math.round(cy + 8 - 12 * t); px(g, x, y, '#a9c8ec'); px(g, x + 1, y, '#6f8fc0'); }
      fillPoly(g, [[cx + 9, cy - 9], [cx + 6, cy + 1], [cx + 3, cy - 2], [cx - 1, cy - 6]], '#4fb8e8');
      fillPoly(g, [[cx + 9, cy - 9], [cx + 4, cy - 1], [cx + 2, cy - 4], [cx - 1, cy - 6]], '#9fe6ff');
      px(g, cx + 6, cy - 6, '#ffffff'); px(g, cx + 5, cy - 5, '#e8fdff');
      for (const [x, y] of [[cx - 7, cy - 5], [cx + 7, cy + 6]]) { px(g, x, y, '#e8fdff'); px(g, x - 1, y, '#9fe6ff'); px(g, x + 1, y, '#9fe6ff'); px(g, x, y - 1, '#9fe6ff'); px(g, x, y + 1, '#9fe6ff'); }
    } else if (kind === 'petir') {
      fillPoly(g, [[cx + 2, cy - 10], [cx - 6, cy + 1], [cx - 1, cy + 1], [cx - 4, cy + 10], [cx + 6, cy - 2], [cx + 1, cy - 2], [cx + 5, cy - 10]], '#f5c542');
      fillPoly(g, [[cx + 2, cy - 9], [cx - 4, cy], [cx, cy], [cx - 2, cy + 6], [cx + 4, cy - 1], [cx, cy - 1], [cx + 4, cy - 9]], '#fff27a');
      px(g, cx + 1, cy - 6, '#ffffff'); px(g, cx - 1, cy + 3, '#fffbd0');
    } else if (kind === 'batu') {
      const p = [[cx - 8, cy - 2], [cx - 4, cy - 8], [cx + 4, cy - 8], [cx + 8, cy - 2], [cx + 6, cy + 7], [cx - 6, cy + 7]];
      fillPoly(g, p, '#86705a'); fillPoly(g, [[cx - 8, cy - 2], [cx - 4, cy - 8], [cx + 1, cy - 8], [cx - 1, cy + 7], [cx - 6, cy + 7]], '#b39878');
      rect(g, cx - 4, cy - 8, 8, 1, '#e2d0b0');
      for (let k = 0; k < 5; k++) px(g, cx + 3 - (k >> 1), cy - 6 + k, '#3e3230');
      fillPoly(g, [[cx, cy - 2], [cx + 3, cy + 1], [cx, cy + 4], [cx - 3, cy + 1]], '#ffd36b'); px(g, cx, cy + 1, '#fff3b0');
    } else if (kind === 'kabut') {
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, x = Math.round(cx + Math.cos(a) * 7), y = Math.round(cy + Math.sin(a) * 7); rect(g, x - 1, y - 1, 3, 3, k % 2 ? '#ff6fd8' : '#9580dc'); px(g, x, y, '#ffd0f4'); }
      disc(g, cx, cy, 3.5, '#6c55ba'); disc(g, cx - 1, cy - 1, 2, '#9580dc'); px(g, cx - 1, cy - 1, '#ffffff');
    } else if (kind === 'cermin') {
      ellipseFill(g, cx, cy, 7, 9, (x, y, u, v) => px(g, x, y, u * u + v * v > 0.62 ? (u < 0 ? C.y2 : C.y3) : (u + v < -0.3 ? C.k1 : u + v < 0.5 ? C.k2 : C.k3)));
      for (let k = 0; k < 4; k++) px(g, cx - 3 + k, cy - 4 + k, '#ffffff');
      rect(g, cx - 1, cy + 9, 3, 2, C.y3); px(g, cx, cy - 10, C.y1);
      for (const [x, y] of [[cx + 7, cy - 8], [cx - 8, cy + 5]]) { px(g, x, y, '#ffffff'); px(g, x - 1, y, C.k2); px(g, x + 1, y, C.k2); px(g, x, y - 1, C.k2); px(g, x, y + 1, C.k2); }
    }
  });
}

// ---------------------------------------------------------------------
// Bangun semua sprite pulau liar
// ---------------------------------------------------------------------
const SPR4 = (() => {
  const o = {}, W = s => tinted(s, '#ffffff');
  const both = arr => ({ R: arr, L: arr.map(flipSprite) });
  o.salamander = both([0, 1, 2].map(makeSalamander));
  o.serigala = both([0, 1, 2].map(makeSerigala));
  o.elang = both([0, 1].map(makeElang));
  o.golem = both([0, 1, 2].map(makeGolem));
  for (const k of ['salamander', 'serigala', 'elang', 'golem']) for (const s of [...o[k].R, ...o[k].L]) SPR2.white.set(s, W(s));
  o.liar = {};
  for (const [b, aturan] of Object.entries(WARNA_LIAR)) {
    const fn = geser(aturan); o.liar[b] = {};
    for (const t of ['slime', 'bat', 'eye']) o.liar[b][t] = SPR2[t].map(s => { const r = recolor(s, fn); SPR2.white.set(r, SPR2.white.get(s)); return r; });
  }
  // dekor (dimasukkan ke SPR2 agar decorSprite() bisa memakainya)
  const kr = makeKristalBesar(0), bt = [0, 1, 2].map(makeBatu), pl = [0, 1, 2].map(makePilar);
  const ROCK = [228, 290], MOSS = [80, 170];
  SPR2.kristalApi = [recolor(kr, geser([{ dari: [165, 215], h: -165, l: 0.92 }, { dari: ROCK, h: 100, s: 0.5, l: 0.7 }])),
    recolor(makeKristalBesar(1), geser([{ dari: [290, 345], h: 70 }, { dari: ROCK, h: 100, s: 0.5, l: 0.7 }]))];
  SPR2.batuBara = bt.map(s => recolor(s, geser([{ dari: ROCK, h: 105, s: 0.45, l: 0.62 }, { dari: MOSS, h: -95, s: 1, l: 1.1 }])));
  SPR2.kawah = [0, 1].map(makeKawah);
  SPR2.kristalEs = [recolor(kr, geser([{ dari: [165, 215], s: 0.7, l: 1.08 }, { dari: ROCK, h: -45, s: 0.35, l: 1.4 }]))];
  SPR2.batuSalju = bt.map(s => recolor(s, geser([{ dari: ROCK, h: -40, s: 0.45, l: 1.12 }, { dari: MOSS, h: 90, s: 0.15, l: 1.35 }])));
  SPR2.pohonBeku = [0, 1].map(makePohonBeku);
  SPR2.pilarBadai = pl.map(s => recolor(s, geser([{ dari: [20, 65], h: 172, s: 0.5, l: 0.9 }])));
  SPR2.batuBadai = bt.map(s => recolor(s, geser([{ dari: ROCK, h: -30, s: 0.55 }])));
  SPR2.tiangBatu = [0, 1, 2].map(makeTiangBatu);
  SPR2.batuMerah = bt.map(s => recolor(s, geser([{ dari: ROCK, h: 130, s: 0.55 }, { dari: MOSS, h: -85, s: 0.6 }])));
  return o;
})();
const ICON3 = {}; for (const k of ['api', 'es', 'petir', 'batu', 'kabut', 'cermin']) ICON3[k] = makeIconJiwa(k).c.toDataURL();
