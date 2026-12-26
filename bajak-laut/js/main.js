'use strict';
// Main: siapkan WebGL2, bangun dunia, kendali, kamera, gambar per frame, HUD.

const $ = id => document.getElementById(id);
const kanvas = $('kanvas');
const gl = kanvas.getContext('webgl2', { antialias: false, alpha: false, depth: true, powerPreference: 'high-performance' });

// warna & cahaya (sore keemasan)
const MATAHARI = satuan([-0.62, 0.5, 0.52]);
const SINAR = [1.0, 0.91, 0.78];
const AMB_ATAS = [0.52, 0.6, 0.7], AMB_BAWAH = [0.44, 0.39, 0.33];
const LANGIT_ATAS = [0.40, 0.60, 0.80], LANGIT_UFUK = [0.93, 0.90, 0.83], KABUT = [0.87, 0.88, 0.86];
const ANGIN = (() => { const a = -2.4; return [Math.sin(a), Math.cos(a)]; })();   // arah tiupan angin
const FAR = 2600, FOV = 52 * Math.PI / 180;

const tunggu = () => new Promise(r => setTimeout(r, 16));
const ponsel = matchMedia('(pointer: coarse)').matches;

let P = {}, potong = [], vaoLangit, vaoKapal = {}, laut, petaTex, kosong;
let kapal, npc = [];
let fbo = null, bayang = null;
let skala = ponsel ? 0.6 : 0.75, skalaMaks = 0.75, dpr = 1;
let t = 0, terakhir = 0;

// ---------------------------------------------------------------------------
// Pembantu GL
// ---------------------------------------------------------------------------
function mat(u, m) { if (u) gl.uniformMatrix4fv(u, false, m); }
function v3(u, v) { if (u) gl.uniform3fv(u, v); }
function f1(u, v) { if (u) gl.uniform1f(u, v); }
function buatFBO(w, h) {
  const tex = (fmt, filter) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, w, h);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const c = tex(gl.RGBA8, gl.LINEAR), d = tex(gl.RGBA8, gl.NEAREST);
  const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, c, 0);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, d, 0);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
  gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { f, c, d, rb, w, h };
}
function hapusFBO(o) { if (!o) return; gl.deleteFramebuffer(o.f); gl.deleteTexture(o.c); gl.deleteTexture(o.d); gl.deleteRenderbuffer(o.rb); }
function buatBayang(n) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, n, n);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0);
  gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { f, t, n };
}
// grid laut: rapat di tengah, jarang di tepi
function buatLaut() {
  const N = ponsel ? 150 : 200, a = 110, b = 1900 - a, xs = [];
  for (let i = 0; i <= N; i++) { const u = -1 + 2 * i / N; xs.push(u * a + Math.sign(u) * Math.abs(u) ** 3 * b); }
  const v = new Float32Array((N + 1) * (N + 1) * 2), ind = new Uint32Array(N * N * 6);
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const k = (j * (N + 1) + i) * 2; v[k] = xs[i]; v[k + 1] = xs[j]; }
  let o = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const p = j * (N + 1) + i, q = p + N + 1;
    ind.set([p, q, p + 1, p + 1, q, q + 1], o); o += 6;
  }
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ind, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { vao, count: ind.length, tipe: gl.UNSIGNED_INT };
}

// ---------------------------------------------------------------------------
// Ukuran layar & kualitas
// ---------------------------------------------------------------------------
function ubahUkuran() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
  if (kanvas.width !== w || kanvas.height !== h) { kanvas.width = w; kanvas.height = h; }
  const px = w * h;
  skalaMaks = px > 3.2e6 ? 0.5 : px > 1.8e6 ? 0.62 : 0.78;
  if (skala > skalaMaks) skala = skalaMaks;
  aturFBO();
}
function aturFBO() {
  const w = Math.max(64, Math.round(kanvas.width * skala)), h = Math.max(64, Math.round(kanvas.height * skala));
  if (fbo && fbo.w === w && fbo.h === h) return;
  hapusFBO(fbo); fbo = buatFBO(w, h);
}

