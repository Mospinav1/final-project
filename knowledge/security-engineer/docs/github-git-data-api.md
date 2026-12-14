# GitHub Git Data API for Agent Console commits (checked 2026-12-14)

Sources:
- https://docs.github.com/en/rest/git/refs#update-a-reference
- https://docs.github.com/en/rest/git (blobs, trees, commits)
- https://docs.github.com/en/rest/repos/contents

- `PATCH /repos/{owner}/{repo}/git/refs/{ref}` "Updates the provided reference to point to a new SHA." `force` is optional, default `false`: the update must be a fast-forward. Responses: 200, 409, 422.
- Atomic multi-file commit: get ref → get commit (tree sha) → create tree with `base_tree` → create commit (parent = head) → update ref with `force: false`.
- A new tree based on the current head does NOT detect that a file changed after the owner saw the diff. AeroPrice re-reads each file before committing and refuses (409) if it differs from the diff's "old" content.
- Encode each path segment (`encodeURIComponent`) when building `/contents/{path}` URLs so `?` or `#` can't inject `?ref=`.
- Token: fine-grained PAT, this repository only, Contents read/write, ≤ 90 days, stored only in `GITHUB_TOKEN` (Netlify env). Owner also adds a branch rule on `main` blocking force pushes and deletion.
- Commit message: `[agent:<id>] <summary>` with `Approved-by: <email>` in the body.
