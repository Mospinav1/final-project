# Deploying AeroPrice to Netlify (owner steps)

Checked against the Netlify docs on 2026-12-14. Build proved locally with `netlify build --offline` (all 5 functions bundled) and `netlify dev` (API routes answered).

## Status on 2026-12-14
- Done by the orchestrator (with the owner's approval): Supabase project **aeroprice** (`nnfkcdhsmepsxxobxwaj`, us-east-2) created, both migrations applied, security advisor clean (one INFO: `agent_jobs` has no policies, by design). Netlify site **aeroprice** created and deployed; non-secret variables set: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `GITHUB_REPO`, `GITHUB_BRANCH`.
- Still for the owner: steps 1.2 (URL configuration + Google), the three secrets (`SUPABASE_SECRET_KEY`, `ANTHROPIC_API_KEY`, `GITHUB_TOKEN`), the spend limit, linking the repo in Netlify, then 1.4 (promote yourself).

## 1. Supabase first
1. Create a Supabase project. In the SQL editor run `supabase/migrations/*.sql` in filename order .
2. In Authentication > URL configuration, set Site URL to your Netlify URL once you have it (step 2) and add it to the redirect URLs. Enable Email and Google sign-in.
3. Copy from Project settings > API: the project URL, the publishable key, and the secret key.
4. After you sign in once, make yourself super admin by hand in SQL (run `supabase/manual/promote-super-admin.sql`). Nobody can promote themselves.

## 2. Create the Netlify site

> Done on 2026-12-14: the site **aeroprice** exists at https://aeroprice.netlify.app (first deploy uploaded from the repo). Still to do in Netlify: *Project configuration > Build & deploy > Link repository* to `mospinav1/final-project`, branch `main`, so Agent Console commits redeploy automatically.

1. Netlify > Add new site > Import an existing project > GitHub > repo `mospinav1/final-project`.
2. Branch to deploy: `main`. Build command `npm run build` and publish directory `public` come from `netlify.toml`; leave the UI fields as detected. Functions directory `netlify/functions` also comes from the file.
3. Before the first deploy (Site configuration > Environment variables), add the variables below. Do not deploy without `SUPABASE_*` and `ANTHROPIC_API_KEY`.
4. Deploy. Open the site URL, then go back to step 1.2 and enter it in Supabase.

## 3. Environment variables
Set in Netlify > Site configuration > Environment variables. Mark secrets as "Contains secret values" so they are hidden after saving. Never put any of these in code, a commit or chat.

| Variable | Secret? | What it is for / where to get it | Default if unset |
|---|---|---|---|
| `SUPABASE_URL` | no | Supabase project URL (Project settings > API). Sent to the browser through `/api/config`. | none: app cannot sign in |
| `SUPABASE_PUBLISHABLE_KEY` | no (public by design; RLS protects data) | Supabase publishable key (Project settings > API Keys). | none |
| `SUPABASE_SECRET_KEY` | **yes** | Supabase secret key. Server only; bypasses RLS. Used by every function. | none: functions return 503 |
| `ANTHROPIC_API_KEY` | **yes** | console.anthropic.com > API keys. Use a key from a workspace with a spend limit (section 4). | none |
| `GITHUB_TOKEN` | **yes** | GitHub > Settings > Developer settings > Fine-grained tokens. Resource owner: you; Repository access: only `mospinav1/final-project`; Permissions: Contents = Read and write, nothing else; expiry 90 days (put a reminder in your calendar). Used by Agent Console Approve. | none: Approve fails |
| `GITHUB_REPO` | no | `mospinav1/final-project` | that value |
| `GITHUB_BRANCH` | no | `main` | `main` |
| `VALUATIONS_ENABLED` | no | Kill switch. `false` pauses new valuations (users see a friendly message). | on |
| `AGENT_CONSOLE_ENABLED` | no | Kill switch for the Agent Console. `false` switches it off. | on |
| `DAILY_LIMIT_PER_USER` | no | Valuations per user per rolling 24 h. | `5` |
| `DAILY_LIMIT_GLOBAL` | no | Valuations for everyone per rolling 24 h. | `100` |
| `JOB_SIGNING_SECRET` | **yes** (optional) | A random string of 32+ characters used to sign the internal calls that start background jobs. Generate one with a password manager. | falls back to `SUPABASE_SECRET_KEY` |

Changing a variable needs a new deploy to take effect (Deploys > Trigger deploy > Deploy site). The kill switches are read at request time, but a variable change still requires a redeploy.

## 4. Anthropic spend limit (do this before sharing the URL)
Every valuation costs money (D-06). In console.anthropic.com create a dedicated workspace for AeroPrice, set a monthly spend limit on it (start low, for example 20 USD), create the API key inside that workspace, and optionally set a usage alert email. The app limits (5 per user per day, 100 global per day, `max_uses` on web tools) are a second line of defence; the workspace limit is the hard stop.

## 5. Checks after the first deploy
1. `https://<site>/api/config` returns JSON with `supabaseUrl` filled in and no secret values.
2. Sign up, run a valuation, and watch it go queued > running > done (the background function can run up to 15 minutes).
3. Functions tab in Netlify: five functions, two of them marked background.
4. Open the site in Chrome and check Application > Manifest, then "Install app".
5. Sign in as the super admin and open Agents; sign in as an ordinary user and confirm Agents is refused (403).
6. Netlify > Deploys > Deploy log: no secret values printed. Netlify's secret scanner fails a build if a secret value appears in the published files.

## 6. How it is wired (for reference)
- `netlify.toml`: `npm run build` runs `scripts/build-agents.mjs`, which writes `src/generated/agents.json` (gitignored). Functions import it with `with { type: "json" }`, so esbuild inlines it. The build command always runs before functions are bundled, so the file exists.
- Routes use `config.path` in each function. A custom path replaces the default `/.netlify/functions/<name>` URL. Function routes are matched before redirects and static files.
- `POST /api/valuations` (sync, short) inserts a job row and POSTs to `/api/run-valuation`, which is `run-valuation-background.mts` (the `-background` suffix makes it a 15-minute background function that returns an empty 202). The browser polls `GET /api/valuations/:id`. Agent Console uses the same pattern with `agent-run-background.mts`.
- `/api/*` unknown paths return 404; every other path serves `index.html`.
- Security headers in `netlify.toml` apply only to static files; Netlify does not apply `[[headers]]` to function responses, so functions set their own headers in code.
- Local run: `netlify dev` (port 8888), with a `.env` file (gitignored) holding the variables above.

## 7. Free plan limits to watch
Netlify now bills Free and paid accounts on credits, and plan details change, so read the current limits on Netlify > Team settings > Billing before launch. Fixed facts from the docs: synchronous functions stop at 60 s, background at 15 min, default memory 1024 MB. Each valuation uses 2 function invocations plus about 20 to 60 polling calls from the browser (every ~3 s), so polling is the main invocation cost; keep the poll interval at 3 s or more. Builds are tiny (about 6 s).
