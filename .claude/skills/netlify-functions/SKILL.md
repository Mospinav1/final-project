---
name: netlify-functions
description: "Netlify Functions patterns for AeroPrice: synchronous (60 s) vs background (15 min), the job + polling pattern, env vars, headers. Use for any server code or deploy config."
user-invocable: false
---

# Netlify Functions

- Synchronous functions: **max 60 s**. Background functions (`-background` suffix or `config.background`): **max 15 min**, return `202` immediately.
- Pattern for valuations and agent jobs: `POST /api/valuations` (sync: auth, rate limit, insert job row, invoke background) → background function does the work and writes the result → browser polls `GET /api/valuations/:id` every ~3 s (or Supabase Realtime).
- Env vars: `ANTHROPIC_API_KEY`, `GITHUB_TOKEN` (secret); `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` (public); `SUPABASE_SECRET_KEY` only if a function must bypass RLS (secret, server only); kill switches `VALUATIONS_ENABLED`, `AGENT_CONSOLE_ENABLED`.
- `netlify.toml`: build command, publish dir `public`, functions dir `netlify/functions`, `/api/*` redirect to functions, security headers (CSP, HSTS, X-Content-Type-Options, Referrer-Policy).
- Local dev: `netlify dev` on port 8888.
- Docs: https://docs.netlify.com/build/functions/overview/ · https://docs.netlify.com/build/functions/background-functions/
