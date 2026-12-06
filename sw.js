// Meng Space 离线缓存 service worker
const CACHE = 'meng-space-v2';

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(['/'])).then(() => self.skipWaiting())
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
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;

  // 管理后台不做缓存：登录回调和 config.yml 更新需要始终拿到最新内容
  if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) {
    e.respondWith(fetch(e.request));
    return;
  }

  const isStatic =
    url.pathname.startsWith('/_astro/') ||
    /\.(png|jpe?g|webp|gif|svg|ico|woff2?|css|js|webmanifest)$/.test(url.pathname);

  if (isStatic) {
    // 静态资源缓存优先（带哈希，内容不变）
    e.respondWith(
      caches.match(e.request).then(
        (hit) =>
          hit ||
          fetch(e.request).then((res) => {
            const clone = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, clone));
            return res;
          })
      )
    );
  } else {
    // 页面网络优先，离线时回退缓存
    e.respondWith(
      fetch(e.request)
        .then((res) => {
          const clone = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, clone));
          return res;
        })
        .catch(() => caches.match(e.request).then((hit) => hit || caches.match('/')))
    );
  }
});
