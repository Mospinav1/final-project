# axe-core with Playwright
Source: https://playwright.dev/docs/accessibility-testing (checked 2026-12-14)
- `new AxeBuilder({ page }).analyze()`; assert `violations` equals `[]`.
- Reach the final UI state before scanning, or elements are missed.
- `withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"])` for WCAG A/AA; without tags, best-practice rules also run.
- `include`/`exclude` limit scope; exclude disables all rules for those subtrees, use sparingly. `disableRules([ids])` for known issues.
- Automation finds only some problems; keep the manual VoiceOver pass.
- Note: repo scans use wcag2a+wcag2aa only; adding the 21 tags is a possible tightening.
