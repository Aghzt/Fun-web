'use strict';
// Kota: data bangunan, keadaan simpanan, perhitungan kota, massa batu pulau, toolbar & aksi membangun.
// ---------------------------------------------------------------------
// Data permainan
// ---------------------------------------------------------------------
const GRID = 16;
const BANGUNAN = {
  rumah: { nama: 'Rumah Jamur', harga: 15, buka: 0, ket: '+4 warga' },
  pohon: { nama: 'Pohon Cahaya', harga: 8, buka: 0, ket: 'Warga senang · menyala saat malam' },
  kebun: { nama: 'Kebun Bulan', harga: 10, buka: 0, ket: '+0,3 kristal/dtk · warga senang' },
  jalan: { nama: 'Jalan Batu', harga: 2, buka: 0, ket: 'Jalan setapak · sedikit hiasan' },
  kolam: { nama: 'Kolam Bintang', harga: 25, buka: 8, ket: 'Warga sangat senang · di tepi pulau jadi air terjun' },
  menara: { nama: 'Menara Penyihir', harga: 60, buka: 12, ket: '+2 kristal/dtk · butuh 4 warga' },
  lonceng: { nama: 'Lonceng Angin', harga: 80, buka: 20, ket: 'Memanggil 1 paus langit lagi' },
};
const GROUND = new Set(['jalan', 'kebun', 'kolam']); // digambar rata dengan tanah
const HIAS = { pohon: 1, kebun: 1, kolam: 2, jalan: 0.25, lonceng: 1 };
const TOOLS = ['rumah', 'pohon', 'kebun', 'jalan', 'kolam', 'menara', 'lonceng', 'perluas', 'hapus'];
const MISSIONS = [
  { teks: 'Bangun 2 Rumah Jamur lagi', cek: () => [D.counts.rumah, 3], hadiah: 20 },
  { teks: 'Ketuk paus langit yang berkilau', cek: () => [S.whaleClicks, 1], hadiah: 15 },
  { teks: 'Tanam Pohon Cahaya sampai 5 pohon', cek: () => [D.counts.pohon, 5], hadiah: 15 },
  { teks: 'Perluas pulau 3 petak', cek: () => [S.landBought, 3], hadiah: 30 },
  { teks: 'Capai 12 warga', cek: () => [D.warga, 12], hadiah: 30 },
  { teks: 'Bangun Menara Penyihir', cek: () => [D.counts.menara, 1], hadiah: 40 },
  { teks: 'Buat air terjun kedua: Kolam Bintang di tepi pulau', cek: () => [D.waterfalls, 2], hadiah: 40 },
  { teks: 'Bangun Lonceng Angin untuk memanggil paus', cek: () => [D.counts.lonceng, 1], hadiah: 60 },
  { teks: 'Capai 40 warga', cek: () => [D.warga, 40], hadiah: 120 },
];
const SAVE_KEY = 'pulau-langit-v1';
const DAY_LEN = 300; // detik untuk satu hari penuh

let S; // keadaan yang disimpan
const D = { counts: {}, warga: 0, bahagia: 1, income: 0, waterfalls: 0, order: [], walkable: [], houses: [], glowers: [], pinkTrees: [], bounds: null };
const idx = (x, y) => y * GRID + x;
const inB = (x, y) => x >= 0 && y >= 0 && x < GRID && y < GRID;
const isLand = (x, y) => inB(x, y) && S.land[idx(x, y)] === 1;
const bldAt = (x, y) => inB(x, y) ? S.bld[idx(x, y)] : null;
const tileXY = (gx, gy) => ({ x: (gx - gy) * 16, y: (gx + gy) * 8 + 8 });
const landCost = () => 12 + 4 * S.landBought;

