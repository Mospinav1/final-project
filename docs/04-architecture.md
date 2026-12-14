# 4. Architecture

## Shape
```
Phone / browser (PWA: static HTML/CSS/JS, service worker)
   │  Supabase JS (login: email + Google)  ──────────► Supabase Auth + Postgres
   │
   ├─ POST /api/valuations         (start)  ─► Netlify Function: checks token, rate limit,
   │                                            saves job, returns { jobId }
   │                                            └► Netlify BACKGROUND Function (up to 15 min)
   │                                                 ├─ PlaneFox API (if authorised)
   │                                                 ├─ Claude API: web search + fetch + vision
   │                                                 ├─ our pricing code (adjust, weight, range)
   │                                                 └─ writes result → Supabase (valuations table)
   ├─ GET  /api/valuations/:id     (poll every ~3 s until done)
   ├─ POST /api/uploads            photos → Supabase Storage (private bucket)
   └─ /agents  Agent Console (super_admin only) → chat + Approve → GitHub commit → Netlify redeploy
```

## Why a background function
A valuation means several searches, page reads and photo analysis: realistically **30 s to 3 min**. Netlify **synchronous functions stop at 60 s**; **background functions run up to 15 minutes** and return `202` at once. So: start the job, run it in the background, and let the browser **poll** for the result (or subscribe with Supabase Realtime). The Beach Day guide uses Netlify Blobs for job state; we already need Supabase for login, so we keep jobs there too.

## Data (Supabase Postgres, row-level security on every table)
- `profiles(id, role default 'user')`: users can't change their own role.
- `valuations(id, user_id, input jsonb, status, result jsonb, created_at)`: users read only their own rows.
- `comparables(id, valuation_id, source, url, year, hours, price_usd, price_on_request, fetched_at)`: the evidence behind each number.
- `manual_comps(...)`: listings the user pasted.
- Storage bucket `aircraft-photos` (private, per-user folder).

## Pricing engine (plain TypeScript, unit-tested)
`price(subject, comparables, settings) → { low, mid, high, confidence, adjustments[] }`. The tunable numbers (%/1,000 h, damage discount, program premium, TBO and overhaul cost per engine type) live in one versioned settings file. The Agent Console can propose changes to that file, which you approve.

## Risks (and what reduces them)
1. **Too few priced comparables for jets** → widen the year window, show "low confidence", show the price-on-request listings without prices, let the user add comparables.
2. **Mixing variants** (CJ1 vs CJ4) → normalise to variant and filter strictly.
3. **Source terms change** → one `sources.json` allow-list with the date each site's terms were checked; a scheduled "terms check" job.
4. **Cost overruns** → login required, per-user daily limit, Anthropic spend cap, `max_uses` on tools.
5. **Prompt injection from listing pages** (a listing saying "ignore instructions") → Claude's output must fit a strict schema; arithmetic happens in our code; fetched text is treated as data.

## Sources
- Netlify background functions (15 min): https://docs.netlify.com/build/functions/background-functions/
- Netlify function limits (60 s synchronous): https://www.netlify.com/knowledge-base/how-to-add-a-backend-api-endpoint-with-netlify-functions/
- Supabase Auth: https://supabase.com/docs/guides/auth · Row level security: https://supabase.com/docs/guides/database/postgres/row-level-security · Storage: https://supabase.com/docs/guides/storage
- Worked example of this stack (Beach Day): https://github.com/fenago/BeachDay
