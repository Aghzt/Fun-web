'use strict';
// Cermin Jiwa: skill unik kedua sang jiwa dari dunia seberang.
// Mengalahkan makhluk kuat (penguasa pulau liar, Raksasa Kabut) menyalin kemampuannya.
// Berisi: data skill salinan, AI para penguasa, serangan area, efek, dan jendela "skill disalin".

const JIWA = {
  batu: { nama: 'Kulit Batu', dari: 'Golem Batu Tua', mp: 12, cd: 14, warna: '#d8b48a',
    ket: 'Selama 6 detik kulitmu sekeras batu: luka berkurang 60% dan tidak terdorong.', sifat: 'Tulang Batu', sifatKet: 'luka diterima −10%' },
  api: { nama: 'Napas Api', dari: 'Salamander Bara', mp: 8, cd: 3.2, warna: '#ff8a3d',
    ket: 'Semburan api berbentuk kipas di depanmu. Musuh yang terkena ikut terbakar.', sifat: 'Darah Bara', sifatKet: 'serangan +10%' },
  es: { nama: 'Tombak Es', dari: 'Serigala Es', mp: 7, cd: 2.2, warna: '#9fe6ff',
    ket: 'Tombak es yang menembus barisan musuh dan memperlambat mereka.', sifat: 'Bulu Beku', sifatKet: 'HP maks +15' },
  petir: { nama: 'Rantai Petir', dari: 'Elang Petir', mp: 10, cd: 3.4, warna: '#fff27a',
    ket: 'Petir menyambar musuh terdekat lalu melompat ke tiga musuh lain.', sifat: 'Sayap Badai', sifatKet: 'kecepatan lari +10%' },
  kabut: { nama: 'Cincin Kabut', dari: 'Raksasa Kabut', mp: 14, cd: 7, warna: '#ff9fe0',
    ket: 'Lepaskan 12 peluru kabut bercahaya ke segala arah.', sifat: 'Jiwa Kabut', sifatKet: 'MP maks +10' },
};
const JIWA_URUT = ['batu', 'api', 'es', 'petir', 'kabut'];
const WARNA_JIWA = {
  batu: ['#e2d0b0', '#b39878', '#86705a', '#ffd36b'], api: ['#fff3b0', '#ffd36b', '#ff8a3d', '#e8553a'],
  es: ['#ffffff', '#e8fdff', '#9fe6ff', '#4fb8e8'], petir: ['#ffffff', '#fffbd0', '#fff27a', '#f5c542'],
  kabut: ['#ffd0f4', '#ff9fe0', '#9580dc', '#ffffff'],
};
const WARNA_PELURU = {
  cahaya: [C.k1, '#ffffff'], api: ['#ffd36b', '#ff8a3d'], es: ['#e8fdff', '#9fe6ff'], tombakEs: ['#ffffff', '#9fe6ff', '#4fb8e8'],
  petir: ['#fff27a', '#ffffff'], batu: ['#b39878', '#5e4c40', '#e2d0b0'], kabutKu: ['#ff9fe0', '#ffffff', '#9580dc'],
};
const JW = { orbs: [], antre: [], tanda: [], kilat: [], nyala: [], buka: null };
const kekuatanJiwa = k => 1 + 0.25 * (Math.max(1, punya(k)) - 1);
function asalJiwa(k) {
  if (k === 'kabut') return 'Raksasa Kabut · Sarang Kabut';
  const P = PULAU_LIAR.find(Q => MUSUH[Q.elite].jiwa === k);
  return `${MUSUH[P.elite].nama} · ${P.nama} (${P.lv})`;
}
// Musuh besar yang sedang bertarung (untuk bar nyawa & musik).
function pusatFoe() {
  if (bossFoe && bossFoe.state !== 'tidur') return bossFoe;
  return foes.find(f => f.T.elite && f.state !== 'diam' && !f.dead && heroHere(f)) || null;
}

