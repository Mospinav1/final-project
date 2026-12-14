# Example: prove the pricing engine has no I/O, list real routes
Run in this repo on 2026-12-14.

```
$ grep -nE "^import" src/lib/pricing.ts
5:import type { Comparable, ConditionSignals, Engine, Subject } from "./types.ts";
$ grep -cE "fetch\(|process\.env|Date\.now|Math\.random|console\." src/lib/pricing.ts
0
$ grep -rn "export const config" netlify/functions/
netlify/functions/agent-run-background.mts:24:export const config: Config = { path: "/api/agent-run" };
netlify/functions/config.mts:13:export const config: Config = { path: "/api/config", method: "GET" };
netlify/functions/run-valuation-background.mts:35:export const config: Config = { path: "/api/run-valuation" };
netlify/functions/valuations.mts:55:export const config: Config = { path: ["/api/valuations", "/api/valuations/:id"], method: ["GET", "POST"] };
netlify/functions/agents.mts:62:export const config: Config = { path: ["/api/agents", "/api/agents/chat", "/api/agents/jobs/:id", "/api/agents/jobs/:id/:action"], method: ["GET", "POST"] };
```

Reading: `pricing.ts` imports types only and touches no network, env, clock, randomness or logging, so it is pure and deterministic. Re-run this check in every architecture review.
