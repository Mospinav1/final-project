# Market-data-integrator knowledge (Mira)

Read this first. Facts checked 2026-12-14; re-check sources older than ~6 months.

| File | What it is |
|---|---|
| `docs/source-recheck-2026-12-14.md` | robots.txt and terms evidence for GlobalAir, AvBuyer, HeliTrader (and the HeliTrader caching clause) |
| `docs/frankfurter-api.md` | Frankfurter v1/v2 API facts, fallback behaviour we implemented |
| `docs/claude-web-tools-domains.md` | web_fetch / web_search domain filtering and robots.txt behaviour |
| `docs/dedupe-rules.md` | De-duplication rules as implemented in `src/lib/normalise.ts` and why |
| `examples/dedupe-demo.md` | Real run: normalise + dedupe + reject, with output |
| `examples/frankfurter-live.md` | Real live calls to the Frankfurter v1 and v2 endpoints |

Also read: `CLAUDE.md`, `docs/decisions.md`, `docs/02-data-sources.md`, `docs/08-currency.md`, `config/sources.json`.
Gaps: no make/model/variant taxonomy file exists in `src/` yet (asked for in the role); no knowledge note on it.
