# Google sign-in with Supabase
Source: https://supabase.com/docs/guides/auth/social-login/auth-google . Checked 2026-12-14.

- Google Cloud, Auth Platform: set up **Audience**; add `openid` under Data Access (email and profile are included by default). Optional Branding / custom domain so users see the app name, not the Supabase project ID.
- Clients: create an OAuth client of type **Web application**.
  - Authorized JavaScript origins: the app origin (local: `http://localhost:<port>`).
  - Authorized redirect URIs: the Supabase callback URL shown on the Google provider page in the dashboard (local: `http://127.0.0.1:54321/auth/v1/callback`).
- Supabase dashboard: Authentication, Providers, Google: paste Client ID and Client Secret, enable. The app's Site URL and callback route must be in the redirect allow-list or Supabase ignores them.
- Code: `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } })`. With PKCE the redirect returns a `code`; the client exchanges it (`exchangeCodeForSession`; supabase-js does it automatically when `detectSessionInUrl` is true).
- A Google refresh token is only returned with `queryParams: { access_type: 'offline', prompt: 'consent' }`. AeroPrice does not need it.
- The Client Secret goes only into the Supabase dashboard (or local env), never into code or chat.
