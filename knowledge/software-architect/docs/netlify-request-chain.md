# Netlify request processing order
Checked 2026-12-14. Source: https://docs.netlify.com/resources/troubleshooting/request-chain/

1. Firewall traffic rules, 2. WAF, 3. Rate limiting, 4. Password protection,
5. Edge functions (before cache), 6. Edge cache, 7. Edge functions (after cache), 8. Durable cache,
9. Image CDN, **10. Serverless functions (path match)**, **11. Redirects and rewrites**, **12. Static files**, 13. Server, 14. 404.

- A function whose `config.path` matches always runs, unless `preferStatic: true`.
- Redirects are fallbacks by default: `/foo -> /bar` means "serve /bar if /foo doesn't match anything". Redirect evaluation is not recursive.

## Consequence for AeroPrice
The SPA catch-all `[[redirects]] from="/*" to="/index.html" status=200` in netlify.toml does not hide `/api/*` functions, because path-routed functions are matched first (step 10) and static files like `/app.js` are served before the non-forced rewrite applies. No `/api/*` redirect to `/.netlify/functions` is needed when functions declare `config.path`.
