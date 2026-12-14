# QA report (2026-12-14, Tess)

## Run
- `npx vitest run` (final run after all expert reviews, 2026-12-14): 7 files, 121 tests, 121 passed, 0 failed (includes tests/functions.test.ts, 20 tests, and tests/security.test.ts, 31 tests).
- `npx tsc --noEmit`: clean.
- `npx playwright test --trace off`: 12 passed, 0 failed (iPhone 15 and Pixel 7; new: tests/e2e/offline.spec.ts).

## New coverage
- Functions (Supabase mocked at the package level, real server.ts helpers run): 401 no/invalid/non-Bearer token; 403 normal user on all 4 agent routes; 503 for VALUATIONS_ENABLED=false and AGENT_CONSOLE_ENABLED=false; 400 bad JSON, missing subject, foreign and traversal photo paths, unknown agent; 413 oversized body; 405; 429 per-user and Agent Console limits; 409 double approve; 202 happy path; 404 other user's valuation; agent prompts not leaked.
- Offline: service worker opted in for that file only (`test.use({serviceWorkers:"allow"})`); shell reloads offline.

## Gaps (not blocking)
- Global daily cap 429 path (DAILY_LIMIT_GLOBAL) is not tested; fake counts are per-call.
- Axe scans only run on sign-in and how-it-works screens, not on result, history or Agents pages (playbook wants every page).
- Offline test only checks the shell; no offline-with-queued-request check.
- Not run: live smoke (LIVE=1), manual VoiceOver pass on the result screen (required by the release gate).

## Release decision
PASS for automated checks. Final ship is conditional on the manual VoiceOver pass and the extra axe pages above.
