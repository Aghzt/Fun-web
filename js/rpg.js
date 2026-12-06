'use strict';
// RPG: pahlawan hasil reinkarnasi, pertarungan real-time, makhluk kabut, dan cerita Bab 1.

const MUSUH = {
  slime: { nama: 'Gumpalan Kabut', hp: 20, dmg: 6, sp: 1.25, exp: 6, drop: 3, r: 0.32, aggro: 6.5 },
  bat: { nama: 'Kelelawar Kabut', hp: 10, dmg: 5, sp: 2.4, exp: 7, drop: 3, r: 0.3, aggro: 6.5, fly: true },
  eye: { nama: 'Mata Kabut', hp: 24, dmg: 7, sp: 0, exp: 11, drop: 5, r: 0.4, aggro: 6.8, fly: true },
  core: { nama: 'Inti Kabut', hp: 80, dmg: 0, sp: 0, exp: 40, drop: 24, r: 0.6, core: true },
  boss: { nama: 'Raksasa Kabut', hp: 1400, dmg: 12, sp: 1.0, exp: 160, drop: 80, r: 1.0, boss: true, aggro: 14, jiwa: 'kabut' },
  // penguasa pulau liar: tidak dikalikan KUAT, kekuatannya diserap Cermin Jiwa
  golem: { nama: 'Golem Batu Tua', hp: 560, dmg: 12, sp: 0.9, exp: 90, drop: 24, r: 0.8, elite: true, aggro: 12, jiwa: 'batu' },
  salamander: { nama: 'Salamander Bara', hp: 660, dmg: 11, sp: 1.7, exp: 120, drop: 26, r: 0.75, elite: true, aggro: 12, jiwa: 'api' },
  serigala: { nama: 'Serigala Es', hp: 740, dmg: 12, sp: 2.7, exp: 140, drop: 26, r: 0.6, elite: true, aggro: 12, jiwa: 'es' },
  elang: { nama: 'Elang Petir', hp: 800, dmg: 13, sp: 2.4, exp: 160, drop: 26, r: 0.6, elite: true, aggro: 12, jiwa: 'petir', fly: true },
};
const KUAT = { jamur: 1, kristal: 1.35, reruntuhan: 1.7, sarang: 1, ngarai: 1.6, bara: 2.0, beku: 2.3, badai: 2.6 };
const SKILL = { serang: { cd: 0.3, mp: 0 }, angin: { cd: 2.6, mp: 6 }, dash: { cd: 0.85, mp: 0 }, bintang: { cd: 6, mp: 12 } };
const SIAPA = { nirmala: 'Nirmala · Paus Agung', kabut: 'Raksasa Kabut', jamur: 'Roh Jamur', kristal: 'Roh Kristal', bintang: 'Roh Bintang' };
const NADA = { nirmala: 330, kabut: 150, hero: 620, jamur: 720, kristal: 900, bintang: 1000 };
const SPEED = 3.6;

function defaultRpg() {
  return { nama: '', lvl: 1, exp: 0, hp: 40, mp: 20, x: 7.5, y: 7.5, ram: 2, intro: false, murni: {}, peti: {}, boss: false, mode: 'jelajah', kunjung: {},
    up: {}, misi: {}, bunuh: 0, drone: false, kalung: false, kotaTip: false, kotaKabar: false, ketemu: {},
    tiru: {}, slot: [null, null], liarKabar: false, cerminTahu: false };
}
const UPG = k => S.rpg.up[k] || 0;
const punya = k => (S.rpg.tiru && S.rpg.tiru[k]) || 0; // tingkat skill hasil Cermin Jiwa (0 = belum)
const maxHp = () => 40 + (S.rpg.lvl - 1) * 10 + UPG('jubah') * 10 + (S.rpg.kalung ? 20 : 0) + (punya('es') ? 15 : 0);
const maxMp = () => 20 + (S.rpg.lvl - 1) * 4 + Math.min(3, D.counts.menara || 0) * 6 + UPG('mana') * 6 + (punya('kabut') ? 10 : 0);
const atk = () => Math.round((6 + (S.rpg.lvl - 1) * 2 + UPG('tongkat') * 2) * (punya('api') ? 1.1 : 1));
const expNeed = l => Math.round(18 * Math.pow(l, 1.5));
const ramCap = () => Math.min(6, 2 + (D.counts.kebun || 0)) + UPG('kantong');
const diKota = () => { const ia = islandAt(S.rpg.x, S.rpg.y); return ia >= 0 && !!PULAU[ia].aman; };
const bintangOK = () => (D.counts.menara || 0) >= 1;
const murniCount = () => PULAU_BIASA.filter(P => S.rpg.murni[P.id]).length;
const jelajah = () => S.rpg.mode === 'jelajah';

const H = { fx: 1, fy: 0, moving: false, walkT: 0, inv: 0, cast: 0, dash: 0, dvx: 0, dvy: 0, kx: 0, ky: 0, calm: 5, dead: 0,
  cd: { serang: 0, angin: 0, dash: 0, bintang: 0, api: 0, es: 0, petir: 0, batu: 0, kabut: 0 }, trail: [], area: undefined, batu: 0 };
const foes = [], shots = [], drops = [], rings = [], stars = [];
let shake = 0, hitstop = 0, bossFoe = null;
const INPUT = { jx: 0, jy: 0, keys: new Set(), fire: false, aim: null };
const toScr = (x, y) => ({ x: (x - y) * 16, y: (x + y) * 8 });

