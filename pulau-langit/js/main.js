'use strict';
// Main: kanvas, kamera, waktu, makhluk kota, input, pembaruan, menggambar, dan mulai.

// ---------------------------------------------------------------------
// Kanvas, kamera, ukuran pixel
// ---------------------------------------------------------------------
const cv = document.getElementById('game'), ctx = cv.getContext('2d');
const ZOOMS = [1, 1.5, 2, 3, 4, 5];
let zi = innerWidth < 640 ? 1 : 3, dpr = 1, PX = 2, bufW = 1, bufH = 1;
const buf = mk(1, 1), wl = mk(1, 1), skyC = mk(1, 1);
let skyKey = '';
let camX = 0, camY = 150;
function resize() {
  dpr = window.devicePixelRatio || 1;
  cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
  PX = Math.max(1, Math.round(ZOOMS[zi] * dpr));
  bufW = Math.ceil(cv.width / PX); bufH = Math.ceil(cv.height / PX);
  for (const b of [buf, wl, skyC]) { b.c.width = bufW; b.c.height = bufH; b.g.imageSmoothingEnabled = false; }
  skyKey = '';
}
function setZoom(d) { zi = clamp(zi + d, 0, ZOOMS.length - 1); resize(); }
function clampCam() {
  const b = D.bounds; if (!b) return;
  camX = clamp(camX, b.minX - 140, b.maxX + 140); camY = clamp(camY, b.minY - 170, b.maxY + 230);
}
const wrap = (v, m) => ((v % m) + m) % m;

// ---------------------------------------------------------------------
// Waktu: siang, senja, malam
// ---------------------------------------------------------------------
const SKY = [
  { t: 0.00, top: '#8a9cf0', bot: '#ffc0b4', dark: 0.3, warm: 0.6 },
  { t: 0.10, top: '#6fbdff', bot: '#ffe6f4', dark: 0, warm: 0 },
  { t: 0.46, top: '#6fbdff', bot: '#ffe6f4', dark: 0, warm: 0 },
  { t: 0.55, top: '#5a4aa8', bot: '#ff9a7a', dark: 0.35, warm: 1 },
  { t: 0.64, top: '#0b0b2a', bot: '#3b2a6e', dark: 0.82, warm: 0 },
  { t: 0.92, top: '#0b0b2a', bot: '#3b2a6e', dark: 0.82, warm: 0 },
  { t: 1.00, top: '#8a9cf0', bot: '#ffc0b4', dark: 0.3, warm: 0.6 },
];
function skyAt(t) {
  let i = 0; while (SKY[i + 1].t < t) i++;
  const a = SKY[i], b = SKY[i + 1], k = (t - a.t) / (b.t - a.t);
  return { top: mixHex(a.top, b.top, k), bot: mixHex(a.bot, b.bot, k), dark: a.dark + (b.dark - a.dark) * k, warm: a.warm + (b.warm - a.warm) * k };
}
let skipTo = null;

// ---------------------------------------------------------------------
// Makhluk kota & partikel
// ---------------------------------------------------------------------
const whales = [], backWhales = [], walkers = [], lanterns = [], sparks = [], popups = [];
let T = 0, lanternTimer = 2;
function spawnWhale(w, first) {
  const span = bufW / 2 + 170;
  w.dir = first ? 1 : (Math.random() < 0.5 ? 1 : -1);
  w.cx = camX; w.span = span;
  w.x = first ? camX - 140 : camX - w.dir * span;
  w.baseY = first ? (D.bounds ? D.bounds.minY - 46 : camY - 80)
    : camY + (Math.random() < 0.6 ? -bufH * 0.3 - Math.random() * bufH * 0.12 : bufH * 0.24 + Math.random() * bufH * 0.14);
  w.speed = 10 + Math.random() * 6; w.ph = Math.random() * 6; w.calf = Math.random() < 0.4;
}
function syncWhales() {
  const want = 1 + Math.min(5, D.counts.lonceng);
  while (whales.length < want) { const w = { cool: 0 }; spawnWhale(w, whales.length === 0 && T < 1); if (whales.length > 0) w.x = camX + (Math.random() - 0.5) * w.span; whales.push(w); }
  while (whales.length > want) whales.pop();
  while (backWhales.length < 2) backWhales.push({ x: Math.random() * 900, y: 40 + backWhales.length * 120, dir: backWhales.length ? -1 : 1, speed: 6 + Math.random() * 3, ph: Math.random() * 6 });
}
function pickWalkTarget(w) {
  const list = D.walkable.length ? D.walkable : D.order, [tx, ty] = list[Math.floor(Math.random() * list.length)];
  w.tx = tx + 0.3 + Math.random() * 0.4; w.ty = ty + 0.3 + Math.random() * 0.4;
}
function syncWalkers() {
  const want = Math.min(Math.ceil(D.warga / 2), 12);
  while (walkers.length < want && D.order.length) {
    const src = D.houses.length ? D.houses[walkers.length % D.houses.length] : D.order[0];
    const w = Object.assign(wargaRumah(walkers.length), { x: src[0] + 0.5, y: src[1] + 0.9, wait: Math.random() * 2, sp: 0.45 + Math.random() * 0.25, id: walkers.length });
    pickWalkTarget(w); walkers.push(w);
  }
  while (walkers.length > want) walkers.pop();
  for (const w of walkers) if (!isLand(Math.floor(w.x), Math.floor(w.y))) { const s = D.order[0]; w.x = s[0] + 0.5; w.y = s[1] + 0.5; pickWalkTarget(w); }
}
function burst(wx, wy, n, cols, speed = 30) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = speed * (0.4 + Math.random() * 0.8);
    sparks.push({ x: wx, y: wy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 10, life: 0.6 + Math.random() * 0.5, col: cols[i % cols.length] });
  }
}
function popup(wx, wy, text, col = '#7ff5ff') { popups.push({ x: wx, y: wy, text, col, life: 1.4 }); }

// ---------------------------------------------------------------------
// Mode Bangun / Jelajah & jeda
// ---------------------------------------------------------------------
function paused() {
  return !!DLG.q || ceritaI >= 0 || !$('statusWin').hidden || !$('namaWin').hidden || !$('konfirm').hidden || !$('menuWin').hidden || !$('tokoWin').hidden || !$('jiwaWin').hidden;
}
function setMode(m) {
  S.rpg.mode = m;
  document.body.classList.toggle('m-bangun', m === 'bangun');
  document.body.classList.toggle('m-jelajah', m === 'jelajah');
  selectTool(null); INPUT.jx = INPUT.jy = 0; INPUT.fire = false; joy = null; aimPtr = null;
  $('b-mode').querySelector('img').src = ICON[m === 'bangun' ? 'jelajah' : 'bangun'];
  $('b-mode').title = m === 'bangun' ? 'Kembali menjelajah' : 'Mode bangun kota';
  if (m === 'bangun') {
    camX = (D.bounds.minX + D.bounds.maxX) / 2; camY = (D.bounds.minY + D.bounds.maxY) / 2 + 24;
    if (islandAt(S.rpg.x, S.rpg.y) !== -2) toast('Mode bangun: kamu sedang melihat Pulau Rumah.');
  }
  updateHUD(); save();
}

// ---------------------------------------------------------------------
// Input
// ---------------------------------------------------------------------
function bufToWorld(bx, by) {
  const wx = bx - Math.round(bufW / 2 - camX), wy = by - Math.round(bufH / 2 - camY) + 6;
  return [(wx / 16 + wy / 8) / 2, (wy / 8 - wx / 16) / 2];
}
const COARSE = matchMedia('(pointer: coarse)').matches;
const pointers = new Map(); let drag = null, pinch = null, joy = null, aimPtr = null;
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => {
  if (DLG.q) { advanceDialog(); return; }
  if (ceritaI >= 0) { advanceCerita(); return; }
  if (paused()) return;
  if (jelajah()) {
    const [bx, by] = screenToBuf(e.clientX, e.clientY);
    if (tapWhale(bx, by)) return;
    cv.setPointerCapture(e.pointerId);
    if (e.clientX < innerWidth * 0.5 && !joy) { joy = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY }; return; }
    if (cobaBicara()) return;
    aimPtr = e.pointerId; INPUT.aim = bufToWorld(bx, by); INPUT.fire = true;
    return;
  }
  cv.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 1) drag = { x: e.clientX, y: e.clientY, cx: camX, cy: camY, moved: false };
  else if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; drag = null; }
});
cv.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') hover = screenToBuf(e.clientX, e.clientY);
  if (joy && e.pointerId === joy.id) {
    joy.x = e.clientX; joy.y = e.clientY;
    const R = 46, dx = (joy.x - joy.x0) / R, dy = (joy.y - joy.y0) / R, L = Math.hypot(dx, dy);
    INPUT.jx = L > 1 ? dx / L : dx; INPUT.jy = L > 1 ? dy / L : dy;
    return;
  }
  if (aimPtr === e.pointerId) { const [bx, by] = screenToBuf(e.clientX, e.clientY); INPUT.aim = bufToWorld(bx, by); return; }
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch && pointers.size === 2) {
    const [a, b] = [...pointers.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d / pinch.d > 1.35) { setZoom(1); pinch.d = d; } else if (d / pinch.d < 0.74) { setZoom(-1); pinch.d = d; }
  } else if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 7) drag.moved = true;
    if (drag.moved) { camX = drag.cx - dx * dpr / PX; camY = drag.cy - dy * dpr / PX; clampCam(); }
  }
});
const endPointer = e => {
  if (joy && e.pointerId === joy.id) { joy = null; INPUT.jx = INPUT.jy = 0; }
  if (aimPtr === e.pointerId) { aimPtr = null; INPUT.fire = false; INPUT.aim = null; }
  if (drag && !drag.moved && pointers.size === 1 && e.type === 'pointerup' && !jelajah()) { const [bx, by] = screenToBuf(e.clientX, e.clientY); tap(bx, by); }
  pointers.delete(e.pointerId); if (pointers.size < 2) pinch = null; if (!pointers.size) drag = null;
};
cv.addEventListener('pointerup', endPointer); cv.addEventListener('pointercancel', endPointer);
cv.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hover = null; });
cv.addEventListener('wheel', e => { e.preventDefault(); setZoom(e.deltaY < 0 ? 1 : -1); }, { passive: false });

