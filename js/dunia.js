'use strict';
// Dunia terbuka: pulau-pulau langit di sekitar Pulau Rumah, jembatan awan, dekor, dan tabrakan.
// Koordinat petak dunia sama dengan petak kota: Pulau Rumah ada di petak 0..15.

const WMIN = -30, WMAX = 44, WN = WMAX - WMIN;
const wIdx = (x, y) => (y - WMIN) * WN + (x - WMIN);
const inW = (x, y) => x >= WMIN && y >= WMIN && x < WMAX && y < WMAX;
const WT = new Uint8Array(WN * WN);          // 0 kosong · 2 tanah pulau · 3 jembatan awan
const WI = new Int8Array(WN * WN).fill(-1);  // indeks pulau untuk tanah pulau
const DEKOR = new Map();                     // wIdx -> { t, v, block, key }
const WALL = new Set();                      // petak dinding kabut menuju Sarang Kabut

const PULAU = [
  { id: 'jamur', nama: 'Hutan Jamur', bioma: 'jamur', cx: 31.5, cy: 7.5, r: 6.3, arah: [1, 0], roh: 'jamur', lv: 'Lv 1–2', seed: 11,
    musuh: [['slime', 7]] },
  { id: 'kristal', nama: 'Padang Kristal', bioma: 'kristal', cx: 7.5, cy: 31.5, r: 6.1, arah: [0, 1], roh: 'kristal', lv: 'Lv 2–3', seed: 23,
    musuh: [['slime', 4], ['bat', 4]] },
  { id: 'reruntuhan', nama: 'Reruntuhan Bintang', bioma: 'reruntuhan', cx: -16.5, cy: 7.5, r: 6.5, arah: [-1, 0], roh: 'bintang', lv: 'Lv 3–4', seed: 37,
    musuh: [['bat', 3], ['eye', 4], ['slime', 2]] },
  { id: 'sarang', nama: 'Sarang Kabut', bioma: 'sarang', cx: 7.5, cy: -18.5, r: 7.2, arah: [0, -1], lv: 'Lv 5+', seed: 51, boss: true, musuh: [] },
];
const PULAU_BIASA = PULAU.filter(P => !P.boss);

function genIslands() {
  PULAU.forEach((P, pi) => {
    P.tiles = []; P.mass = null;
    const R = Math.ceil(P.r * 1.45) + 1, fx = Math.floor(P.cx), fy = Math.floor(P.cy);
    for (let y = fy - R; y <= fy + R; y++) for (let x = fx - R; x <= fx + R; x++) {
      if (!inW(x, y)) continue;
      const dx = x + 0.5 - P.cx, dy = y + 0.5 - P.cy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const n = Math.sin(a * 3 + P.seed) * 0.13 + Math.sin(a * 5 + P.seed * 2) * 0.08 + (hash(x * 7 + P.seed, y * 11) - 0.5) * 0.16;
      if (d <= P.r * (1 + n)) { WT[wIdx(x, y)] = 2; WI[wIdx(x, y)] = pi; P.tiles.push([x, y]); }
    }
    P.core = [fx, fy];
  });
}

// Jembatan awan dari Pulau Rumah ke tiap pulau (dibuat ulang tiap pulau rumah berubah).
function buildBridges() {
  for (let i = 0; i < WT.length; i++) if (WT[i] === 3) WT[i] = 0;
  WALL.clear();
  for (const P of PULAU) {
    const [dx, dy] = P.arah, lanes = dx ? [[7, 7], [7, 8]] : [[7, 7], [8, 7]];
    P.bridge = [];
    for (const [sx, sy] of lanes) {
      let x = sx, y = sy, guard = 0, step = 0;
      while (isLand(x, y) && guard++ < 40) { x += dx; y += dy; }
      while (inW(x, y) && WT[wIdx(x, y)] !== 2 && guard++ < 90) {
        if (!isLand(x, y)) { WT[wIdx(x, y)] = 3; P.bridge.push([x, y, step++]); }
        x += dx; y += dy;
      }
    }
    if (P.boss) {
      const mid = Math.floor(P.bridge.reduce((m, b) => Math.max(m, b[2]), 0) / 2);
      for (const [x, y, s] of P.bridge) if (s === mid || s === mid + 1) WALL.add(wIdx(x, y));
    }
  }
}

// Dekor: hanya di petak (x genap, y genap) supaya jalan antar dekor selalu tersambung.
function genDecor() {
  DEKOR.clear();
  for (const P of PULAU) {
    const nearBridge = (x, y) => P.bridge.some(([bx, by]) => Math.abs(bx - x) + Math.abs(by - y) <= 2);
    const lattice = (x, y) => ((x & 1) === 0) && ((y & 1) === 0);
    for (const [x, y] of P.tiles) {
      const dc = Math.hypot(x - P.core[0], y - P.core[1]);
      if (dc < (P.boss ? 4.6 : 2.4) || nearBridge(x, y)) continue;
      const h = hash(x * 13 + P.seed, y * 17 + 3), v = hash(x, y * 3 + P.seed);
      let d = null;
      if (lattice(x, y)) {
        if (P.bioma === 'jamur') d = h < 0.55 ? { t: 'jamurBesar', v: Math.floor(v * 3) } : h < 0.7 ? { t: 'pohon', v: 0 } : null;
        else if (P.bioma === 'kristal') d = h < 0.4 ? { t: 'kristalBesar', v: Math.floor(v * 2) } : h < 0.55 ? { t: 'batu', v: Math.floor(v * 3) } : h < 0.68 ? { t: 'pohon', v: 1 } : null;
        else if (P.bioma === 'reruntuhan') d = h < 0.45 ? { t: 'pilar', v: Math.floor(v * 3) } : h < 0.6 ? { t: 'batu', v: Math.floor(v * 3) } : null;
        else if (P.bioma === 'sarang') d = h < 0.38 ? { t: 'kristalGelap', v: Math.floor(v * 2) } : h < 0.52 ? { t: 'batu', v: Math.floor(v * 3) } : null;
        if (d) d.block = true;
      } else if (P.bioma === 'jamur' && h < 0.14) d = { t: 'jamurKecil', v: Math.floor(v * 2), ground: true };
      if (d) DEKOR.set(wIdx(x, y), d);
    }
    if (P.boss) continue;
    const cand = P.tiles.filter(([x, y]) => lattice(x, y) && !DEKOR.has(wIdx(x, y)) && Math.hypot(x - P.core[0], y - P.core[1]) > 3 && !nearBridge(x, y))
      .sort((a, b) => hash(a[0] * 31 + P.seed, a[1]) - hash(b[0] * 31 + P.seed, b[1]));
    for (const [x, y] of cand.slice(0, 2)) DEKOR.set(wIdx(x, y), { t: 'peti', block: true, key: `${P.id}:${x},${y}`, x, y });
  }
}

