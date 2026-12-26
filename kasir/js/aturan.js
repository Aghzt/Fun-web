// Aturan Kasir Senja tanpa gambar: belanjaan, uang, kantong, nilai, upah, dan simpanan. Bisa diuji di Node.
'use strict';
const Aturan = (() => {
  const PECAHAN = [100000, 50000, 20000, 10000, 5000, 2000, 1000, 500], KUNCI = 'kasir.simpan';
  const acak = n => () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, ambil = (L, r) => L[Math.floor(r() * L.length)];
  const rp = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'), bulat = (n, k = 500) => Math.round(n / k) * k;
  // ruang yang dimakan tiap barang di kantong
  const RUANG = { beras: 4, deterjen: 3, minyak: 2, telur: 2, roti: 2, kriuk: 2, jagung: 2, tisu: 2, gula: 2, kucing: 2, apel: 2, jeruk: 2, pisang: 2, mangga: 2 }, ruang = id => RUANG[id] || 1;
  let nomor = 0; const barangBaru = (id, r) => { const B_ = BARANG[id], q = { id, u: ++nomor, h: B_.h, pindai: false, penyet: false }; if (B_.kg) { q.kg = .3 + Math.floor(r() * 15) * .05; q.kg = Math.round(q.kg * 100) / 100; q.h = Math.max(500, bulat(B_.h * q.kg)); q.timbang = false; } return q; };
  // pecah jumlah jadi lembar dan koin
  const pecah = (n, maks = 100000) => { const L = []; for (const p of PECAHAN) { if (p > maks) continue; while (n >= p) { L.push(p); n -= p; } } return L; };
  const receh = n => { const L = [], isi = (p, m) => { let k = 0; while (n >= p && k++ < m) { L.push(p); n -= p; } }; if (n > 40000) return pecah(n); if (n % 1000) isi(500, 1); isi(500, 2 * Math.min(3, Math.floor(n / 6000))); isi(1000, Math.min(9, Math.floor(n / 2500))); isi(2000, 9); return [...L, ...pecah(n, 5000)]; };
  // uang yang disodorkan pelanggan: { cara: 'tunai' | 'kode', L: [pecahan], n: jumlah }
  function bayar(t, total, r, bolehKode = true) {
    let u = t.u; if (u === undefined) u = bolehKode && r() < .22 ? 'kode' : r() < .16 ? 'pas' : 'bebas'; if (u === 'kode') return { cara: 'kode', L: [], n: total }; if (u === 'kerang') return { cara: 'tunai', kerang: 1, L: [100000], n: 100000 }; if (u === 'pas') { const L = pecah(total); return { cara: 'tunai', L, n: total, pas: 1 }; } if (u === 'receh') { const L = receh(total); return { cara: 'tunai', L, n: L.reduce((a, b) => a + b, 0), pas: 1, receh: 1 }; }
    if (typeof u === 'number' && u >= total) return { cara: 'tunai', L: pecah(u), n: u }; const K = [...new Set([5000, 10000, 20000, 50000, 100000].map(k => Math.ceil(total / k) * k))].filter(n => n > total); if (!K.length) K.push(Math.ceil((total + 1) / 50000) * 50000); let n = K[Math.min(K.length - 1, Math.floor(Math.pow(r(), 1.3) * K.length))], cerdas = 0; const s = total % 10000; if (s && r() < .2 && s <= 7000) { const b = K.find(x => x - (total - s) >= 20000 || x === 50000 && total - s < 50000) || n; if (b + s - total > 0 && (b + s - total) % 10000 === 0) { n = b + s; cerdas = 1; } } return { cara: 'tunai', L: cerdas ? [...pecah(n - s), ...pecah(s)] : pecah(n), n, cerdas };
  }
  const kantong = (muat = 9) => ({ isi: [], n: 0, muat: Math.round(muat) }), penuh = (K, id) => K.isi.length > 0 && K.n + ruang(id) > K.muat;
  // masukkan barang; yang rapuh di bawah barang berat jadi penyet
  function masuk(K, q) { const b = BARANG[q.id].b, kena = K.isi.filter(x => { const a = BARANG[x.id].rapuh; return a && !x.penyet && x.id !== q.id && b >= (a > 1 ? 2 : 3); }); kena.forEach(x => { x.penyet = true; }); K.isi.push(q); K.n += ruang(q.id); return kena; }
  // hati 1..5 dari catatan satu pelanggan
  const catatan = () => ({ penyet: 0, salah: 0, pilihan: 0, tet: 0, lama: 0, kombo: 0, tumpah: 0 });
  function hati(c) { return Math.max(1, Math.min(5, 4 + (c.pilihan > 0 ? 1 : 0) + (c.penyet || c.salah ? 0 : 1) - c.penyet - c.salah - c.tumpah * .5 - c.lama)); }
  const tip = (h, total, g) => Math.max(0, bulat((h * 700 + total * .02 * Math.max(0, h - 2)) * (1 + (g.tip || 0))));
  const bonus = S => { const g = { tip: 0, lebar: 1, muat: 1 }; for (const q of HIASAN) if (S.hias[q.id] && q.g) for (const k in q.g) k === 'tip' ? g.tip += q.g.tip : g[k] = q.g[k]; return g; };
  const bintang = L => { const a = L.reduce((x, y) => x + y, 0) / (L.length || 1); return a >= 4.4 ? 3 : a >= 3.4 ? 2 : 1; };
  const upah = q => 15000 + q.barang * 500 + q.tip;
  // giliran bebas: pelanggan acak dengan selera masing-masing
  function giliranBebas(seed, n, tingkat = 3) {
    const r = acak(seed), id = Object.keys(ORANG).filter(k => k !== 'dimas' || r() < .3), T = [], pakai = new Set(), semua = Object.keys(BARANG).filter(k => !BARANG[k].jadi); while (T.length < n) { const k = ambil(id, r); if (pakai.has(k)) continue; pakai.add(k); const O = ORANG[k], m = k === 'silang' ? 1 : 2 + Math.floor(r() * (2 + tingkat)), b = []; for (let i = 0; i < m; i++) b.push(r() < .72 || k === 'silang' ? ambil(O.suka.filter(x => !BARANG[x].jadi), r) : ambil(semua, r)); const o = [ambil(O.obrol, r)], km = b.filter(x => KOMEN[x]); if (k !== 'silang' && !O.kucing && km.length && r() < .75) o.push(ambil(KOMEN[ambil(km, r)], r)); else if (k !== 'silang' && !O.kucing && r() < .4) o.push(ambil(SELOROH, r)); const t = { id: k, b, s: ambil(O.sapa, r), o, p: r() < .5 ? O.puas : undefined }; if (k === 'silang') t.u = 'pas'; if (k !== 'silang' && !O.kucing && r() < .34) { t.t = []; const j = r() < .55 ? 'kopisusu' : 'bakpao', c = 1 + Math.floor(r() * (j === 'bakpao' ? 3 : 2)); for (let i = 0; i < c; i++) t.t.push(j); } T.push(t); }
    return { judul: 'Giliran Bebas', bebas: 1, jam: ambil([[15.6, 18.8], [16.2, 19.6], [17.0, 20.2]], r), hujan: r() < .25 ? 1 : 0, kedip: r() < .12 ? 1 : 0, buka: [], tutup: [], tamu: T };
  }
  // simpanan
  const baru = () => ({ v: 1, giliran: 0, bebas: 0, uang: 0, koin: 0, hias: {}, stiker: {}, bintang: [], ajar: {}, rekor: { kombo: 0, tip: 0 }, stat: { tamu: 0, barang: 0, uang: 0 }, tengah: null, atur: { suara: .8, musik: .6, getar: 1, hitung: 1, ramai: 0, mutu: 'oto' } });
  const muat = () => { const b = baru(); try { const s = JSON.parse(localStorage.getItem(KUNCI)); if (!s || typeof s !== 'object' || s.v !== 1) return b; const o = { ...b, ...s, atur: { ...b.atur, ...(s.atur || {}) }, rekor: { ...b.rekor, ...(s.rekor || {}) }, stat: { ...b.stat, ...(s.stat || {}) }, hias: s.hias && typeof s.hias === 'object' ? s.hias : {}, stiker: s.stiker && typeof s.stiker === 'object' ? s.stiker : {}, ajar: s.ajar && typeof s.ajar === 'object' ? s.ajar : {}, bintang: Array.isArray(s.bintang) ? s.bintang : [] }; for (const k of ['uang', 'koin', 'giliran', 'bebas']) if (!Number.isFinite(o[k]) || o[k] < 0) o[k] = b[k]; o.giliran = Math.min(GILIRAN.length, Math.floor(o.giliran)); return o; } catch (e) { return b; } };
  const simpan = S => { try { localStorage.setItem(KUNCI, JSON.stringify(S)); } catch (e) { /* penyimpanan penuh atau ditolak */ } };
  return { PECAHAN, acak, ambil, rp, bulat, ruang, barangBaru, pecah, receh, bayar, kantong, penuh, masuk, catatan, hati, tip, bonus, bintang, upah, giliranBebas, baru, muat, simpan, KUNCI };
})();
if (typeof module !== 'undefined') module.exports = { Aturan };
