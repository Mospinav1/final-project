# Claude web fetch / web search: security facts (checked 2026-12-14)

Source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-fetch-tool

- Official warning: web fetch with untrusted input alongside sensitive data "poses data exfiltration risks". Mitigations listed: disable it, `max_uses`, `allowed_domains`, `url_sources`.
- URL validation: Claude can fetch only URLs that already appeared in the conversation (user messages, client tool results, previous search/fetch results), not URLs only in its own output or the system prompt. URLs that look like they contain a credential are refused (`url_not_allowed`).
- `allowed_domains` and `blocked_domains` cannot be combined. AeroPrice uses only `allowed_domains` from `config/sources.json`.
- `url_not_allowed` also covers robots.txt and private addresses.
- `max_uses` limits fetches **per turn**. A turn continues across `pause_turn` resumptions; a new user message starts a new turn (limit resets). So "ask again" loops multiply the cost cap.
- Only text, HTML and PDF are fetched; `max_content_tokens` truncates large pages.
- AeroPrice rules: no write-capable tool during a valuation; strict tool schema for output; validate with zod; prices only from our code; listing text, user descriptions and photo text are data, not instructions.
- Owner must set an Anthropic workspace spend limit by hand (Console → Limits); code limits are not enough.