// ---------------------------------------------------------------------------
// Masukan
// ---------------------------------------------------------------------------
const tombol = {}; let kemudiPad = 0; // kemudiPad diisi stik HP atau gamepad
const joy = { aktif: false, id: null, x: 0, y: 0, cx: 0, cy: 0 };
const kam = { yawOff: 0, pitch: 0.26, dist: 46, yaw: 0, tSentuh: -9, seret: null, cubit: null };
const jari = new Map();
let pernahMain = false;

function aturLayar(d) { kapal.layar = jepit(kapal.layar + d, 0, 3); pernahMain = true; perbaruiLayarHUD(); }
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (e.repeat) { tombol[k] = true; return; }
  tombol[k] = true;
  if (!kapal) return;
  if (k === 'w' || k === 'arrowup') aturLayar(1);
  if (k === 's' || k === 'arrowdown') aturLayar(-1);
  if (k === ' ') { kapal.layar = 0; perbaruiLayarHUD(); }
  if (k === 'c') kam.yawOff = 0;
  if (k === 'm') $('peta').classList.toggle('besar');
  pernahMain = true;
});
addEventListener('keyup', e => { tombol[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in tombol) tombol[k] = false; });

kanvas.addEventListener('pointerdown', e => {
  kanvas.setPointerCapture(e.pointerId);
  jari.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (jari.size === 2) { const [a, b] = [...jari.values()]; kam.cubit = { d: Math.hypot(a.x - b.x, a.y - b.y), dist: kam.dist }; kam.seret = null; }
  else kam.seret = { id: e.pointerId, x: e.clientX, y: e.clientY };
  kam.tSentuh = t; pernahMain = true;
});
kanvas.addEventListener('pointermove', e => {
  const j = jari.get(e.pointerId); if (!j) return;
  j.x = e.clientX; j.y = e.clientY;
  if (kam.cubit && jari.size >= 2) { const [a, b] = [...jari.values()]; kam.dist = jepit(kam.cubit.dist * kam.cubit.d / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), 20, 150); }
  else if (kam.seret && kam.seret.id === e.pointerId) {
    kam.yawOff -= (e.clientX - kam.seret.x) * 0.006; kam.pitch = jepit(kam.pitch + (e.clientY - kam.seret.y) * 0.004, 0.04, 1.25);
    kam.seret.x = e.clientX; kam.seret.y = e.clientY;
  }
  kam.tSentuh = t;
});
const lepas = e => { jari.delete(e.pointerId); if (jari.size < 2) kam.cubit = null; if (kam.seret && kam.seret.id === e.pointerId) kam.seret = null; };
kanvas.addEventListener('pointerup', lepas); kanvas.addEventListener('pointercancel', lepas);
kanvas.addEventListener('wheel', e => { e.preventDefault(); kam.dist = jepit(kam.dist * Math.exp(e.deltaY * 0.001), 20, 150); }, { passive: false });

// joystick sentuh
const joyEl = $('joy'), joyTitik = $('joyTitik');
joyEl.addEventListener('pointerdown', e => {
  e.preventDefault(); joyEl.setPointerCapture(e.pointerId);
  const r = joyEl.getBoundingClientRect();
  Object.assign(joy, { aktif: true, id: e.pointerId, cx: r.left + r.width / 2, cy: r.top + r.height / 2 });
  gerakJoy(e); pernahMain = true;
});
function gerakJoy(e) {
  if (!joy.aktif || e.pointerId !== joy.id) return;
  const R = joyEl.clientWidth * 0.42; let dx = e.clientX - joy.cx, dy = e.clientY - joy.cy; const d = Math.hypot(dx, dy);
  if (d > R) { dx *= R / d; dy *= R / d; }
  joy.x = dx / R; joy.y = dy / R;
  joyTitik.style.transform = `translate(${dx}px, ${dy}px)`;
}
joyEl.addEventListener('pointermove', gerakJoy);
const lepasJoy = e => { if (e.pointerId !== joy.id) return; joy.aktif = false; joy.x = joy.y = 0; joyTitik.style.transform = ''; };
joyEl.addEventListener('pointerup', lepasJoy); joyEl.addEventListener('pointercancel', lepasJoy);
$('naik').addEventListener('click', () => aturLayar(1));
$('turun').addEventListener('click', () => aturLayar(-1));
$('peta').addEventListener('click', () => $('peta').classList.toggle('besar'));

