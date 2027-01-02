// Hitungan Jalan Gelap, tanpa layar: curiga, uang panas dan pencuciannya, kebun, barang tiruan, hukuman, hari di dalam sel, catatan kriminal, dan dampaknya ke kota. Menambal W.
'use strict';
Object.assign(STEMPEL, { borgol: ['Gelang besi', 'Pernah ditangkap polisi.'], gelap6: ['Semua sudah dicoba', 'Mencoba semua pekerjaan gelap. Semuanya disesali.'], lolos: ['Lari dulu, menyesal nanti', 'Lolos dari kejaran polisi.'], tobat: ['Jalan pulang', 'Membantu polisi menangkap Bang Licin.'], serah: ['Mengaku', 'Menyerahkan diri ke kantor polisi.'], sendok: ['Salah arah', 'Menggali terowongan sampai kantin polisi.'] });
const baruGelap = () => ({ kenal: 0, sms: 0, curiga: 0, panas: 0, catatan: 0, aksi: {}, hr: {}, aH: -1, alat: {}, pot: [0, 0, 0, 0, 0, 0], daun: 0, palsu: 0, sidak: 0, segel: 0, rusak: 0, rusakK: [], dosa: 0, percaya: 0, skck: 0, sel: 0, selT: 0, gali: 0, kunjung: 0, kurirH: 0, rumahH: 0, rumah: null, cuciH: 0, cuciT: 0, inf: 0, infH: 0, pergi: 0, koran: [], bawa: 0, kabur: 0, niat: 0 });
{ const o = {}; for (const k of ['baru', 'muat', 'tidur', 'pagi', 'arus', 'jual', 'otomatis', 'lowongan', 'jagaOto', 'kejutanUsai']) o[k] = W[k]; const jp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  Object.defineProperty(W, 'X', { get() { return this.S.gelap; }, configurable: true });
  Object.assign(W, {
    baru(a) { o.baru.call(this, a); this.S.gelap = baruGelap(); return this.S; },
    muat() { const s = o.muat.call(this); if (!s) return null; const d = baruGelap(), g = s.gelap = { ...d, ...s.gelap }; if (g.bawa) { g.bawa = 0; g.percaya--; g.curiga = jp(g.curiga + 10, 0, 100); } if (g.kabur) { g.kabur = 0; g.curiga = Math.max(g.curiga, 70); } return s; },
    acakR(a, b) { return a + (b - a) * this.acak(); }, acakRb(a, b) { return Math.round(this.acakR(a, b) / 1000) * 1000; },
    // ---------------------------------------------------------------- curiga dan uang panas
    curiga(n) { const g = this.X, a = this.tkC(); g.curiga = jp(g.curiga + n, 0, 100); const b = this.tkC(); if (a !== b) this.siar('curiga', b - a); return g.curiga; },
    tkC() { const c = this.S.gelap ? this.S.gelap.curiga : 0; let n = 0; TINGKAT_C.forEach((q, i) => { if (c >= q[0]) n = i; }); return n; },
    panas(n) { const g = this.X; g.panas = Math.max(0, Math.round(g.panas + n)); this.siar('panas', n); },
    // uang panas dicuci lewat laci kasir: paling banyak 60% dari penjualan hari ini, dipotong seperempat
    batasCuci() { const g = this.X; return Math.max(0, Math.floor(Math.min(g.panas, this.S.H.jual * .6 - g.cuciH) / 1000) * 1000); },
    cuci(n) { const g = this.X; n = Math.min(n, this.batasCuci()); if (n < 1000) return 0; const b = Math.round(n * .75 / 500) * 500; g.panas -= n; g.cuciH += n; g.cuciT += b; this.uang(b); this.curiga(n / 1e5 * 1.6); return b; },
    // satu perbuatan selesai. saksi: ada yang melihat atau gagal
    lakukan(id, u = 0, saksi = 0) { const g = this.X; g.aksi[id] = (g.aksi[id] || 0) + 1; g.hr[id] = (g.hr[id] || 0) + 1; g.aH = this.S.hari; if (u) this.panas(u); this.curiga(saksi ? GELAP[id].cr * saksi : 2); const K = KORAN_G[id]; if (K && this.acak() < .55 && !g.koran.length) g.koran.push(K[Math.floor(this.acak() * K.length)]); if (Object.keys(GELAP).every(k => g.aksi[k])) this.cap('gelap6'); },
    rusakTambah(n) { this.X.rusak = jp(this.X.rusak + n, 0, 12); },
    bisaGelap(id) { const S = this.S, g = S.gelap, j = S.jam; if (id === 'begal') return j >= 20 || j < 5 ? (g.hr.begal || 0) >= 3 ? 'habis' : 'ya' : 'nanti'; if (id === 'copet') return (g.hr.copet || 0) >= 6 ? 'habis' : 'ya'; if (id === 'kurir') return g.kurirH === S.hari ? 'habis' : j >= 18 && j < 23 ? 'ya' : 'nanti'; if (id === 'bobol') return g.rumahH === S.hari && !g.rumah ? 'habis' : j >= 20 ? 'ya' : 'nanti'; if (id === 'palsu') return g.palsu > 0 ? 'jalan' : 'ya'; return 'ya'; },
    beliAlat(id) { const g = this.X, q = ALAT_G[id]; if (g.alat[id] || g.panas < q.h) return false; this.panas(-q.h); g.alat[id] = 1; return true; },
    // ---------------------------------------------------------------- kebun
    tanam(i) { const g = this.X; if (g.pot[i]) return 'isi'; if (g.panas >= HARGA_G.bibit) this.panas(-HARGA_G.bibit); else if (this.S.uang >= HARGA_G.bibit) this.uang(-HARGA_G.bibit); else return 'uang'; g.pot[i] = { u: 0, s: this.S.hari, l: 0 }; this.lakukan('kebun'); return 'ya'; },
    siram(i) { const p = this.X.pot[i]; if (!p || p.s === this.S.hari || p.u >= 3) return false; p.s = this.S.hari; return true; },
    panen(i) { const g = this.X, p = g.pot[i]; if (!p || p.u < 3) return 0; const n = p.l ? 1 : 2; g.pot[i] = 0; g.daun += n; return n; },
    jualDaun() { const g = this.X, n = g.daun, u = n * HARGA_G.daun / 2; if (!n) return 0; g.daun = 0; this.panas(u); this.rusakTambah(n * .2); return u; },
    isiPot() { return this.X.pot.filter(Boolean).length; },
    // ---------------------------------------------------------------- barang tiruan
    beliPalsu() { const g = this.X; if (g.palsu > 0) return false; if (g.panas >= HARGA_G.palsu) this.panas(-HARGA_G.palsu); else if (this.S.uang >= HARGA_G.palsu) this.uang(-HARGA_G.palsu); else return false; g.palsu = 3; this.lakukan('palsu'); return true; },
    jual(k, q = {}) { const g = this.X, t = o.jual.call(this, k, q); if (g.palsu > 0) { this.panas(Math.round(t * .35 / 500) * 500); if (this.acak() < .10) { this.nilai(1); this.nilai(1); this.siar('gatal'); } } return t; },
    arus() { const S = this.S, g = S.gelap; if (g.segel === S.hari) return 0; let a = o.arus.call(this); if (g.skck >= S.hari) a *= .78; if (S.jam >= 18) a *= 1 - Math.min(.36, g.rusak * .045); return a; },
    jagaOto() { return this.S.gelap.segel !== this.S.hari && o.jagaOto.call(this); },
    otomatis(ada) { const g = this.X; if (g.rusak >= 5 && this.acak() < .18) { this.nilai(2.4); return { kosong: 1 }; } return o.otomatis.call(this, ada); },
    // kerja yang butuh kepercayaan menolak orang yang baru keluar dari sel
    lowongan() { const S = this.S, L = o.lowongan.call(this); if (S.gelap.skck >= S.hari) for (const q of L) if (['laundry', 'paket', 'angkat'].includes(q.id) && q.st === 'buka') q.st = 'skck'; return L; },
    kejutanUsai(id, m) { o.kejutanUsai.call(this, id, m); const g = this.X; if (g.curiga) this.curiga(-3); if (g.dosa) g.dosa = Math.max(0, g.dosa - .5); },
    // ---------------------------------------------------------------- ditangkap dan disidang
    // T daftar perbuatan, c.akui 0 diam, 1 mengaku, 2 menyangkal; c.ahli pakai pengacara; c.serah menyerahkan diri
    hukuman(T, c = {}) { const g = this.X, L = [...new Set(T)], b = L.reduce((a, t) => a + (GELAP[t] ? GELAP[t].berat : { suap: 1, lari: 1, lama: 2, panas: 1 }[t] || 1), 0); let h = .7 + b * .42 + Math.min(3, g.catatan) * .6; if (c.akui === 1) h -= .8; if (c.akui === 2) h += c.lolos ? 0 : 1; if (c.ahli) h *= .55; if (c.serah) h *= .4; return { b, hari: jp(Math.round(h), 1, 6), denda: Math.round((40000 + b * 35000) * (1 + .25 * g.catatan) * (c.serah ? .4 : 1) / 5000) * 5000 }; },
    biayaAhli() { return 250000 + 100000 * Math.min(3, this.X.catatan); },
    masukSel(H, serah = 0) { const S = this.S, g = S.gelap; g.sita = g.panas; g.panas = 0; g.daun = 0; g.bawa = 0; g.niat = 0; g.kabur = 0; g.palsu = 0; g.sel = g.selT = H.hari; g.gali = 0; g.hr = {}; this.uang(-Math.min(Math.max(0, S.uang), H.denda)); g.catatan += serah ? 0 : 1; g.curiga = serah ? 0 : 12; g.skck = S.hari + H.hari + (serah ? 1 : 3); S.rep = Math.max(.6, S.rep - (serah ? .15 : .25 + H.b * .06)); for (const w in S.warga) if (w !== 'gita') S.warga[w].h = Math.max(0, S.warga[w].h - (serah ? .1 : .5)); this.cap(serah ? 'serah' : 'borgol'); if (!serah) { g.koran = KORAN_G.tangkap.slice(); this.chat(GITA_SEL[Math.min(GITA_SEL.length, g.catatan) - 1]); } },
    // satu hari di dalam sel: toko jalan sendiri kalau ada karyawan
    hariSel() { const S = this.S, g = S.gelap; S.pingsan = 0; for (let j = S.jam; j < 21; j += .5) { S.jam = j; if (S.kar && !S.libur) { let n = this.arus() * .5 * .6; while (n > 0) { if (this.acak() < n) this.otomatis(); n--; } } for (const q of S.kirim.slice()) if (S.hari > q.hari || S.hari === q.hari && j >= q.jam) { S.kirim.splice(S.kirim.indexOf(q), 1); for (const k in q.b) S.gudang[k] = (S.gudang[k] || 0) + q.b[k]; } } S.jam = 21; if (S.telatI) S.tenggat = Math.max(S.tenggat, S.hari + 1); // di dalam sel, terlambat cukup dihitung sekali
      const R = this.tidur(0); g.sel = Math.max(0, g.sel - 1); R.sel = g.sel; return R; },
    // ---------------------------------------------------------------- pergantian hari
    pagi() { o.pagi.call(this); const S = this.S, g = S.gelap; if (!g) return; const diam = g.aH !== S.hari - 1; g.curiga = jp(g.curiga - (diam ? 9 : 4), 0, 100); g.rusak = jp(g.rusak - (diam ? .7 : .25), 0, 12); g.hr = {}; g.cuciH = 0; g.rumah = null; for (let i = 0; i < 6; i++) { const p = g.pot[i]; if (!p) continue; if (p.s >= S.hari - 1) p.u = Math.min(3, p.u + 1); else if (p.u < 3 && ++p.l >= 2) g.pot[i] = 0; } const n = this.isiPot(); if (n && this.acak() < n * .022 * (1 + g.curiga / 45)) { g.pot = [0, 0, 0, 0, 0, 0]; this.curiga(20); g.koran.push(KORAN_G.grebek[0]); } if (g.palsu > 0) { g.palsu--; if (this.acak() < .30 + g.curiga * .003) g.sidak = S.hari * 100 + 10 + Math.floor(this.acak() * 6); } },
    tidur(p) { const S = this.S, g = S.gelap, mimpi = g.dosa >= 1; if (p && g.bawa) { g.bawa = 0; g.percaya--; this.curiga(15); g.koran.push('Koper misterius ditemukan di klinik, dipeluk orang pingsan. Polisi sedang menebak pemiliknya.'); } const kp = !p && g.bawa; if (kp) { g.bawa = 0; g.percaya--; } const R = o.tidur.call(this, p); if (kp) R.koper = 1; if (mimpi && !g.sel) { const k = Math.min(28, Math.round(g.dosa * 6)); S.tenaga = Math.max(40, S.tenaga - k); R.mimpi = [MIMPI[S.hari % MIMPI.length], k]; g.dosa = Math.max(0, g.dosa - 1); } return R; },
    // jalan pulang: jadi informan
    tobat() { const g = this.X; g.niat = 0; g.inf = 3; g.pergi = this.S.hari + 12; g.curiga = 0; g.catatan = Math.max(0, g.catatan - 1); g.skck = 0; g.pot = [0, 0, 0, 0, 0, 0]; g.daun = 0; g.palsu = 0; g.dosa = 0; g.rusak = Math.max(0, g.rusak - 5); this.uang(750000, 'kerja'); this.S.rep = Math.min(5, this.S.rep + .5); for (const w in this.S.warga) this.tambahHati(w, .6); this.cap('tobat'); g.koran = ['<b>BANG LICIN TERTANGKAP.</b> Seorang warga membantu polisi. Namanya dirahasiakan, tapi semua orang sudah menebak.']; },
    licinAda() { const g = this.X; return g.inf < 3 || this.S.hari >= g.pergi; },
  });
}
if (typeof module !== 'undefined') module.exports = { baruGelap };
