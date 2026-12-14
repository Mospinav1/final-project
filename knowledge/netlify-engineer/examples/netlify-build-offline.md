Command: `npx netlify-cli@latest build --offline` (CLI 27.29.0, node 22), repo root. Output excerpt:

    $ npm run build
    Bundled 14 agents and 30 skills.
    Functions bundling
    Packaging Functions from netlify/functions directory:
     - agent-run-background.mts
     - agents.mts
     - config.mts
     - run-valuation-background.mts
     - valuations.mts
    (Functions bundling completed in 5.4s)
    Netlify Build Complete

Manifest (.netlify/functions/manifest.json) showed `run-valuation-background` and `agent-run-background` with invocationMode `background` and routes `/api/run-valuation`, `/api/agent-run`; the others `stream`.
