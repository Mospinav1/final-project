# AeroPrice release gate
Source: .claude/skills/testing-playbook/SKILL.md, CLAUDE.md, docs/decisions.md
- Green: `npm test`, `npx tsc --noEmit`, `npx playwright test --trace off` (iPhone 15 and Pixel 7).
- Axe: zero serious/critical on every page. Security: 401/403/429/503/path allow-list tests.
- Min-3 priced comps rule (D-04) and disclaimer must be tested.
- Manual VoiceOver pass on result screen before ship. Live smoke only with LIVE=1.
- Handler tests: tests/functions.test.ts; offline: tests/e2e/offline.spec.ts.
