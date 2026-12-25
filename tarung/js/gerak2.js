// Dua petarung berekor: Lila berenang di udara, Belang mengibas ekornya. Pose kaki tokoh lain diterjemahkan jadi lengkung ekor.
'use strict';
const EKOR = { lila: { 7: 0, 8: 7, 11: 8, 12: 11 }, belang: { 11: 0, 12: 11 } };
for (const id in EKOR) if (!WARGA_ID.includes(id)) WARGA_ID.push(id);
Object.assign(BESAR, { lila: .94, belang: .86 });
JURUSAN.trisula = JURUSAN.senjata; SIAGA.trisula = t => ({ pg: [.03, .30, 0], dd: [.06 + .02 * sin(t * 2.2), .10, 0], lR: [-.62 + .04 * sin(t * 2.2), 0, -.78], sR: [-1.05, 0, -.05], lL: [-.55, 0, .50], sL: [-1.15, 0, -.35], y: .02 * sin(t * 2.2) });
PEGANG.trisula = { p: [-.44, .50, .13], r: [2.5, 0, 0], s: .92 };
// titik putar ekor diambil dari berkas model
const pasangEkor = info => { for (const id in EKOR) { const P = PIV.map(p => p.slice()), I = IND.slice(); for (const j in EKOR[id]) { P[j] = info[id].sendi[j]; I[j] = EKOR[id][j]; } RANGKA[id] = { P, I }; } };
const poseEkor = {
  // tendangan jadi kibasan ekor, lari jadi renang; badan selalu melayang sedikit di atas lantai
  lila(q, dt, P) {
    const t = q.t, laju = dt > 0 ? jepit((q.langkah - (q.lk0 ?? q.langkah)) / dt / 11, 0, 1) : 0; q.lk0 = q.langkah; q.rn = lrp(q.rn || 0, laju, 1 - Math.exp(-dt * 7)); const R = q.rn, a = P.kL || NOL, b = P.kR || NOL, kx = Math.min(a[0], b[0]) < -.85 ? Math.min(a[0], b[0]) : (a[0] + b[0]) * .5, kz = (a[2] + b[2]) * .5, A = lrp(.085, .36, R), w = lrp(2.6, 10.5, R), g = i => A * (1 + i * .22) * sin(t * w - i * .95), rebah = P === POSE.jatuh || P.rot && P.rot[0] < -1.5 && (P.y || 0) < -.3, lt = rebah ? .12 : P === POSE.jongkok ? .20 : .34;
    return { ...P, rot: P.rot || (R > .05 ? [.42 * R, 0, 0] : undefined), kL: [kx * .44 + g(0), 0, kz], kR: [kx * .36 + g(1), 0, kz * .5], yL: [kx * .24 + g(2) + .10 * R, 0, 0], yR: [kx * .20 + g(3) + .12, 0, .06 * sin(t * 1.7)], y: (P.y || 0) + lt + .035 * sin(t * 2.2) * (rebah ? 0 : 1) };
  },
  belang(q, dt, P) {
    const t = q.t, marah = P.e === 5 || P.e === 6, w = marah ? 9 : 2.1, k = marah ? .16 : .34;
    return { ...P, yL: [marah ? -.30 : -.06 + .10 * sin(t * 1.3), k * sin(t * w), k * .8 * sin(t * w + .4)], yR: [marah ? .10 : .22 + .22 * sin(t * 1.7 + 1), k * 1.4 * sin(t * w - .9), k * 1.3 * sin(t * w - .7)] };
  },
};
{ const asli = Tokoh.prototype.maju; Tokoh.prototype.maju = function (dt, P, laju) { const f = poseEkor[this.id]; return asli.call(this, dt, f ? f(this, dt, P) : P, laju); }; }
// ---------------------------------------------------------------- senjata dan lengan tidak menembus pemiliknya
// Peta jari-jari: seberapa jauh kulit, rambut, dan topi dari pusat kepala (dan badan) ke tiap arah, diambil dari model saat dimuat.
const PETA = {}, TITIK_SENJATA = {}, PT = 20, PF = 40;
const buatPeta = (id, b, f) => {
  const [v, n, i, bi, ni] = f._r, D = new DataView(b), I = bi === 2 ? new Uint16Array(b.slice(i, i + ni * 2)) : new Uint32Array(b.slice(i, i + ni * 4)), P = new Float32Array(n * 3), bb = [new Float32Array(n), new Float32Array(n)], lg = [[], []], dm = new Uint8Array(n);
  for (let k = 0; k < n; k++) { const o = v + k * 24; let mx = 0; for (let c = 0; c < 3; c++) P[k * 3 + c] = D.getInt16(o + c * 2, true) / 32767 * 1.25 + (c === 1 ? 1 : 0); for (let c = 0; c < 4; c++) { const t = D.getUint8(o + 16 + c), w = D.getUint8(o + 20 + c) / 255; if (t === 2) bb[0][k] += w; if (t < 2) bb[1][k] += w; if (w > mx) { mx = w; dm[k] = t; } } }
  const peta = (w, c) => { const R = new Float32Array(PT * PF); let atas = 0; for (let t = 0; t < ni; t += 3) { const a = I[t], b_ = I[t + 1], d = I[t + 2]; if (w[a] < .4 || w[b_] < .4 || w[d] < .4) continue; const L = Math.max(Math.hypot(P[a * 3] - P[b_ * 3], P[a * 3 + 1] - P[b_ * 3 + 1], P[a * 3 + 2] - P[b_ * 3 + 2]), Math.hypot(P[a * 3] - P[d * 3], P[a * 3 + 1] - P[d * 3 + 1], P[a * 3 + 2] - P[d * 3 + 2])), m = Math.min(8, Math.ceil(L / .035)); for (let x = 0; x <= m; x++) for (let y = 0; y <= m - x; y++) { const u = x / m, q = y / m, g = 1 - u - q, X = P[a * 3] * g + P[b_ * 3] * u + P[d * 3] * q - c[0], Y = P[a * 3 + 1] * g + P[b_ * 3 + 1] * u + P[d * 3 + 1] * q - c[1], Z = P[a * 3 + 2] * g + P[b_ * 3 + 2] * u + P[d * 3 + 2] * q - c[2], r = Math.hypot(X, Y, Z), j = Math.min(PT - 1, Math.floor(Math.acos(jepit(Y / r, -1, 1)) / PI * PT)) * PF + Math.floor((Math.atan2(X, Z) / (2 * PI) + .5) * PF) % PF; if (r > R[j]) R[j] = r; if (Y + c[1] > atas) atas = Y + c[1]; } } return { R, c, atas }; };
  // titik kulit lengan bawah dan telapak, dipakai menguji tangan
  for (const s of [0, 1]) { const L = []; for (let k = 0; k < n; k++) if (dm[k] === 9 + s || dm[k] === 4 + s * 2) L.push([dm[k], P[k * 3], P[k * 3 + 1], P[k * 3 + 2]]); lg[s] = jarang(L, 16, 1); }
  // bagian senjata di dekat genggaman ikut menentukan letak tangan, juga terhadap badan
  const S = PETARUNG[id]; if (S && S.senjata && TITIK_SENJATA[S.senjata]) for (const s of S.dua ? [0, 1] : [1]) { const g = PEGANG[S.senjata], p = s ? g.p : [-g.p[0], g.p[1], g.p[2]], r = s ? g.r : [g.r[0], -g.r[1], -g.r[2]], m = M4.susun(p, ...r, g.s); for (const t of jarang(TITIK_SENJATA[S.senjata].dekat.filter(t => Math.hypot(...t) * g.s < .17), 9)) lg[s].push([9 + s, ...M4.titik(m, t), 1]); }
  PETA[id] = { kepala: peta(bb[0], [0, 1.45, 0]), badan: peta(bb[1], [0, .85, 0]), lg };
};
// pilih beberapa titik yang saling berjauhan
const jarang = (L, n, o = 0) => { if (!L.length) return []; const O = [L[0]], d = L.map(() => 1e9); while (O.length < Math.min(n, L.length)) { const a = O[O.length - 1]; let b = 0; L.forEach((p, i) => { d[i] = Math.min(d[i], (p[o] - a[o]) ** 2 + (p[o + 1] - a[o + 1]) ** 2 + (p[o + 2] - a[o + 2]) ** 2); if (d[i] > d[b]) b = i; }); O.push(L[b]); } return O; };
const jari = (m, x, y, z, r) => { const a = Math.acos(jepit(y / r, -1, 1)) / PI * PT - .5, b = (Math.atan2(x, z) / (2 * PI) + .5) * PF - .5, i = Math.floor(a), j = Math.floor(b), u = a - i, w = b - j, g = (p, q) => m.R[jepit(p, 0, PT - 1) * PF + (q + PF) % PF]; return (g(i, j) * (1 - w) + g(i, j + 1) * w) * (1 - u) + (g(i + 1, j) * (1 - w) + g(i + 1, j + 1) * w) * u; };
// putaran sebagai kuaternion; vektor putar = sumbu kali sudut
const qDari = c => { const a = Math.hypot(...c); if (a < 1e-7) return [0, 0, 0, 1]; const s = Math.sin(a / 2) / a; return [c[0] * s, c[1] * s, c[2] * s, Math.cos(a / 2)]; }, qKali = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]], qKe = q => { const g = q[3] < 0 ? -1 : 1, s = Math.hypot(q[0], q[1], q[2]); if (s < 1e-7) return [0, 0, 0]; const a = 2 * Math.atan2(s, q[3] * g) * g / s; return [q[0] * a, q[1] * a, q[2] * a]; };
const mPutar = (c, p) => { const [x, y, z, w] = qDari(c), R = [1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y), 0, 2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x), 0, 2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y), 0, 0, 0, 0, 1]; for (let i = 0; i < 3; i++) R[12 + i] = p[i] - (R[i] * p[0] + R[4 + i] * p[1] + R[8 + i] * p[2]); return R; };
const kePutar = (v, h) => { const c = Math.cos(h), s = Math.sin(h); return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c]; };
// geser sekumpulan titik keluar dari bentuk dengan memutarnya di titik poros. simpan: koreksi bingkai lalu, supaya gerakannya mulus
function hindari(q, titik, poros, bentuk, simpan, dt, maksimal, dekat) {
  const B = q.besar * q.besarX, awal = q.kunciBaru || !simpan.c, L0 = titik.map(p => { const o = V.k(p, poros); o[3] = p[3] ? 1 : 0; return o; }).filter(p => Math.hypot(p[0], p[1], p[2]) > dekat), S = bentuk.map(([m, j, tb, sm]) => [m, M4.balik(q.M[j]), q.M[j], tb, sm]);
  // titik yang paling dalam pada koreksi c: [dalam, titik, arah keluar]
  const nilai = c => { const Q = mPutar(c, NOL); let dl = 0, ti = null, ar = null; for (const p of L0) { const x = Q[0] * p[0] + Q[4] * p[1] + Q[8] * p[2] + poros[0], y = Q[1] * p[0] + Q[5] * p[1] + Q[9] * p[2] + poros[1], z = Q[2] * p[0] + Q[6] * p[1] + Q[10] * p[2] + poros[2]; for (const [m, inv, M, tb, sm] of S) { if (sm && !p[3]) continue; const a = inv[0] * x + inv[4] * y + inv[8] * z + inv[12] - m.c[0], b = inv[1] * x + inv[5] * y + inv[9] * z + inv[13] - m.c[1], d = inv[2] * x + inv[6] * y + inv[10] * z + inv[14] - m.c[2], r = Math.hypot(a, b, d) || 1e-6; if (r > 1.1) continue; const e = jari(m, a, b, d, r); if (!e) continue; const t = (e + tb - r) * B; if (t > dl) { dl = t; ti = [x, y, z]; ar = [M[0] * a + M[4] * b + M[8] * d, M[1] * a + M[5] * b + M[9] * d, M[2] * a + M[6] * b + M[10] * d]; } } } return [dl, ti, ar]; };
  const lama = awal ? NOL : kePutar(simpan.c, q.h); let c = V.s(lama, Math.exp(-dt * 7)), baik = c, bd = 1e9;
  for (let u = 0; u < (awal ? 30 : 10); u++) { const [dl, ti, ar] = nilai(c); if (dl < bd) { bd = dl; baik = c; } if (dl < .004) break; const l = V.k(ti, poros), n = V.n(ar), J = Math.hypot(...l), s = V.x(l, n), sn = Math.hypot(...s) / J, k = Math.min(.45, dl / (J * Math.max(.35, sn))) * (u > 5 ? .6 : 1); c = qKe(qKali(qDari(V.s(V.n(sn > .02 ? s : V.x(l, [0, 1, 0])), k)), qDari(c))); const b = Math.hypot(...c); if (b > maksimal) c = V.s(c, maksimal / b); }
  // kalau kepala dan badan sama-sama menghalangi, tetap di letak lama daripada bolak-balik
  if (!awal && bd > .012 && nilai(lama)[0] < bd + .03) baik = lama; simpan.c = kePutar(baik, -q.h); simpan.a = awal || !simpan.a ? simpan.c : V.l(simpan.a, simpan.c, 1 - Math.exp(-dt * 34)); return kePutar(simpan.a, q.h);
}
{ // lengan: setelah pose dihitung, tangan yang masuk ke muka atau rambut diputar keluar dari bahunya
  const asli = Tokoh.prototype.maju; Tokoh.prototype.maju = function (dt, P, laju) { this.kunciBaru = this.baru; this.dtA = dt; const g = P.acung ? 2 : P.e === 5 || P.e === 6 ? 0 : 1; this.acung = lrp(this.acung ?? 0, g === 2 ? 1 : 0, 1 - Math.exp(-dt * 12)); this.tegak = lrp(this.tegak ?? 1, g ? 1 : 0, 1 - Math.exp(-dt * 14)); if (this.baru) { this.acung = g === 2 ? 1 : 0; this.tegak = g ? 1 : 0; } asli.call(this, dt, P, laju); const m = PETA[this.id]; if (!m || this.kucing) return; this.hd = this.hd || [{}, {}, {}, {}]; for (const s of [0, 1]) { const J = s ? [5, 6, 10] : [3, 4, 9], pv = (RANGKA[this.id] ? RANGKA[this.id].P : PIV)[J[0]], bahu = M4.titik(this.M[1], pv), c = hindari(this, m.lg[s].map(p => { const o = M4.titik(this.M[p[0]], [p[1], p[2], p[3]]); o[3] = p[4]; return o; }), bahu, [[m.kepala, 2, .012], [m.badan, 1, .004, 1]], this.hd[s], dt, 1.1, .2); if (Math.hypot(...c) > 1e-4) { const R = mPutar(c, bahu); for (const j of J) { this.M[j] = M4.kali(R, this.M[j]); this.tul.set(this.M[j], j * 16); } } } };
}
// senjata panjang diacungkan ke atas saat menang; trisula selalu berdiri di samping kecuali saat menyerang
const ACUNG = { trisula: [-.30, 1, .16], pedangbiru: [-.42, 1, .22], pedangbulan: [-.42, 1, .22], dayung: [-.34, 1, .14] };
Tokoh.prototype.pegang = function (n, kiri = 0, t = null, s = 1) {
  const q = PEGANG[n]; if (!q) return; const p = kiri ? [-q.p[0], q.p[1], q.p[2]] : q.p, r = kiri ? [q.r[0], -q.r[1], -q.r[2]] : q.r, H = this.M[kiri ? 9 : 10]; let m = M4.kali(H, M4.susun(p, r[0], r[1], r[2], q.s * s)); const g = M4.titik(H, p), k = n === 'trisula' ? Math.max(this.tegak ?? 1, this.acung || 0) : this.acung || 0;
  if (ACUNG[n] && k > .01) { const a = kePutar(V.n(ACUNG[n]), this.h); let u = V.n([m[4], m[5], m[6]]); if (n === 'dayung' && V.d(u, a) < 0) u = V.s(u, -1); const x = V.x(u, a), l = Math.hypot(...x); m = M4.kali(mPutar(V.s(l > 1e-4 ? V.s(x, 1 / l) : [0, 0, 1], Math.atan2(l, V.d(u, a)) * k), g), m); }
  const P = PETA[this.id], T = TITIK_SENJATA[n]; if (P && T && this.hd) { const c = hindari(this, T.map(q => M4.titik(m, q)), g, [[P.kepala, 2, .014], [P.badan, 1, .004]], this.hd[kiri ? 3 : 2], this.dtA || 1 / 60, 2.2, .10); m = M4.kali(mPutar(c, g), m); }
  Layar.taruh(n, m, ...(t || (n === 'kipaslaras' ? [1, 1, 1, .3] : []))); return m;
};
