// Lets the notebook open without internet: use the network when there is one, the saved copy when not.
const CACHE = 'prayer-notebook-v16';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'manifest.fr.webmanifest', 'manifest.ht.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const FONTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('prayer-notebook-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || (url.origin !== location.origin && !FONTS.includes(url.hostname))) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
      return res;
    }).catch(async () => (await caches.match(e.request, { ignoreSearch: true })) || Response.error())
  );
});