function newGame() {
  S = { kristal: 40, land: new Array(GRID * GRID).fill(0), bld: new Array(GRID * GRID).fill(null), landBought: 0, whaleClicks: 0, mi: 0, tod: 0.12, seen: false, time: Date.now(), rpg: defaultRpg() };
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) if ((x - 7) ** 2 + (y - 7) ** 2 <= 7) S.land[idx(x, y)] = 1;
  const put = (x, y, b) => { S.bld[idx(x, y)] = b; };
  put(6, 7, 'rumah'); put(7, 5, 'pohon'); put(5, 8, 'pohon'); put(7, 7, 'jalan'); put(8, 7, 'jalan'); put(9, 7, 'kolam'); put(7, 9, 'kebun');
}
function save() {
  S.time = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* penyimpanan tidak tersedia */ }
}
function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY); if (!raw) return false;
    const o = JSON.parse(raw);
    if (!o || !Array.isArray(o.land) || o.land.length !== GRID * GRID) return false;
    o.rpg = Object.assign(defaultRpg(), o.rpg || {});
    S = o; return true;
  } catch (e) { return false; }
}

function recompute() {
  const counts = { rumah: 0, pohon: 0, kebun: 0, jalan: 0, kolam: 0, menara: 0, lonceng: 0 };
  const order = [], walkable = [], houses = [], glowers = [], pinkTrees = [];
  let waterfalls = 0, minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
  for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) {
    if (!isLand(x, y)) continue;
    const b = bldAt(x, y);
    order.push([x, y]);
    if (b) counts[b]++;
    if (!b || b === 'jalan' || b === 'kebun') walkable.push([x, y]);
    if (b === 'rumah') houses.push([x, y]);
    if (b === 'pohon' || b === 'kebun') glowers.push([x, y]);
    if (b === 'pohon' && variantOf('pohon', x, y).pink) pinkTrees.push([x, y]);
    if (b === 'kolam' && (!isLand(x, y + 1) || !isLand(x + 1, y))) waterfalls++;
    const p = tileXY(x, y); minX = Math.min(minX, p.x - 16); maxX = Math.max(maxX, p.x + 16); minY = Math.min(minY, p.y - 8); maxY = Math.max(maxY, p.y + 8);
  }
  order.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]) || a[0] - b[0]);
  const warga = counts.rumah * 4;
  let sum = 0;
  for (const [hx, hy] of houses) {
    let pts = 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) pts += HIAS[bldAt(hx + dx, hy + dy)] || 0;
    sum += Math.min(1, pts / 3);
  }
  const bahagia = houses.length ? sum / houses.length : 1;
  const menaraAktif = Math.min(counts.menara, Math.floor(warga / 4));
  Object.assign(D, {
    counts, order, walkable, houses, glowers, pinkTrees, waterfalls, warga, bahagia, menaraAktif,
    income: (warga * 0.08 + counts.kebun * 0.3 + menaraAktif * 2) * (0.6 + 0.6 * bahagia) * (1 + 0.1 * (S.rpg ? murniCount() : 0)),
    bounds: { minX, maxX, minY, maxY },
  });
}
function mapChanged() {
  petaBatas = null;
  recompute(); massDirty = true; buildBridges();
  if (S.rpg && blockedTile(Math.floor(S.rpg.x), Math.floor(S.rpg.y))) [S.rpg.x, S.rpg.y] = nearestFree(S.rpg.x, S.rpg.y);
  save(); refreshTools();
}