function kendali(dt) {
  let kemudi = kemudiPad;
  if (tombol['a'] || tombol['arrowleft']) kemudi -= 1;
  if (tombol['d'] || tombol['arrowright']) kemudi += 1;
  const mag = Math.hypot(joy.x, joy.y);
  if (joy.aktif && mag > 0.22) {
    // arah joystick relatif kamera → arah tujuan di dunia
    const f = [Math.sin(kam.yaw), Math.cos(kam.yaw)], r = [-f[1], f[0]];
    const dx = r[0] * joy.x - f[0] * joy.y, dz = r[1] * joy.x - f[1] * joy.y;
    let d = Math.atan2(dx, dz) - kapal.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    kemudi = jepit(-d * 1.6, -1, 1);
    if (kapal.layar === 0 && mag > 0.6) aturLayar(1);
  }
  kapal.kemudi += (kemudi - kapal.kemudi) * Math.min(1, dt * 4);
}

// ---------------------------------------------------------------------------
// Kamera
// ---------------------------------------------------------------------------
function kamera(dt) {
  if (t - kam.tSentuh > 3 && Math.abs(kapal.v) > 2 && !kam.seret) kam.yawOff *= 1 - Math.min(1, dt * 0.45);
  const ingin = kapal.yaw + kam.yawOff;
  let d = ingin - kam.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
  kam.yaw += d * Math.min(1, dt * (kam.seret ? 12 : 2.5));
  const tg = [kapal.x, kapal.y + 6, kapal.z];
  const f = [Math.sin(kam.yaw), 0, Math.cos(kam.yaw)];
  const cp = Math.cos(kam.pitch), sp = Math.sin(kam.pitch);
  const mata = [tg[0] - f[0] * kam.dist * cp, tg[1] + kam.dist * sp, tg[2] - f[2] * kam.dist * cp];
  const lantai = Math.max(tinggi(mata[0], mata[2]) + 5, 2.5);
  if (mata[1] < lantai) mata[1] = lantai;
  return { mata, tg };
}

// ---------------------------------------------------------------------------
// Gambar
// ---------------------------------------------------------------------------
function dalamFrustum(V, c, r, tx, ty) {
  const p = m4titik(V, c);
  if (-p[2] + r < 0.5 || -p[2] - r > FAR) return false;
  const ax = Math.atan(tx), ay = Math.atan(ty), cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
  if (p[0] * cx + p[2] * sx > r || -p[0] * cx + p[2] * sx > r) return false;
  if (p[1] * cy + p[2] * sy > r || -p[1] * cy + p[2] * sy > r) return false;
  return true;
}
function daftarBenda() {
  const L = [];
  for (const k of potong) L.push({ m: k.m, M: IDENT, pusat: k.pusat, r: k.r });
  L.push({ m: vaoLangit, M: mLangit, pusat: [LANGIT.x, LANGIT.y - 20, LANGIT.z], r: 110 });
  for (const s of [kapal, ...npc]) L.push({ m: s.m, M: s.matriks(), pusat: [s.x, 6, s.z], r: 24 });
  return L;
}
const IDENT = m4();
let mLangit = m4();

