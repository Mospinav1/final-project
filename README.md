# AeroPrice

Enter an aircraft (jet, turboprop, piston or helicopter): year, make, model, hours, engines, defects, description and photos. AeroPrice finds comparable aircraft for sale on sites that allow automated reading, converts prices to US dollars, adjusts each one to your aircraft and gives a **low / mid / high market price (asking)** with a confidence level.

> Based on current asking prices, not sold prices. Not an appraisal.

Built by a team of 14 AI agents for an AI-class final project.

**Live app:** https://aeroprice.netlify.app

| What | Where |
|---|---|
| Research (official docs) | [docs/README.md](docs/README.md) |
| Owner decisions | [docs/decisions.md](docs/decisions.md) |
| The team, models and personalities | [docs/expert-roster.md](docs/expert-roster.md), [docs/agent-brains.md](docs/agent-brains.md) |
| Agents and skills | [.claude/agents/](.claude/agents/), [.claude/skills/](.claude/skills/) |
| Each agent's knowledge | [knowledge/](knowledge/) |
| Architecture | [docs/04-architecture.md](docs/04-architecture.md), [docs/adr/](docs/adr/) |
| Reviews | [security](docs/security-review.md), [QA](docs/qa-report.md) |
| Deploy | [docs/deploy.md](docs/deploy.md) |
| Install on a phone | [docs/install-on-phone.md](docs/install-on-phone.md) |
| Step 10 interview questions | [docs/step10-interviews.md](docs/step10-interviews.md) |

## Develop
```bash
npm install
```
```bash
npm test
```
```bash
npx playwright test --trace off
```
Secrets live only in Netlify environment variables (see docs/deploy.md).
