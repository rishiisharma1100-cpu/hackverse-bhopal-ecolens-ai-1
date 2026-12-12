/*
 * EcoLens AI service worker.
 *
 * Goal: once the app has been opened online, it keeps working offline —
 * including after the original server/laptop is switched off.
 *
 * Strategy:
 * - On install, cache index.html plus the hashed JS/CSS referenced by it.
 * - Navigations: network-first, fall back to the cached shell.
 * - Same-origin GETs: cache-first with ignoreVary, then network (and cache it).
 * - Cross-origin requests (Gemini API) are never intercepted or cached.
 */

const VERSION = "ecolens-v14";
const CACHE = `${VERSION}-app`;

async function cacheIndexAndAssets() {
  const cache = await caches.open(CACHE);

  // Fetch the shell fresh so we always capture the current hashed asset names.
  let html = "";
  try {
    const response = await fetch("/index.html", { cache: "reload" });
    if (response && response.ok) {
      await cache.put("/index.html", response.clone());
      await cache.put("/", response.clone());
      html = await response.text();
    }
  } catch {
    // If the network is unavailable during install, keep whatever is cached.
    const cached = (await cache.match("/index.html")) || (await cache.match("/"));
    if (cached) html = await cached.text();
  }

  const assetUrls = new Set();
  for (const match of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) {
    assetUrls.add(match[1]);
  }

  const staticUrls = [
    "/manifest.webmanifest",
    "/icons/icon-192.png",
    "/icons/icon-512.png",
    "/icons/icon-192-maskable.png",
    "/icons/icon-512-maskable.png",
    "/icons/apple-touch-icon.png",
  ];

  await Promise.all(
    [...assetUrls, ...staticUrls].map((url) =>
      cache.add(new Request(url, { cache: "reload" })).catch(() => undefined),
    ),
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      await cacheIndexAndAssets();
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

async function networkFirstDocument(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      await cache.put("/index.html", response.clone());
      await cache.put("/", response.clone());
    }
    return response;
  } catch {
    return (
      (await cache.match(request, { ignoreSearch: true, ignoreVary: true })) ||
      (await cache.match("/index.html", { ignoreVary: true })) ||
      (await cache.match("/", { ignoreVary: true })) ||
      new Response(
        '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>EcoLens AI</title></head><body style="font-family:system-ui;background:#020617;color:#e2e8f0;padding:2rem"><h1>EcoLens AI is offline</h1><p>Open the app once while online and it will keep working without a connection.</p></body></html>',
        { headers: { "Content-Type": "text/html; charset=utf-8" } },
      )
    );
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request, { ignoreSearch: true, ignoreVary: true });
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response && response.ok) {
      await cache.put(request, response.clone());
    }
    return response;
  } catch {
    return Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/sw.js") return;
  // The share link is generated on every launch — always read it from the network.
  if (url.pathname === "/share.json") return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirstDocument(request));
    return;
  }

  event.respondWith(cacheFirst(request));
});

// Allow the page to trigger an immediate update after a redeploy.
self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
