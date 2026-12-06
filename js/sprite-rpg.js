'use strict';
// Sprite RPG: tanah per bioma, dekor pulau, pahlawan, musuh kabut, paus agung, ikon & potret.
// Semua dibuat pixel demi pixel di kode.

// ---------------------------------------------------------------------
// Alat tambahan
// ---------------------------------------------------------------------
function tinted(s, col) {
  const { c, g } = mk(s.c.width, s.c.height);
  g.drawImage(s.c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
  return { ...s, c };
}
function fillPoly(g, pts, col) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++)
    for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
      const X = x + 0.5, Y = y + 0.5; let inside = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > Y) !== (yj > Y) && X < (xj - xi) * (Y - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (inside) px(g, x, y, col);
    }
}
function starPts(cx, cy, R, r, rot = -Math.PI / 2) {
  const p = [];
  for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, q = i % 2 ? r : R; p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q]); }
  return p;
}
function ellipseFill(g, cx, cy, rx, ry, fn) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
      if (u * u + v * v <= 1) fn(x, y, u, v);
    }
}

// ---------------------------------------------------------------------
// Tanah & tepi per bioma
// ---------------------------------------------------------------------
const BIOMA = {
  jamur: { g1: '#c9f7d6', g2: '#8bdcb0', g3: '#5ab694', g4: '#3b8c79', d1: C.d1, d2: C.d2, d3: C.d3, r2: C.r2, r3: C.r3, r4: C.r4, speck: 'jamur', seed: 3 },
  kristal: { g1: '#f6f4ff', g2: '#d6d1f9', g3: '#aba4e4', g4: '#867dc9', d1: '#a497d0', d2: '#7f71b6', d3: '#5d5196', r2: C.r2, r3: C.r3, r4: C.r4, speck: 'kristal', seed: 5 },
  reruntuhan: { g1: '#fff5d6', g2: '#f1dcaa', g3: '#d5b67d', g4: '#a9885b', d1: C.d1, d2: C.d2, d3: C.d3, r2: C.r2, r3: C.r3, r4: C.r4, speck: 'slab', seed: 7 },
  sarang: { g1: '#ab9fd4', g2: '#8577b3', g3: '#645893', g4: '#4a4072', d1: '#6e5d8e', d2: '#544672', d3: '#3d3257', r2: C.r3, r3: C.r4, r4: '#2c2550', speck: 'sarang', seed: 9 },
  // pulau liar (wilayah para penguasa)
  bara: { g1: '#b98a76', g2: '#86605a', g3: '#664650', g4: '#4a323f', d1: '#7c4a3e', d2: '#5e3434', d3: '#41242b', r2: '#5a3a3e', r3: '#432a31', r4: '#2d1c24', speck: 'lava', seed: 13 },
  beku: { g1: '#ffffff', g2: '#e4f1ff', g3: '#b9d4f0', g4: '#8cafd6', d1: '#a8c2e0', d2: '#7d9cc4', d3: '#5874a0', r2: '#6d86ad', r3: '#52699a', r4: '#3a4c7a', speck: 'salju', seed: 15 },
  badai: { g1: '#c4e4d8', g2: '#8cb6ae', g3: '#66918e', g4: '#486c70', d1: '#6f7f90', d2: '#566578', d3: '#3e4a5e', r2: C.r2, r3: C.r3, r4: C.r4, speck: 'badai', seed: 17 },
  ngarai: { g1: '#ffd8ae', g2: '#e9a878', g3: '#c88058', g4: '#9a5c3e', d1: '#b0704c', d2: '#8c5238', d3: '#663a28', r2: '#7a4a35', r3: '#5e3828', r4: '#43271d', speck: 'kerikil', seed: 19 },
};
function makeTopP(v, P) {
  return sprite(34, 18, 17, 9, (g, cx, cy) => {
    diamond(g, cx, cy, 16, null, (x, y0, y1, i) => {
      for (let y = y0; y <= y1; y++) {
        const h = hash(x * 7 + v * 131 + P.seed, y * 13 + v);
        let col = P.g2;
        if (P.speck === 'slab') {
          const dx = x - cx, dy = y - (cy - 8), U = (dx / 16 + dy / 8) / 2, W = (dy / 8 - dx / 16) / 2;
          const a = U * 2 + (Math.floor(W * 2) % 2) * 0.5, b = W * 2, fa = a - Math.floor(a), fb = b - Math.floor(b);
          col = (fa < 0.07 || fb < 0.09) ? P.g3 : (hash(Math.floor(a) + v * 5, Math.floor(b) + P.seed) > 0.55 ? P.g1 : P.g2);
          if ((fa < 0.07 || fb < 0.09) && h > 0.8) col = C.g3;
        } else if (y === y0 && i < 16) col = P.g1;
        else if (h > 0.93) col = P.g3; else if (h < 0.05) col = P.g1;
        px(g, x, y, col);
      }
    });
    const at = (u, w) => [Math.round(cx + (u - w) * 16), Math.round(cy - 8 + (u + w) * 8)];
    for (let k = 0; k < 4; k++) {
      const [x, y] = at(0.2 + 0.6 * hash(v * 9 + k, 1 + P.seed), 0.2 + 0.6 * hash(v * 9 + k, 2 + P.seed)), r = hash(v + P.seed, k);
      if (P.speck === 'jamur') {
        if (r > 0.45) { px(g, x, y, C.w1); const cc = C.cap[(v + k) % 3][1]; px(g, x, y - 1, cc); px(g, x - 1, y - 1, cc); px(g, x + 1, y - 1, cc); }
        else { px(g, x, y, P.g3); px(g, x - 1, y - 1, P.g3); px(g, x + 1, y - 1, P.g3); }
      } else if (P.speck === 'kristal') {
        const pink = (v + k) % 3 === 0; px(g, x, y, pink ? C.kp2 : C.k2); px(g, x, y - 1, pink ? C.kp1 : C.k1);
      } else if (P.speck === 'sarang') {
        px(g, x, y, r > 0.5 ? '#ff6fd8' : P.g4); if (r > 0.5) px(g, x, y + 1, P.g4);
      } else if (P.speck === 'lava') {
        if (r > 0.5) { px(g, x, y, '#ff8a3d'); px(g, x + 1, y, '#ffd36b'); px(g, x - 1, y + 1, '#e8553a'); }
        else { px(g, x, y, P.g4); px(g, x + 1, y, P.g3); }
      } else if (P.speck === 'salju') {
        if (r > 0.55) { px(g, x, y, '#9fe6ff'); px(g, x, y - 1, '#ffffff'); } else { px(g, x, y, P.g3); px(g, x + 1, y, P.g3); }
      } else if (P.speck === 'badai') {
        if (r > 0.6) { px(g, x, y, '#fff27a'); px(g, x + 1, y - 1, '#fff27a'); px(g, x, y - 2, '#fffbd0'); }
        else { px(g, x, y, P.g4); px(g, x - 1, y - 1, P.g3); px(g, x + 1, y - 1, P.g3); }
      } else if (P.speck === 'kerikil') {
        px(g, x, y, P.g4); px(g, x + 1, y, r > 0.5 ? P.g1 : P.g3); if (r > 0.7) px(g, x - 2, y + 1, P.g4);
      } else if (r > 0.6) { px(g, x, y, C.g3); px(g, x - 1, y - 1, C.g3); px(g, x + 1, y - 1, C.g2); }
    }
  }, { outline: false });
}
function makeEdgeP(side, v, P) {
  return sprite(34, 34, 17, 9, (g, cx, cy) => {
    const spikes = [0, 1, 2].map(k => ({ c: 1 + 14 * hash(v * 5 + k + P.seed, side === 'L' ? 3 : 4), h: 3 + 7 * hash(v * 5 + k, 9 + P.seed), w: 2 + 3 * hash(k, v + 11) }));
    for (let i = 0; i < 16; i++) {
      const x = side === 'L' ? cx - 16 + i : cx + i;
      const yb = side === 'L' ? cy + 7 - ((15 - i) >> 1) : cy + 7 - (i >> 1);
      const R = side === 'R';
      px(g, x, yb + 1, R ? P.g4 : P.g3);
      px(g, x, yb + 2, hash(x + v * 17, 3 + P.seed) > 0.45 ? P.g4 : (R ? P.d2 : P.d1));
      for (let y = yb + 3; y <= yb + 7; y++) {
        const deep = y > yb + 4 || (y === yb + 4 && ((x + y) & 1));
        let col = R ? (deep ? P.d3 : P.d2) : (deep ? P.d2 : P.d1);
        if (hash(x * 3 + v, y + P.seed) > 0.93) col = R ? P.r3 : P.r2;
        px(g, x, y, col);
      }
      let L = 0;
      for (const s of spikes) L = Math.max(L, Math.round(s.h * (1 - Math.abs(i - s.c) / s.w)));
      for (let y = yb + 8; y < yb + 8 + L; y++) px(g, x, y, y === yb + 7 + L ? P.r4 : (R ? P.r3 : P.r2));
    }
  }, { outline: false });
}
const KABUT_TINT = 'rgba(34,16,58,0.5)';
const SPRB = {};
for (const [id, P] of Object.entries(BIOMA)) {
  const top = [0, 1, 2, 3].map(v => makeTopP(v, P)), eL = [0, 1, 2].map(v => makeEdgeP('L', v, P)), eR = [0, 1, 2].map(v => makeEdgeP('R', v, P));
  const K = s => tinted(s, KABUT_TINT);
  SPRB[id] = { top, eL, eR, topK: top.map(K), eLK: eL.map(K), eRK: eR.map(K) };
}
// Jembatan awan
function makeAwanTop(v) {
  return sprite(38, 22, 19, 10, (g, cx, cy) => {
    for (let y = cy - 10; y <= cy + 10; y++) for (let x = cx - 18; x <= cx + 18; x++) {
      const dx = (x + 0.5 - cx) / 16, dy = (y + 0.5 - cy) / 8, n = Math.abs(dx) + Math.abs(dy);
      const bump = 0.09 * Math.sin(x * 1.1 + v * 2) + 0.07 * Math.sin(y * 1.9 + v);
      if (n > 0.97 + bump) continue;
      const t = (dy + 1) / 2 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.25;
      px(g, x, y, n > 0.86 + bump ? '#cfd5f5' : t < 0.38 ? '#ffffff' : t < 0.68 ? '#f0f2ff' : '#dfe3fb');
    }
  }, { outline: false });
}

