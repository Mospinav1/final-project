# Pricing tests run (2026-12-14, settings 2026-12-14.2)

Command: `npx vitest run tests/pricing.test.ts --reporter=verbose`

Output (abridged to the result lines):
```
 ✓ adjustComparable (hand-calculated) > applies an engine reserve of $240.50/h (962k / 4,000 h)
 ✓ adjustComparable (hand-calculated) > treats an engine on a maintenance program as having no reserve to pay
 ✓ adjustComparable (hand-calculated) > uses the stated engine TBO for both the rate and the cap, so a reserve never exceeds one overhaul
 ✓ priceAircraft > prices a piston helicopter near overhaul lower than a fresh one
 ✓ hand-calculated worked examples (analyst, settings 2026-12-14.2) > turboprop: King Air B200GT, two PT6A engines
 ✓ hand-calculated worked examples (analyst, settings 2026-12-14.2) > turbine helicopter: Airbus H125 with damage history
      Tests  17 passed (17)
```

Expected numbers for QA (arithmetic in comments in `tests/pricing.test.ts`):
- Turboprop B200GT: adjustments +266,500 / +22,932 / +133,333 / +200,000 → **$3,222,765.33**, weight 0.4.
- H125: −278,912 / −43,537 / +150,000 / −424,133 → **$2,403,418.37**, weight 0.25.
- R44 Raven II at 2,100 h vs 500 h comps at $350k: −238,800 each → mid **$111,000**.
