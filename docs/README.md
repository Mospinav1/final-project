# AeroPrice: research index

**Idea in one sentence:** enter an aircraft's year, make, model, hours, defects, description and photos, and get a realistic *market (asking) price*, based on comparable aircraft listed for sale right now on several websites.

**Scope decisions so far**
- We price from **asking prices on current listings only**. We do **not** estimate sold prices (they are not publicly available for free; see `02-data-sources.md`).
- Jets first, but the app must handle **every category**: jets, turboprops, pistons and **helicopters**.
- Deployed as an installable web app (PWA) on Netlify, with an Agent Console (see `06-agent-console-and-security.md`).

Research date: 2026-12-14. Every file lists its sources.

| # | File | What it answers |
|---|------|-----------------|
| 1 | [01-use-case-and-pricing-method.md](01-use-case-and-pricing-method.md) | Who uses it, what the answer looks like, how appraisers turn comparables into a price |
| 2 | [02-data-sources.md](02-data-sources.md) | Which listing sites we may read, which we may not, and why. **The most important file.** |
| 3 | [03-claude-api.md](03-claude-api.md) | Claude web search, web fetch, vision (photos), structured output, cost |
| 4 | [04-architecture.md](04-architecture.md) | Static PWA + Netlify Functions + Supabase; how a 1–3 minute valuation fits Netlify's limits |
| 5 | [05-pwa.md](05-pwa.md) | What makes it installable on iPhone and Android; when you'd need a native wrapper |
| 6 | [06-agent-console-and-security.md](06-agent-console-and-security.md) | The in-app Agents page, login, super admin, tokens, path allow-list, rate limits |
| 7 | [07-testing-and-accessibility.md](07-testing-and-accessibility.md) | How the team proves it works |
| 8 | [08-currency.md](08-currency.md) | Converting EUR/GBP/CHF asking prices to USD |
| — | [decisions.md](decisions.md) | Every decision the owner has made |

## Decisions
All owner decisions are recorded in [decisions.md](decisions.md) (PlaneFox authorised, USD only, anyone can run a valuation, "not enough comparables" instead of guessing).
