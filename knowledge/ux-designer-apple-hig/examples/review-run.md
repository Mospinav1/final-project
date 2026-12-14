# Real run, 2026-12-14
Command: `cd /home/user/final-project && npx playwright test --trace off 2>&1 | tail -3`
Output (last line): `12 passed (14.2s)`

Command: `grep -n 'getByLabel' tests/e2e/app.spec.ts | head -3`
Shows the labels the e2e spec depends on: "Make *", "Model *", "Exact variant *" (substring match, so hints after the asterisk are safe).