// ---------------------------------------------------------------------
// Massa batu di bawah pulau (dibuat ulang tiap pulau berubah)
// ---------------------------------------------------------------------
let mass = null, massDirty = true;
// Massa batu terbalik di bawah sebuah pulau. tiles: daftar [gx, gy]; isL(x, y): apakah tanah pulau yang sama.
function buildMassFor(tiles, isL, opt = {}) {
  const sd = opt.seed || 0, cols = new Map(); let n = 0;
  const put = (x, y) => { if (!(cols.get(x) >= y)) cols.set(x, y); };
  for (const [gx, gy] of tiles) {
    n++;
    const { x: cx, y: cy } = tileXY(gx, gy);
    if (!isL(gx, gy + 1)) for (let i = 0; i < 16; i++) put(cx - 16 + i, cy + 7 - ((15 - i) >> 1) + 8);
    if (!isL(gx + 1, gy)) for (let i = 0; i < 16; i++) put(cx + i, cy + 7 - (i >> 1) + 8);
  }
  const xs = [...cols.keys()], minX = Math.min(...xs), maxX = Math.max(...xs);
  const ys = [...cols.values()], minTop = Math.min(...ys), maxTop = Math.max(...ys);
  const midX = (minX + maxX) / 2, half = (maxX - minX) / 2 + 1;
  const Dmax = Math.round((26 + 8 * Math.sqrt(n)) * (opt.depth || 1));
  const y0 = minTop - 4, { c, g } = mk(maxX - minX + 1, maxTop - y0 + Dmax + 24), glows = [];
  const bottom = {};
  const D3 = opt.dirt || [C.d1, C.d2, C.d3], R4 = opt.rock || [C.r1, C.r2, C.r3, C.r4];
  let last = minTop;
  for (let x = minX; x <= maxX; x++) {
    let top = cols.get(x); if (top === undefined) top = last; last = top;
    const u = (x - midX) / half;
    const jag = (hash(x >> 2, 77 + sd) - 0.5) * 7 + (hash(x >> 1, 78 + sd) - 0.5) * 3;
    const depth = Math.max(5, Math.round(Dmax * Math.pow(Math.max(0, 1 - u * u), 0.8) + jag));
    const side = u < -0.3 ? 0 : u > 0.3 ? 2 : 1;
    for (let y = top - 4; y < top + depth; y++) {
      const r = (y - top) / depth + (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.1;
      let col;
      if (r < 0.1) col = D3[side];
      else if (r < 0.42) col = [R4[0], R4[1], R4[2]][side];
      else if (r < 0.74) col = [R4[1], R4[2], R4[3]][side];
      else col = [R4[2], R4[3], R4[3]][side];
      if (r > 0.12 && (((y - top) + Math.round(Math.sin(x * 0.17 + sd) * 2) + 90) % 9) === 0) col = [R4[1], R4[2], R4[3]][Math.min(2, side + 1)];
      if (y === top + depth - 1) col = R4[3];
      px(g, x - minX, y - y0, col);
    }
    bottom[x] = top + depth;
  }
  if (opt.tech) { // lambung kota: jendela bercahaya dan mesin pendorong
    const jets = [];
    for (let k = 0; k < 70; k++) {
      const x = Math.round(minX + 4 + hash(k, 41 + sd) * (maxX - minX - 8)), top = cols.get(x) ?? minTop, bt = bottom[x];
      if (bt === undefined) continue;
      const y = Math.round(top + 6 + (bt - top - 14) * hash(k, 42 + sd) * 0.8);
      if (y + 2 >= bt) continue;
      const on = hash(k, 43 + sd) < 0.6, col = k % 5 === 0 ? KT.nm : k % 3 === 0 ? KT.warm : KT.nc;
      rect(g, x - minX, y - y0, 3, 2, on ? col : KT.off); if (on) { px(g, x - minX, y - y0, '#ffffff'); glows.push({ x: x + 1, y: y + 1, r: 5, col: rgbaHex(col, 0.4) }); }
    }
    for (let k = 0; k < 5; k++) {
      const x = Math.round(midX + (k - 2) * half * 0.36), by = bottom[x];
      if (by === undefined) continue;
      rect(g, x - 5 - minX, by - 4 - y0, 11, 6, KT.m5); rect(g, x - 5 - minX, by - 4 - y0, 11, 2, KT.m3); rect(g, x - 3 - minX, by + 2 - y0, 7, 3, KT.m7);
      rect(g, x - 2 - minX, by + 4 - y0, 5, 1, KT.nc);
      jets.push({ x, y: by + 5 });
    }
    return { c, x0: minX, y0, glows, bottomY: Math.max(...Object.values(bottom)) + 14, midX, minX, maxX, minTop, jets };
  }
  const kc = opt.dark ? ['#b49cf0', '#7a5cc8', '#4a3690'] : null;
  // kristal menggantung di ujung bawah
  for (let k = 0; k < 7; k++) {
    const x = Math.round(midX + (k - 3) * (5 + n * 0.08) + (hash(k, 5 + sd) - 0.5) * 4), by = bottom[x] - 2;
    if (by === undefined || isNaN(by)) continue;
    const len = Math.round(5 + 8 * hash(k, 6 + sd) * (1 - Math.abs(k - 3) / 4)), pink = opt.dark ? k % 2 === 0 : k % 3 === 1;
    for (let j = 0; j < len; j++) {
      const w = j < len - 2 ? 1 : 0;
      for (let i = -w; i <= w; i++) {
        const col = kc && !pink ? kc[i + 1] : i < 0 ? (pink ? C.kp1 : C.k1) : i === 0 ? (pink ? C.kp2 : C.k2) : (pink ? C.kp3 : C.k3);
        px(g, x + i - minX, by + j - y0, col);
      }
    }
    glows.push({ x, y: by + len / 2, r: 12, col: pink ? 'rgba(255,150,230,0.8)' : 'rgba(120,240,255,0.8)' });
  }
  // kristal kecil di dinding batu
  for (let k = 0; k < 9 + (opt.extraCrystals || 0); k++) {
    const x = Math.round(minX + (0.12 + 0.76 * hash(k, 21 + sd)) * (maxX - minX)), top = cols.get(x) ?? minTop;
    const y = Math.round(top + (bottom[x] - top) * (0.25 + 0.4 * hash(k, 22 + sd)));
    px(g, x - minX, y - y0, C.k2); px(g, x - minX, y - y0 - 1, C.k1); px(g, x - minX + 1, y - y0, C.k3); px(g, x - minX, y - y0 + 1, C.k3);
    glows.push({ x, y, r: 6, col: 'rgba(120,240,255,0.7)' });
  }
  // akar menjuntai
  for (let k = 0; k < 12; k++) {
    const x = Math.round(minX + (0.08 + 0.84 * hash(k, 31 + sd)) * (maxX - minX)), len = 3 + Math.round(6 * hash(k, 32 + sd));
    for (let j = 0; j < len; j++) px(g, x - minX + (j > len / 2 && k % 2 ? 1 : 0), bottom[x] + j - y0, j === len - 1 ? C.g3 : C.wd3);
  }
  if (opt.tint) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = opt.tint; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; }
  return { c, x0: minX, y0, glows, bottomY: Math.max(...Object.values(bottom)), midX, minX, maxX, minTop };
}
function buildMass() {
  mass = buildMassFor(D.order, isLand, { seed: 0 });
  massDirty = false;
}

