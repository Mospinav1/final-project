// AeroPrice service worker (skill: pwa-essentials).
// Caches the app shell (+ the pinned supabase-js module the shell imports). Never caches /api/ or Supabase calls/tokens.
const VERSION = "aeroprice-v2";
const SHELL = ["/", "/index.html", "/styles.css", "/app.js", "/manifest.webmanifest", "/icons/icon.svg", "/icons/icon-192.png", "/icons/apple-touch-icon.png"];
const MODULE_HOST = "https://esm.sh/"; // app.js imports supabase-js from here; without a cached copy the app cannot start offline.

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })));
    // Pre-cache the module imported by app.js (CORS request, so the module loader can use it). Best effort.
    try {
      const src = await (await c.match("/app.js")).text();
      const urls = [...src.matchAll(/from\s+["'](https:\/\/esm\.sh\/[^"']+)["']/g)].map((m) => m[1]);
      await Promise.all(urls.map(async (u) => { const r = await fetch(u, { mode: "cors" }); if (r.ok) await c.put(u, r); }));
    } catch { /* online use still works; the module is cached on first use below */ }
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
  if (!sameOrigin && !req.url.startsWith(MODULE_HOST)) return; // Supabase, photos etc. untouched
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
