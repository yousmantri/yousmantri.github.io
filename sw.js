// sw.js —— 缓存控制页面，让"安装到主屏幕"后的应用在没有网络时也能打开。
// 以后更新了页面文件，把下面 CACHE 的版本号改一下（v1 → v2）即可让旧缓存失效。
const CACHE = 'ble-light-v1';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    // 优先走网络拿最新版本；离线（或网络失败）时退回缓存
    fetch(e.request)
      .then((resp) => {
        const copy = resp.clone();
        if (resp.ok && new URL(e.request.url).origin === self.location.origin) {
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return resp;
      })
      .catch(() =>
        caches.match(e.request).then((hit) => hit || caches.match('./index.html'))
      )
  );
});
