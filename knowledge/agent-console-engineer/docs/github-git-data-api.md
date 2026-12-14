# GitHub Git Data API: one atomic commit of several files
Sources (checked 2026-12-14):
- https://docs.github.com/en/rest/git/refs
- https://docs.github.com/en/rest/git/commits
- https://docs.github.com/en/rest/git/trees

## Sequence used by `commitFiles` (src/lib/github.ts)
1. `GET /repos/{o}/{r}/git/ref/heads/{branch}` (singular `ref`) -> `object.sha` = head commit. 404 if the ref does not exist.
2. `GET /repos/{o}/{r}/git/commits/{sha}` -> `tree.sha` of the head commit.
3. `POST /repos/{o}/{r}/git/trees` with `base_tree` = that tree and `tree: [{path, mode:"100644", type:"blob", content}]`.
   - Each entry uses `content` OR `sha`, never both (error). `content` makes GitHub write the blob for you
     (so a separate `POST /git/blobs` is optional for UTF-8 text).
   - `sha: null` deletes a file; deleting a missing file is an error.
   - Omitting `base_tree` makes every other file appear deleted. Always pass it.
   - Status: 201 Created, 403, 404, 409, 422.
4. `POST /repos/{o}/{r}/git/commits` with `message`, `tree`, `parents: [headSha]` (one parent; empty = root commit!).
   `author` optional (`name` + `email` both required if given). Status 201, 404, 409, 422.
5. `PATCH /repos/{o}/{r}/git/refs/heads/{branch}` (plural `refs`) with `{ sha, force: false }`.
   "Leaving this out or setting it to false will make sure you're not overwriting work."
   If the branch moved since step 1 the update is not a fast-forward and fails (422) -> tell the owner
   "the branch changed; ask the agent again", never retry with force.
   Status: 200, 409, 422.

## Practical notes
- Nothing is visible on the branch until step 5; steps 3-4 leave unreferenced objects (harmless).
- Netlify builds on each push to the production branch (`GITHUB_BRANCH`, default `main`), so step 5 is the redeploy trigger.
- The fast-forward check only protects against branch movement between step 1 and step 5. It does NOT
  detect that a file changed between "proposal shown" and "Approve". Compare the current blob SHA
  (or content) with what the diff was built from before committing (see examples/git-blob-sha.md).