// ---------------------------------------------------------------------
// Memakai skill salinan
// ---------------------------------------------------------------------
function arahBidik(range) {
  const X = S.rpg.x, Y = S.rpg.y;
  if (INPUT.aim) return Math.atan2(INPUT.aim[1] - Y, INPUT.aim[0] - X);
  const t = nearestFoe(range, f => !shielded(f));
  return t ? Math.atan2(t.y - Y, t.x - X) : Math.atan2(H.fy, H.fx);
}
function pakaiJiwa(i) {
  if (H.dead || !jelajah() || paused() || !S.rpg.intro) return false;
  const k = S.rpg.slot[i];
  if (!k) { toast('Slot kosong. Kalahkan penguasa pulau liar untuk menyalin skill mereka.', 2200); return false; }
  const J = JIWA[k];
  if (H.cd[k] > 0) return false;
  if (diKota()) { toast('Sihir serangan tidak dipakai di dalam kota.', 1500); return false; }
  if (S.rpg.mp < J.mp) { toast('MP tidak cukup.', 1200); return false; }
  const X = S.rpg.x, Y = S.rpg.y, A = atk() * kekuatanJiwa(k);
  if (k === 'petir') { // cari rantai sasaran dulu; tanpa sasaran, MP tidak terpakai
    const kena = []; let dari = { x: X, y: Y };
    for (let n = 0; n < 4; n++) {
      let best = null, bd = n ? 3.8 : 6.5;
      for (const e of foes) {
        if (e.state === 'tidur' || e.dead || kena.includes(e) || shielded(e)) continue;
        const d = Math.hypot(e.x - dari.x, e.y - dari.y); if (d < bd) { bd = d; best = e; }
      }
      if (!best) break; kena.push(best); dari = best;
    }
    if (!kena.length) { toast('Tidak ada musuh dalam jangkauan petir.', 1200); return false; }
    S.rpg.mp -= J.mp; H.cd[k] = J.cd; H.cast = 0.3; sfx('petir'); shake = Math.max(shake, 3);
    H.fx = Math.cos(Math.atan2(kena[0].y - Y, kena[0].x - X)); H.fy = Math.sin(Math.atan2(kena[0].y - Y, kena[0].x - X));
    let a = { x: X, y: Y, z: 16 };
    kena.forEach((e, n) => {
      const b = { x: e.x, y: e.y, z: e.z + 8 };
      JW.kilat.push({ a, b, life: 0.3, max: 0.3 }); a = b;
      burstW(e.x, e.y, 8, WARNA_JIWA.petir, 40, e.z + 8);
      hurtFoe(e, A * 1.35 * Math.pow(0.85, n), 0, 0, 0);
    });
    return true;
  }
  S.rpg.mp -= J.mp; H.cd[k] = J.cd;
  const a = arahBidik(k === 'api' ? 4.5 : 7.5);
  H.fx = Math.cos(a); H.fy = Math.sin(a);
  if (k === 'api') {
    H.cast = 0.35; sfx('sembur');
    for (let i = 0; i < 28; i++) {
      const b = a + (Math.random() - 0.5) * 1.15, sp = 4.5 + Math.random() * 4.5, life = 0.35 + Math.random() * 0.2;
      JW.nyala.push({ x: X + Math.cos(a) * 0.3, y: Y + Math.sin(a) * 0.3, vx: Math.cos(b) * sp, vy: Math.sin(b) * sp, z: 9, life, max: life });
    }
    for (const e of [...foes]) {
      if (e.state === 'tidur') continue;
      const dx = e.x - X, dy = e.y - Y, d = Math.hypot(dx, dy) || 1;
      let da = Math.abs(Math.atan2(dy, dx) - a); if (da > Math.PI) da = 2 * Math.PI - da;
      if (d < 3.4 + e.T.r && (da < 0.62 || d < 0.9)) {
        const kebal = shielded(e);
        hurtFoe(e, A * 1.5, dx / d, dy / d, 5);
        if (!e.dead && !kebal) { e.bakar = 2.6; e.bakarDmg = Math.max(1, A * 0.22); e.bakarT = 0.5; }
      }
    }
  } else if (k === 'es') {
    H.cast = 0.25; sfx('es');
    fireShot(X + Math.cos(a) * 0.3, Y + Math.sin(a) * 0.3, a, 11, A * 1.6, 'tombakEs', 0.8, { ally: true, pierce: true, efek: 'es', z: 11 });
  } else if (k === 'batu') {
    H.batu = 6; H.cast = 0.4; sfx('batu'); shake = Math.max(shake, 4);
    rings.push({ x: X, y: Y, r0: 0.2, r1: 1.6, life: 0.45, max: 0.45, col: '#d8b48a' });
    burstW(X, Y, 20, WARNA_JIWA.batu, 45, 6);
  } else if (k === 'kabut') {
    H.cast = 0.4; sfx('cincin');
    for (let i = 0; i < 12; i++) fireShot(X, Y, a + i * Math.PI / 6, 7, A * 0.9, 'kabutKu', 0.85, { ally: true, z: 10 });
    rings.push({ x: X, y: Y, r0: 0.2, r1: 1.8, life: 0.35, max: 0.35, col: '#ff9fe0' });
  }
  return true;
}