// ---------------------------------------------------------------------
// Dekor pulau
// ---------------------------------------------------------------------
function makeJamurBesar(v) {
  const cap = C.cap[v];
  return sprite(42, 56, 21, 50, (g, cx, cy, glows) => {
    for (let y = cy - 24; y <= cy; y++) {
      const off = Math.round(Math.sin((cy - y) / 9) * 1.5), w = y > cy - 3 ? 4 : 3;
      for (let dx = -w; dx < w; dx++) px(g, cx + dx + off, y, dx < -1 ? C.w1 : dx < 1 ? C.w2 : C.w3);
    }
    for (let k = 0; k < 3; k++) px(g, cx - 1 + k, cy - 8 - k * 5, C.w3);
    const ccy = cy - 26;
    for (let dx = -16; dx < 16; dx++) {
      const u = (dx + 0.5) / 16, k = Math.sqrt(1 - u * u);
      const yt = Math.round(ccy - 12 * k), yb = Math.round(ccy + 4 * k);
      for (let y = yt; y <= yb; y++) {
        let col = pick3(u, cap[0], cap[1], cap[2], -0.5, 0.4);
        if (y >= yb - 1) col = cap[2];
        else if (y <= yt + 1 && u > -0.75 && u < 0.1) col = cap[0];
        px(g, cx + dx, y, col);
      }
      if (Math.abs(u) < 0.8) px(g, cx + dx, yb + 1, (dx & 1) ? C.w3 : C.w2); // insang
    }
    for (const [sx, sy, r] of [[-8, -6, 2.2], [1, -10, 2.6], [9, -5, 1.8], [-2, -3, 1.4], [-12, -1, 1.2], [6, -1, 1.1]]) {
      disc(g, cx + sx, ccy + sy, r, C.m1);
      glows.push({ x: sx, y: ccy + sy - cy, r: 6 + r * 2, col: 'rgba(200,240,255,0.7)', core: C.m1 });
    }
  });
}
function makeJamurKecil(v) {
  return sprite(22, 14, 11, 10, (g, cx, cy, glows) => {
    [[-5, 0, 3], [1, 2, 4], [5, -1, 2.5]].forEach(([dx, dy, h], k) => {
      const cc = C.cap[(v + k) % 3];
      vline(g, cx + dx, cy + dy - h, cy + dy, C.w2);
      for (let i = -2; i <= 2; i++) px(g, cx + dx + i, cy + dy - h - 1, i < 0 ? cc[0] : i === 0 ? cc[1] : cc[2]);
      for (let i = -1; i <= 1; i++) px(g, cx + dx + i, cy + dy - h - 2, cc[0]);
      px(g, cx + dx, cy + dy - h - 1, C.m1);
      glows.push({ x: dx, y: dy - h - 1, r: 4, col: 'rgba(255,220,240,0.6)' });
    });
  });
}
function makeKristalBesar(v, dark) {
  const cols = dark ? ['#9a82e0', '#6a54a8', '#3e3068'] : v === 1 ? [C.kp1, C.kp2, C.kp3] : [C.k1, C.k2, C.k3];
  const glowCol = dark ? 'rgba(255,90,210,0.85)' : v === 1 ? 'rgba(255,150,230,0.8)' : 'rgba(120,240,255,0.8)';
  return sprite(32, 40, 16, 34, (g, cx, cy, glows) => {
    ellipseFill(g, cx, cy - 1, 9, 3.5, (x, y, u) => px(g, x, y, u < -0.2 ? C.r2 : u < 0.4 ? C.r3 : C.r4));
    const shafts = [[-6, 14, 2, -1.2], [5, 12, 2, 1.4], [0, 24, 3, 0], [3, 8, 2, 0.6], [-3, 9, 2, -0.5]];
    for (const [dx, h, w, lean] of shafts) {
      for (let t = 0; t < h; t++) {
        const xm = cx + dx + Math.round(lean * t / h * 3), ww = t > h - w - 2 ? Math.max(0, w - (t - (h - w - 2))) : w;
        for (let i = -ww; i <= ww; i++) {
          let col = i < 0 ? cols[0] : i === 0 && ww > 0 ? cols[1] : cols[2];
          if (dark && i === 0 && t % 5 === 2) col = '#ff6fd8';
          px(g, xm + i, cy - 2 - t, col);
        }
      }
      glows.push({ x: dx + lean * 2, y: -2 - h * 0.6, r: 7 + h * 0.3, col: glowCol });
    }
  });
}
function makePilar(v) {
  const S = ['#fff4d6', '#ead39f', '#c8a873', '#9c7d52'];
  const H = [28, 18, 9][v];
  return sprite(24, 46, 12, 41, (g, cx, cy, glows) => {
    isoBox(g, cx, cy - 1, 7, 3, S[1], S[2], S[3]);
    for (let dx = -4; dx < 4; dx++) {
      const top = cy - 4 - H + Math.round(hash(dx, v + 40) * (v === 0 ? 2 : 5));
      for (let y = top; y <= cy - 4; y++) {
        let col = dx < -2 ? S[0] : dx < 1 ? S[1] : S[2];
        if ((dx & 1) && dx > -3 && dx < 2) col = dx < 0 ? S[1] : S[2];
        if (y === top) col = S[0];
        px(g, cx + dx, y, col);
      }
    }
    rect(g, cx - 5, cy - 6, 10, 2, S[1]); rect(g, cx - 5, cy - 6, 10, 1, S[0]);
    if (v < 2) {
      const sy = cy - 4 - Math.round(H * 0.55);
      px(g, cx, sy, C.y1); px(g, cx - 1, sy, C.y2); px(g, cx + 1, sy, C.y2); px(g, cx, sy - 1, C.y2); px(g, cx, sy + 1, C.y2);
      glows.push({ x: 0, y: sy - cy, r: 8, col: 'rgba(255,225,140,0.85)', core: C.y1 });
    }
    if (hash(v, 77) > 0.3) for (let k = 0; k < 4; k++) px(g, cx - 4 + k, cy - 4 - Math.round(H * 0.3) + (k & 1), C.g3);
  });
}
function makeBatu(v) {
  return sprite(22, 16, 11, 12, (g, cx, cy) => {
    const rx = [7, 6, 8][v], ry = [5, 4, 4.5][v];
    ellipseFill(g, cx, cy - ry + 1, rx, ry, (x, y, u, w) => {
      const s = u * 0.6 + w * 0.8 + (hash(x, y + v) - 0.5) * 0.4;
      let col = s < -0.5 ? '#d8d2f0' : s < 0.1 ? '#aca4d2' : s < 0.6 ? '#857cb0' : '#635a8e';
      if (w < -0.55 && hash(x + 3, y) > 0.35) col = (x & 1) ? C.g2 : C.g3;
      px(g, x, y, col);
    });
  });
}
function makePeti(open) {
  return sprite(22, 22, 11, 17, (g, cx, cy, glows) => {
    rect(g, cx - 7, cy - 8, 14, 8, C.wd2); rect(g, cx - 7, cy - 8, 5, 8, C.wd1); rect(g, cx + 4, cy - 8, 3, 8, C.wd3);
    for (const x of [cx - 7, cx - 1, cx + 6]) vline(g, x, cy - 8, cy - 1, C.y3);
    if (!open) {
      rect(g, cx - 7, cy - 12, 14, 4, C.wd3); rect(g, cx - 7, cy - 12, 14, 1, C.wd2);
      rect(g, cx - 7, cy - 9, 14, 1, C.y2); px(g, cx, cy - 8, C.y1); px(g, cx, cy - 7, C.y3);
    } else {
      rect(g, cx - 7, cy - 15, 14, 3, C.wd3); rect(g, cx - 7, cy - 15, 14, 1, C.wd2); rect(g, cx - 7, cy - 12, 14, 1, C.y2);
      rect(g, cx - 6, cy - 9, 12, 2, C.y1); px(g, cx - 3, cy - 10, C.k1); px(g, cx + 2, cy - 10, C.y2);
      glows.push({ x: 0, y: -10, r: 10, col: 'rgba(255,230,140,0.9)' });
    }
  });
}
function makeInti() {
  return sprite(36, 52, 18, 46, (g, cx, cy, glows) => {
    ellipseFill(g, cx, cy - 1, 13, 4.5, (x, y, u) => px(g, x, y, hash(x, y) > 0.8 ? '#5a2f7a' : '#2c1a4a'));
    const cols = ['#9a82e0', '#5b4790', '#30245e'];
    for (const [dx, h, w, lean] of [[0, 34, 4, 0], [-7, 18, 2, -1.6], [7, 20, 3, 1.5], [-3, 12, 2, -0.6], [4, 10, 2, 0.4]]) {
      for (let t = 0; t < h; t++) {
        const xm = cx + dx + Math.round(lean * t / h * 3), ww = t > h - w - 3 ? Math.max(0, w - (t - (h - w - 3))) : w;
        for (let i = -ww; i <= ww; i++) {
          let col = i < 0 ? cols[0] : i === 0 && ww > 0 ? cols[1] : cols[2];
          if (Math.abs(i) <= 1 && ((t * 3 + dx * 5) % 7 === 0)) col = '#ff5fd0';
          px(g, xm + i, cy - 2 - t, col);
        }
      }
    }
    glows.push({ x: 0, y: -18, r: 18, col: 'rgba(255,80,200,0.9)', core: '#ffc2f0' });
  });
}

