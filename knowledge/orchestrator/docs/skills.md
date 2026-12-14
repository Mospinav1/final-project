Source: https://code.claude.com/docs/en/skills (also https://code.claude.com/docs/en/sub-agents#preload-skills-into-subagents)
Retrieved: 2026-12-14

# Claude Code skills: what the orchestrator needs

## What a skill is
- A folder with `SKILL.md` (YAML frontmatter + Markdown instructions). Project skills: `.claude/skills/<name>/SKILL.md`, committed to the repo. Follows the Agent Skills open standard.
- In a normal session only the **description** is in context; the **body loads when invoked**, so long reference material is cheap until used. Invoked content then stays in context across turns.
- Claude Code watches skill folders and picks up edits in the same session; if a new skill does not appear, run `/reload-skills`.

## Frontmatter (all optional; `description` recommended)
- `description`: put the key use case first. `description` + `when_to_use` are **truncated at 1,536 characters** in the listing.
- `disable-model-invocation: true`: only the user can run it (`/name`); it also **cannot be preloaded into subagents**.
- `user-invocable: false`: hidden from the `/` menu; background knowledge only Claude uses.
- `allowed-tools`: tools pre-approved while the skill is active. `context: fork` + `agent`: run the skill in a subagent (background by default; `background: false` to wait).
- Unknown fields are ignored silently.

## Skills in subagents (how our experts get playbooks)
- A subagent's `skills:` field injects the **full skill content at startup** (up to the first 32 names). Without it the subagent can still invoke skills through the Skill tool.
- A missing or disabled skill listed there is skipped with a debug-log warning, not an error.
- Subagents do **not** inherit skills from the parent conversation, so anything an expert must follow has to be in its `skills:` list, its system prompt, CLAUDE.md, or our task message.

## Orchestrator rules of thumb
- Before a wave, check each expert's `skills:` covers what the task needs (e.g. `data-source-policy` for anyone touching listings). Missing? Ask `agent-builder`.
- Keep skill bodies concise: once loaded they cost tokens every turn.
