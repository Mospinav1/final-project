# Web search tool (checked 2026-12-14)
Source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool

- Versions: `web_search_20250305` (basic, direct), `web_search_20260209` (dynamic filtering via code execution), `web_search_20260318` (+ `response_inclusion`). Newer ones default `allowed_callers: ["code_execution_20260120"]`; use `["direct"]` for models without programmatic tool calling (else 400). AeroPrice uses `web_search_20250305`.
- Params: `max_uses`, `allowed_domains` OR `blocked_domains` (both = 400), `user_location`.
- Domains: bare domain, no scheme; subdomains included; paths allowed for search; no `*.` wildcards; ASCII only.
- `max_uses` limits searches per turn, including `pause_turn` continuations; failed searches count. Over the limit gives a 200 response whose `web_search_tool_result.content.error_code` is `max_uses_exceeded`.
- Error codes: too_many_requests, invalid_tool_input, max_uses_exceeded, query_too_long, request_too_large, unavailable. Failed searches are not billed.
- Price: $10 per 1,000 searches plus tokens. `usage.server_tool_use.web_search_requests`.
- Results carry `encrypted_content`; send assistant content back unmodified or get 400.
- Org admins can disable web search (400 "not enabled").
