# Headers and redirects
Checked 2026-12-14. Sources: https://docs.netlify.com/manage/routing/headers/ and https://docs.netlify.com/manage/routing/redirects/overview/

- `[[headers]]` in netlify.toml apply only to files served from Netlify's own store. Not to function, edge function or proxied responses: those must set their own headers in code.
- Redirect rules: first match wins; `_redirects` before netlify.toml; same-site redirects are fallbacks (static file wins) unless `force = true`.
- Edge functions run before redirects.
- `netlify dev` applies some toml headers to function responses locally, so local output differs from production.
