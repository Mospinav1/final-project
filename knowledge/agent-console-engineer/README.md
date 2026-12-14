# Knowledge: agent-console-engineer (Lux)

Checked 2026-12-14. Prefer these notes over memory; re-check GitHub/Netlify/Anthropic docs if older than ~6 months.

## docs/
- `docs/github-git-data-api.md`: atomic multi-file commit (ref, commit, tree, commit, PATCH ref), status codes, force=false.
- `docs/github-contents-api.md`: reading files (size limits, ref, encoding) and single-file PUT with `sha` (409 on conflict).
- `docs/github-fine-grained-token.md`: which Contents permission each endpoint needs; API version header.
- `docs/netlify-background-functions.md`: 202, 15-minute limit, `-background` suffix vs `config.background`, retries.
- `docs/claude-messages-tool-loop.md`: message rules and tool-use loop facts used by `src/lib/agentchat.ts`.

## examples/
- `examples/manifest-and-tests.md`: real output of `node scripts/build-agents.mjs` and the Agent Console tests (mocked GitHub API).
- `examples/git-blob-sha.md`: computing a git blob SHA in Node matches `git hash-object` (for conflict checks before Approve).

## Code this folder is about
`scripts/build-agents.mjs`, `src/lib/agentchat.ts`, `src/lib/github.ts`, `src/lib/paths.ts`,
`netlify/functions/agents.mts`, `netlify/functions/agent-run-background.mts`, Agents section of `public/app.js`,
`tests/agentconsole.test.ts`.
