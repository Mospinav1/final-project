# Architecture decision records

Owner: software-architect. Format: context, decision, consequences. Owner decisions stay in ../decisions.md.

- [ADR-0001: No front-end build step; supabase-js from esm.sh](0001-no-frontend-build-supabase-from-esm-sh.md)
- [ADR-0002: Long jobs run in Netlify background functions named "-background"](0002-background-functions-via-suffix.md)
- [ADR-0003: Agent and skill manifest bundled at build time](0003-agent-manifest-bundled-at-build.md)
- [ADR-0004: Agent Console commits with the GitHub Git Data API (one atomic commit)](0004-github-git-data-api-atomic-commits.md)
- [ADR-0005: Functions use the Supabase secret key and enforce ownership in code](0005-supabase-secret-key-in-functions-only.md)
- [ADR-0006: The explanation comes from the pricing engine, not a separate Claude call](0006-explanation-from-engine-not-claude.md)
- [ADR-0007: Photos go straight to Storage; comparables are stored inside the valuation result](0007-photos-direct-to-storage-comps-in-result.md)