function gambar() {
  const W = kanvas.width, H = kanvas.height, asp = W / H;
  const { mata, tg } = kamera(dtTerakhir);
  // layar tegak: perlebar sudut pandang vertikal supaya kapal tetap muat
  const fov = asp < 1.25 ? Math.min(1.45, 2 * Math.atan(Math.tan(FOV / 2) * 1.25 / asp)) : FOV;
  const Pm = m4perspektif(fov, asp, 0.5, FAR), V = m4lihat(mata, tg), VP = m4kali(Pm, V), IVP = m4balik(VP);
  const ty = Math.tan(fov / 2), tx = ty * asp;
  mLangit = m4model([LANGIT.x, LANGIT.y + Math.sin(t * 0.35) * 1.3, LANGIT.z], Math.sin(t * 0.05) * 0.02);
  const benda = daftarBenda();

  // 1. peta bayangan di sekitar kapal
  const pusatB = [kapal.x + Math.sin(kam.yaw) * 45, 0, kapal.z + Math.cos(kam.yaw) * 45], HB = 125;
  const LV = m4lihat(kali(MATAHARI, 600), [0, 0, 0]);
  const tl = m4titik(LV, pusatB), texel = HB * 2 / bayang.n;
  tl[0] = Math.round(tl[0] / texel) * texel; tl[1] = Math.round(tl[1] / texel) * texel;
  const LUZ = m4kali(m4orto(tl[0] - HB, tl[0] + HB, tl[1] - HB, tl[1] + HB, -tl[2] - 500, -tl[2] + 500), LV);
  gl.bindFramebuffer(gl.FRAMEBUFFER, bayang.f);
  gl.viewport(0, 0, bayang.n, bayang.n);
  gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.CULL_FACE);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.6, 4);
  gl.useProgram(P.bayang.p); mat(P.bayang.u.uLuz, LUZ); f1(P.bayang.u.uT, t);
  for (const b of benda) {
    if (Math.hypot(b.pusat[0] - pusatB[0], b.pusat[2] - pusatB[2]) > b.r + HB * 1.6) continue;
    mat(P.bayang.u.uM, b.M); gambarVAO(gl, b.m);
  }
  gl.disable(gl.POLYGON_OFFSET_FILL);

  // 2. adegan ke FBO (warna + normal/kedalaman)
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.f);
  gl.viewport(0, 0, fbo.w, fbo.h);
  gl.disable(gl.DEPTH_TEST); gl.depthMask(false);
  gl.useProgram(P.langit.p);
  mat(P.langit.u.uInvVP, IVP); v3(P.langit.u.uCam, mata); v3(P.langit.u.uSun, MATAHARI);
  v3(P.langit.u.uLangitAtas, LANGIT_ATAS); v3(P.langit.u.uLangitUfuk, LANGIT_UFUK); v3(P.langit.u.uFog, KABUT); f1(P.langit.u.uT, t);
  gl.bindVertexArray(kosong); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);

  const kab = PULAU.find(p => p.id === 'kabut');
  const umum = (pr) => {
    const u = pr.u;
    mat(u.uVP, VP); mat(u.uV, V); mat(u.uLuz, LUZ); v3(u.uCam, mata); v3(u.uFog, KABUT); v3(u.uSun, MATAHARI); v3(u.uSunC, SINAR);
    v3(u.uAmbT, AMB_ATAS); v3(u.uAmbB, AMB_BAWAH); f1(u.uFogJarak, 950); f1(u.uFar, FAR); f1(u.uT, t);
    if (u.uKabut) gl.uniform4f(u.uKabut, kab.x, kab.z, kab.r * 1.3, 0.75);
    if (u.uShadow) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, bayang.t); gl.uniform1i(u.uShadow, 0); }
    f1(u.uPakaiBayang, 1);
  };
  gl.useProgram(P.adegan.p); umum(P.adegan);
  let digambar = 0;
  for (const b of benda) {
    if (!dalamFrustum(V, b.pusat, b.r, tx, ty)) continue;
    mat(P.adegan.u.uM, b.M); gambarVAO(gl, b.m); digambar++;
  }
  // laut
  gl.useProgram(P.laut.p); umum(P.laut);
  const u = P.laut.u;
  gl.uniform2f(u.uPusat, Math.round(mata[0] / 8) * 8, Math.round(mata[2] / 8) * 8);
  gl.uniform4fv(u.uGel, OMBAK_U); f1(u.uQ, OMBAK_Q);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, petaTex); gl.uniform1i(u.uPeta, 1); f1(u.uPetaUk, UK);
  v3(u.uLangitAtas, LANGIT_ATAS); v3(u.uLangitUfuk, LANGIT_UFUK);
  const jj = new Float32Array(48).fill(0);
  for (let i = 0; i < 16; i++) {
    const p = i === 0 ? { x: kapal.x - Math.sin(kapal.yaw) * 10, z: kapal.z - Math.cos(kapal.yaw) * 10, t } : kapal.jejak[i - 1];
    if (p && !(i === 0 && Math.abs(kapal.v) < 0.6)) jj.set([p.x, p.z, Math.min(1, (t - p.t) / 5.5)], i * 3); else jj.set([0, 0, 1], i * 3);
  }
  gl.uniform3fv(u.uJejak, jj);
  if (LANGIT.airTerjun) { const a = m4titik(mLangit, [LANGIT.airTerjun[0], 0, LANGIT.airTerjun[1]]); gl.uniform4f(u.uCipratan, a[0], a[2], 9, 1); }
  gambarVAO(gl, laut);

  // 3. lukisan cat air ke layar
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, W, H);
  gl.disable(gl.DEPTH_TEST);
  gl.useProgram(P.catair.p);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, fbo.c); gl.uniform1i(P.catair.u.tC, 0);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, fbo.d); gl.uniform1i(P.catair.u.tD, 1);
  gl.uniform2f(P.catair.u.uRes, W, H); gl.uniform2f(P.catair.u.uPx, 1 / fbo.w, 1 / fbo.h);
  f1(P.catair.u.uSkala, dpr); f1(P.catair.u.uFar, FAR); f1(P.catair.u.uKuat, 1);
  gl.bindVertexArray(kosong); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindVertexArray(null);
  statistik.benda = digambar;
}

