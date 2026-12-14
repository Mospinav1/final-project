# 5. Installable web app (PWA)

## What makes it installable
- Served over **HTTPS** (Netlify does this).
- A **web app manifest** (`manifest.webmanifest`) with `name`, `short_name`, `start_url`, `display: "standalone"`, `theme_color`, `background_color`, and icons at **192×192 and 512×512** (plus a maskable icon).
- A **service worker** that caches the app shell, so the app opens offline.
- **iPhone:** there is **no install prompt**. Users tap Share → **Add to Home Screen** in Safari. Add `<link rel="apple-touch-icon">` (180×180). The app should show a small "How to install" hint on iOS.
- **Android (Chrome):** shows an install option when the criteria are met; we can offer our own button via the `beforeinstallprompt` event.

## Offline behaviour for this app
Valuations need the internet (live listings), so offline we show: the app shell, the user's **past valuations** (cached), and a clear "You're offline: new valuations need a connection" message. **Never** cache API responses that contain other users' data or tokens.

## Camera and photos
`<input type="file" accept="image/*" capture="environment" multiple>` opens the camera or photo library on both iOS and Android. Resize in the browser (canvas) to about 1,568 px before upload.

## When would we need a native wrapper (Capacitor)?
Only for App Store / Play Store distribution, push notifications on older iOS, or native features we don't need. **Not needed for this project.**

## Sources
- MDN, Progressive web apps: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps
- MDN, Making PWAs installable: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable
- web.dev, Install criteria: https://web.dev/articles/install-criteria
- MDN, `capture` attribute: https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/capture
- Capacitor: https://capacitorjs.com/docs
