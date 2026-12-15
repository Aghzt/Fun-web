// Service worker Pulau Langit: simpan file game supaya bisa dimainkan tanpa internet.
// Naikkan nomor versi setiap kali daftar file di bawah berubah.
const CACHE = 'pulau-langit-v6';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './js/gambar.js',
  './js/sprite-rpg.js',
  './js/sprite-warga.js',
  './js/sprite-liar.js',
  './js/suara.js',
  './js/kota.js',
  './js/dunia.js',
  './js/rpg.js',
  './js/jiwa.js',
  './js/warga.js',
  './js/main.js',
  './fonts/pixelify-sans-400.woff2',
  './fonts/pixelify-sans-700.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Simpan salinan tanpa ?v=..., supaya satu file hanya punya satu salinan.
// Hanya halaman utama game yang disimpan sebagai './'; halaman lain (mis. bajak-laut/) pakai alamatnya sendiri.
const AKAR = new URL('./', self.location).pathname;
function halamanUtama(u) { return u.pathname === AKAR || u.pathname === AKAR + 'index.html'; }
function saveCopy(req, res) {
  if (res && res.ok) {
    const u = new URL(req.url), key = req.mode === 'navigate' && halamanUtama(u) ? './' : u.origin + u.pathname, copy = res.clone();
    caches.open(CACHE).then(c => c.put(key, copy));
  }
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // Semua file: coba internet dulu (supaya update cepat sampai), pakai simpanan kalau offline/lambat.
  const fromCache = () => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' && halamanUtama(new URL(req.url)) ? caches.match('./') : null));
  e.respondWith(new Promise(resolve => {
    let done = false;
    const finish = r => { if (!done && r) { done = true; resolve(r); } };
    const timer = setTimeout(() => fromCache().then(finish), 4000);
    fetch(req)
      .then(res => { clearTimeout(timer); saveCopy(req, res); finish(res); })
      .catch(() => { clearTimeout(timer); fromCache().then(r => { if (!done) { done = true; resolve(r || Response.error()); } }); });
  }));
});
