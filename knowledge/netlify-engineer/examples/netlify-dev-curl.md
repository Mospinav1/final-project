Command: `env -u NODE_OPTIONS npx netlify-cli@latest dev --offline --no-open --port 8899` (the sandbox's NODE_OPTIONS=--use-openssl-ca makes function workers fail with 500; unset it).

    GET  /api/config                    -> 200 {"supabaseUrl":null,...,"valuationsEnabled":true,"agentConsoleEnabled":true,"dailyLimitPerUser":5}
    POST /api/run-valuation {"id":"x"}  -> 202 Accepted (background)
    GET  /api/valuations                -> 401 {"error":"Please sign in."}
    GET  /api/agents                    -> 401 {"error":"Please sign in."}
    GET  /api/nope                      -> 404 (after adding the /api/* 404 rule)
    GET  /some/route                    -> 200 (SPA fallback)
