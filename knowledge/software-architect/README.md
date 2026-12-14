# software-architect (Atlas): knowledge folder

Read this first, then the files below. Checked 2026-12-14. Prefer these over memory.

| File | What it holds |
|---|---|
| docs/netlify-functions-routing-and-limits.md | `config.path`/`method`, `context.params`, default URL, sync/background limits, payload limits |
| docs/netlify-background-functions.md | `-background` suffix vs `config.background`, 202, retries, 256 KB payload |
| docs/netlify-request-chain.md | Order Netlify handles a request: functions before redirects before static files |
| docs/github-git-data-api.md | Atomic multi-file commit: ref → commit → tree → commit → PATCH ref |
| docs/supabase-rls-and-keys.md | RLS on every table, no policy = no access, secret key bypasses RLS, index policy columns |
| examples/pricing-purity-and-routes.md | Real check that `src/lib/pricing.ts` has no I/O and the real function route table |
| examples/test-and-typecheck-run.md | Real `npm test` + `npx tsc --noEmit` output on the built app |

Project docs I own or rely on: `docs/04-architecture.md`, `docs/adr/`, `docs/decisions.md`.
