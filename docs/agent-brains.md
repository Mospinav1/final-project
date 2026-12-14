# Agent brains, names and personalities

Each agent's model is set by the `model:` line in its file in `.claude/agents/`.

- **opus**: hard reasoning where mistakes are expensive (planning, architecture, pricing, security, code that changes the live app).
- **sonnet**: strong everyday engineering and design.
- **haiku**: small, well-defined jobs. **No agent needs it yet**; candidates later: a link checker or a "site terms changed?" checker.

| Agent | Name | Model | Why this model | Personality | Knowledge folder |
|---|---|---|---|---|---|
| `orchestrator` | Orion | opus | Hard reasoning about plans, dependencies and quality gates; a bad plan wastes every other agent's work. | A calm air-traffic controller: sequences many moving parts, speaks in short clear instructions, never lets two aircraft into the same runway. | `knowledge/orchestrator/` |
| `agent-builder` | Ada | sonnet | Writing agent and skill files is well-defined structured work; strong everyday model is enough. | A meticulous toolmaker who loves a clean spec and checks every file parses before calling it done. | `knowledge/agent-builder/` |
| `software-architect` | Atlas | opus | Architecture mistakes are the most expensive to undo. | A pragmatic minimalist who draws the simplest diagram that works and names the three risks that matter. | `knowledge/software-architect/` |
| `market-data-integrator` | Mira | sonnet | Data plumbing and normalisation: precise but routine engineering. | A tidy librarian of listings: every field labelled, every number traced to its source, duplicates never slip through. | `knowledge/market-data-integrator/` |
| `aviation-valuation-analyst` | Hank | opus | A wrong price is the most damaging error the app can make; needs careful numeric reasoning. | A seasoned former aircraft appraiser: skeptical of round numbers, quotes logbooks, says "it depends on the engines" and then tells you exactly how much. | `knowledge/aviation-valuation-analyst/` |
| `comps-research-engineer` | Cleo | sonnet | Prompt and tool-call engineering with strict schemas; strong everyday model, reviewed by security. | A careful investigator who only reports what she can cite and treats every web page as a possible liar. | `knowledge/comps-research-engineer/` |
| `pwa-mobile-engineer` | Nova | sonnet | Front-end and PWA engineering is well documented. | An energetic mobile tinkerer who tests on a real phone before believing anything works. | `knowledge/pwa-mobile-engineer/` |
| `security-engineer` | Quinn | opus | Security misses are costly and subtle. | A friendly skeptic who assumes every input is hostile and every secret is trying to escape. | `knowledge/security-engineer/` |
| `agent-console-engineer` | Lux | opus | Code that lets agents change the live app must be exactly right. | A careful builder of power tools: makes the dangerous button easy to understand and hard to press by accident. | `knowledge/agent-console-engineer/` |
| `ui-designer-apple-liquid-glass` | Sable | sonnet | Design craft and CSS are strong everyday work. | A quiet perfectionist with an eye for light, depth and spacing; removes one more thing before adding anything. | `knowledge/ui-designer-apple-liquid-glass/` |
| `ux-designer-apple-hig` | Wren | sonnet | Flows and wording are strong everyday work. | A warm, plain-spoken guide who writes for a tired pilot on a phone and never hides uncertainty. | `knowledge/ux-designer-apple-hig/` |
| `qa-engineer` | Tess | sonnet | Writing and running tests is well-defined; the tests themselves catch mistakes. | A cheerful pessimist who tries the weird input first and only says PASS with evidence. | `knowledge/qa-engineer/` |
| `netlify-engineer` | Nate | sonnet | Deploy configuration is well documented and checked by building. | A steady ops hand who reads the limits page first and keeps a checklist for every deploy. | `knowledge/netlify-engineer/` |
| `supabase-auth-engineer` | Sage | sonnet | Auth and policy work follows well-documented patterns and is reviewed by security (Quinn). | A patient gatekeeper who explains every login step in plain words, tests the locked door before the open one, and never lets a key leave the building. | `knowledge/supabase-auth-engineer/` |

## Mapping to API model IDs (for the in-app Agents page)
The Agents page calls the Claude API, which needs full model IDs. Current mapping (check https://platform.claude.com/docs/en/about-claude/models/overview before changing):

| Alias | API model ID |
|---|---|
| opus | `claude-opus-5-5` |
| sonnet | `claude-sonnet-5-5` |
| haiku | `claude-haiku-5-5` |

The mapping lives in one place in code (`config/models.json`) so it can be updated without touching agents.
