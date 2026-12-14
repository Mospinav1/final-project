# Engine reserve $/h per category (run 2026-12-14)

Script (scratchpad, not in repo):
```ts
import settings from "/home/user/final-project/config/pricing-settings.json" with { type: "json" };
const s: any = settings;
for (const [cat, c] of Object.entries<any>(s.categories)) {
  const perH = c.engine_overhaul_usd / c.engine_tbo_hours;
  console.log(`${cat.padEnd(19)} TBO ${c.engine_tbo_hours} h  overhaul $${c.engine_overhaul_usd}  reserve $${perH.toFixed(2)}/h`);
}
```
Command: `npx tsx reserve-demo.ts` (Node v22.23.5)

Output:
```
jet                 TBO 4000 h  overhaul $962000  reserve $240.50/h
turboprop           TBO 3600 h  overhaul $400000  reserve $111.11/h
piston-single       TBO 2000 h  overhaul $54644  reserve $27.32/h
piston-twin         TBO 2000 h  overhaul $65477  reserve $32.74/h
helicopter-turbine  TBO 3500 h  overhaul $350000  reserve $100.00/h
helicopter-piston   TBO 2200 h  overhaul $328350  reserve $149.25/h
```
Use these to hand-check any engine adjustment: reserve × (comp hours used − subject hours used).
