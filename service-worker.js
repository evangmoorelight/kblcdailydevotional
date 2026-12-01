const CACHE_VERSION = 'kblc-offline-v1';
const CORE_FILES = [
  './', './index.html', './manifest.webmanifest',
  './pastor-billmatt-circle.jpg', './kblc-icon-192.png', './kblc-icon-512.png'
];
const OPTIONAL_FILES = [
  './kblc-logo.png', './hero-photo.jpg', './sge-group.jpg'
];
const SPREAKER_API = 'https://api.spreaker.com/v2/';

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    for (const url of CORE_FILES) {
      try { const response = await fetch(url); if (response.ok) await cache.put(url, response); } catch (_) {}
    }
    for (const url of OPTIONAL_FILES) {
      try { const response = await fetch(url); if (response.ok || response.type === 'opaque') await cache.put(url, response); } catch (_) {}
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('kblc-offline-') && key !== CACHE_VERSION).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => { if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting(); });

async function networkFirst(request, cacheName, ignoreSearch = false) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response && (response.ok || response.type === 'opaque')) {
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch (error) {
    const saved = await cache.match(request, { ignoreSearch });
    if (saved) return saved;
    throw error;
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_VERSION);
  const saved = await cache.match(request);
  if (saved) {
    fetch(request).then(response => { if (response.ok || response.type === 'opaque') cache.put(request, response); }).catch(() => {});
    return saved;
  }
  const response = await fetch(request);
  if (response && (response.ok || response.type === 'opaque')) cache.put(request, response.clone()).catch(() => {});
  return response;
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);

  // Keep the latest successful Spreaker API responses for offline devotional reading.
  if (url.origin === 'https://api.spreaker.com' && url.pathname.startsWith('/v2/')) {
    event.respondWith(networkFirst(request, CACHE_VERSION, true));
    return;
  }

  // Cache images (including devotional artwork) as they are viewed.
  if (request.destination === 'image') {
    event.respondWith(cacheFirst(request).catch(() => caches.match(request)));
    return;
  }

  if (url.origin === self.location.origin) {
    if (request.mode === 'navigate') {
      event.respondWith((async () => {
        try {
          const response = await fetch(request);
          const cache = await caches.open(CACHE_VERSION);
          cache.put('./index.html', response.clone()).catch(() => {});
          return response;
        } catch (_) {
          return (await caches.match(request)) || (await caches.match('./index.html')) || Response.error();
        }
      })());
      return;
    }
    event.respondWith(cacheFirst(request).catch(() => caches.match(request)));
  }
});
