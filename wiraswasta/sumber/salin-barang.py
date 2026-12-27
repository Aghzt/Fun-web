# Menyalin barang dagangan Kasir Senja (bentuk, label, 41 barang, uang mainan) jadi satu berkas js/barang.js yang berdiri sendiri.
import re, pathlib
D = pathlib.Path(__file__).resolve().parents[2]; K = D / 'kasir/js'; isi = []
for f in ('bentuk.js', 'label.js', 'barang.js', 'uang.js'):
    s = (K / f).read_text()
    if f == 'uang.js': s = s[:s.index('// lapis tambahan')]
    s = s.replace("'use strict';\n", ''); s = re.sub(r"^if \(typeof module.*$", '', s, flags=re.M); isi.append(s.strip())
a = '''// Barang dagangan pinjaman dari Kasir Senja. Berkas ini hasil salinan (sumber/salin-barang.py), jangan diubah tangan.
'use strict';
const BarangK = (() => {
'''
z = '''
  // salin semua model barang ke jaring kota. b_<id> utuh, b_<id>_r ringan. Bahan diterjemahkan ke bahan kota.
  const PETA = { 2: 28, 3: 28, 8: 27, 9: 27, 10: 28 };
  const salin = (T) => { const J = new Jala(); pasangBarang(J); for (const nm in J.M) { const m = J.M[nm]; T.model(nm, () => { const ke = new Map(); for (let q = m.o; q < m.o + m.n; q++) { const i = J.I[q]; let k = ke.get(i); if (k === undefined) { const f = i * 8, o = i * 32, b = J.u[o + 15]; k = T.t([J.f[f], J.f[f + 1], J.f[f + 2]], [J.s[o + 12] / 127, J.s[o + 13] / 127, J.s[o + 14] / 127], PETA[b] ?? 0, [J.u[o + 16] / 255, J.u[o + 17] / 255, J.u[o + 18] / 255], J.u[o + 19] / 255, J.f[f + 6], J.f[f + 7], (b === 8 || b === 9) ? J.u[o + 20] / 255 : 0); ke.set(i, k); } T.I.push(k); } }); } };
  return { BARANG, Label, salin, UANG, gambarUang };
})();
'''
(D / 'wiraswasta/js/barang.js').write_text(a + '\n'.join(isi) + z)