function holdBtn(id, down, up) {
  const b = $(id);
  b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch (er) { /* abaikan */ } down(); });
  if (up) for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, up);
  b.addEventListener('contextmenu', e => e.preventDefault());
}
holdBtn('a-serang', () => { if (cobaBicara()) return; INPUT.fire = true; INPUT.aim = null; }, () => { if (aimPtr === null) INPUT.fire = false; });
holdBtn('a-angin', () => useSkill('angin'));
holdBtn('a-dash', () => useSkill('dash'));
holdBtn('a-bintang', () => useSkill('bintang'));
holdBtn('a-ramuan', () => usePotion());
holdBtn('a-s1', () => pakaiJiwa(0));
holdBtn('a-s2', () => pakaiJiwa(1));
$('b-mode').onclick = () => { sfx('klik'); setMode(jelajah() ? 'bangun' : 'jelajah'); };
$('b-status').onclick = () => { if (!paused() && S.rpg.intro) { sfx('buka'); openStatus(false); } };
$('b-plus').onclick = () => { sfx('klik'); setZoom(1); };
$('b-minus').onclick = () => { sfx('klik'); setZoom(-1); };
$('mn-semua').onclick = () => { save(); location.href = '../'; };
$('b-waktu').onclick = () => { sfx('klik'); skipTo = skyAt(S.tod).dark > 0.4 ? 1.1 : 0.66; tutupMenu(); };

// Layar penuh, suara, dan menu pengaturan
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
const fsBisa = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const terpasang = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
function layarPenuh() {
  sfx('klik');
  try {
    if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else {
      const el = document.documentElement, r = (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' });
      if (r && r.catch) r.catch(() => toast('Browser menolak layar penuh. Coba lagi dari menu browser.'));
    }
  } catch (e) { toast('Layar penuh tidak didukung di browser ini.'); }
}
function ikonAtas() {
  $('b-layar').querySelector('img').src = ICON2[fsEl() ? 'layar2' : 'layar'];
  $('b-layar').title = fsEl() ? 'Keluar dari layar penuh (F)' : 'Layar penuh (F)';
  $('mn-layar').textContent = fsEl() ? '⛶ Keluar layar penuh' : '⛶ Layar penuh';
  $('b-suara').querySelector('img').src = ICON2[AU.set.bisu ? 'bisu' : 'suara'];
  $('b-suara').title = AU.set.bisu ? 'Nyalakan suara (M)' : 'Matikan suara (M)';
}
function bisu(v) { AU.set.bisu = v; simpanSuara(); aturVolume(); ikonAtas(); if (!v) sfx('klik'); }
function bukaMenu() {
  if (paused() && $('menuWin').hidden) return;
  sfx('buka'); $('mn-musik').value = Math.round(AU.set.musik * 100); $('mn-efek').value = Math.round(AU.set.efek * 100);
  $('b-pasang').hidden = !installEvt; $('menuWin').hidden = false;
}
function tutupMenu() { $('menuWin').hidden = true; }
for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, () => { ikonAtas(); setTimeout(resize, 120); });
$('b-layar').onclick = layarPenuh;
$('mn-layar').onclick = () => { layarPenuh(); tutupMenu(); };
$('b-suara').onclick = () => bisu(!AU.set.bisu);
$('b-menu').onclick = bukaMenu;
$('mn-tutup').onclick = tutupMenu;
$('menuWin').addEventListener('pointerdown', e => { if (e.target.id === 'menuWin') tutupMenu(); });
$('mn-musik').oninput = e => { AU.set.musik = e.target.value / 100; if (AU.set.bisu) bisu(false); aturVolume(); simpanSuara(); };
$('mn-efek').oninput = e => { AU.set.efek = e.target.value / 100; if (AU.set.bisu) bisu(false); aturVolume(); simpanSuara(); };
$('mn-efek').onchange = () => sfx('kristal');
$('tk-tutup').onclick = tutupToko;
$('tokoWin').addEventListener('pointerdown', e => { if (e.target.id === 'tokoWin') tutupToko(); });
$('dialog').addEventListener('pointerdown', e => { e.preventDefault(); advanceDialog(); });
$('cerita').addEventListener('pointerdown', e => { e.preventDefault(); advanceCerita(); });
$('nm-form').addEventListener('submit', e => { e.preventDefault(); submitName(); });
$('st-tutup').onclick = closeStatus;
$('st-ulang').onclick = () => { tutupMenu(); $('konfirm').hidden = false; $('k-batal').focus(); };
$('k-batal').onclick = () => { $('konfirm').hidden = true; };
$('konfirm').addEventListener('pointerdown', e => { if (e.target.id === 'konfirm') $('konfirm').hidden = true; });
$('k-ya').onclick = () => {
  $('konfirm').hidden = true;
  newGame(); S.seen = true;
  whales.length = 0; walkers.length = 0; foes.length = 0; shots.length = 0; drops.length = 0; bossFoe = null; $('bossbar').hidden = true;
  for (const P of PULAU) { P.mass = null; P.spawned = false; P.sisaT = 0; P.eliteT = 0; }
  for (const k of ['orbs', 'antre', 'tanda', 'kilat', 'nyala']) JW[k].length = 0;
  $('jiwaWin').hidden = true; JW.buka = null;
  H.area = undefined; mapChanged(); syncWhales(); setMode('jelajah'); startIntro();
};
window.addEventListener('resize', resize);
window.addEventListener('blur', () => { INPUT.keys.clear(); INPUT.fire = false; });
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (e.target && e.target.tagName === 'INPUT') return;
  if (k === 'escape') {
    if (!$('konfirm').hidden) $('konfirm').hidden = true; else if (!$('statusWin').hidden) closeStatus();
    else if (!$('tokoWin').hidden) tutupToko(); else if (!$('menuWin').hidden) tutupMenu(); else if (!$('jiwaWin').hidden) tutupJiwa(); else selectTool(null);
    return;
  }
  if (ceritaI >= 0 && (k === ' ' || k === 'enter')) { e.preventDefault(); advanceCerita(); return; }
  if (DLG.q && (k === ' ' || k === 'enter' || k === 'j' || k === 'e')) { e.preventDefault(); advanceDialog(); return; }
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab'].includes(k)) e.preventDefault();
  if (e.repeat) return;
  if (k === 'f' && fsBisa && !paused()) { layarPenuh(); return; }
  if (k === 'm') { bisu(!AU.set.bisu); return; }
  if ((k === 'e' || k === ' ' || k === 'j' || k === 'enter') && cobaBicara()) { e.preventDefault(); return; }
  INPUT.keys.add(k);
  if (k === 'k') useSkill('angin'); else if (k === 'l' || k === 'shift') useSkill('dash');
  else if (k === 'u') useSkill('bintang'); else if (k === 'h') usePotion();
  else if (k === 'q' || k === '1') pakaiJiwa(0); else if (k === 'r' || k === '2') pakaiJiwa(1);
  else if (k === 'b' && S.rpg.intro && !paused()) setMode(jelajah() ? 'bangun' : 'jelajah');
  else if ((k === 'i' || k === 'tab') && S.rpg.intro && !paused()) openStatus(false);
});
window.addEventListener('keyup', e => INPUT.keys.delete(e.key.toLowerCase()));

// Pasang sebagai aplikasi (PWA): tombol ⤓ muncul kalau browser mengizinkan.
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; $('b-pasang').hidden = false; });
window.addEventListener('appinstalled', () => { installEvt = null; $('b-pasang').hidden = true; toast('Pulau Langit sudah ada di layar utama.'); });
$('b-pasang').onclick = async () => {
  if (!installEvt) return;
  const ev = installEvt; installEvt = null; $('b-pasang').hidden = true; tutupMenu();
  try { await ev.prompt(); } catch (e) { /* dibatalkan */ }
};
try {
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('../sw.js').catch(() => {});
} catch (e) { /* service worker tidak tersedia */ }
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });

