# Decision log

| # | Date | Decision | Why / consequences |
|---|------|----------|--------------------|
| D-01 | 2026-12-14 | Price from **current asking prices only**; no sold-price estimate. | Sold prices aren't publicly available for free. Every result says "asking prices, not sold prices". |
| D-02 | 2026-12-14 | Jets first, but support **all categories incl. helicopters**. | Data model needs per-engine and per-component times. |
| D-03 | 2026-12-14 | ~~**PlaneFox is authorised**~~ **Superseded by D-09.** (owner has permission) and is the primary data source. | Use the REST API with our own token (`PLANEFOX_TOKEN`), identify ourselves, keep request volume low, cache results. Keep a copy of the written permission outside the repo. |
| D-04 | 2026-12-14 | Show **"Not enough priced comparables"** instead of guessing. | Applies mostly to rare jet types (~75 % of jet listings are "price on request"). Below a minimum number of priced comparables (start: 3), show the listings found but no number. |
| D-05 | 2026-12-14 | **US dollars only.** Convert other currencies (EUR, GBP, CHF, …) to USD. | Use a listing's own USD price if it has one; otherwise convert with the free, keyless **Frankfurter** API (European Central Bank reference rates), cached for 24 h. Show the rate and date used. |
| D-06 | 2026-12-14 | **Anyone can run a valuation.** | Every valuation costs Claude API money, so: sign-in still required (email or Google), a per-user daily limit, a global daily cap, an Anthropic spend limit, and a kill switch. Anonymous visitors can see the app and how it works. |
| D-07 | 2026-12-14 | Name: **AeroPrice**. | |
| D-08 | 2026-12-14 | Controller.com, Trade-A-Plane and AeroTrader: **never read automatically**; user may paste a listing in by hand. | Their terms or robots.txt forbid it. |
| D-09 | 2026-12-14 | **PlaneFox is not used.** | Owner decision. Comparables come only from Claude web search/fetch on permitted sites (GlobalAir, AvBuyer, HeliTrader) and listings the user pastes in. No `PLANEFOX_TOKEN`. Expect fewer priced comparables for rare jets (D-04). |

## D-10 HeliTrader is manual-only until it gives written permission (2026-12-14)
The market-data expert re-read HeliTrader's terms (updated 2021-08-26). They forbid "commercial or other unauthorized use ... caching ... of material obtained through the Service" without written permission. Following the data-source policy's safe default, AeroPrice no longer reads HeliTrader automatically; users can still paste HeliTrader listings themselves. Helicopter comparables still come from GlobalAir and AvBuyer. If the owner gets written permission, move it back to `allowed` in `config/sources.json`.
*Decided by the orchestrator as the safe default; the owner can reverse it.*

## D-11 Pricing settings 2026-12-14.2: sourced engine overhaul costs (2026-12-14)
The valuation analyst replaced assumed overhaul costs with published figures, recorded in `config/pricing-settings.json` and `knowledge/aviation-valuation-analyst/`:
jet $962,000 per engine (P&WC PW530A flat rate), turboprop $400,000 (PT6A-27/-28), piston single $54,644 and piston twin $65,477 (Lycoming exchange prices), piston helicopter $328,350 (R44 Raven II overhaul). Piston TBO 2,000 h is sourced to Lycoming SI 1009BF.
Still assumptions: the 15% damage-history discount (inside the published 5–25% range), jet and turboprop TBOs, turbine-helicopter values and the per-year rates.
Also fixed: the engine reserve could exceed one full overhaul when a listing gave its own TBO.
Known limit: one jet overhaul figure for all jets overstates small engines (e.g. FJ44) and understates large ones; per-engine-model figures are a future improvement.
*Reviewed by the orchestrator; the owner can change any value.*
