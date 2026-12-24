const CACHE_NAME = "siswamy-shell-v1";
const OFFLINE_URL = "/offline";
const CORE_ASSETS = [
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url)));

      // Extract stylesheet/script assets referenced by /offline so it renders styled offline
      try {
        const offlineRes = await cache.match(OFFLINE_URL);
        if (offlineRes) {
          const html = await offlineRes.text();
          const assetMatches =
            html.match(
              /\/_next\/static\/[A-Za-z0-9_./%-]+\.(?:css|js|woff2)/g
            ) || [];
          const uniqueAssets = [...new Set(assetMatches)];
          await Promise.allSettled(uniqueAssets.map((url) => cache.add(url)));
        }
      } catch {
        // Non-fatal; runtime fetch handler still caches static assets
      }
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept API routes or the service worker script itself
  if (url.pathname.startsWith("/api/") || url.pathname === "/sw.js") return;

  // Network-first for HTML page navigations, falling back to /offline
  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request);
          if (url.pathname === OFFLINE_URL && response.ok) {
            const cache = await caches.open(CACHE_NAME);
            cache.put(OFFLINE_URL, response.clone());
          }
          return response;
        } catch {
          const cache = await caches.open(CACHE_NAME);
          const cachedOffline = await cache.match(OFFLINE_URL);
          return (
            cachedOffline ||
            new Response(
              "Offline. Call Talian HEAL 15555 (mental health) or NSRC 997 (scam help).",
              {
                status: 503,
                headers: { "Content-Type": "text/plain; charset=utf-8" },
              }
            )
          );
        }
      })()
    );
    return;
  }

  // Cache-first for static build assets and icons
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/")
  ) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE_NAME);
        const cached = await cache.match(request);
        if (cached) return cached;

        try {
          const response = await fetch(request);
          if (response.ok) cache.put(request, response.clone());
          return response;
        } catch {
          return Response.error();
        }
      })()
    );
  }
});