# 2. Data sources: where comparables can come from

**Rule for this project:** we only read a site automatically if its **terms of use** and its **robots.txt** both allow it, or if we have written permission. Everything else the user can still open and paste in by hand.

## Summary table (checked 2026-12-14)

| Source | Covers | Automated access? | Verdict |
|---|---|---|---|
| **PlaneFox** (planefox.com) | Aggregator, ~3,800 listings. | Public API, but terms restrict automated use. | **Not used (owner decision D-09).** |
| **GlobalAir.com** | US listings, all categories incl. jets and helicopters. Shows "average asking price" per model. | robots.txt explicitly allows **Claude-User** and **Claude-SearchBot** with `Content-Signal: search=yes, ai-input=yes, ai-train=no`. Terms: no scraping clause; content is copyrighted. | **Yes, through Claude web search/fetch**, linking back to each listing, not copying photos. |
| **HeliTrader** (helitrader.com) | ~340 helicopters, by Vertical Magazine. | robots.txt: `Disallow:` (nothing blocked). Terms (updated 2021-08-26) have no scraping clause, but the copyright section forbids "commercial or other unauthorized use ... caching ... of material obtained through the Service" (re-read 2026-12-14). | **Helicopters only, via Claude web fetch, kept for now; owner decision needed** (ask HeliTrader for written permission or move to manual-only). |
| **AvBuyer** (avbuyer.com) | Worldwide jets, turboprops, helicopters. | robots.txt allows generic bots (blocks some named crawlers). Terms have no scraping clause. | **Probably OK via Claude web search** at low volume; mark as "medium confidence". |
| **JamesEdition** | Luxury jets/helicopters. | robots.txt `Allow: /`. Terms not checked. | Optional, check terms first. |
| **Controller.com** (Sandhills) | The biggest US marketplace: ~1,400 jets, ~530 turbine helicopters. | **Terms §5 explicitly forbid** scraping, robots, spiders, data-extraction tools. | **No automated access.** Block it in `blocked_domains`. User can paste a Controller listing manually. |
| **Trade-A-Plane** (Trader Interactive) | Large US marketplace. | robots.txt **disallows** `/search`, `/detail/`, `/classified/`. | **No automated access.** Block. Manual paste only. |
| **AeroTrader** (Trader Interactive) | US. | Same owner as Trade-A-Plane; assume same policy. | **No.** Manual paste only. |
| **JETNET, AMSTAT, Aircraft Bluebook, Vref, Asset Insight** | Professional fleet and value data (incl. sold prices). | Paid APIs, price on request. | Out of scope (owner decided: asking prices only, free sources). |
| **FAA Aircraft Registry** | US N-numbers: year, make, model, serial. | Public downloadable database (ReleasableAircraft). robots.txt disallows the `aircraftinquiry/*.asp` pages, so use the download, not the web pages. | **Nice-to-have**: autofill from N-number. |

## Re-check log (2026-12-14, Mira)
- globalair.com: robots.txt still allows Claude-User/Claude-SearchBot (`ai-input=yes`). Its legal page returned 403 to our client, so terms not re-read this time.
- avbuyer.com: robots.txt `Crawl-delay: 1`, no listing paths disallowed; terms have no automation clause.
- helitrader.com: robots.txt blocks nothing; terms contain the caching/commercial-use clause above.
- Full evidence is in `config/sources.json`. Code also enforces: http(s) URLs only, source label taken from the URL, HeliTrader helicopters only.

## The plan that follows from this
1. **Primary:** Claude's **web search + web fetch** tools on the server, with `allowed_domains` limited to the sites marked "Yes" above. Web fetch also refuses pages blocked by robots.txt (it returns `url_not_allowed`), so it's a second safety net.
2. **Always available:** **"Add a comparable"**: the user pastes a listing URL or types the details of a listing they found themselves (e.g. on Controller). We store only the facts (year, hours, price, link), not the page.
3. **Never:** headless-browser scraping, evading bot protection, or copying listing photos into our app.

## What this means for coverage
- Without an aggregator, every comparable comes from Claude searching **GlobalAir, AvBuyer, HeliTrader** (and JamesEdition once its terms are checked), plus what the user pastes in.
- Most jet listings are "price on request" (in a 2026-12-14 sample of 100 aggregated jet listings only 24 % showed a price; helicopters 26 %, turboprops 33 %). Expect **"not enough priced comparables" often for rare jets** (decision D-04). Common types (CJ3, Phenom 300, King Air 350, R44, H125) should usually work.
- Always filter by exact **variant** (a CJ1 is not a CJ4).
- GlobalAir publishes an "average asking price" per model page (e.g. Airbus H125: $3.3M with 3 aircraft). Useful as a cross-check, never as a comparable on its own.

## Sources
- Controller.com Terms of Use §5 (V09-24-2026): https://www.controller.com/info/terms-of-use
- Trade-A-Plane robots.txt: https://www.trade-a-plane.com/robots.txt
- GlobalAir robots.txt (Claude-User / Claude-SearchBot section) and legal terms: https://www.globalair.com/robots.txt, https://www.globalair.com/press/legal.aspx
- AvBuyer terms: https://www.avbuyer.com/terms-and-conditions
- HeliTrader: https://helitrader.com/, terms https://helitrader.com/terms-of-use/
- PlaneFox terms (reason not used: owner decision; terms §8 restrict automation): https://planefox.com/terms
- JETNET API: https://www.jetnet.com/data/api; AMSTAT data services: https://www.amstatcorp.com/data-services; Aircraft Bluebook: https://www.aircraftbluebook.com/
- Claude web fetch `url_not_allowed` (robots.txt): https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-fetch-tool
