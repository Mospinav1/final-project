-- AeroPrice security hardening (security-engineer review, 2026-12-14). Safe to run more than once.
-- RLS already blocks these operations (no policies exist for them); revoking the grants as well means a
-- future mistaken policy can't silently open them. The server uses the secret key (service_role) and is unaffected.

-- profiles: signed-in users may only read their own row (policy "read own profile"). Nobody but the server changes roles.
revoke all on table public.profiles from anon;
revoke insert, update, delete, truncate, references, trigger on table public.profiles from authenticated;

-- valuations: users read their own rows; only Netlify Functions insert/update (after auth + rate limits).
revoke all on table public.valuations from anon;
revoke insert, update, delete, truncate, references, trigger on table public.valuations from authenticated;

-- agent_jobs: server only (super_admin is checked in code).
revoke all on table public.agent_jobs from anon, authenticated;

-- The new-user trigger function runs as SECURITY DEFINER; nobody should be able to call it directly.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
