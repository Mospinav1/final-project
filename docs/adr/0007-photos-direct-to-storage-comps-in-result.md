# ADR-0007: Photos go straight to Storage; comparables are stored inside the valuation result
Status: accepted (2026-12-14, as built)

## Context
The plan listed `POST /api/uploads` and separate `comparables` / `manual_comps` tables. Function payloads are limited (6 MB sync, 256 KB background).

## Decision
The browser resizes photos and uploads them with supabase-js into `aircraft-photos/<uid>/…` (Storage RLS enforces the folder). The valuation request carries only the paths; both functions re-check the `<uid>/` prefix. Pasted comparables travel in `valuations.input.manual_comps`; every comparable used or excluded is saved in `valuations.result`.

## Consequences
- + No upload function, no large bodies through Netlify, one row holds the full evidence for a result.
- - No cross-valuation query of comparables (e.g. market trends). Add a `comparables` table when a feature needs it.
- - Photos are never deleted; add a retention rule before launch (privacy).
