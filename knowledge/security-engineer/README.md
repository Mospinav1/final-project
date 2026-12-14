# security-engineer knowledge (Quinn)

Read this folder first, then `docs/06-agent-console-and-security.md`, `docs/decisions.md` and `docs/security-review.md`.
All notes checked against official docs on 2026-12-14.

| File | What it covers |
|---|---|
| docs/supabase-rls-and-storage.md | RLS with no policies, grants, secret key bypass, security definer, storage policies and signed URLs |
| docs/supabase-auth-server-checks.md | Verifying a user's token on the server with `auth.getUser(jwt)`; role from `profiles` |
| docs/netlify-routing-headers-background.md | Function path vs redirect precedence, custom headers scope, `_headers`/`_redirects`, background functions and retries |
| docs/claude-web-tools-security.md | web_fetch / web_search exfiltration guardrails: allowed_domains, URL validation, max_uses per turn |
| docs/github-git-data-api.md | Atomic multi-file commits, `force: false`, path encoding, fine-grained token |
| examples/allow-list-demo.md | Real run: which paths the Agent Console may commit |
| examples/job-signature-demo.md | Real run: HMAC signing of background job triggers |
| examples/security-tests-run.md | Real run: `tests/security.test.ts` and the full suite |

Review checklist (every function): token verified → role checked → kill switch → input validated (zod) → rate limit → errors generic → no secret in logs.
Block, don't warn: secrets in code, missing auth, paths outside the allow-list, fetching a manual-only site.
