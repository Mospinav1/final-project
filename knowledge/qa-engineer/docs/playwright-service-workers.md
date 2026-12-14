# Playwright and service workers
Source: https://playwright.dev/docs/service-workers (checked 2026-12-14)
- `use: { serviceWorkers: "block" }` disables workers (more predictable). Chromium only supports workers.
- Per-file override: `test.use({ serviceWorkers: "allow" })` (used in tests/e2e/offline.spec.ts).
- Wait for activation/control before relying on the worker (`controllerchange`); the first load is not yet controlled.
- Worker-originated requests show in context events and `context.route()`; check `request.serviceWorker()`; `request.frame()` throws for them.
- Requests for an updated worker script cannot be routed (issue #14711).
- The page gives no offline procedure; we use `context.setOffline(true)` then reload (verified in this repo, see examples).
