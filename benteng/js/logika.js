'use strict';
// Logika Benteng Arkana: ekonomi, warga, bangunan, pasukan, pertempuran, AI musuh, sihir kapten.
// Pihak 0 = kamu, pihak 1 = istana lawan. Simulasi berjalan dengan langkah tetap DT.

const DT = 0.05;
const RADIUS_WILAYAH = 100;
const PAJAK = [
  { nama: 'Bagi hadiah', emas: -0.6, semangat: 12 },
  { nama: 'Tanpa pajak', emas: 0, semangat: 4 },
  { nama: 'Rendah', emas: 1.0, semangat: -4 },
  { nama: 'Sedang', emas: 1.8, semangat: -12 },
  { nama: 'Tinggi', emas: 2.8, semangat: -24 },
];
const RANSUM = [
  { nama: 'Tanpa jatah', makan: 0, semangat: -35 },
  { nama: 'Hemat', makan: 0.25, semangat: -8 },
  { nama: 'Normal', makan: 0.45, semangat: 0 },
  { nama: 'Berlimpah', makan: 0.8, semangat: 12 },
];
const HARGA_DAGANG = { pangan: [1.0, 2.0], besi: [1.6, 3.2], mana: [2.4, 4.8] }; // [jual, beli] emas per unit

function bacaSimpanan() {
  try { return JSON.parse(localStorage.getItem('bentengArkana.v1')) || { menang: [] }; } catch (e) { return { menang: [] }; }
}
function tulisSimpanan(S) { try { localStorage.setItem('bentengArkana.v1', JSON.stringify(S)); } catch (e) { /* abaikan */ } }

// ---------------------------------------------------------------------------
// Buat game baru
// ---------------------------------------------------------------------------
function buatGame(levelIdx, simpanan) {
  const lv = KAMPANYE[levelIdx], I = istanaById(lv.istana);
  const P = buatPeta(lv);
  const G = {
    P, lv, levelIdx, I, waktu: 0, f0: 0.1, kecepatan: 1,
    res: { emas: 340, besi: 90, mana: 50, pangan: 150 },
    warga: 14, pajak: 2, ransum: 2, semangat: 0, rinci: {}, tumbuhT: 0, perginya: 0,
    bangunan: [], peta: new Map(), unit: [], proj: [], efek: [], zona: [], pesan: [],
    id: 1, rnd: acak(lv.seed * 31 + 7),
    musuh: { kekuatan: 20, berikut: lv.mulai || 99999, gelombang: 0, sihirCd: 25, garnisunT: 0, malamTerakhir: -1 },
    sihir: { api_hitam: 0 }, sihirKu: ['api_hitam'],
    terbuka: [], status: 'main', tembokBerubah: true, diserangT: -99, kaptenMatiT: -1,
    statistik: { bunuh: 0, hilang: 0, bangun: 0 },
  };
  // Cermin Jiwa: sihir & pasukan khas dari kapten yang sudah dikalahkan
  for (const id of (simpanan.menang || [])) {
    const s = SIHIR_ISTANA[id]; if (s && !G.sihirKu.includes(s)) { G.sihirKu.push(s); G.sihir[s] = 0; }
    const Ix = istanaById(id); if (Ix) for (const p of Ix.pasukan) G.terbuka.push(p.id);
  }
  G.hari = () => G.f0 + G.waktu / PANJANG_HARI;
  // pangkalanmu
  const [ki, kj] = selKe(P.kita[0], P.kita[1]);
  G.istanaKita = taruhBangunan(G, 'istana', ki - 2, kj - 2, 0, true);
  for (const [di, dj, t] of [[-6, -1, 'rumah'], [5, -1, 'rumah'], [-7, 4, 'ladang'], [5, 4, 'rumah']]) {
    const b = taruhBangunan(G, t, ki + di, kj + dj, 0, true);
    if (b && t === 'rumah') b.varian = (di + dj) & 3;
  }
  const [kx, kz] = [G.istanaKita.x, G.istanaKita.z];
  for (let n = 0; n < 6; n++) buatUnit(G, 'milisi', 0, kx - 8 + (n % 3) * 2.2, kz + 13 + Math.floor(n / 3) * 2.2);
  for (let n = 0; n < 4; n++) buatUnit(G, 'pemanah', 0, kx + 4 + (n % 2) * 2.2, kz + 13 + Math.floor(n / 2) * 2.2);
  G.kapten = buatUnit(G, 'kapten', 0, kx, kz + 11);
  // istana lawan
  bangunIstanaMusuh(G);
  pesan(G, `${lv.judul}: ${lv.cerita}`, 'info', 9);
  return G;
}

function pesan(G, teks, jenis = 'info', lama = 5) { G.pesan.push({ teks, jenis, t: G.waktu, lama, id: G.id++ }); if (G.pesan.length > 6) G.pesan.shift(); }

// ---------------------------------------------------------------------------
// Bangunan
// ---------------------------------------------------------------------------
const bangunanDi = (G, i, j) => { if (!dalamGrid(i, j)) return null; const id = G.P.isi[idx(i, j)]; return id ? G.peta.get(id) : null; };
function pusatBangunan(i, j, uk) { const [x, z] = pusatSel(i, j); return [x + (uk - 1) * SEL / 2, z + (uk - 1) * SEL / 2]; }
function jarakKeBangunan(b, x, z) {
  const h = b.uk * SEL / 2;
  return Math.hypot(Math.max(0, Math.abs(x - b.x) - h), Math.max(0, Math.abs(z - b.z) - h));
}
function cekBangun(G, tipe, i, j, sisi = 0) {
  const D = BANGUNAN[tipe], P = G.P;
  for (let dj = 0; dj < D.uk; dj++) for (let di = 0; di < D.uk; di++) {
    const a = i + di, b = j + dj;
    if (!dalamGrid(a, b)) return 'Di luar peta';
    const k = idx(a, b), t = P.jenis[k];
    if (P.isi[k]) return 'Sudah ada bangunan';
    if (D.syarat !== undefined) { if (t !== D.syarat) return D.syarat === J_BESI ? 'Harus di atas batu besi' : 'Harus di atas kristal mana'; }
    else if (t !== J_RUMPUT) return t === J_HUTAN ? 'Ada hutan' : t === J_BESI || t === J_MANA ? 'Itu tempat tambang/sumur' : t === J_AIR || t === J_DANGKAL ? 'Ada air' : 'Tanah terlalu curam';
  }
  if (sisi === 0) {
    const [x, z] = pusatBangunan(i, j, D.uk);
    if (Math.hypot(x - G.istanaKita.x, z - G.istanaKita.z) > RADIUS_WILAYAH) return 'Di luar wilayahmu';
    // jangan menimpa pasukan musuh
  }
  return '';
}
function cukup(G, biaya) { for (const k in biaya) if ((G.res[k] || 0) < biaya[k]) return false; return true; }
function bayar(G, biaya, f = 1) { for (const k in biaya) G.res[k] -= biaya[k] * f; }