// ---------------------------------------------------------------------
// Pahlawan: penyihir langit hasil reinkarnasi
// ---------------------------------------------------------------------
const HW = { boot: '#6b3d35', c1: '#7b92f0', c2: '#4f63d4', c3: '#34409c', trim: '#b5c8ff', sc1: '#ff6f7d', sc2: '#c8405a',
  sk: '#ffd9b8', sks: '#e9b48f', hair: '#5b3a4c', eye: '#2a1d3f', h1: '#5a4cbc', h2: '#40349a', h3: '#2c2470' };
function makeHero(back, fr, cast) {
  return sprite(26, 38, 13, 34, (g, cx, cy, glows) => {
    const Y = cy + ((fr === 1 || fr === 3) ? -1 : 0);
    const stepL = fr === 1, stepR = fr === 3;
    rect(g, cx - 3, cy - 1 - (stepL ? 1 : 0), 2, 2, HW.boot);
    rect(g, cx + 1, cy - 1 - (stepR ? 1 : 0), 2, 2, HW.boot);
    // jubah
    for (let y = Y - 11; y <= Y - 2; y++) {
      const t = (y - (Y - 11)) / 9, half = Math.round(3 + t * 1.7);
      for (let x = cx - half; x <= cx + half; x++) {
        const u = (x - cx) / (half + 0.5);
        let col = back ? (u < -0.45 ? HW.c2 : u < 0.4 ? HW.c2 : HW.c3) : (u < -0.45 ? HW.c1 : u < 0.4 ? HW.c2 : HW.c3);
        if (y === Y - 2) col = HW.trim;
        if (y === Y - 6) col = C.y2;
        px(g, x, y, col);
      }
    }
    if (back) { px(g, cx, Y - 9, C.y1); px(g, cx - 1, Y - 8, C.y2); px(g, cx + 1, Y - 8, C.y2); px(g, cx, Y - 8, C.y1); px(g, cx, Y - 7, C.y2); }
    else { vline(g, cx + 1, Y - 5, Y - 3, HW.c3); px(g, cx + 1, Y - 6, C.y1); }
    // syal
    rect(g, cx - 3, Y - 12, 7, 2, HW.sc1); px(g, cx + 3, Y - 11, HW.sc2);
    const flap = [0, 1, 0, -1][fr];
    if (!back) { px(g, cx - 4, Y - 11, HW.sc1); px(g, cx - 5, Y - 10 + flap, HW.sc1); px(g, cx - 6, Y - 10 + flap, HW.sc2); px(g, cx - 5, Y - 9 + flap, HW.sc2); }
    else { vline(g, cx - 1, Y - 11, Y - 7 + flap, HW.sc1); px(g, cx, Y - 10, HW.sc2); }
    // lengan kiri
    vline(g, cx - 4, Y - 10, Y - 7, back ? HW.c2 : HW.c1); px(g, cx - 4, Y - 6, HW.sk);
    // kepala
    const hy = Y - 13;
    rect(g, cx - 3, hy - 4, 6, 5, HW.sk); px(g, cx - 3, hy, HW.sks); px(g, cx + 2, hy, HW.sks);
    if (!back) {
      rect(g, cx - 3, hy - 4, 6, 1, HW.hair); vline(g, cx - 3, hy - 3, hy - 1, HW.hair); px(g, cx + 2, hy - 3, HW.hair);
      px(g, cx, hy - 3, HW.hair);
      px(g, cx - 1, hy - 2, HW.eye); px(g, cx - 1, hy - 1, HW.eye); px(g, cx + 1, hy - 2, HW.eye); px(g, cx + 1, hy - 1, HW.eye);
      px(g, cx - 2, hy, '#ffb3bd'); px(g, cx + 2, hy, '#ffb3bd');
    } else {
      rect(g, cx - 3, hy - 4, 6, 5, HW.hair); px(g, cx - 2, hy + 1, HW.hair); px(g, cx + 1, hy + 1, HW.hair);
    }
    // topi penyihir
    rect(g, cx - 6, hy - 5, 12, 1, HW.h2); px(g, cx - 6, hy - 5, HW.h1); px(g, cx + 5, hy - 5, HW.h3);
    rect(g, cx - 4, hy - 6, 8, 1, HW.h2);
    rect(g, cx - 3, hy - 7, 7, 1, C.y2); px(g, cx + 3, hy - 7, C.y3);
    for (let j = 0; j < 8; j++) {
      const w = Math.max(1, 6 - Math.floor(j * 0.8)), x0 = cx - 3 + Math.floor(j * 0.45) - (j > 5 ? (j - 5) * 2 : 0);
      for (let i = 0; i < w; i++) px(g, x0 + i, hy - 8 - j, i === 0 ? HW.h1 : i >= w - 1 && w > 2 ? HW.h3 : HW.h2);
    }
    px(g, cx - 4, hy - 16, HW.h2); px(g, cx - 5, hy - 16, HW.h3);
    if (!back) { px(g, cx + 1, hy - 10, C.y1); px(g, cx, hy - 11, C.y2); }
    // tongkat
    const sx = cx + 5, sy = cast ? -3 : 0;
    vline(g, sx, Y - 16 + sy, Y - 1 + sy, C.wd2); vline(g, sx + 1, Y - 15 + sy, Y - 2 + sy, C.wd3);
    px(g, sx, Y - 16 + sy, C.wd1);
    rect(g, sx - 1, Y - 8 + sy, 2, 2, HW.sk); px(g, cx + 4, Y - 9 + (cast ? -2 : 0), back ? HW.c3 : HW.c2);
    const ky = Y - 19 + sy;
    px(g, sx, ky - 1, C.k1); px(g, sx - 1, ky, C.k2); px(g, sx, ky, C.k1); px(g, sx + 1, ky, C.k3); px(g, sx, ky + 1, C.k2); px(g, sx, ky + 2, C.k3);
    if (cast) { px(g, sx - 2, ky, C.k1); px(g, sx + 2, ky, C.k1); px(g, sx, ky - 2, C.m1); }
    glows.push({ x: sx - cx, y: ky - cy, r: cast ? 12 : 7, col: 'rgba(127,245,255,0.9)', core: C.k1 });
  });
}