// ---------------------------------------------------------------------
// Penguasa pulau liar
// ---------------------------------------------------------------------
function bangunElite(e) {
  if (e.state !== 'diam') return;
  e.state = 'bangun'; e.t = 1.1; sfx('auman'); shake = Math.max(shake, 5);
  const P = PULAU[e.pi];
  areaCard(e.T.nama, `Penguasa ${P.nama} · ${P.lv}`);
  rings.push({ x: e.x, y: e.y, r0: 0.4, r1: 3, life: 0.6, max: 0.6, col: WARNA_JIWA[e.T.jiwa][2] });
}
function hujanTanda(n, delay, r, kind, e) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, q = i ? 1.2 + Math.random() * 1.9 : 0, t = delay + i * 0.12;
    JW.tanda.push({ x: S.rpg.x + Math.cos(a) * q, y: S.rpg.y + Math.sin(a) * q, r, t, max: t, dmg: Math.round(e.dmg * 1.1), kind });
  }
}
function pilihSerangan(e, rage, d) {
  const r = Math.random(), A = e.type;
  const bidik = (nama, t) => {
    e.state = 'bidik'; e.serang = nama; e.t = t * (rage ? 0.8 : 1);
    e.tx = S.rpg.x; e.ty = S.rpg.y; e.aim = Math.atan2(e.ty - e.y, e.tx - e.x);
  };
  if (A === 'salamander') {
    if (r < 0.55 && d < 6) bidik('sembur', 0.75);
    else { e.serang = 'hujan'; e.state = 'pulih'; e.t = 1.0; sfx('sembur'); hujanTanda(rage ? 5 : 3, 1.0, 1.0, 'api', e); }
  } else if (A === 'serigala') {
    if (r < 0.6) bidik('terjang', 0.6); else bidik('lolong', 0.55);
  } else if (A === 'elang') {
    if (r < 0.4) { e.serang = 'petir'; e.state = 'pulih'; e.t = 1.1; hujanTanda(rage ? 6 : 4, 0.9, 0.95, 'petir', e); }
    else if (r < 0.75) bidik('tukik', 0.55); else bidik('bulu', 0.45);
  } else if (A === 'golem') {
    if (r < 0.55) bidik('hentak', 0.65); else bidik('lempar', 0.6);
  }
}
function lepasSerangan(e, rage) {
  const A = e.serang, base = Math.atan2(S.rpg.y - e.y, S.rpg.x - e.x);
  e.state = 'pulih'; e.t = 0.7;
  if (A === 'sembur') {
    const n = rage ? 9 : 7; sfx('sembur');
    for (let i = 0; i < n; i++) fireShot(e.x + Math.cos(e.aim) * 0.8, e.y + Math.sin(e.aim) * 0.8, e.aim + (i / (n - 1) - 0.5) * 1.0, 5.2, Math.round(e.dmg * 0.8), 'api', 1.5, { z: 10 });
  } else if (A === 'lolong') {
    const n = rage ? 14 : 10, off = Math.random() * 6; sfx('es');
    for (let i = 0; i < n; i++) fireShot(e.x, e.y, off + i * Math.PI * 2 / n, 4.4, Math.round(e.dmg * 0.75), 'es', 2.2);
    rings.push({ x: e.x, y: e.y, r0: 0.3, r1: 2.4, life: 0.4, max: 0.4, col: '#9fe6ff' });
  } else if (A === 'terjang' || A === 'tukik') {
    const sp = A === 'tukik' ? 10 : 11.5, dd = Math.hypot(e.tx - e.x, e.ty - e.y);
    e.state = 'terjang'; e.vx = Math.cos(e.aim); e.vy = Math.sin(e.aim); e.t = Math.min(0.7, (dd + 1.6) / sp); sfx('dash');
  } else if (A === 'bulu') {
    const n = rage ? 7 : 5; sfx('petir');
    for (let i = 0; i < n; i++) fireShot(e.x, e.y, base + (i / (n - 1) - 0.5) * 0.9, 6.2, Math.round(e.dmg * 0.7), 'petir', 1.4, { z: 12 });
  } else if (A === 'hentak') {
    e.state = 'lompat'; e.t = 0.75; e.sx = e.x; e.sy = e.y; sfx('tanah');
  } else if (A === 'lempar') {
    sfx('tanah');
    for (let i = -1; i <= 1; i++) fireShot(e.x, e.y, base + i * 0.28, 4.6, e.dmg, 'batu', 2.2, { z: 18 });
  }
}
function updateElite(e, dt, dx, dy, d, ok) {
  const T = e.T, rage = e.hp < e.max * 0.5, A = e.type, P = PULAU[e.pi];
  e.anim += dt; e.jalan = false;
  if (e.state === 'diam') {
    if (T.fly) e.z = 16 + Math.sin(rpgT * 2 + e.ph) * 2;
    if (heroHere(e) && d < 7 && !H.dead) bangunElite(e);
    return;
  }
  if (Math.abs(dx - dy) > 0.2 && e.state !== 'terjang' && e.state !== 'lompat') e.face = dx - dy > 0 ? 1 : -1;
  e.t -= dt;
  if (e.state === 'bangun') { if (e.t <= 0) { e.state = 'jalan'; e.t = 1.0; } return; }
  if ((!heroHere(e) || H.dead) && (e.state === 'jalan' || e.state === 'pulih')) { // pahlawan pergi: pulang & pulih pelan
    const qx = P.core[0] + 0.5 - e.x, qy = P.core[1] + 0.5 - e.y, q = Math.hypot(qx, qy);
    if (q > 0.5) { moveBy(e, qx / q * T.sp * 0.6 * dt, qy / q * T.sp * 0.6 * dt, T.r * 0.7, ok); e.jalan = true; }
    e.hp = Math.min(e.max, e.hp + e.max * 0.02 * dt); e.t = Math.max(e.t, 0.8);
    if (T.fly) e.z += (16 - e.z) * Math.min(1, dt * 3);
    return;
  }
  if (e.state === 'jalan') {
    if (A === 'elang') { // berputar mengelilingi pahlawan
      e.ang = (e.ang ?? Math.atan2(e.y - S.rpg.y, e.x - S.rpg.x)) + dt * (rage ? 1.2 : 0.85);
      const tx = S.rpg.x + Math.cos(e.ang) * 3.6, ty = S.rpg.y + Math.sin(e.ang) * 3.6, qx = tx - e.x, qy = ty - e.y, q = Math.hypot(qx, qy) || 1;
      const sp = Math.min(q, T.sp * 1.5 * dt); moveBy(e, qx / q * sp, qy / q * sp, T.r * 0.6, ok); e.jalan = true;
      e.z += (16 + Math.sin(rpgT * 3 + e.ph) * 2 - e.z) * Math.min(1, dt * 4);
    } else if (d > T.r + 0.9) {
      const sp = T.sp * (rage ? 1.3 : 1); moveBy(e, dx / d * sp * dt, dy / d * sp * dt, T.r * 0.7, ok); e.jalan = true;
    }
    if (e.t <= 0) pilihSerangan(e, rage, d);
  } else if (e.state === 'bidik') {
    if (e.t <= 0) lepasSerangan(e, rage);
  } else if (e.state === 'terjang') {
    const sp = A === 'elang' ? 10 : 11.5, hit = moveBy(e, e.vx * sp * dt, e.vy * sp * dt, T.r * 0.7, ok);
    if (A === 'elang') e.z = Math.max(2, e.z - dt * 70);
    if (Math.random() < 0.5) burstW(e.x, e.y, 1, WARNA_JIWA[T.jiwa], 10, e.z + 6);
    if (d < T.r + 0.5 && H.inv <= 0 && H.dash <= 0 && !H.dead) hurtHero(Math.round(e.dmg * 1.4), dx / d, dy / d);
    if (e.t <= 0 || hit) { e.state = 'pulih'; e.t = hit ? 0.9 : 0.5; if (hit) { shake = Math.max(shake, 4); sfx('tanah'); } }
  } else if (e.state === 'lompat') {
    const p = 1 - Math.max(0, e.t) / 0.75, nx = e.sx + (e.tx - e.sx) * p, ny = e.sy + (e.ty - e.sy) * p;
    if (ok(nx, ny, T.r * 0.5)) { e.x = nx; e.y = ny; }
    e.z = Math.sin(Math.PI * Math.min(1, p)) * 30;
    if (e.t <= 0) {
      e.z = 0; e.land = 0.3; shake = Math.max(shake, 8); sfx('ledak'); sfx('batu');
      rings.push({ x: e.x, y: e.y, r0: 0.3, r1: 2.3, life: 0.45, max: 0.45, col: '#d8b48a' });
      burstW(e.x, e.y, 26, WARNA_JIWA.batu, 60);
      const hd = Math.hypot(S.rpg.x - e.x, S.rpg.y - e.y);
      if (hd < 2.1 && H.dash <= 0 && H.inv <= 0) hurtHero(Math.round(e.dmg * 1.5), (S.rpg.x - e.x) / (hd || 1), (S.rpg.y - e.y) / (hd || 1));
      const n = rage ? 12 : 8, off = Math.random() * 6;
      for (let i = 0; i < n; i++) fireShot(e.x, e.y, off + i * Math.PI * 2 / n, 3.2, Math.round(e.dmg * 0.7), 'batu', 1.6);
      e.state = 'pulih'; e.t = 0.8;
    }
  } else if (e.state === 'pulih') {
    if (T.fly) e.z += (16 - e.z) * Math.min(1, dt * 3);
    if (e.t <= 0) { e.state = 'jalan'; e.t = (rage ? 1.3 : 2.0) + Math.random() * 0.7; }
  }
}
function spriteElite(e) {
  const set = SPR4[e.type][e.face < 0 ? 'L' : 'R'], A = e.type, st = e.state, mv = e.jalan;
  let f = 0;
  if (A === 'salamander') f = e.serang === 'sembur' && (st === 'bidik' || (st === 'pulih' && e.t > 0.35)) ? 2 : mv ? Math.floor(e.anim * 7) % 2 : 0;
  else if (A === 'serigala') f = st === 'bidik' ? 2 : st === 'terjang' ? 1 : mv ? Math.floor(e.anim * 9) % 2 : 0;
  else if (A === 'elang') f = st === 'terjang' ? 1 : Math.floor(e.anim * (st === 'diam' ? 3 : 5)) % 2;
  else if (A === 'golem') f = (st === 'bidik' || st === 'lompat') ? 2 : mv ? Math.floor(e.anim * 3) % 2 : 0;
  return set[f];
}

