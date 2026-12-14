# Robinson R44: 2,200 h / 12-year overhaul cost

Checked 2026-12-14. Robinson's own operating-cost PDFs (robinsonheli.com/wp-content/uploads/...) returned 404/400 to our fetcher, so figures below come from a page quoting the Robinson sheet. **Verify against robinsonheli.com before relying on exact numbers.**

## R44 Raven II, Robinson "Estimated Operating Cost, 2026" (as quoted by CRAFT)
Source: https://www.flycraft.com/ownership-cost/robinson-r44-raven-ii-ownership-operating-costs
| Item | Cost | Reserve |
|---|---|---|
| Engine overhaul (2,200 h TBO) | $91,900 | $42/h |
| 2,200 h aircraft overhaul parts kit (rotor and drive components) | $207,200 | $94/h |
| Overhaul labour, 225 h × $130 | $29,250 | $13/h |
| **Total** | **$328,350** | **$149.25/h** |

Cross-check: ThePricer also models $328,350 for the Raven II (https://www.thepricer.org/how-much-does-a-robinson-r44-helicopter-cost/).
Older (search snippet of Robinson's Jan 2024 R44 II sheet, not opened): engine exchange $83,200, kit $182,000.

## Notes
- Engine (Lycoming O-540-F1B5 / IO-540-AE1A5) TBO in Lycoming SI 1009BF is 2,000 h (Overhaul column); Robinson's airframe overhaul is at 2,200 h or 12 years, whichever first, and owners overhaul both together.
- The 12-year inspection/overhaul is a calendar event: a low-hour R44 near 12 years is near run-out. AeroPrice does not yet model the calendar limit (open item).

## How AeroPrice uses it
`helicopter-piston`: `engine_tbo_hours = 2200`, `engine_overhaul_usd = 328350` (whole overhaul as one component-life reserve).