// ---------------------------------------------------------------------
// Makhluk kabut
// ---------------------------------------------------------------------
const KB = ['#9580dc', '#6c55ba', '#4b3892', '#30245e'];
function makeSlime(f, S = 1, boss = false) {
  const Wd = Math.round([9, 11.5, 7.5][f] * S), Hh = Math.round([8, 6, 10.5][f] * S), crown = boss ? Math.round(9 * S / 2.6) : 0;
  const w = Wd * 2 + 8, h = Hh + crown + 10;
  return sprite(w, h, w >> 1, h - 3, (g, cx, cy, glows) => {
    for (let x = -Wd; x < Wd; x++) {
      const u = (x + 0.5) / Wd, top = cy - Math.round(Hh * Math.pow(Math.max(0, 1 - u * u), 0.55));
      for (let y = top; y < cy; y++) {
        const v = (y - top) / Math.max(1, cy - top), s = u * 0.55 + v * 0.9 + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.35;
        px(g, cx + x, y, s < 0.05 ? KB[0] : s < 0.6 ? KB[1] : s < 1.05 ? KB[2] : KB[3]);
      }
    }
    for (let k = 0; k < 3 + (boss ? 3 : 0); k++) { // jumbai kabut
      const x = cx + Math.round((hash(k, 3) - 0.5) * Wd * 1.2), u = (x - cx + 0.5) / Wd;
      const top = cy - Math.round(Hh * Math.pow(Math.max(0, 1 - u * u), 0.55));
      px(g, x, top - 1, KB[2]); if (k % 2) px(g, x + 1, top - 2, KB[2]);
    }
    if (boss) {
      for (const [dx, hh] of [[-0.5, 1], [-0.2, 1.4], [0.15, 1.7], [0.45, 1.2]]) {
        const x0 = cx + Math.round(dx * Wd), u = dx, top = cy - Math.round(Hh * Math.pow(Math.max(0, 1 - u * u), 0.55)) + 2, H2 = Math.round(crown * hh);
        for (let t = 0; t < H2; t++) { const ww = t > H2 - 3 ? 0 : 1; for (let i = -ww; i <= ww; i++) px(g, x0 + i, top - t, t === H2 - 1 ? '#ff6fd8' : i < 0 ? '#7a64c8' : i === 0 ? '#4e3a90' : '#30245e'); }
        glows.push({ x: x0 - cx, y: top - H2 - cy, r: 6, col: 'rgba(255,90,210,0.9)', core: '#ffc2f0' });
      }
    }
    const ey = cy - Math.round(Hh * 0.5), es = boss ? 2 : 1, gap = Math.max(2, Math.round(Wd * 0.3));
    for (const sgn of [-1, 1]) {
      const ex = cx + sgn * gap - (sgn < 0 ? es : 0);
      rect(g, ex, ey, es + 1, es + 1, '#ff7ad9'); px(g, ex + (sgn < 0 ? es : 0), ey, '#ffffff');
      rect(g, ex - (sgn < 0 ? 0 : 0), ey - 1 - (boss ? 1 : 0), es + 1, 1, KB[3]);
      glows.push({ x: ex - cx + 1, y: ey - cy + 1, r: 4 + es * 2, col: 'rgba(255,100,215,0.9)', core: '#ffd0f4' });
    }
    if (boss) { const my = ey + 5; rect(g, cx - 4, my, 8, 2, KB[3]); px(g, cx - 3, my, '#ffffff'); px(g, cx + 2, my, '#ffffff'); }
  });
}
function makeBat(f) {
  return sprite(28, 18, 14, 9, (g, cx, cy, glows) => {
    const tipY = f === 0 ? -6 : 4;
    for (const s of [-1, 1]) {
      fillPoly(g, [[cx + s * 2, cy - 2], [cx + s * 12, cy + tipY], [cx + s * 10, cy + tipY + 3], [cx + s * 7, cy + (f ? 4 : 1)], [cx + s * 4, cy + (f ? 4 : 2)], [cx + s * 2, cy + 2]], KB[2]);
      for (let t = 0; t <= 1; t += 0.1) px(g, Math.round(cx + s * (2 + 10 * t)), Math.round(cy - 2 + (tipY + 2) * t), KB[1]);
    }
    disc(g, cx, cy, 3.5, KB[3]); disc(g, cx - 1, cy - 1, 2, KB[1]);
    px(g, cx - 2, cy - 4, KB[2]); px(g, cx + 2, cy - 4, KB[2]);
    px(g, cx - 1, cy, '#ff7ad9'); px(g, cx + 1, cy, '#ff7ad9');
    glows.push({ x: 0, y: 0, r: 5, col: 'rgba(255,100,215,0.85)', core: '#ffd0f4' });
  });
}
function makeEye(f) {
  return sprite(24, 24, 12, 12, (g, cx, cy, glows) => {
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.3; for (let j = 7; j <= 9; j++) px(g, Math.round(cx + Math.cos(a) * j), Math.round(cy + Math.sin(a) * j), j === 9 ? KB[1] : KB[2]); }
    ellipseFill(g, cx, cy, 7, 7, (x, y, u, v) => { const s = u * 0.5 + v * 0.7; px(g, x, y, s < -0.4 ? KB[1] : s < 0.3 ? KB[2] : KB[3]); });
    const open = [3, 1.6, 0][f];
    if (open > 0) {
      ellipseFill(g, cx, cy, 4.5, open, (x, y) => px(g, x, y, '#f3e8ff'));
      disc(g, cx, cy, Math.min(2, open + 0.4), '#ff5fd0'); px(g, cx, cy, KB[3]); px(g, cx - 1, cy - 1, '#ffffff');
    } else rect(g, cx - 4, cy, 9, 1, '#ff5fd0');
    glows.push({ x: 0, y: 0, r: 9, col: 'rgba(255,90,210,0.85)' });
  });
}
function makeFogBlob(r) {
  const { c, g } = mk(r * 2 + 2, r + 2);
  for (let y = 0; y < r + 2; y++) for (let x = 0; x < r * 2 + 2; x++) {
    const u = (x - r) / r, v = (y - (r + 2) / 2) / ((r + 2) / 2), d = u * u + v * v;
    if (d < 1 && BAYER[(y & 3) * 4 + (x & 3)] / 16 < (1 - d) * 1.35) px(g, x, y, '#2a1846');
  }
  return { c, ox: r, oy: (r + 2) >> 1 };
}

