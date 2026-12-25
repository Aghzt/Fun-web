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
    const t = q.t, laju = dt > 0 ? jepit((q.langkah - (q.lk0 ?? q.langkah)) / dt / 11, 0, 1) : 0; q.lk0 = q.langkah; q.gg = lrp(q.gg ?? 1, P.e === 5 || P.e === 6 ? 0 : 1, 1 - Math.exp(-dt * 16)); q.rn = lrp(q.rn || 0, laju, 1 - Math.exp(-dt * 7)); const R = q.rn, a = P.kL || NOL, b = P.kR || NOL, kx = Math.min(a[0], b[0]) < -.85 ? Math.min(a[0], b[0]) : (a[0] + b[0]) * .5, kz = (a[2] + b[2]) * .5, A = lrp(.085, .36, R), w = lrp(2.6, 10.5, R), g = i => A * (1 + i * .22) * sin(t * w - i * .95), rebah = P === POSE.jatuh || P.rot && P.rot[0] < -1.5 && (P.y || 0) < -.3, lt = rebah ? .12 : P === POSE.jongkok ? .20 : .34;
    return { ...P, rot: P.rot || (R > .05 ? [.42 * R, 0, 0] : undefined), kL: [kx * .44 + g(0), 0, kz], kR: [kx * .36 + g(1), 0, kz * .5], yL: [kx * .24 + g(2) + .10 * R, 0, 0], yR: [kx * .20 + g(3) + .12, 0, .06 * sin(t * 1.7)], y: (P.y || 0) + lt + .035 * sin(t * 2.2) * (rebah ? 0 : 1) };
  },
  belang(q, dt, P) {
    const t = q.t, marah = P.e === 5 || P.e === 6, w = marah ? 9 : 2.1, k = marah ? .16 : .34;
    return { ...P, yL: [marah ? -.30 : -.06 + .10 * sin(t * 1.3), k * sin(t * w), k * .8 * sin(t * w + .4)], yR: [marah ? .10 : .22 + .22 * sin(t * 1.7 + 1), k * 1.4 * sin(t * w - .9), k * 1.3 * sin(t * w - .7)] };
  },
};
{ const asli = Tokoh.prototype.maju; Tokoh.prototype.maju = function (dt, P, laju) { const f = poseEkor[this.id]; return asli.call(this, dt, f ? f(this, dt, P) : P, laju); }; }
// trisula berdiri di samping saat siaga, menunjuk ke depan saat menyerang
{ const asli = Tokoh.prototype.pegang; Tokoh.prototype.pegang = function (n, ...x) { if (n === 'trisula') { const g = this.gg ?? 1; PEGANG.trisula.r = [lrp(2.5, 2.0, g), 0, .8 * g]; } return asli.call(this, n, ...x); }; }
