// Tarung dua HP tanpa jeda terasa: tiap HP menjalankan seluruh pertarungan sendiri dan hanya saling mengirim tombol.
// Tombol lawan yang belum sampai ditebak dulu. Kalau tebakannya salah, waktu digulung balik beberapa ketukan lalu diulang.
'use strict';
const GULUNG_MAKS = 10, PENTING = new Set(['sinema', 'sinemaTamat', 'usai', 'rondeUsai', 'ronde', 'mulai']), NETRAL = (100 * 256 + 100) * 1024;
class Gulung {
  // W: Tarung, aku: 0 atau 1, o.kirim(ArrayBuffer), o.acara(e), o.tulis(objek) lewat jalur pasti, o.tunda: jeda tombol sendiri dalam ketukan
  constructor(W, aku, o) { Object.assign(this, { W, aku, o, n: 0, tunda: o.tunda ?? 2, I: [[], []], P: [], S: [], E: [], sid: [], cekL: {}, sah: -1, ack: -1, balik: Infinity, lepasE: 0, no: o.babak || 0, ulang: 0, dalam: 0, jauhKu: 0, jauhDia: 0, nDia: 0, unggul: 0, tunggu: 0, keluar: new Map(), beda: 0 }); for (const s of [0, 1]) for (let t = 0; t < this.tunda; t++) if (s === aku) this.I[s][t] = NETRAL; }
  // tebakan: arah dan tombol yang ditahan dianggap masih sama, tombol sekali tekan dianggap tidak ada
  tebak() { const v = this.I[1 - this.aku][this.sah]; if (v === undefined) return NETRAL; const b = v % 1024; return v - b + (b & TAHAN); }
  // satu ketukan. baca() mengembalikan tombol sendiri yang sudah dipadatkan. Mengembalikan false kalau harus menunggu lawan
  ketuk(baca) {
    if (this.balik < this.n) this.gulung(); if (this.n - this.sah > GULUNG_MAKS) { this.tunggu++; if (this.tunggu % 6 === 1) this.kirim(); this.umumkan(); return false; } this.tunggu = 0;
    const t = this.n + this.tunda, K = this.I[this.aku]; if (K[t] === undefined) K[t] = baca(); this.kirim(); this.jalan(this.n, false); this.n++; this.umumkan(); return true;
  }
  jalan(k, ulang) { const W = this.W, d = 1 - this.aku; this.S[k & 63] = [k, W.salin()]; if (k % 30 === 0) this.sid[k] = W.sidik(); const a = this.I[this.aku][k] ?? NETRAL, b = this.I[d][k] ?? this.tebak(); this.P[k] = b; const M = []; M[this.aku] = urai(a); M[d] = urai(b); W.maju(M); const A = W.A; W.A = []; this.E[k] = A.filter(e => PENTING.has(e.j)); for (const e of A) if (!PENTING.has(e.j)) this.siar(k, e, ulang); }
  // kejadian yang sama tidak diputar dua kali walau ketukannya diulang
  siar(k, e, ulang) { const c = `${e.j}|${e.f ?? ''}|${e.nm || e.jn || e.benda || ''}`, L = this.keluar.get(c) || []; if (ulang && L.some(t => Math.abs(t - k) <= 4)) return; L.push(k); if (L.length > 12) L.shift(); this.keluar.set(c, L); this.o.acara(e, k); }
  gulung() { const r = this.balik; this.balik = Infinity; const s = this.S[r & 63]; if (!s || s[0] !== r) { this.beda++; return; } this.ulang++; this.dalam = Math.max(this.dalam, this.n - r); if (this.o.sebelum) this.o.sebelum(); this.W.pulih(s[1]); for (let k = r; k < this.n; k++) this.jalan(k, true); if (this.o.sesudah) this.o.sesudah(); }
  // kejadian penting baru diumumkan setelah tombol kedua pihak pasti
  umumkan() { const p = Math.min(this.sah, this.n - 1); while (this.lepasE <= p) { const k = this.lepasE++; for (const e of this.E[k] || []) this.o.acara(e, k); delete this.E[k]; if (k % 30 === 0 && this.sid[k] !== undefined) { this.o.tulis({ j: 'cek', b: this.no, t: k, s: this.sid[k] }); this.banding(k); if (this.o.tuan) this.simp = [...(this.simp || []).slice(-5), [k, this.S[k & 63][0] === k ? this.S[k & 63][1] : null]]; } if (k > 400) { delete this.P[k - 400]; delete this.sid[k - 400]; } } }
  kirim() { const K = this.I[this.aku], a = Math.max(0, this.ack + 1), b = K.length, m = Math.min(48, b - a), B = new DataView(new ArrayBuffer(16 + m * 4)); B.setUint8(0, 7); B.setUint8(1, this.no & 255); B.setUint8(2, m); B.setInt8(3, Math.max(-100, Math.min(100, this.n - this.nDia))); B.setUint32(4, a); B.setInt32(8, this.sah); B.setUint32(12, this.n); for (let i = 0; i < m; i++) B.setUint32(16 + i * 4, K[a + i]); this.o.kirim(B.buffer); }
  terima(b) { const B = new DataView(b); if (B.byteLength < 16 || B.getUint8(0) !== 7 || B.getUint8(1) !== (this.no & 255)) return; const m = B.getUint8(2), a = B.getUint32(4), L = this.I[1 - this.aku]; if (B.byteLength < 16 + m * 4) return; this.ack = Math.max(this.ack, B.getInt32(8)); const n = B.getUint32(12); if (n >= this.nDia) { this.nDia = n; this.jauhDia = B.getInt8(3); this.jauhKu = this.n - n; this.unggul += ((this.jauhKu - this.jauhDia) / 2 - this.unggul) * .08; } for (let i = 0; i < m; i++) { const t = a + i; if (t !== this.sah + 1) continue; const v = B.getUint32(16 + i * 4) % 67108864; L[t] = v; this.sah = t; if (t < this.n && this.P[t] !== v) this.balik = Math.min(this.balik, t); } }
  // yang jalannya lebih dulu melambat sedikit, supaya kedua HP selalu di ketukan yang sama
  laju() { return this.unggul > 3 ? .90 : this.unggul > .8 ? .965 : 1; }
  // sidik jari keadaan dibandingkan tiap setengah detik. Kalau berbeda, tuan rumah mengirim keadaannya
  dengar(o) { if (o.b !== this.no) return; if (o.j === 'cek') { this.cekL[o.t] = o.s; this.banding(o.t); } else if (o.j === 'samakan') { const K = this.I[this.aku], h = Math.max(this.n, o.t); for (let k = 0; k < h + this.tunda; k++) if (K[k] === undefined) K[k] = NETRAL; this.W.pulih(o.s); this.n = o.t; this.balik = Infinity; for (let k = o.t; k < h; k++) { this.jalan(k, true); this.n = k + 1; } this.n = h; if (this.o.sesudah) this.o.sesudah(1); } }
  banding(t) { if (this.cekL[t] === undefined || this.lepasE <= t || this.sid[t] === undefined) return; const sama = this.cekL[t] === this.sid[t]; delete this.cekL[t]; if (sama) return; this.beda++; if (this.o.tuan && (this.tSama ?? -999) < t - 90) { const s = (this.simp || []).find(q => q[0] === t); if (s && s[1]) { this.tSama = t; this.o.tulis({ j: 'samakan', b: this.no, t, s: s[1] }); } } }
}
if (typeof module !== 'undefined') module.exports = { Gulung, NETRAL };