// ---------------------------------------------------------------------
// Paus Agung Nirmala (paus besar dengan tanda emas)
// ---------------------------------------------------------------------
function makeBigWhale(frame) {
  const K = 2, tailY = [-3, -1, 2, -1][frame] * K, fin = [0, 1, 2, 1][frame];
  return sprite(72 * K, 40 * K, 36 * K, 20 * K, (g, ox, oy, glows) => {
    const by = 19 * K, X0 = 3 * K, tops = {};
    for (let xx = 0; xx < 64 * K; xx++) {
      const x = X0 + xx; let top, bot, notch = null;
      if (xx >= 20 * K) {
        const u = (xx - 42 * K) / (22.5 * K), k = Math.sqrt(Math.max(0, 1 - u * u)), kk = u > 0 ? Math.pow(k, 0.55) : k;
        top = by - Math.round(10 * K * kk); bot = by + Math.round(8.5 * K * kk);
      } else if (xx >= 8 * K) {
        const t = (xx - 8 * K) / (12 * K), c = by - K + tailY * (1 - t), h = (1.5 + 4.5 * t * t) * K;
        top = Math.round(c - h); bot = Math.round(c + h);
      } else {
        const f = (8 * K - xx) / (8 * K), c = by - K + tailY, h = (1 + 6 * f) * K;
        top = Math.round(c - h); bot = Math.round(c + h);
        if (xx < 2 * K) notch = [Math.round(c) - K, Math.round(c) + K];
      }
      tops[x] = top;
      for (let y = top; y <= bot; y++) {
        if (notch && y >= notch[0] && y <= notch[1]) continue;
        const belly = y > by + (xx < 30 * K ? 3 * K : K);
        let col;
        if (belly) col = (y >= bot - 1) ? C.wb3 : (xx > 34 * K && ((y - by) % 4 === 0)) ? C.wb3 : C.wb2;
        else col = y <= top + 2 ? C.wh1 : (xx < 20 * K && y > by - 3 ? C.wh3 : (y > by - 4 && xx > 24 * K ? C.wh2 : (BAYER[(y & 3) * 4 + (x & 3)] > 13 ? C.wh3 : C.wh2)));
        if (!belly && (y === by + 1 || y === by + 2) && xx > 30 * K) col = C.wb1;
        px(g, x, y, col);
      }
    }
    for (let j = 0; j < 4; j++) for (let i = 0; i <= 3 - j; i++) px(g, X0 + 48 + i + j, by - 18 - j, C.wh2); // sirip punggung
    rect(g, X0 + 108, by + 1, 2, 2, C.ol); px(g, X0 + 108, by + 1, C.m1); rect(g, X0 + 107, by - 1, 4, 1, C.wh3); // mata
    for (let xx = 94; xx < 126; xx++) px(g, X0 + xx, by + 8 - Math.round((xx - 94) / 10), C.wb3);
    const tip = [[66, by + 30], [70, by + 26], [74, by + 22]][fin];
    for (let t = 0; t <= 1; t += 0.025) for (let b = 76; b <= 88; b++) {
      const x = Math.round(b + (tip[0] - b) * t), y = Math.round(by + 12 + (tip[1] - by - 12) * t);
      px(g, X0 + x, y, t > 0.75 ? C.wh3 : C.wh2);
    }
    for (let xx = 46; xx < 110; xx++) { // tanda emas
      const y = (tops[X0 + xx] ?? by) + 5 + Math.round(Math.sin(xx / 7) * 2);
      px(g, X0 + xx, y, xx % 9 === 0 ? C.y1 : C.y2);
      if (xx % 9 === 0) glows.push({ x: X0 + xx - ox, y: y - oy, r: 6, col: 'rgba(255,225,140,0.85)' });
    }
    const gx = X0 + 112, gy = (tops[X0 + 112] ?? by) + 4; // permata dahi
    px(g, gx, gy - 1, C.k1); px(g, gx - 1, gy, C.k2); px(g, gx, gy, C.m1); px(g, gx + 1, gy, C.k3); px(g, gx, gy + 1, C.k3);
    glows.push({ x: gx - ox, y: gy - oy, r: 14, col: 'rgba(150,240,255,0.95)', core: C.m1 });
    for (const [sx, sy] of [[54, -12], [64, -16], [76, -18], [90, -18], [102, -14], [46, -8], [82, -12], [70, -10]]) {
      px(g, X0 + sx, by + sy, C.k1); px(g, X0 + sx + 1, by + sy, C.k2);
      glows.push({ x: X0 + sx - ox, y: by + sy - oy, r: 6, col: 'rgba(150,240,255,0.8)', core: C.k1 });
    }
  });
}

