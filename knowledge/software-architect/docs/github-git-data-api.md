# GitHub Git Data API: one atomic commit of many files
Checked 2026-12-14. Sources:
- https://docs.github.com/en/rest/git/trees
- https://docs.github.com/en/rest/git/refs
- https://docs.github.com/en/rest/git/commits

Sequence (what `src/lib/github.ts#commitFiles` does):
1. `GET /repos/{owner}/{repo}/git/ref/heads/{branch}` -> head commit sha.
2. `GET /repos/{owner}/{repo}/git/commits/{sha}` -> its tree sha.
3. `POST /repos/{owner}/{repo}/git/trees` with `base_tree` = that tree and `tree: [{path, mode:"100644", type:"blob", content}]`.
   - Without `base_tree` every unlisted file is deleted in the new commit. Always send it.
   - Use `content` or `sha`, not both. `sha: null` deletes a file (error if it doesn't exist).
   - Response `201` with the new tree `sha`.
4. `POST /repos/{owner}/{repo}/git/commits` with `message`, `tree`, `parents: [headSha]`.
5. `PATCH /repos/{owner}/{repo}/git/refs/heads/{branch}` with `sha` and `force: false`. "Leaving this out or setting it to false will make sure you're not overwriting work." A non-fast-forward is rejected (documented codes 409/422), so a concurrent push makes the Approve fail safely instead of losing work.

Why not the Contents API (`PUT /contents/{path}`): one commit per file, so a multi-file proposal could land half-applied and trigger several Netlify deploys.

Token: fine-grained, one repository, Contents read and write (docs/06-agent-console-and-security.md).
