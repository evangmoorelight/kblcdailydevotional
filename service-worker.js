const CACHE_NAME = 'kblc-mobile-bible-v1';
const CORE = ['./', './index.html', './manifest.webmanifest', './kblc-logo.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(CORE.map(x => new Request(x, {cache:'reload'}))).catch(()=>{})));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('kblc-') && k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Cache Bible chapter responses after the first successful online request.
  if (url.hostname === 'bible-api.com') {
    event.respondWith(caches.open(CACHE_NAME).then(async cache => {
      const cached = await cache.match(req);
      if (cached) return cached;
      try {
        const response = await fetch(req);
        if (response.ok) cache.put(req, response.clone());
        return response;
      } catch (e) {
        return cached || new Response(JSON.stringify({error:'This chapter has not been downloaded for offline use yet.'}), {
          status: 503, headers: {'Content-Type':'application/json'}
        });
      }
    }));
    return;
  }
  if (url.origin === self.location.origin) {
    event.respondWith((async()=>{
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(req);
        if (response.ok && (req.destination === 'document' || req.destination === 'style' || req.destination === 'script' || req.destination === 'image' || url.pathname.endsWith('.webmanifest'))) {
          cache.put(req, response.clone());
        }
        return response;
      } catch (e) {
        return (await cache.match(req)) || (await cache.match('./index.html')) || Response.error();
      }
    })());
  }
});
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});