// ---------------------------------------------------------------------
// Ikon tombol & potret dialog
// ---------------------------------------------------------------------
function makeIcon(kind) {
  return sprite(22, 22, 11, 11, (g, cx, cy) => {
    if (kind === 'serang') {
      disc(g, cx, cy, 6, C.k3); disc(g, cx - 1, cy - 1, 5, C.k2); disc(g, cx - 2, cy - 2, 2.5, C.k1); px(g, cx - 3, cy - 3, C.m1);
      for (const [x, y] of [[cx + 7, cy - 6], [cx - 7, cy + 6]]) { px(g, x, y, C.y1); px(g, x - 1, y, C.y2); px(g, x + 1, y, C.y2); px(g, x, y - 1, C.y2); px(g, x, y + 1, C.y2); }
    } else if (kind === 'angin') {
      for (let a = 0; a < Math.PI * 3.2; a += 0.05) {
        const r = 1 + a * 0.85; px(g, Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.85), a > 6 ? C.t2 : C.t1);
        if (a > 2) px(g, Math.round(cx + Math.cos(a) * (r + 1)), Math.round(cy + Math.sin(a) * (r + 1) * 0.85), C.t3);
      }
    } else if (kind === 'dash') {
      fillPoly(g, [[cx - 1, cy - 4], [cx + 4, cy - 4], [cx + 4, cy + 2], [cx + 8, cy + 3], [cx + 8, cy + 6], [cx - 1, cy + 6]], C.wd2);
      rect(g, cx - 1, cy + 5, 10, 1, C.wd3); rect(g, cx - 1, cy - 4, 5, 2, C.wd1);
      fillPoly(g, [[cx - 1, cy - 3], [cx - 7, cy - 7], [cx - 5, cy - 2], [cx - 8, cy - 1], [cx - 1, cy + 1]], '#ffffff');
      for (const [x, y, l] of [[cx - 9, cy + 2, 5], [cx - 8, cy + 4, 4]]) rect(g, x, y, l, 1, C.k1);
    } else if (kind === 'bintang') {
      fillPoly(g, starPts(cx, cy, 9, 4), C.y3); fillPoly(g, starPts(cx - 0.5, cy - 0.5, 7.5, 3.3), C.y2); disc(g, cx - 2, cy - 2, 1.5, C.y1);
    } else if (kind === 'ramuan') {
      rect(g, cx - 2, cy - 9, 4, 2, C.wd2); rect(g, cx - 2, cy - 7, 4, 3, '#d4ecff');
      disc(g, cx, cy + 2, 6.5, '#d4ecff');
      ellipseFill(g, cx, cy + 2, 6, 6, (x, y) => { if (y > cy) px(g, x, y, x < cx - 1 ? C.p1 : x < cx + 2 ? C.p2 : C.p3); });
      px(g, cx - 3, cy - 1, C.m1); px(g, cx - 3, cy, C.m1);
    } else if (kind === 'bangun') {
      for (let t = 0; t <= 1; t += 0.05) { const x = Math.round(cx - 6 + 9 * t), y = Math.round(cy + 7 - 9 * t); px(g, x, y, C.wd2); px(g, x + 1, y, C.wd3); }
      fillPoly(g, [[cx - 1, cy - 8], [cx + 8, cy + 1], [cx + 5, cy + 4], [cx - 4, cy - 5]], C.s2);
      fillPoly(g, [[cx - 1, cy - 8], [cx + 8, cy + 1], [cx + 7, cy + 2], [cx - 2, cy - 7]], C.s1);
    } else if (kind === 'jelajah') {
      for (let t = 0; t <= 1; t += 0.05) { const x = Math.round(cx - 7 + 11 * t), y = Math.round(cy + 8 - 11 * t); px(g, x, y, C.wd1); px(g, x + 1, y, C.wd3); }
      fillPoly(g, [[cx + 6, cy - 9], [cx + 9, cy - 6], [cx + 6, cy - 3], [cx + 3, cy - 6]], C.k2);
      px(g, cx + 5, cy - 7, C.k1); px(g, cx + 6, cy - 7, C.m1);
    } else if (kind === 'status') {
      rect(g, cx - 6, cy - 8, 12, 16, C.v2); rect(g, cx - 6, cy - 8, 3, 16, C.v3); rect(g, cx + 5, cy - 7, 2, 14, C.m1);
      fillPoly(g, starPts(cx + 1, cy - 1, 4, 1.8), C.y2); px(g, cx + 1, cy - 1, C.y1);
    }
  });
}
function makePortrait(kind) {
  return sprite(36, 36, 18, 18, (g, cx, cy, glows) => {
    if (kind === 'hero') {
      for (let y = 27; y < 36; y++) { const w = 7 + (y - 27); for (let x = cx - w; x <= cx + w; x++) px(g, x, y, x < cx - w / 2 ? HW.c1 : x < cx + w / 2 ? HW.c2 : HW.c3); }
      rect(g, cx - 7, 25, 14, 3, HW.sc1); rect(g, cx + 3, 26, 4, 2, HW.sc2);
      ellipseFill(g, cx, 19, 8, 8, (x, y, u) => px(g, x, y, u > 0.6 ? HW.sks : HW.sk));
      rect(g, cx - 8, 11, 16, 4, HW.hair); rect(g, cx - 8, 15, 2, 7, HW.hair); rect(g, cx + 6, 15, 2, 5, HW.hair);
      for (const [x0, y0, w] of [[cx - 5, 15, 3], [cx + 1, 15, 2]]) rect(g, x0, y0, w, 1, HW.hair);
      for (const ex of [cx - 4, cx + 2]) { rect(g, ex, 18, 2, 3, HW.eye); px(g, ex, 18, '#ffffff'); }
      px(g, cx - 6, 22, '#ffb3bd'); px(g, cx - 5, 22, '#ffb3bd'); px(g, cx + 4, 22, '#ffb3bd'); px(g, cx + 5, 22, '#ffb3bd');
      rect(g, cx - 1, 24, 2, 1, '#c56b6b');
      rect(g, cx - 12, 10, 24, 2, HW.h2); rect(g, cx - 12, 10, 3, 1, HW.h1); rect(g, cx - 8, 8, 16, 2, C.y2);
      for (let j = 0; j < 9; j++) { const w = 15 - j * 1.6, x0 = cx - 7 + j * 0.4 - (j > 6 ? (j - 6) * 3 : 0); rect(g, Math.round(x0), 7 - j, Math.max(2, Math.round(w)), 1, j % 3 === 0 ? HW.h1 : HW.h2); }
      fillPoly(g, starPts(cx + 3, 3, 2.6, 1.1), C.y1);
    } else if (kind === 'nirmala') {
      ellipseFill(g, cx + 6, cy + 2, 19, 13, (x, y, u, v) => {
        let col = v > 0.35 ? (v > 0.8 ? C.wb3 : C.wb2) : v < -0.6 ? C.wh1 : u < -0.6 ? C.wh3 : C.wh2;
        if (v > 0.3 && v < 0.42) col = C.wb1;
        px(g, x, y, col);
      });
      rect(g, cx + 9, cy + 1, 3, 3, C.ol); px(g, cx + 9, cy + 1, C.m1); rect(g, cx + 8, cy - 1, 5, 1, C.wh3);
      for (let x = cx - 12; x < cx + 16; x++) px(g, x, Math.round(cy - 6 + Math.sin(x / 4) * 1.5), x % 5 === 0 ? C.y1 : C.y2);
      px(g, cx + 14, cy - 9, C.k1); px(g, cx + 13, cy - 8, C.k2); px(g, cx + 14, cy - 8, C.m1); px(g, cx + 15, cy - 8, C.k3); px(g, cx + 14, cy - 7, C.k3);
      glows.push({ x: 14, y: -8, r: 8, col: 'rgba(150,240,255,0.9)' });
    } else if (kind === 'kabut') {
      ellipseFill(g, cx, cy + 6, 15, 12, (x, y, u, v) => { const s = u * 0.5 + v * 0.8; px(g, x, y, s < -0.3 ? KB[0] : s < 0.4 ? KB[1] : KB[2]); });
      for (const [dx, h] of [[-8, 8], [-3, 12], [3, 13], [8, 9]]) for (let t = 0; t < h; t++) { const w = t > h - 3 ? 0 : 1; for (let i = -w; i <= w; i++) px(g, cx + dx + i, cy - 4 - t, t === h - 1 ? '#ff6fd8' : i < 0 ? '#7a64c8' : '#4e3a90'); }
      for (const ex of [cx - 7, cx + 3]) { rect(g, ex, cy + 3, 4, 3, '#ff7ad9'); px(g, ex + 1, cy + 3, '#ffffff'); rect(g, ex, cy + 1, 4, 1, KB[3]); }
      rect(g, cx - 5, cy + 10, 10, 2, KB[3]); px(g, cx - 4, cy + 10, '#ffffff'); px(g, cx + 3, cy + 10, '#ffffff');
    } else { // roh pulau
      const tone = { jamur: ['#e8fff0', '#b9f0d0', '#86d0ac'], kristal: ['#f2faff', '#c9ecff', '#93cdf0'], bintang: ['#fffbe8', '#ffeeb8', '#f0cf7a'] }[kind];
      ellipseFill(g, cx, cy + 5, 10, 11, (x, y, u, v) => px(g, x, y, u + v * 0.6 < -0.4 ? tone[0] : u + v * 0.6 < 0.5 ? tone[1] : tone[2]));
      for (const ex of [cx - 4, cx + 3]) rect(g, ex, cy + 3, 2, 3, C.ol);
      rect(g, cx - 1, cy + 8, 3, 1, '#c56b6b'); px(g, cx - 6, cy + 7, '#ffb3bd'); px(g, cx + 6, cy + 7, '#ffb3bd');
      if (kind === 'jamur') {
        const cc = C.cap[0];
        ellipseFill(g, cx, cy - 5, 13, 7, (x, y, u, v) => { if (v < 0.3) px(g, x, y, u < -0.4 ? cc[0] : u < 0.4 ? cc[1] : cc[2]); });
        for (const [sx, sy, r] of [[-6, -8, 1.6], [2, -9, 2], [7, -6, 1.3]]) disc(g, cx + sx, cy + sy, r, C.m1);
      } else if (kind === 'kristal') {
        for (const [dx, h] of [[-4, 7], [0, 11], [4, 8]]) for (let t = 0; t < h; t++) { const w = t > h - 3 ? 0 : 1; for (let i = -w; i <= w; i++) px(g, cx + dx + i, cy - 5 - t, i < 0 ? C.k1 : i === 0 ? C.k2 : C.k3); }
        glows.push({ x: 0, y: -12, r: 10, col: 'rgba(120,240,255,0.8)' });
      } else {
        fillPoly(g, starPts(cx, cy - 9, 8, 3.5), C.y2); disc(g, cx - 1, cy - 10, 1.5, C.y1);
        glows.push({ x: 0, y: -9, r: 10, col: 'rgba(255,225,140,0.85)' });
      }
    }
  });
}

