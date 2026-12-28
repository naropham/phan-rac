// Mỗi bản có một kho riêng và phục vụ trọn bộ từ kho đó, để không bao giờ trộn HTML mới với CSS, JS cũ.
// VERSION do `npm run stamp` ghi, tính từ nội dung các file; trình duyệt thấy sw.js đổi thì tải bản mới.
const VERSION = '82eea3ac9c';
const CACHE = `phan-rac-${VERSION}`;
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'core.js', 'art.js', 'street.js', 'sky.js', 'gl.js', 'qr.js', 'sheet.js', 'i18n.js', 'data/items.js', 'data/lang.js', 'data/arakawa.json',
  'img/tokyo-tram.webp', 'img/tokyo-tram-depth.webp', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  // cache: 'reload' để bỏ qua bộ nhớ đệm của trình duyệt.
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('phan-rac-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const saved = await (await caches.open(CACHE)).match(e.request, { ignoreSearch: true });
    // Chạy thử trên máy: luôn lấy file mới để thấy ngay chỗ vừa sửa.
    if (LOCAL) return fetch(e.request).catch(() => saved ?? Response.error());
    return saved ?? fetch(e.request);
  })());
});
