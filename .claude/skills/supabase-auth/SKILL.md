---
name: supabase-auth
description: "AeroPrice Supabase Auth playbook: email/password + Google OAuth with PKCE, super_admin role in public.profiles, RLS and storage policy rules, redirect URLs, session handling in the browser, owner setup steps. Use for any change to login, roles, migrations or policies."
user-invocable: false
---

# Supabase auth playbook

## Rules
1. Browser: `createClient(url, publishableKey, { auth: { flowType: "pkce", persistSession: true, detectSessionInUrl: true } })`. Never the secret key in `public/`.
2. Server (Netlify Functions): verify the user's access token, then read `profiles.role` with the secret key. `super_admin` is decided server-side only.
3. RLS on every table. One policy per operation, always `to authenticated`. Use `(select auth.uid())`. No `or auth.uid() is null`. Never use `user_metadata` for authorisation.
4. `profiles`: select own row only; no write policies. Role changes only by SQL Editor or secret key. `handle_new_user` is `security definer` with `set search_path = ''`.
5. Storage: private bucket `aircraft-photos`; policies on `storage.objects` check `(storage.foldername(name))[1] = (select auth.uid())::text`. Signed URLs live until expiry, so keep them short.
6. Redirect URLs: Site URL = production; allow-list exact paths; previews via `https://**--<site>.netlify.app/**`; avoid `**` in production if exact paths work.
7. Google: Web application OAuth client; Authorized JavaScript origin = app origin; Authorized redirect URI = the Supabase callback shown in the dashboard (`https://<ref>.supabase.co/auth/v1/callback`).

## Owner setup steps (plain words)
1. Supabase → SQL Editor: run `supabase/migrations/*.sql`.
2. Supabase → Authentication → URL Configuration: set Site URL and add the redirect URLs.
3. Google Cloud → Auth Platform: create the Web client, paste the Supabase callback URI; copy Client ID and Secret into Supabase → Authentication → Providers → Google, enable it.
4. Sign in once, then in SQL Editor: `update public.profiles set role = 'super_admin' where email = '<owner email>';`
5. Netlify env vars: Supabase URL, publishable key, secret key (never in chat).

## Review checklist
RLS enabled count = table count; no policy without `to authenticated`; no bare `auth.uid()`; no write policy on `profiles`; bucket `public = false`; no `user_metadata`; no secret key in `public/`.

Details and sources: `knowledge/supabase-auth-engineer/`.
