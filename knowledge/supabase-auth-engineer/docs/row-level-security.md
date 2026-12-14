# Row level security
Source: https://supabase.com/docs/guides/database/postgres/row-level-security . Checked 2026-12-14.

- Enable RLS on every table in an exposed schema: `alter table ... enable row level security;`. Without it any role with a grant can read/write. Policies do not remove grants.
- One policy per operation (select, insert, update, delete). Always write `to authenticated`; omitting `to` means `public`, which includes `anon`.
- `using` filters existing rows (select, update, delete); `with check` validates new/changed rows (insert, update). Updates also need a select policy.
- `auth.uid()` is null for anon requests. Never add `or auth.uid() is null`.
- Performance: write `(select auth.uid())` so Postgres caches it per statement; index columns used in policies.
- Service (secret) keys bypass RLS (`bypassrls`); keep them server-side. A request carrying a user's access token runs under that user's RLS.
- Never authorise from `user_metadata` (users can edit it). `app_metadata` is not user-editable.
- Test policies with pgTAP in `supabase/tests/` (`supabase test db`).
