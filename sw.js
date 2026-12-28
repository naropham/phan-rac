// Ưu tiên mạng để lịch luôn mới; mất mạng thì dùng bản đã lưu.
const CACHE = 'phan-rac-v3';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'core.js', 'art.js', 'qr.js', 'sheet.js', 'i18n.js', 'data/items.js', 'data/lang.js', 'data/arakawa.json',
  'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('phan-rac-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(e.request, { ignoreSearch: true });
    const network = fetch(e.request).then((res) => {
      if (res.ok) e.waitUntil(cache.put(e.request, res.clone()));
      return res;
    });
    if (!cached) return network;
    // Mạng yếu: quá 3 giây thì dùng bản đã lưu.
    const timeout = new Promise((ok) => setTimeout(ok, 3000, cached));
    return Promise.race([network.catch(() => cached), timeout]);
  })());
});
