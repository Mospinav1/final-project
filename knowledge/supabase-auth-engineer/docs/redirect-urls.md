# Redirect URLs
Source: https://supabase.com/docs/guides/auth/redirect-urls . Checked 2026-12-14.

- **Site URL**: fallback redirect; set it to the production URL (default `http://localhost:3000` breaks confirmation and reset emails).
- `redirectTo` (OAuth, passwordless) must match the Redirect URLs allow-list; otherwise Supabase falls back to the Site URL. The page documents `redirectTo` only; AeroPrice also passes `emailRedirectTo` for sign-up (verify in a real sign-up test).
- Wildcards: `*` matches anything except `.` and `/`; `**` matches anything; `?` one character. `http://localhost:3000/*` does not match `/foo/bar`; `/**` does.
- Production: prefer exact paths over `**`.
- Netlify previews (from the docs): add `https://**--<site-name>.netlify.app/**` and `http://localhost:<port>/**`.
- Email templates using `redirectTo` should use `{{ .RedirectTo }}` instead of `{{ .SiteURL }}`.
- Failed auth still redirects to the URL, with `error_code` / `error_description` in the URL fragment: the app should read and show them.
