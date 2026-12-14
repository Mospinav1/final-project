# ADR-0001: No front-end build step; supabase-js from esm.sh
Status: accepted (2026-12-14, as built)

## Context
The PWA is small (one `app.js`, hash routes). A bundler adds a toolchain, a second build, and source maps to manage. The browser needs only supabase-js for sign-in, reading its own role and uploading photos.

## Decision
`public/` is served as-is. `app.js` is an ES module and imports `https://esm.sh/@supabase/supabase-js@2.50.0` (exact version). CSP allows scripts and connections only from `'self'` and `https://esm.sh` (plus Supabase for connect/img).

## Consequences
- + No build for the UI; what is in the repo is what is deployed; the Agent Console can edit `public/` directly.
- - Third-party CDN in the trust path (availability and supply chain). esm.sh resolves sub-modules at runtime, so Subresource Integrity is impractical.
- - First load offline fails if esm.sh was never cached; the service worker only caches same-origin files.
- Revisit if the app grows or if a security review requires it: vendor a pinned ESM build of supabase-js into `public/vendor/` and drop esm.sh from the CSP.
