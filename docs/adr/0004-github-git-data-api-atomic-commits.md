# ADR-0004: Agent Console commits with the GitHub Git Data API (one atomic commit)
Status: accepted (2026-12-14, as built)

## Context
A proposal can change several files. The Contents API makes one commit per file, so a proposal could land half-applied and start several Netlify deploys.

## Decision
`src/lib/github.ts#commitFiles`: get ref → get head commit → create tree with `base_tree` and inline `content` → create commit with one parent → `PATCH` ref with `force: false`. Every path is re-checked with `paths.isAllowedPath` at commit time (1 to 20 files). Approve is an atomic DB claim (`done → approved`) so a double click cannot commit twice; on GitHub failure the row returns to `done` for retry.

## Consequences
- + All-or-nothing commit, one redeploy, clean history with the agent and summary in the message.
- + `force: false` means a concurrent push makes Approve fail rather than overwrite work.
- - Deletions are not supported (would need `sha: null`); fine for now.
- - The diff shown to the owner is against the file read when the proposal was made; if the branch moved since, the commit silently overwrites those newer changes to the same file. Mitigation to consider: store the blob sha with each proposed file and refuse to commit if it changed.
