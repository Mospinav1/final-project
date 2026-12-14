# ADR-0006: The explanation comes from the pricing engine, not a separate Claude call
Status: accepted (2026-12-14, as built)

## Context
The original plan had an `explain` step where Claude writes the explanation. Every number shown must be traceable to comparables and adjustments, and Claude must not do arithmetic.

## Decision
`pricing.priceAircraft` returns, for each used comparable, its base price and each adjustment with a plain-English `reason`, plus `excluded[]` with reasons and a `confidence_reason`. The UI renders these directly. No Claude call after pricing.

## Consequences
- + Deterministic, testable, cheaper, and no risk of the text disagreeing with the numbers.
- - Less fluent prose. A Claude summary could be added later only if it receives the finished result as data and is told not to compute or change numbers.
