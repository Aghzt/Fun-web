'use strict';
// Dunia terbuka: pulau-pulau langit di sekitar Pulau Rumah, jembatan awan, dekor, dan tabrakan.
// Koordinat petak dunia sama dengan petak kota: Pulau Rumah ada di petak 0..15.
// Lingkar dalam: empat pulau kabut + Cakrawala. Lingkar luar: empat pulau liar dengan penguasanya.

const WMIN = -58, WMAX = 74, WN = WMAX - WMIN;
const wIdx = (x, y) => (y - WMIN) * WN + (x - WMIN);
const inW = (x, y) => x >= WMIN && y >= WMIN && x < WMAX && y < WMAX;
const WT = new Uint8Array(WN * WN);          // 0 kosong · 2 tanah pulau · 3 jembatan awan
const WI = new Int8Array(WN * WN).fill(-1);  // indeks pulau untuk tanah pulau
const DEKOR = new Map();                     // wIdx -> { t, v, block, key }
const WALL = new Set();                      // petak dinding kabut menuju Sarang Kabut
const KOTA_TOP = new Map();                  // wIdx -> sprite lantai Cakrawala

const PULAU = [
  { id: 'jamur', nama: 'Hutan Jamur', bioma: 'jamur', cx: 31.5, cy: 7.5, r: 6.3, arah: [1, 0], roh: 'jamur', lv: 'Lv 1–2', seed: 11,
    musuh: [['slime', 7]] },
  { id: 'kristal', nama: 'Padang Kristal', bioma: 'kristal', cx: 7.5, cy: 31.5, r: 6.1, arah: [0, 1], roh: 'kristal', lv: 'Lv 2–3', seed: 23,
    musuh: [['slime', 4], ['bat', 4]] },
  { id: 'reruntuhan', nama: 'Reruntuhan Bintang', bioma: 'reruntuhan', cx: -16.5, cy: 7.5, r: 6.5, arah: [-1, 0], roh: 'bintang', lv: 'Lv 3–4', seed: 37,
    musuh: [['bat', 3], ['eye', 4], ['slime', 2]] },
  { id: 'sarang', nama: 'Sarang Kabut', bioma: 'sarang', cx: 7.5, cy: -18.5, r: 7.2, arah: [0, -1], lv: 'Lv 5+', seed: 51, boss: true, musuh: [] },
  { id: 'kota', nama: 'Cakrawala', bioma: 'kota', cx: 31.5, cy: 31.5, r: 9.6, arah: [1, 1], lv: 'Zona aman', seed: 61, kota: true, aman: true, musuh: [] },
  // pulau liar: disambung dari pulau lain (dari), dijaga satu penguasa
  { id: 'bara', nama: 'Gunung Bara', bioma: 'bara', cx: 57.5, cy: 7.5, r: 6.8, dari: 'jamur', arah: [1, 0], lv: 'Lv 4–6', seed: 71, liar: true, elite: 'salamander',
    musuh: [['slime', 4], ['bat', 3]] },
  { id: 'beku', nama: 'Tundra Beku', bioma: 'beku', cx: 7.5, cy: 57.5, r: 6.8, dari: 'kristal', arah: [0, 1], lv: 'Lv 5–7', seed: 83, liar: true, elite: 'serigala',
    musuh: [['slime', 3], ['eye', 3], ['bat', 2]] },
  { id: 'badai', nama: 'Dataran Badai', bioma: 'badai', cx: -42.5, cy: 7.5, r: 7.0, dari: 'reruntuhan', arah: [-1, 0], lv: 'Lv 6–8', seed: 97, liar: true, elite: 'elang',
    musuh: [['bat', 4], ['eye', 3], ['slime', 2]] },
  { id: 'ngarai', nama: 'Ngarai Batu Tua', bioma: 'ngarai', cx: 57.5, cy: 31.5, r: 6.6, dari: 'kota', arah: [1, 0], lv: 'Lv 3–5', seed: 89, liar: true, elite: 'golem',
    musuh: [['slime', 4], ['eye', 2]] },
];
const PULAU_BIASA = PULAU.filter(P => !P.boss && !P.aman && !P.liar);
const PULAU_LIAR = PULAU.filter(P => P.liar);
const KOTA = PULAU.find(P => P.kota);