// ---------------------------------------------------------------------
// Bangun sprite RPG
// ---------------------------------------------------------------------
function heroSet(back) { const fr = [0, 1, 2, 3].map(f => makeHero(back, f, false)); return { walk: fr, cast: makeHero(back, 0, true) }; }
function flipSet(s) { return { walk: s.walk.map(flipSprite), cast: flipSprite(s.cast) }; }
const SPR2 = (() => {
  const fR = heroSet(false), bR = heroSet(true);
  const o = {
    hero: { fR, fL: flipSet(fR), bR, bL: flipSet(bR) },
    slime: [0, 1, 2].map(f => makeSlime(f)), bat: [0, 1].map(makeBat), eye: [0, 1, 2].map(makeEye),
    boss: [0, 1, 2].map(f => makeSlime(f, 2.6, true)), inti: makeInti(),
    jamurBesar: [0, 1, 2].map(makeJamurBesar), jamurKecil: [0, 1].map(makeJamurKecil),
    kristalBesar: [0, 1].map(v => makeKristalBesar(v)), kristalGelap: [0, 1].map(v => makeKristalBesar(v, true)),
    pilar: [0, 1, 2].map(makePilar), batu: [0, 1, 2].map(makeBatu), peti: [makePeti(false), makePeti(true)],
    awan: [0, 1, 2].map(makeAwanTop), fog: [makeFogBlob(16), makeFogBlob(26)],
    nirmalaR: [0, 1, 2, 3].map(makeBigWhale),
  };
  o.nirmalaL = o.nirmalaR.map(flipSprite);
  // versi putih untuk kilatan saat terkena serangan
  const W = s => tinted(s, '#ffffff');
  o.white = new Map();
  for (const k of ['slime', 'bat', 'eye', 'boss']) for (const s of o[k]) o.white.set(s, W(s));
  o.white.set(o.inti, W(o.inti));
  for (const set of Object.values(o.hero)) for (const s of [...set.walk, set.cast]) o.white.set(s, W(s));
  return o;
})();
const ICON = {}; for (const k of ['serang', 'angin', 'dash', 'bintang', 'ramuan', 'bangun', 'jelajah', 'status']) ICON[k] = makeIcon(k).c.toDataURL();
const POTRET = {}; for (const k of ['hero', 'nirmala', 'kabut', 'jamur', 'kristal', 'bintang']) POTRET[k] = makePortrait(k).c.toDataURL();
