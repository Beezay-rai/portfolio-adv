/* Portfolio service worker – offline support & asset caching. */
const VERSION = "v1";
const STATIC_CACHE = `static-${VERSION}`;
const PAGES_CACHE = `pages-${VERSION}`;
const IMAGES_CACHE = `images-${VERSION}`;
const OFFLINE_URL = "/offline";

const PRECACHE = [OFFLINE_URL, "/pwa-icon/192", "/pwa-icon/512"];

// Private, authenticated pages: always from the network, never cached.
const PRIVATE = [/^\/admin/, /^\/mfa/, /^\/settings/, /^\/auth/];
// Never intercept API routes.
const BYPASS = [/^\/api\//];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  const keep = new Set([STATIC_CACHE, PAGES_CACHE, IMAGES_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !keep.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trim(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

// Pages: network first, fall back to the cached copy, then the offline page.
async function networkFirstPage(request) {
  const cache = await caches.open(PAGES_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      cache.put(request, response.clone());
      trim(PAGES_CACHE, 50);
    }
    return response;
  } catch {
    const cached = await cache.match(request, { ignoreVary: true });
    return cached || (await caches.match(OFFLINE_URL)) || Response.error();
  }
}

// Private pages: network only, show the offline page if there is no connection.
async function networkOnlyPage(request) {
  try {
    return await fetch(request);
  } catch {
    return (await caches.match(OFFLINE_URL)) || Response.error();
  }
}

// Hashed build assets & fonts never change: cache first.
async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) (await caches.open(cacheName)).put(request, response.clone());
  return response;
}

// Images: serve from cache immediately, refresh in the background.
async function staleWhileRevalidate(request, cacheName, max) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const network = fetch(request)
    .then((response) => {
      if (response.ok || response.type === "opaque") {
        cache.put(request, response.clone());
        trim(cacheName, max);
      }
      return response;
    })
    .catch(() => cached);
  return cached || network;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;

  // Supabase public storage images (project covers, post images, etc.)
  if (!sameOrigin) {
    if (url.pathname.startsWith("/storage/v1/object/public/") && request.destination === "image") {
      event.respondWith(staleWhileRevalidate(request, IMAGES_CACHE, 100));
    }
    return;
  }

  if (BYPASS.some((re) => re.test(url.pathname))) return;

  // React Server Component payloads used by client-side navigation – let Next handle them.
  if (request.headers.get("RSC") === "1" || url.searchParams.has("_rsc")) return;

  const isPrivate = PRIVATE.some((re) => re.test(url.pathname));

  if (request.mode === "navigate") {
    event.respondWith(isPrivate ? networkOnlyPage(request) : networkFirstPage(request));
    return;
  }

  if (url.pathname.startsWith("/_next/static/") || request.destination === "font") {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  if (isPrivate) return;

  if (url.pathname.startsWith("/_next/image") || request.destination === "image") {
    event.respondWith(staleWhileRevalidate(request, IMAGES_CACHE, 100));
  }
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});