// ---------------------------------------------------------------------
// Musuh
// ---------------------------------------------------------------------
function spawnFoe(type, x, y, pi) {
  const T = MUSUH[type], k = T.elite ? 1 : KUAT[PULAU[pi].bioma] || 1;
  const e = { type, T, x, y, pi, hp: Math.round(T.hp * k), max: Math.round(T.hp * k), dmg: Math.round(T.dmg * (0.6 + 0.4 * k)), kx: 0, ky: 0,
    t: Math.random() * 1.2, z: 0, flash: 0, cd: 1.5 + Math.random() * 2, hop: 0, land: 0, ph: Math.random() * 6, state: 'jalan', tx: x, ty: y, minion: 0, away: 0 };
  if (T.elite) { e.state = 'diam'; e.face = 1; e.anim = 0; e.z = T.fly ? 16 : 0; }
  foes.push(e); return e;
}
// Pulau liar: makhluk liar berwarna wilayah + penguasanya (muncul lagi 2,5 menit setelah dikalahkan).
function spawnLiar(pi) {
  const P = PULAU[pi]; P.spawned = true;
  const spots = P.tiles.filter(([x, y]) => !blockedTile(x, y) && Math.hypot(x - P.core[0], y - P.core[1]) > 3.2
    && !PULAU.some(Q => Q.bridge.some(([bx, by]) => Math.abs(bx - x) + Math.abs(by - y) < 5))).sort(() => Math.random() - 0.5);
  for (const [type, n] of P.musuh) for (let i = 0; i < n && spots.length; i++) { const [x, y] = spots.pop(); spawnFoe(type, x + 0.5, y + 0.5, pi); }
  if (rpgT >= (P.eliteT || 0)) spawnFoe(P.elite, P.core[0] + 0.5, P.core[1] + 0.5, pi);
}
function spawnIsland(pi) {
  const P = PULAU[pi]; P.spawned = true;
  const spots = P.tiles.filter(([x, y]) => !blockedTile(x, y) && Math.hypot(x - P.core[0], y - P.core[1]) > 1.6
    && !P.bridge.some(([bx, by]) => Math.abs(bx - x) + Math.abs(by - y) < 5)).sort(() => Math.random() - 0.5);
  for (const [type, n] of P.musuh) for (let i = 0; i < n && spots.length; i++) { const [x, y] = spots.pop(); spawnFoe(type, x + 0.5, y + 0.5, pi); }
  if (!P.boss) spawnFoe('core', P.core[0] + 0.5, P.core[1] + 0.5, pi);
  else if (!S.rpg.boss) { bossFoe = spawnFoe('boss', P.core[0] + 0.5, P.core[1] + 0.5, pi); bossFoe.state = 'tidur'; }
}
// Pulau yang sudah murni masih didatangi sisa kabut (lebih sedikit, tanpa inti): tempat berburu kristal.
function spawnSisa(pi) {
  const P = PULAU[pi]; P.spawned = true; P.sisaT = rpgT + 90;
  const spots = P.tiles.filter(([x, y]) => !blockedTile(x, y) && Math.hypot(x - P.core[0], y - P.core[1]) > 1.6
    && !P.bridge.some(([bx, by]) => Math.abs(bx - x) + Math.abs(by - y) < 6)).sort(() => Math.random() - 0.5);
  const jenis = P.musuh.map(m => m[0]);
  for (let i = 0; i < 4 && spots.length; i++) { const [x, y] = spots.pop(); spawnFoe(jenis[i % jenis.length], x + 0.5, y + 0.5, pi); }
}
function despawnIsland(pi) {
  for (let i = foes.length - 1; i >= 0; i--) if (foes[i].pi === pi) { if (foes[i] === bossFoe) bossFoe = null; foes.splice(i, 1); }
  PULAU[pi].spawned = false;
}
function foeFree(e) {
  return (x, y, r) => {
    for (const [ax, ay] of [[x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r]]) {
      const tx = Math.floor(ax), ty = Math.floor(ay);
      if (!inW(tx, ty) || WT[wIdx(tx, ty)] !== 2 || WI[wIdx(tx, ty)] !== e.pi) return false;
      if (!e.T.fly && !e.T.boss && !e.T.elite) { const d = DEKOR.get(wIdx(tx, ty)); if (d && d.block) return false; }
    }
    return true;
  };
}
function moveBy(e, dx, dy, r, ok) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 0.2)), sx = dx / n, sy = dy / n;
  let hit = false;
  for (let i = 0; i < n; i++) {
    if (ok(e.x + sx, e.y, r)) e.x += sx; else hit = true;
    if (ok(e.x, e.y + sy, r)) e.y += sy; else hit = true;
  }
  return hit;
}
function heroHere(e) { return islandAt(S.rpg.x, S.rpg.y) === e.pi; }
function updateFoe(e, dt) {
  const dx = S.rpg.x - e.x, dy = S.rpg.y - e.y, d = Math.hypot(dx, dy) || 1, T = e.T, ok = foeFree(e);
  e.flash = Math.max(0, e.flash - dt); e.land = Math.max(0, e.land - dt);
  if (e.bakar > 0) { // terbakar Napas Api
    e.bakar -= dt; e.bakarT = (e.bakarT || 0) - dt;
    if (e.bakarT <= 0) { e.bakarT = 0.5; hurtFoe(e, e.bakarDmg, 0, 0, 0, true); if (e.dead) return; }
  }
  if (e.slow > 0) { e.slow -= dt; dt *= 0.45; } // diperlambat Tombak Es
  const aggro = T.aggro && d < T.aggro && heroHere(e) && !H.dead;
  if (e.kx || e.ky) { moveBy(e, e.kx * dt, e.ky * dt, T.r * 0.8, ok); e.kx *= Math.pow(0.004, dt); e.ky *= Math.pow(0.004, dt); if (Math.abs(e.kx) + Math.abs(e.ky) < 0.05) e.kx = e.ky = 0; }
  if (e.type === 'slime') {
    e.t -= dt;
    if (e.hop > 0) {
      e.hop -= dt; const p = 1 - e.hop / 0.42; e.z = Math.sin(Math.PI * Math.min(1, p)) * 5;
      moveBy(e, e.vx * dt, e.vy * dt, T.r, ok);
      if (e.hop <= 0) { e.z = 0; e.land = 0.15; e.t = aggro ? 0.35 + Math.random() * 0.3 : 0.9 + Math.random() * 1.4; }
    } else if (e.t <= 0) {
      let tx = e.x + (Math.random() - 0.5) * 3, ty = e.y + (Math.random() - 0.5) * 3;
      if (aggro) { tx = S.rpg.x; ty = S.rpg.y; }
      const a = Math.atan2(ty - e.y, tx - e.x), sp = T.sp * (aggro ? 2.4 : 1.4);
      e.vx = Math.cos(a) * sp; e.vy = Math.sin(a) * sp; e.hop = 0.42;
    }
  } else if (e.type === 'bat') {
    e.z = 9 + Math.sin(T_now() * 6 + e.ph) * 2;
    e.t -= dt;
    if (e.state === 'mundur') { moveBy(e, -dx / d * T.sp * dt, -dy / d * T.sp * dt, T.r, ok); if (e.t <= 0) e.state = 'jalan'; }
    else if (aggro) {
      const w = Math.sin(T_now() * 4 + e.ph) * 0.8;
      moveBy(e, (dx / d - dy / d * w) * T.sp * dt, (dy / d + dx / d * w) * T.sp * dt, T.r, ok);
    } else {
      if (e.t <= 0) { e.tx = e.x + (Math.random() - 0.5) * 4; e.ty = e.y + (Math.random() - 0.5) * 4; e.t = 1.5 + Math.random() * 2; }
      const qx = e.tx - e.x, qy = e.ty - e.y, q = Math.hypot(qx, qy);
      if (q > 0.1) moveBy(e, qx / q * T.sp * 0.4 * dt, qy / q * T.sp * 0.4 * dt, T.r, ok);
    }
  } else if (e.type === 'eye') {
    e.z = 7 + Math.sin(T_now() * 2 + e.ph) * 2;
    if (aggro) {
      e.cd -= dt;
      if (e.cd <= 0) { e.cd = 2.1 + Math.random() * 0.6; fireShot(e.x, e.y, Math.atan2(dy, dx), 4.2, e.dmg, 'kabut', 2.4); }
    }
  } else if (e.type === 'core') {
    e.cd -= dt;
    if (d < 8.5 && heroHere(e) && e.cd <= 0) {
      e.cd = 6.5;
      if (foes.filter(f => f.minion === e.pi + 1).length < 3) {
        const a = Math.random() * Math.PI * 2, m = spawnFoe('slime', e.x + Math.cos(a) * 1.3, e.y + Math.sin(a) * 1.3, e.pi);
        if (!ok(m.x, m.y, 0.3)) { m.x = e.x; m.y = e.y + 1; }
        m.minion = e.pi + 1; burstW(m.x, m.y, 10, ['#ff7ad9', KB[1], KB[0]], 25);
      }
    }
  } else if (e.type === 'boss') updateBoss(e, dt, dx, dy, d, ok);
  else if (T.elite) updateElite(e, dt, dx, dy, d, ok);
  // sentuhan melukai pahlawan
  if (T.dmg && !H.dead && e.state !== 'tidur' && e.state !== 'diam' && d < T.r + 0.3 && e.z < 14 && H.inv <= 0 && H.dash <= 0) {
    hurtHero(e.dmg, dx / d, dy / d);
    if (e.type === 'bat') { e.state = 'mundur'; e.t = 0.8; }
  }
}
function updateBoss(e, dt, dx, dy, d, ok) {
  const T = e.T, rage = e.hp < e.max * 0.5;
  if (e.state === 'tidur') { if (heroHere(e) && d < 7.5) { e.state = 'bangun'; e.t = 0.2; bossIntro(); } return; }
  if (e.state === 'bangun') return;
  e.t -= dt;
  if (e.state === 'jalan') {
    e.hop -= dt;
    if (e.hop > 0) { moveBy(e, e.vx * dt, e.vy * dt, T.r, ok); e.z = Math.sin(Math.PI * (1 - e.hop / 0.6)) * 6; }
    else { e.z = 0; if (e.hop < -0.45) { const a = Math.atan2(dy, dx), sp = T.sp * (rage ? 2.2 : 1.6); e.vx = Math.cos(a) * sp; e.vy = Math.sin(a) * sp; e.hop = 0.6; e.land = 0.18; } }
    if (e.t <= 0) {
      const r = Math.random();
      if (r < 0.42) { e.state = 'bidik'; e.t = rage ? 0.85 : 1.1; e.tx = S.rpg.x; e.ty = S.rpg.y; e.sx = e.x; e.sy = e.y; }
      else if (r < 0.8) { e.state = 'cincin'; e.t = 0.5; }
      else { e.state = 'panggil'; e.t = 0.6; }
    }
  } else if (e.state === 'bidik') {
    if (e.t <= 0) { e.state = 'lompat'; e.t = 0.6; }
  } else if (e.state === 'lompat') {
    const p = 1 - Math.max(0, e.t) / 0.6;
    const nx = e.sx + (e.tx - e.sx) * p, ny = e.sy + (e.ty - e.sy) * p;
    if (ok(nx, ny, T.r * 0.6)) { e.x = nx; e.y = ny; }
    e.z = Math.sin(Math.PI * p) * 34;
    if (e.t <= 0) {
      e.z = 0; e.land = 0.3; shake = Math.max(shake, 7); sfx('ledak');
      rings.push({ x: e.x, y: e.y, r0: 0.3, r1: 2.2, life: 0.45, max: 0.45, col: '#ff7ad9' });
      burstW(e.x, e.y, 26, [KB[0], KB[1], '#ff7ad9'], 60);
      const hd = Math.hypot(S.rpg.x - e.x, S.rpg.y - e.y);
      if (hd < 1.9 && H.dash <= 0) hurtHero(Math.round(e.dmg * 1.4), (S.rpg.x - e.x) / (hd || 1), (S.rpg.y - e.y) / (hd || 1));
      e.state = 'jalan'; e.t = rage ? 2.0 : 2.8;
    }
  } else if (e.state === 'cincin') {
    if (e.t <= 0) {
      const n = rage ? 14 : 10, off = Math.random() * 6;
      for (let i = 0; i < n; i++) fireShot(e.x, e.y, off + i * Math.PI * 2 / n, 3.4, Math.round(e.dmg * 0.75), 'kabut', 3);
      if (rage) setTimeout(() => { if (!e.dead) for (let i = 0; i < n; i++) fireShot(e.x, e.y, off + (i + 0.5) * Math.PI * 2 / n, 3.0, Math.round(e.dmg * 0.75), 'kabut', 3); }, 420);
      e.state = 'jalan'; e.t = rage ? 2.0 : 2.8;
    }
  } else if (e.state === 'panggil') {
    if (e.t <= 0) {
      if (foes.filter(f => f.minion === -1).length < 4) for (let i = 0; i < 2; i++) {
        const a = Math.random() * Math.PI * 2, m = spawnFoe('slime', e.x + Math.cos(a) * 2, e.y + Math.sin(a) * 2, e.pi);
        if (!foeFree(m)(m.x, m.y, 0.3)) { m.x = e.x; m.y = e.y; }
        m.minion = -1; burstW(m.x, m.y, 10, ['#ff7ad9', KB[1]], 25);
      }
      e.state = 'jalan'; e.t = rage ? 2.2 : 3;
    }
  }
}
// Inti Kabut berperisai selama penjaganya (bukan anak buah inti) masih hidup.
const penjaga = pi => foes.filter(f => f.pi === pi && !f.T.core && !f.minion && !f.dead).length;
const shielded = e => !!e.T.core && penjaga(e.pi) > 0;
let shieldTip = false;
function hurtFoe(e, dmg, kx, ky, kb, tenang) {
  if (e.dead || e.state === 'tidur') return;
  if (e.state === 'diam') bangunElite(e);
  if (shielded(e)) {
    if (rpgT - (e.shT || -9) > 0.7) { e.shT = rpgT; const p = toScr(e.x, e.y); popup(p.x, p.y - 44, 'Perisai!', '#ff9fe0'); }
    burstW(e.x, e.y, 4, ['#ff9fe0', '#ffffff'], 25, 20);
    sfx('perisai');
    if (!shieldTip) { shieldTip = true; toast(`Inti Kabut dilindungi perisai. Kalahkan dulu makhluk kabut di pulau ini (${penjaga(e.pi)} lagi).`, 4000); }
    return;
  }
  const crit = !tenang && Math.random() < 0.1, n = Math.max(1, Math.round(dmg * (0.85 + Math.random() * 0.3) * (crit ? 1.8 : 1)));
  e.hp -= n; e.flash = 0.12;
  if (!e.T.core && !e.T.boss && !e.T.elite) { e.kx += kx * kb; e.ky += ky * kb; }
  const p = toScr(e.x, e.y); popup(p.x, p.y - e.z - 22, crit ? n + '!' : '' + n, crit ? '#ffe27a' : tenang ? '#ffb36b' : '#ffffff');
  if (!tenang) {
    sfx('kena'); burstW(e.x, e.y, 6, [C.k1, '#ffffff', KB[0]], 30, e.z + 6);
    hitstop = Math.max(hitstop, crit ? 0.06 : 0.035); shake = Math.max(shake, crit ? 2.5 : 1.2);
  }
  if (e.hp <= 0) killFoe(e);
}
function killFoe(e) {
  e.dead = true; foes.splice(foes.indexOf(e), 1); sfx('mati');
  if (!e.T.core && !e.T.boss && !e.T.elite) { S.rpg.bunuh++; if (typeof majuBuru === 'function') majuBuru(); }
  const besar = e.T.boss || e.T.elite;
  burstW(e.x, e.y, besar ? 60 : 18, e.T.elite ? WARNA_JIWA[e.T.jiwa] : [KB[0], KB[1], '#ff7ad9', '#ffffff'], besar ? 90 : 45, e.z + 6);
  if (e.T.elite) { PULAU[e.pi].eliteT = rpgT + 150; shake = Math.max(shake, 8); }
  if (e.T.jiwa) serap(e);
  gainExp(e.T.exp * (e.minion ? 0.5 : 1));
  const total = Math.round(e.T.drop * (KUAT[PULAU[e.pi].bioma] || 1) * (e.minion ? 0.5 : 1)), pieces = Math.min(8, Math.max(1, Math.round(total / 3)));
  for (let i = 0; i < pieces; i++) {
    const a = Math.random() * Math.PI * 2, s = 0.6 + Math.random() * 1.2;
    drops.push({ x: e.x, y: e.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, z: 8, vz: 30 + Math.random() * 20, val: total / pieces, t: 0, ph: Math.random() * 6 });
  }
  if (e.type === 'core') purify(e.pi);
  if (e === bossFoe) { bossFoe = null; bossDefeated(); }
}
// ally: peluru milik pahlawan · pierce: menembus musuh · efek: 'es' memperlambat
function fireShot(x, y, a, sp, dmg, kind, life, o = {}) {
  shots.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, dmg, kind, life, z: o.z ?? (kind === 'cahaya' ? 11 : 8),
    ally: kind === 'cahaya' || !!o.ally, pierce: !!o.pierce, efek: o.efek || null, hit: o.pierce ? new Set() : null });
}

