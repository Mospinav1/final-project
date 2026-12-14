---
name: github-commits
description: "How the Agent Console commits approved changes to GitHub: fine-grained token, contents API, atomic commits, path allow-list, diff before Approve. Use for Agent Console commit code."
user-invocable: false
---

# GitHub commits from the Agent Console

- Token: `GITHUB_TOKEN`, fine-grained, one repo, Contents: read and write.
- Single file: `PUT /repos/{owner}/{repo}/contents/{path}` with base64 content, message and the file's current `sha` (prevents overwriting someone else's change → 409 conflict).
- Several files atomically: Git Data API: create blobs → create tree (base = current commit's tree) → create commit → update ref (`PATCH /git/refs/heads/{branch}`, no force).
- Before Approve, show a unified diff of every file. Reject any path outside the allow-list (see `secure-by-design`).
- Commit message: `[agent:<name>] <summary>` + `Approved-by: <user email>` in the body.
- Docs: https://docs.github.com/en/rest/repos/contents · https://docs.github.com/en/rest/git
