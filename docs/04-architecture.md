# 4. Architecture (as built)

Owner: `software-architect` (Atlas). Last reviewed against the code: 2026-12-14.
Architecture decision records: [`docs/adr/`](adr/). Owner decisions: [`decisions.md`](decisions.md).

## Shape
```
Phone / browser  (public/: index.html, app.js, styles.css, sw.js; no build step)
  │  supabase-js from esm.sh, PUBLISHABLE key only
  ├──────────────────────────────────────────────► Supabase Auth (email, Google; PKCE)
  ├── upload photos to aircraft-photos/<uid>/… ──► Supabase Storage (private bucket, RLS)
  ├── read own profiles.role ────────────────────► Supabase Postgres (RLS)
  │
  ├─ GET  /api/config ──────────► config.mts (public settings + kill switches)
  ├─ POST /api/valuations ──────► valuations.mts (sync, ≤60 s)
  │                                 verify token → kill switch → zod → photo paths own folder
  │                                 → daily limits → insert valuations row 'queued'
  │                                 → POST /api/run-valuation {id} ──► run-valuation-background.mts (≤15 min)
  │                                 ← 202 {id}                            claim row queued→running
  │                                                                       download photos (secret key)
  │                                                                       runValuation(): see pipeline
  │                                                                       write result, usage → 'done'/'failed'
  ├─ GET  /api/valuations/:id  (poll every 4 s while queued/running)
  ├─ GET  /api/valuations      (history, last 50)
  │
  └─ #/agents (super_admin only)
       POST /api/agents/chat ───► agents.mts → insert agent_jobs 'queued'
                                   → POST /api/agent-run {id} ──► agent-run-background.mts
       GET  /api/agents/jobs/:id  (poll every 3 s)                 Claude as one agent; read_file/list_files
       POST /api/agents/jobs/:id/approve ─► GitHub Git Data API     via GitHub; propose_changes only
            (one atomic commit) ─► Netlify rebuilds and redeploys
```

## Valuation pipeline (`src/lib/valuation.ts#runValuation`)
```
Subject (zod) ──┬─► claude.findComparables  (web_search + web_fetch, allowed_domains from config/sources.json,
                │                           strict report_listings tool)                       ┐ parallel
                └─► claude.analysePhotos    (vision, strict report_condition tool)             ┘
raw listings + user-pasted comps ─► normalise.toComparables (zod Comparable, domain allow-list,
                                     fx.usdRate → USD, dedupe)
Comparable[] + ConditionSignals + config/pricing-settings.json ─► pricing.priceAircraft (PURE)
                                     → PriceResult {status, low/mid/high_usd, confidence, used[], excluded[],
                                        adjustments with reasons, settings_version, disclaimer}
```
- I/O (Anthropic client, `fetch` for FX, progress callback) is injected, so the whole pipeline runs in tests without network.
- `pricing.ts` imports types only: no network, env, clock, randomness or logging (checked: `knowledge/software-architect/examples/pricing-purity-and-routes.md`). Claude never does arithmetic (CLAUDE.md rule 2).
- Fewer than `min_priced_comps` (3) priced comparables → `status: "not_enough_comparables"`, no number (D-04).
- The explanation shown to the user is built from the engine's `adjustments[].reason` and `confidence_reason`, not from a separate Claude "explain" call (ADR-0006).

## Module boundaries
| Module | File | Depends on | I/O |
|---|---|---|---|
| types (zod schemas: Subject, Comparable, Engine, ConditionSignals) | `src/lib/types.ts` | zod | none |
| sources (Claude search/fetch + photos) | `src/lib/claude.ts` | Anthropic SDK, `config/models.json`, `normalise.ALLOWED_DOMAINS` | Anthropic API |
| normalise | `src/lib/normalise.ts` | types, fx, `config/sources.json` | via fx |
| fx | `src/lib/fx.ts` | none | Frankfurter (injectable fetch), in-memory 24 h cache |
| pricing | `src/lib/pricing.ts` | types | **none** |
| orchestration | `src/lib/valuation.ts` | claude, normalise, pricing, `config/pricing-settings.json` | injected |
| server helpers (env, flags, auth, limits, JSON) | `src/lib/server.ts` | supabase-js | Supabase |
| agent chat | `src/lib/agentchat.ts` | `src/generated/agents.json`, github, paths | Anthropic, GitHub (read) |
| GitHub | `src/lib/github.ts` | server, paths | GitHub REST |
| path allow-list | `src/lib/paths.ts` | none | none |

Rule: functions in `netlify/functions/` stay thin (HTTP, auth, DB rows); logic lives in `src/lib/` where it is unit-tested.

## File map
```
public/                      static PWA (publish dir): index.html, app.js, styles.css, sw.js, manifest.webmanifest, icons/
netlify/functions/
  config.mts                 GET /api/config
  valuations.mts             /api/valuations, /api/valuations/:id
  run-valuation-background.mts   background: /api/run-valuation
  agents.mts                 /api/agents, /api/agents/chat, /api/agents/jobs/:id[/:action]
  agent-run-background.mts   background: /api/agent-run
src/lib/                     see module table
src/generated/agents.json    build output (git-ignored): agent + skill manifest
config/                      sources.json (allow-list), pricing-settings.json (versioned), models.json (model IDs)
supabase/migrations/         20261214000000_aeroprice.sql (tables, RLS, trigger, bucket)
scripts/                     build-agents.mjs (build step), serve-static.mjs (e2e), make-icons.mjs
tests/                       vitest unit/function tests; tests/e2e Playwright (API mocked, fake Supabase)
netlify.toml                 build, functions dir, headers (CSP, HSTS…), SPA fallback
```

