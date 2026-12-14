# Knowledge: comps-research-engineer (Cleo)
All notes checked against official docs on 2026-12-14. Re-check by 2027-06 (these APIs move fast).

## docs/
- docs/web-search-tool.md: web_search tool versions, params, domain rules, errors, pricing, max_uses.
- docs/web-fetch-tool.md: web_fetch tool, URL validation, errors, injection/exfiltration warning.
- docs/server-tools-pause-turn.md: pause_turn loop, mixed server+client tool turns, domain filtering.
- docs/vision.md: image limits, resolution tiers, token cost, AeroPrice resize choice.
- docs/strict-tool-use.md: strict: true, guarantees, caveats.

## examples/
- examples/valuation-test-run.md: real `vitest` run of tests/valuation.test.ts (pause_turn, max_tokens, photo failure).
- examples/sdk-type-check.md: real `tsc` check of tool params against @anthropic-ai/sdk 1.20.0.

## Code this folder describes
src/lib/claude.ts (calls), src/lib/valuation.ts (orchestration), config/sources.json (allowed domains), config/models.json.
