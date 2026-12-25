// bareng.js [jeda ms] [goyang] [hilang] [awalan foto] : dua halaman sungguhan bertemu lewat kode ruangan, bertarung sampai selesai, main lagi, lalu salah satu pergi.
// JALUR=mqtt memakai papan cadangan di port 9300. Butuh perantara lokal (balap-senja/sumber/uji/perantara.js) dan server statis di akar repo. Alamat halaman dari variabel ALAMAT.
const { chromium } = require('playwright'), U = process.env.ALAMAT || 'http://localhost:8765/Fun-web/tarung/';
const [ms, gy, hl] = [+(process.argv[2] ?? 40), +(process.argv[3] ?? 10), +(process.argv[4] ?? .01)], foto = process.argv[5] || '';

function pasangUji([ms, gy, hl]) {
  // jaringan buatan: jeda, goyangan, dan paket hilang
  const L = Tali.prototype.lempar, T = Tali.prototype.tulis; let tp = 0;
  Tali.prototype.lempar = function (x) { if (Math.random() < hl) return; setTimeout(() => L.call(this, x), ms + (Math.random() - .5) * 2 * gy); };
  Tali.prototype.tulis = function (o) { const t = Math.max(performance.now() + ms + Math.random() * gy, tp); tp = t; setTimeout(() => T.call(this, o), t - performance.now()); };
  // gambar hanya saat difoto, pertarungan jalan sesuai jam sungguhan
  const g0 = Layar.gambar.bind(Layar); window.GB = 0; Layar.gambar = k => { if (GB) g0(k); };
  window.ACR = {}; const t0 = tangani; tangani = e => { ACR[e.j] = (ACR[e.j] || 0) + 1; t0(e); };
  const O = {}; masukan = () => { if (O.W !== W) Object.assign(O, { W, o: new Otak(2, Math.random) }); return O.o.pikir(W.f[AK]); };
  let l = performance.now(); window.MC = 0;
  setInterval(() => { const n = performance.now(), dt = Math.min(.05, (n - l) / 1000); l = n; if (!$('#sinyal').hidden) MC += dt; satu(dt); }, 15);
}

(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-features=WebRtcHideLocalIpsWithMdns', '--disable-renderer-backgrounding', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows'] }), galat = [], H = [];
  const buka = async (q, w, h) => {
    const cx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }), p = await cx.newPage(), n = H.length; H.push(p); p.setDefaultTimeout(45000);
    p.on('pageerror', e => galat.push(n + ': ' + e.message.slice(0, 260) + (e.stack || '').split('\n')[1]));
    await p.addInitScript(mqtt => { window.__diam = 1; window.__cepat = 1; window.__jaring = { temu: { url: mqtt ? 'ws://127.0.0.1:9199/x' : 'ws://127.0.0.1:9100/peerjs' }, es: { iceServers: [] }, mqtt: mqtt ? ['ws://127.0.0.1:9300/'] : [] }; const f = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return f.call(this, t, t === 'webgl2' ? { ...o, preserveDrawingBuffer: true } : o); }; }, process.env.JALUR === 'mqtt');
    await p.goto(U + q); await p.waitForFunction(() => window.__siap); await p.evaluate(pasangUji, [ms, gy, hl]); return p;
  };
  const potret = async (p, n, t = 500) => { if (!foto) return; await p.evaluate(() => { GB = 1; }); await p.waitForTimeout(t); await p.screenshot({ path: foto + n + '.jpg', type: 'jpeg', quality: 86 }); await p.evaluate(() => { GB = 0; }); };
  const semua = (f, o = {}) => Promise.all(H.map(p => p.waitForFunction(f, null, { polling: 200, ...o })));
  const A = await buka('', 412, 808); await A.tap('#mTeman'); await A.tap('#bT'); await A.waitForSelector('#bO'); const kode = await A.textContent('#bO'); await potret(A, 'kode');
  const B = await buka('?ruang=' + kode, 844, 390); console.log('kode', kode, 'terisi', await B.inputValue('#bK')); await B.tap('#bF button'); await semua(() => mode === 'pilih'); console.log('bertemu');
  await A.tap('#pKisi button[data-id=lila]'); await B.tap('#pKisi button[data-id=belang]'); await A.waitForFunction(() => /Belang/.test($('#pTeman').textContent)); await B.waitForTimeout(250);
  console.log('A melihat:', await A.textContent('#pTeman'), '| B melihat:', await B.textContent('#pTeman')); await potret(A, 'pa'); await potret(B, 'pb');
  await B.tap('#pOke'); await B.waitForTimeout(150); await B.tap('#pOke'); await A.tap('#pOke'); await A.waitForTimeout(150); await A.tap('#pOke'); await A.waitForTimeout(150); await A.evaluate(() => { P_.arena = 'karang'; P_.perlu = 1; }); await A.tap('#pOke');
  await semua(() => mode === 'tarung'); console.log('mulai, rtt dan jeda tombol', await A.evaluate(() => [Math.round(Bareng.rtt), Bareng.G.tunda]), await B.evaluate(() => [Math.round(Bareng.rtt), Bareng.G.tunda, AK]));
  if (foto) { await A.waitForTimeout(6500); await potret(A, 'ta', 260); await potret(B, 'tb', 260); }
  const pantau = setInterval(async () => { try { console.log('  jalan', JSON.stringify(await A.evaluate(() => W && [W.n, W.fase, W.f.map(f => Math.round(f.hp)), Bareng.G.ulang]))); } catch (e) { /* halaman ditutup */ } }, 15000); await semua(() => sudahHasil, { timeout: 150000 }); clearInterval(pantau);
  for (const [i, p] of H.entries()) console.log(i ? 'tamu' : 'tuan', JSON.stringify(await p.evaluate(() => { const G = Bareng.G; return { menang: W.menang, skor: W.skor.join('-'), hp: W.f.map(f => f.hp), ketukan: G.n, gulung: G.ulang, terdalam: G.dalam, beda: G.beda, macet: +MC.toFixed(2), judul: $('#hasil h2').textContent, catatan: Bareng.skor.join(':'), kena: ACR.kena, sinema: ACR.sinema || 0 }; })));
  await potret(B, 'hasil', 400);
  await B.evaluate(() => $$('#hStiker button')[1].click()); await A.waitForFunction(() => /Waduh/.test($('#umum').textContent)); await A.evaluate(() => $('#hasil .aksi button').click()); await B.waitForFunction(() => /main lagi/.test($('#hTeman').textContent)); await B.evaluate(() => $('#hasil .aksi button').click());
  await semua(() => mode === 'tarung' && !sudahHasil && W && W.n > 5 && W.n < 900); console.log('main lagi jalan, babak', await A.evaluate(() => Bareng.no)); await A.waitForTimeout(5000); console.log('beda sidik babak dua:', await A.evaluate(() => Bareng.G.beda), await B.evaluate(() => Bareng.G.beda));
  console.log('membuka jeda tidak menghentikan laga:', await B.evaluate(async () => { bukaJeda(); const a = W.n; await new Promise(r => setTimeout(r, 400)); return W.n > a; }));
  await B.close(); await A.waitForFunction(() => mode === 'judul' && !$('#lembar').hidden, null, { timeout: 25000 }); console.log('tuan setelah tamu pergi:', await A.textContent('#lembar h2'));
  console.log(galat.length ? 'GALAT ' + [...new Set(galat)].join('\n') : 'bersih'); await b.close();
})().catch(e => { console.log('GAGAL', e.message.slice(0, 600)); process.exit(1); });
