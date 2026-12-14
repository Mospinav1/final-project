# Step 10: talk to the agents before building

The method asks you to interview the key experts in a **new Claude Code session** and to hand in **screenshots** of the conversation. Agents only load when a session starts, so open a fresh session on this repo first (branch `claude/gracious-turing-0h39a4`, or `main` after the merge).

Type each question exactly as written below. The `@agent-…` mention sends the question straight to that expert. Take a screenshot of each answer.

| # | Ask this (copy and paste) | Why it matters |
|---|---|---|
| 1 | `@agent-software-architect Walk me through what happens from the moment I press "Get market price" until I see the price. Which parts run where?` | Shows you understand the data flow (browser → Netlify Function → background job → Claude → pricing engine → Supabase). |
| 2 | `@agent-market-data-integrator Which listing websites does AeroPrice read automatically, which ones are manual only, and why?` | The API / data-source expert. Answer should cite D-08 and D-09 (no Controller, Trade-A-Plane, AeroTrader or PlaneFox). |
| 3 | `@agent-security-engineer What stops a stranger from running up my Claude bill or changing my code from the Agents page?` | Should mention sign-in, per-user and global daily limits, the kill switches, the Anthropic spend limit, super_admin only, the path allow-list and Approve before commit. |
| 4 | `@agent-pwa-mobile-engineer How do I install AeroPrice on my iPhone, and what works offline?` | Mobile expert. Should explain Share → Add to Home Screen and that only the app shell works offline. |
| 5 | `@agent-aviation-valuation-analyst Why does a 2016 CJ3+ with 2,400 hours get a different price from one with 3,500 hours? Show me the adjustment.` | Shows the pricing method in action. |
| 6 | `@agent-orchestrator What would you need from me to add a new listing site?` | Shows the team workflow (waves, hand-offs, reviews). |

Open decisions the experts may raise, with the answers you already gave (decisions.md): asking prices only (D-01), all aircraft types (D-02), fewer than 3 comparables means no price (D-04), USD only (D-05), anyone can sign up and run a valuation with limits (D-06), no PlaneFox (D-09).

## Record
After the interviews, paste a short summary of anything new you decided into `docs/decisions.md` (or ask the orchestrator to do it).
