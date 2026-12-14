# Claude Code skills: SKILL.md format and frontmatter

Source: https://code.claude.com/docs/en/skills (fetched as https://code.claude.com/docs/en/skills.md)
Retrieved: 2026-12-14

## Where skills live
| Location | Path |
|---|---|
| Enterprise | `.claude/skills/<skill-name>/SKILL.md` in the managed settings directory |
| Personal | `~/.claude/skills/<skill-name>/SKILL.md` |
| Project | `.claude/skills/<skill-name>/SKILL.md` (commit it) |
| Nested | `<subdir>/.claude/skills/<skill-name>/SKILL.md` |
| Plugin | `<plugin>/skills/<skill-name>/SKILL.md` (invoked as `/plugin:skill`) |
- Do not name a folder `synced` or `anthropic-skills` (reserved). No `<`, `>`, zero-width or control characters in names.
- `.claude/commands/<name>.md` is the older format; still works, same frontmatter except `name` and `paths`.
- Live change detection: edits under `.claude/skills/` are picked up in the current session; if a new skill does not appear, run `/reload-skills`.

## File shape
```markdown
---
name: my-skill
description: What this skill does and when to use it
---
Instructions in Markdown.
```
- Frontmatter is read only if `---` is line 1. If the YAML fails to parse, the skill STILL loads but with no fields set (so `user-invocable: false` etc. silently stop working). Quote values containing `: `.
- Keep SKILL.md under 500 lines; move long reference material into supporting files in the skill folder and link them from SKILL.md.

## Frontmatter fields (all optional; `description` recommended)
Field names are lowercase-hyphenated except `when_to_use`. Unknown fields are ignored silently. Booleans accept true/false/yes/no/on/off/1/0.

| Field | Notes |
|---|---|
| `name` | Command name in the `/` menu; defaults to directory name. The directory name also invokes it. |
| `description` | What + when. If omitted, first non-empty body line. Put the key use case first: `description` + `when_to_use` truncated at 1,536 chars in the listing. |
| `when_to_use` | Extra trigger phrases; counts toward the 1,536 cap. |
| `argument-hint` | Autocomplete hint, e.g. `[issue-number]`. |
| `arguments` | Named positional args for `$name` substitution. |
| `disable-model-invocation` | `true` = only the user can invoke; description not in context; CANNOT be preloaded into subagents via `skills:`. |
| `user-invocable` | `false` = hidden from `/` menu; only Claude invokes. For background knowledge. Can still be preloaded. |
| `allowed-tools` | Tools usable without permission prompts while the skill is active (grant clears after the turn). |
| `disallowed-tools` | Tools removed while the skill is active. |
| `model` | Model for the turn when run with `/name`; with `context: fork`, the forked subagent's model. |
| `effort` | `low`, `medium`, `high`, `xhigh`, `max`. |
| `context` | `fork` = run in a forked subagent. |
| `agent` | Subagent type to use with `context: fork`. |
| `background` | Only with `context: fork`; `false` waits for the result. Default `true`. |
| `hooks` | Hooks keyed by event name. |
| `paths` | Globs of files that activate the skill. |
| `shell` | `bash` or `powershell` for `` !`cmd` `` injection. |
| `metadata` | Free-form map for your own tooling. |
| `license`, `compatibility` | Agent Skills spec fields; accepted, not acted on. |

Outside Claude Code (claude.ai upload, Skills API) only `name`, `description`, `license`, `compatibility`, `metadata`, `allowed-tools` are allowed; other keys are a hard error there. AeroPrice skills are Claude Code only, so this does not apply.

## How invocation and loading work
| Frontmatter | User can invoke | Claude can invoke | In context |
|---|---|---|---|
| default | yes | yes | description always; body when invoked |
| `disable-model-invocation: true` | yes | no | body only when invoked |
| `user-invocable: false` | no | yes | description always; body when invoked |
- Subagents with `skills:` get the FULL body injected at startup (see subagents.md).
- Once invoked, the body stays in the conversation; it is not re-read on later turns. After auto-compaction, each skill keeps its first 5,000 tokens (25,000 combined budget).
- Project skills' `allowed-tools` apply even in untrusted `-p` runs: review them (security-engineer concern).
