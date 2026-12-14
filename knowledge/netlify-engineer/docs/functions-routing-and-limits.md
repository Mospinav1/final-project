# Functions: routing, config, limits
Checked 2026-12-14. Sources:
- https://docs.netlify.com/build/functions/get-started/
- https://docs.netlify.com/build/functions/api/
- https://docs.netlify.com/build/functions/configuration/
- https://docs.netlify.com/resources/troubleshooting/request-chain/

- Modern function: default export `(req: Request, context: Context) => Response`; `.mts`/`.mjs` are always ES modules.
- `export const config: Config = { path: "/x" | ["/a", "/b/:id"], method: ["GET","POST"] }`. `context.params` holds `:id` values; read query strings from `req.url`.
- A custom `path` replaces the default `/.netlify/functions/<name>` URL.
- Request order: Edge Functions, Image CDN, **Serverless Functions**, **Redirects**, Static files, 404. A matching function always runs unless `preferStatic: true`. So `/api/*` function routes beat the SPA `/*` rewrite.
- Defaults: memory 1024 MB (up to 4096 on Credit-based Pro/Enterprise), sync limit 60 s, background 15 min, scheduled 30 s; none configurable except memory.
- Docs do not mention JSON imports; verified by a real build (see examples/) that `import x from "..." with { type: "json" }` is bundled by esbuild.
- Free plan invocation/build-minute numbers are not on these pages: read Team settings > Billing (usage page dated 2026-12-10 covers only memory and GB-hour credits, 10 credits per GB-hour).
