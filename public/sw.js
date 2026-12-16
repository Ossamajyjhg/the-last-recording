/* Service worker — The Last Recording
 * Goal: after the first visit the game launches and plays fully offline.
 * - Navigation: network-first (so updates arrive), falls back to the cached shell.
 * - Hashed build assets: cache-first. Google Fonts: stale-while-revalidate.
 * - On every successful navigation the page's own assets are (re)cached, so a new
 *   deploy updates the offline copy without needing to change this file.
 * Bump VERSION only to force-clear old caches.
 */
const VERSION = 'v1';
const CACHE = `the-last-recording-${VERSION}`;
const SCOPE = self.registration.scope; // works at any path (root or subfolder)
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const ATTR_RE = /(?:src|href)=["']([^"'#]+)["']/g;

async function cacheShellAssets(html, cache) {
  const urls = new Set();
  let m;
  while ((m = ATTR_RE.exec(html))) {
    try {
      const u = new URL(m[1], SCOPE);
      if (u.origin === self.location.origin) urls.add(u.href);
    } catch (_) { /* ignore malformed */ }
  }
  await Promise.all(
    [...urls].map(async (href) => {
      if (await cache.match(href)) return;
      try {
        const res = await fetch(href);
        if (res && res.ok) await cache.put(href, res);
      } catch (_) { /* offline or blocked: skip */ }
    })
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const res = await fetch(SCOPE, { cache: 'reload' });
      if (res.ok) {
        const html = await res.clone().text();
        await cache.put(SCOPE, res);
        await cacheShellAssets(html, cache);
      }
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // 1) Page navigations: network-first, offline fallback to cached shell.
  if (req.mode === 'navigate') {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        try {
          const res = await fetch(req);
          if (res.ok) {
            const copy = res.clone();
            event.waitUntil(
              (async () => {
                const html = await copy.clone().text();
                await cache.put(SCOPE, copy);
                await cacheShellAssets(html, cache);
              })()
            );
          }
          return res;
        } catch (_) {
          return (await cache.match(SCOPE)) || (await cache.match(SCOPE + 'index.html')) || Response.error();
        }
      })()
    );
    return;
  }

  // 2) Google Fonts: stale-while-revalidate (CSS response is opaque, that is fine).
  if (FONT_HOSTS.includes(url.hostname)) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        const cached = await cache.match(req);
        const network = fetch(req)
          .then((res) => {
            if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
            return res;
          })
          .catch(() => null);
        return cached || (await network) || Response.error();
      })()
    );
    return;
  }

  // 3) Same-origin files (hashed JS/CSS, icons, manifest): cache-first.
  if (url.origin === self.location.origin) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const res = await fetch(req);
          if (res.ok) cache.put(req, res.clone());
          return res;
        } catch (_) {
          return Response.error();
        }
      })()
    );
  }
});
