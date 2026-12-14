# Fine-grained token for GITHUB_TOKEN
Sources (checked 2026-12-14):
- https://docs.github.com/en/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens
- https://docs.github.com/en/rest/about-the-rest-api/api-versions

## Permission per endpoint (all under repository permission "Contents")
| Endpoint | Contents |
|---|---|
| GET /contents/{path} | read |
| GET /git/ref/{ref} | read |
| GET /git/commits/{sha} | read |
| POST /git/blobs, /git/trees, /git/commits | write |
| PATCH /git/refs/{ref} | write (marked as possibly needing additional permissions, e.g. workflows when the commit touches .github/workflows) |
| PUT /contents/{path} | write (same note) |

So the token needs exactly: Repository access = only this repo; Contents = Read and write (Metadata read is implied).
Expiry 90 days (skill `secure-by-design`). Put it only in Netlify env `GITHUB_TOKEN`; never log it.

## Headers
- `Authorization: Bearer <token>`, `Accept: application/vnd.github+json`, a `User-Agent`.
- `X-GitHub-Api-Version`: supported versions are `2026-03-10` (no end date yet) and `2022-11-28`
  (supported until 2028-03-10; also the default if the header is omitted). Our code pins `2022-11-28`; fine
  until 2028, plan a move to `2026-03-10`.
