// Service worker cua website Long Son (chi dang ky o ban production, xem src/registerServiceWorker.js).
// - Trang HTML va du lieu /data/*.json: uu tien mang, mat mang thi dung ban da luu.
// - File /assets/* (ten co hash): lay tu cache truoc.
// - Anh: tra ban da luu ngay, dong thoi cap nhat ngam.
// - Khong dong vao /api/* (chatbot) va /maps/* (PMTiles dung Range request, Cache API khong luu duoc 206).
// Doi CACHE_NAME khi muon xoa toan bo cache cu tren may nguoi dung.
const CACHE_NAME = 'longson-v1';
const PRECACHE = ['/', '/ban-do/', '/data/destinations.json', '/data/longson-boundary.geojson', '/favicon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .catch(() => undefined)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

async function putInCache(request, response) {
  if (response && response.ok && response.status === 200 && response.type === 'basic') {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response.clone());
  }
  return response;
}

async function networkFirst(request, cacheKey = request) {
  try {
    return await putInCache(cacheKey, await fetch(request));
  } catch (error) {
    const cached = await caches.match(cacheKey);
    if (cached) return cached;
    throw error;
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  return cached || putInCache(request, await fetch(request));
}

async function staleWhileRevalidate(request, event) {
  const cached = await caches.match(request);
  const refresh = fetch(request)
    .then((response) => putInCache(request, response))
    .catch(() => undefined);
  if (cached) {
    event.waitUntil(refresh);
    return cached;
  }
  const response = await refresh;
  return response || Response.error();
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('range')) return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/maps/')) return;

  if (request.mode === 'navigate') {
    const page = url.pathname.startsWith('/ban-do') ? '/ban-do/' : '/';
    event.respondWith(networkFirst(request, page));
    return;
  }
  if (url.pathname.startsWith('/data/')) {
    event.respondWith(networkFirst(request, url.pathname));
    return;
  }
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(cacheFirst(request));
    return;
  }
  event.respondWith(staleWhileRevalidate(request, event));
});
