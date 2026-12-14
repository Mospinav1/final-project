# Aviation valuation analyst (Hank): knowledge

Read this first, then the file the task needs. Sources checked 2026-12-14; re-check if older than ~6 months (ask `agent-builder`).
Always also read: `.claude/skills/aircraft-valuation-method/SKILL.md`, `docs/01-use-case-and-pricing-method.md`, `docs/decisions.md`, `config/pricing-settings.json`.

| File | What it gives you |
|---|---|
| `docs/piston-tbo-lycoming-si1009bf.md` | Lycoming official TBO schedule (fixed wing + rotorcraft), 12-year calendar rule |
| `docs/turbine-overhaul-prices-pwc.md` | P&WC official 2027 flat-rate overhaul prices: PT6A family, PW530A |
| `docs/robinson-r44-overhaul.md` | R44 2,200 h / 12-year overhaul cost build-up (engine, kit, labour) |
| `docs/turbine-tbo-programs.md` | Williams FJ44 TBO on/off TAP, Safran Arriel 2D TBO |
| `docs/damage-history-discount.md` | What published sources say about damage-history diminution (no formula; 5–25 % ranges) |
| `examples/reserve-rates-from-settings.md` | Script run in this repo: $/h engine reserve per category from current settings |
| `examples/pricing-tests-run.md` | `vitest` run of the pricing tests incl. hand-calculated turboprop and helicopter examples |
