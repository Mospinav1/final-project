# ADR-0005: Functions use the Supabase secret key and enforce ownership in code
Status: accepted (2026-12-14, as built)

## Context
Functions must insert jobs, write results and count usage across users (global limit), which RLS would block for a user token.

## Decision
`src/lib/server.ts#admin()` creates the only secret-key client. Every request first verifies the user's access token with `auth.getUser` and loads `profiles.role`. Every query filters by `user_id` in code. Browser policies are read-only (own rows); `agent_jobs` has no policies.

## Consequences
- + Users cannot write valuations or change roles even with a tampered client.
- - RLS does not protect server queries; a missing `.eq("user_id", …)` would leak data. Tests cover 404 on another user's valuation; keep that test for every new endpoint.
