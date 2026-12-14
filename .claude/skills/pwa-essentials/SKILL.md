---
name: pwa-essentials
description: "Installable PWA checklist for AeroPrice: manifest, icons, service worker caching rules, iOS Add to Home Screen, camera input, image resizing. Use for front-end shell work."
user-invocable: false
---

# PWA essentials

- `manifest.webmanifest`: name, short_name, start_url `/`, display `standalone`, theme/background colours, icons 192 and 512 (+ maskable), `apple-touch-icon` 180.
- Service worker: cache the app shell (HTML/CSS/JS/icons) and the user's **own** past valuations; network-first for `/api/*`; never cache auth tokens or other users' data.
- Offline: show past valuations and "New valuations need a connection".
- iOS has no install prompt: show a one-time hint "Share → Add to Home Screen". Android: use `beforeinstallprompt` for an Install button.
- Photos: `<input type="file" accept="image/*" capture="environment" multiple>`; resize with canvas to ≤ 1,568 px long edge, JPEG ~0.85, strip EXIF.
- Docs: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps · https://web.dev/articles/install-criteria
