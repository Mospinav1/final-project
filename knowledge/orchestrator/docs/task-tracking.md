Source: https://code.claude.com/docs/en/tools-reference#task-tool-availability (also https://code.claude.com/docs/en/sub-agents#available-tools)
Retrieved: 2026-12-14

# Task tracking

## The tools
- `TaskCreate`, `TaskGet`, `TaskList`, `TaskUpdate` (status, dependencies, details, delete). `TodoWrite` is the older checklist, disabled by default in favour of the Task tools (`CLAUDE_CODE_ENABLE_TASKS=0` brings it back).
- `TaskStop` stops a running background task or named background agent by ID.
- Availability: on by default only on Opus 4.7, Sonnet 4.6, Haiku 4.5 and earlier. On newer models they are **left out unless opted in** (`CLAUDE_CODE_ENABLE_TODO_TOOLS=1`, or naming them in `--allowedTools` / `--tools`). Background and cloud sessions provide them on every model.
- A subagent has the Task tools only if the session has them. **Background subagents lose them** (not in the background tool set); `TodoWrite` is kept.

## What this means for the orchestrator
Our frontmatter lists `TaskCreate, TaskUpdate, TaskList`, but they may be missing (newer model, or running in the background). So:
1. If the Task tools are present: one task per wave item, `owner` + inputs in the description, dependencies via `TaskUpdate`, mark done only after review passes.
2. If not: keep the **wave plan table** (see `examples/wave-plan.md`) in your working notes and update its Status column after every hand-off. Never claim a tool you do not have.
3. Either way, the wave plan table is what goes into the owner report.
