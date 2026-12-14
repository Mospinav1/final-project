# Real run 2026-12-14
Script (kept in the session scratchpad, not the repo) imported `toComparables` from `src/lib/normalise.ts` with a faked Frankfurter response (EUR to USD 1.05) and four raw listings: two same-serial H125s on avbuyer.com and helitrader.com ("AS-1234" vs "as 1234", seen 2026-12-01 and 2026-12-10), one controller.com listing, one `javascript:` URL.
Command: `node --experimental-strip-types dedupe-demo.ts`
Output (trimmed): kept one comparable, source helitrader.com (newest), price_usd 1060500 (EUR 1,010,000 x 1.05), fx {rate 1.05, date 2026-12-14, source frankfurter}; rejected: "Source controller.com is not on the allowed list", "Listing URL must be http(s)".
Also run: `npm test` 87 passed, `npx tsc --noEmit` clean.
