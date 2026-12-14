# Background functions
Checked 2026-12-14. Source: https://docs.netlify.com/build/functions/background-functions/

- Two ways: `config.background: true`, or the older `-background` filename suffix (still fully supported; docs say new code should prefer `config.background`).
- Same syntax as sync functions (Request + Context). The caller immediately gets an empty `202`; the return value is discarded, no streaming.
- Max 15 minutes. On error: retry after 1 min, then again after 2 min. So the work must be idempotent (we claim only `queued` rows).
- The docs' own example combines `background: true` with `path: "/process"`. Verified here: the manifest shows `invocationMode: background` with the route on `/api/run-valuation`.
- Results must go to a store (Supabase row); the client polls.
