---
name: data-source-policy
description: "Which aircraft listing sites AeroPrice may read automatically, which are manual-paste only, and why. Use before any code or prompt that fetches listings."
user-invocable: false
---

# Data source policy (checked 2026-12-14; see docs/02-data-sources.md)

## Allowed for automated reading (via Claude web search / web fetch only)
| Site | Why allowed | Re-check by |
|---|---|---|
| globalair.com | robots.txt explicitly allows Claude-User and Claude-SearchBot (`ai-input=yes`) | 2027-06 |
| avbuyer.com | robots.txt allows generic agents; terms have no scraping clause | 2027-06 |
| helitrader.com | robots.txt blocks nothing; **terms to re-read before launch** | before launch |

## Manual paste only (never fetched automatically)
controller.com (terms §5 forbid scraping), trade-a-plane.com and aerotrader.com (robots.txt disallows listing pages), planefox.com (owner decision D-09).

## Rules
- Use `allowed_domains` on Claude's web tools with exactly the allowed list. Never use both `allowed_domains` and `blocked_domains` (API 400 error).
- No headless browsers, no bot-protection bypass, no proxies to hide who we are.
- Store facts and a link, **not** page copies or photos.
- If a site changes its terms, remove it from the list first, then tell the orchestrator.
- The single source of truth in code is `config/sources.json` (domain, status, reason, checked_on).
