# Netlify: routing, headers, background functions (checked 2026-12-14)

Sources:
- https://docs.netlify.com/resources/troubleshooting/request-chain/
- https://docs.netlify.com/manage/routing/headers/
- https://docs.netlify.com/build/functions/background-functions/

## Request order
Firewall → WAF → rate limiting → password protection → edge functions → caches → **serverless functions** (matched by `config.path`) → redirects → static files → 404.
- "Unless you enable [preferStatic], any matching function is always invoked." So `/api/*` functions win over the SPA rewrite `/* /index.html 200`.
- Redirects are fallbacks (shadowing) unless `force = true`.
- Netlify also offers rate-limiting rules in `netlify.toml` or function config (plan dependent) — an extra layer in front of our DB-based limits.

## Headers
- Custom headers (netlify.toml `[[headers]]` or a `_headers` file in the publish dir) apply **only to files Netlify serves from its store**, not to function responses. Functions must set their own headers (our `json()` sets `cache-control: no-store` and `x-content-type-options: nosniff`).
- A `_headers` or `_redirects` file in `public/` is honoured by Netlify → the Agent Console must never be allowed to write them (blocked in `src/lib/paths.ts`).

## Background functions
- Enabled with `config.background: true` (preferred) or the legacy `-background` filename suffix (still supported). Client gets an empty `202` at once; runs up to 15 min.
- "If function invocation returns an error, a retry happens after one minute. If it fails again, another retry happens two minutes later." Our jobs claim rows atomically (`status = 'queued'` → `running`), so retries cannot double-spend.
- Background endpoints have no user token. AeroPrice signs each trigger with an HMAC (`x-aeroprice-job-signature`, key `JOB_SIGNING_SECRET` or `SUPABASE_SECRET_KEY`) and they only process `queued` rows created by authenticated endpoints.