// ---------------------------------------------------------------------
// Pahlawan
// ---------------------------------------------------------------------
function hurtHero(dmg, nx, ny) {
  dmg = Math.max(1, Math.round(dmg * (punya('batu') ? 0.9 : 1) * (H.batu > 0 ? 0.4 : 1)));
  S.rpg.hp -= dmg; H.inv = 0.9; H.calm = 0; shake = Math.max(shake, H.batu > 0 ? 1.5 : 3.5);
  if (H.batu > 0) { sfx('batu'); burstW(S.rpg.x, S.rpg.y, 6, ['#e2d0b0', '#b39878'], 25, 10); } else { sfx('luka'); H.kx = nx * 7; H.ky = ny * 7; }
  const p = toScr(S.rpg.x, S.rpg.y); popup(p.x, p.y - 30, '-' + dmg, '#ff7a8a');
  burstW(S.rpg.x, S.rpg.y, 8, ['#ff7a8a', '#ffffff'], 30, 10);
  if (S.rpg.hp <= 0) faint();
}
function faint() {
  S.rpg.hp = 0; H.dead = 2.2; H.moving = false; sfx('pingsan');
  const lost = Math.floor(S.kristal * 0.1); S.kristal -= lost;
  toast(`Kamu pingsan... Nirmala membawamu pulang.${lost ? ` (-${fmt(lost)} kristal)` : ''}`, 3500);
  $('gelap').className = 'on';
}
function gainExp(n) {
  S.rpg.exp += Math.round(n);
  while (S.rpg.exp >= expNeed(S.rpg.lvl)) {
    S.rpg.exp -= expNeed(S.rpg.lvl); S.rpg.lvl++;
    S.rpg.hp = maxHp(); S.rpg.mp = maxMp(); sfx('level');
    const p = toScr(S.rpg.x, S.rpg.y); popup(p.x, p.y - 40, `NAIK LEVEL! Lv ${S.rpg.lvl}`, '#ffe27a');
    rings.push({ x: S.rpg.x, y: S.rpg.y, r0: 0.2, r1: 2.4, life: 0.7, max: 0.7, col: C.y1 });
    burstW(S.rpg.x, S.rpg.y, 30, [C.y1, C.y2, '#ffffff'], 55, 12);
    banner(`Naik level! Lv ${S.rpg.lvl}`, 'HP, MP, dan serangan bertambah');
  }
}
function heroDir() {
  let sx = INPUT.jx, sy = INPUT.jy;
  const K = INPUT.keys;
  if (K.has('w') || K.has('arrowup')) sy -= 1; if (K.has('s') || K.has('arrowdown')) sy += 1;
  if (K.has('a') || K.has('arrowleft')) sx -= 1; if (K.has('d') || K.has('arrowright')) sx += 1;
  const m = Math.min(1, Math.hypot(sx, sy));
  if (m < 0.15) return null;
  const dx = (sx / 16 + sy / 8) / 2, dy = (sy / 8 - sx / 16) / 2, L = Math.hypot(dx, dy);
  return [dx / L, dy / L, m];
}
function nearestFoe(range, filter) {
  let best = null, bd = range;
  for (const e of foes) { if (e.state === 'tidur' || (filter && !filter(e))) continue; const d = Math.hypot(e.x - S.rpg.x, e.y - S.rpg.y); if (d < bd) { bd = d; best = e; } }
  return best;
}
function useSkill(k) {
  if (H.dead || !jelajah() || paused()) return false;
  const sk = SKILL[k];
  if (H.cd[k] > 0) return false;
  if (k !== 'dash' && k !== 'serang' && diKota()) { toast('Sihir serangan tidak dipakai di dalam kota.', 1500); return false; }
  if (k === 'bintang' && !bintangOK()) { toast('Hujan Bintang terbuka setelah kamu membangun Menara Penyihir di kota.'); return false; }
  if (S.rpg.mp < sk.mp) { toast('MP tidak cukup.', 1200); return false; }
  S.rpg.mp -= sk.mp; H.cd[k] = sk.cd;
  const X = S.rpg.x, Y = S.rpg.y;
  if (k === 'serang') {
    let a;
    if (INPUT.aim) a = Math.atan2(INPUT.aim[1] - Y, INPUT.aim[0] - X);
    else { const t = nearestFoe(5.5, f => !shielded(f)); a = t ? Math.atan2(t.y - Y, t.x - X) : Math.atan2(H.fy, H.fx); }
    H.fx = Math.cos(a); H.fy = Math.sin(a); H.cast = 0.18;
    fireShot(X + Math.cos(a) * 0.3, Y + Math.sin(a) * 0.3, a, 9, atk(), 'cahaya', 0.7); sfx('tembak');
  } else if (k === 'angin') {
    H.cast = 0.3; sfx('angin');
    rings.push({ x: X, y: Y, r0: 0.3, r1: 2.3, life: 0.35, max: 0.35, col: C.t1 });
    rings.push({ x: X, y: Y, r0: 0.1, r1: 1.6, life: 0.3, max: 0.3, col: '#ffffff' });
    burstW(X, Y, 18, [C.t1, C.t2, '#ffffff'], 70, 6);
    for (const e of [...foes]) { const dx = e.x - X, dy = e.y - Y, d = Math.hypot(dx, dy) || 1; if (d < 2.3 + e.T.r) hurtFoe(e, atk() * 1.3, dx / d, dy / d, 9); }
    for (let i = shots.length - 1; i >= 0; i--) if (!shots[i].ally && Math.hypot(shots[i].x - X, shots[i].y - Y) < 2.4) { burstW(shots[i].x, shots[i].y, 4, ['#ffffff', C.t1], 20, 8); shots.splice(i, 1); }
  } else if (k === 'dash') {
    const dir = heroDir() || [H.fx, H.fy];
    sfx('dash'); H.dash = 0.17; H.dvx = dir[0] * 15; H.dvy = dir[1] * 15; H.inv = Math.max(H.inv, 0.25);
    burstW(X, Y, 8, ['#ffffff', C.k1], 25, 4);
  } else if (k === 'bintang') {
    H.cast = 0.4; sfx('bintang');
    const t = nearestFoe(7.5, f => !shielded(f)), cx = t ? t.x : X + H.fx * 2.5, cy = t ? t.y : Y + H.fy * 2.5;
    for (let i = 0; i < 8; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 1.7;
      stars.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r, delay: i * 0.09, fall: 0.42, z: 110 });
    }
  }
  return true;
}
function usePotion() {
  if (H.dead || !jelajah() || paused()) return;
  if (S.rpg.ram <= 0) { toast('Ramuan habis. Pulang ke Pulau Rumah untuk mengisi ulang.', 1800); return; }
  if (S.rpg.hp >= maxHp()) { toast('HP masih penuh.', 1000); return; }
  S.rpg.ram--; sfx('minum'); const heal = Math.round(maxHp() * 0.5); S.rpg.hp = Math.min(maxHp(), S.rpg.hp + heal);
  const p = toScr(S.rpg.x, S.rpg.y); popup(p.x, p.y - 34, '+' + heal, '#8dffb0');
  burstW(S.rpg.x, S.rpg.y, 16, ['#8dffb0', C.p1, '#ffffff'], 35, 10);
}
function updateHero(dt) {
  const R = S.rpg;
  for (const k in H.cd) H.cd[k] = Math.max(0, H.cd[k] - dt);
  H.inv = Math.max(0, H.inv - dt); H.cast = Math.max(0, H.cast - dt); H.calm += dt;
  if (H.dead > 0) {
    H.dead -= dt;
    if (H.dead <= 0) {
      [R.x, R.y] = nearestFree(7.5, 7.5); R.hp = maxHp(); R.mp = maxMp(); H.inv = 2;
      for (let i = 0; i < PULAU.length; i++) if (PULAU[i].spawned) despawnIsland(i);
      shots.length = 0; $('gelap').className = '';
    }
    return;
  }
  let vx = 0, vy = 0;
  const dir = jelajah() && !paused() ? heroDir() : null;
  if (H.dash > 0) {
    H.dash -= dt; vx = H.dvx; vy = H.dvy;
    H.trail.push({ x: R.x, y: R.y, life: 0.25, front: H.fx + H.fy >= 0, right: H.fx - H.fy >= 0 });
  } else if (dir) { const sp = SPEED * (punya('petir') ? 1.1 : 1); vx = dir[0] * sp * dir[2]; vy = dir[1] * sp * dir[2]; H.fx = dir[0]; H.fy = dir[1]; }
  H.moving = !!dir || H.dash > 0;
  if (H.moving) H.walkT += dt * (dir ? dir[2] : 1);
  vx += H.kx; vy += H.ky; H.kx *= Math.pow(0.002, dt); H.ky *= Math.pow(0.002, dt);
  if (vx || vy) moveBy(R, vx * dt, vy * dt, 0.22, freeAt);
  for (const e of foes) if (e.T.core || e.T.boss || (e.T.elite && !e.T.fly)) { // jangan menembus inti/boss/penguasa
    const dx = R.x - e.x, dy = R.y - e.y, d = Math.hypot(dx, dy), m = e.T.r + 0.25;
    if (d < m && d > 0.001 && freeAt(e.x + dx / d * m, e.y + dy / d * m, 0.22)) { R.x = e.x + dx / d * m; R.y = e.y + dy / d * m; }
  }
  for (let i = H.trail.length - 1; i >= 0; i--) if ((H.trail[i].life -= dt) <= 0) H.trail.splice(i, 1);
  // pulih
  const home = islandAt(R.x, R.y) === -2;
  R.mp = Math.min(maxMp(), R.mp + dt * (home ? 8 : 2.5));
  if (H.calm > 4 || home) R.hp = Math.min(maxHp(), R.hp + dt * (home ? 8 : 1));
  H.batu = Math.max(0, H.batu - dt);
  if (!home) H.away = true;
  if (home && R.ram < ramCap()) { R.ram = ramCap(); if (R.intro && H.away) toast(`Ramuan Bulan diisi ulang (${R.ram}). Tambah Kebun Bulan untuk membawa lebih banyak.`, 2600); }
  if (home) H.away = false;
  if (INPUT.fire || INPUT.keys.has(' ') || INPUT.keys.has('j')) {
    if (!diKota()) useSkill('serang');
    else if (!H.amanTip) { H.amanTip = true; toast(COARSE ? 'Cakrawala zona aman: tidak bisa menembak. Dekati warga lalu tekan tombol 💬.' : 'Cakrawala zona aman: tidak bisa menembak. Dekati warga lalu tekan E untuk bicara.', 3500); }
  }
  // nama wilayah
  const ia = islandAt(R.x, R.y), key = ia >= 0 ? PULAU[ia].id : ia === -2 ? 'rumah' : null;
  if (key && key !== H.area) {
    const first = H.area === undefined; H.area = key;
    if (!first && R.intro) {
      if (key === 'rumah') areaCard('Pulau Rumah', 'Kota langitmu · HP & MP pulih cepat');
      else {
        const P = PULAU[ia]; R.kunjung[P.id] = true;
        if (P.kota) {
          areaCard(P.nama, 'Kota masa depan · Zona aman');
          if (!R.kotaTip) { R.kotaTip = true; setTimeout(() => toast(COARSE ? 'Dekati warga lalu tekan tombol 💬 untuk bicara.' : 'Dekati warga lalu tekan E atau Spasi untuk bicara.', 5000), 1500); }
        } else if (P.liar) areaCard(P.nama, `Wilayah ${MUSUH[P.elite].nama} · ${P.lv}`);
        else areaCard(P.nama, isKabut(P) ? `Dikuasai Kabut · ${P.lv}` : 'Sudah dimurnikan · sisa kabut masih berkeliaran');
      }
    }
  }
}