// ---------------------------------------------------------------------
// Pembaruan tiap bingkai
// ---------------------------------------------------------------------
let saveT = 0, missionT = 0, rpgHudT = 0, laguT = 0;
function laguSekarang() {
  if (ceritaI >= 0) return 'prolog';
  if (!jelajah()) return 'rumah';
  if (pusatFoe() && !H.dead) return 'bos';
  const ia = islandAt(S.rpg.x, S.rpg.y);
  if (ia === -2) return 'rumah';
  if (ia >= 0) { const P = PULAU[ia]; if (P.kota) return 'kota'; if (isKabut(P)) return 'kabut'; }
  return 'jelajah';
}
function update(dt) {
  if (skipTo !== null) { S.tod += dt * 0.22; if (S.tod >= skipTo) { S.tod = skipTo % 1; skipTo = null; } }
  else S.tod += dt / DAY_LEN;
  S.tod %= 1;
  S.kristal += D.income * dt;
  for (const w of whales) {
    w.x += w.dir * w.speed * dt; w.cool = Math.max(0, w.cool - dt);
    w.y = w.baseY + Math.sin(T * 0.6 + w.ph) * 5;
    if (Math.abs(w.x - camX) > w.span + 30 || Math.abs(w.y - camY) > bufH * 0.9) spawnWhale(w, false);
  }
  for (const w of backWhales) w.x += w.dir * w.speed * dt;
  for (const w of walkers) {
    if (w.wait > 0) { w.wait -= dt; w.moving = false; continue; }
    const dx = w.tx - w.x, dy = w.ty - w.y, d = Math.hypot(dx, dy);
    if (d < 0.04) { w.wait = 1 + Math.random() * 3; pickWalkTarget(w); continue; }
    const s = Math.min(d, w.sp * dt); w.x += dx / d * s; w.y += dy / d * s; w.moving = true; w.fx = dx; w.fy = dy; w.walkT += dt;
  }
  const sk = skyAt(S.tod);
  lanternTimer -= dt;
  if (sk.dark > 0.55 && lanternTimer <= 0 && D.houses.length) {
    lanternTimer = 1.5 + Math.random() * 2.5;
    const [hx, hy] = D.houses[Math.floor(Math.random() * D.houses.length)], p = tileXY(hx, hy);
    lanterns.push({ x: p.x + (Math.random() - 0.5) * 10, y: p.y - 26, ph: Math.random() * 6, life: 16 });
  }
  for (let i = lanterns.length - 1; i >= 0; i--) { const l = lanterns[i]; l.y -= 5 * dt; l.life -= dt; if (l.life <= 0) lanterns.splice(i, 1); }
  for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 40 * dt; s.life -= dt; if (s.life <= 0) sparks.splice(i, 1); }
  for (let i = popups.length - 1; i >= 0; i--) { const p = popups[i]; p.y -= 12 * dt; p.life -= dt; if (p.life <= 0) popups.splice(i, 1); }
  updateDialog(dt);
  updateRPG(dt);
  updateWarga(dt);
  if ((laguT -= dt) <= 0) { laguT = 0.5; AU.malam = sk.dark > 0.5; putarLagu(laguSekarang()); }
  if (jelajah()) { // kamera mengikuti pahlawan
    const p = toScr(S.rpg.x, S.rpg.y), k = Math.min(1, dt * 5);
    camX += (p.x - camX) * k; camY += (p.y - 14 - camY) * k;
  }
  if ((missionT -= dt) <= 0) { missionT = 0.4; checkMission(); }
  if ((hudT -= dt) <= 0) { hudT = 0.25; updateHUD(); refreshTools(); }
  if ((rpgHudT -= dt) <= 0) { rpgHudT = 0.08; updateRpgHUD(); }
  if ((saveT -= dt) <= 0) { saveT = 5; save(); }
}
function updateRpgHUD() {
  const R = S.rpg;
  $('hr-nama').textContent = R.nama || 'Penjaga'; $('hr-lv').textContent = 'Lv ' + R.lvl; $('hr-kristal').textContent = fmt(S.kristal);
  $('hr-hp').style.width = (R.hp / maxHp() * 100) + '%'; $('hr-hpt').textContent = `${Math.ceil(R.hp)}/${maxHp()}`;
  $('hr-mp').style.width = (R.mp / maxMp() * 100) + '%'; $('hr-mpt').textContent = `${Math.floor(R.mp)}/${maxMp()}`;
  $('hr-exp').style.width = (R.exp / expNeed(R.lvl) * 100) + '%';
  for (const k of ['angin', 'dash', 'bintang']) {
    const b = $('a-' + k); b.style.setProperty('--cd', (H.cd[k] / SKILL[k].cd).toFixed(3));
    b.classList.toggle('poor', R.mp < SKILL[k].mp);
  }
  $('a-bintang').classList.toggle('lock', !bintangOK());
  for (let i = 0; i < 2; i++) { // slot skill Cermin Jiwa
    const k = R.slot[i], b = $('a-s' + (i + 1));
    if (b.dataset.k !== (k || '')) {
      b.dataset.k = k || ''; b.hidden = !k;
      if (k) { b.querySelector('img').src = ICON3[k]; b.style.borderColor = JIWA[k].warna; b.title = `${JIWA[k].nama} (${i ? 'R / 2' : 'Q / 1'})`; }
    }
    if (k) { b.style.setProperty('--cd', (H.cd[k] / JIWA[k].cd).toFixed(3)); b.classList.toggle('poor', R.mp < JIWA[k].mp); }
  }
  $('a-ramuan').querySelector('.cnt').textContent = R.ram;
  const bicara = !!wargaDekat(), ser = $('a-serang');
  if (ser.dataset.mode !== (bicara ? 'b' : diKota() ? 'k' : 's')) {
    ser.dataset.mode = bicara ? 'b' : diKota() ? 'k' : 's';
    ser.querySelector('img').src = bicara ? ICON2.bicara : ICON.serang; ser.classList.toggle('bicara', bicara); ser.classList.toggle('aman', !bicara && diKota());
    ser.title = bicara ? 'Bicara (E / Spasi)' : 'Bola Cahaya (Spasi / J)';
  }
  const pf = pusatFoe();
  if (pf) {
    $('bossbar').hidden = false; $('bb-i').style.width = (Math.max(0, pf.hp) / pf.max * 100) + '%';
    if ($('bb-nama').textContent !== pf.T.nama) $('bb-nama').textContent = pf.T.nama;
  } else $('bossbar').hidden = true;
  document.body.classList.toggle('boss', !$('bossbar').hidden);
  document.body.classList.toggle('jeda', paused());
}

