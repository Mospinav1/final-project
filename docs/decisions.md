# Decision log

| # | Date | Decision | Why / consequences |
|---|------|----------|--------------------|
| D-01 | 2026-12-14 | Price from **current asking prices only**; no sold-price estimate. | Sold prices aren't publicly available for free. Every result says "asking prices, not sold prices". |
| D-02 | 2026-12-14 | Jets first, but support **all categories incl. helicopters**. | Data model needs per-engine and per-component times. |
| D-03 | 2026-12-14 | **PlaneFox is authorised** (owner has permission) and is the primary data source. | Use the REST API with our own token (`PLANEFOX_TOKEN`), identify ourselves, keep request volume low, cache results. Keep a copy of the written permission outside the repo. |
| D-04 | 2026-12-14 | Show **"Not enough priced comparables"** instead of guessing. | Applies mostly to rare jet types (~75 % of jet listings are "price on request"). Below a minimum number of priced comparables (start: 3), show the listings found but no number. |
| D-05 | 2026-12-14 | **US dollars only.** Convert other currencies (EUR, GBP, CHF, …) to USD. | Prefer PlaneFox's own `price_usd`; otherwise convert with the free, keyless **Frankfurter** API (European Central Bank reference rates), cached for 24 h. Show the rate and date used. |
| D-06 | 2026-12-14 | **Anyone can run a valuation.** | Every valuation costs Claude API money, so: sign-in still required (email or Google), a per-user daily limit, a global daily cap, an Anthropic spend limit, and a kill switch. Anonymous visitors can see the app and how it works. |
| D-07 | 2026-12-14 | Name: **AeroPrice**. | |
| D-08 | 2026-12-14 | Controller.com, Trade-A-Plane and AeroTrader: **never read automatically**; user may paste a listing in by hand. | Their terms or robots.txt forbid it. |