function genIslands() {
  PULAU.forEach((P, pi) => {
    P.tiles = []; P.mass = null;
    const R = Math.ceil(P.r * 1.45) + 1, fx = Math.floor(P.cx), fy = Math.floor(P.cy);
    for (let y = fy - R; y <= fy + R; y++) for (let x = fx - R; x <= fx + R; x++) {
      if (!inW(x, y)) continue;
      const dx = x + 0.5 - P.cx, dy = y + 0.5 - P.cy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const n = (Math.sin(a * 3 + P.seed) * 0.13 + Math.sin(a * 5 + P.seed * 2) * 0.08 + (hash(x * 7 + P.seed, y * 11) - 0.5) * 0.16) * (P.kota ? 0.3 : 1);
      if (d <= P.r * (1 + n)) { WT[wIdx(x, y)] = 2; WI[wIdx(x, y)] = pi; P.tiles.push([x, y]); }
    }
    P.core = [fx, fy];
  });
}

// Jembatan awan dari Pulau Rumah (atau dari pulau asal, P.dari) ke tiap pulau.
// Dibuat ulang tiap pulau rumah berubah.
function buildBridges() {
  for (let i = 0; i < WT.length; i++) if (WT[i] === 3) WT[i] = 0;
  WALL.clear();
  PULAU.forEach((P, pi) => {
    const src = P.dari ? PULAU.findIndex(Q => Q.id === P.dari) : -1;
    const [ox, oy] = src >= 0 ? PULAU[src].core : [7, 7];
    const onSrc = src >= 0 ? (x, y) => inW(x, y) && WT[wIdx(x, y)] === 2 && WI[wIdx(x, y)] === src : isLand;
    const [dx, dy] = P.arah, lanes = dx ? [[ox, oy], [ox, oy + 1]] : [[ox, oy], [ox + 1, oy]];
    P.bridge = [];
    if (dx && dy) { // jembatan diagonal: tiga lajur miring, tampak lurus ke bawah di layar
      let x = 7, y = 7, guard = 0, step = 0;
      while (isLand(x, y) && guard++ < 40) { x++; y++; }
      while (inW(x + 1, y + 1) && !(WT[wIdx(x, y)] === 2 && WI[wIdx(x, y)] === pi) && guard++ < 90) {
        for (const [ax, ay, lane] of [[x, y, 0], [x + 1, y, 1], [x, y + 1, 1]])
          if (!isLand(ax, ay) && WT[wIdx(ax, ay)] === 0) { WT[wIdx(ax, ay)] = 3; P.bridge.push([ax, ay, step, lane]); }
        step++; x++; y++;
      }
      return;
    }
    lanes.forEach(([sx, sy], lane) => {
      let x = sx, y = sy, guard = 0, step = 0;
      while (onSrc(x, y) && guard++ < 40) { x += dx; y += dy; }
      while (inW(x, y) && WT[wIdx(x, y)] !== 2 && guard++ < 90) {
        if (!isLand(x, y)) { WT[wIdx(x, y)] = 3; P.bridge.push([x, y, step++, lane]); }
        x += dx; y += dy;
      }
    });
    if (P.boss) {
      const mid = Math.floor(P.bridge.reduce((m, b) => Math.max(m, b[2]), 0) / 2);
      for (const [x, y, s] of P.bridge) if (s === mid || s === mid + 1) WALL.add(wIdx(x, y));
    }
  });
}

