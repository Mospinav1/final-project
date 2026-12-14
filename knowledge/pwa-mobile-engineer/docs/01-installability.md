# Installability (Chromium + iOS)
Checked 2026-12-14.
Sources: https://web.dev/articles/install-criteria · https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/

## Chromium (Android Chrome, desktop)
- HTTPS; manifest with `name` or `short_name`, `icons` incl. a 192 px and a 512 px, `start_url`, `display` of standalone/fullscreen/minimal-ui/window-controls-overlay; `prefer_related_applications` absent or false.
- Engagement: user has tapped the page once and viewed it >= 30 s (per web.dev page).
- The web.dev page does not list a service worker as a criterion; we still ship one for offline.
- `beforeinstallprompt` fires when criteria are met: save the event, show our own Install button, call `prompt()` on tap.

## iOS / iPadOS Safari
- No install prompt. Users use Share -> Add to Home Screen. We show a one-time hint.
- Manifest needed with `display` standalone or fullscreen, otherwise the site is saved as a plain bookmark.
- Manifest icons supported since 15.4, but `apple-touch-icon` in the `<head>` takes precedence if both exist. Keep both (180 px apple-touch-icon).
- `id` in manifest supported from 16.4. Without any icon iOS makes a letter monogram.
- Since 16.4 other browsers on iPhone can offer Add to Home Screen only if the browser app has Apple's web-browser entitlement; do not promise it. Tell the owner to use Safari.
- Safari/iOS-only meta tags we use: apple-mobile-web-app-capable, apple-mobile-web-app-status-bar-style, apple-mobile-web-app-title.
