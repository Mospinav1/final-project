# Session handling and the role model in this repo
Sources: https://supabase.com/docs/guides/auth/social-login/auth-google (PKCE flow); repo files `public/app.js`, `supabase/migrations/20261214000000_aeroprice.sql`. Checked 2026-12-14.

Browser (`public/app.js`):
- `createClient(url, publishableKey, { auth: { persistSession: true, detectSessionInUrl: true, flowType: "pkce" } })` (line ~27). Publishable key only.
- Startup: `sb.auth.getSession()`; then `sb.auth.onAuthStateChange` updates `session`, reloads the role, re-routes. `signOut()` on the account button.
- Google: `signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + "/" } })`; sign-up: `signUp({ ...credentials, options: { emailRedirectTo } })`.

Role model:
- `public.profiles(id, email, role in ('user','super_admin'))`, created by the `handle_new_user` trigger (security definer, `search_path = ''`).
- Select-own policy only. No insert/update/delete policies, so users cannot promote themselves. The owner promotes once in the SQL Editor.
- Netlify Functions verify the access token and read the role with the secret key; the browser's copy of the role is for showing/hiding UI only, never for authorisation.
