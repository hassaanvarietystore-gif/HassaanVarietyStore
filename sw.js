/* ============================================================
   HASSAAN VARIETY STORE — Service Worker
   Makes every image load instantly:
   1. Images are served cache-first (instant on repeat views).
   2. On activation and on request, ALL site images are warmed
      into the cache in the background, so pages opened later
      (Products, Gallery, ...) render instantly on the first visit too.
   3. Site pages/CSS/JS use stale-while-revalidate.
   ============================================================ */

const CACHE = 'hvs-instant-v1';
const MANIFEST_URL = 'image-manifest.json';
const IMG_EXT = /\.(png|jpe?g|webp|gif|svg|ico)(\?|$)/i;
const STATIC_EXT = /\.(css|js|woff2?|ttf|eot)(\?|$)/i;
const CORE_ASSETS = ['index.html', 'style.css', 'script.js', 'image-manifest.json'];

/* Offline placeholder so a missing image shows a soft gray box, not a broken icon */
const PLACEHOLDER = new Response(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300">' +
    '<rect width="100%" height="100%" fill="#f1f5f9"/>' +
    '<text x="50%" y="50%" fill="#94a3b8" font-family="sans-serif" font-size="14" text-anchor="middle">Loading…</text>' +
  '</svg>',
  { headers: { 'Content-Type': 'image/svg+xml' } }
);

let warming = false;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => warmAllImages())
  );
});

/* The page asks the worker to warm images (runs on every page load) */
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'warm-images') warmAllImages();
});

/* ---------- Background warming of every image in the manifest ---------- */
async function warmAllImages() {
  if (warming) return;
  warming = true;
  try {
    const cache = await caches.open(CACHE);
    let urls = [];
    try {
      const res = await fetch(MANIFEST_URL);
      if (res && res.ok) urls = await res.json();
    } catch (_) { /* offline or first run */ }
    if (!Array.isArray(urls) || urls.length === 0) return;

    let index = 0;
    const CONCURRENCY = 4;
    async function worker() {
      while (index < urls.length) {
        const url = urls[index++];
        try {
          if (await cache.match(url)) continue;      /* already instant */
          const res = await fetch(url, { mode: 'no-cors' });
          if (res) await cache.put(url, res);
        } catch (_) { /* skipped; retried on next warm run */ }
      }
    }
    await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  } catch (_) {
    /* ignore */
  } finally {
    warming = false;
  }
}

/* ---------- Strategies ---------- */

/* Images: cache-first → instant; network otherwise; gray box if offline */
async function imageStrategy(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  try {
    const res = await fetch(request);
    if (res) {
      try { await cache.put(request, res.clone()); } catch (_) {}
    }
    return res;
  } catch (_) {
    return PLACEHOLDER.clone();
  }
}

/* Pages / CSS / JS: stale-while-revalidate (instant + always fresh) */
async function staleWhileRevalidate(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request, { ignoreSearch: true });
  const network = fetch(request)
    .then((res) => {
      if (res && res.ok) {
        try { cache.put(request, res.clone()); } catch (_) {}
      }
      return res;
    })
    .catch(() => null);

  if (cached) {
    /* refresh in the background for next time */
    network.then(() => {}).catch(() => {});
    return cached;
  }
  const res = await network;
  if (res) return res;
  /* offline fallback: serve the cached home page for navigations */
  if (request.mode === 'navigation') {
    const home = await cache.match('index.html');
    if (home) return home;
  }
  return Response.error();
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  let url;
  try { url = new URL(request.url); } catch (_) { return; }

  const isLocal = url.origin === self.location.origin;
  const isImage =
    IMG_EXT.test(url.pathname + url.search) ||
    url.hostname === 'i.ibb.co' ||
    url.hostname === 'images.pexels.com';

  if (isImage) {
    event.respondWith(imageStrategy(request));
    return;
  }

  /* same-origin pages/assets + pinned CDN assets (Font Awesome etc.) */
  if (isLocal || STATIC_EXT.test(url.pathname)) {
    event.respondWith(staleWhileRevalidate(request));
    return;
  }

  /* anything else (Google Maps iframe, wa.me, tel: …) → normal network */
});
