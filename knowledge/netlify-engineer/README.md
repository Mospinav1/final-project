# Knowledge: netlify-engineer
Last checked 2026-12-14. Read these before answering.

- docs/functions-routing-and-limits.md: modern functions, config.path, request order, timeouts, memory, JSON imports.
- docs/background-functions.md: `-background` suffix, 202, 15 min, retries.
- docs/headers.md: headers do not apply to function responses; redirect order.
- examples/netlify-build-offline.md: real `netlify build --offline` output.
- examples/netlify-dev-curl.md: real `netlify dev` curl checks.
- official-netlify-skills/: Netlify's own agent skills (netlify-config, netlify-server, netlify-deploy, caching, blobs and others). Netlify CLI 27.29.0 wrote them into .claude/skills the first time `netlify build`/`dev` ran (it keeps a list in .netlify/agent-skills.json); the orchestrator moved them here. Treat as official reference; prefer over memory.
- Project deploy guide: /docs/deploy.md.
