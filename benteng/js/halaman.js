'use strict';
// Halaman konsep: kartu gaya (adegan 3D bersama), daftar istana/kapten/pasukan dengan potret 3D.

const NAMA_GAYA = { realis: 'Realis', catair: 'Cat Air', neon: 'Neon', piksel: 'Piksel' };

function lambangSVG(nama, w) {
  const [a, b, c] = w;
  const isi = {
    payung: `<path d="M12 23a12 12 0 0 1 24 0z" fill="${b}"/><path d="M24 23v12a3 3 0 0 1-6 0" fill="none" stroke="${b}" stroke-width="2.4" stroke-linecap="round"/><path d="M15 23c2-6 6-9 9-11m9 11c-2-6-6-9-9-11" stroke="${a}" stroke-width="1.4" fill="none"/>`,
    prisma: `<path d="M24 9l11 15-11 15-11-15z" fill="${b}"/><path d="M24 9v30M13 24h22" stroke="${a}" stroke-width="1.6"/>`,
    daun: `<path d="M13 35c0-14 8-22 22-24 0 14-8 22-22 24z" fill="${a}"/><path d="M13 35l18-20" stroke="${b}" stroke-width="2"/>`,
    petir: `<path d="M27 8L15 27h8l-3 13 13-20h-8z" fill="${b}"/>`,
    mata: `<path d="M8 24c5-8 11-11 16-11s11 3 16 11c-5 8-11 11-16 11S13 32 8 24z" fill="${b}"/><circle cx="24" cy="24" r="5.5" fill="${c}"/>`,
    palu: `<rect x="12" y="11" width="22" height="10" rx="2" fill="${b}"/><rect x="21.5" y="20" width="5" height="18" rx="2" fill="${c}"/>`,
    bulan: `<path d="M30 11A14 14 0 1 0 30 37A17 17 0 0 1 30 11z" fill="${c}"/><circle cx="35" cy="17" r="1.7" fill="${c}"/><circle cx="38" cy="25" r="1.1" fill="${c}"/>`,
  }[nama] || '';
  const latar = nama === 'payung' ? a : (nama === 'akar' ? a : c);
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="${nama === 'payung' || nama === 'palu' || nama === 'bulan' ? '#1b1e28' : latar}" stroke="${b}" stroke-width="2"/>${isi}</svg>`;
}
const bar = n => `<span class="bar">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
function statistik(u) {
  const [s, t, j, c] = u.nilai;
  return `<div class="statistik"><span>Serang</span>${bar(s)}<span>Tahan</span>${bar(t)}<span>Jarak</span>${bar(j)}<span>Cepat</span>${bar(c)}</div>`;
}
function biaya(u) {
  if (u.panggilan) return `<div class="biaya"><span class="gratis">dipanggil, tanpa biaya</span></div>`;
  return `<div class="biaya">${Object.entries(u.biaya).map(([k, v]) => `<span class="${k}">${k[0].toUpperCase() + k.slice(1)} ${v}</span>`).join('')}</div>`;
}

// ---------------------------------------------------------------------------
// Isi halaman dari data
// ---------------------------------------------------------------------------
const potretAntre = [];   // { kanvas, resep, tepi }
function buatPotret(resep, tepi, besar) {
  const c = document.createElement('canvas'); c.className = 'potret' + (besar ? ' besar' : '');
  c.width = c.height = 320;
  c.setAttribute('role', 'img');
  potretAntre.push({ kanvas: c, resep, tepi, ctx: c.getContext('2d') });
  return c;
}
function kartuUnit(u, tepi, umum) {
  const d = document.createElement('div'); d.className = 'unit';
  const kan = buatPotret(u.model, tepi); kan.setAttribute('aria-label', 'Potret ' + u.nama);
  d.appendChild(kan);
  const t = document.createElement('div');
  t.innerHTML = `<h5>${u.nama}</h5><div class="peran">${u.peran}</div>${statistik(u)}${biaya(u)}<p>${u.ket}</p>` +
    (umum && u.kuat ? `<div class="kuatlemah"><b>Kuat lawan:</b> ${u.kuat} · <i>Lemah lawan:</i> ${u.lemah}</div>` : '');
  d.appendChild(t);
  return d;
}
function isiHalaman() {
  document.getElementById('konsep').innerHTML = KONSEP.map(k => `<li>${k}</li>`).join('');
  const wadah = document.getElementById('daftarIstana');
  for (const I of ISTANA) {
    const el = document.createElement('section'); el.className = 'istana';
    el.innerHTML = `<div class="istana-kepala">${lambangSVG(I.lambang, I.warna)}<div><h3>${I.nama}${I.kamu ? ' <span class="badge">kamu</span>' : ''}</h3><p>${I.ciri}</p></div></div>`;
    const badan = document.createElement('div'); badan.className = 'istana-badan';
    const K = I.kapten, kap = document.createElement('div'); kap.className = 'kapten';
    const atas = document.createElement('div'); atas.className = 'kapten-atas';
    const pot = buatPotret(K.model, I.warna[1], true); pot.setAttribute('aria-label', 'Potret ' + K.nama); atas.appendChild(pot);
    const nm = document.createElement('div');
    nm.innerHTML = `<h4>${K.nama}</h4><div class="gelar">${K.gelar}</div><span class="sifat" style="background:${I.warna[1]};color:${I.lambang === 'payung' || I.lambang === 'bulan' || I.lambang === 'prisma' ? '#1b1e28' : '#fff'}">${K.sifat}</span>`;
    atas.appendChild(nm); kap.appendChild(atas);
    kap.insertAdjacentHTML('beforeend', `<div class="baris"><b>Gaya main:</b> ${K.gaya}</div><div class="baris"><b>Sihir: ${K.sihir.nama}.</b> ${K.sihir.ket}</div><div class="baris"><b>Pasif:</b> ${K.pasif}</div><div class="kalimat">“${K.kalimat}”</div>`);
    badan.appendChild(kap);
    if (I.pasukan.length) {
      const g = document.createElement('div'); g.className = 'pasukan-khas';
      for (const u of I.pasukan) g.appendChild(kartuUnit(u, I.warna[1]));
      badan.appendChild(g);
    } else {
      const k = document.createElement('div'); k.className = 'kosong-khas';
      k.innerHTML = `<b>Pasukan khas: dari Cermin Jiwa.</b><br>Kamu mulai dengan 18 pasukan umum. Setiap istana yang kamu taklukkan membuka 3 pasukan khasnya, jadi di akhir kampanye kamu bisa punya semuanya.`;
      badan.appendChild(k);
    }
    el.appendChild(badan); wadah.appendChild(el);
  }
  const umum = document.getElementById('daftarUmum');
  for (const gd of ['Barak', 'Akademi Sihir', 'Bengkel Kepung']) {
    umum.insertAdjacentHTML('beforeend', `<h3 class="gedung">${gd}</h3>`);
    const g = document.createElement('div'); g.className = 'grid-umum';
    for (const u of PASUKAN_UMUM.filter(p => p.gedung === gd)) g.appendChild(kartuUnit(u, '#d9b45a', true));
    umum.appendChild(g);
  }
}

// ---------------------------------------------------------------------------
// Jalankan
// ---------------------------------------------------------------------------
function tampilGalat(e) {
  const el = document.getElementById('galat');
  el.textContent = 'Gambar 3D tidak bisa dimuat di perangkat ini: ' + (e && e.message ? e.message.split('\n')[0] : e);
  el.hidden = false;
  window.__galat = String(e && e.stack || e);
}

function mulai() {
  isiHalaman();
  let R;
  try { R = buatRenderer(); } catch (e) { tampilGalat(e); return; }
  const gl = R.gl;
  const t0 = performance.now();
  const A = bangunAdegan(gl), peta = teksturPeta(gl), anim = buatAnimasi(A);
  const petir = { vao: A.petir.vao, buf: A.petir.buf, n: 0 };
  window.__waktuBangun = performance.now() - t0;

  // kamera bersama
  const AWAL = { target: [6, 6, 36], yaw: 0.55, pitch: 0.5, dist: 128, fov: 34 * Math.PI / 180, far: 900 };
  const kam = { ...AWAL, target: [...AWAL.target] };
  let diam = 0;
  const kartu = URUTAN_GAYA.map(id => { const k = document.getElementById('g-' + id); return { id, k, ctx: k.getContext('2d'), terlihat: true }; });
  const io = new IntersectionObserver(es => es.forEach(e => { const c = kartu.find(x => x.k === e.target); if (c) c.terlihat = e.isIntersecting; }), { rootMargin: '80px' });
  kartu.forEach(c => io.observe(c.k));
  // masukan: geser untuk memutar, scroll/cubit untuk zoom
  const jari = new Map(); let jarakCubit = 0;
  for (const c of kartu) {
    c.k.addEventListener('pointerdown', e => { c.k.setPointerCapture(e.pointerId); jari.set(e.pointerId, [e.clientX, e.clientY]); diam = 0; });
    c.k.addEventListener('pointermove', e => {
      if (!jari.has(e.pointerId)) return;
      const [x0, y0] = jari.get(e.pointerId); jari.set(e.pointerId, [e.clientX, e.clientY]);
      if (jari.size === 1) { kam.yaw -= (e.clientX - x0) * 0.006; kam.pitch = jepit(kam.pitch + (e.clientY - y0) * 0.004, 0.18, 1.3); }
      else if (jari.size === 2) { const [a, b] = [...jari.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (jarakCubit) kam.dist = jepit(kam.dist * jarakCubit / d, 50, 340); jarakCubit = d; }
      diam = 0;
    });
    const lepas = e => { jari.delete(e.pointerId); if (jari.size < 2) jarakCubit = 0; };
    c.k.addEventListener('pointerup', lepas); c.k.addEventListener('pointercancel', lepas);
    c.k.addEventListener('wheel', e => { e.preventDefault(); kam.dist = jepit(kam.dist * Math.exp(e.deltaY * 0.0012), 50, 340); diam = 0; }, { passive: false });
    c.k.addEventListener('dblclick', () => { Object.assign(kam, AWAL, { target: [...AWAL.target] }); });
  }
  document.getElementById('ulangKamera').addEventListener('click', () => { Object.assign(kam, AWAL, { target: [...AWAL.target] }); diam = 0; });

  // pilihan gaya potret
  let gayaPotret = 'realis', antreIdx = 0;
  const pilih = document.getElementById('pilihPotret');
  for (const id of URUTAN_GAYA) {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = NAMA_GAYA[id]; b.setAttribute('aria-pressed', id === gayaPotret);
    b.addEventListener('click', () => { gayaPotret = id; antreIdx = 0; [...pilih.children].forEach(x => x.setAttribute('aria-pressed', x === b)); });
    pilih.appendChild(b);
  }

  // potret
  const Tp = R.buatTarget(320, 320), cacheModel = new Map(), cacheAlas = new Map();
  function gambarPotret(item, t) {
    const kunci = JSON.stringify(item.resep);
    let m = cacheModel.get(kunci);
    if (!m) { const J = bangunModel(item.resep); m = { vao: buatVAO(gl, J.data()), b: batasJaring(J) }; cacheModel.set(kunci, m); }
    const { mn, mx } = m.b, ex = Math.max(mx[0] - mn[0], mx[2] - mn[2]), rA = Math.max(0.55, ex * 0.55), kA = item.tepi + '|' + rA.toFixed(2);
    let alas = cacheAlas.get(kA);
    if (!alas) { const J = new Jaring(); alasMiniatur(J, rA, item.tepi); alas = buatVAO(gl, J.data()); cacheAlas.set(kA, alas); }
    const pusat = [(mn[0] + mx[0]) / 2, (Math.max(0, mn[1]) + mx[1]) / 2, (mn[2] + mx[2]) / 2];
    const rad = Math.hypot(Math.max(ex, rA * 2) / 2, (mx[1] - Math.min(0, mn[1])) / 2);
    const kp = { target: pusat, yaw: 0.5, pitch: 0.2, dist: rad / Math.sin(15 * Math.PI / 180) * 0.84, fov: 30 * Math.PI / 180, far: rad * 12 };
    const K = hitungKamera(kp, 1);
    const dunia = {
      statis: [m.vao, alas], obj: [], air: false, pusatBayang: pusat, HB: rad * 1.6,
      lampu: [{ p: tambah(pusat, [rad * 2.2, rad * 1.6, rad * 2.6]), r: rad * 9, c: [1, 0.92, 0.8], k: 0.9 }, { p: tambah(pusat, [-rad * 2.5, rad * 1.2, -rad * 2.2]), r: rad * 9, c: [0.55, 0.7, 1], k: 1.4 }],
    };
    R.siapkanUkuran(Math.max(R.kanvas.width, 320), Math.max(R.kanvas.height, 320));
    const luz = R.gambarGeometri(Tp, dunia, K, t);
    R.lukis(Tp, gayaPotret, K, luz, dunia, t, { latar: GAYA[gayaPotret].latar, tilt: 0, skala: 1.3, kuat: 0.85, blok: 4 });
    item.ctx.drawImage(R.kanvas, 0, R.kanvas.height - 320, 320, 320, 0, 0, 320, 320);
  }

  // ukuran & kualitas
  let T = null, kualitas = 1, rataMs = 16, tLalu = performance.now(), tUbah = 0;
  const dpr = () => Math.min(window.devicePixelRatio || 1, 1.5);
  function ukuranAdegan() {
    const c = kartu.find(x => x.k.clientWidth > 0) || kartu[0];
    const px = dpr() * kualitas, w = Math.max(64, Math.round(c.k.clientWidth * px)), h = Math.max(40, Math.round(c.k.clientHeight * px));
    return { w, h, px };
  }

  function bingkai(now) {
    requestAnimationFrame(bingkai);
    const dt = Math.min(0.1, (now - tLalu) / 1000); tLalu = now;
    const t = now / 1000;
    if (document.hidden) return;
    diam += dt;
    if (diam > 6 && !jari.size) kam.yaw += dt * 0.035;
    const terlihat = kartu.filter(c => c.terlihat);
    const mulaiMs = performance.now();
    if (terlihat.length) {
      const { w, h, px } = ukuranAdegan();
      if (!T || T.w !== w || T.h !== h) { if (T) R.hapusTarget(T); T = R.buatTarget(w, h); }
      for (const c of kartu) if (c.k.width !== w || c.k.height !== h) { c.k.width = w; c.k.height = h; }
      R.siapkanUkuran(Math.max(w, 320), Math.max(h, 320));
      const st = anim(t);
      const obj = st.obj.map(o => ({ ...o, vao: A.mesh[o.m] }));
      const data = jaringPetir(st.busur, t);
      gl.bindBuffer(gl.ARRAY_BUFFER, petir.buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); petir.n = data.length / LANGKAH;
      const lampu = st.lampu.concat(A.lampuTetap).slice(0, 16);
      const dunia = { statis: A.statis, obj, petir, air: true, peta, pusatBayang: [0, 0, 20], HB: 150, lampu, hit: A.hit };
      const K = hitungKamera(kam, w / h);
      const luz = R.gambarGeometri(T, dunia, K, t);
      for (const c of terlihat) {
        R.lukis(T, c.id, K, luz, dunia, t, { skala: px });
        c.ctx.drawImage(R.kanvas, 0, R.kanvas.height - h, w, h, 0, 0, w, h);
      }
    }
    // potret: beberapa per bingkai
    const jatah = terlihat.length ? 2 : 6;
    for (let i = 0; i < jatah && antreIdx < potretAntre.length; i++) gambarPotret(potretAntre[antreIdx++], 0.6);
    // kualitas adaptif
    const ms = performance.now() - mulaiMs;
    rataMs = rataMs * 0.9 + ms * 0.1;
    if (terlihat.length && now - tUbah > 2500) {
      if (rataMs > 45 && kualitas > 0.5) { kualitas = Math.max(0.5, kualitas * 0.85); tUbah = now; }
      else if (rataMs < 18 && kualitas < 1) { kualitas = Math.min(1, kualitas * 1.1); tUbah = now; }
    }
    window.__info = () => ({ rataMs: +rataMs.toFixed(1), kualitas: +kualitas.toFixed(2), potret: antreIdx + '/' + potretAntre.length, ukuran: T ? [T.w, T.h] : null, bangunMs: Math.round(window.__waktuBangun) });
  }
  window.__kam = kam;
  window.__kunciKualitas = q => { kualitas = q; tUbah = 1e15; };
  requestAnimationFrame(bingkai);
}

window.addEventListener('error', e => { if (!window.__galat) tampilGalat(e.error || e.message); });
try { mulai(); } catch (e) { tampilGalat(e); console.error(e); }
