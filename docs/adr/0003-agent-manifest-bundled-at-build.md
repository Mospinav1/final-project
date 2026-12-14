# ADR-0003: Agent and skill manifest bundled at build time
Status: accepted (2026-12-14, as built)

## Context
The Agent Console needs every agent's prompt, model, persona, skills and knowledge file list. Files read with `fs` at runtime are not included in the function bundle by esbuild.

## Decision
`scripts/build-agents.mjs` (the Netlify build command, also `pretest` and `pretypecheck`) reads `.claude/agents/*.md`, `.claude/skills/*/SKILL.md` and `knowledge/<agent>/` and writes `src/generated/agents.json`, which `src/lib/agentchat.ts` imports as JSON. The file is git-ignored.

## Consequences
- + No runtime file system access; the function bundle is self-contained.
- + An approved change to an agent or skill reaches the console on the next deploy (the commit triggers one).
- - The manifest is only as fresh as the last deploy; live file contents are read from GitHub with `read_file` when needed.
- - Prompts are in the function bundle; `GET /api/agents` strips `prompt` before responding.
