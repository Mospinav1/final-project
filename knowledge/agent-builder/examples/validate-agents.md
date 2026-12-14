# Example: validate every agent file

Run 2026-12-14. Script checks: frontmatter present, name = filename, description present (valid JSON string if quoted), model valid, skills is a list, "## Personality" with `You are **Name**.`, "## Before you answer".

```
$ node validate-agents.mjs .claude/agents
ok   agent-builder.md
ok   agent-console-engineer.md
ok   aviation-valuation-analyst.md
ok   comps-research-engineer.md
ok   market-data-integrator.md
ok   netlify-engineer.md
ok   orchestrator.md
ok   pwa-mobile-engineer.md
ok   qa-engineer.md
ok   security-engineer.md
ok   software-architect.md
ok   supabase-auth-engineer.md
ok   ui-designer-apple-liquid-glass.md
ok   ux-designer-apple-hig.md
all valid
```

The script is short (about 25 lines); recreate it from the checks above when needed.
