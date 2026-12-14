# Netlify background functions (Agent Console jobs)
Source: https://docs.netlify.com/build/functions/background-functions/ (checked 2026-12-14)
Also: skill `netlify-functions`.

- Enable with `export const config = { background: true, path: "/..." }` (preferred) or the legacy file-name
  suffix `-background` (still fully supported). Our `netlify/functions/agent-run-background.mts` uses the suffix
  plus a custom `config.path = "/api/agent-run"`; adding `background: true` makes the intent explicit.
- Caller gets an empty `202` immediately; it only confirms invocation, not success.
- Runs until done or the **15-minute** execution limit. Synchronous functions: 60 s max.
- If invocation returns an error, Netlify retries after 1 minute, then again 2 minutes later. Our handler
  catches errors and writes `status: failed`, and the job claim (`queued` -> `running`) makes retries no-ops.
- Pattern: `POST /api/agents/chat` (sync: auth super_admin, kill switch, daily cap, insert `agent_jobs` row,
  invoke background) -> background runs the Claude tool loop and writes `result` -> browser polls
  `GET /api/agents/jobs/:id` every 3 s.
- Kill switch: `AGENT_CONSOLE_ENABLED` (anything but true -> 503).
