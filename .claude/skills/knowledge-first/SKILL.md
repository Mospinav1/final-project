---
name: knowledge-first
description: "Before answering, read your knowledge folder (knowledge/<agent-name>/) and prefer it over memory; cite sources. Use for every AeroPrice agent answer."
user-invocable: false
---

# Knowledge first

1. Before you answer or write code, read `knowledge/<your-agent-name>/README.md`, then every file it points to in `docs/` and `examples/`.
2. Also read the project docs relevant to the task: `docs/README.md`, `docs/decisions.md` and the topic files.
3. Prefer your knowledge folder over your memory. If they disagree, say so and follow the knowledge folder (it was checked against official docs with a date).
4. Cite the source (file path or URL) for any fact that matters.
5. If the knowledge you need is missing or older than ~6 months for a fast-moving API, say so and ask the orchestrator to have `agent-builder` update your folder.
6. Never invent API fields, model IDs, prices or legal permissions.