// ---------------------------------------------------------------------
// Menggambar
// ---------------------------------------------------------------------
function drawSkyCache(sk) {
  const key = `${sk.top}${sk.bot}${bufW}x${bufH}`;
  if (key === skyKey) return; skyKey = key;
  const img = skyC.g.createImageData(bufW, bufH), d = img.data, A = hexRgb(sk.top), B = hexRgb(sk.bot), STEPS = 9;
  for (let y = 0; y < bufH; y++) {
    const t = y / Math.max(1, bufH - 1) * STEPS;
    for (let x = 0; x < bufW; x++) {
      const b = Math.min(STEPS, Math.floor(t + BAYER[(y & 3) * 4 + (x & 3)] / 16)) / STEPS, i = (y * bufW + x) * 4;
      d[i] = A[0] + (B[0] - A[0]) * b; d[i + 1] = A[1] + (B[1] - A[1]) * b; d[i + 2] = A[2] + (B[2] - A[2]) * b; d[i + 3] = 255;
    }
  }
  skyC.g.putImageData(img, 0, 0);
}
const STARS = Array.from({ length: 140 }, (_, i) => [hash(i, 1), hash(i, 2) * 0.75, hash(i, 3)]);
function drawSkyDecor(g, sk) {
  if (sk.dark > 0.15) for (const [sx, sy, s] of STARS) {
    const a = sk.dark * (0.5 + 0.5 * Math.sin(T * (1 + s * 2) + s * 40));
    if (a < 0.15) continue;
    g.globalAlpha = a; px(g, Math.floor(sx * bufW), Math.floor(sy * bufH), s > 0.85 ? C.y1 : '#ffffff');
    if (s > 0.93) { px(g, Math.floor(sx * bufW) - 1, Math.floor(sy * bufH), '#cfe6ff'); px(g, Math.floor(sx * bufW) + 1, Math.floor(sy * bufH), '#cfe6ff'); }
  }
  g.globalAlpha = 1;
  if (sk.dark > 0.5) {
    const a = (sk.dark - 0.5) * 1.6;
    for (let x = 0; x < bufW; x += 1) {
      const y = bufH * 0.16 + Math.sin(x * 0.025 + T * 0.4) * 10 + Math.sin(x * 0.011 - T * 0.25) * 14;
      const h = 14 + Math.sin(x * 0.05 + T) * 6;
      g.globalAlpha = a * (0.10 + 0.08 * Math.sin(x * 0.07 + T * 0.8));
      g.fillStyle = '#7dffc8'; g.fillRect(x, y, 1, h);
      g.globalAlpha = a * 0.08; g.fillStyle = '#c08bff'; g.fillRect(x, y + h, 1, h * 0.7);
    }
    g.globalAlpha = 1;
  }
  const sunOn = S.tod < 0.58, k = sunOn ? S.tod / 0.58 : (S.tod - 0.58) / 0.42;
  const x = Math.round(bufW * (0.12 + 0.76 * k)), y = Math.round(bufH * (0.42 - 0.3 * Math.sin(Math.PI * k)));
  if (sunOn) { glow(g, x, y, 34, 'rgba(255,230,170,0.5)'); disc(g, x, y, 7, C.y1); disc(g, x - 1, y - 1, 4, '#fffbe6'); }
  else { glow(g, x, y, 26, 'rgba(200,210,255,0.35)'); disc(g, x, y, 6, '#f4f1ff'); disc(g, x + 3, y - 2, 5, sk.top); }
}
function glow(g, x, y, r, col) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
function drawWhale(g, w, ox, oy, scale, glows) {
  const fr = Math.floor(T * 2.5 + w.ph) % 4, sp = (w.dir > 0 ? SPR.whaleR : SPR.whaleL)[fr];
  const x = Math.round(w.x + ox), y = Math.round(w.y + oy);
  if (scale === 1) {
    g.drawImage(sp.c, x - sp.ox, y - sp.oy);
    if (glows) for (const q of sp.glows) glows.push({ ...q, x: x + q.x, y: y + q.y });
    if (w.calf) {
      const cx = x - w.dir * 44, cy = y + 12 + Math.round(Math.sin(T * 0.9 + w.ph) * 2), cs = (w.dir > 0 ? SPR.whaleR : SPR.whaleL)[(fr + 1) % 4];
      g.drawImage(cs.c, cx - (cs.ox >> 1), cy - (cs.oy >> 1), cs.c.width >> 1, cs.c.height >> 1);
    }
  } else g.drawImage(sp.c, x - sp.ox * scale, y - sp.oy * scale, sp.c.width * scale, sp.c.height * scale);
}
function drawWaterfall(g, cx, cy, side) {
  for (let i = 4; i <= 11; i++) {
    const x = side === 'L' ? cx - 16 + i : cx + i, yb = side === 'L' ? cy + 7 - ((15 - i) >> 1) : cy + 7 - (i >> 1);
    const len = 64 + (i % 3) * 7, edge = i === 4 || i === 11;
    for (let y = yb; y < yb + len; y++) {
      const f = (y - yb) / len;
      if (f > 0.55 && BAYER[(y & 3) * 4 + (x & 3)] / 16 < (f - 0.55) / 0.45) continue;
      const s = ((y - Math.floor(T * 36) + i * 5) >> 2) & 3;
      px(g, x, y, edge ? C.wa3 : s === 0 ? C.wa1 : s === 3 ? C.wa3 : C.wa2);
    }
  }
  const mx = side === 'L' ? cx - 8 : cx + 8, my = cy + 3 + 62;
  for (let k = 0; k < 6; k++) { const a = T * 2 + k; px(g, Math.round(mx + Math.sin(a * 1.3) * 7), Math.round(my + Math.cos(a) * 3), '#ffffff'); }
}
function shadow(g, x, y, rx, ry, a = 0.22) { g.globalAlpha = a; g.fillStyle = C.ol; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
const kabutCache = new Map();
const kabutVer = s => { let t = kabutCache.get(s); if (!t) { t = tinted(s, KABUT_TINT); kabutCache.set(s, t); } return t; };
function decorSprite(d) {
  if (d.kota) return SPR3[d.t][d.v];
  if (d.t === 'peti') return SPR2.peti[S.rpg.peti[d.key] ? 1 : 0];
  if (d.t === 'pohon') return SPR.pohon[d.v];
  return SPR2[d.t][d.v];
}
function heroSprite() {
  const front = H.fx + H.fy >= -0.01, right = H.fx - H.fy >= 0;
  const set = SPR2.hero[(front ? 'f' : 'b') + (right ? 'R' : 'L')];
  if (H.cast > 0) return { s: set.cast, bob: 0, right };
  const f = H.moving ? Math.floor(H.walkT * 8) % 4 : 0;
  return { s: set.walk[f], bob: f % 2 ? -1 : 0, right };
}
// Aura api hitam pahlawan: lidah api di kepala, asap naik, dan pusaran di badan
const ASAP = [];
let asapT = 0, asapLalu = 0;
const gelapCache = new Map();
const gelapVer = s => { let t = gelapCache.get(s); if (!t) { t = tinted(s, '#1a1424'); gelapCache.set(s, t); } return t; };
function apiKepalaKolom(x, y) {
  // lidah api runcing terpisah-pisah, bergoyang sendiri-sendiri, condong melawan arah gerak
  const lean = H.moving ? -Math.sign(H.fx - H.fy || 1) * (H.dash > 0 ? 3 : 1.4) : 0.5 * Math.sin(T * 2.3);
  const kol = [];
  for (let i = -4; i <= 4; i++) {
    const base = [1.5, 4.5, 1, 7.5, 2, 9.5, 2, 5.5, 1.5][i + 4], y0 = y + (Math.abs(i) === 4 ? 2 : 0);
    const h = Math.round(base + 1.4 * Math.sin(T * 10 + i * 2.3) + 0.9 * Math.sin(T * 17.3 + i * 4.1));
    if (h > 0) kol.push([i, h, y0]);
  }
  const at = (i, k, h) => Math.round(x + i + lean * (k / Math.max(1, h)) * Math.min(1, h / 5));
  return { kol, at };
}
function apiKepalaLuar(W, A) {
  // lapisan ungu gelap di belakang (digambar sebelum badan supaya tidak menutupi kepala)
  W.fillStyle = '#231a33';
  for (const [i, h, y0] of A.kol) for (let k = 0; k < h; k++) W.fillRect(A.at(i, k, h) - 1, y0 - k - (k === h - 1 ? 1 : 0), 3, 1 + (k === h - 1 ? 1 : 0));
}
function apiKepala(W, A, putih) {
  for (const [i, h, y0] of A.kol) {
    for (let k = 0; k < h; k++) {
      const q = k / h;
      W.fillStyle = putih ? '#ffffff' : k === h - 1 ? (h > 3 ? HW.f4 : HW.f3) : k === h - 2 ? HW.f3 : q > 0.55 ? HW.f2 : q > 0.25 ? HW.f1 : HW.f0;
      W.fillRect(A.at(i, k, h), y0 - k, 1, 1);
    }
    if (!putih && h > 5 && Math.sin(T * 7 + i * 5) > 0.6) { W.fillStyle = HW.f3; W.fillRect(A.at(i, h, h), y0 - h - 1, 1, 1); } // bara lepas
  }
}
function pusaranAura(W, x, y, depan) {
  // dua pita asap hitam yang berputar di sekitar badan
  for (let k = 0; k < 2; k++) for (let j = 0; j < 7; j++) {
    const a = T * 2.1 + k * Math.PI - j * 0.2, sn = Math.sin(a);
    if ((sn > 0) !== depan) continue;
    const px_ = Math.round(x + Math.cos(a) * 9), py_ = Math.round(y - 10 + sn * 3.5 - j * 0.6 + Math.sin(T * 3 + k) * 2);
    W.globalAlpha = 0.5 * (1 - j / 7); W.fillStyle = j < 2 ? '#0e0b14' : '#241c30';
    W.fillRect(px_, py_, j < 3 ? 2 : 1, 1);
  }
  W.globalAlpha = 1;
}
function drawHero(W, ox, oy, glows, fx) {
  const R = S.rpg, p = toScr(R.x, R.y), x = Math.round(p.x + ox), y = Math.round(p.y + oy);
  for (const t of H.trail) {
    const q = toScr(t.x, t.y), set = SPR2.hero[(t.front ? 'f' : 'b') + (t.right ? 'R' : 'L')], s = gelapVer(set.walk[1]);
    W.globalAlpha = t.life * 2; W.drawImage(s.c, Math.round(q.x + ox - s.ox), Math.round(q.y + oy - s.oy)); W.globalAlpha = 1;
  }
  // asap yang naik dari kepala (koordinat dunia-layar, jadi tertinggal saat berjalan)
  const dtA = Math.min(0.1, Math.max(0, T - asapLalu)); asapLalu = T;
  if (H.dead <= 0) {
    asapT += dtA;
    while (asapT > 0.07) {
      asapT -= 0.07;
      ASAP.push({ x: p.x + (Math.random() - 0.5) * 6, y: p.y + KEPALA_Y - 5 - Math.random() * 3, vx: (Math.random() - 0.5) * 4, vy: -10 - Math.random() * 8, life: 0.9, ph: Math.random() * 6 });
    }
  }
  for (let i = ASAP.length - 1; i >= 0; i--) { const a = ASAP[i]; a.life -= dtA; a.x += (a.vx + Math.sin(T * 4 + a.ph) * 4) * dtA; a.y += a.vy * dtA; if (a.life <= 0) ASAP.splice(i, 1); }
  if (H.dead > 0) { W.globalAlpha = Math.max(0, H.dead / 2.2); }
  shadow(W, x, y, 6, 2.5);
  const { s: s0, bob, right } = heroSprite();
  const putih = H.inv > 0 && H.dash <= 0 && Math.floor(T * 18) % 2, s = putih ? SPR2.white.get(s0) : s0;
  const al = W.globalAlpha;
  const A = apiKepalaKolom(x - (right ? 0 : 1), y + bob + KEPALA_Y);
  if (!putih) { pusaranAura(W, x, y, false); W.globalAlpha = al; apiKepalaLuar(W, A); }
  W.drawImage(s.c, x - s.ox, y - s.oy);
  apiKepala(W, A, putih);
  if (!putih) pusaranAura(W, x, y, true);
  W.globalAlpha = al;
  for (const a of ASAP) {
    const q = a.life / 0.9, sz = q > 0.55 ? 2 : 1;
    W.globalAlpha = al * Math.min(1, q * 1.4) * 0.85; W.fillStyle = q > 0.7 ? HW.f1 : q > 0.35 ? HW.f2 : HW.f3;
    W.fillRect(Math.round(a.x + ox), Math.round(a.y + oy), sz, sz);
  }
  W.globalAlpha = 1;
  for (const q of s.glows) { glows.push({ ...q, x: x + q.x, y: y + q.y }); if (H.cast > 0) fx.push({ x: x + q.x, y: y + q.y, r: 12, col: 'rgba(190,160,255,0.8)' }); }
}
const esCache = new Map();
const esVer = s => { let t = esCache.get(s); if (!t) { t = tinted(s, '#cdf2ff'); esCache.set(s, t); } return t; };
function drawFoe(W, e, ox, oy, glows, fx) {
  const p = toScr(e.x, e.y), x = Math.round(p.x + ox), y = Math.round(p.y + oy), P = PULAU[e.pi], set = P.liar ? SPR4.liar[P.bioma] : SPR2;
  let s;
  if (e.T.elite) s = spriteElite(e);
  else if (e.type === 'slime') s = set.slime[e.hop > 0 ? 2 : e.land > 0 ? 1 : 0];
  else if (e.type === 'boss') s = SPR2.boss[e.state === 'lompat' ? 2 : (e.land > 0 || e.state === 'bidik') ? 1 : e.hop > 0 ? 2 : 0];
  else if (e.type === 'bat') s = set.bat[Math.floor(T * 10 + e.ph) % 2];
  else if (e.type === 'eye') s = set.eye[e.cd < 0.45 ? 0 : Math.sin(T * 0.8 + e.ph) > 0.96 ? 2 : 0];
  else s = SPR2.inti;
  const sz = e.type === 'boss' ? 26 : e.T.elite ? 15 : e.type === 'core' ? 13 : 7;
  shadow(W, x, y, sz, sz * 0.4, e.z > 4 ? 0.14 : 0.24);
  const img = e.flash > 0 ? SPR2.white.get(s) : s, zz = Math.round(e.z);
  if (e.state === 'tidur') W.globalAlpha = 0.85;
  W.drawImage(img.c, x - s.ox, y - zz - s.oy);
  if (e.slow > 0 && e.flash <= 0) { W.globalAlpha = 0.45; W.drawImage(esVer(s).c, x - s.ox, y - zz - s.oy); }
  W.globalAlpha = 1;
  for (const q of s.glows) glows.push({ ...q, x: x + q.x, y: y - zz + q.y });
  if (e.type === 'core' && shielded(e)) {
    W.globalAlpha = 0.55 + 0.25 * Math.sin(T * 5);
    drawEllipseDots(W, x, y - 19, 17, 20, '#ff9fe0', 2); drawEllipseDots(W, x, y - 19, 15, 18, '#ffffff', 5);
    W.globalAlpha = 1;
  }
  if (e.type === 'core') {
    const pul = 0.6 + 0.4 * Math.sin(T * 3);
    fx.push({ x, y: y - 20, r: 16 + pul * 8, col: `rgba(255,80,200,${0.35 + 0.25 * pul})` });
    for (let k = 0; k < 4; k++) { const a = T * 1.4 + k * Math.PI / 2, sx = Math.round(x + Math.cos(a) * 14), sy = Math.round(y - 20 + Math.sin(a) * 5); rect(W, sx, sy, 2, 3, '#5b4790'); px(W, sx, sy, '#ff6fd8'); }
  }
  if (e.type === 'eye' && e.cd < 0.45) fx.push({ x, y: y - zz, r: 10, col: 'rgba(255,90,210,0.7)' });
  if (e.hp < e.max && e.type !== 'boss' && !e.T.elite) {
    const w = e.type === 'core' ? 24 : 14, top = y - zz - s.oy - 3;
    rect(W, x - (w >> 1) - 1, top - 1, w + 2, 4, C.ol); rect(W, x - (w >> 1), top, w, 2, '#4a2a3a');
    rect(W, x - (w >> 1), top, Math.max(1, Math.round(w * e.hp / e.max)), 2, '#ff7a8a');
  }
}
function drawRing(g, r, ox, oy) {
  const t = 1 - r.life / r.max, rad = r.r0 + (r.r1 - r.r0) * t, p = toScr(r.x, r.y), cx = p.x + ox, cy = p.y + oy;
  const rx = rad * 22.6, ry = rad * 11.3, n = Math.max(16, Math.round(rx * 1.6));
  g.globalAlpha = Math.max(0, 1 - t); g.fillStyle = r.col;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.fillRect(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), 1, 1); }
  g.globalAlpha = 1;
}
function drawEllipseDots(g, cx, cy, rx, ry, col, step) {
  g.fillStyle = col; const n = Math.round(rx * 1.4);
  for (let i = 0; i < n; i += step) { const a = i / n * Math.PI * 2; g.fillRect(Math.round(cx + Math.cos(a) * rx), Math.round(cy + Math.sin(a) * ry), 1, 1); }
}

