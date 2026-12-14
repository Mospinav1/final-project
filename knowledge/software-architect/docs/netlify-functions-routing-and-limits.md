# Netlify Functions: routing and limits
Checked 2026-12-14. Sources:
- https://docs.netlify.com/build/functions/configuration/
- https://docs.netlify.com/build/functions/get-started/

## Routing
- Default URL: `https://<domain>/.netlify/functions/<name>`.
- `export const config = { path: "/x" }`: "When you set a custom `path`, the function is only available at that path, not at the default `/.netlify/functions/<name>` URL."
- `path` may be an array and uses URLPattern syntax; named groups (`/api/valuations/:id`) arrive on `context.params`.
- `excludedPath` carves exceptions out of a pattern.
- `method: ["GET","POST"]` restricts methods (default: every method).
- By default a function runs for its paths even if a static file exists; `preferStatic: true` lets the static file win.
- Handler: default export `(req: Request, context: Context) => Response`.
- If `x.js` and `x.ts` both exist, the JS one is deployed.

## Limits (not configurable unless noted)
| Setting | Default |
|---|---|
| Synchronous execution | 60 s |
| Scheduled execution | 30 s |
| Background execution | 15 min |
| Buffered request/response payload | 6 MB (binary about 4.5 MB after base64) |
| Streamed response | 20 MB |
| Background request/response payload | 256 KB |
| Memory | 1024 MB (1024-4096 configurable on paid plans) |

## Consequences for AeroPrice
- Valuations (30 s to 3 min) must run in a background function; the sync function only validates, rate-limits, inserts a job row and triggers it.
- Photos must not go through a function body (6 MB / 256 KB limits): the browser uploads straight to Supabase Storage and sends only paths.
