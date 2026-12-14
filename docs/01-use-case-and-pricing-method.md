# 1. Use case and pricing method

## Who uses it and what they get
A buyer, seller, broker or student types in an aircraft and gets, in one screen:

1. **Estimated market price (asking-price basis)**: a low / mid / high range, in USD.
2. **The comparables used**, each with year, total time, engine time, asking price, location, the site it came from and a link to the original listing.
3. **The adjustments** that moved the number (hours, engine program, damage history, avionics, photos), each with a dollar amount and a one-line reason.
4. **A confidence label** (high / medium / low), and the reason (e.g. "only 3 priced comparables").
5. A permanent disclaimer: *Asking prices, not sold prices. Not an appraisal. Not a substitute for a pre-buy inspection.*

## Inputs
| Field | Required | Notes |
|---|---|---|
| Category | yes | Jet, turboprop, piston single, piston twin, helicopter (turbine / piston) |
| Year, make, model (and variant) | yes | Variant matters a lot: a Citation CJ3 is not a CJ1. |
| Total time airframe (TTAF) | yes | Hours. |
| Engine time(s) | strongly recommended | Hours since new / since overhaul, per engine. Helicopters: also major component times if known. |
| Engine / maintenance program | optional | JSSI, MSP, ESP, TAP Blue, CorporateCare, Power-by-the-Hour, etc. |
| Damage history / defects | optional | Free text plus a yes/no "known damage history". |
| Avionics / upgrades | optional | e.g. Garmin G1000 NXi, ADS-B Out, WAAS. |
| Description | optional | Free text. |
| Photos | optional | Up to ~10. Claude reads them for visible condition (paint, interior, panel), never for hours or legal status. |
| Registration (N-number) | optional | Future: autofill year/make/model/serial from the FAA registry. |

## How appraisers do it (the method we copy)
Aircraft appraisers mostly use the **sales comparison approach**: find several truly comparable aircraft, **adjust each one** for how it differs from the subject aircraft, **weight** each by how closely it matches, and combine the weighted values into one number. We do the same with asking prices.

The usual adjustment factors, roughly in order of impact:

1. **Model/variant and year**: the base. Values typically fall a few percent per year of age (research observation from a public listings aggregator, PlaneFox, which we do **not** use (D-09): fit across its listings: ~3.8%/year for an R44, ~8%/year for the CitationJet family).
2. **Airframe total time (AFTT)**: usually the first adjustment against a comparable. A fit across ~7,000 public listings (PlaneFox research data, not used in the app) gives about **−1.6% per 1,000 hours** across 176 model families (fleet-wide average; varies by type).
3. **Engine time vs. TBO** (time between overhauls): an engine near overhaul is worth much less. The standard way is an **engine reserve**: overhaul cost ÷ TBO × hours used. Worked example for a twin jet: 2 engines, TBO 4,000 h, overhaul €560k for the pair, 3,000 h used → about **−€140k** vs. a "half-time" comparable.
4. **Engine maintenance program** (JSSI, MSP, ESP, TAP, CorporateCare): for jets this can move the value meaningfully, because it removes a large future cost. An enrolled engine is roughly a "fresh" engine for pricing.
5. **Damage history**: a known damage history lowers value even after a proper repair. **Not yet sourced:** we start from an assumed 10–20 % discount, keep it as a tunable setting, and show it to the user. The pricing agent must find a published source before launch.
6. **Avionics and mods**: modern panels, ADS-B, WAAS, winglets, etc.
7. **Inspection status** (e.g. jet phase/C-checks, helicopter component life): due soon = lower.
8. **Condition** (paint, interior) and **location/registry** (US vs. EU).

Asking prices sit above what aircraft actually sell for. We say so on screen; we don't try to correct for it (decision from the owner).

## Helicopters are different
- Value is driven heavily by **life-limited components** and **overhaul status** (e.g. Robinson's 12-year / 2,200-hour overhaul). An R44 at 2,100 hours is close to a run-out airframe.
- Mission equipment (EMS interior, floats, hoist, cargo hook) adds value only to some buyers.
- The data model must allow per-component times, not just "engine hours".

## Sources
- Flying Finance, *Aircraft appraisal and LTV*: sales comparison approach, weighting, maintenance programs as an adjustment factor. https://flyingfinance.com/aircraft-appraisal-ltv-guide/
- Western Aviation, *Aircraft valuation factors every attorney should know*: AFTT is usually the first adjustment; engine programs. https://www.westernaviation.com/whitepapers/aircraft-valuation-factors-attorneys-should-know/
- JetSupport, *How does an aircraft appraisal work?* https://jetsupport.com/how-does-an-aircraft-appraisal-work/
- Research only (not a data source, D-09): PlaneFox price-estimate API responses (live, 2026-12-14): year fit, `pct_per_1000h: -1.6` over 176 families, engine reserve example. https://planefox.com/openapi.json
- Robinson Helicopter overhaul policy: verify against the current R44 maintenance manual before relying on exact numbers.
