// Aturan Warung Kampung tanpa gambar: stok, pesanan, utang, mancing, tukang, dan kiriman. Bisa diuji di Node.
'use strict';
const AturanK = (() => {
  const { acak, ambil, rp, bulat } = Aturan, WAKTU = ['pagi', 'siang', 'sore'];
  const modal = id => bulat(BARANG[id].h * .66), harga = id => BARANG[id].h;
  const baru = panggil => ({ v: 1, panggil: panggil || 'Ibu', hari: 1, slot: 0, uang: 45000, stok: { mi: 6, telur: 3, gula: 2, kopi: 4, permen: 8, kriuk: 4, sabun: 3, air: 5 }, utang: {}, alat: {}, ki: 0, sudah: 0, buka: 0, chat: [], cari: {}, tukang: 0, hari_: { jual: 0, untung: 0, ikan: 0, tukang: 0, catat: 0, lunas: 0, kirim: 0 }, stat: { ikan: {}, kirim: 0, jual: 0, pembeli: 0 }, ramah: 0, tamat: 0, pagi: 0, tengah: null, meja: [], beres: 0, bebas: null, ajar: {}, biji: (Math.random() * 1e9) | 0 });
  const rapikan = K => { const b = baru(); if (!K || typeof K !== 'object' || K.v !== 1) return null; const o = { ...b, ...K }; for (const k of ['stok', 'utang', 'alat', 'cari', 'ajar', 'hari_', 'stat']) o[k] = K[k] && typeof K[k] === 'object' ? { ...b[k], ...K[k] } : b[k]; o.stok = K.stok && typeof K.stok === 'object' ? K.stok : b.stok; for (const k of ['uang', 'hari', 'slot', 'ki', 'sudah']) if (!Number.isFinite(o[k]) || o[k] < 0) o[k] = b[k]; for (const id in o.stok) if (!BARANG[id] || !(o.stok[id] > 0)) delete o.stok[id]; o.ki = Math.min(o.ki, KIRIMAN.length); o.slot = Math.min(3, Math.floor(o.slot)); for (const id of Array.isArray(K.meja) ? K.meja : []) if (BARANG[id]) o.stok[id] = (o.stok[id] || 0) + 1; o.meja = []; o.panggil = K.panggil === 'Bapak' ? 'Bapak' : 'Ibu'; for (const k in o.utang) if (!WARGAK[k] || !(o.utang[k] > 0)) delete o.utang[k]; const t = o.tengah; if (!t || !Array.isArray(t.T) || !t.T.length || !(t.i >= 0) || !t.T.every(q => WARGAK[q.k] && Array.isArray(q.L) && q.L.length && q.L.every(l => BARANG[l.id]))) o.tengah = null; else if (t.beres === t.i) t.i++; if (o.tengah && o.tengah.i >= t.T.length) { o.beres = o.hari * 10 + o.slot; o.tengah = null; } return o; };
  const muatRak = K => K.alat.rak3 ? 15 : K.alat.rak2 ? 12 : 8, macam = K => Object.keys(K.stok).filter(k => K.stok[k] > 0), pembeli = K => 4 + (K.alat.bangku ? 1 : 0) + (K.alat.spanduk ? 1 : 0);
  const biji = (K, x) => acak((K.biji + K.hari * 977 + K.slot * 131 + x * 7) | 0);
  // siapa yang datang dan mau beli apa; sebagian mencari barang yang tidak ada supaya kita tahu apa yang perlu dikulak
  function antrean(K) {
    const r = biji(K, 1), O = Object.keys(WARGAK).filter(k => (k !== 'lila' || K.hari >= 3) && (k !== 'belang' || K.hari >= 2)), T = [], n = pembeli(K), ada = macam(K), sisa = { ...K.stok }; while (T.length < n) { const k = ambil(O, r); if (T.some(t => t.k === k)) continue; const W = WARGAK[k], P = {}, m = 1 + Math.floor(r() * 2.6); let hb = 0; for (let i = 0; i < m; i++) { const suka = W.suka.filter(x => sisa[x] > 0), id = r() < .16 ? ambil(W.suka, r) : suka.length && r() < .8 ? ambil(suka, r) : ada.length ? ambil(ada, r) : ambil(W.suka, r); if (P[id]) continue; const h = harga(id), q = h <= 5500 ? 1 + Math.floor(r() * 3) : h <= 10000 ? 1 + Math.floor(r() * 1.7) : 1; const punya = sisa[id] || 0; if (!punya) { if (hb++ || !i && r() < .5) { continue; } P[id] = 1; continue; } P[id] = Math.min(q, punya); sisa[id] -= P[id]; } if (!Object.keys(P).length) { const id = ambil(ada.length ? ada : W.suka, r); P[id] = 1; if (sisa[id]) sisa[id]--; } const L = Object.entries(P).map(([id, q]) => ({ id, q, ada: Math.min(q, K.stok[id] || 0) })); T.push({ k, L, catat: r() < W.ut, sapa: ambil(W.sapa, r), obrol: r() < .75 ? ambil(W.obrol, r) : '', pamit: ambil(W.pamit, r), r: Math.floor(r() * 1e9) }); }
    // yang punya utang kadang datang melunasi
    for (const t of T) if (K.utang[t.k] && !t.catat && r() < WARGAK[t.k].ly) t.lunas = K.utang[t.k]; return T;
  }
  const total = L => L.reduce((a, q) => a + harga(q.id) * q.q, 0);
  // jual: stok sudah dikurangi saat barang diambil dari rak. ut: bagian yang dicatat sebagai utang
  function jual(K, t, L, ut = 0) { const n = total(L), u = L.reduce((a, q) => a + (harga(q.id) - modal(q.id)) * q.q, 0); ut = Math.min(n, Math.max(0, ut)); if (ut) { K.utang[t.k] = (K.utang[t.k] || 0) + ut; K.hari_.catat += ut; } K.uang += n - ut; K.hari_.jual += n - ut; K.stat.jual += n - ut; K.hari_.untung += u; K.stat.pembeli++; return n; }
  const lunasi = (K, k) => { const n = K.utang[k] || 0; delete K.utang[k]; K.uang += n; K.hari_.lunas += n; return n; };
  const kurangi = (K, id) => { if (!(K.stok[id] > 0)) return false; if (--K.stok[id] <= 0) delete K.stok[id]; return true; }, kembalikan = (K, id) => { K.stok[id] = (K.stok[id] || 0) + 1; };
  // kulakan: true kalau berhasil
  function kulak(K, id, n) { const h = modal(id) * n; if (h > K.uang || !K.stok[id] && macam(K).length >= muatRak(K) || (K.stok[id] || 0) + n > 12) return false; K.uang -= h; K.stok[id] = (K.stok[id] || 0) + n; delete K.cari[id]; return true; }
  const umpan = K => 3 + (K.alat.joran ? 1 : 0);
  function ikan(K, r, jauh = .5) { const L = IKAN.filter(i => (!i.sore || K.slot === 2)), w = i => i.r * (i.h > 15000 ? .55 + jauh : i.benda ? 1.2 - jauh * .6 : 1.25 - jauh * .5); let t = L.reduce((a, i) => a + w(i), 0) * r(); for (const i of L) if ((t -= w(i)) <= 0) return i; return L[0]; }
  const hargaIkan = (i, r) => bulat(i.h * (.85 + r() * .35)), tukangHari = K => TUKANG[(K.hari - 1) % TUKANG.length], upahTukang = (K, t, m) => bulat(t.h * (.45 + .55 * m) * (K.alat.palu ? 1.25 : 1));
  // kiriman
  const minta = K => K.ki < KIRIMAN.length ? KIRIMAN[K.ki] : K.bebas ? { n: K.bebas.n, untuk: K.bebas.untuk, c: [K.bebas.t], l: ['Sampai! Makasih {p}!', 'Aku sayang {P}. Bukan cuma karena ini.'], bebas: 1 } : null;
  function kirim(K, n) { const m = minta(K); if (!m) return 0; n = Math.min(n, K.uang, m.n - K.sudah); if (n <= 0) return 0; K.uang -= n; K.sudah += n; K.hari_.kirim += n; K.stat.kirim += n; return n; }
  const titip = (K, n) => { const m = minta(K); n = m ? Math.max(0, Math.min(n, m.n - K.sudah)) : 0; K.sudah += n; K.stat.kirim += n; return n; };
  const lunasKirim = K => { const m = minta(K); return !!m && K.sudah >= m.n; };
  function majuKirim(K) { if (!lunasKirim(K)) return false; K.sudah = 0; K.buka = 0; if (K.ki < KIRIMAN.length) K.ki++; else K.bebas = null; return true; }
  function bebasBaru(K) { const r = biji(K, 77), b = ambil(BEBAS_K, r); K.nb = (K.nb || 0) + 1; const n = Math.round(b[1] * (1 + Math.min(4, (K.nb - 1) * .3)) / 5000) * 5000; K.bebas = { untuk: b[0], n, t: b[2].replace('{n}', n / 1000) }; }
  // tidur: hari berganti. Kalau modal habis total, warga membantu supaya selalu bisa jalan lagi
  function tidur(K) { K.hari++; K.slot = 0; K.tukang = 0; const o = { telur: 0, bantu: 0 }; K.hari_ = { jual: 0, untung: 0, ikan: 0, tukang: 0, catat: 0, lunas: 0, kirim: 0 }; if (K.alat.ayam && (K.stok.telur || macam(K).length < muatRak(K)) && (K.stok.telur || 0) < 12) { K.stok.telur = (K.stok.telur || 0) + 1; o.telur = 1; } const nilai = macam(K).reduce((a, id) => a + K.stok[id] * modal(id), 0); if (K.uang + nilai < 16000) { K.uang += 20000; o.bantu = 20000; } return o; }
  const isi = (t, K) => t.replace(/\{P\}/g, K.panggil).replace(/\{p\}/g, K.panggil === 'Ibu' ? 'Bu' : 'Pak').replace(/^([a-z])/, c => c.toUpperCase());
  return { WAKTU, modal, harga, baru, rapikan, muatRak, macam, pembeli, biji, antrean, total, jual, lunasi, kurangi, kembalikan, kulak, umpan, ikan, hargaIkan, tukangHari, upahTukang, minta, kirim, titip, lunasKirim, majuKirim, bebasBaru, tidur, isi };
})();
if (typeof module !== 'undefined') module.exports = { AturanK };