// ---------------------------------------------------------------------
// Pembaruan RPG tiap bingkai
// ---------------------------------------------------------------------
let rpgT = 0;
const T_now = () => rpgT;
function updateRPG(dt) {
  rpgT += dt;
  if (hitstop > 0) { hitstop -= dt; dt *= 0.12; }
  shake = Math.max(0, shake - dt * 14);
  if (paused()) return;
  updateHero(dt);
  // muncul & hilangkan musuh sesuai jarak
  PULAU.forEach((P, i) => {
    if (P.aman) return;
    const d = Math.hypot(S.rpg.x - P.cx, S.rpg.y - P.cy);
    if (!P.spawned && d < 22) {
      if (P.liar) { if (S.rpg.intro) spawnLiar(i); }
      else if (isKabut(P)) { if (!(P.boss && S.rpg.boss)) spawnIsland(i); }
      else if (!P.boss && S.rpg.intro && rpgT >= (P.sisaT || 0)) spawnSisa(i);
    } else if (P.spawned && d > 32) despawnIsland(i);
  });
  if (jelajah()) for (const e of [...foes]) if (!e.dead) updateFoe(e, dt);
  for (let i = shots.length - 1; i >= 0; i--) {
    const s = shots[i]; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
    let done = s.life <= 0;
    if (!done && s.ally) {
      for (const e of foes) if (e.state !== 'tidur' && !(s.hit && s.hit.has(e)) && Math.hypot(e.x - s.x, e.y - s.y) < e.T.r + 0.28) {
        const L = Math.hypot(s.vx, s.vy); hurtFoe(e, s.dmg, s.vx / L, s.vy / L, 4);
        if (s.efek === 'es' && !e.dead) e.slow = 2.6;
        if (s.pierce) s.hit.add(e); else { done = true; break; }
      }
    } else if (!done && !H.dead && Math.hypot(S.rpg.x - s.x, S.rpg.y - s.y) < 0.4 && H.inv <= 0 && H.dash <= 0) {
      const L = Math.hypot(s.vx, s.vy); hurtHero(s.dmg, s.vx / L, s.vy / L); done = true;
    }
    if (done) { burstW(s.x, s.y, 5, WARNA_PELURU[s.kind] || ['#ff7ad9', KB[0]], 25, s.z); shots.splice(i, 1); }
  }
  for (let i = stars.length - 1; i >= 0; i--) {
    const s = stars[i];
    if (s.delay > 0) { s.delay -= dt; continue; }
    s.fall -= dt; s.z = Math.max(0, 110 * s.fall / 0.42);
    if (s.fall <= 0) {
      rings.push({ x: s.x, y: s.y, r0: 0.1, r1: 1.1, life: 0.3, max: 0.3, col: C.y1 });
      burstW(s.x, s.y, 12, [C.y1, C.y2, '#ffffff'], 45, 2);
      for (const e of [...foes]) { const dx = e.x - s.x, dy = e.y - s.y, d = Math.hypot(dx, dy) || 1; if (d < 1.05 + e.T.r) hurtFoe(e, atk() * 1.1, dx / d, dy / d, 3); }
      shake = Math.max(shake, 2); stars.splice(i, 1); sfx('ledak');
    }
  }
  for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].life -= dt) <= 0) rings.splice(i, 1);
  for (let i = drops.length - 1; i >= 0; i--) {
    const c = drops[i]; c.t += dt;
    c.vz -= 120 * dt; c.z = Math.max(0, c.z + c.vz * dt); if (c.z === 0) { c.vz = Math.abs(c.vz) * 0.35; c.vx *= 0.6; c.vy *= 0.6; }
    const dx = S.rpg.x - c.x, dy = S.rpg.y - c.y, d = Math.hypot(dx, dy);
    if (c.t > 0.5 && d < 2.6 && !H.dead) { const sp = 7 + (2.6 - d) * 6; c.x += dx / d * sp * dt; c.y += dy / d * sp * dt; }
    else { c.x += c.vx * dt; c.y += c.vy * dt; }
    if (c.t > 0.5 && d < 0.35) {
      S.kristal += c.val; drops.splice(i, 1); sfx('kristal');
      const p = toScr(S.rpg.x, S.rpg.y); popup(p.x + (Math.random() - 0.5) * 10, p.y - 28, `+${Math.round(c.val)} ✦`);
    } else if (c.t > 30) drops.splice(i, 1);
  }
  updateJiwa(dt);
  // peti harta
  for (const [k, d] of DEKOR) if (d.t === 'peti' && !S.rpg.peti[d.key] && Math.hypot(d.x + 0.5 - S.rpg.x, d.y + 0.5 - S.rpg.y) < 1.25) openChest(d);
}
function openChest(d) {
  S.rpg.peti[d.key] = true; sfx('peti');
  const val = 30 + Math.floor(hash(d.x, d.y) * 30);
  for (let i = 0; i < 6; i++) { const a = Math.random() * Math.PI * 2; drops.push({ x: d.x + 0.5, y: d.y + 0.5, vx: Math.cos(a) * 1.4, vy: Math.sin(a) * 1.4, z: 14, vz: 40, val: val / 6, t: 0, ph: 0 }); }
  burstW(d.x + 0.5, d.y + 0.5, 20, [C.y1, C.y2, '#ffffff'], 45, 10);
  toast('Peti harta terbuka!', 1500); save();
}
function burstW(x, y, n, cols, sp, z = 0) { const p = toScr(x, y); burst(p.x, p.y - z, n, cols, sp); }