// ---------------------------------------------------------------------
// Menyerap jiwa
// ---------------------------------------------------------------------
function serap(e) {
  JW.orbs.push({ x: e.x, y: e.y, z: e.z + 10, t: 0, k: e.T.jiwa });
  rings.push({ x: e.x, y: e.y, r0: 0.2, r1: 2.6, life: 0.7, max: 0.7, col: WARNA_JIWA[e.T.jiwa][2] });
}
function terimaJiwa(k, retro) {
  const R = S.rpg, lama = punya(k);
  if (lama >= 3) { toast(`${JIWA[k].nama} sudah di tingkat tertinggi (Tk 3).`, 2200); return; }
  R.tiru[k] = lama + 1;
  let slot = R.slot.indexOf(k);
  if (!lama && slot < 0) { const kosong = R.slot.indexOf(null); if (kosong >= 0) { R.slot[kosong] = k; slot = kosong; } }
  if (!retro) {
    sfx('serap'); H.cast = 0.6; shake = Math.max(shake, 4);
    for (const [r1, life] of [[2.2, 0.5], [3.2, 0.8]]) rings.push({ x: S.rpg.x, y: S.rpg.y, r0: 0.2, r1, life, max: life, col: JIWA[k].warna });
    burstW(S.rpg.x, S.rpg.y, 40, [...WARNA_JIWA[k], '#ffffff'], 70, 12);
    $('flash').className = 'on'; setTimeout(() => { $('flash').className = ''; }, 350);
  }
  save();
  JW.antre.push({ k, baru: !lama, slot, retro: !!retro });
}
function bukaJiwa(o) {
  const J = JIWA[o.k], R = S.rpg; JW.buka = o;
  $('jw-cermin').src = ICON3.cermin; $('jw-ikon').src = ICON3[o.k];
  $('jw-sub').textContent = o.retro ? 'Kekuatan yang tersimpan di jiwamu terbangun!' : o.baru ? 'Kemampuan berhasil disalin!' : 'Kemampuan salinan menguat!';
  $('jw-nama').textContent = J.nama; $('jw-nama').style.color = J.warna;
  $('jw-dari').textContent = `Disalin dari ${J.dari} · Tk ${punya(o.k)}/3 · ${J.mp} MP`;
  $('jw-ket').textContent = J.ket;
  $('jw-sifat').innerHTML = o.baru ? `Sifat baru: <b>${J.sifat}</b> (${J.sifatKet})` : `Kekuatan ${J.nama} naik menjadi <b>${Math.round(kekuatanJiwa(o.k) * 100)}%</b>`;
  const tb = $('jw-tombol'); tb.innerHTML = '';
  const tombol = (txt, cls, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = txt; b.onclick = () => { sfx('klik'); fn(); }; tb.appendChild(b); return b; };
  if (o.baru && o.slot < 0) {
    $('jw-slot').textContent = 'Kedua slot sudah terisi. Pasang di slot mana?';
    [0, 1].forEach(i => tombol(`Slot ${i + 1}: ganti ${JIWA[R.slot[i]].nama}`, 'b-lain', () => { R.slot[i] = o.k; save(); tutupJiwa(); }));
    tombol('Nanti saja', 'b-ok', tutupJiwa);
  } else {
    const kunci = COARSE ? 'tombol baru di kanan bawah' : o.slot ? 'tombol R atau 2' : 'tombol Q atau 1';
    $('jw-slot').textContent = o.slot >= 0 ? `Terpasang di slot ${o.slot + 1} (${kunci}).` : 'Pasang di slot lewat Jendela Status.';
    setTimeout(() => tombol('Lanjut', 'b-ok', tutupJiwa).focus(), 0);
  }
  $('jiwaWin').hidden = false;
}
function tutupJiwa() {
  $('jiwaWin').hidden = true; const o = JW.buka; JW.buka = null;
  if (!o || S.rpg.cerminTahu) return;
  S.rpg.cerminTahu = true; save();
  say([
    { who: 'hero', t: o.retro ? 'Eh? Ada sesuatu yang bangun di dalam jiwaku... Ini kekuatan Raksasa Kabut?' : 'Cahaya itu masuk ke dadaku... Rasanya aku bisa melakukan apa yang tadi dilakukan makhluk itu.' },
    { who: 'nirmala', t: 'Itu Cermin Jiwa, kekuatan unik keduamu. Jiwa dari dunia seberang bisa menyalin kemampuan makhluk kuat yang dikalahkannya.' },
    { who: 'nirmala', t: 'Di tepi langit ada empat pulau liar, masing-masing dijaga satu penguasa. Kalahkan mereka, dan kekuatanmu akan terus bertambah.' },
  ], () => toast(COARSE ? 'Skill salinan ada di tombol baru di kanan bawah. Atur slotnya di Jendela Status.' : 'Pakai skill salinan dengan Q (slot 1) dan R (slot 2). Atur slotnya di Jendela Status (I).', 5000));
}
function cerminHTML() {
  const R = S.rpg;
  let h = '<p><b>Cermin Jiwa</b> (skill unik): menyalin kemampuan makhluk kuat yang kamu kalahkan.</p><div class="jw-list">';
  for (const k of JIWA_URUT) {
    const J = JIWA[k], tk = punya(k);
    if (tk) h += `<div class="jw-row"><img src="${ICON3[k]}" alt=""><span><b style="color:${J.warna}">${J.nama}</b> Tk ${tk}/3 · ${J.mp} MP<small>${J.sifat}: ${J.sifatKet}</small></span>`
      + [0, 1].map(i => `<button type="button" data-jw="${k}" data-slot="${i}" class="${R.slot[i] === k ? 'on' : ''}" title="Pasang di slot ${i + 1}">${i + 1}</button>`).join('') + '</div>';
    else h += `<div class="jw-row off"><img src="${ICON3[k]}" alt=""><span><b>???</b><small>${asalJiwa(k)}</small></span></div>`;
  }
  return h + '</div>';
}
$('st-skill').addEventListener('click', ev => {
  const b = ev.target.closest('button[data-jw]'); if (!b) return;
  const R = S.rpg, k = b.dataset.jw, i = +b.dataset.slot, j = R.slot.indexOf(k);
  if (R.slot[i] === k) R.slot[i] = null; else { if (j >= 0) R.slot[j] = R.slot[i]; R.slot[i] = k; }
  sfx('klik'); save();
  for (const x of $('st-skill').querySelectorAll('button[data-jw]')) x.classList.toggle('on', R.slot[+x.dataset.slot] === x.dataset.jw);
});

