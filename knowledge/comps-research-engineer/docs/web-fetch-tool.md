# Web fetch tool (checked 2026-12-14)
Source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-fetch-tool

- Versions: `web_fetch_20250910` (basic; AeroPrice), `_20260209`/`_20260309`/`_20260318` (dynamic filtering, cache bypass `use_cache`, `response_inclusion`).
- Params: `max_uses` (per turn, failed fetches count), `allowed_domains` / `blocked_domains` (not both), `max_content_tokens` (approx, text only), `citations` (off by default), `url_sources`.
- Domain match is on the domain only; an entry with a path never matches a fetch URL. Subdomains included.
- Only URLs that already appeared in the conversation (user message, client tool result, earlier search/fetch result) can be fetched. URLs only in Claude's own output or the system prompt are refused.
- Errors (HTTP 200, in body): invalid_tool_input, url_too_long, url_not_allowed (domain rules, robots.txt, private addresses), url_not_in_prior_context, url_not_accessible, too_many_requests, unsupported_content_type, content_too_large, max_uses_exceeded, unavailable.
- No JavaScript rendering: JS-only pages come back empty/partial.
- No extra fee, tokens only (about 2,500 tokens for a 10 kB page). `usage.server_tool_use.web_fetch_requests`.
- Warning in the docs: untrusted input + sensitive data = exfiltration risk. Mitigate with allowed_domains, max_uses, no secrets in context.
