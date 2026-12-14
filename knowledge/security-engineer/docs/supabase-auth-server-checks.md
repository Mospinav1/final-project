# Supabase Auth: checking users on the server (checked 2026-12-14)

Source: https://supabase.com/docs/reference/javascript/auth-getuser

- `supabase.auth.getUser(jwt)` "performs a network request to the Supabase Auth server", so "the returned value is authentic and can be used to base authorization rules on".
- Never trust a decoded-but-unverified JWT or a role sent by the browser. The browser reads its own role only to hide UI; the server re-reads `profiles.role` with the secret key on every request (`src/lib/server.ts` `requireUser`).
- Missing/invalid token → 401 "Please sign in." Wrong role → 403. Both messages are generic.
- Owner settings to confirm by hand in the Supabase dashboard (not in code): email confirmation on, Google OAuth redirect URLs limited to the production and preview domains, leaked-password protection on.
