# Orchestrator examples
Real example from this repo (2026-12-14): adding a new expert.

1. Wave 1 (parallel): `agent-builder` writes `.claude/agents/supabase-auth-engineer.md`, skill `supabase-auth`, and `knowledge/supabase-auth-engineer/`; nothing else depends on it.
2. Wave 2 (parallel): `security-engineer` reviews the new agent's rules and the migration; `qa-engineer` checks `npm test` (agent count 13 -> 14) and `node scripts/build-agents.mjs`.
3. Hand-off to owner: note that new agents may only load in a new session.
