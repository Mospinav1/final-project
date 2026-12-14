# Example: review of supabase/migrations/20261214000000_aeroprice.sql
Run 2026-12-14 from the repo root (grep checks; not a database run).

```
== tables vs RLS enabled      -> 3 tables, 3 "enable row level security"
== policies without 'to authenticated' -> none
== bare auth.uid() (not wrapped)       -> none
== user_metadata use           -> none
== write policies on profiles  -> none
== security definer fn         -> line 16: security definer set search_path = ''
== bucket public flag          -> line 62: ... false, 5242880, jpeg/png/webp
```
Result: checklist passes. Not covered (needs a real project): pgTAP tests, a live sign-in, and confirming `emailRedirectTo` is honoured.
