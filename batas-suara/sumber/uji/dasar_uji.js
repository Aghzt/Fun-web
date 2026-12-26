// memuat semua berkas simulasi dan dunia untuk Node
const fs = require('fs'), zl = require('zlib'), J = __dirname + '/../../js/', A = __dirname + '/../../aset/'; for (const f of ['dasar', 'pesawat', 'terbang', 'medan', 'gantung', 'senjata', 'dunia', 'pilot', 'misi']) if (fs.existsSync(J + f + '.js')) require(J + f + '.js');
let R = null; try { R = new Uint8Array(fs.readFileSync(__dirname + '/relief.bin')); } catch (e) { /* tanpa relief */ } globalThis.md = new Medan(JSON.parse(fs.readFileSync(A + 'dunia.json')), zl.gunzipSync(fs.readFileSync(A + 'tinggi.bin.gz')), R);
globalThis.maju = (D, t, tiap) => { const n = Math.round(t * 60); for (let i = 0; i < n; i++) { D.langkah(1 / 60); if (tiap && tiap(i)) return i / 60; D.kabar.length = 0; } return t; };
