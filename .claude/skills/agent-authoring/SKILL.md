---
name: agent-authoring
description: "How to write AeroPrice Claude Code subagents and skills: frontmatter fields, tools, skills preloading, model choice, knowledge folders. Use when creating or fixing agents or skills."
user-invocable: false
---

# Agent and skill authoring

## Subagent file: `.claude/agents/<name>.md`
```markdown
---
name: <kebab-case>              # required
description: <when to delegate> # required; be specific
tools: Read, Grep, Glob, Edit, Write, Bash   # omit = inherit all; add Agent to let it spawn subagents
model: opus | sonnet | haiku | inherit
skills: [team-workflow, knowledge-first, ...]  # full skill content preloaded at startup
---
System prompt: identity, responsibilities, rules, hand-offs.
```
- Only listed fields are needed; others: `disallowedTools`, `maxTurns`, `effort`, `memory`, `color`, `isolation: worktree`.
- A subagent with `Agent` in `tools` can spawn its own subagents up to the depth limit.
- Agents created during a session may load only in the next session.

## Skill: `.claude/skills/<name>/SKILL.md`
- Frontmatter: `name`, `description` (key use case first; description + when_to_use capped at 1,536 chars), optional `user-invocable: false` for background knowledge, `allowed-tools`, `disable-model-invocation`.
- Body loads only when used, so long reference material is cheap.

## Knowledge folder: `knowledge/<agent>/`
`README.md` (what to read when) + `docs/` (notes from official docs, each with source URL and date) + `examples/` (small, run, correct).

Docs: https://code.claude.com/docs/en/sub-agents · https://code.claude.com/docs/en/skills
