# ADR-0002: Long jobs run in Netlify background functions named "-background"
Status: accepted (2026-12-14, as built)

## Context
A valuation takes 30 s to 3 min, an Agent Console turn up to several minutes. Synchronous functions stop at 60 s; background functions run up to 15 min and return 202 at once (https://docs.netlify.com/build/functions/background-functions/).

## Decision
Job pattern: sync function authenticates, rate-limits, inserts a `queued` row, then POSTs `{id}` to the background function and returns `202 {id}`. The background function atomically claims `queued → running`, does the work, and writes `done`/`failed`. The browser polls the GET endpoint. Background mode is enabled by the filename suffix (`run-valuation-background.mts`, `agent-run-background.mts`) with a custom `config.path` (`/api/run-valuation`, `/api/agent-run`). Job state lives in Supabase (we need it anyway for login), not Netlify Blobs.

## Consequences
- + Idempotent: Netlify's automatic retries (after 1 and 2 min) and duplicate triggers are no-ops once a row is claimed.
- - The suffix is the legacy switch; Netlify now prefers `config.background: true`. Both work. Switching is a one-line change; do it when next touching these files.
- - The background URLs are public. Only ids of `queued` rows do anything, but add a shared-secret header to close the hole fully.
- - A crash after claiming leaves the row `running`; needs a staleness rule (see 04-architecture risk 1).