// ---------------------------------------------------------------------
// Cerita Bab 1
// ---------------------------------------------------------------------
function purify(pi) {
  const P = PULAU[pi];
  S.rpg.murni[P.id] = true; P.mass = null;
  for (let i = foes.length - 1; i >= 0; i--) if (foes[i].pi === pi) { burstW(foes[i].x, foes[i].y, 10, ['#ffffff', C.k1], 35); foes.splice(i, 1); }
  P.spawned = false;
  const reward = { jamur: 60, kristal: 90, reruntuhan: 120 }[P.id] || 60;
  S.kristal += reward; shake = 8; sfx('murni');
  burstW(P.cx, P.cy, 70, ['#ffffff', C.y1, C.k1, C.t1], 110, 10);
  $('flash').className = 'on'; setTimeout(() => { $('flash').className = ''; }, 500);
  recompute(); save();
  const n = murniCount();
  const lines = {
    jamur: ['Kabutnya hilang! Hutan kami bisa bernapas lagi. Terima kasih, penyihir dari dunia seberang.', 'Aku akan pindah ke kotamu. Kebun-kebun di sana pasti tumbuh lebih subur.'],
    kristal: ['Kristal-kristal ini bernyanyi lagi... Sudah lama sekali aku tidak mendengarnya.', 'Aku ikut ke kotamu, ya. Cahaya kristal akan menerangi jalan-jalannya.'],
    reruntuhan: ['Bintang-bintang di reruntuhan ini menyala kembali. Dulu di sini berdiri kota penyihir yang megah.', 'Mungkin suatu hari kotamu bisa semegah itu. Aku akan membantumu.'],
  }[P.id];
  const q = lines.map(t => ({ who: P.roh, t }));
  q.push({ who: 'nirmala', t: `${P.nama} kembali bercahaya. Hadiah: ${reward} kristal, dan pendapatan kota naik 10%.` });
  if (n === PULAU_BIASA.length) q.push({ who: 'nirmala', t: 'Ketiga pulau sudah murni. Kabut di jembatan utara menipis... Sarang Kabut, sumber semua ini, kini terbuka.' });
  else q.push({ who: 'nirmala', t: `Masih ada ${PULAU_BIASA.length - n} pulau lagi yang tertutup kabut.` });
  setTimeout(() => say(q), 700);
}
let bossMet = false;
function bossIntro() {
  sfx('auman');
  const go = () => { if (bossFoe) { bossFoe.state = 'jalan'; bossFoe.t = 1.5; } $('bossbar').hidden = false; };
  if (bossMet) { say([{ who: 'kabut', t: 'Kau kembali lagi? Kali ini kau akan lenyap!' }], go); return; }
  bossMet = true;
  say([
    { who: 'kabut', t: 'Jiwa dari dunia seberang... Kau tidak seharusnya ada di sini!' },
    { who: 'kabut', t: 'Langit ini milik Kabut Kelam. Akan kutelan cahayamu!' },
    { who: 'hero', t: 'Aku sudah dapat kesempatan hidup kedua. Kali ini aku tidak akan menyerah!' },
  ], go);
}
function bossDefeated() {
  S.rpg.boss = true; S.rpg.murni.sarang = true; PULAU[3].mass = null; $('bossbar').hidden = true;
  S.kristal += 300; recompute(); save(); sfx('menang');
  $('flash').className = 'on'; setTimeout(() => { $('flash').className = ''; }, 600);
  setTimeout(() => say([
    { who: 'kabut', t: 'Cahaya ini... terlalu terang... Tapi kami hanya... pelayan...' },
    { who: 'nirmala', t: () => `Kamu berhasil, ${S.rpg.nama}. Langit di sekitar sini kembali cerah.` },
    { who: 'nirmala', t: 'Tapi kabut ini tidak muncul dengan sendirinya. Ada sesuatu yang memanggilnya dari balik lautan awan...' },
    { who: 'hero', t: 'Kalau begitu, petualanganku baru saja dimulai.' },
  ], () => banner('Bab 1 selesai', 'Bersambung di Bab 2 · Hadiah 300 kristal')), 900);
}

