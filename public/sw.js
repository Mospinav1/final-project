// AeroPrice service worker (skill: pwa-essentials).
// Caches the app shell (including the bundled supabase-js in /vendor/). Never caches /api/ or Supabase calls/tokens.
const VERSION = "aeroprice-v3";
const SHELL = ["/", "/index.html", "/styles.css", "/app.js", "/manifest.webmanifest", "/icons/icon.svg", "/icons/icon-192.png", "/icons/apple-touch-icon.png", "/vendor/supabase.js"];

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === location.origin;
  if (sameOrigin && url.pathname.startsWith("/api/")) return; // network only: user data and tokens never cached
  if (!sameOrigin) return; // Supabase, photos etc. untouched
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok && res.type !== "opaque") { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(async () => {
      const hit = await caches.match(req, { ignoreSearch: false });
      if (hit) return hit;
      if (req.mode === "navigate") return caches.match("/index.html"); // only pages fall back to the shell
      return Response.error();
    })
  );
});
