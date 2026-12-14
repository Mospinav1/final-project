# Claude Messages API facts used by the agent chat loop
Sources (checked 2026-12-14):
- https://platform.claude.com/docs/en/api/messages
- https://platform.claude.com/docs/en/about-claude/models/overview (IDs live in config/models.json)
- skill `claude-api-calls`

- Messages alternate `user` / `assistant`. "Consecutive user or assistant turns in your request will be
  combined into a single turn." All examples start with a `user` turn; `agentchat.ts` trims a window that
  starts with an assistant turn so the first turn is always the owner's.
- Tool loop: when `stop_reason == "tool_use"`, append the assistant `content` unchanged, then one `user`
  message with a `tool_result` block per `tool_use` id. Repeat (we cap at 12 turns).
- `stop_reason == "max_tokens"`: output was cut; a `tool_use` input may be incomplete. Do not run it; tell
  the owner the answer was too long.
- `pause_turn` only happens with server tools (web search/fetch); the console has no server tools.
- Models: the agent file's `model` alias (opus/sonnet/haiku) maps through `modelId()` and
  `config/models.json` (opus -> claude-opus-5-5, sonnet -> claude-sonnet-5-5, haiku -> claude-haiku-5-5).
- Tools offered: `read_file`, `list_files` (read-only, deploy branch via Contents API, dot-files hidden
  except `.claude/agents` and `.claude/skills`), `propose_changes` (never writes; only stores a proposal).
  The only write is Approve, done by the server after a super_admin click.
