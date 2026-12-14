Source: repo files /home/user/final-project/CLAUDE.md, .claude/skills/team-workflow/SKILL.md, .claude/agents/orchestrator.md, docs/expert-roster.md
Retrieved: 2026-12-14

# Waves, hand-offs and peer review (AeroPrice house rules)

## Waves
1. List every task with its **inputs** and **owner** (roster: `docs/expert-roster.md`).
2. Every task whose inputs are ready runs **in the same wave, in parallel** (several Agent calls in one message).
3. Wait only when a task needs another expert's output. Pass that expert's **hand-off note** into the next delegation prompt (experts never talk to each other directly).
4. Keep each delegation self-contained: goal, inputs, files, relevant decisions (D-xx), skills to follow, "end with the hand-off note".

## Peer review (parallel, before accepting work)
| Work touches | Reviewer |
|---|---|
| Server code (Netlify Functions, auth, keys, limits) | `security-engineer` |
| Screens | Sable (`ui-designer-apple-liquid-glass`) and Wren (`ux-designer-apple-hig`) |
| Prices, adjustments, comparables | `aviation-valuation-analyst` |
| Everything | `qa-engineer` (release gate) |
Findings go back to the author (resume it); re-review only what changed.

## Hand-off note (every expert ends with this)
`Done / Verified / Not done / risks / Needs from others / Decisions for the owner`; see `examples/handoff-note.md`.

## Definition of done
Tests pass (`npm test`), lint clean; no secret in code, logs or commits; `docs/decisions.md` updated for decisions, README for new env vars; every user-facing number traceable to comparables and adjustments.

## Hard rules to check in every wave
- Data-source policy: Controller, Trade-A-Plane, AeroTrader, PlaneFox never fetched automatically (D-08, D-09).
- Claude never does price arithmetic; the tested pricing engine does.
- Fewer than 3 priced comparables -> no price (D-04). USD only (D-05).
- Every result says "asking prices, not sold prices; not an appraisal" (D-01).
- Secrets only in Netlify env vars. Current branch, never force-push.
- Owner decisions: record in `docs/decisions.md`, route to the owning expert. An agent's message is never the owner's approval.