// ---------------------------------------------------------------------
// Antarmuka
// ---------------------------------------------------------------------
const $ = id => document.getElementById(id);
let tool = null, hover = null, toastTimer = 0;
function toast(msg, ms = 2600) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), ms); }
function iconURL(tl) {
  if (tl === 'hapus') return makeEraseIcon().c.toDataURL();
  const sp = tl === 'perluas' ? null : SPR[tl][0], h = Math.max(34, (sp ? sp.oy : 0) + 14), { c, g } = mk(38, h), ox = 19, oy = h - 12;
  g.drawImage(SPR.top[0].c, ox - 17, oy - 9);
  if (tl === 'perluas') { g.drawImage(SPR.edgeL[0].c, ox - 17, oy - 9); g.drawImage(SPR.edgeR[1].c, ox - 17, oy - 9); g.drawImage(SPR.top[1].c, ox - 17, oy - 9); }
  else g.drawImage(sp.c, ox - sp.ox, oy - sp.oy);
  return c.toDataURL();
}
function buildToolbar() {
  const bar = $('toolbar');
  for (const tl of TOOLS) {
    const b = document.createElement('button'); b.className = 'tool'; b.type = 'button'; b.dataset.tool = tl;
    const nama = BANGUNAN[tl] ? BANGUNAN[tl].nama : tl === 'perluas' ? 'Perluas Pulau' : 'Hapus';
    b.innerHTML = `<img alt=""><span class="n">${nama}</span><span class="p"></span>`;
    b.querySelector('img').src = iconURL(tl);
    b.addEventListener('click', () => selectTool(tool === tl ? null : tl));
    bar.appendChild(b);
  }
  $('ic-kristal').src = makeCrystalIcon().c.toDataURL();
  $('ic-warga').src = makeWargaIcon().c.toDataURL();
  $('ic-hati').src = makeHeartIcon().c.toDataURL();
}
function selectTool(tl) {
  if (tl) sfx('klik');
  tool = tl; refreshTools();
  if (!tl) return;
  if (BANGUNAN[tl]) {
    const B = BANGUNAN[tl];
    toast(D.warga < B.buka ? `${B.nama} terbuka di ${B.buka} warga` : `${B.nama}: ${B.ket}. Ketuk petak kosong.`);
  } else if (tl === 'perluas') toast(`Ketuk awan di tepi pulau untuk menambah tanah (${landCost()} kristal).`);
  else toast('Ketuk bangunan untuk menghapusnya (kristal kembali separuh).');
}
function refreshTools() {
  for (const b of document.querySelectorAll('.tool')) {
    const tl = b.dataset.tool, B = BANGUNAN[tl];
    const locked = B && D.warga < B.buka, price = B ? B.harga : tl === 'perluas' ? landCost() : null;
    b.classList.toggle('on', tool === tl); b.classList.toggle('lock', !!locked);
    b.classList.toggle('poor', price !== null && !locked && S.kristal < price);
    b.querySelector('.p').textContent = locked ? `🔒 ${B.buka} warga` : price !== null ? `${price} ✦` : '½ kembali';
  }
}
let hudT = 0;
function updateHUD() {
  $('kristal').textContent = fmt(S.kristal);
  $('rate').textContent = `+${D.income.toLocaleString('id-ID', { maximumFractionDigits: 1 })}/dtk`;
  $('warga').textContent = fmt(D.warga);
  $('bahagia').textContent = D.houses.length ? Math.round(D.bahagia * 100) + '%' : '-';
  $('b-waktu').textContent = skyAt(S.tod).dark > 0.4 ? '☀ Jadikan siang' : '☾ Jadikan malam';
  if (jelajah()) { $('mission').innerHTML = questHTML(); return; }
  const m = MISSIONS[S.mi];
  if (!m) { $('mission').innerHTML = '<span class="lbl">Semua misi selesai!</span> Bangun kota impianmu di atas awan.'; return; }
  const [cur, goal] = m.cek();
  $('mission').innerHTML = `<span class="lbl">Misi ${S.mi + 1}/${MISSIONS.length}</span> · ${m.teks} <span class="rw">(+${m.hadiah} ✦)</span><div class="bar"><i style="width:${Math.min(100, cur / goal * 100)}%"></i></div>`;
}
function checkMission() {
  const m = MISSIONS[S.mi]; if (!m) return;
  const [cur, goal] = m.cek();
  if (cur >= goal) { sfx('misi'); S.kristal += m.hadiah; S.mi++; toast(`Misi selesai! +${m.hadiah} kristal ✦`); save(); refreshTools(); }
}

