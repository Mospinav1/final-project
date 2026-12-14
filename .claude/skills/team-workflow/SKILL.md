---
name: team-workflow
description: "How the AeroPrice agent team works together: waves, hand-offs through the orchestrator, peer review, definition of done, commits. Use for any AeroPrice task."
user-invocable: false
---

# Team workflow (AeroPrice)

## Who talks to whom
- The owner talks to the **orchestrator** (or directly to one expert with `@agent-<name>`).
- Experts never hand work to each other directly. Each expert returns a **hand-off note** to the orchestrator, which passes it on.

## Waves
1. The orchestrator lists the tasks and what each needs as input.
2. Every task whose inputs are ready runs **in parallel** in the same wave.
3. Wait only when one expert needs another's output.
4. After building, the orchestrator runs **peer reviews in parallel** (e.g. security reviews functions, Wren reviews screens, QA reviews everything).

## Hand-off note (end every task with this)
```
## Hand-off from <agent>
Done: <what changed, files>
Verified: <how: tests run, commands, screenshots>
Not done / risks: <...>
Needs from others: <agent: what>
Decisions for the owner: <numbered, or "none">
```

## Definition of done
- Code has tests and they pass (`npm test`); lint is clean.
- No secret in code, logs or commits.
- Docs updated: `docs/decisions.md` for any decision, README for any new env var.
- Every number shown to users is traceable to comparables and adjustments.

## Git
- Work on the current working branch (never force-push). Small commits, imperative subject line, explain *why* in the body.
- Never commit `.env*`, keys or tokens.
