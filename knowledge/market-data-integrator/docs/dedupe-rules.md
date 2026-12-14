# De-duplication rules (implemented in `src/lib/normalise.ts`, `dedupe`)
Spec: skill `listing-data-model`: same serial or registration = same aircraft; else same variant + year + hours within 1 % = probable duplicate; keep the newest `seen_at`.
Order of checks in `sameAircraft`:
1. Serial present on both: equal (after upper-casing and removing non-alphanumerics) means same, different means different aircraft, whatever the other fields say.
2. Registration equal (normalised) means same (covers a serial missing on one side).
3. Otherwise make, variant, year must all match; two different registrations keep them apart; both hours must be > 0 and within 1 % of the larger value.
Placeholders ("N/A", "unknown", "TBA", under 3 characters) are treated as no identifier.
Known gaps: the newest listing wins even if it is "on request" and an older one had a price (loses a priced comparable); aircraft re-registered between listings with no serial are not merged.
Tests: `tests/normalise.test.ts` section "dedupe edge cases".
