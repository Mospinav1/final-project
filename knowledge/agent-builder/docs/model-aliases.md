# Model aliases for subagents

Sources:
- https://code.claude.com/docs/en/sub-agents (section "Choose a model")
- https://code.claude.com/docs/en/model-config (section "Model aliases", env var table)
Retrieved: 2026-12-14

## Allowed `model` values in a subagent file
- Alias: `sonnet`, `opus`, `haiku`, `fable`
- Full model ID that `--model` accepts, e.g. `claude-opus-5-5`, `claude-sonnet-5`
- `inherit`: the main conversation's model (or the spawning subagent's, for nested subagents)
- Omitted: falls through the order below. (Other `/model` aliases such as `best`, `opusplan`, `opus[1m]` exist for sessions; the sub-agents page lists only the four aliases above for subagents, so use only those.)

## Which model wins (first match)
1. Per-invocation `model` parameter on the Agent tool call (alias only).
2. The `model` field in the definition (including `inherit`).
3. `CLAUDE_CODE_SUBAGENT_MODEL` env var.
4. The main conversation's model (or parent subagent's model when nested).
- `CLAUDE_CODE_SUBAGENT_MODEL` + `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` forces one model on all subagents and ignores `model` fields (v2.1.257+).
- Same-family rule: if the parent runs e.g. `claude-opus-4-7`, a subagent with `model: opus` runs that same version. Pin a full ID to choose another version.
- An `availableModels` allowlist can substitute a blocked subagent model.

## What the aliases resolve to (Anthropic API, at retrieval)
| Alias | Anthropic API | Description in docs |
|---|---|---|
| `opus` | Opus 5.5 | Recommended for most coding and complex multi-step work |
| `sonnet` | Sonnet 5.5 | Lighter, well-scoped tasks |
| `haiku` | Haiku 5.5 | Fast, simple tasks |
| `fable` | Fable 5.2 (Fable 5 in Claude apps gateway sessions) | Hardest and longest-running tasks |
Other providers (Bedrock, AWS, Google, Foundry) can resolve `sonnet`/`haiku` to older versions (e.g. Bedrock: Sonnet 4.5, Haiku 4.5). Override with `ANTHROPIC_DEFAULT_OPUS_MODEL`, `..._SONNET_MODEL`, `..._HAIKU_MODEL`, `..._FABLE_MODEL`.
Version notes: Opus 5.5 needs Claude Code v2.1.280+, Sonnet 5.5 v2.1.284+, Haiku 5.5 v2.1.293+.

## Effort
- `effort` field: `low`, `medium`, `high`, `xhigh`, `max` (availability depends on model). `CLAUDE_CODE_EFFORT_LEVEL` overrides it.
- On a model different from the main conversation, the session's effort level does not apply; set `effort` explicitly if it matters.
- No per-subagent extended-thinking setting; thinking config is inherited.

## AeroPrice guidance (team convention, not from the docs)
- Current agents omit `model` (they run on the session model). Prefer that or `inherit`.
- Use `haiku`/`sonnet` only for narrow, high-volume helpers; keep reviewers (security, valuation, QA) on the session model.
- Note: this is the Claude Code model for running agents. The model the app's Netlify Functions call via the Claude API is owned by the `claude-api-calls` skill / comps-research-engineer, not here.
