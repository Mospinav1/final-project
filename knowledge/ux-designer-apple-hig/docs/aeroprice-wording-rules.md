# AeroPrice wording rules (from this repo)
Sources: /home/user/final-project/CLAUDE.md, docs/decisions.md (D-01, D-04, D-08, D-09), .claude/skills/aircraft-valuation-method/SKILL.md

- Every result says: asking prices, not sold prices; not an appraisal (rule 4). Say it once per result screen (e2e test uses a strict getByText).
- Fewer than 3 priced comparables: no number, heading "Not enough priced comparables." (D-04). List what was found; explain how to add listings by hand.
- Controller, Trade-A-Plane, AeroTrader, PlaneFox: never read automatically; the user may paste facts by hand (D-08, D-09).
- Result order: price range, confidence and why, comparables with links, each adjustment in plain words, disclaimer.
- Explain TBO, AFTT, SMOH, engine programs on first use. Confidence is text plus icon.
- Do not invent facts (limits, charges) in UI copy.
