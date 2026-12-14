# Expert roster: the AeroPrice agent team

**Architecture decision (for the roster):** AeroPrice is a PWA on Netlify: a static front end, Netlify Functions (incl. background functions) for Claude (web search, web fetch, vision), currency and GitHub calls, and Supabase for login, data and photos. No other servers.

## The agents (14)

| # | Agent (file name) | One-line job | Required? |
|---|---|---|---|
| 1 | `orchestrator` | Runs the team: plans the work in waves, launches every expert whose inputs are ready in parallel, passes results between them, has them review each other, reports back to the owner. | Required |
| 2 | `agent-builder` | The meta agent: creates, fixes and improves agents, skills and knowledge folders when the team needs a new expert or an agent goes wrong. | Required |
| 3 | `software-architect` | Owns the overall design, folder layout, data flow, interfaces between pieces and the decision records. | Required |
| 4 | `market-data-integrator` | API integration expert: the listing-source registry (which sites, why), turning raw listings and user-pasted listings into one clean comparable format, make/model/variant normalisation, caching, USD conversion via the Frankfurter API. | Required |
| 5 | `aviation-valuation-analyst` | Owns the pricing method: comparable selection, adjustments (airframe time, engine reserve vs. TBO, maintenance programs, damage history, avionics, helicopter component life), weighting, confidence and "not enough comparables". | App-specific |
| 6 | `comps-research-engineer` | Claude-powered comparables search: Claude web search + web fetch on permitted sites only, photo and description analysis with vision, strict JSON output, prompt-injection defences. | App-specific |
| 7 | `pwa-mobile-engineer` | Makes it installable and fast on iPhone and Android: manifest, service worker, offline past valuations, camera upload, image resizing. | Required |
| 8 | `security-engineer` | Reviews anything touching secrets, login, roles, rate limits, spend caps, data-source terms and prompt injection. | Required |
| 9 | `agent-console-engineer` | Builds the in-app Agents page: chat with any agent through a Netlify Function, propose a diff, commit to GitHub on Approve, Netlify redeploys. | Required |
| 10 | `ui-designer-apple-liquid-glass` (**Sable**) | Owns the look: Apple-style "liquid glass" visual design, typography, colour, components, dark mode. | Required |
| 11 | `ux-designer-apple-hig` (**Wren**) | Owns the flow: the aircraft input form, how results, comparables and uncertainty are explained, following Apple's Human Interface Guidelines. | Required |
| 12 | `qa-engineer` | Tests everything: pricing unit tests, recorded-API tests, Playwright end-to-end on phone layouts, accessibility scans, the Approve flow with a mocked GitHub. Release gate. | Required |
| 13 | `netlify-engineer` | Deploys: `netlify.toml`, functions (sync vs. background), environment variables, headers/CSP, redirects, build, function time limits. | Required |
| 14 | `supabase-auth-engineer` (**Sage**) | Login and data access: Supabase Auth (email/password + Google), `super_admin` role in `public.profiles`, RLS and storage policies, redirect URLs, browser session handling, the owner's setup steps. | Required |

Login (Supabase Auth) has its own `supabase-auth-engineer`, added by `agent-builder` in step 11.

## Skills (shared playbooks in `.claude/skills/`)

| Skill | What it contains | Used by |
|---|---|---|
| `team-workflow` | How the team works: waves, hand-offs through the orchestrator, peer review, definition of done, commit messages, push to the working branch. | **all agents** |
| `knowledge-first` | Read your knowledge folder before answering; prefer it over memory; cite sources; say when knowledge is missing. | **all agents** |
| `listing-data-model` | The one comparable format every source is converted to (year, variant, airframe hours, engine hours/TBO, programs, damage, avionics, price + currency, price-on-request, URL, source, date seen), make/model/variant taxonomy, de-duplication. | market-data-integrator, aviation-valuation-analyst, comps-research-engineer, qa-engineer |
| `aircraft-valuation-method` | The sales-comparison method, every adjustment with its formula and default value, weighting, confidence rules, the "minimum 3 priced comps" rule, disclaimers. | aviation-valuation-analyst, market-data-integrator, comps-research-engineer, ux-designer-apple-hig, qa-engineer |
| `data-source-policy` | The allow-list / block-list of listing sites, why, the date terms were checked, and "manual paste only" for blocked sites. | comps-research-engineer, market-data-integrator, security-engineer, software-architect |
| `usd-conversion` | Prefer `price_usd`; Frankfurter fallback; 24 h cache; show rate + date. | market-data-integrator, aviation-valuation-analyst, qa-engineer |
| `claude-api-calls` | Messages API, model choice, web search/fetch settings, vision, `pause_turn`, structured output, cost limits. | comps-research-engineer, agent-console-engineer, security-engineer, software-architect |
| `netlify-functions` | Sync (60 s) vs. background (15 min) functions, job + polling pattern, env vars, headers. | netlify-engineer, agent-console-engineer, comps-research-engineer, software-architect |
| `secure-by-design` | Secrets only in env vars, auth + role check on every function, path allow-list, rate limits, kill switches, prompt-injection rules. | security-engineer, agent-console-engineer, netlify-engineer, comps-research-engineer, orchestrator |
| `github-commits` | Fine-grained token, create/update file contents, atomic commits, path allow-list, diff preview before Approve. | agent-console-engineer, security-engineer |
| `pwa-essentials` | Manifest, icons, service worker caching rules, iOS "Add to Home Screen", camera input, image resizing. | pwa-mobile-engineer, ui-designer-apple-liquid-glass, qa-engineer |
| `apple-design-language` | HIG principles, liquid-glass materials, type scale, spacing, motion, accessibility in Apple style. | ui-designer-apple-liquid-glass, ux-designer-apple-hig, pwa-mobile-engineer |
| `testing-playbook` | Vitest unit tests, recorded fixtures, Playwright on phone viewports, axe scans, mocked Claude/GitHub. | qa-engineer, every engineer writing code |
| `agent-authoring` | How to write a Claude Code subagent and skill (frontmatter, tools, `skills:` field, model choice, knowledge folder). | agent-builder, orchestrator |
| `supabase-auth` | Email/password + Google with PKCE, `super_admin` in `public.profiles`, RLS and storage policy rules, redirect URLs, owner setup steps. | supabase-auth-engineer, security-engineer, software-architect |