// ---------------------------------------------------------------------
// Pembaruan efek tiap bingkai
// ---------------------------------------------------------------------
function ledakTanda(m) {
  const col = WARNA_JIWA[m.kind];
  if (m.kind === 'petir') { JW.kilat.push({ a: { x: m.x, y: m.y, z: 150 }, b: { x: m.x, y: m.y, z: 0 }, life: 0.25, max: 0.25 }); sfx('petir'); }
  else sfx('ledak');
  rings.push({ x: m.x, y: m.y, r0: 0.2, r1: m.r + 0.3, life: 0.35, max: 0.35, col: col[2] });
  burstW(m.x, m.y, 16, col, 50, 2); shake = Math.max(shake, 3);
  const hd = Math.hypot(S.rpg.x - m.x, S.rpg.y - m.y);
  if (hd < m.r + 0.15 && !H.dead && H.inv <= 0 && H.dash <= 0) hurtHero(m.dmg, (S.rpg.x - m.x) / (hd || 1), (S.rpg.y - m.y) / (hd || 1));
}
function updateJiwa(dt) {
  if (H.dead) JW.tanda.length = 0;
  for (let i = JW.tanda.length - 1; i >= 0; i--) { const m = JW.tanda[i]; if ((m.t -= dt) <= 0) { JW.tanda.splice(i, 1); ledakTanda(m); } }
  for (let i = JW.kilat.length - 1; i >= 0; i--) if ((JW.kilat[i].life -= dt) <= 0) JW.kilat.splice(i, 1);
  for (let i = JW.nyala.length - 1; i >= 0; i--) {
    const f = JW.nyala[i]; f.x += f.vx * dt; f.y += f.vy * dt; f.z += dt * 8; f.life -= dt;
    if (f.life <= 0) JW.nyala.splice(i, 1);
  }
  for (let i = JW.orbs.length - 1; i >= 0; i--) { // bola jiwa naik lalu terbang ke pahlawan
    const o = JW.orbs[i]; o.t += dt;
    if (o.t < 0.7) { o.z += (36 - o.z) * Math.min(1, dt * 5); continue; }
    const dx = S.rpg.x - o.x, dy = S.rpg.y - o.y, d = Math.hypot(dx, dy), sp = 3 + (o.t - 0.7) * 14;
    if (d < 0.3 || o.t > 3) { JW.orbs.splice(i, 1); terimaJiwa(o.k); continue; }
    const s = Math.min(d, sp * dt); o.x += dx / d * s; o.y += dy / d * s; o.z += (14 - o.z) * Math.min(1, dt * 3);
    if (Math.random() < 0.6) burstW(o.x, o.y, 1, WARNA_JIWA[o.k], 12, o.z);
  }
  if (JW.antre.length && !JW.orbs.length && !paused() && !H.dead) bukaJiwa(JW.antre.shift());
}