// Dekor: hanya di petak (x genap, y genap) supaya jalan antar dekor selalu tersambung.
function genDecor() {
  DEKOR.clear(); KOTA_TOP.clear();
  for (const P of PULAU) {
    if (P.kota) { genKota(P); continue; }
    const nearBridge = (x, y) => PULAU.some(Q => Q.bridge.some(([bx, by]) => Math.abs(bx - x) + Math.abs(by - y) <= 2));
    const lattice = (x, y) => ((x & 1) === 0) && ((y & 1) === 0);
    for (const [x, y] of P.tiles) {
      const dc = Math.hypot(x - P.core[0], y - P.core[1]);
      if (dc < (P.boss ? 4.6 : P.liar ? 3.6 : 2.4) || nearBridge(x, y)) continue;
      const h = hash(x * 13 + P.seed, y * 17 + 3), v = hash(x, y * 3 + P.seed);
      let d = null;
      if (lattice(x, y)) {
        if (P.bioma === 'jamur') d = h < 0.55 ? { t: 'jamurBesar', v: Math.floor(v * 3) } : h < 0.7 ? { t: 'pohon', v: 0 } : null;
        else if (P.bioma === 'kristal') d = h < 0.4 ? { t: 'kristalBesar', v: Math.floor(v * 2) } : h < 0.55 ? { t: 'batu', v: Math.floor(v * 3) } : h < 0.68 ? { t: 'pohon', v: 1 } : null;
        else if (P.bioma === 'reruntuhan') d = h < 0.45 ? { t: 'pilar', v: Math.floor(v * 3) } : h < 0.6 ? { t: 'batu', v: Math.floor(v * 3) } : null;
        else if (P.bioma === 'sarang') d = h < 0.38 ? { t: 'kristalGelap', v: Math.floor(v * 2) } : h < 0.52 ? { t: 'batu', v: Math.floor(v * 3) } : null;
        else if (P.bioma === 'bara') d = h < 0.3 ? { t: 'kristalApi', v: Math.floor(v * 2) } : h < 0.5 ? { t: 'batuBara', v: Math.floor(v * 3) } : null;
        else if (P.bioma === 'beku') d = h < 0.4 ? { t: 'pohonBeku', v: Math.floor(v * 2) } : h < 0.52 ? { t: 'kristalEs', v: 0 } : h < 0.64 ? { t: 'batuSalju', v: Math.floor(v * 3) } : null;
        else if (P.bioma === 'badai') d = h < 0.34 ? { t: 'pilarBadai', v: Math.floor(v * 3) } : h < 0.5 ? { t: 'batuBadai', v: Math.floor(v * 3) } : null;
        else if (P.bioma === 'ngarai') d = h < 0.4 ? { t: 'tiangBatu', v: Math.floor(v * 3) } : h < 0.56 ? { t: 'batuMerah', v: Math.floor(v * 3) } : null;
        if (d) d.block = true;
      } else if (P.bioma === 'jamur' && h < 0.14) d = { t: 'jamurKecil', v: Math.floor(v * 2), ground: true };
      else if (P.bioma === 'bara' && h < 0.12) d = { t: 'kawah', v: Math.floor(v * 2), ground: true };
      if (d) DEKOR.set(wIdx(x, y), d);
    }
    if (P.boss) continue;
    const cand = P.tiles.filter(([x, y]) => lattice(x, y) && !DEKOR.has(wIdx(x, y)) && Math.hypot(x - P.core[0], y - P.core[1]) > (P.liar ? 4 : 3) && !nearBridge(x, y))
      .sort((a, b) => hash(a[0] * 31 + P.seed, a[1]) - hash(b[0] * 31 + P.seed, b[1]));
    for (const [x, y] of cand.slice(0, 2)) DEKOR.set(wIdx(x, y), { t: 'peti', block: true, key: `${P.id}:${x},${y}`, x, y });
  }
}

