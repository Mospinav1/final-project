import type Anthropic from "@anthropic-ai/sdk";
const ok: Anthropic.Messages.ToolUnion[] = [
  { type: "web_search_20250305", name: "web_search", max_uses: 6, allowed_domains: ["globalair.com"] },
  { type: "web_fetch_20250910", name: "web_fetch", max_uses: 10, allowed_domains: ["globalair.com"], max_content_tokens: 15000 },
];
const bad: Anthropic.Messages.ToolUnion = { type: "web_fetch_20250910", name: "web_fetch", max_uses_typo: 3 };
export { ok, bad };