// ---------------------------------------------------------------------------
// HUD
// ---------------------------------------------------------------------------
const NAMA_PULAU = () => [...PULAU.filter(p => !p.kecil), LANGIT];
let ditemukan = new Set(JSON.parse(localStorage.getItem('layarSihir.ditemukan') || '[]'));
let toastT = 0, petaDasar = null, tHud = 0;
function toast(judul, isi) {
  const el = $('toast'); el.querySelector('b').textContent = judul; el.querySelector('span').textContent = isi;
  el.classList.add('muncul'); toastT = 4.5;
}
function perbaruiLayarHUD() {
  const bar = $('layarBar').children;
  for (let i = 0; i < 3; i++) bar[i].classList.toggle('on', kapal.layar > i);
  $('layarNama').textContent = ['Jangkar', 'Layar ¼', 'Layar ½', 'Layar penuh'][kapal.layar];
}
function buatPetaDasar() {
  const N = 180, c = document.createElement('canvas'); c.width = c.height = N;
  const x = c.getContext('2d'), img = x.createImageData(N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const h = tinggi(-UK + (i + 0.5) / N * UK * 2, -UK + (j + 0.5) / N * UK * 2), k = (j * N + i) * 4;
    let c3;
    if (h > 1.5) c3 = h > 18 ? [150, 160, 112] : [176, 182, 124];
    else if (h > -0.5) c3 = [226, 208, 158];
    else { const d = jepit(-h / 22, 0, 1); c3 = [lerp(150, 96, d), lerp(196, 150, d), lerp(190, 176, d)]; }
    const n = (hash2(i, j) - 0.5) * 10;
    img.data.set([c3[0] + n, c3[1] + n, c3[2] + n, 255], k);
  }
  x.putImageData(img, 0, 0);
  return c;
}
function gambarPeta() {
  const c = $('peta'), x = c.getContext('2d'), N = c.width;
  if (!petaDasar) petaDasar = buatPetaDasar();
  x.drawImage(petaDasar, 0, 0, N, N);
  const k = N / (UK * 2), S = (wx, wz) => [(wx + UK) * k, (wz + UK) * k];
  x.font = `${Math.round(N / 22)}px Georgia, serif`; x.textAlign = 'center';
  for (const p of NAMA_PULAU()) {
    const [px, py] = S(p.x, p.z), ok = ditemukan.has(p.nama);
    x.fillStyle = ok ? '#3b2a1c' : 'rgba(59,42,28,0.55)';
    if (p === LANGIT) { x.strokeStyle = 'rgba(80,60,120,0.8)'; x.setLineDash([2, 2]); x.beginPath(); x.arc(px, py, p.r * k, 0, 7); x.stroke(); x.setLineDash([]); }
    if (c.classList.contains('besar') || !ok) x.fillText(ok ? p.nama : '?', px, py + (ok ? -p.r * k - 3 : 4));
  }
  for (const s of npc) { const [px, py] = S(s.x, s.z); x.fillStyle = s.warnaPeta; x.beginPath(); x.arc(px, py, N / 70, 0, 7); x.fill(); }
  const [px, py] = S(kapal.x, kapal.z);
  // panah kapal: arah maju (sin yaw, cos yaw) di peta (x kanan, z bawah)
  const fx = Math.sin(kapal.yaw), fz = Math.cos(kapal.yaw), L = N / 22;
  x.fillStyle = '#8a1f22'; x.strokeStyle = '#fff6e0'; x.lineWidth = 1.2;
  x.beginPath(); x.moveTo(px + fx * L, py + fz * L); x.lineTo(px - fx * L * 0.6 + fz * L * 0.55, py - fz * L * 0.6 - fx * L * 0.55); x.lineTo(px - fx * L * 0.6 - fz * L * 0.55, py - fz * L * 0.6 + fx * L * 0.55); x.closePath(); x.fill(); x.stroke();
}
function hud(dt) {
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('muncul'); }
  // penemuan pulau
  for (const p of NAMA_PULAU()) {
    if (ditemukan.has(p.nama)) continue;
    if (Math.hypot(p.x - kapal.x, p.z - kapal.z) < p.r + (p === LANGIT ? 110 : 80)) {
      ditemukan.add(p.nama); localStorage.setItem('layarSihir.ditemukan', JSON.stringify([...ditemukan]));
      toast('Pulau ditemukan: ' + p.nama, p.info);
    }
  }
  tHud -= dt; if (tHud > 0) return; tHud = 0.12;
  // kompas: arah pandang kamera
  const bearing = Math.atan2(Math.sin(kam.yaw), -Math.cos(kam.yaw));
  $('mawar').style.transform = `rotate(${-bearing}rad)`;
  const aAngin = Math.atan2(ANGIN[0], -ANGIN[1]);
  $('angin').style.transform = `rotate(${aAngin - bearing}rad)`;
  $('kecepatan').textContent = (Math.abs(kapal.v) * 1.944).toFixed(1) + ' knot';
  $('jumlah').textContent = `Pulau ditemukan ${ditemukan.size}/${NAMA_PULAU().length}`;
  // pulau terdekat
  let dekat = null, dd = 1e9;
  for (const p of NAMA_PULAU()) { const d = Math.hypot(p.x - kapal.x, p.z - kapal.z) - p.r; if (d < dd) { dd = d; dekat = p; } }
  const lok = $('lokasi');
  if (dekat && dd < 260) { lok.querySelector('b').textContent = dekat.nama; lok.querySelector('span').textContent = dd < 60 ? dekat.info : `± ${Math.max(0, Math.round(dd))} m lagi`; }
  else { lok.querySelector('b').textContent = 'Laut Terbuka'; lok.querySelector('span').textContent = 'Ikuti kompas, cari pulau baru.'; }
  $('kandas').classList.toggle('muncul', kapal.kandas > 0);
  perbaruiLayarHUD();
  gambarPeta();
  if (pernahMain) $('bantuan').classList.add('pudar');
}

