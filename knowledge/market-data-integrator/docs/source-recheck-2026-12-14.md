# Source re-check, 2026-12-14
Polite single fetch per file, own client name, no bypass. Evidence also stored in `config/sources.json`.

## globalair.com
- URL: https://www.globalair.com/robots.txt. A plain curl request got a Cloudflare "you have been blocked" page (not bypassed). Read through the Claude WebFetch tool instead.
- Groups `Claude-User`, `Claude-SearchBot`, `*` all carry `Content-Signal: search=yes, ai-input=yes, ai-train=no`.
- Disallowed: login, /myaircraft/, /fbo/, /airport/..., tracking and feed endpoints, `/aircraft-for-sale/aircraft-for-sale/`, `/aircraft-for-sale/QuickContactNew`(allowed for *), `/aircraft-for-sale/GetRSSFeed`. Listing pages themselves are not disallowed.
- Terms https://www.globalair.com/press/legal.aspx: HTTP 403 to our client, NOT re-read. Earlier review: copyrighted, no scraping clause.
- Note `ai-train=no`: facts for pricing yes, never use content for model training.

## avbuyer.com
- https://www.avbuyer.com/robots.txt (200): `User-agent: *`, `Crawl-delay: 1`, Disallow only /maintenance.html, *=undefined*, /item/upsell_counter, /compare-add, /articles/search/. MJ12bot, psbot, Yandex, PetalBot fully blocked.
- Terms https://www.avbuyer.com/terms-and-conditions (200): advertiser image copyright text, "All rights not expressly granted are reserved". No scraping/robots clause.

## helitrader.com
- https://helitrader.com/robots.txt (301 from www, then 200): `User-agent: *` `Disallow:` (nothing blocked).
- Terms https://helitrader.com/terms-of-use/ (last updated 2021-08-26). No scraping clause. Copyright section: "You may not in any way make commercial or other unauthorized use, by publication, re-transmission, distribution, performance, caching, or otherwise, of material obtained through the Service, except as permitted by the Copyright Act or other law or as expressly permitted in writing".
- Risk: AeroPrice is a commercial app and caches facts 6 h. Facts (year, hours, price) are not copyrightable but the clause is broad. Owner decision needed: ask HeliTrader for written permission, or manual-only.
