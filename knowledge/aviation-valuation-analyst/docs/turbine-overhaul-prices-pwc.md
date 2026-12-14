# Pratt & Whitney Canada: published flat-rate overhaul prices

Checked 2026-12-14. Prices are **2027 pricing, USD, excluding taxes**. Engines inducted before 2026-11-01 and certified by 2026-12-31 keep 2026 pricing.

## PT6A (turboprops)
Source: https://www.rtx.com/prattwhitney/services/pwc-engine-services/maintenance-repair-overhaul/pwcsmart/pt6a-engines

| Model | Flat-rate overhaul |
|---|---|
| PT6A-21 | $344,000 |
| PT6A-34AG | $374,000 |
| PT6A-135/135A | $386,000 |
| PT6A-112 | $398,000 |
| PT6A-27 / -28 | $400,000 |
| PT6A-114/114A | $412,000 |
| PT6A-34/34B | $416,000 |
| PT6A-42 | $452,000 |
| PT6A-41 | $478,000 |
| PT6A-42A (premium) | $620,000 |
| PT6A-64 (premium) | $675,000 |
| PT6A-140 / -140AG harsh environment | $646,000 / $598,000 basic |

- PT6A-140: LLP usage based on a "basic TBO of 4,000 hours".
- Search summaries (not official) give PT6A TBOs from 3,000 to 6,000 h depending on model; 3,600 h is common but not verified per model.

## PW530A (light jet, Citation Bravo)
Source: https://www.rtx.com/en/prattwhitney/lp/smart-turbofan-lp
- Flat-rate overhaul **$962,000** (2027), limited to 20 engines, valid to 2027-12-31.
- Optional LLP add-on capped at $65,000 (total cap $1,027,000); Parts Content Adjustment fee up to $40,000 may apply.
- No TBO stated; extended-TBO engines accepted with extra soft-time charges.

## How AeroPrice uses it
- `turboprop.engine_overhaul_usd = 400000` (PT6A-27/-28, mid of the $344k–$478k range).
- `jet.engine_overhaul_usd = 962000` (only official light-jet price found). Larger jet engines cost more; per-model tables would be better (open item).
