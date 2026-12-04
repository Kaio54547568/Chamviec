const PRECACHE_NAME = 'chamviec-precache-v1';
const RUNTIME_CACHE_NAME = 'chamviec-static-v1';
const OFFLINE_URL = '/offline.html';

const PRECACHE_ASSETS = [
  '/offline.html',
  '/manifest.webmanifest',
  '/logo.png',
  '/favicon.png',
];

const STATIC_DESTINATIONS = new Set([
  'script',
  'style',
  'image',
  'font',
  'manifest',
]);

const STATIC_ASSET_EXT_RE =
  /\.(?:js|mjs|css|png|jpg|jpeg|webp|svg|gif|ico|avif|woff2?|ttf|otf|webmanifest)$/i;

function isStaticAssetRequest(request, url) {
  if (STATIC_DESTINATIONS.has(request.destination)) {
    return true;
  }
  return STATIC_ASSET_EXT_RE.test(url.pathname);
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(PRECACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const activeCaches = new Set([PRECACHE_NAME, RUNTIME_CACHE_NAME]);
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((name) => !activeCaches.has(name))
            .map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Never intercept or cache non-GET requests (POST, PUT, DELETE, etc.).
  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);

  // Only handle same-origin requests.
  if (url.origin !== self.location.origin) {
    return;
  }

  // Strictly network-only for API routes, SW script, and Digital Asset Links.
  if (
    url.pathname === '/api' ||
    url.pathname.startsWith('/api/') ||
    url.pathname === '/sw.js' ||
    url.pathname.startsWith('/.well-known/')
  ) {
    return;
  }

  // Network-first for HTML navigation requests, falling back to /offline.html.
  const acceptHeader = request.headers.get('accept') || '';
  if (request.mode === 'navigate' || acceptHeader.includes('text/html')) {
    event.respondWith(
      fetch(request).catch(async () => {
        const cachedOffline = await caches.match(OFFLINE_URL);
        if (cachedOffline) {
          return cachedOffline;
        }
        return new Response(
          'Không có kết nối mạng / Offline. Vui lòng thử lại sau.',
          {
            status: 503,
            statusText: 'Service Unavailable',
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          }
        );
      })
    );
    return;
  }

  // Stale-while-revalidate for same-origin static assets (JS/CSS/images/fonts).
  if (isStaticAssetRequest(request, url)) {
    event.respondWith(
      caches.open(RUNTIME_CACHE_NAME).then(async (runtimeCache) => {
        const cachedResponse =
          (await runtimeCache.match(request)) || (await caches.match(request));

        const networkFetch = fetch(request)
          .then((networkResponse) => {
            if (
              networkResponse &&
              networkResponse.ok &&
              networkResponse.type === 'basic'
            ) {
              runtimeCache.put(request, networkResponse.clone());
            }
            return networkResponse;
          })
          .catch(() => undefined);

        if (cachedResponse) {
          event.waitUntil(networkFetch);
          return cachedResponse;
        }

        const freshResponse = await networkFetch;
        if (freshResponse) {
          return freshResponse;
        }

        return new Response('', {
          status: 504,
          statusText: 'Gateway Timeout',
        });
      })
    );
  }
});
