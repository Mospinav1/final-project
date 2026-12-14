---
name: aircraft-valuation-method
description: "How AeroPrice turns comparable asking prices into a low/mid/high USD market price: adjustments, weights, confidence, minimum comparables, disclaimers. Use for any pricing logic, copy or test."
user-invocable: false
---

# Aircraft valuation method (asking-price basis)

The method is the **sales comparison approach**, applied to current **asking** prices (decision D-01).

## Steps
1. **Select** comparables: same category and **variant**; year within ±3 (widen to ±5 if fewer than 3 priced comparables, and lower confidence).
2. **Adjust** each comparable's USD price to the subject aircraft:
   - **Year:** `price × (1 + r)^(subject_year − comp_year)` where `r` is the per-year rate for the category (setting).
   - **Airframe hours:** `−p% per 1,000 h` difference (default `p = 1.6`, setting; per-category overrides).
   - **Engine reserve** (per engine): `(overhaul_cost / TBO) × (comp_hours_since_overhaul − subject_hours_since_overhaul)`, hours capped at TBO. TBO = the subject engine's stated TBO, else the listing's, else the category default; the same TBO is used for both sides. An engine on a program (JSSI, MSP, ESP, TAP, CorporateCare) is treated as having **no reserve to pay**: use program status instead of hours.
   - **Damage history:** subject has known damage and the comparable doesn't → `−d%` (default `d = 15`). No authoritative figure exists (VREF: "no formula"); 15 % sits inside the published 5–25 % rule-of-thumb range, so it stays labelled ASSUMPTION with those sources in the settings. Never applied when either side is "unknown".
   - **Avionics / mods / condition from photos:** small, explicit ± amounts from the settings table only; Claude may *suggest* a category ("panel upgraded to G1000 NXi"), our code applies the number.
   - **Helicopters:** add component-life adjustments (e.g. Robinson 12-year/2,200 h overhaul: fraction of overhaul cost used). Today the `helicopter-piston` engine reserve carries the **whole** Robinson overhaul cost (engine + airframe kit + labour), because both fall due together; the 12-year calendar limit is not yet modelled.
3. **Weight** each comparable by similarity: `w = 1 / (1 + |Δyear|/2 + |Δhours|/1000 + engine_mismatch + damage_mismatch)`.
4. **Combine:** mid = weighted median of adjusted prices; low/high = weighted 20th/80th percentiles (if fewer than 5 comps: mid ± the larger of 8 % or the spread).
5. **Confidence:** high = ≥ 6 priced comps within ±3 years; medium = 3–5; low = widened window or heavy adjustments (> 25 % of price).
6. **Minimum:** fewer than **3 priced comparables → no number**. Show "Not enough priced comparables" and list what was found (decision D-04).

## Always shown with a result
- Every comparable with link, its raw price and currency, and each adjustment in USD with a one-line reason.
- "Asking prices, not sold prices. Aircraft usually sell for less than asking. Not an appraisal and not a substitute for a pre-buy inspection."

## Where the numbers live
All rates and defaults are in `config/pricing-settings.json` (versioned). Code never hard-codes them. Changing one requires the analyst's reasoning in `docs/decisions.md`.
