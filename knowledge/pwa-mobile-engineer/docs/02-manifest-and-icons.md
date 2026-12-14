# Manifest and icons
Checked 2026-12-14.
Sources: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest · https://web.dev/articles/install-criteria

- Required-in-practice members: name/short_name, icons (PNG 192 + 512), start_url, display, plus theme_color and background_color (background_color + name + icon build the splash screen).
- `display: standalone` = app window without browser UI. `scope` limits which URLs stay inside the app.
- Maskable icon: separate entry with `"purpose": "maskable"` (512x512). The OS crops it, so keep the logo inside the central safe zone (circle ~80 % of width; MDN member reference, not the page above) and fill the whole square with the background colour.
- Do not mix `"any maskable"` in one entry; use two entries.
- apple-touch-icon: 180x180 PNG, opaque (iOS fills transparency with black), linked from `<head>`.
- Serve the manifest as `application/manifest+json` and link it with `<link rel="manifest">`.
- This repo: public/manifest.webmanifest, public/icons/{icon-192,icon-512,icon-maskable-512,apple-touch-icon}.png and icon.svg. start_url is `/#/` (hash routes).
- Our CSP needs `manifest-src 'self'` (already in netlify.toml).
