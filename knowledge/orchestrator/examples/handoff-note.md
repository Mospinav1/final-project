# Example: a real hand-off routed by the orchestrator (2026-12-14)

**From:** market-data-integrator (Mira), finding in her review report
> HeliTrader's terms (updated 2021-08-26) forbid "commercial or other unauthorized use ... caching ... of material obtained through the Service". Either ask HeliTrader for written permission, or move it to manual-only.

**Orchestrator decision:** the data-source-policy skill says "when in doubt, manual-only", so HeliTrader moved to `manual_only` in `config/sources.json`, and D-10 was recorded in `docs/decisions.md`.

**Hand-off sent back to market-data-integrator:**
> Orchestrator decision D-10: HeliTrader moved to manual_only. Update normalise.ts, tests/normalise.test.ts and tests/valuation.test.ts fixtures (use avbuyer.com or globalair.com), add one test that an automated HeliTrader listing is rejected and a user-pasted one accepted, update docs/02-data-sources.md, the data-source-policy and listing-data-model skills, and the "How it works" sentence in public/app.js. Run npm test. Short report.

**Result:** 121 of 121 tests passed. The owner was told in plain words and can reverse D-10.