function taruhBangunan(G, tipe, i, j, sisi, langsung = false, tema) {
  const D = BANGUNAN[tipe], P = G.P;
  let y = -99;
  for (let dj = 0; dj < D.uk; dj++) for (let di = 0; di < D.uk; di++) y = Math.max(y, P.hSel[idx(i + di, j + dj)]);
  const [x, z] = pusatBangunan(i, j, D.uk);
  const b = {
    id: G.id++, tipe, sisi, i, j, uk: D.uk, x, z, y, D, hpMax: D.hp, hp: langsung ? D.hp : D.hp * 0.25, prog: langsung ? 1 : 0,
    antre: [], latihT: 0, cd: G.rnd() * 2, nonaktif: 0, pekerja: 0, yaw: 0, tema: tema || (sisi === 0 ? 'payung' : G.lv.tembok),
    diserangT: -99, varian: (G.id * 7) % 4, tangga: 0,
  };
  for (let dj = 0; dj < D.uk; dj++) for (let di = 0; di < D.uk; di++) P.isi[idx(i + di, j + dj)] = b.id;
  G.bangunan.push(b); G.peta.set(b.id, b);
  if (tipe === 'tembok' || SAMBUNG_TEMBOK[tipe]) G.tembokBerubah = true;
  if (tipe === 'gerbang') aturArahGerbang(G, b);
  // dorong pasukan yang tertindih
  for (const u of G.unit) if (!u.st.terbang && jarakKeBangunan(b, u.x, u.z) === 0) dorongKeluar(G, u);
  return b;
}
function aturArahGerbang(G, b) {
  const t = n => n && (n.tipe === 'tembok' || n.tipe === 'menara' || n.tipe === 'railgunM');
  const kx = t(bangunanDi(G, b.i - 1, b.j)) || t(bangunanDi(G, b.i + 1, b.j));
  const kz = t(bangunanDi(G, b.i, b.j - 1)) || t(bangunanDi(G, b.i, b.j + 1));
  b.yaw = kz && !kx ? Math.PI / 2 : 0;
}
function hapusBangunan(G, b) {
  const P = G.P;
  for (let dj = 0; dj < b.uk; dj++) for (let di = 0; di < b.uk; di++) if (P.isi[idx(b.i + di, b.j + dj)] === b.id) P.isi[idx(b.i + di, b.j + dj)] = 0;
  b.mati = true;
  G.peta.delete(b.id);
  G.bangunan.splice(G.bangunan.indexOf(b), 1);
  if (b.tipe === 'tembok' || SAMBUNG_TEMBOK[b.tipe]) G.tembokBerubah = true;
  for (const g of G.bangunan) if (g.tipe === 'gerbang') aturArahGerbang(G, g);
}
function bangunPemain(G, tipe, i, j) {
  const D = BANGUNAN[tipe];
  const alasan = cekBangun(G, tipe, i, j, 0);
  if (alasan) return alasan;
  if (!cukup(G, D.biaya)) return 'Sumber daya kurang';
  bayar(G, D.biaya);
  taruhBangunan(G, tipe, i, j, 0, false);
  G.statistik.bangun++;
  return '';
}
// sel-sel garis tembok dari (i0,j0) ke (i1,j1), lurus atau diagonal 45 derajat
function selGaris(i0, j0, i1, j1) {
  const out = [], di = i1 - i0, dj = j1 - j0, n = Math.max(Math.abs(di), Math.abs(dj));
  for (let s = 0; s <= n; s++) out.push([Math.round(i0 + di * s / Math.max(1, n)), Math.round(j0 + dj * s / Math.max(1, n))]);
  // jadikan bersambung 4 arah supaya tembok tidak bolong
  const hasil = [out[0]];
  for (let k = 1; k < out.length; k++) {
    const [a, b] = hasil[hasil.length - 1], [c, d] = out[k];
    if (a !== c && b !== d) hasil.push([c, b]);
    hasil.push([c, d]);
  }
  return hasil;
}
function bangunGaris(G, tipe, i0, j0, i1, j1) {
  const D = BANGUNAN[tipe];
  let n = 0, alasanAkhir = '';
  for (const [i, j] of selGaris(i0, j0, i1, j1)) {
    if (cekBangun(G, tipe, i, j, 0)) continue;
    if (!cukup(G, D.biaya)) { alasanAkhir = 'Sumber daya habis'; break; }
    bayar(G, D.biaya); taruhBangunan(G, tipe, i, j, 0, false); n++;
  }
  return { n, alasan: alasanAkhir };
}
function bongkar(G, b) {
  if (b.tipe === 'istana' || b.sisi !== 0) return;
  bayar(G, b.D.biaya, -0.5 * b.prog);
  efek(G, 'debu', b.x, b.y + 1, b.z, { r: b.uk * 2.5 });
  hapusBangunan(G, b);
}
function biayaPerbaiki(b) { const f = (1 - b.hp / b.hpMax) * 0.5; const c = {}; for (const k in b.D.biaya) c[k] = Math.ceil(b.D.biaya[k] * f); if (b.tipe === 'istana') c.emas = Math.ceil((1 - b.hp / b.hpMax) * 120); return c; }
function perbaiki(G, b) {
  const c = biayaPerbaiki(b);
  if (!cukup(G, c)) return 'Sumber daya kurang';
  bayar(G, c); b.hp = b.hpMax; efek(G, 'sembuh', b.x, b.y + 2, b.z, { r: b.uk * 2.5 });
  return '';
}

// ---------------------------------------------------------------------------
// Istana lawan (tata letak siap pakai)
// ---------------------------------------------------------------------------
function bangunIstanaMusuh(G) {
  const P = G.P, [ci, cj] = selKe(P.musuh[0], P.musuh[1]), R = 8;
  const bersih = (i, j) => { if (dalamGrid(i, j)) { const k = idx(i, j); if (P.jenis[k] !== J_BESI && P.jenis[k] !== J_MANA) P.jenis[k] = J_RUMPUT; } };
  const taruh = (t, i, j) => {
    const D = BANGUNAN[t];
    for (let dj = 0; dj < D.uk; dj++) for (let di = 0; di < D.uk; di++) { if (!dalamGrid(i + di, j + dj) || P.isi[idx(i + di, j + dj)]) return null; bersih(i + di, j + dj); }
    return taruhBangunan(G, t, i, j, 1, true);
  };
  G.istanaMusuh = taruh('istana', ci - 2, cj - 2);
  for (let k = -R; k <= R; k++) {
    for (const [i, j] of [[ci + k, cj - R], [ci + k, cj + R], [ci - R, cj + k], [ci + R, cj + k]]) {
      if (j === cj + R && Math.abs(k) <= 0) continue;
      if (Math.abs(i - ci) >= R - 1 && Math.abs(j - cj) >= R - 1) continue; // sudut: menara
      taruh('tembok', i, j);
    }
  }
  taruh('gerbang', ci, cj + R);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) taruh('menara', sx < 0 ? ci - R : ci + R - 1, sz < 0 ? cj - R : cj + R - 1);
  const lvl = G.levelIdx;
  taruh('barak', ci - 6, cj + 2); taruh('akademi', ci + 4, cj + 2); taruh('rumah', ci - 6, cj - 6); taruh('rumah', ci + 5, cj - 6);
  if (lvl >= 1) taruh('bengkel', ci - 1, cj - 7);
  if (G.lv.istana === 'kaca' || lvl >= 4) taruh('kubah', ci + 4, cj - 3);
  if (lvl >= 3) { taruh('menara', ci - 4, cj + R + 3); taruh('menara', ci + 3, cj + R + 3); }
  if (lvl >= 4) taruh('railgunM', ci - 5, cj - 2);
  if (G.lv.istana === 'akar') { for (let k = -4; k <= 4; k++) if (Math.abs(k) > 1) taruh('tembok', ci + k, cj + R + 5); }
  for (const b of G.bangunan) if (b.sisi === 1 && b.tipe !== 'istana') { b.hpMax *= 1 + lvl * 0.12; b.hp = b.hpMax; }
  G.istanaMusuh.hpMax = G.istanaMusuh.hp = 4000 + lvl * 700;
  // kapten & penjaga
  const K = G.I.kapten;
  G.kaptenMusuh = buatUnit(G, 'kaptenMusuh', 1, G.istanaMusuh.x, G.istanaMusuh.z + 11);
  G.kaptenMusuh.pos = [G.kaptenMusuh.x, G.kaptenMusuh.z];
  const pool = Object.keys(G.lv.pola);
  for (let n = 0; n < G.lv.garnisun; n++) {
    const id = pool[n % pool.length]; if (KHUSUS[id] && KHUSUS[id].tanpaSerang) continue;
    const a = n / G.lv.garnisun * Math.PI * 2;
    const u = buatUnit(G, id, 1, G.istanaMusuh.x + Math.cos(a) * 14, G.istanaMusuh.z + Math.sin(a) * 14);
    u.jaga = true; u.pos = [u.x, u.z];
  }
  G.kaptenMusuhData = K;
}

