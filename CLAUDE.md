# AeroPrice: project guide for Claude

AeroPrice estimates an aircraft's **market price from current asking prices** of comparable aircraft for sale (jets first; turboprops, pistons and helicopters too). Installable web app (PWA) on Netlify with Netlify Functions, Supabase (login, data, photos) and the Claude API. Everything in **US dollars**.

Start with `docs/README.md` (research index) and `docs/decisions.md` (owner decisions, binding).

## The team
This repo is built and maintained by a team of expert subagents in `.claude/agents/`, with shared playbooks in `.claude/skills/` and per-agent knowledge in `knowledge/<agent>/`. The roster and who uses which skill: `docs/expert-roster.md`.

| Agent | Owns |
|---|---|
| `orchestrator` | Runs the team; the owner's single point of contact |
| `agent-builder` | Creates and fixes agents, skills, knowledge folders |
| `software-architect` | Design, data flow, interfaces, decision records |
| `market-data-integrator` | Listing sources, comparable data format, taxonomy, USD conversion |
| `aviation-valuation-analyst` | The pricing method and `config/pricing-settings.json` |
| `comps-research-engineer` | Claude web search/fetch for comparables, photo analysis |
| `pwa-mobile-engineer` | Installable app, offline, camera upload |
| `security-engineer` | Secrets, auth, limits, prompt injection; reviews all server code |
| `agent-console-engineer` | In-app Agents page, diffs, Approve → GitHub commit |
| `ui-designer-apple-liquid-glass` (Sable) | Visual design |
| `ux-designer-apple-hig` (Wren) | Flows and wording |
| `qa-engineer` | Tests and release gate |
| `netlify-engineer` | Deploy config, functions, env vars |
| `supabase-auth-engineer` (Sage) | Login, roles, RLS and storage policies |

## How the team works
- **The orchestrator runs experts in parallel.** It plans work in waves and launches every expert whose inputs are ready at the same time; it waits only when one expert needs another's output.
- **Agents hand work to each other through the orchestrator**, never directly, using the hand-off note format in the `team-workflow` skill.
- **Peer review before acceptance**: security on server code, Sable and Wren on screens, the valuation analyst on anything touching prices, QA on everything.
- **Knowledge first**: every agent reads its `knowledge/<agent>/` folder before answering and prefers it over memory.

## Non-negotiable rules
1. Only read listing sites allowed by the `data-source-policy` skill; Controller, Trade-A-Plane, AeroTrader and PlaneFox are never fetched automatically.
2. Claude never does the price arithmetic; the pure, tested pricing engine does.
3. Fewer than 3 priced comparables → no price, say so (D-04).
4. Every result says: asking prices, not sold prices; not an appraisal.
5. Secrets only in Netlify environment variables. Never in code, prompts, logs or chat.
6. Work on the current working branch; never force-push.
