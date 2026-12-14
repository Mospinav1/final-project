# GitHub Contents API
Source: https://docs.github.com/en/rest/repos/contents (checked 2026-12-14)

## Read: `GET /repos/{o}/{r}/contents/{path}?ref=<branch>`
- `ref` optional, defaults to the default branch. We always pass `GITHUB_BRANCH`.
- File response: `type:"file"`, `size`, `sha` (blob SHA), `content` (base64, with line breaks), `encoding:"base64"`.
- Directory response: an array of entries (`type` "file" | "dir" | ...); capped at 1,000 entries (use Git Trees API beyond).
- Size: <= 1 MB everything works. 1-100 MB: only raw or object media types; object type gives `content: ""` and
  `encoding: "none"`. > 100 MB unsupported. Raw media type: `application/vnd.github.raw+json`.
- Status: 200, 302, 304, 403, 404.
- Path must be URL-encoded per segment. `encodeURI` leaves `?` and `#` unencoded, so a path containing them
  can change the query (e.g. override `ref`). Use `path.split("/").map(encodeURIComponent).join("/")`.

## Write one file: `PUT /repos/{o}/{r}/contents/{path}`
- Body: `message` (required), `content` (base64, required), `sha` (required when updating: blob SHA of the file
  being replaced), `branch` (optional), `committer`/`author` (`name`+`email` or 422).
- Stale `sha` -> 409 Conflict: this is the built-in "someone else changed it" guard.
- Status: 200 updated, 201 created, 404, 409, 422.
- Do not run in parallel with "Delete a file"; use these endpoints serially.
- Editing `.github/workflows/*` also needs the workflow permission (we never allow that path anyway).

We use the Git Data API for Approve (atomic for 1-20 files) and the Contents API only for reads.
