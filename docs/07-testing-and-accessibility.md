# 7. Testing and accessibility

## Tests
- **Pricing engine unit tests** (Vitest): known inputs → known low/mid/high. Include edge cases: zero comparables, one comparable, all "price on request", engine past TBO, helicopter near overhaul, mixed currencies.
- **Source adapters** with recorded responses (saved Claude web-search results and listing pages) so tests don't call live sites.
- **Claude calls mocked** in CI; one small, opt-in live "smoke test" with a spend cap.
- **End-to-end** (Playwright): fill the form on a phone-sized screen, upload a photo, see a result; sign-in; super-admin gate; Approve flow against a mocked GitHub API.
- **Security tests**: a normal user gets 403 on every admin function; a missing token gets 401; path allow-list rejects `netlify.toml`.

## Accessibility
- WCAG 2.2 AA: labels on every field, visible focus, contrast ≥ 4.5:1, touch targets ≥ 24×24 px (aim 44×44), no information by colour alone (e.g. confidence also as text).
- Automated scans with axe (via `@axe-core/playwright`) on every page; manual check with VoiceOver (iPhone) and TalkBack (Android).
- Numbers: format currency per locale and include the currency code (USD 4,250,000).

## Sources
- Playwright: https://playwright.dev/docs/intro
- axe-core Playwright: https://playwright.dev/docs/accessibility-testing
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- Vitest: https://vitest.dev/guide/
