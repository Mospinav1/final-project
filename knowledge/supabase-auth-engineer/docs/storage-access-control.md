# Storage access control
Source: https://supabase.com/docs/guides/storage/security/access-control . Checked 2026-12-14.

- Default deny: every file operation is blocked until a policy on `storage.objects` allows it.
- Secret keys bypass policies; keep them on servers only.
- Policies cover list, upload, move, copy, update, delete and signed-URL creation.
- Private bucket + user JWT: policies apply. Public bucket: files are served to anyone with the path, no policy check. Use private buckets for per-user files.
- Signed URLs grant access until expiry with no per-request policy check: keep expiry short.
- One `select` policy governs both listing and downloading; `storage.allow_only_operation()` / `storage.allow_any_operation()` can separate them.
- Helper `storage.foldername(name)` returns the folder segments. Per-user pattern: insert policy requires first folder = the user's id (`(storage.foldername(name))[1] = (select auth.uid())::text`).
- Do not combine a broad insert policy with per-user read access: users could write into other folders.
- AeroPrice: bucket `aircraft-photos`, private, 5 MiB, jpeg/png/webp, paths `<user_id>/...` (see the migration).
