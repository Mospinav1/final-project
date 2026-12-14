# Supabase: RLS and keys
Checked 2026-12-14. Source: https://supabase.com/docs/guides/database/postgres/row-level-security

- "Enable RLS on every table in an exposed schema."
- With RLS on and no policies, "no data is accessible through the API when using a publishable key". `agent_jobs` relies on this (server-only table).
- Write `(select auth.uid())` in policies so Postgres evaluates it once per statement, not per row.
- A secret key acts as `service_role`, which has `bypassrls`. "Never use a secret key in the browser or expose it to customers." In AeroPrice only `src/lib/server.ts#admin()` uses `SUPABASE_SECRET_KEY`.
- Index every column a policy (or a hot server query) filters on. `valuations(user_id, created_at)` is indexed; `agent_jobs(created_at)` is counted daily for the rate limit and has no index (fine at current volume).
- Because functions use the secret key, every server query must filter by `user_id` itself (RLS does not protect it). The code does: `.eq("user_id", user.id)`.
