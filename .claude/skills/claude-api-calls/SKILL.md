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
- **Web fetch:** `{"type":"web_fetch_20250910","name":"web_fetch","max_uses":10,"allowed_domains":[...],"max_content_tokens":20000,"citations":{"enabled":true}}`. Refuses robots.txt-blocked URLs (`url_not_allowed`) and URLs not seen earlier in the conversation.
- Newer tool versions (`*_20260318`) add dynamic filtering (fewer tokens); they default to `allowed_callers: ["code_execution_20260120"]`. Use `["direct"]` for models without programmatic tool calling.
- **pause_turn:** if `stop_reason == "pause_turn"`, send the messages back unchanged to continue. Cap total continuations.
- **Vision:** resize to ≤ 1,568 px long edge in the browser; max 10 MB each; > 20 images triggers stricter limits; send at most 10.
- **Output:** force a JSON schema (tool with strict input schema). Validate with zod. Reject anything that doesn't match.
- **Prompt injection:** listing pages are untrusted data. The system prompt says so; no tool that writes anything is available during a valuation.
- **Cost:** log `usage` (tokens, `server_tool_use.web_search_requests`) per valuation in Supabase.
