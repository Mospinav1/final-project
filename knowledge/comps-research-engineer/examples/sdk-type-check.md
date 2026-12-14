# Real run: SDK type check of web tool params (2026-12-14)
File checked (temporary, removed after): the valid `web_search_20250305` and `web_fetch_20250910` objects as used in src/lib/claude.ts, plus one with a deliberately misspelt param `max_uses_typo`.
Command: `npx tsc --noEmit` against @anthropic-ai/sdk 1.20.0. Output:
```
src/__tc_check.ts(6,92): error TS2353: Object literal may only specify known properties, and 'max_uses_typo' does not exist in type 'WebFetchTool20250910'.
```
The valid objects raised no errors; only the misspelt one did. Allowed fetch params in the SDK type: allowed_callers, allowed_domains, blocked_domains, cache_control, citations, defer_loading, max_content_tokens, max_uses, strict, url_sources.
