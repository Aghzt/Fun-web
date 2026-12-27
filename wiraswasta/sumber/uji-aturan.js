// Uji aturan di Node: node sumber/uji-aturan.js. Memeriksa hitungan dan memainkan bot dengan beberapa tingkat kerajinan.
'use strict';
const fs = require('fs'), path = require('path'), A = require('../js/aturan.js'), { W } = A;
const src = fs.readFileSync(path.join(__dirname, '../js/barang.js'), 'utf8'), B = {}; for (const m of src.matchAll(/([a-z]+): \{ n: '([^']+)', h: (\d+)/g)) B[m[1]] = { n: m[2], h: +m[3] }; A.isiBarang(B);
let gagal = 0; const cek = (n, k, i = '') => { if (!k) { gagal++; console.log('GAGAL', n, i); } else if (process.env.V) console.log('ok', n); };
const biji = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// isi data
for (const t of [1, 2, 3, 4]) for (const id of JUAL[t]) { cek('barang ' + id, B[id]); cek('laku ' + id, LAKU[id]); } for (const q of PINTA) { cek('pinta ' + q.b, JUAL[q.lv || 1].includes(q.b) || JUAL[1].includes(q.b), q.b + ' tahap ' + (q.lv || 1)); cek('warga ' + q.w, WARGA[q.w]); }
{ W.acak = biji(5); W.baru(); for (let i = 0; i < 3000; i++) { const t = 3500 + Math.floor(W.acak() * 400) * 500, s = W.sodor(t); cek('sodor', s >= t && s - t < 100000, t + ' ' + s); if (s > t) { const P = W.pilihan(s - t); cek('pilihan', P.length === 4 && new Set(P).size === 4 && P.includes(s - t) && P.every(x => x > 0), JSON.stringify(P)); } } cek('pilihan kecil', new Set(W.pilihan(500)).size === 4); }
{ W.acak = biji(1); const S = W.baru(); const u = S.uang; const r = W.pesan({ mi: 10 }); cek('pesan', r.n === 10 && S.uang === u - 10 * W.modal('mi') - 10000); for (let i = 0; i < 20; i++) W.maju(.1); cek('tiba', S.gudang.mi === 14 && !S.kirim.length); cek('penuh', W.pesan({ mi: 500 }).salah); cek('isi rak', W.isiRak(['mi']) === 4 && S.rak.mi === 14); S.uang = 0; cek('miskin', W.pesan({ mi: 1 }).salah === 'uang'); W.lelah(500); cek('pingsan', S.pingsan === 1); const R = W.tidur(1); cek('bangun', S.hari === 2 && S.jam === 8 && S.tenaga === 62 && R.pingsan); }
// bot: rajin 0..1. Menjalani hari demi hari dengan jam kerja, toko, dan kerja sampingan
function bot(rajin, sd, catat) {
  W.acak = biji(sd); const S = W.baru(); let telat = 0; const L = [];
  while (S.hari < 60 && !S.tamat) {
    let kj = 0; const bukaDari = S.jam; void bukaDari;
    while (S.jam < 20.5 + rajin) {
      if (S.pingsan) break;
      if (S.tenaga < 26 && S.uang > 25000 && S.jam < 20) { W.makan(MENU.senja[S.uang > 60000 ? 1 : 0]); W.maju(.6, { diToko: 0 }); continue; }
      const T = W.tagihan(); if (T && S.uang >= T.jt + (S.hari >= T.tenggat ? 0 : 60000)) W.kirimGita(); for (const p of S.pinta.slice()) if (W.acak() < rajin * .3) if (W.penuhi(p.i)) W.maju(.4);
      if (S.wisuda && S.hari >= S.wisuda) { W.tamatkan(); break; }
      if (!S.motor && S.hari > 3 && S.uang > 420000) W.betulkanMotor(); if (!S.kar && W.bisaRekrut('dimas') && S.hari > 5) W.rekrut('dimas'); if (S.kar === 'dimas' && W.bisaRekrut('lila') && S.lv > 1) W.rekrut('lila'); if (S.kar === 'lila' && W.bisaRekrut('silang') && S.lv > 2) W.rekrut('silang');
      const t = S.lv + 1; if (t < 4 && W.bisaBangun(t) === 'ya' && S.uang > TAHAP[t].harga + (T ? T.jt * .4 : 100000)) W.bangunToko(t);
      const pe = W.saran(); let n = 0; for (const k in pe) n += pe[k]; if (n > 14 + S.lv * 8 && S.jam < 19 && !S.kirim.length) W.pesan(pe); S.buka = 1;
      const kr = W.lowongan().filter(q => W.bisaKerja(q.id) === 'ya'); if (kr.length && kj < 1 + Math.round(rajin * (S.kar ? 2 : 1)) && W.acak() < .5) { kj++; const id = kr[Math.floor(W.acak() * kr.length)].id; W.maju(1.3, { diToko: 0 }); W.selesaiKerja(id, .55 + .4 * rajin); continue; }
      // jaga toko satu jam: melayani semampunya
      const dj = .5; let or = W.arus() * dj; W.isiRak(W.jualan()); W.maju(dj, { diToko: 1 }); let k = Math.floor(or + W.acak()); const mampu = Math.round((1.4 + 2.2 * rajin) * dj * 2 + (S.kar ? 1 : 0)); if (k > mampu) k = mampu; if (W.acak() < .15 * (1 - rajin)) k = 0; for (let i = 0; i < k; i++) { const b = W.belanjaan(), kr = []; let kc = 0; for (const id of b) W.ambil(id) ? kr.push(id) : kc++; if (kr.length) W.jual(kr, { nilai: kc > b.length / 2 ? 2.6 : W.acak() < .9 ? 4.8 : 2.5, kecewa: kc }); }
    }
    if (S.tamat) break; const H = S.H; const R = W.tidur(S.pingsan ? 1 : 0); if (R.telat) telat++; if (catat) L.push(`h${R.hari} jual ${A.ringkasRp(H.jual)} untung ${A.ringkasRp(H.jual - H.modal)} orang ${H.orang} kerja ${A.ringkasRp(H.kerja)} kirim ${A.ringkasRp(H.kirim)} belanja ${A.ringkasRp(H.belanja)} | uang ${A.ringkasRp(S.uang)} rep ${S.rep.toFixed(1)} lv${S.lv} ${S.kar || ''} sem${S.sem}${R.pingsan ? ' PINGSAN' : ''}`); cek('uang wajar', S.uang > -200000 && Number.isFinite(S.uang), S.uang); }
  return { hari: S.hari, telat, uang: S.uang, lv: S.lv, rep: S.rep, tamat: S.tamat, L, tepat: S.tepat, sah: Object.values(S.warga).filter(w => w.h >= 5).length };
}
for (const r of [.2, .5, .8, 1]) { const Q = []; for (let s = 1; s <= 12; s++) Q.push(bot(r, s * 77)); const rt = f => (Q.reduce((a, q) => a + f(q), 0) / Q.length); console.log(`rajin ${r}: tamat hari ${rt(q => q.hari).toFixed(1)} (${Math.min(...Q.map(q => q.hari))} sampai ${Math.max(...Q.map(q => q.hari))}), telat ${rt(q => q.telat).toFixed(1)}, tepat ${rt(q => q.tepat).toFixed(1)}, sisa ${A.ringkasRp(rt(q => q.uang))}, toko ${rt(q => q.lv).toFixed(1)}, rep ${rt(q => q.rep).toFixed(1)}, sahabat ${rt(q => q.sah).toFixed(1)}`); cek('tamat', Q.every(q => q.tamat), r); }
if (process.env.L) console.log(bot(+process.env.L, 7, 1).L.join('\n'));
console.log(gagal ? gagal + ' GAGAL' : 'semua lulus'); process.exit(gagal ? 1 : 0);
