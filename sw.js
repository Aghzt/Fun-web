// Service worker Pulau Langit: simpan file game supaya bisa dimainkan tanpa internet.
// Naikkan nomor versi setiap kali daftar file di bawah berubah.
const CACHE = 'pulau-langit-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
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

function saveCopy(req, res) {
  if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
  return res;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    // Halaman: coba internet dulu (supaya update cepat sampai), pakai simpanan kalau offline/lambat.
    const fromCache = () => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('./'));
    e.respondWith(new Promise(resolve => {
      let done = false;
      const timer = setTimeout(() => fromCache().then(r => { if (r && !done) { done = true; resolve(r); } }), 4000);
      fetch(req)
        .then(res => { clearTimeout(timer); saveCopy(req, res); if (!done) { done = true; resolve(res); } })
        .catch(() => { clearTimeout(timer); fromCache().then(r => { if (!done) { done = true; resolve(r || Response.error()); } }); });
    }));
    return;
  }

  // File lain (ikon, manifest): pakai simpanan dulu, ambil dari internet kalau belum ada.
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => saveCopy(req, res))));
});