// ---------------------------------------------------------------------
// Aksi pemain
// ---------------------------------------------------------------------
function screenToBuf(cx, cy) { return [cx * dpr / PX, cy * dpr / PX]; }
function bufToTile(bx, by) {
  const wx = bx - Math.round(bufW / 2 - camX), wy = by - Math.round(bufH / 2 - camY);
  const X = (wx / 16 + wy / 8) / 2, Y = (wy / 8 - wx / 16) / 2;
  return [Math.floor(X), Math.floor(Y)];
}
function hasLandNeighbor(x, y) { return isLand(x - 1, y) || isLand(x + 1, y) || isLand(x, y - 1) || isLand(x, y + 1); }
function canBuy(x, y) { return inB(x, y) && !isLand(x, y) && hasLandNeighbor(x, y); }
function tapWhale(bx, by) {
  const ox = Math.round(bufW / 2 - camX), oy = Math.round(bufH / 2 - camY);
  for (const w of whales) {
    if (w.cool > 0) continue;
    if (Math.abs(bx - (w.x + ox)) < 32 && Math.abs(by - (w.y + oy)) < 16) {
      const gain = Math.round(8 + D.warga * 0.6);
      S.kristal += gain; S.whaleClicks++; w.cool = 25;
      popup(w.x, w.y - 14, `+${gain} ✦`); burst(w.x, w.y, 18, [C.k1, C.k2, C.y1, C.kp2], 45);
      sfx('paus');
      if (S.whaleClicks === 1) toast('Paus langit memberimu kristal! Ia akan berkilau lagi nanti.');
      refreshTools(); save(); return true;
    }
  }
  return false;
}
function tap(bx, by) {
  if (tapWhale(bx, by)) return;
  const [x, y] = bufToTile(bx, by), p = tileXY(x, y);
  if (!tool) {
    if (!isLand(x, y)) return;
    const b = bldAt(x, y);
    if (!b) { toast('Tanah kosong. Pilih bangunan di bawah untuk membangun.'); return; }
    let msg = `${BANGUNAN[b].nama}: ${BANGUNAN[b].ket}`;
    if (b === 'rumah') {
      let pts = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) pts += HIAS[bldAt(x + dx, y + dy)] || 0;
      msg += ` · kebahagiaan ${Math.round(Math.min(1, pts / 3) * 100)}% (tambah pohon/kebun/kolam di dekatnya)`;
    }
    toast(msg); return;
  }
  if (tool === 'perluas') {
    if (!canBuy(x, y)) { if (!isLand(x, y)) toast('Pilih awan yang menempel di tepi pulau.'); return; }
    const cost = landCost();
    if (S.kristal < cost) { sfx('gagal'); toast(`Kristal kurang: perlu ${cost} ✦`); return; }
    sfx('tanah'); S.kristal -= cost; S.land[idx(x, y)] = 1; S.landBought++;
    burst(p.x, p.y, 16, [C.g1, C.g2, '#ffffff'], 35); popup(p.x, p.y - 10, `-${cost} ✦`, '#ffb3c0');
    mapChanged(); return;
  }
  if (tool === 'hapus') {
    const b = bldAt(x, y); if (!b) return;
    const back = Math.floor(BANGUNAN[b].harga / 2);
    S.bld[idx(x, y)] = null; S.kristal += back; sfx('hapus');
    burst(p.x, p.y - 6, 12, ['#ffffff', C.s2], 30); if (back) popup(p.x, p.y - 12, `+${back} ✦`);
    mapChanged(); return;
  }
  const B = BANGUNAN[tool];
  if (!isLand(x, y)) { toast('Bangun di atas tanah pulau. Pakai "Perluas Pulau" untuk menambah tanah.'); return; }
  if (bldAt(x, y)) { toast('Petak ini sudah terisi.'); return; }
  if (D.warga < B.buka) { toast(`${B.nama} terbuka di ${B.buka} warga.`); return; }
  if (S.kristal < B.harga) { sfx('gagal'); toast(`Kristal kurang: perlu ${B.harga} ✦`); return; }
  sfx('bangun'); S.kristal -= B.harga; S.bld[idx(x, y)] = tool;
  burst(p.x, p.y - 4, 14, ['#ffffff', C.y1, C.k1], 30); popup(p.x, p.y - 16, `-${B.harga} ✦`, '#ffb3c0');
  mapChanged();
  if (tool === 'kolam' && (!isLand(x, y + 1) || !isLand(x + 1, y))) toast('Air terjun baru mengalir ke lautan awan!');
  if (tool === 'lonceng') toast('Dentang lonceng memanggil seekor paus langit baru.');
}
