---
name: usd-conversion
description: "Convert any listing price to US dollars (decision D-05): listing's own USD first, else Frankfurter ECB rate, cached 24 h, rate and date shown. Use whenever a price is not in USD."
user-invocable: false
---

# USD conversion

1. If the listing states a USD price, use it.
2. Otherwise: `GET https://api.frankfurter.dev/v1/latest?base=<CUR>&symbols=USD` (free, no key, ECB reference rates).
   Example response: `{"amount":1.0,"base":"EUR","date":"2026-12-14","rates":{"USD":1.0754}}`.
3. Cache per currency for 24 h. Store `{rate, date, source}` on the comparable.
4. If the service fails, use the last cached rate and mark it `stale`; never use a hard-coded rate.
5. Display: `USD 4,250,000`; round display to the nearest $1,000; keep full precision internally.
