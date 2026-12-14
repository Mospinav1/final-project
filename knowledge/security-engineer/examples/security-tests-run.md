# Example: security test run (2026-12-14)

Commands: `npx vitest run tests/security.test.ts` then `npx vitest run`

Real output (tail):
```
 Test Files  1 passed (1)
      Tests  31 passed (31)

 Test Files  7 passed (7)
      Tests  121 passed (121)
```
`tests/security.test.ts` mocks `@supabase/supabase-js` and `fetch` (no network). It covers: 401/403 in `requireUser`, the per-user limit before and after insert (row deleted on a parallel burst), HMAC job signatures, photo-path and UUID checks, generic 500 errors with `nosniff`, the path allow-list, and GitHub path encoding.
