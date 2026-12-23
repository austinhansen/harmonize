// Makes Harmonize open without a connection. The page and its code are fetched fresh whenever
// the server can be reached, so an update shows up on the next load; pictures and fonts come
// from the cache. Scoring itself is done by the server, so totals wait for a connection (the page
// says so and keeps your entries).

const CACHE = 'harmonize-1';

// Everything the page loads. A test in src/main.rs checks this against the files in static/.
const FILES = [
  '/',
  '/app.css',
  '/app.js',
  '/scene.js',
  '/fireworks.js',
  '/manifest.webmanifest',
  '/icon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/maskable-512.png',
  '/icons/apple-touch-icon.png',
  '/fonts/grandstander.woff2',
  '/fonts/figtree.woff2',
  '/assets/animal-bird.webp',
  '/assets/card-0.webp',
  '/assets/card-1.webp',
  '/assets/card-2.webp',
  '/assets/card-3.webp',
  '/assets/card-4.webp',
  '/assets/card-5.webp',
  '/assets/logo.webp',
  '/assets/sky-0.webp',
  '/assets/sky-1.webp',
  '/assets/sky-2.webp',
  '/assets/sky-3.webp',
];

// Fetched fresh when possible: these change with each release.
const FRESH = new Set(['/', '/app.css', '/app.js', '/scene.js', '/fireworks.js', '/manifest.webmanifest']);

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  const path = request.mode === 'navigate' ? '/' : url.pathname;
  if (!FILES.includes(path)) return;
  event.respondWith(FRESH.has(path) ? fresh(path) : cached(path));
});

async function fresh(path) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(path, { cache: 'no-cache' });
    if (response.ok) await cache.put(path, response.clone());
    return response;
  } catch {
    return (await cache.match(path)) ?? Response.error();
  }
}

async function cached(path) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(path);
  if (hit) return hit;
  const response = await fetch(path);
  if (response.ok) await cache.put(path, response.clone());
  return response;
}
