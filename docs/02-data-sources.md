# 2. Data sources: where comparables can come from

**Rule for this project:** we only read a site automatically if its **terms of use** and its **robots.txt** both allow it, or if we have written permission. Everything else the user can still open and paste in by hand.

## Summary table (checked 2026-12-14)

| Source | Covers | Automated access? | Verdict |
|---|---|---|---|
| **PlaneFox** (planefox.com) | Aggregates ~3,800 listings from ~197 dealer/broker sites: 533 jets, 651 helicopters, 254 turboprops, 1,600+ pistons. Strong in Europe. | Has a **public JSON API** (`/openapi.json`) with listing search and a price-estimate endpoint, and an agent-token system (`pf_live_…`). Its robots.txt allows ClaudeBot. **But its Terms §8 forbid scraping and "automated tools … without authorisation".** | **Primary source, authorised by the owner (D-03).** Use our own API token. |
| **GlobalAir.com** | US listings, all categories incl. jets and helicopters. Shows "average asking price" per model. | robots.txt explicitly allows **Claude-User** and **Claude-SearchBot** with `Content-Signal: search=yes, ai-input=yes, ai-train=no`. Terms: no scraping clause; content is copyrighted. | **Yes, through Claude web search/fetch**, linking back to each listing, not copying photos. |
| **HeliTrader** (helitrader.com) | ~340 helicopters, by Vertical Magazine. | robots.txt: `Disallow:` (nothing blocked). Terms page exists (2021); we found no scraping clause in the excerpt, so **re-check before launch**. | **Yes (helicopters), via Claude web fetch**, re-check terms. |
| **AvBuyer** (avbuyer.com) | Worldwide jets, turboprops, helicopters. | robots.txt allows generic bots (blocks some named crawlers). Terms have no scraping clause. | **Probably OK via Claude web search** at low volume; mark as "medium confidence". |
| **JamesEdition** | Luxury jets/helicopters. | robots.txt `Allow: /`. Terms not checked. | Optional, check terms first. |
| **Controller.com** (Sandhills) | The biggest US marketplace: ~1,400 jets, ~530 turbine helicopters. | **Terms §5 explicitly forbid** scraping, robots, spiders, data-extraction tools. | **No automated access.** Block it in `blocked_domains`. User can paste a Controller listing manually. |
| **Trade-A-Plane** (Trader Interactive) | Large US marketplace. | robots.txt **disallows** `/search`, `/detail/`, `/classified/`. | **No automated access.** Block. Manual paste only. |
| **AeroTrader** (Trader Interactive) | US. | Same owner as Trade-A-Plane; assume same policy. | **No.** Manual paste only. |
| **JETNET, AMSTAT, Aircraft Bluebook, Vref, Asset Insight** | Professional fleet and value data (incl. sold prices). | Paid APIs, price on request. | Out of scope (owner decided: asking prices only, free sources). |
| **FAA Aircraft Registry** | US N-numbers: year, make, model, serial. | Public downloadable database (ReleasableAircraft). robots.txt disallows the `aircraftinquiry/*.asp` pages, so use the download, not the web pages. | **Nice-to-have**: autofill from N-number. |

## The plan that follows from this
1. **Primary:** PlaneFox API (authorised, see `decisions.md` D-03). It already gives structured fields: `year`, `hours_total`, `hours_engine_snew`, `price_usd`, `price_on_request`, `programs.engine` (e.g. `williams_tap_blue: enrolled`), `avionics`, `location_country`, `url`, plus a `price-estimate` endpoint that returns low/mid/high and the nearest comparables.
2. **Secondary:** Claude's **web search + web fetch** tools on the server, with `allowed_domains` limited to the sites marked "Yes" above. Web fetch also refuses pages blocked by robots.txt (it returns `url_not_allowed`), so it's a second safety net.
3. **Always available:** **"Add a comparable"**: the user pastes a listing URL or types the details of a listing they found themselves (e.g. on Controller). We store only the facts (year, hours, price, link), not the page.
4. **Never:** headless-browser scraping, evading bot protection, or copying listing photos into our app.

## Real-data checks (2026-12-14)
- `GET https://planefox.com/api/marketplace/listings?q=citation%20cj3&limit=3` → 200, 32 matches (e.g. 2018 CJ3+ SP-JOY, 4,345 h, TAP Blue enrolled; 2020 CJ3+ N248SE, 2,200 h).
- `GET …/price-estimate?brand=robinson&model=r44&year=2008&hours=1500` → low €242,930 / mid €282,007 / high €356,449, confidence "high", based on 376 listings, with an engine-reserve deduction of €16,364.
- `GET …/price-estimate?brand=cessna&model=citationjet-cj&year=2012&hours=3000` → mid €4.73M. **Watch out:** `citationjet-cj` lumps CJ, CJ1, CJ2, CJ3 and CJ4 together, so we must filter by **variant** ourselves or the number is meaningless.
- In a 100-listing sample per category: **jets 24 % priced**, helicopters 26 %, turboprops 33 %. Most jets are "price on request", so rare jet types will often have **too few priced comparables**. The app must say so honestly.
- PlaneFox is **Europe-heavy** (only ~28 of 100 sampled jets in the US; 1 of 100 helicopters). For US aircraft, GlobalAir/AvBuyer via Claude matter.

## Sources
- Controller.com Terms of Use §5 (V09-24-2026): https://www.controller.com/info/terms-of-use
- Trade-A-Plane robots.txt: https://www.trade-a-plane.com/robots.txt
- GlobalAir robots.txt (Claude-User / Claude-SearchBot section) and legal terms: https://www.globalair.com/robots.txt, https://www.globalair.com/press/legal.aspx
- AvBuyer terms: https://www.avbuyer.com/terms-and-conditions
- HeliTrader: https://helitrader.com/, terms https://helitrader.com/terms-of-use/
- PlaneFox OpenAPI and terms: https://planefox.com/openapi.json, https://planefox.com/docs, https://planefox.com/terms, https://planefox.com/agents
- JETNET API: https://www.jetnet.com/data/api; AMSTAT data services: https://www.amstatcorp.com/data-services; Aircraft Bluebook: https://www.aircraftbluebook.com/
- Claude web fetch `url_not_allowed` (robots.txt): https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-fetch-tool

## Using PlaneFox (what we need)
1. A PlaneFox **account** (the owner's).
2. An **API token**: minted from the account settings page (or `POST /api/account/tokens` while signed in). It starts with `pf_live_` and is **shown only once**, so copy it straight into Netlify.
3. Store it only as the Netlify environment variable **`PLANEFOX_TOKEN`** (marked secret). Send it as `Authorization: Bearer <token>`. `GET /api/account/whoami` confirms it works.
4. Endpoints we use: `/api/marketplace/listings` (search), `/api/marketplace/listing-detail`, `/api/marketplace/similar`, `/api/marketplace/price-estimate` (+ `/price-estimate/models`), `/api/marketplace/model-market`, `/api/marketplace/makes-models` (make/model picker).
5. Be a good citizen: cache responses (e.g. 6 h per search), no bulk downloading, a clear contact address in our requests. Ask PlaneFox about any rate limit (contact on https://planefox.com/agents).
6. For the build team: PlaneFox also has an **MCP server** (`https://planefox.com/mcp`, no sign-in for searching), which agents can use during development to look at real data.
