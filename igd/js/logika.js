'use strict';
// Simulasi jaga malam, tanpa DOM supaya bisa dites di Node. Satuan waktu: menit di dalam game.

const kecil = n => (/^[A-Z][a-z]/.test(n) ? n[0].toLowerCase() + n.slice(1) : n); // huruf awal kecil, singkatan tetap
const jp = (v, a, b) => (v < a ? a : v > b ? b : v), lrp = (a, b, t) => a + (b - a) * t;
function pengacak(s) { s = (s >>> 0) || 1; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const acakUrut = (a, ac) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(ac() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const NORMAL_V = { anak: [98, 62, 106, 24, 99, 36.8, 15], dewasa: [120, 78, 80, 16, 99, 36.7, 15], lansia: [132, 80, 76, 18, 97, 36.6, 15] };

function buatJaga(idx, o = {}) { // idx < 0 = jaga bebas tanpa akhir
  const ac = pengacak(o.benih || Date.now() % 1e9), bebas = idx < 0, M = bebas ? { nama: 'Jaga Bebas', sub: 'Pasien datang terus sampai kepercayaan habis.', jam: 20, ranjang: 4, jeda: 52, isi: [] } : MALAM[idx];
  const G = { idx, M, ac, bebas, t: 0, status: 'jaga', percaya: 100, pasien: [], ranjang: Array(M.ranjang).fill(null), perawat: [], maksPerawat: bebas || idx > 1 ? 3 : 2, sibuk: null, antre: [], pesan: [], kejadian: [], id: 1, biru: null, selesai: 0, meninggal: 0, tSelesai: 0, nama: new Set(), kolam: [], jedaKini: M.jeda };
  if (bebas) G.antre.push({ t: 2, k: ambilKasus(G) });
  else { const u = M.urut ? M.isi.slice() : acakUrut(M.isi, ac); if (!M.urut) { const i = u.findIndex(k => KASUS[k].tri !== 'merah'); if (i > 1) [u[1], u[i]] = [u[i], u[1]]; } let t = 2; for (const k of u) { G.antre.push({ t, k }); t += M.jeda * (0.8 + ac() * 0.4); } }
  G.total = bebas ? Infinity : G.antre.length; return G;
}
function ambilKasus(G) { if (!G.kolam.length) G.kolam = acakUrut(Object.keys(KASUS), G.ac); return G.kolam.pop(); }

function buatPasien(G, kunci) {
  const K = KASUS[kunci], ac = G.ac, M = G.M || {}, umur = Math.min(K.umur[0] <= M.umurMaks ? M.umurMaks : 200, Math.round(lrp(K.umur[0], K.umur[1], ac()))), jk = K.jk || M.jk || (ac() < 0.5 ? 'L' : 'P'), anak = umur < 13; let nama, n = 0;
  do { const d = NAMA[(anak ? 'A' : '') + jk]; nama = d[Math.floor(ac() * d.length)]; } while (G.nama.has(nama) && n++ < 12); G.nama.add(nama);
  const sapa = anak ? 'Dek' : umur < 32 ? (jk === 'L' ? 'Mas' : 'Mbak') : jk === 'L' ? 'Pak' : 'Bu';
  return { id: G.id++, k: kunci, K, nama: `${sapa} ${nama}`, umur, jk, anak, gol: anak ? 'anak' : umur > 58 ? 'lansia' : 'dewasa', benih: Math.floor(ac() * 1e6), S: K.S, S0: K.S, laju: K.laju, triase: null, di: 'pintu', ranjang: -1, tiba: G.t, tMasuk: 0, tanya: {}, periksa: {}, tes: {}, terapi: {}, urutTerapi: [], dx: null, pilihan: acakUrut([K.dx, ...K.ddx], ac), catatan: [], salah: 0, sia: 0, biru: 0, tObat: null, nilai: null, sabar: K.tri === 'hijau' ? 170 : 400 };
}
const selesaiTerapi = (p, id) => p.terapi[id] && p.terapi[id].ok, butuhTerapi = p => p.K.wajib.filter(id => !selesaiTerapi(p, id));
function majuTerapi(p) { let a = 0, b = 0; for (const id of p.K.wajib) { const w = p.K.utama === id ? 2 : 1; b += w; if (selesaiTerapi(p, id)) a += w; } return b ? a / b : 1; }
function vital(p) { // tanda vital sekarang dari keparahan
  const n = NORMAL_V[p.gol], A = p.K.awal, B = p.K.buruk || A, o2 = selesaiTerapi(p, 'o2') || selesaiTerapi(p, 'niv') || selesaiTerapi(p, 'intubasi'); let v;
  if (p.S >= p.S0) { const f = p.S0 >= 100 ? 1 : (p.S - p.S0) / (100 - p.S0); v = A.map((x, i) => lrp(x, B[i], f)); } else { const f = Math.pow(p.S / p.S0, 0.8); v = A.map((x, i) => lrp(n[i], x, f)); }
  if (o2 && v[4] < 97) v[4] = lrp(v[4], 98, 0.5); if (p.henti) v = [0, 0, 0, 0, 0, v[5], 3];
  const g = Math.sin(G_goyang(p)) * 0.5; return { sis: Math.round(v[0] + g * 3), dia: Math.round(v[1] + g * 2), nadi: Math.max(0, Math.round(v[2] + (p.henti ? 0 : g * 3))), rr: Math.round(v[3]), spo2: Math.round(jp(v[4], 0, 100)), suhu: Math.round(v[5] * 10) / 10, gcs: Math.round(jp(v[6], 3, 15)) };
}
const G_goyang = p => p.S * 0.7 + (p.tick || 0) * 0.13;
function irama(p) { if (p.henti) return p.henti; const K = p.K; if (!K.irama) return 'sinus'; if (K.irama === 'svt' && (selesaiTerapi(p, 'adenosin') || p.S < p.S0 * 0.6)) return 'sinus'; if (K.irama === 'hiperk' && p.S < p.S0 * 0.6) return 'sinus'; if (K.irama === 'brad') return 'sinus'; if (K.irama === 'vt' && selesaiTerapi(p, 'kardioversi')) return 'sinus'; if (K.irama === 'avblok' && selesaiTerapi(p, 'pacu')) return 'pacu'; return K.irama; }
const gawat = p => p.S >= 72 || !!p.henti;

function ujar(G, teks, j = 'info', pid) { G.pesan.push({ id: G.id++, teks, j, pid }); if (G.pesan.length > 60) G.pesan.shift(); }
const jadi = (G, j, pid, a) => { G.kejadian.push({ j, pid, a }); };
const cari = (G, id) => G.pasien.find(p => p.id === id);
function percaya(G, d) { G.percaya = jp(G.percaya + d, 0, 100); if (G.percaya <= 0 && G.status === 'jaga') { G.status = 'kalah'; } }

// ---------------------------------------------------------------------------
// Perintah dokter
// ---------------------------------------------------------------------------
function triase(G, p, w) {
  if (p.di !== 'pintu') return 'sudah'; p.triase = w; p.di = 'tunggu'; p.tTriase = G.t; const b = p.K.tri; p.triBenar = w === b;
  if (b === 'merah' && w === 'hijau') { percaya(G, -5); ujar(G, `${p.nama} sebenarnya gawat, tapi diberi label hijau.`, 'bahaya', p.id); }
  jadi(G, 'triase', p.id, w); if (w === 'merah') { const m = keRanjang(G, p); if (m !== true) ujar(G, 'Ranjang penuh. Pindahkan pasien yang sudah stabil dulu.', 'bahaya', p.id); } return true;
}
function keRanjang(G, p) { if (p.di !== 'tunggu') return 'tidak'; const i = G.ranjang.indexOf(null); if (i < 0) return 'penuh'; G.ranjang[i] = p.id; p.di = 'ranjang'; p.ranjang = i; if (!p.tMasuk) p.tMasuk = G.t; jadi(G, 'ranjang', p.id, i); return true; }
function keTunggu(G, p) { if (p.di !== 'ranjang' || p.henti) return 'tidak'; G.ranjang[p.ranjang] = null; p.ranjang = -1; p.di = 'tunggu'; return true; }
function mulaiDokter(G, p, j, a, d) { if (G.sibuk) return 'sibuk'; if (p.henti) return 'henti'; G.sibuk = { pid: p.id, j, a, t: d, d }; return true; }
const tanyai = (G, p, i) => (p.tanya[i] ? 'sudah' : mulaiDokter(G, p, 'tanya', i, 2)), periksai = (G, p, r) => (p.periksa[r] ? 'sudah' : mulaiDokter(G, p, 'periksa', r, 1.8));
function mintaTes(G, p, id) { if (p.tes[id]) return 'sudah'; if (p.henti) return 'henti'; p.tes[id] = { t: TES[id].d, d: TES[id].d, ok: false }; jadi(G, 'tes', p.id, id); return true; }
function beriTerapi(G, p, id) { if (p.terapi[id]) return 'sudah'; if (p.henti) return 'henti'; if (G.perawat.length >= G.maksPerawat) return 'perawat'; p.terapi[id] = { t: TERAPI[id].d, d: TERAPI[id].d, ok: false }; G.perawat.push({ pid: p.id, id }); jadi(G, 'mulaiTerapi', p.id, id); return true; }
function salahTitik(G, p, id, alasan) { // tindakan di tempat yang keliru: tidak jadi dilakukan, pasien bertambah buruk
  p.salah += 0.5; p.S = Math.min(99, p.S + 6); percaya(G, -3); catat(p, 'salah', `${TERAPI[id].n}: ${alasan}`); ujar(G, `${p.nama}: ${alasan}`, 'bahaya', p.id); jadi(G, 'salah', p.id, id); }
function diagnosis(G, p, n) { p.dx = n; catat(p, 'dx', 'Diagnosis: ' + n); jadi(G, 'cap', p.id, n); return true; }
function catat(p, j, teks, x) { p.catatan.push({ j, teks, ...x }); }

function terapiJadi(G, p, id) {
  const T = TERAPI[id], K = p.K; p.terapi[id].ok = true; p.urutTerapi.push(id); let alasan = null;
  if (K.syarat && K.syarat[id] && !K.syarat[id][0].some(t => p.tes[t] && p.tes[t].ok)) alasan = K.syarat[id][1]; if (K.bahaya[id] && !(K.bahayaSebelum && selesaiTerapi(p, K.bahayaSebelum))) alasan = K.bahaya[id];
  if (alasan) { p.salah++; p.terapi[id].buruk = true; p.S = Math.min(99, p.S + (K.tri === 'merah' ? 13 : 9)); p.laju = p.laju * 1.2 + 0.03; percaya(G, -5); catat(p, 'salah', `${T.n}: ${alasan}`); ujar(G, `${p.nama}: ${alasan}`, 'bahaya', p.id); jadi(G, 'salah', p.id, id); if (K.wajib.includes(id) && K.syarat) { /* tetap dihitung diberikan */ } return; }
  const w = K.wajib.includes(id), b = K.bantu.includes(id);
  if (w) { p.S = Math.max(4, p.S - (K.utama === id ? 14 : 5)); if (!butuhTerapi(p).length && p.tObat === null) { p.tObat = G.t; jadi(G, 'membaik', p.id); ujar(G, `${p.nama} mulai membaik.`, 'baik', p.id); } catat(p, 'terapi', T.n + ': sudah.'); }
  else if (b) { p.laju *= 0.86; p.S = Math.max(4, p.S - 2); catat(p, 'terapi', T.n + ': sudah, membantu.'); } else { p.sia++; catat(p, 'sia', T.n + ': sudah, tapi tidak ada perubahan berarti.'); }
  jadi(G, 'terapi', p.id, id);
}

function disposisi(G, p, d) {
  if (p.di !== 'ranjang') return 'tidak'; if (p.henti) return 'henti'; if (!p.dx) return 'dx'; const K = p.K; p.disp = d; const ok = K.disp.includes(d), belum = butuhTerapi(p); p.dispBenar = ok; nilai(G, p);
  let teks, j = 'baik'; const bahaya = K.tri === 'merah' && (d === 'pulang' && !ok || (belum.length && p.S > 45));
  if (!ok) { teks = (K.salahDisp && K.salahDisp[d]) || (d === 'pulang' ? 'Pasien ini belum aman dipulangkan.' : K.tri === 'hijau' ? 'Pasien ini bisa pulang. Ranjang rawat jadi terpakai percuma.' : 'Tempat perawatannya kurang tepat untuk pasien ini.'); j = 'bahaya'; percaya(G, bahaya ? -10 : -5); }
  else if (belum.length) { teks = `Dipindah sebelum terapi lengkap. Kurang: ${belum.map(i => kecil(TERAPI[i].n)).join(', ')}.`; j = 'bahaya'; percaya(G, -3); }
  else if (p.dx !== K.dx) { teks = `Tujuannya benar, tapi diagnosisnya ${K.dx}.`; j = 'bahaya'; percaya(G, -2); } else { teks = 'Penanganan tepat.'; percaya(G, 3); }
  p.hasil = teks; p.akhir = bahaya && !ok ? 'buruk' : 'hidup'; keluar(G, p); ujar(G, `${p.nama} ke ${kecil(DISP[d])}. ${teks}`, j, p.id); jadi(G, 'keluar', p.id, j); return true;
}
function keluar(G, p) { if (p.ranjang >= 0) G.ranjang[p.ranjang] = null; p.ranjang = -1; p.di = 'keluar'; G.selesai++; G.perawat = G.perawat.filter(w => w.pid !== p.id); if (G.sibuk && G.sibuk.pid === p.id) G.sibuk = null; }
function nilai(G, p) {
  const K = p.K, batas = { merah: 55, kuning: 110, hijau: 170 }[K.tri], lama = (p.tObat === null ? G.t : p.tObat) - p.tiba, n = {}; n.triase = p.triBenar ? 10 : K.tri === 'merah' && p.triase === 'hijau' ? 0 : 4; n.dx = p.dx === K.dx ? 30 : 0; n.terapi = Math.round(30 * majuTerapi(p)); n.disp = p.dispBenar ? 15 : 0; n.waktu = p.tObat === null ? 0 : Math.round(10 * jp(1.6 - lama / batas, 0, 1));
  const tesSia = Object.keys(p.tes).filter(t => K.tes[t] === undefined).length; n.hemat = Math.max(0, 5 - Math.max(0, tesSia - 1) - p.sia * 2); n.salah = -12 * p.salah; n.total = jp(n.triase + n.dx + n.terapi + n.disp + n.waktu + n.hemat + n.salah, 0, 100); if (p.akhir === 'mati') n.total = Math.min(20, Math.round(n.total * 0.3)); p.nilai = n; return n;
}

// Kode biru: hasil RJP ditentukan permainan irama di antarmuka
function hasilRJP(G, ok) { const p = cari(G, G.biru); G.biru = null; if (!p) return; if (ok) { p.henti = null; p.S = 76; p.laju *= 0.75; p.biru++; catat(p, 'terapi', 'Henti jantung, RJP berhasil. Nadi teraba lagi.'); ujar(G, `Nadi ${p.nama} teraba lagi. Penyebabnya masih harus diobati.`, 'baik', p.id); jadi(G, 'rosc', p.id); } else mati(G, p); }
function mati(G, p) { p.akhir = 'mati'; G.meninggal++; nilai(G, p); p.hasil = butuhTerapi(p).length ? `Meninggal. Terapi yang belum diberikan: ${butuhTerapi(p).map(i => kecil(TERAPI[i].n)).join(', ')}.` : 'Meninggal walaupun sudah diterapi.'; keluar(G, p); percaya(G, -22); ujar(G, `${p.nama} meninggal.`, 'bahaya', p.id); jadi(G, 'mati', p.id); }

// ---------------------------------------------------------------------------
function langkah(G, dt) { // dt dalam menit
  if (G.status !== 'jaga') return; if (G.biru) dt *= 0.12; G.t += dt;
  while (G.antre.length && G.antre[0].t <= G.t) { const a = G.antre.shift(), p = buatPasien(G, a.k); G.pasien.push(p); jadi(G, 'datang', p.id); ujar(G, `${p.K.tri === 'merah' ? 'Pasien baru di pintu, kelihatannya gawat' : 'Pasien baru di pintu'}: ${p.nama}, ${p.umur} tahun.`, 'info', p.id); if (G.bebas) { G.jedaKini = Math.max(26, G.jedaKini * 0.965); const ramai = G.pasien.filter(q => q.di !== 'keluar').length; G.antre.push({ t: G.t + G.jedaKini * (0.8 + G.ac() * 0.4) + (ramai > 6 ? 40 : 0), k: ambilKasus(G) }); } }
  if (G.sibuk) { const s = G.sibuk; s.t -= dt / (G.biru ? 0.12 : 1); if (s.t <= 0) { G.sibuk = null; const p = cari(G, s.pid); if (p) { if (s.j === 'tanya') { p.tanya[s.a] = 1; catat(p, 'tanya', p.K.tanya[s.a], { i: s.a }); } else { p.periksa[s.a] = 1; const x = p.K.periksa[s.a]; catat(p, 'periksa', x || NORMAL[s.a], { r: s.a, abn: !!x }); } jadi(G, s.j, p.id, s.a); } } }
  for (const w of G.perawat.slice()) { const p = cari(G, w.pid), T = p.terapi[w.id]; T.t -= dt; if (T.t <= 0) { G.perawat.splice(G.perawat.indexOf(w), 1); terapiJadi(G, p, w.id); } }
  for (const p of G.pasien) {
    if (p.di === 'keluar') continue; p.tick = (p.tick || 0) + dt;
    for (const id in p.tes) { const e = p.tes[id]; if (!e.ok) { e.t -= dt; if (e.t <= 0) { e.ok = true; catat(p, 'tes', TES[id].n, { id }); jadi(G, 'hasil', p.id, id); } } }
    if (p.henti) continue; const f = majuTerapi(p); if (f >= 1) p.S = Math.max(4, p.S - (0.9 + p.S * 0.014) * dt); else p.S = jp(p.S + p.laju * (1 - f * 1.05) * dt, 4, 100);
    if (p.S >= 100 && !p.henti) { p.henti = p.K.henti || (G.ac() < 0.5 ? 'pea' : 'asistol'); if (!G.biru) { G.biru = p.id; jadi(G, 'biru', p.id); } else mati(G, p); } if (p.S > 72 && !p.awas && p.K.tri === 'merah') { p.awas = 1; ujar(G, `${p.nama} memburuk!`, 'bahaya', p.id); jadi(G, 'awas', p.id); }
    if (p.di !== 'ranjang' && p.K.tri === 'hijau') { p.sabar -= dt; if (p.sabar <= 0) { p.akhir = 'pergi'; p.dispBenar = false; nilai(G, p); p.nilai.total = 15; p.hasil = 'Pulang karena terlalu lama menunggu.'; keluar(G, p); percaya(G, -4); ujar(G, `${p.nama} pulang karena terlalu lama menunggu.`, 'bahaya', p.id); } }
  }
  if (!G.bebas && G.status === 'jaga' && !G.antre.length && G.pasien.every(p => p.di === 'keluar')) { G.tSelesai += dt; if (G.tSelesai > 3) G.status = 'pagi'; }
}
function rekap(G, bonus = 0) { const a = G.pasien.filter(p => p.nilai), r = a.length ? a.reduce((s, p) => s + p.nilai.total, 0) / a.length : 0, n = Math.round(jp(r * 0.92 + bonus, 0, 100)); return { rata: Math.round(r), nilai: n, bintang: n >= 85 && !G.meninggal ? 3 : n >= 70 ? 2 : n >= 55 ? 1 : 0, sembuh: a.filter(p => p.akhir === 'hidup').length, jumlah: a.length }; }
