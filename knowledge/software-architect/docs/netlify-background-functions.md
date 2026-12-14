# Netlify background functions
Checked 2026-12-14. Source: https://docs.netlify.com/build/functions/background-functions/

- Enable with `config.background = true` (recommended now) or `[functions.<name>] background = true` in netlify.toml.
- Legacy: a `-background` filename suffix ("still fully supported and continues to work, but new functions should prefer the `config.background` property"). Works for `name-background/index.mts` too.
- The docs' own example combines `background: true` with `path: "/process"`, so custom paths work with background mode.
- Runs up to 15 minutes. The caller immediately gets an empty `202`; the result must go somewhere else (we use a Supabase row).
- On error, Netlify retries after 1 minute, then again 2 minutes later. So the handler must be idempotent: our functions atomically claim rows `where status = 'queued'`, so a retry of an already-claimed job is a no-op (but a job that failed after claiming is not retried).
- Background request/response payload limit: 256 KB (see configuration page). Pass an id, never data.
- No response streaming.
- A background function is just a public HTTP endpoint: anyone who knows the path can invoke it. Protect it (shared secret header, or accept only ids of `queued` rows as we do).
