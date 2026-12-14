# Example: Agent Console path allow-list (run 2026-12-14, Node v22.23.5)

Script (scratch file, imports `src/lib/paths.ts`):
```ts
import { isAllowedPath } from "/home/user/final-project/src/lib/paths.ts";
for (const p of ["public/app.js", "src/lib/pricing.ts", "src/lib/claude.ts", "public/_headers", "netlify.toml", "public/../netlify.toml", ".env"])
  console.log(p.padEnd(24), isAllowedPath(p) ? "ALLOW" : "REJECT");
```
Command: `node paths-demo.ts`

Real output:
```
public/app.js            ALLOW
src/lib/pricing.ts       ALLOW
src/lib/claude.ts        REJECT
public/_headers          REJECT
netlify.toml             REJECT
public/../netlify.toml   REJECT
.env                     REJECT
```
Lesson: `src/**` is allowed, except the server modules that enforce security (server, paths, github, agentchat, claude, normalise); Netlify control files in `public/` are blocked.