function initWorld() { genIslands(); buildBridges(); genDecor(); }

// ---------------------------------------------------------------------
// Pertanyaan tentang dunia
// ---------------------------------------------------------------------
// 0 kosong · 1 Pulau Rumah · 2 pulau lain · 3 jembatan
function kindAt(x, y) {
  if (isLand(x, y)) return 1;
  return inW(x, y) ? WT[wIdx(x, y)] : 0;
}
const wallUp = () => !S.rpg || PULAU_BIASA.some(P => !S.rpg.murni[P.id]);
function blockedTile(x, y) {
  const k = kindAt(x, y);
  if (!k) return true;
  if (k === 1) { const b = bldAt(x, y); return !!b && b !== 'jalan' && b !== 'kebun'; }
  if (k === 3) return WALL.has(wIdx(x, y)) && wallUp();
  const d = DEKOR.get(wIdx(x, y)); return !!(d && d.block);
}
function freeAt(x, y, r) {
  return !blockedTile(Math.floor(x - r), Math.floor(y - r)) && !blockedTile(Math.floor(x + r), Math.floor(y - r))
    && !blockedTile(Math.floor(x - r), Math.floor(y + r)) && !blockedTile(Math.floor(x + r), Math.floor(y + r));
}
// Pulau di petak (x, y): indeks PULAU, -2 Pulau Rumah, -3 jembatan, -1 kosong
function islandAt(x, y) {
  const k = kindAt(Math.floor(x), Math.floor(y));
  return k === 1 ? -2 : k === 3 ? -3 : k === 2 ? WI[wIdx(Math.floor(x), Math.floor(y))] : -1;
}
const isKabut = P => !S.rpg || !S.rpg.murni[P.id];
function massOf(pi) {
  const P = PULAU[pi];
  if (!P.mass) {
    const B = BIOMA[P.bioma];
    P.mass = buildMassFor(P.tiles, (x, y) => inW(x, y) && WT[wIdx(x, y)] === 2 && WI[wIdx(x, y)] === pi,
      { seed: P.seed, dirt: [B.d1, B.d2, B.d3], dark: P.bioma === 'sarang', extraCrystals: P.bioma === 'kristal' ? 10 : 0, tint: isKabut(P) ? 'rgba(34,16,58,0.42)' : null });
  }
  return P.mass;
}
// Petak terdekat yang bisa diinjak (untuk memindahkan pahlawan bila tertimpa bangunan).
function nearestFree(x, y) {
  const sx = Math.floor(x), sy = Math.floor(y), seen = new Set([sx + ',' + sy]), q = [[sx, sy]];
  while (q.length) {
    const [cx, cy] = q.shift();
    if (!blockedTile(cx, cy)) return [cx + 0.5, cy + 0.5];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = (cx + dx) + ',' + (cy + dy);
      if (!seen.has(k) && Math.abs(cx + dx - sx) < 20 && Math.abs(cy + dy - sy) < 20) { seen.add(k); q.push([cx + dx, cy + dy]); }
    }
  }
  return [7.5, 7.5];
}
// Petak yang terlihat di layar, urut dari belakang ke depan.
function visibleTiles(ox, oy) {
  const toG = (wx, wy) => [(wx / 16 + wy / 8) / 2, (wy / 8 - wx / 16) / 2];
  const pts = [toG(-ox - 20, -oy - 40), toG(bufW - ox + 20, -oy - 40), toG(-ox - 20, bufH - oy + 20), toG(bufW - ox + 20, bufH - oy + 20)];
  const minX = Math.max(WMIN, Math.floor(Math.min(...pts.map(p => p[0]))) - 1), maxX = Math.min(WMAX - 1, Math.ceil(Math.max(...pts.map(p => p[0]))) + 1);
  const minY = Math.max(WMIN, Math.floor(Math.min(...pts.map(p => p[1]))) - 1), maxY = Math.min(WMAX - 1, Math.ceil(Math.max(...pts.map(p => p[1]))) + 4);
  const out = [];
  for (let s = minX + minY; s <= maxX + maxY; s++) {
    for (let x = Math.max(minX, s - maxY); x <= Math.min(maxX, s - minY); x++) {
      const y = s - x, k = kindAt(x, y);
      if (!k) continue;
      const sx = (x - y) * 16 + ox, sy = (x + y) * 8 + 8 + oy;
      if (sx < -40 || sx > bufW + 40 || sy < -40 || sy > bufH + 90) continue;
      out.push([x, y, k]);
    }
  }
  return out;
}