// ---------------------------------------------------------------------
// Dialog, intro reinkarnasi, jendela status
// ---------------------------------------------------------------------
const DLG = { q: null, i: 0, cb: null, text: '', shown: 0 };
function say(lines, cb) { DLG.q = lines; DLG.i = 0; DLG.cb = cb || null; $('dialog').hidden = false; showLine(); }
function showLine() {
  const L = DLG.q[DLG.i], W = typeof L.who === 'object' ? L.who : null; // W: warga (nama, potret, nada)
  DLG.text = typeof L.t === 'function' ? L.t() : L.t; DLG.shown = 0;
  DLG.nada = W ? W.nada : NADA[L.who] || 520;
  $('dl-pot').src = W ? W.pot : POTRET[L.who] || POTRET.hero;
  $('dl-nama').textContent = W ? W.nama : L.who === 'hero' ? (S.rpg.nama || 'Kamu') : SIAPA[L.who];
  $('dl-teks').textContent = '';
}
function advanceDialog() {
  if (!DLG.q) return;
  if (DLG.shown < DLG.text.length) { DLG.shown = DLG.text.length; $('dl-teks').textContent = DLG.text; return; }
  DLG.i++; sfx('klik');
  if (DLG.i < DLG.q.length) showLine();
  else { $('dialog').hidden = true; DLG.q = null; const cb = DLG.cb; DLG.cb = null; if (cb) cb(); }
}
function updateDialog(dt) {
  if (!DLG.q || DLG.shown >= DLG.text.length) return;
  const n0 = Math.floor(DLG.shown);
  DLG.shown = Math.min(DLG.text.length, DLG.shown + dt * 48);
  if (Math.floor(DLG.shown) > n0 && n0 % 3 === 0 && DLG.text[n0] !== ' ') sfx('ketik', { f: DLG.nada });
  $('dl-teks').textContent = DLG.text.slice(0, Math.floor(DLG.shown));
}
const CERITA = [
  'Pukul 23.47. Kereta terakhir baru saja lewat.',
  'Lembur lagi. Hujan lagi. Hari-hari yang sama, berulang terus.',
  '"Andai aku bisa hidup di dunia lain..." pikirmu sambil memejamkan mata.',
  'Lalu semuanya berubah menjadi cahaya.',
];
let ceritaI = -1;
function startIntro() {
  ceritaI = 0; $('cerita').hidden = false; $('ce-teks').textContent = CERITA[0];
}
function advanceCerita() {
  if (ceritaI < 0) return;
  ceritaI++;
  if (ceritaI < CERITA.length) { $('ce-teks').textContent = CERITA[ceritaI]; $('ce-teks').style.animation = 'none'; void $('ce-teks').offsetWidth; $('ce-teks').style.animation = ''; return; }
  ceritaI = -1; $('cerita').hidden = true;
  $('flash').className = 'on'; setTimeout(() => { $('flash').className = ''; }, 700);
  setMode('jelajah');
  setTimeout(() => say([
    { who: 'nirmala', t: 'Akhirnya kamu bangun, jiwa dari dunia seberang.' },
    { who: 'nirmala', t: 'Aku Nirmala, Paus Agung penjaga langit. Akulah yang memanggil jiwamu ke tempat ini.' },
    { who: 'nirmala', t: 'Sebelum itu... siapa namamu?' },
  ], askName), 900);
}
function askName() { $('namaWin').hidden = false; setTimeout(() => $('nm-input').focus(), 50); }
function submitName() {
  const v = $('nm-input').value.trim().replace(/\s+/g, ' ').slice(0, 14);
  S.rpg.nama = v || 'Penjaga'; $('namaWin').hidden = true; save();
  openStatus(true);
}
function afterStatusIntro() {
  say([
    { who: 'hero', t: 'Jendela status?! Ini persis seperti di cerita-cerita reinkarnasi!' },
    { who: 'nirmala', t: () => `Dengarkan, ${S.rpg.nama}. Kabut Kelam sudah menelan pulau-pulau di sekitar sini.` },
    { who: 'nirmala', t: 'Hanya sihir cahayamu yang bisa memurnikannya. Seberangi jembatan awan, lalu hancurkan Inti Kabut di setiap pulau.' },
    { who: 'nirmala', t: 'Kekuatan unikmu, Arsitek Langit, juga bisa membangun pulau ini menjadi kota. Kota yang kuat akan membuatmu makin kuat.' },
    { who: 'nirmala', t: 'Tapi kamu tidak sendirian. Di selatan ada Cakrawala, kota besar tempat manusia, elf, dwarf, dan banyak ras lain hidup bersama. Mampirlah dulu ke sana.' },
  ], () => {
    S.rpg.intro = true; S.rpg.kotaKabar = true; S.rpg.liarKabar = true; save();
    toast(COARSE ? 'Geser sisi kiri layar untuk berjalan. Tombol ✦ untuk menembak Bola Cahaya.' : 'WASD/panah untuk berjalan · Spasi/J menembak · E bicara · K angin · L lari · H ramuan', 6000);
  });
}
let statusIntro = false;
function openStatus(intro) {
  statusIntro = !!intro;
  const R = S.rpg, li = (ok, txt) => `<li class="${ok ? '' : 'off'}">${txt}</li>`;
  $('st-judul').textContent = intro ? 'Reinkarnasi berhasil' : 'Jendela Status';
  $('st-pot').src = POTRET.hero;
  $('st-nama').textContent = R.nama || 'Penjaga';
  $('st-kelas').textContent = `Lv ${R.lvl} · Penyihir Langit (Reinkarnasi)`;
  $('st-angka').innerHTML = `<span>HP <b>${Math.ceil(R.hp)}/${maxHp()}</b></span><span>MP <b>${Math.floor(R.mp)}/${maxMp()}</b></span><span>Serangan <b>${atk()}</b></span><span>EXP <b>${R.exp}/${expNeed(R.lvl)}</b></span>`;
  $('st-skill').innerHTML = (intro ? '<p class="baru">Skill unik diperoleh!</p>' : '') +
    `<p><b>Arsitek Langit</b> (skill unik): membangun dan memperluas pulau.</p><ul>` +
    li(true, 'Bola Cahaya: tembakan sihir') + li(true, 'Hembusan Angin: dorong musuh di sekitar (6 MP)') + li(true, 'Langkah Angin: lari kilat menghindar') +
    li(bintangOK(), `Hujan Bintang: bintang jatuh ke musuh (12 MP)${bintangOK() ? '' : ' · butuh Menara Penyihir'}`) + '</ul>' +
    `<p class="kota">Dari kota: ramuan ${R.ram}/${ramCap()} (Kebun Bulan) · MP +${Math.min(3, D.counts.menara || 0) * 6} (Menara) · pendapatan +${murniCount() * 10}%</p>` +
    (intro ? '' : cerminHTML() + perlengkapanHTML() + misiSampinganHTML());
  $('st-peta').hidden = !!intro;
  $('st-tutup').textContent = intro ? 'Lanjut' : 'Tutup';
  if (!intro) drawPeta();
  $('statusWin').hidden = false;
}
function closeStatus() { $('statusWin').hidden = true; if (statusIntro) { statusIntro = false; afterStatusIntro(); } }
let petaBatas = null;
function drawPeta() {
  const cvp = $('st-peta'), g = cvp.getContext('2d'), W = cvp.width, Hh = cvp.height;
  if (!petaBatas) { // batas semua daratan dalam koordinat layar isometrik
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
    for (let y = WMIN; y < WMAX; y++) for (let x = WMIN; x < WMAX; x++) if (kindAt(x, y)) { u0 = Math.min(u0, x - y); u1 = Math.max(u1, x - y); v0 = Math.min(v0, x + y); v1 = Math.max(v1, x + y); }
    petaBatas = { u0, u1, v0, v1 };
  }
  const B = petaBatas, sc = Math.min((W - 14) / (B.u1 - B.u0 + 1), (Hh - 14) / ((B.v1 - B.v0 + 1) * 0.5));
  const uc = (B.u0 + B.u1) / 2, vc = (B.v0 + B.v1) / 2;
  g.fillStyle = '#1c143a'; g.fillRect(0, 0, W, Hh);
  const P2 = (x, y) => [W / 2 + (x - y - uc) * sc, Hh / 2 + (x + y - vc) * sc * 0.5];
  const WARNA = { jamur: '#7fd6a8', kristal: '#cfc9f7', reruntuhan: '#f0d9a6', sarang: '#8577b3', kota: '#9fe6fa', bara: '#c9745a', beku: '#e4f1ff', badai: '#8cb6ae', ngarai: '#e9a878' };
  for (let y = WMIN; y < WMAX; y++) for (let x = WMIN; x < WMAX; x++) {
    const k = kindAt(x, y); if (!k) continue;
    let col = '#8fe08a';
    if (k === 3) col = WALL.has(wIdx(x, y)) && wallUp() ? '#6a3f8c' : '#e8ecff';
    else if (k === 2) { const P = PULAU[WI[wIdx(x, y)]]; col = isKabut(P) ? '#4b3a72' : WARNA[P.bioma]; }
    else if (bldAt(x, y)) col = '#ffe27a';
    const [sx, sy] = P2(x, y); g.fillStyle = col; g.fillRect(Math.round(sx), Math.round(sy), Math.ceil(sc * 1.1), Math.ceil(sc * 0.6));
  }
  g.font = '700 9px "Pixelify Sans", monospace'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#1c143a'; g.lineJoin = 'round';
  const label = (txt, x, y, col) => {
    const w = g.measureText(txt).width / 2 + 3; x = clamp(x, w, W - w);
    g.strokeText(txt, x, y); g.fillStyle = col; g.fillText(txt, x, y);
  };
  for (const P of PULAU) {
    const [sx, sy] = P2(P.cx, P.cy);
    if (P.liar) { const ok = !!(S.rpg.tiru && S.rpg.tiru[MUSUH[P.elite].jiwa]); label((ok ? '★ ' : '⚔ ') + P.nama, sx, sy + 3, ok ? '#ffe27a' : '#ffb36b'); }
    else label((isKabut(P) || P.kota ? '' : '✓ ') + P.nama, sx, sy + 3, P.kota ? '#7ff5ff' : isKabut(P) ? '#ff9fe0' : '#ffffff');
  }
  for (const d of droneHilang()) { const [sx, sy] = P2(d.x, d.y); g.fillStyle = Math.floor(rpgT * 3) % 2 ? '#7ff5ff' : '#ffffff'; g.fillRect(Math.round(sx) - 2, Math.round(sy) - 2, 4, 4); }
  { const [sx, sy] = P2(7.5, 7.5); label('Rumah', sx, sy + 3, '#ffe27a'); }
  const [hx, hy] = P2(S.rpg.x, S.rpg.y); g.fillStyle = '#ff6fd8'; g.fillRect(Math.round(hx) - 3, Math.round(hy) - 3, 6, 6); g.fillStyle = '#fff'; g.fillRect(Math.round(hx) - 1, Math.round(hy) - 1, 3, 3);
}
let cardT = 0;
function areaCard(nama, sub) {
  $('judul').innerHTML = `<b></b><span></span>`; $('judul').querySelector('b').textContent = nama; $('judul').querySelector('span').textContent = sub;
  $('judul').className = 'show'; clearTimeout(cardT); cardT = setTimeout(() => { $('judul').className = ''; }, 2600);
}
function banner(a, b) { areaCard(a, b); }