function render() {
  const sk = skyAt(S.tod), g = buf.g, W = wl.g, glows = [], fx = [];
  const sx0 = shake > 0 ? Math.round((Math.random() - 0.5) * shake) : 0, sy0 = shake > 0 ? Math.round((Math.random() - 0.5) * shake) : 0;
  const ox = Math.round(bufW / 2 - camX) + sx0, oy = Math.round(bufH / 2 - camY) + sy0;
  if (massDirty) buildMass();

  // --- langit ---
  drawSkyCache(sk);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  g.drawImage(skyC.c, 0, 0);
  drawSkyDecor(g, sk);

  // --- latar jauh ---
  W.clearRect(0, 0, bufW, bufH);
  const pv = (p, wx, wy, spanX, spanY, m = 60) => [Math.round(wrap(wx - camX * p, spanX) - m), Math.round(wrap(wy - camY * p, spanY) - m)];
  const SPX = bufW + 260, SPY = bufH + 200;
  W.globalAlpha = 0.75;
  for (let i = 0; i < 6; i++) {
    const s = SPR.far[i % 3], [x, y] = pv(0.3, hash(i, 41) * 2000 + Math.sin(T * 0.2 + i) * 4, hash(i, 42) * 2000 + Math.sin(T * 0.3 + i * 2) * 3, SPX, SPY);
    W.drawImage(s.c, x - s.ox, y - s.oy);
  }
  W.globalAlpha = 0.55;
  for (const w of backWhales) { const [x, y] = pv(0.45, w.x, w.y + Math.sin(T * 0.5 + w.ph) * 4, SPX, SPY); drawWhale(W, { ...w, x, y }, 0, 0, 0.5); }
  W.globalAlpha = 1;
  for (let k = 0; k < 16; k++) {
    const s = SPR.cloud[k % 4], [x, y] = pv(0.7, hash(k, 7) * 3000 + T * 4, hash(k, 8) * 3000, SPX, SPY);
    W.drawImage(s.c, x - s.ox, y - s.oy);
  }
  // Paus Agung Nirmala berenang di belakang Pulau Rumah
  {
    const hc = D.bounds, bx = (hc.minX + hc.maxX) / 2, ph = T * 0.035, dir = Math.cos(ph) >= 0 ? 1 : -1;
    const sp = (dir > 0 ? SPR2.nirmalaR : SPR2.nirmalaL)[Math.floor(T * 1.6) % 4];
    const x = Math.round(bx + Math.sin(ph) * 300 + ox), y = Math.round(hc.minY - 120 + Math.sin(T * 0.4) * 6 + oy);
    if (x > -200 && x < bufW + 200) { W.drawImage(sp.c, x - sp.ox, y - sp.oy); for (const q of sp.glows) glows.push({ ...q, x: x + q.x, y: y + q.y }); }
  }

  // --- pulau: awan bawah + massa batu ---
  const masses = [{ m: mass, d: 14 }];
  PULAU.forEach((P, i) => {
    const sc = toScr(P.cx, P.cy);
    if (Math.abs(sc.x + ox - bufW / 2) < bufW / 2 + 300 && sc.y + oy > -400 && sc.y + oy < bufH + 200) masses.push({ m: massOf(i), d: P.cx + P.cy });
  });
  masses.sort((a, b) => a.d - b.d);
  for (const { m } of masses) {
    for (let k = 0; k < 3; k++) {
      const s = SPR.cloud[(k + 1) % 4], x = Math.round(m.midX + (k - 1) * (m.maxX - m.minX) * 0.32 + Math.sin(T * 0.3 + k) * 6 + ox), y = Math.round(m.bottomY - 8 + k % 2 * 8 + oy);
      W.drawImage(s.c, x - s.ox, y - s.oy);
    }
    W.drawImage(m.c, m.x0 + ox, m.y0 + oy);
    for (const q of m.glows) glows.push({ ...q, x: q.x + ox, y: q.y + oy });
    if (m.jets) for (const [k, j] of m.jets.entries()) { // api mesin pendorong kota
      const x = j.x + ox, y = j.y + oy, len = 7 + Math.round(Math.sin(T * 17 + k * 3) * 2 + Math.random() * 2);
      for (let i = 0; i < len; i++) { const w = i < 2 ? 2 : i < len - 3 ? 1 : 0; for (let dx = -w; dx <= w; dx++) px(W, x + dx, y + i, i < 2 ? '#ffffff' : i < len / 2 ? KT.nc : KT.g4); }
      fx.push({ x, y: y + 4, r: 12, col: 'rgba(127,245,255,0.7)' });
    }
  }

  // --- petak: sisi, permukaan, benda rata ---
  const vis = visibleTiles(ox, oy);
  for (const [x, y, k] of vis) {
    const p = tileXY(x, y), cx = p.x + ox, cy = p.y + oy;
    if (k === 3) {
      if ((x + y) % 2 === 0) { const s = SPR.cloud[3]; W.drawImage(s.c, Math.round(cx - s.ox + 1), Math.round(cy + 16 - s.oy + Math.sin(T + x * 0.7 + y) * 1.5)); }
      continue;
    }
    const pi = k === 2 ? WI[wIdx(x, y)] : -2;
    const same = (a, b) => k === 1 ? isLand(a, b) : (inW(a, b) && WT[wIdx(a, b)] === 2 && WI[wIdx(a, b)] === pi);
    const eL = !same(x, y + 1), eR = !same(x + 1, y), v = Math.floor(hash(x, y) * 3);
    let sL = SPR.edgeL[v], sR = SPR.edgeR[v];
    if (k === 2) {
      const P = PULAU[pi];
      if (P.kota) { sL = SPR3.eL[v]; sR = SPR3.eR[v]; }
      else { const B = SPRB[P.bioma], kab = isKabut(P); sL = (kab ? B.eLK : B.eL)[v]; sR = (kab ? B.eRK : B.eR)[v]; }
    }
    if (eL) { W.drawImage(sL.c, cx - 17, cy - 9); for (const q of sL.glows) glows.push({ ...q, x: cx + q.x, y: cy + q.y }); }
    if (eR) { W.drawImage(sR.c, cx - 17, cy - 9); for (const q of sR.glows) glows.push({ ...q, x: cx + q.x, y: cy + q.y }); }
    if (k === 1 && bldAt(x, y) === 'kolam') { if (!isLand(x, y + 1)) drawWaterfall(W, cx, cy, 'L'); if (!isLand(x + 1, y)) drawWaterfall(W, cx, cy, 'R'); }
  }
  for (const [x, y, k] of vis) {
    const p = tileXY(x, y), cx = p.x + ox, cy = p.y + oy;
    if (k === 3) { const s = SPR2.awan[Math.floor(hash(x * 3, y * 5) * 3)]; W.drawImage(s.c, cx - s.ox, cy - s.oy); continue; }
    if (k === 1) {
      W.drawImage(SPR.top[Math.floor(hash(x * 5, y * 3) * 4)].c, cx - 17, cy - 9);
      const b = bldAt(x, y);
      if (b && GROUND.has(b)) { const s = variantOf(b, x, y); W.drawImage(s.c, cx - s.ox, cy - s.oy); for (const q of s.glows) glows.push({ ...q, x: cx + q.x, y: cy + q.y }); }
    } else {
      const P = PULAU[WI[wIdx(x, y)]];
      if (P.kota) { W.drawImage(KOTA_TOP.get(wIdx(x, y)).c, cx - 17, cy - 9); continue; }
      const B = SPRB[P.bioma], kab = isKabut(P);
      W.drawImage((kab ? B.topK : B.top)[Math.floor(hash(x * 5, y * 3) * 4)].c, cx - 17, cy - 9);
      const d = DEKOR.get(wIdx(x, y));
      if (d && d.ground) { let s = decorSprite(d); if (kab) s = kabutVer(s); W.drawImage(s.c, cx - s.ox, cy - s.oy); if (!kab) for (const q of s.glows) glows.push({ ...q, x: cx + q.x, y: cy + q.y }); }
    }
  }
  // lentera awan di jembatan
  for (const P of PULAU) for (const [x, y, st, lane] of P.bridge) {
    const diag = P.arah[0] && P.arah[1];
    if (st % 4 !== 1 || (diag && !lane)) continue;
    const p = tileXY(x, y), side = lane ? 1 : -1;
    const lx = Math.round(p.x + ox + (diag ? (x > y ? 9 : -9) : P.arah[0] ? side * 9 : -side * 9));
    const ly = Math.round(p.y + oy - 12 + (diag ? 0 : -side * 4) + Math.sin(T * 1.5 + x + y) * 2);
    if (lx < -10 || lx > bufW + 10 || ly < -10 || ly > bufH + 10) continue;
    rect(W, lx, ly, 2, 3, C.y3); px(W, lx, ly, C.y1); px(W, lx, ly - 1, C.wd3);
    glows.push({ x: lx + 1, y: ly + 1, r: 8, col: 'rgba(255,200,120,0.85)', core: C.y1 });
  }

  drawJiwaBawah(W, ox, oy, fx);

  // --- benda tinggi, makhluk, urut dari belakang ---
  const objs = [];
  for (const [x, y, k] of vis) {
    if (k === 1) { const b = bldAt(x, y); if (b && !GROUND.has(b)) objs.push({ d: x + y + 1, b, x, y }); }
    else if (k === 2) { const dk = DEKOR.get(wIdx(x, y)); if (dk && !dk.ground) objs.push({ d: x + y + 1, dk, x, y }); }
  }
  for (const w of walkers) objs.push({ d: w.x + w.y, fn: (W2, ox2, oy2, gl) => drawNpc(W2, w, ox2, oy2, gl) });
  wargaObjs(objs, ox, oy);
  objs.push({ d: S.rpg.x + S.rpg.y, hero: true });
  for (const e of foes) objs.push({ d: e.x + e.y, e });
  for (const c of drops) objs.push({ d: c.x + c.y, c });
  for (const s of shots) objs.push({ d: s.x + s.y, s });
  objs.sort((a, b) => a.d - b.d);
  const hp0 = toScr(S.rpg.x, S.rpg.y), hx0 = hp0.x + ox, hy0 = hp0.y + oy - 10;
  for (const o of objs) {
    if (o.fn) { o.fn(W, ox, oy, glows, fx); continue; }
    if (o.hero) { drawHero(W, ox, oy, glows, fx); continue; }
    if (o.e) { drawFoe(W, o.e, ox, oy, glows, fx); continue; }
    if (o.c) {
      const p = toScr(o.c.x, o.c.y), x = Math.round(p.x + ox), y = Math.round(p.y + oy - o.c.z - 3 - Math.abs(Math.sin(T * 4 + o.c.ph)) * 2);
      shadow(W, Math.round(p.x + ox), Math.round(p.y + oy), 2, 1);
      px(W, x, y - 2, C.k1); rect(W, x - 1, y - 1, 3, 2, C.k2); px(W, x + 1, y - 1, C.k3); px(W, x, y + 1, C.k3);
      fx.push({ x, y, r: 5, col: 'rgba(120,240,255,0.55)' });
      continue;
    }
    if (o.s) {
      const p = toScr(o.s.x, o.s.y), x = Math.round(p.x + ox), y = Math.round(p.y + oy - o.s.z), L = Math.hypot(o.s.vx, o.s.vy);
      const tx = Math.round(x - (o.s.vx - o.s.vy) / L * 4), ty = Math.round(y - (o.s.vx + o.s.vy) / L * 2);
      const k = o.s.kind, ux = (o.s.vx - o.s.vy) / L, uy = (o.s.vx + o.s.vy) / L / 2;
      if (k === 'cahaya') { px(W, tx, ty, C.k2); rect(W, x - 1, y - 1, 3, 3, C.k1); px(W, x, y, '#ffffff'); fx.push({ x, y, r: 9, col: 'rgba(127,245,255,0.85)' }); }
      else if (k === 'api') { px(W, tx, ty, '#e8553a'); rect(W, x - 1, y - 1, 3, 3, '#ff8a3d'); px(W, x, y, '#fff3b0'); fx.push({ x, y, r: 9, col: 'rgba(255,140,60,0.85)' }); }
      else if (k === 'es' || k === 'tombakEs') {
        const n = k === 'es' ? 3 : 6;
        for (let j = 0; j < n; j++) px(W, Math.round(x - ux * j), Math.round(y - uy * j), j === 0 ? '#ffffff' : j < 2 ? '#e8fdff' : '#9fe6ff');
        if (k === 'tombakEs') { px(W, Math.round(x - ux * 2 - uy), Math.round(y - uy * 2 + ux * 0.5), '#9fe6ff'); px(W, Math.round(x - ux * 2 + uy), Math.round(y - uy * 2 - ux * 0.5), '#9fe6ff'); }
        fx.push({ x, y, r: k === 'es' ? 7 : 10, col: 'rgba(150,235,255,0.8)' });
      } else if (k === 'petir') { const f = Math.floor(T * 30) % 2; px(W, tx, ty, '#f5c542'); rect(W, x - 1, y - 1, 3, 3, f ? '#fff27a' : '#ffffff'); px(W, x + (f ? 2 : -2), y - 1, '#fff27a'); fx.push({ x, y, r: 8, col: 'rgba(255,240,120,0.85)' }); }
      else if (k === 'batu') { shadow(W, Math.round(p.x + ox), Math.round(p.y + oy), 3, 1.2); rect(W, x - 2, y - 2, 4, 4, '#86705a'); rect(W, x - 2, y - 2, 2, 2, '#e2d0b0'); px(W, x + 1, y + 1, '#3e3230'); }
      else if (k === 'kabutKu') { px(W, tx, ty, '#9580dc'); rect(W, x - 1, y - 1, 3, 3, '#ff9fe0'); px(W, x, y, '#ffffff'); fx.push({ x, y, r: 9, col: 'rgba(255,160,230,0.85)' }); }
      else { px(W, tx, ty, KB[1]); rect(W, x - 1, y - 1, 3, 3, '#ff6fd8'); px(W, x, y, '#ffd0f4'); fx.push({ x, y, r: 8, col: 'rgba(255,80,200,0.8)' }); }
      continue;
    }
    const p = tileXY(o.x, o.y), cx = p.x + ox, cy = p.y + oy;
    if (o.dk && o.dk.kota) { // bangunan Cakrawala; tembus pandang bila menutupi pahlawan
      const s = decorSprite(o.dk), tinggi = o.dk.t === 'gedung' || o.dk.t === 'kubah' || o.dk.t === 'kios';
      if (o.dk.t !== 'lampu') shadow(W, cx + 2, cy + 1, o.dk.t === 'gedung' ? 13 : 10, 4);
      if (tinggi && hx0 > cx - s.ox + 2 && hx0 < cx - s.ox + s.c.width - 2 && hy0 < cy + 6 && hy0 > cy - s.oy && S.rpg.x + S.rpg.y < o.x + o.y + 1.5) W.globalAlpha = 0.42;
      W.drawImage(s.c, cx - s.ox, cy - s.oy); W.globalAlpha = 1;
      for (const q of s.glows) glows.push({ ...q, x: cx + q.x, y: cy + q.y });
      continue;
    }
    if (o.dk) {
      const P = PULAU[WI[wIdx(o.x, o.y)]], kab = isKabut(P);
      let s = decorSprite(o.dk);
      shadow(W, cx + 2, cy + 1, o.dk.t === 'jamurBesar' ? 12 : 9, 4);
      if (kab && o.dk.t !== 'peti') s = kabutVer(s);
      W.drawImage(s.c, cx - s.ox, cy - s.oy);
      if (!kab || o.dk.t === 'peti') for (const q of s.glows) glows.push({ ...q, x: cx + q.x, y: cy + q.y });
      if (o.dk.t === 'peti' && !S.rpg.peti[o.dk.key] && Math.floor(T * 3 + o.x) % 3 === 0) { px(W, cx + 6, cy - 16, C.y1); px(W, cx - 5, cy - 13, '#ffffff'); }
      continue;
    }
    const s = variantOf(o.b, o.x, o.y);
    shadow(W, cx + 2, cy + 1, 10, 4);
    W.drawImage(s.c, cx - s.ox, cy - s.oy);
    for (const q of s.glows) glows.push({ ...q, x: cx + q.x, y: cy + q.y });
    if (s.orb) {
      const a = T * 1.6, x = Math.round(cx + Math.cos(a) * 12), y = Math.round(cy + s.orb.y + Math.sin(a) * 4);
      rect(W, x, y, 2, 2, C.k2); px(W, x, y, C.k1); glows.push({ x: x + 1, y: y + 1, r: 7, col: 'rgba(120,240,255,0.9)' });
    }
    if (s.ribbons) for (const [rx, ry, col] of s.ribbons) for (let j = 0; j < 7; j++)
      px(W, cx + rx + Math.round(Math.sin(T * 3 + j * 0.7 + rx) * j * 0.3), cy + ry + j, col);
  }
  drawKotaLangit(W, ox, oy, glows, fx);
  drawJiwaAtas(W, ox, oy, glows, fx);
  // bintang jatuh (Hujan Bintang)
  for (const s of stars) {
    if (s.delay > 0) continue;
    const p = toScr(s.x, s.y), x = Math.round(p.x + ox), y = Math.round(p.y + oy - s.z);
    for (let j = 1; j < 8; j++) { W.globalAlpha = 1 - j / 8; px(W, x - j, y - j * 2, C.y2); }
    W.globalAlpha = 1; px(W, x, y, '#ffffff'); px(W, x - 1, y, C.y1); px(W, x + 1, y, C.y1); px(W, x, y - 1, C.y1); px(W, x, y + 1, C.y1);
    fx.push({ x, y, r: 10, col: 'rgba(255,230,140,0.9)' });
    drawEllipseDots(W, Math.round(p.x + ox), Math.round(p.y + oy), 10, 5, C.y2, 2);
  }
  // batu-batu kecil melayang dekat Pulau Rumah
  const b = D.bounds;
  [[b.minX - 34, b.maxY - 10, 0], [b.maxX + 30, b.minY + 30, 1], [b.maxX + 10, b.maxY + 34, 2]].forEach(([fx0, fy0, v], i) => {
    const s = SPR.floater[v], x = Math.round(fx0 + ox), y = Math.round(fy0 + oy + Math.sin(T * 0.8 + i * 2) * 3);
    W.drawImage(s.c, x - s.ox, y - s.oy);
    if (v === 1) glows.push({ x, y: y - 5, r: 8, col: 'rgba(120,240,255,0.8)' });
  });
  // kabut di pulau yang belum dimurnikan
  for (const P of PULAU) {
    if (!isKabut(P)) continue;
    const c = toScr(P.cx, P.cy);
    if (Math.abs(c.x + ox - bufW / 2) > bufW / 2 + 260 || c.y + oy < -200 || c.y + oy > bufH + 200) continue;
    for (let k = 0; k < 14; k++) {
      const a = hash(k, P.seed) * 6.28 + T * 0.05 * (k % 2 ? 1 : -1), r = P.r * (0.15 + 0.8 * hash(k, P.seed + 1));
      const q = toScr(P.cx + Math.cos(a) * r, P.cy + Math.sin(a) * r), s = SPR2.fog[k % 2];
      W.globalAlpha = 0.26 + 0.12 * Math.sin(T * 0.7 + k);
      W.drawImage(s.c, Math.round(q.x + ox - s.ox), Math.round(q.y + oy - s.oy - 8 - (k % 3) * 5));
    }
    for (let k = 0; k < 16; k++) {
      const f = (T * 0.22 + hash(k, P.seed + 3)) % 1, a = hash(k, P.seed + 4) * 6.28, r = P.r * hash(k, P.seed + 5);
      const q = toScr(P.cx + Math.cos(a) * r, P.cy + Math.sin(a) * r);
      W.globalAlpha = (1 - f) * 0.8; px(W, Math.round(q.x + ox + Math.sin(T + k) * 3), Math.round(q.y + oy - f * 30), k % 3 ? '#3a2456' : '#ff6fd8');
    }
    W.globalAlpha = 1;
  }
  // dinding kabut menuju Sarang Kabut
  if (wallUp()) for (const i of WALL) {
    const x = i % WN + WMIN, y = Math.floor(i / WN) + WMIN, p = tileXY(x, y), cx = p.x + ox, cy = p.y + oy;
    if (cx < -60 || cx > bufW + 60 || cy < -80 || cy > bufH + 60) continue;
    for (let k = 0; k < 4; k++) { const s = SPR2.fog[1]; W.globalAlpha = 0.55; W.drawImage(s.c, Math.round(cx - s.ox + Math.sin(T * 0.8 + k * 2) * 4), Math.round(cy - s.oy - k * 9 + Math.cos(T + k) * 2)); }
    W.globalAlpha = 1;
    for (let k = 0; k < 5; k++) { const yy = Math.round(cy - ((T * 18 + k * 9) % 40)); px(W, Math.round(cx - 8 + k * 4), yy, '#ff6fd8'); }
    fx.push({ x: cx, y: cy - 14, r: 22, col: 'rgba(255,80,200,0.35)' });
  }
  // tanda serangan boss
  if (bossFoe && (bossFoe.state === 'bidik' || bossFoe.state === 'lompat')) {
    const p = toScr(bossFoe.tx, bossFoe.ty), cx = Math.round(p.x + ox), cy = Math.round(p.y + oy), k = bossFoe.state === 'bidik' ? 1 : 0.6;
    W.globalAlpha = 0.18 * k; W.fillStyle = '#ff3fa0'; W.beginPath(); W.ellipse(cx, cy, 1.9 * 22.6, 1.9 * 11.3, 0, 0, Math.PI * 2); W.fill(); W.globalAlpha = 1;
    drawEllipseDots(W, cx, cy, 1.9 * 22.6, 1.9 * 11.3, Math.floor(T * 8) % 2 ? '#ff6fd8' : '#ffffff', 2);
  }
  for (const r of rings) drawRing(W, r, ox, oy);
  // paus dekat
  for (const w of whales) drawWhale(W, w, ox, oy, 1, glows);
  for (const l of lanterns) {
    const x = Math.round(l.x + ox + Math.sin(T * 0.8 + l.ph) * 4), y = Math.round(l.y + oy), a = Math.min(1, l.life / 3);
    W.globalAlpha = a; rect(W, x, y, 2, 3, C.y3); px(W, x, y, C.y1); W.globalAlpha = 1;
    glows.push({ x: x + 1, y: y + 1, r: 9, col: `rgba(255,190,110,${0.9 * a})` });
  }
  // awan depan (tipis supaya tidak menutupi pertarungan)
  W.globalAlpha = jelajah() ? 0.45 : 0.85;
  for (let k = 0; k < 5; k++) {
    const s = SPR.cloud[(k + 2) % 4], [x, y] = pv(1.25, hash(k, 19) * 3000 - T * 7, hash(k, 20) * 3000, SPX, SPY);
    W.drawImage(s.c, x - s.ox, y - s.oy);
  }
  W.globalAlpha = 1;
  // senja & malam
  W.globalCompositeOperation = 'source-atop';
  if (sk.warm > 0.01) { W.fillStyle = `rgba(255,140,100,${0.18 * sk.warm})`; W.fillRect(0, 0, bufW, bufH); }
  if (sk.dark > 0.01) { W.fillStyle = `rgba(22,18,70,${0.62 * sk.dark})`; W.fillRect(0, 0, bufW, bufH); }
  W.globalCompositeOperation = 'source-over';
  g.drawImage(wl.c, 0, 0);

  // --- cahaya ---
  g.globalCompositeOperation = 'lighter';
  if (sk.dark > 0.05) {
    for (const q of glows) { if (q.x + q.r < 0 || q.x - q.r > bufW || q.y + q.r < 0 || q.y - q.r > bufH) continue; g.globalAlpha = sk.dark; glow(g, q.x, q.y, q.r, q.col); }
    if (D.glowers.length) for (let i = 0; i < 22; i++) {
      const [hx, hy] = D.glowers[i % D.glowers.length], p = tileXY(hx, hy);
      const x = Math.round(p.x + ox + Math.sin(T * 0.7 + i * 1.3) * 12), y = Math.round(p.y + oy - 10 + Math.cos(T * 0.9 + i * 2.1) * 7);
      g.globalAlpha = sk.dark * (0.5 + 0.5 * Math.sin(T * 3 + i));
      glow(g, x, y, 4, 'rgba(220,255,150,0.9)'); px(g, x, y, '#f4ffc0');
    }
  }
  for (const q of fx) { if (q.x + q.r < 0 || q.x - q.r > bufW || q.y + q.r < 0 || q.y - q.r > bufH) continue; g.globalAlpha = 0.55 + 0.45 * sk.dark; glow(g, q.x, q.y, q.r, q.col); }
  g.globalCompositeOperation = 'source-over';
  if (sk.dark > 0.05) for (const q of glows) if (q.core) { g.globalAlpha = Math.min(1, sk.dark * 1.3); px(g, Math.round(q.x), Math.round(q.y), q.core); }
  g.globalAlpha = 1;
  // kilau kolam & kelopak bunga
  for (const [gx, gy] of D.order) {
    if (bldAt(gx, gy) !== 'kolam') continue;
    const p = tileXY(gx, gy);
    SPR.kolam[0].stars.forEach(([sx, sy], k) => {
      if (Math.sin(T * 2.5 + k * 2.1 + gx) < 0.55) return;
      const x = p.x + ox + sx, y = p.y + oy + sy;
      px(g, x, y, '#ffffff'); px(g, x - 1, y, C.y1); px(g, x + 1, y, C.y1); px(g, x, y - 1, C.y1); px(g, x, y + 1, C.y1);
    });
  }
  if (sk.dark < 0.6) for (const [gx, gy] of D.pinkTrees) for (let k = 0; k < 3; k++) {
    const p = tileXY(gx, gy), f = (T * 0.22 + k * 0.33 + hash(gx, gy)) % 1;
    g.globalAlpha = 1 - f; px(g, Math.round(p.x + ox - 6 + k * 5 + Math.sin(T * 2 + k) * 3 + f * 10), Math.round(p.y + oy - 26 + f * 30), k % 2 ? C.p1 : C.p2);
  }
  g.globalAlpha = 1;
  for (const w of whales) if (w.cool <= 0) {
    const x = Math.round(w.x + ox), y = Math.round(w.y + oy - 16), on = Math.floor(T * 4) % 2;
    px(g, x, y - 1, C.y1); px(g, x, y + 1, C.y1); px(g, x - 1, y, C.y1); px(g, x + 1, y, C.y1); px(g, x, y, '#ffffff');
    if (on) { px(g, x, y - 3, C.y2); px(g, x, y + 3, C.y2); px(g, x - 3, y, C.y2); px(g, x + 3, y, C.y2); }
    for (let k = 0; k < 3; k++) { const a = T * 2 + k * 2.1; px(g, Math.round(x + Math.cos(a) * 20), Math.round(y + 14 + Math.sin(a) * 9), C.k1); }
  }
  for (const s of sparks) { g.globalAlpha = Math.min(1, s.life * 2); px(g, Math.round(s.x + ox), Math.round(s.y + oy), s.col); }
  g.globalAlpha = 1;
  drawWargaUI(g, ox, oy);

  // --- sorotan petak & pratinjau (mode bangun) ---
  if (!jelajah()) {
    const blink = 0.55 + 0.45 * Math.sin(T * 6);
    if (tool === 'perluas') for (let y = 0; y < GRID; y++) for (let x = 0; x < GRID; x++) if (canBuy(x, y)) {
      const p = tileXY(x, y); g.globalAlpha = 0.35 + 0.25 * blink; diamondEdge(g, p.x + ox, p.y + oy, '#ffffff', 2);
    }
    g.globalAlpha = 1;
    if (hover && tool) {
      const [x, y] = bufToTile(hover[0], hover[1]), p = tileXY(x, y), cx = p.x + ox, cy = p.y + oy;
      let ok;
      if (tool === 'perluas') ok = canBuy(x, y) && S.kristal >= landCost();
      else if (tool === 'hapus') ok = isLand(x, y) && !!bldAt(x, y);
      else ok = isLand(x, y) && !bldAt(x, y) && D.warga >= BANGUNAN[tool].buka && S.kristal >= BANGUNAN[tool].harga;
      if (inB(x, y)) {
        if (BANGUNAN[tool] && isLand(x, y) && !bldAt(x, y)) { const s = variantOf(tool, x, y); g.globalAlpha = ok ? 0.7 : 0.35; g.drawImage(s.c, cx - s.ox, cy - s.oy); g.globalAlpha = 1; }
        diamondEdge(g, cx, cy, ok ? C.y1 : '#ff6b7f', 1);
      }
    }
  }
  // --- penanda misi ---
  let arrow = null;
  const tgt = jelajah() && !paused() ? questTarget() : null;
  if (tgt) {
    const p = toScr(tgt.core[0] + 0.5, tgt.core[1] + 0.5), x = p.x + ox, y = p.y + oy - 44;
    const m = 18;
    if (x > m && x < bufW - m && y > m + 30 && y < bufH - m) {
      const by = Math.round(y + Math.sin(T * 4) * 2);
      for (let i = 0; i < 4; i++) rect(g, Math.round(x) - 3 + i, by + i, 7 - i * 2, 1, C.y2);
      px(g, Math.round(x), by + 4, C.y3);
    } else {
      const cx = bufW / 2, cy = bufH / 2, dx = x - cx, dy = y - cy, s = Math.min((bufW / 2 - m) / Math.abs(dx || 1), (bufH / 2 - m - 10) / Math.abs(dy || 1));
      const ax = cx + dx * s, ay = cy + dy * s, a = Math.atan2(dy, dx);
      fillPoly(g, [[ax + Math.cos(a) * 6, ay + Math.sin(a) * 6], [ax + Math.cos(a + 2.4) * 5, ay + Math.sin(a + 2.4) * 5], [ax + Math.cos(a - 2.4) * 5, ay + Math.sin(a - 2.4) * 5]], C.y2);
      arrow = { x: ax - Math.cos(a) * 12, y: ay - Math.sin(a) * 12, t: islandAt(S.rpg.x, S.rpg.y) === PULAU.indexOf(tgt) && !tgt.kota ? (tgt.boss ? 'Raksasa Kabut' : tgt.liar ? MUSUH[tgt.elite].nama : 'Inti Kabut') : tgt.nama };
    }
  }

  // --- ke layar ---
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(buf.c, 0, 0, bufW * PX, bufH * PX);
  ctx.textAlign = 'center';
  ctx.font = `700 ${Math.round(15 * dpr)}px "Pixelify Sans", ui-monospace, monospace`;
  for (const p of popups) {
    const x = (p.x + ox) * PX, y = (p.y + oy) * PX;
    ctx.globalAlpha = Math.min(1, p.life * 1.5); ctx.lineWidth = 4 * dpr; ctx.strokeStyle = C.ol; ctx.strokeText(p.text, x, y);
    ctx.fillStyle = p.col; ctx.fillText(p.text, x, y);
  }
  if (LABEL.length) {
    ctx.font = `700 ${Math.round(11 * dpr)}px "Pixelify Sans", ui-monospace, monospace`; ctx.lineWidth = 3 * dpr; ctx.strokeStyle = C.ol; ctx.fillStyle = '#fff6d0';
    for (const l of LABEL) { const x = (l.x) * PX, y = (l.y) * PX + 6 * dpr; ctx.strokeText(l.t, x, y); ctx.fillText(l.t, x, y); }
  }
  if (arrow) {
    ctx.font = `700 ${Math.round(12 * dpr)}px "Pixelify Sans", ui-monospace, monospace`; ctx.globalAlpha = 0.95;
    const x = clamp(arrow.x * PX, 70 * dpr, cv.width - 70 * dpr), y = clamp(arrow.y * PX + 4 * dpr, 24 * dpr, cv.height - 26 * dpr);
    ctx.lineWidth = 3 * dpr; ctx.strokeStyle = C.ol; ctx.strokeText(arrow.t, x, y); ctx.fillStyle = C.y1; ctx.fillText(arrow.t, x, y);
  }
  ctx.globalAlpha = 1;
  if (!joy && jelajah() && COARSE && !paused() && S.rpg.intro) {
    const x0 = 78 * dpr, y0 = cv.height - 120 * dpr, R = 46 * dpr;
    ctx.globalAlpha = 0.22; ctx.lineWidth = 2 * dpr; ctx.strokeStyle = '#efe6ff'; ctx.beginPath(); ctx.arc(x0, y0, R, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x0, y0, 16 * dpr, 0, Math.PI * 2); ctx.fillStyle = '#efe6ff'; ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (joy) {
    const x0 = joy.x0 * dpr, y0 = joy.y0 * dpr, R = 46 * dpr, kx = x0 + INPUT.jx * R, ky = y0 + INPUT.jy * R;
    ctx.globalAlpha = 0.35; ctx.fillStyle = '#1c143a'; ctx.beginPath(); ctx.arc(x0, y0, R + 6 * dpr, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 0.7; ctx.lineWidth = 2 * dpr; ctx.strokeStyle = '#efe6ff'; ctx.beginPath(); ctx.arc(x0, y0, R + 6 * dpr, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 0.9; ctx.fillStyle = '#efe6ff'; ctx.beginPath(); ctx.arc(kx, ky, 18 * dpr, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
}
function diamondEdge(g, cx, cy, col, step) {
  g.fillStyle = col;
  for (let i = 0; i < 32; i += step) {
    const d = i < 16 ? 15 - i : i - 16, x = cx - 16 + i;
    g.fillRect(x, cy - 8 + (d >> 1), 1, 1); g.fillRect(x, cy + 7 - (d >> 1), 1, 1);
  }
}

// ---------------------------------------------------------------------
// Mulai
// ---------------------------------------------------------------------
const loaded = load();
if (!loaded) newGame();
initWorld();
recompute();
initWarga();
buildToolbar();
for (const [id, k] of [['a-serang', 'serang'], ['a-angin', 'angin'], ['a-dash', 'dash'], ['a-bintang', 'bintang'], ['a-ramuan', 'ramuan']]) $(id).querySelector('img').src = ICON[k];
for (const id of ['a-s1', 'a-s2']) $(id).hidden = true;
$('b-status').querySelector('img').src = ICON.status;
$('b-menu').querySelector('img').src = ICON2.menu;
$('b-layar').hidden = !fsBisa || terpasang; $('mn-layar').hidden = !fsBisa;
$('mn-ios').hidden = fsBisa || terpasang;
ikonAtas();
$('hr-pot').src = POTRET.hero; $('ic-kristal2').src = $('ic-kristal').src;
resize();
S.rpg.hp = Math.min(Math.max(1, S.rpg.hp), maxHp()); S.rpg.mp = Math.min(S.rpg.mp, maxMp());
if (!S.rpg.intro) S.rpg.mode = 'jelajah';
setMode(S.rpg.mode === 'bangun' ? 'bangun' : 'jelajah');
if (jelajah()) { const p = toScr(S.rpg.x, S.rpg.y); camX = p.x; camY = p.y - 14; }
syncWhales();
if (loaded) {
  const away = Math.min(7200, Math.max(0, (Date.now() - (S.time || Date.now())) / 1000));
  const gain = Math.floor(D.income * away * 0.5);
  if (gain >= 1) { S.kristal += gain; setTimeout(() => toast(`Selama kamu pergi, kota mengumpulkan ${fmt(gain)} kristal ✦`, 4000), 400); }
}
S.seen = true;
mapChanged();
if (!S.rpg.intro) startIntro();
else { // simpanan lama: kabari soal tempat-tempat baru
  const kabar = [];
  if (!S.rpg.kotaKabar) {
    S.rpg.kotaKabar = true;
    kabar.push({ who: 'nirmala', t: 'Kabar baik! Jembatan awan menuju Cakrawala sudah tersambung.' },
      { who: 'nirmala', t: 'Cakrawala adalah kota besar di selatan. Manusia, elf, dwarf, dan banyak ras lain tinggal di sana. Mampirlah!' });
  }
  if (!S.rpg.liarKabar) {
    S.rpg.liarKabar = true;
    kabar.push({ who: 'nirmala', t: 'Langit di sekitar kita meluas. Jembatan awan baru muncul dari Hutan Jamur, Padang Kristal, Reruntuhan Bintang, dan Cakrawala.' },
      { who: 'nirmala', t: 'Di ujungnya ada empat pulau liar: Gunung Bara, Tundra Beku, Dataran Badai, dan Ngarai Batu Tua. Penguasanya kuat, tapi kekuatan mereka bisa menjadi milikmu.' });
  }
  const retro = S.rpg.boss && !punya('kabut'); // Raksasa Kabut sudah kalah sebelum Cermin Jiwa ada
  if (kabar.length) setTimeout(() => say(kabar, () => { if (retro) terimaJiwa('kabut', true); }), 1200);
  else if (retro) setTimeout(() => terimaJiwa('kabut', true), 1200);
}
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = clamp((now - last) / 1000, 0, 0.1); last = now; T += dt;
  syncWhales(); syncWalkers();
  update(dt); render();
}
requestAnimationFrame(frame);