// ---------------------------------------------------------------------
// Menggambar efek (dipanggil dari render di main.js)
// ---------------------------------------------------------------------
// Warna tanda bahaya: kontras di tanah gelap, pasir, maupun salju.
const TANDA_WARNA = { api: '#ff4a2a', petir: '#ffc41a', batu: '#ff5a3a', es: '#1f7fd0', kabut: '#ff3fa0' };
function drawJiwaBawah(W, ox, oy, fx) {
  const S2 = (x, y) => { const p = toScr(x, y); return [Math.round(p.x + ox), Math.round(p.y + oy)]; };
  const lingkar = (x, y, r, col, k) => {
    const [cx, cy] = S2(x, y), rx = r * 22.6, ry = r * 11.3;
    W.globalAlpha = 0.22; W.fillStyle = C.ol; W.beginPath(); W.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); W.fill();
    W.globalAlpha = 0.16 + 0.22 * k; W.fillStyle = col; W.beginPath(); W.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); W.fill(); W.globalAlpha = 1;
    drawEllipseDots(W, cx, cy, rx, ry, Math.floor(T * 10) % 2 ? col : '#ffffff', 1);
    if (k > 0.05) drawEllipseDots(W, cx, cy, rx * k, ry * k, col, 2);
  };
  for (const m of JW.tanda) lingkar(m.x, m.y, m.r, TANDA_WARNA[m.kind], 1 - m.t / m.max);
  for (const e of foes) {
    if (!e.T.elite) continue;
    const col = TANDA_WARNA[e.T.jiwa];
    if ((e.state === 'bidik' && e.serang === 'hentak') || e.state === 'lompat') lingkar(e.tx, e.ty, 2.0, col, e.state === 'lompat' ? 1 - Math.max(0, e.t) / 0.75 : 0.3);
    else if (e.state === 'bidik' && (e.serang === 'terjang' || e.serang === 'tukik')) { // jalur terjangan
      const L = Math.hypot(e.tx - e.x, e.ty - e.y) + 1.6, ux = Math.cos(e.aim), uy = Math.sin(e.aim), nx = -uy * 0.45, ny = ux * 0.45;
      const pts = [[e.x + nx, e.y + ny], [e.x + ux * L + nx, e.y + uy * L + ny], [e.x + ux * L - nx, e.y + uy * L - ny], [e.x - nx, e.y - ny]].map(([a, b]) => S2(a, b));
      W.globalAlpha = 0.42 + 0.15 * Math.sin(T * 20); W.fillStyle = col; W.beginPath(); pts.forEach(([a, b], i) => i ? W.lineTo(a, b) : W.moveTo(a, b)); W.closePath(); W.fill(); W.globalAlpha = 1;
      for (let q = 0.6; q < L; q += 0.3) { const [a, b] = S2(e.x + ux * q, e.y + uy * q); W.fillStyle = Math.floor(T * 12 + q * 3) % 2 ? col : '#ffffff'; W.fillRect(a - 1, b, 3, 1); }
    } else if (e.state === 'bidik' && e.serang === 'sembur') { // kerucut semburan
      const pts = [S2(e.x, e.y)];
      for (let s = -0.5; s <= 0.501; s += 0.1) pts.push(S2(e.x + Math.cos(e.aim + s) * 4.2, e.y + Math.sin(e.aim + s) * 4.2));
      W.globalAlpha = 0.3 + 0.15 * Math.sin(T * 20); W.fillStyle = col; W.beginPath(); pts.forEach(([a, b], i) => i ? W.lineTo(a, b) : W.moveTo(a, b)); W.closePath(); W.fill(); W.globalAlpha = 1;
      W.fillStyle = Math.floor(T * 10) % 2 ? col : '#ffffff';
      for (const [a, b] of pts.slice(1)) W.fillRect(a - 1, b, 3, 1);
    }
  }
}
function drawJiwaAtas(W, ox, oy, glows, fx) {
  for (const f of JW.nyala) {
    const p = toScr(f.x, f.y), x = Math.round(p.x + ox), y = Math.round(p.y + oy - f.z), k = f.life / f.max;
    const col = k > 0.75 ? '#fff3b0' : k > 0.5 ? '#ffd36b' : k > 0.25 ? '#ff8a3d' : '#e8553a';
    rect(W, x - 1, y - 1, k > 0.5 ? 3 : 2, k > 0.5 ? 3 : 2, col);
    if (k > 0.5) fx.push({ x, y, r: 7, col: 'rgba(255,150,60,0.6)' });
  }
  for (const b of JW.kilat) {
    const pa = toScr(b.a.x, b.a.y), pb = toScr(b.b.x, b.b.y);
    const ax = pa.x + ox, ay = pa.y + oy - b.a.z, bx = pb.x + ox, by = pb.y + oy - b.b.z, L = Math.hypot(bx - ax, by - ay), n = Math.max(4, Math.round(L / 6));
    const nx = -(by - ay) / (L || 1), ny = (bx - ax) / (L || 1);
    let px0 = ax, py0 = ay;
    W.globalAlpha = Math.min(1, b.life / b.max * 1.6);
    for (let i = 1; i <= n; i++) {
      const t = i / n, j = i === n ? 0 : (Math.random() - 0.5) * 7, x1 = ax + (bx - ax) * t + nx * j, y1 = ay + (by - ay) * t + ny * j;
      const steps = Math.max(1, Math.round(Math.hypot(x1 - px0, y1 - py0)));
      for (let s = 0; s <= steps; s++) { const x = Math.round(px0 + (x1 - px0) * s / steps), y = Math.round(py0 + (y1 - py0) * s / steps); W.fillStyle = '#fff27a'; W.fillRect(x - 1, y, 3, 1); W.fillStyle = '#ffffff'; W.fillRect(x, y, 1, 1); }
      if (i % 2) fx.push({ x: Math.round(x1), y: Math.round(y1), r: 9, col: 'rgba(255,240,120,0.7)' });
      px0 = x1; py0 = y1;
    }
    W.globalAlpha = 1;
  }
  for (const o of JW.orbs) {
    const p = toScr(o.x, o.y), x = Math.round(p.x + ox), y = Math.round(p.y + oy - o.z), c = WARNA_JIWA[o.k], pul = 1 + Math.sin(T * 12) * 0.5;
    disc(W, x, y, 3.5 + pul * 0.5, c[2]); disc(W, x, y, 2, c[1]); px(W, x - 1, y - 1, '#ffffff');
    for (let k = 0; k < 3; k++) { const a = T * 6 + k * 2.1; px(W, Math.round(x + Math.cos(a) * 7), Math.round(y + Math.sin(a) * 4), c[0]); }
    fx.push({ x, y, r: 16 + pul * 3, col: 'rgba(255,255,255,0.55)' }, { x, y, r: 10, col: JIWA[o.k].warna });
  }
  if (H.batu > 0 && !H.dead) { // Kulit Batu: kerikil berputar di sekitar pahlawan
    const p = toScr(S.rpg.x, S.rpg.y), x = Math.round(p.x + ox), y = Math.round(p.y + oy - 9), kedip = H.batu < 1.5 && Math.floor(T * 8) % 2;
    if (!kedip) {
      drawEllipseDots(W, x, y + 7, 10, 4, '#d8b48a', 2);
      for (let k = 0; k < 5; k++) { const a = T * 2.4 + k * 1.257; const rx = Math.round(x + Math.cos(a) * 10), ry = Math.round(y + Math.sin(a) * 6); rect(W, rx - 1, ry - 1, 3, 2, '#b39878'); px(W, rx - 1, ry - 1, '#e2d0b0'); }
    }
  }
  for (const e of foes) if (e.bakar > 0) { // musuh terbakar
    const p = toScr(e.x, e.y), x = Math.round(p.x + ox), y = Math.round(p.y + oy - e.z - 6);
    for (let k = 0; k < 3; k++) { const f = (T * 2.5 + k / 3) % 1; px(W, x - 4 + k * 4 + Math.round(Math.sin(T * 9 + k) * 1.5), Math.round(y - f * 12), f < 0.4 ? '#ffd36b' : '#ff8a3d'); }
    fx.push({ x, y: y - 4, r: 8, col: 'rgba(255,140,60,0.5)' });
  }
}
