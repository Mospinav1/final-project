# Service worker caching rules
Checked 2026-12-14.
Source: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching

- Precache in `install` with `event.waitUntil(cache.addAll([...]))`; if any URL fails, install fails.
- Strategies: cache-first (static, versioned), stale-while-revalidate, network-first (fresh preferred, stale ok), network-only (not intercepted).
- Version the cache name; delete old caches in `activate`. Bump it on each shell change.
- Clone responses before `cache.put`; only cache `res.ok`; never cache POST.
- Precached entries can be evicted; always keep a network fallback.
- Not calling `respondWith()` = browser does a normal fetch (how we leave `/api/*` and Supabase alone).

AeroPrice rules (skill pwa-essentials + our experience, 2026-12-14):
- Shell: network-first with cache fallback so new deploys show; navigations fall back to /index.html, other requests must NOT (HTML for a JS request breaks the app).
- Never cache `/api/*`, Supabase calls, auth tokens or other users' data. User's own past valuations belong in IndexedDB/localStorage, cleared on sign-out (not yet built).
- Cross-origin module imports (app.js imports supabase-js from esm.sh) must be cached in CORS mode with `fetch(url,{mode:"cors"})`; `cache.addAll` makes no-cors opaque responses that module scripts cannot use. Otherwise the app cannot start offline.
- Serve `/sw.js` with `Cache-Control: no-cache` (done in netlify.toml).
