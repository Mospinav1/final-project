# Example: bundle the team for the Agents page

Run 2026-12-14 after adding `supabase-auth-engineer`.

```
$ node scripts/build-agents.mjs
Bundled 14 agents and 15 skills.
$ npm test   # tests/agentconsole.test.ts expects 14 agents
 Test Files  6 passed (6)
      Tests  70 passed (70)
```
