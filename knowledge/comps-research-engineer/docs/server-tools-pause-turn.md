# Server tools: pause_turn and mixed turns (checked 2026-12-14)
Source: https://platform.claude.com/docs/en/agents-and-tools/tool-use/server-tools

- `stop_reason: "pause_turn"`: append `{role:"assistant", content: response.content}` unchanged and call again with the SAME tools. Repeat, but cap continuations (AeroPrice: 6).
- If Claude calls a server tool and a client tool (our `report_listings`) together, the API returns `stop_reason: "tool_use"` and the server call may be unresolved (no result block). A follow-up must contain only `tool_result` blocks.
- Domain filtering: subdomains included; a specific subdomain restricts to it; wildcards only in the path; invalid formats = 400; org-level lists must be supersets of request lists.
- Dynamic-filtering versions are not ZDR-eligible by default.
