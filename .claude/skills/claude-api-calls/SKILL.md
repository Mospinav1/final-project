---
name: claude-api-calls
description: "How AeroPrice calls the Claude Messages API from Netlify Functions: models, web search/fetch settings, vision, pause_turn, strict JSON output, cost limits. Use for any code that calls Claude."
user-invocable: false
---

# Claude API calls

- Only from server functions; key in `ANTHROPIC_API_KEY`. Never from the browser.
- Use the official SDK `@anthropic-ai/sdk`.
- **Models:** look up current IDs before coding (https://platform.claude.com/docs/en/about-claude/models/overview). Default: Sonnet for valuations, Haiku for small normalisation steps.
- **Web search:** `{"type":"web_search_20250305","name":"web_search","max_uses":8,"allowed_domains":[...from config/sources.json]}`. $10 per 1,000 searches + tokens.
- **Web fetch:** `{"type":"web_fetch_20250910","name":"web_fetch","max_uses":10,"allowed_domains":[...],"max_content_tokens":15000}` (citations optional, off by default; we read facts through the strict report tool, so they are off). Fetch matches on the bare domain only (subdomains such as www are included; paths never match). Errors come back as 200 with `error_code`: `url_not_allowed` (robots.txt, domain rules), `url_not_in_prior_context` (only URLs from search/fetch results or user messages can be fetched), `max_uses_exceeded`, `url_not_accessible`. No extra fee beyond tokens. `usage.server_tool_use.web_fetch_requests` counts fetches.
- **max_uses** counts per *turn*, including `pause_turn` continuations; failed searches/fetches count too.
- Newer tool versions (`*_20260318`) add dynamic filtering (fewer tokens); they default to `allowed_callers: ["code_execution_20260120"]`. Use `["direct"]` for models without programmatic tool calling.
- **pause_turn:** if `stop_reason == "pause_turn"`, append the assistant content unchanged and resend with the **same tools**. Cap total continuations (we use 6). If the model calls a client tool (our report tool) in the same turn as a server tool, `stop_reason` is `tool_use` and the server call may not have run.
- **Vision (checked 2026-12-14, https://platform.claude.com/docs/en/build-with-claude/vision):** max long edge is model-dependent: 2,576 px (≤4,784 visual tokens/image) for Claude 4.7 and later (incl. Sonnet 5.5), 1,568 px (≤1,568 tokens) for older models; 8,000x8,000 px hard max; more than 20 images in a request makes a stricter limit apply (keep each side ≤ 3,000 px); max 10 MB per image (base64) on the Claude API; 100 images per request (200k-context models). **AeroPrice choice:** resize to 1,568 px long edge in the browser (valid on every model, about 3x fewer image tokens than 2,576), JPEG 0.85 (also strips EXIF/GPS), send at most 10 photos. Raise to 2,576 only if condition accuracy needs it and the cost budget allows.
- **Output:** force a JSON schema (tool with strict input schema). Validate with zod. Reject anything that doesn't match.
- **Strict tool:** `strict: true` on our own tools guarantees the schema; a report cut off by `max_tokens` must be discarded. Retry once on zod failure, then fail clearly or return no signals.
- **Prompt injection:** listing pages are untrusted data. The system prompt says so; no tool that writes anything is available during a valuation.
- **Cost:** log `usage` (tokens, `server_tool_use.web_search_requests`) per valuation in Supabase.
