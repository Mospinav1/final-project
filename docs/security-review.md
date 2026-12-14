# Security review (security-engineer, 2026-12-14)

Scope: `src/lib/server.ts`, `github.ts`, `paths.ts`, `agentchat.ts`, `claude.ts`, `netlify/functions/*.mts`,
`supabase/migrations/*.sql`, `netlify.toml`, `public/app.js`. Tests: `tests/security.test.ts` (31 tests, no network).

## Result per area

| Area | Result | Notes |
|---|---|---|
| Auth on every function (`requireUser`) | PASS | Token verified with Supabase Auth (`getUser`), role from `profiles` on the server; 401/403 tested. `/api/config` is public and returns only non-secret settings. |
| Agent Console role + kill switch | PASS | `super_admin` on every route; `AGENT_CONSOLE_ENABLED` checked in the API and (now) in the background job. |
| Background endpoints `/api/run-valuation`, `/api/agent-run` | PASS (after fix) | Were unauthenticated. Acceptable in principle (they only claim `queued` rows made by authenticated endpoints, ids are random UUIDs, claim is atomic) but anyone could make us run functions and DB queries. **Fixed:** each trigger is HMAC-signed (`x-aeroprice-job-signature`); unsigned calls are ignored. |
| Rate limits (D-06) | PASS (after fix) | Per-user and global limits were check-then-insert: a parallel burst could exceed them. **Fixed:** re-count after insert, delete the new row and 429 if over (fails closed). Kill switch `VALUATIONS_ENABLED` now also stops queued jobs. |
| Input validation | PASS (after fix) | zod on all bodies. **Fixed:** photo paths must be `<user_id>/<name>.(jpg|png|webp)` (no `..`, no sub-folders) in both the API and the background job; valuation id must be a UUID. |
| Error handling / logging | PASS | Generic 500 text; logs contain ids and error messages only, no tokens or keys. `json()` now adds `x-content-type-options: nosniff`. |
| Secrets | PASS | Only from env (`ANTHROPIC_API_KEY`, `GITHUB_TOKEN`, `SUPABASE_SECRET_KEY`); none in code, prompts or responses. |
| GitHub commits (`github.ts`, approve route) | PASS (after fix) | Allow-list re-checked, `force: false`, atomic claim against double approve. **Fixed:** path segments URL-encoded (a `?` could inject `?ref=`); proposal files re-validated with zod; approve refuses (409) if a file changed on GitHub since the diff was shown; message now `[agent:<id>] <summary>` + `Approved-by: <email>` (skill `github-commits`). |
| Path allow-list (`paths.ts`) | PASS (after fix) | **Fixed:** also blocks `src/lib/{agentchat,claude,normalise}.ts` (they enforce prompt-injection defences and the data-source policy: an approved edit there could start fetching Controller) and `public/_headers`, `public/_redirects` (Netlify would apply them, e.g. drop the CSP). |
| Prompt injection (`claude.ts`, `agentchat.ts`) | PASS with findings | No write tool during valuations; `allowed_domains` from `config/sources.json`; strict tool schemas + zod; domain re-checked in `normalise.ts`; system prompts call page/photo/description text data. Agent chat can only propose; a human approves a diff. |
| Supabase RLS + Storage | PASS (after fix) | RLS on all tables; no self-promotion; private bucket, per-user folder, 5 MB, jpeg/png/webp only. **Added** `20261214000100_security_hardening.sql`: revoke write grants from `anon`/`authenticated`, all grants on `agent_jobs`, and `execute` on the security-definer trigger function. |
| Headers (`netlify.toml`) | PASS (after fix) | CSP, HSTS, nosniff, Referrer-Policy, frame-ancestors none. **Added** `object-src 'none'`, `upgrade-insecure-requests`, `Cross-Origin-Opener-Policy: same-origin`; **removed** `https://esm.sh` from `script-src`/`connect-src` now that supabase-js is served from `/vendor/`. |
| XSS (`public/app.js`) | PASS with findings | Every string from the server or user goes through `esc()` or `textContent`. Minor items below. |

## Open findings for other experts

| # | Severity | Where | Finding | Owner |
|---|---|---|---|---|
| 1 | Medium | `src/lib/claude.ts:86-96` | `max_uses` counts per turn; the "Now call report_listings" follow-up starts a new user turn, so up to 6 turns × (6 searches + 10 fetches) per valuation. Use `tool_choice` to force `report_listings` on the follow-up (or remove web tools from it) to keep the cost cap real. | comps-research-engineer |
| 2 | Low | `src/lib/agentchat.ts:21` | `propose_changes` description lists only 3 blocked server files; update to match `paths.ts` (agentchat, claude, normalise, `public/_headers`, `public/_redirects`) so the agent doesn't waste a turn. | agent-console-engineer |
| 3 | Low | `public/app.js` `srcLink()` | `href` of user-pasted listing URLs is escaped but its scheme isn't checked (`javascript:` passes `z.string().url()`). Only the same user sees it and CSP blocks inline script, but render only `http(s):` links. `c.fx.rate` is interpolated without `esc()` (number from our server; harmless, but wrap it). | pwa-mobile-engineer |
| 4 | Low | `src/lib/types.ts` `Comparable.url` | Restrict to `http(s)` URLs at validation time (defence for #3). | market-data-integrator |
| 5 | Low | Storage | Users can't delete their own photos/valuations (no delete policy). Consider a "delete my data" path for privacy. | software-architect |
| 6 | Info | `docs/deploy.md` / README | New optional env var `JOB_SIGNING_SECRET` (random 32+ bytes). If unset, `SUPABASE_SECRET_KEY` is used as the HMAC key; rotating that key invalidates only in-flight triggers. | netlify-engineer |

## Owner-only actions (by hand)
1. Anthropic Console: workspace **spend limit** for the AeroPrice key.
2. GitHub: fine-grained token, this repo only, Contents read/write, 90-day expiry; branch rule on `main` blocking force pushes and deletion.
3. Supabase: run both migrations; set your own `profiles.role = 'super_admin'` in the SQL Editor; email confirmation on; Google OAuth redirect URLs limited to your domains.
4. Netlify: set secrets as "secret" env vars, scoped to Functions; optionally add `JOB_SIGNING_SECRET`.