// ---------------------------------------------------------------------------
// Pasukan
// ---------------------------------------------------------------------------
function buatUnit(G, jenis, sisi, x, z, opsi = {}) {
  let st;
  if (jenis === 'kapten') st = statKapten();
  else if (jenis === 'kaptenMusuh') {
    const gayaK = { Ekonom: [3, 4, 3], Bertahan: [3, 5, 1], Agresif: [5, 4, 1], Penyusup: [5, 3, 1], Pengepung: [4, 5, 2], Seimbang: [4, 4, 2] }[G.I.kapten.sifat] || [4, 4, 1];
    st = { id: 'kaptenMusuh', nama: G.I.kapten.nama, hp: 1300 + G.levelIdx * 250, dmg: [0, 18, 26, 32, 40, 50][gayaK[0]], cd: 1.1, jarak: [0, 2.2, 14, 20][gayaK[2]], cepat: 4.5, jauh: gayaK[2] > 1, tag: ['zirah'], K: { tag: ['zirah'], proj: 'bolt' }, terbang: false, besar: false };
  } else st = statPasukan(jenis);
  const y = G.P.tinggi(x, z);
  const u = {
    id: G.id++, jenis, sisi, x, z, y, yaw: sisi ? 0 : Math.PI, hp: st.hp, st, cd: G.rnd() * st.cd, target: null,
    jalur: null, ji: 0, mode: 'diam', pos: [x, z], gerak: 0, fase: G.rnd() * 6.28, lambat: 0, akar: 0, buff: {}, panggilCd: 6,
    umur: st.K && st.K.umur ? st.K.umur : 0, cariCd: G.rnd() * 0.4, macet: 0, serangT: -99, kapten: jenis === 'kapten' || jenis === 'kaptenMusuh', ofs: [0, 0],
    terbangY: st.terbang ? 7 + G.rnd() * 2 : 0, ...opsi,
  };
  if (u.st.terbang) u.y += u.terbangY;
  G.unit.push(u);
  return u;
}
function dorongKeluar(G, u) {
  const [i0, j0] = selKe(u.x, u.z);
  for (let r = 1; r < 8; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
    if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
    const i = i0 + di, j = j0 + dj;
    if (!dalamGrid(i, j) || tertutup(G, u, i, j)) continue;
    [u.x, u.z] = pusatSel(i, j); return;
  }
}
// apakah sel tertutup untuk pasukan u (bukan terbang)
function tertutup(G, u, i, j) {
  if (!dalamGrid(i, j)) return true;
  const k = idx(i, j), t = G.P.jenis[k];
  if (t === J_AIR || t === J_GUNUNG) return true;
  const id = G.P.isi[k];
  if (!id) return false;
  const b = G.peta.get(id);
  if (!b) return false;
  if (b.sisi === u.sisi) return b.tipe !== 'gerbang';
  return !(b.tangga && b.tangga === u.sisi + 1);
}
// fungsi biaya untuk A*; dobrak = boleh lewat bangunan musuh (dengan biaya)
function fungsiBiaya(G, sisi, dobrak) {
  const P = G.P;
  return k => {
    const t = P.jenis[k];
    if (t === J_AIR || t === J_GUNUNG) return Infinity;
    const id = P.isi[k];
    if (id) {
      const b = G.peta.get(id);
      if (b) {
        if (b.sisi === sisi) return b.tipe === 'gerbang' ? 1 : Infinity;
        if (b.tangga === sisi + 1) return 2;
        return dobrak ? 3 + b.hp / 70 : Infinity;
      }
    }
    return t === J_DANGKAL ? 2.2 : t === J_HUTAN ? 1.3 : 1;
  };
}
function cariJalan(G, sisi, x0, z0, x1, z1, dobrak) {
  const [si, sj] = selKe(x0, z0), [ti, tj] = selKe(x1, z1);
  const f = fungsiBiaya(G, sisi, dobrak);
  const j = rapikanJalur(aBintang(jepit(si, 0, NG - 1), jepit(sj, 0, NG - 1), jepit(ti, 0, NG - 1), jepit(tj, 0, NG - 1), f), f);
  const out = j.map(k => pusatSel(k % NG, (k / NG) | 0));
  if (out.length) out[out.length - 1] = [x1, z1];
  return out;
}

// perintah dari pemain
function perintahGerak(G, daftar, x, z, serbu = false) {
  daftar = daftar.filter(u => u.hp > 0 && u.sisi === 0);
  if (!daftar.length) return;
  const cx = daftar.reduce((s, u) => s + u.x, 0) / daftar.length, cz = daftar.reduce((s, u) => s + u.z, 0) / daftar.length;
  const darat = daftar.filter(u => !u.st.terbang);
  const jalur = darat.length ? cariJalan(G, 0, cx, cz, x, z, serbu) : [[x, z]];
  const n = daftar.length, kol = Math.ceil(Math.sqrt(n));
  const arah = Math.atan2(x - cx, z - cz);
  daftar.forEach((u, k) => {
    const a = (k % kol) - (kol - 1) / 2, b = Math.floor(k / kol);
    const ox = a * 2.4, oz = -b * 2.4;
    u.ofs = [Math.cos(arah) * ox + Math.sin(arah) * oz, -Math.sin(arah) * ox + Math.cos(arah) * oz];
    u.jalur = u.st.terbang ? [[x, z]] : jalur; u.ji = 0; u.mode = serbu ? 'serbu' : 'gerak'; u.target = null; u.tujuan = [x, z]; u.macet = 0; u.tujuanAkhir = serbu;
    u.pos = [x + u.ofs[0], z + u.ofs[1]];
  });
}
function perintahSerang(G, daftar, sasaran) {
  daftar = daftar.filter(u => u.hp > 0 && u.sisi === 0 && !u.st.K.tanpaSerang);
  for (const u of daftar) {
    u.mode = 'serang'; u.target = sasaran; u.sasaranUtama = sasaran; u.jalur = null; u.jalurUntuk = -1; u.macet = 0; u.sasaranHalang = false;
  }
  const menara = daftar.filter(u => u.st.K.kepung);
  if (menara.length && sasaran.tipe) perintahGerak(G, menara, sasaran.x, sasaran.z + 6, true);
}

function rekrut(G, b, id) {
  const D = dataPasukan(id);
  if (!b.D.rekrut || b.prog < 1) return 'Bangunan belum siap';
  if (!cukup(G, D.biaya)) return 'Sumber daya kurang';
  if (G.warga < 1) return 'Tidak ada warga untuk dilatih';
  if (b.antre.length >= 8) return 'Antrean penuh';
  bayar(G, D.biaya); G.warga -= 1;
  b.antre.push(id);
  return '';
}

// ---------------------------------------------------------------------------
// Efek visual & zona sihir
// ---------------------------------------------------------------------------
function efek(G, jenis, x, y, z, o = {}) {
  G.efek.push({ jenis, x, y, z, t: 0, umur: o.umur || ({ ledak: 0.7, cincin: 0.8, sembuh: 1.0, debu: 1.2, petir: 0.35, sinar: 0.18, kilat: 0.25, kabut: 12, pilar: 1.6 }[jenis] || 0.8), ...o });
}

// ---------------------------------------------------------------------------
// Kerusakan
// ---------------------------------------------------------------------------
function dilindungiKubah(G, b) {
  for (const k of G.bangunan) if (k.tipe === 'kubah' && k.sisi === b.sisi && k.prog >= 1 && !k.nonaktif && Math.hypot(k.x - b.x, k.z - b.z) < k.D.kubah) return true;
  return false;
}
function lukai(G, sasaran, dmg, sumber, jauh, sihir) {
  if (!sasaran || sasaran.hp <= 0 || sasaran.mati) return 0;
  let d = dmg;
  const K = sumber && sumber.st ? sumber.st.K : (sumber && sumber.D && sumber.D.senjata) || {};
  if (sasaran.tipe) { // bangunan
    d *= sumber && sumber.st ? (K.bgn ?? (jauh ? 0.3 : 0.5)) : 1;
    if (dilindungiKubah(G, sasaran)) d *= 0.4;
    sasaran.diserangT = G.waktu;
    if (sasaran.sisi === 0) G.diserangT = G.waktu;
  } else {
    for (const tg of sasaran.st.tag) d *= (K.bonus && K.bonus[tg]) || 1;
    if (jauh) d *= sasaran.st.K.jauhX || 1;
    if (sihir) d *= sasaran.st.K.sihirX || 1;
    if (sasaran.buff.perisai > 0) d *= 0.35;
    if (sasaran.kapten && sasaran.sisi === 1) d *= 0.8;
    if (jauh && sasaran.st.K.pantul && sumber && sumber.st && sumber.hp > 0) lukai(G, sumber, d * sasaran.st.K.pantul, null, false);
    if (sasaran.sisi === 0) G.diserangT = Math.max(G.diserangT, G.waktu - 50);
    if (sasaran.mode === 'diam' && sumber && sumber.hp > 0 && !sasaran.target && sumber.st) sasaran.target = sumber;
  }
  sasaran.hp -= d;
  sasaran.kilat = 0.12;
  return d;
}
function percikan(G, x, z, r, dmg, sumber, sisiSerang, jauh, sihir, optBgn = true) {
  for (const v of sekitar(G, x, z, r)) if (v.sisi !== sisiSerang && Math.hypot(v.x - x, v.z - z) <= r) lukai(G, v, dmg * (1 - 0.4 * Math.hypot(v.x - x, v.z - z) / r), sumber, jauh, sihir);
  if (optBgn) for (const b of G.bangunan) if (b.sisi !== sisiSerang && jarakKeBangunan(b, x, z) <= r * 0.6) lukai(G, b, dmg, sumber, jauh, sihir);
}

// ---------------------------------------------------------------------------
// Hash ruang untuk mencari pasukan terdekat
// ---------------------------------------------------------------------------
function susunHash(G) {
  const H = new Map();
  for (const u of G.unit) {
    if (u.hp <= 0) continue;
    const k = (Math.floor(u.x / 8) + 64) * 1024 + Math.floor(u.z / 8) + 64;
    let a = H.get(k); if (!a) H.set(k, a = []); a.push(u);
  }
  G.hash = H;
}
function sekitar(G, x, z, r) {
  const out = [], H = G.hash;
  const i0 = Math.floor((x - r) / 8), i1 = Math.floor((x + r) / 8), j0 = Math.floor((z - r) / 8), j1 = Math.floor((z + r) / 8);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const a = H.get((i + 64) * 1024 + j + 64); if (a) for (const u of a) out.push(u); }
  return out;
}
function terlihat(G, v, oleh, x, z) {
  const samar = v.buff.samar > 0 || (v.st.K.samar && G.waktu - v.serangT > 3);
  if (!samar) return true;
  return Math.hypot(v.x - x, v.z - z) < 7;
}

