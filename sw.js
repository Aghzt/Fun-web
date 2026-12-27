// Service worker Fun Web: halaman utama dan Pulau Langit disimpan sejak awal, game lain tersimpan sesudah dibuka.
// Naikkan nomor versi setiap kali daftar file di bawah berubah.
const CACHE = 'fun-web-v24';
const ASSETS = [
  './', './manifest.webmanifest', './stik/js/alat.js', './stik/js/laptop.js', './stik/js/game/utama.js',
  ...['pulau', 'wiraswasta', 'kasir', 'batas-suara', 'pulang', 'balap', 'meja', 'raga', 'tarung', 'warung', 'drone', 'layar', 'imun', 'benteng', 'igd', 'kos'].map(n => `./seni/${n}.webp`), './seni/ikon-192.png', './tubuh/logo.svg',
  ...['unbounded', 'atkinson-next', 'pixelify-sans-400', 'pixelify-sans-700', 'literata', 'antonio', 'big-shoulders', 'kalam-400', 'bowlby-one', 'shrikhand', 'protest-strike', 'federo', 'b612-700', 'saira-800', 'dela-gothic', 'bungee'].map(n => `./fonts/${n}.woff2`),
  './pulau-langit/', './pulau-langit/manifest.webmanifest', './pulau-langit/icons/icon-192.png',
  ...['gambar', 'sprite-rpg', 'sprite-warga', 'sprite-liar', 'suara', 'kota', 'dunia', 'rpg', 'jiwa', 'warga', 'main'].map(n => `./pulau-langit/js/${n}.js`),
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  // Hanya hapus simpanan milik situs ini (nama lama: pulau-langit-v1 sampai v6).
  e.waitUntil(
    caches.keys()
      .then(async keys => {
        const lama = keys.filter(k => k !== CACHE && /^(pulau-langit|fun-web)-v/.test(k)); await Promise.all(lama.map(k => caches.delete(k))); await self.clients.claim();
        // Halaman utama yang masih versi lama dimuat ulang. Game yang sedang dimainkan dibiarkan.
        if (lama.length) for (const c of await self.clients.matchAll({ type: 'window' })) if (new URL(c.url).pathname === new URL('./', self.location).pathname) c.navigate(c.url).catch(() => { });
      })
  );
});

// Satu file hanya punya satu salinan: versi ?v=... yang lama dihapus saat yang baru disimpan.
function simpan(req, res) {
  if (!res || res.status !== 200) return;
  const u = new URL(req.url), kunci = u.origin + u.pathname.replace(/index\.html$/, '') + (req.mode === 'navigate' ? '' : u.search), salin = res.clone();
  caches.open(CACHE).then(c => c.delete(kunci, { ignoreSearch: true }).then(() => c.put(kunci, salin))).catch(() => { /* penyimpanan penuh */ });
}
const ambil = (req, longgar) => { const u = new URL(req.url); return caches.open(CACHE).then(c => c.match(u.origin + u.pathname.replace(/index\.html$/, '') + (req.mode === 'navigate' ? '' : u.search), { ignoreSearch: longgar })); };

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin || req.headers.has('range')) return;
  // Internet dulu supaya pembaruan cepat sampai. Kalau lambat, pakai simpanan dengan versi yang persis sama;
  // kalau putus sama sekali, versi apa pun yang ada.
  e.respondWith(new Promise(resolve => {
    let done = false, simpanan = null;
    const finish = r => { if (!done && r) { done = true; resolve(r); } };
    const timer = setTimeout(() => ambil(req, false).then(r => { if (!done) simpanan = r; finish(r); }), 4000);
    fetch(req, req.mode === 'navigate' ? { cache: 'no-cache' } : undefined) // halaman selalu diperiksa ulang
      .then(res => { clearTimeout(timer); simpan(req, res); finish(res); if (simpanan && req.mode === 'navigate' && res.status === 200 && res.headers.get('etag') !== simpanan.headers.get('etag')) self.clients.get(e.resultingClientId).then(c => c && c.postMessage({ baru: 1 })); })
      .catch(() => { clearTimeout(timer); ambil(req, true).then(r => { if (!done) { done = true; resolve(r || Response.error()); } }); });
  }));
});
