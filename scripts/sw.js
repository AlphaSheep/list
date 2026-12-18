const prefix = `basket:${self.registration.scope}:`;
const cacheName = prefix + version;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(prefix) && name !== cacheName)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;

  const url = new URL(request.url);
  const entry = new URL('./index.html', self.registration.scope);
  const isAppEntry = url.pathname === entry.pathname || url.pathname === new URL(self.registration.scope).pathname;
  const cacheKey = request.mode === 'navigate' && isAppEntry ? entry.href : request;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    // The build contains one static representation of each asset. A host may still send Vary: Origin.
    const cached = await cache.match(cacheKey, { ignoreVary: true });
    return cached ?? fetch(request);
  })());
});
