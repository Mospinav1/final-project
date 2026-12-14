# Claude Code subagents: file format and frontmatter

Source: https://code.claude.com/docs/en/sub-agents (fetched as https://code.claude.com/docs/en/sub-agents.md)
Retrieved: 2026-12-14

## Where files live (priority, highest first)
1. Managed settings (organisation) 2. `--agents` CLI JSON (session only) 3. `.claude/agents/` (project) 4. `~/.claude/agents/` (user) 5. plugin `agents/`.
- Same `name` in two places: the higher-priority one wins. Nested project `.claude/agents/` dirs: the one closest to the working directory wins.
- `.claude/agents/` is scanned recursively; subfolders do not change identity, only the `name` field does. Keep names unique.

## File shape
```markdown
---
name: code-reviewer
description: Reviews code for quality and best practices
tools: Read, Glob, Grep
model: sonnet
---
System prompt in Markdown (the body).
```
- The body becomes the subagent's system prompt. The subagent gets this plus environment details, NOT the Claude Code system prompt.
- Frontmatter must start on line 1 with `---`.

## Frontmatter fields (complete table as of retrieval)
Only `name` and `description` are required. Multi-word fields are camelCase and must match exactly; unknown fields are ignored silently (find typos with `claude --debug`, search the log for `does not recognize or apply`).

| Field | Notes |
|---|---|
| `name` | Required. Max 256 chars, no `:`, must not start with `-`. Filename need not match. Hooks see it as `agent_type`. |
| `description` | Required. When Claude should delegate to this subagent. |
| `tools` | Comma string (`Read, Grep, Bash`) or YAML list. Omitted = inherit all tools available to subagents. If nothing resolves, launch fails. Use `skills`, not `Skill`, to preload skills. |
| `disallowedTools` | Removed from inherited/specified pool; applied before `tools`. `Bash(git push *)` removes the whole Bash tool (use `permissions.deny` for command-level blocks). |
| `model` | `sonnet`, `opus`, `haiku`, `fable`, a full model ID (e.g. `claude-opus-5-5`), or `inherit`. See model-aliases.md. |
| `permissionMode` | `default`, `acceptEdits`, `auto`, `dontAsk`, `bypassPermissions`, `plan`, or `manual` (alias of `default`). Ignored for plugin subagents. |
| `maxTurns` | Max agentic turns; output is returned marked partial and can be resumed. |
| `autoCompactWindow` | Lower auto-compact window, token count >= 100000 (v2.1.296+). |
| `skills` | Skills preloaded at startup: FULL content injected (first 32 distinct names). Does not restrict access; unlisted skills can still be invoked via the Skill tool. Skills with `disable-model-invocation: true` cannot be preloaded. Missing skill = skipped with a debug-log warning (no error). |
| `mcpServers` | Names of configured servers or inline definitions. Ignored for plugin subagents. |
| `hooks` | Lifecycle hooks scoped to this subagent. Ignored for plugin subagents. |
| `memory` | `user` (`~/.claude/agent-memory/<name>/`), `project` (`.claude/agent-memory/<name>/`), `local` (`.claude/agent-memory-local/<name>/`). First 200 lines / 25KB of `MEMORY.md` loaded. |
| `background` | `true` keeps it in the background even when Claude asks to wait. |
| `omitClaudeMd` | `true` starts without user/project/local CLAUDE.md (v2.1.271+). Do NOT use on AeroPrice agents: CLAUDE.md carries the non-negotiable rules. |
| `effort` | `low`, `medium`, `high`, `xhigh`, `max` (depends on model). |
| `isolation` | `worktree` = temporary git worktree, branched from the default branch, not the parent's HEAD. |
| `color` | `red`, `blue`, `green`, `yellow`, `purple`, `orange`, `pink`, `cyan`. |
| `initialPrompt` | First user turn when run as main agent via `--agent`. |
| `experimental` | Map; only `cacheTtl: 5m|1h` is read (v2.1.248+). |

## Files Claude Code skips (silently unless `--debug`)
- No `name` (treated as documentation). Opening `---` not on line 1.
- `name` starting with `-`, containing `:`, or > 256 chars.
- `name` but no `description`.
- YAML that does not parse. Practical cause: an unquoted value containing `: ` (e.g. `description: Use when: X`). Quote such descriptions.
- `claude plugin validate .claude/agents` finds unparseable frontmatter (but not missing `name`).

## Tools and spawning
- Always removed from subagents: `AskUserQuestion`, `EnterPlanMode`, `ExitPlanMode` (unless `permissionMode: plan`), `ScheduleWakeup`, `Workflow`, `EndConversation`, `propose_skills`, `WaitForMcpServers`, and `Agent` at the depth limit.
- Background subagents (the default for custom subagents spawned from the main conversation) keep only: MCP tools, `SubagentHandback`, `Read`, `Grep`, `Glob`, `LSP`, `Bash`, `PowerShell`, `Edit`, `Write`, `NotebookEdit`, `WebFetch`, `WebSearch`, `TodoWrite`, `Skill`, `ToolSearch`, `EnterWorktree`, `ExitWorktree`, `Monitor`, `TaskStop`, `SendMessage`, `Artifact`, `ListPlugins`, `ListSkills`, `SearchPlugins`, `SearchSkills`, `REPL`. Other built-ins listed in `tools` (e.g. `TaskCreate`) are dropped without error. Relevant to `orchestrator.md`.
- Listing `Agent` in `tools` lets a subagent spawn its own subagents. Default depth: 3 layers below main (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH`). `Agent(a, b)` type allow-lists only work for an agent run as main thread with `claude --agent`. `Task(...)` is an old alias of `Agent`.
- Concurrent limit: at least 20 at once (`CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`).

## What a subagent sees at startup
Own system prompt + env details, the delegation message, all CLAUDE.md levels (unless `omitClaudeMd`), git status snapshot, preloaded skills, and a sibling roster if it has `SendMessage`. It does NOT see the parent conversation (forks excepted).

## Reload behaviour
Claude Code watches `.claude/agents/` and `~/.claude/agents/`; added or edited files are picked up within seconds, no restart. Restart is still needed for `--add-dir` directories and sessions with `--disable-slash-commands`.
Note: the `agent-authoring` skill says "agents created during a session may load only in the next session". Official docs say live reload works. Keep reminding the owner (harmless, and true in the exceptions above), but if an agent is missing, first check the file is valid (see validator) rather than assuming a restart is needed.
