import { describe, expect, it } from "vitest";
import { isAllowedPath } from "../src/lib/paths.ts";

describe("isAllowedPath", () => {
  it.each(["public/index.html", "public/css/app.css", "src/lib/pricing.ts", "config/pricing-settings.json", "knowledge/qa-engineer/docs/a.md", "docs/decisions.md"])("allows %s", (p) => expect(isAllowedPath(p)).toBe(true));
  it.each(["netlify.toml", "netlify/functions/agents.mts", ".github/workflows/x.yml", "supabase/migrations/1.sql", "../etc/passwd", "/public/x", "public/../netlify.toml", "public/.env", ".claude/agents/x.md", "src/lib/server.ts", "src/lib/paths.ts", "config/models.json", "package.json", ""])("rejects %s", (p) => expect(isAllowedPath(p)).toBe(false));
});
