# Supabase: RLS, grants and Storage (checked 2026-12-14)

Sources:
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/storage/security/access-control

## Row level security
- "Once RLS is enabled, no data is accessible through the API when using a publishable key, until you create policies."
- Policies do not remove grants. New tables in `public` may be granted to `anon` and `authenticated`; revoke what they must never do (defence in depth). AeroPrice: `supabase/migrations/20261214000100_security_hardening.sql`.
- A secret key bypasses RLS (role `service_role`) **only when the request carries no user access token**. Our `admin()` client never sets a user session (`persistSession: false`).
- Wrap `auth.uid()` as `(select auth.uid())` in policies so it is evaluated once per statement.
- UPDATE needs a matching SELECT policy to work.
- Security definer functions in an exposed schema are callable over the Data API with the owner's rights: set `search_path = ''`, schema-qualify names, and revoke `execute` from `public, anon, authenticated` unless clients must call them.

## Storage
- Storage denies every file operation until a policy on `storage.objects` allows it. No policy on `storage.buckets` needed.
- One `select` policy covers listing and downloading.
- Private bucket + user JWT: policies apply. Public bucket: anyone with the path can read, whatever the policies say. Keep `aircraft-photos` private.
- Signed URLs skip the policy check until they expire (Storage checked policies when creating the URL) → keep expiry short.
- `storage.foldername(name)[1]` = first folder; our convention is `<user_id>/<uuid>.jpg`.
- Secret key requests skip every storage policy: only on the server.

## AeroPrice rules derived
- Users: read own `profiles` row, read own `valuations`; nothing else. `agent_jobs`: server only.
- Roles are changed only by hand in the SQL Editor (no update policy on `profiles`).
