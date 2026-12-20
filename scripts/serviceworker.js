const scope = new URL(self.registration.scope);
const entry = new URL('index.html', scope);
const appShellUrl = new URL(appShell, scope).href;
const prefix = `basket:${scope.href}:`;
const cacheName = prefix + version;

self.addEventListener('install', event => {
  // A new Cache Storage entry can still get an old manifest or icon from the HTTP cache.
  const requests = assets.map(url => new Request(url, { cache: 'reload' }));
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(requests)));
});

self.addEventListener('message', event => {
  if (event.data === 'activate-update') event.waitUntil(self.skipWaiting());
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
  if (request.method !== 'GET' || !request.url.startsWith(scope.href)) return;

  const url = new URL(request.url);
  const isAppEntry = url.pathname === entry.pathname || url.pathname === scope.pathname;
  const cacheKey = request.mode === 'navigate' && isAppEntry ? appShellUrl : request;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    // The build contains one static representation of each asset. A host may still send Vary: Origin.
    const cached = await cache.match(cacheKey, { ignoreVary: true });
    return cached ?? fetch(request);
  })());
});
