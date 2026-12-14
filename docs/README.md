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

## Open decisions for you

1. **PlaneFox permission.** PlaneFox has the best free data source (a public API over ~3,800 listings from ~197 dealer sites), but its terms forbid automated use *without authorisation*. Do we (a) create a PlaneFox account and API token and email them for written OK, or (b) leave PlaneFox out?
2. **"Price on request" jets.** Only about 1 in 4 jet listings show a price. Are you OK with the app saying "not enough priced comparables" for rare jet types, rather than guessing?
3. **Currency.** Show results in USD only, or USD plus EUR?
4. **Who can use the pricer?** Anyone who signs up, or only you (super admin)? Each valuation costs real money in Claude API usage (roughly $0.10–$0.60; see `03-claude-api.md`).
5. **App name.** "AeroPrice" is a working title.