// ---------------------------------------------------------------------
// Misi utama & panah arah
// ---------------------------------------------------------------------
function questTarget() {
  if (!S.rpg.intro) return null;
  if (!S.rpg.kunjung.kota) return KOTA;
  const left = PULAU_BIASA.filter(P => isKabut(P));
  if (left.length) { let best = left[0], bd = 1e9; for (const P of left) { const d = Math.hypot(P.cx - S.rpg.x, P.cy - S.rpg.y); if (d < bd) { bd = d; best = P; } } return best; }
  if (!S.rpg.boss) return PULAU[3];
  const liar = PULAU_LIAR.filter(P => !punya(MUSUH[P.elite].jiwa));
  let best = null, bd = 1e9; for (const P of liar) { const d = Math.hypot(P.cx - S.rpg.x, P.cy - S.rpg.y); if (d < bd) { bd = d; best = P; } }
  return best;
}
function questHTML() {
  const n = murniCount(), tgt = questTarget();
  if (!S.rpg.intro) return '<span class="lbl">Prolog</span> · Jiwa dari dunia seberang';
  const ia = islandAt(S.rpg.x, S.rpg.y), P = ia >= 0 ? PULAU[ia] : null;
  if (P && P.kota) return '<span class="lbl">Cakrawala</span> · Zona aman. Bicara dengan warga, belanja perlengkapan, dan ambil misi sampingan.';
  if (P && P.liar) {
    const T = MUSUH[P.elite], J = JIWA[T.jiwa], tk = punya(T.jiwa), e = foes.find(f => f.pi === ia && f.T.elite);
    const bar = e && e.state !== 'diam' ? `<div class="bar"><i style="width:${(1 - e.hp / e.max) * 100}%"></i></div>` : '';
    if (!tk) return `<span class="lbl">${P.nama}</span> · Kalahkan ${T.nama} untuk menyalin skill <span class="rw">${J.nama}</span>${bar}`;
    if (e) return `<span class="lbl">${P.nama}</span> · ${T.nama} kembali! Kalahkan lagi untuk menaikkan ${J.nama} (Tk ${tk}/3)${bar}`;
    return `<span class="lbl">${P.nama}</span> · ${J.nama} sudah tersalin (Tk ${tk}/3). Penguasanya kembali sekitar 2,5 menit lagi.`;
  }
  if (!S.rpg.kunjung.kota) return '<span class="lbl">Bab 1</span> · Kunjungi Cakrawala, kota besar di selatan <span class="rw">· ikuti jembatan awan ke bawah</span>';
  if (P && !P.boss && isKabut(P) && P.spawned) {
    const m = penjaga(ia);
    return `<span class="lbl">${P.nama}</span> · ${m ? `Kalahkan makhluk kabut (${m} lagi) untuk membuka perisai inti` : '<span class="rw">Perisai terbuka!</span> Hancurkan Inti Kabut'}`;
  }
  if (n < PULAU_BIASA.length) return `<span class="lbl">Bab 1</span> · Murnikan pulau dari kabut (${n}/${PULAU_BIASA.length}) <span class="rw">· terdekat: ${tgt.nama}</span><div class="bar"><i style="width:${n / PULAU_BIASA.length * 100}%"></i></div>`;
  if (!S.rpg.boss) { const b = bossFoe, p = b ? 1 - b.hp / b.max : 0; return `<span class="lbl">Bab 1</span> · Kalahkan Raksasa Kabut di Sarang Kabut<div class="bar"><i style="width:${p * 100}%"></i></div>`; }
  const nL = PULAU_LIAR.filter(Q => punya(MUSUH[Q.elite].jiwa)).length;
  if (tgt) return `<span class="lbl">Cermin Jiwa</span> · Kalahkan para penguasa pulau liar (${nL}/${PULAU_LIAR.length}) <span class="rw">· terdekat: ${tgt.nama} (${tgt.lv})</span><div class="bar"><i style="width:${nL / PULAU_LIAR.length * 100}%"></i></div>`;
  return '<span class="lbl">Semua penguasa tunduk!</span> Kalahkan mereka lagi untuk menaikkan tingkat skill hingga Tk 3. Bab 2 segera hadir.';
}