## Endpoints
| Method | Path | Function | Auth | Notes |
|---|---|---|---|---|
| GET | `/api/config` | config.mts | none | Supabase URL + publishable key, flags, per-user limit. Cached 5 min. |
| POST | `/api/valuations` | valuations.mts | Bearer Supabase token | `VALUATIONS_ENABLED`, zod body, photo paths under `<uid>/`, daily limits → 202 `{id}` |
| GET | `/api/valuations` | valuations.mts | Bearer | Own history, last 50 |
| GET | `/api/valuations/:id` | valuations.mts | Bearer, owner only | Status, progress, result |
| POST | `/api/run-valuation` | run-valuation-background.mts | **none** (id must be a `queued` row) | Background, 202 |
| GET | `/api/agents` | agents.mts | Bearer + `super_admin` | Agent list (no prompts) |
| POST | `/api/agents/chat` | agents.mts | Bearer + `super_admin` | `AGENT_CONSOLE_ENABLED`, 100 jobs/day → 202 `{id}` |
| GET | `/api/agents/jobs/:id` | agents.mts | Bearer + `super_admin`, owner | Reply + proposal |
| POST | `/api/agents/jobs/:id/approve` | agents.mts | Bearer + `super_admin`, owner | Atomic claim `done→approved`, one GitHub commit |
| POST | `/api/agents/jobs/:id/reject` | agents.mts | Bearer + `super_admin`, owner | `done→rejected` |
| POST | `/api/agent-run` | agent-run-background.mts | **none** (id must be a `queued` row) | Background, 202 |

Functions route with `config.path`; Netlify matches functions before redirects and static files, so the SPA fallback in `netlify.toml` does not shadow `/api/*` (`knowledge/software-architect/docs/netlify-request-chain.md`).

## Data (Supabase, RLS on every table)
| Table | Columns | Access |
|---|---|---|
| `profiles` | id (= auth.users.id), email, role `user`/`super_admin`, created_at | User reads own row; no write policies (role set in SQL only). Row created by `on_auth_user_created` trigger. |
| `valuations` | id, user_id, status `queued/running/done/failed`, progress, input jsonb (subject + manual_comps), photo_paths text[], result jsonb (ValuationOutput incl. every used/excluded comparable and adjustment), error, usage jsonb, created_at, updated_at | User reads own rows; writes only from functions (secret key). Indexed (user_id, created_at), (created_at). |
| `agent_jobs` | id, user_id, agent, status `queued/running/done/failed/approved/rejected`, messages jsonb, result jsonb (reply + proposal with old/new file contents), commit_sha, error, usage, timestamps | No policies: server only. |
| Storage `aircraft-photos` | private, 5 MB, jpeg/png/webp | Insert/select only inside `<uid>/`. |

Not built (from the original plan): separate `comparables` and `manual_comps` tables and `POST /api/uploads`. Comparables live inside `valuations.result` (the evidence behind each number) and photos go straight from the browser to Storage (ADR-0007).

## Environment variables (Netlify)
| Name | Secret? | Used by | Default |
|---|---|---|---|
| `SUPABASE_URL` | no | config, server | required |
| `SUPABASE_PUBLISHABLE_KEY` | no | config (to browser) | required |
| `SUPABASE_SECRET_KEY` | **yes** | server.admin() | required |
| `ANTHROPIC_API_KEY` | **yes** | background functions | required |
| `GITHUB_TOKEN` | **yes** | github.ts (Agent Console) | required for console |
| `GITHUB_REPO` | no | github.ts | hard-coded default (set it explicitly) |
| `GITHUB_BRANCH` | no | github.ts | `main` |
| `VALUATIONS_ENABLED` | no | kill switch | on |
| `AGENT_CONSOLE_ENABLED` | no | kill switch | on |
| `DAILY_LIMIT_PER_USER` | no | limits | 5 |
| `DAILY_LIMIT_GLOBAL` | no | limits | 100 |

## Risks (and what reduces them)
1. **Background endpoints are public and failures leave rows stuck.** Anyone can POST an id; only `queued` rows are claimed, so impact is low. If the trigger `fetch` fails or the function crashes before writing, the row stays `queued`/`running` and the browser polls forever. Reduce: shared-secret header on background calls; a staleness rule (`running` older than 15 min = failed) in the GET handler; a poll cap in the UI.
2. **Too few priced comparables for jets** (about 75 % "price on request") → widen year window, low confidence, show unpriced listings, let the user paste comparables (D-04, D-09).
3. **Prompt injection / bad extraction** → strict tool schemas + zod, domain allow-list re-checked in `normalise`, no write tools during a valuation, arithmetic only in `pricing.ts`.
4. **Cost overruns** → login, per-user and global daily limits (count-then-insert, not atomic: a burst can exceed by a few), `max_uses` on tools, Anthropic spend cap, kill switches.
5. **Third-party script supply chain** (esm.sh) → version pinned, CSP limits scripts to self + esm.sh; see ADR-0001.

## Sources
- Netlify functions configuration and limits: https://docs.netlify.com/build/functions/configuration/
- Netlify background functions: https://docs.netlify.com/build/functions/background-functions/
- Netlify request chain: https://docs.netlify.com/resources/troubleshooting/request-chain/
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security · Storage: https://supabase.com/docs/guides/storage
- GitHub Git Data API: https://docs.github.com/en/rest/git/trees · https://docs.github.com/en/rest/git/refs
