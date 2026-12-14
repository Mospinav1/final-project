# Claude web fetch / search and our domain list
Source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-fetch-tool (read 2026-12-14).
- `allowed_domains` and `blocked_domains` cannot be combined. We pass `allowed_domains` = `ALLOWED_DOMAINS` from `config/sources.json` (via `src/lib/normalise.ts`).
- `url_not_allowed` is returned for domain-filter blocks, private addresses, robots.txt-blocked URLs and URLs that look like they contain a credential. Errors come back as HTTP 200 with an error body.
- Claude can only fetch URLs that already appeared in the conversation (user text, client tool results, earlier search/fetch results). `url_sources` can narrow that.
- Web fetch does not render JavaScript; PDFs and text/HTML only; URL max 250 chars; `max_content_tokens` truncates; `max_uses` caps fetches (failed ones count).
- Results can be cached by the API; `use_cache:false` needs `web_fetch_20260309` or newer. Citations are optional (`citations.enabled`).
- Docs warn about exfiltration when untrusted input meets sensitive data: listing text is untrusted, so we re-validate every field with zod and re-check the URL domain ourselves (never trust the model's `source` label).
- Pricing: no extra charge for fetch beyond tokens.
