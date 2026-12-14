# 3. Claude API: what the valuation function uses

The browser never talks to Claude directly. A Netlify Function calls the **Messages API** with the key in the `ANTHROPIC_API_KEY` environment variable.

## Tools we use
| Tool | Version | What for | Key settings |
|---|---|---|---|
| **Web search** (server tool) | `web_search_20250305` (basic) or `web_search_20260318` (dynamic filtering: Claude filters results with code before they enter context, saving tokens) | Find current listings for the model on permitted sites | `max_uses` (cap searches per request), `allowed_domains` **or** `blocked_domains` (not both; both → 400 error), `user_location` |
| **Web fetch** (server tool) | `web_fetch_20250910` (basic) or `web_fetch_20260318` (dynamic filtering) | Read a specific listing page found by search, or a URL the user pasted | `allowed_domains`, `max_uses`, `max_content_tokens`, `citations: {enabled: true}` |
| **Vision** | — | Read the user's photos for visible condition | Images as base64 or URL |
| **Custom tool** `planefox_search` / `planefox_estimate` | — | Our own function calls PlaneFox's API and returns JSON to Claude | Normal client tool-use loop |

Facts from the docs:
- Web search costs **$10 per 1,000 searches** plus normal token costs; search results count as input tokens. Web fetch has **no extra charge** beyond tokens.
- Web fetch refuses URLs blocked by domain rules **or robots.txt** (`url_not_allowed`). Fetch only works on URLs that already appeared in the conversation (`url_not_in_prior_context` otherwise), so Claude can't invent URLs.
- On `web_search_20260209`+ the tool defaults to calling from code execution (`allowed_callers: ["code_execution_20260120"]`). Use `allowed_callers: ["direct"]` for models without programmatic tool calling.
- A long server-tool turn may stop with `stop_reason: "pause_turn"`; the function must send the conversation back to continue.
- Images: max 8000×8000 px and 10 MB each on the Claude API; more than 20 images in one request gets a stricter per-image size limit. Claude downsizes to about 1,568 px on the long edge anyway, so **resize in the browser to ~1,568 px before upload** (faster, cheaper).

## The valuation call, step by step
1. **Normalise** the input (variant, category, hours) in our code.
2. Call **PlaneFox** (if authorised) for listings and the estimate; filter to the exact **variant**.
3. Ask Claude (with web search + fetch, `allowed_domains` = permitted sites) to find **more priced comparables**, especially US ones, returning each one with its URL.
4. Ask Claude to look at the **photos and description** and list condition signals ("paint faded on upper wing", "G1000 panel visible", "corrosion visible on landing gear?"), each with a confidence level. Photos can only lower or raise confidence; they never override logbook facts.
5. **Our code (not Claude) does the arithmetic**: per-comparable adjustments, weights, low/mid/high. That makes it repeatable and testable. Claude writes the plain-English explanation.
6. Return JSON (structured output / a strict tool schema) so the front end never parses prose.

## Which model
- Runtime valuation: **Sonnet** (`claude-sonnet-5-5`) is a good balance; **Haiku** (`claude-haiku-5-5`) for cheap steps like normalising input. Check the current model list before building: https://platform.claude.com/docs/en/about-claude/models/overview
- **Rough cost per valuation** (to be measured): 5–10 searches ($0.05–$0.10) plus tokens for search results, pages and photos, so a few tens of cents. Put a **monthly spend limit** on the Anthropic workspace.

## Sources
- Web search tool: https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool
- Web fetch tool: https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-fetch-tool
- Pricing: https://platform.claude.com/docs/en/about-claude/pricing
- Vision: https://platform.claude.com/docs/en/build-with-claude/vision
- Server tools (`pause_turn`, domain filtering): https://platform.claude.com/docs/en/agents-and-tools/tool-use/server-tools