// ---------------------------------------------------------------------------
// Cari sasaran
// ---------------------------------------------------------------------------
function cariSasaran(G, u, radius) {
  const K = u.st.K;
  if (K.tanpaSerang) return null;
  let best = null, bd = radius * radius;
  if (!K.hanyaBangunan) for (const v of sekitar(G, u.x, u.z, radius)) {
    if (v.sisi === u.sisi || v.hp <= 0) continue;
    if (v.st.terbang && !u.st.jauh && !u.st.terbang) continue;
    if (!terlihat(G, v, u, u.x, u.z)) continue;
    const d2 = (v.x - u.x) ** 2 + (v.z - u.z) ** 2;
    if (d2 < bd) { bd = d2; best = v; }
  }
  if (best) return best;
  if (u.mode === 'serbu' || u.mode === 'serang' || K.hanyaBangunan || (u.sisi === 1 && !u.jaga)) {
    let bb = null, bdb = radius;
    for (const b of G.bangunan) {
      if (b.sisi === u.sisi) continue;
      const d = jarakKeBangunan(b, u.x, u.z);
      if (d < bdb) { bdb = d; bb = b; }
    }
    return bb;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Proyektil
// ---------------------------------------------------------------------------
const PROJ = {
  panah: { v: 42, lengkung: 0.12, warna: [0.35, 0.3, 0.25], uk: 0.5, emis: 0 },
  liana: { v: 38, lengkung: 0.12, warna: [0.4, 0.9, 0.3], uk: 0.5, emis: 0.6 },
  peluru: { v: 95, lengkung: 0, warna: [0.5, 0.95, 1], uk: 0.35, emis: 1 },
  laser: { sinar: true, warna: [1, 0.35, 0.3] },
  rel: { sinar: true, warna: [0.6, 0.9, 1], tebal: 1 },
  bolt: { v: 36, lengkung: 0.06, warna: [0.75, 0.55, 1], uk: 0.55, emis: 1, cahaya: true },
  api: { v: 26, lengkung: 0.2, warna: [1, 0.55, 0.2], uk: 0.6, emis: 1, cahaya: true },
  es: { v: 26, lengkung: 0.15, warna: [0.6, 0.9, 1], uk: 0.55, emis: 1 },
  spora: { v: 18, lengkung: 0.25, warna: [0.8, 1, 0.4], uk: 0.6, emis: 0.8 },
  batu: { v: 24, lengkung: 0.3, warna: [0.5, 0.42, 0.33], uk: 0.6, emis: 0 },
  mortir: { v: 24, lengkung: 0.55, warna: [1, 0.7, 0.3], uk: 0.8, emis: 1, cahaya: true },
  gelombang: { instan: true, warna: [1, 0.85, 0.2] },
  petir: { instan: true, warna: [0.75, 0.6, 1] },
  semburan: { instan: true, warna: [1, 0.5, 0.15] },
  bayang: { v: 22, lengkung: 0.1, warna: [0.45, 0.35, 0.7], uk: 0.55, emis: 0.9 },
  meteor: { v: 30, lengkung: 0, warna: [1, 0.45, 0.15], uk: 1.3, emis: 1, cahaya: true },
};
function tembak(G, sumber, sasaran, dmg, jenis, o = {}) {
  const J = PROJ[jenis] || PROJ.panah;
  const sx = sumber.x, sz = sumber.z, sy = (sumber.tipe ? sumber.y + (o.tinggi || 12) : sumber.y + (sumber.st.terbang ? 0 : 1.4));
  const tx = sasaran.x, tz = sasaran.z, ty = sasaran.tipe ? sasaran.y + 2.5 : sasaran.y + 1.0;
  const sisi = sumber.sisi, jauh = true, sihir = !!(sumber.st && sumber.st.tag.includes('sihir'));
  const K = sumber.st ? sumber.st.K : {};
  if (J.sinar) {
    efek(G, 'sinar', sx, sy, sz, { ke: [tx, ty, tz], warna: J.warna, tebal: J.tebal || 0.4 });
    kenaProyektil(G, { sumber, sasaran, dmg, jenis, sisi, jauh, sihir, K, x: tx, y: ty, z: tz });
    return;
  }
  if (J.instan) {
    if (jenis === 'petir') efek(G, 'petir', sx, sy + 0.6, sz, { ke: [tx, ty, tz], warna: J.warna });
    if (jenis === 'gelombang') efek(G, 'cincin', tx, ty - 0.6, tz, { r: K.percik || 4, warna: J.warna });
    if (jenis === 'semburan') efek(G, 'ledak', lerp(sx, tx, 0.7), ty, lerp(sz, tz, 0.7), { r: 1.8, warna: J.warna, umur: 0.45 });
    kenaProyektil(G, { sumber, sasaran, dmg, jenis, sisi, jauh, sihir, K, x: tx, y: ty, z: tz });
    return;
  }
  const d = Math.hypot(tx - sx, tz - sz, ty - sy);
  G.proj.push({ sumber, sasaran, dmg, jenis, J, sisi, jauh, sihir, K, a: [sx, sy, sz], b: [tx, ty, tz], t: 0, durasi: Math.max(0.12, d / J.v), x: sx, y: sy, z: sz, percik: o.percik ?? K.percik, bgnX: o.bgnX });
}
function kenaProyektil(G, p) {
  const { sasaran, sumber, dmg, K } = p;
  const percik = p.percik ?? K.percik;
  if (percik) {
    percikan(G, p.x, p.z, percik, dmg, sumber, p.sisi, p.jauh, p.sihir, true);
    if (p.jenis !== 'semburan') efek(G, 'ledak', p.x, p.y, p.z, { r: percik * 0.55, warna: p.J ? p.J.warna : [1, 0.6, 0.3] });
  } else if (sasaran && sasaran.hp > 0) {
    lukai(G, sasaran, dmg * (p.bgnX && sasaran.tipe ? p.bgnX : 1), sumber, p.jauh, p.sihir);
    if (!sasaran.tipe) {
      if (K.lambat) sasaran.lambat = 2.5;
      if (K.akar && !sasaran.st.besar) { sasaran.akar = K.akar; efek(G, 'cincin', sasaran.x, sasaran.y, sasaran.z, { r: 1.2, warna: [0.4, 0.9, 0.3] }); }
    }
    if (K.rantai && !sasaran.tipe) {
      let a = sasaran, kena = new Set([sasaran.id]);
      for (let n = 0; n < K.rantai; n++) {
        let best = null, bd = 49;
        for (const v of sekitar(G, a.x, a.z, 7)) if (v.sisi !== p.sisi && v.hp > 0 && !kena.has(v.id)) { const d2 = (v.x - a.x) ** 2 + (v.z - a.z) ** 2; if (d2 < bd) { bd = d2; best = v; } }
        if (!best) break;
        efek(G, 'petir', a.x, a.y + 1, a.z, { ke: [best.x, best.y + 1, best.z], warna: [0.75, 0.6, 1] });
        lukai(G, best, dmg * 0.7, sumber, true, true); kena.add(best.id); a = best;
      }
    }
  }
  if (p.jenis === 'es' || p.jenis === 'api' || p.jenis === 'bolt' || p.jenis === 'bayang') efek(G, 'kilat', p.x, p.y, p.z, { r: 0.9, warna: p.J.warna });
  if (p.jenis === 'meteor') efek(G, 'debu', p.x, p.y, p.z, { r: 3 });
}
function perbaruiProyektil(G, dt) {
  for (let k = G.proj.length - 1; k >= 0; k--) {
    const p = G.proj[k];
    // ikuti sasaran yang bergerak (kecuali mortir & meteor)
    if (p.sasaran && !p.sasaran.tipe && p.sasaran.hp > 0 && p.jenis !== 'mortir' && p.jenis !== 'meteor') p.b = [p.sasaran.x, p.sasaran.y + 1.0, p.sasaran.z];
    p.t += dt;
    const t = Math.min(1, p.t / p.durasi);
    const L = Math.hypot(p.b[0] - p.a[0], p.b[2] - p.a[2]);
    p.px = p.x; p.py = p.y; p.pz = p.z;
    p.x = lerp(p.a[0], p.b[0], t); p.z = lerp(p.a[2], p.b[2], t);
    p.y = lerp(p.a[1], p.b[1], t) + Math.sin(t * Math.PI) * L * p.J.lengkung;
    if (t >= 1) { kenaProyektil(G, p); G.proj.splice(k, 1); }
  }
}

// ---------------------------------------------------------------------------
// Sihir kapten
// ---------------------------------------------------------------------------
function rapalSihir(G, id, x, z, sisi) {
  const S = SIHIR[id], y = G.P.tinggi(x, z);
  const lawan = v => v.sisi !== sisi && v.hp > 0, kawan = v => v.sisi === sisi && v.hp > 0;
  const dalam = (v, r) => Math.hypot(v.x - x, v.z - z) <= r;
  efek(G, 'cincin', x, y + 0.3, z, { r: S.r, warna: S.warna, umur: 1.2 });
  if (id === 'api_hitam') {
    efek(G, 'ledak', x, y + 2, z, { r: S.r * 0.55, warna: [0.55, 0.3, 1], hitam: true, umur: 1.0 });
    for (const v of G.unit) if (lawan(v) && dalam(v, S.r)) { lukai(G, v, 130, null, false, true); v.buff.perisai = 0; v.buff.samar = 0; }
    for (const b of G.bangunan) if (b.sisi !== sisi && jarakKeBangunan(b, x, z) < S.r) { lukai(G, b, 160, null); if (b.tipe === 'kubah' || b.D.senjata) b.nonaktif = Math.max(b.nonaktif, 8); }
    for (const zn of G.zona) if (zn.sisi !== sisi && Math.hypot(zn.x - x, zn.z - z) < S.r + zn.r) zn.t = zn.durasi;
  } else if (id === 'kubah_prisma') {
    for (const v of G.unit) if (kawan(v) && dalam(v, S.r)) v.buff.perisai = 20;
    G.zona.push({ jenis: 'prisma', x, y, z, r: S.r, sisi, t: 0, durasi: 20, warna: S.warna });
  } else if (id === 'hutan_seketika') {
    for (const v of G.unit) if (lawan(v) && dalam(v, S.r)) { v.akar = 5; lukai(G, v, 25, null, false, true); }
    G.zona.push({ jenis: 'hutan', x, y, z, r: S.r, sisi, t: 0, durasi: 5, warna: S.warna });
  } else if (id === 'badai_neon') {
    G.zona.push({ jenis: 'badai', x, y, z, r: S.r, sisi, t: 0, durasi: 8, warna: S.warna, cd: 0 });
    for (const b of G.bangunan) if (b.sisi !== sisi && b.D.senjata && jarakKeBangunan(b, x, z) < S.r) b.nonaktif = Math.max(b.nonaktif, 8);
    for (const v of G.unit) if (lawan(v) && dalam(v, S.r) && v.st.tag.includes('mesin')) v.akar = 3;
  } else if (id === 'tirai_kabut') {
    for (const v of G.unit) if (kawan(v) && dalam(v, S.r)) v.buff.samar = 12;
    efek(G, 'kabut', x, y, z, { r: S.r, warna: S.warna, umur: 12 });
  } else if (id === 'hujan_lava') {
    G.zona.push({ jenis: 'lava', x, y, z, r: S.r, sisi, t: 0, durasi: 6, warna: S.warna, cd: 0 });
  } else if (id === 'cahaya_purnama') {
    for (const v of G.unit) if (kawan(v) && dalam(v, S.r)) { v.hp = Math.min(v.st.hp, v.hp + v.st.hp * 0.6); }
    efek(G, 'pilar', x, y, z, { r: 5, warna: S.warna, umur: 1.6 });
    efek(G, 'sembuh', x, y + 1, z, { r: S.r });
  }
}
function perbaruiZona(G, dt) {
  for (let k = G.zona.length - 1; k >= 0; k--) {
    const Z = G.zona[k];
    Z.t += dt;
    if (Z.jenis === 'badai' || Z.jenis === 'lava') {
      Z.cd -= dt;
      if (Z.cd <= 0) {
        Z.cd = Z.jenis === 'badai' ? 0.45 : 0.3;
        const a = G.rnd() * 6.28, r = Math.sqrt(G.rnd()) * Z.r;
        let x = Z.x + Math.cos(a) * r, z = Z.z + Math.sin(a) * r;
        if (Z.jenis === 'badai') {
          const cand = sekitar(G, Z.x, Z.z, Z.r).filter(v => v.sisi !== Z.sisi && v.hp > 0 && Math.hypot(v.x - Z.x, v.z - Z.z) < Z.r);
          if (cand.length && G.rnd() < 0.8) { const v = cand[Math.floor(G.rnd() * cand.length)]; x = v.x; z = v.z; }
          const y = G.P.tinggi(x, z);
          efek(G, 'petir', x, y + 24, z, { ke: [x, y, z], warna: Z.warna, tebal: 1 });
          efek(G, 'kilat', x, y + 0.5, z, { r: 2.2, warna: Z.warna });
          percikan(G, x, z, 3.5, 32, null, Z.sisi, false, true, false);
        } else {
          const y = G.P.tinggi(x, z);
          G.proj.push({ sumber: { sisi: Z.sisi }, sasaran: null, dmg: 55, jenis: 'meteor', J: PROJ.meteor, sisi: Z.sisi, jauh: false, sihir: true, K: {}, a: [x + 8, y + 40, z - 6], b: [x, y, z], t: 0, durasi: 1.0, x, y: y + 40, z, percik: 4.5, bgnX: 4 });
        }
      }
    }
    if (Z.t >= Z.durasi) G.zona.splice(k, 1);
  }
}

// ---------------------------------------------------------------------------
// Pembaruan pasukan
// ---------------------------------------------------------------------------
function gerakKe(G, u, tx, tz, dt, henti = 0.6) {
  const dx = tx - u.x, dz = tz - u.z, d = Math.hypot(dx, dz);
  if (d < henti) { u.gerak = 0; return true; }
  let v = u.st.cepat * (u.lambat > 0 ? 0.5 : 1);
  if (u.sisi === 1 && G.lv.istana === 'neon') v *= 1.15;
  const [ci, cj] = selKe(u.x, u.z);
  if (!u.st.terbang && dalamGrid(ci, cj) && G.P.jenis[idx(ci, cj)] === J_DANGKAL) v *= 0.65;
  const s = Math.min(d, v * dt);
  const nx = u.x + dx / d * s, nz = u.z + dz / d * s;
  u.yaw = Math.atan2(dx, dz);
  u.gerak = 1;
  if (u.st.terbang) { u.x = nx; u.z = nz; return false; }
  const bisa = (x, z) => { const [i, j] = selKe(x, z); return !tertutup(G, u, i, j) || (i === ci && j === cj); };
  if (bisa(nx, nz)) { u.x = nx; u.z = nz; u.macet = Math.max(0, u.macet - dt); }
  else if (bisa(nx, u.z)) { u.x = nx; u.macet += dt * 0.5; }
  else if (bisa(u.x, nz)) { u.z = nz; u.macet += dt * 0.5; }
  else u.macet += dt;
  return false;
}
function ikutiJalur(G, u, dt) {
  if (!u.jalur || u.ji >= u.jalur.length) { u.gerak = 0; return true; }
  const akhir = u.ji === u.jalur.length - 1;
  let [tx, tz] = u.jalur[u.ji];
  if (akhir) { tx += u.ofs[0]; tz += u.ofs[1]; const [i, j] = selKe(tx, tz); if (!u.st.terbang && tertutup(G, u, i, j)) [tx, tz] = u.jalur[u.ji]; }
  // bangunan lawan menghalangi jalur?
  if (!u.st.terbang && (u.mode === 'serbu' || u.mode === 'serang')) {
    const [i, j] = selKe(tx, tz), b = bangunanDi(G, i, j);
    if (b && b.sisi !== u.sisi && !(b.tangga === u.sisi + 1)) {
      if (u.st.K.kepung && (b.tipe === 'tembok')) {
        if (jarakKeBangunan(b, u.x, u.z) < 2.6) { b.tangga = u.sisi + 1; u.menempel = b; u.gerak = 0; return false; }
      } else if (!u.target || u.target.tipe !== b.tipe || u.target !== b) { u.target = b; u.sasaranHalang = true; return false; }
    }
  }
  const sampai = gerakKe(G, u, tx, tz, dt, akhir ? 0.8 : 2.2);
  if (sampai) { u.ji++; if (u.ji >= u.jalur.length) { u.gerak = 0; return true; } }
  if (u.macet > 1.6) { // cari jalan baru
    u.macet = 0;
    const tujuan = u.jalur[u.jalur.length - 1];
    u.jalur = cariJalan(G, u.sisi, u.x, u.z, tujuan[0], tujuan[1], u.mode !== 'gerak'); u.ji = 0;
    if (u.jalur.length > 1) u.ji = 1;
  }
  return false;
}
function serang(G, u, t) {
  const st = u.st, K = st.K;
  u.serangT = G.waktu;
  u.yaw = Math.atan2(t.x - u.x, t.z - u.z);
  if (st.jauh) {
    const jenis = K.proj || (st.terbang ? 'laser' : 'panah');
    tembak(G, u, t, st.dmg, jenis);
  } else {
    lukai(G, t, st.dmg, u, false, st.tag.includes('sihir'));
    if (u.kapten && u.sisi === 0) efek(G, 'kilat', t.x, (t.tipe ? t.y + 2 : t.y + 1), t.z, { r: 1.0, warna: [0.6, 0.35, 1] });
  }
}
function perbaruiUnit(G, u, dt) {
  const st = u.st, K = st.K;
  // status
  if (u.lambat > 0) u.lambat -= dt;
  if (u.kilat > 0) u.kilat -= dt;
  for (const k in u.buff) if (u.buff[k] > 0) u.buff[k] -= dt;
  if (K.regen) u.hp = Math.min(st.hp, u.hp + K.regen * dt);
  if (u.umur) { u.umur -= dt; if (u.umur <= 0) { u.hp = 0; return; } }
  if (u.sisi === 1 && G.lv.istana === 'bulan' && !u.target) u.hp = Math.min(st.hp, u.hp + 1.2 * dt);
  u.cd -= dt;
  // tinggi
  const yt = G.P.tinggi(u.x, u.z);
  const [ci, cj] = selKe(u.x, u.z), bs = bangunanDi(G, ci, cj);
  let ydasar = yt;
  if (bs && bs.tangga && bs.tipe === 'tembok') ydasar = bs.y + T_TEMBOK + 0.4;
  if (bs && bs.tipe === 'gerbang') ydasar = Math.max(yt, bs.y);
  u.y = st.terbang ? yt + u.terbangY + Math.sin(G.waktu * 2 + u.fase) * 0.4 : lerp(u.y, ydasar, Math.min(1, dt * 12));
  if (u.akar > 0) { u.akar -= dt; u.gerak = 0; }
  if (u.menempel) { if (u.menempel.mati) { u.menempel = null; } else { u.gerak = 0; return; } }

  // dukungan: sembuh & perbaiki & panggil
  if (K.sembuh && u.cd <= 0) {
    u.cd = st.cd;
    let best = null, bp = 0.92;
    for (const v of sekitar(G, u.x, u.z, 10)) if (v.sisi === u.sisi && v.hp > 0 && v !== u && v.hp / v.st.hp < bp && !v.tipe) { bp = v.hp / v.st.hp; best = v; }
    if (best) { best.hp = Math.min(best.st.hp, best.hp + K.sembuh * st.cd * 1.4); efek(G, 'sembuh', best.x, best.y + 0.4, best.z, { r: 1.1 }); u.yaw = Math.atan2(best.x - u.x, best.z - u.z); }
  }
  if (K.perbaiki && u.mode !== 'gerak') {
    if (!u.perbaikiB || u.perbaikiB.mati || u.perbaikiB.hp >= u.perbaikiB.hpMax) {
      u.perbaikiB = null;
      let bd = 22;
      for (const b of G.bangunan) if (b.sisi === u.sisi && b.prog >= 1 && b.hp < b.hpMax * 0.98) { const d = jarakKeBangunan(b, u.x, u.z); if (d < bd) { bd = d; u.perbaikiB = b; } }
    }
    if (u.perbaikiB && !u.target) {
      const b = u.perbaikiB;
      if (jarakKeBangunan(b, u.x, u.z) > 2.5) gerakKe(G, u, b.x, b.z, dt, 0.5);
      else { u.gerak = 0; b.hp = Math.min(b.hpMax, b.hp + K.perbaiki * dt * (b.tipe === 'tembok' ? 2 : 1)); if (G.rnd() < dt * 2) efek(G, 'kilat', b.x + (G.rnd() - 0.5) * 2, b.y + 2, b.z + (G.rnd() - 0.5) * 2, { r: 0.6, warna: [1, 0.8, 0.4] }); }
      return;
    }
  }
  if (K.panggil) {
    u.panggilCd -= dt;
    if (u.panggilCd <= 0 && u.target) {
      const milik = G.unit.filter(v => v.pemanggil === u.id && v.hp > 0).length;
      const batas = K.panggil === 'golem' ? 1 : 2;
      if (milik < batas) {
        for (let n = milik; n < batas; n++) {
          const a = G.rnd() * 6.28, v = buatUnit(G, K.panggil, u.sisi, u.x + Math.cos(a) * 2.5, u.z + Math.sin(a) * 2.5, { pemanggil: u.id });
          v.mode = 'serbu'; v.target = u.target; v.jalur = u.jalur; v.ji = u.ji; v.tujuan = u.tujuan;
          efek(G, 'cincin', v.x, v.y + 0.2, v.z, { r: 2, warna: K.panggil === 'golem' ? [1, 0.65, 0.25] : [0.5, 0.4, 0.8] });
        }
      }
      u.panggilCd = K.panggil === 'golem' ? 30 : 14;
    }
  }

  // cari & jaga sasaran
  u.cariCd -= dt;
  const t0 = u.target;
  if (t0 && (t0.hp <= 0 || t0.mati || (!t0.tipe && !terlihat(G, t0, u, u.x, u.z)) || (!t0.tipe && t0.st.terbang && !st.jauh && !st.terbang))) {
    u.target = null; u.sasaranHalang = false;
    if (u.mode === 'serbu' || u.mode === 'serang') u.jalurUntuk = -1;
  }
  if (u.target && u.mode === 'diam' && Math.hypot(u.x - u.pos[0], u.z - u.pos[1]) > (u.jaga ? 34 : 28)) u.target = null;
  if (u.cariCd <= 0) {
    u.cariCd = 0.35 + G.rnd() * 0.15;
    if (u.mode !== 'gerak' && !(u.mode === 'serang' && u.target === u.sasaranUtama && u.target && u.target.hp > 0)) {
      const aggro = u.mode === 'diam' ? (u.jaga ? 26 : Math.max(st.jarak + 8, 16)) : st.jarak + 10;
      const baru = cariSasaran(G, u, aggro);
      if (baru && (!u.target || (!baru.tipe && u.target.tipe))) { u.target = baru; u.sasaranHalang = false; }
    }
  }
  const t = u.target;
  if (t) {
    const d = t.tipe ? jarakKeBangunan(t, u.x, u.z) : Math.hypot(t.x - u.x, t.z - u.z);
    const jangkau = st.jarak + (t.tipe ? 0.9 : 0.4) + (t.st && t.st.besar ? 0.6 : 0);
    if (d <= jangkau) {
      u.gerak = 0;
      if (!K.sembuh && u.cd <= 0) { u.cd = st.cd * (0.9 + G.rnd() * 0.2); serang(G, u, t); }
      else u.yaw = Math.atan2(t.x - u.x, t.z - u.z);
      return;
    }
    // kejar
    if (t.tipe) {
      if (u.sasaranHalang || st.terbang) gerakKe(G, u, t.x, t.z, dt, 0.3);
      else {
        if (u.jalurUntuk !== t.id || !u.jalur) { u.jalur = cariJalan(G, u.sisi, u.x, u.z, t.x, t.z, true); u.ji = 0; u.jalurUntuk = t.id; }
        if (ikutiJalur(G, u, dt)) gerakKe(G, u, t.x, t.z, dt, 0.3);
      }
    } else {
      gerakKe(G, u, t.x, t.z, dt, 0.3);
      if (u.macet > 1.5 && !st.terbang) { u.macet = 0; u.target = null; }
    }
    return;
  }
  // tanpa sasaran: ikuti perintah
  if (u.mode === 'gerak' || u.mode === 'serbu' || u.mode === 'serang') {
    if (u.jalur && u.ji < u.jalur.length) { ikutiJalur(G, u, dt); return; }
    if (u.mode === 'serang' && u.sasaranUtama && u.sasaranUtama.hp > 0) { u.target = u.sasaranUtama; return; }
    if (u.mode === 'serbu' && u.tujuanAkhir) { // gelombang musuh: cari bangunan kita berikutnya
      const sas = pilihSasaranGelombang(G, u);
      if (sas) { u.target = sas; u.jalur = cariJalan(G, u.sisi, u.x, u.z, sas.x, sas.z, true); u.ji = 0; return; }
    }
    u.mode = 'diam'; u.pos = [u.x, u.z]; u.gerak = 0;
    return;
  }
  // diam: kembali ke pos jaga
  if (Math.hypot(u.x - u.pos[0], u.z - u.pos[1]) > 3) gerakKe(G, u, u.pos[0], u.pos[1], dt, 1.0);
  else u.gerak = 0;
}
function pilihSasaranGelombang(G, u) {
  let best = null, bd = 1e9;
  for (const b of G.bangunan) if (b.sisi !== u.sisi) { const d = Math.hypot(b.x - u.x, b.z - u.z) + (b.tipe === 'tembok' ? 25 : 0); if (d < bd) { bd = d; best = b; } }
  return best;
}
function pisahkan(G) {
  for (const u of G.unit) {
    if (u.hp <= 0 || u.menempel) continue;
    const ru = u.st.besar ? 1.3 : 0.75;
    for (const v of sekitar(G, u.x, u.z, 3)) {
      if (v === u || v.id < u.id || v.hp <= 0 || v.st.terbang !== u.st.terbang) continue;
      const rv = v.st.besar ? 1.3 : 0.75, dx = v.x - u.x, dz = v.z - u.z, d = Math.hypot(dx, dz), m = ru + rv;
      if (d < m && d > 0.001) {
        const p = (m - d) * 0.5, nx = dx / d * p, nz = dz / d * p;
        const geser = (w, ax, az) => { if (w.menempel || w.akar > 0) return; const [i, j] = selKe(w.x + ax, w.z + az); if (w.st.terbang || !tertutup(G, w, i, j)) { w.x += ax; w.z += az; } };
        geser(u, -nx, -nz); geser(v, nx, nz);
      }
    }
  }
}

// ---------------------------------------------------------------------------
// Ekonomi (tiap 1 detik)
// ---------------------------------------------------------------------------
function ekonomi(G, C) {
  const malam = C.fase.id === 'malam' || (C.fase.id === 'senja' && C.malam > 0.5);
  const milik = G.bangunan.filter(b => b.sisi === 0 && b.prog >= 1);
  let kap = 0, taman = 0, lampu = 0;
  for (const b of milik) { kap += b.D.warga || 0; if (b.D.semangat) taman += b.D.semangat; if (b.D.semangatMalam) lampu++; }
  G.kapasitas = kap;
  let sisa = Math.max(0, Math.floor(G.warga)), perlu = 0;
  const S = 1 + G.semangat / 200;
  const hasil = { emas: 0, besi: 0, mana: 0, pangan: 0 };
  for (const b of milik) {
    if (b.D.hasil) {
      const need = b.D.pekerja || 0;
      b.pekerja = need ? Math.min(need, sisa) : 0; sisa -= b.pekerja; perlu += need;
      const f = need ? b.pekerja / need : 1;
      for (const k in b.D.hasil) {
        let v = b.D.hasil[k] / 60 * f * S;
        if (malam && b.D.malam && b.D.malam[k]) v *= b.D.malam[k];
        if (b.nonaktif > 0) v = 0;
        hasil[k] += v;
      }
    }
  }
  G.pekerjaPerlu = perlu; G.pengangguran = sisa;
  hasil.emas += PAJAK[G.pajak].emas * G.warga / 60;
  const makan = RANSUM[G.ransum].makan * G.warga / 60;
  hasil.pangan -= makan;
  for (const k in hasil) G.res[k] = Math.max(0, G.res[k] + hasil[k]);
  G.laju = { emas: hasil.emas * 60, besi: hasil.besi * 60, mana: hasil.mana * 60, pangan: hasil.pangan * 60 };
  // semangat
  const lapar = G.res.pangan <= 0.5 && G.ransum > 0;
  const R = {
    pajak: PAJAK[G.pajak].semangat,
    makan: lapar ? -40 : RANSUM[G.ransum].semangat,
    hiburan: Math.min(30, taman),
    malam: malam ? Math.min(10, -8 + lampu * 3) : 0,
    aman: G.waktu - G.diserangT < 45 ? -10 : 0,
  };
  G.rinci = R;
  const target = R.pajak + R.makan + R.hiburan + R.malam + R.aman;
  G.semangat = lerp(G.semangat, target, 0.08);
  // pertumbuhan warga
  if (G.warga < kap && G.semangat > -15 && G.res.pangan > 1) {
    G.tumbuhT += 1 + G.semangat / 40;
    if (G.tumbuhT >= 5) { G.tumbuhT = 0; G.warga++; }
  } else if (G.warga > kap + 0.5) { G.warga = Math.max(kap, G.warga - 0.25); }
  if (G.semangat < -25) { G.perginya += 1; if (G.perginya >= 6) { G.perginya = 0; if (G.warga > 0) { G.warga--; pesan(G, 'Seorang warga pergi karena semangat rendah.', 'buruk', 3); } } } else G.perginya = 0;
}

// ---------------------------------------------------------------------------
// AI lawan (tiap 1 detik)
// ---------------------------------------------------------------------------
function biayaUnit(id) { const b = dataPasukan(id).biaya; return Math.max(2, ((b.emas || 0) + (b.besi || 0) + (b.mana || 0)) / 8); }
function aiMusuh(G, C) {
  const M = G.musuh, lv = G.lv;
  if (!G.istanaMusuh || G.istanaMusuh.mati) return;
  M.kekuatan += lv.laju * (1 + G.waktu / 500);
  let luncur = false;
  if (lv.malam) {
    const hariKe = Math.floor(G.hari());
    if (C.fase.id === 'malam' && M.malamTerakhir !== hariKe && G.waktu > 60) { M.malamTerakhir = hariKe; luncur = true; M.gelombangMalam = 3; M.jedaMalam = 0; }
    if (M.gelombangMalam > 0 && C.fase.id === 'malam') { M.jedaMalam -= 1; if (M.jedaMalam <= 0 && !luncur) { luncur = true; } }
  } else if (G.waktu >= M.berikut) { luncur = true; M.berikut = G.waktu + lv.jeda * (0.85 + G.rnd() * 0.3); }
  if (luncur) {
    if (lv.malam) { M.gelombangMalam--; M.jedaMalam = 40; }
    luncurkanGelombang(G, lv.malam ? M.kekuatan * 0.45 : M.kekuatan);
  }
  // garnisun
  M.garnisunT -= 1;
  if (M.garnisunT <= 0) {
    M.garnisunT = 22;
    const jaga = G.unit.filter(u => u.sisi === 1 && u.jaga && u.hp > 0).length;
    if (jaga < lv.garnisun) {
      const pool = Object.keys(lv.pola).filter(id => !KHUSUS[id] || !KHUSUS[id].tanpaSerang);
      const id = pool[Math.floor(G.rnd() * pool.length)], B = G.istanaMusuh, a = G.rnd() * 6.28;
      const u = buatUnit(G, id, 1, B.x + Math.cos(a) * 13, B.z + Math.sin(a) * 13); u.jaga = true; u.pos = [u.x, u.z];
    }
  }
  // sihir kapten lawan
  const KM = G.kaptenMusuh;
  M.sihirCd -= 1;
  if (KM && KM.hp > 0 && M.sihirCd <= 0) {
    const sid = SIHIR_ISTANA[lv.istana], S = SIHIR[sid];
    const buff = sid === 'kubah_prisma' || sid === 'tirai_kabut' || sid === 'cahaya_purnama';
    const pihak = buff ? 1 : 0;
    // cari kerumunan
    let best = null, bn = buff ? 4 : 3;
    for (const u of G.unit) {
      if (u.sisi !== pihak || u.hp <= 0) continue;
      if (buff && !u.target) continue;
      if (!buff && Math.hypot(u.x - G.istanaMusuh.x, u.z - G.istanaMusuh.z) > 90 && !G.unit.some(v => v.sisi === 1 && v.target === u)) continue;
      let n = 0; for (const v of sekitar(G, u.x, u.z, S.r * 0.8)) if (v.sisi === pihak && v.hp > 0) n++;
      if (n > bn) { bn = n; best = u; }
    }
    if (!best && sid === 'hujan_lava') {
      const dinding = G.bangunan.filter(b => b.sisi === 0 && G.waktu - b.diserangT < 3);
      if (dinding.length) best = dinding[0];
    }
    if (best) {
      rapalSihir(G, sid, best.x, best.z, 1);
      M.sihirCd = S.cd * 1.25;
      pesan(G, `${G.I.kapten.nama} merapal ${S.nama}!`, 'buruk', 4);
    } else M.sihirCd = 3;
  }
}
function luncurkanGelombang(G, anggaran) {
  const M = G.musuh, lv = G.lv, B = G.istanaMusuh;
  const pool = Object.entries(lv.pola), total = pool.reduce((s, [, w]) => s + w, 0);
  const pasukan = [];
  let sisa = Math.min(anggaran, (24 + M.gelombang * 18) * (1 + G.levelIdx * 0.15)), n = 0;
  while (sisa > 2 && n < 40) {
    let r = G.rnd() * total, id = pool[0][0];
    for (const [k, w] of pool) { r -= w; if (r <= 0) { id = k; break; } }
    const c = biayaUnit(id);
    if (c > sisa && n > 2) break;
    pasukan.push(id); sisa -= c; n++;
  }
  if (!pasukan.length) return;
  M.kekuatan -= (anggaran - sisa);
  if (M.kekuatan < 0) M.kekuatan = 0;
  M.gelombang++;
  const gx = B.x, gz = B.z + 40;
  const sas = G.istanaKita;
  const jalur = cariJalan(G, 1, gx, gz, sas.x, sas.z, true);
  const kol = Math.ceil(Math.sqrt(pasukan.length));
  pasukan.forEach((id, k) => {
    const a = (k % kol) - (kol - 1) / 2, b = Math.floor(k / kol);
    const u = buatUnit(G, id, 1, gx + a * 2.4, gz + b * 2.4);
    u.mode = 'serbu'; u.jalur = jalur; u.ji = 0; u.ofs = [a * 2.4, -b * 2.4]; u.tujuanAkhir = true; u.gelombang = M.gelombang;
  });
  const kata = lv.malam ? 'Serangan malam' : `Gelombang ${M.gelombang}`;
  pesan(G, `${kata}: ${pasukan.length} pasukan ${G.I.nama} menuju bentengmu!`, 'bahaya', 7);
  G.peringatan = { x: gx, z: gz, t: G.waktu };
}

// ---------------------------------------------------------------------------
// Langkah simulasi
// ---------------------------------------------------------------------------
function langkah(G, dt) {
  if (G.status !== 'main') return;
  G.waktu += dt;
  const C = G.cahaya = cahayaHari(G.hari());
  // ganti fase hari
  if (G.faseTerakhir !== C.fase.id) {
    if (G.faseTerakhir) {
      if (C.fase.id === 'senja') pesan(G, 'Senja tiba. Lampu kota mulai menyala.', 'info', 4);
      if (C.fase.id === 'malam') pesan(G, 'Malam: ladang beristirahat, sumur mana mengalir deras. Waspada penyusup.', 'info', 5);
      if (C.fase.id === 'fajar') pesan(G, 'Fajar menyingsing.', 'info', 3);
    }
    G.faseTerakhir = C.fase.id;
  }
  susunHash(G);
  // detak 1 detik
  G.detak = (G.detak || 0) + dt;
  if (G.detak >= 1) { G.detak -= 1; ekonomi(G, C); aiMusuh(G, C); }
  // bangunan
  for (const b of G.bangunan.slice()) {
    if (b.nonaktif > 0) b.nonaktif -= dt;
    if (b.kilat > 0) b.kilat -= dt;
    if (b.prog < 1) {
      b.prog = Math.min(1, b.prog + dt / b.D.waktu);
      b.hp = Math.min(b.hpMax, b.hp + b.hpMax * 0.75 * dt / b.D.waktu);
      if (b.prog >= 1) { G.tembokBerubah = G.tembokBerubah || b.tipe === 'tembok'; }
      continue;
    }
    if (b.sisi === 1 && G.lv.istana === 'akar' && G.waktu - b.diserangT > 6) b.hp = Math.min(b.hpMax, b.hp + b.hpMax * 0.012 * dt);
    if (b.D.senjata && !b.nonaktif) {
      b.cd -= dt;
      if (b.cd <= 0) {
        const S = b.D.senjata;
        let best = null, bd = S.jarak * S.jarak;
        for (const v of sekitar(G, b.x, b.z, S.jarak)) {
          if (v.sisi === b.sisi || v.hp <= 0 || !terlihat(G, v, b, b.x, b.z)) continue;
          const d2 = (v.x - b.x) ** 2 + (v.z - b.z) ** 2; if (d2 < bd) { bd = d2; best = v; }
        }
        if (best) {
          b.cd = S.cd;
          tembak(G, b, best, S.dmg * (b.sisi === 1 ? 1 + G.levelIdx * 0.1 : 1), S.proj, { tinggi: b.tipe === 'menara' ? 14 : 6.5 });
          b.bidik = Math.atan2(best.x - b.x, best.z - b.z);
        } else b.cd = 0.3;
      }
    }
    if (b.antre.length) {
      b.latihT += dt;
      const id = b.antre[0], st = statPasukan(id);
      if (b.latihT >= st.latih) {
        b.latihT = 0; b.antre.shift();
        const fx = b.x + (G.rnd() - 0.5) * b.uk * 2, fz = b.z + b.uk * SEL / 2 + 1.6;
        const u = buatUnit(G, id, b.sisi, fx, fz);
        const [ii, jj] = selKe(fx, fz); if (tertutup(G, u, ii, jj)) dorongKeluar(G, u);
        const kp = b.kumpul || [b.x + (G.rnd() - 0.5) * 6, b.z + b.uk * SEL / 2 + 6 + G.rnd() * 4];
        u.pos = kp; u.mode = 'gerak'; u.jalur = [kp]; u.ji = 0;
        efek(G, 'cincin', u.x, u.y + 0.2, u.z, { r: 1.4, warna: [0.85, 0.7, 0.35] });
        if (G.pemberitahuRekrut) G.pemberitahuRekrut(u);
      }
    }
  }
  // pasukan
  for (const u of G.unit) if (u.hp > 0) perbaruiUnit(G, u, dt);
  pisahkan(G);
  perbaruiProyektil(G, dt);
  perbaruiZona(G, dt);
  for (let k = G.efek.length - 1; k >= 0; k--) { const e = G.efek[k]; e.t += dt; if (e.t >= e.umur) G.efek.splice(k, 1); }
  // korban
  for (let k = G.unit.length - 1; k >= 0; k--) {
    const u = G.unit[k];
    if (u.hp > 0) continue;
    efek(G, 'debu', u.x, u.y + 0.6, u.z, { r: u.st.besar ? 2 : 1.1 });
    if (u.menempel) { u.menempel.tangga = 0; u.menempel = null; }
    for (const b of G.bangunan) if (b.tangga && b.tangga === u.sisi + 1 && !G.unit.some(v => v !== u && v.menempel === b)) b.tangga = 0;
    G.unit.splice(k, 1);
    if (u.sisi === 1) G.statistik.bunuh++; else if (!u.st.K.panggilan) G.statistik.hilang++;
    if (u === G.kapten) { G.kaptenMatiT = G.waktu; pesan(G, 'Sang Payung Hitam tumbang! Bangkit lagi di istana dalam 40 detik.', 'bahaya', 6); }
    if (u === G.kaptenMusuh) { pesan(G, `${G.I.kapten.nama} tumbang! Sihirnya padam. Hancurkan istananya!`, 'baik', 7); }
  }
  if (G.kapten && G.kapten.hp <= 0 && G.kaptenMatiT >= 0 && G.waktu - G.kaptenMatiT > 40 && G.istanaKita && !G.istanaKita.mati) {
    G.kapten = buatUnit(G, 'kapten', 0, G.istanaKita.x, G.istanaKita.z + 11); G.kaptenMatiT = -1;
    pesan(G, 'Sang Payung Hitam bangkit kembali.', 'baik', 4);
  }
  for (const k in G.sihir) if (G.sihir[k] > 0) G.sihir[k] -= dt;
  // bangunan hancur
  for (const b of G.bangunan.slice()) {
    if (b.hp > 0) continue;
    efek(G, 'ledak', b.x, b.y + 2, b.z, { r: b.uk * 2.2, warna: [1, 0.6, 0.3] });
    efek(G, 'debu', b.x, b.y + 1, b.z, { r: b.uk * 3 });
    hapusBangunan(G, b);
    if (b === G.istanaKita) { G.status = 'kalah'; pesan(G, 'Istanamu runtuh...', 'bahaya', 99); }
    else if (b === G.istanaMusuh) { G.status = 'menang'; pesan(G, `${G.I.nama} jatuh!`, 'baik', 99); }
    else if (b.sisi === 0) pesan(G, `${b.D.nama} hancur!`, 'buruk', 3);
  }
}

function rapalPemain(G, id, x, z) {
  if (!G.sihirKu.includes(id)) return 'Belum punya sihir ini';
  if (G.sihir[id] > 0) return 'Sihir belum siap';
  if (!G.kapten || G.kapten.hp <= 0) return 'Kaptenmu sedang tumbang';
  rapalSihir(G, id, x, z, 0);
  G.sihir[id] = SIHIR[id].cd;
  G.kapten.yaw = Math.atan2(x - G.kapten.x, z - G.kapten.z);
  return '';
}
function dagang(G, jenis, jual) {
  const [hj, hb] = HARGA_DAGANG[jenis], n = 10;
  if (jual) { if (G.res[jenis] < n) return `${jenis} kurang`; G.res[jenis] -= n; G.res.emas += n * hj; }
  else { if (G.res.emas < n * hb) return 'Emas kurang'; G.res.emas -= n * hb; G.res[jenis] += n; }
  return '';
}