// ---------------------------------------------------------------------------
// Lingkaran utama
// ---------------------------------------------------------------------------
const statistik = { fps: 60, benda: 0, rata: 16 };
let dtTerakhir = 0.016, tKualitas = 0, nKualitas = 0, jumlahKualitas = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - terakhir) / 1000 || 0.016); terakhir = now; dtTerakhir = dt;
  t += dt;
  kendali(dt);
  kapal.update(dt, t, ANGIN);
  for (const s of npc) s.update(dt, t, ANGIN);
  gambar();
  hud(dt);
  // kualitas otomatis
  statistik.rata = statistik.rata * 0.95 + dt * 1000 * 0.05; statistik.fps = 1000 / statistik.rata;
  tKualitas += dt;
  if (tKualitas > 2 && !window.__kunciKualitas) {
    tKualitas = 0;
    if (statistik.rata > 26 && skala > 0.42) { skala = Math.max(0.42, skala - 0.08); aturFBO(); }
    else if (statistik.rata < 15 && skala < skalaMaks) { skala = Math.min(skalaMaks, skala + 0.04); aturFBO(); }
  }
  requestAnimationFrame(frame);
}

async function mulai() {
  if (!gl) { $('muat').hidden = true; $('galat').hidden = false; return; }
  const teks = $('muatTeks');
  const langkah = async s => { teks.textContent = s; await tunggu(); await tunggu(); };
  try {
    await langkah('Mencampur cat…');
    P.adegan = buatProgram(gl, VS_ADEGAN, FS_ADEGAN);
    P.laut = buatProgram(gl, VS_LAUT, FS_LAUT);
    P.langit = buatProgram(gl, VS_LAYAR, FS_LANGIT);
    P.bayang = buatProgram(gl, VS_BAYANG, FS_BAYANG);
    P.catair = buatProgram(gl, VS_LAYAR, FS_CATAIR);
    kosong = gl.createVertexArray();
    await langkah('Menggambar garis pantai…');
    bangunPeta(); petaTex = teksturPeta(gl);
    await langkah('Menanam pohon & membangun benteng…');
    potong = bangunDunia(gl);
    await langkah('Mengangkat pulau ke langit…');
    vaoLangit = buatVAO(gl, jaringPulauLangit());
    await langkah('Menjahit layar kapal…');
    vaoKapal.pemain = buatVAO(gl, jaringKapal({ lambung: '#8a5a36', cat: '#2f5f6e', layar: '#f3ead6', rune: true, bendera: ['#4b2f73', '#f2c94c'] }));
    vaoKapal.musuh = buatVAO(gl, jaringKapal({ lambung: '#4a3a34', cat: '#7c2a2a', layar: '#3b3640', rune: false, bendera: ['#211d24', '#c23b33'] }));
    vaoKapal.dagang = buatVAO(gl, jaringKapal({ lambung: '#9a6b3f', cat: '#3e6b8f', layar: '#e9dcc0', rune: false, bendera: ['#2f5d8a', '#f4efe2'] }));
    laut = buatLaut();
    bayang = buatBayang(ponsel ? 1024 : 2048);
    const asal = PULAU[0];
    kapal = new Kapal(vaoKapal.pemain, asal.dermaga[0] + 13, asal.dermaga[1] + 6, Math.PI);
    kam.yaw = kapal.yaw;
    npc = [
      Object.assign(new KapalNPC(vaoKapal.musuh, [[170, -300], [250, -380], [120, -400], [60, -330]], 0), { warnaPeta: '#7c2a2a' }),
      Object.assign(new KapalNPC(vaoKapal.dagang, [[-230, 60], [-260, -110], [-60, -150], [-30, 20]], 0), { warnaPeta: '#2f5d8a' }),
      Object.assign(new KapalNPC(vaoKapal.musuh, [[600, 200], [640, -120], [520, -330], [560, 120]], 0), { warnaPeta: '#7c2a2a' }),
    ];
    npc.forEach((s, i) => { s.layar = 2; const [a, b] = s.rute; s.yaw = Math.atan2(b[0] - a[0], b[1] - a[1]); });
    ubahUkuran(); addEventListener('resize', ubahUkuran);
    $('joy').hidden = !ponsel; $('tombolLayar').classList.toggle('ponsel', ponsel);
    $('bantuanTeks').innerHTML = ponsel
      ? 'Joystick kiri: arahkan kapal · ▲▼: naik/turun layar · Seret layar: putar kamera · Cubit: zoom'
      : '<b>W/S</b> naik/turun layar · <b>A/D</b> kemudi · <b>Spasi</b> jangkar · Seret mouse: putar kamera · Scroll: zoom · <b>M</b>: peta';
    perbaruiLayarHUD();
    $('muat').classList.add('selesai');
    setTimeout(() => { $('muat').hidden = true; }, 900);
    terakhir = performance.now();
    requestAnimationFrame(frame);
  } catch (e) {
    console.error(e);
    teks.textContent = 'Gagal memulai: ' + e.message.split('\n')[0];
    window.__galat = e.message;
  }
}
mulai();
window.__info = () => ({ fps: statistik.fps, skala, fbo: fbo && [fbo.w, fbo.h], kanvas: [kanvas.width, kanvas.height], benda: statistik.benda, kapal: kapal && { x: kapal.x, z: kapal.z, yaw: kapal.yaw, v: kapal.v, layar: kapal.layar } });
