# Example: tests and type check on the built app
Run in this repo on 2026-12-14 (vitest; pretest bundles the agent manifest).

```
$ npm test
 ✓ tests/pricing.test.ts (14 tests) 30ms
 ✓ tests/valuation.test.ts (4 tests) 34ms
 ✓ tests/normalise.test.ts (21 tests) 48ms
 ✓ tests/paths.test.ts (20 tests) 6ms
 ✓ tests/agentconsole.test.ts (8 tests) 10ms
 ✓ tests/functions.test.ts (20 tests) 20ms
 Test Files  6 passed (6)
      Tests  87 passed (87)
$ npx tsc --noEmit; echo exit=$?
exit=0
```