// Tata kota Cakrawala: jalan raya, alun-alun, bulevar dari jembatan, kios, gedung, taman, lampu.
const JALAN_KOTA = [25, 31, 37];
function kotaPetak(x, y) {
  const [cx, cy] = KOTA.core, rx = JALAN_KOTA.includes(x), ry = JALAN_KOTA.includes(y);
  const plaza = Math.abs(x - cx) <= 2 && Math.abs(y - cy) <= 2, bulevar = Math.abs(x - y) <= 1 && x + y < cx + cy - 4;
  return { rx, ry, plaza, bulevar };
}
const KIOS_KOTA = [[34, 28, 0], [28, 34, 1], [38, 30, 2], [30, 38, 3], [34, 34, 4]];
function genKota(P) {
  const [cx, cy] = P.core, pi = PULAU.indexOf(P);
  const own = (x, y) => inW(x, y) && WT[wIdx(x, y)] === 2 && WI[wIdx(x, y)] === pi;
  const nearBridge = (x, y) => PULAU.some(Q => Q.bridge.some(([bx, by]) => Math.abs(bx - x) + Math.abs(by - y) <= 2));
  for (const [x, y] of P.tiles) {
    const { rx, ry, plaza, bulevar } = kotaPetak(x, y);
    let top;
    if (plaza || bulevar) top = SPR3.top.plaza[(x + y) & 1];
    else if (rx && ry) top = SPR3.top.simpang[0];
    else if (ry) top = SPR3.top.jalanX[(x >> 1) & 1];
    else if (rx) top = SPR3.top.jalanY[(y >> 1) & 1];
    else top = SPR3.top.lantai[Math.floor(hash(x * 5, y * 3) * 4)];
    KOTA_TOP.set(wIdx(x, y), top);
  }
  const put = (x, y, d) => { if (own(x, y)) DEKOR.set(wIdx(x, y), Object.assign({ kota: true }, d)); };
  for (const [x, y, v] of KIOS_KOTA) put(x, y, { t: 'kios', v, block: true });
  put(cx, cy, { t: 'airMancur', v: 0, block: true });
  put(28, 32, { t: 'pohonNeon', v: 1, block: true });
  for (const [x, y] of P.tiles) {
    const i = wIdx(x, y); if (DEKOR.has(i)) continue;
    const { rx, ry, plaza, bulevar } = kotaPetak(x, y);
    if (rx || ry || plaza || bulevar || nearBridge(x, y)) continue;
    if (TOKOH.some(t => Math.abs(t.x - 0.5 - x) <= 1.5 && Math.abs(t.y - 0.5 - y) <= 1.5)) continue; // ruang di depan tokoh
    const lat = ((x & 1) === 0) && ((y & 1) === 0), h = hash(x * 13 + P.seed, y * 17 + 3), v = hash(x, y * 3 + P.seed);
    const tepi = !own(x + 1, y) || !own(x - 1, y) || !own(x, y + 1) || !own(x, y - 1) || !own(x + 1, y + 1);
    if (lat && !tepi && Math.hypot(x - cx, y - cy) > 3.2) {
      let d = null;
      if (h < 0.58) d = { t: 'gedung', v: Math.floor(v * 4) };
      else if (h < 0.74) d = { t: 'pohonNeon', v: Math.floor(v * 3) };
      else if (h < 0.84) d = { t: 'kubah', v: Math.floor(v * 2) };
      if (d) { d.block = true; put(x, y, d); }
    } else if (!lat) {
      const dekatJalan = JALAN_KOTA.some(j => Math.abs(x - j) === 1 || Math.abs(y - j) === 1), tepiBulevar = Math.abs(x - y) === 2 && x + y < cx + cy;
      if ((tepiBulevar && (x + y) % 4 === 0) || (dekatJalan && h < 0.16) || (tepi && h < 0.22)) put(x, y, { t: 'lampu', v: 0 });
    }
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
const isKabut = P => !P.aman && !P.liar && (!S.rpg || !S.rpg.murni[P.id]);
function massOf(pi) {
  const P = PULAU[pi];
  if (!P.mass && P.kota) {
    P.mass = buildMassFor(P.tiles, (x, y) => inW(x, y) && WT[wIdx(x, y)] === 2 && WI[wIdx(x, y)] === pi,
      { seed: P.seed, dirt: [KT.m3, KT.m4, KT.m5], rock: [KT.m4, KT.m5, KT.m6, KT.m7], tech: true, depth: 0.55 });
  }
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
