# Frankfurter (ECB reference rates)
Sources: https://frankfurter.dev/ (read 2026-12-14); live calls in `examples/frankfurter-live.md`.
- Free, no API key. Rate-limited against abuse, no monthly quota. Rates come from central banks/official providers; ECB is one provider, updated once or a few times per day.
- The site documents v2 (`/v2/rates?base=EUR&quotes=USD`, `date`, `from`/`to` for series). v1 is deprecated but "remains available indefinitely"; it still answered on 2026-12-14: `/v1/latest?base=EUR&symbols=USD`.
- v1 response: `{"amount":1.0,"base":"EUR","date":"2026-12-14","rates":{"USD":1.0754}}`. v2 response: `[{"date","base","quote","rate"}]` (list). The two returned different EUR/USD rates on the same day (1.0754 vs 1.0791): v2 can blend providers, v1 is ECB. Our code and docs use v1 (ECB reference). Switching to v2 needs an explicit `providers=ECB` check and an owner-visible note.
- Implemented in `src/lib/fx.ts`: 3-letter code only; 8 s timeout; 24 h cache per currency; on failure serve last cached rate marked `frankfurter-stale` (no max age, flagged); 60 s back-off after a failure; no hard-coded rate ever; USD listings use the listing's own price with `fx.source = "listing"`.
- ECB rates are reference rates, not trading rates: fine for asking-price comparison, say so in the UI.
