# Example: build the agent manifest and run the Agent Console tests
Run on 2026-12-14 in this repo. Real output.

```
$ node scripts/build-agents.mjs
Bundled 14 agents and 15 skills.
$ node -e "<print id, model, persona, skill and knowledge counts from src/generated/agents.json>"
agent-builder                    sonnet  Ada    skills=3 knowledge=6
agent-console-engineer           opus    Lux    skills=6 knowledge=6
aviation-valuation-analyst       opus    Hank   skills=5 knowledge=0
comps-research-engineer          sonnet  Cleo   skills=6 knowledge=8
market-data-integrator           sonnet  Mira   skills=6 knowledge=7
netlify-engineer                 sonnet  Nate   skills=4 knowledge=37
orchestrator                     opus    Orion  skills=4 knowledge=6
pwa-mobile-engineer              sonnet  Nova   skills=5 knowledge=8
qa-engineer                      sonnet  Tess   skills=6 knowledge=6
security-engineer                opus    Quinn  skills=7 knowledge=0
software-architect               opus    Atlas  skills=6 knowledge=8
supabase-auth-engineer           sonnet  Sage   skills=4 knowledge=7
ui-designer-apple-liquid-glass   sonnet  Sable  skills=4 knowledge=6
ux-designer-apple-hig            sonnet  Wren   skills=5 knowledge=5
$ npx vitest run tests/agentconsole.test.ts --reporter=verbose
 ✓ tests/agentconsole.test.ts > GitHub commits > makes one atomic commit without force 4ms
 ✓ tests/agentconsole.test.ts > GitHub commits > refuses paths outside the allow-list before calling GitHub 2ms
 ✓ tests/agentconsole.test.ts > GitHub commits > never reads dot-files 0ms
 ✓ tests/agentconsole.test.ts > Agent chat > bundles every agent with persona, model and personality 1ms
 ✓ tests/agentconsole.test.ts > Agent chat > turns a propose_changes call into a proposal with the old content, and rejects bad paths 1ms
 ✓ tests/agentconsole.test.ts > Agent chat > uses the agent's own model, instructions and skills, and can read its knowledge folder 1ms
 ✓ tests/agentconsole.test.ts > Agent chat > starts the window on a user turn and rejects duplicate paths 0ms
 ✓ tests/agentconsole.test.ts > Agent chat > says so when the answer is cut off 0ms
      Tests  8 passed (8)
```

The tests use a fake fetch (mocked GitHub API) so Approve never makes a real commit; see fakeGitHub() in tests/agentconsole.test.ts.
