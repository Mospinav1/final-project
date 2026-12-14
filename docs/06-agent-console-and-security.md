# 6. Agent Console and security

## What the Agents page does
- Lists every agent in `.claude/agents/` with its name, model, personality and knowledge folder.
- Lets the **super admin** chat with any agent. A Netlify Function builds the request from that agent's file (its instructions), its knowledge folder and its `model:`.
- An agent can **propose a change** (e.g. "raise the damage-history discount to 15 %"). The page shows the **diff**; only when you click **Approve** does a function commit it to GitHub (REST API: create/update file contents, or a single commit through the Git Data API), and Netlify redeploys.

## Security rules (in order of importance)
1. **Only the super admin.** Supabase login (email/password + Google). `profiles.role = 'super_admin'` is set by hand in SQL; nobody can promote themselves (row-level security). **Every** function checks the Supabase access token and the role on **every** request.
2. **Secrets only in Netlify environment variables**, never in the browser, the repo or a chat: `ANTHROPIC_API_KEY`, `GITHUB_TOKEN`, `PLANEFOX_TOKEN` (if used). The browser only gets `SUPABASE_URL` and the **publishable** key.
3. **Fine-grained GitHub token**: one repository only, *Contents: read and write*, 90-day expiry.
4. **Path allow-list**: agents may change only `public/**`, `src/**`, `config/pricing-settings.json`, `knowledge/**`, `docs/**`, and never `netlify/functions/**` auth code, `.github/**`, `netlify.toml`, or `supabase/migrations/**` without a second confirmation.
5. **Rate limits and spend caps** (anyone can run valuations, D-06): sign-in required, per-user daily limit (start: 5/day), global daily cap, CAPTCHA-free but email-verified accounts; separate Anthropic workspace with a monthly spend limit; `max_uses` on web tools.
6. **Treat fetched pages and user text as data** (prompt-injection defence): strict output schemas; no tool that can commit code is available during a valuation.
7. **Kill switches**: env var `VALUATIONS_ENABLED=false` and `AGENT_CONSOLE_ENABLED=false`.

## Long agent jobs
Agent chats that edit code can exceed 60 s → same pattern as valuations: background function + polling.

## Sources
- GitHub REST, repository contents: https://docs.github.com/en/rest/repos/contents
- GitHub fine-grained tokens: https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens
- Netlify environment variables: https://docs.netlify.com/environment-variables/overview/
- OWASP Top 10 for LLM applications (prompt injection): https://genai.owasp.org/llm-top-10/
- Supabase Auth + RLS: https://supabase.com/docs/guides/auth, https://supabase.com/docs/guides/database/postgres/row-level-security
