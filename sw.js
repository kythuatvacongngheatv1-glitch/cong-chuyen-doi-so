// Chỉ lưu phần vỏ của app (trang khung, icon). Nội dung luôn lấy trực tiếp từ Apps Script, không lưu trên máy.
const CACHE = 'cong-cds-v2';
const SHELL = ['./', 'manifest.webmanifest', 'trong-dong-192.png', 'trong-dong-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('cong-cds-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Ưu tiên bản mới trên mạng, mất mạng mới dùng bản đã lưu
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
    }
    return res;
  }).catch(async () =>
    (await caches.match(e.request, { ignoreSearch: true })) ||
    (e.request.mode === 'navigate' && await caches.match('./')) ||
    Response.error()));
});
