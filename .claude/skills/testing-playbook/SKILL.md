---
name: testing-playbook
description: "How AeroPrice is tested: Vitest unit tests, recorded fixtures, Playwright phone-layout e2e, axe accessibility scans, mocked Claude and GitHub. Use when writing or reviewing code or tests."
user-invocable: false
---

# Testing playbook

- **Unit (Vitest):** pricing engine (every adjustment, weights, percentiles, min-3 rule, helicopter component life), normalisers, USD conversion, auth helpers.
- **Fixtures:** saved Claude responses and listing extracts in `tests/fixtures/`; tests never call live APIs by default.
- **Live smoke test:** opt-in (`LIVE=1`), one valuation, spend-capped.
- **E2E (Playwright):** iPhone and Pixel viewports; form → result; offline shell; sign-in; normal user 403 on admin; Approve flow against mocked GitHub.
- **Accessibility:** `@axe-core/playwright` on every page, zero serious/critical violations.
- **Release gate (QA):** all of the above green + manual VoiceOver pass on the result screen.
